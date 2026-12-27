{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = f => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${FIELDS[f].icon}"/></svg>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'after-tenth';
let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const state = {slug: store.slug, stream: store.stream || 0, answers: Array.isArray(store.answers) ? store.answers : [], q: store.q || 0, saved: Array.isArray(store.saved) ? store.saved : [], checks: store.checks || {}};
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
const nameIn = p => (/^(United|Netherlands|Philippines|Bahamas|Maldives|Gambia|Marshall|Solomon|Central|Dominican|DR |Comoros|Seychelles)/.test(p.name) ? 'the ' : '') + p.name;

/* ---------- country picker ---------- */
const input = $('country'), list = $('countryList');
const ALIAS = {usa:'united-states',us:'united-states',america:'united-states',uk:'united-kingdom',england:'united-kingdom',britain:'united-kingdom',scotland:'united-kingdom',wales:'united-kingdom',uae:'united-arab-emirates',dubai:'united-arab-emirates',turkey:'turkiye',burma:'myanmar','ivory coast':'cote-divoire',holland:'netherlands',korea:'south-korea','cape verde':'cabo-verde',swaziland:'eswatini','czech republic':'czechia',macau:'macao','east timor':'timor-leste'};
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let found = [], mark = 0;
function openList() {
  const q = plain(input.value);
  found = PLACES.filter(p => plain(p.name).includes(q)).sort((a, b) => plain(b.name).startsWith(q) - plain(a.name).startsWith(q));
  if (q) for (const k in ALIAS) if (k.startsWith(q)) { const p = place(ALIAS[k]); if (p && k === q) found = [p, ...found.filter(x => x !== p)]; else if (p && !found.includes(p)) found.push(p); }
  mark = 0; paintList(); list.hidden = false; input.setAttribute('aria-expanded', true);
}
function paintList() {
  list.innerHTML = found.length ? found.map((p, i) => `<li role="option" id="opt${i}" data-slug="${p.slug}" aria-selected="${i === mark}">${esc(p.name)}</li>`).join('') : '<li class="none">No match. Check the spelling, or pick a neighbouring country.</li>';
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
const paintPopular = () => $('popular').innerHTML = POPULAR.map(s => `<button data-slug="${s}" aria-pressed="${chosen && s === here.slug}">${place(s).name}</button>`).join('');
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
  $('pathsTitle').textContent = `${s.streams.length} paths you can take in ${nameIn(here)}`;
  $('pathsLead').textContent = 'Select a line to see its subjects and the careers it reaches.';
  $('pattern').hidden = !s.regional;
  $('pattern').textContent = `${here.name} shares this general pattern with similar school systems. Local names and options can differ, so confirm the list with your school.`;
  $('from').innerHTML = `<small>You are here</small>${esc(s.done)}`;
  $('streams').innerHTML = s.streams.map(x => `<button data-i="${x.i}" style="--c:${col(x)};--i:${x.i}"><i>${icon(x.f[0])}</i><span>${esc(x.name)}<small>${x.f.slice(0, 3).map(f => FIELDS[f].short).join(', ')}</small></span></button>`).join('');
  $('facts').innerHTML = [['Next stage', s.next], ['How long', `${s.yrs} years, ending with: ${s.out}`], ['Getting into higher study', s.uni], ['Good to know', s.tip]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')
    + (s.url ? `<div><dt>Official source</dt><dd><a href="${s.url}" target="_blank" rel="noopener">${new URL(s.url).hostname.replace('www.', '')}</a></dd></div>` : '');
  if (!s.streams[state.stream]) state.stream = 0;
  openStream(state.stream);
}
const label = s => `${s.name}`;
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
  p.innerHTML = `<div><h3>${esc(s.name)}</h3><p style="margin-top:8px">${esc(s.note)}</p></div>
  <div><h4>Typical subjects</h4><div class="tags">${f.study.map(x => `<span>${x}</span>`).join('')}</div></div>
  <div><h4>It may suit you if</h4><p>${f.fits}</p></div>
  <div><h4>What usually comes next</h4><p>${f.next}</p></div>
  <div><h4>Careers on this line</h4><ul class="stops">${show.map((c, n) => `<li style="--i:${n}"><button data-career="${c.id}">${c.name}</button></li>`).join('')}</ul></div>
  <div class="row">${cs.length > show.length ? `<button class="btn" data-all>Show all ${cs.length} careers</button>` : ''}<button class="btn line" data-save>${isSaved(streamKey(s)) ? 'Saved to my plan' : 'Save this path'}</button><button class="btn line" data-cmp>Compare it</button></div>`;
  drawLines();
}
$('streams').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; openStream(+b.dataset.i); if (innerWidth <= 1020) $('panel').scrollIntoView({block: 'start'}); });
$('panel').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const s = system().streams[state.stream];
  if (t.dataset.career) openCareer(t.dataset.career);
  else if ('all' in t.dataset) openStream(s.i, true);
  else if ('save' in t.dataset) { toggle({k: streamKey(s), t: s.name, d: `Path in ${here.name}`, c: col(s)}); t.textContent = isSaved(streamKey(s)) ? 'Saved to my plan' : 'Save this path'; }
  else { $('cmpA').value = s.i; if ($('cmpB').value == s.i) $('cmpB').value = (s.i + 1) % system().streams.length; paintCompare(); $('compare').scrollIntoView(); }
});
let drawn = '', runner = 0;
function drawLines() {
  const svg = $('lines'), box = $('route').getBoundingClientRect(), from = $('from').getBoundingClientRect(), rows = [...document.querySelectorAll('#streams button')];
  if (!rows.length || !box.width) return;
  const wide = innerWidth > 1020, n = rows.length;
  const ds = rows.map((b, i) => {
    // offsets, not rects, so the entrance animation does not skew the drawing
    const y = $('streams').offsetTop + b.offsetTop - ($('streams') === b.offsetParent ? 0 : $('streams').offsetTop) + b.offsetHeight / 2, x = $('streams').offsetLeft + 22;
    if (wide) { const x0 = from.right - box.left - 4, y0 = from.top - box.top + from.height / 2 + (i - (n - 1) / 2) * 8, bend = x0 + 14 + Math.abs(i - (n - 1) / 2) * 3, dx = Math.min(34, Math.abs(y - y0)); return `M${x0} ${y0}H${bend}L${bend + dx} ${y}H${x}`; }
    const x0 = 6 + (n - 1 - i) * 6, y0 = from.bottom - box.top - 4; return `M${x0} ${y0}V${y - 14}L${x0 + 14} ${y}H${x}`;
  });
  const key = here.slug + wide, fresh = key !== drawn; drawn = key;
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
const yrs = ([a, b]) => b === 0 ? 'No extra years' : a === 0 ? `Up to ${b} years` : a === b ? `${a} years` : `${a} to ${b} years`;
function openCareer(id) {
  const c = CAREERS.find(x => x.id === id), {direct, longer} = routesFor(c), gate = GATES[here.sys]?.[id]; onCard = c;
  dlg.style.setProperty('--c', FIELDS[c.f[0]].color);
  const best = direct[0] || longer[0];
  const row = (s, t) => `<button data-stream="${s.i}">${esc(label(s))}<small>${t}</small></button>`;
  dlg.innerHTML = `<div class="card"><div class="bar1"><div><h2 id="careerName">${c.name}</h2><p style="margin-top:8px">${c.does}</p></div><button class="x" data-x aria-label="Close">×</button></div>
  <ol class="steps">${[['Next ' + system().yrs + ' years', best ? `Upper secondary${direct.length ? '' : ', with extra steps later'}: ${esc(best.name)}` : 'Finish upper secondary, then train'], [yrs(c.y) + ' of training after school', c.train], ...(gate ? [['Entry exam in India', gate]] : []), ['First job', c.first], ['Later', c.later]].map(([a, b], i) => `<li style="--i:${i}"><b>${a}</b>${b}</li>`).join('')}</ol>
  <div class="dl"><b>Keep these subjects</b><p>${c.keep}</p></div>
  <div class="lead"><b>Paths in ${esc(nameIn(here))}</b>${direct.map(s => row(s, 'Leads there directly')).join('')}${longer.map(s => row(s, 'Possible with extra steps')).join('')}${best ? '' : '<p>No single school path here leads straight to this. Look at colleges and training after upper secondary.</p>'}</div>
  <div class="row"><button class="btn" data-save>${isSaved('c:' + c.id) ? 'Saved to my plan' : 'Save this career'}</button><button class="btn line" data-x>Close</button></div></div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const t = e.target.closest('button'); if (!t) return;
  if ('x' in t.dataset) dlg.close();
  else if ('save' in t.dataset) { toggle({k: 'c:' + onCard.id, t: onCard.name, d: 'Career', c: FIELDS[onCard.f[0]].color}); t.textContent = isSaved('c:' + onCard.id) ? 'Saved to my plan' : 'Save this career'; }
  else if (t.dataset.stream) { dlg.close(); openStream(+t.dataset.stream); (innerWidth <= 1020 ? $('panel') : $('paths')).scrollIntoView(); }
});

/* ---------- interest match ---------- */
const QS = [
 ['Solving a hard maths puzzle until it finally works', {pcm: 3, it: 2, com: 1, sci: 2}],
 ['Finding out how the human body or animals work', {bio: 3, care: 2, sci: 2, sport: 1, agri: 1}],
 ['Taking a machine apart and putting it back together', {tech: 3, job: 3, pcm: 1}],
 ['Selling something, or planning a small business', {com: 3, hosp: 2, job: 1}],
 ['Arguing about news, history or what is fair', {hum: 3, lang: 1, rel: 1}],
 ['Drawing, filming, designing or performing', {art: 3, it: 1, lang: 1}],
 ['Making a game, website or app', {it: 3, pcm: 2, art: 1}],
 ['Looking after someone who needs help', {care: 3, bio: 2, hum: 1, hosp: 1}],
 ['Writing stories or learning a new language', {lang: 3, hum: 2, art: 1, rel: 1}],
 ['Working outdoors with plants, animals or land', {agri: 3, bio: 1, job: 1, sport: 1}],
 ['Training hard and helping a team improve', {sport: 3, hosp: 1, care: 1}],
 ['Earning my own money soon through practical work', {job: 3, tech: 2, hosp: 2, agri: 1}]];
const ANS = [['Love it', 2], ['It is okay', 1], ['Not for me', 0]];
function paintQuiz() {
  const q = state.q, done = q >= QS.length, best = ranked()[0];
  $('quiz').innerHTML = `<div class="dots" aria-hidden="true">${QS.map((_, i) => `<i class="${state.answers[i] != null ? 'on' : ''}"></i>`).join('')}</div>` + (done
    ? `<div><h3>Your closest match is ${esc(best.s.name)}</h3><p>Open it to see the subjects and careers, or change an answer.</p></div><div class="row"><button data-go="open">Open this path</button><button data-go="back">Back</button><button data-go="reset">Start again</button></div>`
    : `<h3>${QS[q][0]}</h3><div class="ans">${ANS.map(([t, v]) => `<button data-v="${v}" aria-pressed="${state.answers[q] === v}">${t}</button>`).join('')}</div><div class="row"><button data-go="back" ${q ? '' : 'disabled'}>Back</button><span>${q + 1} of ${QS.length}</span></div>`);
  $('raceTitle').textContent = state.answers.some(a => a != null) ? (done ? 'Your matches' : 'Your best matches so far') : 'Answer to see your matches';
}
const fieldScore = f => {
  if (f === 'gen') { const v = ['pcm', 'bio', 'com', 'hum', 'lang'].map(fieldScore).sort((a, b) => b - a); return (v[0] + v[1] + v[2]) / 3; }
  let got = 0, max = 0; QS.forEach(([, w], i) => { if (w[f] && state.answers[i] != null) { got += w[f] * state.answers[i]; max += w[f] * 2; } });
  return max ? got / max * Math.min(1, .55 + max / 20) : 0;
};
const ranked = () => system().streams.map(s => { const v = s.f.map(fieldScore), top = Math.max(...v); return {s, v: top * .75 + v[0] * .25}; }).sort((a, b) => b.v - a.v || a.s.i - b.s.i);
function paintRace() {
  const box = $('race'), any = state.answers.some(a => a != null), r = ranked();
  if (box.dataset.for !== here.slug) { box.dataset.for = here.slug; box.style.height = r.length * 64 + 'px'; box.innerHTML = system().streams.map(s => `<button data-i="${s.i}"><span><b>${esc(s.name)}</b><em></em></span><i></i></button>`).join(''); }
  r.forEach((x, n) => { const b = box.querySelector(`[data-i="${x.s.i}"]`); b.style.transform = `translateY(${n * 64}px)`; b.style.setProperty('--v', x.v * 100 + '%'); b.querySelector('em').textContent = !any ? '' : x.v >= .6 ? 'Strong match' : x.v >= .35 ? 'Worth a look' : 'Less like you'; });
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
const GROUPS = [['All', null], ['Technology', ['it', 'pcm']], ['Health', ['bio', 'care']], ['Business', ['com']], ['People and law', ['hum', 'lang', 'rel']], ['Creative', ['art']], ['Hands-on', ['tech', 'job', 'agri', 'hosp', 'sport']]];
let group = 0;
function paintJobs() {
  $('jobFilter').innerHTML = GROUPS.map(([n], i) => `<button data-g="${i}" aria-pressed="${i === group}">${n}</button>`).join('');
  const q = plain($('jobSearch').value), g = GROUPS[group][1];
  const r = CAREERS.filter(c => (!g || g.includes(c.f[0])) && (!q || plain([c.name, c.does, c.keep, ...c.f.map(f => FIELDS[f].short)].join(' ')).includes(q)));
  $('jobGrid').innerHTML = r.map(c => { const {direct} = routesFor(c), n = direct.length; return `<button data-career="${c.id}" style="--c:${FIELDS[c.f[0]].color}"><i>${icon(c.f[0])}</i><span>${c.name}<small>${n ? `${n} direct ${n === 1 ? 'path' : 'paths'}` : 'Needs extra steps'}</small></span></button>`; }).join('') || '<p>No career matches that. Try a subject, such as biology, or clear the filter.</p>';
}
$('jobSearch').addEventListener('input', paintJobs);
$('jobFilter').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { group = +b.dataset.g; paintJobs(); $('jobFilter').children[group].focus(); } });
$('jobGrid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openCareer(b.dataset.career); });

/* ---------- compare ---------- */
const RATE = ['Hands-on work', 'Maths', 'Reading and writing', 'Later options kept open'];
function fillCompare() {
  const s = system().streams, o = s.map(x => `<option value="${x.i}">${esc(x.name)}</option>`).join('');
  $('cmpA').innerHTML = o; $('cmpB').innerHTML = o; $('cmpB').value = Math.min(2, s.length - 1); paintCompare();
}
function paintCompare() {
  const [a, b] = ['cmpA', 'cmpB'].map(i => system().streams[$(i).value]), fa = FIELDS[a.f[0]], fb = FIELDS[b.f[0]];
  const bar = (f, n, c) => `<div class="bar ${c}" role="img" aria-label="${f.rate[n]} out of 5"><i style="--v:${f.rate[n] * 20}%;--c:${f.color}"></i></div>`;
  const both = careersOf(a).filter(c => careersOf(b).includes(c)).slice(0, 5).map(c => c.name);
  const card = (s, f) => `<article style="--c:${f.color}"><h3>${esc(s.name)}</h3><p>${esc(s.note)}</p><p><b>Skilled pay usually starts</b><br>${f.pay}</p><p><b>Leads to</b><br>${careersOf(s).slice(0, 4).map(c => c.name).join(', ')}</p></article>`;
  $('cmpOut').innerHTML = `<div class="vs">${RATE.map((t, n) => `<div>${bar(fa, n, 'a')}<span>${t}</span>${bar(fb, n, 'b')}</div>`).join('')}</div><div class="cmp">${card(a, fa)}${card(b, fb)}</div><p>${a === b ? 'Choose two different paths to compare them.' : both.length ? `<b>Both can lead to:</b> ${both.join(', ')}.` : 'These two paths lead to different careers, so this choice matters more.'}</p>`;
}
$('cmpA').addEventListener('change', paintCompare); $('cmpB').addEventListener('change', paintCompare);

/* ---------- plan ---------- */
const CHECKS = ['I know the last date to apply or switch', 'I checked the subjects my target course needs', 'I spoke to a teacher or counsellor', 'I spoke to someone who does the job', 'I know the full cost and possible scholarships', 'I have a second choice I would be happy with'];
function toggle(x) { state.saved = isSaved(x.k) ? state.saved.filter(y => y.k !== x.k) : [...state.saved, x]; keep(); paintPlan(); }
function paintPlan() {
  $('planCount').textContent = state.saved.length;
  $('saved').innerHTML = state.saved.map(x => `<div class="item" style="--c:${esc(x.c)}"><i></i><button data-open="${esc(x.k)}">${esc(x.t)}<small>${esc(x.d)}</small></button><button class="rm" data-rm="${esc(x.k)}" aria-label="Remove ${esc(x.t)}">Remove</button></div>`).join('') || '<div class="empty"><p>Nothing saved yet. Open a path or a career and save the ones you like, then compare them here.</p></div>';
}
$('saved').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rm) { state.saved = state.saved.filter(x => x.k !== b.dataset.rm); keep(); paintPlan(); openStream(state.stream); return; }
  const [t, a, i] = b.dataset.open.split(':');
  if (t === 'c') return openCareer(a);
  if (a !== here.slug) pick(place(a), false); openStream(+i); $('paths').scrollIntoView();
});
$('checks').innerHTML = CHECKS.map((t, i) => `<li><label><input type="checkbox" id="chk${i}" ${state.checks[i] ? 'checked' : ''}><span>${t}</span></label></li>`).join('');
$('checks').addEventListener('change', e => { state.checks[e.target.id.slice(3)] = e.target.checked; keep(); });
$('copyPlan').addEventListener('click', async () => {
  const text = ['My plan after Class 10', `Country: ${here.name}`, '', ...(state.saved.length ? state.saved.map(x => `- ${x.t} (${x.d})`) : ['- Nothing saved yet']), '', 'To check:', ...CHECKS.map((t, i) => `[${state.checks[i] ? 'x' : ' '}] ${t}`)].join('\n');
  try { await navigator.clipboard.writeText(text); $('copyMsg').textContent = 'Copied. Paste it into a message or note.'; } catch { $('copyMsg').textContent = 'Your browser blocked copying. Take a screenshot instead.'; }
});

/* ---------- start ---------- */
function paintAll() {
  document.querySelectorAll('.where').forEach(e => e.textContent = nameIn(here));
  paintPopular(); paintPaths(); paintQuiz(); paintRace(); paintJobs(); fillCompare(); paintPlan();
}
const ride = () => { const h = document.documentElement; $('train').style.transform = `translateX(${(innerWidth - 44) * Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - innerHeight))}px)`; };
addEventListener('scroll', ride, {passive: true}); addEventListener('resize', ride); ride();
addEventListener('hashchange', () => { const p = place(location.hash.slice(1)); if (p && p !== here) pick(p); });
paintAll(); if (chosen) input.value = here.name;
Globe.go(here, 1400);
}
