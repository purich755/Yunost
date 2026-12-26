// Песок плаца: рельеф с тенями от низкого солнца. Копыта вдавливают его, рука оставляет борозду, ветер разравнивает
const H = `float prints(vec2 p);`, SIM = `uniform sampler2D uP;uniform vec2 uS,uA,uB;uniform float uF,uD;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.));}
void main(){vec2 u=vec2(v.x,1.-v.y),px=1./uS;float h=texture2D(uP,u).r;
  // осыпание: крутые края расплываются, след медленно зарастает
  float m=(texture2D(uP,u+vec2(px.x,0.)).r+texture2D(uP,u-vec2(px.x,0.)).r+texture2D(uP,u+vec2(0.,px.y)).r+texture2D(uP,u-vec2(0.,px.y)).r)*.25;h=mix(h,m,.022)*uD;
  if(uF>0.){vec2 p=v*uS;float d=seg(p,uA,uB),r=uF,n=vn(p*.30)*.6+.6;float tr=smoothstep(r*1.02,r*.30,d)*.62,rm=exp(-pow((d-r*1.32)/(r*.36),2.))*.24*n;h=min(h,-tr);h=max(h,rm*smoothstep(.10,.0,tr)*smoothstep(-.12,-.02,h));}
  gl_FragColor=vec4(h,0.,0.,1.);}`,
  PR = `uniform vec2 uS;uniform vec4 uH[12];uniform float uG;
void main(){vec2 p=v*uS;float h=0.;
  for(int i=0;i<12;i++){vec4 o=uH[i];if(o.w<=0.)continue;vec2 q=p-o.xy;float R=uG;if(abs(q.x)>R*2.2||abs(q.y)>R*2.2)continue;float c=cos(o.z),s=sin(o.z);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y)/R; // нос копыта смотрит вправо
    // подкова: дуга, которая книзу сходится, с открытой пяткой
    q+=(vec2(vn(q*2.6+o.x),vn(q*2.6+o.y+9.))-.5)*.09;vec2 e=vec2(q.x*.86-.02,q.y*(1.02+.20*smoothstep(.1,-1.,q.x)));float r=length(e);
    float cut=smoothstep(-.58,-.84,q.x),ring=abs(r-.70),wide=mix(.165,.205,smoothstep(-.6,.8,q.x));ring+=.5*smoothstep(-.40,-.62,q.x)*smoothstep(.40,.24,abs(q.y));
    float shoe=smoothstep(wide+.055,wide-.045,ring)*(1.-cut),lip=smoothstep(wide+.30,wide+.07,ring)*(1.-smoothstep(wide+.05,wide-.03,ring))*(1.-cut);
    float outr=step(.70,r),n=fbm(q*5.+o.y);float in_=smoothstep(.62,.30,r);
    h+=(-shoe*(.74+.16*smoothstep(-.4,.9,q.x))+lip*mix(.05,.13+.34*n*smoothstep(-.7,.9,q.x),outr)-in_*.10+(n-.5)*.12*smoothstep(1.3,.8,r))*o.w;}
  gl_FragColor=vec4(h,0.,0.,1.);}`,
  FS = `uniform sampler2D uP,uH,uC,uN;uniform vec2 uS,uZ;uniform float uL,uX,uQ;
float hs(vec2 u){return texture2D(uP,vec2(u.x,1.-u.y)).r*uQ+texture2D(uH,vec2(u.x,1.-u.y)).r*uQ;}
float mic(vec2 p){return texture2D(uN,p/540.).r*5.+texture2D(uN,p/190.+.37).r*3.+vn(p*.55)*1.5+vn(p*1.1+31.)*1.1;}
float wav(vec2 p){return fbm(p*vec2(.0052,.0088)+3.)*20.+vn(p*vec2(.017,.026)+9.)*3.;}
void main(){vec2 p=v*uS,e=vec2(1.2,0.),b=uZ;vec2 px=1./uS;
  float s0=hs(v),dx=(hs(v+vec2(b.x*px.x,0.))-hs(v-vec2(b.x*px.x,0.)))/(2.*b.x),dy=(hs(v+vec2(0.,b.x*px.y))-hs(v-vec2(0.,b.x*px.y)))/(2.*b.x);
  float mx=(mic(p+e.xy)-mic(p-e.xy))/2.4,my=(mic(p+e.yx)-mic(p-e.yx))/2.4,wx=(wav(p+vec2(6.,0.))-wav(p-vec2(6.,0.)))/12.,wy=(wav(p+vec2(0.,6.))-wav(p-vec2(0.,6.)))/12.;
  vec3 n=normalize(vec3(-(dx+mx*.34+wx*.6),-(dy+my*.34+wy*.6),1.));
  float el=mix(.30,.62,uL);vec3 L=normalize(vec3(-.84,-.54,el));float df=max(dot(n,L),0.)/L.z;df=df>1.?1.+(df-1.)/(1.+(df-1.)*1.9):df;
  // тени от краёв следа
  float sh=1.;vec2 st=normalize(vec2(-.84,-.54));float sl=el/length(vec2(.84,.54));for(int i=1;i<11;i++){float t=float(i)*uQ*.115;float hh=hs(v+st*t*px);sh=min(sh,1.-smoothstep(0.,2.6,hh-s0-t*sl));}
  vec3 a=texture2D(uC,p/620.).rgb;float l=lum(a);vec3 al=mix(vec3(l),a,.16)/.387;al=mix(vec3(1.),al,.62)*vec3(.765,.708,.592);
  al*=.92+.14*fbm(p*.004+7.);al*=1.-clamp(-s0/uQ,0.,1.)*.10;
  vec3 sun=mix(vec3(.98,.62,.36),vec3(1.10,1.03,.90),uL),sky=mix(vec3(.17,.21,.37),vec3(.36,.38,.44),uL);
  float ao=1.-clamp(-s0/uQ,0.,1.)*.22;vec3 c=al*(sun*df*mix(.36,1.,sh)*mix(.62,.80,uL)+sky*ao*.62);
  float g=h21(floor(p*uX));c*=.965+.07*g;c+=pow(g,90.)*.22*sh*uL;c=mix(c*.32*vec3(.72,.82,1.25),c,smoothstep(0.,.55,uL));
  gl_FragColor=vec4(pow(c,vec3(.94)),1.);}`;
export async function sand(cv, A, small) {
  const s = new GLK.S(cv), gl = s.gl; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('нет float');
  const sim = s.prog(SIM), pp = s.prog(PR), fin = s.prog(FS), [col, nor] = await Promise.all([s.load(A + 'sand-a.webp', { repeat: 1 }), s.load(A + 'sand-h.webp', { repeat: 1 })]); await s.ready();
  const mk = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h }; };
  let a, b, p, cw = 0, ch = 0, pdirty = true, first = true; const st = { l: 1, pts: [], hoof: [], R: 46, depth: 12 }, arr = new Float32Array(48), k = small ? .62 : .75; let prev = null;
  const free = o => { if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); } };
  return { st, get lost() { return s.lost; }, dirty() { pdirty = true; }, frame() {
    s.fit(small ? 1.75 : 1.5); if (!s.W) return; const W = cv.clientWidth, Hh = cv.clientHeight; if (W !== cw || Hh !== ch) { cw = W; ch = Hh; [a, b, p].forEach(free); const w = Math.round(W * k), h = Math.round(Hh * k); a = mk(w, h); b = mk(w, h); p = mk(w, h); pdirty = true; prev = null; }
    if (pdirty) { arr.fill(0); st.hoof.forEach((o, i) => arr.set([o.x * k, o.y * k, o.a, o.d], i * 4)); s.use(pp).u('uS', p.w, p.h).u('uG', st.R * k).v4('uH[0]', arr); s.draw(p); pdirty = false; }
    const pts = st.pts.splice(0); let n = 0; do { const c = pts.shift(); const q = c && c.brk ? null : prev; s.use(sim).u('uS', a.w, a.h).u('uD', n ? 1 : .9945).t('uP', a); if (c) s.u('uA', (q || c).x * k, (q || c).y * k).u('uB', c.x * k, c.y * k).u('uF', (small ? 9 : 12) * k); else s.u('uF', 0).u('uA', 0, 0).u('uB', 0, 0); s.draw(b); [a, b] = [b, a]; if (c) prev = c; n++; } while (pts.length && n < 8);
    s.use(fin).t('uP', a).t('uH', p).t('uC', col).t('uN', nor).u('uS', W, Hh).u('uZ', 1.5, 0).u('uL', st.l).u('uX', s.dpr).u('uQ', st.depth); s.draw(); if (first) { first = false; cv.classList.add('on'); } } };
}
