// Хронофотография: один проезд, разложенный по положениям. Всё рисуется в координатах панорамы.
const C = window.CH, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export async function chrono(cv, A, small) {
  const g = cv.getContext('2d', { alpha: false }), sfx = small ? '-m' : '', bmp = async u => createImageBitmap(await (await fetch(A + 'ch/' + u)).blob());
  let bg = await bmp('bg-s.webp'), hi = null, pole = null, full = false;   // сначала лёгкий мягкий фон, резкий приходит следом
  const R = C.r.map(([k, x, y, w, h]) => ({ k, x, y, w, h, im: null, cx: x + w / 2, by: y + h })), n = R.length, FROZEN = [40, 120, 184, 240, 296, 352, 408, 464, 520, 576, 624], S = {};
  // камера не должна дышать вместе с приседаниями: сглаживаем опорные величины широким окном
  const avg = (f, w = 9) => R.map((_, i) => { let s = 0, q = 0; for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { const e = 1 - Math.abs(i - j) / (w + 1); s += f(R[j]) * e; q += e; } return s / q; });
  const sx = avg(r => r.cx, 5), sb = avg(r => r.by, 7), sh = avg(r => r.h, 14), at = (a, i) => { const j = clamp(Math.floor(i), 0, n - 2), t = i - j; return lerp(a[j], a[j + 1], t); };
  // сначала ключевые положения, потом все остальные
  const need = [...FROZEN.map(k => R.findIndex(r => r.k === k)), ...R.keys()].filter((v, i, a) => v >= 0 && a.indexOf(v) === i); let got = 0, dirty = true, last = '', first = false;
  const load = async i => { const r = R[i]; if (r.im) return; r.im = await bmp(`${String(r.k).padStart(3, '0')}${sfx}.webp`); got++; dirty = true; };
  (async () => { await load(need[0]); pole = await bmp('pole.webp'); dirty = true; bg = await bmp(`bg${sfx}.webp`); dirty = true; hi = await bmp(`hi${sfx}.webp`); dirty = full = true; const q = need.slice(1), run = async () => { while (q.length) await load(q.shift()).catch(() => { }); }; await Promise.all([run(), run(), run(), run()]); })().catch(() => { });
  const near = i => { for (let d = 0; d < n; d++) { if (R[i - d]?.im) return i - d; if (R[i + d]?.im) return i + d; } return 0; };
  const st = S.st = { p: 0, mx: 0 };
  // прогресс → фаза. Положения, где рука или копыта обрезаны кадром съёмки, проходим быстрее
  const MAP = [[0, 40], [.06, 40], [.24, 100], [.42, 164], [.5, 200], [.58, 250], [.86, 600], [.89, 624], [1, 624]];
  const phase = p => { for (let i = 1; i < MAP.length; i++) if (p <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], (p - MAP[i - 1][0]) / (MAP[i][0] - MAP[i - 1][0])); return 624; }; S.phase = phase;
  S.frame = () => {
    const dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; dirty = true; }
    const key = st.p.toFixed(5) + W + H; if (key === last && !dirty) return; last = key; dirty = false;
    const as = W / H, port = as < 1, i = clamp((phase(st.p) - R[0].k) / 8, 0, n - 1), e = port ? ss(.82, .91, st.p) : ss(.85, 1, st.p);
    // кадр, в котором всадник занимает чуть больше половины высоты
    let vh = Math.min(at(sh, i) / (port ? .44 : .56), C.H * .98), vw = vh * as; if (vw > C.W) { vw = C.W; vh = vw / as; }
    let x = at(sx, i) - vw * (port ? .5 : .66), y = at(sb, i) - vh * (port ? .66 : .84);
    // в конце отъезжаем: видно весь двор и все положения сразу
    let fh = C.H, fw = fh * as; if (fw > C.W) { fw = C.W; fh = fw / as; } const fx = port ? lerp(0, .74, ss(.86, 1, st.p)) * (C.W - fw) : (C.W - fw) / 2, fy = (C.H - fh) * .42;
    if (e > 0) { const k = Math.pow(fw / vw, e), w2 = vw * k, t = fw === vw ? e : (w2 - vw) / (fw - vw); x = lerp(x, fx, t); y = lerp(y, fy, t); vw = w2; vh = vw / as; }
    x = clamp(x, 0, C.W - vw); y = clamp(y, 0, C.H - vh);
    const s = W / vw, D = (im, r0, r1, r2, r3) => g.drawImage(im, (r0 - x) * s, (r1 - y) * s, r2 * s, r3 * s); g.imageSmoothingQuality = 'high';
    const bs = bg.width / C.W; g.drawImage(bg, x * bs, y * bs, vw * bs, vh * bs, 0, 0, W, H);
    if (hi && C.hi[0] < x + vw && C.hi[0] + C.hi[2] > x) D(hi, ...C.hi);
    const cur = Math.floor(i), f = i - cur;
    for (const k of FROZEN) { const j = R.findIndex(r => r.k === k), r = R[j]; if (j >= cur || !r.im) continue; if (r.x > x + vw || r.x + r.w < x) continue; D(r.im, r.x, r.y, r.w, r.h); }
    const j = near(cur), r = R[j]; if (!first) { first = true; cv.classList.add('on'); } if (!r.im) return; const q = R[Math.min(n - 1, cur + 1)], c0 = R[cur], dx = c0.cx + (q.cx - c0.cx) * f - r.cx, dy = c0.by + (q.by - c0.by) * f - r.by; D(r.im, r.x + (j === cur ? dx : 0), r.y + (j === cur ? dy : 0), r.w, r.h);
    if (pole) D(pole, ...C.pole);
  };
  S.wait = () => !full || got < Math.min(n, 40); S.ready = () => got >= n - 1; S.lost = false; S.touch = () => { dirty = true; }; return S;
}
