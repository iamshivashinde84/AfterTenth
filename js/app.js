{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = f => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${FIELDS[f].icon}"/></svg>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'after-tenth';
let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const state = {slug: store.slug, stream: store.stream || 0, answers: Array.isArray(store.answers) ? store.answers : [], q: store.q || 0, saved: Array.isArray(store.saved) ? store.saved : [], checks: store.checks || {}, lang: store.lang, region: store.region || {}};
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const place = slug => PLACES.find(p => p.slug === slug);
let here = place(location.hash.slice(1)) || place(state.slug) || place('india');
if (here.slug !== state.slug) state.stream = 0;
let chosen = !!(place(location.hash.slice(1)) || state.slug), touring = !chosen && !calm, tourTimer = 0, scrollTimer = 0;
const system = () => SYSTEMS[here.sys];
const col = s => FIELDS[s.f[0]].color;
/* path types a stream reaches, its own first, then those it covers */
const reach = s => [...new Set([...s.f, ...s.f.flatMap(f => COVERS[f] || [])])];
/* some names need "the" in a sentence */
const nameIn = p => (lang === 'en' && /^(United|Netherlands|Philippines|Bahamas|Maldives|Gambia|Marshall|Solomon|Central|Dominican|DR |Comoros|Seychelles)/.test(p.en) ? 'the ' : '') + p.name;

/* ---------- country picker ---------- */
const input = $('country'), list = $('countryList');
const ALIAS = {usa:'united-states',us:'united-states',america:'united-states',uk:'united-kingdom',england:'united-kingdom',britain:'united-kingdom',scotland:'united-kingdom',wales:'united-kingdom',uae:'united-arab-emirates',dubai:'united-arab-emirates',turkey:'turkiye',burma:'myanmar','ivory coast':'cote-divoire',holland:'netherlands',korea:'south-korea','cape verde':'cabo-verde',swaziland:'eswatini','czech republic':'czechia',macau:'macao','east timor':'timor-leste'};
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let found = [], mark = 0;
function openList() {
  const q = plain(input.value);
  const by = new Intl.Collator(lang).compare, lead = p => plain(p.name).startsWith(q) || plain(p.en).startsWith(q);
  found = PLACES.filter(p => plain(p.name).includes(q) || plain(p.en).includes(q)).sort((a, b) => lead(b) - lead(a) || by(a.name, b.name));
  if (q) for (const k in ALIAS) if (k.startsWith(q)) { const p = place(ALIAS[k]); if (p && k === q) found = [p, ...found.filter(x => x !== p)]; else if (p && !found.includes(p)) found.push(p); }
  mark = 0; paintList(); list.hidden = false; input.setAttribute('aria-expanded', true);
}
function paintList() {
  list.innerHTML = found.length ? found.map((p, i) => `<li role="option" id="opt${i}" data-slug="${p.slug}" aria-selected="${i === mark}">${esc(p.name)}</li>`).join('') : `<li class="none">${t('ycNone')}</li>`;
  if (found.length) { input.setAttribute('aria-activedescendant', 'opt' + mark); const el = $('opt' + mark); if (el.offsetTop < list.scrollTop || el.offsetTop > list.scrollTop + 230) list.scrollTop = el.offsetTop - 100; } else input.removeAttribute('aria-activedescendant');
}
function closeList() { list.hidden = true; input.setAttribute('aria-expanded', false); input.removeAttribute('aria-activedescendant'); }
input.addEventListener('focus', () => { stopTour(); input.select(); const v = input.value; input.value = ''; openList(); input.value = v; input.select(); });
input.addEventListener('input', openList);
input.addEventListener('blur', () => { closeList(); if (chosen) input.value = here.name; });
input.addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeList();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) return openList(); if (found.length) { mark = (mark + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length; paintList(); } }
  if (e.key === 'Enter' && !list.hidden && found[mark]) { e.preventDefault(); const p = found[mark]; pick(p); input.blur(); }
});
list.addEventListener('pointerdown', e => e.preventDefault());
list.addEventListener('click', e => { const li = e.target.closest('[data-slug]'); if (li) { pick(place(li.dataset.slug)); input.blur(); } });
const POPULAR = ['india', 'united-states', 'united-kingdom', 'nigeria', 'philippines', 'brazil', 'germany', 'australia'];
const paintPopular = () => $('popular').innerHTML = POPULAR.map(s => `<button data-slug="${s}" aria-pressed="${chosen && s === here.slug}">${esc(place(s).name)}</button>`).join('');
$('popular').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(place(b.dataset.slug)); });

/* ---------- signpost and globe ---------- */
const post = $('post');
function signpost(p) {
  const seen = new Set(), boards = SYSTEMS[p.sys].streams.filter(s => !seen.has(s.f[0]) && seen.add(s.f[0])).slice(0, 5);
  post.innerHTML = `<div class="pole"></div><div class="place">${esc(p.name)}</div>` + boards.map((s, i) => `<div class="board${i % 2 ? ' l' : ''}" style="--c:${col(s)};--i:${i}">${FIELDS[s.f[0]].short}</div>`).join('') + '<div class="foot"></div>';
  post.querySelectorAll('.l').forEach(b => b.style.setProperty('--w', b.offsetWidth + 'px'));
  const at = Globe.spot(p); post.style.left = at.x * 100 + '%'; post.style.bottom = (1 - at.y) * 100 + '%';
  post.classList.remove('off');
}
Globe.onarrive = p => { signpost(p); if (touring) tourTimer = setTimeout(tour, 4200); };
Globe.ondrag = () => { stopTour(); clearTimeout(scrollTimer); post.classList.add('off'); };
Globe.onpick = p => pick(p);
const TOUR = ['india', 'kenya', 'germany', 'japan', 'brazil', 'united-states', 'egypt', 'australia']; let leg = 0;
function tour() { if (!touring) return; if (document.hidden || scrollY > innerHeight) { tourTimer = setTimeout(tour, 3000); return; } leg = (leg + 1) % TOUR.length; post.classList.add('off'); Globe.go(place(TOUR[leg]), 1600); }
function stopTour() { touring = false; clearTimeout(tourTimer); }
function pick(p, scroll = true) {
  stopTour(); clearTimeout(scrollTimer); chosen = true;
  if (p !== here) state.stream = 0;
  here = p; state.slug = p.slug; keep(); input.value = p.name;
  post.classList.add('off'); Globe.go(p); paintAll();
  if (location.hash.slice(1) !== p.slug) try { history.replaceState(null, '', '#' + p.slug); } catch {}
  if (scroll) scrollTimer = setTimeout(() => { $('paths').scrollIntoView(); }, calm ? 0 : 2300);
}
for (const ev of ['wheel', 'touchmove', 'keydown']) addEventListener(ev, () => clearTimeout(scrollTimer), {passive: true});

/* ---------- route map ---------- */
function paintPaths() {
  const s = system();
  $('pathsTitle').textContent = t('pathsTitle', {n: s.streams.length, c: nameIn(here)});
  $('pattern').hidden = !s.regional;
  $('pattern').textContent = t('pattern', {c: here.name});
  $('from').innerHTML = `<small>${t('here')}</small>${en(esc(s.done))}`;
  $('streams').innerHTML = s.streams.map(x => `<button data-i="${x.i}" style="--c:${col(x)};--i:${x.i}"><i>${icon(x.f[0])}</i><span>${en(esc(x.name))}<small>${x.f.slice(0, 3).map(f => FIELDS[f].short).join(', ')}</small></span></button>`).join('');
  $('facts').innerHTML = [['fNext', en(esc(s.next))], ['fLong', t('fLongV', {y: span(s.yrs), o: en(esc(s.out))})], ['fUni', en(esc(s.uni))], ['fTip', en(esc(s.tip))]].map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${b}</dd></div>`).join('')
    + (s.url ? `<div><dt>${t('fSrc')}</dt><dd><a href="${s.url}" target="_blank" rel="noopener">${new URL(s.url).hostname.replace('www.', '')}</a></dd></div>` : '');
  if (!s.streams[state.stream]) state.stream = 0;
  openStream(state.stream);
}
const span = y => lang === 'en' ? y : y.replace(' to ', '–');
const careersOf = s => {
  const fs = reach(s).sort((a, b) => (a === 'gen') - (b === 'gen')), own = fs.map(f => CAREERS.filter(c => c.f.includes(f))), out = [];
  for (let i = 0; own.some(a => a[i]); i++) for (const a of own) if (a[i] && !out.includes(a[i])) out.push(a[i]);
  return out;
};
const isSaved = k => state.saved.some(x => x.k === k);
const streamKey = s => `s:${here.slug}:${s.i}`;
function openStream(i, all) {
  state.stream = i; keep();
  const s = system().streams[i], f = FIELDS[s.f[0]], cs = careersOf(s), show = all ? cs : cs.slice(0, 10);
  document.querySelectorAll('#streams button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  const p = $('panel'); p.style.setProperty('--c', f.color);
  p.innerHTML = `<div><h3>${en(esc(s.name))}</h3><p style="margin-top:8px">${en(esc(s.note))}</p></div>
  <div><h4>${t('pSub')}</h4><div class="tags">${f.study.map(x => `<span>${x}</span>`).join('')}</div></div>
  <div><h4>${t('pFit')}</h4><p>${f.fits}</p></div>
  <div><h4>${t('pNext')}</h4><p>${f.next}</p></div>
  <div><h4>${t('pCar')}</h4><ul class="stops">${show.map((c, n) => `<li style="--i:${n}"><button data-career="${c.id}">${c.name}</button></li>`).join('')}</ul></div>
  <div class="row">${cs.length > show.length ? `<button class="btn" data-all>${t('showAll', {n: cs.length})}</button>` : ''}<button class="btn line" data-save>${isSaved(streamKey(s)) ? t('saved') : t('savePath')}</button><button class="btn line" data-cmp>${t('cmpIt')}</button></div>`;
  drawLines();
}
$('streams').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; openStream(+b.dataset.i); if (innerWidth <= 1020) $('panel').scrollIntoView({block: 'start'}); });
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const s = system().streams[state.stream];
  if (b.dataset.career) openCareer(b.dataset.career);
  else if ('all' in b.dataset) openStream(s.i, true);
  else if ('save' in b.dataset) { toggle({k: streamKey(s), c: col(s)}); b.textContent = isSaved(streamKey(s)) ? t('saved') : t('savePath'); }
  else { $('cmpA').value = s.i; if ($('cmpB').value == s.i) $('cmpB').value = (s.i + 1) % system().streams.length; paintCompare(); $('compare').scrollIntoView(); }
});
let drawn = '', runner = 0;
function drawLines() {
  const svg = $('lines'), box = $('route').getBoundingClientRect(), from = $('from').getBoundingClientRect(), rows = [...document.querySelectorAll('#streams button')];
  if (!rows.length || !box.width) return;
  const wide = innerWidth > 1020, n = rows.length, rtl = document.documentElement.dir === 'rtl', st = $('streams');
  // work in left-to-right space; the drawing is flipped for right-to-left languages
  const near = rtl ? box.width - st.offsetLeft - st.offsetWidth : st.offsetLeft, fromEnd = rtl ? box.right - from.left : from.right - box.left;
  svg.style.transform = rtl ? 'scaleX(-1)' : '';
  const ds = rows.map((b, i) => {
    // offsets, not rects, so the entrance animation does not skew the drawing
    const y = $('streams').offsetTop + b.offsetTop - ($('streams') === b.offsetParent ? 0 : $('streams').offsetTop) + b.offsetHeight / 2, x = near + 22;
    if (wide) { const x0 = fromEnd - 4, y0 = from.top - box.top + from.height / 2 + (i - (n - 1) / 2) * 8, bend = x0 + 14 + Math.abs(i - (n - 1) / 2) * 3, dx = Math.min(34, Math.abs(y - y0)); return `M${x0} ${y0}H${bend}L${bend + dx} ${y}H${x}`; }
    const x0 = 6 + (n - 1 - i) * 6, y0 = from.bottom - box.top - 4; return `M${x0} ${y0}V${y - 14}L${x0 + 14} ${y}H${x}`;
  });
  const key = here.slug + wide + rtl, fresh = key !== drawn; drawn = key;
  const s = system().streams, on = state.stream;
  const order = s.map(x => x.i).filter(i => i !== on).concat(on);
  svg.innerHTML = order.map(i => `<path pathLength="1" class="${i === on ? 'on' : ''}" d="${ds[i]}" stroke="${col(s[i])}" style="${fresh ? `animation-delay:${i * .08}s` : 'animation:none'}"/>`).join('') + (calm ? '' : '<circle r="7" fill="#fff" stroke="#14161c" stroke-width="3" cx="-99"/>');
  cancelAnimationFrame(runner); if (calm) return;
  const line = svg.querySelector('.on'), dot = svg.querySelector('circle'), len = line.getTotalLength(), t0 = performance.now() + (fresh ? 900 : 0);
  const run = t => { const k = (t - t0) / 1500; if (k >= 0) { const e = Math.min(1, k), q = line.getPointAtLength(len * (e * e * (3 - 2 * e))); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); } if (k < 1) runner = requestAnimationFrame(run); else dot.remove(); };
  runner = requestAnimationFrame(run);
}
const lineWatch = new ResizeObserver(() => drawLines()); lineWatch.observe($('streams'));

/* ---------- career card ---------- */
const dlg = $('career'); let onCard = null;
function routesFor(c) {
  const direct = [], longer = [];
  for (const s of system().streams) { const r = reach(s); if (c.f.some(f => r.includes(f))) direct.push(s); else if (c.f2.some(f => r.includes(f))) longer.push(s); }
  return {direct, longer};
}
const yrs = ([a, b]) => b === 0 ? t('y0') : a === 0 ? t('yTo', {b}) : a === b ? t('yA', {a}) : t('yAB', {a, b});
function openCareer(id) {
  const c = CAREERS.find(x => x.id === id), {direct, longer} = routesFor(c), gate = GATES[here.sys]?.[id]; onCard = c;
  dlg.style.setProperty('--c', FIELDS[c.f[0]].color);
  const best = direct[0] || longer[0];
  const row = (s, x) => `<button data-stream="${s.i}">${en(esc(s.name))}<small>${x}</small></button>`;
  dlg.innerHTML = `<div class="card"><div class="bar1"><div><h2 id="careerName">${c.name}</h2><p style="margin-top:8px">${c.does}</p></div><button class="x" data-x aria-label="${t('close')}">×</button></div>
  <ol class="steps">${[[t('dNext', {y: span(system().yrs)}), best ? t(direct.length ? 'dUp' : 'dUpX', {s: en(esc(best.name))}) : t('dNo')], [t('dTrain', {y: yrs(c.y)}), c.train], ...(gate ? [[t('gate'), en(gate)]] : []), [t('first'), c.first], [t('later'), c.later]].map(([a, b], i) => `<li style="--i:${i}"><b>${a}</b>${b}</li>`).join('')}</ol>
  <div class="dl"><b>${t('keep')}</b><p>${c.keep}</p></div>
  <div class="lead"><b>${t('pathsIn', {c: esc(nameIn(here))})}</b>${direct.map(s => row(s, t('direct'))).join('')}${longer.map(s => row(s, t('extra'))).join('')}${best ? '' : `<p>${t('noPath')}</p>`}</div>
  <div class="row"><button class="btn" data-save>${isSaved('c:' + c.id) ? t('saved') : t('saveCareer')}</button><button class="btn line" data-x>${t('close')}</button></div></div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button'); if (!b) return;
  if ('x' in b.dataset) dlg.close();
  else if ('save' in b.dataset) { toggle({k: 'c:' + onCard.id, c: FIELDS[onCard.f[0]].color}); b.textContent = isSaved('c:' + onCard.id) ? t('saved') : t('saveCareer'); }
  else if (b.dataset.stream) { dlg.close(); openStream(+b.dataset.stream); (innerWidth <= 1020 ? $('panel') : $('paths')).scrollIntoView(); }
});

/* ---------- interest match ---------- */
const QS = [
 [{pcm: 3, it: 2, com: 1, sci: 2}],
 [{bio: 3, care: 2, sci: 2, sport: 1, agri: 1}],
 [{tech: 3, job: 3, pcm: 1}],
 [{com: 3, hosp: 2, job: 1}],
 [{hum: 3, lang: 1, rel: 1}],
 [{art: 3, it: 1, lang: 1}],
 [{it: 3, pcm: 2, art: 1}],
 [{care: 3, bio: 2, hum: 1, hosp: 1}],
 [{lang: 3, hum: 2, art: 1, rel: 1}],
 [{agri: 3, bio: 1, job: 1, sport: 1}],
 [{sport: 3, hosp: 1, care: 1}],
 [{job: 3, tech: 2, hosp: 2, agri: 1}]];
const ANS = [2, 1, 0];
function paintQuiz() {
  const q = state.q, done = q >= QS.length, best = ranked()[0];
  $('quiz').innerHTML = `<div class="dots" aria-hidden="true">${QS.map((_, i) => `<i class="${state.answers[i] != null ? 'on' : ''}"></i>`).join('')}</div>` + (done
    ? `<div><h3>${t('qDone', {s: en(esc(best.s.name))})}</h3><p>${t('qDoneP')}</p></div><div class="row"><button data-go="open">${t('open')}</button><button data-go="back">${t('back')}</button><button data-go="reset">${t('reset')}</button></div>`
    : `<h3>${quizText(q)}</h3><div class="ans">${ANS.map(v => `<button data-v="${v}" aria-pressed="${state.answers[q] === v}">${t('a' + v)}</button>`).join('')}</div><div class="row"><button data-go="back" ${q ? '' : 'disabled'}>${t('back')}</button><span>${t('qN', {q: q + 1, n: QS.length})}</span></div>`);
  $('raceTitle').textContent = state.answers.some(a => a != null) ? t(done ? 'm2' : 'm1') : t('m0');
}
const fieldScore = f => {
  if (f === 'gen') { const v = ['pcm', 'bio', 'com', 'hum', 'lang'].map(fieldScore).sort((a, b) => b - a); return (v[0] + v[1] + v[2]) / 3; }
  let got = 0, max = 0; QS.forEach(([w], i) => { if (w[f] && state.answers[i] != null) { got += w[f] * state.answers[i]; max += w[f] * 2; } });
  return max ? got / max * Math.min(1, .55 + max / 20) : 0;
};
const ranked = () => system().streams.map(s => { const v = s.f.map(fieldScore), top = Math.max(...v); return {s, v: top * .75 + v[0] * .25}; }).sort((a, b) => b.v - a.v || a.s.i - b.s.i);
function paintRace() {
  const box = $('race'), any = state.answers.some(a => a != null), r = ranked();
  if (box.dataset.for !== here.slug + lang) { box.dataset.for = here.slug + lang; box.style.height = r.length * 64 + 'px'; box.innerHTML = system().streams.map(s => `<button data-i="${s.i}"><span><b>${en(esc(s.name))}</b><em></em></span><i></i></button>`).join(''); }
  r.forEach((x, n) => { const b = box.querySelector(`[data-i="${x.s.i}"]`); b.style.transform = `translateY(${n * 64}px)`; b.style.setProperty('--v', x.v * 100 + '%'); b.querySelector('em').textContent = !any ? '' : t(x.v >= .6 ? 'r3' : x.v >= .35 ? 'r2' : 'r1'); });
}
$('quiz').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v) { state.answers[state.q] = +b.dataset.v; state.q++; }
  else if (b.dataset.go === 'back') state.q = Math.max(0, state.q - 1);
  else if (b.dataset.go === 'reset') { state.q = 0; state.answers = []; }
  else { openStream(ranked()[0].s.i); $('paths').scrollIntoView(); return; }
  keep(); paintQuiz(); paintRace(); $('quiz').querySelector(b.dataset.v ? '.ans button, [data-go=open]' : 'button:not(:disabled)')?.focus({preventScroll: true});
});
$('race').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { openStream(+b.dataset.i); $('paths').scrollIntoView(); } });

/* ---------- dream job ---------- */
const GROUPS = [null, ['it', 'pcm'], ['bio', 'care'], ['com'], ['hum', 'lang', 'rel'], ['art'], ['tech', 'job', 'agri', 'hosp', 'sport']];
let group = 0;
function paintJobs() {
  $('jobFilter').innerHTML = GROUPS.map((_, i) => `<button data-g="${i}" aria-pressed="${i === group}">${t('g' + i)}</button>`).join('');
  const q = plain($('jobSearch').value), g = GROUPS[group];
  const r = CAREERS.filter(c => (!g || g.includes(c.f[0])) && (!q || plain([c.en, c.name, c.does, c.keep, ...c.f.map(f => FIELDS[f].short)].join(' ')).includes(q)));
  $('jobGrid').innerHTML = r.map(c => { const {direct} = routesFor(c), n = direct.length; return `<button data-career="${c.id}" style="--c:${FIELDS[c.f[0]].color}"><i>${icon(c.f[0])}</i><span>${c.name}<small>${n ? t('jDirect', {n}) : t('jExtra')}</small></span></button>`; }).join('') || `<p>${t('jNone')}</p>`;
}
$('jobSearch').addEventListener('input', paintJobs);
$('jobFilter').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { group = +b.dataset.g; paintJobs(); $('jobFilter').children[group].focus(); } });
$('jobGrid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openCareer(b.dataset.career); });

/* ---------- civil services ---------- */
function postCard(v, color, button = '') {
  const host = v.url && new URL(v.url).hostname.replace('www.', '');
  return `<article class="panel post-card" style="--c:${color}"><h3>${en(esc(v.exam))}</h3><h4>${t('cvStages')}</h4>
    <ol class="steps">${v.stages.map((s, i) => `<li style="--i:${i}"><b>${en(esc(s))}</b></li>`).join('')}</ol>${button}</article>
  <dl>${[['cvBody', v.body], ['cvMin', v.min], ['cvEarly', v.early], ['fTip', v.tip]].map(([k, x]) => `<div><dt>${t(k)}</dt><dd>${en(esc(x))}</dd></div>`).join('')}${host ? `<div><dt>${t('fSrc')}</dt><dd><a href="${v.url}" target="_blank" rel="noopener"><bdi>${host}</bdi></a></dd></div>` : ''}</dl>`;
}
function paintCivil() {
  const v = civilFor(here), r = REGIONS[here.slug], c = {c: here.name};
  $('civilNote').hidden = !v.general; $('civilNote').textContent = t('cvGen', c);
  $('civilOut').innerHTML = postCard(v, FIELDS.hum.color, `<div class="row"><button class="btn" data-civil>${t('cvCard')}</button></div>`);
  $('regionTop').textContent = t(r ? 'cvRp' : 'cvRn', c); $('regionBox').hidden = $('regionOut').hidden = !r;
  if (r) {
    $('region').innerHTML = r.list.map((x, i) => `<option value="${i}">${esc(x.name)}${/\(([A-Z]{3,6})\)$/.test(x.body) ? ` (${RegExp.$1})` : ''}</option>`).join('');
    $('region').value = Math.max(0, r.list.findIndex(x => x.name === state.region[here.slug])); paintRegion();
  } else $('regionOut').innerHTML = '';
  $('civilNow').innerHTML = `<h3>${t('cvNow')}</h3><ol>${[1, 2, 3, 4].map(i => `<li><b>${t('cvT' + i)}</b><span>${t('cvS' + i)}</span></li>`).join('')}</ol>`;
}
function paintRegion() {
  const x = REGIONS[here.slug].list[$('region').value];
  $('regionOut').innerHTML = (x.own ? '' : `<p class="notice">${t('cvRg', {c: here.name})}</p>`) + postCard(x, FIELDS.pcm.color);
}
$('region').addEventListener('change', e => { state.region[here.slug] = REGIONS[here.slug].list[e.target.value].name; keep(); paintRegion(); });
$('civilOut').addEventListener('click'
, e => { if (e.target.closest('[data-civil]')) openCareer('civilservant'); });

/* ---------- compare ---------- */
function fillCompare() {
  const s = system().streams, o = s.map(x => `<option value="${x.i}">${esc(x.name)}</option>`).join('');
  $('cmpA').innerHTML = o; $('cmpB').innerHTML = o; $('cmpB').value = Math.min(2, s.length - 1); paintCompare();
}
function paintCompare() {
  const [a, b] = ['cmpA', 'cmpB'].map(i => system().streams[$(i).value]), fa = FIELDS[a.f[0]], fb = FIELDS[b.f[0]];
  const bar = (f, n, c) => `<div class="bar ${c}" role="img" aria-label="${f.rate[n]} out of 5"><i style="--v:${f.rate[n] * 20}%;--c:${f.color}"></i></div>`;
  const both = careersOf(a).filter(c => careersOf(b).includes(c)).slice(0, 5).map(c => c.name);
  const card = (s, f) => `<article style="--c:${f.color}"><h3>${en(esc(s.name))}</h3><p>${en(esc(s.note))}</p><p><b>${t('cPay')}</b><br>${f.pay}</p><p><b>${t('cLeads')}</b><br>${careersOf(s).slice(0, 4).map(c => c.name).join(', ')}</p></article>`;
  $('cmpOut').innerHTML = `<div class="vs">${[0, 1, 2, 3].map(n => `<div>${bar(fa, n, 'a')}<span>${t('k' + n)}</span>${bar(fb, n, 'b')}</div>`).join('')}</div><div class="cmp">${card(a, fa)}${card(b, fb)}</div><p>${a === b ? t('cSame') : both.length ? `<b>${t('cBoth')}</b> ${both.join(', ')}` : t('cDiff')}</p>`;
}
$('cmpA').addEventListener('change', paintCompare); $('cmpB').addEventListener('change', paintCompare);

/* ---------- plan ---------- */
const CHECKS = [0, 1, 2, 3, 4, 5];
const savedText = x => { const [k, a, i] = x.k.split(':'); return k === 'c' ? [CAREERS.find(c => c.id === a)?.name || a, t('career')] : [SYSTEMS[place(a).sys].streams[i].name, t('pathIn', {c: place(a).name})]; };
function toggle(x) { state.saved = isSaved(x.k) ? state.saved.filter(y => y.k !== x.k) : [...state.saved, x]; keep(); paintPlan(); }
function paintPlan() {
  $('planCount').textContent = state.saved.length;
  $('saved').innerHTML = state.saved.map(x => { const [name, kind] = savedText(x); return `<div class="item" style="--c:${esc(x.c)}"><i></i><button data-open="${esc(x.k)}">${esc(name)}<small>${esc(kind)}</small></button><button class="rm" data-rm="${esc(x.k)}" aria-label="${t('remove')}: ${esc(name)}">${t('remove')}</button></div>`; }).join('') || `<div class="empty"><p>${t('plEmpty')}</p></div>`;
}
$('saved').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rm) { state.saved = state.saved.filter(x => x.k !== b.dataset.rm); keep(); paintPlan(); openStream(state.stream); return; }
  const [k, a, i] = b.dataset.open.split(':');
  if (k === 'c') return openCareer(a);
  if (a !== here.slug) pick(place(a), false); openStream(+i); $('paths').scrollIntoView();
});
const paintChecks = () => $('checks').innerHTML = CHECKS.map(i => `<li><label><input type="checkbox" id="chk${i}" ${state.checks[i] ? 'checked' : ''}><span>${t('ck' + i)}</span></label></li>`).join('');
$('checks').addEventListener('change', e => { state.checks[e.target.id.slice(3)] = e.target.checked; keep(); });
$('copyPlan').addEventListener('click', async () => {
  const text = [t('copyT'), here.name, '', ...(state.saved.length ? state.saved.map(x => { const [a, b] = savedText(x); return `- ${a} (${b})`; }) : ['-']), '', t('copyCheck'), ...CHECKS.map(i => `[${state.checks[i] ? 'x' : ' '}] ${t('ck' + i)}`)].join('\n');
  try { await navigator.clipboard.writeText(text); $('copyMsg').textContent = t('plCopied'); } catch { $('copyMsg').textContent = t('plFail'); }
});

/* ---------- start ---------- */
function paintAll() {
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t, {c: nameIn(here)}); });
  document.querySelectorAll('[data-p]').forEach(e => { e.placeholder = t(e.dataset.p); });
  $('qr').alt = t('suAlt');
  $('toTop').ariaLabel = $('toTop').title = t('toTop');
  $('langNow').textContent = LANGS.find(l => l[0] === lang)[1];
  paintChecks(); paintPopular(); paintPaths(); paintQuiz(); paintRace(); paintJobs(); paintCivil(); fillCompare(); paintPlan();
}
const ride = () => { const h = document.documentElement; $('train').style.transform = `translateX(${(innerWidth - 44) * Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - innerHeight))}px)`; };
addEventListener('scroll', ride, {passive: true}); addEventListener('resize', ride); ride();
addEventListener('hashchange', () => { const p = place(location.hash.slice(1)); if (p && p !== here) pick(p); });
/* ---------- back to top ---------- */
const topShow = () => $('toTop').classList.toggle('on', scrollY > 500);
addEventListener('scroll', topShow, {passive: true}); topShow();
$('toTop').addEventListener('click', () => { scrollTo({top: 0}); document.querySelector('.top a').focus({preventScroll: true}); });
/* ---------- language menu ---------- */
const lb = $('langBox'), lf = $('langFind'), ll = $('langList'); let langs = [], lm = 0;
function paintLangs() {
  const q = plain(lf.value); langs = LANGS.filter(l => plain(l.slice(0, 3).join(' ')).includes(q));
  lm = Math.min(lm, Math.max(0, langs.length - 1));
  ll.innerHTML = langs.map(([c, own, eng], i) => `<li role="option" id="lang-${c}" lang="${c}" data-l="${c}" aria-selected="${i === lm}"><bdi>${own}</bdi>${c === 'en' ? '' : `<small lang="en">${eng.split(' ')[0]}</small>`}${c === lang ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>' : ''}</li>`).join('') || `<li class="none">${t('langNone')}</li>`;
  if (langs[lm]) { lf.setAttribute('aria-activedescendant', 'lang-' + langs[lm][0]); $('lang-' + langs[lm][0]).scrollIntoView({block: 'nearest'}); } else lf.removeAttribute('aria-activedescendant');
}
function langMenu(open, focus = true) { lb.hidden = !open; $('langBtn').setAttribute('aria-expanded', open); if (open) { lf.value = ''; $('langMsg').textContent = ''; lm = LANGS.findIndex(l => l[0] === lang); paintLangs(); lf.focus({preventScroll: true}); } else if (focus) $('langBtn').focus({preventScroll: true}); }
async function useLang(code) {
  try { await setLanguage(code); } catch { $('langMsg').textContent = t('langFail'); return; }
  state.lang = code; keep(); langMenu(false); if (dlg.open) dlg.close();
  const i = state.stream; paintAll(); openStream(i); if (chosen) input.value = here.name;
  if (post.innerHTML && !post.classList.contains('off')) signpost(touring ? place(TOUR[leg]) : here);
}
$('langBtn').addEventListener('click', () => { stopTour(); langMenu(lb.hidden); });
lf.addEventListener('input', () => { lm = 0; paintLangs(); });
lf.addEventListener('keydown', e => {
  if (e.key === 'Escape') langMenu(false);
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (langs.length) { lm = (lm + (e.key === 'ArrowDown' ? 1 : -1) + langs.length) % langs.length; paintLangs(); } }
  else if (e.key === 'Enter' && langs[lm]) { e.preventDefault(); useLang(langs[lm][0]); }
});
ll.addEventListener('click', e => { const li = e.target.closest('[data-l]'); if (li) useLang(li.dataset.l); });
addEventListener('pointerdown', e => { if (!lb.hidden && !e.target.closest('.lang')) langMenu(false, false); });

/* first visit follows the browser's language when we have it */
const known = c => LANGS.some(l => l[0] === c), first = known(state.lang) ? state.lang : (navigator.languages || []).map(l => l.slice(0, 2).toLowerCase()).find(known) || 'en';
setLanguage(first).catch(() => {}).then(() => { paintAll(); if (chosen) input.value = here.name; Globe.go(here, 1400); });
}
