/* Small rendering layer: safe templates, pages, live regions, dialogs and permissions. No libraries. */
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : (v == null || v === false || v === true) ? '' : esc(v);
const html = (st, ...v) => raw(st.reduce((o, s, i) => o + s + (i < v.length ? val(v[i]) : ''), ''));
const $ = (q, el = document) => el.querySelector(q);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = n => String(n).padStart(2, '0');
const ist = t => new Date(t + 330 * MIN), clockT = t => { const d = ist(t); return `${d.getUTCHours() % 12 || 12}:${two(d.getUTCMinutes())} ${d.getUTCHours() < 12 ? 'am' : 'pm'}`; };
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], fdate = t => { const d = ist(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; }, fday = t => `${DOW[ist(t).getUTCDay()]} ${fdate(t)}`, inputT = t => new Date(t + 330 * MIN).toISOString().slice(0, 16), fromT = v => Date.parse(v + ':00Z') - 330 * MIN;
const sameDay = (a, b) => ist(a).toDateString() === ist(b).toDateString() && fdate(a) === fdate(b);
const when = t => sameDay(t, now()) ? clockT(t) : `${fdate(t)}, ${clockT(t)}`;
const ago = t => { const m = Math.floor((now() - t) / MIN); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : fdate(t); };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} h ${two(Math.floor(s / 60) % 60)} min` : `${Math.floor(s / 60)}:${two(s % 60)}`; }, num = n => Math.round(n).toLocaleString('en-IN');
const left = t => { const m = Math.ceil((t - now()) / MIN); return m <= 0 ? 'Time is up' : m < 60 ? `${m} min left` : m < 2880 ? `${Math.round(m / 60)} h left` : `${Math.round(m / 1440)} days left`; };
const plural = (n, w, p) => `${n.toLocaleString('en-IN')} ${n === 1 ? w : (p || w + 's')}`;
const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
const mn = id => (member(id) || { n: id || 'Nobody' }).n;

/* ---------- permissions ---------- */
const me = () => member(S.me);
const ROLES = { manage: ['Owner', 'Event manager'], pause: ['Owner'], sales: ['Owner', 'Event manager', 'Finance', 'Support'], money: ['Owner', 'Finance'], refund: ['Owner', 'Finance'], ask: ['Support', 'Event manager'], buyers: ['Owner', 'Finance', 'Support'], fullbuyers: ['Owner'], review: ['Owner', 'Event manager', 'Support'], scan: ['Owner', 'Event manager', 'Scanner'], team: ['Owner'], billing: ['Owner'] };
const can = p => ROLES[p].includes(me().role) || me().extra.includes(p) || (p === 'fullbuyers' && me().extra.includes('buyers'));
const audit = what => S.audit.unshift({ t: now(), who: me().n, what });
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
const noAccess = what => ({ title: 'No access', body: html`<div class="page">${empty(`${what} is not open to your role`, `You are signed in as ${me().n}, ${me().role.toLowerCase()}. An owner can change this in Team.`, link('Back to events', '#/a/events', 'primary'))}</div>` });


const ICONS = { left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.500l4.500 4.500L19 7', pause: 'M8 5v14M16 5v14', play: 'M8 5v14l11-7z', slow: 'M4 8l8 5 8-5M4 14l8 5 8-5', msg: 'M4 5h16v11H9l-5 4z', alert: 'M12 4l9 16H3zM12 10v4M12 17v.5', pin: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2', ticket: 'M4 7h16v3.500a1.500 1.500 0 0 0 0 3V17H4v-3.500a1.500 1.500 0 0 0 0-3zM14 7v10', wheel: 'M10 5.500a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM10 8v6h5l2.500 5M10 10.500h4M7.500 12a4.500 4.500 0 1 0 6 6', eye: 'M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', menu: 'M4 7h16M4 12h16M4 17h16', wifi: 'M2 9a15 15 0 0 1 20 0M5.500 12.500a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.500v.1', copy: 'M8 8h12v12H8zM4 16V4h12' };
const icon = (n, s = 18) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`);
/* ---------- toast, dialog, files ---------- */
let toastT, undoFn, toastAt = 0;
function toast(msg, undo) { const t = $('#toast'); undoFn = undo; toastAt = Date.now(); t.innerHTML = val(html`<span>${msg}</span>${undo && html`<button type="button" data-act="undo">Undo</button>`}`); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 7000 : 4200); }
/* Returns false so that opening a dialog does not redraw the page behind it */
function dialog(title, body, wide) { const d = $('#dialog'); d.className = wide ? 'wide' : ''; d.innerHTML = val(html`<header><h2 id="dlg-t">${title}</h2><button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon('x')}</button></header><div class="dlg-body">${body}</div>`); if (!d.open) d.showModal(); return false; }
const closeDialog = () => { const d = $('#dialog'); if (d.open) d.close(); };
const confirmBox = (title, text, label, act, x, cls = 'primary') => dialog(title, html`<p>${text}</p><div class="actions">${btn('Keep as it is', 'close')}${btn(label, act, x, cls)}</div>`);
function download(name, rows) { const safe = c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(safe).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(`${name} downloaded`); return false; }
/* ---------- pages ---------- */
const ROUTES = {}, ACT = {}, FORM = {}, ON = {}, LIVE = {}, SHELL = {}, UI = {};
const KEY = 'fairgate-demo', save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('This browser could not save the demo. Your changes stay until you close the page.'); } };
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
  document.title = `${page.title} | Fairgate`;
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
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && parts()[0] === 'a') { e.preventDefault(); ACT.palette(); } if (['Enter', ' '].includes(e.key) && e.target.matches('svg [role=button]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
window.addEventListener('hashchange', () => { if (Date.now() - toastAt > 400) $('#toast').classList.remove('on'); render(); });
const offline = () => document.body.classList.toggle('offline', !navigator.onLine); window.addEventListener('online', offline); window.addEventListener('offline', offline);
function theme() { const d = document.documentElement, b = S.org.brand; d.dataset.theme = S.theme === 'dark' ? 'dark' : 'light'; d.style.setProperty('--brand', b); d.style.setProperty('--on-brand', contrast(b, '#16212c') >= contrast(b, '#ffffff') ? '#16212c' : '#ffffff'); }
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0), contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
/* The demo clock runs only while the page is open, so nothing sells out behind your back */
const beatNow = () => { const g = Date.now() - S.last; if (g > 9000) S.skew -= g - 3000; S.last = Date.now(); };
const boot = () => { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== VERSION || Date.now() - S.made > DAY) S = seed(); else beatNow(); theme(); offline(); render();
  setInterval(() => { if (document.hidden) return; beatNow(); const was = S.events.map(e => e.phase + (S.my[e.id] ? [S.my[e.id].called, S.my[e.id].missed] : '')).join(); if (S.traffic) tick(3); refreshLive(); save(); if (was !== S.events.map(e => e.phase + (S.my[e.id] ? [S.my[e.id].called, S.my[e.id].missed] : '')).join() && ['wait', 'e'].includes(parts()[0])) render(); }, 3000);
  setInterval(() => { document.querySelectorAll('[data-until]').forEach(x => { x.textContent = mmss(x.dataset.until - now()); if (x.dataset.end && x.dataset.until < now()) { delete x.dataset.end; render(); } }); }, 1000); };
