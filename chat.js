/* "An ad team you just talk to": one conversation, from top to bottom, in three steps on the left.
   It has four parts that always come in the same order. 0: Adneck shows three ads. 1: they are approved, and Adneck asks if anything should change. 2: the message in the box is sent, one ad changes. 3: two weeks later Adneck reports what each ad brought in.
   There is one way forward at any moment: a button, the message in the box, a step on the left, or scrolling. Whichever is used, the same next part is added at the bottom. Scrolling back up takes parts away again.
   While Adneck is writing, buttons and box wait. Anything else somebody types gets a short answer and changes nothing.
   This file knows the conversation. reel.js flies the first three ads in, draws the dots new ads come out of, and says how far the page has been scrolled.
   With reduced motion, or without WebGL 2, everything works the same, without movement. */
const CHAT = {
  parts: [0, .85, 1.35, 1.8], stops: [.3, 1, 1.5, 2.1], // in screens of scroll: where each part begins, and where a click on a button or a step scrolls to
  step: [0, 1, 1, 2],                                   // the step on the left each part belongs to
  filled: [.5, .35, .85, 1],                            // how much of its bar is filled at least
  letter: 34,                                           // milliseconds for one letter in the box
  ask: 'Put Tuesday on the egg one.', knows: /tues/i,   // the message in the box, and what counts as that message when somebody types it
  link: '<a href="https://adneck.com/start.html">Sign up</a>',
  lost: ['I’ve read that three times. Either it’s brilliant or there’s a cat on your keyboard. {link} and we’ll find out.', 'Still nothing. {link} and give me another shot. I’m better with real ads.'],
  other: ['I’m only the demo, so I know exactly one ramen bar. {link} and ask me about yours.', 'Also beyond the demo, but I like that you’re persistent. {link} and I’ll answer properly.', 'That was my last clever reply. The real me has more. {link} and see.'],
};
(() => {
  const box = document.querySelector('.jobs'), $ = (s, e = box) => e.querySelector(s), $$ = (s, e = box) => [...e.querySelectorAll(s)];
  const view = $('.feed'), log = $('.log'), bar = $('.acts'), field = $('.write input'), form = $('.write'), note = $('.said'), steps = $$('.trio button'), b = Object.fromEntries($$('[data-b]').map(e => [e.dataset.b, e])), first = b['m-0'], report = b['m-3'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), live = () => box.classList.contains('wait');
  let part = 0, second = false, /* the second three ads were asked for */ ready = true, items = [], quiet = false, line = [], open = true, typing = 0, stage = null, near = 0, peak = 0, jokes = [0, 0], counting = 0, TH = 0, BAR = 0;

  /* words come in one after another */
  const split = e => { let n = 0; const walk = node => { for (const c of [...node.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const w of c.data.split(/(\s+)/)) if (/\S/.test(w)) { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', n++); s.textContent = w; f.append(s); } else if (w) f.append(' '); c.replaceWith(f); } else walk(c); }; walk(e); };
  $$('.say-it').forEach(split);

  /* ---------- the order of things: every part is a short list of moments. flush() does all that are left at once ---------- */
  const run = (ms, f) => { if (quiet || calm.matches) { f(); return; } const it = { at: performance.now() + ms, f }; it.id = setTimeout(() => { line.splice(line.indexOf(it), 1); f(); busy(); }, ms); line.push(it); };
  const flush = () => { const l = line.sort((x, y) => x.at - y.at), was = quiet; line = []; quiet = true; for (const it of l) { clearTimeout(it.id); it.f(); } quiet = was; busy(); };
  const busy = () => { const on = line.length > 0; box.classList.toggle('busy', on); for (const x of $$('button', bar)) x.setAttribute('aria-disabled', on); };

  /* ---------- the thread ---------- */
  function lay() { const y = (open ? TH : TH + BAR) - log.offsetHeight; if (!TH) return; view.style.height = (open ? TH : TH + BAR) + 'px'; log.style.transform = `translateY(${y}px)`; view.classList.toggle('cut', y < -1); }
  function add(e, thinking = false) { e.classList.remove('off'); e.classList.toggle('in', !quiet && !calm.matches); e.classList.toggle('thinking', thinking && !quiet && !calm.matches); log.append(e); items.push({ e, part }); lay(); }
  function take(e) { e.classList.remove('in', 'thinking'); if (e.dataset.b) e.classList.add('off'); else e.remove(); for (const s of $$('.slot', e)) { s.classList.remove('down', 'lit'); stage?.drop(s); } }
  function say(e) { e.classList.remove('thinking'); lay(); const t = $('.say-it', e); if (t) note.textContent = t.textContent; if (!quiet) point(e); }
  function fresh(e, wait) { $$('.slot', e).forEach((s, i) => { if (stage && !quiet) stage.reveal(s, s.dataset.ad, +s.dataset.place, (wait + i * 170) / 1000); else s.classList.add('down'); }); } // new ads come out of the dots
  function point(e) { if (calm.matches) return; const s = $$('.slot', e); for (const m of $$('[data-on]', e)) { const at = 200 + 26 * m.querySelector('.w').style.getPropertyValue('--i'), i = +m.dataset.on; setTimeout(() => s[i].classList.add('lit'), at); setTimeout(() => s[i].classList.remove('lit'), at + 900); } } // each ad lights up for a moment when it is mentioned
  for (const m of $$('[data-on]')) { const s = $$('.slot', m.closest('.msg'))[m.dataset.on]; m.addEventListener('pointerenter', () => s.classList.add('lit')); m.addEventListener('pointerleave', () => s.classList.remove('lit')); }
  function buttons(now, isOpen = true) { bar.dataset.now = now; bar.inert = !now; open = isOpen; bar.classList.toggle('shut', !open); lay(); }

  /* ---------- the parts ---------- */
  const PARTS = {
    1() { buttons('', false); add(b['q-1']); run(500, () => add(b['m-1'], true)); run(1350, () => say(b['m-1'])); run(1900, () => { if (part === 1) type(); }); },
    2() { empty(); add(b['q-2']); run(500, () => { add(b['m-2'], true); fresh(b['m-2'], 250); }); run(1900, () => say(b['m-2'])); run(2600, () => buttons('run')); },
    3() { buttons('', false); empty(); add(b['q-3']); run(650, () => add(b['day'])); run(1050, () => add(b['q-4'])); run(1550, () => add(report, true)); run(2650, () => { say(report); count(); }); },
  };
  function play(n) { const was = quiet; while (part < n) { flush(); part++; quiet = was || part < n; PARTS[part](); quiet = was; } busy(); mark(); }
  function back(n) { flush(); stop(); while (items.length && items.at(-1).part > n) take(items.pop().e); part = n; if (n !== 1) empty(); buttons(n === 0 ? (second ? 'yes' : 'both') : n === 2 ? 'run' : '', n !== 1); if (n === 1) type(); mark(); }
  function others() { if (second) return; second = true; names(); buttons(''); add(b['q-r']); items.at(-1).r = 1; run(500, () => { add(b['m-r'], true); items.at(-1).r = 1; fresh(b['m-r'], 250); }); run(2100, () => say(b['m-r'])); run(2800, () => buttons('yes')); busy(); }
  function theFirst() { flush(); while (items.length) take(items.pop().e); second = false; names(); buttons('both'); } // back to the first three
  const go = n => { if (n > part) play(n); if (live() && stage) stage.scroll(CHAT.stops[n]); else if (n < part) back(n); };
  $('.more').addEventListener('click', () => { if (ready && !line.length && part === 0) others(); }); $('.yes').addEventListener('click', () => { if (ready && !line.length && part === 0) go(1); }); $('.run').addEventListener('click', () => { if (!line.length && part === 2) go(3); });
  steps.forEach((x, i) => x.addEventListener('click', () => { const n = [0, 1, 3][i]; if (live() && stage) stage.scroll(CHAT.stops[n]); else go(n); }));
  function names() { for (const e of $$('[data-second]')) { e.dataset.first ??= e.dataset.ad || e.textContent; const v = second ? e.dataset.second : e.dataset.first; if (e.dataset.ad) { e.dataset.ad = v; const m = e.tagName === 'IMG' ? e : $('img', e); m.src = `assets/ads/${v}.webp`; } else e.textContent = v; } } // the later parts are about the ads that were approved

  /* ---------- the box ---------- */
  const offer = () => form.classList.toggle('full', !!field.value.trim()), stop = () => { clearInterval(typing); typing = 0; }, empty = () => { stop(); field.value = ''; offer(); };
  function type() { stop(); if (quiet || field === document.activeElement && field.value) return; if (calm.matches) { field.value = CHAT.ask; offer(); return; } let n = 0; typing = setInterval(() => { field.value = CHAT.ask.slice(0, ++n); if (n >= CHAT.ask.length) stop(); offer(); }, CHAT.letter); }
  const nonsense = t => { const w = t.toLowerCase().split(/\s+/).filter(Boolean), odd = x => { const l = x.replace(/[^\p{L}]/gu, ''); if (!l) return true; if (!/^[a-z]+$/.test(l)) return false; return l.length > 2 && !/[aeiouy]/.test(l) || /[^aeiouy]{5}|(.)\1{3}|qwe|asd|sdf|zxc|jkl|hjk|fgh/.test(l) || l.length > 18; }; return w.filter(odd).length * 2 >= w.length; };
  function answer(text) { // whatever it is: one short reply, and the conversation stays where it was
    const k = nonsense(text) ? 0 : 1, list = k ? CHAT.other : CHAT.lost, words = list[Math.min(jokes[k]++, list.length - 1)], q = document.createElement('p'), m = b['m-1'].cloneNode(true); q.className = 'q'; q.textContent = text; delete m.dataset.b; const p = $('.say-it', m); p.innerHTML = words.replace('{link}', CHAT.link); split(p); empty();
    add(q); run(500, () => add(m, true)); run(1500, () => say(m)); if (part === 1) run(3200, () => type()); busy(); }
  form.addEventListener('submit', e => { e.preventDefault(); const t = field.value.trim().slice(0, 90); if (!t || !ready || line.length || typing) return; if (part === 1 && CHAT.knows.test(t)) go(2); else answer(t); });
  field.addEventListener('input', () => { stop(); offer(); }); field.addEventListener('focus', () => { if (typing) { stop(); field.value = CHAT.ask; offer(); } });

  /* ---------- the report counts up ---------- */
  const nums = $$('[data-n]', report), show = p => { for (const e of nums) { const n = e.dataset.n, d = (n.split('.')[1] || '').length; e.textContent = (e.dataset.pre || '') + (n * p).toFixed(d); } report.style.setProperty('--g', p); };
  function count() { cancelAnimationFrame(counting); if (quiet || calm.matches) { show(1); return; } const t0 = performance.now(), f = now => { const p = Math.min(1, Math.max(0, now - t0 - 250) / 1500), e = 1 - (1 - p) ** 3; show(p < 1 ? e : 1); if (p < 1) counting = requestAnimationFrame(f); }; show(0); counting = requestAnimationFrame(f); }

  /* ---------- the steps ---------- */
  function mark() { const s = CHAT.step[part]; steps.forEach((x, i) => { const l = x.parentElement; l.classList.toggle('on', i === s); l.classList.toggle('done', i < s); i === s ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); }); box.dataset.part = part; fill(); }
  function fill() { const s = CHAT.step[part], [a, z] = [[0, .85], [.85, 1.8], [1.8, 2.45]][s]; box.style.setProperty('--p', Math.min(1, Math.max(ready ? CHAT.filled[part] : 0, live() && stage && ready ? (near - a) / (z - a) : 0)).toFixed(3)); }

  /* ---------- sizes: the chat is always as high as its first part, or as the report if that is higher ---------- */
  function measure() { bar.style.transition = 'none'; bar.classList.remove('shut'); BAR = bar.offsetHeight + parseFloat(getComputedStyle(bar).marginTop); bar.classList.toggle('shut', !open); bar.offsetHeight; bar.style.transition = ''; TH = Math.ceil(Math.max(first.offsetHeight, report.offsetHeight - BAR)); view.classList.add('still'); lay(); view.offsetHeight; view.classList.remove('still'); }
  let W = 0, FH = 0; new ResizeObserver(() => { if (log.offsetWidth === W && first.offsetHeight === FH) return; W = log.offsetWidth; FH = first.offsetHeight; requestAnimationFrame(measure); }).observe(first);

  /* ---------- what reel.js needs ---------- */
  const pics = {};
  window.adneckChat = { CHAT, later: [['shirt', 0], ['soy', 1], ['table', 2], ['egg-tue', 1], ['soy-tue', 1]], picture: n => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = `assets/ads/${n}.webp`; } return pics[n]; },
    get part() { return part; }, get busy() { return line.length > 0; }, view,
    link(s) { stage = s; }, // reel.js draws the ads from now on
    reset(end) { flush(); stop(); cancelAnimationFrame(counting); while (items.length) take(items.pop().e); part = 0; second = false; jokes = [0, 0]; peak = 0; near = 0; names(); empty(); ready = !!end; first.classList.toggle('thinking', !end); if (end) { quiet = true; play(3); quiet = false; show(1); } else { show(0); buttons(''); } mark(); },
    arrive(v) { if (part === 0 && v > .55) first.classList.remove('thinking'); if (v >= 1 && !ready) { ready = true; mark(); if (part === 0) { buttons('both'); point(first); } } }, // v: how much of the first three ads can be seen
    scroll(h) { if (!ready) return; near = h; peak = Math.max(peak, h); if (h < -.01 && part === 0 && items.length) theFirst(); let n = 0; for (let i = 1; i < 4; i++) if (h > CHAT.parts[i]) n = i; if (n > part) play(n); else if (n < part && h < peak - .04) { peak = h; back(n); } fill(); }, // only scrolling up takes something away
  };
  names(); mark(); buttons('both'); show(1); measure(); document.fonts?.ready.then(measure);
})();
