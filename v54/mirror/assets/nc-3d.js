/* NEONCUT LAB: a small live 3D scene drawn with WebGL, no library. Drag to turn it; it also turns with page scroll. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = 'attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform mat4 pr;varying vec3 vn;varying vec3 vp;void main(){vec4 w=m*vec4(p,1.0);vn=(m*vec4(n,0.0)).xyz;vp=w.xyz;gl_Position=pr*w;}';
  const FS = 'precision mediump float;varying vec3 vn;varying vec3 vp;uniform vec3 col;void main(){vec3 N=normalize(vn);vec3 V=normalize(-vp);if(dot(N,V)<0.0)N=-N;vec3 L=normalize(vec3(0.5,0.8,0.7));vec3 H=normalize(L+V);float d=max(dot(N,L),0.0);float s=pow(max(dot(N,H),0.0),40.0);float r=pow(1.0-max(dot(N,V),0.0),2.0);vec3 c=col*(0.32+0.75*d)+vec3(0.95)*s*0.5+col*r*0.3;gl_FragColor=vec4(c,1.0);}';
  function geo() {
    const p = 2, q = 3, R = 1, tube = 0.3, TS = 200, RS = 24;
    const pos = [], nor = [], idx = [];
    const calc = (u) => { const cs = Math.cos(q / p * u); return [R * (2 + cs) * 0.5 * Math.cos(u), R * (2 + cs) * 0.5 * Math.sin(u), R * Math.sin(q / p * u) * 0.5]; };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    for (let j = 0; j <= TS; j++) {
      const u = j / TS * p * Math.PI * 2;
      const P1 = calc(u), P2 = calc(u + 0.01);
      const T = sub(P2, P1); let N = add(P2, P1); const B = norm(cross(T, N)); N = norm(cross(B, T));
      for (let i = 0; i <= RS; i++) {
        const v = i / RS * Math.PI * 2, cx = -tube * Math.cos(v), cy = tube * Math.sin(v);
        const V = [P1[0] + cx * N[0] + cy * B[0], P1[1] + cx * N[1] + cy * B[1], P1[2] + cx * N[2] + cy * B[2]];
        pos.push(V[0], V[1], V[2]);
        const nn = norm(sub(V, P1)); nor.push(nn[0], nn[1], nn[2]);
      }
    }
    for (let j = 1; j <= TS; j++) for (let i = 1; i <= RS; i++) {
      const a = (RS + 1) * (j - 1) + (i - 1), b = (RS + 1) * j + (i - 1), c = (RS + 1) * j + i, d = (RS + 1) * (j - 1) + i;
      idx.push(a, b, d, b, c, d);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
  }
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const model = (rx, ry, z) => { const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry); return new Float32Array([cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0, 0, 0, z, 1]); };
  function init(stage) {
    if (stage.dataset.ncReady) return;
    stage.dataset.ncReady = '1';
    const c = stage.querySelector('canvas');
    let gl = null;
    try { gl = c.getContext('webgl', { antialias: true, alpha: true }) || c.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) { stage.classList.add('is-nogl'); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { stage.classList.add('is-nogl'); return; }
    gl.useProgram(pg);
    const g = geo();
    const buf = (data, name) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const a = gl.getAttribLocation(pg, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 0, 0); };
    buf(g.pos, 'p'); buf(g.nor, 'n');
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.idx, gl.STATIC_DRAW);
    const uM = gl.getUniformLocation(pg, 'm'), uP = gl.getUniformLocation(pg, 'pr'), uC = gl.getUniformLocation(pg, 'col');
    const probe = document.createElement('span'); probe.style.color = 'var(--nc-rec, #c8341e)'; stage.appendChild(probe);
    const rgb = (getComputedStyle(probe).color.match(/[\d.]+/g) || [200, 52, 30]).map(Number); probe.remove();
    gl.uniform3f(uC, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    let rx = 0.5, ry = 0.3, vx = 0, vy = reduce ? 0 : 0.004, drag = null, visible = true, raf = 0;
    const size = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth || 1, h = c.clientHeight || 1; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); gl.viewport(0, 0, c.width, c.height); gl.uniformMatrix4fv(uP, false, persp(0.7, w / h, 0.1, 50)); };
    const scrollPos = () => { const r = stage.getBoundingClientRect(); return (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; };
    const draw = () => { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(uM, false, model(rx + scrollPos() * 1.2, ry, -6)); gl.drawElements(gl.TRIANGLES, g.idx.length, gl.UNSIGNED_SHORT, 0); };
    const loop = () => {
      raf = 0;
      if (!visible) return;
      if (!drag) { ry += vy; rx += vx; vx *= 0.94; vy = reduce ? vy * 0.94 : vy + (0.004 - vy) * 0.02; }
      draw();
      if (!reduce || drag || Math.abs(vy) > 0.0005 || Math.abs(vx) > 0.0005) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    size(); draw();
    new ResizeObserver(() => { size(); draw(); }).observe(c);
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); }).observe(stage);
    window.addEventListener('scroll', () => { if (visible && !raf) draw(); }, { passive: true });
    stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; try { stage.setPointerCapture(e.pointerId); } catch (err) {} stage.classList.add('is-drag'); kick(); });
    stage.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY }; ry += dx * 0.01; rx += dy * 0.01; vy = dx * 0.002; vx = dy * 0.002; draw(); });
    const up = () => { drag = null; stage.classList.remove('is-drag'); kick(); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    kick();
  }
  const run = () => document.querySelectorAll('[data-nc3d]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
