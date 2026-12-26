// «Пять секунд»: прокрутка ведёт настоящие кадры съёмки, один к одному с пикселями экрана.
const C = window.CH, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// прогресс секции → номер снятого кадра: посадка, присел, поднялся, стоит
const MAP = [[0, 12], [.09, 13], [.24, 33], [.27, 42], [.40, 72], [.43, 78], [.56, 106], [.60, 112], [.83, 262], [1, 262]];
export async function chrono(cv, A, small) {
  const g = cv.getContext('2d'), F = small ? C.m : C.f, n = F.length, sfx = small ? '-m' : '', blob = new Array(n), bmp = new Map(), KEEP = small ? 14 : 22, st = { p: 0 }; let got = 0, last = '', dirty = true, first = true, cur = 0;
  const phase = p => { for (let i = 1; i < MAP.length; i++) if (p <= MAP[i][0]) return lerp(MAP[i - 1][1], MAP[i][1], (p - MAP[i - 1][0]) / (MAP[i][0] - MAP[i - 1][0])); return 262; };
  const idx = f => { let b = 0; for (let i = 0; i < n; i++) if (Math.abs(F[i] - f) < Math.abs(F[b] - f)) b = i; return b; };
  // сначала каждый восьмой кадр, потом промежуточные: прокрутка живая с первых секунд
  const order = [8, 4, 2, 1].flatMap(k => F.map((_, i) => i).filter(i => i % k === 0 && (k === 8 || i % (k * 2)))), pull = async i => { blob[i] = await (await fetch(`${A}ch/${String(i).padStart(3, '0')}${sfx}.webp`)).blob(); got++; dirty = true; };
  await pull(0); (async () => { const q = order.slice(1), run = async () => { while (q.length) { const i = q.shift(); await pull(i).catch(() => pull(i).catch(() => { })); } }; await Promise.all([run(), run(), run(), run()]); })();
  const open = i => { if (!blob[i] || bmp.has(i)) return; bmp.set(i, null); createImageBitmap(blob[i]).then(b => { if (!bmp.has(i)) return b.close(); bmp.set(i, b); dirty = true; }).catch(() => bmp.delete(i)); };
  const near = i => { for (let d = 0; d < n; d++) { if (bmp.get(i - d)) return i - d; if (bmp.get(i + d)) return i + d; } return -1; };
  return {
    st, lost: false, wait: () => got < Math.min(n, 30), ready: () => got >= n, frame() {
      const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; dirty = true; }
      const f = phase(st.p), i = idx(f), dir = i >= cur ? 1 : -1; cur = i; for (let k = 0; k < (small ? 6 : 9); k++) { open(clamp(i + k * dir, 0, n - 1)); if (k < 4) open(clamp(i - k * dir, 0, n - 1)); }
      if (bmp.size > KEEP) for (const [k, b] of [...bmp].sort((a, b) => Math.abs(b[0] - i) - Math.abs(a[0] - i)).slice(0, bmp.size - KEEP)) { b && b.close(); bmp.delete(k); }
      const key = i + '|' + st.p.toFixed(4); if (key === last && !dirty) return; last = key; dirty = false; const j = near(i); if (j < 0) return; const b = bmp.get(j);
      // окно кадра поднимается вместе с всадником, а в конце опускается к земле
      const up = small ? 1 : lerp(.85, 1, ss(23, 45, f)), out = 1 - ss(.845, .885, st.p), top = Math.round(H * (1 - up * out)), s = Math.max(W / b.width, H / b.height), w = b.width * s, h = b.height * s;
      g.clearRect(0, 0, W, H); if (out <= 0) return; g.save(); g.beginPath(); g.rect(0, top, W, H - top); g.clip(); g.imageSmoothingQuality = 'high'; if (Math.abs(s - 1) < .012) g.drawImage(b, Math.round((W - b.width) / 2), H - b.height); else g.drawImage(b, (W - w) / 2, H - h, w, h); g.restore(); if (first) { first = false; cv.classList.add('on'); }
    }
  };
}
