/* Home page: drag the sun, or use the slider, to move through the day. */
const hero = $('#hero'), range = $('#hour'), stage = $('#stage');
stage.innerHTML = Scene.make(6, { clear: true }); const svg = stage.firstElementChild;
$('#stops').innerHTML = SESSIONS.map(s => `<button type="button" data-h="${s.hour}" style="left:${((s.hour - 6) / 12 * 100).toFixed(1)}%">${clock(s.hour)}</button>`).join('');
let shown = null;
/* The part of the drawing that is on screen, so the sun never leaves it on a phone */
function span() { const m = svg.getScreenCTM(), w = svg.clientWidth, pad = Math.min(130, w * .13) / m.a, a = (0 - m.e + svg.getBoundingClientRect().left) / m.a; return [a + pad, a + w / m.a - pad]; }
function set(h, fromRange) {
  h = Math.max(6, Math.min(18, h)); if (!fromRange) range.value = h;
  Scene.light(svg, h, span()); document.body.style.setProperty('--ink', Scene.ink(h));
  range.setAttribute('aria-valuetext', clock(Math.round(h * 4) / 4));
  const s = SESSIONS.reduce((a, b) => Math.abs(b.hour - h) < Math.abs(a.hour - h) ? b : a);
  if (s !== shown) {
    shown = s; $('#now-t').textContent = clock(s.hour); $('#now-n').textContent = s.name; $('#now-l').textContent = s.line; $('#now-p').textContent = `GH₵ ${s.price}, ${s.mins} min`; $('#now-b').href = `book.html?service=${s.id}`;
    $$('#stops button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === s.hour));
  }
}
let anim; function glide(to, ms = 900) {
  cancelAnimationFrame(anim); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(to);
  const from = +range.value, t0 = performance.now();
  (function f(t) { const u = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - u, 3); set(from + (to - from) * e); if (u < 1) anim = requestAnimationFrame(f); })(t0);
}
range.addEventListener('input', () => { cancelAnimationFrame(anim); set(+range.value, true); });
$('#stops').addEventListener('click', e => { if (e.target.dataset.h) glide(+e.target.dataset.h); });
const sun = $('[data-sun]', svg);
sun.addEventListener('pointerdown', e => { e.preventDefault(); cancelAnimationFrame(anim); sun.setPointerCapture(e.pointerId); hero.classList.add('drag'); });
sun.addEventListener('pointermove', e => { if (!hero.classList.contains('drag')) return; const m = svg.getScreenCTM(), [a, b] = span(); set(6 + ((e.clientX - m.e) / m.a - a) / (b - a) * 12); });
['pointerup', 'pointercancel'].forEach(n => sun.addEventListener(n, () => hero.classList.remove('drag')));
addEventListener('resize', () => set(+range.value));
range.value = 6; set(6); glide(10.5, 2200);
