/* Small rendering layer: safe templates, pages, live regions, dialogs and permissions. No libraries. */
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : (v == null || v === false || v === true) ? '' : esc(v);
const html = (st, ...v) => raw(st.reduce((o, s, i) => o + s + (i < v.length ? val(v[i]) : ''), ''));
const $ = (q, el = document) => el.querySelector(q);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = n => String(n).padStart(2, '0');
const clockT = t => { const d = new Date(t); return `${d.getHours() % 12 || 12}:${two(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`; };
const fdate = t => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const when = t => sameDay(t, now()) ? clockT(t) : `${fdate(t)}, ${clockT(t)}`;
const ago = t => { const m = Math.floor((now() - t) / MIN); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : fdate(t); };
const left = t => { const m = Math.ceil((t - now()) / MIN); return m <= 0 ? 'Time is up' : m < 60 ? `${m} min left` : m < 2880 ? `${Math.round(m / 60)} h left` : `${Math.round(m / 1440)} days left`; };
const plural = (n, w, p) => `${n.toLocaleString('en-IN')} ${n === 1 ? w : (p || w + 's')}`;
const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
const an = id => (agent(id) || { n: id === 'ghost' ? 'Unknown agent' : id }).n, mn = id => (member(id) || { n: id || 'Nobody' }).n;

/* ---------- permissions ---------- */
const me = () => member(S.me);
const ROLES = { agents: ['Owner', 'Security admin'], rules: ['Owner', 'Security admin'], draft: ['Owner', 'Security admin', 'Developer'], secrets: ['Owner', 'Security admin'], reveal: ['Owner', 'Security admin'], export: ['Owner', 'Security admin', 'Auditor'], try: ['Owner', 'Security admin', 'Developer'], billing: ['Owner'], team: ['Owner', 'Security admin'], pause: ['Owner', 'Security admin'] };
const can = p => ROLES[p].includes(me().role);
const sees = r => { const m = me(); return ['Owner', 'Security admin', 'Auditor'].includes(m.role) || (m.role === 'Developer' ? (agent(r.agent) || {}).owner === m.id || r.user === m.id : S.apps.some(p => p.req === r.id && S.groups[p.group].includes(m.id)) || r.user === m.id); };
const PERM = {}; /* action name -> permission; the dispatcher checks it before anything runs */
const need = (p, ...names) => names.forEach(n => { PERM[n] = p; });
const allowed = n => { const p = PERM[n]; if (!p || can(p)) return true; toast(`Your role (${me().role}) cannot do this. Ask an owner.`); return false; };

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
const noAccess = what => ({ title: 'No access', body: html`<div class="page">${empty(`${what} is not open to your role`, `You are signed in as ${me().n}, ${me().role.toLowerCase()}. An owner can change this in Team.`, link('Back to Overview', '#/a/home', 'primary'))}</div>` });


const ICONS = { home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', list: 'M4 6h16M4 12h16M4 18h10', stamp: 'M9 4h6v4l-1.500 5h-3L9 8zM5 13h14v4H5zM5 20.500h14', agent: 'M6 9h12v10H6zM12 9V5M12 5h.1M9.500 13.500v1M14.500 13.500v1M3 13v3M21 13v3', tool: 'M14.500 6.500a4 4 0 0 0-5.300 5.200L4 17l3 3 5.300-5.200a4 4 0 0 0 5.200-5.300L15 12l-3-3z', rule: 'M5 4h14v16H5zM8.500 9h7M8.500 13h7M8.500 17h4', eyeoff: 'M4 4l16 16M9.500 5.300A10 10 0 0 1 12 5c3.500 0 7 2 10 7a18 18 0 0 1-2.700 3.500M6 7.500A17 17 0 0 0 2 12c3 5 6.500 7 10 7 1.300 0 2.600-.300 3.800-.800', key: 'M8 16a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12.500 11.500H21v4M17 11.500v3', test: 'M9 4h6M10 4v6l-5 9h14l-5-9V4M8 15h8', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21', bell: 'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.500l4.500 4.500L19 7', play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', menu: 'M4 7h16M4 12h16M4 17h16', alert: 'M12 4l9 16H3zM12 10v4M12 17v.5', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', copy: 'M8 8h12v12H8zM4 16V4h12', moon: 'M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z', link: 'M10 14l8-8M12 5h7v7M17 14v5H5V7h5' };
const icon = (n, s = 18) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`);
/* The door shows the decision: open, open with a screen, half open, or shut */
const DOOR = { allow: 'Allowed', change: 'Allowed with changes', ask: 'Needs approval', block: 'Blocked' };
const door = (d, s = 26) => raw(`<svg class="door d-${d}" width="${s}" height="${s * 1.200}" viewBox="0 0 30 36" aria-hidden="true"><path class="in" d="M5 34V15a10 10 0 0 1 20 0v19z"/>${d === 'block' ? '<path class="leaf" d="M5 34V15a10 10 0 0 1 20 0v19z"/><circle class="knob" cx="20" cy="23" r="1.600"/>' : d === 'ask' ? '<path class="leaf" d="M5 34V15a10 10 0 0 1 10-10v29z"/><circle class="knob" cx="12" cy="23" r="1.400"/>' : '<path class="leaf" d="M5 34V15a10 10 0 0 1 3-7.100v24z"/>' + (d === 'change' ? '<path class="slat" d="M11 13h11M11 18h11M11 23h11"/>' : '')}<path class="arch" d="M5 34V15a10 10 0 0 1 20 0v19M2 34h26"/></svg>`);

/* ---------- toast, dialog, files ---------- */
let toastT, undoFn;
function toast(msg, undo) { const t = $('#toast'); undoFn = undo; t.innerHTML = val(html`<span>${msg}</span>${undo && html`<button type="button" data-act="undo">Undo</button>`}`); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 7000 : 4200); }
/* Returns false so that opening a dialog does not redraw the page behind it */
function dialog(title, body, wide) { const d = $('#dialog'); d.className = wide ? 'wide' : ''; d.innerHTML = val(html`<header><h2 id="dlg-t">${title}</h2><button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon('x')}</button></header><div class="dlg-body">${body}</div>`); if (!d.open) d.showModal(); return false; }
const closeDialog = () => { const d = $('#dialog'); if (d.open) d.close(); };
const confirmBox = (title, text, label, act, x, cls = 'primary') => dialog(title, html`<p>${text}</p><div class="actions">${btn('Keep as it is', 'close')}${btn(label, act, x, cls)}</div>`);
function download(name, rows) { const safe = c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(safe).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(`${name} downloaded`); return false; }
/* ---------- pages ---------- */
const ROUTES = {}, ACT = {}, FORM = {}, ON = {}, LIVE = {}, SHELL = {}, UI = {};
const KEY = 'dwarpala-demo', save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('This browser could not save the demo. Your changes stay until you close the page.'); } };
const parts = () => (location.hash.replace(/^#\/?/, '') || 'start').split('/').map(decodeURIComponent);
const go = h => { if (location.hash === h) render(); else location.hash = h; return false; };
const live = (name, arg = '', cls = '') => html`<div class="${cls}" data-live="${name}" data-arg="${arg}">${LIVE[name](arg)}</div>`;
function refreshLive() { document.querySelectorAll('[data-live]').forEach(el => { const h = val(LIVE[el.dataset.live](el.dataset.arg)); if (el._h !== h) { const f = document.activeElement, fi = f && el.contains(f) ? [...el.querySelectorAll('button,a')].indexOf(f) : -1, sc = el.querySelector('[data-stick]'), stuck = !sc || sc.scrollHeight - sc.scrollTop - sc.clientHeight < 60, top = sc ? sc.scrollTop : 0; el.innerHTML = h; el._h = h; const n = el.querySelector('[data-stick]'); if (n) n.scrollTop = stuck ? n.scrollHeight : top; if (fi >= 0) { const b = el.querySelectorAll('button,a')[fi]; if (b) b.focus({ preventScroll: true }); } } }); }
let lastPath = '';
function render() {
  const p = parts(), a = p[0], sub = a === 'a', key = sub ? a + '/' + (p[1] || '') : a, path = p.join('/');
  const act = document.activeElement, fid = act && act.id && $('#app').contains(act) ? act.id : null, pos = fid && 'selectionStart' in act ? act.selectionStart : null, keep = path === lastPath ? window.scrollY : 0, inner = path === lastPath ? [...document.querySelectorAll('[data-keep]')].map(x => [x.scrollLeft, x.scrollTop]) : [];
  if (path !== lastPath && ON.leave) ON.leave();
  let page; try { page = a === 'a' && !S.signedIn ? ROUTES.signin() : (ROUTES[key] || ROUTES.missing)(...p.slice(sub ? 2 : 1)); } catch (e) { console.error(e); page = { title: 'Something went wrong', body: html`<div class="page">${empty('This screen could not load', 'Your demo data may be out of date. Resetting it usually fixes this.', btn('Reset demo data', 'reset', {}, 'primary'))}</div>` }; }
  document.title = `${page.title} | Dwarpala`;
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
ACT.askReset = () => confirmBox('Reset the demo?', 'All your changes are removed and the original sample company comes back.', 'Reset demo', 'reset');
ACT.reset = () => { S = seed(); Object.keys(UI).forEach(k => delete UI[k]); theme(); closeDialog(); toast('Demo data is back to the start'); };
document.addEventListener('click', e => { const d = $('#dialog'); if (e.target === d) return closeDialog(); const a = e.target.closest('[data-act]'); if (!a || a.disabled) return; const n = a.dataset.act; if (!ACT[n]) return; e.preventDefault(); if (allowed(n)) run(ACT[n](a.dataset, a)); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const n = f.dataset.form; if (allowed(n)) run(FORM[n](Object.fromEntries(new FormData(f)), f.dataset, f)); });
const onInput = e => { const a = e.target.closest('[data-on]'); if (a && (e.type === 'change') === (a.tagName === 'SELECT' || ['checkbox', 'date', 'radio', 'file'].includes(a.type))) { if (allowed(a.dataset.on)) ON[a.dataset.on](a.type === 'checkbox' ? a.checked : a.value, a.dataset, a); else render(); } };
document.addEventListener('input', onInput); document.addEventListener('change', onInput);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && parts()[0] === 'a') { e.preventDefault(); ACT.palette(); } if (e.key === 'Escape') document.body.classList.remove('nav-open'); });
window.addEventListener('hashchange', render);
const offline = () => document.body.classList.toggle('offline', !navigator.onLine); window.addEventListener('online', offline); window.addEventListener('offline', offline);
function theme() { document.documentElement.dataset.theme = S.theme === 'dark' ? 'dark' : 'light'; }
/* Sample traffic: one ordinary request every few seconds while the Overview or Activity page is open */
let beat = 0;
const boot = () => { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== VERSION || Date.now() - S.made > DAY) S = seed(); theme(); offline(); render(); setInterval(() => { if (document.hidden || parts()[0] !== 'a' || !S.signedIn) return; sweep(); if (S.traffic && ++beat % 2 === 0 && ['home', 'activity'].includes(parts()[1])) submit(signed(ordinary())); refreshLive(); save(); }, 3000); };
