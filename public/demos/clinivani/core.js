/* Small rendering layer: safe templates, pages, live regions, dialogs and permissions. No libraries. */
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : (v == null || v === false || v === true) ? '' : esc(v);
const html = (st, ...v) => raw(st.reduce((o, s, i) => o + s + (i < v.length ? val(v[i]) : ''), ''));
const $ = (q, el = document) => el.querySelector(q);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const fd = d => d ? `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}${Math.abs(dayDiff(S.today, d)) > 270 ? ' ' + d.slice(0, 4) : ''}` : '–';
const fday = d => `${DAYS[dow(d)].slice(0, 3)} ${fd(d)}`;
const rel = d => { const n = dayDiff(S.today, d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : fday(d); };
const tm = m => sayTime('en', m);
const secs = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
const initials = n => n.replace(/^Dr /, '').split(' ').map(x => x[0]).slice(0, 2).join('');

/* ---------- permissions ---------- */
const me = () => member(S.me);
const ROLES = { rules: ['Owner', 'Manager'], join: ['Owner', 'Manager', 'Receptionist'], visits: ['Owner', 'Manager', 'Receptionist', 'Doctor'], patients: ['Owner', 'Manager', 'Receptionist'], answers: ['Owner', 'Manager'], mark: ['Owner', 'Manager', 'Receptionist'], export: ['Owner'], billing: ['Owner'], team: ['Owner'] };
const can = p => ROLES[p].includes(me().role);
const canVisit = a => can('visits') && (me().role !== 'Doctor' || a.doc === me().doc);
const canRead = c => { const m = me(); return m.role === 'Owner' || (!!m.transcripts && (m.role === 'Manager' || (m.role === 'Receptionist' ? dayDiff(c.date, S.today) <= 7 || S.backs.some(b => b.call === c.id && b.who === m.id) : S.appts.some(a => a.patient === c.patient && a.doc === m.doc)))); };
const PERM = {}; /* action name -> permission; the dispatcher checks it before anything runs */
const need = (p, ...names) => names.forEach(n => { PERM[n] = p; });
const allowed = n => { const p = PERM[n]; if (!p) return true; if (!can(p)) { toast(`Your role (${me().role}) cannot do this. Ask the owner.`); return false; } if (S.billing.state === 'readonly' && !['billing', 'export'].includes(p)) { toast('The account is read-only until the payment goes through.'); return false; } return true; };

/* ---------- shared pieces ---------- */
const data = x => raw(Object.entries(x).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' '));
const btn = (label, act, x = {}, cls = '') => html`<button type="button" class="btn ${cls}" data-act="${act}" ${data(x)}>${label}</button>`;
const pbtn = (perm, ...a) => can(perm) ? btn(...a) : '';
const link = (label, href, cls = '') => html`<a class="btn ${cls}" href="${href}">${label}</a>`;
const field = (label, input, hint) => html`<label class="field"><span>${label}</span>${input}${hint && html`<small>${hint}</small>`}</label>`;
const inp = (name, value = '', x = '') => html`<input name="${name}" value="${value ?? ''}" ${raw(x)}>`;
const area = (name, value = '', x = 'rows="3"') => html`<textarea name="${name}" ${raw(x)}>${value ?? ''}</textarea>`;
const sel = (name, options, value, x = '') => html`<select name="${name}" ${raw(x)}>${options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return html`<option value="${v}" ${raw(String(v) === String(value) ? 'selected' : '')}>${l}</option>`; })}</select>`;
const check = (name, label, on, x = '') => html`<label class="check"><input type="checkbox" name="${name}" ${raw(on ? 'checked' : '')} ${raw(x)}><span>${label}</span></label>`;
const save_ = (label = 'Save') => html`<div class="actions"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn primary">${label}</button></div>`;
const tag = (t, tone = '') => html`<span class="tag ${tone}">${t}</span>`;
const avatar = n => html`<span class="avatar" aria-hidden="true">${initials(n)}</span>`;
const empty = (title, text, action) => html`<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
const dl = rows => html`<dl class="dl">${rows.filter(Boolean).map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`;
const head = (title, sub, actions) => html`<header class="page-head"><div><h1>${title}</h1>${sub ? html`<p class="quiet">${sub}</p>` : ''}</div>${actions ? html`<div class="head-actions">${actions}</div>` : ''}</header>`;
const back = (label, href) => html`<a class="back" href="${href}">${icon('left', 16)}${label}</a>`;
const tabs = (list, cur, label = 'Sections') => html`<nav class="tabs" aria-label="${label}">${list.filter(Boolean).map(([h, l, n]) => html`<a href="${h}" ${raw(h === cur ? 'aria-current="page"' : '')}>${l}${n ? html`<span class="count">${n}</span>` : ''}</a>`)}</nav>`;
const seg = (act, list, cur, x = {}) => html`<div class="seg" role="group">${list.map(([v, l]) => html`<button type="button" data-act="${act}" data-v="${v}" ${data(x)} aria-pressed="${String(v === cur)}">${l}</button>`)}</div>`;
const table = (heads, rows, cls = '') => html`<div class="table-wrap"><table class="table ${cls}"><thead><tr>${heads.map(h => html`<th class="${h.startsWith('#') ? 'num' : ''}">${h.replace('#', '')}</th>`)}</tr></thead><tbody>${rows}</tbody></table></div>`;
const noAccess = what => ({ title: 'No access', body: html`<div class="page">${empty(`${what} is not open to your role`, `You are signed in as ${me().n}, ${me().role.toLowerCase()}. The clinic owner can change this in Team.`, link('Back to Today', '#/a/today', 'primary'))}</div>` });

const ICONS = { home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', chat: 'M4 5h16v11H10l-4 4v-4H4z', chart: 'M4 4v16h16M8.500 16v-4M12.500 16V8M16.500 16v-6', voice: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2', mute: 'M4 10v4h4l5 4V6l-5 4zM17 9.500l4 5M21 9.500l-4 5', door: 'M14 4h5v16h-5M4 12h11M11 8l4 4-4 4', phone: 'M6 3h4l2 5-2.500 2a12 12 0 0 0 4.500 4.500l2-2.500 5 2v4a2 2 0 0 1-2 2C10.500 20 4 13.500 4 5a2 2 0 0 1 2-2z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21', bell: 'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.500l4.500 4.500L19 7', pen: 'M4 20l1-4L16 5l3 3L8 19z', play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M17.500 14.500c2.500.6 4 2.500 4 5.500', menu: 'M4 7h16M4 12h16M4 17h16', eye: 'M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', keypad: 'M6 5v.1M12 5v.1M18 5v.1M6 11v.1M12 11v.1M18 11v.1M6 17v.1M12 17v.1M18 17v.1', sound: 'M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', alert: 'M12 4l9 16H3zM12 10v4M12 17v.5', more: 'M5 12v.1M12 12v.1M19 12v.1', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z' };
const icon = (n, s = 18) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === 'keypad' || n === 'more' ? 3 : 1.700}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`);

/* The call line: one line that shows who was speaking, waiting or acting */
const WHO = { a: 'Assistant', c: 'Caller', s: 'Staff', x: 'Action' };
function callLine(c, big) {
  const total = Math.max(12, callSecs(c)), pc = n => (n / total * 100).toFixed(2) + '%';
  const segs = c.lines.map((l, i) => l.w === 'x' ? html`<b class="${l.tone || ''}" style="left:${pc(l.at)}" ${raw(big ? `title="${esc(l.t)}"` : '')}></b>` : big ? html`<button type="button" class="s-${l.w}" style="left:${pc(l.at)};width:${pc(l.d)}" data-act="jump" data-i="${i}" title="${WHO[l.w]}, ${secs(l.at)}" aria-label="Go to ${WHO[l.w].toLowerCase()} at ${secs(l.at)}"></button>` : html`<i class="s-${l.w}" style="left:${pc(l.at)};width:${pc(l.d)}"></i>`);
  return html`<div class="cline ${big ? 'big' : ''} ${c.live ? 'live' : ''} ${c.risk === 'urgent' ? 'urgent' : ''}" ${raw(big ? '' : `role="img" aria-label="Call of ${secs(callSecs(c))}"`)}><div class="cline-in">${segs}</div></div>`;
}
const lineKey = html`<p class="line-key"><span><i class="s-c"></i>Caller</span><span><i class="s-a"></i>Assistant</span><span><i class="s-s"></i>Staff</span><span><i class="k-x"></i>Action</span></p>`;
const outcomeTone = o => ({ Booked: 'good', Moved: 'good', Cancelled: 'plain', Emergency: 'urgent', 'Call-back': 'blue', 'Passed to staff': 'blue', 'Message taken': 'blue' })[o] || 'plain';
const callerName = c => c.name || (c.patient && pat(c.patient) ? pat(c.patient).name : '') || ending(c.phone);
const ending = p => `Caller ending ${p.slice(-4)}`;
/* Plain words for what the engine calls its steps and reasons */
const PHASE = { Greeting: 'Saying hello', Understand: 'Finding out what they need', Identify: 'Checking who is calling', Collect: 'Asking for a day and time', Offer: 'Offering free times', Confirm: 'Reading the details back', Save: 'Saving the visit', Close: 'Saying goodbye' };
const REASON = { 'Not understood twice': 'The assistant could not understand them', 'Asked for a person': 'Wants to talk to a person', 'Identity not confirmed': 'Could not confirm who they are', 'Requested by staff': 'Your team asked to take this call' };
const why = r => REASON[r] || r || '';
const canon = c => c.patient && pat(c.patient) ? pat(c.patient).name : callerName(c);

/* ---------- toast, dialog, files ---------- */
let toastT, undoFn;
function toast(msg, undo) { const t = $('#toast'); undoFn = undo; t.innerHTML = val(html`<span>${msg}</span>${undo && html`<button type="button" data-act="undo">Undo</button>`}`); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 7000 : 4200); }
/* Returns false so that opening a dialog does not redraw the page behind it */
function dialog(title, body, wide) { const d = $('#dialog'); d.className = wide ? 'wide' : ''; d.innerHTML = val(html`<header><h2 id="dlg-t">${title}</h2><button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon('x')}</button></header><div class="dlg-body">${body}</div>`); if (!d.open) d.showModal(); return false; }
const closeDialog = () => { const d = $('#dialog'); if (d.open) d.close(); };
const confirmBox = (title, text, label, act, x, cls = 'primary') => dialog(title, html`<p>${text}</p><div class="actions">${btn('Keep as it is', 'close')}${btn(label, act, x, cls)}</div>`);
function download(name, rows) { const safe = c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(safe).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(`${name} downloaded`); return false; }
/* Uses the voices already on this device. Nothing is sent anywhere. */
function speak(text, l) { if (!UI.voice || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(text); u.lang = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' }[l]; const v = speechSynthesis.getVoices().find(v => v.localService && v.lang.replace('_', '-').startsWith(l)); if (v) u.voice = v; else if (l !== 'en') return; speechSynthesis.cancel(); speechSynthesis.speak(u); }

/* ---------- pages ---------- */
const ROUTES = {}, ACT = {}, FORM = {}, ON = {}, LIVE = {}, SHELL = {}, UI = {};
const KEY = 'clinivani-demo', save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('This browser could not save the demo. Your changes stay until you close the page.'); } };
const parts = () => (location.hash.replace(/^#\/?/, '') || 'start').split('/').map(decodeURIComponent);
const go = h => { if (location.hash === h) render(); else location.hash = h; return false; };
const live = (name, arg = '', cls = '') => html`<div class="${cls}" data-live="${name}" data-arg="${arg}">${LIVE[name](arg)}</div>`;
function refreshLive() { document.querySelectorAll('[data-live]').forEach(el => { const h = val(LIVE[el.dataset.live](el.dataset.arg)); if (el._h !== h) { const f = document.activeElement, fi = f && el.contains(f) ? [...el.querySelectorAll('button,a')].indexOf(f) : -1, sc = el.querySelector('[data-stick]'), stuck = !sc || sc.scrollHeight - sc.scrollTop - sc.clientHeight < 60, top = sc ? sc.scrollTop : 0; el.innerHTML = h; el._h = h; const n = el.querySelector('[data-stick]'); if (n) n.scrollTop = stuck ? n.scrollHeight : top; if (fi >= 0) { const b = el.querySelectorAll('button,a')[fi]; if (b) b.focus({ preventScroll: true }); } } }); }
let lastPath = '';
function render() {
  const p = parts(), a = p[0], sub = a === 'a' || a === 'c', key = sub ? a + '/' + (p[1] || '') : a, path = p.join('/');
  const act = document.activeElement, fid = act && act.id && $('#app').contains(act) ? act.id : null, pos = fid && 'selectionStart' in act ? act.selectionStart : null, keep = path === lastPath ? window.scrollY : 0, inner = path === lastPath ? [...document.querySelectorAll('[data-keep]')].map(x => [x.scrollLeft, x.scrollTop]) : [];
  if (path !== lastPath && ON.leave) ON.leave();
  let page; try { page = a === 'a' && !S.signedIn ? ROUTES.signin() : (ROUTES[key] || ROUTES.missing)(...p.slice(sub ? 2 : 1)); } catch (e) { console.error(e); page = { title: 'Something went wrong', body: html`<div class="page">${empty('This screen could not load', 'Your demo data may be out of date. Resetting it usually fixes this.', btn('Reset demo data', 'reset', {}, 'primary'))}</div>` }; }
  document.title = `${page.title} | Clinivani`;
  $('#app').innerHTML = val(SHELL[a] && !page.bare ? SHELL[a](page, key, p) : page.body);
  document.querySelectorAll('[data-live]').forEach(el => { el._h = val(LIVE[el.dataset.live](el.dataset.arg)); const n = el.querySelector('[data-stick]'); if (n) n.scrollTop = n.scrollHeight; });
  document.querySelectorAll('[data-keep]').forEach((x, i) => { if (inner[i]) [x.scrollLeft, x.scrollTop] = inner[i]; });
  document.querySelectorAll('.tabs [aria-current], .settings [aria-current]').forEach(x => { const n = x.parentNode; n.scrollLeft += x.getBoundingClientRect().left - n.getBoundingClientRect().left - 24; });
  save();
  if (path !== lastPath) { closeDialog(); document.body.classList.remove('nav-open'); window.scrollTo(0, 0); const h = $('#main h1'); if (h && lastPath) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  else { window.scrollTo(0, keep); const f = fid && document.getElementById(fid); if (f) { f.focus({ preventScroll: true }); if (pos != null) try { f.setSelectionRange(pos, pos); } catch (e) { /* some inputs have no caret */ } } }
  lastPath = path;
}
const run = r => { if (r !== false) render(); };
ACT.close = () => { closeDialog(); return false; };
ACT.undo = () => { $('#toast').classList.remove('on'); if (undoFn) { undoFn(); undoFn = null; } };
ACT.askReset = () => confirmBox('Reset the demo?', 'All your changes are removed and the original sample clinic comes back.', 'Reset demo', 'reset');
ACT.reset = () => { S = seed(); Object.keys(UI).forEach(k => delete UI[k]); closeDialog(); toast('Demo data is back to the start'); };
document.addEventListener('click', e => { const d = $('#dialog'); if (e.target === d) return closeDialog(); const a = e.target.closest('[data-act]'); if (!a || a.disabled) return; const n = a.dataset.act; if (!ACT[n]) return; e.preventDefault(); if (allowed(n)) run(ACT[n](a.dataset, a)); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const n = f.dataset.form; if (allowed(n)) run(FORM[n](Object.fromEntries(new FormData(f)), f.dataset, f)); });
const onInput = e => { const a = e.target.closest('[data-on]'); if (a && (e.type === 'change') === (a.tagName === 'SELECT' || ['checkbox', 'date', 'radio', 'file'].includes(a.type))) { if (allowed(a.dataset.on)) ON[a.dataset.on](a.type === 'checkbox' ? a.checked : a.value, a.dataset, a); else render(); } };
document.addEventListener('input', onInput); document.addEventListener('change', onInput);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && parts()[0] === 'a') { e.preventDefault(); ACT.palette(); } if (e.key === 'Escape') document.body.classList.remove('nav-open'); });
window.addEventListener('hashchange', render);
/* A second tab with the caller's phone and this tab share one clinic */
window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { S = JSON.parse(e.newValue); refreshLive(); } });
const offline = () => document.body.classList.toggle('offline', !navigator.onLine); window.addEventListener('online', offline); window.addEventListener('offline', offline);
/* A caller who leaves the phone page has put the phone down; without this the call would stay on the line for ever */
function hangIdle(n = 12) { const on = parts()[0] === 'c' && (parts()[1] || 'phone') === 'phone'; S.calls.filter(c => c.live && !c.script && !c.staff).forEach(c => { c.idle = on ? 0 : (c.idle || 0) + 1; if (c.idle >= n) finish(c, 'hang'); }); }
const boot = () => { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== VERSION || S.real !== realToday()) S = seed(); offline(); render(); setInterval(() => { if (document.hidden || !['a', 'c'].includes(parts()[0]) || !S.signedIn && parts()[0] === 'a') return; const was = S.calls.filter(c => c.live).map(c => [c, c.lines.length]); if (!was.length) return; tick(); hangIdle(); was.forEach(([c, n]) => { if (UI.phone === c.id || UI.listen === c.id) c.lines.slice(n).filter(l => l.w !== 'x').slice(-1).forEach(l => speak(l.t.replace(/^\[.*\]$/, ''), /[\u0a80-\u0aff]/.test(l.t) ? 'gu' : /[\u0900-\u097f]/.test(l.t) ? 'hi' : 'en')); }); refreshLive(); save(); }, 2400); };
