/* The sections that sell, one reason each:
   1 "Your best ad might be your worst."   what the ad networks claim, and what was really sold
   2 "Your AI forgets. Adneck doesn't."     the brain: one for each client, with what it has learned
   3 "It can't spend a dollar without you." the approval, with a fingerprint
   4 "Your page broke on Friday."           what a weekend costs when nobody looks
   5 "An agency costs $750 a month."        three stacks of coins
   Everything drawn here is made of the dots of dots.js. Nothing locks the page, and every picture can be understood while it stands still. */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, ease = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, unit = v => Math.max(0, Math.min(1, v));
  const seen = (el, share, come, go) => { new IntersectionObserver(e => { if (e.at(-1).isIntersecting) come(); }, { threshold: share }).observe(el); if (go) new IntersectionObserver(e => { if (!e.at(-1).isIntersecting) go(); }).observe(el); };
  /* counts from what is written there to a new number */
  const count = (el, to, ms = 700, pre = '') => { cancelAnimationFrame(el.id_); const from = parseInt(el.textContent.replace(/\D/g, '')) || 0; if (calm || from === to) { el.textContent = pre + to; return; } const t0 = performance.now(), f = now => { const p = unit((now - t0) / ms); el.textContent = pre + Math.round(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) el.id_ = requestAnimationFrame(f); }; el.id_ = requestAnimationFrame(f); };

  /* ---------- 1 what they say, what you kept. The switch turns itself once; whoever touches it decides from then on ---------- */
  {
    const WAIT = 1700, root = document.querySelector('.truth12'), both = [...root.querySelectorAll('.pick12 button')], ads = [...root.querySelectorAll('.race12 > li')]; let used = false, timer = 0;
    ads.forEach(li => { const box = li.querySelector('.dots12'), said = +li.dataset.said, real = +li.dataset.real; for (let i = 0; i < said; i++) { const u = document.createElement('u'); if (i >= real) { u.className = 'gone12'; u.style.setProperty('--n', said - 1 - i); } box.append(u); } });
    const set = real => { clearTimeout(timer); timer = 0; both.forEach((b, i) => b.setAttribute('aria-pressed', i === +real)); root.classList.toggle('real12', real); ads.forEach(li => count(li.querySelector('b'), +(real ? li.dataset.real : li.dataset.said), 900)); };
    both.forEach((b, i) => b.addEventListener('click', () => { used = true; set(!!i); }));
    if (calm) set(true); else seen(root.querySelector('.race12'), .55, () => { if (!used && !timer && !root.classList.contains('real12')) timer = setTimeout(() => set(true), WAIT); }, () => { if (!used) set(false); });
  }

  /* ---------- 2 the brain. Four lessons, each with its place in it; one after the other lights up. Then the next client ---------- */
  {
    const STAY = 2300, SPOT = [[-.95, -.25, -.5], [-.42, .42, -.8], [.36, -.70, -.62], [.84, .42, -.58]];
    const CLIENTS = [
      { n: 46, say: [['A face sells more', '$19 an order. It was $34.'], ['Discounts don’t', 'Cheap clicks, most come back.', 1], ['Sunset beats studio', '9 in 10 orders stay.'], ['Sundays sell best', 'Twice the orders of a Monday.']] },
      { n: 31, say: [['The egg fills tables', '$3.17 a booking.'], ['“No queue” doesn’t', '$9 a booking.', 1], ['Tuesdays need an ad', 'Empty without one.'], ['People book before noon', '7 in 10 do.']] },
      { n: 58, say: [['A free check-up works', '$29 a visit.'], ['The slogan doesn’t', '$410 spent, no visits.', 1], ['Evenings fill up', 'Nobody nearby offers them.'], ['August is quiet', 'You said so, it remembers.']] },
    ];
    const root = document.querySelector('.mind12'), stage = root.querySelector('.stage12'), pic = stage.querySelector('canvas'), svg = stage.querySelector('svg'), list = [...stage.querySelectorAll('li')], tabs = [...root.querySelectorAll('.who12 button')], total = root.querySelector('.sum12 b');
    const paths = list.map(() => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.append(p); return p; }), ends = list.map(() => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 4); svg.append(c); return c; });
    let who = 0, lit = -1, held = false, on = false, timer = 0, alive = 1, live = 1; const heat = [0, 0, 0, 0];
    const light = i => { lit = i; list.forEach((li, k) => { li.classList.toggle('on12', k === i); paths[k].classList.toggle('on12', k === i); ends[k].classList.toggle('on12', k === i); }); };
    const write = c => list.forEach((li, i) => { const [what, why, no] = CLIENTS[c].say[i]; li.classList.toggle('no12', !!no); li.querySelector('b').textContent = what; li.querySelector('span').textContent = why; });
    const turnTo = c => { who = c; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === c)); if (calm) { write(c); total.textContent = CLIENTS[c].n; return; } stage.classList.add('swap12'); light(-1); alive = 7; setTimeout(() => alive = 1, 900); count(total, CLIENTS[c].n, 900); setTimeout(() => { write(c); stage.classList.remove('swap12'); }, 320); };
    const next = () => { clearTimeout(timer); if (!on || calm) return; timer = setTimeout(() => { if (lit < 3) light(lit + 1); else if (held) light(0); else turnTo((who + 1) % CLIENTS.length); next(); }, lit < 0 ? 700 : STAY); };
    tabs.forEach((b, i) => b.addEventListener('click', () => { held = true; turnTo(i); next(); }));
    list.forEach((li, i) => { li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(timer); light(i); } }); li.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') next(); }); });
    seen(stage, .35, () => { if (!on) { on = true; next(); } }, () => { on = false; clearTimeout(timer); });
    const brain = DOTS.make(pic, { cell: 5, uniforms: { unit: 200, turn: [-.35, .2], alive: 1, spot: SPOT.map(p => [...p, 0]) }, scene: `
    float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      #define H(k) fract(sin(dot(i + k, vec3(12.9898, 78.233, 37.719))) * 43758.5453)
      return mix(mix(mix(H(vec3(0., 0., 0.)), H(vec3(1., 0., 0.)), f.x), mix(H(vec3(0., 1., 0.)), H(vec3(1., 1., 0.)), f.x), f.y), mix(mix(H(vec3(0., 0., 1.)), H(vec3(1., 0., 1.)), f.x), mix(H(vec3(0., 1., 1.)), H(vec3(1., 1., 1.)), f.x), f.y), f.z); }
    float egg(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / length(p / (r * r)); }
    float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
    float fold(vec3 p) { vec3 q = p * 9.5 + (vec3(vn(p * 2.3), vn(p * 2.3 + 9.), vn(p * 2.3 + 21.)) - .5) * 3.4; return smoothstep(.02, .62, abs(sin(q.x) * cos(q.y) + sin(q.y) * cos(q.z) + sin(q.z) * cos(q.x))); } // the winding folds
    float brain(vec3 p) {
      vec3 h = vec3(p.x, p.y, abs(p.z)); // two halves
      float top = egg(h - vec3(0., -.12, .36), vec3(1.22, .84, .55)); top = smin(top, egg(h - vec3(-.62, .02, .34), vec3(.68, .62, .46)), .22); top = smin(top, egg(h - vec3(-.12, .42, .46), vec3(.72, .34, .36)), .10); // the big lobes, the one at the temple
      float f = fold(h); top += (1. - f) * .05;
      float low = egg(h - vec3(.80, .56, .22), vec3(.46, .30, .40)) + (1. - smoothstep(0., .5, abs(sin(p.y * 21. + p.x * 4.)))) * .035;
      vec3 s = p - vec3(.34, .52, 0.); float t = clamp(dot(s, vec3(.3, .95, 0.)), 0., .40); float stem = length(s - vec3(.3, .95, 0.) * t) - .15 + t * .10; return min(min(top, low), stem); }
    vec4 dot(vec2 at) {
      vec2 g = at / unit; if (abs(g.x) > 1.6 || abs(g.y) > 1.45) return vec4(0.); float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y); mat3 m = mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx);
      vec3 ro = m * vec3(g + vec2(0., .10), -4.), rd = m * vec3(0., 0., 1.); float t = 2., d = 1.; bool hit = false; for (int i = 0; i < 44; i++) { d = brain(ro + rd * t); if (d < .012) { hit = true; break; } t += d * .75; if (t > 6.) break; } if (!hit) return vec4(0.);
      vec3 p = ro + rd * t; vec2 e = vec2(.035, 0.); vec3 n = normalize(vec3(brain(p + e.xyy) - brain(p - e.xyy), brain(p + e.yxy) - brain(p - e.yxy), brain(p + e.yyx) - brain(p - e.yyx))) * m;
      vec3 to = normalize(vec3(-.45, -.75, -.7)); float lit = max(dot(n, to), 0.), rim = pow(1. - max(-n.z, 0.), 2.), f = fold(vec3(p.x, p.y, abs(p.z)));
      float l = (.10 + lit * .72 + rim * .08) * mix(.42, 1., f); vec3 c = mix(vec3(.34, .315, .30), vec3(.98, .955, .915), clamp(l * 1.2, 0., 1.)); float s = clamp(.22 + l * .68, 0., .95);
      float hot = 0.; for (int i = 0; i < 4; i++) { vec3 v = p - spot[i].xyz; hot += spot[i].w * exp(-dot(v, v) / .11); } float wave = .5 + .5 * sin(time * 1.1 - p.x * 3.2 + vn(p * 2.) * 4.); hot = clamp(hot + wave * wave * .07 * alive, 0., 1.);
      c = mix(c, mix(KILN * .72, vec3(1., .60, .42), clamp(lit * 1.1, 0., 1.)), clamp(hot * 1.3, 0., 1.)); s = max(s, hot * mix(.55, .95, f)); return vec4(min(c, 1.), s); }` });
    /* the thin lines from a lesson to its place: they follow the brain while it turns */
    let W = 0, H = 0, from = [], box = [0, 0]; const lay = () => { const b = stage.getBoundingClientRect(), c = pic.getBoundingClientRect(); W = b.width; H = b.height; box = [c.left - b.left + c.width / 2, c.top - b.top + c.height / 2]; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); from = list.map((li, i) => { const r = li.getBoundingClientRect(), left = i < 2; return [left ? r.right - b.left + 14 : r.left - b.left - 14, r.top - b.top + 17]; }); };
    const wire = v => { const [a, b] = v.turn, cy = Math.cos(a), sy = Math.sin(a), cx = Math.cos(b), sx = Math.sin(b); SPOT.forEach(([x, y, z], i) => { const X = cy * x - sy * z, Z = sy * x + cy * z, px = box[0] + X * v.unit, py = box[1] + (cx * y + sx * Z - .10) * v.unit, [fx, fy] = from[i], bend = fx + (px - fx) * .46; paths[i].setAttribute('d', `M${fx.toFixed(1)} ${fy.toFixed(1)}H${bend.toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`); ends[i].setAttribute('cx', px.toFixed(1)); ends[i].setAttribute('cy', py.toFixed(1)); }); };
    write(0); if (!brain) { pic.remove(); svg.remove(); } else { lay(); new ResizeObserver(() => requestAnimationFrame(lay)).observe(stage); document.fonts.ready.then(lay);
      DOTS.loop(stage, (t, dt) => { const k = dt ? 1 - Math.exp(-dt / .26) : 1, v = brain.values; heat.forEach((h, i) => { heat[i] += ((i === lit || calm && !i ? 1 : 0) - h) * k; v.spot[i][3] = heat[i]; }); live += (alive - live) * k; v.alive = live; v.unit = Math.min(pic.clientWidth / 2.75, pic.clientHeight / 2.3); brain.cell = v.unit < 80 ? 3 : v.unit < 170 ? 4 : 5; v.turn[0] = -.34 + .17 * Math.sin(t * .4); v.turn[1] = .2 + .05 * Math.sin(t * .27); brain.draw(t); wire(v); }); }
    if (calm) light(0);
  }

  /* ---------- 3 the approval: it waits until somebody presses. Undo takes it back ---------- */
  {
    const T = 1.15, root = document.querySelector('.yes12'), pad = root.querySelector('.pad12'), pic = pad.querySelector('canvas'), press = pad.querySelector('.press12'), undo = root.querySelector('.undo12'), said = root.querySelector('.said12'), nums = [...root.querySelectorAll('[data-to]')]; let fill = 0, to = 0;
    const print = DOTS.make(pic, { cell: 4, uniforms: { fill: 0, done: 0, half_: [100, 130] }, scene: `
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rnd(i), rnd(i + vec2(1., 0.)), f.x), mix(rnd(i + vec2(0., 1.)), rnd(i + vec2(1., 1.)), f.x), f.y); }
      vec4 dot(vec2 at) { vec2 p = at / half_.y; float ax = half_.x / half_.y; vec2 e = p / vec2(ax, 1.); float edge = pow(pow(abs(e.x), 2.15) + pow(abs(e.y), 2.15), .465) + (vn(p * 7.) - .5) * .05; if (edge > 1.) return vec4(0.);
        vec2 q = p - vec2(.03, -.08); q += (vec2(vn(p * 2.4), vn(p * 2.4 + 7.)) - .5) * .13; q.y *= q.y > 0. ? .58 : 1.02; q.x += q.y * q.y * .10; // round on top, long towards the bottom
        float d = length(q * vec2(1.08, 1.)), a = atan(q.y, q.x), ridge = .5 + .5 * cos((d * 11.6 + a / 6.2832) * 6.2832), cut = smoothstep(.17, .25, vn(vec2(a * 3.4, d * 13.) + 3.)); // a slow spiral, with small breaks in it
        float s = smoothstep(.34, .86, ridge) * mix(.45, 1., cut) * smoothstep(1., .90, edge), up = (1. - p.y) * .5, front = fill * 1.3 - .15 - up, hot = smoothstep(-.02, .05, front), line = exp(-front * front / .0012) * step(.001, fill) * (1. - done);
        vec3 c = mix(vec3(.40, .375, .34), mix(vec3(.90, .28, .09), KILN, up), hot); s *= mix(.62, .86, hot); return vec4(mix(c, KILN, line), max(s, line * .62)); }` });
    if (!print) root.classList.add('plain12'); else DOTS.loop(pic, (t, dt) => { const v = print.values; fill = calm || !dt ? to : to > fill ? Math.min(to, fill + dt / T) : Math.max(to, fill - dt / .5); v.fill = ease(fill); v.done += ((fill === 1 ? 1 : 0) - v.done) * (dt ? 1 - Math.exp(-dt / .12) : 1); v.half_ = [pic.clientHeight * .372, pic.clientHeight * .49]; print.draw(t); });
    let timer = 0; const show = yes => { clearTimeout(timer); to = +yes; root.classList.toggle('going12', yes); press.setAttribute('aria-disabled', yes); if (!yes) { root.classList.remove('done12'); nums.forEach(b => count(b, +b.dataset.from, 600, '$')); said.textContent = 'Taken back.'; } else timer = setTimeout(() => { root.classList.add('done12'); nums.forEach(b => count(b, +b.dataset.to, 900, '$')); said.textContent = 'Approved.'; }, calm || !print ? 0 : T * 1000 + 60); };
    press.addEventListener('click', () => { if (!to) show(true); }); undo.addEventListener('click', () => { show(false); press.focus({ preventScroll: true }); });
  }

  /* ---------- 4 one weekend: the page breaks on Friday at five. Every column is a piece of the weekend, its height the money that is gone ---------- */
  {
    const GO = 5200, HOURS = 64, DAY = ['Fri', 'Sat', 'Sun', 'Mon'], root = document.querySelector('.watch12'), chart = root.querySelector('.burn12'), pic = chart.querySelector('canvas'), clock = chart.querySelector('.now12'), lost = chart.querySelector('.late12 b'); let t0 = 0, p = calm ? 1 : 0, id = 0;
    const field = DOTS.make(pic, { cell: 9, uniforms: { p: 0, half_: [600, 153] }, scene: `
      vec4 dot(vec2 at) { if (abs(at.x) > half_.x - 4.4 || abs(at.y) > half_.y - 4.4) return vec4(0.); vec2 size = half_ * 2., q = vec2(at.x / size.x + .5, .5 - at.y / size.y); if (q.x > p) return vec4(vec3(.24), .16 * step(q.y, .035)); float top = .03 + q.x * .94, in_ = smoothstep(top + .02, top - .03, q.y); if (in_ <= 0.) return vec4(vec3(.24), 0.);
        float early = step(q.x, .034), near = exp(-(p - q.x) * 26.) * step(p, .999); vec3 c = mix(mix(vec3(.30, .30, .31), vec3(.62, .60, .57), q.x * .7 + q.y * .5), KILN, early); return vec4(mix(c, vec3(.97, .95, .91), near * (1. - early)), in_ * mix(.42, .80, max(early, near * .8 + q.x * .35))); }` });
    const put = () => { if (field) { field.values.p = p; field.values.half_ = [pic.clientWidth / 2, pic.clientHeight / 2]; field.draw(0); } const h = Math.floor(p * HOURS), at = 17 + h, d = DAY[Math.floor(at / 24)], n = at % 24; clock.textContent = `${d} ${n % 12 || 12} ${n < 12 ? 'am' : 'pm'}`; clock.style.setProperty('--p', p); lost.textContent = '$' + Math.round(p * 160); chart.classList.toggle('told12', p > .03); chart.classList.toggle('over12', p === 1); };
    const step = now => { id = 0; const u = unit((now - t0) / GO); p = u < .12 ? u / .12 * .034 : .034 + (1 - .034) * ease((u - .12) / .88) ; put(); if (u < 1) id = requestAnimationFrame(step); };
    put(); field?.then_(put); new ResizeObserver(() => requestAnimationFrame(put)).observe(chart); if (!calm) seen(chart, .6, () => { if (!id && p === 0) { t0 = performance.now() + 500; id = requestAnimationFrame(step); } }, () => { cancelAnimationFrame(id); id = 0; p = 0; put(); });
  }

  /* ---------- 5 three stacks of coins, one coin is $50, so Adneck's is a thin one ---------- */
  {
    const COINS = [15, 11, 1], THICK = [1, .982, .58], root = document.querySelector('.cost12'), pic = root.querySelector('canvas'); let up = calm ? 1 : 0, on = calm;
    const coins = DOTS.make(pic, { cell: 4, uniforms: { tall: [0, 0, 0], thick: [24, 24, 14], wide: 90, gap: 360, floor_: 150 }, scene: `
      const float TILT = .34; // how far from above we look
      vec4 dot(vec2 at) { float best = 1e9; vec4 out_ = vec4(0.); for (int k = 0; k < 3; k++) { float cx = float(k - 1) * gap; if (abs(at.x - cx) > wide * 1.2) continue; float n = tall[k], N = ceil(n), th = thick[k];
          for (float j = N - 1.; j >= 0.; j -= 1.) { float base = floor_ - j * th - max(0., (j - n + 1.)) * 30., dx = (rnd(vec2(j, float(k) + 3.)) - .5) * wide * .10; vec2 q = vec2(at.x - cx - dx, at.y - base + th); float ry = wide * TILT; // from the top coin down: the first one we meet is in front
            float face = length(q / vec2(wide, ry)); vec3 warm = vec3(1.);
            if (face < 1.) { float ring = smoothstep(.80, .84, face) - smoothstep(.92, .96, face), l = .50 + .26 * (-q.x / wide * .6 - q.y / ry * .5) + ring * .34; if (j < N - 1.5) l *= .8; out_ = vec4(k == 2 ? mix(vec3(.80, .22, .05), vec3(1., .62, .44), l) : mix(vec3(.20, .195, .19), vec3(.98, .955, .915), l), clamp(.30 + l * .62, 0., .95)); return out_; }
            float x = q.x / wide; if (abs(x) < 1.) { float rim = ry * sqrt(1. - x * x); if (q.y > 0. && q.y < rim + th) { float v = (q.y - rim) / th, l = .16 + .62 * pow(max(0., 1. - abs(x + .42) * 1.15), 1.6) + .10 * smoothstep(.5, 1., x); l *= mix(1., .30, smoothstep(.66, .92, v)); l += .16 * smoothstep(.22, .0, v) * (1. - abs(x)); out_ = vec4(k == 2 ? mix(vec3(.62, .15, .03), vec3(1., .56, .36), l * 1.3) : mix(vec3(.17, .165, .16), vec3(.98, .955, .915), l), clamp(.16 + l * .92, 0., .95)); return out_; } } } }
        return out_; }` });
    if (!coins) root.classList.add('plain12'); else DOTS.loop(pic, (t, dt) => { const v = coins.values, w = pic.clientWidth, h = pic.clientHeight; if (on) up = Math.min(1, up + dt / 1.9); v.gap = w / 3; v.wide = Math.min(w / 3 * .33, 104); v.thick = THICK.map(n => n * (h - v.wide * .34 * 2 - 14) / 15); v.floor_ = h / 2 - v.wide * .34 - 5; v.tall = COINS.map((n, i) => n * ease(unit(i === 2 ? (up - .72) / .28 : up / .82))); coins.draw(t); });
    if (!calm) seen(pic, .45, () => { on = true; root.classList.add('told12'); }, () => { on = false; up = 0; root.classList.remove('told12'); });
    else root.classList.add('told12');
  }
}
