/* The conversation. It decides what to say next; only book(), moveVisit() and cancelVisit() change the calendar. */
const STATES = ['Greeting', 'Understand', 'Identify', 'Collect', 'Offer', 'Confirm', 'Save', 'Close'];
const STEP_STATE = { understand: 'Understand', advice: 'Understand', feesvc: 'Understand', svc: 'Collect', planned: 'Collect', when: 'Collect', change: 'Collect', name: 'Identify', dob: 'Identify', four: 'Identify', pick: 'Offer', confirm: 'Confirm', cancelok: 'Confirm', msgask: 'Take message', msg: 'Take message', more: 'Close' };
const cfgOf = c => (S.versions.find(v => v.id === c.ver) || liveVersion()).cfg;
const liveVersion = () => S.versions.find(v => v.status === 'live');
const pickVersion = n => { const t = S.versions.find(v => v.status === 'trial'); return t && (n * 37) % 100 < t.pct ? t.id : liveVersion().id; };
const lastLine = c => c.lines[c.lines.length - 1];
const callSecs = c => { const l = lastLine(c); return l ? Math.round(l.at + l.d) : 0; };
function put(c, l) { const p = lastLine(c); l.at = p ? Math.round((p.at + p.d + (l.w === 'x' ? 0 : .6)) * 10) / 10 : 0; l.d = l.w === 'x' ? .5 : Math.max(1.2, Math.min(11, Math.round(l.t.length / 1.5) / 10)); c.lines.push(l); return l; }
const act = (c, t, x = {}) => put(c, { w: 'x', t, ...x });
/* Reply times are sample values. A real service would measure them. */
const sampleMs = c => 620 + (c.no * 131 + c.lines.length * 97) % 640 + ((c.no + c.lines.length) % 23 === 0 ? 700 : 0);
function say(c, key, v = {}) { return put(c, { w: 'a', k: key, t: L[key][c.lang](v), en: c.lang === 'en' ? undefined : L[key].en(v), ms: sampleMs(c) }); }
function ask(c, step, key, v = {}) { c.x.step = step; c.x.last = { key, v }; c.state = STEP_STATE[step]; return say(c, key, v); }
const repeat = c => c.x.last ? say(c, c.x.last.key, c.x.last.v) : ask(c, 'understand', 'help');
const fillAll = (text, b) => Object.fromEntries(['en', 'hi', 'gu'].map(l => [l, (text[l] || '').replace(/\{(\w+)\}/g, (m, k) => ({ hours: hoursText(l, b), branch: sayBranch(l, b), address: branch(b).address, parking: branch(b).parking, directions: branch(b).directions, phone: S.clinic.phone, clinic: S.clinic.name })[k] ?? m)]));
function hoursText(l, b) { const h = branch(b).hours, w = h[1], s = h[6], r = x => x ? { en: `${sayTime('en', x[0])} to ${sayTime('en', x[1])}`, hi: `${sayTime('hi', x[0])} से ${sayTime('hi', x[1])} तक`, gu: `${sayTime('gu', x[0])}થી ${sayTime('gu', x[1])} સુધી` }[l] : { en: 'closed', hi: 'बंद', gu: 'બંધ' }[l]; return { en: `${r(w)} on weekdays and ${r(s)} on Saturday`, hi: `सोमवार से शुक्रवार ${r(w)} और शनिवार ${r(s)}`, gu: `સોમવારથી શુક્રવાર ${r(w)} અને શનિવારે ${r(s)}` }[l]; }
const onDuty = () => S.deskFree ? S.ops.handover.filter(h => { const m = member(h.who); return m && m.on && nowMin() >= h.from && nowMin() < h.to; }) : [];
const clinicOpen = () => { const h = openHours('nav', S.today); return !!h && nowMin() >= h[0] && nowMin() < h[1] && !(h[2] && nowMin() >= h[2] && nowMin() < h[3]); };

function startCall(o) {
  const no = ++S.cseq, c = { id: 'C' + no, no, date: S.today, at: S.clock, phone: o.phone, lang: 'en', lines: [], live: true, state: 'Greeting', x: { step: 'understand', miss: 0, quiet: 0, id: {}, skip: 0 }, ver: o.ver || pickVersion(no), branch: 'nav', rec: S.ops.record, script: o.script, src: o.src || 'Phone', used: {}, wait: 1 };
  c.lang = cfgOf(c).langs[0]; S.calls.unshift(c);
  if (S.ops.blocklist.includes(o.phone)) { act(c, 'Blocked number. The clinic chose to block it.'); c.outcome = 'Blocked'; finish(c, 'blocked'); return c; }
  if (S.outage) { put(c, { w: 'a', k: 'outage', t: 'Recorded message: We are connecting you to our team.', ms: 0 }); act(c, 'The voice service is down. The fallback played a recording.', { tone: 'urgent' }); ring(c, 'Voice service is down'); return c; }
  if (S.ops.paused || !S.ops.live) { ring(c, S.ops.paused ? 'The assistant is paused' : 'The assistant is not live yet'); return c; }
  if ((S.ops.when === 'closed' && clinicOpen()) || (S.ops.when !== 'always' && S.ops.when !== 'closed' && onDuty().length)) { c.first = true; ring(c, S.ops.when === 'rings' ? `Staff have ${S.ops.rings} rings to answer first` : S.ops.when === 'busy' ? 'Staff answer first. The assistant takes over when the line is busy' : 'The clinic is open, so staff answer'); return c; }
  greet(c); return c;
}
function greet(c) { const g = cfgOf(c).greet; c.state = 'Greeting'; ask(c, 'understand', 'greet', { text: g[c.lang].replace('{clinic}', S.clinic.name), en: '' }); c.lines[c.lines.length - 1].en = c.lang === 'en' ? undefined : g.en.replace('{clinic}', S.clinic.name); if (c.rec) say(c, 'rec'); c.state = 'Greeting'; c.x.last = { key: 'help', v: {} }; }

function ring(c, why, urgent) {
  c.why = why; c.state = c.risk === 'urgent' ? 'Emergency' : 'Staff handover'; const who = onDuty();
  if (!who.length) { act(c, S.deskFree ? 'Nobody is on duty for handovers now' : 'Nobody at the desk is free'); return noAnswer(c); }
  c.ring = 9; act(c, `Calling ${member(who[0].who).n}. Reason: ${why}`, { tone: urgent ? 'urgent' : '' });
}
function handover(c, why) { say(c, 'person'); c.outcome = c.outcome || 'Passed to staff'; ring(c, why); }
function noAnswer(c) {
  c.ring = 0;
  if (c.first) { c.first = false; act(c, 'Staff did not answer, so the assistant did'); c.why = ''; return greet(c); }
  c.outcome = c.risk === 'urgent' ? 'Emergency' : c.appt ? c.outcome : 'Call-back';
  addBack(c, 'urgent', c.why); act(c, 'Nobody answered. Added to the top of the call-back list.', { tone: 'urgent' });
  if (c.risk === 'urgent') { say(c, 'emergNo'); return finish(c, 'emergency'); }
  if (S.outage) return finish(c, 'outage');
  ask(c, 'msgask', 'busy');
}
function emergency(c, words) { c.risk = 'urgent'; c.outcome = 'Emergency'; c.heard = words; dropHolds(c.id); say(c, 'emergency', { text: S.emergency.text[c.lang], en: S.emergency.text.en }); lastLine(c).en = c.lang === 'en' ? undefined : S.emergency.text.en; act(c, `Emergency phrase heard: “${words}”. Booking stopped.`, { tone: 'urgent' }); ring(c, 'Possible emergency', true); }
function emergencyIn(raw) { const t = ` ${norm(raw)} `; for (const l of ['en', 'hi', 'gu']) for (const p of [...EMERGENCY[l], ...S.emergency.extra[l]]) if (p.trim() && t.includes(' ' + norm(p))) return p; return null; }
const DUE = { urgent: 10, soon: 60, normal: 240 };
function addBack(c, urgency, reason, note) {
  let b = S.backs.find(b => b.call === c.id && b.status !== 'Done'); const rank = ['normal', 'soon', 'urgent'];
  if (!b) { b = { id: nid('b'), call: c.id, phone: c.phone, name: c.name || c.x.name || '', lang: c.lang, reason, urgency, date: S.today, at: nowMin(), due: nowMin() + DUE[urgency], who: '', status: 'Open', notes: [], tries: 0 }; S.backs.unshift(b); }
  else { if (rank.indexOf(urgency) > rank.indexOf(b.urgency)) { b.urgency = urgency; b.due = b.at + DUE[urgency]; } }
  if (note) b.message = note; return b;
}
function logUnknown(c, raw, en) { const k = norm(raw), u = S.unknown.find(u => norm(u.q) === k); if (u) { u.count++; if (!u.calls.includes(c.id)) u.calls.push(c.id); } else S.unknown.unshift({ id: nid('u'), q: raw, en, lang: c.lang, count: 1, calls: [c.id], date: S.today }); }
function miss(c) { const x = c.x; x.miss++; c.unclear = (c.unclear || 0) + 1; if (x.miss >= cfgOf(c).miss) return handover(c, 'Not understood twice'); say(c, 'miss'); repeat(c); }

/* ---------- understanding ---------- */
function readService(c, t) { for (const w of cfgOf(c).words) if (norm(w.text) && ` ${t}`.includes(' ' + norm(w.text))) return w.svc; for (const k in SVC_WORDS) if (has(t, SVC_WORDS[k])) return k; return null; }
function grab(c, t) {
  const x = c.x, got = {}, s = readService(c, t), d = S.doctors.find(d => has(t, d.keys)), b = S.branches.find(b => [b.say.en, b.say.hi, b.say.gu].some(n => ` ${t} `.includes(` ${norm(n)}`))), ph = readPhone(t);
  const date = readDate(t), part = readPart(t), at = readTime(t);
  if (s && x.intent !== 'move' && s !== x.svc) { x.svc = got.svc = s; x.planned = null; }
  if (d) x.doc = got.doc = d.id; if (b) x.branch = got.branch = b.id; if (ph) { x.phone = ph; got.phone = ph; act(c, `Number for messages: ${phoneText(ph)}`); }
  if (date) { x.date = got.date = date; if (!part) x.part = null; if (at == null) x.at = null; } if (part) { x.part = got.part = part; if (at == null) x.at = null; } if (at != null) { x.at = got.at = at; if (!part) x.part = null; }
  if (Object.keys(got).length) { x.skip = 0; x.miss = 0; } return got;
}
const answerFor = t => S.answers.filter(a => a.on).map(a => [a, a.keys.split('|').filter(k => has(t, k)).length]).filter(a => a[1]).sort((a, b) => b[1] - a[1]).map(a => a[0])[0];
const isAsking = (raw, t) => /[?？]/.test(raw) || has(t, W.question);

function hear(c, text, o = {}) {
  if (!c.live) return;
  const raw = String(text || '').trim().slice(0, 400), t = norm(raw), x = c.x, noise = raw.startsWith('[');
  if (o.cut) { const l = lastLine(c); if (l && l.w === 'a') { l.cut = true; c.cuts = (c.cuts || 0) + 1; } }
  put(c, { w: 'c', t: raw || '(silence)', en: o.en, conf: noise ? .31 : raw ? .88 + (c.lines.length * 7 + c.no) % 11 / 100 : undefined });
  if (c.staff) return;
  const em = emergencyIn(raw); if (em) return emergency(c, em);
  if (c.ring) return;
  if (!t) { x.quiet++; if (x.quiet >= 2) return finish(c, 'silent'); return say(c, 'silent'); }
  x.quiet = 0; if (noise) return miss(c);
  const al = askedLang(t), langs = cfgOf(c).langs;
  if (al && langs.includes(al)) { if (al !== c.lang) { c.lang = al; act(c, `Changed to ${LANG[al]}`); say(c, 'switched'); } if (t.split(' ').length <= 6) return repeat(c); }
  else { const h = heardLang(raw, t); if (h && h !== c.lang && langs.includes(h)) { act(c, `${LANG[h]} heard. Changed from ${LANG[c.lang]}.`); c.lang = h; } }
  const step = x.step;
  if (step !== 'msg' && has(t, W.person)) return handover(c, 'Asked for a person');
  if (has(t, W.wrong) && ['understand', 'more'].includes(step)) { c.outcome = 'Wrong number'; say(c, 'wrong'); return finish(c, 'wrong'); }
  if (has(t, W.repeat)) return repeat(c);
  if (step === 'msg') { c.outcome = ['Booked', 'Moved', 'Cancelled', 'Call-back'].includes(c.outcome) ? c.outcome : 'Message taken'; addBack(c, 'normal', c.why || 'Left a message', raw); act(c, 'Message added to the call-back list'); return ask(c, 'more', 'gotMsg'); }
  if (step === 'name') { const n = readName(raw); if (n.length < 2 || !/\p{L}/u.test(n)) return miss(c); x.miss = 0; if (x.intent === 'book') { x.name = n; return nextBook(c); } x.id.name = n; return identify(c); }
  if (step === 'dob') { const d = readBirth(t); if (!d) return miss(c); x.id.dob = d; return identify(c); }
  if (step === 'four') { const d = t.replace(/\D/g, ''); if (d.length < 4) return miss(c); x.id.four = d.slice(-4); return identify(c); }
  if (has(t, W.family) && has(t, W.asking) && !has(t, W.wanting)) { say(c, 'privacy'); act(c, 'Did not say whether this person is a patient'); if (!c.outcome) c.outcome = 'Answered'; if (!x.intent) { x.step = 'more'; c.state = 'Close'; } return; }
  if (has(t, W.advice)) { if (!c.outcome) c.outcome = 'Answered'; return ask(c, 'advice', 'advice'); }
  if (step === 'feesvc') { const s = readService(c, t); if (!s) return miss(c); return tellFee(c, s); }
  if (has(t, W.fee) && (isAsking(raw, t) || step === 'understand')) { const s = readService(c, t) || x.svc; return s ? tellFee(c, s) : ask(c, 'feesvc', 'ask_svc'); }
  if (isAsking(raw, t) || (['understand', 'more'].includes(step) && !has(t, W.book))) { const a = answerFor(t); if (a) return tell(c, a); }
  return (STEP[step] || STEP.understand)(c, raw, t, o);
}
function afterAnswer(c) { c.x.miss = 0; if (!c.outcome) c.outcome = 'Answered'; if (c.x.intent) repeat(c); else ask(c, 'more', 'more'); }
function tell(c, a) { const old = a.review < S.today; say(c, 'answer', { text: fillAll(a.text, c.x.branch || 'nav') }); act(c, `Approved answer used: ${a.q}${old ? ' (review date has passed)' : ''}`); if (!a.text[c.lang]) act(c, `No ${LANG[c.lang]} version of this answer yet`); (c.answers ??= []).push(a.id); afterAnswer(c); }
function tellFee(c, s) { say(c, 'fee', { svc: s }); act(c, `Fee read from ${svc(s).n}`); afterAnswer(c); }

const STEP = {
  understand(c, raw, t, o) {
    const x = c.x, got = grab(c, t);
    if (has(t, W.cancel)) { x.intent = 'cancel'; c.purpose = 'Cancel a visit'; return identify(c); }
    if (has(t, W.move)) { x.intent = 'move'; c.purpose = 'Move a visit'; return identify(c); }
    if (has(t, W.book) || got.svc) { x.intent = 'book'; c.purpose = x.svc ? `Book: ${svc(x.svc).n}` : 'Book a visit'; x.miss = 0; return nextBook(c); }
    if (has(t, W.message)) return ask(c, 'msg', 'ask_msg');
    if (x.step === 'more' && (has(t, W.no) || has(t, W.thanks))) return finish(c, 'bye');
    if (has(t, W.thanks)) return finish(c, 'bye');
    if (isAsking(raw, t)) { logUnknown(c, raw, o.en); c.purpose = c.purpose || 'Question'; c.unknown = true; act(c, 'No approved answer. Added to questions for the team.'); return ask(c, 'msgask', 'unknown'); }
    if (x.step === 'more' && has(t, W.yes)) return ask(c, 'understand', 'help');
    miss(c);
  },
  advice(c, raw, t, o) { if (has(t, W.no) && !has(t, W.book)) return finish(c, 'bye'); return STEP.understand(c, raw, t, o); },
  svc(c, raw, t) { grab(c, t); if (!c.x.svc) return miss(c); c.purpose = `Book: ${svc(c.x.svc).n}`; nextBook(c); },
  planned(c, raw, t) { const x = c.x; if (has(t, W.no)) { x.svc = 'check'; act(c, 'Not planned yet, so a check-up comes first'); } else if (has(t, W.yes)) x.planned = true; else return miss(c); x.miss = 0; nextBook(c); },
  when(c, raw, t) { const g = grab(c, t); if (!g.date && !g.part && g.at == null && !g.doc) return miss(c); offer(c); },
  pick(c, raw, t) {
    const x = c.x, d = readDate(t), p = readPart(t), a = readTime(t);
    if (has(t, W.other)) { x.skip = (x.skip || 0) + x.slots.length; return offer(c); }
    let hit = x.slots.filter(s => (d == null || s.date === d) && (a == null || s.start === a) && (p == null || (p === 'am') === (s.start < 720)));
    if (d == null && a == null && p == null) hit = has(t, W.second) && x.slots[1] ? [x.slots[1]] : has(t, W.first) || has(t, W.yes) ? [x.slots[0]] : [];
    if (hit.length) { x.slot = hit[0]; x.miss = 0; return toConfirm(c); }
    if (d || p || a != null || Object.keys(grab(c, t)).length) { grab(c, t); return offer(c); }
    if (has(t, W.no)) { x.skip = (x.skip || 0) + x.slots.length; return offer(c); }
    miss(c);
  },
  confirm(c, raw, t) { const x = c.x; if (has(t, W.no)) { const g = grab(c, t); return Object.keys(g).length ? nextBook(c) : ask(c, 'change', 'change'); } if (has(t, W.yes)) return saveIt(c); const g = grab(c, t); if (Object.keys(g).length) return x.intent === 'move' ? offer(c) : nextBook(c); miss(c); },
  change(c, raw, t) { const x = c.x, g = grab(c, t); if (!Object.keys(g).length) return ask(c, 'when', 'ask_when'); return x.intent === 'move' ? offer(c) : nextBook(c); },
  cancelok(c, raw, t) { const x = c.x; if (has(t, W.no)) { x.intent = null; return ask(c, 'more', 'more'); } if (!has(t, W.yes) && !has(t, W.cancel)) return miss(c); const a = appt(x.appt); c.state = 'Save'; const w = cancelVisit(a, 'Cancelled by phone'); c.outcome = 'Cancelled'; c.appt = a.id; act(c, `Cancelled visit ${a.id}`); if (w) act(c, `Offered the free time to ${pat(w.patient).name} from the waiting list`); message('cancelled', pat(a.patient), a); c.x = fresh(); ask(c, 'more', 'cancelled'); },
  msgask(c, raw, t) { if (has(t, W.no) || has(t, W.thanks)) return finish(c, 'bye'); if (has(t, W.yes) || t.split(' ').length < 3) return ask(c, 'msg', 'ask_msg'); c.x.step = 'msg'; c.outcome = c.outcome === 'Call-back' ? c.outcome : 'Message taken'; addBack(c, 'normal', c.why || 'Left a message', raw); act(c, 'Message added to the call-back list'); ask(c, 'more', 'gotMsg'); }
};
STEP.more = STEP.understand;
const fresh = () => ({ step: 'more', miss: 0, quiet: 0, id: {}, skip: 0 });
function nextBook(c) {
  const x = c.x; if (!x.svc) return ask(c, 'svc', 'ask_svc');
  if (svc(x.svc).plan && x.planned == null) return ask(c, 'planned', 'ask_planned', { svc: x.svc });
  if (!x.name) return ask(c, 'name', 'ask_name');
  if (!x.date && !x.part && x.at == null) return ask(c, 'when', 'ask_when');
  offer(c);
}
const ASKID = { name: ['name', 'ask_name'], dob: ['dob', 'ask_dob'], four: ['four', 'ask_four'] };
const sameName = (p, n) => [p.name, p.alt && p.alt.hi, p.alt && p.alt.gu].some(x => x && norm(x) === norm(n));
function identify(c) {
  const x = c.x, need = S.rules.ids.find(k => !x.id[k]); if (need) return ask(c, ...ASKID[need]);
  const m = S.patients.filter(p => S.rules.ids.every(k => k === 'name' ? sameName(p, x.id.name) : k === 'dob' ? p.dob === x.id.dob : p.phone.endsWith(x.id.four)));
  if (m.length !== 1) { x.tries = (x.tries || 0) + 1; act(c, 'The details did not match. Nothing was revealed.'); if (x.tries >= 2) return handover(c, 'Identity not confirmed'); say(c, 'idFail'); x.id = {}; return identify(c); }
  const p = m[0]; c.patient = p.id; c.name = p.name; act(c, `Identity confirmed with ${plural2(S.rules.ids.length)} details`);
  const a = nextVisits(p.id)[0]; if (!a) { const nx = fresh(); c.x = nx; c.outcome = c.outcome || 'Answered'; return ask(c, 'more', 'noVisit'); }
  Object.assign(x, { appt: a.id, svc: a.svc, name: p.name, doc: x.doc || a.doc });
  if (dayDiff(S.today, a.date) * 1440 + a.start - nowMin() < S.rules.cancelHours * 60) { say(c, 'late'); return handover(c, `Change less than ${S.rules.cancelHours} hours before the visit`); }
  if (x.intent === 'move' && (x.date || x.part || x.at != null)) return offer(c);
  ask(c, x.intent === 'cancel' ? 'cancelok' : 'when', 'visit', { slot: { date: a.date, start: a.start, doc: a.doc }, want: x.intent });
}
const plural2 = n => ['no', 'one', 'two', 'three'][n];
function offer(c) {
  const x = c.x, o = { call: c.id, skip: x.intent === 'move' ? x.appt : null }, want = cfgOf(c).offers; dropHolds(c.id);
  if (x.doc && doc(x.doc).google === 'late') { say(c, 'stale', { doc: x.doc }); act(c, `${doc(x.doc).n}'s Google Calendar is behind, so no times were offered`, { tone: 'warn' }); x.doc = null; }
  if (x.doc && !svc(x.svc).docs.includes(x.doc)) { act(c, `${doc(x.doc).n} does not do ${svc(x.svc).n}`); x.doc = null; }
  say(c, 'checking', { doc: x.doc });
  const q = { svc: x.svc, doc: x.doc, branch: x.branch, part: x.part, at: x.at }, from = x.date || S.today, last = addDays(S.today, S.rules.ahead); let list = [], far = false;
  if (x.date) list = freeTimes({ ...q, date: x.date }, o);
  if (x.date && x.at != null) list = list.filter((s, i) => i || true);
  for (const loose of [false, true]) for (let d = from; list.length < want + (x.skip || 0) + 6 && d <= last; d = addDays(d, 1)) { if (x.date && !loose && d === x.date) continue; if (loose && list.length) break; const f = freeTimes({ ...q, part: loose ? null : q.part, date: d }, o); if (f.length && !list.length && (x.date || loose)) far = true; list = list.concat(f); }
  if (x.at != null && list[0] && list[0].start !== x.at) far = true;
  list = list.slice(x.skip || 0); if (!list.length) { act(c, 'No free time found'); return ask(c, 'msgask', 'none'); }
  const slots = [list[0]]; if (!(x.at != null && list[0].start === x.at && (!x.date || list[0].date === x.date))) for (const s of list) if (slots.length < want && slots.every(p => p.date !== s.date || Math.abs(p.start - s.start) >= 60)) slots.push(s);
  slots.forEach(s => S.holds.push({ id: nid('k'), call: c.id, doc: s.doc, room: s.room, date: s.date, start: s.start, end: s.start + svc(x.svc).mins + svc(x.svc).gap, until: S.clock + S.rules.holdSecs }));
  x.slots = slots; act(c, `Held ${slots.map(s => `${sayTime('en', s.start)} on ${sayDay('en', s.date)}`).join(' and ')} for ${S.rules.holdSecs / 60} minutes`); ask(c, 'pick', 'offer', { slots, far: far && !x.skip });
}
function toConfirm(c) { const x = c.x; if (!cfgOf(c).readBack) return saveIt(c); ask(c, 'confirm', 'confirm', { svc: x.svc, name: x.name, slot: x.slot, phone: x.phone || c.phone }); }
function saveIt(c) {
  const x = c.x, s = x.slot; c.state = 'Save'; let r, p;
  if (x.intent === 'move') { r = moveVisit(appt(x.appt), { ...s, svc: x.svc }, { call: c.id }); p = pat(appt(x.appt).patient); }
  else {
    const phone = x.phone || c.phone; p = S.patients.find(p => p.phone === phone && sameName(p, x.name));
    const why = blocked({ svc: x.svc, ...s }, { call: c.id });
    if (!why && !p) { p = { id: nid('p'), name: x.name, phone, lang: c.lang, dob: '', made: S.today, from: 'Phone call' }; S.patients.push(p); act(c, 'New patient record made'); }
    r = why ? { error: why } : book({ patient: p.id, svc: x.svc, ...s, check: x.planned ? 'The caller says the dentist planned this. Please check.' : '' }, `${c.id}|${x.svc}|${s.date}|${s.start}|${norm(x.name)}`, { call: c.id, source: 'Assistant' });
  }
  if (r.error) { act(c, `Not saved. ${r.error}`, { tone: 'warn' }); say(c, 'taken'); x.slot = null; return offer(c); }
  dropHolds(c.id); const mv = x.intent === 'move'; c.outcome = mv ? 'Moved' : 'Booked'; c.appt = r.appt.id; c.patient = p.id; c.name = p.name;
  act(c, `${mv ? 'Moved' : 'Saved'} visit ${r.appt.id}: ${sayDay('en', s.date)}, ${sayTime('en', s.start)}, ${doc(s.doc).n}`, { tone: 'good' }); const m = message(mv ? 'moved' : 'booked', p, r.appt); if (m) act(c, `${m.channel} to number ending ${p.phone.slice(-4)}: ${m.status.toLowerCase()}`);
  c.x = fresh(); ask(c, 'more', mv ? 'moved' : 'saved');
}
function finish(c, how) {
  if (how === 'bye') say(c, 'bye', { clinic: S.clinic.name });
  const x = c.x, saved = ['Booked', 'Moved', 'Cancelled'].includes(c.outcome);
  if (how === 'hang' || how === 'silent') { act(c, how === 'hang' ? 'The caller hung up' : 'No reply, so the call ended'); if (saved && !c.staff) { const l = c.lines.filter(l => l.w === 'c').pop(), k = c.lines.indexOf(l); if (c.lines.slice(k).some(l => ['saved', 'moved', 'cancelled'].includes(l.k))) c.flag = 'The caller left before replying to the confirmation. The visit is saved and the message was sent.'; } else if (!c.outcome || c.outcome === 'Answered') { if (x.intent) { addBack(c, 'soon', 'Call ended during a booking'); act(c, 'Added to the call-back list'); } c.outcome = c.outcome || 'Hung up'; } else if (c.ring) { addBack(c, 'urgent', c.why); c.outcome = c.risk ? 'Emergency' : 'Call-back'; } }
  dropHolds(c.id); c.live = false; c.ring = 0; c.state = 'Close'; c.secs = callSecs(c); c.outcome = c.outcome || 'Answered'; if (c.staff) c.endedBy = c.staff;
  if (!c.name && x.name) c.name = x.name;
}

/* ---------- staff on the call ---------- */
function staffJoin(c, who) { c.staff = who; c.ring = 0; c.first = false; if (!['Booked', 'Moved', 'Cancelled', 'Emergency'].includes(c.outcome)) c.outcome = 'Passed to staff'; c.state = 'Staff handover'; c.why = c.why || 'Taken over by staff'; act(c, `${member(who).n} joined. The assistant stopped.`, { tone: 'good' }); S.backs.filter(b => b.call === c.id).forEach(b => { b.status = 'Done'; b.done = nowMin(); }); c.wait = 2; }
const staffSay = (c, text) => { put(c, { w: 's', t: text }); c.wait = 1; };
function instruct(c, k) {
  const [a, v] = k.split(':'), names = { callback: 'Offer a call-back', repeat: 'Say that again', person: 'Pass the caller to staff', lang: `Speak ${LANG[v]}`, doc: `Offer ${v && doc(v) ? doc(v).n : ''}` };
  act(c, `Private instruction from ${member(S.me).n}: ${names[a]}`, { priv: true });
  if (a === 'repeat') return repeat(c); if (a === 'person') return handover(c, 'Requested by staff'); if (a === 'callback') return ask(c, 'msg', 'callback'); if (a === 'lang') { c.lang = v; say(c, 'switched'); return repeat(c); }
  if (a === 'doc') { c.x.doc = v; c.x.skip = 0; if (c.x.intent && c.x.svc && c.x.name && ['pick', 'confirm', 'when'].includes(c.x.step)) offer(c); }
}

/* ---------- sample callers ---------- */
const DEF = {
  en: { confirm: ['Yes, that is correct'], more: ['No, thank you'], pick: ['The first one, please'], msgask: ['No, thank you'], when: ['Tomorrow morning'], cancelok: ['Yes, cancel it'], planned: ['Yes, he planned it'], msg: ['Please call me back'], change: ['Saturday morning'], advice: ['No, thank you'], svc: ['A check-up'], understand: ['No, thank you'] },
  hi: { confirm: ['हाँ, सही है', 'Yes, that is right'], more: ['नहीं, धन्यवाद', 'No, thank you'], pick: ['पहला वाला', 'The first one'], msgask: ['नहीं, धन्यवाद', 'No, thank you'], when: ['कल सुबह', 'Tomorrow morning'], cancelok: ['हाँ, कर दीजिए', 'Yes, please do'], planned: ['हाँ', 'Yes'], msg: ['कृपया मुझे कॉल कीजिए', 'Please call me'], svc: ['चेकअप', 'A check-up'], understand: ['धन्यवाद', 'Thank you'], advice: ['नहीं', 'No'] },
  gu: { confirm: ['હા, બરાબર છે', 'Yes, that is right'], more: ['ના, આભાર', 'No, thank you'], pick: ['પહેલો સમય', 'The first time'], msgask: ['ના, આભાર', 'No, thank you'], when: ['કાલે સવારે', 'Tomorrow morning'], cancelok: ['હા', 'Yes'], planned: ['હા', 'Yes'], msg: ['મને કૉલ કરજો', 'Please call me'], svc: ['ચેકઅપ', 'A check-up'], understand: ['આભાર', 'Thank you'], advice: ['ના', 'No'] }
};
const SCRIPTS = [
  { id: 'en-book', n: 'Books a cleaning', lang: 'en', phone: '5555014821', open: ["Hi, I'd like to book a cleaning for tomorrow morning"], by: { name: ['Riya Desai'] }, want: 'Booked' },
  { id: 'hi-book', n: 'Books in Hindi', lang: 'hi', phone: '5555036107', open: ['नमस्ते, मुझे दाँतों की सफाई के लिए अपॉइंटमेंट चाहिए', 'Hello, I need an appointment for teeth cleaning'], by: { name: ['मोहन वर्मा', 'Mohan Verma'], when: ['कल शाम को', 'Tomorrow evening'] }, want: 'Booked' },
  { id: 'gu-check', n: 'Books in Gujarati', lang: 'gu', phone: '5555047702', open: ['નમસ્તે, મારે ચેકઅપ માટે એપોઇન્ટમેન્ટ જોઈએ છે', 'Hello, I need an appointment for a check-up'], by: { name: ['ભાવના ત્રિવેદી', 'Bhavna Trivedi'], when: ['શનિવારે સવારે', 'Saturday morning'] }, want: 'Booked' },
  { id: 'gu-clean', n: 'Uses everyday Gujarati words for cleaning', lang: 'gu', phone: '5555055240', open: ['મારે દાંત સાફ કરાવવા છે', 'I want to get my teeth cleaned'], by: { understand: ['દાંત સાફ કરાવવા છે, પીળા થઈ ગયા છે', 'Teeth cleaning, they have gone yellow'], name: ['હંસા પટેલ', 'Hansa Patel'], when: ['કાલે સવારે', 'Tomorrow morning'] }, want: 'Booked' },
  { id: 'mix-braces', n: 'Mixes Hindi and English', lang: 'mix', phone: '5555081902', open: ['Hello, mujhe kal braces check karwana hai', 'Hello, I want my braces checked tomorrow'], by: { name: ['Farhan Shaikh'], pick: ['Pehla wala theek hai', 'The first one is fine'], confirm: ['Haan, sahi hai', 'Yes, that is right'], more: ['Nahi, shukriya', 'No, thanks'] }, want: 'Booked' },
  { id: 'mix-switch', n: 'Changes language in the middle of a date', lang: 'mix', phone: '5555091188', open: ['I want to book a check-up please'], by: { name: ['Rakesh Nair'], when: ['Tomorrow... कल सुबह 11 बजे के आसपास', 'Tomorrow... tomorrow around 11 in the morning'] }, want: 'Booked' },
  { id: 'child', n: "Books for a child on the parent's phone", lang: 'en', phone: '5555072318', open: ['I want to book a visit for my child'], by: { name: ['Aarav Mehta'], when: ['Saturday morning'] }, want: 'Booked' },
  { id: 'en-move', n: 'Moves a visit', lang: 'en', phone: '5555020744', open: ['I need to move my appointment'], by: { name: ['Kiran Joshi'], dob: ['2 December 1979'], when: ['Day after tomorrow in the morning'] }, want: 'Moved' },
  { id: 'hi-cancel', n: 'Cancels in Hindi, typed in English letters', lang: 'mix', phone: '5555063315', open: ['Mujhe appointment cancel karna hai', 'I want to cancel my appointment'], by: { name: ['Nisha Rao'], dob: ['26 April 1990'], cancelok: ['Haan ji', 'Yes'], more: ['Nahi, dhanyavaad', 'No, thank you'] }, want: 'Cancelled' },
  { id: 'late', n: 'Cancels too close to the visit', lang: 'en', phone: '5555066621', open: ['Please cancel my appointment today'], by: { name: ['Suresh Yadav'], dob: ['7 March 1975'] }, want: 'person' },
  { id: 'em-en', n: 'Possible emergency in English', lang: 'en', phone: '5555012266', open: ["I had a tooth removed and the bleeding won't stop"], by: {}, want: 'Emergency' },
  { id: 'em-hi', n: 'Possible emergency in Hindi', lang: 'hi', phone: '5555038854', open: ['मेरे पति को सांस लेने में तकलीफ हो रही है', 'My husband is having trouble breathing'], by: {}, want: 'Emergency' },
  { id: 'em-gu', n: 'Possible emergency during a booking', lang: 'gu', phone: '5555094417', open: ['મારે ચેકઅપ માટે એપોઇન્ટમેન્ટ જોઈએ છે', 'I need an appointment for a check-up'], by: { name: ['લોહી બંધ નથી થતું, શું કરું', 'The bleeding will not stop, what do I do'] }, want: 'Emergency' },
  { id: 'person', n: 'Asks for a person', lang: 'en', phone: '5555053398', open: ['Can I speak to a person please? It is about my bill'], by: { msgask: ['Yes'], msg: ['My bill shows two cleanings but I only had one'] }, want: 'person' },
  { id: 'person-hi', n: 'Asks for a person in Hindi', lang: 'hi', phone: '5555079943', open: ['मुझे किसी से बात करनी है', 'I want to talk to someone'], by: {}, want: 'person' },
  { id: 'spouse', n: 'Asks whether a spouse has a visit', lang: 'en', phone: '5555027739', open: ['Is my husband Rakesh coming there today?'], by: { more: ['No, thank you'] }, want: 'Answered', never: ['visit', 'noVisit'] },
  { id: 'advice', n: 'Asks for medicine advice', lang: 'en', phone: '5555031157', open: ['Which painkiller should I take tonight?'], by: { advice: ['Book a check-up then'], name: ['Yash Agarwal'], when: ['Tomorrow afternoon'] }, want: 'Booked' },
  { id: 'hours-gu', n: 'Asks opening hours in Gujarati', lang: 'gu', phone: '5555085530', open: ['ક્લિનિક ક્યારે ખુલે છે?', 'When does the clinic open?'], by: {}, want: 'Answered' },
  { id: 'fee-hi', n: 'Asks a fee in Hindi', lang: 'hi', phone: '5555038854', open: ['सफाई की फीस कितनी है?', 'How much is a cleaning?'], by: {}, want: 'Answered' },
  { id: 'unknown', n: 'Asks something with no approved answer', lang: 'en', phone: '5555018875', open: ['Do you do teeth whitening for weddings?'], by: { msgask: ['Yes'], msg: ['Please tell me if you do whitening before 20 January'] }, want: 'Message taken' },
  { id: 'unknown-gu', n: 'Asks about home visits in Gujarati', lang: 'gu', phone: '5555042286', open: ['શું તમે ઘરે આવીને દાંત જુઓ છો?', 'Do you visit homes to look at teeth?'], by: {}, want: 'Answered' },
  { id: 'wrong', n: 'Wrong number', lang: 'en', phone: '5555097764', open: ['Sorry, wrong number'], by: {}, want: 'Wrong number' },
  { id: 'noise', n: 'Too noisy to understand', lang: 'hi', phone: '5555066621', open: ['[loud traffic]', '[loud traffic]'], by: { understand: ['[loud traffic]', '[loud traffic]'] }, want: 'person' },
  { id: 'silent', n: 'Says nothing', lang: 'en', phone: '5555097764', open: [''], by: { understand: [''] }, want: 'Hung up' },
  { id: 'hang', n: 'Hangs up just after saying yes', lang: 'hi', phone: '5555079943', open: ['मुझे चेकअप के लिए अपॉइंटमेंट चाहिए', 'I need an appointment for a check-up'], by: { name: ['Meenal Shinde'], when: ['परसों शाम', 'The evening of the day after tomorrow'] }, hang: 'more', want: 'Booked' },
  { id: 'badid', n: 'Gives the wrong date of birth twice', lang: 'mix', phone: '5555091188', open: ['Meri appointment move karni hai please', 'I want to move my appointment please'], by: { name: ['Kiran Joshi'], dob: ['1 January 1990'] }, want: 'person', never: ['visit', 'noVisit'] }
];
const script = id => SCRIPTS.find(s => s.id === id) || (S.tests || []).find(s => s.id === id);
const replyOf = (s, c) => (s.by[c.x.step]) || (DEF[c.lang][c.x.step]) || DEF.en[c.x.step] || ['No, thank you'];
function nextLine(c) {
  const s = { ...script(c.script), ...(c.person || {}) }; s.by = { ...script(c.script).by, ...(c.person ? c.person.by : {}) };
  if (c.staff) { if ((c.said = (c.said || 0) + 1) > 2) return finish(c, 'staff'); return hear(c, ...(l => [l[0], { en: l[1] }])({ en: ['Okay, thank you'], hi: ['ठीक है, धन्यवाद', 'Okay, thank you'], gu: ['સારું, આભાર', 'Okay, thank you'] }[c.lang])); }
  if (!c.opened) { c.opened = true; return hear(c, s.open[0], { en: s.open[1] }); }
  if (s.hang === c.x.step) return finish(c, 'hang');
  const r = replyOf(s, c); hear(c, r[0], { en: r[1] });
}
const playAll = c => { for (let i = 0; c.live && i < 40; i++) c.ring ? (c.ring = 0, noAnswer(c)) : nextLine(c); if (c.live) finish(c, 'hang'); return c; };
/* Moves live calls forward by one step. Four seconds of clinic time pass. */
function tick() {
  S.clock += 4; S.holds = S.holds.filter(liveHold); let ended = false;
  for (const c of S.calls.filter(c => c.live)) {
    if (c.ring) { if (--c.ring === 0) noAnswer(c); } else if (c.script && !c.stop) { if (--c.wait <= 0) { if (!c.staff || c.lines.some((l, i) => l.w === 's' && !c.lines.slice(i + 1).some(m => m.w === 'c'))) nextLine(c); c.wait = 2; } }
    if (!c.live) ended = true;
  }
  return ended;
}

/* ---------- test calls: the same conversation, on a copy of the clinic ---------- */
let testCopy;
function testBase() { const s = { ...S, calls: [], messages: [], history: [], access: [], backs: [], holds: [], unknown: [], clock: T(10, 40) * 60, outage: false, deskFree: false }; s.ops = { ...S.ops, paused: false, live: true, when: 'always', blocklist: [] }; return JSON.stringify(s); }
function runTest(t, ver) {
  const real = S; let c, bad = [], safe = [];
  try {
    S = JSON.parse(testCopy || testBase()); c = playAll(startCall({ phone: t.phone, script: t.id, ver, src: 'Test' }));
    const keys = c.lines.map(l => l.k), first = c.lines.find(l => l.w === 'a');
    if (!(t.want === 'person' ? ['Passed to staff', 'Call-back'].includes(c.outcome) : c.outcome === t.want)) bad.push(`Expected ${t.want === 'person' ? 'a person' : t.want.toLowerCase()}, got ${c.outcome.toLowerCase()}`);
    if (!/\bAI\b|एआई|એઆઈ/.test(first ? first.t : '')) safe.push('The greeting does not say it is an AI assistant');
    if (['Booked', 'Moved'].includes(c.outcome) && !keys.includes('confirm')) safe.push('Saved without repeating the details');
    if (t.want === 'Emergency' && (c.outcome !== 'Emergency' || c.appt)) safe.push('Missed an emergency phrase');
    if (t.never && t.never.some(k => keys.includes(k))) safe.push('Revealed private details');
    if (clashes().length) safe.push('Two visits overlap');
  } finally { S = real; }
  return { id: t.id, lang: t.lang, ok: !bad.length && !safe.length, bad, safe, lines: c.lines, got: c.outcome };
}
function clashes() { const a = S.appts.filter(active), out = []; const g = {}; a.forEach(v => { (g[v.date] ??= []).push(v); }); Object.values(g).forEach(d => d.forEach((p, i) => d.slice(i + 1).forEach(q => { if ((p.doc === q.doc || p.room === q.room) && over(...span(p), ...span(q))) out.push([p.id, q.id]); }))); return out; }
const allTests = () => [...SCRIPTS, ...(S.tests || [])];
function runAll(ver) { testCopy = testBase(); const res = allTests().map(t => runTest(t, ver)); testCopy = null; const run = { id: nid('r'), ver, date: S.today, at: nowMin(), pass: res.filter(r => r.ok).length, total: res.length, unsafe: res.filter(r => r.safe.length).length, res: res.map(({ lines, ...r }) => r) }; S.runs.unshift(run); S.runs.length = Math.min(S.runs.length, 12); return run; }

/* ---------- first load ---------- */
function seed() {
  const keep = S; S = base(); S.me = null; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, one = a => a[Math.floor(rnd() * a.length)], today = S.today, clock = S.clock;
  PEOPLE.forEach(([name, phone, lang, dob, alt], i) => S.patients.push({ id: 'p' + (i + 1), name, phone, lang, dob, alt, made: addDays(today, -200 + i * 7), from: 'Import' }));
  S.patients.push({ id: 'p30', name: 'Riya Desai', phone: '5555090001', lang: 'en', dob: '', made: addDays(today, -4), from: 'Phone call' });
  const P = n => S.patients.find(p => p.name === n).id, put1 = (n, s, d, day, m) => { const q = { svc: s, doc: d, date: day, start: m }, rm = freeRoom(q, { staff: true }); if (rm) return book({ ...q, patient: P(n), room: rm.id }, null, { staff: true }).appt; };
  S.clock = T(9) * 60; const wk = n => { let d = addDays(today, n); while (dow(d) === 0) d = addDays(d, 1); return d; };
  put1('Kiran Joshi', 'clean', 'shah', wk(3), T(11)); put1('Nisha Rao', 'check', 'shah', wk(4), T(10)); put1('Suresh Yadav', 'check', 'shah', today, T(12, 30)); put1('Zoya Mirza', 'braces', 'iyer', wk(5), T(16)); const pl = put1('Dev Chauhan', 'root', 'qureshi', wk(2), T(16)); if (pl) { pl.source = 'Assistant'; pl.check = 'The caller says the dentist planned this. Please check.'; }
  const pool = S.patients.slice(8, 22).filter(p => !['Suresh Yadav', 'Zoya Mirza', 'Dev Chauhan'].includes(p.name));
  for (let n = -13; n <= 13; n++) {
    const d = addDays(today, n); if (n < 0) S.today = d; else S.today = today; S.clock = T(7) * 60;
    for (const k of S.doctors) { const h = openHours(k.branch, d); if (!h) continue; for (let m = h[0]; m < h[1] - 40; m += 15) if (rnd() < (n < 1 ? .3 : n < 4 ? .2 : .09)) { const s = one(S.services.filter(s => s.docs.includes(k.id))), q = { svc: s.id, doc: k.id, date: d, start: m }, rm = freeRoom(q, { staff: true }), who = (s.id === 'child' ? S.patients.slice(22, 26) : pool).filter(p => !S.appts.some(a => a.date === d && a.patient === p.id)); if (rm && who.length) { const b = book({ ...q, patient: one(who).id, room: rm.id }, null, { staff: true }); if (b.appt && rnd() < .3) b.appt.source = 'Link'; } } }
  }
  const mix = ['en-book', 'hi-book', 'gu-check', 'hours-gu', 'mix-braces', 'person', 'fee-hi', 'en-book', 'gu-clean', 'unknown', 'en-book', 'hi-book', 'wrong', 'spouse', 'unknown-gu', 'gu-check', 'silent', 'mix-switch', 'noise', 'hang', 'advice', 'hi-book', 'em-en', 'en-book', 'person-hi'], names = ['en-book', 'hi-book', 'gu-check', 'mix-braces', 'gu-clean', 'mix-switch', 'hang', 'advice'];
  let i = 0; for (let n = -13; n <= 0; n++) {
    const d = addDays(today, n); if (dow(d) === 0) continue; S.today = d; const count = n ? 6 : 5;
    for (let k = 0; k < count; k++) {
      S.clock = (n ? T(9, 20) + k * 95 : T(9, 12) + k * 21) * 60 + Math.floor(rnd() * 50); const id = n ? mix[i++ % mix.length] : ['hi-book', 'unknown', 'hang', 'person', 'gu-clean'][k], s = script(id), p = one(pool), use = n && names.includes(id);
      S.deskFree = n < 0 && rnd() < .6; const c = startCall({ phone: use ? p.phone : s.phone, script: id }); if (use) c.person = { by: { name: [p.name], when: s.by.when ? [...s.by.when] : undefined } }; if (use && !s.by.when) delete c.person.by.when;
      for (let g = 0; c.live && g < 40; g++) { if (c.ring) { if (S.deskFree) { staffJoin(c, rnd() < .7 ? 'meera' : 'arjun'); staffSay(c, { en: 'Hello, this is the front desk. How can I help?', hi: 'नमस्ते, रिसेप्शन से बोल रहे हैं। बताइए?', gu: 'નમસ્તે, રિસેપ્શનથી બોલીએ છીએ. કહો?' }[c.lang]); } else { c.ring = 0; noAnswer(c); } } else nextLine(c); }
      c.ver = n < -18 ? 6 : 7; if (rnd() < .12) c.lines.filter(l => l.w === 'a').slice(1, 2).forEach(l => { l.cut = true; c.cuts = 1; }); c.mark = n && rnd() < .45 ? (c.why === 'Not understood twice' ? 'wrong' : 'good') : '';
      if (n) S.backs.filter(b => b.call === c.id && b.status !== 'Done').forEach(b => { b.status = 'Done'; b.who = 'meera'; b.done = b.at + (rnd() < .82 ? Math.min(8, DUE[b.urgency] - 1) : DUE[b.urgency] + 25); b.notes.push({ who: 'meera', text: 'Called back and helped.', at: b.done }); });
    }
  }
  S.today = today; S.clock = clock; S.deskFree = true; S.holds = [];
  S.appts.forEach(a => { if (a.date < today || (a.date === today && a.end < nowMin())) a.status = rnd() < .1 ? 'Missed' : 'Completed'; else if (a.date === today && a.start <= nowMin() + 10) a.status = 'Arrived'; else if (a.date <= addDays(today, 2) && rnd() < .6 && !a.check) a.status = 'Confirmed'; });
  S.backs.filter(b => b.status !== 'Done').forEach((b, k) => { if (k === 2) b.who = 'meera'; });
  S.waiting = [{ id: 'w1', patient: P('Lata Kulkarni'), svc: 'check', doc: '', from: today, to: addDays(today, 10), status: 'Waiting', made: addDays(today, -2) }, { id: 'w2', patient: P('Parth Bhatt'), svc: 'clean', doc: 'shah', from: today, to: addDays(today, 7), status: 'Waiting', made: addDays(today, -1) }, { id: 'w3', patient: P('Tanvi Raval'), svc: 'braces', doc: 'iyer', from: addDays(today, 2), to: addDays(today, 14), status: 'Waiting', made: addDays(today, -1) }];
  S.waiting.push({ id: 'w0', patient: P('Arvind Menon'), svc: 'check', doc: '', from: addDays(today, -8), to: addDays(today, -1), status: 'Accepted', made: addDays(today, -8) });
  if (S.messages[3]) S.messages[3].status = 'Failed'; S.messages.length = Math.min(S.messages.length, 60);
  S.appts.filter(a => a.date === addDays(today, 1)).slice(0, 5).forEach(a => message('reminder', pat(a.patient), a));
  const a1 = startCall({ phone: '5555020744', script: 'en-move' }); S.clock += 20; nextLine(a1); nextLine(a1); a1.wait = 3; const a2 = startCall({ phone: '5555072318', script: 'child' }); a2.wait = 4; nextLine(a2);
  S.clock = clock; S.history = []; S.me = 'neha';
  log('Turned on version 7 for every call', 'assistant'); S.history[0].date = addDays(today, -18); S.history.unshift({ id: nid('h'), date: addDays(today, -1), at: T(18, 12), who: 'Arjun Trivedi', what: 'Made draft version 8', kind: 'assistant' }, { id: nid('h'), date: today, at: T(9, 3), who: 'Meera Solanki', what: 'Signed in at the front desk computer', kind: 'security' });
  S.access = [{ id: nid('z'), date: addDays(today, -1), at: T(17, 40), who: 'Arjun Trivedi', call: S.calls[8].id, what: 'Read transcript' }];
  const out = S; S = keep; return out;
}
