/* The offer under the plans: share anonymous insights, pay less. A light switch; it turns itself on once so that it is understood without a click, then whoever uses it decides. How big the reward is has not been decided, so it is not said. */
{
  const WAIT = 900, root = document.querySelector('.share12'), flip = root.querySelector('.flip10'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let timer = 0, used = false;
  const set = on => { clearTimeout(timer); timer = 0; flip.setAttribute('aria-checked', on); root.classList.toggle('on12', on); };
  flip.addEventListener('click', () => { used = true; set(flip.getAttribute('aria-checked') !== 'true'); });
  if (calm) set(true); else { new IntersectionObserver(e => { if (!used && !timer && e.at(-1).isIntersecting) timer = setTimeout(() => set(true), WAIT); }, { threshold: .9 }).observe(root); new IntersectionObserver(e => { if (!used && !e.at(-1).isIntersecting) set(false); }).observe(root); }
}
