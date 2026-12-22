/* The opening: the Adneck mark as a loop made of dots. Your AI is on the left, the ad platforms on the right. Light goes in on one side, round the loop, and out on the other.
   The shape is built on the centre lines of the real mark (two rings, two crossing lines, one stem). Moving the mouse turns it a little; typing in the box sends light through it. */
{
  const LOOP = { pace: 5.2, /* mark units a second */ turn: .34, /* how far it turns, in radians */ nod: .13 };
  const box = document.querySelector('.loop'), canvas = box.querySelector('canvas'), tiles = [...box.querySelectorAll('.tile')], field = document.querySelector('.hero .field input');
  const pulses = Array.from({ length: 6 }, () => [-9, 0]), lanes = Array.from({ length: 6 }, () => [0, 0, -9]);
  const dots = DOTS.make(canvas, { cell: 7, uniforms: { unit: 24, middle: [0, 0], turn: [0, 0], lamp: [0, 0, 0], pulse: pulses, lane: lanes, half_: 640, born: 1, drawn: 1, away: 0 }, scene: `
    const float A = 4.28, R = 3.1, T = 1.33, L = 2.951, ARC = 14.76, ALL = 41.32; const vec2 DIR = vec2(.6896, .7242); // from the drawing of the mark
    float where; // how far along the loop the nearest point is
    float tube(vec3 p) { // the distance to the mark
      float best = 1e3, z = 0.; vec2 q;
      for (int i = 0; i < 2; i++) { float s = i == 0 ? 1. : -1.; q = p.xy - vec2(s * A, 0.); float a = atan(q.y * s, q.x * s); // the two rings, open towards the middle
        a = clamp(a, -2.381, 2.381); vec2 n = vec2(cos(a), sin(a)) * s * R; float d = length(vec3(q - n, p.z)); if (d < best) { best = d; float k = (a + 2.381) / 4.762 * ARC; where = i == 0 ? k : ARC * 2. + 2. * L - k; } }
      for (int i = 0; i < 2; i++) { float s = i == 0 ? 1. : -1.; vec2 v = vec2(DIR.x, DIR.y * s); float u = clamp(dot(p.xy, v), -L, L), h = 1. - u * u / (L * L); float d = length(p - vec3(v * u, s * 1.28 * h * h * (3. - 2. * h))); // the two lines that cross, one in front of the other
        if (d < best) { best = d; where = s > 0. ? ARC + L - u : ARC * 2. + 3. * L + u; } }
      best -= T; vec3 b = p - vec3(A + R, -3.55, 0.); float r = length(b.xz) - T, c = abs(b.y) - 3.56; float stem = min(max(r, c), 0.) + length(max(vec2(r, c), 0.)); if (stem < best) { best = stem; where = -100. - (p.y); } return best; }
    vec4 dot(vec2 at) {
      vec2 g = (at - middle) / unit; float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y); mat3 m = mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx);
      float edge = smoothstep(1., .25, length(at / vec2(half_, cell * grid.y * .5))), near = exp(-dot(at - lamp.xy, at - lamp.xy) / 14000.) * lamp.z;
      vec3 color_ = vec3(.36, .355, .35); float size = (.17 + .2 * near) * edge;
      vec3 ro = m * vec3(g + vec2(0., -1.34) * 1., -12.), rd = m * vec3(0., 0., 1.); float t = 0., d = 1.; bool hit = false;
      if (abs(g.x) < 9.6 && abs(g.y) < 7.4) for (int i = 0; i < 48; i++) { d = tube(ro + rd * t); if (d < .02) { hit = true; break; } t += d * .92; if (t > 24.) break; }
      if (hit) { vec3 p = ro + rd * t; float w = where; vec2 e = vec2(.05, 0.); vec3 n = normalize(vec3(tube(p + e.xyy) - tube(p - e.xyy), tube(p + e.yxy) - tube(p - e.yxy), tube(p + e.yyx) - tube(p - e.yyx))) * m; // back to the screen
        vec3 to = normalize(vec3(lamp.xy / unit * .10 * lamp.z + vec2(-.42, -.78), -.78)); float lit = max(dot(n, to), 0.), rim = pow(1. - max(-n.z, 0.), 2.2), shine = pow(max(dot(reflect(-to, n), vec3(0., 0., -1.)), 0.), 14.);
        float l = .07 + lit * .62 + shine * .5 + rim * .10; color_ = mix(vec3(.30, .295, .29), vec3(.97, .955, .92), clamp(l * 1.25, 0., 1.)); size = clamp(.26 + l * .56, 0., .93);
        float hot = 0.; for (int i = 0; i < 6; i++) { float s = pulse[i].x, f = s - w; if (w < -50.) f = s > 7.4 && s < 24. ? s - 7.4 - (w + 100.) : 1e3; else if (f > ALL * .5) f -= ALL; else if (f < -ALL * .5) f += ALL; hot += pulse[i].y * (f > 0. ? exp(-f / 3.4) : exp(-f * f / .5)); }
        float q = w < -50. ? .5 + (w + 100.) / 7.1 * .22 : mod(w - 28.04, ALL) / ALL, front = drawn * 1.16 - q - woven(floor(at / cell)) * .05; if (front < 0.) size = 0.; else { size *= smoothstep(0., .05, front); hot += exp(-front * 13.) * smoothstep(1., .86, drawn) * 1.2; } // the first time it is drawn along the loop
        hot = clamp(hot, 0., 1.) * (.42 + .75 * lit + shine); color_ = mix(color_, mix(KILN * .8, vec3(1., .52, .36), clamp(lit * .8 + shine, 0., 1.)), clamp(hot * 1.25, 0., 1.)); size = max(size, clamp(hot * .9, 0., .9)); return vec4(min(color_, 1.), front < 0. ? 0. : size * clamp(1.7 - away * 1.7 - woven(floor(at / cell)) * .7, 0., 1.)); }
      for (int i = 0; i < 6; i++) { vec3 q = lane[i]; float s = i < 3 ? -1. : 1., x0 = q.x, x1 = middle.x + s * (A + R + T * .7) * unit, y1 = middle.y + (i < 3 ? 1.34 : (i == 3 ? -3.6 : i == 4 ? -.4 : 2.6)) * unit; // the lines between the logos and the loop
        float u = clamp((at.x - x0) / (x1 - x0), 0., 1.), k = u * u * (3. - 2. * u), y = mix(q.y, y1, k), slope = 6. * u * (1. - u) * (y1 - q.y) / abs(x1 - x0); if ((at.x - x0) * s > 0. || (at.x - x1) * s < 0.) continue;
        float dl = abs(at.y - y) / sqrt(1. + slope * slope); if (dl < cell * .72) { float on = 1. - smoothstep(cell * .42, cell * .72, dl), head = i < 3 ? q.z : 1. - q.z, f = i < 3 ? head - u : u - head; if (q.z < -1.) f = 9.; float hot = f > 0. ? exp(-f * 4.5) : exp(-f * f * 400.);
          color_ = mix(color_, mix(vec3(.50, .49, .48), KILN * 1.05, clamp(hot * 1.6, 0., 1.)), on); size = max(size, on * (.4 + .34 * hot)); } }
      return vec4(min(color_, 1.), size * born); }` });
  if (!dots) box.classList.add('plain'); else {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, v = dots.values, mouse = { x: 0, y: 0, on: 0, tx: 0, ty: 0, to: 0 }, runs = []; const INTRO = 2.3; let next = INTRO + .1, turnNo = 0, W = 0, busy = 0;
    // one run: a line from an AI (about 1 s), round the loop, a line out to a platform
    const send = (from = turnNo % 3, to = turnNo % 3, strong = 1) => { turnNo++; if (runs.length >= 5) return; runs.push({ from, to, t: 0, strong }); };
    function size() { const w = box.clientWidth, h = box.clientHeight; if (w === W) return; W = w; const small = w < 700; dots.cell = small ? 5 : 7; v.unit = Math.min(h / 13.1, (w - (small ? 128 : 420)) / 17.6); v.half_ = small ? w * .75 : Math.min(w * .5, 760); v.middle = [0, 0]; }
    function place() { const b = box.getBoundingClientRect(); return tiles.map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - b.left - b.width / 2, r.top + r.height / 2 - b.top - b.height / 2, r.width / 2]; }); }
    let spots = [];
    const frame = (t, dt) => {
      size(); if (!spots.length || dt === 0) spots = place();
      const ease = 1 - Math.exp(-dt / .25); mouse.x += (mouse.tx - mouse.x) * ease; mouse.y += (mouse.ty - mouse.y) * ease; mouse.on += (mouse.to - mouse.on) * ease;
      v.lamp = [mouse.x, mouse.y, mouse.on]; v.turn = [Math.sin(t * .38) * LOOP.turn * (1 - mouse.on * .5) + mouse.x / W * .7 * mouse.on + v.away * .9, .1 + Math.sin(t * .27 + 1) * LOOP.nod - mouse.y / 900 * mouse.on];
      if (!calm && t > next) { send(); next = t + 2.4; }
      const L = lanes.map((_, i) => [spots[i][0] + (i < 3 ? 1 : -1) * spots[i][2] * .9, spots[i][1], -9]), P = pulses.map(() => [-90, 0]); tiles.forEach(e => e.classList.remove('lit'));
      // where light enters and leaves on the loop, measured along it: the far left and the far right of the mark
      const IN = 14.76 + 2 * 2.951 + 7.38, OUT = 7.38, ALL = 41.32;
      for (let i = runs.length - 1; i >= 0; i--) { const r = runs[i]; r.t += dt; const a = r.t / .95, way = (r.t - .85) * LOOP.pace * 1.15, full = ALL + ((OUT - IN) % ALL + ALL) % ALL, c = (way - ALL * .55) / LOOP.pace;
        if (a < 1.9) L[r.from][2] = a; if (a < .35) tiles[r.from].classList.add('lit');
        const out = ((OUT - IN) % ALL + ALL) % ALL; // half way round
        if (way > 0) { const s = IN + way, fade = Math.min(1, way / 1.5) * Math.max(0, 1 - Math.max(0, way - out) / 9); P[i] = [s > ALL ? s - ALL : s, r.strong * fade]; }
        const b = (way - out) / LOOP.pace / .95; if (b > 0) L[3 + r.to][2] = b; if (b > .85 && b < 1.5) tiles[3 + r.to].classList.add('lit'); if (b > 2.1) runs.splice(i, 1); }
      v.pulse = P; v.lane = L; v.born = calm ? 1 : Math.min(1, t / .9); { const d = calm ? 1 : Math.min(1, t / INTRO); v.drawn = d < .5 ? 2 * d * d : 1 - (2 - 2 * d) ** 2 / 2; } v.away = calm ? 0 : Math.max(0, Math.min(1, (scrollY - box.offsetTop * .55) / (box.clientHeight * 1.15))); dots.draw(t);
    };
    if (calm) { runs.push({ from: 1, to: 1, t: 2.2, strong: 1 }); }
    DOTS.loop(box, frame); addEventListener('resize', () => { spots = []; });
    const hero = document.querySelector('.hero'); hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = box.getBoundingClientRect(); mouse.tx = e.clientX - b.left - b.width / 2; mouse.ty = e.clientY - b.top - b.height / 2; mouse.to = 1; }); hero.addEventListener('pointerleave', () => { mouse.to = 0; });
    let at = 0; field?.addEventListener('input', () => { if (performance.now() - at > 320) { at = performance.now(); send(turnNo % 3, turnNo % 3); next += .6; } });
    window.adneckLoop = { send, dots, frame, runs };
  }
}
