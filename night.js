/* The night shift: the page stands still while a clock runs from 22:00 to 07:00 with the scroll. Autopilot does five small things, then the sun comes up in dots and the page is light.
   Everything is written twice, in light and in dark. The sun is one large circle: inside it the dark words show, outside it the light ones, so the clock changes colour exactly where the light is.
   With reduced motion, or without WebGL 2, the night is a simple list. */
{
  const NIGHT = { from: 22 * 60, stops: [ // at which part of the scroll the clock stands still, and at which time
    [.0, .07, 0], [.13, .23, 100], [.29, .39, 195], [.45, .55, 330], [.61, .71, 430], [.84, 1, 540]] };
  const root = document.querySelector('.night'), run = root.querySelector('.run'), hold = root.querySelector('.hold'), canvas = root.querySelector('canvas'), text = root.querySelector('.words2');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, unit = v => v < 0 ? 0 : v > 1 ? 1 : v, soft = p => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
  const dots = calm ? null : DOTS.make(canvas, { cell: 11, uniforms: { sun: [0, 0, 1], dawn: 0, ring: [0, 0, 0, 0], tall: 900 }, scene: `
    vec4 dot(vec2 at) {
      vec2 id = floor(at / cell); float d = length(at - sun.xy) - sun.z, reach = mix(150., tall * .62, dawn);
      float star = rnd(id), on = step(.975, star), twinkle = .5 + .5 * sin(time * (.5 + rnd(id + 7.) * 1.4) + star * 900.); vec3 c = vec3(.78, .765, .74); float s = on * (.12 + .2 * twinkle * rnd(id + 3.));
      s = max(s, .085); c = mix(vec3(.30, .295, .29), c, on); // the sky: a still grid, a few stars
      float r = length(at - ring.xy) - ring.z; float wave = ring.w * exp(-r * r / 2600.); s += wave * .26; c = mix(c, vec3(1., .56, .40), clamp(wave * 1.3, 0., 1.)); // something was done: one ring goes out from the clock
      float out_ = 1. - clamp(d / reach, 0., 1.), glow = pow(out_, 2.6) * dawn; vec3 warm = mix(vec3(.46, .15, .07), KILN, smoothstep(.12, .62, out_)); warm = mix(warm, vec3(1., .61, .41), smoothstep(.72, 1., out_));
      if (d > 0.) { float g = glow * .8; c = mix(c, warm, smoothstep(.02, .12, g)); s = max(s * (1. - g), g); }
      else { float in_ = clamp(-d / (tall * .20), 0., 1.); c = mix(vec3(1., .61, .41), PAPER, smoothstep(0., .8, in_)); s = mix(.8, 1.02, smoothstep(0., .5, in_)); }
      return vec4(c, s); }` });
  if (!dots) root.classList.add('plain'); else {
    const digits = t => { const m = (NIGHT.from + Math.round(t)) % 1440; return String(m / 60 | 0).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
    const dark = text.cloneNode(true); dark.classList.add('ink'); text.classList.add('milk'); text.querySelector('.offer')?.remove(); dark.querySelectorAll('h2').forEach(e => e.setAttribute('role', 'presentation')); text.after(dark);
    const both = [text, dark].map(e => ({ e, nums: [...e.querySelectorAll('.clock i')], says: [...e.querySelectorAll('.says li')], head: e.querySelector('.top2'), list: e.querySelector('.says') })), offer = dark.querySelector('.offer');
    const line = root.querySelector('.hours'), hand = [...root.querySelectorAll('.hours')], N = NIGHT.stops.length; let shown = '', now = -1, ring = 9, p = 0, seenP = 0;
    const place = () => { const r = run.getBoundingClientRect(); p = unit(-r.top / (r.height - innerHeight)); };
    const frame = (t, dt) => {
      place(); seenP += (p - seenP) * (dt ? 1 - Math.exp(-dt / .09) : 1); if (Math.abs(p - seenP) < .0002) seenP = p; const q = seenP, W = hold.clientWidth, H = hold.clientHeight;
      let k = 0; while (k < N - 1 && q >= NIGHT.stops[k + 1][0]) k++; const [, end, at] = NIGHT.stops[k], nx = NIGHT.stops[k + 1], time = nx && q > end ? mix(at, nx[2], soft(unit((q - end) / (nx[0] - end)))) : at;
      const s = digits(time); if (s !== shown) { shown = s; for (const b of both) b.nums.forEach((n, i) => { if (n.textContent !== s[i]) n.textContent = s[i]; }); }
      const say = nx && q > end + (nx[0] - end) * .62 ? k + 1 : k; if (say !== now) { if (now >= 0 && say > now && say < N) ring = 0; now = say; for (const b of both) { b.says.forEach((l, i) => l.classList.toggle('now', i === say)); b.head.classList.toggle('gone', say > 0); } root.dataset.say = say; }
      ring += dt; const g = unit(ring / 1.5);
      const dawn = soft(unit((q - .5) / .3)), rise = unit((q - .70) / .19), up = rise * rise * (3 - 2 * rise), R = Math.max(W * .92, H * .95), y = mix(H * .5 + R + H * .10, H * .5 + R - H * 1.62, up) + (1 - dawn) * H * .25; // the sun: it waits under the edge, then comes all the way up
      const v = dots.values; dots.cell = W < 700 ? 8 : 11; v.sun = [0, y, R]; v.dawn = dawn; v.tall = H; v.ring = [0, 0, 60 + 1.0 * Math.max(W, H) * .62 * (1 - (1 - g) ** 2.2), (1 - g) ** 1.4 * (g > 0 ? 1 : 0)];
      dark.style.clipPath = `circle(${R + H * .045}px at 50% ${H / 2 + y}px)`; for (const h of hand) h.style.setProperty('--p', time / 540); root.classList.toggle('day', rise > .96); offer.classList.toggle('on', q > .885);
      const words = now === N - 1 ? unit((rise - .7) / .2) : 1 - unit(rise / .12); for (const b of both) b.list.style.opacity = words; // while the sun passes behind it, only the clock is there
      text.style.setProperty('--dim', unit(1 - dawn * 4)); dots.draw(t);
    };
    DOTS.loop(root, frame); window.adneckNight = { get p() { return seenP; } };
  }
  const yes = root.querySelector('.ink .offer button, .offer button'); yes?.addEventListener('click', () => { const o = yes.closest('.offer'); o.classList.add('done'); yes.disabled = true; o.querySelector('b').textContent = 'Approved.'; o.querySelector('span').textContent = 'It runs from 11:00.'; });
  // the end of the day: the same sun goes down at the bottom of the light part
  const dusk = document.querySelector('.dusk canvas'), low = DOTS.make(dusk, { cell: 11, uniforms: { tall: 400, wide: 1440 }, scene: `
    vec4 dot(vec2 at) { float R = wide * 2.2, d = length(at - vec2(0., -tall * .5 + tall * .36 - R)) - R, o = 1. - clamp(d / (tall * .66), 0., 1.), g = pow(o, 2.1);
      if (d > 0.) { vec3 c = mix(vec3(.40, .13, .06), KILN, smoothstep(.14, .6, o)); c = mix(c, vec3(1., .61, .41), smoothstep(.74, 1., o)); return vec4(c, g * .82); }
      float i = clamp(-d / (tall * .2), 0., 1.); return vec4(mix(vec3(1., .61, .41), PAPER, smoothstep(0., .8, i)), mix(.82, 1.02, smoothstep(0., .5, i))); }` });
  if (low) { const draw = () => { low.cell = innerWidth < 700 ? 8 : 11; low.values.tall = dusk.clientHeight; low.values.wide = dusk.clientWidth; low.draw(); }; new ResizeObserver(draw).observe(dusk); }
}
