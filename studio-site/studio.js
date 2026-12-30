/* Shared data and behaviour for every page of the studio site. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* days: 0 is Sunday. The studio is closed on Mondays. */
const SESSIONS = [
  { id: 'first-light', name: 'First light walk', hour: 6, mins: 60, price: 60, days: [0, 2, 3, 4, 5, 6], times: ['06:00'], line: 'A slow hour along the ridge while the sky changes. Talking is optional.' },
  { id: 'floor-work', name: 'Floor work', hour: 8.5, mins: 75, price: 90, days: [0, 2, 3, 4, 5, 6], times: ['08:30', '09:45'], line: 'Slow strength and long stretches on the mats, in the shade of the big tree.' },
  { id: 'one-to-one', name: 'One-to-one coaching', hour: 10.5, mins: 60, price: 350, days: [2, 3, 4, 5, 6], times: ['09:30', '10:30', '11:30', '14:00', '15:30'], line: 'One hour, one coach and one decision you have been putting off.' },
  { id: 'noon-rest', name: 'Noon rest', hour: 12.5, mins: 45, price: 50, days: [0, 2, 3, 4, 5, 6], times: ['12:30', '13:30'], line: 'Lie down behind the breeze blocks while it is hot. Someone will wake you.' },
  { id: 'small-circle', name: 'Small circle', hour: 15.5, mins: 90, price: 120, days: [3, 6], times: ['15:30'], line: 'Six people and one good question, with tea. Wednesdays and Saturdays.' },
  { id: 'last-light', name: 'Last light', hour: 17, mins: 60, price: 80, days: [0, 2, 3, 4, 5, 6], times: ['17:00'], line: 'Quiet stretching that ends when the lamps are lit.' }
];
const clock = h => { const H = Math.floor(h), m = Math.round((h - H) * 60), k = H % 12 || 12; return `${k}${m ? ':' + String(m).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };
const toHour = t => { const [h, m] = t.split(':').map(Number); return h + m / 60; };
document.documentElement.classList.add('js');
Scene.mount();

document.addEventListener('click', e => {
  const b = e.target.closest('.btn'); if (!b) return;
  const r = b.getBoundingClientRect(); if (e.clientX) { b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }
  b.classList.remove('flare'); void b.offsetWidth; b.classList.add('flare');
});
const menu = $('.menu'), nav = $('.top nav');
menu.addEventListener('click', () => { const on = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; });

const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
function check(f) {
  let m = f.required && !f.value.trim() ? f.dataset.msg : '';
  if (!m && f.type === 'email' && f.value.trim() && !emailOK(f.value)) m = 'That address is missing something. It should look like kofi@example.com';
  if (!m && f.minLength > 0 && f.value.trim().length < f.minLength) m = f.dataset.short;
  const e = f.closest('.field, form').querySelector('.err'); e.textContent = m; if (!e.id) e.id = 'err-' + f.id;
  if (m) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', e.id); } else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
  return !m;
}
function guard(form) {
  form.noValidate = true;
  form.addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) check(e.target); });
  form.addEventListener('focusout', e => { if (e.target.matches('input,textarea,select') && e.target.value) check(e.target); });
  return () => { const bad = $$('input,textarea,select', form).filter(f => !check(f)); if (bad[0]) bad[0].focus(); return !bad.length; };
}
const news = $('#news'), newsOK = guard(news);
news.addEventListener('submit', e => { e.preventDefault(); if (!newsOK()) return; news.innerHTML = '<p class="good" role="status" tabindex="-1">Your address looks right, but this is a demo. Nothing was sent and you have not been added to any list.</p>'; $('.good', news).focus(); });
