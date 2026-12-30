/* Demo checkout: validates both steps, then shows a clear "nothing was ordered" screen. Nothing is stored or sent. */
const co = $('#co'), s1 = $('#s1'), s2 = $('#s2'), steps = $$('.steps li'), page = $('#checkout');
let finished = false;
const fee = () => +co.delivery.value;
function summary() {
  if (finished) return;
  if (!cart.lines.length) {
    page.innerHTML = `<div class="page-head"><h1>Your tray is empty</h1><p>Add an instrument first, then come back to try the checkout.</p><p style="margin:1.5rem 0 5rem"><a class="btn" href="catalogue.html">Browse the catalogue</a></p></div>`; finished = true; return;
  }
  $('#summary').innerHTML = `<h2>Your tray</h2>${cart.lines.map(l => { const p = byId(l.id), s = p.sizes[l.size]; return `<div class="item"><div class="thumb cloth"><img src="${artSrc(p)}" alt=""></div><div>${p.name}<div class="meta">${s.label}, × ${l.qty}</div></div><span class="num">${money(s.price * l.qty)}</span></div>`; }).join('')}
  <dl class="num"><dt>Subtotal</dt><dd>${money(cart.subtotal)}</dd><dt>Delivery</dt><dd>${money(fee())}</dd><dt class="t">Total</dt><dd class="t">${money(cart.subtotal + fee())}</dd></dl><button type="button" class="text-btn cart-open">Change tray</button>`;
}
function go(n) {
  s1.hidden = n !== 1; s2.hidden = n !== 2;
  steps.forEach((li, i) => i === n - 1 ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'));
  $('input', n === 1 ? s1 : s2).focus(); page.scrollIntoView({ block: 'start' });
}
liveValidation(co);
co.addEventListener('submit', e => {
  e.preventDefault();
  if (!s1.hidden) { if (checkForm(s1)) go(2); return; }
  if (!checkForm(s2)) return;
  const total = cart.subtotal + fee(), n = cart.count, v = k => esc(co[k].value.trim());
  finished = true;
  page.innerHTML = `<div class="done"><div class="tray"><div class="in"><div class="cell cloth" role="status" tabindex="-1" id="done"><h1>Demo only, no order was placed</h1><p>The checkout works, but there is no shop behind it. You have not been charged, nothing will be delivered, and your details were not sent or saved.</p>
  <dl><dt>What you tried</dt><dd>${n} ${n === 1 ? 'instrument' : 'instruments'}, ${money(total)} with delivery</dd><dt>For</dt><dd>${v('name')}${v('facility') ? ', ' + v('facility') : ''}</dd><dt>To</dt><dd>${v('address')}, ${v('town')}, ${v('region')}</dd></dl>
  <a class="btn steel" href="catalogue.html">Back to the catalogue</a></div></div></div></div>`;
  cart.clear(); scrollTo(0, 0); $('#done').focus();
});
$('#back').addEventListener('click', () => go(1));
co.addEventListener('change', e => { if (e.target.name === 'delivery') summary(); });
page.addEventListener('click', e => { if (e.target.closest('.cart-open')) openCart(); });
document.addEventListener('cartchange', summary); summary();
