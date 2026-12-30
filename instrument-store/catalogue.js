/* Search, filters and sorting. The state lives in the address bar, so a filtered view can be shared. */
const form = $('#filters'), q = $('#q'), sort = $('#sort'), goods = $('#goods');
const params = new URLSearchParams(location.search);
const tick = (set, name, key, label) => `<label class="check"><input type="checkbox" name="${name}" value="${key}" ${set.includes(key) ? 'checked' : ''}><span>${label}</span><span class="n num" data-n="${name}:${key}"></span></label>`;
$('#f-cat').insertAdjacentHTML('beforeend', Object.entries(CATEGORIES).map(([k, v]) => tick(params.getAll('category'), 'category', k, v)).join(''));
$('#f-mat').insertAdjacentHTML('beforeend', Object.entries(MATERIALS).map(([k, v]) => tick(params.getAll('material'), 'material', k, v)).join(''));
q.value = params.get('q') || '';
if ([...sort.options].some(o => o.value === params.get('sort'))) sort.value = params.get('sort');

const picked = n => $$(`[name=${n}]:checked`, form).map(i => i.value);
const haystack = p => [p.name, p.line, p.text, CATEGORIES[p.category], MATERIALS[p.material], ...p.sizes.map(s => s.label), ...p.specs.flat()].join(' ').toLowerCase();
const matches = p => q.value.trim().toLowerCase().split(/\s+/).every(w => haystack(p).includes(w.length > 4 ? w.replace(/s$/, '') : w));
const inSet = (p, cat, mat) => (!cat.length || cat.includes(p.category)) && (!mat.length || mat.includes(p.material));
const ORDER = {
  set: () => 0, name: (a, b) => a.name.localeCompare(b.name), low: (a, b) => shownPrice(a) - shownPrice(b),
  high: (a, b) => shownPrice(b) - shownPrice(a), short: (a, b) => a.sizes[a.start].mm - b.sizes[b.start].mm
};
function render() {
  const cat = picked('category'), mat = picked('material'), found = PRODUCTS.filter(matches);
  const list = found.filter(p => inSet(p, cat, mat)).sort(ORDER[sort.value]);
  $$('[data-n]').forEach(e => { const [n, k] = e.dataset.n.split(':'); e.textContent = found.filter(p => p[n] === k && (n === 'category' ? inSet(p, [], mat) : inSet(p, cat, []))).length; });
  $('#count').textContent = list.length === PRODUCTS.length ? 'All 12 instruments' : `${list.length} of ${PRODUCTS.length} instruments`;
  $('#clear').hidden = !(cat.length || mat.length || q.value.trim());
  if (list.length) {
    goods.style.gridTemplateColumns = '';
    goods.innerHTML = list.map(productCell).join('');
    fill(goods);
  } else {
    goods.style.gridTemplateColumns = '1fr';
    const words = q.value.trim();
    goods.innerHTML = `<div class="cell cloth empty"><svg class="slot" viewBox="0 0 210 60" aria-hidden="true"><path d="M8 26c20-6 34-5 46 1l84-6c4-14 40-16 42 0 2 12-26 16-38 6M8 34c20 6 34 5 46-1l84 6c4 14 40 16 42 0 2-12-26-16-38-6" fill="none" stroke="#cfe0d9" stroke-width="1.2" stroke-dasharray="4 3"/></svg><h2>This compartment is empty</h2><p>${words ? `Nothing matches “${esc(words)}”${cat.length || mat.length ? ' with these filters' : ''}. Try a shorter word, such as “forceps”.` : 'No instrument is in that category and that material. Untick one of them.'}</p><div>${cat.length || mat.length ? '<button type="button" class="btn steel" data-clear="filters">Clear filters</button>' : ''}${words ? '<button type="button" class="btn steel" data-clear="q">Clear search</button>' : ''}</div></div>`;
  }
  const u = new URLSearchParams(); if (q.value.trim()) u.set('q', q.value.trim());
  cat.forEach(c => u.append('category', c)); mat.forEach(m => u.append('material', m)); if (sort.value !== 'set') u.set('sort', sort.value);
  history.replaceState(null, '', u.size ? '?' + u : location.pathname);
}
function clear(what) {
  if (what !== 'q') $$('input[type=checkbox]', form).forEach(i => { i.checked = false; });
  if (what !== 'filters') q.value = '';
  render(); q.focus();
}
form.addEventListener('submit', e => { e.preventDefault(); render(); });
form.addEventListener('change', render); q.addEventListener('input', render); sort.addEventListener('change', render);
$('#clear').addEventListener('click', () => clear('all'));
goods.addEventListener('click', e => { const b = e.target.closest('[data-clear]'); if (b) clear(b.dataset.clear); });
render(); onResize(() => fill(goods));
$('#toggle').addEventListener('click', e => { const on = form.classList.toggle('show'); e.target.setAttribute('aria-expanded', on); e.target.textContent = on ? 'Hide filters' : 'Show filters'; });
