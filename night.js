/* The night shift: the page stands still while a clock runs from 22:00 to 07:00 with the scroll. Autopilot does five small things, then the sun comes up in dots, the page is light, and one ad waits for a yes. The yes goes through the whole page as a ring of dots, and the clock moves on by one minute.
   Everything is written twice, in light and in dark. The sun is one large circle: inside it the dark words show, outside it the light ones, so the clock changes colour exactly where the light is.
   With reduced motion, or without WebGL 2, the night is a simple list. */
{
  const NIGHT = { from: 22 * 60, stops: [ // at which part of the scroll the clock stands still, and at which time
    [.0, .07, 0], [.13, .23, 100], [.29, .39, 195], [.45, .55, 330], [.61, .71, 430], [.84, 1, 540]] };
  const root = document.querySelector('.night'), run = root.querySelector('.run'), hold = root.querySelector('.hold'), canvas = root.querySelector('canvas'), text = root.querySelector('.words2');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, unit = v => v < 0 ? 0 : v > 1 ? 1 : v, soft = p => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
  const dots = calm ? null : DOTS.make(canvas, { cell: 11, uniforms: { sun: [0, 0, 1], dawn: 0, ring: [0, 0, 0, 0], yes: [0, 0, 0, 0], tall: 900 }, scene: `
    vec4 dot(vec2 at) {
      vec2 id = floor(at / cell); float d = length(at - sun.xy) - sun.z, reach = mix(150., tall * .62, dawn);
      float star = rnd(id), on = step(.975, star), twinkle = .5 + .5 * sin(time * (.5 + rnd(id + 7.) * 1.4) + star * 900.); vec3 c = vec3(.78, .765, .74); float s = on * (.12 + .2 * twinkle * rnd(id + 3.));
      s = max(s, .085); c = mix(vec3(.30, .295, .29), c, on); // the sky: a still grid, a few stars
      float r = length(at - ring.xy) - ring.z; float wave = ring.w * exp(-r * r / 2600.); s += wave * .26; c = mix(c, vec3(1., .56, .40), clamp(wave * 1.3, 0., 1.)); // something was done: one ring goes out from the clock
      float out_ = 1. - clamp(d / reach, 0., 1.), glow = pow(out_, 2.6) * dawn; vec3 warm = mix(vec3(.46, .15, .07), KILN, smoothstep(.12, .62, out_)); warm = mix(warm, vec3(1., .61, .41), smoothstep(.72, 1., out_));
      if (d > 0.) { float g = glow * .8; c = mix(c, warm, smoothstep(.02, .12, g)); s = max(s * (1. - g), g); }
      else { float in_ = clamp(-d / (tall * .20), 0., 1.); c = mix(vec3(1., .61, .41), PAPER, smoothstep(0., .8, in_)); s = mix(.8, 1.02, smoothstep(0., .5, in_));
        if (yes.w > 0.) { float a = length(at - yes.xy), r1 = a - yes.z, r2 = a - yes.z * .62, w = yes.w * max(exp(-r1 * r1 / (r1 > 0. ? 1800. : 16000.)), .55 * exp(-r2 * r2 / 5200.)); c = mix(c, mix(vec3(1., .68, .52), KILN, clamp(w * 1.2, 0., 1.)), smoothstep(.05, .09, w)); s = mix(s, .84 * w, step(.05, w)); } } // the yes: an orange ring runs outwards, a second one follows
      return vec4(c, s); }` });
  if (!dots) root.classList.add('plain'); else {
    const digits = t => { const m = (NIGHT.from + Math.round(t)) % 1440; return String(m / 60 | 0).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
    const dark = text.cloneNode(true); dark.classList.add('ink'); text.classList.add('milk'); text.querySelector('.offer')?.remove(); dark.querySelector('.top2').style.visibility = 'hidden'; text.after(dark);
    const both = [text, dark].map(e => ({ e, nums: [...e.querySelectorAll('.clock i')], says: [...e.querySelectorAll('.says li')], head: e.querySelector('.top2'), list: e.querySelector('.says') })), offer = dark.querySelector('.offer');
    const line = root.querySelector('.hours'), hand = [...root.querySelectorAll('.hours')], N = NIGHT.stops.length; let shown = '', now = -1, ring = 9, wave = 9, p = 0, seenP = 0; root.addEventListener('approved', () => { wave = 0; });
    const place = () => { const r = run.getBoundingClientRect(); p = unit(-r.top / (r.height - innerHeight)); };
    const frame = (t, dt) => {
      place(); seenP += (p - seenP) * (dt ? 1 - Math.exp(-dt / .09) : 1); if (Math.abs(p - seenP) < .0002) seenP = p; const q = seenP, W = hold.clientWidth, H = hold.clientHeight;
      let k = 0; while (k < N - 1 && q >= NIGHT.stops[k + 1][0]) k++; const [, end, at] = NIGHT.stops[k], nx = NIGHT.stops[k + 1], time = nx && q > end ? mix(at, nx[2], soft(unit((q - end) / (nx[0] - end)))) : at + (offer.classList.contains('done') ? 1 : 0);
      const s = digits(time); if (s !== shown) { shown = s; for (const b of both) b.nums.forEach((n, i) => { if (n.textContent !== s[i]) n.textContent = s[i]; }); }
      const say = nx && q > end + (nx[0] - end) * .62 ? k + 1 : k; if (say !== now) { if (now >= 0 && say > now && say < N) ring = 0; now = say; for (const b of both) { b.says.forEach((l, i) => l.classList.toggle('now', i === say)); } root.dataset.say = say; }
      ring += dt; const g = unit(ring / 1.5);
      const dawn = soft(unit((q - .5) / .3)), rise = unit((q - .70) / .19), up = rise * rise * (3 - 2 * rise), R = Math.max(W * .92, H * .95), y = mix(H * .5 + R + H * .10, H * .5 + R - H * 1.62, up) + (1 - dawn) * H * .25; // the sun: it waits under the edge, then comes all the way up
      const v = dots.values; dots.cell = W < 700 ? 8 : 11; v.sun = [0, y, R]; v.dawn = dawn; v.tall = H; v.ring = [0, 0, 60 + 1.0 * Math.max(W, H) * .62 * (1 - (1 - g) ** 2.2), (1 - g) ** 1.4 * (g > 0 ? 1 : 0)];
      dark.style.clipPath = `circle(${R + H * .045}px at 50% ${H / 2 + y}px)`; for (const h of hand) h.style.setProperty('--p', time / 540); root.classList.toggle('day', rise > .96); offer.classList.toggle('on', q > .885);
      // the headline belongs to the night: it goes as the light comes up to it. In the morning a smaller clock moves up, with the words and the ad that waits under it
      const K = both[1].nums[0].parentElement, tall = K.offsetHeight, last = both[1].says[N - 1], small = W < 641 ? .74 : H < 760 ? .54 : .6, g1 = H * .022, g2 = H * .034, from = Math.max(14, (H - (tall * small + g1 + last.offsetHeight + g2 + offer.offsetHeight)) / 2), m = soft(unit((rise - .45) / .5)), lift = (from + tall * small / 2 - H / 2) * m, title = both[0].head;
      title.style.opacity = unit((H / 2 + y - R - title.offsetTop - title.offsetHeight - H * .05) / (H * .16)).toFixed(3);
      for (const b of both) { b.nums[0].parentElement.style.transform = m ? `translateY(${lift.toFixed(1)}px) scale(${mix(1, small, m).toFixed(4)})` : ''; b.list.style.transform = now === N - 1 ? `translateY(${(from + tall * small + g1 - (H + tall) / 2 - last.offsetTop).toFixed(1)}px)` : ''; }
      offer.style.setProperty('--card', (from + tall * small + g1 + last.offsetHeight + g2).toFixed(1) + 'px');
      if (wave < 3) { wave += dt; const b = offer.getBoundingClientRect(), o = hold.getBoundingClientRect(), u = unit(wave / 2.2); /* from the middle of the whole card, wherever somebody clicked */ v.yes = [b.left + b.width / 2 - o.left - W / 2, b.top + b.height / 2 - o.top - H / 2, 60 + Math.hypot(W, H) * .8 * (1 - (1 - u) ** 2), (1 - u) ** .8]; } else v.yes = [0, 0, 0, 0];
      const words = now === N - 1 ? unit((rise - .87) / .12) : 1 - unit(rise / .12); for (const b of both) b.list.style.opacity = words; // while the sun passes behind it, only the clock is there
      text.style.setProperty('--dim', unit(1 - dawn * 4)); dots.draw(t);
    };
    DOTS.loop(root, frame); window.adneckNight = { get p() { return seenP; } };
  }
  const yes = root.querySelector('.ink .offer button, .offer button'); yes?.addEventListener('click', () => { const o = yes.closest('.offer'); o.classList.add('done'); yes.disabled = true; yes.querySelector('em').textContent = 'Approved'; o.querySelector('.when').textContent = 'Today at 11:00'; const end = [...root.querySelectorAll('.says li:last-child')]; for (const l of end) l.classList.add('swap'); setTimeout(() => { for (const l of end) { l.querySelector('b').textContent = 'Nine hours of work. One minute of yours.'; l.querySelector('span').textContent = 'Every morning can start like this.'; l.classList.remove('swap'); } }, calm ? 0 : 420); root.dispatchEvent(new Event('approved')); });
  // the end of the day: the same sun goes down at the bottom of the light part
  const dusk = document.querySelector('.dusk canvas'), low = DOTS.make(dusk, { cell: 11, uniforms: { tall: 400, wide: 1440 }, scene: `
    vec4 dot(vec2 at) { float R = wide * 2.2, d = length(at - vec2(0., -tall * .5 + tall * .36 - R)) - R, o = 1. - clamp(d / (tall * .66), 0., 1.), g = pow(o, 2.1);
      if (d > 0.) { vec3 c = mix(vec3(.40, .13, .06), KILN, smoothstep(.14, .6, o)); c = mix(c, vec3(1., .61, .41), smoothstep(.74, 1., o)); return vec4(c, g * .82); }
      float i = clamp(-d / (tall * .2), 0., 1.); return vec4(mix(vec3(1., .61, .41), PAPER, smoothstep(0., .8, i)), mix(.82, 1.02, smoothstep(0., .5, i))); }` });
  if (low) { const draw = () => { low.cell = innerWidth < 700 ? 8 : 11; low.values.tall = dusk.clientHeight; low.values.wide = dusk.clientWidth; low.draw(); }; new ResizeObserver(draw).observe(dusk); }
}
