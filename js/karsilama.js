// İlk açılışın görselleri (js/views/kurulum.js): karşılamada tabağı saran mezura, cinsiyet ekranında mezuradan simgeler,
// günün hareketi, hız göstergesi, hazırlanma halkası ve plandaki yol.
// Süstür: ekran okuyucu atlar.
const kutup = (r, a) => [500 + r * Math.cos((a * Math.PI) / 180), 500 + r * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1));
const yay = (r, a, b) => { const [x1, y1] = kutup(r, a), [x2, y2] = kutup(r, b); return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };

// Gerçek bir tabak, çevresinde mezura. Fotoğraf: Lisa Fotios, Pexels License (docs/gorsel/KAYNAKLAR.md).
export function karsilamaGorseli() {
  const A = -205, B = 95; // mezuranın başı ve sonu (derece)
  let centik = '', rakam = '';
  for (let i = 1; i < (B - A) / 2; i++) {
    const a = A + i * 2, uzun = i % 10 === 0, orta = i % 5 === 0;
    const [x1, y1] = kutup(474, a), [x2, y2] = kutup(uzun ? 440 : orta ? 450 : 458, a);
    centik += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${uzun ? 3.4 : 2.2}"/>`;
    if (uzun) { const [x, y] = kutup(421, a); rakam += `<text x="${x}" y="${y}" transform="rotate(${(a + 90).toFixed(1)} ${x} ${y})">${i}</text>`; }
  }
  const [ux, uy] = kutup(441, B);
  return `<div class="krs" aria-hidden="true"><div class="krs-daire">
      <svg viewBox="0 0 1000 1000"><defs><linearGradient id="krs-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient></defs>
        <g class="krs-serit"><path d="${yay(441, A, B)}" pathLength="100" fill="none" stroke="url(#krs-m)" stroke-width="76"/></g>
        <g class="krs-centik" stroke="#FFF4EE" stroke-linecap="round">${centik}</g><g class="krs-rakam">${rakam}</g>
        <rect class="krs-uc" x="${ux - 41}" y="${uy - 9}" width="82" height="20" rx="4" transform="rotate(${B} ${ux} ${uy})"/></svg>
      <img src="./img/yemek/avokadolu-salata.webp" alt="" width="1200" height="1200"></div></div>`;
}

// Mezuradan simge: kapanan halka ve şeridin ucu; içi boş. Beden ya da renk ayrımı yok.
export function mezuraSimge(tur) {
  const E = 11, R = 57, erkek = tur === 'e'; // şeridin yarı eni, halkanın yarıçapı
  const [cx, cy] = erkek ? [70, 130] : [100, 69];
  const f = (v) => +v.toFixed(1);
  const centik = (x1, y1, x2, y2) => { // çizgiler şeridin sol kenarında
    const L = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / L, (y2 - y1) / L], n = [u[1], -u[0]];
    let c = '';
    for (let i = 1; i * 5 < L; i++) { const b = i % 5 ? 5 : 0, x = x1 + u[0] * i * 5, y = y1 + u[1] * i * 5; c += `M${f(x + n[0] * E)} ${f(y + n[1] * E)}L${f(x + n[0] * b)} ${f(y + n[1] * b)}`; }
    return c;
  };
  const serit = (d, c, uc = '') => `<g class="ms-serit"><path class="ms-yol" pathLength="100" d="${d}"/><path class="ms-centik" d="${c}"/>${uc}</g>`;
  const uc = (x, y) => `<rect class="ms-uc" x="${x - E - 1}" y="${y - 5}" width="${2 * E + 2}" height="6" rx="2"/>`;
  const kol = erkek
    ? serit('M108 92L172 28', centik(108, 92, 172, 28)) + serit('M124 19H181V76', centik(124, 19, 170, 19) + centik(181, 30, 181, 72), uc(181, 78))
    : serit('M100 120V196', centik(100, 176, 100, 192), uc(100, 198)) + serit('M60 157H140', centik(60, 157, 140, 157));
  let halka = '';
  for (let a = 0; a < 360; a += 5) { const r = R + (a % 25 ? 5 : 0), k = (q) => `${f(cx + q * Math.cos((a * Math.PI) / 180))} ${f(cy + q * Math.sin((a * Math.PI) / 180))}`; halka += `M${k(R + E)}L${k(r)}`; }
  return `<svg class="ms ms-${tur}" viewBox="0 0 200 200" aria-hidden="true" style="--ms-renk:url(#ms-r-${tur})"><defs>
    <linearGradient id="ms-r-${tur}" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="180" y2="190"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient></defs>
    ${kol}${serit(`M${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx} ${cy + R}A${R} ${R} 0 0 1 ${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx + 12} ${f(cy - Math.sqrt(R * R - 144))}`, halka)}</svg>`;
}

// Hesaplama anı: kapanan mezura halkası (şerit, çizgileriyle birlikte maskeyle açılır)
export function mezuraHalka() {
  let c = '';
  for (let a = 0; a < 360; a += 3) {
    const u = (a * Math.PI) / 180, r = a % 30 === 0 ? 166 : a % 15 === 0 ? 172 : 178, k = (q) => `${(200 + q * Math.cos(u)).toFixed(1)} ${(200 + q * Math.sin(u)).toFixed(1)}`;
    c += `M${k(190)}L${k(r)}`;
  }
  const yol = 'M200 30A170 170 0 0 1 200 370A170 170 0 0 1 200 30';
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="kh-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient>
    <mask id="kh-m" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><path class="kh-ac" pathLength="100" d="${yol}" fill="none" stroke="#fff" stroke-width="48"/></mask></defs>
    <circle class="kh-ray" cx="200" cy="200" r="170"/><g mask="url(#kh-m)"><path d="${yol}" fill="none" stroke="url(#kh-r)" stroke-width="44"/><path d="${c}" stroke="#FFF4EE" stroke-width="2" stroke-linecap="round"/></g></svg>`;
}

// Günün nasıl geçiyor: seçilen düzeyin örnek günü, 06'dan gece yarısına saat başı hareket (anlatım; hesap calc.js'te)
export const GUN_SEKLI = {
  bos: [.1, .22, .26, .22, .24, .22, .24, .24, .22, .24, .24, .24, .22, .18, .14, .1, .08, .05],
  1.2: [.1, .3, .2, .09, .1, .08, .28, .16, .09, .1, .08, .26, .24, .16, .14, .1, .07, .05],
  1.375: [.14, .38, .52, .42, .56, .46, .4, .54, .44, .58, .46, .4, .34, .26, .2, .14, .1, .05],
  1.55: [.2, .56, .74, .82, .7, .86, .6, .78, .88, .74, .84, .66, .46, .34, .26, .18, .1, .05],
  1.725: [.16, .4, .42, .36, .44, .36, .42, .4, .36, .42, .5, .7, 1, .96, .5, .26, .14, .06],
};
export const gunCubuklari = (v) => (GUN_SEKLI[v] || GUN_SEKLI.bos).map((h, i) => `<i style="--h:${h};--i:${i}"></i>`).join('');

// Hız: mezuradan gösterge. Tam dolu = haftada kilonun %1'i.
export function hizGostergesi(oran) {
  const yol = 'M30 170A130 130 0 0 1 290 170';
  let c = '';
  for (let a = 180; a <= 360; a += 3) {
    const u = (a * Math.PI) / 180, r = a % 30 === 0 ? 119 : a % 15 === 0 ? 125 : 131, k = (q) => `${(160 + q * Math.cos(u)).toFixed(1)} ${(170 + q * Math.sin(u)).toFixed(1)}`;
    c += `M${k(144)}L${k(r)}`;
  }
  return `<svg class="hg-svg" viewBox="0 0 320 186" aria-hidden="true"><defs><linearGradient id="hg-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient>
    <mask id="hg-m" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="186"><path class="hg-ac" pathLength="100" d="${yol}" fill="none" stroke="#fff" stroke-width="32" style="stroke-dashoffset:${100 - Math.round(Math.max(0, Math.min(1, oran)) * 100)}"/></mask></defs>
    <path class="hg-ray" d="${yol}"/><path class="hg-centik" d="${c}"/><g mask="url(#hg-m)"><path d="${yol}" fill="none" stroke="url(#hg-r)" stroke-width="28"/><path d="${c}" stroke="#FFF4EE" stroke-width="1.8" stroke-linecap="round"/></g></svg>`;
}

// Planın hazır: bugünden hedefe mezura yolu. duraklar: [{ oran (geçen sürenin payı, 0–1), dusus (verilen kilonun payı, 0–1), kg, ay }]
// Yerler gerçek plandan gelir: yatayda süre, dikeyde kilo. Yazılar kağıtta kalsın diye duraklar arası yumuşak inilir.
export function planYolu(duraklar) {
  const W = 342, H = 186, x0 = 26, x1 = 312, y0 = 68, y1 = 156, E = 9;
  const n = duraklar.map((d) => ({ ...d, x: x0 + d.oran * (x1 - x0), y: y0 + d.dusus * (y1 - y0) }));
  const parca = n.slice(1).map((b, i) => { const a = n[i], m = (b.x - a.x) * 0.5; return [[a.x, a.y], [a.x + m, a.y], [b.x - m, b.y], [b.x, b.y]]; });
  const f = (v) => v.toFixed(1);
  const yol = `M${f(n[0].x)} ${f(n[0].y)}` + parca.map(([, p, q, r]) => `C${f(p[0])} ${f(p[1])} ${f(q[0])} ${f(q[1])} ${f(r[0])} ${f(r[1])}`).join('');
  let c = '', kalan = 6, say = 0;
  for (const [a, p, q, r] of parca) {
    let once = a;
    for (let i = 1; i <= 160; i++) {
      const t = i / 160, u = 1 - t, nokta = [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * p[k] + 3 * u * t * t * q[k] + t * t * t * r[k]);
      const dx = nokta[0] - once[0], dy = nokta[1] - once[1], L = Math.hypot(dx, dy) || 1e-6;
      kalan -= L;
      if (kalan <= 0) { const nx = dy / L, ny = -dx / L, b = ++say % 5 === 0 ? 0 : 4; c += `M${f(nokta[0] + nx * E)} ${f(nokta[1] + ny * E)}L${f(nokta[0] + nx * b)} ${f(nokta[1] + ny * b)}`; kalan += 6; }
      once = nokta;
    }
  }
  const son = n.length - 1;
  const yazi = (d, i) => {
    // Bugün ve hedef üst köşelerde aynı hizada; ilk durak yolun altında, kenardan taşmaz
    const [x, y, yer] = i === 0 ? [14, 26, 'start'] : i === son ? [328, 26, 'end'] : [Math.max(d.x + 12, 140), d.y + 32, 'end'];
    return `<g class="py-yazi${i === son ? ' son' : ''}" style="--i:${i}" text-anchor="${yer}"><text class="py-kg" x="${f(x)}" y="${f(y)}">${d.kg}<tspan class="py-birim" dx="3">kg</tspan></text><text class="py-ay" x="${f(x)}" y="${f(y + 17)}">${d.ay}</text></g>`;
  };
  return `<svg class="py" viewBox="0 0 ${W} ${H}" role="img" aria-label="${n.map((d) => `${d.kg} kg, ${d.ay}`).join('; ')}"><defs><linearGradient id="py-r" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient>
    <mask id="py-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path class="py-ac" pathLength="100" d="${yol}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/></mask></defs>
    <path class="py-bayrak" style="--i:${son}" d="M${f(n[son].x)} 54V${f(n[son].y - 18)}"/><path class="py-ray" d="${yol}"/><g mask="url(#py-m)"><path d="${yol}" fill="none" stroke="url(#py-r)" stroke-width="18" stroke-linecap="round"/><path d="${c}" stroke="#FFF4EE" stroke-width="1.3" stroke-linecap="round"/></g>
    ${n.map((d, i) => `<circle class="py-durak${i === son ? ' son' : ''}" style="--i:${i}" cx="${f(d.x)}" cy="${f(d.y)}" r="${i === son ? 14 : 11}"/>`).join('')}<path class="py-tik" style="--i:${son}" d="M${f(n[son].x - 5.5)} ${f(n[son].y + .5)}l4 4 7.5-8.5"/>
    ${n.map(yazi).join('')}</svg>`;
}
