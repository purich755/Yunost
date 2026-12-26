// Сборка index.html из данных: node tools/build.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; import * as D from '../src/data.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), js = f => fs.existsSync(f) ? JSON.parse(rd(f)) : {}, S = js('src/sizes.json'), Q = js('src/lqip.json'), L = js('src/logo.json'), C = js('src/chrono.json'), N = '\u00a0';
const hash = f => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8), h = f => f + '?v=' + hash(f);
// короткие слова не остаются в конце строки, цена не отрывается от рубля
const ty = s => { const r = /(^|[\s(«>\u00a0])(а|в|во|и|к|ко|на|не|ни|но|о|об|от|по|с|со|у|за|из|до|для|без|как|или|мы|вы|их|то|же|что|это|где|вся)\s+/gi; return s.replace(/(\d)(\d{3})(?=\s₽)/g, `$1${N}$2`).replace(/\s(\S{1,7})$/, N + '$1').replace(/с (\d+) до (\d+)/g, `с${N}$1${N}до${N}$2`).replace(r, (m, a, b) => a + b + N).replace(r, (m, a, b) => a + b + N).replace(/(\d) (₽|минут|мин|человек|м|января|декабря|раз|лет)/g, `$1${N}$2`).replace(/2-я Логовая/g, `2\u2011я${N}Логовая`).replace(/, (\d{1,3})(?=$|[^\d])/g, `,${N}$1`).replace(/(\d) (\d{3})/g, `$1${N}$2`); };
const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, N) + N + '₽', sr = t => `<span class="sr">${t}</span>`;
const lq = n => Q[n] ? ` style="background:${Q[n]}"` : '';
const img = (n, alt, sizes = '100vw', o = '') => { const s = S[n]; if (!s) throw new Error('нет размера ' + n); const mw = fs.existsSync(`assets/img/${n}-m.webp`) ? (S[n + '-m'] || [Math.round(s[0] * .5)])[0] : 0; return `<img src="assets/img/${n}.webp"${mw ? ` srcset="assets/img/${n}-m.webp ${mw}w, assets/img/${n}.webp ${s[0]}w" sizes="${sizes}"` : ''} width="${s[0]}" height="${s[1]}" alt="${alt}" loading="lazy" decoding="async"${lq(n)} ${o}>`; };
const logo = (cls = '') => `<svg class="logo ${cls}" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true"><use href="#yun"/></svg>`;
const url = 'https://purich755.github.io/Yunost/', title = '«Юность»: детская школа джигитовки и верховой езды в Перми', desc = 'Учат чистить и седлать, потом ездить, потом стоять на скаку. Занятия от 950 ₽, прогулки, сани, новогодние программы. Пермь, Чапаевский, 2-я Логовая, 33.';
const call = (cls = '') => `<a class="btn ${cls}" href="tel:${D.TEL}">Позвонить</a>`;
const tel = s => s.replace(/ /g, N).replace(/-/g, '\u2011');

const body = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="yun" viewBox="0 0 ${L.w} ${L.h}"><path fill-rule="evenodd" d="${L.d}"/></symbol></svg>
<a class="skip" href="#price">К ценам</a>
<header class="top" data-top>
  <a class="top-logo" href="#top" aria-label="Юность, в начало">${logo()}</a>
  <nav id="nav" aria-label="Разделы"><a href="#tricks">Трюки</a><a href="#price">Занятия</a><a href="#calm">Прогулки</a><a href="#winter">Зима</a><a href="#yard">Двор</a><a href="#come">Как доехать</a></nav>
  <a class="top-tel" href="tel:${D.TEL}">${tel(D.tel)}</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav">Меню</button>
</header>
<main>

<section class="hero" id="top">
  <picture><source media="(max-aspect-ratio:4/5)" type="image/avif" srcset="assets/img/hero-m.avif"><source media="(max-aspect-ratio:4/5)" srcset="assets/img/hero-m.webp"><source type="image/avif" srcset="assets/img/hero-d.avif"><img src="assets/img/hero-d.webp" width="2000" height="1066" alt="Девочка стоит в полный рост на спине белой лошади и машет рукой, тренер ведёт лошадь по плацу" fetchpriority="high"></picture>
  <canvas data-hero aria-hidden="true"></canvas>
  <div class="hero-t">
    <h1 class="sr">В полный рост<span>. Школа джигитовки и верховой езды «Юность» в Перми</span></h1>
    <p>${ty('Детская школа джигитовки и верховой езды в Перми. Сначала учат чистить и седлать, потом ездить, потом стоять.')}</p>
    <div class="row">${call()}<a class="btn ghost" href="#price">Сколько стоит</a></div>
  </div>
</section>

<section class="chrono" id="chrono" data-chrono aria-label="Стойка на скаку по кадрам">
  <div class="ch-in">
    <canvas aria-hidden="true"></canvas>
    <div class="ch-p" role="img" aria-label="Один и тот же всадник пять раз: сидит, приседает, поднимается и стоит в полный рост на скаку">${C.p.map((p, i) => `<img src="assets/img/ch/p${i + 1}.webp" width="${p[0]}" height="${p[1]}" style="--w:${p[2]}" alt="" loading="lazy" decoding="async">`).join('')}</div>
    <div class="ch-t">
      <h2 class="rise"><span>Пять секунд,</span> <span>к${N}которым</span> <span>готовятся долго</span></h2>
      <ol>${D.steps.map(s => `<li><h3 class="rise"><span>${s.t}</span></h3><p>${ty(s.d)}</p></li>`).join('')}</ol>
      <p class="ch-end rise"><span>Вот и${N}все</span> <span>пять секунд</span></p>
    </div>
  </div>
</section>

<section class="tricks" id="tricks" data-tricks>
  <div class="tr-v" aria-hidden="true">${D.tricks.map((t, i) => `<picture class="tr-f${i ? '' : ' on'}"><source media="(max-aspect-ratio:1/1)" ${i ? 'data-' : ''}srcset="assets/img/tr-${t.v}-m.webp"><img ${i ? 'data-' : ''}src="assets/img/tr-${t.v}.webp" width="1920" height="914" alt="" loading="lazy" decoding="async"></picture>`).join('')}<canvas></canvas></div>
  <div class="tr-t">
    <h2 class="sr">Что ещё умеют на скаку</h2>
    <div class="tr-l" role="tablist" aria-label="Трюки" aria-orientation="vertical">${D.tricks.map((t, i) => `<button type="button" role="tab" id="tr-${t.v}" aria-controls="tr-d" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-v="${t.v}" data-d="${ty(t.d)}"><span>${t.t}</span></button>`).join('')}</div>
    <p class="tr-d" id="tr-d" role="tabpanel" aria-live="off">${ty(D.tricks[0].d)}</p>
    <button class="tr-p" type="button" data-pause aria-pressed="false">Остановить показ</button>
  </div>
</section>

<section class="clips" id="clips">
  <h2 class="rise"><span>То же самое</span> <span>в${N}движении</span></h2>
  <div class="cl" tabindex="0" role="region" aria-label="Короткие ролики с трюками">${D.clips.map(([v, t, a]) => `<figure><video data-lazy="t-${v}" muted loop playsinline disablepictureinpicture preload="none" width="960" height="692" poster="assets/img/t-${v}.webp" aria-label="${ty(a)}"></video><figcaption>${ty(t)}</figcaption></figure>`).join('')}</div>
</section>

<section class="first" id="first" data-first>
  <picture><source media="(max-aspect-ratio:1/1)" srcset="assets/img/tr-rys-m.webp"><img src="assets/img/tr-rys.webp" width="1920" height="920" alt="Всадница в шлеме скачет по песку на тёмной лошади, вечернее солнце" loading="lazy" decoding="async"></picture><canvas aria-hidden="true"></canvas>
  <div class="first-t">
    <h2 class="rise"><span>Сначала на${N}корде,</span> <span>потом сами</span></h2>
    <p>${ty('На корде тренер держит лошадь на длинной верёвке и ведёт её по кругу. От вас нужно только сидеть ровно.')}</p>
  </div>
</section>

<section class="price" id="price" data-price>
  <canvas aria-hidden="true"></canvas>
  <div class="wrap pr-in">
    <div class="pr-h">
      <h2 class="rise"><span>Сколько стоит</span></h2>
      <div class="pr-c">
        <div class="seg" role="group" aria-label="Кто занимается"><button type="button" data-who="0" aria-pressed="true">Ребёнок</button><button type="button" data-who="1" aria-pressed="false">Взрослый</button></div>
        <div class="seg num" role="group" aria-label="Сколько занятий">${D.price.map((p, i) => `<button type="button" data-n="${i}" aria-pressed="${i == 2}" aria-label="${p[0]} ${p[0] == 1 ? 'занятие' : p[0] == 4 ? 'занятия' : 'занятий'}">${p[0]}</button>`).join('')}<i aria-hidden="true">занятий</i></div>
      </div>
    </div>
    <div class="pr-s" aria-live="polite"><p class="pr-b" data-sum>${rub(D.price[2][1])}</p><p class="pr-one" data-one>${rub(900)} за${N}занятие</p></div>
    <div class="pr-walk" data-walk aria-hidden="true"></div>
    <div class="pr-l">
      ${D.wear.map(w => `<div><h3>${w.h}</h3><p>${ty(w.t)}</p></div>`).join('')}
      <div><h3>Абонемент</h3><p>${ty('Действует 30 дней. Нужны справка от врача и страховка. Джигитовку обсуждают с тренером отдельно.')}</p></div>
    </div>
  </div>
</section>

<section class="calm" id="calm" data-depth="grove">
  <div class="dp">${img('grove', 'Девочка в розовом платье протягивает букет белой лошади в вечернем солнце')}<canvas aria-hidden="true"></canvas></div>
  <div class="calm-t">
    <h2 class="rise"><span>А${N}можно</span> <span>просто шагом</span></h2>
    <div class="calm-l">${D.calm.map(c => `<article><h3>${c.t}</h3><p class="cost">${c.p.map(x => `<span>${ty(x)}</span>`).join('')}</p><p>${ty(c.d)}</p></article>`).join('')}</div>
  </div>
</section>

<section class="winter" id="winter" data-depth="winter">
  <div class="dp">${img('winter', 'Рыжая и серая в яблоках лошади скачут по снегу мимо занесённого двора')}<canvas aria-hidden="true"></canvas></div>
  <div class="win-t">
    <h2 class="rise"><span>Зимой запрягают сани</span></h2>
    <div class="win-g">
      <figure class="win-a">${img('sani', 'Серая лошадь под дугой везёт красные сани по глубокому снегу', '(max-width:800px) 92vw, 44vw')}<figcaption><h3>Сани</h3><p>${ty('2000 ₽ за 30 минут, садятся 4-5 человек. Катают, пока лежит снег.')}</p></figcaption></figure>
      <figure class="win-b" data-ny>${img('moroz', 'Дед Мороз и Снегурочка встречают детей у саней', '(max-width:800px) 92vw, 36vw')}<figcaption><h3>Новый год для класса</h3><p>${ty('30 000 ₽ за группу 15-20 детей, двое взрослых бесплатно. Полтора часа: сани, Дед Мороз, чай с булочкой в русской избе. До 10 января, начало в 10:00, 13:00 и 15:00.')}</p></figcaption></figure>
    </div>
  </div>
</section>

<section class="yard" id="yard" data-yard>
  <div class="yd" tabindex="0" role="region" aria-label="Двор школы сверху, картинку можно двигать"><div class="yd-in"><img src="assets/img/yard.webp" srcset="assets/img/yard-m.webp 1700w, assets/img/yard.webp 2800w" sizes="(max-width:800px) 96vh, max(135vw, 1500px)" width="2800" height="1867" alt="Двор школы сверху: всадники с флагами на плацу, бревенчатая конюшня с резным балконом" loading="lazy" decoding="async" draggable="false">
    ${D.spots.map((s, i) => `<button type="button" class="spot" style="--x:${s.x};--y:${s.y}" data-s="${i}" aria-expanded="false" aria-controls="yd-c"><i aria-hidden="true"></i><span>${s.t}</span></button>`).join('')}</div></div>
  <div class="yd-t"><h2 class="rise"><span>Осмотритесь</span></h2><p>${ty('Весь двор сверху. Потяните картинку и загляните в углы.')}</p></div>
  <div class="yd-c" id="yd-c" hidden>${D.spots.map((s, i) => `<figure data-c="${i}" hidden>${img(s.img, s.alt, '360px')}<figcaption><h3>${s.t}</h3><p>${ty(s.d)}</p></figcaption></figure>`).join('')}<button type="button" class="x">Закрыть</button></div>
  <p class="yd-more">${ty('А ещё здесь терем, «Катюша», землянка, чайная изба, зверинец и зал боевых искусств. Экскурсия 300 ₽ с человека для группы от 20 человек.')}</p>
</section>

<section class="year" id="year" data-year>
  <h2 class="rise wrap"><span>Год на плацу</span></h2>
  <div class="yr">${D.year.map((r, i) => `<div class="yr-r" data-dir="${i % 2 ? 1 : -1}">${r.map(p => `<button type="button" class="ph" style="--k:${(S[p[0]][0] / S[p[0]][1]).toFixed(3)}" data-ph="${p[0]}" data-c="${p[1]}" aria-label="Открыть фото: ${p[1]}">${img(p[0], p[2], '(max-width:800px) 60vw, 34vw')}</button>`).join('')}</div>`).join('')}</div>
</section>

<section class="thanks" id="thanks" data-thanks>
  <img class="th-h" src="assets/img/horse.webp" srcset="assets/img/horse-m.webp 614w, assets/img/horse.webp 1024w" sizes="(max-width:800px) 70vw, 46vw" width="1024" height="1203" alt="Белая лошадь с длинной чёлкой смотрит прямо на вас" loading="lazy" decoding="async">
  <div class="th-t">
    <h2 class="sr">Кого благодарят в отзывах</h2>
    <p class="th-k">Спасибо,</p>
    <div class="th-n" role="tablist" aria-label="Кому">${D.thanks.map((t, i) => `<button type="button" role="tab" id="th-${i}" aria-controls="th-q" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-i="${i}">${t.n.replace(' ', N)}</button>`).join('')}</div>
    <blockquote id="th-q" role="tabpanel"><p>«${ty(D.thanks[0].q.replace(/\.$/, ''))}»</p><footer>${ty(D.thanks[0].a)}</footer></blockquote>
  </div>
</section>

<section class="come" id="come">
  <div class="cm-v"><video data-lazy="dawn" muted loop playsinline preload="none" aria-label="Серая лошадь идёт по полю на рассвете" poster="assets/img/dawn.webp"></video></div>
  <div class="cm-t">
    <h2 class="rise"><span>Приезжайте</span> <span>познакомиться</span></h2>
    <div class="cm-g">
      <div><h3>Адрес</h3><p>${ty('Пермь, микрорайон Чапаевский, 2-я Логовая, 33')}</p><p class="dim">${ty('680 метров от остановки «Отворот на микрорайон Чапаевский»')}</p></div>
      <div><h3>Запись</h3><p><a href="tel:${D.TEL}">${tel(D.tel)}</a></p><p class="dim">${ty('Администратор, ежедневно с 9 до 18')}</p></div>
      <div><h3>Джигитовка</h3><p><a href="tel:${D.TEL2}">${tel(D.tel2)}</a></p><p class="dim">${ty('Тренер Дмитрий Сергеевич Шаповалов')}</p></div>
    </div>
    <div class="row">${call()}<a class="btn ghost" href="${D.MAX}" target="_blank" rel="noopener">Написать в${N}MAX</a><a class="btn ghost" href="${D.VK}" target="_blank" rel="noopener">ВКонтакте</a></div>
    <a class="map" href="${D.MAP}" target="_blank" rel="noopener" aria-label="Открыть карту: 2-я Логовая, 33"><img src="assets/img/map.webp" width="1500" height="1100" alt="Карта микрорайона Чапаевский, школа отмечена значком с лошадью" loading="lazy" decoding="async"><svg class="pin" viewBox="0 0 256 256" aria-hidden="true"><path d="${js('src/icons.json').horse}"/></svg></a>
  </div>
</section>
</main>
<footer class="foot">
  <div class="ft-l">${logo('big')}${sr('Юность')}</div>
  <div class="ft-b"><p>${ty('Без права на славу, во славу Державы')}</p><p class="dim">${ty('Детская спортивная школа по конно-спортивной джигитовке')}</p><p class="dim"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Карта: участники OpenStreetMap</a></p></div>
</footer>
<dialog class="lb" data-lb aria-label="Фотография"><figure><img alt=""><figcaption></figcaption></figure><div class="lb-b"><button type="button" data-prev>Назад</button><button type="button" data-next>Дальше</button><button type="button" data-close>Закрыть</button></div></dialog>`;

const ld = { '@context': 'https://schema.org', '@type': 'SportsActivityLocation', name: 'Детская спортивная школа «Юность»', url, image: url + 'assets/img/og.jpg', telephone: D.TEL, priceRange: 'от 950 ₽', address: { '@type': 'PostalAddress', addressLocality: 'Пермь', streetAddress: '2-я Логовая, 33', addressCountry: 'RU' }, geo: { '@type': 'GeoCoordinates', latitude: 58.083398, longitude: 56.370342 }, sameAs: [D.VK, D.MAX] };
const VER = Object.fromEntries(['chrono', 'sand', 'depth', 'plan'].map(n => [n, hash(`js/${n}.js`)]));
const html = `<!doctype html>
<html lang="ru" class="static">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}">
<meta name="theme-color" content="#141B33"><meta name="robots" content="noindex">
<link rel="canonical" href="${url}"><link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml"><link rel="icon" href="assets/img/favicon.png" sizes="96x96"><link rel="apple-touch-icon" href="assets/img/touch.png">
<meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}assets/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/golos.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/rost.woff2" crossorigin>
<script>document.documentElement.className="js";window.VER=${JSON.stringify(VER)};window.CH=${JSON.stringify({ f: C.f, m: C.m })};window.SC=${rd('src/scenes.json')};window.PRICE=${JSON.stringify(D.price)};window.THANKS=${JSON.stringify(D.thanks.map(t => [ty(t.q.replace(/\.$/, '')), ty(t.a)]))}</script>
<link rel="stylesheet" href="${h('css/site.css')}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>${body}
${['gsap', 'ScrollTrigger', 'lenis'].map(f => `<script defer src="${h(`js/vendor/${f}.min.js`)}"></script>`).join('')}<script defer src="${h('js/gl.js')}"></script><script defer src="${h('js/site.js')}"></script>
</body>
</html>`;
if (/[—–]/.test(html)) throw new Error('длинное тире в тексте');
fs.writeFileSync('index.html', html); console.log('index.html', Math.round(html.length / 1024), 'КБ');
