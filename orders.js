/* "Your ads claim 55 sales. You made 38." One dot for each sale. Meta (31) and Google (24) both claim the same orders, so 17 of the dots are there twice: in the shop they drop out and the number comes down to the real one.
   It plays when the section comes into view, and again when somebody comes back. The example is the one on adneck.com/for/shopify. */
{
  const SAID = 55, REAL = 38, T = { wait: 600, count: 1100 };
  const root = document.querySelector('.kept'), real = root.querySelector('.real7 b'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let timer = 0, id = 0;
  root.querySelectorAll('.dots7').forEach((box, side) => { for (let i = 0; i < SAID; i++) { const u = document.createElement('u'); if (side && i >= REAL) { u.className = 'twice'; u.style.setProperty('--i', SAID - 1 - i); u.style.setProperty('--x', (i * 37 % 41 - 20) + 'px'); } box.append(u); } });
  function play() { if (timer) return; timer = setTimeout(() => { root.classList.add('told'); const t0 = performance.now(), f = now => { const p = Math.min(1, Math.max(0, (now - t0) / T.count)); real.textContent = Math.round(SAID + (REAL - SAID) * (1 - (1 - p) ** 2)); if (p < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); }, T.wait); }
  function reset() { clearTimeout(timer); cancelAnimationFrame(id); timer = 0; root.classList.remove('told'); real.textContent = SAID; }
  if (calm) root.classList.add('told'); else { new IntersectionObserver(e => { if (e.at(-1).isIntersecting) play(); }, { threshold: .7 }).observe(root.querySelector('.count7')); new IntersectionObserver(e => { if (!e.at(-1).isIntersecting) reset(); }).observe(root); }
}
