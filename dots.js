/* The one material of this page: a grid of dots. A small picture (one pixel for every dot) is drawn first, then every pixel becomes a dot: its colour is the colour of the dot, its alpha the size.
   DOTS.make(canvas, { cell, scene }) — scene is GLSL that fills in `vec4 dot(vec2 at)`: at = the middle of the dot in pixels from the middle of the canvas, y down. rgb = colour, a = size: .7 and the dots touch, 1 and they are one plain colour.
   Returns null without WebGL 2. Nothing runs by itself: the caller says when to draw.
   The graphics card prepares its programs in the background, the page never waits for them: until then draw() only remembers that somebody asked. With `now` it starts at once (the opening), all the others start after the opening, or as soon as they are drawn. */
window.DOTS = {
  /* work that can wait until the opening is on the screen: one piece at a time, or all of it as soon as somebody scrolls */
  after: (() => { let list = [], open = false, id = 0, pause = 300; const next = () => { id = 0; list.shift()?.(); if (list.length) id = setTimeout(next, pause); }, start = () => { open = true; if (!id) next(); }; for (const e of ['scroll', 'wheel', 'touchstart', 'keydown']) addEventListener(e, () => { pause = 20; if (open && id) { clearTimeout(id); id = 0; } start(); }, { once: true, passive: true }); addEventListener('load', () => setTimeout(start, 1500), { once: true }); return f => { list.push(f); if (open && !id) id = setTimeout(next, 0); }; })(),
  make(canvas, { cell = 7, scene, uniforms = {}, dpr = 2, now = false }) {
    if (DOTS.none ??= !window.WebGL2RenderingContext || (() => { try { return !!sessionStorage.noDots; } catch { return true; } })()) return null; let gl = null, side = null, set = false, dead = false, asked = null; const wait = [];
    const HEAD = '#version 300 es\nprecision highp float;\n', VERT = HEAD + 'void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }';
    const program = code => { const p = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, HEAD + code]]) { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); return p; };
    let A, B, tex, fbo, W = 0, H = 0, gx = 0, gy = 0, C = cell, R = 1;
    const kinds = Object.entries(uniforms).map(([n, v]) => `uniform ${Array.isArray(v) ? (Array.isArray(v[0]) ? `vec${v[0].length} ${n}[${v.length}]` : `vec${v.length} ${n}`) : `float ${n}`};`).join(' ');
    function build() {
      A = program(`uniform vec2 grid; uniform float cell, time; ${kinds} out vec4 color;
        const vec3 KILN = vec3(1., .388, .212), PAPER = vec3(.957, .945, .914), PAGE = vec3(.0745, .0745, .0784);
        float woven(vec2 c) { ivec2 i = ivec2(c) & 7; int v = 0, x = i.x ^ i.y, y = i.y; for (int k = 0; k < 3; k++) { v = v << 2 | ((x >> k & 1) << 1 | (y >> k & 1)); } return (float(v) + .5) / 64.; }
        float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        ${scene}
        void main() { vec2 id = floor(gl_FragCoord.xy); color = dot((id + .5 - grid * .5) * cell); }`.replace(/\bdot\(vec2 at\)/, 'dot_(vec2 at)').replace('color = dot(', 'color = dot_('));
      B = program(`uniform sampler2D small; uniform vec2 grid, size; uniform float cell, ratio; out vec4 color;
        void main() { vec2 p = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - size * .5) / ratio, g = p / cell + grid * .5, id = floor(g); if (id.x < 0. || id.y < 0. || id.x >= grid.x || id.y >= grid.y) { color = vec4(0.); return; }
          vec4 c = texelFetch(small, ivec2(id), 0); float d = length(g - id - .5), aa = .75 / (cell * ratio), in_ = c.a <= .004 ? 0. : max(clamp((c.a * .72 - d) / (aa * 2.) + .5, 0., 1.), smoothstep(.94, .995, c.a)); color = vec4(c.rgb * in_, in_); }`);
      tex = gl.createTexture(); fbo = gl.createFramebuffer(); W = 0; set = false; check();
    }
    const check = () => { if (gl.isContextLost() || set) return; if (side && ![A, B].every(p => gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR))) { requestAnimationFrame(check); return; }
      for (const p of [A, B]) if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n')); set = true; if (asked !== null) me.draw(asked); wait.splice(0).forEach(f => f()); };
    const begin = () => { if (gl || dead) return; gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) { gl = null; dead = true; if (now) { sessionStorage.noDots = 1; location.reload(); } return; } /* no graphics card after all: once more, with still pictures */ side = gl.getExtension('KHR_parallel_shader_compile'); build(); };
    const at = {}, put = (p, n, v) => { const l = at[n + (p === A)] ??= gl.getUniformLocation(p, n); if (l == null) return; if (Array.isArray(v)) Array.isArray(v[0]) ? gl['uniform' + v[0].length + 'fv'](l, v.flat()) : gl['uniform' + v.length + 'fv'](l, v); else gl.uniform1f(l, v); };
    canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { for (const k in at) delete at[k]; build(); });
    const values = { ...uniforms };
    const me = {
      get ready() { return set; }, then_(f) { set ? f() : wait.push(f); },
      get grid() { return [gx, gy]; }, get cell() { return C; }, set cell(v) { if (v !== C) { C = v; W = 0; } }, values,
      draw(time = 0) {
        if (!gl && !now) begin(); if (!set) { asked = time; return; } asked = null; if (gl.isContextLost()) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
        const r = Math.min(dpr, devicePixelRatio || 1);
        if (w !== W || h !== H || r !== R) { W = w; H = h; R = r; canvas.width = Math.round(w * R); canvas.height = Math.round(h * R); gx = Math.ceil(w / C) + 1; gy = Math.ceil(h / C) + 1; gx += gx & 1; gy += gy & 1; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gx, gy, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); }
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, gx, gy); gl.useProgram(A); put(A, 'grid', [gx, gy]); put(A, 'cell', C); put(A, 'time', time); for (const k in values) put(A, k, values[k]); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(B); gl.bindTexture(gl.TEXTURE_2D, tex); put(B, 'grid', [gx, gy]); put(B, 'size', [canvas.width, canvas.height]); put(B, 'cell', C); put(B, 'ratio', canvas.width / W); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    }; now ? requestAnimationFrame(() => setTimeout(begin)) /* the words first */ : DOTS.after(begin); return me;
  },
  /* runs draw(seconds, step) while the element is on the screen; with reduced motion it draws once */
  loop(el, draw, margin = '80px') {
    const calm = matchMedia('(prefers-reduced-motion: reduce)'); let t = 0, last = 0, on = false, id = 0;
    const tick = now => { id = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; draw(t, dt); if (on && !calm.matches) id = requestAnimationFrame(tick); };
    new IntersectionObserver(e => { on = e.at(-1).isIntersecting; if (on && !id) { last = performance.now(); id = requestAnimationFrame(tick); } }, { rootMargin: margin }).observe(el);
    new ResizeObserver(() => { if (calm.matches || !on) draw(t, 0); }).observe(el);
    return { once: () => draw(t, 0) };
  },
};
