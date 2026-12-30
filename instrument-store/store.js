/* Shared behaviour: money, drawings at true scale, the steel rule, and the cart drawer. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => 'GH₵\u00a0' + n.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const byId = id => PRODUCTS.find(p => p.id === id);
const artSrc = p => `assets/instruments/${p.art}.svg`;
const productUrl = p => `product.html?item=${p.id}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shownPrice = p => p.sizes[p.start].price;

/* Where to put a drawing so that its tip sits at `originPx` when 1 mm = `k` px. */
function placeDrawing(p, mm, k, originPx) {
  const d = DRAWINGS[p.art], stretch = mm / (d.x1 - d.x0), s = k * stretch;
  return { width: d.vb[2] * s, height: d.vb[3] * s, left: originPx - (d.x0 - d.vb[0]) * s };
}
/* Draws an engraved millimetre rule across an element. */
function drawRule(el, k, originPx) {
  const w = el.clientWidth, h = el.clientHeight, max = Math.ceil((w - originPx) / k);
  let ticks = '', shine = '', labels = '';
  const fine = k > 2.6 ? 1 : k > 1.2 ? 5 : 10;
  for (let mm = 0; mm <= max; mm += fine) {
    const x = (originPx + mm * k).toFixed(1), len = mm % 10 === 0 ? h * .44 : mm % 5 === 0 ? h * .32 : h * .2;
    ticks += `M${x} 0V${len.toFixed(1)}`; shine += `M${(+x + 1).toFixed(1)} 0V${len.toFixed(1)}`;
    const every = k * 10 < 26 ? 50 : 10;
    if (mm % every === 0) labels += `<text x="${x}" y="${(h * .76).toFixed(0)}" text-anchor="middle">${mm}</text>`;
  }
  if (originPx > 40) labels += `<text x="${(originPx - 10).toFixed(0)}" y="${(h * .76).toFixed(0)}" text-anchor="end">mm</text>`;
  el.innerHTML = `<svg aria-hidden="true"><path d="${shine}" stroke="#fff" opacity=".8"/><path d="${ticks}" stroke="#22332d"/>${labels}</svg>`;
}

/* Cart, kept in the browser between visits */
const CART_KEY = 'adwini-tray';
const cart = {
  lines: [],
  load() { try { this.lines = (JSON.parse(localStorage.getItem(CART_KEY)) || []).filter(l => byId(l.id)?.sizes[l.size] && l.qty > 0); } catch { this.lines = []; } },
  save() { try { localStorage.setItem(CART_KEY, JSON.stringify(this.lines)); } catch { /* private mode: cart lasts for this page only */ } renderCart(); },
  add(id, size, qty) {
    const l = this.lines.find(l => l.id === id && l.size === size);
    if (l) l.qty = Math.min(99, l.qty + qty); else this.lines.push({ id, size, qty });
    this.save();
  },
  set(i, qty) { if (qty < 1) this.lines.splice(i, 1); else this.lines[i].qty = Math.min(99, qty); this.save(); },
  clear() { this.lines = []; this.save(); },
  get count() { return this.lines.reduce((n, l) => n + l.qty, 0); },
  get subtotal() { return this.lines.reduce((n, l) => n + l.qty * byId(l.id).sizes[l.size].price, 0); }
};
const X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const drawer = document.createElement('dialog');
drawer.className = 'drawer'; drawer.setAttribute('aria-labelledby', 'd-title');
drawer.innerHTML = `<div class="d-head"><h2 id="d-title">Your tray</h2><button class="x" type="button" data-close aria-label="Close tray">${X}</button></div><div class="d-body"></div><div class="d-foot"></div><div class="sr" aria-live="polite"></div>`;
document.body.append(drawer);
const say = t => { $('.sr', drawer).textContent = t; };
function openCart() { if (!drawer.open) drawer.showModal(); }

function renderCart() {
  $$('[data-count]').forEach(e => { e.textContent = cart.count; });
  $$('.cart-btn').forEach(e => e.setAttribute('aria-label', `Open tray, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}`));
  const body = $('.d-body', drawer), foot = $('.d-foot', drawer);
  if (!cart.lines.length) {
    body.innerHTML = `<div class="d-empty"><img src="assets/instruments/tray.svg" alt=""><h3>Nothing in your tray yet</h3><p>Instruments you add will be laid out here, and stay here if you leave and come back.</p><a class="btn" href="catalogue.html">Browse the catalogue</a></div>`;
    foot.hidden = true;
  } else {
    foot.hidden = false;
    body.innerHTML = cart.lines.map((l, i) => {
      const p = byId(l.id), s = p.sizes[l.size];
      return `<div class="item"><div class="thumb cloth"><img src="${artSrc(p)}" alt=""></div><div><h3><a href="${productUrl(p)}">${p.name}</a></h3><p class="meta">${s.label}, <span class="num">${money(s.price)}</span> each</p>
      <div class="ctl"><div class="qty"><button type="button" data-i="${i}" data-d="-1" aria-label="One fewer ${p.name}">−</button><input data-i="${i}" inputmode="numeric" value="${l.qty}" aria-label="Quantity of ${p.name}"><button type="button" data-i="${i}" data-d="1" aria-label="One more ${p.name}">+</button></div><button type="button" class="text-btn" data-rm="${i}" aria-label="Remove ${p.name}, ${s.label}">Remove</button><span class="sum num">${money(s.price * l.qty)}</span></div></div></div>`;
    }).join('');
    foot.innerHTML = `<div class="total"><span>Subtotal</span><span class="num" data-subtotal>${money(cart.subtotal)}</span></div><p>Delivery is added at checkout.</p><a class="btn" href="checkout.html">Go to checkout</a>`;
  }
  document.dispatchEvent(new Event('cartchange'));
}
drawer.addEventListener('click', e => {
  if (e.target === drawer || e.target.closest('[data-close]')) return drawer.close();
  const step = e.target.closest('[data-d]'), rm = e.target.closest('[data-rm]');
  if (step) {
    const i = +step.dataset.i, d = step.dataset.d, name = byId(cart.lines[i].id).name; cart.set(i, cart.lines[i].qty + +d);
    say(`${name}: ${cart.lines[i] && byId(cart.lines[i].id).name === name ? cart.lines[i].qty : 'removed'}. Subtotal ${money(cart.subtotal)}`);
    ($(`[data-i="${i}"][data-d="${d}"]`, drawer) || $('[data-close]', drawer)).focus();
  }
  if (rm) { const name = byId(cart.lines[+rm.dataset.rm].id).name; cart.set(+rm.dataset.rm, 0); say(`${name} removed. Subtotal ${money(cart.subtotal)}`); $('[data-close]', drawer).focus(); }
});
drawer.addEventListener('change', e => { if (e.target.dataset.i) { const v = parseInt(e.target.value, 10); cart.set(+e.target.dataset.i, Number.isNaN(v) ? cart.lines[+e.target.dataset.i].qty : v); } });
document.addEventListener('click', e => {
  if (e.target.closest('.cart-btn')) openCart();
  const quick = e.target.closest('[data-add]');
  if (quick) { const p = byId(quick.dataset.add); cart.add(p.id, p.start, 1); openCart(); say(`${p.name}, ${p.sizes[p.start].label}, added`); }
});
addEventListener('storage', e => { if (e.key === CART_KEY) { cart.load(); renderCart(); } });

/* One compartment of the catalogue tray */
function productCell(p) {
  const d = DRAWINGS[p.art], bar = d.x1 - d.x0 > 160 ? 50 : 20;
  return `<article class="cell cloth"><div class="art" data-mm="${bar}" data-art="${p.art}" data-len="${p.sizes[p.start].mm}"><img src="${artSrc(p)}" alt="" loading="lazy"></div><h3><a href="${productUrl(p)}">${p.name}</a></h3><p>${p.line}</p><div class="buy"><span class="num">${money(shownPrice(p))}</span><button type="button" class="btn steel" data-add="${p.id}" aria-label="Add ${p.name}, ${p.sizes[p.start].label}, to tray">Add ${p.sizes.length > 1 ? p.sizes[p.start].label.split(',')[0].replace(' tube', '').replace(/ × \d+/, '') : 'to tray'}</button></div></article>`;
}
/* Gives each drawing a small scale bar measured from its rendered size */
function scaleBars(root = document) {
  $$('.art[data-mm]', root).forEach(a => {
    const d = DRAWINGS[a.dataset.art], k = Math.min(a.clientWidth / d.vb[2], a.clientHeight / d.vb[3]) * (d.x1 - d.x0) / a.dataset.len;
    let b = $('.scale', a); if (!b) { b = document.createElement('span'); b.className = 'scale'; a.append(b); }
    b.innerHTML = `${a.dataset.mm} mm<i style="width:${(k * a.dataset.mm).toFixed(1)}px"></i>`;
  });
}
/* Lines leftover space with cloth so a tray never shows a bare slot, then draws the scale bars */
function fill(tray) {
  $$('.filler', tray).forEach(f => f.remove());
  const n = $$('article', tray).length; if (!n) return;
  const cols = getComputedStyle(tray).gridTemplateColumns.split(' ').length, rest = (cols - n % cols) % cols;
  if (rest) tray.insertAdjacentHTML('beforeend', `<div class="cell cloth filler" style="grid-column:span ${rest}" aria-hidden="true"></div>`);
  scaleBars(tray);
}
function onResize(fn) { let t; fn(); addEventListener('resize', () => { cancelAnimationFrame(t); t = requestAnimationFrame(fn); }); }

/* Form validation shared by checkout and quote */
const RULES = {
  required: (v, m) => v.trim() ? '' : m,
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address with an @ and a domain, like ama@clinic.com',
  phone: v => /^(\+233|0)\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a Ghana number: 0 then nine digits, or +233 then nine digits',
  gps: v => !v.trim() || /^[A-Za-z][A-Za-z0-9]-?\d{3,4}-?\d{4}$/.test(v.trim()) ? '' : 'A digital address looks like GA-123-4567'
};
function checkField(f) {
  let msg = f.required ? RULES.required(f.value, f.dataset.msg || 'Fill this in') : '';
  if (!msg && f.dataset.rule && f.value.trim()) msg = RULES[f.dataset.rule](f.value);
  const e = f.closest('.field')?.querySelector('.err');
  if (e) { if (!e.id) e.id = 'e-' + (f.id || f.name); e.textContent = msg; msg ? f.setAttribute('aria-describedby', e.id) : f.removeAttribute('aria-describedby'); }
  msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
  return !msg;
}
function checkForm(root) { const bad = $$('input,select,textarea', root).filter(f => (f.required || f.dataset.rule) && !checkField(f)); if (bad[0]) bad[0].focus(); return !bad.length; }
function liveValidation(root) {
  root.addEventListener('focusout', e => { if (e.target.matches('input,select,textarea') && (e.target.value || e.target.hasAttribute('aria-invalid'))) checkField(e.target); });
  root.addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) checkField(e.target); });
}
cart.load(); renderCart();
