/* Product page: the chosen size changes the drawing's length against a rule that stays put. */
const root = $('#product'), item = byId(new URLSearchParams(location.search).get('item'));
if (!item) {
  root.innerHTML = `<div class="page-head"><h1>We can’t find that instrument</h1><p>The link may be old. The full catalogue has all twelve.</p><p style="margin:1.5rem 0 4rem"><a class="btn" href="catalogue.html">Open the catalogue</a></p></div>`;
} else {
  const p = item; let size = p.start;
  document.title = `${p.name}: Adwini Instruments`;
  $('meta[name=description]').content = p.line;
  const related = PRODUCTS.filter(o => o !== p).sort((a, b) => (b.category === p.category) * 2 + (b.material === p.material) - (a.category === p.category) * 2 - (a.material === p.material)).slice(0, 3);
  root.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="catalogue.html">Catalogue</a> / <a href="catalogue.html?category=${p.category}">${CATEGORIES[p.category]}</a> / ${p.name}</nav>
  <div class="product">
    <div><div class="stage"><div class="lay cloth"><i class="edge" id="edge"></i><img id="art" src="${artSrc(p)}" alt="${p.name}, drawn from above"></div><div class="rule" id="rule"></div></div><p class="stage-note" id="note"></p></div>
    <div class="info"><h1>${p.name}</h1><p class="price num" id="price" aria-live="polite"></p><p>${p.text}</p>
      <form id="buy"><fieldset class="sizes"><legend>Size</legend><div class="opts">${p.sizes.map((s, i) => `<label class="opt"><input type="radio" name="size" value="${i}" ${i === size ? 'checked' : ''}><span>${s.label}</span></label>`).join('')}</div></fieldset>
      <div class="add"><div class="qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><input id="qty" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" data-q="1" aria-label="One more">+</button></div><button class="btn">Add to tray</button></div></form>
      <p class="bulk-link">Need ten or more? <a href="quote.html?item=${p.id}">Request a quote</a></p></div>
  </div>
  <div class="detail"><div><h2 style="margin-bottom:1.1rem">Specification</h2><table><tbody id="specs"></tbody></table></div>
  <div class="care"><h2>Looking after it</h2><ol>${p.material === 'rubber' ? '<li>Wipe down after each use.</li><li>Keep rubber and PVC out of direct sun.</li><li>Do not autoclave.</li>' : p.category === 'trays' ? '<li>Wash soon after use, before anything dries on.</li><li>Rinse in clean water and dry fully.</li><li>Keep steel wool away from the finish.</li>' : p.material === 'aluminium' ? '<li>Wipe down and dry after each use.</li><li>Strike on something soft, not on a table edge.</li><li>Avoid strong alkaline cleaners, which pit aluminium.</li>' : '<li>Wash soon after use, with the joint open.</li><li>Dry fully, then oil the joint.</li><li>Store closed, with fine tips covered.</li>'}</ol></div></div>
  <section class="related"><div class="head"><h2>Often laid out together</h2><a href="catalogue.html?category=${p.category}">All ${CATEGORIES[p.category].toLowerCase()}</a></div><div class="tray goods"><div class="in" id="related">${related.map(productCell).join('')}</div></div></section>`;
  const lay = $('.lay', root), art = $('#art'), qty = $('#qty');
  function draw() {
    const s = p.sizes[size], big = Math.max(...p.sizes.map(x => x.mm)), d = DRAWINGS[p.art], pad = Math.max(16, lay.clientWidth * .045);
    const ratio = d.vb[3] / (d.x1 - d.x0), k = Math.min((lay.clientWidth - pad * 2) / (big * 1.04 + (p.art === 'tray' ? 24 : 0)), lay.clientHeight / (big * ratio) * 1.02);
    const used = big * k, origin = Math.max(pad + (p.art === 'tray' ? 24 * k : 0), (lay.clientWidth - used) / 2), at = placeDrawing(p, s.mm, k, origin);
    Object.assign(art.style, { width: at.width + 'px', left: at.left + 'px', top: (lay.clientHeight - at.height) / 2 + 'px' });
    $('#edge').style.left = origin + s.mm * k + 'px'; drawRule($('#rule'), k, origin);
    $('#price').textContent = money(s.price);
    $('#note').textContent = p.note || (p.sizes.length > 1 ? `Drawn at ${s.mm} mm. Choose another size and watch it change against the rule.` : `Drawn at ${s.mm} mm against the rule.`);
    $('#specs').innerHTML = [['Size', s.label], ['Material', MATERIALS[p.material]], ...p.specs].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
  }
  const setQty = v => { qty.value = Math.max(1, Math.min(99, v || 1)); $('[data-q="-1"]', root).disabled = +qty.value === 1; };
  root.addEventListener('change', e => { if (e.target.name === 'size') { size = +e.target.value; draw(); } if (e.target === qty) setQty(parseInt(qty.value, 10)); });
  root.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) setQty(+qty.value + +b.dataset.q); });
  $('#buy').addEventListener('submit', e => { e.preventDefault(); setQty(parseInt(qty.value, 10)); cart.add(p.id, size, +qty.value); openCart(); say(`${qty.value} × ${p.name} added`); setQty(1); });
  setQty(1); onResize(() => { draw(); fill($('#related')); });
}
