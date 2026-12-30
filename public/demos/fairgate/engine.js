/* Fairgate rules: random order, seats, holds, payments, tickets, entry and practice sales. No screen code here. */
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR, HOLD = 8 * MIN;
let S;
const now = () => Date.now() + (S ? S.skew : 0);
const clone = x => JSON.parse(JSON.stringify(x));

/* ---------- SHA-256, so that the public check uses a real, standard fingerprint ---------- */
const PRIMES = (() => { const p = []; for (let i = 2; p.length < 64; i++) if (p.every(x => i % x)) p.push(i); return p; })();
const frac = x => ((x - Math.floor(x)) * 4294967296) | 0, K256 = PRIMES.map(p => frac(Math.cbrt(p))), H256 = PRIMES.slice(0, 8).map(p => frac(Math.sqrt(p))), W256 = new Int32Array(64);
function sha256(s) {
  const n = s.length, blocks = ((n + 8) >> 6) + 1, m = new Int32Array(blocks * 16), h = H256.slice();
  for (let i = 0; i < n; i++) m[i >> 2] |= (s.charCodeAt(i) & 255) << (24 - (i & 3) * 8);
  m[n >> 2] |= 128 << (24 - (n & 3) * 8); m[blocks * 16 - 1] = n * 8;
  for (let b = 0; b < m.length; b += 16) {
    let [A, B, C, D, E, F, G, H] = h;
    for (let i = 0; i < 64; i++) {
      if (i < 16) W256[i] = m[b + i]; else { const x = W256[i - 15], y = W256[i - 2]; W256[i] = (W256[i - 16] + W256[i - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10)) | 0; }
      const t1 = (H + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) + (E & F ^ ~E & G) + K256[i] + W256[i]) | 0, t2 = (((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ A & C ^ B & C)) | 0;
      H = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    [A, B, C, D, E, F, G, H].forEach((x, i) => { h[i] = (h[i] + x) | 0; });
  }
  return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const rnd = () => { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];

/* ---------- finding things ---------- */
const evt = id => S.events.find(e => e.id === id), member = id => S.members.find(m => m.id === id), order = id => S.orders.find(o => o.id === id), ordersOf = ev => S.orders.filter(o => o.ev === ev.id);

/* ---------- the waiting room list and its random order ---------- */
const codeOf = (evId, members, i) => (i < members ? 'M' : 'G') + sha256(evId + '/' + i).slice(0, 9).toUpperCase();
const CODES = {};
function codes(ev, n = ev.listN || ev.n) { const c = CODES[ev.id + ev.members] = CODES[ev.id + ev.members] || []; while (c.length < n) c.push(codeOf(ev.id, ev.members, c.length)); return c.slice(0, n); }
const entryCode = (ev, i) => codes(ev, Math.max(i + 1, ev.listN || 0))[i];
const fingerprint = list => sha256([...list].sort().join('\n'));
/* Published method: early group first, then smallest SHA-256(random value + ":" + entry code) */
function drawOrder(list, random) { const k = list.map(c => (c[0] === 'M' ? '0' : '1') + sha256(random + ':' + c)); return list.map((_, i) => i).sort((a, b) => k[a] < k[b] ? -1 : 1); }
const ORD = {};
function orderOf(ev) { if (!ev.random) return []; const k = ev.id + ev.random + ev.listN; if (!ORD[k]) { ORD[k] = drawOrder(codes(ev, ev.listN), ev.random); ORD[k].inv = []; ORD[k].forEach((i, p) => { ORD[k].inv[i] = p + 1; }); } return ORD[k]; }
const placeOf = (ev, i) => !ev.random ? null : i < ev.listN ? orderOf(ev).inv[i] : i + 1;
const entryAt = (ev, place) => place <= ev.listN ? orderOf(ev)[place - 1] : place - 1;
const inQueue = ev => { let n = 0; for (let p = ev.q.called + 1; p <= ev.n; p++) if (!ev.removed[entryAt(ev, p)]) n++; return n; };
const ahead = (ev, place) => { let n = 0; for (let p = ev.q.called + 1; p < place; p++) if (!ev.removed[entryAt(ev, p)]) n++; return n; };
const eta = (ev, n) => { const m = n / Math.max(ev.q.rate, 1); return [Math.max(1, Math.floor(m * .8)), Math.max(2, Math.ceil(m * 1.5 + 1))]; };
function checkReport(list, random, fp, order) { const f = fingerprint(list), o = drawOrder(list, random); let bad = 0; for (let i = 0; i < Math.max(o.length, order.length); i++) if (list[o[i]] !== order[i]) bad++; return { fp: f, fpOk: f === fp, bad, ok: f === fp && !bad }; }

/* ---------- seats. A standing place is stored like a seat, so one rule protects both ---------- */
const rowName = i => String.fromCharCode(65 + i);
const SEATS = new WeakMap();
function seatsOf(map) {
  if (SEATS.has(map)) return SEATS.get(map);
  const list = [], by = {}, rows = {};
  for (const s of map.sections) for (let r = 0; r < s.rows; r++) for (let i = 0; i < s.per; i++) {
    const id = s.kind === 'stand' ? `${s.id}-${r * s.per + i + 1}` : `${s.id}-${rowName(r)}-${i + 1}`, x = { id, sec: s.id, r, i, mark: map.marks[id] || '' };
    list.push(x); by[id] = x; (rows[s.id] = rows[s.id] || []); (rows[s.id][r] = rows[s.id][r] || []).push(x);
  }
  const out = { list, by, rows }; SEATS.set(map, out); return out;
}
const section = (ev, id) => ev.map.sections.find(s => s.id === id);
const seatSec = id => id.split('-')[0];
const seatName = (ev, id) => { const [s, r, n] = id.split('-'), sec = section(ev, s); return !sec ? id : sec.kind === 'stand' ? `${sec.n}, place ${r}` : `${sec.n}, row ${r}, seat ${n}`; };
const seatShort = (ev, ids) => { const by = {}; ids.forEach(id => { const [s, r, n] = id.split('-'), sec = section(ev, s) || { n: s }; const k = sec.kind === 'stand' ? sec.n : `${sec.n} ${r}`; (by[k] = by[k] || []).push(sec.kind === 'stand' ? null : +n); }); return Object.entries(by).map(([k, v]) => v[0] == null ? `${k} × ${v.length}` : k + v.sort((a, b) => a - b).join(', ')).join('; '); };
const isFree = (ev, id) => !ev.seats[id] && !!seatsOf(ev.map).by[id];
const counts = ev => { const c = { all: seatsOf(ev.map).list.length, s: 0, h: 0, k: 0 }; for (const id in ev.seats) c[ev.seats[id][0]]++; c.free = c.all - c.s - c.h - c.k; return c; };
/* Rule 1: all seats or none, and a seat never has two owners */
function claim(ev, ids, oid, until) { const taken = ids.filter(id => !isFree(ev, id)); if (taken.length || new Set(ids).size !== ids.length) return { ok: false, taken }; ids.forEach(id => { ev.seats[id] = ['h', oid, until]; }); return { ok: true }; }
const release = (ev, o) => o.seats.forEach(id => { const s = ev.seats[id]; if (s && s[1] === o.id) delete ev.seats[id]; });
const leavesOne = (ev, ids) => { const { by, rows } = seatsOf(ev.map), mine = new Set(ids), open = x => x && isFree(ev, x.id) && !mine.has(x.id); return ids.some(id => { const x = by[id]; if (!x || section(ev, x.sec).kind === 'stand') return false; const row = rows[x.sec][x.r]; return [-1, 1].some(d => open(row[x.i + d]) && !open(row[x.i + 2 * d]) && (open(row[x.i + d]) && !(row[x.i + 2 * d] && isFree(ev, row[x.i + 2 * d].id)))); }); };
function best(ev, n, secs) {
  const { rows } = seatsOf(ev.map), T = ev.seats; let top = null, score = 1e9;
  for (const s of ev.map.sections) { if (secs && !secs.includes(s.id)) continue;
    if (s.kind === 'stand') { if (score <= 900) continue; const f = []; for (const row of rows[s.id]) { for (const x of row) if (!T[x.id] && f.push(x.id) === n) break; if (f.length === n) break; } if (f.length === n) { top = f; score = 900; } continue; }
    rows[s.id].forEach((row, r) => { if (r * 4 >= score) return; const L = row.length, f = row.map(x => !T[x.id]); let run = 0; for (let e = 0; e < L; e++) { run = f[e] && !row[e].mark ? run + 1 : 0; if (run < n) continue; const i = e - n + 1, one = (f[i - 1] && !f[i - 2]) || (f[e + 1] && !f[e + 2]), v = r * 4 + Math.abs(i + n / 2 - L / 2) + (one ? 200 : 0); if (v < score) { score = v; top = row.slice(i, e + 1).map(x => x.id); } } });
  } return top;
}
const lastSeat = ev => { const x = seatsOf(ev.map).list.find(s => !ev.seats[s.id]); return x ? [x.id] : null; };
const nearby = (ev, ids) => { const s = [...new Set(ids.map(seatSec))]; return best(ev, ids.length, s) || best(ev, ids.length); };

/* ---------- prices: one full price from the first display ---------- */
const priceParts = (ev, base) => { const tax = Math.round(base * ev.tax / 100), fee = ev.feeBy === 'buyer' ? Math.round(base * .02) : 0; return { base, tax, fee, full: base + tax + fee }; };
const priceOf = (ev, id) => priceParts(ev, ev.prices[section(ev, seatSec(id)).pg].base).full;
const total = (ev, ids, code) => { const sum = ids.reduce((a, id) => a + priceOf(ev, id), 0), c = code && ev.codes.find(c => c.code === code); return Math.round(sum * (1 - (c ? c.off : 0) / 100)); };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* ---------- orders and payment ---------- */
const newOrder = (ev, x) => { const o = { id: 'FG' + S.next++, ev: ev.id, t: now(), st: 'waiting', m: 'UPI', ref: [], log: [], ...x }; o.amt = o.amt ?? total(ev, o.seats, o.code); S.orders.push(o); return o; };
const olog = (o, text, by = 'Fairgate') => o.log.push({ t: now(), text, by });
/* Rule 4: one payment message changes an order at most once. Rule 3: a paid order ends with tickets or a refund. */
function payMessage(ev, o, msg) {
  o.msgs = o.msgs || []; if (o.msgs.includes(msg.id)) { o.dup = (o.dup || 0) + 1; return 'repeat'; } o.msgs.push(msg.id);
  if (!msg.ok) { if (o.st === 'waiting') { o.fails = (o.fails || 0) + 1; olog(o, 'Payment did not go through'); } return 'failed'; }
  if (o.st === 'paid') { o.ref.push({ t: now(), amt: o.amt, st: 'done', why: 'Paid twice', by: 'Fairgate' }); olog(o, 'A second payment was returned'); return 'returned'; }
  if (o.st === 'waiting' && o.seats.every(id => ev.seats[id] && ev.seats[id][1] === o.id)) return settle(ev, o, 'Payment confirmed');
  if (['expired', 'waiting', 'failed'].includes(o.st)) { release(ev, o); if (claim(ev, o.seats, o.id, 0).ok) return settle(ev, o, 'Payment came late. The seats were still free'); o.paid = o.amt; o.st = 'refunded'; o.ref.push({ t: now(), amt: o.amt, st: 'done', why: 'Paid after the seats were released', by: 'Fairgate' }); olog(o, 'Payment came late and the seats were gone. Full refund sent'); return 'refunded'; }
  return 'ignored';
}
function settle(ev, o, why) { o.seats.forEach(id => { ev.seats[id] = ['s', o.id]; }); o.st = 'paid'; o.paid = o.amt; o.paidAt = now(); olog(o, why); minute(ev).sold += o.seats.length; if (S.down.email) o.mail = 'wait'; return 'paid'; }
const refunded = o => o.ref.filter(r => r.st !== 'failed').reduce((a, r) => a + r.amt, 0);
function refund(o, amt, why, by, seats = []) { const ev = evt(o.ev); amt = Math.min(amt, (o.paid || 0) - refunded(o)); if (amt <= 0) return false; o.ref.push({ t: now(), amt, st: 'done', why, by }); seats.forEach(id => { if (ev.seats[id] && ev.seats[id][1] === o.id) delete ev.seats[id]; }); o.gone = [...(o.gone || []), ...seats]; if (refunded(o) >= o.paid) { o.st = 'refunded'; release(ev, o); } olog(o, `${inr(amt)} refunded: ${why}`, by); return true; }
function expire(ev) { const t = now(); for (const id in ev.seats) { const s = ev.seats[id]; if (s[0] === 'h' && s[2] && s[2] < t) { const o = ev.live ? ev.live[s[1]] : order(s[1]); delete ev.seats[id]; if (o && o.st === 'waiting') { o.st = 'expired'; olog(o, 'The hold ended. Seats went back on sale'); } } } }

/* ---------- the live sale ---------- */
const minute = ev => { const i = Math.max(0, Math.floor((now() - ev.opens) / MIN)); ev.mins = ev.mins || []; while (ev.mins.length <= i) ev.mins.push({ in: 0, sold: 0 }); return ev.mins[i]; };
const act = (ev, a, why = '', by = 'Fairgate') => ev.acts.unshift({ t: now(), a, why, by });
const FIRST = 'Aarav Diya Kabir Meher Rohan Sana Vikram Tara Imran Nisha Dev Pooja Arjun Zoya Harsh Mira Yash Leela Omkar Ritika Samir Kavya Neil Anjali Farah Jatin Ila Manav Sneha Tejas'.split(' '), LAST = 'Shah Patel Menon Iyer Khan Rao Desai Nair Joshi Kulkarni Sheikh Mehta Bose Reddy Pillai Trivedi Dutta Fernandes Solanki Kapadia'.split(' ');
const person = () => { const n = pick(FIRST) + ' ' + pick(LAST); return { b: n, em: n.toLowerCase().replace(' ', '.') + Math.floor(rnd() * 90 + 10) + '@mail.example', ph: '98' + String(Math.floor(rnd() * 1e8)).padStart(8, '0') }; };
const SIZE = [1, 2, 2, 2, 2, 3, 3, 4, 4], wish = ev => { const s = ev.map.sections.filter(x => rnd() < .5).map(x => x.id); return s.length ? s : null; };
function health(ev) {
  const c = counts(ev), d = S.down, pay = d.pay ? 6800 + Math.round(rnd() * 900) : 820 + Math.round(rnd() * 320), fail = d.pay ? 18 : 2, w = [];
  if (d.db) w.push(['bad', 'Main database is not answering', 'Sales are paused. Confirmed sales are safe on the standby copy.']);
  if (d.beacon && ev.phase === 'closed') w.push(['bad', 'Public random value is late', 'The sale waits until it arrives.']);
  if (d.pay) w.push(['warn', 'Payments are slow', `They take ${(pay / 1000).toFixed(1)} s. Usual time is about 1 s.`]);
  if (ev.q.rebuild > now()) w.push(['warn', 'Queue memory was lost', 'Places are being rebuilt from the saved list. Entry waits.']);
  if (d.server) w.push(['info', 'One of four servers stopped', 'The other three carry the sale.']);
  if (d.bots) w.push(['warn', 'Unusual traffic', 'New entries jumped. They join behind everyone and get another check.']);
  if (d.email) w.push(['info', 'Email is delayed', 'Tickets are still in each buyer’s account.']);
  if (c.h > 90) w.push(['warn', 'Many seats are on hold', `${c.h} seats are waiting for payment.`]);
  const paid = ordersOf(ev).filter(o => o.st === 'paid').reduce((a, o) => a + o.seats.length - (o.gone || []).length, 0); if (paid !== c.s) w.push(['bad', 'Tickets and seats do not match', `${paid} tickets, ${c.s} sold seats.`]);
  return { pay, fail, w, level: w.some(x => x[0] === 'bad') ? 'bad' : w.some(x => x[0] === 'warn') ? 'warn' : 'good', c };
}
const stopped = ev => ev.q.paused || S.down.db || ev.q.rebuild > now();
/* Moves the sale on by a few seconds. Entry speed follows checkout health, never a fixed guess */
function step(ev, secs) {
  if (ev.phase !== 'selling') return; const t = now(), q = ev.q; expire(ev);
  if (q.rebuild && q.rebuild <= t) { q.rebuild = 0; act(ev, 'Queue rebuilt, entry continues', `${ev.n.toLocaleString('en-IN')} places match the saved list`); }
  if (S.down.db) { if (!q.db) { q.db = 1; act(ev, 'Sales paused by Fairgate', 'Main database stopped'); } return; } if (q.db) { q.db = 0; act(ev, 'Sales resumed by Fairgate', 'Standby copy has every confirmed sale'); }
  if (q.auto) { const was = q.rate; q.rate = S.down.pay ? Math.max(4, q.rate * .8) : Math.min(q.max, q.rate * 1.05); if (S.down.pay && was > 8 && q.rate <= 8) act(ev, 'Entry slowed by Fairgate', 'Payments are slow'); }
  if (S.down.bots) { ev.n += Math.round(secs * 4); }
  if (!stopped(ev) && counts(ev).free > 0) { q.acc = (q.acc || 0) + q.rate * secs / 60; while (q.acc >= 1 && q.called < ev.n) { q.called++; const i = entryAt(ev, q.called); if (ev.removed[i]) continue; q.acc--; minute(ev).in++; if (S.my[ev.id] && S.my[ev.id].i === i) { Object.assign(S.my[ev.id], { called: t, until: t + ev.window * MIN }); continue; } if (rnd() < .12) q.missed++; else q.inside.push({ p: q.called, at: t + (15 + rnd() * 80) * 1000 }); } }
  for (const b of q.inside) { if (b.at > t) continue;
    if (!b.o) { const n = pick(SIZE), ids = best(ev, n, wish(ev)) || best(ev, n) || best(ev, 1) || lastSeat(ev); if (!ids) { b.out = 1; continue; } const o = newOrder(ev, { ...person(), seats: ids, m: rnd() < .72 ? 'UPI' : 'Card' }); claim(ev, ids, o.id, t + HOLD); b.o = o.id; b.at = t + (12 + rnd() * 60) * 1000 * (S.down.pay ? 4 : 1); }
    else { const o = order(b.o); if (!o || o.st !== 'waiting') { b.out = 1; continue; } if (rnd() < (S.down.pay ? .18 : .05)) { payMessage(ev, o, { id: o.id + '-f' + (o.fails || 0), ok: false }); b.at = t + 25000; if (o.fails > 2) { release(ev, o); o.st = 'failed'; b.out = 1; } } else { payMessage(ev, o, { id: o.id + '-p', ok: true }); b.out = 1; } } }
  q.inside = q.inside.filter(b => !b.out);
  const c = counts(ev); if (!c.free && !c.h) { ev.phase = 'soldout'; ev.ended = t; act(ev, 'Sold out', 'Everyone still waiting was told at once'); }
}
/* Moves an event through its waiting room times */
const beaconFor = ev => ({ round: 482100 + (ev.closes / MIN | 0) % 9000, v: sha256('public-beacon/' + ev.id + '/' + ev.opens) });
function advanceRoom(ev) {
  const t = now(); if (ev.phase === 'soon' && t >= ev.room) { ev.phase = 'room'; act(ev, 'Waiting room opened'); }
  if (ev.phase === 'room' && t >= ev.closes) { ev.phase = 'closed'; ev.listN = ev.n; ev.fp = fingerprint(codes(ev, ev.n)); act(ev, 'Entry list closed', 'Fingerprint published before the random value existed'); }
  if (ev.phase === 'closed' && t >= ev.closes + 2 * MIN && !S.down.beacon) { const b = beaconFor(ev); ev.random = b.v; ev.round = b.round; ev.phase = 'drawn'; act(ev, 'Random order published', `Public round ${b.round}`); }
  if (ev.phase === 'drawn' && t >= ev.opens) { ev.phase = 'selling'; act(ev, 'Sale opened'); }
  const my = S.my[ev.id]; if (my && my.until && my.until < t && !my.entered) { my.missed = true; my.until = 0; ev.q.missed++; }
}
const tick = (secs, only) => { for (const ev of S.events) { if (!ev.waiting || (only && ev.id !== only)) continue; if (ev.phase === 'room' && S.traffic && rnd() < .5) ev.n += Math.floor(rnd() * 4); advanceRoom(ev); step(ev, secs); } };
/* With an event id, only that event moves on. Other running sales keep their own clock */
const later = (ev, ms) => { for (const k of ['room', 'closes', 'opens']) ev[k] += ms; ev.acts.forEach(a => { a.t += ms; }); ev.q.inside.forEach(b => { b.at += ms; }); if (ev.q.rebuild) ev.q.rebuild += ms; Object.values(ev.seats).forEach(s => { if (s[0] === 'h' && s[2]) s[2] += ms; }); ordersOf(ev).forEach(o => { o.t += ms; if (o.paidAt) o.paidAt += ms; o.log.concat(o.ref).forEach(x => { x.t += ms; }); }); const my = S.my[ev.id]; if (my && my.until) my.until += ms; };
const skip = (ms, only) => { if (only) S.events.filter(e => e.id !== only && ['room', 'closed', 'drawn', 'selling'].includes(e.phase)).forEach(e => later(e, ms)); for (let left = ms; left > 0; left -= 10000) { S.skew += Math.min(left, 10000); tick(Math.min(left, 10000) / 1000, only); } };

/* ---------- tickets and entry ---------- */
const ticketCode = (id, v = 1) => 'FG1' + sha256(`fairgate-demo/${id}/${v}`).slice(0, 21).toUpperCase();
const tickets = o => o.seats.map((s, i) => { const id = `${o.id}-${i + 1}`; return { id, seat: s, o: o.id, ev: o.ev, holder: (o.names || [])[i] || o.b, v: 1, ...S.tix[id] }; }).filter(t => !(o.gone || []).includes(t.seat));
const ticket = id => { const o = order(id.split('-')[0]); return o && o.st === 'paid' && tickets(o).find(t => t.id === id); };
const setTix = (id, x) => { S.tix[id] = { ...S.tix[id], ...x }; };
const reissue = (id, x, why, by) => { const t = ticket(id); if (!t || t.used) return false; setTix(id, { v: t.v + 1, ...x }); olog(order(t.o), `${why}. The old code stopped working`, by); return true; };
const gateOf = (ev, seat) => section(ev, seatSec(seat)).gate;
function findCode(ev, code) { code = code.trim().toUpperCase(); for (const o of ordersOf(ev)) { if (!['paid', 'refunded'].includes(o.st)) continue; for (let i = 0; i < o.seats.length; i++) { const id = `${o.id}-${i + 1}`, cur = (S.tix[id] || {}).v || 1; for (let v = cur; v > 0; v--) if (ticketCode(id, v) === code) return { id, old: v < cur, dead: o.st !== 'paid' || (o.gone || []).includes(o.seats[i]) }; } } return null; }
const RES = { ok: ['Go in', 'good'], used: ['Already used', 'bad'], gate: ['Wrong gate', 'warn'], old: ['Old ticket', 'bad'], dead: ['Refunded ticket', 'bad'], bad: ['Not a ticket', 'bad'], early: ['Too early', 'warn'] };
function scan(code, x = {}) {
  const g = S.gate, ev = evt(g.ev), f = findCode(ev, code), done = (r, id, note) => { const e = { t: now(), r, id, note, gate: g.gate, by: g.n, off: g.offline }; S.scans.unshift(e); return e; };
  if (!f) return done('bad', null, 'This code was not made by Fairgate'); if (f.dead) return done('dead', f.id, 'This order was refunded'); if (f.old) return done('old', f.id, 'It was sent to someone else or replaced');
  const t = ticket(f.id), gate = gateOf(ev, t.seat), other = g.remote.find(r => r.id === t.id && !r.seen);
  if (now() < ev.doors) return done('early', t.id, `Doors open at ${clockT(ev.doors)}`);
  if (t.used && !(g.offline && t.used.t > g.list) && !(ev.reentry && t.used.out)) return done('used', t.id, `Used at ${clockT(t.used.t)}, ${t.used.gate} gate`);
  if (other && g.offline && g.lan) return done('used', t.id, `Used at the ${other.gate} gate. Shared by the local network`);
  if (gate !== g.gate && !x.force) return done('gate', t.id, `Send them to the ${gate} gate`);
  setTix(t.id, { used: { t: now(), gate: g.gate, off: g.offline } }); if (g.offline) g.queue.push(t.id); return done('ok', t.id, seatName(ev, t.seat));
}
/* After a lost connection, two scanners may both have accepted one copied ticket. This finds them. */
function sync() { const g = S.gate, clash = g.remote.filter(r => !r.seen && g.queue.includes(r.id)); g.remote.forEach(r => { r.seen = true; if (!g.queue.includes(r.id)) setTix(r.id, { used: { t: r.t, gate: r.gate } }); }); clash.forEach(r => S.scans.unshift({ t: now(), r: 'used', id: r.id, note: `Also accepted at the ${r.gate} gate while you were offline`, gate: g.gate, by: 'Fairgate', clash: true })); const n = g.queue.length; g.queue = []; g.offline = false; g.list = now(); return { n, clash }; }

/* ---------- a new seat map after tickets were sold ---------- */
const moveNeeded = (ev, map) => { const { by } = seatsOf(map); return ordersOf(ev).filter(o => ['paid', 'waiting'].includes(o.st) && o.seats.some(s => !by[s] && !(o.gone || []).includes(s))); };
function movePlan(ev, map) { const test = { ...ev, map, seats: clone(ev.seats) }, { by } = seatsOf(map); Object.keys(test.seats).forEach(id => { if (!by[id]) delete test.seats[id]; }); return moveNeeded(ev, map).map(o => { const lost = o.seats.filter(s => !by[s]), pg = (section(ev, seatSec(lost[0])) || {}).pg, same = map.sections.filter(s => s.pg === pg).map(s => s.id), to = best(test, lost.length, same) || best(test, lost.length); if (to) claim(test, to, o.id, 0); return { o: o.id, lost, to }; }); }
function applyMap(ev, map, plan) { plan.forEach(p => { const o = order(p.o); p.lost.forEach(s => delete ev.seats[s]); if (p.to) { p.to.forEach(s => { ev.seats[s] = [o.st === 'paid' ? 's' : 'h', o.id, now() + HOLD]; }); o.seats = o.seats.map(s => p.lost.includes(s) ? p.to[p.lost.indexOf(s)] : s); olog(o, `Seat moved to ${p.to.join(', ')}. The buyer can refuse and get a refund`); } }); const no = plan.filter(p => !p.to); ev.map = map; const { by } = seatsOf(map); Object.keys(ev.seats).forEach(id => { if (!by[id]) delete ev.seats[id]; }); no.forEach(p => { const o = order(p.o); if (o.st === 'paid') refund(o, p.lost.reduce((a, s) => a + o.amt / o.seats.length, 0), 'The seat no longer exists', 'Fairgate', p.lost); }); }

/* ---------- practice sale: simulated buyers against the same seat and payment rules ---------- */
function practice(ev, opt) {
  const t0 = now(), T = { ...clone(ev), id: 'practice', live: {}, mins: [], seats: Object.fromEntries(Object.entries(ev.seats).filter(x => x[1][0] === 'k').map(([k, v]) => [k, v.slice()])) }; T.map = ev.map;
  const list = []; for (let i = 0; i < opt.buyers; i++) list.push('G' + sha256('p/' + opt.buyers + '/' + i).slice(0, 9)); const ord = drawOrder(list, sha256('practice/' + opt.buyers)); if (opt.cache) { const again = drawOrder(list, sha256('practice/' + opt.buyers)); if (again.some((x, i) => x !== ord[i])) throw new Error('order changed'); }
  const R = { buyers: opt.buyers, bots: 0, refused: 0, repeats: 0, late: 0, returned: 0, orders: 0, double: 0, lost: 0, over: 0, called: 0, failover: 0 }, owner = {}, mail = [], keep = S.orders; let p = 0, oid = 0; S.orders = [];
  while (p < ord.length && counts(T).free > 0) {
    const wave = []; while (wave.length < 24 && p < ord.length) { const i = ord[p++]; R.called++; if (opt.bots && i % 10 < 3) { R.bots++; if (i % 10 < 2) continue; } wave.push(i); }
    /* everyone in one wave looks at the same picture of free seats, so they really do collide */
    const look = { ...T, seats: { ...T.seats } }, want = wave.map(() => best(look, pick(SIZE), wish(T)) || best(look, 1) || lastSeat(look));
    want.forEach((ids, k) => { if (!ids) return; let got = null; for (let j = 0; j < 4 && ids; j++) { const id = 'P' + (++oid); if (claim(T, ids, id, t0 + HOLD).ok) { got = { id, ev: ev.id, st: 'waiting', seats: ids, amt: 100, ref: [], log: [], t: t0 }; break; } R.refused++; ids = nearby(T, ids) || best(T, 1) || lastSeat(T); } if (!got) return; T.live[got.id] = got; R.orders++; if (rnd() < .06) { release(T, got); got.st = 'expired'; if (rnd() < .5) { mail.push([got, 'late']); } } else mail.push([got, 'pay']); });
    if (opt.stop && !R.failover && counts(T).free < counts(T).all / 2) { R.failover = 1; const saved = JSON.stringify(T.seats); T.seats = JSON.parse(saved); }
    if (opt.msgs) mail.sort(() => rnd() - .5); while (mail.length > (counts(T).free ? 12 : 0)) { const [o, k] = mail.shift(), m = { id: o.id + '-p', ok: true }, r = payMessage(T, o, m); if (k === 'late') { R.late++; if (r === 'refunded') R.returned++; } if (opt.msgs && rnd() < .3 && payMessage(T, o, m) === 'repeat') R.repeats++; }
  }
  while (mail.length) { const [o] = mail.shift(); payMessage(T, o, { id: o.id + '-p', ok: true }); }
  for (const o of Object.values(T.live)) { if (o.st === 'paid') o.seats.forEach(s => { if (owner[s]) R.double++; owner[s] = o.id; if (!T.seats[s] || T.seats[s][1] !== o.id) R.lost++; }); else if (o.paid && refunded(o) < o.paid) R.lost++; }
  const c = counts(T); R.sold = c.s; R.over = Math.max(0, Object.keys(owner).length - (c.all - c.k)); R.unsold = c.free + c.h; S.orders = keep; R.min = Math.round(R.called / 45); R.pass = !R.double && !R.lost && !R.over; R.t = now(); R.opt = opt; return R;
}

/* ---------- QR code: version 2, level L, mask 0. Holds up to 32 characters ---------- */
function qr(text) {
  const N = 25, bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); }; put(4, 4); put(text.length, 8); for (const c of text) put(c.charCodeAt(0), 8); put(0, Math.min(4, 272 - bits.length)); while (bits.length % 8) bits.push(0);
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 236; d.length < 34; p ^= 253) d.push(p);
  const mul = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a & 128 ? 285 : 0); } return r; }; let g = [1], a = 1; for (let i = 0; i < 10; i++) { const n = [...g, 0]; g.forEach((x, j) => { n[j + 1] ^= mul(x, a); }); g = n; a = mul(a, 2); }
  const e = [...d, ...Array(10).fill(0)]; for (let i = 0; i < 34; i++) { const f = e[i]; if (f) g.forEach((x, j) => { e[i + j] ^= mul(x, f); }); } const all = [...d, ...e.slice(34)].flatMap(b => [7, 6, 5, 4, 3, 2, 1, 0].map(i => b >> i & 1));
  const m = Array.from({ length: N }, () => Array(N).fill(null)), box = (x, y) => { for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) if (m[y + r] && x + c >= 0 && x + c < N) { const q = Math.max(Math.abs(r - 3), Math.abs(c - 3)); m[y + r][x + c] = q === 3 || q < 2 ? 1 : 0; } }; box(0, 0); box(N - 7, 0); box(0, N - 7);
  for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) m[18 + r][18 + c] = Math.max(Math.abs(r), Math.abs(c)) === 1 ? 0 : 1; for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = i % 2 ? 0 : 1;
  const F = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0]; for (let i = 0; i < 15; i++) { const b = F[i]; if (i < 6) m[8][i] = b; else if (i === 6) m[8][7] = b; else if (i === 7) m[8][8] = b; else if (i === 8) m[7][8] = b; else m[14 - i][8] = b; if (i < 7) m[N - 1 - i][8] = b; else m[8][N - 15 + i] = b; } m[N - 8][8] = 1;
  let k = 0, up = true; for (let x = N - 1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < N; i++) { const y = up ? N - 1 - i : i; for (const c of [x, x - 1]) if (m[y][c] === null) { m[y][c] = (all[k++] || 0) ^ ((y + c) % 2 ? 0 : 1); } } up = !up; } return m;
}
