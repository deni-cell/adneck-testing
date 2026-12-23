/* "Share what works. Pay less." A light switch: off, the three cards are dark and everything is as usual. On, all three light up at once and show what you get.
   It switches itself on once when the section comes into view, so it is understood without a click. Whoever uses the switch decides from then on. The amounts are the ones of the Studio plan; how big the reward is has not been decided, so it is not said. */
{
  const WAIT = 1300, root = document.querySelector('.share10'), flip = root.querySelector('.flip10'), deal = root.querySelector('.deal11'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let timer = 0, used = false;
  const set = on => { clearTimeout(timer); timer = 0; flip.setAttribute('aria-checked', on); deal.classList.toggle('on11', on); };
  flip.addEventListener('click', () => { used = true; set(flip.getAttribute('aria-checked') !== 'true'); });
  if (calm) set(true); else { new IntersectionObserver(e => { if (!used && !timer && e.at(-1).isIntersecting) timer = setTimeout(() => set(true), WAIT); }, { threshold: .6 }).observe(deal); new IntersectionObserver(e => { if (!used && !e.at(-1).isIntersecting) set(false); }).observe(root); }
}
