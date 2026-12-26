// Небольшая обёртка над WebGL2: программа, текстуры, запись в текстуру, раскладка cover
window.GLK = (() => {
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const LIB = `precision highp float;varying vec2 v;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.7;a*=.5;}return s/.9375;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
  // не больше одной текстуры за кадр на всю страницу
  /* картинки сцен качаются один раз и ждут своего часа в памяти */
  const blobs = new Map(), grab = (url, low) => { let p = blobs.get(url); if (!p) { p = fetch(url, low ? { priority: 'low' } : {}).then(r => { if (!r.ok) throw new Error(url); return r.blob(); }); p.catch(() => blobs.delete(url)); blobs.set(url, p); } return p; };
  let queue = Promise.resolve(); const frame = () => new Promise(k => { const t = setTimeout(k, 60); requestAnimationFrame(() => { clearTimeout(t); k(); }); });
  class S {
    constructor(cv, alpha) {
      const gl = this.gl = cv.getContext('webgl2', { alpha: !!alpha, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('нет webgl2');
      this.cv = cv; this.W = this.H = 0; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); this.lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; cv.classList.remove('on'); });
    }
    prog(fs) {
      const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, VS), b = mk(gl.FRAGMENT_SHADER, LIB + fs);
      gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); (this.ps ||= []).push([p, b]); return { p, l: {} };
    }
    // шейдеры собираются в фоне: ждём готовности по кадрам, чтобы прокрутка не дёргалась
    async ready() {
      const gl = this.gl, x = gl.getExtension('KHR_parallel_shader_compile'); if (!this.ps) return;
      if (x) for (let i = 0; i < 240 && !this.ps.every(q => gl.getProgramParameter(q[0], x.COMPLETION_STATUS_KHR)); i++) await frame();
      for (const [q, b] of this.ps.splice(0)) if (!gl.getProgramParameter(q, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(b) || gl.getProgramInfoLog(q));
    }
    use(pr) { this.pr = pr; this.gl.useProgram(pr.p); this.unit = 0; return this; }
    loc(n) { return n in this.pr.l ? this.pr.l[n] : (this.pr.l[n] = this.gl.getUniformLocation(this.pr.p, n)); }
    u(n, ...a) { this.gl[`uniform${a.length}f`](this.loc(n), ...a); return this; }
    v4(n, arr) { this.gl.uniform4fv(this.loc(n), arr); return this; }
    t(n, tx) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + this.unit); gl.bindTexture(gl.TEXTURE_2D, tx.t); gl.uniform1i(this.loc(n), this.unit++); return this; }
    async load(url, o = {}) { const bm = await createImageBitmap(await grab(url), { premultiplyAlpha: 'premultiply' }); await this.ready(); const turn = queue; let done; queue = new Promise(k => done = k); await turn; await frame(); try { return this.tex(bm, o); } finally { done(); } }
    tex(bm, { repeat, w, h } = {}) {
      const gl = this.gl, t = gl.createTexture(), c = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (bm) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bm); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); w = bm.width; h = bm.height; bm.close && bm.close(); }
      else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
      return { t, w, h };
    }
    fbo(w, h) { const gl = this.gl, x = this.tex(null, { w, h }), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x.t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); x.f = f; return x; }
    fit(max = 2) { const c = this.cv, d = Math.min(devicePixelRatio || 1, max), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); this.dpr = d; if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } this.W = c.width; this.H = c.height; return this; }
    draw(fb) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, fb ? fb.f : null); gl.viewport(0, 0, fb ? fb.w : this.W, fb ? fb.h : this.H); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  // прямоугольник картинки, который виден при object-fit: cover
  const cover = (W, H, w, h, fx = .5, fy = .5) => { const s = Math.max(W / w, H / h), a = W / (w * s), b = H / (h * s); return [(1 - a) * fx, (1 - b) * fy, a, b]; };
  return { S, cover, grab };
})();
