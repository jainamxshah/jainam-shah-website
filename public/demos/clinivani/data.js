/* Demo records and the booking rules. Every booking, by phone, link or staff, goes through book(). */
const realToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5);
const dow = d => new Date(d + 'T00:00:00Z').getUTCDay();
const clone = x => JSON.parse(JSON.stringify(x));
const VERSION = 3;
let S;
const by = (list, id) => S[list].find(x => x.id === id);
const doc = id => by('doctors', id), svc = id => by('services', id), branch = id => by('branches', id), room = id => by('rooms', id), pat = id => by('patients', id), appt = id => by('appts', id), call = id => by('calls', id), member = id => by('team', id);
const nid = p => p + (++S.seq);
const nowMin = () => Math.floor(S.clock / 60);
const log = (what, kind = 'change', who) => { S.history.unshift({ id: nid('h'), date: S.today, at: nowMin(), who: who || (S.me ? member(S.me).n : 'Setup'), what, kind }); if (S.history.length > 300) S.history.length = 300; };
const phoneText = p => p.replace(/^(\d{5})(\d{5})$/, '+91 $1 $2');
const phoneHidden = p => '+91 ••••• •' + p.slice(-4);

/* ---------- opening hours and free times ---------- */
function openHours(b, date) { if (S.closures.some(c => (c.branch === b || c.branch === 'all') && c.from <= date && c.to >= date)) return null; return branch(b).hours[dow(date)]; }
const docAway = (d, date) => !d.days.includes(dow(date)) || d.leave.some(l => l.from <= date && l.to >= date);
const over = (a, b, c, d) => a < d && c < b;
const active = a => !['Cancelled', 'Missed'].includes(a.status);
const span = a => [a.start, a.end + svc(a.svc).gap];
const liveHold = h => h.until > S.clock || h.date !== undefined && h.keep;
/* Returns why a time cannot be booked, or null. o.skip: the visit being moved. o.call: whose hold to ignore. o.staff: Google clashes only warn. */
function blocked(q, o = {}) {
  const s = svc(q.svc), d = doc(q.doc), end = q.start + s.mins, h = openHours(d.branch, q.date);
  if (q.date < S.today || (q.date === S.today && q.start < nowMin() + (o.staff ? 0 : S.rules.notice))) return 'This time is too soon or has passed.';
  if (q.date > addDays(S.today, S.rules.ahead)) return `Bookings open ${S.rules.ahead} days ahead.`;
  if (!s.docs.includes(q.doc)) return `${d.n} does not do this visit type.`;
  if (!h) return 'The clinic is closed that day.';
  if (docAway(d, q.date)) return `${d.n} is away that day.`;
  if (q.start < h[0] || end > h[1]) return 'This is outside opening hours.';
  if (h[2] && over(q.start, end, h[2], h[3])) return 'This is during the lunch break.';
  const full = end + s.gap, same = S.appts.filter(a => a.date === q.date && active(a) && a.id !== o.skip);
  if (same.some(a => a.doc === q.doc && over(q.start, full, ...span(a)))) return `${d.n} already has a visit then.`;
  if (q.room && same.some(a => a.room === q.room && over(q.start, full, ...span(a)))) return `${room(q.room).n} is already in use then.`;
  const held = S.holds.filter(x => x.date === q.date && x.call !== o.call && liveHold(x));
  if (held.some(x => x.doc === q.doc && over(q.start, full, x.start, x.end))) return 'Another caller is being offered this time.';
  if (q.room && held.some(x => x.room === q.room && over(q.start, full, x.start, x.end))) return 'Another caller is being offered this room.';
  if (!o.staff && S.busy.some(x => x.doc === q.doc && x.date === q.date && over(q.start, end, x.start, x.end))) return `${d.n} is busy in Google Calendar.`;
  return null;
}
const freeRoom = (q, o) => S.rooms.filter(r => r.branch === doc(q.doc).branch).find(r => !blocked({ ...q, room: r.id }, o));
function freeTimes(q, o = {}) {
  const out = [], cur = o.skip && appt(o.skip); /* a visit being moved never offers the time it already has */
  for (const id of svc(q.svc).docs) {
    const d = doc(id); if ((q.doc && q.doc !== id) || (q.branch && q.branch !== d.branch) || (d.google === 'late' && !o.staff)) continue;
    const h = openHours(d.branch, q.date); if (!h || docAway(d, q.date)) continue;
    for (let m = h[0]; m + svc(q.svc).mins <= h[1]; m += 15) {
      if (cur && cur.doc === id && cur.date === q.date && cur.start === m) continue;
      if (q.part && !(q.part === 'am' ? m < 720 : q.part === 'noon' ? m >= 720 && m < 1020 : m >= 1020)) continue;
      const r = freeRoom({ svc: q.svc, doc: id, date: q.date, start: m }, o); if (r) out.push({ date: q.date, start: m, doc: id, room: r.id, branch: d.branch });
    }
  }
  return out.sort((a, b) => q.at != null ? Math.abs(a.start - q.at) - Math.abs(b.start - q.at) || a.start - b.start : a.start - b.start);
}
/* The same request made twice returns the first visit */
function book(q, key, o = {}) {
  const old = key && S.appts.find(a => a.key === key); if (old) return { appt: old, again: true };
  const why = blocked(q, o); if (why) return { error: why };
  const a = { id: 'V' + (++S.vseq), patient: q.patient, svc: q.svc, doc: q.doc, room: q.room, branch: doc(q.doc).branch, date: q.date, start: q.start, end: q.start + svc(q.svc).mins, status: 'Booked', source: o.source || 'Staff', call: o.call, key, check: q.check || '', made: S.today, notes: [] };
  S.appts.push(a); return { appt: a };
}
function moveVisit(a, q, o = {}) {
  const why = blocked({ ...q, svc: a.svc }, { ...o, skip: a.id }); if (why) return { error: why };
  const was = { date: a.date, start: a.start, doc: a.doc, room: a.room };
  Object.assign(a, { doc: q.doc, room: q.room, branch: doc(q.doc).branch, date: q.date, start: q.start, end: q.start + svc(a.svc).mins, status: 'Booked' });
  a.notes.push(`Moved from ${was.date} ${sayTime('en', was.start)}`); return { appt: a, was };
}
function cancelVisit(a, why) { a.status = 'Cancelled'; a.why = why; const r = offerWaiting(a); return r; }
/* When a time opens, offer it to the first person waiting who fits */
function offerWaiting(a) {
  const w = S.waiting.find(w => w.status === 'Waiting' && w.svc === a.svc && (!w.doc || w.doc === a.doc) && w.from <= a.date && w.to >= a.date && !blocked({ svc: w.svc, doc: a.doc, room: a.room, date: a.date, start: a.start }));
  if (!w) return null;
  w.status = 'Offered'; w.offer = { doc: a.doc, room: a.room, date: a.date, start: a.start, branch: a.branch };
  S.holds.push({ id: nid('k'), call: w.id, doc: a.doc, room: a.room, date: a.date, start: a.start, end: a.end + svc(a.svc).gap, until: 0, keep: true });
  message('offer', pat(w.patient), { ...w.offer, id: w.id }); return w;
}
const dropHolds = id => { S.holds = S.holds.filter(h => h.call !== id); };
const nextVisits = p => S.appts.filter(a => a.patient === p && ['Booked', 'Confirmed'].includes(a.status) && (a.date > S.today || (a.date === S.today && a.start > nowMin()))).sort((a, b) => (a.date + String(a.start).padStart(4, 0)).localeCompare(b.date + String(b.start).padStart(4, 0)));

/* Messages never say why someone is coming */
function message(kind, p, a) {
  const t = S.templates.find(x => x.id === kind), l = p.lang, w = a && a.start != null ? { day: sayDay(l, a.date), time: sayTime(l, a.start), doctor: sayDoc(l, a.doc) } : {};
  const text = (t.text[l] || t.text.en).replace(/\{(\w+)\}/g, (m, k) => ({ clinic: S.clinic.name, address: branch(a && a.branch || 'nav').address, phone: S.clinic.phone, link: 'example.com/v/' + (a ? a.id : ''), ...w })[k] ?? m);
  if (!t.on) return null;
  const m = { id: nid('m'), kind, patient: p.id, visit: a && a.id, channel: p.email && !p.phone ? 'Email' : 'SMS', text, date: S.today, at: nowMin(), status: p.badPhone ? 'Failed' : 'Delivered' }; S.messages.unshift(m); return m;
}

/* ---------- the sample clinic ---------- */
const T = (h, m = 0) => h * 60 + m;
function base() {
  const today = (d => dow(d) === 0 ? addDays(d, 1) : d)(realToday()), D = n => addDays(today, n);
  const week = [null, ...Array(5).fill([T(9), T(20), T(13, 30), T(15)]), [T(9), T(17), T(13), T(14)]], nurse = [null, ...Array(5).fill([T(10), T(19), T(13, 30), T(15)]), [T(10), T(14)]];
  return {
    v: VERSION, real: realToday(), today, clock: T(10, 40) * 60, editing: 8, seq: 100, vseq: 2000, cseq: 400, me: 'neha', deskFree: true, outage: false, signedIn: true, setupDone: ['clinic', 'team', 'answers'], hideSetup: false,
    clinic: { name: 'Aarohi Dental Care', type: 'Dental', phone: '+91 55550 40000', email: 'hello@example.com', zone: 'Asia/Kolkata', country: 'India' },
    branches: [
      { id: 'nav', n: 'Navrangpura', say: { en: 'Navrangpura', hi: 'नवरंगपुरा', gu: 'નવરંગપુરા' }, address: '2nd floor, Sample House, Navrangpura, Ahmedabad', parking: 'Free parking in the basement. Enter from the side lane.', directions: 'Opposite the municipal garden, above the bank.', hours: week },
      { id: 'sat', n: 'Satellite', say: { en: 'Satellite', hi: 'सैटेलाइट', gu: 'સેટેલાઇટ' }, address: '14 Sample Arcade, Satellite, Ahmedabad', parking: 'Paid parking next door.', directions: 'Behind the bus stop on the main road.', hours: nurse }],
    doctors: [
      { id: 'shah', n: 'Dr Neel Shah', hi: 'डॉ. नील शाह', gu: 'ડૉ. નીલ શાહ', keys: 'shah|neel|शाह|શાહ', title: 'General dentist', branch: 'nav', days: [1, 2, 3, 4, 5, 6], leave: [], google: 'ok' },
      { id: 'iyer', n: 'Dr Kavya Iyer', hi: 'डॉ. काव्या अय्यर', gu: 'ડૉ. કાવ્યા ઐયર', keys: 'iyer|kavya|अय्यर|ઐયર', title: 'Braces', branch: 'nav', days: [1, 3, 5, 6], leave: [], google: 'ok' },
      { id: 'qureshi', n: 'Dr Imran Qureshi', hi: 'डॉ. इमरान कुरैशी', gu: 'ડૉ. ઇમરાન કુરેશી', keys: 'qureshi|imran|कुरैशी|કુરેશી', title: 'Root canals', branch: 'nav', days: [1, 2, 3, 4, 5, 6], leave: [{ id: 'l1', from: D(6), to: D(8), why: 'Conference' }], google: 'late' },
      { id: 'patel', n: 'Dr Hetal Patel', hi: 'डॉ. हेतल पटेल', gu: 'ડૉ. હેતલ પટેલ', keys: 'hetal|हेतल|હેતલ', title: 'Children and general', branch: 'sat', days: [1, 2, 3, 4, 5, 6], leave: [], google: 'none' }],
    rooms: [{ id: 'r1', n: 'Chair 1', branch: 'nav' }, { id: 'r2', n: 'Chair 2', branch: 'nav' }, { id: 'r3', n: 'Chair 3', branch: 'nav' }, { id: 'r4', n: 'Chair 1', branch: 'sat' }, { id: 'r5', n: 'Chair 2', branch: 'sat' }],
    services: [
      { id: 'check', n: 'Check-up', say: { en: 'Check-up', hi: 'चेकअप', gu: 'ચેકઅપ' }, mins: 20, gap: 5, docs: ['shah', 'patel'], fee: { type: 'exact', amount: 500 }, prep: 'Bring any old X-rays.' },
      { id: 'clean', n: 'Cleaning', say: { en: 'Cleaning', hi: 'दाँतों की सफाई', gu: 'દાંતની સફાઈ' }, mins: 30, gap: 10, docs: ['shah', 'patel'], fee: { type: 'from', amount: 1200 }, prep: 'Eat a light meal before you come.' },
      { id: 'braces', n: 'Braces review', say: { en: 'Braces review', hi: 'ब्रेसेस की जाँच', gu: 'બ્રેસિસની તપાસ' }, mins: 20, gap: 5, docs: ['iyer'], fee: { type: 'exact', amount: 800 }, prep: 'Brush before the visit.' },
      { id: 'root', n: 'Root canal', say: { en: 'Root canal', hi: 'रूट कैनाल', gu: 'રૂટ કેનાલ' }, mins: 60, gap: 10, docs: ['qureshi', 'shah'], plan: true, fee: { type: 'ask' }, prep: 'Eat before the visit. Bring a list of your medicines.' },
      { id: 'removal', n: 'Tooth removal', say: { en: 'Tooth removal', hi: 'दाँत निकालना', gu: 'દાંત કાઢવો' }, mins: 40, gap: 10, docs: ['shah', 'qureshi'], plan: true, fee: { type: 'from', amount: 1500 }, prep: 'Bring a list of your medicines.' },
      { id: 'child', n: "Child's check-up", say: { en: "Child's check-up", hi: 'बच्चे का चेकअप', gu: 'બાળકનું ચેકઅપ' }, mins: 20, gap: 5, docs: ['patel'], fee: { type: 'exact', amount: 400 }, prep: 'A parent must stay in the room.' }],
    closures: [{ id: 'c1', branch: 'all', from: D(16), to: D(16), why: 'Festival holiday' }],
    rules: { notice: 60, ahead: 30, cancelHours: 4, holdSecs: 120, ids: ['name', 'dob'] },
    busy: [{ doc: 'shah', date: D(1), start: T(17), end: T(18), what: 'Busy' }, { doc: 'iyer', date: D(2), start: T(11), end: T(12), what: 'Busy' }], googleSeen: { shah: 2, iyer: 2, qureshi: 47 },
    ops: { when: 'always', rings: 3, paused: false, live: true, record: false, keepDays: 30, tested: true, blocklist: [], handover: [{ who: 'meera', from: T(9), to: T(20) }, { who: 'arjun', from: T(9), to: T(18) }] },
    emergency: { extra: { en: ['swallowed a crown'], hi: [], gu: [] }, by: 'Dr Neel Shah', on: D(-20), text: { en: 'This may need urgent help. Please call 112 now. I am also calling our clinic staff for you.', hi: 'इसमें तुरंत मदद की ज़रूरत हो सकती है। कृपया अभी 112 पर कॉल करें। हम क्लिनिक की टीम को भी बुला रहे हैं।', gu: 'આમાં તાત્કાલિક મદદની જરૂર હોઈ શકે છે. કૃપા કરીને હમણાં જ 112 પર કૉલ કરો. અમે ક્લિનિકની ટીમને પણ બોલાવીએ છીએ.' } },
    versions: [
      { id: 6, status: 'old', on: D(-40), by: 'Neha Shah', note: 'First live version', cfg: cfgBase({ miss: 2 }) },
      { id: 7, status: 'live', pct: 100, on: D(-18), by: 'Neha Shah', note: 'Clearer Hindi greeting', cfg: cfgBase({}) },
      { id: 8, status: 'draft', pct: 0, on: D(-1), by: 'Arjun Trivedi', note: 'Learns more Gujarati words for cleaning', cfg: cfgBase({ words: [{ svc: 'clean', text: 'દાંત સાફ' }, { svc: 'clean', text: 'સફાઈ' }, { svc: 'clean', text: 'daant saaf' }] }) },
      { id: 9, status: 'draft', pct: 0, on: D(-1), by: 'Arjun Trivedi', note: 'Shorter calls: no repeat of details', cfg: cfgBase({ readBack: false }) }],
    runs: [],
    team: [
      { id: 'neha', n: 'Neha Shah', role: 'Owner', email: 'neha@example.com', on: true, twoStep: true }, { id: 'arjun', n: 'Arjun Trivedi', role: 'Manager', email: 'arjun@example.com', on: true, twoStep: true, transcripts: true, recordings: false },
      { id: 'meera', n: 'Meera Solanki', role: 'Receptionist', email: 'meera@example.com', on: true, transcripts: true, recordings: false }, { id: 'neel', n: 'Dr Neel Shah', role: 'Doctor', doc: 'shah', email: 'neel@example.com', on: true, transcripts: true, recordings: false },
      { id: 'imran', n: 'Dr Imran Qureshi', role: 'Doctor', doc: 'qureshi', email: 'imran@example.com', on: true, transcripts: false, recordings: false }],
    invites: [{ id: 'i1', email: 'pooja@example.com', role: 'Receptionist', sent: D(-2) }],
    patients: [], appts: [], holds: [], calls: [], backs: [], waiting: [], messages: [], history: [], access: [], unknown: [],
    templates: [
      tpl('booked', 'Booking', 'Your visit to {clinic} is on {day} at {time} with {doctor}. Change it: {link}', '{clinic}: आपका अपॉइंटमेंट {day}, {time}, {doctor} के साथ है। बदलने के लिए: {link}', '{clinic}: તમારી એપોઇન્ટમેન્ટ {day}, {time}, {doctor} સાથે છે. બદલવા માટે: {link}'),
      tpl('moved', 'Change', 'Your visit to {clinic} is now on {day} at {time} with {doctor}. Details: {link}', '{clinic}: नया समय {day}, {time}, {doctor} के साथ। जानकारी: {link}', '{clinic}: નવો સમય {day}, {time}, {doctor} સાથે. વિગતો: {link}'),
      tpl('cancelled', 'Cancellation', 'Your visit to {clinic} on {day} at {time} is cancelled. To book again call {phone}.', '{clinic}: {day}, {time} का अपॉइंटमेंट रद्द हो गया है। फिर से लेने के लिए {phone} पर कॉल करें।', '{clinic}: {day}, {time}ની એપોઇન્ટમેન્ટ રદ થઈ છે. ફરી લેવા {phone} પર કૉલ કરો.'),
      tpl('reminder', 'Reminder, 24 hours before', 'Reminder: {clinic}, {day} at {time} with {doctor}. Confirm or change: {link}', 'याद रखें: {clinic}, {day}, {time}, {doctor} के साथ। पक्का करें या बदलें: {link}', 'યાદ અપાવીએ: {clinic}, {day}, {time}, {doctor} સાથે. ખાતરી કરો અથવા બદલો: {link}'),
      tpl('directions', 'Directions', '{clinic}: {address}', '{clinic}: {address}', '{clinic}: {address}'),
      tpl('offer', 'Free time for the waiting list', 'A time opened at {clinic}: {day} at {time} with {doctor}. Take it: {link}', '{clinic} में समय खाली हुआ है: {day}, {time}, {doctor}। लेने के लिए: {link}', '{clinic}માં સમય ખાલી થયો છે: {day}, {time}, {doctor}. લેવા માટે: {link}')],
    answers: [
      ans('a1', 'Hours', 'When are you open?', 'open|close|closing|timing*|hours|khula|kab khul*|khul*|खुल*|बंद|ખુલ*|બંધ થાય*|સમય શું', 'Our {branch} clinic is open {hours}. We are closed on Sunday.', 'हमारा {branch} क्लिनिक {hours} खुला है। रविवार को बंद रहता है।', 'અમારું {branch} ક્લિનિક {hours} ખુલ્લું છે. રવિવારે બંધ રહે છે.', D(60)),
      ans('a2', 'Location', 'Where are you?', 'where are you|address|location|located|kahan hai|where is the clinic|clinic kahan*|पता क्या|क्लिनिक कहाँ|સરનામું|ક્લિનિક ક્યાં|directions', 'We are at {address}. {directions}', 'हमारा पता है: {address}।', 'અમારું સરનામું: {address}.', D(60)),
      ans('a3', 'Location', 'Where can I park?', 'park|parking|पार्किंग|પાર્કિંગ', '{parking}', 'बेसमेंट में मुफ़्त पार्किंग है।', 'બેઝમેન્ટમાં મફત પાર્કિંગ છે.', D(60)),
      ans('a4', 'Payment', 'How can I pay?', 'pay|payment|upi|card|cash|पेमेंट|भुगतान|ચુકવણી|પેમેન્ટ', 'You can pay by UPI, card or cash after the visit.', 'आप UPI, कार्ड या नकद से भुगतान कर सकते हैं।', 'તમે UPI, કાર્ડ અથવા રોકડથી ચૂકવી શકો છો.', D(-3)),
      ans('a5', 'Payment', 'Do you take insurance?', 'insurance|cashless|mediclaim|बीमा|વીમો', 'We give a full bill you can send to your insurer. Your insurer decides what it pays.', 'हम पूरा बिल देते हैं जो आप बीमा कंपनी को भेज सकते हैं। भुगतान का फ़ैसला बीमा कंपनी करती है।', '', D(30)),
      ans('a6', 'Preparation', 'Should I eat before a visit?', 'eat before|food before|empty stomach|khana|खाना|खाली पेट|ખાઈને|ભૂખ્યા', 'Yes, eat a light meal before you come, unless the dentist told you something else.', 'हाँ, आने से पहले हल्का खाना खा लें, जब तक डॉक्टर ने कुछ और न कहा हो।', 'હા, આવતા પહેલાં હળવું જમી લો, સિવાય કે ડૉક્ટરે બીજું કહ્યું હોય.', D(45))],
    billing: { plan: 'Clinic', yearly: false, state: 'active', used: 1236, limit: 1500, next: D(9), overage: true, invoices: [{ id: 'CV-0042', on: D(-21), amt: 11999, state: 'Paid' }, { id: 'CV-0031', on: D(-51), amt: 11999, state: 'Paid' }, { id: 'CV-0024', on: D(-82), amt: 11999, state: 'Paid' }] },
    prefs: { urgent: { app: 1, sms: 1, email: 0 }, callback: { app: 1, sms: 0, email: 0 }, booking: { app: 0, sms: 0, email: 0 }, daily: { app: 0, sms: 0, email: 1 }, problem: { app: 1, sms: 1, email: 1 } }, seenNotes: false,
    devices: [{ id: 'd1', n: 'This browser', where: 'Ahmedabad', here: true, last: 'Now' }, { id: 'd2', n: 'Front desk computer', where: 'Ahmedabad', last: 'Today, 9:02 am' }, { id: 'd3', n: 'Android phone', where: 'Surat', last: 'Yesterday' }]
  };
}
const cfgBase = o => ({ name: 'Vaani', voice: 'Asha', pace: 1, langs: ['en', 'hi', 'gu'], miss: 2, offers: 2, readBack: true, words: [], say: [{ w: 'Iyer', as: 'EYE-er' }, { w: 'Navrangpura', as: 'nav-rang-POO-ra' }], greet: { en: 'Hello, this is Vaani, the AI assistant at {clinic}. How can I help?', hi: 'नमस्ते, {clinic} से एआई सहायक वाणी बोल रही हूँ। क्या मदद कर सकते हैं?', gu: 'નમસ્તે, {clinic} તરફથી એઆઈ સહાયક વાણી બોલું છું. શું મદદ કરી શકીએ?' }, ...o });
const tpl = (id, n, en, hi, gu) => ({ id, n, on: true, reg: 'Approved', text: { en, hi, gu } });
const ans = (id, topic, q, keys, en, hi, gu, review) => ({ id, topic, q, keys, text: { en, hi, gu }, owner: 'arjun', review, on: true });

const PEOPLE = [
  ['Riya Desai', '5555014821', 'en', '1991-03-12'], ['Mohan Verma', '5555036107', 'hi', '1968-07-04', { hi: 'मोहन वर्मा' }], ['Hansa Patel', '5555055240', 'gu', '1959-11-21', { gu: 'હંસા પટેલ' }], ['Sonal Mehta', '5555072318', 'en', '1987-01-30'], ['Aarav Mehta', '5555072318', 'en', '2018-09-05'],
  ['Farhan Shaikh', '5555081902', 'hi', '1995-06-17'], ['Kiran Joshi', '5555020744', 'en', '1979-12-02'], ['Nisha Rao', '5555063315', 'hi', '1990-04-26', { hi: 'निशा राव' }], ['Rakesh Nair', '5555091188', 'en', '1984-08-14'], ['Bhavna Trivedi', '5555047702', 'gu', '1972-02-19', { gu: 'ભાવના ત્રિવેદી' }],
  ['Dev Chauhan', '5555012266', 'en', '2001-10-08'], ['Lata Kulkarni', '5555038854', 'hi', '1963-05-23'], ['Jignesh Modi', '5555094417', 'gu', '1981-09-30'], ['Ananya Pillai', '5555027739', 'en', '1998-01-11'], ['Suresh Yadav', '5555066621', 'hi', '1975-03-07'], ['Zoya Mirza', '5555053398', 'en', '1993-07-19'],
  ['Parth Bhatt', '5555018875', 'gu', '1989-11-04'], ['Meenal Shinde', '5555079943', 'hi', '1986-06-28'], ['Yash Agarwal', '5555031157', 'en', '2004-02-15'], ['Kokila Dave', '5555085530', 'gu', '1955-12-24'], ['Tanvi Raval', '5555042286', 'gu', '1996-08-01'], ['Arvind Menon', '5555097764', 'en', '1970-10-17'], ['Vihaan Nair', '5555091188', 'en', '2017-03-22'], ['Diya Bhatt', '5555018875', 'gu', '2019-06-11'], ['Kabir Mirza', '5555053398', 'en', '2016-12-01'], ['Mahi Raval', '5555042286', 'gu', '2020-01-19']];
