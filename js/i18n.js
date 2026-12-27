/* Languages. To add one: copy a file in lang/, translate it, and add a row here.
   code | own name | English name | extra web font for its script */
window.LANGS = [
  ['en', 'English', 'English'],
  ['hi', 'हिन्दी', 'Hindi', 'Noto Sans Devanagari'],
  ['bn', 'বাংলা', 'Bengali Bangla', 'Noto Sans Bengali'],
  ['es', 'Español', 'Spanish'],
  ['fr', 'Français', 'French'],
  ['pt', 'Português', 'Portuguese'],
  ['ar', 'العربية', 'Arabic', 'Noto Sans Arabic'],
  ['zh', '简体中文', 'Chinese Simplified Mandarin', 'Noto Sans SC'],
  ['id', 'Bahasa Indonesia', 'Indonesian']
];
/* t('key', {n: 3}) gives the text in the current language. setLanguage(code) loads it and rewrites
   FIELDS, CAREERS and country names in place, so the rest of the page needs no special cases. */
{
  const rows = s => s.trim().split('\n').map(l => l.split('|'));
  const read = d => d.map ? d : Object.assign(d, {map: Object.fromEntries(rows(d.ui)), qs: d.quiz.trim().split('\n')});
  const baseF = Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, {...f}])), baseC = CAREERS.map(c => ({...c}));
  for (const c of CAREERS) c.en = [c.name, c.does, c.keep, ...c.f.map(f => baseF[f].short)].join(' ');
  for (const p of PLACES) p.en = p.name;
  let now = read(I18N.en);
  window.lang = 'en';
  window.t = (k, v = {}) => (now.map[k] ?? I18N.en.map[k] ?? k).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m);
  window.quizText = i => now.qs[i];
  /* stream names and country tips exist in English only: mark them so screen readers and right-to-left pages cope */
  window.en = s => lang === 'en' ? s : `<bdi lang="en">${s}</bdi>`;
  const load = code => I18N[code] ? Promise.resolve() : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = `lang/${code}.js`; s.onload = () => I18N[code] ? ok() : no(); s.onerror = () => { s.remove(); no(new Error('language')); }; document.head.append(s);
  });
  const region = id => { if (id < 0) return 'XK'; try { return new Intl.Locale('und-' + String(id).padStart(3, '0')).region; } catch { return ''; } };
  window.setLanguage = async code => {
    await load(code); now = read(I18N[code]); window.lang = code;
    const [, , , font] = LANGS.find(l => l[0] === code), root = document.documentElement;
    root.lang = code; root.dir = code === 'ar' ? 'rtl' : 'ltr'; root.classList.toggle('script', !!font);
    if (font && !document.getElementById('font-' + code)) { const l = document.createElement('link'); l.id = 'font-' + code; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;700;900&display=swap`; document.head.append(l); }
    root.style.setProperty('--script', font ? `"${font}"` : 'Overpass');
    for (const k in FIELDS) Object.assign(FIELDS[k], baseF[k]);
    CAREERS.forEach((c, i) => Object.assign(c, baseC[i]));
    if (now.fields) for (const [k, short, study, fits, next, pay] of rows(now.fields)) Object.assign(FIELDS[k], {short, study: study.split(';'), fits, next, pay});
    if (now.careers) for (const [id, name, keep, does, train, first, later] of rows(now.careers)) Object.assign(CAREERS.find(c => c.id === id), {name, keep, does, train, first, later});
    let dn = null; try { if (code !== 'en') dn = new Intl.DisplayNames([code], {type: 'region', fallback: 'none'}); } catch {}
    for (const p of PLACES) { let n; try { const r = dn && region(p.id); n = r && /^[A-Z]{2}$/.test(r) ? dn.of(r) : null; } catch {} p.name = n || p.en; }
  };
}
