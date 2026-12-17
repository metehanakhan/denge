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
import { esc, sayi, ondalik } from './ui.js';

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
  const oneri = sebze < 0.5 ? { kod: 'sebze', metin: ogun === 'kahvalti' ? 'Yanına domates, salatalık ya da yeşillik ekle' : 'Tabağın yarısını sebze yap: salata ya da zeytinyağlı' }
    : protein < KALITE.proteinEsik ? { kod: 'protein', metin: ogun === 'kahvalti' ? 'Protein ekle: yumurta, peynir ya da yoğurt' : 'Protein ekle: yoğurt, yumurta, baklagil ya da et' }
      : tahilPay > KALITE.tahilFazla ? { kod: 'tahil', metin: 'Ekmek ve pilavı tabağın dörtte birine indir' }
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
export function tabakOnerisi(q) {
  if (!q.yeterli) return null;
  if (q.sebze != null && q.sebze < 3) return `Günde ortalama ${ondalik(q.sebze)} porsiyon sebze ve meyve yiyorsun; her ana öğüne bir kâse salata ekle.`;
  if (q.lif != null && q.lif < q.lifHedef * 0.8) return `Lif ortalaman ${sayi(q.lif)} g; beyaz ekmek yerine tam tahıl, haftada birkaç kez baklagil ile ${sayi(q.lifHedef)} g'a yaklaş.`;
  if (q.tabakSay && q.dengeli / q.tabakSay < 0.7) {
    const en = Object.entries(q.eksik || {}).sort((a, b) => b[1] - a[1])[0]?.[0];
    const ne = { sebze: 'en sık eksik sebze; tabağın yarısını salata ya da zeytinyağlıyla doldur', protein: 'en sık eksik protein; her öğüne avuç içi kadar protein ekle', tahil: 'tahıl çoğu zaman fazla; ekmek ve pilavı tabağın dörtte birine indir' }[en];
    return `${q.tabakSay} ana öğünden ${q.dengeli} tanesi dengeli${ne ? `; ${ne}` : ''}.`;
  }
  return 'Tabağın dengeli; böyle devam.';
}
export function cesitlilikOnerisi(q) {
  if (!q.yeterli) return null;
  if (q.grupGun.balik < KALITE.balikHafta) return `Bu hafta ${q.grupGun.balik ? `${q.grupGun.balik} gün` : 'hiç'} balık; haftada ${KALITE.balikHafta} kez önerilir.`;
  if (q.grupGun.baklagil < KALITE.baklagilHafta) return 'Baklagil haftada en az iki gün olsun: mercimek, nohut, kuru fasulye.';
  const eksik = GRUPLAR.filter((g) => !q.grupGun[g.id]);
  if (eksik.length) return `Bu hafta eksik: ${eksik.map((g) => g.ad.toLocaleLowerCase('tr')).join(', ')}.`;
  return 'Dokuz grubun hepsinden yedin; çeşitlilik çok iyi.';
}
export function proteinDagilimOnerisi(q) {
  if (!q.yeterli) return null;
  const zayif = ANA_OGUNLER.map((o) => ({ o, ...q.ogunP[o] })).filter((x) => x.ort != null && x.gun >= 2).sort((a, b) => a.ort / a.pay - b.ort / b.pay)[0];
  if (!zayif || zayif.ort / zayif.pay >= KALITE.proteinEsik) return 'Protein öğünlerine iyi yayılmış.';
  const ad = { kahvalti: 'Kahvaltında', ogle: 'Öğle yemeğinde', aksam: 'Akşam yemeğinde' }[zayif.o];
  const ek = zayif.o === 'kahvalti' ? 'yumurta, peynir ya da yoğurt' : 'yoğurt, baklagil, tavuk ya da balık';
  return `${ad} protein az (ortalama ${sayi(zayif.ort)} g); ${ek} ekle.`;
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

// ---------- "Tabağın dengesi": gerçek fotoğraflı tabak ve veri katmanı ----------
// Fotoğraf (img/tabak-modeli.webp, tools/tabak-modeli.py): üç gerçek, tam üstten yemek fotoğrafından tek tabak; sağ yarı
// çoban salata, sol üst bulgur pilavı, sol alt ızgara somon. Tabağın kendi düzeni tabak modeliyle aynı yerde.
// Katman (SVG, 100 × 100): her bölümün kenarında ince yay (iz ve dolum), yetersiz bölümün üstünde soluk, kesik kenarlı örtü.
// Yetersiz: sebze ve tahıl yarıdan az, protein öğün payının %60'ından az (tabakDurumu ile aynı eşikler).
export const TABAK_FOTO = { src: 'img/tabak-modeli.webp', boyut: 480 };
export const TABAK_BOLUM = [
  { id: 'sebze', ad: 'Sebze', a0: -90, a1: 90, esik: 0.5 },
  { id: 'protein', ad: 'Protein', a0: 90, a1: 180, esik: KALITE.proteinEsik },
  { id: 'tahil', ad: 'Tahıl', a0: 180, a1: 270, esik: 0.5 },
];
const nokta = (r, a) => { const t = (a * Math.PI) / 180; return `${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`; };
const yay = (r, a0, a1) => `M${nokta(r, a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${nokta(r, a1)}`;
const dilimYol = (r, a0, a1) => `M50 50L${nokta(r, a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${nokta(r, a1)}Z`;
export function tabakKatmani(t) {
  const BOS = 2.2; // bölümler arası açı
  return `<svg class="tbk-katman" viewBox="0 0 100 100" aria-hidden="true">
    ${TABAK_BOLUM.map((b) => {
      const d = Math.max(0, Math.min(1, t?.[b.id] || 0)), a0 = b.a0 + BOS, a1 = b.a1 - BOS;
      const eksik = d < b.esik;
      return `<g class="tbk-b tbk-${b.id}${eksik ? ' eksik' : ''}">
        ${eksik ? `<path class="tbk-ortu" d="${dilimYol(45.5, b.a0 + 1.2, b.a1 - 1.2)}"/>` : ''}
        <path class="tbk-iz" d="${yay(47.2, a0, a1)}"/>
        ${d > 0.01 ? `<path class="tbk-dolum" d="${yay(47.2, a0, a0 + (a1 - a0) * d)}"/>` : ''}
      </g>`;
    }).join('')}
  </svg>`;
}
const tabakFoto = (alt) => `<img class="tbk-img" src="${TABAK_FOTO.src}" width="${TABAK_FOTO.boyut}" height="${TABAK_FOTO.boyut}" loading="lazy" decoding="async" alt="${esc(alt)}">`;
const bolumEtiketi = (b, t) => {
  const d = Math.max(0, Math.min(1, t[b.id] || 0));
  const gr = b.id === 'sebze' ? `${sayi(t.sebzeG || 0)} g` : b.id === 'protein' ? `${sayi(t.p || 0)} g protein` : `${sayi(t.tahilG || 0)} g`;
  const fazla = b.id === 'tahil' && t.tahilPay > KALITE.tahilFazla;
  return `<div class="tbk-etiket tbk-${b.id}${d < b.esik ? ' eksik' : ''}"><span class="tbk-ad">${b.ad}</span><b>%${yuzde(d)}</b><small${fazla ? ' class="tbk-fazla"' : ''}>${fazla ? 'fazla' : gr}</small></div>`;
};
// İlerleme > Beslenme: "Tabağın dengesi" (ana öğünlerin ortalama tabağı; sebze-meyve, lif, dengeli öğün; tek öneri)
export function tabakKarti(q) {
  if (!q.yeterli) return `<section class="kart genis tabak-kart bos" data-tur="tabak">
      <div class="kart-bas"><h2>Tabağın dengesi</h2></div>
      <div class="tk-govde"><div class="tbk-foto">${tabakFoto('Örnek tabak: yarısı çoban salata, çeyreği bulgur pilavı, çeyreği ızgara somon')}</div>
        <p class="ikincil">Yarım tabak sebze, çeyrek protein, çeyrek tahıl. ${KALITE.enAzGun} gün yazınca kendi tabağın burada.</p></div>
    </section>`;
  const sat = (sinif, ad, deger, oran) => `<div class="tk-satir ${sinif}"><span class="tk-nokta"></span><span class="esnek">${ad}</span><b>${deger}</b><i class="tk-cubuk"><i style="width:${yuzde(oran)}%"></i></i></div>`;
  const t = q.tabak || { sebze: 0, protein: 0, tahil: 0 };
  const [sebze, protein, tahil] = TABAK_BOLUM;
  return `<section class="kart genis tabak-kart" data-tur="tabak">
      <div class="kart-bas"><h2>Tabağın dengesi</h2><span class="sag ikincil kucuk">${q.tabakSay} ana öğün, son ${q.gun} gün</span></div>
      <div class="tbk-sahne" role="img" aria-label="${esc(`Ana öğünlerin ortalaması: sebze yarım tabağın %${yuzde(t.sebze)}'i, protein öğün payının %${yuzde(t.protein)}'i, tahıl çeyrek tabağın %${yuzde(t.tahil)}'i`)}">
        <div class="tbk-sol">${bolumEtiketi(tahil, t)}${bolumEtiketi(protein, t)}</div>
        <div class="tbk-foto">${tabakFoto('')}${tabakKatmani(t)}</div>
        <div class="tbk-sag">${bolumEtiketi(sebze, t)}</div>
      </div>
      <div class="tk-satirlar">
        ${sat('sebze', 'Sebze ve meyve', `${ondalik(q.sebze ?? 0)}<small>/${KALITE.sebzeGun} porsiyon</small>`, (q.sebze ?? 0) / KALITE.sebzeGun)}
        ${sat('lif', 'Lif', `${sayi(q.lif ?? 0)}<small>/${sayi(q.lifHedef)} g</small>`, (q.lif ?? 0) / q.lifHedef)}
        ${sat('dengeli', 'Dengeli öğün', `${q.dengeli}<small>/${q.tabakSay}</small>`, q.tabakSay ? q.dengeli / q.tabakSay : 0)}
      </div>
      <p class="tk-oneri">${esc(tabakOnerisi(q))}</p>
    </section>`;
}

// Protein kartına eklenen öğün dağılımı (dört çubuk; çizgi öğün payı)
export function proteinDagilimi(q) {
  if (!q.yeterli) return '';
  const AD = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara' };
  const enCok = Math.max(...Object.values(q.ogunP).map((x) => Math.max(x.ort || 0, x.pay)), 1);
  return `<div class="pd" role="img" aria-label="Öğün başına ortalama protein: ${Object.entries(q.ogunP).map(([o, x]) => `${AD[o]} ${x.ort != null ? sayi(x.ort) : 0} g`).join(', ')}">
      ${Object.entries(q.ogunP).map(([o, x]) => { const dusuk = x.ort != null && x.ort / x.pay < KALITE.proteinEsik; return `<div class="pd-sutun${dusuk ? ' dusuk' : ''}">
        <span class="pd-deger">${x.ort != null ? sayi(x.ort) : '–'}<small>g</small></span>
        <span class="pd-kutu"><i class="pd-dolu" style="height:${yuzde((x.ort || 0) / enCok)}%"></i><i class="pd-pay" style="bottom:${yuzde(x.pay / enCok)}%"></i></span>
        <span class="pd-ad">${AD[o]}</span></div>`; }).join('')}
    </div>
    <p class="tk-oneri">${esc(proteinDagilimOnerisi(q))}</p>`;
}

// İlerleme > Beslenme: "Besin çeşitliliği" (dokuz grup, gün sayısı; tek öneri)
export function cesitlilikKarti(q) {
  if (!q.yeterli) return '';
  return `<section class="kart genis cesit-kart" data-tur="cesitlilik">
      <div class="kart-bas"><h2>Besin çeşitliliği</h2><span class="sag ces-sayi"><b>${q.grupSay}</b>/${GRUPLAR.length} grup</span></div>
      <div class="ces-izgara">${GRUPLAR.map((g) => { const n = q.grupGun[g.id]; return `<span class="ces-grup${n ? ' var' : ''}" data-grup="${g.id}"><b>${g.ad}</b><small>${n ? `${n} gün` : 'yok'}</small></span>`; }).join('')}</div>
      <p class="tk-oneri">${esc(cesitlilikOnerisi(q))}</p>
    </section>`;
}
