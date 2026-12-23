/* One weekend. The page stands still while the hours go by with the scroll: Friday five o'clock to Monday nine, and the money that is lost counts up under the stars. Then the sun comes up in dots.
   Everything is written twice. Outside the sun: without Adneck, $160. Inside it: with Adneck, $2. So the number changes exactly where the light is.
   In the light one message waits. Whoever answers it sends a ring of dots through the page.
   With reduced motion, or without WebGL 2, the weekend is a simple list. */
{
  const HOURS = 64, STOPS = [[0, .09, 0], [.19, .29, 18], [.39, .49, 42], [.59, .68, 64], [.88, 1, 64]]; // at which part of the scroll it stands still, and at which hour
  const root = document.querySelector('.night13'), run = root.querySelector('.run13'), hold = root.querySelector('.hold13'), canvas = root.querySelector('canvas'), text = root.querySelector('.words13');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, unit = v => v < 0 ? 0 : v > 1 ? 1 : v, soft = p => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
  const dots = calm ? null : DOTS.make(canvas, { cell: 11, uniforms: { sun: [0, 0, 1], dawn: 0, ring: [0, 0, 0, 0], yes: [0, 0, 0, 0], tall: 900 }, scene: `
    vec4 dot(vec2 at) {
      vec2 id = floor(at / cell); float d = length(at - sun.xy) - sun.z, reach = mix(150., tall * .62, dawn);
      float star = rnd(id), on = step(.975, star), twinkle = .5 + .5 * sin(time * (.5 + rnd(id + 7.) * 1.4) + star * 900.); vec3 c = vec3(.78, .765, .74); float s = on * (.12 + .2 * twinkle * rnd(id + 3.));
      s = max(s, .085); c = mix(vec3(.30, .295, .29), c, on); // the sky: a still grid, a few stars
      float r = length(at - ring.xy) - ring.z; float wave = ring.w * exp(-r * r / 2600.); s += wave * .26; c = mix(c, vec3(1., .56, .40), clamp(wave * 1.3, 0., 1.)); // a new day: one ring goes out from the number
      float out_ = 1. - clamp(d / reach, 0., 1.), glow = pow(out_, 2.6) * dawn; vec3 warm = mix(vec3(.46, .15, .07), KILN, smoothstep(.12, .62, out_)); warm = mix(warm, vec3(1., .61, .41), smoothstep(.72, 1., out_));
      if (d > 0.) { float g = glow * .8; c = mix(c, warm, smoothstep(.02, .12, g)); s = max(s * (1. - g), g); }
      else { float in_ = clamp(-d / (tall * .20), 0., 1.); c = mix(vec3(1., .61, .41), PAPER, smoothstep(0., .8, in_)); s = mix(.8, 1.02, smoothstep(0., .5, in_));
        if (yes.w > 0.) { float a = length(at - yes.xy), r1 = a - yes.z, r2 = a - yes.z * .62, w = yes.w * max(exp(-r1 * r1 / (r1 > 0. ? 1800. : 16000.)), .55 * exp(-r2 * r2 / 5200.)); c = mix(c, mix(vec3(1., .68, .52), KILN, clamp(w * 1.2, 0., 1.)), smoothstep(.05, .09, w)); s = mix(s, .84 * w, step(.05, w)); } } // the answer: an orange ring runs outwards, a second one follows
      return vec4(c, s); }` });
  if (!dots) root.classList.add('plain13'); else {
    const dark = text.cloneNode(true); dark.classList.add('ink13'); dark.setAttribute('aria-hidden', 'false'); text.querySelector('.note13').remove(); dark.querySelector('h2').remove(); dark.querySelectorAll('.says13 li:not(:last-child)').forEach(l => l.setAttribute('aria-hidden', true)); text.querySelector('.says13 li:last-child').setAttribute('aria-hidden', true); text.after(dark);
    const both = [text, dark].map(e => ({ sum: e.querySelector('.sum13'), says: [...e.querySelectorAll('.says13 li')], list: e.querySelector('.says13'), line: e.querySelector('.hours13') })), title = text.querySelector('h2'), note = dark.querySelector('.note13'), N = STOPS.length; both[1].sum.textContent = '$2';
    const light = document.querySelector('.light13'); let size = '', now = -1, ring = 9, wave = 9, p = 0, seenP = 0; root.addEventListener('answered13', () => { wave = 0; });
    const frame = (t, dt) => {
      const r = run.getBoundingClientRect(); p = unit(-r.top / (r.height - innerHeight)); seenP += (p - seenP) * (dt ? 1 - Math.exp(-dt / .09) : 1); if (Math.abs(p - seenP) < .0002) seenP = p; const q = seenP, W = hold.clientWidth, H = hold.clientHeight;
      let k = 0; while (k < N - 1 && q >= STOPS[k + 1][0]) k++; const [, end, at] = STOPS[k], nx = STOPS[k + 1], hour = nx && q > end ? mix(at, nx[2], soft(unit((q - end) / (nx[0] - end)))) : at, sum = '$' + Math.round(hour * 2.5); if (both[0].sum.textContent !== sum) both[0].sum.textContent = sum;
      const say = nx && q > end + (nx[0] - end) * .62 ? k + 1 : k; if (say !== now) { if (now >= 0 && say > now && say < N - 1) ring = 0; now = say; for (const b of both) b.says.forEach((l, i) => l.classList.toggle('now', i === say)); }
      ring += dt; const g = unit(ring / 1.5);
      const dawn = soft(unit((q - .46) / .26)), rise = unit((q - .69) / .20), up = soft(rise), R = Math.max(W * .92, H * .95), y = mix(H * .5 + R + H * .10, H * .5 + R - H * 1.62, up) + (1 - dawn) * H * .25; // the sun waits under the edge, then comes all the way up
      const v = dots.values; dots.cell = W < 700 ? 8 : 11; v.sun = [0, y, R]; v.dawn = dawn; v.tall = H; v.ring = [0, 0, 60 + Math.max(W, H) * .62 * (1 - (1 - g) ** 2.2), (1 - g) ** 1.4 * (g > 0 ? 1 : 0)];
      const C = (R + H * .045).toFixed(1), mid = (H / 2 + y).toFixed(1); dark.style.clipPath = `circle(${C}px at 50% ${mid}px)`; text.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${W / 2 - C} ${mid}a${C} ${C} 0 1 0 ${2 * C} 0a${C} ${C} 0 1 0 ${-2 * C} 0Z")`; /* each word is only on its own side of the edge */ root.classList.toggle('day', rise > .96); note.classList.toggle('on', q > .885); for (const b of both) b.line.style.setProperty('--p', hour / HOURS);
      // the headline belongs to the night: it goes as the light comes up to it. In the light the number is smaller and moves up, with the words and the message under it
      title.style.opacity = unit((H / 2 + y - R - title.offsetTop - title.offsetHeight - H * .05) / (H * .16)).toFixed(3);
      if (size !== W + 'x' + H) { size = ''; for (const b of both) { const l = b.says[N - 1]; l.style.minHeight = ''; l.style.minHeight = l.offsetHeight + 'px'; } }
      const K = both[1].sum, tall = K.offsetHeight, last = both[1].says[N - 1], small = W < 641 ? .84 : .72, g1 = H * .022, g2 = H * .044, from = Math.max(14, (H - (tall * small + g1 + last.offsetHeight + g2 + note.offsetHeight)) / 2), m = soft(unit((rise - .5) / .5)), lift = (from + tall * small / 2 - H / 2) * m;
      for (const b of both) { b.sum.style.transform = m ? `translateY(${lift.toFixed(1)}px) scale(${mix(1, small, m).toFixed(4)})` : ''; b.list.style.transform = now === N - 1 ? `translateY(${(from + tall * small + g1 - (H + tall) / 2 - last.offsetTop).toFixed(1)}px)` : ''; b.list.style.opacity = now === N - 1 ? unit((rise - .82) / .16) : 1 - unit(rise / .12); }
      if (!size) { size = W + 'x' + H; light.style.setProperty('--up', Math.max(0, Math.round(H - from - tall * small - g1 - last.offsetHeight - g2 - note.offsetHeight - (W < 861 ? 48 : 64))) + 'px'); } // the three points come up close under the message, into the empty rest of the screen
      note.style.setProperty('--card', (from + tall * small + g1 + last.offsetHeight + g2).toFixed(1) + 'px');
      if (wave < 3) { wave += dt; const b = note.getBoundingClientRect(), o = hold.getBoundingClientRect(), u = unit(wave / 2.2); v.yes = [b.left + b.width / 2 - o.left - W / 2, b.top + b.height / 2 - o.top - H / 2, 60 + Math.hypot(W, H) * .8 * (1 - (1 - u) ** 2), (1 - u) ** .8]; } else v.yes = [0, 0, 0, 0];
      dots.draw(t);
    };
    DOTS.loop(root, frame); document.fonts.ready.then(() => { size = ''; });
  }
  const yes = root.querySelector('.ink13 .note13 button, .note13 button'), end = [...root.querySelectorAll('.says13 li:last-child')];
  yes.addEventListener('click', () => { yes.closest('.note13').classList.add('done'); yes.disabled = true; yes.lastElementChild.textContent = 'Paused'; end.forEach(l => l.classList.add('swap')); setTimeout(() => end.forEach(l => { l.querySelector('b').textContent = '$2 lost instead of $160.'; l.querySelector('span').textContent = 'One message, one answer.'; l.classList.remove('swap'); }), calm ? 0 : 420); root.dispatchEvent(new Event('answered13')); });
  // the end of the light part: the same sun goes down again
  const dusk = document.querySelector('.dusk13 canvas'), low = DOTS.make(dusk, { cell: 11, uniforms: { tall: 400, wide: 1440 }, scene: `
    vec4 dot(vec2 at) { float R = wide * 2.2, d = length(at - vec2(0., -tall * .5 + tall * .36 - R)) - R, o = 1. - clamp(d / (tall * .66), 0., 1.), g = pow(o, 2.1);
      if (d > 0.) { vec3 c = mix(vec3(.40, .13, .06), KILN, smoothstep(.14, .6, o)); c = mix(c, vec3(1., .61, .41), smoothstep(.74, 1., o)); return vec4(c, g * .82); }
      float i = clamp(-d / (tall * .2), 0., 1.); return vec4(mix(vec3(1., .61, .41), PAPER, smoothstep(0., .8, i)), mix(.82, 1.02, smoothstep(0., .5, i))); }` });
  if (low) { const draw = () => { low.cell = innerWidth < 700 ? 8 : 11; low.values.tall = dusk.clientHeight; low.values.wide = dusk.clientWidth; low.draw(); }; new ResizeObserver(() => requestAnimationFrame(draw)).observe(dusk); }
}
