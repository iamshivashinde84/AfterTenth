/* Draggable globe on canvas. Globe.go(place) turns to a place; onpick fires when one is selected. */
window.Globe = (() => {
  const cv = document.getElementById('globe'), tip = document.getElementById('globeTip'), ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const all = topojson.feature(WORLD, WORLD.objects.countries).features.filter(f => +f.id !== 10);
  const byId = new Map(PLACES.map(p => [p.id, p]));
  const lands = all.map(f => ({f, p: f.id ? byId.get(+f.id) : f.properties.name === 'Kosovo' ? byId.get(-1) : null}));
  for (const l of lands) if (l.p) { l.p.at = l.p.at || d3.geoCentroid(l.f); l.p.shape = l.f; }
  const dots = PLACES.filter(p => !p.shape), grid = d3.geoGraticule10();
  const proj = d3.geoOrthographic().clipAngle(90).precision(.4), path = d3.geoPath(proj, ctx);
  let W = 0, H = 0, cur = null, hot = null, col = {}, raf = 0, drag = null, moved = false;
  const g = {onpick(){}, ondrag(){}, onarrive(){}};
  const probe = v => { const s = document.createElement('i'); s.style.color = `var(${v})`; cv.after(s); const c = getComputedStyle(s).color; s.remove(); return c; };
  const colours = () => { for (const k of ['sea','land','edge','coral','heroInk']) col[k] = probe('--' + k); draw(); };
  function draw() {
    if (!W || !col.sea) return;
    ctx.clearRect(0, 0, W, H);
    const [cx, cy] = proj.translate(), r = proj.scale();
    ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, 7); ctx.fillStyle = col.heroInk; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = col.sea; ctx.fill();
    ctx.beginPath(); path(grid); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); for (const l of lands) path(l.f); ctx.fillStyle = col.land; ctx.fill(); ctx.strokeStyle = col.edge; ctx.lineWidth = .8; ctx.stroke();
    for (const [p, c] of [[hot, '#ffcf1a'], [cur, col.coral]]) if (p?.shape) { ctx.beginPath(); path(p.shape); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); }
    for (const p of dots) {
      const v = proj.rotate(); if (d3.geoDistance(p.at, [-v[0], -v[1]]) > 1.5) continue;
      const [x, y] = proj(p.at); ctx.beginPath(); ctx.arc(x, y, p === cur ? 8 : 3.5, 0, 7); ctx.fillStyle = p === cur ? col.coral : '#ffcf1a'; ctx.fill(); ctx.strokeStyle = '#14161c'; ctx.lineWidth = 1; ctx.stroke();
    }
    // one light from the upper left: a crescent of shade on the far side
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(cx - r * .14 + r * 1.02, cy - r * .12); ctx.arc(cx - r * .14, cy - r * .12, r * 1.02, 0, Math.PI * 2); ctx.fillStyle = 'rgba(8,14,40,.24)'; ctx.fill('evenodd'); ctx.restore();
  }
  function size() {
    const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!b.width) return;
    W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    proj.scale(Math.min(W, H) * .44).translate([W / 2, H * .56]); draw();
  }
  g.go = (p, ms = 1100) => {
    cancelAnimationFrame(raf); cur = p;
    const a = proj.rotate(), b = [-p.at[0], Math.max(-50, Math.min(50, -p.at[1])), 0], t0 = performance.now();
    b[0] = a[0] + ((b[0] - a[0] + 540) % 360 + 360) % 360 - 180;
    if (still.matches) { proj.rotate(b); draw(); return g.onarrive(p); }
    const step = t => {
      const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      proj.rotate([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]); draw();
      if (k < 1) raf = requestAnimationFrame(step); else g.onarrive(p);
    };
    raf = requestAnimationFrame(step);
  };
  /* where the chosen place sits, so the signpost can stand on it */
  g.spot = p => { const [x, y] = proj(p.at); return {x: x / W, y: y / H}; };
  const at = e => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, [cx, cy] = proj.translate();
    if (Math.hypot(x - cx, y - cy) > proj.scale()) return {x, y, p: null};
    const ll = proj.invert([x, y]);
    let p = dots.find(d => d3.geoDistance(d.at, ll) < .035);
    if (!p) p = lands.find(l => l.p && d3.geoContains(l.f, ll))?.p || null;
    return {x, y, p};
  };
  cv.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); drag = {x: e.clientX, y: e.clientY, r: proj.rotate()}; moved = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; tip.hidden = true; g.ondrag(); }
      const k = 57 / proj.scale();
      proj.rotate([drag.r[0] + dx * k, Math.max(-70, Math.min(70, drag.r[1] - dy * k))]); draw();
    } else if (e.pointerType === 'mouse') {
      const h = at(e); if (h.p !== hot) { hot = h.p; draw(); }
      tip.hidden = !h.p; if (h.p) { tip.textContent = h.p.name; tip.style.left = h.x + 'px'; tip.style.top = h.y + 'px'; }
      cv.style.cursor = h.p ? 'pointer' : '';
    }
  });
  cv.addEventListener('pointerup', e => { if (drag && !moved) { const h = at(e); if (h.p) { tip.hidden = true; g.onpick(h.p); } } drag = null; });
  cv.addEventListener('pointercancel', () => drag = null);
  cv.addEventListener('pointerleave', () => { tip.hidden = true; hot = null; if (!drag) draw(); });
  const sizeWatch = new ResizeObserver(size); sizeWatch.observe(cv);
  const themeWatch = new MutationObserver(colours); themeWatch.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', colours);
  size(); colours();
  return g;
})();
