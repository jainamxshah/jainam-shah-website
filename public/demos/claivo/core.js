/* Small rendering layer: safe templates, pages, live regions, dialogs and permissions. No libraries. */
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : (v == null || v === false || v === true) ? '' : esc(v);
const html = (st, ...v) => raw(st.reduce((o, s, i) => o + s + (i < v.length ? val(v[i]) : ''), ''));
const $ = (q, el = document) => el.querySelector(q);

const two = n => String(n).padStart(2, '0');
const loc = t => new Date(t - new Date(t).getTimezoneOffset() * MIN), clockT = t => { const d = loc(t); return `${d.getUTCHours() % 12 || 12}:${two(d.getUTCMinutes())} ${d.getUTCHours() < 12 ? 'am' : 'pm'}`; };
const short = n => fd(n).replace(/, \d+$/, ''), when = t => dayOf(t) === today() ? clockT(t) : `${short(dayOf(t))}, ${clockT(t)}`;
const inDays = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n < 0 ? `${-n} days ago` : `in ${n} days`, num = n => Math.round(n).toLocaleString('en-US');
const plural = (n, w, p) => `${n.toLocaleString('en-US')} ${n === 1 ? w : (p || w + 's')}`;
const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
const mn = id => (member(id) || { n: id || 'Nobody' }).n;

/* ---------- permissions ---------- */
const me = () => member(S.me);
const ROLES = { work: ['Owner', 'Case manager'], facts: ['Owner', 'Case manager'], evidence: ['Owner', 'Case manager', 'Reviewer'], decide: ['Owner', 'Reviewer'], approve: ['Reviewer'], comment: ['Owner', 'Case manager', 'Reviewer'], tpl: ['Owner'], export: ['Owner'], team: ['Owner'], billing: ['Owner'], reports: ['Owner', 'Reviewer'] };
const mine = c => me().role === 'Owner' || c.cm === me().id || c.rv === me().id, seen = () => S.cases.filter(mine);
const can = p => ROLES[p].includes(me().role) || me().extra.includes(p);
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
const noAccess = what => ({ title: 'No access', body: html`<div class="page">${empty(`${what} is not open to your role`, `You are signed in as ${me().n}, ${me().role.toLowerCase()}. An owner can change this in Team.`, link('Back to Today', '#/a/today', 'primary'))}</div>` });


const ICONS = { left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.500l4.500 4.500L19 7', alert: 'M12 4l9 16H3zM12 10v4M12 17v.5', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2', msg: 'M4 5h16v11H9l-5 4z', page: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', turn: 'M19 8a8 8 0 1 0 1 6M20 3v5h-5', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', today: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', folder: 'M3 6h6l2 3h10v10H3z', chart: 'M5 20V11M12 20V5M19 20v-6', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', letter: 'M3 6h18v12H3zM3 7l9 7 9-7', team: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M17.500 14.500c2.500.6 4 2.500 4 5.500', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100', phone: 'M6 3h4l2 5-3 2c1 2.500 2.500 4 5 5l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 4 5c0-1 1-2 2-2z', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', plus: 'M12 5v14M5 12h14', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .8-1 1.700M12 17v.3', edit: 'M4 20l1-4L16 5l3 3L8 19z' };
const icon = (n, s = 18) => raw(`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`);
/* ---------- toast, dialog, files ---------- */
let toastT, undoFn, toastAt = 0;
function toast(msg, undo) { const t = $('#toast'); undoFn = undo; toastAt = Date.now(); t.innerHTML = val(html`<span>${msg}</span>${undo && html`<button type="button" data-act="undo">Undo</button>`}`); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 7000 : 4200); }
/* Returns false so that opening a dialog does not redraw the page behind it */
function dialog(title, body, wide) { const d = $('#dialog'); d.className = wide ? 'wide' : ''; d.innerHTML = val(html`<header><h2 id="dlg-t">${title}</h2><button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon('x')}</button></header><div class="dlg-body">${body}</div>`); if (!d.open) d.showModal(); return false; }
const closeDialog = () => { const d = $('#dialog'); if (d.open) d.close(); };
const confirmBox = (title, text, label, act, x, cls = 'primary') => dialog(title, html`<p>${text}</p><div class="actions">${btn('Keep as it is', 'close')}${btn(label, act, x, cls)}</div>`);
const saveFile = (name, body, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(`${name} downloaded`); return false; };
function download(name, rows) { const safe = c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }; return saveFile(name, '\ufeff' + rows.map(r => r.map(safe).join(',')).join('\r\n'), 'text/csv'); }
/* ---------- pages ---------- */
const ROUTES = {}, ACT = {}, FORM = {}, ON = {}, LIVE = {}, SHELL = {}, UI = {}, CASE = {};
const KEY = 'claivo-demo', save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('This browser could not save the demo. Your changes stay until you close the page.'); } };
const parts = () => (location.hash.replace(/^#\/?/, '') || 'start').split('/').map(decodeURIComponent);
const go = h => { if (location.hash === h) render(); else location.hash = h; return false; };
let lastPath = '';
function render() {
  const p = parts(), a = p[0], sub = a === 'a', key = sub ? a + '/' + (p[1] || '') : a, path = p.join('/');
  const act = document.activeElement, fid = act && act.id && $('#app').contains(act) ? act.id : null, pos = fid && 'selectionStart' in act ? act.selectionStart : null, keep = path === lastPath ? window.scrollY : 0, inner = path === lastPath ? [...document.querySelectorAll('[data-keep]')].map(x => [x.scrollLeft, x.scrollTop]) : [];
  if (path !== lastPath && ON.leave) ON.leave();
  let page; try { page = a === 'a' && !S.signedIn ? ROUTES.signin() : (ROUTES[key] || ROUTES.missing)(...p.slice(sub ? 2 : 1)); } catch (e) { console.error(e); page = { title: 'Something went wrong', body: html`<div class="page">${empty('This screen could not load', 'Your demo data may be out of date. Resetting it usually fixes this.', btn('Reset demo data', 'reset', {}, 'primary'))}</div>` }; }
  document.title = `${page.title} | Claivo`;
  $('#app').innerHTML = val(SHELL[a] && !page.bare ? SHELL[a](page, key, p) : page.body);
  document.querySelectorAll('[data-keep]').forEach((x, i) => { if (inner[i]) [x.scrollLeft, x.scrollTop] = inner[i]; });
  document.querySelectorAll('.tabs [aria-current], .settings [aria-current]').forEach(x => { const n = x.parentNode; n.scrollLeft += x.getBoundingClientRect().left - n.getBoundingClientRect().left - 24; });
  save();
  if (path !== lastPath) { closeDialog(); document.body.classList.remove('nav-open'); window.scrollTo(0, 0); const h = $('#main h1'); if (h && lastPath) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  else { window.scrollTo(0, keep); const f = fid && document.getElementById(fid); if (f) { f.focus({ preventScroll: true }); if (pos != null) try { f.setSelectionRange(pos, pos); } catch (e) { /* some inputs have no caret */ } } }
  lastPath = path; if (ON.after) ON.after();
}
const run = r => { if (r !== false) render(); };
ACT.close = () => { closeDialog(); return false; };
ACT.undo = () => { $('#toast').classList.remove('on'); if (undoFn) { undoFn(); undoFn = null; } };
ACT.askReset = () => confirmBox('Reset the demo?', 'All your changes are removed and the original sample firm comes back.', 'Reset demo', 'reset');
ACT.reset = () => { S = seed(); Object.keys(UI).forEach(k => delete UI[k]); theme(); closeDialog(); toast('Demo data is back to the start'); };
document.addEventListener('click', e => { const d = $('#dialog'); if (e.target === d) return closeDialog(); const a = e.target.closest('[data-act]'); if (!a || a.disabled) return; const n = a.dataset.act; if (!ACT[n]) return; e.preventDefault(); if (allowed(n)) run(ACT[n](a.dataset, a)); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const n = f.dataset.form; if (allowed(n)) run(FORM[n](Object.fromEntries(new FormData(f)), f.dataset, f)); });
const onInput = e => { const a = e.target.closest('[data-on]'); if (a && (e.type === 'change') === (a.tagName === 'SELECT' || ['checkbox', 'date', 'radio', 'file'].includes(a.type))) { if (allowed(a.dataset.on)) ON[a.dataset.on](a.type === 'checkbox' ? a.checked : a.value, a.dataset, a); else render(); } };
document.addEventListener('input', onInput); document.addEventListener('change', onInput);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && parts()[0] === 'a') { e.preventDefault(); ACT.palette(); } if (['Enter', ' '].includes(e.key) && e.target.matches('svg [role=button]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
window.addEventListener('hashchange', () => { if (Date.now() - toastAt > 400) $('#toast').classList.remove('on'); render(); });
const offline = () => document.body.classList.toggle('offline', !navigator.onLine); window.addEventListener('online', offline); window.addEventListener('offline', offline);
function theme() { document.documentElement.dataset.theme = S.theme === 'dark' ? 'dark' : 'light'; }
/* The demo clock stops while the page is closed only if the day changes; then the sample data starts fresh */
const boot = () => { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== VERSION || dayOf(S.made) !== dayOf(Date.now())) S = seed(); theme(); offline(); render(); };
