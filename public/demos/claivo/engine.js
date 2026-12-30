/* Claim rules: dates, sources, quotes, results, appeal checks. No screen code here. */
/* Only the first letter, so names such as Crohn's and MRI keep their capitals */
const low = t => /^([A-Z][a-z]|A )/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
const MIN = 60000, DAY = 1440 * MIN, VERSION = 1;
let S;
const now = () => Date.now() + (S ? S.skew : 0);
/* Dates are whole day numbers, so adding 180 days never depends on a time zone */
const dayOf = t => Math.floor((t - new Date(t).getTimezoneOffset() * MIN) / DAY), today = () => dayOf(now());
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = n => { const d = new Date(n * DAY); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; };
const isoD = n => new Date(n * DAY).toISOString().slice(0, 10), fromIso = s => Math.round(Date.parse(s + 'T00:00:00Z') / DAY);
const addMonths = (n, m) => { const d = new Date(n * DAY), last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m + 1, 0)).getUTCDate(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, Math.min(d.getUTCDate(), last)) / DAY; };
const clone = x => JSON.parse(JSON.stringify(x)), usd = n => '$' + Math.round(n).toLocaleString('en-US'), uid = p => p + (S.seq = (S.seq || 100) + 1);

const cs = id => S.cases.find(c => c.id === id), member = id => S.members.find(m => m.id === id);
const doc = (c, id) => c.docs.find(d => d.id === id), F = (c, k) => c.facts.find(f => f.k === k), ev = (c, id) => c.ev.find(e => e.id === id);
const fv = f => !f || f.v === '' || f.v == null ? '' : f.t === 'd' ? fd(f.v) : f.t === '$' ? usd(f.v) : String(f.v);
const first = c => c.name.split(' ')[0], person = c => c.for || c.name;
/* Uploads by a patient or a doctor are recorded under their own name */
let BY = null; const by = (n, fn) => { BY = n; try { return fn(); } finally { BY = null; } };
const log = (c, what, who = BY || me().n) => { c.log.unshift({ t: now(), who, what }); S.audit.unshift({ t: now(), who, what: `${c.name}: ${what}` }); };

/* ---------- states ---------- */
const STATES = ['New', 'Documents needed', 'Facts to confirm', 'Evidence review', 'Decision', 'Drafting', 'Expert review', 'Patient approval', 'Ready to send', 'Waiting', 'Reply received', 'Closed'];
const STAGES = [['Papers', 0, 1], ['Facts', 2, 2], ['Evidence', 3, 3], ['Decision', 4, 4], ['Appeal', 5, 8], ['Reply', 9, 10], ['Closed', 11, 11]];
const stIx = c => STATES.indexOf(c.st), stageOf = c => STAGES.findIndex(s => stIx(c) >= s[1] && stIx(c) <= s[2]);
const stopped = c => c.flag === 'Withdrawn' || c.consent.st === 'withdrawn', open_ = c => c.st !== 'Closed' && !stopped(c);
const move = (c, st, why) => { c.st = st; if (why) log(c, why); };
const consentOk = c => c.consent.st === 'active' && c.consent.until >= today();

/* ---------- sources and quotes ---------- */
const flat = s => s.replace(/^[#~] /, '');
const pageText = (c, s) => { const d = doc(c, s.d), p = d && d.pages[s.p - 1]; return p ? p.t.map(flat).join('\n') : ''; };
const srcOk = (c, s) => !!s && !!s.q && pageText(c, s).includes(s.q);
const srcName = (c, s) => { const d = doc(c, s.d); return d ? `${d.name}, page ${s.p}` : 'Removed document'; };
const quotesIn = t => [...t.matchAll(/“([^”]*)”/g)].map(m => m[1]);
const norm = s => s.toLowerCase().replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim();
/* The stretch of source text closest to a broken quote, so a person can put the exact words back */
const nearest = (c, srcs, q) => { const w = new Set(norm(q).split(' ')); let best = null; for (const s of srcs) for (const p of pageText(c, s).split('\n')) { const n = norm(p).split(' ').filter(x => w.has(x)).length / Math.max(w.size, 1); if (!best || n > best.n) best = { n, q: p }; } const s = srcs.find(x => norm(x.q).split(' ').filter(y => w.has(y)).length >= w.size * .6); return s ? s.q : best && best.n > .5 ? best.q : null; };

/* ---------- finding text: exact words first, then words that mean the same ---------- */
const SAME = [['conservative treatment', 'physical therapy', 'exercise program', 'injections', 'supervised'], ['nerve compression', 'nerve root', 'herniation', 'imaging', 'mri'], ['denied', 'denial', 'not covered', 'does not meet'], ['medical necessity', 'medically necessary', 'criteria'], ['appeal', 'review this decision', 'outside review'], ['emergency', 'urgent', 'chest pain'], ['speech therapy', 'speech', 'language'], ['policy', 'coverage', 'covered'], ['pain', 'symptoms', 'numbness']];
const STOP = new Set('a an and are as at be by for from has have in is it its of on or our that the this to was we with you your not before after'.split(' '));
function find(c, q, docId) {
  const n = norm(q); if (n.length < 2) return []; const words = n.split(' ').filter(w => !STOP.has(w)), kin = SAME.filter(g => g.some(x => n.includes(x) || (n.length > 3 && x.includes(n)))).flat().filter(x => !n.includes(x)), out = [];
  for (const d of c.docs) { if (d.old && !docId || docId && d.id !== docId) continue; d.pages.forEach((p, i) => p.t.forEach(l => { if (l[0] === '#') return; const t = norm(l), exact = t.includes(n), hit = words.filter(w => t.includes(w)).length / Math.max(1, words.length), mean = kin.filter(k => t.includes(k)).length; const score = (exact ? 3 : 0) + (hit >= .6 ? hit * 1.5 : 0) + Math.min(mean, 2) * .7; if (score > .6) out.push({ d: d.id, p: i + 1, q: flat(l), how: exact ? 'Exact words' : 'Similar meaning', score }); })); }
  return out.sort((a, b) => b.score - a.score).filter((x, i, a) => a.findIndex(y => y.q === x.q) === i).slice(0, 8);
}

/* ---------- deadlines ---------- */
const RULE_SRC = { internal: 'https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/', external: 'https://www.healthcare.gov/appeal-insurance-company-decision/external-review/', india: 'https://www.cioins.co.in/Complaint' };
const ruleFor = c => S.rules.find(r => r.on && r.stage === c.stage && r.plans.includes(fv(F(c, 'plan'))));
const addRule = (r, base) => r.unit === 'month' ? addMonths(base, r.n) : base + r.n;
function deadline(c) {
  const rule = ruleFor(c), ext = c.stage === 'external', rec = F(c, 'received'), notice = F(c, 'notice'), unsure = [];
  let base = ext ? c.reply && c.reply.date : rec && rec.v, from = ext ? 'the insurer’s final decision' : 'the day the letter arrived';
  if (!ext && !base && notice && notice.v) { base = notice.v; from = 'the letter date'; unsure.push('The day the letter arrived is not known, so the letter date is used. It is earlier, so it is safer.'); }
  if (!ext && rec && rec.v && !rec.ok) unsure.push('Nobody has confirmed the day the letter arrived.');
  if (!rule) unsure.push(`There is no tested rule for ${fv(F(c, 'plan')) || 'this plan'}. A trained person must set the date.`);
  const calc = rule && base ? addRule(rule, base) : null, letter = ext ? null : c.letterBy || null, both = [calc, letter].filter(Boolean), conflict = !!(calc && letter && calc !== letter && !c.dl.set);
  if (conflict) unsure.push(`The letter gives ${fd(letter)}, but the rule gives ${fd(calc)}. The earlier date is used until a person decides.`);
  const use = c.dl.set || (both.length ? Math.min(...both) : null), ok = !!c.dl.ok && c.dl.ok.date === use;
  return { rule, base, from, calc, letter, conflict, unsure, use, ok, left: use == null ? null : use - today() };
}
const REMIND = [30, 14, 7, 3, 1];
const needsDate = c => open_(c) && stIx(c) < 9;
const risk = c => { const d = deadline(c); return !needsDate(c) ? 'none' : c.flag === 'Urgent' ? 'now' : d.use == null ? 'unset' : d.left < 0 ? 'late' : d.left <= 1 ? 'now' : d.left <= 14 ? 'soon' : 'ok'; };

/* ---------- facts ---------- */
const NEED = ['patient', 'insurer', 'plan', 'claim', 'treatment', 'amount', 'notice', 'received', 'reason'];
const factState = f => f.alts && f.alts.length && !f.ok ? 'conflict' : !fv(f) ? 'missing' : f.ok ? 'ok' : f.conf < 80 ? 'unclear' : 'check';
const factsLeft = c => c.facts.filter(f => NEED.includes(f.k) && !f.ok);
const setFact = (c, f, v, who, src, why) => { if (f.v !== v) f.hist.unshift({ t: now(), who, was: fv(f), why }); f.v = v; f.alts = null; f.sug = null; if (src) f.src = src; f.ok = { by: who, t: now() }; };

/* ---------- evidence and the three honest results ---------- */
const evOk = (c, e) => e.st === 'in' && srcOk(c, e.src) && !(doc(c, e.src.d) || {}).wrong;
const critState = (c, k) => { const mine = c.ev.filter(e => e.crit === k.id && e.st === 'in'), yes = mine.filter(e => e.side === 'for' && evOk(c, e)), no = mine.filter(e => e.side === 'against' && evOk(c, e)); return !srcOk(c, k.src) || (doc(c, k.src.d) || {}).wrong ? 'missing' : yes.length ? (no.some(e => e.strong) ? 'mixed' : 'met') : no.some(e => e.strong) ? 'not' : 'missing'; };
const secName = k => k.sec ? `Policy section ${k.sec}` : 'The insurer’s reply';
const RESULT = { possible: ['Possible case', 'good'], supported: ['Rejection looks supported', 'ink'], info: ['Not enough information', 'warn'] };
function assess(c) {
  const st = c.crit.map(k => [k, critState(c, k)]), miss = st.filter(x => ['missing', 'mixed'].includes(x[1])), not = st.filter(x => x[1] === 'not');
  const r = !c.crit.length || (miss.length && !not.length) ? 'info' : not.length ? 'supported' : 'possible', change = [];
  not.forEach(([k]) => change.push(k.flip || `A record that shows: ${low(k.t)}.`)); miss.forEach(([k]) => change.push(k.need || `Proof that ${low(k.t)}.`));
  if (r === 'possible') st.forEach(([k]) => { const y = c.ev.filter(e => e.crit === k.id && e.side === 'for' && evOk(c, e)); if (y.length === 1) change.push(`Only one paper shows “${low(k.t)}”. Without it, the case is not ready.`); });
  return { r, st, change, problems: [...new Set([...not, ...miss].map(([k]) => k.kind))] };
}

/* ---------- appeal ---------- */
const sent = (t, kind, src = [], x = {}) => ({ id: uid('s'), t, kind, src, ...x });
const OUTLINE = [['ask', 'What we ask'], ['what', 'What happened'], ['rule', 'What the policy says'], ['why', 'Why the claim meets it'], ['end', 'What should happen next']];
function buildDraft(c) {
  const f = k => fv(F(c, k)), s = k => { const x = F(c, k); return x && x.src ? [x.src] : []; }, ok = k => F(c, k) && F(c, k).ok, L = c.letterDoc, who = person(c), ext = c.stage === 'external';
  const use = c.ev.filter(e => evOk(c, e)).sort((a, b) => a.rank - b.rank), pt = k => c.outline.includes(k), sec = [];
  if (pt('ask')) sec.push({ id: 'ask', h: 'What we ask', s: [sent(`We write for ${who} about your decision of ${f('notice')} on claim ${f('claim')}.`, 'fact', [...s('notice'), ...s('claim')]), sent(ext ? 'We ask for an outside review of this decision.' : 'We ask you to review this decision and approve the claim.', 'plain')] });
  if (pt('what')) sec.push({ id: 'what', h: 'What happened', s: [sent(`The claim was for ${low(f('treatment'))}, billed at ${f('amount')}.`, 'fact', [...s('treatment'), ...s('amount')]), sent(`Your letter gives this reason: “${f('reason')}”`, 'fact', s('reason')), ...(ext && c.reply ? [sent(`Your reply gives this reason: “${c.reply.src.q}”`, 'fact', [c.reply.src])] : [])] });
  if (pt('rule')) sec.push({ id: 'rule', h: 'What the policy says', s: c.crit.filter(k => k.sec).map(k => sent(`Section ${k.sec} says: “${k.src.q}”`, 'fact', [k.src])) });
  if (pt('why')) sec.push({ id: 'why', h: 'Why the claim meets it', s: [...use.filter(e => e.side === 'for'), ...use.filter(e => e.side === 'against')].map(e => sent(e.side === 'against' ? `To be complete, the records also say: “${e.src.q}”` : `${e.say} “${e.src.q}”`, 'fact', [e.src], { ev: e.id })) });
  if (pt('end')) sec.push({ id: 'end', h: 'What should happen next', s: [sent('Please send your decision in writing, with the policy text you rely on.', 'plain')] });
  c.draft = { sec, ver: 1, vers: [], com: [], by: 'Claivo', at: now(), ok: null, pat: null }; snap(c, 'First draft', 'Claivo'); return c.draft;
}
const snap = (c, what, who = me().n) => { const d = c.draft; d.vers.unshift({ v: d.ver, t: now(), who, what, sec: clone(d.sec) }); };
const lines = c => c.draft ? c.draft.sec.flatMap(x => x.s) : [], line = (c, id) => lines(c).find(x => x.id === id);
/* What is wrong with one sentence. Plain code, not AI */
function lineBad(c, s) {
  if (s.kind === 'new') return 'Add a source, or mark it as a professional statement.';
  if (s.kind === 'plain' || s.kind === 'statement') { const q = quotesIn(s.t); return q.length ? 'A quote needs a source.' : ''; }
  if (!s.src.length) return 'This sentence has no source.'; if (s.src.some(x => !srcOk(c, x))) return 'The source text can no longer be found.'; if (s.src.some(x => (doc(c, x.d) || {}).wrong)) return 'The source is the wrong policy version.';
  const text = s.src.map(x => pageText(c, x)).join('\n'); for (const q of quotesIn(s.t)) if (!text.includes(q)) return 'The quote does not match the page word for word.';
  const facts = c.facts.filter(f => f.ok).map(fv).join('\n'), bare = s.t.replace(/“[^”]*”/g, ''); for (const m of bare.match(/\$[\d,]*\d|[A-Z][a-z]{2} \d{1,2}, \d{4}/g) || []) if (!facts.includes(m) && !text.includes(m)) return `${m} does not match a confirmed fact or the source.`;
  return '';
}
const usedDocs = c => { const m = {}; lines(c).forEach(s => s.src.forEach(x => { (m[x.d] = m[x.d] || []).push(x); })); return m; };
function checks(c) {
  const L = lines(c), bad = L.filter(s => lineBad(c, s)), fl = factsLeft(c), pap = c.papers.filter(p => p.must && !['received', 'none'].includes(p.st)), d = deadline(c), com = c.draft ? c.draft.com.filter(x => !x.done) : [];
  return [{ t: bad.length ? `${bad.length} ${bad.length === 1 ? 'sentence needs' : 'sentences need'} a fix` : 'Every sentence matches its source', ok: !bad.length, line: bad[0] && bad[0].id }, { t: fl.length ? `${fl.length} ${fl.length === 1 ? 'fact is' : 'facts are'} not confirmed` : 'All needed facts are confirmed', ok: !fl.length, tab: 'facts' }, { t: pap.length ? `${pap.length} needed ${pap.length === 1 ? 'paper is' : 'papers are'} missing` : 'All needed papers are here', ok: !pap.length, tab: 'documents' }, { t: d.ok ? 'Deadline is confirmed' : 'Deadline is not confirmed', ok: d.ok, tab: 'deadline' }, { t: com.length ? `${com.length} open ${com.length === 1 ? 'comment' : 'comments'}` : 'No open comments', ok: !com.length, line: com[0] && com[0].s }, { t: consentOk(c) ? 'Consent is valid' : 'Consent is not valid', ok: consentOk(c), tab: 'overview' }];
}
const ready = c => !!c.draft && lines(c).length > 0 && checks(c).every(x => x.ok);
/* Any change to the words takes the approval away */
const touched = (c, what) => { const d = c.draft; d.ver++; d.ok = null; d.pat = null; if (['Expert review', 'Patient approval', 'Ready to send'].includes(c.st)) { c.st = 'Drafting'; } snap(c, what); log(c, `${what}, version ${d.ver}`); };

/* ---------- what to do next ---------- */
function next(c) {
  const p = c.papers.filter(x => ['needed', 'asked', 'unreadable'].includes(x.st)).length, n = checks(c).filter(x => !x.ok).length, one = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  if (c.consent.st === 'withdrawn') return ['Consent was taken back. Work has stopped', 'overview']; if (c.flag === 'Urgent') return ['Call now. Do not wait for an appeal', 'overview']; if (c.consent.st !== 'active' && open_(c)) return ['Waiting for consent', 'documents'];
  return { 'New': ['Add the rejection letter and policy', 'documents'], 'Documents needed': p ? [`Get ${one(p, 'missing paper')}`, 'documents'] : ['Check the facts', 'facts'], 'Facts to confirm': factsLeft(c).length ? [`Confirm ${one(factsLeft(c).length, 'fact')}`, 'facts'] : ['Check the evidence', 'evidence'], 'Evidence review': ['Check the evidence', 'evidence'], 'Decision': ['Decide if there is a case', 'decision'], 'Drafting': !c.draft ? ['Start the appeal', 'appeal'] : n ? [`Fix ${one(n, 'problem')} in the appeal`, 'appeal'] : ['Send the appeal for review', 'appeal'], 'Expert review': ['Review and approve the appeal', 'appeal'], 'Patient approval': [`Waiting for ${first(c)} to approve`, 'appeal'], 'Ready to send': ['Send the appeal and save the proof', 'appeal'], 'Waiting': [c.sent && c.sent.follow <= today() ? 'Ask the insurer for an answer' : `Wait for the reply. Follow up ${c.sent ? fd(c.sent.follow) : ''}`, 'reply'], 'Reply received': ['Read the reply and choose the next step', 'reply'], 'Closed': [c.result || 'Closed', 'overview'] }[c.st];
}
/* A firm cannot work for both sides of one dispute */
const conflictOf = names => S.sides.find(s => names.some(n => n && norm(n) && (norm(s.n).includes(norm(n)) || norm(n).includes(norm(s.n)))));
/* Hide private details in anything that leaves the firm */
const mask = (c, t, hide) => { let o = t; const h = (v, w) => { if (v) o = o.split(v).join(w); }; if (hide.includes('member')) h(fv(F(c, 'member')), '[member ID hidden]'); if (hide.includes('birth')) h(c.birth, '[date of birth hidden]'); if (hide.includes('address')) h(c.address, '[address hidden]'); return o; };
