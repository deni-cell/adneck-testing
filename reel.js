/* "Ads for whatever you sell": all the ads stand in one ring close round the headline, everywhere the same distance from the words. The nearest one is the largest, each one after it a little smaller.
   They are there before the section arrives and only float. Once it fills the screen, every bit of scroll turns the ring and the next ad leaves it: out to the right, growing a little as it comes towards you, and gone.
   The last three do not leave. When they are alone they sink with the page into the conversation of the next section (chat.js). Whatever part of an ad is inside the panel turns into a field of dots, so they arrive hidden.
   There the dots turn into the finished ads by themselves, one after another. Ads that Adneck sends later (chat.js) come out of the same dots, further down in the conversation. The page scrolls on as usual meanwhile.
   Scrolling back up runs it all backwards: the thread goes to its beginning, the ads turn into dots and fly back to the ring.
   Every ad stays upright all the way. An ad on the ring glows only while the mouse is on it, and the glow fades slowly, so it leaves a trail.
   All of it is drawn on one see-through canvas that lies over both sections, so the ads can cross the grid lines. With reduced motion, or without WebGL 2, it is a still picture. */
const FLY = {
  stay: 3,         // how many ads fly on to the next section: the last ones in the page
  follow: .13,     // seconds the ads need to catch up with the scroll
  float: 1,        // how much the ads float
  whole: .94,      // how much of the height of the screen the ring takes
  first: .178,     // width of the nearest ad, as a part of the height of the screen
  apart: [.84, .96], // distance between two ads side by side, in the row under the words and in the one above them: 1 is edge to edge, less overlaps
  above: .58,      // distance between two ads above each other, as a part of their height
  round: 320,      // how much of the ring is filled, in degrees. The rest is the opening on the right
  swap: 1.35,      // seconds for a new ad to come out of the dots
  leave: 1.6,      // how long an ad takes to leave, in ads: more than 1 and the next one starts before it is gone
  nearer: .35,     // how much it grows on the way out
  warm: .09, cool: .7, // seconds for the glow to come, and to go
  scan: 2.3,       // seconds until all three ads are shown
  round8: 10,      // how round the corners of an ad are once it is in the conversation, as in styles.css (8 on phones)
};
const unit = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, p) => a + (b - a) * p, smooth = p => p * p * (3 - 2 * p), glide = p => p * p * p * (p * (p * 6 - 15) + 10), DEG = Math.PI / 180;

Promise.all([...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet || new Promise(done => { l.addEventListener('load', done); l.addEventListener('error', done); }))).then(() => {
  const section = document.querySelector('.fly'), run = section.querySelector('.run'), pin = section.querySelector('.pin'), list = [...section.querySelectorAll('.sheets img')], words = section.querySelector('.words'), canvas = document.createElement('canvas');
  const still = matchMedia('(prefers-reduced-motion: reduce), (max-height: 479px)'); still.addEventListener('change', () => location.reload());
  const N = list.length, jobs = document.querySelector('.jobs'), panel = jobs.querySelector('.panel'), stage = jobs.querySelector('.hold'), slots = [...jobs.querySelectorAll('[data-b="m-0"] .slot')], chat = window.adneckChat;
  let gl = null; // from the graphics card only once the opening is on the screen
  if (DOTS.none ??= !window.WebGL2RenderingContext) { section.classList.add('plain'); return; } if (!still.matches) jobs.classList.add('wait');
  const air = document.createElement('div'); air.className = 'air'; air.setAttribute('aria-hidden', 'true'); air.append(canvas); if (still.matches) pin.append(air); else section.parentElement.prepend(air); section.classList.add('live'); // it scrolls with the page until the section fills the screen, then it stays, so the ads never trail behind the words

  /* ---------- one ad: a flat, upright picture, and behind it a soft shadow and the glow ---------- */
  const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + code); gl.compileShader(s); return s; };
  let U, sharp; function build() {
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, `
    in vec2 g; uniform vec2 size, stage, at; uniform float pad; out vec2 q;
    void main() { q = g * (size + pad * 2.); vec2 p = (q + at) / stage * 2.; gl_Position = vec4(p.x, -p.y, 0., 1.); }`));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
    in vec2 q; uniform sampler2D ad; uniform vec2 size, lamp; uniform float pad, px, fade, soft, back, show, glow, veil, bend, edge, band, open, time; uniform vec3 from; out vec4 color; // everything in pixels of the page, q from the middle of the ad
    const vec3 KILN = vec3(1., .39, .21); const vec2 CELLS = vec2(45., 80.);
    float order(vec2 c) { ivec2 i = ivec2(c) & 7; int v = 0, x = i.x ^ i.y, y = i.y; for (int k = 0; k < 3; k++) { v = v << 2 | ((x >> k & 1) << 1 | (y >> k & 1)); } return (float(v) + .5) / 64.; } // the woven order in which the dots change
    vec3 dots() { // hidden: a slow field of dots. Then each dot takes the colour of the ad, grows into a square, and the square becomes the picture
      vec3 full = texture(ad, q / size + .5).rgb; vec2 g = (q / size + .5) * CELLS, id = floor(g), at = (id + .5) / CELLS, m = at * vec2(9., 16.); float o = order(id);
      float seen = max(1. - clamp(((at.y - .5) * size.y - edge) / band, 0., 1.), clamp((open * 1.45 - length((at - from.xy) * vec2(9., 16.)) / from.z) / .45, 0., 1.)), l = clamp((seen * 1.4 - o) / .4, 0., 1.);
      if (l >= 1.) return full;
      m += vec2(from.y * 47., from.x * 31. + from.y * 19.); vec2 w = m * .19 + vec2(sin(m.y * .31 + time * .23), cos(m.x * .37 - time * .19)) * .75; float n = .5 + .5 * sin(w.x * 2.1 + w.y * 1.5 + sin(w.y * 2.3 - time * .27) * 1.1); n = pow(n, 1.9);
      float level = floor(n * 4. + o * .999) / 4.; vec3 idle = level < .2 ? vec3(.19, .19, .197) : level < .4 ? vec3(.30, .28, .275) : level < .6 ? vec3(.47, .30, .24) : level < .9 ? vec3(.80, .36, .22) : vec3(1., .54, .38);
      float a = smoothstep(0., .62, l), r = mix(.15 + .16 * level, .5, a), k = mix(r, 0., a); vec2 d = abs(g - id - .5) - (r - k); float e = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - k, aa = px * CELLS.x / size.x;
      vec3 tone = textureLod(ad, at, 3.6).rgb, dot_ = mix(idle, tone, a) + vec3(1., .5, .33) * a * (1. - a) * .55 * open; float in_ = max(clamp(.5 - e / aa, 0., 1.), smoothstep(.9, 1., a));
      return mix(mix(vec3(.082, .082, .086), dot_, in_), full, smoothstep(.62, 1., l)); }
    void main() {
      vec2 to = lamp - q, e = abs(q) - size * .5; float near = glow * mix(.42, 1., exp(-dot(to, to) / (size.x * size.x * .55))); // brightest where the mouse is, or was
      if (back > 0.) { float r = size.x * .13, l = length(max(e + r, 0.)), a = 1. - smoothstep(0., r + pad * .8, l), o = max(l - r, 0.), h = exp(-o * o / (pad * pad * .13)) * .62 + exp(-o / (pad * .11)) * .3;
        h *= (1. - smoothstep(pad * .6, pad, o)) * near; color = vec4(KILN * h, max(a * a * .56, h * .3)) * show; return; }
      vec3 c = veil > 0. ? dots() : texture(ad, q / size + .5, soft).rgb; c += (c * .9 + .06) * KILN * near * .2; c = mix(c, vec3(.0745, .0745, .0784), fade * (1. - glow * .7));
      float in_ = min(-e.x, -e.y); c = mix(c, vec3(1., .64, .48), (1. - smoothstep(1., 2., in_)) * near);
      vec2 cover = clamp(-e / px + .5, 0., 1.), v = e + bend; float all = bend > .5 ? clamp(.5 - (length(max(v, 0.)) + min(max(v.x, v.y), 0.) - bend) / px, 0., 1.) : cover.x * cover.y; color = vec4(c, 1.) * show * all; }`)); // px: one pixel of the screen, so the edges stay smooth while an ad floats
  gl.linkProgram(prog); gl.useProgram(prog);
  U = Object.fromEntries(['size', 'stage', 'at', 'pad', 'px', 'fade', 'soft', 'back', 'show', 'lamp', 'glow', 'veil', 'bend', 'edge', 'band', 'open', 'time', 'from'].map(n => [n, gl.getUniformLocation(prog, n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW);
  const g = gl.getAttribLocation(prog, 'g'); gl.enableVertexAttribArray(g); gl.vertexAttribPointer(g, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  }
  let built = false; const prepare = () => { if (built) return; built = true; gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); build(); gl.viewport(0, 0, canvas.width, canvas.height); }; DOTS.after(prepare);

  const tags = document.createElement('div'); tags.className = 'tags'; air.append(tags);
  const ads = list.map((img, i) => ({ img, slot: slots.findIndex(x => x.dataset.ad === img.dataset.ad), tag: (() => { const t = document.createElement('p'); t.innerHTML = `<b>${img.dataset.what}</b>`; tags.append(t); return t; })(), tex: null, seen: 0, beat: i * 2.4, heat: 0, open: 0, back: 1, home: false, show: 0, lamp: [0, 0] }));
  // for each of the three places. from: the middle of the part that does the work, and the distance to the farthest corner. That is where a picture starts to show, and it stays the same for each place
  const tex = {}, middle = [[.67, .345, 0], [.5, .715, 0], [.505, .2, 0]].map(([x, y]) => [x, y, Math.hypot(Math.max(x, 1 - x) * 9, Math.max(y, 1 - y) * 16)]); for (const a of ads) if (a.slot >= 0) a.from = middle[a.slot];
  let loading = false;
  async function load() { // one after another, so no single frame has to take in two pictures
    if (loading) return; loading = true; prepare(); for (const i of panel.querySelectorAll('img')) { i.loading = 'eager'; i.decode().catch(() => {}); }
    const more = still.matches ? [] : chat.later.map(([n]) => ({ name: n, get img() { return chat.picture(n); } })); // the ads the conversation shows later
    for (const a of [...ads, ...more]) {
      try {
        a.img.loading = 'eager'; await a.img.decode(); const pic = await createImageBitmap(a.img);
        await new Promise(done => still.matches ? done() : requestAnimationFrame(done));
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); pic.close(); if (a.name) tex[a.name] = t; else { a.tex = t; tex[a.img.dataset.ad] = t; } go(); if (still.matches) draw(0, 0, 1);
      } catch { /* a picture that does not arrive is left out */ }
      if (gl.isContextLost()) return;
    }
  }

  /* ---------- the way ---------- */
  /* The ring is a rounded oval. f is how far round an ad is: 0 is where the ads leave it (low on the right, on phones under the words), then under the words, left, above, and 1 is back at the opening. */
  let W = 1, H = 1, VH = 1, slim = false, size = 180, travel = 1, land = 1, top = 0, dpr = 1, wide = 1, narrow = 1, start = 0, full = 360, ring = [0, 360], round = 10, limit = 1, lines = 1, rim = 1, dip = 0; const OUT = N - FLY.stay;
  const small = f => { f = unit(f); const k = 1 - .88 * f + 1.05 * f * f - .69 * f * f * f; return slim ? mix(1, k, .8) : k; }; // the width of an ad f round the ring, as a part of the first: quickly smaller, then almost even, then quickly smaller again
  const bow = v => Math.sign(v) * Math.abs(v) ** .86, high = 16 / 9;
  const more = (a, b, s) => (a + b + Math.sqrt((a - b) ** 2 + s * s)) / 2; // the larger of the two, without a corner where they change over
  const place = (d, w) => { const c = Math.cos(d * DEG), v = Math.sin(d * DEG), h = w * high / 2, x = bow(c) * wide * narrow, least = limit + h, y = Math.abs(bow(v)) * more(least, rim - (v < 0 ? dip : 0) - h, 14), clear = smooth(unit((lines + 190 + w / 2 - Math.abs(x)) / 180)) * smooth(unit(Math.abs(v) * 2)); return [x, Math.sign(v) * mix(y, more(y, least, 14), clear), w]; }; // the outer edges follow the oval, so large and small ads line up. Above and under the lines of text they keep clear of them
  const angle = f => { const n = ring.length - 1, v = unit(f) * n, i = Math.min(n - 1, Math.floor(v)); return mix(ring[i], ring[i + 1], v - i); };
  const spot = (f, grow = 1) => place(angle(f), size * small(f) * grow);
  function measure() {
    W = still.matches ? pin.clientWidth : document.documentElement.clientWidth; VH = pin.offsetHeight; H = still.matches ? VH : innerHeight; slim = W < 861; round = W < 641 ? FLY.round8 - 2 : FLY.round8;
    limit = (words.lastElementChild.offsetTop + words.lastElementChild.offsetHeight - words.firstElementChild.offsetTop) / 2 + (slim ? 40 : 34); // no ad comes closer to the words than this
    const text = document.createRange(); text.selectNodeContents(words.lastElementChild); lines = text.getBoundingClientRect().width / 2;
    start = slim ? 62 : 33; full = slim ? 360 : FLY.round; rim = slim ? VH / 2 - 12 : (VH / 2 - 30) * FLY.whole; size = Math.min(VH * FLY.first, W * .3, (rim - limit) / high);
    dip = size * high * (small(.2) - small(.66)); words.style.transform = `translateY(${(-dip / 2).toFixed(1)}px)`; // the ads above the words are smaller, so they come down by that much: the same distance to the words above and below. Then the whole of it is centred again
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (W * H)));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; if (!still.matches) { air.style.height = H + 'px'; air.style.marginBottom = -H + 'px'; } gl?.viewport(0, 0, canvas.width, canvas.height);
    top = still.matches ? 0 : parseFloat(getComputedStyle(pin).top) || 0; travel = Math.max(1, run.offsetHeight - pin.offsetHeight);
    // the size is given, so the width of the ring is worked out: just as wide as it has to be for all of them to stand evenly, each the same part of its own width (or height) from the next
    const walk = () => { let sum = [0], last = place(start, size); for (let d = 1; d <= full; d++) { const s = sum[d - 1], q = place(start + d, size * small(s / N)), dx = Math.abs(q[0] - last[0]), dy = Math.abs(q[1] - last[1]), l = Math.hypot(dx, dy) || 1e-6; sum.push(s + l / (Math.min(mix(...FLY.apart, smooth(unit(.5 - Math.sin((start + d) * DEG) * 1.2))) * l / (dx || 1e-6), FLY.above * high * l / (dy || 1e-6)) * q[2])); last = q; } return sum; };
    narrow = 1; let lo = slim ? W * .5 + size * .52 : W * .15, hi = slim ? W * 1.2 : W / 2 - size * .3, sum; for (let i = 0; i < 18; i++) { wide = (lo + hi) / 2; sum = walk(); if (sum[full] > N) hi = wide; else lo = wide; }
    ring = []; for (let i = 0, d = 0; i <= 360; i++) { const at = sum[full] * i / 360; while (d < full - 1 && sum[d + 1] < at) d++; ring.push(start + d + unit((at - sum[d]) / (sum[d + 1] - sum[d]))); }
    const t = run.getBoundingClientRect().top, deep = panel.getBoundingClientRect().top - jobs.getBoundingClientRect().top; land = Math.max(travel + VH * .6, jobs.getBoundingClientRect().top - t + Math.min(deep - 90, 40, Math.max(0, deep + panel.offsetHeight + 28 - VH))); // the scroll at which the three have landed: the panel is (almost) whole on the screen
  }
  /* p = how many ads have left (it runs on until the last of them is off the screen), y = where the stage is on the canvas, q = how far the three are on their flight */
  const LAST = OUT + 1;
  /* where the three have landed. Once somebody has said something the conversation belongs to them: moving the page a bit must not touch it, so the ads leave only when most of the panel is out of sight. That stays so until they have left */
  let goal = 1, early = false; function aim(gone) { const near = Math.max(travel + VH * .25, land - VH * .6); if (chat.begun) early = true; else if (gone < mix(travel, near, .8)) early = false; goal = early ? near : land; }
  function where() {
    if (still.matches) return { p: 0, y: 0, q: 0, gone: 0 }; const gone = top - run.getBoundingClientRect().top, y = pin.getBoundingClientRect().top - air.getBoundingClientRect().top;
    aim(gone); const v = unit((gone / travel - .02) / .92), a = (N + 1) ** .66, left = a - (a - FLY.stay ** .66) * v; // the ring turns further for each ad the fewer there are, so the later ones get more of the scroll. At the end the three have a moment for themselves
    return { p: N + 1 - left ** (1 / .66), y, q: unit((gone - travel) / (goal - travel) * 1.003), gone };
  }
  const settle = p => { const s = Math.min(2, Math.max(0, p - OUT + 1)); return p < OUT - 1 ? p : OUT - 1 + s - s * s / 4; }; // the ring itself comes to rest softly when the last ad has let go

  /* ---------- the glow: only under the mouse ---------- */
  let mouse = null; const hover = matchMedia('(hover: hover) and (pointer: fine)');
  addEventListener('pointermove', e => { if (hover.matches && e.pointerType !== 'touch') { mouse = [e.clientX, e.clientY]; if (still.matches) embers(); } }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
  function touch(order, dt, calm) { // the ad on top under the mouse warms up. All the others cool down, slowly
    let on = null, box = canvas.getBoundingClientRect(), x = 0, y = 0; if (mouse && !calm) { x = mouse[0] - box.left - W / 2; y = mouse[1] - box.top - H / 2; for (const [a, o] of order) if (o.show > .5 && Math.abs(x - o.x) < o.w / 2 && Math.abs(y - o.y) < o.w * high / 2) on = a; }
    for (const [a, o] of order) { if (a === on) { const to = [x - o.x, y - o.y], k = a.heat < .02 ? 1 : 1 - Math.exp(-dt / .07); a.lamp = [mix(a.lamp[0], to[0], k), mix(a.lamp[1], to[1], k)]; } a.heat = mix(a.heat, a === on ? 1 : 0, 1 - Math.exp(-dt / (a === on ? FLY.warm : calm ? .12 : FLY.cool))); if (a.heat < .004) a.heat = 0; }
    for (const a of ads) if (a.heat && !order.some(o => o[0] === a)) a.heat = 0;
  }

  /* one ad with its shadow, its glow and its tag. o: x, y from the middle of the window, w = its width, fade and so on */
  function sheet(a, o) {
    const { x, y, w } = o, h = w * high, pad = Math.max(26, w * .26), glow = a.heat * o.show;
    gl.uniform2f(U.size, w, h); gl.uniform2f(U.at, x, y); gl.uniform2f(U.lamp, ...a.lamp); gl.uniform1f(U.glow, glow); gl.uniform1f(U.veil, o.veil ? 1 : 0); gl.uniform1f(U.bend, o.bend || 0); if (o.veil) { gl.uniform1f(U.edge, o.edge); gl.uniform1f(U.band, o.band); gl.uniform1f(U.open, a.show); gl.uniform3f(U.from, ...a.from /* one pattern for each place, whichever ad is in it */); } gl.uniform1f(U.fade, unit(o.fade)); gl.uniform1f(U.soft, o.soft || 0); gl.uniform1f(U.px, 1 / dpr); gl.bindTexture(gl.TEXTURE_2D, a.tex);
    gl.uniform1f(U.show, o.show * (o.lift ?? 1)); gl.uniform1f(U.back, 1); gl.uniform1f(U.pad, pad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform1f(U.show, o.show); gl.uniform1f(U.back, 0); gl.uniform1f(U.pad, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    a.o = { ...o, x: x + W / 2, y: y + H / 2, h, heat: a.heat };
    if (o.tag < .01) { a.tag.style.visibility = 'hidden'; return; } // its tag sits on the top left corner
    a.tag.style.visibility = 'visible'; a.tag.style.opacity = o.tag.toFixed(3); a.tag.style.zIndex = Math.round(w); a.tag.style.transform = `translate3d(${(x - w / 2 + W / 2 + w * .05).toFixed(2)}px,${(y - h / 2 + H / 2).toFixed(2)}px,0) scale(${o.tagSize.toFixed(3)}) translateY(-72%)`;
    const lit = Math.round(glow * 12) / 12; if (a.lit !== lit) a.tag.style.setProperty('--near', a.lit = lit); // painted again only when there is something to see
  }
  const middleOf = () => VH / 2 - H / 2 - dip / 2;
  function draw(p, y, time, q = 0, dt = 0) {
    prepare();     gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.stage, W, H); gl.uniform1f(U.time, time); for (const a of ads) a.o = null;
    const middle = y + middleOf(), shown = new Set(), order = [], flown = q > 0, base = air.getBoundingClientRect().top, turn = settle(p), n = N - turn, last3 = slim ? unit((turn - OUT + 1.8) / 1.8) : 0, alone = smooth(last3), // on phones the ring is wider than the screen, so the last three come to places of their own: one above the words, two under them
      grow = Math.min(1.16, (N / n) ** .1);
    narrow = slim ? mix(1, Math.min(1, (W * .5 + size * .52) / wide), smooth(unit((turn - OUT + 7) / 7))) : 1; // it closes in for the last ones, just so far that nothing passes beside the words
    const pose = (a, u, screenY) => { // u = ads still in front of it. Below 0 it is on its way out
      const e = unit(-u / FLY.leave), f = Math.max(0, u) / n, t = time + a.beat, far = FLY.float * (slim ? .7 : 1); let [x, yy, w] = spot(f, grow);
      if (e > 0) { // a curve that starts in the direction and at the speed of the ring, bends to the right and speeds up
        const s = spot(.12 / n, grow), way = FLY.leave / .12, vx = (x - s[0]) * way, vy = (yy - s[1]) * way, big = 1 + FLY.nearer * e ** 1.5, x1 = W / 2 + w * (1 + FLY.nearer) * .5 + 60, y1 = slim ? yy + VH * .03 : yy - VH * .07, e2 = e * e, e3 = e2 * e, a0 = 2 * e3 - 3 * e2 + 1, a1 = e3 - 2 * e2 + e, a2 = 3 * e2 - 2 * e3, a3 = e3 - e2;
        x = a0 * x + a1 * vx + a2 * x1 + a3 * (x1 - x) * 1.9; if (slim) yy += w * (big - 1) * high / 2; yy = a0 * yy + a1 * vy + a2 * y1 + a3 * -VH * (slim ? 0 : .03); w *= big; }
      if (alone && a.slot >= 0) { const side = a.slot - 1, big = Math.min(W * .4, size * 1.12), low = limit + big * high / 2; w = mix(w, big, alone); const early = side < 0 ? .3 : 0; yy = mix(yy, side ? low + 16 * (1 - last3) : -low, smooth(unit((last3 - early) / .5))); x = mix(x, side * W * .235, side ? smooth(unit((last3 - .5) / .5)) : alone);
        const beside = smooth(unit((limit + 16 + w * high / 2 - Math.abs(yy)) / 150)); if (beside) x = mix(x, (x < 0 ? -1 : 1) * Math.max(Math.abs(x), lines + w / 2 + 14), beside); } /* the one from the left goes down outside the screen, then comes in under the words */
      const sway = [(Math.sin(t * .43) * 3 + Math.sin(t * .71 + 1.3) * 1.5) * far, (Math.sin(t * .62 + 1) * 5 + Math.sin(t * .37 + 2.1) * 3) * far]; // it floats: two slow waves on top of each other, so it never looks like a loop
      return { e, f, sway, x, y: screenY + yy, w, fade: .36 * smooth(unit((f - .4) / .6)), soft: e * .7 };
    };
    for (let i = 0; i < N; i++) { const a = ads[i], u = i >= OUT ? i - turn : i - p - q * 12; if (!a.tex || u <= -FLY.leave || flown && a.slot >= 0) continue; const o = pose(a, u, middle); a.seen = still.matches || base > H * .9 ? 1 : Math.min(1, a.seen + .06); /* only when a picture arrives late */ o.x += o.sway[0]; o.y += o.sway[1];
      o.show = a.seen; o.tag = o.show * (1 - alone) * unit(1 - o.e * 2.5) * (slim ? unit((.17 - o.f) / .04) : unit((.82 - o.f) / .1)); o.tagSize = slim ? .84 : mix(.86, 1, unit((o.w / size - .5) * 2)) * Math.min(1, Math.max(.84, size / 170)); order.push([a, o]); }
    order.sort((a, b) => a[1].w - b[1].w);
    // the flight: from their place on the ring to their slot in the panel. They drift over their slots while the page moves on, then sink into them as the panel rises. One soft movement, straight up and down, floating until they are home.
    // An ad is hidden from the edge of the panel downwards: a wide soft edge at first, a narrow one when it lands
    if (flown) { const lid = panel.getBoundingClientRect().top - base - H / 2; for (const a of ads) { if (a.slot < 0 || !a.tex) continue; const b = slots[a.slot].getBoundingClientRect(), late = (slim ? [.12, .05, 0] : [.03, 0, .015])[a.slot], w = unit((q - late) / .88); a.home = w >= 1; a.show = a.open * a.back; a.down = a.home && a.show >= 1; if (a.down) continue;
      const o = pose(a, ads.indexOf(a) - turn, middleOf()), side = a.slot - 1, up = glide(unit(w / .74)), sink = slim || side ? up : glide(unit(w / .56)) /* the one from the top has farther to go, so it is quicker: all three meet the panel together */, f = glide(unit((w - .2) / .8)), bx = b.left + b.width / 2 - W / 2, by = b.top - base + b.height / 2 - H / 2, my = middleOf() + VH * (slim && !side ? .025 : -.02), calm = 1 - smooth(unit((w - .55) / .45));
      o.x = mix(o.x, slim ? mix(side * W * .27, bx, f) : bx, up) + o.sway[0] * calm; o.y = mix(mix(o.y, my, sink), by, f) + o.sway[1] * calm; o.w = mix(o.w, slim ? mix(Math.min(W * .36, VH * .25), b.width, f) : b.width, up); o.fade *= 1 - up; o.soft = 0;
      o.veil = true; o.bend = round * smooth(unit((w - .55) / .4)); o.edge = lid - o.y; o.band = Math.max(4, mix(o.w * high * .5, Math.min(o.w * high * .5, (by - b.height / 2 - lid) * .8), smooth(unit((w - .4) / .6)))); o.lift = 1 - smooth(unit((w - .85) / .15)); o.show = a.seen = 1; o.tag = 0; order.push([a, o]); } }
    if (flown) for (const a of fresh) { const b = a.el.getBoundingClientRect(); order.push([a, { x: b.left + b.width / 2 - W / 2, y: b.top - base + b.height / 2 - H / 2, w: b.width, fade: 0, soft: 0, bend: round, veil: true, edge: -1e5, band: 4, lift: 0, show: 1, tag: 0 }]); }
    if (q >= 1) { const c = chat.view.getBoundingClientRect(); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(c.left * dpr), Math.floor((H - c.bottom + base) * dpr), Math.ceil(c.width * dpr), Math.ceil(c.height * dpr)); } // nothing is drawn outside the messages
    touch(order, dt, flown); for (const [a, o] of order) { shown.add(a); sheet(a, o); }
    for (const a of ads) if (!shown.has(a)) a.tag.style.visibility = 'hidden';
    for (const a of ads) if (a.slot >= 0) slots[a.slot].classList.toggle('down', flown && !!a.down); // once it has landed the picture in the page takes over
  }
  let ember = 0, ago = 0; function embers() { if (ember) return; ago = performance.now(); const f = now => { ember = 0; const dt = Math.min(.05, (now - ago) / 1000); ago = now; draw(0, 0, 1, 0, dt); if (ads.some(a => a.heat > 0 && a.heat < .996)) ember = requestAnimationFrame(f); }; ember = requestAnimationFrame(f); } // the still picture is drawn again only while a glow comes or goes

  /* ---------- the panel the three land in: hidden behind their dots, they are shown one after another ---------- */
  const WAIT = -.1; let seen = false, scan = WAIT; /* a short pause first */
  function showTo(v) { // each ad needs .44 of the whole, the next one starts .27 later
    scan = v; for (const a of ads) if (a.slot >= 0) a.open = unit((v - a.slot * .27) / .44); seen = v >= 1; chat.arrive(v); }
  function restart() { for (const a of ads) if (a.slot >= 0) a.down = false; showTo(WAIT); chat.hide(); }
  function play(dt, q) {
    for (const a of ads) a.back = unit((q - .87) / .07); // on the way back up they turn into dots again as they leave their places, all three together, and come out of the panel as they went in
    if (q < .87 && scan > WAIT && !chat.begun) restart(); // whoever comes back sees it again
    chat.place(q < .995 || !seen, smooth(unit((q - .945) / .05))); chat.tick(dt);
    if (q > .945 && !seen && chat.awake) { const to = scan + dt / FLY.scan; showTo(to > .995 ? 1 : to); }
  }
  /* new ads in the conversation come out of the dots as well, wherever their place is at that moment */
  let fresh = []; const forget = e => { fresh = fresh.filter(a => a.el !== e); };
  if (!still.matches) chat.link({
    reveal(el, name, place, wait) { forget(el); if (!tex[name]) { el.classList.add('down'); return; } fresh.push({ el, tex: tex[name], from: middle[place], wait, show: 0, heat: 0, lamp: [0, 0], tag: document.createElement('p') }); },
    drop: forget, again: restart,
  });
  function grow(dt) { if (!chat.awake) return; for (const a of fresh) if ((a.wait -= dt) < 0) a.show = Math.min(1, a.show + dt / FLY.swap); for (const a of fresh) if (a.show >= 1) { a.el.classList.add('down'); forget(a.el); } }

  /* ---------- follow the scroll while the section is near the screen ---------- */
  let cur = null, flight = 0, raf = 0, last = 0, clock = 0, near = false;
  const step = now => { raf = 0; if (!near) return; prepare(); if (gl.isContextLost()) return; const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; clock += dt; const to = where(); if (cur === null) { cur = to.p; flight = to.q; } const k = 1 - Math.exp(-dt / FLY.follow); cur = mix(cur, to.p, k); flight = Math.abs(to.q - flight) < .002 ? to.q : mix(flight, to.q, to.q < 1 ? k : 1 - Math.exp(-dt / mix(FLY.follow, .05, unit((to.gone - goal) / VH * 4)))); /* somebody in a hurry is not kept waiting */
    jobs.style.setProperty('--in', smooth(unit((flight - .62) / .3)).toFixed(3)); words.style.opacity = (1 - smooth(unit((flight - .005) / .085))).toFixed(3); play(dt, flight); grow(dt); draw(cur, to.y, clock, flight, dt); raf = requestAnimationFrame(step); };
  function go() { if (near && !raf && !still.matches) { last = performance.now(); raf = requestAnimationFrame(step); } }
  let due = 0, box = ''; const fit = () => { due ||= requestAnimationFrame(() => { due = 0; const s = [document.documentElement.clientWidth, innerHeight, pin.offsetHeight, run.offsetHeight, panel.offsetHeight, stage.offsetHeight, jobs.offsetHeight, devicePixelRatio].join(); if (s === box) return; box = s; measure(); if (still.matches) draw(0, 0, 1); }); };
  if (!still.matches) chat.hide(); measure(); box = ''; fit(); addEventListener('resize', fit); const sizes = new ResizeObserver(fit); sizes.observe(run); sizes.observe(panel);
  new IntersectionObserver(a => { if (a[a.length - 1].isIntersecting) DOTS.after(load); }, { rootMargin: '1800px 0px' }).observe(section);
  if (!still.matches) { const spots = new Map(), look = new IntersectionObserver(a => { for (const e of a) spots.set(e.target, e.isIntersecting); const was = near; near = [...spots.values()].some(Boolean); air.style.visibility = near ? '' : 'hidden'; if (!near) for (const a of ads) a.tag.style.visibility = 'hidden'; if (near && !was) { cur = null; go(); } }, { rootMargin: '400px 0px' }); look.observe(run); look.observe(stage); }
  // a phone may take the graphics memory back while the page is in the background: set everything up again
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; for (const a of ads) { a.tex = null; } for (const n in tex) delete tex[n]; });
  canvas.addEventListener('webglcontextrestored', () => { build(); measure(); loading = false; load(); });
  window.adneckFly = { where, FLY, drawn: () => ads.filter(a => a.o).map(a => ({ ad: a.img.dataset.ad, what: a.img.dataset.what, ...a.o })), get p() { return cur; }, get q() { return flight; }, get scan() { return scan; }, ready: () => ads.every(a => a.tex), size: () => ({ W, H, VH, top, travel, land, size, wide, rim, limit, dpr }) };
});
