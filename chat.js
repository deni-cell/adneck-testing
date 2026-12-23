/* "An ad team you just talk to": one conversation, from top to bottom, in three steps on the left.
   It has four parts that always come in the same order. 0: Adneck shows three ads. 1: they are approved, and Adneck asks if anything should change. 2: the answer is sent, one ad changes. 3: two weeks later Adneck reports what each ad brought in.
   Only a click moves it on: a button, Send, or a step on the left. There is nothing to type: your answers are already written. Scrolling the page changes nothing. Whoever scrolls on leaves the conversation where it is, and finds it there again.
   The buttons stand right under Adneck's last message, the message bar is always at the bottom. The thread scrolls by itself like in any messenger: it follows the newest message until somebody scrolls up, then it stays where they are, and a round button over the bar leads back down.
   All its time comes from one clock, which only runs while the chat is on the screen. So nothing happens while nobody looks.
   This file knows the conversation. reel.js flies the first three ads in and draws the dots new ads come out of.
   With reduced motion, or without WebGL 2, everything works the same, without movement. */
const CHAT = {
  step: [0, 1, 1, 2],                                             // the step on the left each part belongs to
  send: { 1: 'Put Tuesday on the egg one.', 2: 'Perfect, run them.' }, // your next answer, in the parts that wait for one
  letter: 30,                                                     // milliseconds for one letter
  slide: 9,                                                       // how quickly the thread moves to its place
};
(() => {
  const box = document.querySelector('.jobs'), $ = (s, e = box) => e.querySelector(s), $$ = (s, e = box) => [...e.querySelectorAll(s)];
  const view = $('.feed'), log = $('.log'), wrap = $('.thread8'), thumb = $('.thumb8'), down = $('.down8'), acts = $('.acts8'), dock = $('.dock'), draft = $('.draft'), words = $('.draft p'), send = $('.send'), note = $('.said'), steps = $$('.trio button'), b = Object.fromEntries($$('[data-b]').map(e => [e.dataset.b, e])), first = b['m-0'], report = b['m-3'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let part = 0, second = false, /* the second three ads were asked for */ ready = true, items = [], quiet = false, line = [], clock = 0, awake = true, stage = null, home = false, peek = null, y = 0, speed = 0, mine = 0, /* where this file has put the thread */ loose = false, /* somebody scrolls it themselves */ quietly = 0, away = 1, counting = 0, typing = null, raf = 0, last = 0;

  /* words come in one after another */
  const split = e => { let n = 0; const walk = node => { for (const c of [...node.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const w of c.data.split(/(\s+)/)) if (/\S/.test(w)) { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', n++); s.textContent = w; f.append(s); } else if (w) f.append(' '); c.replaceWith(f); } else walk(c); }; walk(e); };
  $$('.say-it').forEach(split);

  /* ---------- the order of things: every part is a short list of moments. flush() does all that are left at once ---------- */
  const run = (ms, f) => { if (quiet || calm.matches) { f(); return; } line.push({ at: clock + ms, f }); go(); };
  const flush = () => { const l = line.sort((p, q) => p.at - q.at), was = quiet; line = []; quiet = true; for (const it of l) it.f(); quiet = was; busy(); };
  const busy = () => { box.classList.toggle('busy', line.length > 0 && !!$('.thinking')); };

  /* ---------- the thread: the newest message is always at the bottom. home: it is at its beginning, where the first three ads arrive and leave ---------- */
  const lowest = () => Math.min(0, view.clientHeight - log.offsetHeight), aim = () => home ? 0 : peek === null ? lowest() : Math.max(lowest(), Math.min(0, 22 - peek.offsetTop));
  function put() { const now = Math.max(0, -y * away), whole = Math.round(now); view.scrollTop = whole; mine = view.scrollTop; log.style.transform = whole === now ? '' : `translateY(${(whole - now).toFixed(2)}px)`; edges(); } // whole pixels by scrolling, the rest by moving, so it glides
  function edges() { const s = view.scrollTop, all = view.scrollHeight - view.clientHeight; wrap.classList.toggle('above', s > 4); wrap.classList.toggle('below', s < all - 4); wrap.classList.toggle('far', ready && !home && (loose || peek !== null) && s < all - 48); if (s > all - 48) wrap.classList.remove('news'); down.tabIndex = wrap.classList.contains('far') ? 0 : -1; if (all > 0) { const h = Math.max(32, view.clientHeight * view.clientHeight / view.scrollHeight); thumb.style.height = h + 'px'; thumb.style.transform = `translateY(${(s / all * (view.clientHeight - h - 16)).toFixed(1)}px)`; } }
  function let_go() { if (home || !ready) return; loose = true; speed = 0; log.style.transform = ''; }
  function scrolled() { // not by this file: somebody reads back
    if (Math.abs(view.scrollTop - mine) < 1.5) return; mine = view.scrollTop; y = -mine; speed = 0; log.style.transform = ''; peek = null; loose = mine < view.scrollHeight - view.clientHeight - 6; edges(); mark(); wrap.classList.add('moves'); clearTimeout(quietly); quietly = setTimeout(() => wrap.classList.remove('moves'), 900); }
  function latest() { loose = false; peek = null; mark(); moved(); }
  view.addEventListener('scroll', scrolled, { passive: true }); view.addEventListener('wheel', e => { if (e.deltaY < 0 && view.scrollTop > 0) let_go(); }, { passive: true }); view.addEventListener('touchstart', let_go, { passive: true }); const lifted = () => { if (mine >= view.scrollHeight - view.clientHeight - 6) loose = false; }; view.addEventListener('touchend', lifted, { passive: true }); view.addEventListener('touchcancel', () => setTimeout(lifted, 400), { passive: true }); // cancel: the finger scrolls the page or the thread from here on
  down.addEventListener('click', latest);
  function tick(dt) {
    const r = view.getBoundingClientRect(); awake = r.bottom > innerHeight * .16 && r.top < innerHeight * .84; // enough of it is on the screen
    if (awake) { clock += dt * 1000; for (;;) { const i = line.reduce((m, it, k) => it.at <= clock && (m < 0 || it.at < line[m].at) ? k : m, -1); if (i < 0) break; line.splice(i, 1)[0].f(); busy(); } }
    if (typing && awake) { const n = Math.max(0, Math.min(typing.text.length, Math.floor((clock - typing.at) / CHAT.letter))); if (n !== typing.n) words.textContent = typing.text.slice(0, typing.n = n); if (n >= typing.text.length) { typing = null; draft.classList.add('ready'); } }
    if (loose && !home) return line.length || typing; const to = aim(); if (awake || home) { const w = CHAT.slide; speed += ((to - y) * w * w - 2 * w * speed) * dt; y += speed * dt; if (Math.abs(to - y) < .3 && Math.abs(speed) < 4) { y = to; speed = 0; } } put();
    return y !== to || line.length || typing;
  }
  function go() { if (stage || raf || calm.matches) return; last = performance.now(); const f = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; if (tick(dt)) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); } // reel.js drives the clock. Without it the chat does so itself
  function jump() { y = aim(); speed = 0; put(); }
  const moved = () => { if (loose && !home) { edges(); return; } if (quiet || calm.matches) jump(); else go(); };
  function add(e, thinking = false) { const soft = !quiet && !calm.matches; e.classList.remove('off'); e.classList.toggle('in', soft); e.classList.toggle('thinking', thinking && soft); log.append(e); items.push({ e, part }); if (loose) wrap.classList.add('news'); moved(); }
  function take(e) { e.classList.remove('in', 'thinking'); e.classList.add('off'); for (const s of $$('.slot', e)) { s.classList.remove('down', 'lit'); stage?.drop(s); } }
  function say(e) { e.classList.remove('thinking'); moved(); const t = $('.say-it', e); if (t) note.textContent = t.textContent; if (!quiet) point(e); }
  function fresh(e, wait) { $$('.slot', e).forEach((s, i) => { if (stage && !quiet) stage.reveal(s, s.dataset.ad, +s.dataset.place, (wait + i * 170) / 1000); else s.classList.add('down'); }); } // new ads come out of the dots
  function point(e) { if (calm.matches) return; const s = $$('.slot', e); for (const m of $$('[data-on]', e)) { const at = 200 + 24 * m.querySelector('.w').style.getPropertyValue('--i'), i = +m.dataset.on; setTimeout(() => s[i].classList.add('lit'), at); setTimeout(() => s[i].classList.remove('lit'), at + 900); } } // each ad lights up for a moment when it is mentioned
  for (const m of $$('[data-on]')) { const s = $$('.slot', m.closest('.msg'))[m.dataset.on]; m.addEventListener('pointerenter', () => s.classList.add('lit')); m.addEventListener('pointerleave', () => s.classList.remove('lit')); }

  /* ---------- your next answer ---------- */
  let keys = false; // the last answer was given with the keyboard, so the next button takes the focus
  function answer(now) { // both, yes, end: buttons under the last message. draft: the next message in the bar. Nothing: Adneck is busy
    const pick = now && now !== 'draft'; dock.dataset.now = now; acts.dataset.now = now; acts.inert = dock.inert = !ready; $('.duo.choose').classList.toggle('ready', !!now && ready); typing = null; draft.classList.remove('ready'); send.disabled = now !== 'draft';
    acts.classList.toggle('off', !pick); acts.classList.toggle('in', !!pick && !quiet && !calm.matches); if (pick) log.append(acts); moved();
    if (now === 'draft') { const t = CHAT.send[part]; send.setAttribute('aria-label', `Send: ${t}`); if (quiet || calm.matches) { words.textContent = t; draft.classList.add('ready'); } else { words.textContent = ''; typing = { text: t, at: clock + 250, n: 0 }; go(); } } else { words.textContent = ''; send.setAttribute('aria-label', 'Send'); }
    if (keys && now && !quiet) { keys = false; $(now === 'draft' ? '.send' : now === 'end' ? '.redo' : '.yes').focus({ preventScroll: true }); }
  }
  for (const e of [dock, acts]) e.addEventListener('click', e => { keys = e.detail === 0; }, true);

  /* ---------- the parts ---------- */
  const PARTS = {
    1() { answer(''); add(b['q-1']); run(550, () => add(b['m-1'], true)); run(1500, () => say(b['m-1'])); run(2000, () => answer('draft')); },
    2() { answer(''); add(b['q-2']); run(550, () => { add(b['m-2'], true); fresh(b['m-2'], 250); }); run(2000, () => say(b['m-2'])); run(2900, () => answer('draft')); },
    3() { answer(''); add(b['q-3']); run(800, () => add(b['day'])); run(1300, () => add(b['q-4'])); run(1850, () => add(report, true)); run(3000, () => { say(report); count(); }); run(5200, () => answer('end')); },
  };
  function play(n) { peek = null; loose = false; const was = quiet; while (part < n) { flush(); part++; quiet = was || part < n; PARTS[part](); quiet = was; } busy(); mark(); }
  function others() { if (second) return; second = true; loose = false; peek = null; names(); answer(''); add(b['q-r']); run(550, () => { add(b['m-r'], true); fresh(b['m-r'], 250); }); run(2200, () => say(b['m-r'])); run(2900, () => answer('yes')); busy(); }
  function again() { flush(); cancelAnimationFrame(counting); while (items.length) take(items.pop().e); part = 0; second = false; peek = null; loose = false; names(); show(0); mark(); if (stage) stage.again(); else { answer('both'); show(1); jump(); } } // from the beginning, with the first three
  const idle = () => ready && !line.length;
  $('.more').addEventListener('click', () => { if (idle() && part === 0) others(); }); $('.yes').addEventListener('click', () => { if (idle() && part === 0) play(1); }); $('.redo').addEventListener('click', () => { if (idle()) again(); });
  draft.addEventListener('click', () => { if (!idle()) return; if (CHAT.send[part]) play(part + 1); else { latest(); acts.classList.remove('look'); void acts.offsetWidth; acts.classList.add('look'); } }); // nothing to send yet: the buttons say so
  steps.forEach((x, i) => x.addEventListener('click', () => { if (!ready) return; const n = [0, 1, 3][i]; if (n > part) play(n); else { const at = [first, b['q-1'], b['q-3']][i]; loose = false; peek = i === CHAT.step[part] ? null : at; mark(); moved(); } })); // a later step plays on, an earlier one only goes back to look
  function names() { for (const e of $$('[data-second]')) { e.dataset.first ??= e.dataset.ad || e.textContent; const v = second ? e.dataset.second : e.dataset.first; if (e.dataset.ad) { e.dataset.ad = v; const m = e.tagName === 'IMG' ? e : $('img', e); m.src = `assets/ads/${v}.webp`; } else e.textContent = v; } } // the later parts are about the ads that were approved

  /* ---------- the report counts up ---------- */
  const nums = $$('[data-n]', report), show = p => { for (const e of nums) { const n = e.dataset.n, d = (n.split('.')[1] || '').length; e.textContent = (e.dataset.pre || '') + (n * p).toFixed(d); } report.style.setProperty('--g', p); };
  function count() { cancelAnimationFrame(counting); if (quiet || calm.matches) { show(1); return; } const t0 = performance.now(), f = now => { const p = Math.min(1, Math.max(0, now - t0 - 250) / 1500), e = 1 - (1 - p) ** 3; show(p < 1 ? e : 1); if (p < 1) counting = requestAnimationFrame(f); }; show(0); counting = requestAnimationFrame(f); }

  /* ---------- the steps ---------- */
  function mark() { const now = CHAT.step[part], at = e => !e.classList.contains('off') && e.offsetTop < view.scrollTop + view.clientHeight * .72, s = peek !== null ? (peek === first ? 0 : 1) : !loose ? now : at(b['q-3']) ? 2 : at(b['q-1']) ? 1 : 0; steps.forEach((x, i) => { const l = x.parentElement; l.classList.toggle('on', i === s); l.classList.toggle('done', i !== s && i <= now); i === s ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); }); }

  /* ---------- sizes: high enough for the longest message ---------- */
  function measure() { view.style.height = ''; const c = getComputedStyle(log), pad = parseFloat(c.paddingTop) + parseFloat(c.paddingBottom), more = acts.offsetHeight + parseFloat(getComputedStyle(acts).marginTop), was = [first, report].map(e => e.classList.contains('thinking')); first.classList.remove('thinking'); report.classList.remove('thinking'); const least = first.offsetHeight + more + pad, all = report.offsetHeight + more + pad; first.classList.toggle('thinking', was[0]); report.classList.toggle('thinking', was[1]); const need = Math.max(least, Math.min(all, innerHeight - (innerWidth > 900 ? 230 : 340))); if (need > view.clientHeight) view.style.height = Math.ceil(need) + 'px'; if (loose) edges(); else jump(); }
  let W = 0; new ResizeObserver(() => { if (log.offsetWidth === W) return; W = log.offsetWidth; requestAnimationFrame(measure); }).observe(log); addEventListener('resize', () => requestAnimationFrame(measure));

  /* ---------- what reel.js needs ---------- */
  const pics = {};
  window.adneckChat = { CHAT, later: [['shirt', 0], ['soy', 1], ['table', 2], ['egg-tue', 1], ['soy-tue', 1]], picture: n => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = `assets/ads/${n}.webp`; } return pics[n]; },
    get part() { return part; }, get begun() { return part > 0 || second; }, get busy() { return line.length > 0; }, get ready() { return ready; }, get awake() { return awake; }, get y() { return y; }, get loose() { return loose; }, view, tick,
    link(s) { stage = s; }, // reel.js draws the ads from now on
    hide() { ready = false; loose = false; acts.inert = dock.inert = true; $('.duo.choose').classList.remove('ready'); if (part === 0 && !second) { first.classList.add('thinking'); answer(''); } }, // the first three ads are hidden again. What was said since then stays
    arrive(v) { if (v > .5) first.classList.remove('thinking'); if (v >= 1 && !ready) { ready = true; if (part === 0 && !second && !line.length) { answer('both'); point(first); } else { acts.inert = dock.inert = false; $('.duo.choose').classList.add('ready'); } edges(); } }, // v: how much of the first three ads can be seen
    place(isHome, k) { if (isHome && !home) { peek = null; loose = false; mark(); } if (home !== isHome) view.classList.toggle('held', isHome); home = isHome; away = k; }, // k goes to 0 as the ads leave: the beginning of the thread is then in view, whatever happens
  };
  names(); mark(); answer('both'); show(1); measure(); document.fonts?.ready.then(measure);
})();
