/* Small rendering layer: safe templates, routes, dialogs, events. No libraries. */
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : (v == null || v === false || v === true) ? '' : esc(v);
const html = (st, ...v) => raw(st.reduce((o, s, i) => o + s + (i < v.length ? val(v[i]) : ''), ''));
const $ = (q, el = document) => el.querySelector(q);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fd = d => { if (!d) return '\u2013'; const x = new Date(d + 'T00:00:00Z'); return `${x.getUTCDate()} ${MON[x.getUTCMonth()]}${Math.abs(dayDiff(S.today, d)) > 270 ? ' ' + d.slice(0, 4) : ''}`; };
const fdl = d => { const x = new Date(d + 'T00:00:00Z'); return `${DOW[x.getUTCDay()]} ${x.getUTCDate()} ${MON[x.getUTCMonth()]}`; };
const rel = d => { const n = dayDiff(S.today, d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? `in ${n} days` : `${-n} days ago`; };
const usd = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
const inr = n => (n < 0 ? '-' : '') + '\u20b9' + Math.abs(Math.round(n)).toLocaleString('en-IN');
const low = w => /^(Diwali|Eid|Navratri|Holi)/.test(w) ? w : w.toLowerCase();
const aFor = w => low(w) === w ? w : (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + low(w);
const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');

/* ---------- shared pieces ---------- */
const btn = (label, act, x = {}, cls = '') => html`<button type="button" class="btn ${cls}" data-act="${act}" ${raw(Object.entries(x).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' '))}>${label}</button>`;
const link = (label, href, cls = '') => html`<a class="btn ${cls}" href="${href}">${label}</a>`;
const field = (label, input, hint) => html`<label class="field"><span>${label}</span>${input}${hint && html`<small>${hint}</small>`}</label>`;
const inp = (name, value = '', x = '') => html`<input name="${name}" value="${value}" ${raw(x)}>`;
const sel = (name, options, value, x = '') => html`<select name="${name}" ${raw(x)}>${options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return html`<option value="${v}" ${raw(String(v) === String(value) ? 'selected' : '')}>${l}</option>`; })}</select>`;
const statusTone = s => ['Delivered', 'Closed'].includes(s) ? 'ok' : ['Boutique review', 'Final check', 'Ready to ship', 'Ready to start', 'Draft'].includes(s) ? 'mine' : s === 'Cancelled' ? 'off' : 'wait';
const status = o => html`<span class="status ${statusTone(o.status)}">${o.onHold ? 'On hold' : o.lost && o.status === 'Shipped' ? 'Parcel lost' : o.status}</span>`;
const risk = (o, p) => { const r = riskOf(o, p); return r === 'none' ? '' : html`<span class="risk ${r}">${riskText(o, p)}</span>`; };
const avatar = n => html`<span class="avatar" aria-hidden="true">${initials(n)}</span>`;
const thumb = o => html`<span class="thumb" style="background:${tint(o.garments[0].c1)}">${orderArt(o)}</span>`;
const empty = (title, text, action) => html`<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
const dl = rows => html`<dl class="dl">${rows.filter(Boolean).map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`;

/* The tape: how the days between now and the event are spent */
function tape(o, p, mini) {
  const start = o.created, end = o.needed, total = Math.max(1, dayDiff(start, end));
  const pc = d => Math.max(0, Math.min(100, dayDiff(start, d) / total * 100));
  const now = pc(S.today), x = p[o.id], sb = pc(shipBy(o)), arr = pc(addDays(o.needed, -o.safety)), fin = x ? pc(x.finish) : now;
  const r = riskOf(o, p), done = stageNo(o) >= 11, alt = `${o.id}: ${x ? `work finishes ${fd(x.finish)}, must ship by ${fd(x.shipBy)}, ` : ''}needed by ${fd(o.needed)}`;
  return html`<div class="tape ${mini ? 'mini' : ''}" role="img" aria-label="${alt}">
    <div class="tape-bar"><i class="past" style="width:${done ? 100 : now}%"></i>${x && html`<i class="work ${r}" style="left:${now}%;width:${Math.max(1, fin - now)}%"></i>`}${!done && html`<i class="ship" style="left:${sb}%;width:${arr - sb}%"></i><i class="safe" style="left:${arr}%;width:${100 - arr}%"></i><b style="left:${now}%"></b>`}</div>
    ${!mini && html`<div class="tape-key">${x && x.bars.length ? html`<span><i class="k-work ${r}"></i>Work finishes ${fd(x.finish)}</span>` : ''}<span><i class="k-ship"></i>${stageNo(o) >= 10 ? `Shipped ${fd(o.shippedOn)}` : `Ship by ${fd(shipBy(o))}`}</span><span><i class="k-safe"></i>${o.safety} safety days</span><span class="end">Needed ${fd(o.needed)}</span></div>`}</div>`;
}

/* ---------- toast and dialog ---------- */
let toastT, undoFn;
function toast(msg, undo) { const t = $('#toast'); undoFn = undo; t.innerHTML = val(html`<span>${msg}</span>${undo && html`<button type="button" data-act="undo">Undo</button>`}`); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 7000 : 3800); }
function dialog(title, body, wide) {
  const d = $('#dialog');
  d.className = wide ? 'wide' : ''; d.innerHTML = val(html`<header><h2 id="dlg-t">${title}</h2><button type="button" class="iconbtn" data-act="close" aria-label="Close">${icon('x')}</button></header><div class="dlg-body">${body}</div>`);
  if (!d.open) d.showModal();
}
const closeDialog = () => { const d = $('#dialog'); if (d.open) d.close(); };
const confirmBox = (title, text, label, act, x, cls = 'primary') => dialog(title, html`<p>${text}</p><div class="actions">${btn('Keep as it is', 'close')}${btn(label, act, x, cls)}</div>`);
function copyText(text, msg) {
  const ok = () => toast(msg || 'Copied');
  const old = () => { const a = document.createElement('textarea'); a.value = text; ($('#dialog').open ? $('#dialog') : document.body).append(a); a.select(); let done = false; try { done = document.execCommand('copy'); } catch (e) { /* handled below */ } a.remove(); done ? ok() : toast('Could not copy. Select the text and copy it yourself.'); };
  navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(text).then(ok, old) : old();
}
function download(name, rows) {
  const safe = c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(safe).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(`${name} downloaded`);
}

/* Pictures are shrunk before they are kept, so a phone photo fits in the demo's storage */
function readPhoto(file, cb) {
  if (!file) return; if (!file.type.startsWith('image/')) return toast('Choose a picture file');
  const im = new Image(), u = URL.createObjectURL(file);
  im.onload = () => { const k = Math.min(1, 520 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg', .72)); };
  im.onerror = () => { URL.revokeObjectURL(u); toast('This picture could not be opened. Try a JPG or PNG.'); };
  im.src = u;
}
const picture = p => p.art ? html`<span class="shot" style="background:${tint(p.art[1])}">${garmentArt(...p.art)}</span>` : html`<span class="shot"><img src="${p.src}" alt="${p.note || 'Uploaded picture'}"></span>`;
const photoStrip = (list, on, x = {}, label = 'Add a picture') => html`<div class="shots">${list.map(p => html`<figure>${picture(p)}${p.note ? html`<figcaption>${p.note}</figcaption>` : ''}</figure>`)}${on ? html`<label class="shot add">${icon('camera')}<span>${label}</span><input type="file" accept="image/*" data-on="${on}" ${raw(Object.entries(x).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' '))}></label>` : ''}</div>`;

/* ---------- routes ---------- */
const ROUTES = {}, ACT = {}, FORM = {}, ON = {};
const UI = {}; /* view choices that need not be saved */
const parts = () => (location.hash.replace(/^#\/?/, '') || 'start').split('?')[0].split('/').map(decodeURIComponent);
const go = h => { if (location.hash === h) render(); else location.hash = h; };
let lastPath = '';
function render() {
  const p = parts(), area = p[0], key = p[0] === 'b' || p[0] === 't' || p[0] === 'c' ? p[0] + '/' + (p[1] || '') : p[0];
  const fn = ROUTES[key] || ROUTES.missing, path = p.join('/');
  const act = document.activeElement, fid = act && act.id && $('#app').contains(act) ? act.id : null, pos = fid && 'selectionStart' in act ? act.selectionStart : null;
  const keep = path === lastPath ? window.scrollY : 0, bars = path === lastPath ? [...document.querySelectorAll('.tape-bar > *')].map(x => x.getAttribute('style')) : [];
  let page; try { page = fn(...p.slice(['b', 't', 'c'].includes(area) ? 2 : 1)); } catch (e) { console.error(e); page = { title: 'Something went wrong', body: empty('This screen could not load', 'Your demo data may be out of date. Resetting it usually fixes this.', btn('Reset demo data', 'reset', {}, 'primary')) }; }
  document.title = `${page.title} | Naapa`;
  $('#app').innerHTML = val(SHELL[area] && !page.bare ? SHELL[area](page, key, p) : page.body);
  /* let the tape slide to its new dates instead of jumping */
  const now = [...document.querySelectorAll('.tape-bar > *')];
  if (bars.length && bars.length === now.length) { const to = now.map(x => x.getAttribute('style')); if (to.some((s, i) => s !== bars[i])) { now.forEach((x, i) => x.setAttribute('style', bars[i])); document.body.offsetWidth; now.forEach((x, i) => x.setAttribute('style', to[i])); } }
  document.querySelectorAll('.tabs [aria-current], .settings nav [aria-current]').forEach(x => { const p = x.parentNode; p.scrollLeft += x.getBoundingClientRect().left - p.getBoundingClientRect().left - 24; });
  save();
  if (path !== lastPath) { closeDialog(); document.body.classList.remove('nav-open'); window.scrollTo(0, 0); const h = $('#main h1'); if (h && lastPath) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  else { window.scrollTo(0, keep); let f = fid && document.getElementById(fid); if (f && act.tagName === 'INPUT') { f.replaceWith(act); f = act; /* keep half-typed numbers such as "14." */ } if (f) { f.focus({ preventScroll: true }); if (pos != null) try { f.setSelectionRange(pos, pos); } catch (e) { /* number inputs have no caret position */ } } }
  lastPath = path;
}
const SHELL = {};
const demoBar = area => html`<div class="demobar"><a href="#/start" class="demo-name">Naapa prototype</a><nav aria-label="Switch view"><a href="#/b/today" class="${area === 'b' ? 'on' : ''}">Boutique</a><a href="#/t/today" class="${area === 't' ? 'on' : ''}">Tailor</a><a href="#/c/home" class="${area === 'c' ? 'on' : ''}">Customer</a></nav><span class="demo-right"><a href="#/screens">All screens</a><button type="button" data-act="askReset">Reset</button></span></div>`;

ACT.close = () => closeDialog();
ACT.undo = () => { $('#toast').classList.remove('on'); if (undoFn) { undoFn(); undoFn = null; render(); } };
ACT.askReset = () => confirmBox('Reset the demo?', 'All your changes are removed and the original sample orders come back.', 'Reset demo', 'reset');
ACT.reset = () => { S = seed(); Object.keys(UI).forEach(k => delete UI[k]); closeDialog(); render(); toast('Demo data is back to the start'); };

document.addEventListener('click', e => {
  const d = $('#dialog'); if (e.target === d) return closeDialog();
  const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
  const f = ACT[a.dataset.act]; if (f) { if (a.tagName !== 'INPUT') e.preventDefault(); f(a.dataset, a, e); }
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); FORM[f.dataset.form](Object.fromEntries(new FormData(f)), f.dataset, f); });
const onInput = e => { const a = e.target.closest('[data-on]'); if (a && (e.type === 'change') === (a.tagName === 'SELECT' || a.type === 'checkbox' || a.type === 'date' || a.type === 'radio' || a.type === 'file')) ON[a.dataset.on](a.value, a.dataset, a); };
document.addEventListener('input', onInput); document.addEventListener('change', onInput);
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && parts()[0] === 'b') { e.preventDefault(); ACT.palette(); }
  if (e.key === 'Escape') document.body.classList.remove('nav-open');
});
window.addEventListener('hashchange', render);
