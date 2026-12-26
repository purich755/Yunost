/* «Юность»: движение и сцены */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], N = '\u00a0', V = window.VER || {}, A = './assets/img/', VID = './assets/video/', root = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, small = Math.min(screen.width, innerWidth) < 820, rub = n => n.toLocaleString('ru-RU').replace(/\s/g, N) + N + '₽';
  const mod = n => import(new URL(`js/${n}.js?v=${V[n] || 0}`, document.baseURI).href), loaded = new Promise(k => document.readyState === 'complete' ? k() : addEventListener('load', k, { once: true }));
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); if (RM) root.classList.add('static');
  let lenis = null; if (!RM && matchMedia('(pointer:fine)').matches) { lenis = new Lenis({ lerp: .11, anchors: false }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const vis = (el, f, m = '0px') => new IntersectionObserver(es => f(es[es.length - 1].isIntersecting), { rootMargin: m }).observe(el);
  // сцена грузится заранее, а рисуется только пока её видно
  const scene = (el, make, m = '120% 0px') => { let on = false, api = null, busy = false; const loop = () => { if (!on || !api || api.lost) return; api.frame(); requestAnimationFrame(loop); };
    const boot = async () => { if (api || busy) return; busy = true; try { await loaded; api = await make(); } catch (e) { console.warn('сцена', e.message); el.classList.add('no-gl'); return; } if (on) loop(); }; vis(el, v => { if (v) boot(); }, m); vis(el, v => { const w = on; on = v; if (v && !w) loop(); }, '4% 0px'); };
  const go = (y, o = {}) => lenis ? lenis.scrollTo(y, { duration: 1.4, ...o }) : typeof y === 'number' ? scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }) : y.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });

  /* видео: сначала лёгкий AV1, если браузер его умеет, иначе H.264 */
  const av1 = (() => { const v = document.createElement('video'); return !!v.canPlayType && v.canPlayType('video/mp4; codecs="av01.0.09M.10"') === 'probably' && !/iPhone|iPad/.test(navigator.userAgent); })();
  const src = (v, n) => { if (v.dataset.n === n) return; v.dataset.n = n; v.src = VID + n + (av1 ? '.av1.mp4' : '.mp4'); v.onerror = () => { if (/av1/.test(v.src)) { v.src = VID + n + '.mp4'; v.play().catch(() => { }); } }; v.load(); };
  const play = v => { if (v.src && v.paused) v.play().catch(() => { }); };
  // очередь: ролик качается кусками, целиком, и только потом включается, поэтому не спотыкается на медленной сети.
  // Перед каждым куском пропускаем вперёд то, что человек видит прямо сейчас: фото на экране и кадры второй секции
  const Q = [], got = {}, CH = 720896, nap = t => new Promise(k => setTimeout(k, t)), imgs = $$('main img'); let going = false, seq = 0, chr = null, str = null;
  const near = e => { const r = e.getBoundingClientRect(), k = innerHeight * .4; return r.width && r.bottom > -k && r.top < innerHeight + k && r.right > 0 && r.left < innerWidth; };
  const pend = () => !!(str && str.networkState === 2 && str.readyState < 4) || !!(chr && chr.api.wait() && near(chr.el)) || imgs.some(e => !e.complete && near(e));
  const pump = async () => { if (going) return; going = true; let idle = 0;
    while (Q.length) { Q.sort((a, b) => b.hot - a.hot); const q = Q[0]; let fin = null; if (idle < 12000 && pend()) { idle += 150; await nap(150); continue; } idle = 0;
      if (q.img) { if (!q.img.complete) { q.img.loading = 'eager'; await new Promise(k => { q.img.addEventListener('load', k, { once: true }); q.img.addEventListener('error', k, { once: true }); setTimeout(k, 15000); }); } fin = 1; }
      else try { const x = await fetch(q.url, { headers: { Range: `bytes=${q.at}-${q.at + CH - 1}` }, priority: q.hot >= 1 ? 'high' : 'low', signal: (q.ac = new AbortController()).signal }); if (!x.ok) throw 0; const b = await x.blob(); if (q.done) continue; q.all = +(x.headers.get('content-range') || '/0').split('/')[1]; if (x.status === 206) { q.b.push(b); q.at += b.size; if (q.at >= q.all) fin = URL.createObjectURL(new Blob(q.b, { type: 'video/mp4' })); } else fin = URL.createObjectURL(b); } catch { if (q.done) continue; fin = q.url; }
      if (fin) { q.done = fin; q.b = null; Q.splice(Q.indexOf(q), 1); q.k(fin); } } going = false; };
  const add = q => { q.p = new Promise(k => q.k = k); q.hot = 0; Q.push(q); return q; }, early = e => add({ img: e });
  const grab = (n, hot) => { const q = got[n] ||= add({ url: VID + n + (av1 ? '.av1.mp4' : '.mp4'), at: 0, b: [] }); if (hot) q.hot = ++seq; pump(); return q.p; };
  const put = (v, n, hot, then) => { if (v.dataset.n === n) { if (hot && !v.src) grab(n, 1); return; } v.dataset.n = n; grab(n, hot).then(u => { v.onerror = () => { v.onerror = null; v.src = VID + n + '.mp4'; then(); }; v.src = u; if (/^blob/.test(u)) { v.load(); then(); } else { v.addEventListener('canplaythrough', then, { once: true }); v.load(); } }); };

  /* 1. первый экран */
  const hs = $('.hero'), hv = $('[data-hero]'); { let api = null; const run = () => scene(hs, async () => { api = await (await mod('plan')).hero(hv, A, RM); if (RM) { api.frame(); setTimeout(() => api.frame(), 400); addEventListener('resize', () => api.frame()); return { lost: true, frame() { } }; } return api; }, '20% 0px'); run();
    hs.addEventListener('pointermove', e => { if (!api || e.pointerType !== 'mouse') return; api.st.tx = (e.clientX / innerWidth - .5) * 2; api.st.ty = (e.clientY / innerHeight - .5) * 2; }); ScrollTrigger.create({ trigger: hs, start: 'top top', end: 'bottom top', onUpdate(s) { if (api) api.st.s = s.progress; } }); }

  /* шапка */
  const top = $('[data-top]'); let ly = 0; ScrollTrigger.create({ start: 0, end: 'max', onUpdate(s) { const y = s.scroll(); if (root.classList.contains('menu')) return; top.classList.toggle('solid', y > innerHeight * .7 && s.direction < 0); if (Math.abs(y - ly) > 8) { top.classList.toggle('away', y > 160 && y > ly); ly = y; } } });
  const bg = $('.burger'), menu = v => { root.classList.toggle('menu', v); bg.setAttribute('aria-expanded', v); bg.textContent = v ? 'Закрыть' : 'Меню'; document.body.style.overflow = v ? 'hidden' : ''; }; bg.addEventListener('click', () => menu(!root.classList.contains('menu')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu')) { menu(false); bg.focus(); } });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1), el = document.getElementById(id); if (!el) return; e.preventDefault(); menu(false); go(id === 'top' ? 0 : el); if (a.classList.contains('skip')) { el.tabIndex = -1; el.focus({ preventScroll: true }); } });

  /* заголовки встают в полный рост */
  $$('.rise').forEach(h => { $$('span', h).forEach(s => { s.innerHTML = s.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); }); });
  const LOW = .3, stand = (el, o = {}) => gsap.fromTo($$('.w', el), { scaleY: LOW }, { scaleY: 1, duration: 1.15, ease: 'elastic.out(1,.62)', stagger: .09, ...o });
  if (!RM) $$('.rise').forEach(h => { if (h.closest('.chrono')) return; gsap.set($$('.w', h), { scaleY: LOW }); ScrollTrigger.create({ trigger: h, start: 'top 82%', once: true, onEnter: () => stand(h) }); });

  /* 2. пять секунд по кадрам */
  if (!RM) { const sec = $('[data-chrono]'), box = $('.ch-in', sec), cv = $('canvas', sec), h2 = $('h2', sec), li = $$('li', sec), end = $('.ch-end', sec), po = $$('.ch-p img', sec); let api = null, p = 0;
    scene(sec, async () => { const m = await mod('chrono'); api = await m.chrono(cv, A, small); api.st.p = p; chr = { api, el: sec }; return api; }, '160% 0px');
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: box, pin: true, start: 'top top', end: () => '+=' + innerHeight * (small ? 5.4 : 6.6), scrub: .7, invalidateOnRefresh: true, anticipatePin: 1, onUpdate() { } } });
    const S = { p: 0 }; tl.to(S, { p: 1, duration: 100, onUpdate() { p = S.p; if (api) api.st.p = p; } }, 0);
    tl.fromTo($$('.w', h2), { scaleY: LOW }, { scaleY: 1, duration: 4, stagger: .5, ease: 'back.out(2)' }, 0).to(h2, { autoAlpha: 0, duration: 2 }, 8.4);
    [[11, 22], [25, 38], [41, 54], [58, 80]].forEach(([a, b], i) => { const w = $$('.w', li[i]), q = $('p', li[i]); tl.set(li[i], { visibility: 'visible' }, a).fromTo(w, { scaleY: .12, opacity: 0 }, { scaleY: i === 3 ? 1 : 1, opacity: 1, duration: 4, ease: 'back.out(1.8)' }, a).fromTo(q, { opacity: 0 }, { opacity: 1, duration: 2.6 }, a + 1.2).to(li[i], { opacity: 0, duration: 2 }, b).set(li[i], { visibility: 'hidden' }, b + 2.1); });
    tl.fromTo(po, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 5, stagger: 1.1, ease: 'power3.out' }, 86).set(end, { visibility: 'visible' }, 86.5).fromTo(end, { opacity: 0 }, { opacity: 1, duration: 2 }, 86.5).fromTo($$('.w', end), { scaleY: .12 }, { scaleY: 1, duration: 5, stagger: .4, ease: 'back.out(1.8)' }, 86.5); }

  /* 3. трюки: камера перелетает от снимка к снимку */
  const tr = $('[data-tricks]'), tf = $$('.tr-f', tr), tb = $$('[role=tab]', tr), td = $('.tr-d', tr), pb = $('[data-pause]', tr); let ti = 0, seen = false, held = RM, ta = null, tk = 0;
  const full = i => $$('source,img', tf[i]).forEach(e => { if (e.dataset.srcset) e.srcset = e.dataset.srcset; if (e.dataset.src) e.src = e.dataset.src; });
  const hold = v => { held = v; tk = 0; pb.setAttribute('aria-pressed', v); pb.textContent = v ? 'Показать все по очереди' : 'Остановить показ'; };
  const pick = (i, user) => { ti = i; tk = 0; tb.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); td.textContent = tb[i].dataset.d; if (ta) ta.show(i).catch(() => { }); else { full(i); tf.forEach((f, j) => f.classList.toggle('on', j === i)); } if (user && !RM) hold(true); };
  pb.addEventListener('click', () => { hold(!held); if (!held) pick((ti + 1) % tb.length); }); if (RM) pb.hidden = true;
  const keys = (list, act) => list.forEach((b, i) => { b.addEventListener('click', () => act(i, true)); b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = (i + d + list.length) % list.length; list[j].focus(); act(j, true); }); }); keys(tb, pick);
  const look = (el, api) => el.addEventListener('pointermove', e => { const a = api(); if (!a || e.pointerType !== 'mouse') return; a.st.tx = (e.clientX / innerWidth - .5) * 2; a.st.ty = (e.clientY / innerHeight - .5) * 2; });
  if (!RM) { scene(tr, async () => { const a = await (await mod('plan')).tricks($('canvas', tr), A, tb.map(b => b.dataset.v), small); ta = a; if (ti) a.show(ti); return a; }, '130% 0px'); look(tr, () => ta); }
  vis(tr, v => { seen = v; tk = 0; }, '-30% 0px'); setInterval(() => { if (!seen || held || document.hidden) return; if (++tk >= 11) pick((ti + 1) % tb.length); }, 500);

  /* 4. вечерняя сцена */
  const fi = $('[data-first]'); let fa = null; if (!RM) { scene(fi, async () => fa = await (await mod('plan')).tricks($('canvas', fi), A, ['rys'], small), '130% 0px'); look(fi, () => fa); }

  /* видео, которые включаются на подходе */
  $$('[data-lazy]').forEach(v => { const n = v.dataset.lazy; if (RM) { v.controls = true; vis(v, s => { if (s && !v.src) v.src = VID + n + (av1 ? '.av1.mp4' : '.mp4'); }); return; } vis(v, s => { if (s) loaded.then(() => put(v, n, 1, () => v.dataset.on && play(v))); }, '110% 0px'); vis(v, s => { v.dataset.on = s ? 1 : ''; s ? play(v) : v.pause(); }); v.addEventListener('canplay', () => v.dataset.on && play(v)); });

  // пока человек смотрит первые сцены, остальное тихо подгружается по одному: сначала ближайшее
  if (!RM && !navigator.connection?.saveData) { let st = false; const fill = () => { if (st) return; st = true; const far = imgs.filter(e => e.loading === 'lazy' && !e.closest('[data-tricks]')); far.slice(0, 6).forEach(early); $$('[data-lazy]').forEach((v, i) => { if (!small || i < 2 || v.dataset.lazy === 'dawn') grab(v.dataset.lazy); }); far.slice(6).forEach(early); };
    vis($('[data-chrono]'), v => { if (v) loaded.then(fill); }, '-30% 0px'); if (!small) loaded.then(() => setTimeout(fill, 2500)); }

  /* 4. песок и цены */
  const pr = $('[data-price]'), walk = $('[data-walk]'), sum = $('[data-sum]'), one = $('[data-one]'); let who = 0, ni = 2, sd = null, shown = 0, seenP = false; const P = window.PRICE;
  const hoofs = n => { const r = walk.getBoundingClientRect(), b = pr.getBoundingClientRect(), W = r.width - parseFloat(getComputedStyle(pr.firstElementChild).paddingLeft) * 0, x0 = r.left - b.left, y0 = r.top - b.top, rows = innerWidth < 700 && n > 6 ? 2 : 1, per = Math.ceil(n / rows), R = clamp(Math.min(W / (per * 2.45), r.height / (rows * 3.3)), 17, 62), gap = Math.min(W / per, R * 3.4), o = [];
    for (let i = 0; i < n; i++) { const row = Math.floor(i / per), c = i % per, s = c % 2 ? 1 : -1; o.push({ x: x0 + R * 1.15 + c * gap + (row ? gap * .3 : 0), y: y0 + r.height * (row + .5) / rows + s * R * .62, a: s * .10 + (i * 7 % 5 - 2) * .025, d: 0 }); } return { o, R }; };
  const step = () => { if (!sd) return; const n = P[ni][0], h = hoofs(n), old = sd.st.hoof; gsap.killTweensOf(old); const out = old.length && !RM; const put = () => { sd.st.R = h.R; sd.st.hoof = h.o; h.o.forEach((o, i) => gsap.to(o, { d: 1, duration: RM ? 0 : .26, delay: RM ? 0 : .12 + i * (n > 8 ? .11 : .15), ease: 'power3.in', onUpdate: () => sd.dirty(), onComplete: () => sd.dirty() })); sd.dirty(); }; out ? gsap.to(old, { d: 0, duration: .32, ease: 'power1.in', onUpdate: () => sd.dirty(), onComplete: put }) : put(); };
  const calc = (anim = true) => { const [n, a, b] = P[ni], v = who ? b : a, c = { v: shown || v }; shown = v; $$('[data-who]', pr).forEach(x => x.setAttribute('aria-pressed', +x.dataset.who === who)); $$('[data-n]', pr).forEach(x => x.setAttribute('aria-pressed', +x.dataset.n === ni)); one.textContent = n > 1 ? `${rub(Math.round(v / n))} за${N}занятие` : 'разовое занятие'; if (RM || !anim) sum.textContent = rub(v); else { gsap.killTweensOf(sum); gsap.fromTo(sum, { scaleY: .5 }, { scaleY: 1, duration: .9, ease: 'elastic.out(1,.6)' }); gsap.to(c, { v, duration: .5, ease: 'power2.out', onUpdate: () => sum.textContent = rub(Math.round(c.v / 50) * 50), onComplete: () => sum.textContent = rub(v) }); } };
  $$('[data-who]', pr).forEach(b => b.addEventListener('click', () => { if (who === +b.dataset.who) return; who = +b.dataset.who; calc(); })); $$('[data-n]', pr).forEach(b => b.addEventListener('click', () => { if (ni === +b.dataset.n) return; ni = +b.dataset.n; calc(); step(); })); calc(false);
  scene(pr, async () => { sd = await (await mod('sand')).sand($('canvas', pr), A, small); sd.st.l = RM ? 1 : light; if (seenP) step(); let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; const h = hoofs(P[ni][0]); h.o.forEach(o => o.d = 1); sd.st.R = h.R; sd.st.hoof = h.o; sd.dirty(); }); return sd; });
  let light = RM ? 1 : 0; if (!RM) ScrollTrigger.create({ trigger: pr, start: 'top 96%', end: 'top 12%', scrub: true, onUpdate(s) { light = s.progress; if (sd) sd.st.l = light; pr.style.setProperty('--l', light); } });
  vis(walk, v => { if (v && !seenP) { seenP = true; step(); } }, '-12% 0px');
  const furrow = (e, brk) => { if (!sd) return; const r = pr.getBoundingClientRect(); sd.st.pts.push({ x: e.clientX - r.left, y: e.clientY - r.top, brk }); if (sd.st.pts.length > 24) sd.st.pts.shift(); }; let inside = false; pr.addEventListener('pointerenter', () => inside = false); pr.addEventListener('pointermove', e => { if (e.target.closest('.seg')) { inside = false; return; } furrow(e, !inside); inside = true; }); pr.addEventListener('pointerleave', () => inside = false);

  /* 5, 6. глубина у фотографий */
  const FOC = small ? { grove: [.38, .6], winter: [.78, .56] } : { grove: [.4, .6], winter: [.5, .56] };
  if (!RM) $$('[data-depth]').forEach(sec => { const n = sec.dataset.depth, box = $('.dp', sec); let api = null; scene(box, async () => api = await (await mod('depth')).depth($('canvas', box), A, n, small, ...FOC[n]));
    box.addEventListener('pointermove', e => { if (!api || e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(); api.st.tx = ((e.clientX - r.left) / r.width - .5) * 2; }); ScrollTrigger.create({ trigger: box, start: 'top bottom', end: 'bottom top', onUpdate(s) { if (!api) return; api.st.ty = (s.progress - .5) * 2.6; api.st.z = s.progress; if (small) api.st.tx = (s.progress - .5) * 1.6; } }); });
  // новогодняя программа идёт до 10 января по времени Перми
  const now = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 6e4), md = (now.getMonth() + 1) * 100 + now.getDate(); if (md > 110 && md < 1115) { $('[data-ny]').remove(); $('.win-g').classList.add('solo'); }

  /* 7. двор: осматриваемся */
  const yd = $('.yd'), yi = $('.yd-in'), card = $('.yd-c'); let yx = 0, yy = 0, vx = 0, vy = 0, mx = 0, my = 0, drag = null, traf = 0, moved = 0;
  const yset = (x, y) => { yx = clamp(x, mx, 0); yy = clamp(y, my, 0); yi.style.transform = `translate3d(${yx}px,${yy}px,0)`; }, ysize = () => { mx = Math.min(0, yd.clientWidth - yi.offsetWidth); my = Math.min(0, yd.clientHeight - yi.offsetHeight); }, home = () => [mx * .72, my * .52];
  const yrun = () => { cancelAnimationFrame(traf); const t = () => { vx *= .94; vy *= .94; yset(yx + vx, yy + vy); if (Math.hypot(vx, vy) > .2) traf = requestAnimationFrame(t); }; traf = requestAnimationFrame(t); }; ysize(); yset(...home()); addEventListener('resize', () => { const u = mx ? yx / mx : .72, w = my ? yy / my : .52; ysize(); yset(u * mx, w * my); });
  const yto = (x, y) => { cancelAnimationFrame(traf); const o = { x: yx, y: yy }; gsap.to(o, { x: clamp(x, mx, 0), y: clamp(y, my, 0), duration: RM ? 0 : 1.1, ease: 'power3.out', onUpdate: () => yset(o.x, o.y) }); };
  yd.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, sx: yx, sy: yy }; moved = 0; vx = vy = 0; cancelAnimationFrame(traf); });
  addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x, f = e.clientY - drag.y, l = Math.hypot(d, f); if (l > 4 && !yd.hasPointerCapture(e.pointerId)) { try { yd.setPointerCapture(e.pointerId); } catch { } } moved = Math.max(moved, l); const p = yx, q = yy; yset(drag.sx + d, drag.sy + f); vx = lerp(vx, yx - p, .4); vy = lerp(vy, yy - q, .4); }); const yup = () => { if (!drag) return; drag = null; setTimeout(() => { if (!drag) moved = 0; }, 80); if (!RM) yrun(); }; addEventListener('pointerup', yup); addEventListener('pointercancel', yup);
  yd.addEventListener('keydown', e => { const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d && e.target === yd) { e.preventDefault(); yto(yx + d[0] * innerWidth * .3, yy + d[1] * innerHeight * .25); } }); yd.addEventListener('focusin', () => { yd.scrollLeft = yd.scrollTop = 0; });
  const show = (i, b) => { $$('figure', card).forEach((f, j) => f.hidden = j !== i); card.hidden = i < 0; $$('.spot').forEach((s, j) => s.setAttribute('aria-expanded', j === i)); if (i >= 0) { const g = n => parseFloat(b.style.getPropertyValue(n)); yto(yd.clientWidth * (innerWidth > 800 ? .4 : .5) - g('--x') * yi.offsetWidth, yd.clientHeight * (innerWidth > 800 ? .5 : .3) - g('--y') * yi.offsetHeight); if (!RM) gsap.fromTo(card, { scaleY: .5, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .7, ease: 'elastic.out(1,.75)' }); } };
  $$('.spot').forEach((b, i) => b.addEventListener('click', () => { if (moved > 8) return; show(b.getAttribute('aria-expanded') === 'true' ? -1 : i, b); })); $('.x', card).addEventListener('click', () => { const b = $('.spot[aria-expanded=true]'); show(-1); b && b.focus(); });
  if (!RM) ScrollTrigger.create({ trigger: yd, start: 'top 72%', once: true, onEnter() { ysize(); if (moved || drag) return; const [hx, hy] = home(), o = { k: 0 }; yset(mx, hy * .4); gsap.to(o, { k: 1, duration: 3.4, ease: 'power2.inOut', onUpdate() { if (drag) this.kill(); else yset(lerp(mx, hx, o.k), lerp(hy * .4, hy, o.k)); } }); } });

  /* 8. галерея */
  if (!RM) $$('.yr-r').forEach(r => { const d = +r.dataset.dir, ex = () => Math.max(0, r.scrollWidth - root.clientWidth); gsap.fromTo(r, { x: () => d < 0 ? 0 : -ex() }, { x: () => d < 0 ? -ex() : 0, ease: 'none', scrollTrigger: { trigger: '.yr', start: 'top 85%', end: 'bottom 15%', scrub: .5, invalidateOnRefresh: true } }); r.addEventListener('focusin', e => { const x = e.target.closest('.ph'); if (!x) return; r.scrollLeft = 0; const b = x.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth) gsap.set(r, { x: clamp(gsap.getProperty(r, 'x') + innerWidth / 2 - b.left - b.width / 2, -ex(), 0) }); }); });
  const lb = $('[data-lb]'), li2 = $('img', lb), lc = $('figcaption', lb), ph = $$('.ph'); let pi = 0; const open = i => { pi = (i + ph.length) % ph.length; const b = ph[pi], im = $('img', b); li2.src = im.getAttribute('src'); li2.alt = im.alt; li2.width = im.width; li2.height = +im.getAttribute('height'); li2.setAttribute('width', im.getAttribute('width')); lc.textContent = b.dataset.c; if (!lb.open) { lb.showModal(); lenis && lenis.stop(); } }; ph.forEach((b, i) => b.addEventListener('click', () => open(i)));
  $('[data-prev]', lb).addEventListener('click', () => open(pi - 1)); $('[data-next]', lb).addEventListener('click', () => open(pi + 1)); $('[data-close]', lb).addEventListener('click', () => lb.close()); lb.addEventListener('close', () => { lenis && lenis.start(); ph[pi].focus({ preventScroll: true }); }); lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') open(pi - 1); if (e.key === 'ArrowRight') open(pi + 1); }); lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); }); let tx = 0; lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true }); lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) open(pi + (d < 0 ? 1 : -1)); });

  /* 9. спасибо */
  const th = $('[data-thanks]'), nb = $$('[role=tab]', th), qp = $('blockquote p', th), qf = $('blockquote footer', th); keys(nb, i => { nb.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); const set = () => { qp.textContent = `«${window.THANKS[i][0]}»`; qf.textContent = window.THANKS[i][1]; $('blockquote', th).setAttribute('aria-labelledby', 'th-' + i); }; if (RM) return set(); gsap.killTweensOf([qp, qf]); gsap.to([qp, qf], { opacity: 0, duration: .14, onComplete() { set(); gsap.to([qp, qf], { opacity: 1, duration: .3 }); } }); });
  if (!RM) gsap.fromTo('.th-h', { rotation: -5, yPercent: 9 }, { rotation: 1.5, yPercent: 0, ease: 'none', scrollTrigger: { trigger: th, start: 'top 90%', end: 'bottom 70%', scrub: .8 } });
  if (!RM) gsap.fromTo('.logo.big', { scaleY: .45, transformOrigin: '50% 100%' }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 96%', end: 'bottom bottom', scrub: .4 } });
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
})();
