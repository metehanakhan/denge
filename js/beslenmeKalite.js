// Diyetisyen denetimi, yenilikler (17 Aralık, docs/DIYETISYEN_DENETIMI.md): beslenme kalitesi.
//   1. Tabak modeli: ana öğünde yarım tabak sebze, çeyrek protein, çeyrek tahıl (DSÖ / TÜBER 2022 "Türkiye Beslenme Rehberi"
//      tabak modeli; Harvard Healthy Eating Plate). Öğün başına tek satır geri bildirim ve haftalık ortalama.
//   2. Protein dağılımı: proteinin öğünlere yayılması (Mamerow MM ve ark. J Nutr 2014;144:876; Paddon-Jones D, Rasmussen BB.
//      Curr Opin Clin Nutr Metab Care 2009: öğün başına 25–30 g kas protein sentezini en iyi uyarır). Öğün payı planın öğün
//      dağılımından (calc.js ogunDagilimi).
//   3. Besin çeşitliliği: dokuz grup, son 7 gün (FAO 2021 Minimum Dietary Diversity yaklaşımı, sadeleştirilmiş). Balık haftada
//      iki kez ve baklagil haftada en az iki gün (TÜBER 2022; AHA 2021).
// Saf işlevler; arayüz parçaları aynı dosyada (yalnız İlerleme ve Öğünler kullanır). Kayıt modunda da çalışır: dengeli tabak
// hamilelikte de önerilir; "hedef" dili kullanılmaz.
import { store, anahtar, gunEkle, gunOku } from './store.js';
import { plan, ogunDagilimi, kalemSebzePorsiyon, gunToplam, sebzeMeyve, SAYAC } from './calc.js';
import { FOODS } from './foods.js';
import { anlatDugmesi, esc, sayi, ondalik } from './ui.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const kucuk = (x) => String(x || '').toLocaleLowerCase('tr');
export const ANA_OGUNLER = ['kahvalti', 'ogle', 'aksam'];
export const KALITE = {
  sebzeOgun: { kahvalti: 1, ogle: 1.5, aksam: 1.5 }, // porsiyon (80 g): ana öğünde ~120 g ≈ yarım tabak
  proteinEsik: 0.6, // öğün payının %60'ının altı "az"
  tahilFazla: 0.5, // öğün kalorisinin yarısından çoğu tahıl ve nişastadan
  enAzGun: 3,
  sebzeGun: 5,
  balikHafta: 2,
  baklagilHafta: 2,
};
const TAHIL = /pilav|makarna|bulgur|ekmek|simit|pide|lavaş|lavas|patates|erişte|yulaf|gevrek|börek|poğaça|pogaca|mantı|lahmacun|kuskus|tost|sandviç|dürüm|pizza/;
const BAKLAGIL = /mercimek|nohut|fasulye|barbunya|bakla|börülce|humus|falafel|ezogelin/;
const SUT = /yoğurt|yogurt|peynir|ayran|kefir|süt|lor|cacık|kaşar|labne/;
const BALIK = /balık|balik|somon|levrek|hamsi|çipura|cupra|ton |ton$|uskumru|sardalya|alabalık|palamut|karides|lüfer|istavrit/;
const YUMURTA = /yumurta|omlet|menemen|sahanda/;
const KURUYEMIS = /ceviz|badem|fındık|fistik|fıstık|kaju|çekirdek|tahin|keten|chia/;
const ATISTIRMA = /cips|kraker|bisküvi|gofret|kek|çikolata/;

export const GRUPLAR = [
  { id: 'sebze', ad: 'Sebze' }, { id: 'meyve', ad: 'Meyve' }, { id: 'tahil', ad: 'Tahıl' }, { id: 'baklagil', ad: 'Baklagil' },
  { id: 'sut', ad: 'Süt ürünü' }, { id: 'et', ad: 'Et ve tavuk' }, { id: 'balik', ad: 'Balık' }, { id: 'yumurta', ad: 'Yumurta' },
  { id: 'kuruyemis', ad: 'Kuruyemiş' },
];

// Kalemin besin grupları (bir kalem birden çok grupta olabilir: etli nohut = et + baklagil)
export function kalemGruplari(e) {
  const b = e?.fid ? besinBy.get(e.fid) : null;
  const ad = kucuk(`${e?.ad || ''} ${b?.ad || ''}`);
  const kat = b?.kat || '';
  const g = new Set();
  if (kalemSebzePorsiyon(e) > 0) g.add(kat === 'Meyve' ? 'meyve' : 'sebze');
  else if (kat === 'Meyve') g.add('meyve');
  if (kat === 'Ekmek & Tahıl' || TAHIL.test(ad)) g.add('tahil');
  if (kat === 'Baklagil' || BAKLAGIL.test(ad)) g.add('baklagil');
  if (kat === 'Süt Ürünleri' || SUT.test(ad)) g.add('sut');
  if (BALIK.test(ad)) g.add('balik');
  else if (kat === 'Et, Tavuk & Balık' || /tavuk|köfte|kofte|kıyma|kiyma|biftek|kuzu|dana|et |etli|kebap|döner|hindi/.test(ad)) g.add('et');
  if (YUMURTA.test(ad)) g.add('yumurta');
  if ((kat === 'Kuruyemiş & Atıştırmalık' || KURUYEMIS.test(ad)) && KURUYEMIS.test(ad) && !ATISTIRMA.test(ad)) g.add('kuruyemis');
  return g;
}
const tahilMi = (e) => { const b = e?.fid ? besinBy.get(e.fid) : null; return b?.kat === 'Ekmek & Tahıl' || TAHIL.test(kucuk(`${e?.ad || ''} ${b?.ad || ''}`)); };

// Öğün başına protein payı (g): planın proteini × öğün dağılımı
export function ogunProteinPayi(ogun, pl = plan(), p = store.get().profil) {
  const d = ogunDagilimi(p);
  return (pl.protein * (d[ogun] ?? 25)) / 100;
}

// Tabak: { sebze, protein, tahil } doluluk 0–1, tahilPay (kcal oranı), oneri { kod, metin }. Ara öğün ve boş öğün: null.
export function tabakDurumu(liste, ogun, pPay) {
  if (!ANA_OGUNLER.includes(ogun) || !liste?.length) return null;
  const k = liste.reduce((t, e) => t + (e.k || 0), 0);
  if (k < 80) return null; // yalnız çay, kahve ya da tek meyve: tabak değil
  const p = liste.reduce((t, e) => t + (e.p || 0), 0);
  const sebzeP = liste.reduce((t, e) => t + kalemSebzePorsiyon(e), 0);
  const tahilK = liste.filter(tahilMi).reduce((t, e) => t + (e.k || 0), 0);
  const tahilG = liste.filter(tahilMi).reduce((t, e) => t + (e.g || 0), 0);
  const tahilPay = k > 0 ? tahilK / k : 0;
  const sebze = Math.min(1, sebzeP / KALITE.sebzeOgun[ogun]);
  const protein = pPay > 0 ? Math.min(1, p / pPay) : 1;
  const tahil = Math.min(1, tahilPay / 0.3);
  const oneri = sebze < 0.5 ? { kod: 'sebze', metin: ogun === 'kahvalti' ? 'Domates, salatalık ya da yeşillik ekle' : 'Yarısı sebze olsun' } /* 1.20 kelime bütçesi: yanında tabak simgesi var */
    : protein < KALITE.proteinEsik ? { kod: 'protein', metin: ogun === 'kahvalti' ? 'Yumurta, peynir ya da yoğurt ekle' : 'Avuç içi protein ekle' }
      : tahilPay > KALITE.tahilFazla ? { kod: 'tahil', metin: 'Ekmek ve pilavı çeyreğe indir' }
        : { kod: 'dengeli', metin: 'Dengeli tabak' };
  return { sebze, protein, tahil, tahilPay, p, sebzeP, sebzeG: sebzeP * SAYAC.sebzePorsiyonG, tahilG, oneri };
}

// Son 7 günün sayılan günleri: bugün yalnız tamamlandıysa, tahmini günler hariç (ilerlemeSekme proteinOrtalamasi ile aynı kural)
export function sayilanGunler(s = store.get(), bugun = anahtar()) {
  return Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)).filter((a) => (a !== bugun || s.gunler?.[a]?.tamam) && gunToplam(a).kayit > 0 && !s.gunler?.[a]?.tahmini);
}

// gunListesi verilirse (rapor: dönemin sayılan günleri) son 7 gün yerine o günler kullanılır; grupGun yine gün sayısıdır
export function beslenmeKalitesi(s = store.get(), bugun = anahtar(), pl = plan(s.profil), gunListesi = null) {
  const gunler = gunListesi || sayilanGunler(s, bugun);
  const yeterli = gunler.length >= KALITE.enAzGun;
  const ogunP = {}, tabaklar = [];
  for (const o of [...ANA_OGUNLER, 'ara']) {
    const l = gunler.map((a) => gunOku(a)?.ogun?.[o] || []).filter((x) => x.length);
    ogunP[o] = { ort: l.length ? l.reduce((t, x) => t + x.reduce((u, e) => u + (e.p || 0), 0), 0) / l.length : null, gun: l.length, pay: ogunProteinPayi(o, pl, s.profil) };
    if (ANA_OGUNLER.includes(o)) for (const x of l) { const tb = tabakDurumu(x, o, ogunP[o].pay); if (tb) tabaklar.push(tb); }
  }
  const ort = (f) => (gunler.length ? gunler.reduce((t, a) => t + f(a), 0) / gunler.length : null);
  const grupGun = Object.fromEntries(GRUPLAR.map((g) => [g.id, 0]));
  for (const a of gunler) {
    const bugunku = new Set();
    for (const l of Object.values(gunOku(a)?.ogun || {})) for (const e of l || []) for (const g of kalemGruplari(e)) bugunku.add(g);
    for (const g of bugunku) grupGun[g]++;
  }
  const tOrt = (f) => tabaklar.reduce((t, x) => t + x[f], 0) / tabaklar.length;
  const ortTabak = tabaklar.length ? { sebze: tOrt('sebze'), protein: tOrt('protein'), tahil: tOrt('tahil'), tahilPay: tOrt('tahilPay'), sebzeG: tOrt('sebzeG'), p: tOrt('p'), tahilG: tOrt('tahilG') } : null;
  return {
    gun: gunler.length, yeterli, ogunP, tabak: ortTabak, tabakSay: tabaklar.length, dengeli: tabaklar.filter((x) => x.oneri.kod === 'dengeli').length,
    eksik: tabaklar.reduce((t, x) => { if (x.oneri.kod !== 'dengeli') t[x.oneri.kod] = (t[x.oneri.kod] || 0) + 1; return t; }, {}),
    lif: ort((a) => gunToplam(a).l), lifHedef: pl.lif, sebze: ort((a) => sebzeMeyve(a).toplam), grupGun,
    grupSay: Object.values(grupGun).filter((x) => x > 0).length,
  };
}

// Tek cümlelik öneriler (öncelik sırasıyla en önemlisi)
// Metin standardı (17 Aralık): kart başına tek kısa koç cümlesi, 12 kelimenin altında; açıklama Mebran'da.
export function tabakOnerisi(q) {
  if (!q.yeterli) return null;
  if (q.sebze != null && q.sebze < 3) return `Günde ${ondalik(q.sebze)} porsiyon sebze; her öğüne bir kâse salata ekle.`;
  if (q.lif != null && q.lif < q.lifHedef * 0.8) return `Lif ${sayi(q.lif)} g; tam tahıl ve baklagil ekle.`;
  if (q.tabakSay && q.dengeli / q.tabakSay < 0.7) {
    const en = Object.entries(q.eksik || {}).sort((a, b) => b[1] - a[1])[0]?.[0];
    const ne = { sebze: 'tabağın yarısı sebze olsun', protein: 'her öğüne avuç içi protein ekle', tahil: 'ekmek ve pilavı çeyreğe indir' }[en];
    // Dengeli öğün sayısı kartın başlığında; cümle yalnız yapılacak olanı söyler
    return ne ? `${ne[0].toLocaleUpperCase('tr')}${ne.slice(1)}.` : `${q.tabakSay} öğünden ${q.dengeli} tanesi dengeli.`;
  }
  return 'Tabağın dengeli; böyle devam.';
}
export function cesitlilikOnerisi(q) {
  if (!q.yeterli) return null;
  if (q.grupGun.balik < KALITE.balikHafta) return `Bu hafta ${q.grupGun.balik ? `${q.grupGun.balik} gün` : 'hiç'} balık; haftada ${KALITE.balikHafta} kez iyi gelir.`;
  if (q.grupGun.baklagil < KALITE.baklagilHafta) return 'Haftada iki gün baklagil: mercimek, nohut, fasulye.';
  const eksik = GRUPLAR.filter((g) => !q.grupGun[g.id]);
  if (eksik.length) return `Bu hafta eksik: ${eksik.map((g) => g.ad.toLocaleLowerCase('tr')).join(', ')}.`;
  return 'Dokuz grubun hepsinden yedin; çok iyi.';
}
export function proteinDagilimOnerisi(q) {
  if (!q.yeterli) return null;
  const zayif = ANA_OGUNLER.map((o) => ({ o, ...q.ogunP[o] })).filter((x) => x.ort != null && x.gun >= 2).sort((a, b) => a.ort / a.pay - b.ort / b.pay)[0];
  if (!zayif || zayif.ort / zayif.pay >= KALITE.proteinEsik) return 'Protein öğünlerine iyi yayılmış.';
  const ad = { kahvalti: 'Kahvaltıda', ogle: 'Öğlede', aksam: 'Akşamda' }[zayif.o];
  const ek = zayif.o === 'kahvalti' ? 'yumurta ya da yoğurt' : 'yoğurt, tavuk ya da baklagil';
  return `${ad} protein ${sayi(zayif.ort)} g; ${ek} ekle.`;
}

// ---------- Arayüz ----------
// Tabak çizimi: sağ yarı sebze, sol alt çeyrek protein, sol üst çeyrek tahıl. Her dilim merkezden doluluğu kadar dolar.
const dilim = (cx, cy, r, a0, a1) => {
  const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)].map((x) => x.toFixed(2)).join(' ');
  return `M${cx} ${cy}L${p(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}Z`;
};
export function tabakSvg(t, boyut = 96, { etiket = '' } = {}) {
  const c = boyut / 2, R = c - 3, r0 = R * 0.22;
  const r = (x) => r0 + (R - r0) * Math.max(0, Math.min(1, x || 0));
  const D = [['sebze', -Math.PI / 2, Math.PI / 2], ['protein', Math.PI / 2, Math.PI], ['tahil', Math.PI, Math.PI * 1.5]];
  return `<svg class="tabak-svg" width="${boyut}" height="${boyut}" viewBox="0 0 ${boyut} ${boyut}" ${etiket ? `role="img" aria-label="${esc(etiket)}"` : 'aria-hidden="true"'}>
    <circle class="tb-kenar" cx="${c}" cy="${c}" r="${R + 2}"/>
    ${D.map(([id, a0, a1]) => `<path class="tb-iz tb-${id}" d="${dilim(c, c, R, a0 + 0.035, a1 - 0.035)}"/><path class="tb-dolu tb-${id}" d="${dilim(c, c, r(t?.[id]), a0 + 0.035, a1 - 0.035)}"/>`).join('')}
  </svg>`;
}

// Öğünler: ana öğün kartında tek satır (küçük tabak + öneri)
export function tabakSatiri(liste, ogun, pl = plan()) {
  const t = tabakDurumu(liste, ogun, ogunProteinPayi(ogun, pl));
  if (!t) return '';
  return `<div class="tabak-satir${t.oneri.kod === 'dengeli' ? ' dengeli' : ''}" data-tabak="${t.oneri.kod}">${tabakSvg(t, 22)}<span class="esnek">${esc(t.oneri.metin)}</span></div>`;
}

const yuzde = (x) => `${Math.round(Math.max(0, Math.min(1, x)) * 100)}`;

// ---------- "Tabağın dengesi": çizilmiş bölmeli tabak ve veri katmanı ----------
// Görsel (img/tabak-modeli.webp, tools/tabak-cizim.py a): kendi çizimimiz, bölmeli beyaz tabak; sağ yarı salata, sol üst
// bulgur, sol alt ızgara tavuk; yemekler birbirine ve duvara değmez. Duvarlar halka bölümlerinin açısında (-90/90, 180).
// Kadraj 100 × 100'de tabak merkezi (50, 50), yarıçapı 41,67. TABAK_YEMEK çokgenleri çizim betiğinin çıktısı.
// Eksik bölüm: aynı görselin soluk kopyası (gri tonlu, biraz koyu) yalnız o yemeğin üstünde, yemeğin kendi
// kenarından çizilmiş yumuşak maskeyle. İlerleme: tabak kenarının dışında ince halka, her bölüm doluluğu kadar.
// Yetersiz: sebze ve tahıl yarıdan az, protein öğün payının %60'ından az (tabakDurumu ile aynı eşikler).
export const TABAK_FOTO = { src: 'img/tabak-modeli.webp', boyut: 540 };
export const TABAK_BOLUM = [
  { id: 'sebze', ad: 'Sebze', a0: -90, a1: 90, esik: 0.5 },
  { id: 'protein', ad: 'Protein', a0: 90, a1: 180, esik: KALITE.proteinEsik },
  { id: 'tahil', ad: 'Tahıl', a0: 180, a1: 270, esik: 0.5 },
];
// Fotoğraftaki yemek kenarları, tabak yarıçapı biriminde (u sağa, v aşağı; merkez 0, 0)
export const TABAK_YEMEK = {
  sebze: [[0.23, -0.68], [0.14, -0.61], [0.13, -0.43], [0.11, -0.38], [0.13, -0.26], [0.2, -0.11], [0.16, 0.05], [0.2, 0.07], [0.1, 0.19], [0.17, 0.26], [0.23, 0.25], [0.24, 0.28], [0.12, 0.4], [0.16, 0.48], [0.12, 0.5], [0.12, 0.59], [0.24, 0.67], [0.36, 0.68], [0.48, 0.61], [0.5, 0.45], [0.54, 0.48], [0.6, 0.47], [0.63, 0.36], [0.57, 0.26], [0.7, 0.2], [0.77, 0.0], [0.66, -0.05], [0.66, -0.1], [0.75, -0.19], [0.66, -0.42], [0.56, -0.4], [0.56, -0.48], [0.52, -0.52], [0.47, -0.52], [0.4, -0.56], [0.33, -0.55], [0.31, -0.63], [0.27, -0.68]],
  protein: [[-0.48, 0.14], [-0.65, 0.24], [-0.71, 0.34], [-0.64, 0.44], [-0.59, 0.44], [-0.59, 0.51], [-0.56, 0.55], [-0.47, 0.56], [-0.46, 0.64], [-0.33, 0.67], [-0.14, 0.56], [-0.08, 0.47], [-0.08, 0.38], [-0.21, 0.37], [-0.2, 0.27], [-0.33, 0.25], [-0.34, 0.15]],
  tahil: [[-0.07, -0.69], [-0.12, -0.71], [-0.13, -0.67], [-0.19, -0.71], [-0.32, -0.71], [-0.54, -0.57], [-0.58, -0.45], [-0.58, -0.49], [-0.63, -0.5], [-0.65, -0.41], [-0.64, -0.36], [-0.72, -0.32], [-0.68, -0.21], [-0.69, -0.09], [-0.65, -0.12], [-0.52, -0.09], [-0.51, -0.12], [-0.46, -0.08], [-0.37, -0.11], [-0.36, -0.07], [-0.33, -0.07], [-0.27, -0.11], [-0.22, -0.09], [-0.13, -0.18], [-0.09, -0.18], [-0.08, -0.22], [-0.14, -0.23], [-0.08, -0.27], [-0.12, -0.65], [-0.07, -0.66]],
};
const TR = 41.67;
const yemekYolu = (id) => `M${TABAK_YEMEK[id].map(([u, v]) => `${(50 + TR * u).toFixed(1)} ${(50 + TR * v).toFixed(1)}`).join('L')}Z`;
// Soluk kopyanın maskesi: eksik yemeklerin yolu, kenarı bulanık (CSS mask-image, SVG veri adresi)
export function tabakMaskesi(idler) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.8"/></filter><g fill="#fff" filter="url(#b)">${idler.map((id) => `<path d="${yemekYolu(id)}"/>`).join('')}</g></svg>`;
  return `url(&quot;data:image/svg+xml,${encodeURIComponent(svg)}&quot;)`;
}
const nokta = (r, a) => { const t = (a * Math.PI) / 180; return `${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`; };
const yay = (r, a0, a1) => `M${nokta(r, a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${nokta(r, a1)}`;
// Dış halka (tabağın arkasında, kenarın hemen dışında)
export function tabakHalkasi(t) {
  const R = 48.2, BOS = 3.2;
  return `<svg class="tbk-halka" viewBox="0 0 100 100" aria-hidden="true">
    ${TABAK_BOLUM.map((b) => {
      const d = Math.max(0, Math.min(1, t?.[b.id] || 0)), a0 = b.a0 + BOS, a1 = b.a1 - BOS;
      return `<g class="tbk-b tbk-${b.id}${t && d < b.esik ? ' eksik' : ''}"><path class="tbk-iz" d="${yay(R, a0, a1)}"/>${t && d > 0.01 ? `<path class="tbk-dolum" d="${yay(R, a0, a0 + (a1 - a0) * d)}"/>` : ''}</g>`;
    }).join('')}
  </svg>`;
}
const fotoKatmani = (t, alt) => {
  const eksikler = t ? TABAK_BOLUM.filter((b) => Math.max(0, Math.min(1, t[b.id] || 0)) < b.esik).map((b) => b.id) : [];
  const img = (sinif, ek = '') => `<img class="tbk-img ${sinif}" src="${TABAK_FOTO.src}" width="${TABAK_FOTO.boyut}" height="${TABAK_FOTO.boyut}" loading="lazy" decoding="async"${ek}>`;
  return `<div class="tbk-foto">${tabakHalkasi(t)}${img('tbk-taban', ` alt="${esc(alt)}"`)}${eksikler.length ? img('tbk-soluk', ` alt="" aria-hidden="true" style="-webkit-mask-image:${tabakMaskesi(eksikler)};mask-image:${tabakMaskesi(eksikler)}"`) : ''}</div>`;
};
const bolumEtiketi = (b, t) => {
  const d = Math.max(0, Math.min(1, t[b.id] || 0));
  const gr = b.id === 'sebze' ? `${sayi(t.sebzeG || 0)} g` : b.id === 'protein' ? `${sayi(t.p || 0)} g` : `${sayi(t.tahilG || 0)} g`;
  const fazla = b.id === 'tahil' && t.tahilPay > KALITE.tahilFazla;
  return `<div class="tbk-etiket tbk-${b.id}${d < b.esik ? ' eksik' : ''}"><span class="tbk-ad">${b.ad}</span><b>%${yuzde(d)}</b><small${fazla ? ' class="tbk-fazla"' : ''}>${fazla ? 'fazla' : gr}</small></div>`;
};
const tabakBasligi = () => `<div class="kart-bas"><h2>Tabağın dengesi</h2>${anlatDugmesi('tabak', 'Tabağın dengesi')}</div>`;
// İlerleme > Beslenme: "Tabağın dengesi" (ana öğünlerin ortalama tabağı, dengeli öğün sayısı, tek öneri; sebze-meyve ve lif
// önerinin içinde söylenir: metin standardı, 18 Aralık)
export function tabakKarti(q) {
  if (!q.yeterli) return `<section class="kart genis tabak-kart bos" data-tur="tabak">
      ${tabakBasligi()}
      <div class="tbk-sahne">${fotoKatmani(null, 'Örnek tabak: yarısı salata, çeyreği ızgara tavuk, çeyreği bulgur')}</div>
      <p class="tk-oneri">Yarısı sebze, çeyreği protein, çeyreği tahıl. ${KALITE.enAzGun} gün yazınca senin tabağın.</p>
    </section>`;
  const t = q.tabak || { sebze: 0, protein: 0, tahil: 0 };
  return `<section class="kart genis tabak-kart" data-tur="tabak">
      ${tabakBasligi()}
      <p class="tbk-soz">${esc(tabakOnerisi(q))}</p>
      <p class="tbk-say"><b>${q.dengeli}</b>/${q.tabakSay} dengeli öğün</p>
      <div class="tbk-sahne" role="img" aria-label="${esc(`Ana öğünlerin ortalaması: sebze yarım tabağın %${yuzde(t.sebze)}'i, protein öğün payının %${yuzde(t.protein)}'i, tahıl çeyrek tabağın %${yuzde(t.tahil)}'i`)}">
        ${fotoKatmani(t, '')}
        <div class="tbk-etiketler">${TABAK_BOLUM.map((b) => bolumEtiketi(b, t)).join('')}</div>
      </div>
    </section>`;
}

// Protein kartına eklenen öğün dağılımı: dört sütun; arkadaki açık sütun öğünün payı, dolu olan yediğin
export function proteinDagilimi(q) {
  if (!q.yeterli) return '';
  const AD = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara' };
  const enCok = Math.max(...Object.values(q.ogunP).map((x) => Math.max(x.ort || 0, x.pay)), 1);
  return `<p class="tk-oneri">${esc(proteinDagilimOnerisi(q))}</p>
    <div class="pd" role="img" aria-label="Öğün başına ortalama protein: ${Object.entries(q.ogunP).map(([o, x]) => `${AD[o]} ${x.ort != null ? sayi(x.ort) : 0} g`).join(', ')}">
      ${Object.entries(q.ogunP).map(([o, x]) => { const dusuk = x.ort != null && x.ort / x.pay < KALITE.proteinEsik; return `<div class="pd-sutun${dusuk ? ' dusuk' : ''}">
        <span class="pd-kutu" style="--d:${yuzde((x.ort || 0) / enCok)}%;--p:${yuzde(x.pay / enCok)}%"><i class="pd-pay"></i><i class="pd-dolu"></i><b class="pd-deger">${x.ort != null ? sayi(x.ort) : '–'}<small>g</small></b></span>
        <span class="pd-ad">${AD[o]}</span></div>`; }).join('')}
    </div>`;
}

// İlerleme > Beslenme: "Besin çeşitliliği" (dokuz grup, her biri yendiği gün kadar dolan bir şerit; çoktan aza; tek öneri)
export function cesitlilikKarti(q) {
  if (!q.yeterli) return '';
  const sirali = GRUPLAR.map((g) => ({ ...g, n: q.grupGun[g.id] || 0 })).sort((a, b) => b.n - a.n);
  return `<section class="kart genis cesit-kart" data-tur="cesitlilik">
      <div class="kart-bas"><h2>Besin çeşitliliği</h2>${anlatDugmesi('cesitlilik', 'Besin çeşitliliği')}<span class="sag ces-sayi"><b>${q.grupSay}</b>/${GRUPLAR.length} grup</span></div>
      <p class="ces-soz">${esc(cesitlilikOnerisi(q))}</p>
      <div class="ces-liste">${sirali.map((g, i) => `<span class="ces-grup${g.n ? ' var' : ''}" data-grup="${g.id}" role="img" aria-label="${esc(`${g.ad}: ${g.n ? `${g.n} gün` : 'yok'}`)}" style="--g:${(Math.min(7, g.n) / 7).toFixed(2)};--i:${i}"><i aria-hidden="true"></i><b aria-hidden="true">${g.ad}</b><small aria-hidden="true">${g.n ? `${g.n} gün` : 'yok'}</small></span>`).join('')}</div>
    </section>`;
}
