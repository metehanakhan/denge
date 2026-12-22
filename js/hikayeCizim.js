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
// Birim yazısı soluk; renkli zeminde (text.hk-on) sayıyla aynı rengi alır (css)
const birimSinif = () => 'hk-birim';
// Büyük sayı + birim aynı satırda (birim kuralı): "1.950 kcal" → 1.950 büyük, kcal küçük ve soluk
const SAYI_BIRIM = /^([~≈+−-]?[\d.,]+)\s+(\S.*)$/;
const sayiYazi = (x, y, t, { sinif = 'hk-yazi', boy = 34 } = {}) => {
  const m = SAYI_BIRIM.exec(t);
  if (!m) return yazi(x, y, t, { sinif, boy });
  return `<text class="${sinif}" x="${x}" y="${y}" text-anchor="middle" font-size="${boy}" font-weight="800">${m[1]}<tspan class="${birimSinif(sinif)}" font-size="${Math.max(13, Math.round(boy * 0.45))}" font-weight="650" dx="4">${m[2]}</tspan></text>`;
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
  // Anlatım cilası: protein moru, gece laciverti, krem, kâğıt
  pr: 'hk-pr', gece: 'hk-gece', krem: 'hk-krem', kagit: 'hk-kagit', sd: 'hk-sd',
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
export function zigzag(etiketler = null) {
  // etiketler: tepelerin nedeni (su, tuz…); [x, y] tepe noktaları polyline ile aynı
  const tepe = [[50, 86], [150, 82], [250, 88]];
  const et = etiketler ? etiketler.slice(0, 3).map((t, i) => { const w = Math.max(56, gen(t, 14) + 18); return `<g ${B(0.8 + i * 0.2)}>${kutu(tepe[i][0] - w / 2, tepe[i][1] - 50, w, 28, 14, 'hk-p')}${yazi(tepe[i][0], tepe[i][1] - 31, t, { boy: 14, agirlik: 750 })}</g>`; }).join('') : '';
  return S(`<polyline class="hk-dol hk-cs" style="--uz:420;--son:0" fill="none" stroke-width="3.5" stroke-linejoin="round" points="20,124 50,86 84,140 116,104 150,82 184,134 216,100 250,88 280,132 294,116"/>${et}`, { alt: 'günlük tartı: inişli çıkışlı' });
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

// Spor ayakkabı ve ardında ayak izi yolu (sol, sağ, sol…)
export function adim(metin = '') {
  const iz = [[40, 206, -1], [78, 192, 1], [116, 206, -1], [154, 192, 1], [192, 206, -1]].map(([x, y, k], i) =>
    `<g ${B(i * 0.12)} opacity="${(0.35 + i * 0.12).toFixed(2)}" transform="translate(${x} ${y}) rotate(${k * 4 + 90})"><ellipse class="hk-ten2" cx="0" cy="-5" rx="6" ry="9"/><ellipse class="hk-ten2" cx="0" cy="9" rx="4.5" ry="5"/></g>`).join('');
  return S(`${iz}<g ${B(0.3)}><path class="hk-v" d="M84 138 L88 98 Q90 82 106 82 L132 82 Q142 82 146 92 L156 110 Q198 112 224 122 Q238 128 238 140 Z"/>
    <path class="hk-on hk-on-v" d="M96 96 L100 82 L114 82 L108 100Z" opacity=".35"/><path class="hk-cz" d="M140 98 l12 -4 M146 108 l12 -4 M152 118 l12 -4" stroke-width="3" stroke-linecap="round"/>
    ${kutu(78, 136, 166, 16, 8, 'hk-krem')}<rect class="hk-k" x="78" y="146" width="166" height="6" rx="3" opacity=".5"/></g>${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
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

// Kaşık: metal çanak ve sivrilen sap; içinde yağ (ya da tuz); üstünde damla
const kasikSekli = (icerik = 'hk-y', kum = false) => `<path class="hk-metal" d="M34 -5 C52 -6 62 -4 74 -3 L156 -8 A8 8 0 0 1 156 8 L74 3 C62 4 52 6 34 5Z"/><ellipse class="hk-metal" cx="0" cy="0" rx="38" ry="25"/><ellipse class="hk-metal2" cx="-1" cy="1" rx="31" ry="19"/>
  ${kum ? `<path class="${icerik}" d="M-27 4 C-22 -16 20 -16 25 4 C14 12 -16 12 -27 4Z"/>` : `<ellipse class="${icerik}" cx="-2" cy="3" rx="26" ry="14"/>`}<ellipse class="hk-parla" cx="-16" cy="-9" rx="9" ry="3.5"/>`;
export function kasik(adet = 1, metin = '') {
  if (adet === 1) {
    return S(`<g transform="translate(98 160) rotate(-6)">${kasikSekli()}</g><path ${B(0.4, 'hk-y')} d="M96 92 C106 106 112 114 112 122 A16 16 0 0 1 80 122 C80 114 86 106 96 92Z"/>${metin ? yazi(150, 50, metin, { boy: 26 }) : ''}`);
  }
  const k = Array.from({ length: adet }, (_, i) => `<g ${B(i * 0.2)} transform="translate(${92 + (i % 2) * 14} ${96 + i * 46}) rotate(-6) scale(.8)">${kasikSekli()}</g>`).join('');
  return S(`${k}${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
}
// Ekmek dilimi: kabuk, iç ve gözenekler; tam: tam buğday (koyu iç, tohum)
const dilim = (tam = false) => `<path class="hk-k" d="M-36 44 V2 C-36 -26 -22 -40 0 -40 C22 -40 36 -26 36 2 V44 Q36 50 30 50 H-30 Q-36 50 -36 44Z"/><path class="${tam ? 'hk-y' : 'hk-krem'}" d="M-29 43 V4 C-29 -18 -18 -32 0 -32 C18 -32 29 -18 29 4 V43Z"/>
  <g class="hk-k" opacity="${tam ? '.8' : '.28'}">${[[-14, -10], [8, -16], [-4, 6], [14, 10], [-16, 22], [4, 30], [18, 34]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${tam ? 3 : 3.5}" ry="${tam ? 2 : 2.6}"/>`).join('')}</g>`;
export function ekmek(adet = 3, metin = '', { tam = false } = {}) {
  const s = adet > 1 ? 0.92 : 1.15;
  const d = Array.from({ length: adet }, (_, i) => `<g ${B(i * 0.2)} transform="translate(${f1(150 + (i - (adet - 1) / 2) * 84 * s)} ${132}) scale(${s})">${dilim(tam)}</g>`).join('');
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

export function saat(s = 8, dk = 0, alt = '', { dilim = null } = {}) {
  const a = ((s % 12) + dk / 60) * 30, b = dk * 6;
  const k = (ac, r) => `${(150 + Math.sin((ac * Math.PI) / 180) * r).toFixed(1)} ${(114 - Math.cos((ac * Math.PI) / 180) * r).toFixed(1)}`;
  // dilim: [baş, son] saat (12 saatlik kadranda taranır; ör. 21:00 sonrası = 9 → 12)
  const d = dilim ? `<path class="hk-m" d="M150 114 L${k((dilim[0] % 12) * 30, 66)} A66 66 0 0 1 ${k(((dilim[1] % 12) || 12) * 30 - 0.01, 66)}Z" opacity=".55"/>` : '';
  return S(`<circle class="hk-p" cx="150" cy="114" r="82"/><circle class="hk-z" cx="150" cy="114" r="68"/>${d}<path class="hk-cv" d="M150 114 L${k(a, 40)}" stroke-width="8" stroke-linecap="round"/><path class="hk-cs" d="M150 114 L${k(b, 56)}" stroke-width="5" stroke-linecap="round"/><circle class="hk-v" cx="150" cy="114" r="7"/>`, { alt });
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
function siluet(cx, ust0, { yan = false, sinif = 'hk-ten', s = 1 } = {}) {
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
export const fotoHizala = () => S(`<g opacity=".4">${siluet(150, 20, { sinif: 'hk-ten2', s: 1.12 })}</g><g ${B(0.3)}>${siluet(150, 30, { sinif: 'hk-v', s: 1.02 })}</g>
  <path class="hk-cs" d="M76 34 v-16 h16 M224 34 v-16 h-16 M76 190 v16 h16 M224 190 v16 h-16" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, { alt: 'eski fotoğraf yarı saydam' });

// Numaralı adım (nasıl yapılır kartları)
export function numara(n, toplam, alt = '') {
  const noktalar = Array.from({ length: toplam }, (_, i) => `<circle class="${i < n ? 'hk-v' : 'hk-p'}" cx="${150 + (i - (toplam - 1) / 2) * 22}" cy="196" r="6"/>`).join('');
  return S(`<circle class="hk-p" cx="150" cy="104" r="70"/><circle class="hk-v hk-belir" style="--g:.15s" cx="150" cy="104" r="54"/>${yazi(150, 122, n, { sinif: `${ust('v')} hk-sira`, boy: 50 })}${noktalar}${alt ? yazi(150, 228, alt, { sinif: 'hk-soluk', boy: 13, agirlik: 600 }) : ''}`, { vb: '0 0 300 240' });
}

// Kas: bükülü kol (üst kol, pazı, dirsek, ön kol, yumruk tek siluet; manken teni), pazı protein moru (kas = protein)
export const kas = (alt = '') => S(`<path class="hk-ten" d="M22 198 V134 C38 128 54 124 68 120 C86 92 142 86 166 122 L184 72 C186 56 196 40 214 36 C234 32 252 46 250 64 C249 76 242 84 234 88 L222 166 C220 186 206 198 186 198 Z"/>
  <path ${B(0.2, 'hk-pr')} d="M74 122 C92 98 142 94 162 124 C134 134 100 134 74 122Z"/><path class="hk-parla" d="M92 110 C104 100 124 98 138 104" fill="none" stroke-width="5" stroke-linecap="round"/>
  <path class="hk-c-ten2" d="M206 50 q9 -5 18 0 M204 64 q10 -5 20 0 M190 150 q12 10 26 4" fill="none" stroke-width="3" stroke-linecap="round"/>`, { alt });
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
// Merdiven: yandan basamaklar ve tırabzan (merdiven in-çık; evde hareket)
export const merdiven = () => S(`<path class="hk-p" d="M30 200 V172 H82 V144 H134 V116 H186 V88 H238 V200Z"/>${[0, 1, 2, 3].map((i) => `<rect class="hk-iz-d" x="${30 + i * 52}" y="${170 - i * 28}" width="52" height="3"/>`).join('')}
  <path class="hk-cs" d="M40 150 L248 46 M56 142 V170 M108 116 V142 M160 90 V114 M212 64 V86" fill="none" stroke-width="4" stroke-linecap="round"/>
  <g ${B(0.4)} transform="translate(160 76) rotate(90)"><ellipse class="hk-i" cx="0" cy="-5" rx="6" ry="9"/><ellipse class="hk-i" cx="0" cy="9" rx="4.5" ry="5"/></g><g ${B(0.6)} transform="translate(206 50) rotate(90)"><ellipse class="hk-i" cx="0" cy="-5" rx="6" ry="9"/><ellipse class="hk-i" cx="0" cy="9" rx="4.5" ry="5"/></g>`, { alt: 'in, çık; her gün biraz' });
// Kapı / ev (dışarıda, misafirlikte)
export const ev = () => S(`<path class="hk-p" d="M70 112 L150 50 L230 112 V196 H70Z"/><rect class="hk-z" x="128" y="138" width="44" height="58" rx="6"/><rect class="hk-y hk-belir" style="--g:.3s" x="92" y="126" width="26" height="26" rx="4"/><rect class="hk-y hk-belir" style="--g:.45s" x="182" y="126" width="26" height="26" rx="4"/>`);

// 3D manken yakın çekimi (Vücut anlatımı); kırmızı işaretler render'ın içinde
export const resim = (src, alt = '') => `<img class="hk-resim" src="${src}" alt="${alt}" decoding="async">`;

// Rehber çizimleri (A2): uygulama zinciri ve telefon ayar ekranı
export function zincir(adlar = ['Huawei Health', 'Health Sync', 'Health Connect', 'Kiloa'], renkler = ['v', 'v2', 'i', 'k']) {
  // Koordinatör T1: numara yok, kutular okla bağlı (3 ok = 3 adım); alt yazı yok (adlar kutuların altında)
  const x = (n) => 14 + n * 72;
  // Kutunun içinde simge (saat, köprü, kalp, Kiloa); numara yok: n − 1 ok = n − 1 adım.
  // Liste uzunluğu değişebilir: ilk kutu saat, son kutu Kiloa, ikinci köprü, aradakiler kalp (Health Connect).
  const simge = (n) => {
    const X = x(n);
    if (n === 0) return `<rect class="hk-on hk-on-v" x="${X + 19}" y="84" width="20" height="28" rx="7"/><rect class="hk-v" x="${X + 23}" y="89" width="12" height="18" rx="4"/>`;
    if (n === adlar.length - 1) return `<circle class="hk-on hk-on-k" cx="${X + 25}" cy="99" r="11"/><circle class="hk-k" cx="${X + 25}" cy="99" r="4"/><rect class="hk-on hk-on-k" x="${X + 25}" y="104" width="16" height="6" rx="1.5"/>`;
    if (n === 1) return `<path class="hk-c-on" d="M${X + 14} 104 q15 -22 30 0" fill="none" stroke-width="4" stroke-linecap="round"/><path class="hk-c-on" d="M${X + 14} 104 h30" stroke-width="4" stroke-linecap="round"/>`;
    return `<path class="hk-on hk-on-i" d="M${X + 29} 112 C${X + 13} 102 ${X + 15} 86 ${X + 23} 86 C${X + 26} 86 ${X + 29} 89 ${X + 29} 91 C${X + 29} 89 ${X + 32} 86 ${X + 35} 86 C${X + 43} 86 ${X + 45} 102 ${X + 29} 112Z"/>`;
  };
  const kutu = adlar.map((ad, n) => {
    const [a, ...b] = ad.split(' ');
    const ad2 = b.length ? `${yazi(x(n) + 29, 156, a, { boy: 13, agirlik: 700 })}${yazi(x(n) + 29, 173, b.join(' '), { boy: 13, agirlik: 700 })}` : yazi(x(n) + 29, 156, a, { boy: 13, agirlik: 700 });
    return `<g ${B(n * 0.25)}><rect class="${RENK[renkler[n]] || 'hk-p'}" x="${x(n)}" y="70" width="58" height="58" rx="16"/>${simge(n)}${ad2}</g>`;
  }).join('');
  const oklar = adlar.slice(1).map((_, n) => `<path class="hk-dol hk-cs" style="--uz:24;--son:0" d="M${x(n) + 60} 99 h9 M${x(n) + 65} 94 l5 5 l-5 5" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return S(kutu + oklar);
}
// Android ayar ekranı (geniş telefon): başlıkta Kiloa; soluk satırlar arasında açılacak anahtar(lar) ve dokunma halkası.
// secim: anahtar yerine seçenek listesi (ilk satır seçili; pil optimizasyonu gibi)
export function ayarlar(satirlar = ['Adım', 'Uyku', 'Nabız', 'Kilo'], { secim = false } = {}) {
  const X0 = 82, W = 136;
  const hedef = satirlar.slice(0, 4), soluk = ['Depolama', 'Mobil veri', 'Varsayılan'];
  const liste = secim || hedef.length >= 3 ? hedef.map((a, i) => [a, !secim || i === 0]) : [[soluk[0], false], ...hedef.map((a) => [a, true]), ...soluk.slice(1, 4 - hedef.length).map((a) => [a, false])];
  const ilk = liste.findIndex(([, v]) => v);
  const sat = liste.map(([ad, v], n) => { const y = 82 + n * 34;
    const sag = secim ? '' : v ? `${kutu(X0 + W - 30, y + 8, 22, 13, 6.5, 'hk-i')}<circle class="hk-yazi" cx="${X0 + W - 15}" cy="${y + 14.5}" r="5"/>` : `<path class="hk-cs" d="M${X0 + W - 16} ${y + 9} l5 5 l-5 5" fill="none" stroke-width="2" stroke-linecap="round"/>`;
    const sol = secim ? `<circle class="${v ? 'hk-ci' : 'hk-cs'}" cx="${X0 + 14}" cy="${y + 14}" r="6.5" fill="none" stroke-width="2.5"/>${v ? `<circle class="hk-i" cx="${X0 + 14}" cy="${y + 14}" r="3.2"/>` : ''}` : '';
    return `<g ${B(0.15 + n * 0.12)}${v || secim ? '' : ' opacity=".5"'}>${kutu(X0, y, W, 28, 8, v ? 'hk-p' : 'hk-z')}${sol}${yazi(X0 + (secim ? 28 : 8), y + 19, ad, { sinif: v ? 'hk-yazi' : 'hk-soluk', boy: sigdir(ad, 13, secim ? W - 34 : W - 42), agirlik: 700, hiza: 'start' })}${sag}</g>`; }).join('');
  const halka = secim ? `<circle class="hk-cs" cx="${X0 + 14}" cy="96" r="13" fill="none" stroke-width="2.5" opacity=".8"/>` : `<circle class="hk-cs" cx="${X0 + W - 19}" cy="${96 + ilk * 34}" r="13" fill="none" stroke-width="2.5" opacity=".8"/>`;
  return S(`<rect class="hk-tel" x="66" y="10" width="168" height="220" rx="24"/><rect class="hk-z" x="74" y="22" width="152" height="200" rx="14"/>${kutu(136, 14, 28, 5, 2.5, 'hk-u')}
    ${yazi(X0, 48, 'Ayarlar', { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}${kutu(X0, 56, 14, 14, 4, 'hk-v')}${yazi(X0 + 20, 68, 'Kiloa', { boy: 14, agirlik: 800, hiza: 'start' })}${sat}
    <g ${B(0.7)}>${halka}</g>`);
}
// =====================================================================================================================
// Anlatım cilası (Aralık 2026): her konunun kendi görsel dili. Kural: çizim kartın tek fikrini gösterir; bir çizim tek
// anlamda kullanılır; kişisel sayılar çağırandan (hikayeler.js → calc.js, foods.js, kayıtlar) gelir. Veri yoksa çizim
// "örnek" diye etiketlenir ve nötr renkte durur. Konu renkleri: kalori mezura sarısı, protein moru, su mavisi, uyku gece
// laciverti, hareket yeşili, sağlık mercanı. Renkli zemin üstündeki yazı ust(renk) ile (kontrast ≥ 4,5).
// =====================================================================================================================
const f1 = (n) => Math.round(n * 10) / 10;
const kutu = (x, y, w, h, rx, sinif, ek = '') => `<rect class="${sinif}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}"${ek}/>`;
const ok = (x1, y1, x2, y2, sinif = 'hk-cs', g = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1), u = 7;
  const p = (d) => `${f1(x2 - Math.cos(a + d) * u)} ${f1(y2 - Math.sin(a + d) * u)}`;
  return `<path ${B(g, sinif)} d="M${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} M${p(0.5)} L${f1(x2)} ${f1(y2)} L${p(-0.5)}" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const isaretTik = (x, y, r = 11, renk = 'i') => `<circle class="${RENK[renk]}" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/><polyline class="hk-cz" fill="none" stroke-width="${f1(r * 0.28)}" stroke-linecap="round" stroke-linejoin="round" points="${f1(x - r * 0.45)},${f1(y)} ${f1(x - r * 0.1)},${f1(y + r * 0.38)} ${f1(x + r * 0.48)},${f1(y - r * 0.36)}"/>`;
const isaretCarpi = (x, y, r = 11) => `<circle class="hk-m" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/><path class="hk-cz" d="M${f1(x - r * 0.38)} ${f1(y - r * 0.38)} L${f1(x + r * 0.38)} ${f1(y + r * 0.38)} M${f1(x + r * 0.38)} ${f1(y - r * 0.38)} L${f1(x - r * 0.38)} ${f1(y + r * 0.38)}" fill="none" stroke-width="${f1(r * 0.26)}" stroke-linecap="round"/>`;
// Sayı + birim, sol ya da sağ hizalı (sayiYazi ortalar)
const sayiHiza = (x, y, t, { sinif = 'hk-yazi', boy = 30, hiza = 'start' } = {}) => {
  const m = SAYI_BIRIM.exec(t);
  if (!m) return yazi(x, y, t, { sinif, boy, hiza });
  return `<text class="${sinif}" x="${x}" y="${y}" text-anchor="${hiza}" font-size="${boy}" font-weight="800">${m[1]}<tspan class="${birimSinif(sinif)}" font-size="${Math.max(13, Math.round(boy * 0.45))}" font-weight="650" dx="4">${m[2]}</tspan></text>`;
};
const saat2 = (h) => String(h).padStart(2, '0');

// ---------- Besin ve nesne simgeleri (yerel koordinat, merkez 0,0, yaklaşık ±22)
const IK = {
  yumurta: '<ellipse class="hk-krem" cx="0" cy="2" rx="15" ry="19"/><ellipse class="hk-parla" cx="-5" cy="-6" rx="3.5" ry="5.5"/>',
  ekmek: '<path class="hk-k" d="M-17 19 V-1 a17 16 0 1 1 34 0 V19 Z"/><path class="hk-krem" d="M-12 15 V0 a12 11 0 1 1 24 0 V15 Z"/>',
  tamekmek: '<path class="hk-k" d="M-17 19 V-1 a17 16 0 1 1 34 0 V19 Z"/><path class="hk-y" d="M-12 15 V0 a12 11 0 1 1 24 0 V15 Z"/><g class="hk-k"><ellipse cx="-5" cy="2" rx="2.4" ry="1.6"/><ellipse cx="5" cy="-3" rx="2.4" ry="1.6"/><ellipse cx="2" cy="9" rx="2.4" ry="1.6"/><ellipse cx="-6" cy="11" rx="2.4" ry="1.6"/></g>',
  elma: '<circle class="hk-m" cx="-6" cy="4" r="14"/><circle class="hk-m" cx="6" cy="4" r="14"/><rect class="hk-k" x="-1.5" y="-17" width="3" height="10" rx="1.5"/><ellipse class="hk-i" cx="8" cy="-13" rx="7" ry="3.5" transform="rotate(-25 8 -13)"/>',
  tavuk: '<ellipse class="hk-k" cx="-5" cy="-5" rx="15" ry="12.5" transform="rotate(-38 -5 -5)"/><rect class="hk-krem" x="2" y="2" width="16" height="6" rx="3" transform="rotate(42 2 2)"/><circle class="hk-krem" cx="15" cy="17" r="4"/><circle class="hk-krem" cx="18.5" cy="12.5" r="4"/>',
  balik: '<path class="hk-s" d="M-21 0 C-11 -14 9 -14 15 0 C9 14 -11 14 -21 0Z"/><path class="hk-s" d="M13 0 L24 -10 V10Z"/><circle class="hk-z" cx="-11" cy="-3" r="2.4"/>',
  yogurt: '<path class="hk-s" d="M-21 -2 H21 A21 19 0 0 1 -21 -2Z"/><ellipse class="hk-krem" cx="0" cy="-2" rx="21" ry="6.5"/>',
  pilav: '<path class="hk-u" d="M-21 3 H21 A21 17 0 0 1 -21 3Z"/><path class="hk-krem" d="M-18 3 C-15 -15 15 -15 18 3Z"/>',
  patates: '<ellipse class="hk-y" cx="0" cy="0" rx="20" ry="14"/><g class="hk-k"><circle cx="-8" cy="-3" r="1.8"/><circle cx="5" cy="4" r="1.8"/><circle cx="9" cy="-5" r="1.8"/></g>',
  findik: '<g class="hk-k"><circle cx="-9" cy="5" r="9"/><circle cx="9" cy="5" r="9"/><circle cx="0" cy="-9" r="9"/></g><g class="hk-y"><circle cx="-9" cy="0" r="4"/><circle cx="9" cy="0" r="4"/><circle cx="0" cy="-14" r="4"/></g>',
  baklagil: '<path class="hk-u" d="M-21 3 H21 A21 17 0 0 1 -21 3Z"/><path class="hk-k" d="M-18 3 C-14 -13 14 -13 18 3Z"/><g class="hk-y"><circle cx="-8" cy="-3" r="2"/><circle cx="0" cy="-7" r="2"/><circle cx="7" cy="-2" r="2"/><circle cx="-2" cy="0" r="2"/></g>',
  brokoli: '<rect class="hk-u" x="-4" y="2" width="8" height="18" rx="3"/><g class="hk-i"><circle cx="-10" cy="-2" r="9"/><circle cx="10" cy="-2" r="9"/><circle cx="0" cy="-10" r="10"/><circle cx="0" cy="2" r="8"/></g>',
  salatalik: '<ellipse class="hk-i" cx="0" cy="0" rx="22" ry="10" transform="rotate(-20)"/><g class="hk-krem"><circle cx="-8" cy="2" r="1.6"/><circle cx="0" cy="-1" r="1.6"/><circle cx="8" cy="-4" r="1.6"/></g>',
  kola: '<rect class="hk-m" x="-12" y="-19" width="24" height="40" rx="5"/><rect class="hk-u" x="-10" y="-23" width="20" height="6" rx="2"/><rect class="hk-krem" x="-12" y="-3" width="24" height="7"/>',
  latte: '<path class="hk-krem" d="M-14 -14 H14 L11 20 H-11Z"/><rect class="hk-k" x="-16" y="-21" width="32" height="8" rx="3"/><rect class="hk-k" x="-12.5" y="0" width="25" height="9"/>',
  cay: '<ellipse class="hk-u" cx="0" cy="21" rx="17" ry="4"/><path class="hk-m" d="M-9 -16 h18 q-3 9 1 17 q4 9 -2 18 h-16 q-6 -9 -2 -18 q4 -8 1 -17z"/>',
  su: '<path class="hk-u" d="M-14 -19 h28 l-4 39 h-20 z"/><path class="hk-s" d="M-12 -6 h24 l-3 23 h-18 z"/>',
  soda: '<path class="hk-s" d="M-5 -23 h10 v8 l6 6 v28 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 v-28 l6 -6z"/><g class="hk-parla"><circle cx="-2" cy="4" r="2"/><circle cx="3" cy="-3" r="1.6"/><circle cx="1" cy="12" r="1.8"/></g>',
  ayran: '<path class="hk-u" d="M-14 -19 h28 l-4 39 h-20 z"/><path class="hk-krem" d="M-12 -10 h24 l-3 27 h-18 z"/>',
  kahve: '<path class="hk-u" d="M-16 -12 H12 V10 a10 10 0 0 1 -10 10 H-6 a10 10 0 0 1 -10 -10Z"/><path class="hk-cs" d="M12 -6 a8 8 0 0 1 0 14" fill="none" stroke-width="4"/><ellipse class="hk-k" cx="-2" cy="-12" rx="14" ry="3.5"/>',
  meyvesuyu: '<rect class="hk-k" x="-13" y="-16" width="26" height="36" rx="3"/><path class="hk-k" d="M-13 -16 L0 -24 L13 -16Z"/><rect class="hk-u" x="4" y="-30" width="3" height="12" rx="1.5"/><circle class="hk-krem" cx="0" cy="4" r="7"/>',
  tursu: '<rect class="hk-u" x="-15" y="-14" width="30" height="35" rx="7"/><rect class="hk-k" x="-13" y="-22" width="26" height="9" rx="3"/><g class="hk-i"><rect x="-9" y="-6" width="6" height="22" rx="3"/><rect x="2" y="-4" width="6" height="20" rx="3"/></g>',
  sucuk: '<g class="hk-m"><circle cx="-10" cy="4" r="10"/><circle cx="9" cy="-5" r="10"/></g><g class="hk-krem"><circle cx="-12" cy="2" r="1.8"/><circle cx="-7" cy="7" r="1.8"/><circle cx="7" cy="-7" r="1.8"/><circle cx="12" cy="-2" r="1.8"/></g>',
  cips: '<path class="hk-uy" d="M-15 -19 l5 3 5 -3 5 3 5 -3 5 3 l-3 37 h-19z"/><ellipse class="hk-krem" cx="0" cy="2" rx="7" ry="5"/>',
  corba: '<path class="hk-u" d="M-21 0 H21 A21 18 0 0 1 -21 0Z"/><ellipse class="hk-k" cx="0" cy="0" rx="21" ry="6"/>',
  zeytinyagi: '<path class="hk-y" d="M-4 -24 h8 v9 l7 9 v26 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 v-26 l7 -9z"/><rect class="hk-i" x="-5" y="-27" width="10" height="5" rx="2"/>',
  peynir: '<path class="hk-krem" d="M-19 -6 L15 -13 L20 9 L-14 15Z"/><g class="hk-u"><circle cx="-6" cy="2" r="2.6"/><circle cx="7" cy="-3" r="2"/></g>',
  seker: '<rect class="hk-krem" x="-11" y="-11" width="22" height="22" rx="4"/>',
  alev: '<path class="hk-m" d="M0 -22 C10 -8 17 0 17 9 A17 17 0 0 1 -17 9 C-17 -2 -9 -8 -5 -16 C-3 -9 0 -6 2 -5 C1 -11 -1 -16 0 -22Z"/><path class="hk-v" d="M0 1 C6 7 9 11 9 15 A9 9 0 0 1 -9 15 C-9 11 -6 7 0 1Z"/>',
  damla: '<path class="hk-s" d="M0 -20 C11 -4 15 3 15 9 A15 15 0 0 1 -15 9 C-15 3 -11 -4 0 -20Z"/>',
  kan: '<path class="hk-m" d="M0 -20 C11 -4 15 3 15 9 A15 15 0 0 1 -15 9 C-15 3 -11 -4 0 -20Z"/>',
  ay: '<circle class="hk-y" cx="0" cy="0" r="15"/><circle class="hk-gece" cx="7" cy="-5" r="13"/>',
  gunes: '<circle class="hk-v" cx="0" cy="0" r="11"/><g class="hk-v"><rect x="-1.5" y="-21" width="3" height="6" rx="1.5"/><rect x="-1.5" y="15" width="3" height="6" rx="1.5"/><rect x="-21" y="-1.5" width="6" height="3" rx="1.5"/><rect x="15" y="-1.5" width="6" height="3" rx="1.5"/></g>',
  dambil: '<g class="hk-on-ic"><rect x="-17" y="-10" width="7" height="20" rx="2"/><rect x="10" y="-10" width="7" height="20" rx="2"/><rect x="-21" y="-6" width="4" height="12" rx="1.5"/><rect x="17" y="-6" width="4" height="12" rx="1.5"/><rect x="-10" y="-2.5" width="20" height="5" rx="2"/></g>',
  kalemIc: '<g class="hk-on-ic" transform="rotate(-40)"><rect x="-4.5" y="-18" width="9" height="26" rx="2"/><path d="M-4.5 10 L4.5 10 L0 18Z"/></g>',
  izIc: '<g class="hk-on-ic"><ellipse cx="-5" cy="6" rx="5" ry="8"/><ellipse cx="6" cy="-6" rx="5" ry="8"/></g>',
  tikIc: '<polyline class="hk-c-on" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" points="-9,0 -3,7 10,-7"/>',
  tarti: '<rect class="hk-p" x="-20" y="-16" width="40" height="34" rx="9"/><rect class="hk-z" x="-12" y="-11" width="24" height="9" rx="3"/><g class="hk-u"><rect x="-14" y="2" width="11" height="12" rx="4"/><rect x="3" y="2" width="11" height="12" rx="4"/></g>',
  mezura: '<circle class="hk-v" cx="-8" cy="0" r="13"/><circle class="hk-z" cx="-8" cy="0" r="4.5"/><rect class="hk-v2" x="-8" y="6" width="30" height="7" rx="1.5"/>',
  kalem: '<g transform="rotate(-40)"><rect class="hk-v" x="-5" y="-20" width="10" height="30" rx="2"/><path class="hk-krem" d="M-5 10 L5 10 L0 20Z"/><rect class="hk-m" x="-5" y="-24" width="10" height="6" rx="2"/></g>',
};
const ik = (ad, x, y, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)})${s !== 1 ? ` scale(${s})` : ''}">${IK[ad] || ''}</g>`;
export const IKONLAR = Object.keys(IK);

// Sığmayan kısa ad iki satıra (ortadaki boşluktan) bölünür
const ikiSatir = (t, en) => {
  if (gen(t, 13) <= en || !t.includes(' ')) return [t];
  const b = [...t.matchAll(/ /g)].map((m) => m.index).sort((a, c) => Math.abs(a - t.length / 2) - Math.abs(c - t.length / 2))[0];
  return [t.slice(0, b), t.slice(b + 1)];
};
// Porsiyon karoları: [{ ik, ad, deger }] (2–4); değer foods.js'ten. renk: değer yazısının konusu (v kalori, pr protein…)
export function porsiyonlar(liste, { renk = 'v', alt = '' } = {}) {
  const l = liste.slice(0, 4), n = l.length, ara = 10, W = (268 - (n - 1) * ara) / n;
  return S(l.map((p, i) => {
    const x = 16 + i * (W + ara), cx = x + W / 2;
    const boy = Math.max(15, Math.min(22, Math.floor((W - 14) / (String(p.deger).length * 0.58))));
    return `<g ${B(i * 0.2)}>${kutu(x, 30, W, 176, 18, 'hk-p')}${ik(p.ik, cx, 84, n > 3 ? 1.05 : 1.25)}
      ${ikiSatir(p.ad, W - 12).map((t, j, l) => yazi(f1(cx), 146 + (j - (l.length - 1)) * 17, t, { sinif: 'hk-soluk', boy: sigdir(t, 14, W - 12), agirlik: 700 })).join('')}${sayiYazi(f1(cx), 182, p.deger, { sinif: `hk-t-${renk}`, boy })}</g>`;
  }).join(''), { alt });
}

// Besin etiketi (paket arkasındaki tablo): satırlar [[ad, değer]], vurgulanan satır renkli
export function etiket(satirlar, { vurgu = 0, ust0 = 'Besin değerleri', alt0 = '100 g için' } = {}) {
  return S(`${kutu(62, 14, 176, 212, 12, 'hk-kagit')}${yazi(76, 42, ust0, { sinif: 'hk-on-kagit', boy: 16, agirlik: 800, hiza: 'start' })}
    ${yazi(76, 62, alt0, { sinif: 'hk-kagit-soluk', boy: 13, agirlik: 650, hiza: 'start' })}<rect class="hk-kagit-cizgi" x="72" y="70" width="156" height="4" rx="1"/>
    ${satirlar.slice(0, 4).map(([ad, d], i) => {
    const y = 80 + i * 34, v = i === vurgu;
    return `<g ${B(0.2 + i * 0.15)}>${v ? kutu(68, y, 164, 30, 8, 'hk-v') : `<rect class="hk-kagit-cizgi" x="72" y="${y + 31}" width="156" height="1.5"/>`}
      ${yazi(78, y + 21, ad, { sinif: v ? ust('v') : 'hk-on-kagit', boy: 15, agirlik: v ? 800 : 650, hiza: 'start' })}${yazi(222, y + 21, d, { sinif: v ? ust('v') : 'hk-on-kagit', boy: 15, agirlik: 800, hiza: 'end' })}</g>`;
  }).join('')}`);
}

// Terazi: giren (besin) ve harcanan (alev); harcanan ağır basar = açık
export function terazi() {
  const a = 8 * Math.PI / 180, yL = 74 - 92 * Math.tan(a), yR = 74 + 92 * Math.tan(a);
  const kefe = (x, y, ic, ad, g) => `<g ${B(g)}><path class="hk-iz-c" d="M${x - 26} ${f1(y + 40)} L${x} ${f1(y)} L${x + 26} ${f1(y + 40)}" fill="none" stroke-width="2"/>
    <path class="hk-p" d="M${x - 34} ${f1(y + 40)} H${x + 34} A34 16 0 0 1 ${x - 34} ${f1(y + 40)}Z"/>${ic(f1(y + 26))}${yazi(x, f1(y + 82), ad, { boy: 15, agirlik: 750 })}</g>`;
  return S(`${kutu(146, 72, 8, 116, 3, 'hk-u')}${kutu(104, 186, 92, 14, 7, 'hk-u')}
    <rect class="hk-p" x="56" y="70" width="188" height="8" rx="4" transform="rotate(8 150 74)"/><circle class="hk-u" cx="150" cy="74" r="8"/>
    ${kefe(58, yL, (y) => ik('ekmek', 46, y, 0.62) + ik('elma', 72, y, 0.6), 'giren', 0.2)}${kefe(242, yR, (y) => ik('alev', 242, y - 2, 0.8), 'harcanan', 0.35)}`);
}

// Öğün kaydı (Öğünler ekranındaki gibi): başlık, satırlar [[ad, kcal]], toplam ve ekleme satırı
export function kayitListesi(baslik, satirlar) {
  const toplam = satirlar.reduce((t, [, k]) => t + k, 0);
  return S(`${kutu(34, 18, 232, 206, 20, 'hk-p')}${yazi(52, 50, baslik, { boy: 16, agirlik: 800, hiza: 'start' })}${yazi(248, 50, `${sayi(toplam)} kcal`, { sinif: 'hk-t-v', boy: 15, agirlik: 800, hiza: 'end' })}
    ${satirlar.slice(0, 2).map(([ad, k], i) => `<g ${B(0.2 + i * 0.2)}>${kutu(46, 66 + i * 46, 208, 38, 11, 'hk-z')}${yazi(60, 90 + i * 46, ad, { boy: 15, agirlik: 700, hiza: 'start' })}${yazi(240, 90 + i * 46, `${sayi(k)} kcal`, { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' })}</g>`).join('')}
    <g ${B(0.7)}>${kutu(46, 162, 208, 44, 14, 'hk-v')}<path class="hk-cz" d="M70 184 h14 M77 177 v14" stroke-width="3" stroke-linecap="round"/>${yazi(96, 190, 'yemek ekle', { sinif: ust('v'), boy: 15, agirlik: 800, hiza: 'start' })}</g>`);
}

// Tek büyük bardak: bugün içilen / hedef (ml), yanında ölçek çizgileri
export function bardak(icilen, hedef) {
  const o = Math.max(0, Math.min(1, hedef ? icilen / hedef : 0));
  const ust0 = 34, alt0 = 206, H = alt0 - ust0;
  const xL = (y) => 104 + ((y - ust0) / H) * 12, xR = (y) => 200 - ((y - ust0) / H) * 12;
  const yS = alt0 - 6 - o * (H - 14);
  const su = o > 0 ? `<path ${B(0.2, 'hk-s')} d="M${f1(xL(yS) + 6)} ${f1(yS)} H${f1(xR(yS) - 6)} L${f1(xR(alt0 - 6) - 4)} ${alt0 - 6} H${f1(xL(alt0 - 6) + 4)}Z"/>` : '';
  const cizgi = [0.5, 1].map((k) => { const y = alt0 - 6 - k * (H - 14); return `<rect class="hk-iz-d" x="${f1(xR(y) + 8)}" y="${f1(y - 1)}" width="12" height="2.5" rx="1"/>${yazi(f1(xR(y) + 26), f1(y + 5), `${ondalikYaz((hedef * k) / 1000)} L`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}`; }).join('');
  return S(`<path class="hk-p" d="M104 ${ust0} H200 L188 ${alt0} H116Z"/>${su}${cizgi}
    ${sayiYazi(52, 118, `${ondalikYaz(icilen / 1000)} L`, { sinif: 'hk-t-s', boy: 26 })}${yazi(52, 142, 'bugün', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`, { alt: 'çizgi: günlük hedefin' });
}

// Su gün içine yayılır: 08–22 arası iki saatte bir bardak
export function suGunu(hedef) {
  const n = 8, bardakMl = Math.round(hedef / n / 10) * 10;
  const x = (i) => 32 + i * 33.7;
  return S(`<rect class="hk-iz-d" x="20" y="152" width="260" height="3" rx="1.5"/>
    ${Array.from({ length: n }, (_, i) => `<g ${B(i * 0.1)}>${ik('su', x(i), 120, 0.72)}${yazi(f1(x(i)), 178, saat2(8 + i * 2), { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`).join('')}
    ${yazi(150, 62, `${n} × ${sayi(bardakMl)} ml`, { boy: 20, agirlik: 800 })}`, { alt: `toplam ≈ ${ondalikYaz(hedef / 1000)} L` });
}

// Uyku yayı: 24 saatlik kadranda yatıştan kalkışa gece; ortada süre
export function geceYayi(yatis = '23:30', kalkis = '07:00', { ornek = false, alt = 'son gecen' } = {}) {
  const dk = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const a0 = dk(yatis), a1 = dk(kalkis), aralik = (a1 - a0 + 1440) % 1440, sure = aralik / 60;
  const cx = 150, cy = 116, r = 70;
  const nk = (d, rr) => { const a = (d / 1440) * 2 * Math.PI; return [cx + Math.sin(a) * rr, cy - Math.cos(a) * rr]; };
  const [x0, y0] = nk(a0, r), [x1, y1] = nk(a1, r);
  const etiketYer = (d) => { const [x, y] = nk(d, r + 30 + 8 * Math.abs(Math.sin((d / 1440) * 2 * Math.PI))); // yandaki saat halkaya değmesin
    return [Math.max(30, Math.min(270, x)), Math.max(18, Math.min(228, y + 5))]; };
  const [ex0, ey0] = etiketYer(a0), [ex1, ey1] = etiketYer(a1);
  const [mx, my] = nk((a0 + aralik / 2) % 1440, r);
  return S(`<circle class="hk-iz" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke-width="16"/>
    <path ${B(0.2, ornek ? 'hk-cs' : 'hk-cgece')} d="M${f1(x0)} ${f1(y0)} A${r} ${r} 0 ${aralik > 720 ? 1 : 0} 1 ${f1(x1)} ${f1(y1)}" fill="none" stroke-width="16" stroke-linecap="round"/>
    ${['00', '06', '12', '18'].map((t, i) => { const [x, y] = nk(i * 360, r - 30); return yazi(f1(x), f1(y + 5), t, { sinif: 'hk-soluk', boy: 13, agirlik: 650 }); }).join('')}
    ${sayiYazi(cx, cy + 9, `${ondalikYaz(sure >= 10 ? Math.round(sure) : Math.round(sure * 10) / 10)} sa`, { boy: 24 })}
    <g ${B(0.4)}><circle class="hk-gece" cx="${f1(mx)}" cy="${f1(my)}" r="15"/>${ik('ay', mx, my, 0.55)}</g>${yazi(f1(ex0), f1(ey0), yatis, { boy: 14, agirlik: 750 })}${yazi(f1(ex1), f1(ey1), kalkis, { boy: 14, agirlik: 750 })}`, { alt: ornek ? 'örnek gece' : alt });
}

// Oruç penceresi: 24 saatlik çubukta oruç (gece rengi) ve yemek penceresi (yeşil)
export function orucPenceresi(plan = 16, bitis = 20) {
  const x = (h) => 24 + (h / 24) * 252, bas = bitis - (24 - plan);
  const orta = (x(bas) + x(bitis)) / 2;
  return S(`${kutu(24, 104, 252, 32, 16, 'hk-gece')}<rect ${B(0.2, 'hk-i')} x="${f1(x(bas))}" y="104" width="${f1(x(bitis) - x(bas))}" height="32" rx="8"/>
    ${yazi(f1(orta), 125, `${24 - plan} sa`, { sinif: ust('i'), boy: 15, agirlik: 800 })}${yazi(f1((24 + x(bas)) / 2), 125, `${plan} sa`, { sinif: ust('gece'), boy: 15, agirlik: 800 })}
    ${[0, 6, 12, 18, 24].map((h) => yazi(f1(x(h)), 162, saat2(h), { sinif: 'hk-soluk', boy: 13, agirlik: 650 })).join('')}
    ${ik('ay', f1((24 + x(bas)) / 2), 70, 0.9)}${ik('gunes', f1(orta), 70, 0.9)}${yazi(f1((24 + x(bas)) / 2), 200, 'oruç', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}${yazi(f1(orta), 200, 'yemek', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`, { alt: `${plan}:${24 - plan} düzeni` });
}

// Tansiyon: kol bandı ve iki sayılı ölçer; değer yoksa örnek
export function kolBandi(buyuk = null, kucuk = null) {
  const ornek = buyuk == null;
  const b = ornek ? '120' : String(buyuk), k = ornek ? '80' : String(kucuk);
  return S(`${kutu(12, 128, 170, 44, 22, 'hk-u')}${kutu(62, 118, 72, 64, 10, ornek ? 'hk-p' : 'hk-s')}
    <path class="hk-cs" d="M98 118 C98 72 150 62 176 78" fill="none" stroke-width="4" stroke-linecap="round"/>
    ${kutu(178, 30, 104, 150, 16, 'hk-p')}${kutu(190, 42, 80, 86, 9, 'hk-z')}
    ${yazi(230, 80, b, { sinif: ornek ? 'hk-soluk' : 'hk-yazi', boy: 26 })}${yazi(230, 114, k, { sinif: ornek ? 'hk-soluk' : 'hk-yazi', boy: 22 })}
    ${yazi(230, 158, 'mmHg', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`, { alt: ornek ? 'örnek değer' : 'son ölçümün' });
}

// Nabız: avuç yukarı bilek, nabız noktası ve iki parmak; "30 sn × 2"
export function bilekNabiz() {
  return S(`<path class="hk-ten" d="M8 122 H184 C194 114 210 108 228 108 H252 Q278 108 278 138 Q278 170 252 172 H226 C210 172 198 170 188 166 H8Z"/><path class="hk-ten2" d="M226 110 C232 92 248 84 258 90 Q264 96 256 106 L246 118Z"/>
    <g ${B(0.2)}><circle class="hk-cm" cx="174" cy="146" r="11" fill="none" stroke-width="3" opacity=".75"/><circle class="hk-cm" cx="174" cy="146" r="19" fill="none" stroke-width="2.5" opacity=".45"/><circle class="hk-m" cx="174" cy="146" r="5"/></g>
    <g ${B(0.35)}><path class="hk-ten2" d="M134 52 L160 132 a9 9 0 0 0 17 -6 L152 48Z"/><path class="hk-ten2" d="M156 46 L182 126 a9 9 0 0 0 17 -6 L174 42Z"/></g>
    <polyline class="hk-dol hk-cm" style="--uz:240;--son:0" fill="none" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" points="14,62 40,62 50,42 62,84 72,62 100,62"/>
    <g ${B(0.5)}>${kutu(196, 28, 92, 36, 18, 'hk-m')}${yazi(242, 52, '30 sn × 2', { sinif: ust('m'), boy: 15, agirlik: 800 })}</g>`, { alt: 'bilekten ya da boyundan' });
}
// Kan tahlili kâğıdı: [[ad, değer|null]]
export function tahlilKagidi(satirlar) {
  return S(`${kutu(56, 12, 188, 216, 12, 'hk-kagit')}${yazi(72, 42, 'Kan tahlili', { sinif: 'hk-on-kagit', boy: 16, agirlik: 800, hiza: 'start' })}${ik('kan', 222, 34, 0.55)}
    <rect class="hk-kagit-cizgi" x="68" y="54" width="164" height="3" rx="1"/>
    ${satirlar.slice(0, 4).map(([ad, d], i) => { const y = 66 + i * 38; return `<g ${B(0.2 + i * 0.15)}>${yazi(72, y + 22, ad, { sinif: 'hk-on-kagit', boy: 14, agirlik: 650, hiza: 'start' })}
      <rect class="hk-kagit-kutu" x="172" y="${y + 4}" width="60" height="26" rx="6"/>${d != null ? yazi(202, y + 22, d, { sinif: 'hk-on-kagit', boy: 14, agirlik: 800 }) : ''}</g>`; }).join('')}`);
}

// Aylar takvimi: 12 ay (2 sıra), kan tahlili ayları renkli ve damlalı; etiketler altta
export function aylarSeridi(isaretler) {
  const harita = new Map(isaretler.map(([a, ad]) => [Math.min(11, a), ad]));
  const x = (a) => 24 + (a % 6) * 44, y = (a) => 34 + Math.floor(a / 6) * 52;
  const kut = Array.from({ length: 12 }, (_, a) => { const v = harita.has(a); return `<g ${B(v ? 0.3 : a * 0.02)}>${kutu(x(a), y(a), 38, 44, 10, v ? 'hk-m' : 'hk-p')}${v ? `<g class="hk-on hk-on-m">${`<path d="M${x(a) + 19} ${y(a) + 9} C${x(a) + 26} ${y(a) + 19} ${x(a) + 29} ${y(a) + 24} ${x(a) + 29} ${y(a) + 28} A10 10 0 0 1 ${x(a) + 9} ${y(a) + 28} C${x(a) + 9} ${y(a) + 24} ${x(a) + 12} ${y(a) + 19} ${x(a) + 19} ${y(a) + 9}Z"/>`}</g>` : yazi(x(a) + 19, y(a) + 28, a + 1, { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`; }).join('');
  const cw = (264 - (isaretler.length - 1) * 8) / isaretler.length;
  const et = isaretler.map(([, ad], i) => `${kutu(24 + i * (cw + 8), 162, cw, 30, 15, 'hk-p')}${yazi(f1(24 + i * (cw + 8) + cw / 2), 182, ad, { boy: sigdir(ad, 13, cw - 10), agirlik: 750 })}`).join('');
  return S(kut + et, { alt: 'tahlil ayları' });
}
// Tartı mini grafiği: kişinin son tartıları (nokta) ve trend çizgisi; veri: [{ kg, trend }]
export function tartiMini(veri, { alt = 'son tartıların' } = {}) {
  if (!veri || veri.length < 3) return trend();
  const l = veri.slice(-14), deg = l.flatMap((x) => [x.kg, x.trend]);
  const lo = Math.min(...deg) - 0.3, hi = Math.max(...deg) + 0.3;
  const x = (i) => 30 + (i / Math.max(1, l.length - 1)) * 240, y = (v) => 50 + ((hi - v) / (hi - lo)) * 130;
  const d = l.map((p, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${f1(y(p.trend))}`).join(' ');
  return S(`<g class="hk-soluk-d">${l.map((p, i) => `<circle ${B(i * 0.04)} cx="${f1(x(i))}" cy="${f1(y(p.kg))}" r="4.5"/>`).join('')}</g>
    <path class="hk-dol hk-cv" style="--uz:400;--son:0" d="${d}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${yazi(30, 30, `${ondalikYaz(l[0].trend)} kg`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}${yazi(270, 212, `${ondalikYaz(l.at(-1).trend)} kg`, { sinif: 'hk-t-v', boy: 15, agirlik: 800, hiza: 'end' })}`, { alt });
}

// Tartı durur, bel incelir: iki çizgi
export function ikiCizgi() {
  return S(`<line class="hk-iz-c" x1="24" y1="200" x2="276" y2="200" stroke-width="2"/>
    <path class="hk-dol hk-cv" style="--uz:300;--son:0" d="M24 66 C70 80 110 94 150 96 L246 98" fill="none" stroke-width="5" stroke-linecap="round"/>
    <path class="hk-dol hk-cm" style="--uz:300;--son:0" d="M24 120 C90 132 170 150 246 176" fill="none" stroke-width="5" stroke-linecap="round"/>
    ${yazi(254, 103, 'kilo', { sinif: 'hk-t-v', boy: 14, agirlik: 800, hiza: 'start' })}${yazi(254, 181, 'bel', { sinif: 'hk-t-m', boy: 14, agirlik: 800, hiza: 'start' })}
    ${yazi(196, 80, 'tartı durdu', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`, { alt: 'bel incelmeye devam ediyor' });
}

// Az uyku ve iştah hormonları: açlık ↑, tokluk ↓
export function hormonlar() {
  const sutun = (cx, h0, h, renk, ad1, yukari, g) => `<g ${B(g)}>${kutu(cx - 30, 192 - h0, 60, h0, 12, 'hk-p')}${kutu(cx - 30, 192 - h, 60, h, 12, renk)}
    ${yukari ? ok(cx, 192 - h + 40, cx, 192 - h + 12, 'hk-cz') : ok(cx, 192 - h + 10, cx, 192 - h + 36, 'hk-cz')}${yazi(cx, 216, ad1, { boy: 14, agirlik: 750 })}</g>`;
  return S(`${sutun(96, 90, 136, 'hk-m', 'açlık hormonu', true, 0.2)}${sutun(204, 120, 62, 'hk-s', 'tokluk hormonu', false, 0.4)}
    <g ${B(0)}>${kutu(100, 14, 100, 30, 15, 'hk-gece')}${yazi(150, 35, '6 saatten az', { sinif: ust('gece'), boy: 14, agirlik: 800 })}</g>`);
}

// Uyku gecesi çubukları: [{ saat }]; esik çizgisi; bant: [alt, üst] yeterli aralık
export function uykuCubuklari(veri, { esik = null, bant = null } = {}) {
  const ornek = !veri?.length;
  const l = ornek ? [7.2, 6.1, 5.8, 7.6, 6.4, 8.1, 7.0].map((saat) => ({ saat })) : veri.slice(-14);
  const n = l.length, w = Math.min(24, (210 - (n - 1) * 6) / n), x = (i) => 26 + i * (w + 6), taban = 196, H = 160, mx = 10;
  const y = (s) => taban - (Math.min(mx, s) / mx) * H, sag = x(n - 1) + w;
  const bantS = '';
  const bantC = bant ? bant.map((v) => `<line class="hk-ci" x1="20" x2="${f1(sag + 6)}" y1="${f1(y(v))}" y2="${f1(y(v))}" stroke-width="2.5" stroke-dasharray="6 5"/>`).join('') : '';
  const esikS = esik != null ? `<line class="hk-cs" x1="20" x2="${f1(sag + 6)}" y1="${f1(y(esik))}" y2="${f1(y(esik))}" stroke-width="2.5" stroke-dasharray="6 5"/>` : '';
  return S(`${bantS}${l.map((g, i) => `<rect ${B(i * 0.05, ornek ? 'hk-u' : esik != null && g.saat < esik ? 'hk-gece' : 'hk-gece2')} x="${f1(x(i))}" y="${f1(y(g.saat))}" width="${f1(w)}" height="${f1(taban - y(g.saat))}" rx="5"/>`).join('')}${esikS}${bantC}
    ${esik != null ? yazi(f1(sag + 12), f1(y(esik) + 5), `${ondalikYaz(esik)} sa`, { boy: 14, agirlik: 800, hiza: 'start' }) : ''}
    ${bant ? yazi(f1(sag + 12), f1((y(bant[0]) + y(bant[1])) / 2 + 5), `${bant[0]}–${bant[1]} sa`, { sinif: 'hk-t-i', boy: 14, agirlik: 800, hiza: 'start' }) : ''}`, { alt: ornek ? 'örnek hafta' : `son ${n} gece` });
}

// Kronometre (süre): dolu yay süre / 60 dk
export function kronometre(dk, alt = '') {
  const c = 2 * Math.PI * 56, o = Math.min(1, dk / 60);
  return S(`${kutu(138, 18, 24, 18, 5, 'hk-p')}<circle class="hk-p" cx="150" cy="122" r="82"/><circle class="hk-z" cx="150" cy="122" r="68"/>
    <circle class="hk-iz" cx="150" cy="122" r="56" fill="none" stroke-width="8"/>
    <circle class="hk-dol hk-cv" style="--uz:${c.toFixed(1)};--son:${(c * (1 - o)).toFixed(1)}" cx="150" cy="122" r="56" fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(-90 150 122)"/>
    ${sayiYazi(150, 134, `${dk} dk`, { boy: 30 })}`, { alt });
}

// Bölünmüş süre: n parça × dk = toplam
export function parcaliSure(n = 3, dk = 10) {
  const w = 72, ara = (264 - n * w) / (n - 1);
  return S(`${Array.from({ length: n }, (_, i) => { const x = 18 + i * (w + ara); return `<g ${B(i * 0.25)}>${kutu(x, 64, w, 60, 14, 'hk-i')}${yazi(x + w / 2, 100, `${dk} dk`, { sinif: ust('i'), boy: 18, agirlik: 800 })}</g>${i < n - 1 ? yazi(f1(x + w + ara / 2), 101, '+', { boy: 20, agirlik: 800 }) : ''}`; }).join('')}
    ${sayiYazi(150, 186, `${n * dk} dk`, { boy: 32 })}`, { alt: 'aynı gün içinde' });
}

// Konuşma balonu ve kişi: metin satırları '|' ile; ek: balonun yanındaki küçük çizim
export function konusma(metin, { ek = '' } = {}) {
  const satir = metin.split('|'), h = 30 + satir.length * 24;
  return S(`<circle class="hk-ten" cx="66" cy="152" r="26"/><path class="hk-ten" d="M22 228 C22 188 110 188 110 228Z"/>
    <g ${B(0.2)}>${kutu(104, 30, 182, h, 20, 'hk-p')}<path class="hk-p" d="M120 ${28 + h} L100 ${56 + h} L148 ${28 + h}Z"/>
    ${satir.map((s, i) => yazi(195, 30 + h / 2 + 7 + (i - (satir.length - 1) / 2) * 24, s, { boy: sigdir(s, 17, 164), agirlik: 750 })).join('')}</g>${ek}`);
}

// Öğünler ekranı: üç öğün yazılı, "Günü tamamla" düğmesine dokunuş
export function dugmeMock(ad) {
  return S(`${kutu(30, 24, 240, 188, 22, 'hk-p')}${['Kahvaltı', 'Öğle', 'Akşam'].map((a, i) => `${isaretTik(54, 52 + i * 30, 9)}${yazi(70, 57 + i * 30, a, { boy: 14, agirlik: 700, hiza: 'start' })}`).join('')}
    <g ${B(0.3)}>${kutu(48, 144, 204, 48, 24, 'hk-v')}${yazi(134, 174, ad, { sinif: ust('v'), boy: 16, agirlik: 800 })}</g>
    <g ${B(0.6)}><circle class="hk-ten" cx="228" cy="176" r="12"/><circle class="hk-cz" cx="228" cy="168" r="20" fill="none" stroke-width="2.5" opacity=".55"/></g>`);
}
// Görev satırı (Bugün'deki görev listesi): işaretli kutu ve görev adı
export function gorevSatiri(ad, ust0 = 'Bugünün görevi') {
  return S(`${yazi(30, 64, ust0, { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}
    <g ${B(0.2)}>${kutu(24, 80, 252, 64, 18, 'hk-p')}${isaretTik(58, 112, 16)}${yazi(86, 118, ad, { boy: sigdir(ad, 16, 180), agirlik: 750, hiza: 'start' })}</g>
    <g opacity=".5">${kutu(24, 156, 252, 50, 16, 'hk-p')}<circle class="hk-u" cx="58" cy="181" r="12"/>${kutu(84, 175, 120, 12, 6, 'hk-u')}</g>`, { alt: 'gün sonunda kendiliğinden işaretlenir' });
}

// Telefon ekranı (uygulamanın kendi ekranlarının sade kopyası): ekranda gerçek yazılar; satirlar: [[ad, değer]]
export function telefonEkran(tur = 'liste', { metin = '', sayi1 = '', satirlar = [] } = {}) {
  const X0 = 98, X1 = 202, W = X1 - X0;
  const baslik = (t, y = 52) => yazi(X0, y, t, { boy: 14, agirlik: 800, hiza: 'start' });
  const satir = (y, a, d, { sinif = 'hk-p', on = null, g = 0 } = {}) => `<g ${B(g)}>${kutu(X0 - 2, y, W + 4, 30, 9, sinif)}${yazi(X0 + 8, y + 20, a, { sinif: on ? ust(on) : 'hk-yazi', boy: sigdir(a, 13, d ? W - 46 : W - 14), agirlik: 700, hiza: 'start' })}${d ? yazi(X1 - 6, y + 20, d, { sinif: on ? ust(on) : 'hk-soluk', boy: 13, agirlik: 700, hiza: 'end' }) : ''}</g>`;
  const dugme = (y, t, renk = 'v', g = 0.5) => `<g ${B(g)}>${kutu(X0 - 2, y, W + 4, 32, 16, RENK[renk])}${yazi(150, y + 21, t, { sinif: ust(renk), boy: sigdir(t, 14, W - 8), agirlik: 800 })}</g>`;
  const ekran = {
    liste: `${baslik('Kahvaltı')}${yazi(X1, 52, 'kcal', { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'end' })}${satirlar.slice(0, 3).map(([a, d], i) => satir(66 + i * 36, a, d, { g: 0.15 * i })).join('')}${dugme(176, '+ ekle')}`,
    ogunler: `${baslik('Öğünler')}${['Kahvaltı', 'Öğle', 'Akşam'].map((a, i) => `${satir(66 + i * 36, a, '', { g: 0.15 * i })}<g ${B(0.15 * i)}>${isaretTik(X1 - 10, 81 + i * 36, 7)}</g>`).join('')}${dugme(176, 'Günü tamamla')}`,
    bildirim: `${yazi(150, 54, '08:00', { boy: 22, agirlik: 800 })}${[['hk-v', 'Tartı zamanı'], ['hk-k', 'Öğünü yaz'], ['hk-s', 'Su zamanı']].map(([r, a], i) => `<g ${B(0.2 + i * 0.25)}>${kutu(X0 - 2, 72 + i * 42, W + 4, 34, 10, 'hk-p')}<circle class="${r}" cx="${X0 + 10}" cy="${89 + i * 42}" r="6"/>${yazi(X0 + 22, 94 + i * 42, a, { boy: sigdir(a, 13, W - 26), agirlik: 700, hiza: 'start' })}</g>`).join('')}`,
    gecikme: `${yazi(150, 54, '08:40', { boy: 22, agirlik: 800 })}<g ${B(0.2)}>${kutu(X0 - 2, 72, W + 4, 34, 10, 'hk-p')}<circle class="hk-v" cx="${X0 + 10}" cy="89" r="6"/>${yazi(X0 + 22, 94, 'Tartı zamanı', { boy: 13, agirlik: 700, hiza: 'start' })}</g>
      ${yazi(150, 134, '40 dk geç geldi', { sinif: 'hk-t-m', boy: 13, agirlik: 800 })}<g ${B(0.4)}>${kutu(126, 154, 44, 22, 5, 'hk-u')}${kutu(130, 158, 10, 14, 2, 'hk-m')}${kutu(171, 160, 4, 10, 1.5, 'hk-u')}</g>${yazi(150, 196, 'pil tasarrufu', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`,
    barkod: `${baslik('Barkod')}${kutu(X0 + 6, 66, W - 12, 70, 8, 'hk-kagit')}${Array.from({ length: 18 }, (_, i) => `<rect class="hk-on-kagit" x="${X0 + 16 + i * 4.6}" y="74" width="${i % 3 ? 2 : 3.2}" height="46"/>`).join('')}${yazi(150, 132, '8 690000', { sinif: 'hk-on-kagit', boy: 13, agirlik: 650 })}<rect ${B(0.3, 'hk-m')} x="${X0}" y="98" width="${W}" height="3" rx="1.5"/>${dugme(154, 'kalori geldi', 'i')}`,
    magaza: `<g ${B(0)}>${kutu(126, 46, 48, 48, 13, 'hk-i')}<path class="hk-c-on" d="M138 76 q12 -18 24 0 M138 76 h24" fill="none" stroke-width="4" stroke-linecap="round"/></g>${yazi(150, 116, 'Health Sync', { boy: 15, agirlik: 800 })}${yazi(150, 136, 'deneme süresi', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}${dugme(160, 'Yükle', 'i')}`,
    form: `${baslik('Kan tahlili')}${['Şeker', 'HbA1c', 'LDL'].map((a, i) => `<g ${B(0.15 * i)}>${yazi(X0, 76 + i * 34, a, { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}${kutu(X1 - 34, 62 + i * 34, 36, 22, 6, 'hk-p')}</g>`).join('')}${dugme(176, 'Kaydet')}`,
    adim: `${baslik('Bugün')}<path class="hk-iz" d="M110 132 a40 40 0 1 1 80 0" fill="none" stroke-width="10" stroke-linecap="round"/><path ${B(0.2, 'hk-ci')} d="M110 132 a40 40 0 0 1 62 -33" fill="none" stroke-width="10" stroke-linecap="round"/>
      ${yazi(150, 128, sayi1 || '—', { boy: sigdir(sayi1 || '—', 20, 50), agirlik: 800 })}${yazi(150, 160, 'adım', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}${dugme(176, 'buraya yaz', 'v')}`,
    oneri: `${baslik('Akşam için')}${satirlar.slice(0, 3).map(([a, d], i) => satir(64 + i * 36, a, d, { g: 0.15 * i })).join('')}${yazi(150, 196, 'kalan bütçene göre', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`,
    hafta: `${yazi(X0, 52, 'Cumartesi', { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}${satir(60, 'Menemen', '', { g: 0.1 })}${satir(94, 'Lahmacun', '', { g: 0.2 })}${yazi(X0, 146, 'Pazar', { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}${satir(154, 'Mangal', '', { g: 0.3 })}`,
  }[tur] || '';
  return S(`<rect class="hk-tel" x="80" y="10" width="140" height="${metin ? 208 : 220}" rx="24"/><rect class="hk-z" x="88" y="22" width="124" height="${metin ? 188 : 200}" rx="14"/>${kutu(136, 14, 28, 5, 2.5, 'hk-u')}${ekran}${metin ? yazi(150, 230, metin, { sinif: 'hk-soluk', boy: 13, agirlik: 600 }) : ''}`);
}

// Arama kutusu ve sonuçlar (en yakın yemeği seç)
export function aramaKutusu(sorgu, sonuclar, sec = 0) {
  return S(`${kutu(24, 22, 252, 42, 21, 'hk-p')}<circle class="hk-cs" cx="48" cy="41" r="8" fill="none" stroke-width="3"/><path class="hk-cs" d="M54 47 l7 7" stroke-width="3" stroke-linecap="round"/>
    ${yazi(70, 48, sorgu, { boy: 15, agirlik: 700, hiza: 'start' })}
    ${sonuclar.slice(0, 3).map((s, i) => { const y = 80 + i * 46; const v = i === sec; return `<g ${B(0.2 + i * 0.15)}>${kutu(24, y, 252, 38, 12, v ? 'hk-v' : 'hk-p')}${yazi(42, y + 25, s, { sinif: v ? ust('v') : 'hk-yazi', boy: sigdir(s, 15, 180), agirlik: v ? 800 : 650, hiza: 'start' })}${v ? isaretTik(254, y + 19, 10, 'i') : ''}</g>`; }).join('')}`);
}

// Hedef tahtası ve tek ok: uç merkeze saplanmış, tüyler kuyrukta
export function hedefTahta() {
  return S(`<circle class="hk-p" cx="132" cy="128" r="86"/><circle class="hk-z" cx="132" cy="128" r="64"/><circle class="hk-p" cx="132" cy="128" r="42"/><circle class="hk-m" cx="132" cy="128" r="20"/>
    <g ${B(0.3)}><path class="hk-cv" d="M140 120 L250 42" stroke-width="6" stroke-linecap="round"/><path class="hk-v" d="M132 128 L150 122 L144 112Z"/>
    <path class="hk-cv" d="M236 52 L232 30 M244 46 L240 24 M236 52 L258 54 M244 46 L266 48" stroke-width="5" stroke-linecap="round"/></g>`, { alt: 'bir hafta, bir odak' });
}
// Yapışkan notlar: [metin] ('|' satır sonu)
export function notlar(liste) {
  const yer = [[22, 26, -4, 'v2'], [156, 46, 3, 'krem'], [80, 138, -2, 'v2']];
  return S(liste.slice(0, 3).map((m, i) => {
    const [x, y, a, r] = yer[i], s = m.split('|');
    return `<g ${B(i * 0.25)} transform="rotate(${a} ${x + 61} ${y + 38})">${kutu(x, y, 122, 76, 6, RENK[r])}${s.map((t, j) => yazi(x + 61, y + 44 + (j - (s.length - 1) / 2) * 22, t, { sinif: ust(r), boy: sigdir(t, 15, 106), agirlik: 750 })).join('')}</g>`;
  }).join(''));
}

// Kendi kuralın sürer: iki çizgi haftalar boyunca
export function surdurme() {
  const x = (h) => 30 + h * 30;
  return S(`${yazi(30, 54, 'dışarıdan kural', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' })}<path class="hk-dol hk-cs" style="--uz:120;--son:0" d="M${x(0)} 78 H${x(3)}" stroke-width="8" stroke-linecap="round"/>${isaretCarpi(x(3) + 18, 78, 10)}
    ${yazi(30, 128, 'kendi kuralın', { boy: 14, agirlik: 800, hiza: 'start' })}<path class="hk-dol hk-ci" style="--uz:260;--son:0" d="M${x(0)} 152 H${x(7.6)}" stroke-width="8" stroke-linecap="round"/>
    ${[1, 4, 8].map((h) => yazi(f1(x(h - 1) + 6), 196, `${h}. hafta`, { sinif: 'hk-soluk', boy: 13, agirlik: 650 })).join('')}`);
}

// Güven ölçeği: düşük / orta / yüksek, kişinin durumu ▼
export function guvenOlcegi(guven = null) {
  const ad = [['dusuk', 'düşük', 'u'], ['orta', 'orta', 'v2'], ['yuksek', 'yüksek', 'i']];
  const i = ad.findIndex(([k]) => k === guven);
  return S(`${ad.map(([, a, r], n) => `${kutu(24 + n * 86, 112, 80, 26, 13, n <= i ? RENK[r] : 'hk-p')}${yazi(64 + n * 86, 166, a, { sinif: n === i ? 'hk-yazi' : 'hk-soluk', boy: 14, agirlik: n === i ? 800 : 650 })}`).join('')}
    ${i >= 0 ? `<g ${B(0.4)}><path class="hk-yazi" d="M${55 + i * 86} 88 h18 l-9 13z"/>${yazi(64 + i * 86, 76, 'sen', { boy: 15, agirlik: 800 })}</g>` : yazi(150, 82, 'henüz ölçülmedi', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`, { alt: 'harcama ölçümünün güveni' });
}

// Gün noktaları: son 28 gün (eski → yeni), tamamlanan gün dolu
export function gunNoktalari(gunler, { alt = 'son 28 gün, tamamlanan günler' } = {}) {
  const l = gunler.slice(-28), dolu = l.filter(Boolean).length;
  return S(`${l.map((v, i) => `<rect ${B((i % 7) * 0.05, v ? 'hk-i' : 'hk-p')} x="${36 + (i % 7) * 33}" y="${26 + Math.floor(i / 7) * 33}" width="27" height="27" rx="7"/>`).join('')}
    ${sayiYazi(150, 200, `${dolu} gün`, { boy: 28 })}`, { alt });
}

// Alışkanlık karoları: [[simge, ad]] işaretli
export function aliskanliklar(liste) {
  const n = liste.length, W = (264 - (n - 1) * 12) / n;
  return S(liste.map(([s, a], i) => { const x = 18 + i * (W + 12); return `<g ${B(i * 0.2)}>${kutu(x, 46, W, 140, 18, 'hk-p')}${ik(s, x + W / 2, 100, 1.2)}${yazi(f1(x + W / 2), 162, a, { boy: sigdir(a, 15, W - 10), agirlik: 750 })}${isaretTik(x + W - 6, 50, 13)}</g>`; }).join(''), { alt: 'işe yarayanlar' });
}

// Aç / kapa düğmesi
export function anahtarDugme(ad, acik = false, alt = '') {
  return S(`${yazi(150, 72, ad, { boy: 20, agirlik: 800 })}<g ${B(0.2)}>${kutu(100, 96, 100, 52, 26, acik ? 'hk-i' : 'hk-u')}<circle class="hk-yazi" cx="${acik ? 174 : 126}" cy="122" r="20"/></g>
    ${yazi(150, 186, acik ? 'açık' : 'kapalı', { sinif: 'hk-soluk', boy: 15, agirlik: 700 })}`, { alt });
}

// Eşitlik: iki karo ve "="
export function esitlik([a1, d1, r1 = 'v'], [a2, d2, r2 = 'i']) {
  const k = (x, a, d, r, g) => `<g ${B(g)}>${kutu(x, 64, 116, 112, 18, 'hk-p')}${sayiYazi(x + 58, 118, d, { sinif: `hk-t-${r}`, boy: 22 })}${yazi(x + 58, 154, a, { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}</g>`;
  return S(`${k(14, a1, d1, r1, 0)}${yazi(150, 130, '=', { boy: 34 })}${k(170, a2, d2, r2, 0.3)}`);
}

// Haftalık açık: 7 gün × açık; altta aynı toplam çubuğundan fazla bir günün yediği küçük dilim
export function haftaAcik(acik, fazla = 500) {
  const top = acik * 7, W = 252, x0 = 24, w = (W - 12) / 7, parca = Math.max(6, Math.min(W, (fazla / top) * W));
  return S(`${yazi(150, 46, `7 gün × ${sayi(acik)} kcal açık`, { boy: 15, agirlik: 800 })}
    ${Array.from({ length: 7 }, (_, i) => `<rect ${B(i * 0.06, 'hk-i')} x="${f1(x0 + i * (w + 2))}" y="60" width="${f1(w)}" height="36" rx="7"/>`).join('')}
    <g ${B(0.6)}>${kutu(x0, 124, W - parca - 2, 36, 8, 'hk-i')}${kutu(x0 + W - parca, 124, parca, 36, 6, 'hk-m')}
    ${yazi(x0, 186, `kalan ≈ ${sayi(top - fazla)} kcal`, { sinif: 'hk-t-i', boy: 15, agirlik: 800, hiza: 'start' })}${yazi(x0 + W, 186, `+${sayi(fazla)}`, { sinif: 'hk-t-m', boy: 15, agirlik: 800, hiza: 'end' })}</g>`, { alt: 'fazla bir gün, haftanın küçük bir dilimi' });
}
// Ertesi gün: aç kalma yolu ve normal plan yolu (tabaklar)
export function ertesiGun() {
  const tabak1 = (cx, cy, r, renk) => `<circle class="hk-p" cx="${cx}" cy="${cy}" r="25"/><circle class="hk-z" cx="${cx}" cy="${cy}" r="19"/>${r ? `<circle class="${renk}" cx="${cx}" cy="${cy}" r="${r}"/>` : ''}`;
  const sira = (y, l, ad, g, tik) => `<g ${B(g)}>${yazi(18, y + 5, ad, { boy: 15, agirlik: 750, hiza: 'start' })}${l.map(([r, renk], i) => tabak1(114 + i * 66, y, r, renk)).join('')}${ok(142, y, 152, y)}${ok(208, y, 218, y)}${tik ? isaretTik(280, y, 11) : isaretCarpi(280, y, 11)}</g>`;
  return S(`${sira(76, [[16, 'hk-k'], [0], [18, 'hk-m']], 'aç kal', 0, false)}${sira(164, [[16, 'hk-k'], [11, 'hk-k'], [11, 'hk-k']], 'normal', 0.3, true)}
    ${['dün', 'bugün', 'yarın'].map((g, i) => yazi(114 + i * 66, 214, g, { sinif: 'hk-soluk', boy: 13, agirlik: 650 })).join('')}`);
}

// Hafta çubukları ve plan çizgisi; toplam: haftanın ortalaması sütunu; alan: plan altında kalan açık
export function haftaCubuk(degerler, { vurgu = [], toplam = false, alan = false } = {}) {
  const ad = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const genis = toplam ? 186 : 256, w = (genis - 6 * 8) / 7, taban = 190, H = 140, plan = 0.72;
  const y = (v) => taban - v * H, yp = y(plan);
  const cub = degerler.map((v, i) => { const x = 22 + i * (w + 8); const r = vurgu.includes(i) ? 'hk-m' : 'hk-i';
    const fark = alan && v < plan ? `<rect class="hk-i" x="${f1(x)}" y="${f1(yp)}" width="${f1(w)}" height="${f1(y(v) - yp)}" rx="4" opacity=".25"/>` : '';
    return `<g ${B(i * 0.06)}>${fark}${kutu(x, y(v), w, taban - y(v), 6, r)}${yazi(f1(x + w / 2), 212, ad[i], { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`; }).join('');
  const ort = degerler.reduce((a, b) => a + b, 0) / 7;
  const top = toplam ? `<g ${B(0.6)}>${kutu(228, y(ort), 50, taban - y(ort), 10, ort <= plan ? 'hk-i' : 'hk-m')}<line class="hk-cs" x1="222" x2="284" y1="${f1(yp)}" y2="${f1(yp)}" stroke-width="2.5" stroke-dasharray="6 4"/>${yazi(253, 212, 'hafta', { boy: 13, agirlik: 800 })}</g>` : '';
  return S(`${cub}<line class="hk-cs" x1="16" x2="${f1(22 + genis)}" y1="${f1(yp)}" y2="${f1(yp)}" stroke-width="2.5" stroke-dasharray="6 4"/>${yazi(18, f1(yp - 34), 'plan', { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}${top}`);
}

// Menü kartı: iyi seçimler ✓, kaçınılacaklar ✗
export function menuKarti(iyi, kotu) {
  const sat = [...iyi.map((a) => [a, true]), ...kotu.map((a) => [a, false])].slice(0, 5);
  return S(`${kutu(66, 12, 168, 216, 14, 'hk-kagit')}${yazi(150, 42, 'Menü', { sinif: 'hk-on-kagit', boy: 17, agirlik: 800 })}<rect class="hk-kagit-cizgi" x="92" y="52" width="116" height="2.5" rx="1"/>
    ${sat.map(([a, iy], i) => { const y = 82 + i * 30; return `<g ${B(0.15 + i * 0.12)}>${yazi(84, y + 5, a, { sinif: 'hk-on-kagit', boy: 15, agirlik: 650, hiza: 'start' })}${iy ? isaretTik(212, y, 9) : isaretCarpi(212, y, 9)}</g>`; }).join('')}`);
}

// Ekmek sepeti ve kalori etiketi
export function ekmekSepeti(adet, kcal) {
  return S(`${Array.from({ length: adet }, (_, i) => `<g ${B(i * 0.15)}>${ik('ekmek', 150 + (i - (adet - 1) / 2) * 40, 112 - (i % 2) * 10, 1.25)}</g>`).join('')}
    <path class="hk-k" d="M66 128 H234 L218 204 H82Z"/><g class="hk-on hk-on-k" opacity=".35">${[0, 1, 2].map((i) => `<rect x="84" y="${146 + i * 18}" width="132" height="4" rx="2"/>`).join('')}</g>
    <g ${B(0.5)}>${kutu(178, 26, 104, 38, 19, 'hk-v')}${yazi(230, 51, `≈${sayi(kcal)} kcal`, { sinif: ust('v'), boy: 15, agirlik: 800 })}</g>`, { alt: `${adet} dilim` });
}

// İki porsiyon: ev ve restoran (yemek yüzeyi orana göre)
export function ikiPorsiyon(oran = 1.5) {
  const tab = (cx, r, ad, g) => `<g ${B(g)}><circle class="hk-p" cx="${cx}" cy="104" r="${f1(r + 16)}"/><circle class="hk-z" cx="${cx}" cy="104" r="${f1(r + 8)}"/><ellipse class="hk-k" cx="${cx}" cy="104" rx="${f1(r)}" ry="${f1(r * 0.8)}"/>${yazi(cx, 196, ad, { boy: 15, agirlik: 750 })}</g>`;
  return S(`${tab(78, 34, 'ev × 1', 0)}${tab(212, 34 * Math.sqrt(oran), `restoran × ${String(oran).replace('.', ',')}`, 0.3)}`);
}

// Kapıdan çıkmadan önce: proteinli bir şey ve kapı
export function kapidanOnce() {
  return S(`<g ${B(0)}>${kutu(24, 140, 144, 10, 5, 'hk-u')}${ik('yumurta', 62, 116)}${ik('yogurt', 128, 118)}</g>
    ${ok(178, 120, 200, 120, 'hk-cs', 0.3)}<g ${B(0.4)}>${kutu(208, 40, 70, 160, 8, 'hk-p')}${kutu(218, 52, 50, 136, 5, 'hk-z')}<circle class="hk-v" cx="258" cy="124" r="5"/></g>
    ${yazi(96, 186, 'çıkmadan önce', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// Öğünlerde protein: [[öğün, simge, değer]]
export function ogunProtein(liste) {
  const n = liste.length, ara = 264 / n, r = n > 2 ? 40 : 50;
  return S(liste.map(([o, s, d], i) => { const cx = 18 + ara * i + ara / 2; return `<g ${B(i * 0.2)}><circle class="hk-p" cx="${f1(cx)}" cy="94" r="${r}"/><circle class="hk-z" cx="${f1(cx)}" cy="94" r="${r - 9}"/>${ik(s, cx, 94, n > 2 ? 0.95 : 1.15)}
    ${yazi(f1(cx), 166, o, { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}${sayiYazi(f1(cx), 196, d, { sinif: 'hk-t-pr', boy: 20 })}</g>`; }).join(''));
}

// Protein mezurası (Bugün'deki protein şeridi gibi): bugün / hedef, isteğe bağlı %80 işareti
export function proteinMezura(bugun, hedef, { yuzde80 = false, alt = '', etiket = 'bugün' } = {}) {
  const o = Math.max(0, Math.min(1, hedef ? bugun / hedef : 0)), x0 = 20, W = 260;
  const cizgi = Array.from({ length: 21 }, (_, i) => `<rect class="hk-koyu-d" x="${f1(x0 + 6 + i * 12.4)}" y="110" width="2" height="${i % 5 === 0 ? 16 : 9}"/>`).join('');
  const s80 = yuzde80 ? `<line class="hk-cs" x1="${f1(x0 + W * 0.8)}" x2="${f1(x0 + W * 0.8)}" y1="98" y2="160" stroke-width="2.5" stroke-dasharray="5 4"/>${yazi(f1(x0 + W * 0.8), 182, `%80 = ${sayi(Math.round(hedef * 0.8))} g`, { boy: 14, agirlik: 800 })}` : '';
  return S(`${kutu(x0, 110, W, 38, 8, 'hk-u')}<rect ${B(0.2, 'hk-pr')} x="${x0}" y="110" width="${f1(Math.max(8, W * o))}" height="38" rx="8"/>${cizgi}${s80}
    ${sayiHiza(x0, 88, `${sayi(bugun)} g`, { sinif: 'hk-t-pr', boy: 30 })}${yazi(x0 + 2, 50, etiket, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}
    ${yazi(x0 + W, yuzde80 ? 212 : 176, `hedef ${sayi(hedef)} g`, { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' })}`, { alt });
}

// Kilo kaybının bileşimi: [[ad, yağ payı 0–1]]; kalan pay kas
export function kayipBilesimi(satirlar) {
  return S(`${satirlar.map(([ad, yag], i) => { const y = 44 + i * 78, W = 252, wy = W * yag; return `<g ${B(i * 0.3)}>${yazi(24, y, ad, { boy: 15, agirlik: 750, hiza: 'start' })}${kutu(24, y + 12, wy - 2, 36, 8, 'hk-y')}${kutu(24 + wy, y + 12, W - wy, 36, 8, 'hk-pr')}</g>`; }).join('')}
    ${kutu(76, 202, 18, 18, 5, 'hk-y')}${yazi(102, 216, 'yağ', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' })}${kutu(170, 202, 18, 18, 5, 'hk-pr')}${yazi(196, 216, 'kas', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' })}`);
}

// Ev antrenmanının hareketleri: pozSvg (hikayeler.js hareketFoto: gerçekçi manken görseli; ids: antrenman.js HAREKETLER_K)
export function hareketler(ids, pozSvg) {
  const yer = (i) => (i < 4 ? [10 + i * 72, 26] : [46 + (i - 4) * 72, 112]);
  return S(ids.slice(0, 7).map((id, i) => { const [x, y] = yer(i); return `<g ${B(i * 0.08)}>${kutu(x, y, 66, 78, 12, 'hk-p')}${pozSvg(id, 'a', 'hk-hc').replace('<svg ', `<svg x="${x + 3}" y="${y + 18}" width="60" height="40" `)}</g>`; }).join(''), { alt: `${Math.min(7, ids.length)} hareket, ekipmansız` });
}
export function ikiHareket([a, aAd], [b, bAd], pozSvg) {
  const k = (x, id, ad, g) => `<g ${B(g)}>${kutu(x, 40, 128, 124, 16, 'hk-p')}${pozSvg(id, 'a', 'hk-hc').replace('<svg ', `<svg x="${x + 8}" y="62" width="112" height="75" `)}${yazi(x + 64, 192, ad, { boy: sigdir(ad, 15, 128), agirlik: 750 })}</g>`;
  return S(k(14, a, aAd, 0) + k(158, b, bAd, 0.3));
}

// Hafta şeridi: dolu günlerde simge (dambil, kalemIc, izIc, tikIc)
export function haftaSimge(durum, simge, ust0 = '') {
  const ad = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  return S(`${ust0 ? yazi(150, 54, ust0, { boy: 20, agirlik: 800 }) : ''}${ad.map((g, i) => { const x = 18 + i * 39; const d = durum[i];
    return `<g ${B(i * 0.08)}>${kutu(x, 84, 33, 60, 10, d ? RENK[d] : 'hk-p')}${d ? `<g class="hk-on-${d}">${ik(simge, x + 16.5, 114, 0.62)}</g>` : ''}${yazi(x + 16.5, 168, g, { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`; }).join('')}`);
}

// Dönem şeridi: [[ad, hafta, renk]] ve üstünde kilo çizgisi (molada düz)
export function donemSeridi(parcalar) {
  const top = parcalar.reduce((t, p) => t + p[1], 0), W = 252;
  let x = 24, yol = 'M24 64', yk = 64;
  const ic = parcalar.map(([ad, h, r], i) => { const w = (h / top) * W; const s = `<g ${B(i * 0.2)}>${kutu(x + 2, 128, w - 4, 40, 10, RENK[r])}${yazi(f1(x + w / 2), 153, ad, { sinif: ust(r), boy: sigdir(ad, 15, w - 12), agirlik: 800 })}</g>`;
    yk += r === 'v2' ? 0 : 22; yol += ` L${f1(x + w)} ${yk}`; x += w; return s; }).join('');
  return S(`${ic}<path class="hk-dol hk-cv" style="--uz:320;--son:0" d="${yol}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${yazi(24, 44, 'kilo', { sinif: 'hk-t-v', boy: 14, agirlik: 800, hiza: 'start' })}
    ${yazi(150, 198, 'mola: 1–2 hafta', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// Aynı toplam: iki gün düzeni (öğün saatleri), ikisi de aynı kalori
export function ayniToplam(hedef) {
  const x = (h) => 100 + ((h - 6) / 18) * 176;
  const sira = (y, ad, saatler, g) => `<g ${B(g)}>${yazi(18, y + 5, ad, { boy: 15, agirlik: 750, hiza: 'start' })}<rect class="hk-iz-d" x="100" y="${y - 1.5}" width="176" height="3" rx="1.5"/>${saatler.map((h) => `<circle class="hk-v" cx="${f1(x(h))}" cy="${y}" r="10"/>`).join('')}</g>`;
  return S(`${sira(66, '3 öğün', [8, 13, 19], 0)}${sira(128, 'oruçlu', [12, 16, 19.5], 0.3)}${[6, 12, 18, 24].map((h) => yazi(f1(Math.min(270, x(h))), 162, saat2(h), { sinif: 'hk-soluk', boy: 13, agirlik: 650 })).join('')}
    ${yazi(150, 206, `ikisi de ≈ ${sayi(hedef)} kcal`, { boy: 17, agirlik: 800 })}`);
}

// Kilo ve harcama: iki kiloda günlük harcama (siluet genişliği kiloyla)
export function kiloHarcama([kg0, k0, ad0], [kg1, k1, ad1]) {
  const kisi = (cx, kg, k, ad, gen, g) => `<g ${B(g)}>${yazi(cx, 16, ad, { boy: 13, agirlik: 750 })}<g transform="translate(${cx} 0) scale(${gen} 1) translate(${-cx} 0)">${siluet(cx, 28, { s: 0.84 })}</g>
    ${yazi(cx, 192, `${ondalikYaz(kg)} kg`, { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}${sayiYazi(cx, 222, `${sayi(k)} kcal`, { sinif: 'hk-t-v', boy: 20 })}</g>`;
  return S(kisi(80, kg0, k0, ad0, 1.25, 0) + ok(136, 106, 164, 106, 'hk-cs', 0.3) + kisi(220, kg1, k1, ad1, 1.05, 0.4), { alt: '' });
}

// Bekçi bandı: formülün 0,6–1,5 katı; hesaplanan bandın dışında ▼
export function bantDisi(oran = null) {
  const ornek = oran == null, o = ornek ? 0.45 : oran;
  const x = (v) => 24 + ((Math.max(0.2, Math.min(2, v)) - 0.2) / 1.8) * 252;
  return S(`${kutu(24, 110, 252, 24, 12, 'hk-p')}<rect ${B(0.2, 'hk-i')} x="${f1(x(0.6))}" y="110" width="${f1(x(1.5) - x(0.6))}" height="24" rx="6" opacity=".55"/>
    <line class="hk-cs" x1="${f1(x(1))}" x2="${f1(x(1))}" y1="102" y2="142" stroke-width="3"/>${yazi(f1(x(1)), 166, 'formül', { boy: 14, agirlik: 800 })}
    ${yazi(f1(x(0.6)), 192, '× 0,6', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}${yazi(f1(x(1.5)), 192, '× 1,5', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}
    <g ${B(0.5)}><path class="${ornek ? 'hk-u' : 'hk-m'}" d="M${f1(x(o) - 9)} 84 h18 l-9 13z"/>${yazi(f1(Math.max(60, x(o))), 72, ornek ? 'örnek' : 'hesaplanan', { boy: 14, agirlik: 800 })}</g>`, { alt: 'yeşil bant: olası harcama' });
}

// Kontrol listesi (boş kutular, kâğıt)
export function kontrolListesi(satirlar) {
  return S(`${kutu(40, 22, 220, 196, 14, 'hk-kagit')}${satirlar.slice(0, 3).map((s, i) => { const y = 48 + i * 56; return `<g ${B(0.15 + i * 0.15)}><rect class="hk-kagit-kutu" x="60" y="${y}" width="26" height="26" rx="6"/>${yazi(100, y + 19, s, { sinif: 'hk-on-kagit', boy: sigdir(s, 15, 146), agirlik: 700, hiza: 'start' })}</g>`; }).join('')}`);
}

// Mutfak tartısı ve kase: ekranda gram
export function mutfakTartisi(gram) {
  return S(`<path class="hk-u" d="M86 108 H214 A64 44 0 0 1 86 108Z"/><path class="hk-krem" d="M96 108 C104 76 196 76 204 108Z"/>
    ${kutu(132, 148, 36, 10, 4, 'hk-p')}${kutu(66, 156, 168, 50, 16, 'hk-p')}${kutu(112, 166, 76, 30, 8, 'hk-z')}${yazi(150, 187, `${gram} g`, { sinif: 'hk-t-i', boy: 16, agirlik: 800 })}`, { alt: 'bir hafta porsiyonu tart' });
}

// Tencere ve şişeden dökülen yağ
export function tencere() {
  return S(`<g transform="translate(206 62) rotate(-55) scale(1.5)">${IK.zeytinyagi}</g>
    <path ${B(0.3, 'hk-cy')} d="M174 86 C168 102 164 112 162 126" fill="none" stroke-width="5" stroke-linecap="round"/>
    ${kutu(52, 142, 22, 12, 6, 'hk-u')}${kutu(226, 142, 22, 12, 6, 'hk-u')}${kutu(70, 128, 160, 80, 18, 'hk-u')}
    ${yazi(150, 180, 'kaç kaşık?', { boy: 16, agirlik: 800 })}`);
}

// Şişeden mi, kaşıkla mı: iki küçük sahne
export function yagOlcu() {
  return S(`<g ${B(0)}><g transform="translate(64 62) rotate(-60) scale(1.1)">${IK.zeytinyagi}</g><path class="hk-cy" d="M52 82 C50 104 54 124 60 140" fill="none" stroke-width="5" stroke-linecap="round"/>${kutu(22, 144, 96, 22, 11, 'hk-u')}${isaretCarpi(70, 192, 11)}${yazi(70, 228, 'şişeden', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}</g>
    <g ${B(0.3)}><g transform="translate(118 132) scale(.7)"><ellipse class="hk-p" cx="104" cy="0" rx="48" ry="30"/><ellipse class="hk-y" cx="102" cy="1" rx="37" ry="20"/><path class="hk-p" d="M146 -5 C176 -6 206 -11 250 -14 A10 10 0 0 1 252 6 C206 7 176 5 146 5 Z"/></g>${isaretTik(190, 192, 11)}${yazi(190, 228, 'kaşıkla', { boy: 14, agirlik: 800 })}</g>`);
}

// Bütçe çubuğu: günlük hedefin içinde birkaç kaşık yağ
const yuzdeEki = (n) => { const b = n % 10, o = Math.floor((n % 100) / 10); const k = b ? { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' }[b] : { 0: 'ı', 1: 'u', 2: 'si', 3: 'u', 4: 'ı', 5: 'si', 6: 'ı', 7: 'i', 8: 'i', 9: 'ı' }[o]; return `’${k}`; };
export function butceCubugu(parca, adet, hedef) {
  const W = 252, x0 = 24, w = (parca / hedef) * W, yuzde = Math.round((parca * adet * 100) / hedef);
  return S(`${yazi(x0, 66, `${adet} kaşık yağ = ${sayi(parca * adet)} kcal`, { boy: 16, agirlik: 800, hiza: 'start' })}${kutu(x0, 88, W, 40, 10, 'hk-p')}
    ${Array.from({ length: adet }, (_, i) => `<rect ${B(0.2 + i * 0.2, 'hk-y')} x="${f1(x0 + i * w)}" y="88" width="${f1(Math.max(4, w - 2))}" height="40" rx="6"/>`).join('')}
    ${yazi(x0 + W, 154, `günlük bütçen ${sayi(hedef)} kcal`, { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' })}${yazi(x0, 200, `bütçenin %${yuzde}${yuzdeEki(yuzde)}`, { sinif: 'hk-t-v', boy: 24, agirlik: 800, hiza: 'start' })}`);
}
// Denklem: üst satırda iki karo ve işlem, altta sonuç karosu; [değer, etiket]
export function denklem(a, islem, b, sonuc, { renk = 'v' } = {}) {
  const k = (x, w, [d, e], g) => `<g ${B(g)}>${kutu(x, 28, w, 58, 14, 'hk-p')}${yazi(f1(x + w / 2), 64, d, { boy: sigdir(d, 18, w - 14), agirlik: 800 })}${yazi(f1(x + w / 2), 106, e, { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`;
  return S(`${k(14, 118, a, 0)}${yazi(150, 64, islem, { boy: 22, agirlik: 800 })}${k(168, 118, b, 0.2)}
    <g ${B(0.5)}>${kutu(60, 128, 180, 64, 18, RENK[renk])}${sayiYazi(150, 171, sonuc[0], { sinif: ust(renk), boy: sigdir(sonuc[0], 30, 160) })}${yazi(150, 218, sonuc[1], { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`);
}

// Yarım daire gösterge (bel ÷ boy): yeşil < 0,5, sarı < 0,6, mercan; kişinin değeri ibre
export function oranGosterge(deger = null, { min = 0.35, max = 0.75, esikler = [0.5, 0.6] } = {}) {
  const cx = 150, cy = 168, r = 100;
  const aci = (v) => Math.PI * (1 - (Math.max(min, Math.min(max, v)) - min) / (max - min));
  const nk = (v, rr) => [cx + Math.cos(aci(v)) * rr, cy - Math.sin(aci(v)) * rr];
  const yay = (a, b, sinif) => { const [x0, y0] = nk(a, r), [x1, y1] = nk(b, r); return `<path class="${sinif}" d="M${f1(x0)} ${f1(y0)} A${r} ${r} 0 0 1 ${f1(x1)} ${f1(y1)}" fill="none" stroke-width="22"/>`; };
  const ibre = deger != null ? (() => { const [x, y] = nk(deger, r - 32); return `<g ${B(0.4)}><path class="hk-cyazi" d="M${cx} ${cy} L${f1(x)} ${f1(y)}" stroke-width="5" stroke-linecap="round"/><circle class="hk-yazi" cx="${cx}" cy="${cy}" r="9"/></g>`; })() : '';
  return S(`${yay(min, esikler[0], 'hk-ci')}${yay(esikler[0], esikler[1], 'hk-cuy')}${yay(esikler[1], max, 'hk-cm')}${ibre}
    ${esikler.map((e) => { const [x, y] = nk(e, r + 26); return yazi(f1(x), f1(y + 5), ondalikYaz(e), { boy: 14, agirlik: 750 }); }).join('')}
    ${deger != null ? yazi(cx, 214, `senin oranın ${String(Math.round(deger * 100) / 100).replace('.', ',')}`, { boy: 16, agirlik: 800 }) : yazi(cx, 214, 'belini ölçünce görünür', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// Siluet ve ölçü çizgileri: [[ad, y (siluet içinde 0–170)]]; boyOk: boy oku
export function siluetOlcu(cizgiler, { boyOk = false } = {}) {
  const cx = 104, ust0 = 24, s = 1.12;
  return S(`${siluet(cx, ust0, { s })}${boyOk ? `<path class="hk-cs" d="M40 ${ust0} V${ust0 + 190} M34 ${ust0 + 8} L40 ${ust0} L46 ${ust0 + 8} M34 ${ust0 + 182} L40 ${ust0 + 190} L46 ${ust0 + 182}" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    ${cizgiler.map(([ad, y], i) => { const yy = ust0 + y * s; return `<g ${B(0.2 + i * 0.15)}><path class="hk-cv" d="M${cx - 44} ${f1(yy)} H${cx + 44}" stroke-width="4" stroke-linecap="round"/><path class="hk-iz-c" d="M${cx + 50} ${f1(yy)} H172" stroke-width="2" stroke-dasharray="3 4"/>${yazi(180, f1(yy + 5), ad, { boy: sigdir(ad, 15, 112), agirlik: 750, hiza: 'start' })}</g>`; }).join('')}`);
}

// Kemer ve delikler: içe doğru bir delik daha = inceldin
export function kemer() {
  return S(`${kutu(12, 104, 276, 40, 10, 'hk-k')}<rect class="hk-cs" x="24" y="94" width="44" height="60" rx="8" fill="none" stroke-width="6"/>
    ${[150, 178, 206, 234, 262].map((x, i) => (i === 1 ? `<circle class="hk-z" cx="${x}" cy="124" r="7"/>` : `<circle class="hk-on hk-on-k" cx="${x}" cy="124" r="5" opacity=".45"/>`)).join('')}
    <circle class="hk-cv" cx="178" cy="124" r="13" fill="none" stroke-width="3"/>${ok(236, 70, 190, 70, 'hk-cv', 0.3)}${yazi(242, 75, 'içe', { sinif: 'hk-t-v', boy: 15, agirlik: 800, hiza: 'start' })}
    ${yazi(150, 196, 'kemer kaçıncı delikte?', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// Yatak ve uyanış (nabız sabah, kalkmadan)
export function yatakUyanis() {
  return S(`${kutu(24, 110, 14, 96, 6, 'hk-u')}${kutu(244, 130, 14, 76, 6, 'hk-u')}${kutu(30, 150, 220, 36, 10, 'hk-p')}${kutu(46, 132, 50, 24, 12, 'hk-krem')}
    <circle class="hk-ten" cx="80" cy="124" r="16"/><path class="hk-s" d="M98 134 H244 V168 H98Z"/>
    <g ${B(0.3)}>${kutu(204, 30, 12, 8, 4, 'hk-p')}${kutu(236, 30, 12, 8, 4, 'hk-p')}<circle class="hk-p" cx="226" cy="62" r="28"/><circle class="hk-z" cx="226" cy="62" r="22"/><path class="hk-cv" d="M226 62 V48 M226 62 L236 68" stroke-width="4" stroke-linecap="round"/></g>
    ${ik('gunes', 130, 62, 1)}`, { alt: 'uyanınca, kalkmadan' });
}

// Akıllı saat: ekranda büyük ve küçük yazı
export function akilliSaat(buyuk, kucuk, { simge = 'ay', alt = '' } = {}) {
  return S(`${kutu(120, 16, 60, 52, 12, 'hk-u')}${kutu(120, 170, 60, 44, 12, 'hk-u')}${kutu(104, 58, 92, 124, 30, 'hk-p')}${kutu(114, 68, 72, 104, 22, 'hk-gece')}
    ${ik(simge, 150, 94, 0.55)}${yazi(150, 136, buyuk, { sinif: ust('gece'), boy: sigdir(buyuk, 22, 62), agirlik: 800 })}${yazi(150, 158, kucuk, { sinif: ust('gece'), boy: 13, agirlik: 650 })}`, { alt });
}

// Saat → telefon → Kiloa (otomatik adım)
export function saatTelefon(adim) {
  return S(`${kutu(18, 84, 64, 76, 18, 'hk-p')}${kutu(26, 92, 48, 60, 12, 'hk-gece')}<path class="hk-ci" d="M40 126 a10 10 0 1 1 20 0" fill="none" stroke-width="4" stroke-linecap="round"/>
    ${ok(92, 122, 120, 122, 'hk-cs', 0.2)}${kutu(130, 40, 76, 150, 14, 'hk-p')}${kutu(138, 54, 60, 118, 7, 'hk-z')}${yazi(168, 116, adim, { boy: sigdir(adim, 18, 54), agirlik: 800 })}${yazi(168, 136, 'adım', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}
    ${ok(216, 122, 240, 122, 'hk-cs', 0.4)}<g ${B(0.6)}>${kutu(248, 100, 40, 44, 12, 'hk-v')}<path class="hk-cz" d="M258 122 l6 6 l12 -12" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`, { alt: 'saat, Health Connect, Kiloa' });
}

// Aynı kıyafet ve kahvaltıdan önce
export function kiyafetAc() {
  return S(`<g ${B(0)}><path class="hk-cs" d="M80 40 a10 10 0 1 1 10 10 v8 L44 82 H136 L90 58" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="hk-s" d="M58 86 L44 104 L58 114 V178 H122 V114 L136 104 L122 86 L106 86 C104 96 76 96 74 86Z"/>${yazi(90, 214, 'aynı kıyafet', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}</g>
    <g ${B(0.3)}><circle class="hk-p" cx="212" cy="128" r="44"/><circle class="hk-iz" cx="212" cy="128" r="32" fill="none" stroke-width="3"/>${kutu(154, 96, 6, 66, 3, 'hk-u')}<path class="hk-u" d="M148 96 h18 v16 a9 9 0 0 1 -18 0z"/>${kutu(264, 96, 7, 66, 3.5, 'hk-u')}${yazi(212, 214, 'kahvaltıdan önce', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}</g>`);
}

// Sert zemin ve halı: tartının yeri
export function zeminKarsilastir() {
  const t = (cx, y, a) => `<g transform="rotate(${a} ${cx} ${y})">${kutu(cx - 46, y - 44, 92, 44, 12, 'hk-p')}${kutu(cx - 26, y - 36, 52, 16, 4, 'hk-z')}</g>`;
  return S(`<g ${B(0)}>${[0, 1, 2, 3].map((i) => kutu(14 + i * 32, 152, 30, 20, 3, 'hk-u')).join('')}${t(76, 150, 0)}${isaretTik(76, 72, 12)}${yazi(76, 204, 'sert zemin', { boy: 15, agirlik: 750 })}</g>
    <g ${B(0.3)}><path class="hk-m" d="M164 160 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 q8 -8 16 0 V176 H164Z" opacity=".75"/>${t(222, 152, -7)}${isaretCarpi(222, 72, 12)}${yazi(222, 204, 'halı', { sinif: 'hk-soluk', boy: 15, agirlik: 700 })}</g>`);
}

// Tartı girişi (uygulamadaki giriş kartı): kg ve düne göre fark
export function tartiGiris(kg = null, fark = null) {
  return S(`${kutu(30, 26, 240, 188, 22, 'hk-p')}${yazi(52, 58, 'Bugünkü tartı', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' })}
    ${sayiYazi(150, 118, kg != null ? `${ondalikYaz(kg)} kg` : '—,— kg', { boy: 38 })}
    ${fark != null ? `<g ${B(0.4)}>${kutu(60, 144, 180, 40, 20, 'hk-z')}${yazi(150, 170, `düne göre ${fark > 0 ? '+' : fark < 0 ? '−' : ''}${ondalikYaz(Math.abs(fark))} kg`, { boy: 15, agirlik: 750 })}</g>` : ''}`, { alt: kg != null ? 'son tartın' : '' });
}

// Sabah sırası: uyan → tuvalet → tartı → kahvaltı
export function sabahSirasi(vurgu = 1) {
  const ad = ['uyan', 'tuvalet', 'tartı', 'kahvaltı'], x = (i) => 40 + i * 73;
  const simge = [ik('gunes', x(0), 108, 1.1), `${kutu(x(1) - 17, 86, 34, 46, 8, 'hk-s')}<circle class="hk-on-s" cx="${x(1) + 9}" cy="110" r="3"/>`, ik('tarti', x(2), 110, 1), ik('kahve', x(3), 110, 1)];
  return S(ad.map((a, i) => `<g ${B(i * 0.2)}>${i === vurgu ? `<circle class="hk-p" cx="${x(i)}" cy="110" r="34"/>` : ''}${simge[i]}${yazi(x(i), 172, a, { sinif: i === vurgu ? 'hk-yazi' : 'hk-soluk', boy: 14, agirlik: i === vurgu ? 800 : 650 })}</g>${i < 3 ? ok(x(i) + 25, 110, x(i) + 46, 110, 'hk-cs', i * 0.2 + 0.1) : ''}`).join(''), { alt: 'her sabah aynı sıra' });
}

// Yemekten hemen sonra yaz: biten tabak (çatal, bıçak) → telefon
export function tabakTelefon() {
  return S(`<g ${B(0)}><circle class="hk-p" cx="84" cy="124" r="52"/><circle class="hk-iz" cx="84" cy="124" r="38" fill="none" stroke-width="3"/>${kutu(22, 92, 6, 64, 3, 'hk-u')}<path class="hk-u" d="M16 92 h18 v14 a9 9 0 0 1 -18 0z"/>${kutu(140, 92, 7, 64, 3.5, 'hk-u')}</g>
    ${ok(156, 124, 190, 124, 'hk-cs', 0.3)}${yazi(174, 104, 'hemen', { sinif: 'hk-t-v', boy: 14, agirlik: 800 })}
    <g ${B(0.4)}>${kutu(200, 46, 84, 152, 16, 'hk-tel')}${kutu(208, 58, 68, 128, 8, 'hk-z')}${kutu(216, 72, 52, 10, 5, 'hk-p')}${kutu(216, 90, 40, 10, 5, 'hk-p')}<circle class="hk-v" cx="242" cy="156" r="15"/><path class="hk-cz" d="M242 148 v16 M234 156 h16" stroke-width="3.5" stroke-linecap="round"/></g>`);
}
// Hareket ekle (uygulamadaki satır): yürüyüş ve hesaplanan kalori
export function hareketEkle(dk, kcal) {
  return S(`${kutu(26, 32, 248, 176, 22, 'hk-p')}${yazi(48, 64, 'Hareket ekle', { boy: 16, agirlik: 800, hiza: 'start' })}
    <g ${B(0.2)}>${kutu(42, 80, 216, 48, 14, 'hk-z')}<circle class="hk-i" cx="68" cy="104" r="12"/>${yazi(90, 110, `Yürüyüş, ${dk} dk`, { boy: 15, agirlik: 700, hiza: 'start' })}</g>
    <g ${B(0.5)}>${kutu(42, 142, 216, 48, 24, 'hk-i')}${yazi(150, 172, `≈ ${sayi(kcal)} kcal yaktın`, { sinif: ust('i'), boy: 16, agirlik: 800 })}</g>`);
}

// Ev antrenmanı ekipmanı: tuğla duvar, sandalye (yandan), iki basamak, su şişeli sırt çantası; zemin çizgisi
export function ekipman() {
  const zemin = 178;
  const duvar = `<g ${B(0)}>${kutu(14, 38, 50, zemin - 38, 4, 'hk-p')}${[0, 1, 2, 3, 4, 5].map((r) => `<rect class="hk-iz-d" x="14" y="${60 + r * 20}" width="50" height="2"/><rect class="hk-iz-d" x="${r % 2 ? 26 : 44}" y="${40 + r * 20}" width="2" height="20"/>`).join('')}${yazi(39, 204, 'duvar', { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`;
  const sandalye = `<g ${B(0.15)}>${kutu(84, 70, 10, zemin - 70, 4, 'hk-u')}${kutu(84, 70, 12, 56, 5, 'hk-p')}${kutu(84, 118, 58, 12, 5, 'hk-p')}${kutu(132, 126, 9, zemin - 126, 4, 'hk-u')}${yazi(112, 204, 'sandalye', { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`;
  const basamak = `<g ${B(0.3)}>${kutu(160, 146, 70, zemin - 146, 6, 'hk-p')}${kutu(184, 118, 46, 30, 6, 'hk-p')}<rect class="hk-iz-d" x="160" y="146" width="24" height="2"/>${yazi(195, 204, 'basamak', { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`;
  const canta = `<g ${B(0.45)}><path class="hk-cs" d="M250 112 a14 16 0 0 1 28 0" fill="none" stroke-width="4"/><g transform="translate(274 106) scale(.7)">${IK.soda}</g><path class="hk-s" d="M242 112 H286 Q290 112 290 118 V170 Q290 178 282 178 H246 Q238 178 238 170 V118 Q238 112 242 112Z"/>${kutu(248, 140, 32, 22, 6, 'hk-sd')}${yazi(264, 204, 'çanta', { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`;
  return S(`<rect class="hk-iz-d" x="8" y="${zemin}" width="286" height="3" rx="1.5"/>${duvar}${sandalye}${basamak}${canta}`, { alt: '' });
}

// Kavanozlar (haşlanmış nohut, mercimek, fasulye): dağınık taneler
export function kavanozlar() {
  const tane = (x, sinif, n) => `<g class="${sinif}">${Array.from({ length: n }, (_, j) => { const a = j * 2.399, r = 6 + (j % 5) * 4.4; return `<ellipse cx="${f1(x + Math.cos(a) * Math.min(22, r))}" cy="${f1(140 + Math.sin(a) * Math.min(34, r * 1.3) + (j % 3) * 4)}" rx="5.5" ry="4.2" transform="rotate(${(j * 37) % 180} ${f1(x + Math.cos(a) * Math.min(22, r))} ${f1(140 + Math.sin(a) * Math.min(34, r * 1.3) + (j % 3) * 4)})"/>`; }).join('')}</g>`;
  return S([60, 150, 240].map((x, i) => `<g ${B(i * 0.2)}>${kutu(x - 28, 50, 56, 18, 6, 'hk-k')}${kutu(x - 34, 66, 68, 128, 18, 'hk-p')}${tane(x, ['hk-krem', 'hk-k', 'hk-m'][i], 18)}${kutu(x - 26, 76, 8, 60, 4, 'hk-parla')}</g>`).join(''), { alt: 'buzdolabında 4–5 gün' });
}
// Hazırlık kapları: [simge]
export function hazirlikKaplari(simgeler) {
  return S(simgeler.slice(0, 3).map((s, i) => { const x = 18 + i * 90; return `<g ${B(i * 0.2)}>${kutu(x, 76, 84, 92, 16, 'hk-p')}${kutu(x + 8, 86, 68, 72, 10, 'hk-z')}${kutu(x - 2, 64, 88, 14, 7, 'hk-s')}${ik(s, x + 42, 122, 1.05)}</g>`; }).join(''), { alt: 'hafta içi hazır' });
}

// Ses → liste (sesle yaz)
export function sesListe(satirlar) {
  return S(`${kutu(30, 82, 40, 68, 20, 'hk-v')}<path class="hk-cs" d="M22 124 a28 28 0 0 0 56 0 M50 152 V176 M36 176 H64" fill="none" stroke-width="4" stroke-linecap="round"/>
    <g ${B(0.2)}><path class="hk-cs" d="M84 100 a26 26 0 0 1 0 40 M94 90 a40 40 0 0 1 0 60" fill="none" stroke-width="3.5" stroke-linecap="round"/></g>
    <g ${B(0.4)}>${kutu(112, 42, 174, 160, 18, 'hk-p')}${satirlar.slice(0, 3).map(([a, d], i) => `${yazi(128, 82 + i * 44, a, { boy: 15, agirlik: 750, hiza: 'start' })}${yazi(272, 82 + i * 44, d, { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' })}`).join('')}</g>`);
}

// Koç: diyet listesi yok, her gün bir görev
export function kocGorev(gorev) {
  return S(`<g ${B(0)} opacity=".75">${kutu(18, 40, 104, 150, 12, 'hk-p')}${[0, 1, 2, 3, 4, 5].map((i) => kutu(32, 60 + i * 20, 76 - (i % 3) * 14, 7, 3.5, 'hk-u')).join('')}<path class="hk-cm" d="M24 52 L116 180" stroke-width="5" stroke-linecap="round"/>
    ${yazi(70, 214, 'diyet listesi', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>
    <g ${B(0.3)}>${kutu(140, 78, 146, 74, 18, 'hk-v')}${yazi(158, 106, 'Bugün', { sinif: ust('v'), boy: 14, agirlik: 700, hiza: 'start' })}${yazi(158, 134, gorev, { sinif: ust('v'), boy: sigdir(gorev, 17, 116), agirlik: 800, hiza: 'start' })}
    ${yazi(213, 184, 'tek görev', { boy: 14, agirlik: 800 })}</g>`);
}

// Tartı ve mezura birlikte (sıklıkları)
export function tartiMezura() {
  return S(`<g ${B(0)}>${ik('tarti', 80, 102, 2.2)}${yazi(80, 176, 'tartı', { boy: 15, agirlik: 800 })}${yazi(80, 198, 'haftada 3 ve üstü', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>
    <g ${B(0.3)}>${ik('mezura', 214, 100, 2.4)}${yazi(214, 176, 'mezura', { boy: 15, agirlik: 800 })}${yazi(214, 198, 'iki haftada bir', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`);
}

// Rakam satırları: [[simge, ad, değer, renk]]
export function rakamlar(satirlar) {
  return S(satirlar.slice(0, 3).map(([s, a, d, r], i) => { const y = 30 + i * 62; return `<g ${B(i * 0.2)}>${kutu(20, y, 260, 52, 16, 'hk-p')}${ik(s, 48, y + 26, 0.7)}${yazi(78, y + 32, a, { boy: 15, agirlik: 700, hiza: 'start' })}${sayiHiza(266, y + 34, d, { sinif: `hk-t-${r}`, boy: 20, hiza: 'end' })}</g>`; }).join(''));
}

// Kilo cetveli: başlangıç kilosundan %5 ve %10 işaretleri
export function yuzdeCetvel(kilo, yuzdeler = [5, 10]) {
  const enAz = kilo * (1 - Math.max(...yuzdeler) / 100) - kilo * 0.03;
  const x = (kg) => 24 + ((kg - enAz) / (kilo - enAz)) * 252;
  const a = x(kilo * (1 - yuzdeler[1] / 100)), b = x(kilo * (1 - yuzdeler[0] / 100));
  return S(`${kutu(24, 110, 252, 20, 10, 'hk-p')}<rect ${B(0.2, 'hk-i')} x="${f1(a)}" y="110" width="${f1(b - a)}" height="20" rx="6"/>
    <path class="hk-yazi" d="M267 86 h18 l-9 13z"/>${yazi(284, 74, `${ondalikYaz(kilo)} kg`, { boy: 14, agirlik: 800, hiza: 'end' })}
    ${yuzdeler.map((y, i) => { const kg = kilo * (1 - y / 100); return `<g ${B(0.4 + i * 0.2)}><line class="hk-cs" x1="${f1(x(kg))}" x2="${f1(x(kg))}" y1="102" y2="140" stroke-width="2.5"/>${yazi(f1(x(kg)), 164, `%${y}`, { sinif: 'hk-t-i', boy: 15, agirlik: 800 })}${yazi(f1(x(kg)), 186, `${ondalikYaz(Math.round(kg * 10) / 10)} kg`, { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`; }).join('')}`, { alt: 'başlangıç kilondan' });
}

// Tarih şeridi: [[ad, tarih, renk]] (erken, plan, geç)
export function tarihSeridi(liste) {
  const x = (i) => 54 + i * 96; // Onest gerçekten yüklenince "30 Mar 2028" sağdan taşıyordu
  return S(`<rect class="hk-iz-d" x="30" y="118" width="240" height="4" rx="2"/>${liste.map(([a, t, r], i) => `<g ${B(i * 0.2)}><circle class="${RENK[r]}" cx="${x(i)}" cy="120" r="12"/>${yazi(x(i), 90, a, { boy: 14, agirlik: 800 })}${yazi(x(i), 156, t, { sinif: 'hk-soluk', boy: sigdir(t, 14, 84), agirlik: 700 })}</g>`).join('')}`);
}

// İlk haftalar: hızlı düşüş (su) sonra yavaş (yağ)
export function ilkHaftalar() {
  return S(`<rect class="hk-s" x="24" y="40" width="64" height="150" rx="10" opacity=".22"/><line class="hk-iz-c" x1="24" y1="192" x2="282" y2="192" stroke-width="2"/>
    <path class="hk-dol hk-cv" style="--uz:340;--son:0" d="M28 50 C44 92 62 110 88 116 C140 128 210 146 280 166" fill="none" stroke-width="5" stroke-linecap="round"/>
    ${yazi(56, 214, 'su', { sinif: 'hk-t-s', boy: 15, agirlik: 800 })}${yazi(190, 214, 'yağ', { sinif: 'hk-t-v', boy: 15, agirlik: 800 })}`);
}

// Akşam açlığı: gün boyu açlık eğrisi (gündüz az yenen gün)
export function aclikEgrisi() {
  const x = (h) => 24 + ((h - 7) / 17) * 252;
  return S(`<line class="hk-iz-c" x1="24" y1="190" x2="276" y2="190" stroke-width="2"/>
    <path class="hk-dol hk-cm" style="--uz:360;--son:0" d="M${x(7)} 172 C${f1(x(11))} 166 ${f1(x(15))} 152 ${f1(x(18))} 120 S ${f1(x(21))} 66 ${f1(x(21.5))} 62" fill="none" stroke-width="5" stroke-linecap="round"/>
    <circle class="hk-v" cx="${f1(x(8))}" cy="190" r="5"/><circle class="hk-v" cx="${f1(x(13))}" cy="190" r="6"/>
    <g ${B(0.6)}>${kutu(f1(x(21.5) - 38), 18, 76, 30, 15, 'hk-m')}${yazi(f1(x(21.5)), 39, '21:30', { sinif: ust('m'), boy: 15, agirlik: 800 })}</g>
    ${[7, 12, 18, 24].map((h) => yazi(f1(Math.min(268, x(h))), 214, saat2(h), { sinif: 'hk-soluk', boy: 13, agirlik: 650 })).join('')}${yazi(28, 40, 'açlık', { sinif: 'hk-t-m', boy: 14, agirlik: 800, hiza: 'start' })}`);
}

// Küçük adımların bir yılı: [[ad, kg, renk]] satırları ve toplam
export function birikim(satirlar) {
  const top = satirlar.reduce((t, s) => t + s[1], 0), W = 252;
  return S(`${satirlar.map(([a, kgv, r], i) => { const y = 30 + i * 62; return `<g ${B(i * 0.3)}>${yazi(24, y + 14, a, { boy: 15, agirlik: 750, hiza: 'start' })}${kutu(24, y + 24, Math.max(10, (kgv / top) * W), 22, 8, RENK[r])}${yazi(276, y + 14, `≈ ${ondalikYaz(kgv)} kg`, { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' })}</g>`; }).join('')}
    ${sayiYazi(150, 200, `≈${ondalikYaz(top)} kg`, { sinif: 'hk-t-i', boy: 32 })}`, { alt: 'bir yılda, yağ olarak' });
}

// Lif tabağı: dört bölüm [[simge, ad]]
export function lifTabagi(bolumler) {
  const cx = 150, cy = 118, r = 86;
  return S(`<circle class="hk-p" cx="${cx}" cy="${cy}" r="${r + 14}"/><circle class="hk-z" cx="${cx}" cy="${cy}" r="${r}"/><path class="hk-iz-c" d="M${cx - r} ${cy} H${cx + r} M${cx} ${cy - r} V${cy + r}" stroke-width="3"/>
    ${bolumler.slice(0, 4).map(([s, a], i) => { const dx = i % 2 ? 1 : -1, dy = i < 2 ? -1 : 1; return `<g ${B(i * 0.2)}>${ik(s, cx + dx * 42, dy < 0 ? cy - 48 : cy + 50, 0.8)}${yazi(cx + dx * 42, dy < 0 ? cy - 14 : cy + 30, a, { boy: 13, agirlik: 750 })}</g>`; }).join('')}`);
}

// Lif toplamı: porsiyonların gramı yan yana, hedef çizgisi
export function lifToplam(parcalar, hedef) {
  const top = parcalar.reduce((t, p) => t + p[1], 0), mx = Math.max(hedef, top) * 1.08, W = 252, x0 = 24;
  let x = x0;
  const ic = parcalar.map(([, g, s], i) => { const w = (g / mx) * W; const p = `<g ${B(i * 0.2)}>${kutu(x + 1, 96, w - 2, 44, 8, 'hk-i')}${ik(s, x + w / 2, 66, 0.62)}${yazi(f1(x + w / 2), 162, `${g} g`, { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}</g>`; x += w; return p; }).join('');
  const xh = x0 + (hedef / mx) * W;
  return S(`${ic}<line class="hk-cs" x1="${f1(xh)}" x2="${f1(xh)}" y1="88" y2="148" stroke-width="3" stroke-dasharray="5 4"/>${sayiYazi(150, 206, `${top} g`, { sinif: 'hk-t-i', boy: 30 })}`, { alt: `kesikli çizgi: hedefin ${hedef} g` });
}

// Tuz: çay kaşığı ve sodyum karşılığı
export function tuzKasigi(sodyum) {
  return S(`<g transform="translate(-4 100)"><ellipse class="hk-p" cx="104" cy="0" rx="40" ry="24"/><ellipse class="hk-z" cx="102" cy="1" rx="31" ry="16"/><path class="hk-krem" d="M74 2 C80 -18 124 -18 130 2Z"/><path class="hk-p" d="M140 -4 C170 -5 200 -9 240 -12 A9 9 0 0 1 242 5 C200 6 170 4 140 4 Z"/></g>
    ${sayiYazi(150, 176, '5 g tuz', { boy: 26 })}${yazi(150, 206, `≈ ${sayi(sodyum)} mg sodyum`, { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// Yürüyüşün kalorisi: süre ve alev
export function yuruyusKcal(dk, kcal) {
  return S(`${kutu(74, 44, 20, 12, 4, 'hk-p')}<circle class="hk-p" cx="84" cy="112" r="58"/><circle class="hk-z" cx="84" cy="112" r="46"/>${sayiYazi(84, 122, `${dk} dk`, { boy: 26 })}
    ${ok(152, 112, 178, 112, 'hk-cs', 0.3)}<g ${B(0.4)}>${ik('alev', 232, 96, 1.9)}</g>${sayiYazi(232, 196, `~${sayi(kcal)} kcal`, { sinif: 'hk-t-v', boy: 22 })}`);
}

// Adım artışı: şu anki ortalama ve haftalık basamaklar
export function adimArtisi(ort = null) {
  const ornek = ort == null, o = ornek ? 4000 : ort, l = [o, o + 2000, o + 2500, o + 3000], mx = l[3] * 1.12;
  const ad = ['şimdi', '1. hafta', '2. hafta', '3. hafta'];
  return S(l.map((v, i) => { const h = (v / mx) * 150, x = 26 + i * 66; return `<g ${B(i * 0.2)}>${kutu(x, 186 - h, 50, h, 10, ornek ? 'hk-u' : i ? 'hk-i' : 'hk-p')}${yazi(x + 25, 208, ad[i], { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}${ornek ? '' : yazi(x + 25, f1(176 - h), sayi(Math.round(v / 100) * 100), { boy: 13, agirlik: 750 })}</g>`; }).join(''), { alt: ornek ? 'örnek: her hafta biraz daha' : '' });
}

// İçeceklerin kalorisi: [{ ik, ad, k }] (foods.js); sütun boyu kaloriyle, simge sütunun üstünde, sayı simgenin üstünde
export function icecekler(liste) {
  const mx = Math.max(...liste.map((x) => x.k), 1), n = liste.length, ara = 264 / n, taban = 188;
  return S(`<rect class="hk-iz-d" x="16" y="${taban}" width="268" height="2.5" rx="1"/>${liste.map((x, i) => { const cx = 18 + ara * i + ara / 2, h = 6 + (x.k / mx) * 76, tepe = taban - h;
    return `<g ${B(i * 0.15)}>${kutu(cx - 18, tepe, 36, h, 8, x.k > 5 ? 'hk-v' : 'hk-u')}${ik(x.ik, cx, tepe - 24, 0.82)}${yazi(f1(cx), f1(tepe - 54), sayi(x.k), { boy: 15, agirlik: 800 })}${yazi(f1(cx), 210, x.ad, { sinif: 'hk-soluk', boy: sigdir(x.ad, 13, ara - 6), agirlik: 700 })}</g>`; }).join('')}`, { alt: 'kcal, bir porsiyon' });
}
// İçecek seçimi: [[simge, ad, etiket]]; cizik: üstü çizili (bugün yok)
export function icecekSec(liste, { cizik = false } = {}) {
  const n = liste.length, ara = 264 / n;
  return S(liste.map(([s, a, e], i) => { const cx = 18 + ara * i + ara / 2, r = Math.min(32, ara / 2 - 4); return `<g ${B(i * 0.15)}><circle class="hk-p" cx="${f1(cx)}" cy="100" r="${f1(r)}"/>${ik(s, cx, 100, 1)}${cizik ? `<path class="hk-cm" d="M${f1(cx - r + 4)} ${f1(100 + r - 6)} L${f1(cx + r - 4)} ${f1(100 - r + 6)}" stroke-width="5" stroke-linecap="round"/>` : ''}
    ${yazi(f1(cx), 158, a, { boy: sigdir(a, 14, ara - 6), agirlik: 750 })}${e ? yazi(f1(cx), 182, e, { sinif: cizik ? 'hk-t-m' : 'hk-t-i', boy: 14, agirlik: 800 }) : ''}</g>`; }).join(''));
}

// Gün kartı (haftanın en iyi günü): gün adı, kcal, protein
export function gunKarti(gun, kcal, protein) {
  return S(`${kutu(50, 30, 200, 180, 22, 'hk-p')}<path class="hk-i" d="M50 74 V52 a22 22 0 0 1 22 -22 H228 a22 22 0 0 1 22 22 V74Z"/>${yazi(150, 59, gun, { sinif: ust('i'), boy: 17, agirlik: 800 })}
    ${sayiYazi(150, 128, `${sayi(kcal)} kcal`, { sinif: 'hk-t-v', boy: 30 })}${sayiYazi(150, 178, `${sayi(protein)} g protein`, { sinif: 'hk-t-pr', boy: 20 })}`);
}

// Hedef değişimi: bu hafta → gelecek hafta
export function hedefDegisim(eski, yeni) {
  const k = (x, d, a, vurgu, g) => `<g ${B(g)}>${kutu(x, 66, 112, 104, 18, vurgu ? 'hk-v' : 'hk-p')}${sayiYazi(x + 56, 118, `${sayi(d)} kcal`, { sinif: vurgu ? ust('v') : 'hk-soluk', boy: 22 })}${yazi(x + 56, 152, a, { sinif: vurgu ? ust('v') : 'hk-soluk', boy: 13, agirlik: 700 })}</g>`;
  return S(`${k(18, eski ?? yeni, 'bu hafta', false, 0)}${ok(138, 118, 162, 118, 'hk-cs', 0.3)}${k(170, yeni, 'gelecek hafta', true, 0.4)}`, { alt: 'haftada en fazla 150 kcal' });
}

// Değerler iyileşir: üç karta önce (mercan, soluk) ve sonra (yeşil) çubuğu
export function degerlerIyilesir() {
  const k = (x, ad, a, b, g) => `<g ${B(g)}>${kutu(x, 30, 84, 168, 16, 'hk-p')}${yazi(x + 42, 56, ad, { boy: sigdir(ad, 14, 76), agirlik: 800 })}
    <rect class="hk-m" x="${x + 14}" y="${180 - a}" width="24" height="${a}" rx="6" opacity=".55"/><rect class="hk-i" x="${x + 46}" y="${180 - b}" width="24" height="${b}" rx="6"/>${ok(x + 26, 166 - a, x + 58, 172 - b - 8, 'hk-cs', g + 0.3)}</g>`;
  return S(`${k(14, 'şeker', 92, 62, 0)}${k(108, 'tansiyon', 96, 70, 0.2)}${k(202, 'kolesterol', 88, 58, 0.4)}`, { alt: 'önce ve sonra, kilo verdikçe' });
}
// Tabak (saymadan dengeli): yarısı sebze, çeyreği protein, çeyreği tahıl; sayı yok, simgeler
export function tabakSimge() {
  const cx = 150, cy = 116, r = 86;
  return S(`<circle class="hk-p" cx="${cx}" cy="${cy}" r="${r + 14}"/><circle class="hk-z" cx="${cx}" cy="${cy}" r="${r}"/><path class="hk-iz-c" d="M${cx} ${cy - r} V${cy + r} M${cx} ${cy} H${cx + r}" stroke-width="3"/>
    <g ${B(0)}>${ik('brokoli', cx - 44, cy - 24, 1.1)}${ik('salata', cx - 44, cy + 30, 1)}</g><g ${B(0.2)}>${ik('tavuk', cx + 42, cy - 36, 1)}</g><g ${B(0.4)}>${ik('pilav', cx + 42, cy + 38, 0.95)}</g>`, { alt: 'saymadan: yarım, çeyrek, çeyrek' });
}

// Su iç ve bekle: bardak → 10 dakika
export function suBekle(dk = 10) {
  return S(`<g ${B(0)}>${ik('su', 74, 112, 2.6)}</g>${ok(130, 112, 158, 112, 'hk-cs', 0.3)}
    <g ${B(0.4)}>${kutu(212, 30, 20, 12, 4, 'hk-p')}<circle class="hk-p" cx="222" cy="112" r="62"/><circle class="hk-z" cx="222" cy="112" r="50"/>${sayiYazi(222, 122, `${dk} dk`, { boy: 26 })}</g>`, { alt: 'sonra hâlâ açsan ye' });
}

// Yemekten önce iki bardak su
export function bardakTabak() {
  return S(`<g ${B(0)}>${ik('su', 50, 104, 1.8)}${ik('su', 104, 104, 1.8)}</g>${ok(138, 112, 162, 112, 'hk-cs', 0.3)}
    <g ${B(0.4)}><circle class="hk-p" cx="226" cy="112" r="56"/><circle class="hk-z" cx="226" cy="112" r="44"/>${ik('corba', 226, 108, 1.2)}</g>
    ${yazi(77, 172, '2 bardak', { boy: 15, agirlik: 800 })}${yazi(226, 196, 'sonra öğün', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// İki aşama: formülle tahmin → verinle ölçüm; [[ad, değer]]
export function ikiAsama([a1, d1], [a2, d2]) {
  const k = (x, a, d, r, g) => `<g ${B(g)}>${kutu(x, 58, 116, 104, 18, r ? RENK[r] : 'hk-p')}${sayiYazi(x + 58, 112, d, { sinif: r ? ust(r) : 'hk-soluk', boy: sigdir(d, 22, 104) })}${yazi(x + 58, 146, a, { sinif: r ? ust(r) : 'hk-soluk', boy: 14, agirlik: 750 })}</g>`;
  return S(`${k(14, a1, d1, null, 0)}${ok(138, 110, 162, 110, 'hk-cs', 0.3)}${k(170, a2, d2, d2 === '?' ? null : 'i', 0.4)}
    ${yazi(72, 196, 'bugün', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}${yazi(228, 196, 'birkaç hafta sonra', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`);
}

// İki bardak: normal gün ve hareketli gün; ek su üstte ayrı katman
export function ikiBardak([a1, ml1], [a2, ml2]) {
  const H = 132, oran = H / Math.max(ml1, ml2);
  const b = (cx, a, ml, ek, g) => { const h = ml * oran, he = ek * oran; return `<g ${B(g)}><path class="hk-p" d="M${cx - 44} 46 H${cx + 44} L${cx + 36} 200 H${cx - 36}Z"/>
    <path class="hk-s" d="M${cx - 37} ${f1(196 - h + he)} H${cx + 37} L${cx + 33} 196 H${cx - 33}Z"/>${ek ? `<path class="hk-sd" d="M${cx - 38} ${f1(196 - h)} H${cx + 38} L${cx + 37.5} ${f1(196 - h + he)} H${cx - 37.5}Z"/>${yazi(cx + 50, f1(200 - h + he / 2), `+${sayi(ek)} ml`, { sinif: 'hk-t-s', boy: 14, agirlik: 800, hiza: 'start' })}` : ''}
    ${sayiYazi(cx, 34, `${ondalikYaz(ml / 1000)} L`, { sinif: 'hk-t-s', boy: 20 })}${yazi(cx, 222, a, { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}</g>`; };
  return S(b(66, a1, ml1, 0, 0) + b(186, a2, ml2, ml2 - ml1, 0.3));
}
// Doktor: steteskop ve not panosu
export function doktor() {
  return S(`<g ${B(0)}>${kutu(152, 30, 120, 164, 12, 'hk-kagit')}${kutu(186, 22, 52, 18, 6, 'hk-u')}${[0, 1, 2, 3].map((i) => `<rect class="hk-kagit-cizgi" x="170" y="${66 + i * 26}" width="${84 - (i % 2) * 22}" height="5" rx="2.5"/>`).join('')}</g>
    <g ${B(0.3)}><path class="hk-cs" d="M54 40 V96 a34 34 0 0 0 68 0 V40" fill="none" stroke-width="6" stroke-linecap="round"/><path class="hk-cs" d="M88 130 V168 a24 24 0 0 0 48 0 V150" fill="none" stroke-width="6" stroke-linecap="round"/><circle class="hk-m" cx="136" cy="142" r="14"/><circle class="hk-u" cx="54" cy="36" r="6"/><circle class="hk-u" cx="122" cy="36" r="6"/></g>`, { alt: 'birlikte planla' });
}

// Öğün listesi: kahvaltı, öğle, akşam; yazılanlar işaretli (bugünün kaydı)
export function ogunListesi(dolu = [], { vurgu = null } = {}) {
  const ad = [['kahvalti', 'Kahvaltı'], ['ogle', 'Öğle'], ['aksam', 'Akşam']];
  return S(ad.map(([id, a], i) => { const y = 30 + i * 62, d = dolu.includes(id); return `<g ${B(i * 0.2)}>${kutu(24, y, 252, 52, 16, vurgu === id ? 'hk-v' : 'hk-p')}${d ? isaretTik(56, y + 26, 14) : `<circle class="hk-cs" cx="56" cy="${y + 26}" r="13" fill="none" stroke-width="3" stroke-dasharray="4 4"/>`}
    ${yazi(84, y + 32, a, { sinif: vurgu === id ? ust('v') : 'hk-yazi', boy: 16, agirlik: 750, hiza: 'start' })}${yazi(258, y + 32, d ? 'yazıldı' : 'yaz', { sinif: vurgu === id ? ust('v') : 'hk-soluk', boy: 14, agirlik: 700, hiza: 'end' })}</g>`; }).join(''), { alt: 'bugünkü kaydın' });
}

// Akşama kalan: bugün yenen ve akşama kalan bütçe
export function kalanCubuk(yenen, hedef) {
  const W = 252, x0 = 24, wy = Math.min(W, (yenen / Math.max(1, hedef)) * W), kalan = Math.max(0, hedef - yenen);
  return S(`${kutu(x0, 96, W, 44, 12, 'hk-p')}${wy > 6 ? `<rect ${B(0.2, 'hk-u')} x="${x0}" y="96" width="${f1(wy)}" height="44" rx="12"/>` : ''}${kalan > 0 ? `<rect ${B(0.4, 'hk-v')} x="${f1(x0 + wy + 2)}" y="96" width="${f1(W - wy - 2)}" height="44" rx="12"/>` : ''}
    ${yazi(x0, 76, `yedin ${sayi(yenen)} kcal`, { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' })}${sayiHiza(x0 + W, 188, `${sayi(kalan)} kcal`, { sinif: 'hk-t-v', boy: 28, hiza: 'end' })}${yazi(x0 + W, 212, 'akşam yemeğine', { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'end' })}`);
}

// Su şişesi ve masa (göz önünde duran su)
export function sise() {
  return S(`${kutu(20, 176, 260, 14, 7, 'hk-u')}<g ${B(0.2)}>${kutu(126, 24, 26, 18, 5, 'hk-u')}<path class="hk-p" d="M118 42 H160 V60 C176 70 180 82 180 96 V160 a16 16 0 0 1 -16 16 H114 a16 16 0 0 1 -16 -16 V96 C98 82 102 70 118 60Z"/><path class="hk-s" d="M104 106 H174 V158 a12 12 0 0 1 -12 12 H116 a12 12 0 0 1 -12 -12Z"/></g>
    <g ${B(0.4)} opacity=".7">${kutu(208, 116, 52, 60, 6, 'hk-p')}${kutu(214, 122, 40, 34, 4, 'hk-z')}</g>`, { alt: 'göz önünde' });
}

// İki karo ve ok: [üst yazı, alt yazı, renk]
export function okKaro([d1, a1, r1], [d2, a2, r2]) {
  const k = (x, d, a, r, g) => `<g ${B(g)}>${kutu(x, 62, 116, 112, 18, RENK[r] || 'hk-p')}${sayiYazi(x + 58, 116, d, { sinif: RENK[r] ? ust(r) : 'hk-yazi', boy: sigdir(d, 24, 104) })}${yazi(x + 58, 150, a, { sinif: RENK[r] ? ust(r) : 'hk-soluk', boy: 14, agirlik: 700 })}</g>`;
  return S(`${k(14, d1, a1, r1, 0)}${ok(138, 118, 162, 118, 'hk-cs', 0.3)}${k(170, d2, a2, r2, 0.4)}`);
}

// Akşamı öğlende seç: zaman çizgisinde seçim ve hazır akşam yemeği
export function planZaman() {
  const x = (h) => 30 + ((h - 8) / 14) * 240;
  return S(`<rect class="hk-iz-d" x="30" y="128" width="240" height="4" rx="2"/>${[8, 13, 19, 22].map((h) => yazi(f1(x(h)), 160, saat2(h), { sinif: 'hk-soluk', boy: 13, agirlik: 650 })).join('')}
    <g ${B(0.2)}><circle class="hk-v" cx="${f1(x(13))}" cy="130" r="10"/>${kutu(f1(x(13) - 52), 62, 104, 40, 14, 'hk-p')}${yazi(f1(x(13)), 88, 'seçtin', { boy: 15, agirlik: 800 })}<path class="hk-cs" d="M${f1(x(13))} 102 V118" stroke-width="2"/></g>
    <g ${B(0.5)}><circle class="hk-i" cx="${f1(x(19))}" cy="130" r="10"/>${kutu(f1(x(19) - 52), 62, 104, 40, 14, 'hk-i')}${yazi(f1(x(19)), 88, 'hazır', { sinif: ust('i'), boy: 15, agirlik: 800 })}<path class="hk-cs" d="M${f1(x(19))} 102 V118" stroke-width="2"/></g>
    ${yazi(150, 204, 'aç karnına karar yok', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`);
}

// Değer çizgisi: [sayı] son ölçümler (nabız gibi); azdan çoka 2'den az veri: örnek eğri
export function degerCizgisi(degerler, { birim = '', alt = '' } = {}) {
  const ornek = !degerler || degerler.length < 3;
  const l = ornek ? [78, 77, 75, 74, 72, 71, 70] : degerler.slice(-10);
  const lo = Math.min(...l) - 2, hi = Math.max(...l) + 2;
  const x = (i) => 34 + (i / (l.length - 1)) * 232, y = (v) => 52 + ((hi - v) / (hi - lo)) * 124;
  const d = l.map((v, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${f1(y(v))}`).join(' ');
  return S(`<line class="hk-iz-c" x1="24" y1="194" x2="276" y2="194" stroke-width="2"/><path class="hk-dol ${ornek ? 'hk-cs' : 'hk-cm'}" style="--uz:420;--son:0" d="${d}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${l.map((v, i) => `<circle class="${ornek ? 'hk-u' : 'hk-m'}" cx="${f1(x(i))}" cy="${f1(y(v))}" r="5"/>`).join('')}
    ${ornek ? '' : `${yazi(34, f1(Math.max(24, y(l[0]) - 16)), `${l[0]} ${birim}`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}${yazi(266, f1(Math.min(222, y(l.at(-1)) + 30)), `${l.at(-1)} ${birim}`, { sinif: 'hk-t-m', boy: 15, agirlik: 800, hiza: 'end' })}`}`, { alt: ornek ? 'örnek: zamanla düşer' : alt });
}

// Oturup dinlen: oturan siluet ve süre
export function oturDinlen(pozSvg, dk = 5) {
  return S(`<g ${B(0)}>${kutu(18, 36, 150, 160, 18, 'hk-p')}${pozSvg('otur-kalk', 'a', 'hk-hc').replace('<svg ', '<svg x="22" y="54" width="142" height="95" ')}</g>
    <g ${B(0.3)}>${kutu(196, 24, 18, 11, 4, 'hk-p')}<circle class="hk-p" cx="232" cy="96" r="50"/><circle class="hk-z" cx="232" cy="96" r="40"/>${sayiYazi(232, 106, `${dk} dk`, { boy: 22 })}</g>
    ${yazi(232, 180, 'dinlen', { boy: 15, agirlik: 800 })}${yazi(93, 220, 'sırt dayalı, ayaklar yerde', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`);
}

// İki tansiyon ölçümü ve ortalaması (örnek değerler, nötr)
export function ikiOlcum() {
  const k = (x, a, d, vurgu, g) => `<g ${B(g)}>${kutu(x, 54, 82, 92, 14, 'hk-p')}${yazi(x + 41, 98, d, { sinif: vurgu ? 'hk-yazi' : 'hk-soluk', boy: sigdir(d, 18, 74), agirlik: 800 })}${yazi(x + 41, 124, a, { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}</g>`;
  return S(`${k(10, '1. ölçüm', '128/84', false, 0)}${k(112, '2. ölçüm', '124/82', false, 0.2)}${yazi(103, 106, '+', { sinif: 'hk-soluk', boy: 16, agirlik: 800 })}${ok(198, 100, 214, 100, 'hk-cs', 0.3)}
    <g ${B(0.4)}>${kutu(220, 46, 70, 108, 14, 'hk-u')}${yazi(255, 98, '126/', { boy: 17, agirlik: 800 })}${yazi(255, 118, '83', { boy: 17, agirlik: 800 })}${yazi(255, 140, 'ort.', { sinif: 'hk-yazi', boy: 13, agirlik: 650 })}</g>
    ${yazi(150, 196, '1 dakika arayla', { sinif: 'hk-soluk', boy: 14, agirlik: 700 })}`, { alt: 'örnek değerler' });
}

// Beklenen ve gerçek: ilk ay beklenenden yavaş giden çizgi
export function beklenenGercek() {
  return S(`<line class="hk-iz-c" x1="24" y1="196" x2="276" y2="196" stroke-width="2"/>
    <path class="hk-cs" d="M28 52 C80 82 150 126 210 160" fill="none" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>
    <path class="hk-dol hk-cv" style="--uz:320;--son:0" d="M28 52 C90 70 160 90 210 98" fill="none" stroke-width="5" stroke-linecap="round"/>
    ${yazi(218, 103, 'gerçek', { sinif: 'hk-t-v', boy: 14, agirlik: 800, hiza: 'start' })}${yazi(218, 165, 'beklenen', { sinif: 'hk-soluk', boy: 14, agirlik: 700, hiza: 'start' })}${yazi(150, 222, 'ilk 4 hafta', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}`);
}

// Tuz ve hamur su tutar: tuzluk + ekmek → su damlaları
export function suTutma() {
  return S(`<g ${B(0)}>${kutu(36, 82, 50, 74, 16, 'hk-metal')}<path class="hk-metal2" d="M40 86 q21 -34 42 0z"/><g class="hk-soluk-d"><circle cx="54" cy="68" r="3"/><circle cx="62" cy="62" r="3"/><circle cx="70" cy="68" r="3"/></g>${ik('ekmek', 116, 128, 1.3)}</g>
    ${ok(150, 116, 176, 116, 'hk-cs', 0.3)}<g ${B(0.5)}>${ik('damla', 214, 92, 1.3)}${ik('damla', 250, 124, 1.1)}${ik('damla', 210, 150, 1)}</g>
    ${yazi(90, 196, 'tuzlu, hamurlu gün', { sinif: 'hk-soluk', boy: 13, agirlik: 650 })}${yazi(232, 196, '+1–2 kg su', { sinif: 'hk-t-s', boy: 15, agirlik: 800 })}`);
}

// Beden asistanı giysi ölçüleri (bedenEkran.js giysiNasilAc): kart 1 nereden nereye, kart 2 sık hata ya da ipucu
// Kol boyu çiziminde sağ kol ayrı çizilir (dirsek hafif bükük ya da düz); mezura yolu sarı çizgi
function kolluGovde(cx, u, bukuk, s = 1) {
  const k = (v) => f1(v * s);
  const omuz = [cx + 28 * s, u + 44 * s], dirsek = bukuk ? [cx + 42 * s, u + 82 * s] : [cx + 32 * s, u + 82 * s], bilek = bukuk ? [cx + 36 * s, u + 120 * s] : [cx + 32 * s, u + 120 * s];
  const kol = `<path class="hk-c-ten" d="M${f1(omuz[0])} ${f1(omuz[1])} L${f1(dirsek[0])} ${f1(dirsek[1])} L${f1(bilek[0])} ${f1(bilek[1])}" fill="none" stroke-width="${k(12)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const govde = `<g class="hk-ten"><circle cx="${cx}" cy="${f1(u + 16 * s)}" r="${k(16)}"/><rect x="${f1(cx - 25 * s)}" y="${f1(u + 36 * s)}" width="${k(50)}" height="${k(74)}" rx="${k(18)}"/><rect x="${f1(cx - 37 * s)}" y="${f1(u + 40 * s)}" width="${k(12)}" height="${k(62)}" rx="${k(6)}"/>
    <rect x="${f1(cx - 22 * s)}" y="${f1(u + 102 * s)}" width="${k(19)}" height="${k(68)}" rx="${k(9)}"/><rect x="${f1(cx + 3 * s)}" y="${f1(u + 102 * s)}" width="${k(19)}" height="${k(68)}" rx="${k(9)}"/></g>`;
  return { svg: govde + kol, omuz, dirsek, bilek };
}
export function giysiCizim(id, n = 0) {
  const cx = 150, u = 30, s = 1.1, k = (v) => f1(v * s);
  const cizgi = (d, g = 0.3) => `<path ${B(g, 'hk-cv')} d="${d}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const uc = (x, y) => `<circle class="hk-v" cx="${f1(x)}" cy="${f1(y)}" r="6"/>`;
  if (id === 'omuzGenisligi' && n === 0) return S(`${siluet(cx, u, { s })}${cizgi(`M${f1(cx - 37 * s)} ${f1(u + 42 * s)} Q${cx} ${f1(u + 34 * s)} ${f1(cx + 37 * s)} ${f1(u + 42 * s)}`)}${uc(cx - 37 * s, u + 42 * s)}${uc(cx + 37 * s, u + 42 * s)}`, { alt: 'sırttan, omuz ucundan omuz ucuna' });
  if (id === 'omuzGenisligi') return S(`<path class="hk-s" d="M96 60 L66 84 L82 104 L100 94 V206 H200 V94 L218 104 L234 84 L204 60 L182 60 C178 76 122 76 118 60Z"/>${cizgi('M100 66 H200')}${uc(100, 66)}${uc(200, 66)}`, { alt: 'oturan gömleğin omuz dikişleri arası' });
  if (id === 'kolBoyu' && n === 0) {
    const g = kolluGovde(cx - 10, u - 6, true, 1.15);
    return S(`${g.svg}${cizgi(`M${f1(g.omuz[0])} ${f1(g.omuz[1])} L${f1(g.dirsek[0] + 8)} ${f1(g.dirsek[1])} L${f1(g.bilek[0] + 6)} ${f1(g.bilek[1])}`)}${uc(g.omuz[0], g.omuz[1])}${uc(g.bilek[0] + 6, g.bilek[1])}`, { alt: 'omuz ucu, dirsek, bilek' });
  }
  if (id === 'kolBoyu') {
    const a = kolluGovde(78, 22, false, 0.95), b = kolluGovde(204, 22, true, 0.95);
    return S(`<g ${B(0)}>${a.svg}${isaretCarpi(112, 210, 11)}</g><g ${B(0.3)}>${b.svg}${cizgi(`M${f1(b.omuz[0])} ${f1(b.omuz[1])} L${f1(b.dirsek[0] + 7)} ${f1(b.dirsek[1])} L${f1(b.bilek[0] + 6)} ${f1(b.bilek[1])}`, 0.5)}${isaretTik(238, 210, 11)}</g>`, { alt: '' });
  }
  if (id === 'disBacak' && n === 0) return S(`${siluet(cx, 14, { yan: true, s: 1.12 })}${cizgi(`M${f1(cx + 22)} ${f1(14 + 102 * 1.12)} V206`)}${uc(cx + 22, 14 + 102 * 1.12)}${uc(cx + 22, 206)}`, { alt: 'yandan, kemer hizasından yere' });
  return S(`${siluet(cx, 14, { s: 1.12 })}<g ${B(0.2)}><path class="hk-cs" d="M${cx - 44} ${f1(14 + 78 * 1.12)} H${cx + 44}" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>${isaretCarpi(cx + 66, 14 + 78 * 1.12, 10)}</g>
    ${cizgi(`M${cx - 44} ${f1(14 + 100 * 1.12)} H${cx + 44}`, 0.4)}<g ${B(0.4)}>${isaretTik(cx + 66, 14 + 100 * 1.12, 10)}</g>`, { alt: 'doğal bel değil, kemer hizası' });
}
// Haftanın özeti iki parça: 7 günün kalorisi ve ortalama çizgisi; tartı noktaları ve aşağı giden yön
export function ozetIkili() {
  const g = [0.62, 0.7, 0.55, 0.74, 0.6, 0.82, 0.66];
  const sol = `${kutu(14, 30, 130, 170, 18, 'hk-p')}${g.map((v, i) => kutu(28 + i * 15, 160 - v * 90, 10, v * 90, 4, 'hk-v')).join('')}<line class="hk-cs" x1="24" x2="134" y1="${f1(160 - 0.67 * 90)}" y2="${f1(160 - 0.67 * 90)}" stroke-width="2.5" stroke-dasharray="5 4"/>${yazi(79, 186, 'ortalama', { boy: 14, agirlik: 800 })}`;
  const nok = [[176, 86], [192, 78], [206, 98], [222, 92], [236, 112], [252, 108], [266, 126]];
  const sag = `<g ${B(0.3)}>${kutu(156, 30, 130, 170, 18, 'hk-p')}${nok.map(([x, y]) => `<circle class="hk-soluk-d" cx="${x}" cy="${y}" r="4"/>`).join('')}<path class="hk-cv" d="M172 80 C200 92 230 104 268 124" fill="none" stroke-width="4" stroke-linecap="round"/>${ok(240, 140, 266, 156, 'hk-cv')}${yazi(221, 186, 'yön', { boy: 14, agirlik: 800 })}</g>`;
  return S(sol + sag);
}

// Ölçüm hatası: mezuranın yakın görünümü; iki okuma 1 cm arayla
export function mezuraHata() {
  // 8b: ölçek kutunun içinde 18 px pay bırakır ("100" etiketi her yazı tipinde kutuda kalır)
  const x = (cm) => 36 + (cm - 96) * 57;
  return S(`${kutu(18, 92, 264, 56, 6, 'hk-v2')}${Array.from({ length: 41 }, (_, i) => { const cm = 96 + i / 10, b = i % 10 === 0, o = i % 5 === 0; return `<rect class="hk-on hk-on-v2" x="${f1(x(cm) - 1)}" y="92" width="2" height="${b ? 22 : o ? 15 : 9}"/>`; }).join('')}
    ${[96, 97, 98, 99, 100].map((cm) => yazi(f1(x(cm)), 140, cm, { sinif: ust('v2'), boy: 14, agirlik: 750 })).join('')}
    <g ${B(0.3)}><path class="hk-m" d="M${f1(x(97.6) - 8)} 74 h16 l-8 12z"/>${yazi(f1(x(97.6)), 66, 'bugün', { boy: 13, agirlik: 750 })}</g><g ${B(0.5)}><path class="hk-i" d="M${f1(x(98.6) - 8)} 58 h16 l-8 12z"/>${yazi(f1(x(98.6)), 50, 'geçen sefer', { boy: 13, agirlik: 750 })}</g>
    <path class="hk-cs" d="M${f1(x(97.6))} 164 V176 H${f1(x(98.6))} V164" fill="none" stroke-width="2.5"/>${yazi(f1(x(98.1)), 198, '1 cm', { boy: 16, agirlik: 800 })}`, { alt: 'mezura gevşek ya da yamuk olunca' });
}

// Health Sync ekranı: kaynak ve hedef seçimi (iki blok, seçili değerler işaretli)
export function kaynakHedef(kaynak = 'Huawei Health', hedef = 'Health Connect') {
  const X0 = 82, W = 136;
  const blok = (y, et, d, g) => `<g ${B(g)}>${yazi(X0, y, et, { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'start' })}${kutu(X0, y + 8, W, 34, 9, 'hk-p')}${isaretTik(X0 + 16, y + 25, 8)}${yazi(X0 + 30, y + 30, d, { boy: sigdir(d, 13, W - 36), agirlik: 750, hiza: 'start' })}</g>`;
  return S(`<rect class="hk-tel" x="66" y="10" width="168" height="220" rx="24"/><rect class="hk-z" x="74" y="22" width="152" height="200" rx="14"/>${kutu(136, 14, 28, 5, 2.5, 'hk-u')}
    ${kutu(X0, 34, 14, 14, 4, 'hk-v2')}${yazi(X0 + 20, 46, 'Health Sync', { boy: 14, agirlik: 800, hiza: 'start' })}${blok(78, 'Kaynak', kaynak, 0.2)}${ok(150, 128, 150, 142, 'hk-cs', 0.35)}${blok(162, 'Hedef', hedef, 0.5)}`);
}

// Formülün parçaları: ölçüler çip olarak (vurgulanan bu bölge), altta sonuç; ust0: kimin formülü
export function formulParca(parcalar, vurgu, { sonuc = 'vücut yağı %', ust0 = '' } = {}) {
  const w = parcalar.map((p) => Math.max(58, gen(p, 15) + 22)), ara = 22, top = w.reduce((a, b) => a + b, 0) + ara * (parcalar.length - 1);
  const s = Math.min(1, 280 / top);
  let x = 150 - (top * s) / 2;
  const cip = parcalar.map((p, i) => { const ww = w[i] * s, v = p === vurgu; const g = `<g ${B(i * 0.12)}>${kutu(x, 84, ww, 40, 20, v ? 'hk-v' : 'hk-p')}${yazi(f1(x + ww / 2), 109, p, { sinif: v ? ust('v') : 'hk-yazi', boy: sigdir(p, 15, ww - 10), agirlik: v ? 800 : 700 })}</g>${i < parcalar.length - 1 ? yazi(f1(x + ww + (ara * s) / 2), 110, '+', { sinif: 'hk-soluk', boy: 16, agirlik: 800 }) : ''}`; x += ww + ara * s; return g; }).join('');
  return S(`${ust0 ? yazi(150, 60, ust0, { sinif: 'hk-soluk', boy: 14, agirlik: 700 }) : ''}${cip}${ok(150, 136, 150, 160, 'hk-cs', 0.5)}
    <g ${B(0.6)}>${kutu(80, 168, 140, 40, 14, 'hk-i')}${yazi(150, 193, sonuc, { sinif: ust('i'), boy: 15, agirlik: 800 })}</g>`, { alt: '' });
}

// Bölge ölçüsünün değişimi: kişinin kayıtları (cm); yoksa örnek ve nötr. duz: genelde değişmeyen ölçü
export function olcuDegisim(degerler, { duz = false } = {}) {
  const ornek = !degerler || degerler.length < 2;
  const l = ornek ? (duz ? [17, 17, 17, 17, 17] : [42, 41.6, 41.2, 40.9, 40.4]) : degerler.slice(-8);
  const lo = Math.min(...l) - 1, hi = Math.max(...l) + 1;
  const x = (i) => 40 + (i / (l.length - 1)) * 220, y = (v) => 62 + ((hi - v) / (hi - lo)) * 110;
  const d = l.map((v, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${f1(y(v))}`).join(' ');
  const r = ornek ? 'hk-cs' : 'hk-cv', n = ornek ? 'hk-u' : 'hk-v';
  return S(`<line class="hk-iz-c" x1="24" y1="196" x2="276" y2="196" stroke-width="2"/><path class="hk-dol ${r}" style="--uz:340;--son:0" d="${d}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${l.map((v, i) => `<circle class="${n}" cx="${f1(x(i))}" cy="${f1(y(v))}" r="5.5"/>`).join('')}
    ${ornek ? '' : `${yazi(40, f1(y(l[0]) - 16), `${ondalikYaz(l[0])} cm`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}${yazi(260, f1(Math.min(222, y(l.at(-1)) + 28)), `${ondalikYaz(l.at(-1))} cm`, { sinif: 'hk-t-v', boy: 15, agirlik: 800, hiza: 'end' })}`}`,
    { alt: ornek ? (duz ? 'örnek: genelde değişmez' : 'örnek: zamanla incelir') : 'senin ölçülerin' });
}

// İç bacak boyu (beden asistanı): 0 doğru yer (kitap ve dik çizgi), 1 duruş (duvar, çıplak ayak), 2 sık hata (ayakkabı), 3 neden (jean boyu L)
export function icBacakCizim(n = 0) {
  const cx = 150, u = 16, s = 1.1;
  const cizgi = (d, g = 0.3) => `<path ${B(g, 'hk-cv')} d="${d}" fill="none" stroke-width="5" stroke-linecap="round"/>`;
  const uc = (x, y) => `<circle class="hk-v" cx="${f1(x)}" cy="${f1(y)}" r="6"/>`;
  const kasik = u + 102 * s, yer = u + 170 * s;
  const kitap = `${kutu(cx - 22, kasik - 10, 44, 10, 2, 'hk-k')}`;
  if (n === 0) return S(`${siluet(cx, u, { s })}${kitap}${cizgi(`M${cx} ${f1(kasik)} V${f1(yer)}`)}${uc(cx, kasik)}${uc(cx, yer)}<rect class="hk-iz-d" x="40" y="${f1(yer + 2)}" width="220" height="3"/>`, { alt: 'kitabın üst kenarından yere, dik' });
  if (n === 1) return S(`${kutu(70, 10, 18, yer - 6, 3, 'hk-p')}<rect class="hk-iz-d" x="40" y="${f1(yer + 2)}" width="220" height="3"/>${siluet(cx, u, { s })}<g class="hk-ten"><ellipse cx="${cx - 16}" cy="${f1(yer - 1)}" rx="13" ry="5"/><ellipse cx="${cx + 16}" cy="${f1(yer - 1)}" rx="13" ry="5"/></g>${yazi(64, 120, 'duvar', { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'end' })}`, { alt: 'çıplak ayak, sırt duvara' });
  if (n === 2) {
    const k = (x, ayakkabi, g) => `<g ${B(g)}>${siluet(x, u + 6, { s: 0.92 })}${ayakkabi ? `<g>${kutu(x - 25, u + 6 + 170 * 0.92 - 9, 24, 13, 5, 'hk-k')}${kutu(x + 1, u + 6 + 170 * 0.92 - 9, 24, 13, 5, 'hk-k')}</g>` : ''}</g>`;
    return S(`${k(84, true, 0)}${isaretCarpi(130, 40, 11)}${k(216, false, 0.3)}${isaretTik(262, 40, 11)}<rect class="hk-iz-d" x="24" y="${f1(u + 6 + 172 * 0.92 + 4)}" width="252" height="3"/>`, { alt: 'ayakkabıyla değil, çıplak ayakla' });
  }
  return S(`<path class="hk-s" d="M104 30 H196 L204 206 H162 L150 92 L138 206 H96Z"/><rect class="hk-sd" x="104" y="30" width="92" height="14" rx="3"/>
    ${cizgi('M150 96 L162 200', 0.3)}${uc(150, 96)}${uc(162, 200)}<rect class="hk-iz-d" x="40" y="208" width="220" height="3"/>
    <g ${B(0.5)}>${kutu(214, 120, 64, 34, 17, 'hk-v')}${yazi(246, 143, 'boy L', { sinif: ust('v'), boy: 15, agirlik: 800 })}</g>`, { alt: 'jeanin boyu (L) bu ölçüden' });
}

// Beden önerisinin güveni üç etkene bakar: [[ad, değer, iyi mi]]; iyi olan yeşil tik, olmayan sarı ünlem
export function guvenUclu(etkenler) {
  return S(etkenler.slice(0, 3).map(([a, d, iyi], i) => { const y = 30 + i * 62;
    const isaret = iyi ? isaretTik(54, y + 26, 13) : `<circle class="hk-uy" cx="54" cy="${y + 26}" r="13"/><rect class="hk-cz-d" x="52" y="${y + 17}" width="4" height="11" rx="2"/><circle class="hk-cz-d" cx="54" cy="${y + 33}" r="2.4"/>`;
    return `<g ${B(i * 0.2)}>${kutu(24, y, 252, 52, 16, 'hk-p')}${isaret}${yazi(80, y + 32, a, { boy: 15, agirlik: 700, hiza: 'start' })}${yazi(260, y + 32, d, { sinif: iyi ? 'hk-t-i' : 'hk-t-v', boy: sigdir(d, 15, 110), agirlik: 800, hiza: 'end' })}</g>`; }).join(''), { alt: 'üçü de yeşilse güven yüksek' });
}

// Tablonun kaynağı: tarayıcı penceresinde site adı, beden tablosu ve tarih çipi
export function kaynakKarti(site, tarih) {
  return S(`${kutu(30, 24, 240, 170, 16, 'hk-p')}${kutu(30, 24, 240, 34, 16, 'hk-tel')}<rect class="hk-tel" x="30" y="44" width="240" height="14"/>
    ${[0, 1, 2].map((i) => `<circle class="${['hk-m', 'hk-uy', 'hk-i'][i]}" cx="${46 + i * 14}" cy="41" r="4.5"/>`).join('')}${kutu(96, 32, 162, 18, 9, 'hk-z')}${yazi(106, 46, site, { sinif: 'hk-yazi', boy: sigdir(site, 13, 144), agirlik: 700, hiza: 'start' })}
    ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => kutu(46 + c * 70, 70 + r * 24, 64, 18, 4, r === 0 ? 'hk-u' : 'hk-z')).join('')).join('')}
    <g ${B(0.4)}>${kutu(150, 172, 112, 34, 17, 'hk-v')}${yazi(206, 194, tarih, { sinif: ust('v'), boy: sigdir(tarih, 14, 100), agirlik: 800 })}</g>`, { alt: '' });
}

// Tablo yanlışsa: ürün sayfası ve Kiloa'daki tablo yan yana, farklı hücre işaretli, kalemle düzelt
export function tabloKarsilastir() {
  const tablo = (x, ad, fark, g) => `<g ${B(g)}>${yazi(x + 60, 46, ad, { sinif: 'hk-soluk', boy: 13, agirlik: 700 })}${kutu(x, 56, 120, 132, 12, 'hk-p')}
    ${[0, 1, 2, 3].map((r) => [0, 1].map((c) => kutu(x + 10 + c * 52, 66 + r * 28, 48, 22, 5, fark && r === 2 && c === 1 ? 'hk-uy' : r === 0 ? 'hk-u' : 'hk-z')).join('')).join('')}</g>`;
  return S(`${tablo(16, 'ürün sayfası', false, 0)}${tablo(164, 'Kiloa', true, 0.3)}${ok(140, 122, 160, 122, 'hk-cs', 0.2)}
    <g ${B(0.6)} transform="translate(258 160)">${IK.kalem}</g>`, { alt: 'farklıysa kendi değerini yaz' });
}

// Açlık ölçeği 1–10 (Öğünler'deki kaydırıcıyla aynı adlar): 8 ve üstü "çok aç" bölgesi vurgulu
export function aclikOlcegi(esik = 8) {
  const x = (n) => 22 + (n - 1) * 26;
  const renk = (n) => (n >= esik ? 'hk-m' : n >= 5 ? 'hk-uy' : 'hk-i');
  return S(`${Array.from({ length: 10 }, (_, i) => { const n = i + 1; return `<g ${B(i * 0.04)}>${kutu(x(n), n >= esik ? 92 : 100, 22, n >= esik ? 52 : 36, 6, renk(n))}${yazi(x(n) + 11, 168, n, { sinif: n >= esik ? 'hk-yazi' : 'hk-soluk', boy: 13, agirlik: n >= esik ? 800 : 650 })}</g>`; }).join('')}
    ${yazi(22, 74, 'tok', { sinif: 'hk-t-i', boy: 14, agirlik: 800, hiza: 'start' })}<g ${B(0.5)}><path class="hk-cm" d="M${x(esik)} 80 H${x(10) + 22}" stroke-width="3" stroke-linecap="round"/>${yazi(x(10) + 22, 70, 'çok aç', { sinif: 'hk-t-m', boy: 14, agirlik: 800, hiza: 'end' })}</g>`, { alt: 'çok acıkmadan ara öğün planla' });
}

// Eğer–o zaman planı (Koç ekranındaki planlar): tetik ve yapılacak iki satır, ok
export function egerO(eger = 'Acıkırsam', o = 'önce su içerim') {
  const sat = (y, et, d, r, g) => `<g ${B(g)}>${kutu(30, y, 240, 56, 16, 'hk-p')}${kutu(42, y + 14, 82, 28, 14, RENK[r])}${yazi(83, y + 33, et, { sinif: ust(r), boy: 14, agirlik: 800 })}${yazi(136, y + 34, d, { boy: sigdir(d, 15, 128), agirlik: 750, hiza: 'start' })}</g>`;
  return S(`${sat(48, 'Eğer', eger, 'v2', 0)}${ok(150, 110, 150, 126, 'hk-cs', 0.3)}${sat(132, 'O zaman', o, 'i', 0.5)}`, { alt: 'önceden verilen karar' });
}