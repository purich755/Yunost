// Глубина у настоящей фотографии: снег или пылинки летят между лошадьми и камерой
const FS = `uniform sampler2D uI,uD;uniform vec4 uR;uniform vec2 uM,uS;uniform float uT,uK,uA;
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+7.3));}
void main(){
  vec2 uv=uR.xy+v*uR.zw,q=uv;float d=0.;
  // сдвиг пикселя зависит от того, как далеко он от камеры
  for(int i=0;i<5;i++){d=texture2D(uD,q).r;q=uv-uM*(d-.42)*uR.zw;}
  q=clamp(q,.001,.999);vec2 px=uR.zw/uS;vec3 c=texture2D(uI,q,-.8).rgb;vec3 b=texture2D(uI,q+vec2(px.x,0.),-.8).rgb+texture2D(uI,q-vec2(px.x,0.),-.8).rgb+texture2D(uI,q+vec2(0.,px.y),-.8).rgb+texture2D(uI,q-vec2(0.,px.y),-.8).rgb;c=clamp(c+(c-b*.25)*.5,0.,1.);d=texture2D(uD,q).r;
  float asp=uS.x/uS.y;vec2 p=vec2(v.x*asp,v.y);
  if(uK<.5){ // снег
    c=mix(c,vec3(.80,.84,.90),(1.-d)*(1.-d)*.26);float a=0.;
    for(int i=0;i<9;i++){float f=float(i),z=(f+.6)/9.;float sc=mix(64.,4.6,pow(z,.62)),sp=mix(.05,.40,z*z+.08);
      vec2 g=p*sc+uM*z*vec2(-9.,6.)+vec2(uT*sp*sc*.34+sin(uT*.35+f*1.9)*.35,-uT*sp*sc);g+=f*31.7;vec2 id=floor(g),w=fract(g)-.5;vec2 r=h22(id+f*3.1);
      vec2 o=(r-.5)*.66+vec2(sin(uT*(.7+r.x)+r.y*6.28)*.10,0.);float rad=mix(.030,.085,r.y*r.y)*(z>.85?1.25:1.),bl=mix(.75,1.,z);vec2 dq=w-o;dq=vec2(dq.x+dq.y*.30,dq.y*.86);float s=smoothstep(rad,rad*(1.-bl),length(dq));
      float vis=smoothstep(d-.02,d+.09,z+.10);a+=s*vis*mix(.92,.34,z*z)*(.35+.65*r.x)*step(.30,fract(r.x*7.3+r.y));}
    c=mix(c,vec3(.96,.97,1.),clamp(a,0.,.94));
  }else{ // пылинки и дрожащий свет из-за деревьев
    vec2 sun=vec2(.385*asp,-.06);vec2 dl=p-sun;float an=atan(dl.x,dl.y),ry=vn(vec2(an*9.+uT*.05,uT*.07))*.6+vn(vec2(an*21.-uT*.04,3.))*.4;float ln=exp(-length(dl)*1.25);
    c+=vec3(1.,.86,.52)*ln*smoothstep(.42,.95,ry)*.34*(1.-d*.55);float a=0.;
    for(int i=0;i<6;i++){float f=float(i),z=(f+.6)/6.,sc=mix(17.,4.6,z);vec2 g=p*sc+uM*z*vec2(-9.,6.)+vec2(uT*.05*(1.+z)+sin(uT*.21+f)*.4,-uT*.035+cos(uT*.17+f*2.)*.3)+f*17.3;vec2 id=floor(g),w=fract(g)-.5,r=h22(id+f);
      vec2 o=(r-.5)*.7+.09*vec2(sin(uT*.6+r.x*6.28),cos(uT*.5+r.y*6.28));float rad=mix(.012,.034,r.y*r.y)*(1.+z*.8),s=smoothstep(rad,rad*.15,length(w-o));float tw=.45+.55*sin(uT*(.8+r.x*1.3)+r.y*6.28);
      a+=s*tw*smoothstep(d-.03,d+.08,z+.12)*step(.45,r.x);}
    c+=vec3(1.,.90,.62)*a*(.18+ln*1.1);
  }
  gl_FragColor=vec4(c,1.);}`;
export async function depth(cv, A, name, small, fx, fy) {
  const s = new GLK.S(cv), pr = s.prog(FS), [im, dp] = await Promise.all([s.load(`${A}${name}${small ? '-m' : ''}.webp`), s.load(`${A}${name}-d.webp`)]); await s.ready();
  const st = { x: 0, y: 0, tx: 0, ty: 0, z: 0 }, t0 = performance.now(); let first = true;
  const api = { st, get lost() { return s.lost; }, frame() { s.fit(small ? 1.75 : 1.5); if (!s.W) return; const t = (performance.now() - t0) / 1000 + 20; st.x += (st.tx - st.x) * .05; st.y += (st.ty - st.y) * .05;
      const zo = .955 - .05 * st.z, c = GLK.cover(s.W, s.H, im.w, im.h, fx, fy), w = c[2] * zo, h = c[3] * zo;
      s.use(pr).u('uR', c[0] + (c[2] - w) * .5, c[1] + (c[3] - h) * .5, w, h).u('uM', st.x * .034 + Math.sin(t * .21) * .006, st.y * .022 + Math.cos(t * .17) * .004).u('uS', s.W, s.H).u('uT', t).u('uK', name === 'winter' ? 0 : 1).t('uI', im).t('uD', dp); s.draw(); if (first) { first = false; cv.classList.add('on'); } } };
  return api;
}
