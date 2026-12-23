/* Memory: a small chat. The first message is already written, Send starts the conversation: Adneck creates a month of ads, 30 small ones, then shows what it changed: three ads of last month turn into better ones in the same place, a wave of dots runs through them. The answers are already written as well, and the button comes under the last message.
   Nothing moves before somebody presses Send. The words and the ads are in index.html, the 30 small ads are one picture, assets/ads/month30.webp (10 x 3). */
{
  const T = { think: 900, each: 135, make: 650, read: 2300, turn: .95, after: 700 }; // milliseconds: how long it "types", the time from one small ad to the next, how long one is being made, how long the old ads stay to be read, the pause after the new ones. turn: seconds for the dots
  const root = document.querySelector('.learn'), card = root.querySelector('.card9'), talk = card.querySelector('.talk9'), log = card.querySelector('.log9'), [ask, first, many, second, why, third, row, fourth, yes, fifth, cta] = log.children, count = many.querySelector('b'), what = many.querySelector('p span'), grid = many.querySelector('ol'), bar = card.querySelector('.bar9'), lines = [...bar.querySelectorAll('p span')], send = bar.querySelector('button'), items = [...row.querySelectorAll('li')], shots = items.map(e => e.firstElementChild), pics = shots.map(e => [...e.children]), canvas = row.querySelector('canvas'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl = null, prog, U, tex = [], id = 0, last = 0, at = 0; const v = [0, 0, 0]; // at = how far the conversation is
  const wait = ms => new Promise(f => setTimeout(f, calm ? Math.min(ms, 60) : ms));

  /* ---------- the dots ---------- */
  function build() {
    const V = '#version 300 es\nprecision highp float;\n', sh = (t, c) => { const s = gl.createShader(t); gl.shaderSource(s, V + c); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s)); return s; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'out vec2 q; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; q = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `in vec2 q; uniform sampler2D a, b; uniform float p, px, side, round_, reach; uniform vec2 size, at; out vec4 color; const vec2 N = vec2(36., 64.); const vec3 PAPER = vec3(.953, .933, .894);
      float woven(vec2 c) { ivec2 i = ivec2(c) & 7; int v = 0, x = i.x ^ i.y, y = i.y; for (int k = 0; k < 3; k++) { v = v << 2 | ((x >> k & 1) << 1 | (y >> k & 1)); } return (float(v) + .5) / 64.; }
      vec3 pic() { vec2 g = q * N, id = floor(g), m = (id + .5) / N; float far = length((m + vec2(side, 0.) - at) * vec2(.5625, 1.)) / reach, l = clamp((p * 1.75 - far - woven(id) * .22) / .5, 0., 1.);
        if (l <= 0.) return texture(a, q).rgb; if (l >= 1.) return texture(b, q).rgb;
        float half_ = abs(l - .5) * 2., r = mix(.13, .5, smoothstep(0., .85, half_)), k = r * (1. - smoothstep(.5, 1., half_)); vec3 tone = l < .5 ? textureLod(a, m, 3.6).rgb : textureLod(b, m, 3.6).rgb; vec2 d = abs(g - id - .5) - (r - k); float e = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - k, in_ = clamp(.5 - e / px, 0., 1.);
        vec3 c = mix(PAPER, mix(tone, vec3(1., .39, .21), (1. - half_) * .35), in_); return mix(c, l < .5 ? texture(a, q).rgb : texture(b, q).rgb, smoothstep(.8, 1., half_)); }
      void main() { vec2 e = abs(q - .5) * size - size * .5 + round_; float out_ = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - round_; float in_ = clamp(.5 - out_, 0., 1.); color = vec4(pic() * in_, in_); }`));
    gl.linkProgram(prog); gl.useProgram(prog); U = Object.fromEntries(['a', 'b', 'p', 'at', 'px', 'side', 'round_', 'reach', 'size'].map(n => [n, gl.getUniformLocation(prog, n)])); gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1); gl.uniform1f(U.side, 0); gl.uniform1f(U.reach, 2.3); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.enable(gl.SCISSOR_TEST); tex = pics.map(() => []);
    pics.forEach((two, n) => two.forEach((i, s) => { i.loading = 'eager'; i.decode().then(() => queue = queue.then(() => new Promise(f => requestAnimationFrame(() => { load(i, n, s); f(); })))).catch(() => {}); }));
  }
  let queue = Promise.resolve(); // one picture in one frame
  function load(i, n, s) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex[n][s] = t; }
  const able = () => !calm && gl && !gl.isContextLost() && tex.every(t => t[0] && t[1]);
  function draw() { const r = Math.min(2, devicePixelRatio), w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const one = Math.round(shots[0].offsetWidth * r), round = parseFloat(getComputedStyle(shots[0]).borderRadius) * r;
    v.forEach((p, i) => { if (p >= 1) return; const x = Math.round(items[i].offsetLeft * r); gl.viewport(x, 0, one, h); gl.scissor(x, 0, one, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[i][0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[i][1]); gl.uniform1f(U.p, p); gl.uniform2f(U.at, -.15 - i * 1.25, .35); gl.uniform1f(U.px, 36 / one); gl.uniform2f(U.size, one, h); gl.uniform1f(U.round_, round); gl.drawArrays(gl.TRIANGLES, 0, 3); }); }
  const turn = () => new Promise(done => { if (!able()) { shots.forEach((e, i) => { e.classList.add('soft9', 'on9'); items[i].classList.add('fresh'); }); return done(); }
    last = performance.now(); const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; v.forEach((p, i) => { if (p >= 1) return; v[i] = Math.min(1, p + dt / T.turn); if (v[i] > .5) items[i].classList.add('fresh'); if (v[i] === 1) shots[i].classList.add('on9'); }); const busy = v.some(p => p < 1); if (busy) { draw(); requestAnimationFrame(step); } canvas.classList.toggle('busy', busy); if (!busy) done(); }; requestAnimationFrame(step); });

  /* ---------- the conversation ---------- */
  const show = e => { e.classList.add('in'); const more = e.offsetTop + e.offsetHeight + 18 - talk.clientHeight; if (more > up) { up = more; log.style.setProperty('--up', up); } }; let up = 0, over = false;
  const say = n => lines.forEach((e, i) => e.classList.toggle('on', i === n)), ready = on => { bar.classList.toggle('ready', on); send.disabled = !on; };
  const reply = async e => { e.classList.add('busy'); show(e); await wait(T.think); e.classList.remove('busy'); };
  async function go() { if (send.disabled) return; ready(false);
    const part = at++; say(1);
    if (part === 0) { card.classList.add('sent'); await wait(260); show(ask); await wait(520); await reply(first); await wait(260); show(many); await wait(450); await make(); await wait(500); await reply(second); await wait(500); say(2); ready(true); }
    else if (part === 1) { show(why); await wait(520); await reply(third); await wait(260); show(row); await wait(T.read); await turn(); await wait(T.after); await reply(fourth); await wait(400); say(3); ready(true); }
    else { show(yes); await wait(520); await reply(fifth); await wait(450); show(cta); over = true; } }

  /* ---------- a month of small ads ---------- */
  const small = Array.from({ length: 30 }, (_, n) => { const e = document.createElement('li'); e.style.cssText = `--x:${n % 10};--y:${n / 10 | 0}`; e.innerHTML = '<i></i><u></u>'; grid.append(e); return e; }), order = small.map((_, n) => n * 11 % 30); // spread over the whole field, the same every time
  const tell = n => { count.textContent = n < 30 ? n + ' of 30' : '30 of 30'; what.textContent = n < 30 ? 'Creating your ads' : 'Your ads for the month'; };
  let sheet = null; const fetchSheet = () => sheet ||= (async () => { const i = new Image(); i.src = grid.dataset.sheet; await i.decode().catch(() => {}); grid.style.setProperty('--sheet', `url("${i.src}")`); })();
  async function make() { await fetchSheet(); if (calm) { small.forEach(e => e.classList.add('made9', 'full9')); return tell(30); }
    let n = 0; await Promise.all(order.map(async (k, i) => { const e = small[k]; await wait(i * T.each); e.classList.add('make9'); await wait(T.make); e.classList.add('made9'); tell(++n); await wait(720); e.classList.add('full9'); e.classList.remove('make9'); })); }
  send.addEventListener('click', go);
  const lay = () => { card.style.setProperty('--mid', (card.clientHeight - bar.offsetHeight) / 2 - parseFloat(getComputedStyle(bar).bottom) + 'px'); }; lay(); new ResizeObserver(lay).observe(card);
  new IntersectionObserver((e, o) => { if (!e.at(-1).isIntersecting) return; o.disconnect(); fetchSheet(); if (!calm) gl = canvas.getContext('webgl2', { antialias: false }); if (gl) build(); /* only when somebody comes near */ else pics.flat().forEach(i => i.loading = 'eager'); }, { rootMargin: '1600px 0px' }).observe(root);
  // a conversation that is over starts from the beginning when somebody comes back later
  const reset = () => { at = up = 0; over = false; v.fill(0); log.style.setProperty('--up', 0); card.classList.remove('sent'); small.forEach(e => e.classList.remove('make9', 'made9', 'full9')); tell(0); [...log.children].forEach(e => e.classList.remove('in')); shots.forEach((e, i) => { e.classList.remove('on9', 'soft9'); items[i].classList.remove('fresh'); }); say(0); ready(true); };
  new IntersectionObserver(e => { if (!e.at(-1).isIntersecting && over) reset(); }).observe(card);
  window.adneckMemory = { go, get at() { return at; }, get ready() { return !send.disabled; } };
}
