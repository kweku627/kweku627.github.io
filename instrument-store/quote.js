/* Bulk quote demo. Lines start from the tray, or from the instrument you came from. */
const qf = $('#qf'), lines = $('#lines'); let made = 0;
const options = PRODUCTS.map(p => `<optgroup label="${p.name}">${p.sizes.map((s, i) => `<option value="${p.id}|${i}">${p.name}, ${s.label}</option>`).join('')}</optgroup>`).join('');
function addLine(value = '', qty = 10) {
  const n = ++made, d = document.createElement('div'); d.className = 'ln';
  d.innerHTML = `<div class="field"><label class="sr" for="p${n}">Instrument</label><select id="p${n}" required data-msg="Choose an instrument"><option value="">Choose an instrument</option>${options}</select><p class="err" role="alert"></p></div><div class="field"><label class="sr" for="n${n}">Quantity</label><input id="n${n}" type="number" min="1" max="9999" value="${qty}" required data-msg="Enter a number"><p class="err" role="alert"></p></div><button type="button" class="x" aria-label="Remove this line">${X}</button>`;
  $('select', d).value = value; lines.append(d); buttons(); return d;
}
const buttons = () => $$('.x', lines).forEach(b => { b.style.visibility = lines.children.length > 1 ? '' : 'hidden'; });
const want = byId(new URLSearchParams(location.search).get('item'));
if (want) addLine(`${want.id}|${want.start}`); else if (cart.lines.length) cart.lines.forEach(l => addLine(`${l.id}|${l.size}`, l.qty)); else addLine();
const today = new Date(); qf.by.min = new Date(today - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$('#more').addEventListener('click', () => $('select', addLine()).focus());
lines.addEventListener('click', e => { const b = e.target.closest('.x'); if (b) { b.parentElement.remove(); buttons(); $('#more').focus(); } });
liveValidation(qf);
qf.addEventListener('submit', e => {
  e.preventDefault();
  $$('input[type=number]', lines).forEach(i => { if (!(i.value >= 1)) i.value = ''; else i.value = Math.floor(i.value); });
  if (!checkForm(qf)) return;
  const by = qf.by.value; if (by && by < qf.by.min) { $('.err', qf.by.closest('.field')).textContent = 'Choose today or a later date'; qf.by.setAttribute('aria-invalid', 'true'); qf.by.focus(); return; }
  const list = $$('.ln', lines).map(l => `${esc($('input', l).value)} × ${esc($('select', l).selectedOptions[0].textContent)}`);
  $('#quote').innerHTML = `<div class="done"><div class="tray"><div class="in"><div class="cell cloth" role="status" tabindex="-1" id="done"><h1>Demo only, your request was not sent</h1><p>The form is complete and everything checked out. On a live site this list would now reach the sales team. Here it goes nowhere.</p><dl><dt>Facility</dt><dd>${esc(qf.org.value.trim())}</dd><dt>Instruments</dt><dd>${list.join('<br>')}</dd>${by ? `<dt>Needed by</dt><dd>${new Date(by + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>` : ''}</dl><a class="btn steel" href="catalogue.html">Back to the catalogue</a></div></div></div></div>`;
  scrollTo(0, 0); $('#done').focus();
});
