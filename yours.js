/* What you type in the first field comes along: the headline of the ring says it, and the last field already has it. Empty again means the old headline. */
{
  const fields = [document.querySelector('#sell-top'), document.querySelector('#sell-end')], h = document.querySelector('.fly h2'), own = [...h.childNodes].map(n => n.cloneNode(true)), LONG = innerWidth < 380 ? 14 : 20;
  const clean = v => { v = v.replace(/\s+/g, ' ').trim().replace(/^(i|we) (sell|make|run|have|offer) /i, '').replace(/[.!?,;]+$/, ''); return /^[A-Z][a-z]/.test(v) ? v[0].toLowerCase() + v.slice(1) : v; };
  const say = () => { const v = clean(fields[0].value); if (v.length < 2 || v.length > LONG) h.replaceChildren(...own.map(n => n.cloneNode(true))); else h.replaceChildren('Ads for ', document.createElement('br'), v + '.'); };
  fields.forEach((f, i) => f.addEventListener('input', () => { fields[1 - i].value = f.value; say(); })); if (fields[0].value || fields[1].value) { fields[0].value = fields[1].value = fields[0].value || fields[1].value; say(); }
}
