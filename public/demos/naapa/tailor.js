/* Tailor screens: phone first, big targets, no prices, first name only */
const TT = {
  en: { today: 'Today', done: 'Finished', now: 'Ready for you', later: 'Coming later', start: 'Start', pause: 'Pause', resume: 'Continue', finish: 'Finish job', sizes: 'Measurements', problem: 'Report a problem', photo: 'Add a photo', none: 'No job is ready', noneT: 'You will see it here when the step before yours is finished.', by: 'Finish by', wait: 'Waiting for', stopped: 'Stopped. The boutique has been told.', first: 'Add a photo before you finish', steps: 'Order of work', cut: 'Cut to these numbers', back: 'Back' },
  hi: { today: 'आज', done: 'पूरा काम', now: 'आपके लिए तैयार', later: 'बाद में', start: 'शुरू करें', pause: 'रोकें', resume: 'जारी रखें', finish: 'काम पूरा', sizes: 'नाप', problem: 'समस्या बताएँ', photo: 'फ़ोटो जोड़ें', none: 'अभी कोई काम नहीं', noneT: 'पिछला काम पूरा होने पर यहाँ दिखेगा।', by: 'इस तारीख़ तक', wait: 'इंतज़ार:', stopped: 'काम रुका है। बुटीक को बता दिया गया है।', first: 'पूरा करने से पहले फ़ोटो जोड़ें', steps: 'काम का क्रम', cut: 'इन नापों पर काटें', back: 'वापस' },
  gu: { today: 'આજે', done: 'પૂરું કામ', now: 'તમારા માટે તૈયાર', later: 'પછી', start: 'શરૂ કરો', pause: 'રોકો', resume: 'ચાલુ રાખો', finish: 'કામ પૂરું', sizes: 'માપ', problem: 'સમસ્યા જણાવો', photo: 'ફોટો ઉમેરો', none: 'હમણાં કોઈ કામ નથી', noneT: 'આગળનું કામ પૂરું થાય ત્યારે અહીં દેખાશે.', by: 'આ તારીખ સુધી', wait: 'રાહ જુએ છે:', stopped: 'કામ અટક્યું છે. બુટિકને જણાવ્યું છે.', first: 'પૂરું કરતાં પહેલાં ફોટો ઉમેરો', steps: 'કામનો ક્રમ', cut: 'આ માપ પ્રમાણે કાપો', back: 'પાછા' }
};
const tt = k => TT[S.tlang][k];
const T_WORDS = {
  hi: { Fabric: 'कपड़ा', Dyeing: 'रंगाई', Embroidery: 'कढ़ाई', Cutting: 'कटाई', Stitching: 'सिलाई', Finishing: 'फ़िनिशिंग', Repair: 'मरम्मत', doing: 'चल रहा है', paused: 'रुका हुआ', blocked: 'बंद', done: 'पूरा' },
  gu: { Fabric: 'કાપડ', Dyeing: 'રંગાઈ', Embroidery: 'ભરતકામ', Cutting: 'કટિંગ', Stitching: 'સિલાઈ', Finishing: 'ફિનિશિંગ', Repair: 'રિપેર', doing: 'ચાલુ છે', paused: 'રોકેલું', blocked: 'અટકેલું', done: 'પૂરું' }
};
const tw = k => (T_WORDS[S.tlang] || {})[k] || STEP_LABEL[k] || k;
const mName = (k, lang) => lang === 'en' ? M[k].n : M[k][lang];
const firstName = o => personOf(o).name.split(' ')[0];

/* Offline work waits in S.queue and reaches the boutique only after reconnecting */
const T_OPS = {
  start: (o, s) => { s.status = 'doing'; if (o.status === 'Ready to start') setStatus(o, 'In production', member(s.who).name, 'Started production'); log(o, `Started ${s.name.toLowerCase()}`, member(s.who).name); },
  pause: (o, s) => { s.status = 'paused'; },
  photo: (o, s, src) => { s.photos++; if (src) (s.pics = s.pics || []).push(src); },
  read: (o, s) => { s.alert = ''; log(o, `Read the change for ${s.name.toLowerCase()}`, member(s.who).name); },
  finish: (o, s) => {
    const cut = isCut(o); s.status = 'done'; if (!cut && isCut(o)) takeFabric(o, member(s.who).name); s.actual = stepDays(s); s.doneOn = S.today; log(o, `Finished ${s.name.toLowerCase()}`, member(s.who).name);
    if (o.steps.every(x => x.status === 'done')) { setStatus(o, 'Final check', member(s.who).name, 'All work finished'); notify(`${o.id} is ready for its final check`, `#/b/orders/${o.id}/check`); }
  },
  problem: (o, s, text) => { s.status = 'blocked'; o.problems.push({ id: 'q' + Date.now(), step: s.name, by: s.who, text, at: S.today, done: false }); log(o, `Reported a problem: ${text}`, member(s.who).name); notify(`${member(s.who).name.split(' ')[0]} reported a problem on ${o.id}`, `#/b/orders/${o.id}/work`); }
};
function tOp(op, o, s, extra) { if (S.offline) S.queue.push({ op, o: o.id, s: s.id, extra }); else T_OPS[op](o, s, extra); }
const queued = (o, s) => S.queue.filter(q => q.o === o.id && q.s === s.id);
const tState = (o, s) => { const last = queued(o, s).filter(q => !['photo', 'read'].includes(q.op)).pop(); if (last) return { start: 'doing', pause: 'paused', finish: 'done', problem: 'blocked' }[last.op]; return s.status !== 'done' && o.problems.some(p => !p.done && p.step === s.name) ? 'blocked' : s.status; };
const tPhotos = (o, s) => s.photos + queued(o, s).filter(q => q.op === 'photo').length;
const tAlert = (o, s) => queued(o, s).some(q => q.op === 'read') ? '' : s.alert;
const before = (o, s) => o.steps.slice(0, o.steps.indexOf(s)).find(x => tState(o, x) !== 'done');

SHELL.t = (page, key) => html`${demoBar('t')}<div class="phone tailor" lang="${S.tlang}"><header class="phone-top"><label><span class="sr">Tailor</span>${sel('tailor', S.team.filter(t => t.role === 'Tailor' && t.on).map(t => [t.id, `${t.name}, ${t.skill.toLowerCase()}`]), S.tailor, 'data-on="tailor"')}</label><label><span class="sr">Language</span>${sel('tl', [['en', 'English'], ['hi', 'हिन्दी'], ['gu', 'ગુજરાતી']], S.tlang, 'data-on="tlang"')}</label></header>
  ${S.offline ? html`<p class="offline" role="status">${icon('wifi', 16)} No internet. ${S.queue.length ? `${plural(S.queue.length, 'update')} saved on this phone.` : 'You can keep working.'}</p>` : ''}
  <main id="main">${page.body}</main><nav class="phone-nav" aria-label="Tailor"><a href="#/t/today" ${raw(key !== 't/finished' ? 'aria-current="page"' : '')}>${icon('needle')}${tt('today')}</a><a href="#/t/finished" ${raw(key === 't/finished' ? 'aria-current="page"' : '')}>${icon('check')}${tt('done')}</a></nav></div>
  <p class="demo-note"><button type="button" class="linkish" data-act="offline">${S.offline ? 'Turn the internet back on' : 'Try it without internet'}</button></p>`;
ON.tailor = v => { S.tailor = v; go('#/t/today'); render(); };
ON.tlang = v => { S.tlang = v; render(); };
ACT.offline = () => {
  S.offline = !S.offline; let n = 0, skipped = 0;
  if (!S.offline) { S.queue.forEach(q => { const o = order(q.o), s = o && o.steps.find(x => x.id === q.s); if (o && s && s.status !== 'done' && o.status !== 'Cancelled') { T_OPS[q.op](o, s, q.extra); n++; } else skipped++; }); S.queue = []; }
  render(); toast(S.offline ? 'The phone is now offline' : `Back online. ${n ? `${plural(n, 'update')} sent.` : 'Nothing was waiting.'}${skipped ? ` ${skipped} no longer applied.` : ''}`);
};

ROUTES['t/today'] = () => {
  const p = schedule(), mine = S.orders.filter(o => at(o, 'Ready to start', 'In production') && !o.onHold).sort((a, b) => shipBy(a) < shipBy(b) ? -1 : 1).flatMap(o => o.steps.filter(s => s.who === S.tailor && tState(o, s) !== 'done').map(s => ({ o, s, prev: before(o, s), bar: p[o.id].bars.find(b => b.step.id === s.id) })));
  const now = mine.filter(x => !x.prev && x.o.status === 'In production'), later = mine.filter(x => !now.includes(x));
  const row = ({ o, s, prev, bar }) => { const st = tState(o, s); return html`<li><a class="job ${st}" href="#/t/job/${o.id}/${s.id}">${thumb(o)}<span><strong>${tw(s.name)}</strong><small>${o.id}, ${firstName(o)}. ${titleOf(o)}</small><small>${prev ? `${tt('wait')} ${tw(prev.name)}` : bar ? `${tt('by')} ${fd(bar.end)}` : ''}</small></span>${['doing', 'paused', 'blocked'].includes(st) ? html`<em class="${st}">${tw(st)}</em>` : icon('right')}</a></li>`; };
  return { title: 'My work', body: html`<h1>${tt('today')}</h1><p class="lead">${fdl(S.today)}</p><h2>${tt('now')}</h2>${now.length ? html`<ul class="jobs">${now.map(row)}</ul>` : empty(tt('none'), tt('noneT'))}${later.length ? html`<h2>${tt('later')}</h2><ul class="jobs later">${later.map(row)}</ul>` : ''}` };
};
const tJob = (oid, sid) => { const o = order(oid), s = o && o.steps.find(x => x.id === sid); return s && s.who === S.tailor ? { o, s } : null; };
const notYours = () => ({ title: 'Not your job', body: empty('This job is not assigned to you', 'It may have been given to someone else.', link(tt('today'), '#/t/today', 'primary')) });
ROUTES['t/job'] = (oid, sid) => {
  const j = tJob(oid, sid); if (!j) return notYours();
  const { o, s } = j, st = tState(o, s), prev = before(o, s), x = { o: o.id, s: s.id }, g = o.garments[0], n = tPhotos(o, s), ok = !prev && at(o, 'In production', 'Ready to start');
  return { title: `${s.name} ${o.id}`, body: html`<a class="back" href="#/t/today">${icon('left', 15)}${tt('today')}</a><div class="job-pic" style="background:${tint(g.c1)}">${orderArt(o)}</div><h1>${tw(s.name)}</h1><p class="lead">${o.id}, ${firstName(o)}. ${titleOf(o)}</p>${tAlert(o, s) ? html`<div class="stop" role="alert"><strong>Stop. The order changed.</strong><p>${s.alert}</p>${btn('I have read this', 'tRead', { o: o.id, s: s.id }, 'big')}</div>` : s.note ? html`<p class="notice">${s.note}</p>` : ''}${o.garments.length > 1 ? html`<div class="also">${o.garments.slice(1).map(x => html`<span class="thumb" style="background:${tint(x.c1)}">${garmentArt(tpl(x.type).art, x.c1, x.c2, x.opts)}</span><p><strong>Also in this job: ${tpl(x.type).n.toLowerCase()}</strong><br>${x.c1} and ${x.c2}, ${x.opts.Fabric.toLowerCase()}, ${x.opts.Sleeve.toLowerCase()} sleeve</p>`)}</div>` : ''}
  ${dl([['Fabric', g.opts.Fabric], ['Colours', `${g.c1} and ${g.c2}`], ['Neckline', g.opts.Neckline], ['Sleeve', g.opts.Sleeve], ['Embroidery', g.opts.Embroidery], ['Closure', g.opts.Closure]])}
  <div class="stack">${setOf(o) && Object.keys(setOf(o).vals).length ? link(tt('sizes'), `#/t/measurements/${o.id}/${s.id}`, 'big') : ''}</div>
  ${st === 'blocked' ? html`<p class="notice bad">${tt('stopped')}</p>` : st === 'done' ? html`<p class="notice good-n">${tw('done')}</p>` : !ok ? html`<p class="notice">${tt('wait')} ${prev ? `${tw(prev.name)}, ${member(prev.who).name.split(' ')[0]}` : 'the boutique to start this order'}</p>` : html`<div class="stack">${st === 'doing' ? html`<label class="btn big file">${icon('camera')}${tt('photo')}${n ? ` (${n})` : ''}<input type="file" accept="image/*" capture="environment" data-on="tPhoto" data-o="${o.id}" data-s="${s.id}"></label><button type="button" class="linkish" data-act="samplePhoto" data-o="${o.id}" data-s="${s.id}">Use a sample photo</button>${btn(tt('finish'), 'tFinish', x, 'primary big')}${btn(tt('pause'), 'tPause', x, 'big')}` : btn(st === 'paused' ? tt('resume') : tt('start'), 'tStart', x, 'primary big')}${link(tt('problem'), `#/t/problem/${o.id}/${s.id}`, 'big quiet')}</div>`}
  ${(s.pics || []).length ? photoStrip(s.pics.map(src => ({ src }))) : ''}<h2>${tt('steps')}</h2><ol class="mini-steps">${o.steps.map(z => html`<li class="${tState(o, z)} ${z.id === s.id ? 'me' : ''}">${tw(z.name)}<small>${member(z.who).name.split(' ')[0]}</small></li>`)}</ol>` };
};
const addPhoto = (d, el, e, src) => { const j = tJob(d.o, d.s); if (!j) return; tOp('photo', j.o, j.s, src); render(); toast('Photo added'); };
ACT.tRead = d => { const j = tJob(d.o, d.s); tOp('read', j.o, j.s); render(); };
ON.tPhoto = (v, d, el) => { const at = { ...d }; readPhoto(el.files[0], src => addPhoto(at, 0, 0, src)); };
ACT.samplePhoto = addPhoto;
ACT.tStart = d => { const j = tJob(d.o, d.s); tOp('start', j.o, j.s); render(); };
ACT.tPause = d => { const j = tJob(d.o, d.s); tOp('pause', j.o, j.s); render(); };
ACT.tFinish = d => { const j = tJob(d.o, d.s); if (tAlert(j.o, j.s)) return toast('Read the change at the top first'); if (!tPhotos(j.o, j.s)) return toast(tt('first')); tOp('finish', j.o, j.s); go('#/t/today'); toast(S.offline ? 'Saved on this phone' : `${j.s.name} is finished`); };
ROUTES['t/measurements'] = (oid, sid) => {
  const j = tJob(oid, sid); if (!j || !setOf(j.o)) return notYours(); const s = setOf(j.o);
  return { title: `Measurements ${oid}`, body: html`<a class="back" href="#/t/job/${oid}/${sid}">${icon('left', 15)}${tw(j.s.name)}</a><h1>${tt('sizes')}</h1><p class="lead">${tt('cut')}. ${oid}, ${firstName(j.o)}</p><ul class="sizes">${Object.keys(s.vals).map(k => { const g = garmentSize(s, k); return html`<li><span>${mName(k, S.tlang)}</span><strong>${show(g, 'in')}</strong><small>${show(g, 'cm')}</small><em>Body ${show(s.vals[k], 'in')}, room ${roomOf(s, k)} in</em></li>`; })}</ul>` };
};
ROUTES['t/problem'] = (oid, sid) => {
  const j = tJob(oid, sid); if (!j) return notYours();
  return { title: 'Report a problem', body: html`<a class="back" href="#/t/job/${oid}/${sid}">${icon('left', 15)}${tw(j.s.name)}</a><h1>${tt('problem')}</h1><p class="lead">${oid}, ${j.s.name.toLowerCase()}. The job stops until the boutique answers.</p><form data-form="tProblem" data-o="${oid}" data-s="${sid}"><fieldset class="choices"><legend class="sr">What is wrong?</legend>${['Not enough fabric', 'A measurement looks wrong', 'The design is not clear', 'Fabric or colour is damaged', 'Machine is not working', 'Something else'].map(x => html`<label><input type="radio" name="what" value="${x}" required><span>${x}</span></label>`)}</fieldset>${field('Tell us more', html`<textarea name="more" rows="3" placeholder="Lining is 1 metre short"></textarea>`)}<button class="btn primary big">${tt('problem')}</button></form>` };
};
FORM.tProblem = (f, d) => { const j = tJob(d.o, d.s); if (f.what === 'Something else' && !f.more.trim()) return toast('Tell us what is wrong'); tOp('problem', j.o, j.s, f.more.trim() ? (f.what === 'Something else' ? f.more.trim() : `${f.what}: ${f.more.trim()}`) : f.what); go(`#/t/job/${d.o}/${d.s}`); toast(S.offline ? 'Saved. The boutique will be told when you are online.' : 'The boutique has been told'); };
ROUTES['t/finished'] = () => {
  const l = S.orders.flatMap(o => o.steps.filter(s => s.who === S.tailor && tState(o, s) === 'done').map(s => ({ o, s })));
  return { title: 'Finished work', body: html`<h1>${tt('done')}</h1><p class="lead">${plural(l.length, 'job')}</p>${l.length ? html`<ul class="jobs">${l.map(({ o, s }) => html`<li><div class="job done">${thumb(o)}<span><strong>${tw(s.name)}</strong><small>${o.id}, ${firstName(o)}. ${titleOf(o)}</small></span>${icon('check')}</div></li>`)}</ul>` : empty('Nothing finished yet', 'Finished jobs are kept here.')}` };
};
