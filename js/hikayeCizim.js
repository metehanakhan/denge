// Hikâye kartlarının çizimleri (Prompt A, Denetim 8): tek tutarlı stil — düz renk, yuvarlak köşe, tema renkleri (sınıflarla;
// SVG'nin fill="var(--x)" özniteliği değişken çözmez). Hareket ölçülü: halka dolar (hk-dol), öğeler sırayla belirir
// (hk-belir, --g gecikme; yalnız saydamlık, konum oynamaz). Animasyonları azalt açıkken hepsi son hâlinde durur (css/app.css).
// Emoji yok. Her işlev bir SVG (ya da resim) dizesi döndürür; viewBox 300 × 240.
// Kurallar (Denetim 8, B): metin neyi anlatıyorsa çizim onu gösterir; bir çizim tek anlamda kullanılır; kişisel sayılar
// çağırandan (hikayeler.js, mevcut hesaplar) gelir, burada sayı uydurulmaz. Renkli şeklin üstündeki yazı ust(renk)
// sınıfıyla zemine göre koyu ya da beyaz olur (kontrast ≥ 4,5). Denetim: tools/hikaye-tasma.mjs.
import { sayi } from './ui.js';
import { dengeOlcegi } from './charts.js';

const S = (ic, { vb = '0 0 300 240', alt = '' } = {}) =>
  `<svg class="hk-svg" viewBox="${vb}" aria-hidden="true">${ic}${alt ? `<text class="hk-alt" x="${vb.split(' ')[2] / 2}" y="${+vb.split(' ')[3] - 8}" text-anchor="middle">${alt}</text>` : ''}</svg>`;
const B = (g = 0, sinif = '') => `class="hk-belir${sinif ? ' ' + sinif : ''}" style="--g:${g}s"`;
const yazi = (x, y, t, { sinif = 'hk-yazi', boy = 16, agirlik = 800, hiza = 'middle' } = {}) =>
  `<text class="${sinif}" x="${x}" y="${y}" text-anchor="${hiza}" font-size="${boy}" font-weight="${agirlik}">${t}</text>`;
// Büyük sayı + birim aynı satırda (birim kuralı): "1.950 kcal" → 1.950 büyük, kcal küçük ve soluk
const SAYI_BIRIM = /^([~≈+−-]?[\d.,]+)\s+(\S.*)$/;
const sayiYazi = (x, y, t, { sinif = 'hk-yazi', boy = 34 } = {}) => {
  const m = SAYI_BIRIM.exec(t);
  if (!m) return yazi(x, y, t, { sinif, boy });
  return `<text class="${sinif}" x="${x}" y="${y}" text-anchor="middle" font-size="${boy}" font-weight="800">${m[1]}<tspan class="hk-birim" font-size="${Math.max(13, Math.round(boy * 0.45))}" font-weight="650" dx="4">${m[2]}</tspan></text>`;
};
// Yazı genişliği tahmini (Onest kalın, rakam ve harf ortalaması ~0,58 em); sığdırma için yeterli, denetim araçta
const gen = (t, boy) => String(t).length * boy * 0.58;
const sigdir = (t, boy, en) => Math.max(13, Math.min(boy, Math.floor(en / (String(t).length * 0.58))));
const GUN_AD = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const gunAd = (a) => GUN_AD[new Date(`${a}T12:00:00`).getDay()];
const RENK = {
  v: 'hk-v', v2: 'hk-v2', i: 'hk-i', k: 'hk-k', y: 'hk-y', s: 'hk-s', p: 'hk-p', z: 'hk-z', u: 'hk-u', m: 'hk-m', uy: 'hk-uy',
  // Kalori yoğunluğu noktaları (css .yogunluk ile aynı renkler)
  yy: 'hk-yog-yesil', ys: 'hk-yog-sari', yt: 'hk-yog-turuncu',
};
// Renkli şeklin üstündeki yazı (ve simge) sınıfı: zemine göre koyu ya da beyaz (css .hk-on-*)
export const ust = (renk) => `hk-on hk-on-${renk in RENK ? renk : 'v'}`;

// Halka: oran dolar; ortada büyük sayı, birimi alt satırda (halkanın içine sığar); açıklama halkanın altında
export function halka(oran, renk = 'v', buyuk = '', kucuk = '') {
  const c = 2 * Math.PI * 70;
  const o = Math.max(0, Math.min(1, oran || 0));
  const m = SAYI_BIRIM.exec(buyuk);
  const ana = m ? m[1] : buyuk, birim = m ? m[2] : '';
  const boy = sigdir(ana, 34, 100);
  // Sayı ve birim bloğu halkanın ortasında (mürekkep: sayının 0,74 em üstü, birimin altı)
  const orta = birim
    ? `<text class="hk-yazi" x="150" y="${(104 - (26 - 0.74 * boy) / 2).toFixed(1)}" text-anchor="middle" font-size="${boy}" font-weight="800">${ana}<tspan class="hk-birim" x="150" dy="23" font-size="14" font-weight="650">${birim}</tspan></text>`
    : yazi(150, (104 + 0.37 * boy).toFixed(1), ana, { boy });
  return S(`<circle class="hk-iz" cx="150" cy="104" r="70" fill="none" stroke-width="18"/>
    <circle class="hk-dol hk-c${renk}" style="--uz:${c.toFixed(1)};--son:${(c * (1 - o)).toFixed(1)}" cx="150" cy="104" r="70" fill="none" stroke-width="18" stroke-linecap="round" transform="rotate(-90 150 104)"/>
    ${orta}`, { alt: kucuk });
}

// Alev: kalori, yiyeceğin enerjisi
export const alev = (alt = 'yiyeceğin enerjisi') => S(`<path class="hk-m" d="M150 26 C174 64 212 92 212 142 A62 62 0 0 1 88 142 C88 110 104 90 116 70 C122 90 132 98 140 102 C136 76 140 50 150 26Z"/>
  <path ${B(0.2, 'hk-v')} d="M150 106 C166 128 184 142 184 166 A34 34 0 0 1 116 166 C116 146 134 128 150 106Z"/>`, { alt });

// Günlük harcamanın üç parçası: dinlenme (BMR), hareket, sindirim (besinlerin termik etkisi ≈ harcamanın %10'u)
// vurgu: 'dinlenme' ise yalnız o parça renkli (Dinlenme harcaman kartı)
export function enerjiYigini(bmr, tdee, { vurgu = null } = {}) {
  const sindirim = Math.round(tdee * 0.1);
  const hareket = Math.max(0, Math.round(tdee - bmr - sindirim));
  const parca = [['dinlenme', bmr, 's'], ['hareket', hareket, 'i'], ['sindirim', sindirim, 'v']];
  const ust0 = 34, alt0 = 206, H = alt0 - ust0;
  let y = alt0, ic = '';
  const etiket = [];
  parca.forEach(([ad, d, r], n) => {
    const h = Math.max(4, (d / Math.max(1, tdee)) * H);
    y -= h;
    const soluk = vurgu && vurgu !== ad;
    ic += `<rect ${B(n * 0.2, soluk ? 'hk-u' : RENK[r])} x="44" y="${y.toFixed(1)}" width="78" height="${(h - 2).toFixed(1)}" rx="8"/>`;
    etiket.push({ ad, d, orta: y + h / 2, soluk });
  });
  // Etiketler sağda, aradaki boşluk en az 40 px (küçük parçalar itilir)
  const sirali = [...etiket].sort((a, b) => a.orta - b.orta);
  let son = -Infinity;
  for (const e of sirali) { e.y = Math.max(e.orta, son + 40); son = e.y; }
  const tasma = son - (alt0 - 10);
  if (tasma > 0) for (const e of sirali) e.y -= tasma;
  for (const e of sirali) {
    ic += `<path class="hk-iz-c" d="M126 ${e.orta.toFixed(1)} L146 ${e.y.toFixed(1)}" fill="none" stroke-width="2"/>`;
    ic += yazi(152, e.y - 2, e.ad, { sinif: e.soluk ? 'hk-soluk' : 'hk-yazi', boy: 15, agirlik: 750, hiza: 'start' });
    ic += yazi(152, e.y + 16, `${sayi(e.d)} kcal`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' });
  }
  return S(ic + (vurgu ? '' : yazi(83, 22, `${sayi(tdee)} kcal`, { boy: 15, agirlik: 800 })));
}

// Sütunlar: [{ ad, h (0–1), h0 (önceki, isteğe bağlı gölge), renk, ust (sütunun üstündeki yazı) }]
export function sutunlar(liste) {
  const n = liste.length, aralik = 260 / n, taban = 192, H = 128;
  return S(liste.map((s, i) => {
    const cx = 20 + aralik * i + aralik / 2, w = Math.min(70, aralik - 40);
    const h = Math.max(6, s.h * H), h0 = s.h0 != null ? Math.max(6, s.h0 * H) : null;
    const golge = h0 != null && h0 > h + 1 ? `<rect class="hk-u" x="${(cx - w / 2).toFixed(1)}" y="${(taban - h0).toFixed(1)}" width="${w}" height="${h0.toFixed(1)}" rx="12" opacity=".45"/>` : '';
    const tepe = taban - Math.max(h, h0 ?? 0);
    return `<g ${B(i * 0.25)}>${golge}<rect class="${RENK[s.renk] || 'hk-v'}" x="${(cx - w / 2).toFixed(1)}" y="${(taban - h).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="12"/>
      ${s.ust ? yazi(cx.toFixed(1), (tepe - 10).toFixed(1), s.ust, { boy: sigdir(s.ust, 20, aralik - 12) }) : ''}${yazi(cx.toFixed(1), taban + 24, s.ad, { sinif: 'hk-soluk', boy: sigdir(s.ad, 14, aralik - 8), agirlik: 700 })}</g>`;
  }).join(''));
}

// Enerji dengesi: alınan ve harcanan yan yana iki sütun, aradaki fark köşeli parantez ve sayıyla
// alinan / harcanan null ise sayısız şema (harcanan büyük: açık)
export function dengeSutun(alinan = null, harcanan = null) {
  const veri = alinan != null && harcanan != null;
  const a = veri ? alinan : 0.62, h = veri ? harcanan : 0.88;
  const max = Math.max(a, h, 1e-9), taban = 196, H = 136;
  const ya = taban - (a / max) * H, yh = taban - (h / max) * H;
  const sutun = (cx, y, renk, ad, deger, g) => `<g ${B(g)}><rect class="${renk}" x="${cx - 30}" y="${y.toFixed(1)}" width="60" height="${(taban - y).toFixed(1)}" rx="12"/>
    ${deger ? yazi(cx, (y - 10).toFixed(1), deger, { boy: 13, agirlik: 750, sinif: 'hk-soluk' }) : ''}${yazi(cx, taban + 24, ad, { boy: 14, agirlik: 750 })}</g>`;
  const fark = veri ? Math.round(alinan - harcanan) : null;
  const y1 = Math.min(ya, yh), y2 = Math.max(ya, yh);
  const farkYazi = veri ? `${fark > 0 ? '+' : fark < 0 ? '−' : ''}${sayi(Math.abs(fark))}` : (a < h ? 'açık' : 'fazla');
  const parantez = y2 - y1 > 6 ? `<path ${B(0.6, 'hk-cs')} d="M200 ${y1.toFixed(1)} h10 V${y2.toFixed(1)} h-10" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g ${B(0.7)}>${veri ? `<text class="hk-yazi" x="220" y="${((y1 + y2) / 2 + 2).toFixed(1)}" text-anchor="start" font-size="${sigdir(farkYazi, 22, 70)}" font-weight="800">${farkYazi}<tspan class="hk-birim" x="220" dy="18" font-size="13" font-weight="650">kcal</tspan></text>` : yazi(220, ((y1 + y2) / 2 + 6).toFixed(1), farkYazi, { boy: 16, hiza: 'start' })}</g>` : '';
  return S(sutun(80, ya, 'hk-v', 'Alınan', veri ? `${sayi(alinan)} kcal` : '', 0) + sutun(160, yh, 'hk-i', 'Harcanan', veri ? `${sayi(harcanan)} kcal` : '', 0.3) + parantez);
}

// İlerleme'deki "Dünkü enerji dengesi" şeridinin küçük kopyası (aynı renk sınıfları): ▼ plan, ● dün
export function dengeSeridi(fark = null, plan = null) {
  // İlerleme'deki gerçek şeritle aynı ölçek (charts.dengeOlcegi); plan açığı ≤ 1000 kcal olduğu için alt uç onu da kapsar
  const { alt: enAz, ust: enCok } = dengeOlcegi(fark ?? 0);
  const x0 = 24, x1 = 276;
  const x = (v) => x0 + ((Math.max(enAz, Math.min(enCok, v)) - enAz) / (enCok - enAz)) * (x1 - x0);
  const sifir = ((0 - enAz) / (enCok - enAz)).toFixed(3);
  let s = `<defs><linearGradient id="hk-dg" x1="0" x2="1"><stop offset="0" class="g-denge-sol"/><stop offset="${sifir}" class="g-denge-orta"/><stop offset="1" class="g-denge-sag"/></linearGradient></defs>
    <rect x="${x0}" y="112" width="${x1 - x0}" height="16" rx="8" fill="url(#hk-dg)"/><line class="g-denge-sifir" x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="106" y2="134"/>`;
  if (plan != null) s += `<g ${B(0.3)}><path class="g-denge-plan" d="M${(x(plan) - 8).toFixed(1)} 88h16l-8 12z"/>${yazi(Math.max(40, Math.min(260, x(plan))).toFixed(1), 78, 'plan', { boy: 14, agirlik: 750 })}</g>`;
  if (fark != null) s += `<g ${B(0.6)}><circle class="g-denge-dugme" cx="${x(fark).toFixed(1)}" cy="120" r="12"/>${yazi(Math.max(40, Math.min(260, x(fark))).toFixed(1), 160, 'dün', { boy: 14, agirlik: 750 })}</g>`;
  s += yazi(x0, 196, '‹ açık', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' }) + yazi(x1, 196, 'fazla ›', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' });
  return S(s);
}

// Tabak: dilimler [{ oran, renk, ad }]
export function tabak(dilimler = [{ oran: 0.5, renk: 'i', ad: 'sebze' }, { oran: 0.25, renk: 'v', ad: 'protein' }, { oran: 0.25, renk: 'k', ad: 'tahıl' }]) {
  let a0 = -Math.PI / 2, ic = '';
  dilimler.forEach((d, n) => {
    const a1 = a0 + d.oran * 2 * Math.PI;
    const p = (a, r) => `${(150 + Math.cos(a) * r).toFixed(1)} ${(118 + Math.sin(a) * r).toFixed(1)}`;
    const orta = (a0 + a1) / 2;
    const r = d.oran < 0.3 ? 50 : 42;
    ic += `<g ${B(n * 0.3)}><path class="${RENK[d.renk]}" d="M150 118 L${p(a0, 78)} A78 78 0 ${d.oran > 0.5 ? 1 : 0} 1 ${p(a1, 78)} Z"/>
      ${yazi(+(150 + Math.cos(orta) * r).toFixed(1), +(123 + Math.sin(orta) * r).toFixed(1), d.ad, { sinif: ust(d.renk), boy: d.ad.length > 6 ? 13 : 14 })}</g>`;
    a0 = a1;
  });
  return S(`<circle class="hk-p" cx="150" cy="118" r="98"/><circle class="hk-z" cx="150" cy="118" r="84"/>${ic}`);
}

// İki tabak: tam tahıl ve beyaz un, altında tokluk çubuğu (uzun / kısa)
export function ikiTabak() {
  const dilim = (cx, renk, tohum) => `<path class="${renk}" d="M${cx - 22} 124 V84 a22 20 0 1 1 44 0 V124 Z"/>${tohum ? [[-9, 92], [6, 86], [-2, 104], [10, 108], [-11, 114]].map(([dx, y]) => `<ellipse class="hk-on hk-on-k" cx="${cx + dx}" cy="${y}" rx="2.6" ry="1.8" opacity=".55"/>`).join('') : ''}`;
  const tabak1 = (cx, renk, tohum, ad, oran, tok, g) => `<g ${B(g)}><circle class="hk-p" cx="${cx}" cy="94" r="58"/><circle class="hk-z" cx="${cx}" cy="94" r="48"/>${dilim(cx, renk, tohum)}
    ${yazi(cx, 176, ad, { boy: 15, agirlik: 750 })}<rect class="hk-p" x="${cx - 52}" y="188" width="104" height="12" rx="6"/><rect class="${oran > 0.5 ? 'hk-i' : 'hk-v'}" x="${cx - 52}" y="188" width="${(104 * oran).toFixed(0)}" height="12" rx="6"/>
    ${yazi(cx, 222, tok, { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`;
  return S(tabak1(80, 'hk-k', true, 'tam tahıl', 0.85, 'uzun tok tutar', 0) + tabak1(220, 'hk-krem', false, 'beyaz un', 0.35, 'çabuk acıktırır', 0.3));
}

// El ölçüsü
export function el(tip = 'avuc-ici') {
  const sekil = {
    'avuc-ici': '<g class="hk-p"><rect x="104" y="104" width="94" height="96" rx="30"/><rect x="106" y="44" width="19" height="76" rx="9.5"/><rect x="128" y="34" width="19" height="84" rx="9.5"/><rect x="150" y="38" width="19" height="80" rx="9.5"/><rect x="172" y="52" width="18" height="68" rx="9"/><rect x="66" y="118" width="58" height="22" rx="11" transform="rotate(-38 95 129)"/></g><rect class="hk-v hk-belir" style="--g:.3s" x="116" y="120" width="70" height="62" rx="20"/>',
    yumruk: '<rect class="hk-p" x="100" y="78" width="100" height="92" rx="34"/><g class="hk-u"><rect x="108" y="74" width="22" height="34" rx="11"/><rect x="132" y="70" width="22" height="34" rx="11"/><rect x="156" y="72" width="22" height="34" rx="11"/></g><circle class="hk-k hk-belir" style="--g:.3s" cx="150" cy="128" r="26"/>',
    avuc: '<path class="hk-p" d="M86 110 Q150 200 214 110 L200 104 Q150 168 100 104Z"/><g class="hk-belir" style="--g:.3s"><circle class="hk-y" cx="130" cy="114" r="9"/><circle class="hk-y" cx="150" cy="120" r="9"/><circle class="hk-y" cx="170" cy="114" r="9"/><circle class="hk-y" cx="140" cy="104" r="8"/><circle class="hk-y" cx="160" cy="104" r="8"/></g>',
    basparmak: '<g class="hk-p"><rect x="104" y="112" width="96" height="84" rx="30"/><rect x="118" y="40" width="34" height="96" rx="17"/></g><g class="hk-u"><rect x="160" y="118" width="40" height="16" rx="8"/><rect x="160" y="140" width="40" height="16" rx="8"/><rect x="160" y="162" width="40" height="16" rx="8"/></g><rect class="hk-y hk-belir" style="--g:.3s" x="123" y="46" width="24" height="34" rx="12"/>',
  }[tip];
  const alt = { 'avuc-ici': 'avuç içi ≈ 100–120 g et, tavuk, balık', yumruk: 'yumruk ≈ 1 su bardağı pilav, makarna', avuc: 'bir avuç ≈ 30 g kuruyemiş', basparmak: 'başparmak ≈ 1 yemek kaşığı yağ' }[tip];
  return S(sekil, { alt });
}

// Tartı: günlük noktalar ve trend çizgisi
export function trend() {
  const n = [[20, 70], [50, 55], [80, 95], [110, 70], [140, 100], [170, 80], [200, 120], [230, 105], [260, 140], [290, 130]];
  return S(`<g class="hk-soluk-d">${n.map(([x, y], i) => `<circle ${B(i * 0.06)} cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
    <path class="hk-dol hk-cv" style="--uz:340;--son:0" d="M20 66 C80 76 140 92 200 108 S 270 128 290 134" fill="none" stroke-width="5" stroke-linecap="round"/>`, { alt: 'noktalar tartıların, çizgi gerçek yön' });
}
export function zigzag() {
  return S(`<polyline class="hk-dol hk-cs" style="--uz:420;--son:0" fill="none" stroke-width="3.5" stroke-linejoin="round" points="20,120 50,90 80,140 110,100 140,130 170,85 200,125 230,95 260,120 290,100"/>`, { alt: 'günlük tartı: inişli çıkışlı' });
}
// Grafik: düşüş, plato ya da tek günlük sıçrama
export function grafik(tip = 'dusus') {
  const yol = { dusus: 'M20 50 C90 70 150 110 290 160', plato: 'M20 50 C80 80 120 110 160 118 L230 120 C260 124 280 140 290 150', sicrama: 'M20 80 L110 100 L140 60 L170 108 L290 130' }[tip];
  const not = { dusus: 'trend aşağı', plato: 'plato: kısa duraklama', sicrama: 'tek günlük sıçrama = su ve tuz' }[tip];
  return S(`<line class="hk-iz-c" x1="20" y1="190" x2="290" y2="190" stroke-width="2"/><path class="hk-dol hk-cv" style="--uz:380;--son:0" d="${yol}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${tip === 'sicrama' ? `<circle class="hk-s hk-belir" style="--g:1s" cx="140" cy="60" r="10"/>` : ''}${tip === 'plato' ? '<rect class="hk-y hk-belir" style="--g:1s" x="160" y="104" width="70" height="30" rx="10" opacity=".35"/>' : ''}`, { alt: not });
}

// Kişisel projeksiyon (Prompt D): Hall modelinin haftalık yolu, hedef kilo kesikli çizgi; etiket çizginin altında, sağda
export function projeksiyon(yol, hedefKg, alt = '') {
  if (!yol?.length) return grafik('dusus');
  const ust0 = yol[0].kg, alti = Math.min(hedefKg, yol.at(-1).kg) - 1;
  const gMax = Math.max(7, yol.at(-1).g);
  const x = (g) => (24 + (g / gMax) * 262).toFixed(1);
  const y = (k) => (40 + ((ust0 - k) / Math.max(1, ust0 - alti)) * 146).toFixed(1);
  const d = yol.map((n, i) => `${i ? 'L' : 'M'}${x(n.g)} ${y(n.kg)}`).join(' ');
  const hy = +y(hedefKg);
  return S(`<line class="hk-iz-c" x1="24" y1="${hy}" x2="286" y2="${hy}" stroke-width="2" stroke-dasharray="6 6"/>
    ${yazi(286, Math.min(212, hy + 21), `hedef ${ondalikYaz(hedefKg)} kg`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'end' })}
    ${yazi(24, 24, `${ondalikYaz(ust0)} kg`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}
    <path class="hk-dol hk-cv" style="--uz:420;--son:0" d="${d}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, { alt });
}
const ondalikYaz = (v) => (Math.round(v * 10) / 10).toLocaleString('tr-TR');

// Banyo tartısı (gösterge yazısı ekrana sığdırılır)
export function tarti(metin = '') {
  return S(`<rect class="hk-p" x="66" y="52" width="168" height="148" rx="30"/><rect class="hk-z" x="86" y="72" width="128" height="44" rx="10"/>
    ${metin ? yazi(150, 101, metin, { sinif: 'hk-v-t', boy: sigdir(metin, 20, 112) }) : ''}<rect class="hk-u" x="96" y="152" width="36" height="30" rx="10"/><rect class="hk-u" x="168" y="152" width="36" height="30" rx="10"/>`);
}

// Bardaklar: dolu / toplam
export function bardaklar(dolu = 5, toplam = 8) {
  const g = Array.from({ length: toplam }, (_, i) => {
    const x = 28 + (i % 4) * 64, y = i < 4 ? 40 : 128;
    return `<g ${B(i * 0.1)}><path class="hk-p" d="M${x} ${y} h44 l-6 72 h-32 z"/>${i < dolu ? `<path class="hk-s" d="M${x + 5} ${y + 22} h34 l-4 46 h-26 z"/>` : ''}</g>`;
  }).join('');
  return S(g);
}
export const damla = () => S(`<path class="hk-s" d="M150 40 C190 100 210 130 210 160 A60 60 0 0 1 90 160 C90 130 110 100 150 40Z"/><path class="hk-z" d="M128 150 a24 24 0 0 0 24 26" fill="none" stroke-width="6" opacity=".25"/>`);

// Uyku: ay ve yıldızlar
export const uyku = () => S(`<circle class="hk-y" cx="150" cy="110" r="62"/><circle class="hk-z" cx="180" cy="92" r="58"/>
  <g class="hk-soluk-d"><circle ${B(0.3)} cx="66" cy="60" r="4"/><circle ${B(0.5)} cx="236" cy="170" r="5"/><circle ${B(0.7)} cx="238" cy="54" r="3"/><circle ${B(0.9)} cx="80" cy="176" r="3"/></g>`, { alt: '7–8 saat' });

// Ayakkabı ve ardında düzgün bir ayak izi yolu (sol, sağ, sol…)
export function adim(metin = '') {
  const iz = [[52, 204], [92, 184], [132, 204], [172, 184], [212, 204], [252, 184]].map(([x, y], i) =>
    `<g ${B(i * 0.12)} opacity="${(0.45 + i * 0.11).toFixed(2)}"><ellipse class="hk-u" cx="${x}" cy="${y}" rx="15" ry="8"/><circle class="hk-u" cx="${x + 19}" cy="${y}" r="5"/></g>`).join('');
  return S(`${iz}<path class="hk-v" d="M86 72 h56 l14 28 h46 a16 16 0 0 1 16 16 v10 H86 Z"/><rect class="hk-p" x="86" y="126" width="132" height="12" rx="6"/>${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
}
// Adım hedefi: son 7 günün adımı, ortalama çizgisi, hedef çizgisi ve "+500 adım" oku.
// veri: { gunler: [{ a, adim }], ortalama, hedef } (calc.js adimHedefi); yoksa "örnek hafta": nötr renk, sayısız şema
export function adimHedef(veri = null, artis = 500) {
  const ornek = !veri;
  const ornekH = [0.52, 0.66, 0.44, 0.6, 0.7, 0.48, 0.58];
  const deger = ornek ? ornekH : veri.gunler.map((x) => x.adim);
  const ort = ornek ? ornekH.reduce((a, b) => a + b, 0) / 7 : veri.ortalama;
  const hed = ornek ? ort + 0.2 : veri.hedef;
  const max = (ornek ? 1 : Math.max(...deger, hed, 1)) * 1.06;
  const taban = 204, H = 140, y = (v) => taban - (Math.max(0, v) / max) * H;
  const yo = y(ort), yh = y(hed);
  const cubuk = deger.map((v, i) => `<rect ${B(i * 0.08, ornek ? 'hk-u' : 'hk-i')} x="${22 + i * 21}" y="${Math.min(taban - 4, y(v)).toFixed(1)}" width="15" height="${Math.max(4, taban - y(v)).toFixed(1)}" rx="5"/>`).join('');
  // Etiketler arası en az 18 birim
  const lo = Math.max(yo + 5, yh + 5 + 18), lh = Math.min(yh + 5, lo - 18);
  // Koordinatör T2: hedef ortalamaya ~eşitse (fark < 200 adım) tek çizgi, "hedefin ≈ ortalaman"
  if (!ornek && Math.abs(hed - ort) < 200) {
    return S(`${cubuk}<line class="hk-cv" x1="16" x2="176" y1="${yh.toFixed(1)}" y2="${yh.toFixed(1)}" stroke-width="3" stroke-dasharray="7 5"/>
    ${yazi(206, (yh + 5).toFixed(1), 'hedef', { sinif: 'hk-v-t', boy: 14, agirlik: 800, hiza: 'start' })}
    ${yazi(150, 40, 'hedefin ≈ ortalaman', { sinif: 'hk-v-t', boy: 20, agirlik: 800 })}`, { alt: 'son 7 gün' });
  }
  const ok = hed > ort && yo - yh > 14 ? `<g ${B(0.7)}><path class="hk-cv" d="M190 ${(yo - 2).toFixed(1)} V${(yh + 6).toFixed(1)} M183 ${(yh + 13).toFixed(1)} L190 ${(yh + 5).toFixed(1)} L197 ${(yh + 13).toFixed(1)}" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>` : '';
  return S(`${cubuk}<line class="hk-cs" x1="16" x2="176" y1="${yo.toFixed(1)}" y2="${yo.toFixed(1)}" stroke-width="2.5" stroke-dasharray="5 5"/>
    <line class="hk-cv" x1="16" x2="176" y1="${yh.toFixed(1)}" y2="${yh.toFixed(1)}" stroke-width="3" stroke-dasharray="7 5"/>${ok}
    ${yazi(206, lo.toFixed(1), 'ortalama', { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}${yazi(206, lh.toFixed(1), 'hedef', { sinif: 'hk-v-t', boy: 14, agirlik: 800, hiza: 'start' })}
    ${sayiYazi(100, 40, `+${sayi(ornek ? artis : Math.max(100, Math.round((hed - ort) / 100) * 100))} adım`, { boy: 24 })}`, { alt: ornek ? 'örnek hafta' : 'son 7 gün' }); // T2: etiket gerçek fark (hedef − ortalama)
}

// Mezura (şerit)
export function mezura(metin = '') {
  const cizgi = Array.from({ length: 16 }, (_, i) => `<rect class="hk-koyu-d" x="${46 + i * 13}" y="112" width="2" height="${i % 5 === 0 ? 18 : 10}"/>`).join('');
  return S(`<circle class="hk-v" cx="60" cy="124" r="40"/><circle class="hk-z" cx="60" cy="124" r="14"/>
    <rect class="hk-v2 hk-belir" style="--g:.2s" x="60" y="108" width="210" height="32" rx="4"/><g class="hk-belir" style="--g:.4s">${cizgi}</g>${metin ? yazi(150, 196, metin, { boy: sigdir(metin, 22, 270) }) : ''}`);
}

// Liste satırları: [[ad, değer, renk?]] (+ eklemek için daire). Renk verilirse satırın başında renk noktası.
// Ad ile değer tek satıra sığmazsa bütün satırlar iki satırlı olur (ad üstte, değer altta); hiçbir yazı üst üste binmez.
export function liste(satirlar, arti = false) {
  const l = satirlar.slice(0, 3);
  const nokta = l.some((s) => s[2]);
  const x0 = nokta ? 80 : 58, x1 = 244, en = x1 - x0;
  const tek = l.every(([ad, d]) => gen(ad, 16) + gen(d, 16) + 16 <= en);
  const yuk = tek ? 52 : 60, ara = tek ? 10 : 8;
  const bas = Math.round((240 - (arti ? 44 : 0) - (l.length * yuk + (l.length - 1) * ara)) / 2);
  const g = l.map(([ad, deger, renk], i) => {
    const y = bas + i * (yuk + ara);
    const n = renk ? `<circle class="${RENK[renk] || 'hk-v'}" cx="60" cy="${y + yuk / 2}" r="10"/>` : '';
    const ds = renk ? 'hk-yazi' : 'hk-v-t'; // Sıra 10: renk noktalı satırda değer nötr (yoğunluk: sarı değer yeşil noktayla çelişiyordu)
    const yazilar = tek
      ? yazi(x0, y + 32, ad, { boy: 16, agirlik: 700, hiza: 'start' }) + yazi(x1, y + 32, deger, { sinif: ds, boy: 16, hiza: 'end' })
      : yazi(x0, y + 25, ad, { boy: sigdir(ad, 15, en), agirlik: 700, hiza: 'start' }) + yazi(x0, y + 46, deger, { sinif: ds, boy: sigdir(deger, 15, en), hiza: 'start' });
    return `<g ${B(i * 0.3)}><rect class="hk-p" x="36" y="${y}" width="228" height="${yuk}" rx="16"/>${n}${yazilar}</g>`;
  }).join('');
  const sonY = bas + l.length * (yuk + ara) - ara;
  return S(`${g}${arti ? `<g ${B(0.9)}><circle class="hk-v" cx="244" cy="${sonY + 26}" r="18"/><path class="hk-cz" d="M244 ${sonY + 18} v16 M236 ${sonY + 26} h16" stroke-width="3.5" stroke-linecap="round"/></g>` : ''}`);
}

// Besin kabarcıkları: [[ad, renk]] — birbirine binmez, yazı zemine göre renk alır
export function kabarcik(liste) {
  const n = Math.min(4, liste.length);
  const yer = n <= 2 ? [[92, 120, 50], [208, 120, 50]] : n === 3 ? [[86, 92, 46], [206, 92, 46], [146, 180, 44]] : [[82, 96, 48], [196, 84, 44], [120, 186, 40], [226, 178, 40]];
  return S(liste.slice(0, 4).map(([ad, renk], i) => {
    const [x, y, r] = yer[i];
    return `<g ${B(i * 0.3)}><circle class="${RENK[renk] || 'hk-v'}" cx="${x}" cy="${y}" r="${r}"/>${yazi(x, y + 5, ad, { sinif: ust(renk), boy: sigdir(ad, 15, r * 2 - 10) })}</g>`;
  }).join(''));
}

// Karşılaştırma çubukları: [[ad, değer, renk]]; ad ve değer sütunları en uzun yazıya göre ayrılır
export function cubuklar(liste, birim = '') {
  const l = liste.slice(0, 4);
  const max = Math.max(...l.map((x) => x[1]), 1);
  const degerYazi = (d) => `${String(d).includes('.') ? String(d).replace('.', ',') : sayi(d)}${birim}`;
  const adEn = Math.min(110, Math.max(...l.map(([ad]) => gen(ad, 15)))), degerEn = Math.max(...l.map(([, d]) => gen(degerYazi(d), 13)));
  const bx = 14 + adEn + 12, bw = Math.max(60, 286 - degerEn - 10 - bx);
  const bas = Math.round((240 - l.length * 48) / 2);
  return S(l.map(([ad, d, renk], i) => {
    const y = bas + i * 48, w = Math.max(6, (d / max) * bw);
    return `<g ${B(i * 0.25)}>${yazi(14, y + 30, ad, { boy: sigdir(ad, 15, adEn), agirlik: 700, hiza: 'start' })}<rect class="hk-p" x="${bx.toFixed(0)}" y="${y + 12}" width="${bw.toFixed(0)}" height="24" rx="12"/>
      <rect class="${RENK[renk] || 'hk-v'}" x="${bx.toFixed(0)}" y="${y + 12}" width="${w.toFixed(0)}" height="24" rx="12"/>${yazi(286, y + 29, degerYazi(d), { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'end' })}</g>`;
  }).join(''));
}

// Kaşık ve yağ: gerçek kaşık biçimi (oval çanak, ince boyun, ucu genişleyen sap); tek kaşıkta üstünde yağ damlası
export function kasik(adet = 1, metin = '') {
  const tek = (g) => `<g ${B(g)}><ellipse class="hk-p" cx="104" cy="0" rx="48" ry="30"/><ellipse class="hk-y" cx="102" cy="1" rx="37" ry="20"/>
    <path class="hk-p" d="M146 -5 C176 -6 206 -11 250 -14 A10 10 0 0 1 252 6 C206 7 176 5 146 5 Z"/></g>`;
  if (adet === 1) {
    return S(`<g transform="translate(0 150)">${tek(0)}</g><path ${B(0.4, 'hk-y')} d="M102 74 C112 88 118 96 118 104 A16 16 0 0 1 86 104 C86 96 92 88 102 74Z"/>${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
  }
  const k = Array.from({ length: adet }, (_, i) => `<g transform="translate(${36 + (i % 2) * 18} ${92 + i * 48}) scale(.78)">${tek(i * 0.2)}</g>`).join('');
  return S(`${k}${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
}

// Ekmek dilimleri
export function ekmek(adet = 3, metin = '') {
  const d = Array.from({ length: adet }, (_, i) => `<g transform="translate(${(i - (adet - 1) / 2) * 64} 0)"><g ${B(i * 0.2)}><path class="hk-y" d="M122 170 V112 a28 26 0 1 1 56 0 V170 Z"/><path class="hk-z" d="M132 162 V116 a18 16 0 1 1 36 0 V162 Z" opacity=".25"/></g></g>`).join('');
  return S(`${d}${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
}

// Çay bardağı (ağzı açık, ince belli), tabağı ve krem rengi şeker küpleri
export function cay(seker = 2) {
  const s = Array.from({ length: seker }, (_, i) => `<rect ${B(0.3 + i * 0.2, 'hk-krem')} x="${200 + (i % 2) * 30}" y="${168 - Math.floor(i / 2) * 30}" width="26" height="26" rx="5"/>`).join('');
  return S(`<ellipse class="hk-p" cx="134" cy="200" rx="74" ry="14"/>
    <path class="hk-v" d="M104 96 h60 q-6 22 2 40 q8 24 -4 52 h-56 q-12 -28 -4 -52 q8 -18 2 -40z" opacity=".9"/>
    <path class="hk-cs" d="M98 50 q10 36 2 66 q-12 36 6 74 h56 q18 -38 6 -74 q-8 -30 2 -66" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${s}`, { alt: '' });
}

export const kalp = (alt = '') => S(`<path class="hk-v" d="M150 196 C60 140 70 66 120 66 C138 66 150 80 150 92 C150 80 162 66 180 66 C230 66 240 140 150 196Z"/><polyline class="hk-dol hk-cz" style="--uz:220;--son:0" fill="none" stroke-width="6" stroke-linejoin="round" points="96,124 128,124 140,100 156,148 168,124 204,124"/>`, { alt });
export const tuzluk = () => S(`<rect class="hk-p" x="112" y="78" width="76" height="116" rx="22"/><path class="hk-u" d="M118 82 q32 -50 64 0z"/><g class="hk-z"><circle cx="138" cy="56" r="4"/><circle cx="150" cy="50" r="4"/><circle cx="162" cy="56" r="4"/></g>
  <g class="hk-soluk-d">${[[96, 28], [120, 20], [150, 14], [180, 22], [204, 30]].map(([x, y], i) => `<rect ${B(i * 0.12)} x="${x}" y="${y}" width="6" height="6" rx="1"/>`).join('')}</g>`, { alt: 'günde en fazla 1 çay kaşığı' });

export function saat(s = 8, dk = 0, alt = '') {
  const a = ((s % 12) + dk / 60) * 30, b = dk * 6;
  const k = (ac, r) => `${(150 + Math.sin((ac * Math.PI) / 180) * r).toFixed(1)} ${(114 - Math.cos((ac * Math.PI) / 180) * r).toFixed(1)}`;
  return S(`<circle class="hk-p" cx="150" cy="114" r="82"/><circle class="hk-z" cx="150" cy="114" r="68"/><path class="hk-cv" d="M150 114 L${k(a, 40)}" stroke-width="8" stroke-linecap="round"/><path class="hk-cs" d="M150 114 L${k(b, 56)}" stroke-width="5" stroke-linecap="round"/><circle class="hk-v" cx="150" cy="114" r="7"/>`, { alt });
}

// Hafta: 7 gün, durumlar 'i' (tamam), 'v' (bugün), '' (boş)
export function hafta(durum = ['i', 'i', 'i', 'v', '', '', ''], ust0 = '') {
  const ad = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  return S(`${ust0 ? yazi(150, 54, ust0, { boy: 22 }) : ''}${ad.map((g, i) => `<g ${B(i * 0.1)}><rect class="${durum[i] ? RENK[durum[i]] : 'hk-p'}" x="${18 + i * 39}" y="92" width="33" height="52" rx="10"/>${yazi(34.5 + i * 39, 168, g, { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`).join('')}`);
}

// Eklenen şeker: son 7 günün çubukları ve günlük sınırın kesikli çizgisi.
// veri: [{ a, g }] (calc.js eklenenSeker); yoksa "örnek hafta": nötr renk, sınırı aşan renk yok
export function sekerHafta(veri = null, sinir = 25) {
  const ornek = !veri;
  const l = ornek ? [18, 30, 12, 22, 36, 15, 20].map((g, i) => ({ g, ad: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i] })) : veri.map((x) => ({ g: x.g, ad: gunAd(x.a) }));
  const max = Math.max(40, ...l.map((x) => x.g * 1.08)), taban = 190, H = 140;
  const y = (v) => taban - (v / max) * H, ys = y(sinir);
  const renk = (g) => (ornek ? 'hk-u' : g > sinir ? 'hk-m' : 'hk-i');
  return S(`${l.map((x, i) => `<g ${B(i * 0.08)}><rect class="${renk(x.g)}" x="${24 + i * 34}" y="${Math.min(taban - 4, y(x.g)).toFixed(1)}" width="24" height="${Math.max(4, taban - y(x.g)).toFixed(1)}" rx="6"/>${yazi(36 + i * 34, 212, x.ad, { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`).join('')}
    <line class="hk-cs" x1="16" x2="256" y1="${ys.toFixed(1)}" y2="${ys.toFixed(1)}" stroke-width="2.5" stroke-dasharray="7 5"/>
    ${yazi(262, ys + 5, `${sinir} g`, { boy: 14, agirlik: 800, hiza: 'start' })}`, { alt: ornek ? 'örnek hafta' : 'son 7 gün, eklenen şeker' });
}

// BKİ skalası: zayıf | 18,5 | normal | 25 | fazla kilo | 30 | obezite; kişinin BKİ'si ▼ ile
export function bkiSkala(deger) {
  const a = 14, b = 40, x0 = 20, x1 = 280;
  const x = (v) => x0 + ((Math.max(a, Math.min(b, v)) - a) / (b - a)) * (x1 - x0);
  const dilim = [[a, 18.5, 's', 'zayıf'], [18.5, 25, 'i', 'normal'], [25, 30, 'uy', 'fazla'], [30, b, 'm', 'obezite']];
  const yazi1 = (v) => String(v).replace('.', ',');
  const xd = deger != null ? x(deger) : null;
  return S(`<defs><clipPath id="hk-bki"><rect x="${x0}" y="112" width="${x1 - x0}" height="20" rx="10"/></clipPath></defs>
    <g clip-path="url(#hk-bki)">${dilim.map(([p, q, r]) => `<rect class="${RENK[r]}" x="${x(p).toFixed(1)}" y="112" width="${(x(q) - x(p)).toFixed(1)}" height="20"/>`).join('')}</g>
    ${[18.5, 25, 30].map((v) => yazi(x(v).toFixed(1), 154, yazi1(v), { sinif: 'hk-yazi', boy: 13, agirlik: 750 })).join('')}
    ${dilim.map(([p, q, , ad]) => yazi(((x(p) + x(q)) / 2).toFixed(1), 186, ad, { sinif: 'hk-soluk', boy: sigdir(ad, 12, x(q) - x(p) - 4), agirlik: 650 })).join('')}
    ${xd != null ? `<g ${B(0.4)}><path class="hk-yazi" d="M${(xd - 9).toFixed(1)} 90 h18 l-9 13z"/>${yazi(Math.max(52, Math.min(248, xd)).toFixed(1), 78, `sen ${(Math.round(deger * 10) / 10).toFixed(1).replace(".", ",")}`, { boy: 18 })}</g>` : ''}`);
}

// İnsan silueti (ön, yan, arka); cx: merkez, ust: başın üstü, s: ölçek
function siluet(cx, ust0, { yan = false, sinif = 'hk-u', s = 1 } = {}) {
  const k = (v) => (v * s).toFixed(1);
  if (yan) {
    return `<g class="${sinif}" transform="translate(${cx} ${ust0})"><circle cx="${k(2)}" cy="${k(16)}" r="${k(16)}"/><rect x="${k(-15)}" y="${k(36)}" width="${k(32)}" height="${k(74)}" rx="${k(15)}"/>
      <rect x="${k(-6)}" y="${k(42)}" width="${k(14)}" height="${k(60)}" rx="${k(7)}" opacity=".75"/><rect x="${k(-12)}" y="${k(100)}" width="${k(24)}" height="${k(70)}" rx="${k(11)}"/></g>`;
  }
  return `<g class="${sinif}" transform="translate(${cx} ${ust0})"><circle cx="0" cy="${k(16)}" r="${k(16)}"/><rect x="${k(-25)}" y="${k(36)}" width="${k(50)}" height="${k(74)}" rx="${k(18)}"/>
    <rect x="${k(-37)}" y="${k(40)}" width="${k(12)}" height="${k(62)}" rx="${k(6)}"/><rect x="${k(25)}" y="${k(40)}" width="${k(12)}" height="${k(62)}" rx="${k(6)}"/>
    <rect x="${k(-22)}" y="${k(102)}" width="${k(19)}" height="${k(68)}" rx="${k(9)}"/><rect x="${k(3)}" y="${k(102)}" width="${k(19)}" height="${k(68)}" rx="${k(9)}"/></g>`;
}
// İlerleme fotoğrafları: üç poz yan yana
export const fotoPozlar = () => S(`<g ${B(0)}>${siluet(62, 26)}</g><g ${B(0.2)}>${siluet(150, 26, { yan: true })}</g><g ${B(0.4)}>${siluet(238, 26)}</g>
  ${yazi(62, 222, 'ön', { boy: 15, agirlik: 750 })}${yazi(150, 222, 'yan', { boy: 15, agirlik: 750 })}${yazi(238, 222, 'arka', { boy: 15, agirlik: 750 })}`);
// Aynı poz: yarı saydam eski fotoğrafın üstüne hizalanan yeni siluet (soğan kabuğu), vizör köşeleri
export const fotoHizala = () => S(`<g opacity=".4">${siluet(150, 20, { sinif: 'hk-u', s: 1.12 })}</g><g ${B(0.3)}>${siluet(150, 30, { sinif: 'hk-v', s: 1.02 })}</g>
  <path class="hk-cs" d="M76 34 v-16 h16 M224 34 v-16 h-16 M76 190 v16 h16 M224 190 v16 h-16" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, { alt: 'eski fotoğraf yarı saydam' });

// Numaralı adım (nasıl yapılır kartları)
export function numara(n, toplam, alt = '') {
  const noktalar = Array.from({ length: toplam }, (_, i) => `<circle class="${i < n ? 'hk-v' : 'hk-p'}" cx="${150 + (i - (toplam - 1) / 2) * 22}" cy="196" r="6"/>`).join('');
  return S(`<circle class="hk-p" cx="150" cy="104" r="70"/><circle class="hk-v hk-belir" style="--g:.15s" cx="150" cy="104" r="54"/>${yazi(150, 122, n, { sinif: `${ust('v')} hk-sira`, boy: 50 })}${noktalar}${alt ? yazi(150, 228, alt, { sinif: 'hk-soluk', boy: 13, agirlik: 600 }) : ''}`, { vb: '0 0 300 240' });
}

// Kas: bükülü kolda pazı (biseps), kas vurgu renginde
// Üst kol yatay, ön kol hafif eğik yukarı, yumruk ayrı; pazı üst kolun üstünde kabarık
export const kas = (alt = '') => S(`<g class="hk-u"><rect x="26" y="142" width="196" height="52" rx="26"/><rect x="170" y="62" width="44" height="124" rx="22" transform="rotate(10 192 170)"/>
  <circle cx="204" cy="56" r="30"/></g>
  <path ${B(0.2, 'hk-v')} d="M62 150 C72 92 164 86 182 150 Z"/>`, { alt });

// Telefon ve "+" (yaz, Kiloa hesaplar)
export const telefon = (metin = '') => S(`<rect class="hk-p" x="104" y="28" width="92" height="180" rx="18"/><rect class="hk-z" x="114" y="44" width="72" height="140" rx="8"/>
  <rect ${B(0.2, 'hk-u')} x="122" y="60" width="56" height="12" rx="6"/><rect ${B(0.35, 'hk-u')} x="122" y="82" width="44" height="12" rx="6"/><rect ${B(0.5, 'hk-u')} x="122" y="104" width="50" height="12" rx="6"/>
  <g ${B(0.7)}><circle class="hk-v" cx="166" cy="160" r="16"/><path class="hk-cz" d="M166 152 v16 M158 160 h16" stroke-width="3.5" stroke-linecap="round"/></g>${metin ? yazi(150, 232, metin, { sinif: 'hk-soluk', boy: 13, agirlik: 600 }) : ''}`);
export const tik = (renk = 'i') => S(`<circle class="${RENK[renk]}" cx="150" cy="114" r="76"/><polyline class="hk-dol hk-cz" style="--uz:150;--son:0" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" points="112,116 140,144 192,90"/>`);
// Kalkan: koruma. İçinde simge (tik: güvende, arti: sağlık / doktor, kilit: gizlilik), yazı kalkanın altında
export function kalkan(simge = 'tik', alt = '') {
  const ic = {
    tik: '<polyline class="hk-cz" fill="none" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" points="124,112 144,132 180,92"/>',
    arti: `<g class="${ust('i')}"><rect x="139" y="76" width="22" height="70" rx="6"/><rect x="115" y="100" width="70" height="22" rx="6"/></g>`,
    kilit: `<path class="hk-cz" d="M134 106 v-14 a16 16 0 0 1 32 0 v14" fill="none" stroke-width="9" stroke-linecap="round"/><rect class="${ust('i')}" x="122" y="104" width="56" height="44" rx="10"/>`,
  }[simge] || '';
  return S(`<path class="hk-i" d="M150 26 L214 52 V108 C214 156 184 188 150 202 C116 188 86 156 86 108 V52Z"/><g ${B(0.3)}>${ic}</g>`, { alt });
}
// Büyük sayı rozeti
export const sayiKart = (buyuk, kucuk = '', renk = 'v') => S(`<rect class="hk-p" x="40" y="54" width="220" height="128" rx="28"/>${sayiYazi(150, 128, buyuk, { sinif: renk === 'i' ? 'hk-i-t' : 'hk-v-t', boy: buyuk.replace(SAYI_BIRIM, '$1').length > 6 ? 32 : 42 })}${kucuk ? yazi(150, 160, kucuk, { sinif: 'hk-soluk', boy: sigdir(kucuk, 14, 196), agirlik: 600 }) : ''}`);
// Merdiven (küçük adımlar birikir)
export const merdiven = () => S(Array.from({ length: 5 }, (_, i) => `<rect ${B(i * 0.18, i === 4 ? 'hk-v' : 'hk-p')} x="${40 + i * 46}" y="${180 - (i + 1) * 30}" width="42" height="${(i + 1) * 30}" rx="8"/>`).join(''), { alt: 'her gün biraz' });
// Kapı / ev (dışarıda, misafirlikte)
export const ev = () => S(`<path class="hk-p" d="M70 112 L150 50 L230 112 V196 H70Z"/><rect class="hk-z" x="128" y="138" width="44" height="58" rx="6"/><rect class="hk-y hk-belir" style="--g:.3s" x="92" y="126" width="26" height="26" rx="4"/><rect class="hk-y hk-belir" style="--g:.45s" x="182" y="126" width="26" height="26" rx="4"/>`);

// 3D manken yakın çekimi (Vücut anlatımı); kırmızı işaretler render'ın içinde
export const resim = (src, alt = '') => `<img class="hk-resim" src="${src}" alt="${alt}" decoding="async">`;

// Rehber çizimleri (A2): uygulama zinciri ve telefon ayar ekranı
export function zincir(adlar = ['Huawei Health', 'Health Sync', 'Health Connect', 'Kiloa'], renkler = ['v', 'v2', 'i', 'k']) {
  // Koordinatör T1: numara yok, kutular okla bağlı (3 ok = 3 adım); alt yazı yok (adlar kutuların altında)
  const x = (n) => 14 + n * 72;
  const cx = (n) => x(n) + 29;
  const simge = (n) => {
    const c = cx(n), k = ust(renkler[n]);
    if (n === 0) return `<circle class="${k}" cx="${c}" cy="99" r="11" fill="none" stroke="currentColor" stroke-width="0"/><rect class="${k}" x="${c - 5}" y="80" width="10" height="38" rx="3"/><circle class="${RENK[renkler[n]] || 'hk-p'}" cx="${c}" cy="99" r="9"/><circle class="${k}" cx="${c}" cy="99" r="3"/>`;
    if (n === adlar.length - 1) return yazi(c, 108, 'K', { sinif: k, boy: 24 });
    if (n === 1) return `<path class="${k}" d="M${c - 12} 94 h20 l-6 -6 M${c + 12} 104 h-20 l6 6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<path class="${k}" d="M${c} 112 C${c - 16} 101 ${c - 14} 86 ${c - 6} 87 C${c - 2} 87 ${c} 91 ${c} 93 C${c} 91 ${c + 2} 87 ${c + 6} 87 C${c + 14} 86 ${c + 16} 101 ${c} 112Z"/>`;
  };
  const kutu = adlar.map((ad, n) => {
    const [a, ...b] = ad.split(' ');
    const ad2 = b.length ? `${yazi(cx(n), 156, a, { boy: 13, agirlik: 700 })}${yazi(cx(n), 173, b.join(' '), { boy: 13, agirlik: 700 })}` : yazi(cx(n), 156, a, { boy: 13, agirlik: 700 });
    return `<g ${B(n * 0.25)}><rect class="${RENK[renkler[n]] || 'hk-p'}" x="${x(n)}" y="70" width="58" height="58" rx="16"/>${simge(n)}${ad2}</g>`;
  }).join('');
  const ok = adlar.slice(1).map((_, n) => `<path class="hk-dol hk-cs" style="--uz:20;--son:0" d="M${x(n) + 59} 99 h11 M${x(n) + 66} 95 l4 4 l-4 4" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return S(kutu + ok);
}
export function ayarlar(satirlar = ['Adım', 'Uyku', 'Nabız', 'Kilo']) {
  const s = satirlar.slice(0, 4).map((ad, n) => `<g ${B(n * 0.2)}><rect class="hk-p" x="72" y="${44 + n * 40}" width="156" height="30" rx="8"/>${yazi(82, 64 + n * 40, ad, { sinif: 'hk-yazi', boy: sigdir(ad, 13, 104), agirlik: 650, hiza: 'start' })}
    <rect class="hk-i" x="196" y="${52 + n * 40}" width="22" height="14" rx="7"/></g>`).join('');
  return S(`<rect class="hk-p" x="58" y="10" width="184" height="214" rx="22"/><rect class="hk-z" x="66" y="26" width="168" height="182" rx="12"/>${s}`);
}
