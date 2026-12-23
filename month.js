/* What a month takes: four sliders, the cheapest plan that fits, and how much of that plan would be used. Prices and allowances are the ones on the cards above; 100 more tasks cost $5 on any paid plan. */
{
  const PLANS = [{ name: 'Free', m: 0, y: 0, tasks: 25, brands: 1, read: true }, { name: 'Solo', m: 29, y: 23, tasks: 600, brands: 1 }, { name: 'Studio', m: 99, y: 79, tasks: 2500, brands: 5 }, { name: 'Agency', m: 299, y: 239, tasks: 10000, brands: 25 }];
  const root = document.querySelector('.month'), $ = s => root.querySelector(s), ins = [...root.querySelectorAll('input')], outs = [...root.querySelectorAll('output')], name = $('.fit8 h3'), price = $('.price8 b'), per = $('.price8 span'), used = $('.left8 b'), rest = $('.left8 span'), go = $('.fit8 .btn'), cards = document.querySelector('.plans'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, n = v => Math.round(v).toLocaleString('en-US');
  const goal = { cost: 0, tasks: 0 }, seen = { cost: 0, tasks: 0 }; let id = 0, last = 0, plan = null, first = true;
  function work() {
    const [brands, reports, ads, moves] = ins.map(i => +i.value), month = [0, reports * 30, ads * 52 / 12, moves * 52 / 12].map(v => v * brands), tasks = Math.round(month[1] + month[2] + month[3]), key = cards.classList.contains('year') ? 'y' : 'm';
    ins.forEach((i, k) => { outs[k].textContent = i.value; i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min)); });
    const cost = p => p[key] + (p.read ? 0 : Math.ceil(Math.max(0, tasks - p.tasks) / 100) * 5), fits = PLANS.filter(p => p.brands >= brands && (!p.read || !ads && !moves && tasks <= p.tasks)); plan = fits.reduce((a, b) => cost(b) < cost(a) ? b : a);
    const extra = Math.ceil(Math.max(0, tasks - plan.tasks) / 100) * 100; if (name.textContent !== plan.name) { name.textContent = plan.name; if (!first && !calm) name.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 500, easing: 'cubic-bezier(.2, .7, .2, 1)' }); }
    for (const e of root.querySelectorAll('.knobs em')) e.textContent = brands > 1 ? ' per brand' : '';
    per.textContent = key === 'y' && plan.m ? 'a month, paid yearly' : 'a month';
    rest.textContent = plan.read ? 'Reads and advises only' : extra ? `$${n(extra / 20)} for ${n(extra)} more` : ''; go.textContent = plan.m ? `Choose ${plan.name}` : 'Start free';
    goal.cost = cost(plan); goal.tasks = tasks; if (first || calm) { Object.assign(seen, goal); first = false; } wake();
  }
  function draw(now) { id = 0; const k = 1 - Math.exp(-Math.min(.05, (now - last) / 1000) / .08); last = now; let moving = false; for (const x in goal) { const d = goal[x] - seen[x]; if (Math.abs(d) < .5) seen[x] = goal[x]; else { seen[x] += d * k; moving = true; } }
    price.textContent = `$${n(seen.cost)}`; used.textContent = `${n(seen.tasks)} of ${n(plan.tasks)} tasks`; if (moving) wake(); }
  const wake = () => { if (!id) { if (!moved(last)) last = performance.now(); id = requestAnimationFrame(draw); } }, moved = t => performance.now() - t < 40;
  ins.forEach(i => i.addEventListener('input', work)); document.querySelector('.bill').addEventListener('click', () => setTimeout(work)); work(); window.adneckMonth = { get plan() { return plan; } };
  // the address under the three steps
  const copy = document.querySelector('.go .addr'), word = copy.querySelector('span'); let t = 0; copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText('https://adneck.com/mcp'); word.textContent = 'Copied'; } catch { word.textContent = 'Select'; } clearTimeout(t); t = setTimeout(() => { word.textContent = 'Copy'; }, 1800); });
}
