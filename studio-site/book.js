/* Booking demo: service, then date, then time. Nothing is stored or sent. */
const page = $('#book'), pick = $('#pick'), cal = $('#cal'), times = $('#times'), go = $('#go');
const today = new Date(); today.setHours(0, 0, 0, 0);
const last = new Date(today.getFullYear(), today.getMonth() + 4, 0); // bookings open to the end of the third month ahead
let service = null, date = null, time = null, month = new Date(today.getFullYear(), today.getMonth(), 1);
const scene = $('#light').firstElementChild;
const long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const left = (d, s) => s.times.filter(t => +d !== +today || toHour(t) > new Date().getHours() + new Date().getMinutes() / 60);
const open = d => d >= today && d <= last && service.days.includes(d.getDay()) && left(d, service).length > 0;

pick.innerHTML = SESSIONS.map(s => `<label><input type="radio" name="service" value="${s.id}"><b>${s.name}</b><small>${s.mins} minutes, ${s.times.length > 1 ? 'several times a day' : 'at ' + clock(toHour(s.times[0]))}</small><span class="p">GH₵ ${s.price}</span></label>`).join('');
function drawCal(focus) {
  $('#s2').classList.toggle('off', !service); $('#cal-hint').textContent = service ? 'Crossed-out dates are past, or this session does not run that day.' : 'Choose a session first.';
  const y = month.getFullYear(), m = month.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const prev = month <= today, next = new Date(y, m + 1, 1) > last;
  let days = '<i></i>'.repeat(lead); for (let i = 1; i <= n; i++) { const d = new Date(y, m, i), ok = service ? open(d) : false; days += `<button type="button" class="day${+d === +today ? ' today' : ''}" data-d="${i}" ${ok ? '' : 'disabled'} aria-pressed="${!!date && +d === +date}" aria-label="${long(d)}${ok ? '' : ', not available'}">${i}</button>`; }
  cal.innerHTML = `<div class="m"><button type="button" class="round" data-m="-1" aria-label="Previous month" ${prev ? 'disabled' : ''}><svg viewBox="0 0 20 20"><path d="M13 3L6 10l7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><b aria-live="polite">${month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b><button type="button" class="round" data-m="1" aria-label="Next month" ${next ? 'disabled' : ''}><svg viewBox="0 0 20 20"><path d="M7 3l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span aria-hidden="true">${d}</span>`).join('')}${days}</div>`;
  if (focus) $(focus, cal)?.focus();
}
function drawTimes() {
  $('#s3').classList.toggle('off', !date);
  times.innerHTML = date ? left(date, service).map(t => `<button type="button" class="chip" data-t="${t}" aria-pressed="${t === time}">${clock(toHour(t))}</button>`).join('') : '<p>Choose a date first.</p>';
}
function drawTicket() {
  $('#t-n').textContent = service ? service.name : 'Your session';
  $('#t-d').textContent = date ? long(date) : 'Not chosen yet'; $('#t-t').textContent = time ? `${clock(toHour(time))}, ${service.mins} minutes` : 'Not chosen yet'; $('#t-p').textContent = service ? `GH₵ ${service.price}` : 'Not chosen yet';
  go.disabled = !(service && date && time);
}
let anim, now = 9; function relight(to) { cancelAnimationFrame(anim); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { now = to; Scene.light(scene, to); return; } const from = now, t0 = performance.now(); (function f(t) { const u = Math.max(0, Math.min(1, (t - t0) / 900)), e = 1 - Math.pow(1 - u, 3); now = from + (to - from) * e; Scene.light(scene, now); if (u < 1) anim = requestAnimationFrame(f); })(t0); }
function choose(id) {
  service = SESSIONS.find(s => s.id === id); if (date && !open(date)) date = null; time = null;
  if (!date) { month = new Date(today.getFullYear(), today.getMonth(), 1); const n = new Date(month.getFullYear(), month.getMonth() + 1, 0); let any = false; for (let d = new Date(today); d <= n; d.setDate(d.getDate() + 1)) if (open(new Date(d))) any = true; if (!any) month = new Date(month.getFullYear(), month.getMonth() + 1, 1); }
  if (date && left(date, service).length === 1) time = left(date, service)[0];
  relight(service.hour); drawCal(); drawTimes(); drawTicket();
}
pick.addEventListener('change', e => choose(e.target.value));
cal.addEventListener('click', e => {
  const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]');
  if (m) { month = new Date(month.getFullYear(), month.getMonth() + +m.dataset.m, 1); drawCal(`[data-m="${m.dataset.m}"]:not(:disabled)`); }
  if (d) { date = new Date(month.getFullYear(), month.getMonth(), +d.dataset.d); const l = left(date, service); time = l.length === 1 ? l[0] : l.includes(time) ? time : null; if (time) relight(toHour(time)); drawCal(`[data-d="${d.dataset.d}"]`); drawTimes(); drawTicket(); }
});
times.addEventListener('click', e => { const t = e.target.dataset.t; if (!t) return; time = t; relight(toHour(t)); drawTimes(); $(`[data-t="${t}"]`, times).focus(); drawTicket(); });
go.addEventListener('click', () => {
  const h = toHour(time);
  page.innerHTML = `<div class="booked dark" role="status" tabindex="-1" id="done"><div class="crop"></div><div class="in"><h1>Demo only, your place is not booked</h1><p>Everything you chose fits together. On a live site this is the booking you would have made. Here nothing was sent, saved or charged.</p><dl><dt>Session</dt><dd>${service.name}</dd><dt>Date</dt><dd>${long(date)}</dd><dt>Time</dt><dd>${clock(h)}, ${service.mins} minutes</dd><dt>Price</dt><dd>GH₵ ${service.price}</dd></dl><a class="btn" href="book.html">Choose another session</a></div></div>`;
  const c = $('.crop', page); c.innerHTML = Scene.make(h, { view: [420, 260, 1000, 560] }); Scene.light(c.firstElementChild, h);
  scrollTo(0, 0); $('#done').focus({ preventScroll: true });
});
const want = new URLSearchParams(location.search).get('service');
if (SESSIONS.some(s => s.id === want)) { $(`[value="${want}"]`, pick).checked = true; choose(want); } else { drawCal(); drawTimes(); drawTicket(); }
