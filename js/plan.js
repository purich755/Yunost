// Слои настоящих фотографий в пространстве: фон, буквы за оградой, всадник. Камера ходит между ними по-настоящему
const FS = `uniform sampler2D uB,uF,uD;uniform vec4 uR,uX,uU,uV;uniform vec3 uC,uO;uniform vec2 uP,uS,uZ;uniform float uN,uT,uA;
#ifdef TXT
uniform sampler2D uL,uI,uM;uniform vec4 uG;uniform vec4 uE;uniform vec2 uY;
#endif
// куда попадает луч на глубине n (1 у самых ног камеры, 0 на горизонте)
vec2 inv(vec2 p,float n){return (p-uP)*(1.-uC.z*n)-uC.xy*n+uP;}
vec3 dat(vec2 q,float b){q=clamp(q,.002,.998);return texture2D(uD,vec2(q.x,(q.y*.99+.005+b)*.5)).rgb;}
vec4 crisp(sampler2D s,vec2 u,vec2 px,float k){vec4 c=texture2D(s,u,-.8),b=texture2D(s,u+vec2(px.x,0.),-.8)+texture2D(s,u-vec2(px.x,0.),-.8)+texture2D(s,u+vec2(0.,px.y),-.8)+texture2D(s,u-vec2(0.,px.y),-.8);return c+(c-b*.25)*k;}
#ifdef TXT
float ltr(vec2 s,float bias){vec2 u=(s-uG.xy)/uG.zw;if(u.x<0.||u.x>1.||u.y>1.||u.y<-.3)return 0.;float r=step(uE.z,u.y),base=mix(uE.z,1.,r),g=texture2D(uI,vec2(u.x,.25+r*.5)).r*1.25;if(g<.004)return 0.;u.y=base-(base-u.y)/g;if(u.y<r*uE.z)return 0.;return texture2D(uL,u,bias).r;}
#endif
void main(){
  if(uA<1.){float e=v.x+(v.y-.5)*.22-(1.22-uA*1.5);if(e<0.)discard;}
  vec2 p=uR.xy+v*uR.zw,q=p,px=uR.zw/uS;float n=.3,asp=uS.x/uS.y*uR.w/uR.z;vec2 A=vec2(asp,1.);
  for(int i=0;i<4;i++){n=dat(q,0.).r;q=inv(p,n);}
  float fo=dat(q,0.).g;vec2 m=q*A;
  // ветер: ветки качаются медленно, листья дрожат мелко
  float gust=.35+.65*vn(vec2(m.x*1.6-uT*.32,m.y*1.1));
  q+=fo*gust*(vec2(vn(m*7.+vec2(uT*.55,3.))-.5,(vn(m*7.+vec2(8.,uT*.5))-.5)*.6)*.0052+vec2(vn(m*62.+uT*vec2(1.7,.6))-.5,vn(m*58.-uT*vec2(.7,1.5))-.5)*.0021)/A;
  vec3 c=crisp(uB,clamp(q,.0006,.9994),px,.5).rgb;
#ifdef TXT
  float fr=q.y<uY.x?0.:q.y>uY.x+uY.y?1.:texture2D(uM,vec2(q.x,(q.y-uY.x)/uY.y)).r;
  vec2 b0=inv(p,uE.x);float a=ltr(b0,-.6),sd=0.,dp=0.;
  c*=1.-.42*ltr(inv(p,uE.x*.55)+vec2(-.010,.014)/A,5.)*(1.-fr);c*=1.-.55*ltr(b0-vec2(0.,.011),4.)*(1.-fr)*(1.-smoothstep(.0,.0105,b0.y-uG.y-uG.w));
  if(a<.99)for(int i=1;i<13;i++){float k=float(i)/12.,t=ltr(uP+(b0-uP)*(1.+uE.y*k),-.4);if(t>sd){sd=t;dp=k;}}
  // свет сквозь листву на крашеных досках
  vec2 g=b0*A;float leaf=smoothstep(.34,.66,fbm(g*vec2(9.,8.)+vec2(uT*.05,-uT*.03)+vn(g*30.+uT*.3)*.35)),near=q.y<uY.x-.02?0.:q.y>uY.x+uY.y?1.:texture2D(uM,vec2(q.x,(q.y-uY.x+.006)/uY.y),4.).r;
  float board=.985+.03*vn(vec2(g.x*160.,g.y*6.));vec3 face=mix(vec3(.915,.90,.845),vec3(1.,.972,.893),leaf)*board;face*=1.-.26*near*(1.-fr);
  vec3 side=mix(vec3(.62,.50,.35),vec3(.44,.35,.25),dp)*(.86+.14*leaf);
  c=mix(c,side,sd*(1.-a)*(1.-fr));c=mix(c,face,a*(1.-fr));
#endif
  // всадник: свой объём, грива и хвост живые
  vec2 s=inv(p,uN);for(int i=0;i<3;i++)s=inv(p,uN+(dat(s,1.).r-.5)*.085);float ha=dat(s,1.).g;vec2 h=s*A;
  s+=ha*vec2(sin(h.y*21.-uT*1.5+h.x*6.)*.0021+sin(h.y*47.-uT*2.6)*.0008,sin(h.x*19.+uT*1.2)*.0007)/A;
  vec2 u=(s-uX.xy)/uX.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 fp=px/uX.zw;vec4 f=texture2D(uF,u,-.8);if(f.a>.97)f.rgb=clamp(crisp(uF,u,fp,.45).rgb,0.,1.);c=c*(1.-f.a)+f.rgb;}
  // пыль из-под копыт
  for(int i=0;i<2;i++){vec4 o=i==0?uU:uV;if(o.w>0.){vec2 e=(inv(p,uN+.05)-o.xy)*A/o.z;float r=exp(-dot(e*vec2(.75,1.5),e*vec2(.75,1.5))*2.2),x=fbm(e*2.3+vec2(-uT*.20,uT*.13)+fbm(e*3.1+uT*.09)*1.4);c=mix(c,uO,clamp(r*smoothstep(.36,.86,x)*o.w,0.,.75));}}
  // пух и пыльца в солнце
  float mo=0.;for(int i=0;i<4;i++){float f=float(i),z=(f+.7)/4.,sc=mix(17.,6.,z);vec2 g2=(p-uC.xy*z*1.5)*A*sc+vec2(uT*.07*(1.+z)+sin(uT*.2+f)*.4,uT*.035+cos(uT*.16+f*2.)*.3)+f*17.3,id=floor(g2),w=fract(g2)-.5;float a1=h21(id+f*3.),a2=h21(id+f*7.+3.);vec2 of=(vec2(a1,a2)-.5)*.7+.08*vec2(sin(uT*.6+a1*6.28),cos(uT*.5+a2*6.28));mo+=smoothstep(mix(.018,.040,a2*a2),.004,length(w-of))*step(uZ.x,a1)*(.4+.6*sin(uT*(.7+a1)+a2*6.28)*.5+.3);}
  c+=vec3(1.,.96,.84)*mo*uZ.y;
  gl_FragColor=vec4(c,1.);}`;
const J = window.SC, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), now = () => performance.now() / 1000;
const paint = (s, pr, o, t, cam, V, W, H, wipe = 1) => { const j = o.j, d = [...j.d, [0, 0, 1, 0], [0, 0, 1, 0]]; s.use(pr).u('uR', ...V).u('uX', ...j.f).u('uC', ...cam).u('uP', o.px ?? .5, j.y).u('uS', W, H).u('uN', j.n).u('uT', t).u('uA', wipe).u('uO', ...j.s).u('uZ', o.mote ?? .6, o.mo ?? .35).u('uU', ...d[0]).u('uV', ...d[1]).t('uB', o.b).t('uF', o.f).t('uD', o.d); return s; };

/* первый экран */
const WORDS = { wide: [['В ПОЛНЫЙ', 'РОСТ']], tall: [['В ПОЛНЫЙ'], ['РО', 'СТ']] }, easeUp = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 9.2);
export async function hero(cv, A, still) {
  const s = new GLK.S(cv), pr = s.prog('#define TXT\n' + FS), sets = {}, st = { x: 0, tx: 0, y: 0, ty: 0, s: 0, ss: 0 }; let t0 = 0, first = true, L = null, busy = false;
  const need = () => cv.clientWidth / cv.clientHeight < .8 ? 'herom' : 'hero', q = Math.max(cv.clientHeight, cv.clientWidth / 1.875) * Math.min(devicePixelRatio || 1, 1.5) > 860 ? '-x' : '';
  const load = async n => { const x = n === 'hero' ? q : '', [b, f, d, m] = await Promise.all([s.load(`${A}sc/${n}-b${x}.webp`), s.load(`${A}sc/${n}-f${x}.webp`), s.load(`${A}sc/${n}-d.webp`), s.load(`${A}sc/${n}-m.webp`)]); sets[n] = { b, f, d, m, j: J[n], px: J[n].c, mote: .42, mo: .5 }; return sets[n]; };
  const fonts = document.fonts.load('700 200px Rost', 'ВПОЛНЫЙРСТ'); await load(need()); await Promise.all([fonts, s.ready()]);
  // раскладка букв: каждая ровно от ограды до верха, девочка стоит между словами
  const layout = (j, V, W, H) => { const tall = j === J.herom, pad = V[2] * (tall ? .035 : .022), x0 = V[0] + pad, x1 = V[0] + V[2] - pad, y0 = V[1] + V[3] * (tall ? Math.max(.08, 62 / cv.clientHeight) : Math.max(.082, 74 / cv.clientHeight)), bot = j.b + 40 / j.h, G = [x0, y0, x1 - x0, bot - y0], k = W / V[2] * 1.2, cw = Math.min(4096, Math.round(G[2] * k)), ch = Math.min(2048, Math.round(G[3] * H / V[3] * 1.2)), c = document.createElement('canvas'), z = c.getContext('2d'), lut = [new Float32Array(1024).fill(-1), new Float32Array(1024).fill(-1)]; c.width = cw; c.height = ch; z.fillStyle = '#000'; z.fillRect(0, 0, cw, ch); z.fillStyle = '#fff'; z.font = '700 400px Rost, Georgia, serif'; z.textBaseline = 'alphabetic';
    const split = tall ? .49 : 0, rows = tall ? WORDS.tall : WORDS.wide, X = v => (v - x0) / G[2] * cw; let id = 0; const order = tall ? 1 : 0;
    rows.forEach((row, r) => { const yb = tall && r === 0 ? split * ch : ch, cap = r === 0 ? (tall ? .062 : .062) * ch : 0, yt = tall && r === 1 ? (split + .03) * ch : cap, blocks = row.length > 1 ? [[0, X(j.g[0])], [X(j.g[1]), cw]] : [[0, cw]];
      row.forEach((w, bi) => { const [a, b] = blocks[bi], ls = [...w], gs = ls.map(l => { const m = z.measureText(l === 'Й' ? 'И' : l); return { l, m, w: l === ' ' ? 62 : m.actualBoundingBoxLeft + m.actualBoundingBoxRight }; }), gap = 17, sum = gs.reduce((p, g) => p + g.w, 0) + gap * (gs.length - 1), kx = (b - a) / sum; let x = a;
        gs.forEach(g => { if (g.l !== ' ') { const hh = g.m.actualBoundingBoxAscent + Math.max(0, g.m.actualBoundingBoxDescent), ky = (yb - yt) / hh; z.save(); z.translate(x + g.m.actualBoundingBoxLeft * kx, yb - Math.max(0, g.m.actualBoundingBoxDescent) * ky); z.scale(kx, ky); z.fillText(g.l === 'Й' ? 'И' : g.l, 0, 0); z.restore(); if (g.l === 'Й') { const f = z.measureText('Й'), top = f.actualBoundingBoxAscent, cp = g.m.actualBoundingBoxAscent, k2 = cap * .80 / (top - cp - 12), sx = Math.min(kx, k2 * 1.7), mid = x + g.w * kx * .5; z.save(); z.beginPath(); z.rect(x, 0, g.w * kx, cap * .87); z.clip(); z.translate(mid - (f.actualBoundingBoxRight - f.actualBoundingBoxLeft) * .5 * sx, cap * .05 + top * k2); z.scale(sx, k2); z.fillText('Й', 0, 0); z.restore(); } const u0 = Math.max(0, Math.floor((x - gap * kx * .5) / cw * 1024)), u1 = Math.min(1024, Math.ceil((x + (g.w + gap * .5) * kx) / cw * 1024)); lut[r + (tall ? 0 : 1)].fill(r === order ? id : id, u0, u1); id++; } x += (g.w + gap) * kx; }); }); });
    if (L) { s.gl.deleteTexture(L.t.t); s.gl.deleteTexture(L.i.t); } const i = s.tex(null, { w: 1024, h: 2 }); s.gl.bindTexture(s.gl.TEXTURE_2D, i.t); s.gl.texParameteri(s.gl.TEXTURE_2D, s.gl.TEXTURE_MAG_FILTER, s.gl.NEAREST); s.gl.texParameteri(s.gl.TEXTURE_2D, s.gl.TEXTURE_MIN_FILTER, s.gl.NEAREST); L = { t: s.tex(c), i, G, split, lut, n: id, key: W + 'x' + H, done: false, tall }; };
  const px = new Uint8Array(1024 * 2 * 4), grow = t => { if (L.done) return; let all = true; const v = i => { const k = still ? 1 : easeUp((t - .25 - (L.tall ? (i > 6 ? (i - 7) * .07 : .30 + i * .07) : i * .075)) / 1.5); if (k < 1) all = false; return k; }, g = Array.from({ length: L.n }, (_, i) => v(i)); L.lut.forEach((r, a) => { for (let x = 0; x < 1024; x++) px[(a * 1024 + x) * 4] = r[x] < 0 ? 0 : clamp(g[r[x]] / 1.25 * 255, 0, 255); }); s.gl.bindTexture(s.gl.TEXTURE_2D, L.i.t); s.gl.texSubImage2D(s.gl.TEXTURE_2D, 0, 0, 0, 1024, 2, s.gl.RGBA, s.gl.UNSIGNED_BYTE, px); L.done = all; };
  return { st, get lost() { return s.lost; }, frame() { s.fit(1.75); if (!s.W) return; const n = need(), o = sets[n]; if (!o) { if (!busy) { busy = true; load(n).then(() => busy = false, () => { }); } return; } const T = now(); if (!t0) t0 = T; const t = T - t0, j = o.j, V = GLK.cover(s.W, s.H, j.w, j.h, n === 'hero' ? .62 : .5, n === 'hero' ? 1 : 0); if (n === 'hero') { const c = j.c - V[2] * (s.W / s.H < 1.5 ? .60 : .66); V[0] = clamp(c, 0, 1 - V[2]); } if (!L || L.key !== s.W + 'x' + s.H || L.set !== n) { layout(j, V, s.W, s.H); L.set = n; } grow(t);
      st.x += (st.tx - st.x) * .045; st.y += (st.ty - st.y) * .045; st.ss += (st.s - st.ss) * .14; const i = still ? 1 : 1 - Math.pow(1 - clamp(t / 2.6, 0, 1), 4), cam = still ? [0, 0, 0] : [(st.x * .013 + Math.sin(t * .23) * .006) * i, (st.y * .008 + st.ss * .05) * i, .065 * i + st.ss * .20];
      paint(s, pr, o, still ? 30 : t + 30, cam, V, s.W, s.H).u('uG', ...L.G).u('uE', j.nb * .82, .017, L.split, 0).u('uY', ...j.m).t('uL', L.t).t('uI', L.i).t('uM', o.m); s.draw(); if (first) { first = false; cv.classList.add('on'); } } };
}

/* трюки: камера перелетает от одного снимка к другому */
export async function tricks(cv, A, names, small, at = () => 0) {
  const s = new GLK.S(cv), pr = s.prog(FS), got = new Map(), st = { x: 0, tx: 0, y: 0, ty: 0 }, q = !small && cv.clientHeight * Math.min(devicePixelRatio || 1, 1.5) > 760 ? '-x' : ''; let cur = -1, old = -1, t0 = 0, first = true, want = at();
  const load = i => { const n = names[i]; if (got.has(n)) return got.get(n).p; const e = { p: null, o: null }; got.set(n, e); e.p = Promise.all([s.load(`${A}sc/${n}-b${q}.webp`), s.load(`${A}sc/${n}-f${q}.webp`), s.load(`${A}sc/${n}-d.webp`)]).then(([b, f, d]) => { const j = J[n]; e.o = { b, f, d, j, px: j.f[0] + j.f[2] * .5, tl: n === 'plac' ? -.088 : 0, mote: .72, mo: .22 }; if (got.size > 4) for (const [k, x] of got) if (x.o && k !== names[cur] && k !== names[old] && k !== n) { [x.o.b, x.o.f, x.o.d].forEach(y => s.gl.deleteTexture(y.t)); got.delete(k); break; } }); return e.p; };
  await load(want); await s.ready();
  const view = o => { const j = o.j, V = GLK.cover(s.W, s.H, j.w, j.h), tall = s.W / s.H < 1.05, c = tall ? j.c + o.tl : o.px; V[0] = clamp(c - V[2] * (tall ? .5 : j.r ? .33 : .67), 0, 1 - V[2]); return V; };
  const show = async i => { want = i; await load(i); if (want !== i || cur === i) return; old = cur; cur = i; t0 = now(); if (names.length > 1) load((i + 1) % names.length).catch(() => { }); }; await show(at()); t0 = now() - 9;
  // остальные сцены заранее, по одной и с низким приоритетом: по нажатию они уже здесь
  (async () => { for (const n of names) for (const u of [`b${q}`, `f${q}`, 'd']) await GLK.grab(`${A}sc/${n}-${u}.webp`, true).catch(() => { }); })();
  return { st, show, load, get cur() { return cur; }, get lost() { return s.lost; }, frame() { s.fit(small ? 2 : 1.75); if (!s.W || cur < 0) return; const T = now(), t = T - t0, dur = .95, k = clamp(t / dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, o = got.get(names[cur]).o, w = old >= 0 && got.get(names[old])?.o; st.x += (st.tx - st.x) * .05; st.y += (st.ty - st.y) * .05; const id = [Math.sin(T * .21) * .012 + st.x * .02, Math.sin(T * .17) * .003 + st.y * .010], set = 1 - Math.pow(1 - clamp(t / 2.4, 0, 1), 4);
      if (w && k < 1) paint(s, pr, w, T % 600, [id[0] + e * .16, id[1], .042 + e * .06], view(w), s.W, s.H).draw(); paint(s, pr, o, T % 600, [id[0] - (1 - e) * .20, id[1], .012 + .03 * set + Math.sin(T * .12) * .008], view(o), s.W, s.H, w && k < 1 ? e : 1).draw(); if (k >= 1) old = -1; if (first) { first = false; cv.classList.add('on'); } } };
}
