/* The opening: the Adneck mark as a loop made of dots. Your AI is on the left, the ad platforms on the right; the six lines are a mirror image of each other. Light goes in on one side, round the loop, and out on the other.
   The shape is built on the centre lines of the real mark (two rings, two crossing lines, one stem). Moving the mouse turns it a little; typing in the box sends light through it. */
{
  const LOOP = { pace: 5.2, /* mark units a second */ turn: .34, /* how far it turns, in radians */ nod: .13 };
  const box = document.querySelector('.loop'), canvas = box.querySelector('canvas'), tiles = [...box.querySelectorAll('.tile')], field = document.querySelector('.hero .field input');
  const pulses = Array.from({ length: 6 }, () => [-9, 0]), heads = Array(6).fill(-9);
  const dots = DOTS.make(canvas, { now: true, cell: 7, uniforms: { unit: 24, middle: [0, 0], turn: [0, 0], lamp: [0, 0, 0], pulse: pulses, half_: 640, born: 1, drawn: 1, away: 0 }, scene: `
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
      return vec4(min(color_, 1.), size * born); }` });
  if (!dots) box.classList.add('plain'); else {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, v = dots.values, mouse = { x: 0, y: 0, on: 0, tx: 0, ty: 0, to: 0 }, runs = []; const INTRO = 1.25; let late = 0; let next = INTRO + .1, turnNo = 0, W = 0, H = 0, busy = 0;
    // one run: a line from an AI (about 1 s), round the loop, a line out to a platform
    const send = (from = turnNo % 3, to = turnNo % 3, strong = 1) => { turnNo++; if (runs.length >= 5) return; runs.push({ from, to, t: 0, strong }); };
    function size() { const w = box.clientWidth, h = box.clientHeight; if (w === W && h === H) return; W = w; H = h; const small = w < 700; dots.cell = small ? 5 : 7; v.unit = Math.min(h / 13.1, (w - (small ? 128 : 420)) / 17.6); v.half_ = small ? w * .75 : Math.min(w * .5, 760); v.middle = [0, 0]; }
    function place() { const b = box.getBoundingClientRect(); return tiles.map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - b.left - b.width / 2, r.top + r.height / 2 - b.top - b.height / 2, r.width / 2]; }); }
    let lines = 0, spots = [], paths = [], CY = 0;
    // The six lines: the left three are drawn from their logo to the mark, the right three are the same lines in a mirror
    const sheet = document.createElement('canvas'), pen = sheet.getContext('2d'); sheet.className = 'wires'; canvas.after(sheet);
    function lay() {
      const small = W < 700, ratio = Math.min(devicePixelRatio || 1, 2), h = box.clientHeight; sheet.width = W * ratio; sheet.height = h * ratio; pen.setTransform(ratio, 0, 0, ratio, W / 2 * ratio, h / 2 * ratio);
      CY = 1.34 * v.unit; box.style.setProperty('--cy', CY.toFixed(1) + 'px'); spots = place();
      const lane = Math.min(20, v.unit * .62), from = spots[1][0] + 6, last = -((4.28 + 3.1) * .92 + 1.33) * v.unit; // the bends begin above and below the middle logo; the lines run on a little under the mark, wires() cuts them off at its edge
      paths = [0, 1, 2].map(i => { const [x, y, r] = spots[i], up = i - 1, pts = []; const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3)); for (let k = 0; k <= n; k++) pts.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); };
        const end = -(4.28 + 3.1 + 1.33) * v.unit;
        if (small) { if (up) line(x, y - up * r, x, CY); line(x + (up ? 0 : r), CY, last, CY); return pts; }
        if (!up) { line(x + r, CY, last, CY); return pts; }
        const stop = end - Math.max(12, (end - from) * .2), n = 70; line(x + r, y, from, y); for (let k = 1; k <= n; k++) { const u = k / n, e = u * u * u * (u * (u * 6 - 15) + 10); pts.push([from + (stop - from) * u, y + (CY + up * lane - y) * (e * .7 + u * u * (3 - 2 * u) * .3)]); } line(stop, CY + up * lane, last, CY + up * lane); return pts; });
      paths = paths.map(p => { let d = 0; return p.map((q, i) => { if (i) d += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); return [q[0], q[1], d]; }); });
    }
    function wires() {
      const h = box.clientHeight, small = W < 700, grown = calm ? 1 : Math.min(1, lines), edge = (4.28 + 3.1) * Math.cos(v.turn[0]) * v.unit + 1.33 * v.unit - 1, gone = Math.max(0, 1 - v.away * 1.8);
      pen.clearRect(-W / 2, -h / 2, W, h); if (gone <= 0) return; pen.lineWidth = 1.5; pen.lineCap = 'butt'; pen.globalAlpha = gone;
      for (let i = 0; i < 6; i++) { const m = i < 3 ? 1 : -1, p = paths[i % 3], all = p[p.length - 1][2], tip = all * grown, head = heads[i] < -1 ? -1e4 : (i < 3 ? heads[i] : 1 - heads[i]) * all, dir = i < 3 ? 1 : -1;
        if (W > 1180) { pen.strokeStyle = '#323234'; pen.lineWidth = 1; const y = Math.round(spots[i % 3][1]) + .5, far = 647 + (spots[i % 3][0] - spots[i % 3][2]) * 1; pen.beginPath(); pen.moveTo(-647 * m, y); pen.lineTo((-647 + far * grown) * m, y); pen.stroke(); pen.lineWidth = 1.5; } // out to the page's side line
        pen.strokeStyle = '#6a696b'; pen.beginPath(); let k = 0; for (; k < p.length && p[k][2] <= tip && -p[k][0] >= edge; k++) k ? pen.lineTo(p[k][0] * m, p[k][1]) : pen.moveTo(p[k][0] * m, p[k][1]); pen.stroke();
        if (head < -900) continue; const tail = small ? 60 : 120; // the light: a bright head and a tail that fades
        for (let j = 1; j < k; j++) { const f = (head - p[j][2]) * dir, hot = f > 0 ? Math.exp(-f / tail * 2.4) : Math.exp(-f * f / 40); if (hot < .02) continue; pen.globalAlpha = gone * hot; pen.strokeStyle = '#ff6f45'; pen.beginPath(); pen.moveTo(p[j - 1][0] * m, p[j - 1][1]); pen.lineTo(p[j][0] * m, p[j][1]); pen.stroke(); }
        const at = p.findIndex(q => q[2] >= head); if (at > 0 && at < k) { pen.globalAlpha = gone; pen.fillStyle = '#ff7d57'; pen.beginPath(); pen.arc(p[at][0] * m, p[at][1], 3, 0, 7); pen.fill(); } pen.globalAlpha = gone; }
    }
    const frame = (now, dt) => { // the lines start at once, the mark as soon as the graphics card is ready for it
      if (!dots.ready) late = now; const t = now - late; lines = 1 - (1 - Math.min(1, now / .8)) ** 2;
      size(); if (!spots.length || dt === 0) lay();
      const ease = 1 - Math.exp(-dt / .25); mouse.x += (mouse.tx - mouse.x) * ease; mouse.y += (mouse.ty - mouse.y) * ease; mouse.on += (mouse.to - mouse.on) * ease;
      v.lamp = [mouse.x, mouse.y, mouse.on]; v.turn = [Math.sin(t * .38) * LOOP.turn * (1 - mouse.on * .5) + mouse.x / W * .7 * mouse.on + v.away * .9, .1 + Math.sin(t * .27 + 1) * LOOP.nod - mouse.y / 900 * mouse.on];
      if (!calm && t > next) { send(); next = t + 2.4; }
      heads.fill(-9); const P = pulses.map(() => [-90, 0]); tiles.forEach(e => e.classList.remove('lit'));
      // where light enters and leaves on the loop, measured along it: the far left and the far right of the mark
      const IN = 14.76 + 2 * 2.951 + 7.38, OUT = 7.38, ALL = 41.32;
      for (let i = runs.length - 1; i >= 0; i--) { const r = runs[i]; r.t += dt; const a = r.t / .95, way = (r.t - .85) * LOOP.pace * 1.15, full = ALL + ((OUT - IN) % ALL + ALL) % ALL, c = (way - ALL * .55) / LOOP.pace;
        if (a < 1.9) heads[r.from] = a; if (a < .35) tiles[r.from].classList.add('lit');
        const out = ((OUT - IN) % ALL + ALL) % ALL; // half way round
        if (way > 0) { const s = IN + way, fade = Math.min(1, way / 1.5) * Math.max(0, 1 - Math.max(0, way - out) / 9); P[i] = [s > ALL ? s - ALL : s, r.strong * fade]; }
        const b = (way - out) / LOOP.pace / .95; if (b > 0) heads[3 + r.to] = b; if (b > .85 && b < 1.5) tiles[3 + r.to].classList.add('lit'); if (b > 2.1) runs.splice(i, 1); }
      v.pulse = P; v.born = calm ? 1 : Math.min(1, t / .9); { const d = calm ? 1 : Math.min(1, t / INTRO); v.drawn = d < .5 ? 2 * d * d : 1 - (2 - 2 * d) ** 2 / 2; } v.away = calm ? 0 : Math.max(0, Math.min(1, (scrollY - box.offsetTop * .55) / (box.clientHeight * 1.15))); dots.draw(t); wires();
    };
    if (calm) { runs.push({ from: 1, to: 1, t: 2.2, strong: 1 }); }
    DOTS.loop(box, frame); if (calm) dots.then_(() => frame(0, 0)); addEventListener('resize', () => { spots = []; });
    const hero = document.querySelector('.hero'); hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = box.getBoundingClientRect(); mouse.tx = e.clientX - b.left - b.width / 2; mouse.ty = e.clientY - b.top - b.height / 2; mouse.to = 1; }); hero.addEventListener('pointerleave', () => { mouse.to = 0; });
    let at = 0; field?.addEventListener('input', () => { if (performance.now() - at > 320) { at = performance.now(); send(turnNo % 3, turnNo % 3); next += .6; } });
    window.adneckLoop = { send, dots, frame, runs };
  }
}
