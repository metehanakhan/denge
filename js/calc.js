// Denge — hesaplamalar. Kaynaklar dosya sonunda.
import { store, anahtar, gunEkle, gunFarki, gunOku, tarihten, OGUNLER, ramazanMi } from './store.js';
import { modDurumu, modAcigi, RAMAZAN_DAGILIM } from './mod.js';
import { FOODS, TEKRAR } from './foods.js';
import { PROGRAM, kayitSorgusuKur } from './content.js'; // program uzunluğu (bütçe haftası) ve Sıra 0b kayıt sorgusu; content.js içe aktarım yapmaz

import { yagOrani, kgEnerji, kalman, guvenDuzeyi, Hall } from './enerji.js';
import { antrenmanHaftasi, haftaPlani, antrenmanYapildi } from './antrenman.js'; // yalnız store'a bağlı; ilk yükleme ağacında zaten var (Sıra 6, planGunu)
export const KCAL_KG = 7700; // yedek: yağ kütlesi bilinmiyorsa. Enerji 2.0'da kg başına enerji yağ oranına bağlı: kgEnerjisi()

export const AKTIVITE = [
  { v: 1.2, ad: 'Hareketsiz', acik: 'Masa başı iş, spor yok' },
  { v: 1.375, ad: 'Az hareketli', acik: '5–7 bin adım ya da 1–3 gün spor' },
  { v: 1.55, ad: 'Orta hareketli', acik: '8–10 bin adım ya da 3–5 gün spor' },
  { v: 1.725, ad: 'Çok hareketli', acik: '6–7 gün spor ya da bedensel iş' },
];

export const HIZLAR = [
  { v: 0.5, ad: 'Rahat', acik: 'Haftada kilonun %0,5\'i. Kas korunur, açlık az.' },
  { v: 0.75, ad: 'Dengeli', acik: 'Haftada kilonun %0,75\'i. Çoğu kişi için en sürdürülebilir hız.' },
  { v: 1.0, ad: 'Hızlı', acik: 'Haftada kilonun %1\'i. Yüksek başlangıç kilosunda ilk aylar için.' },
];

// ---------- Beden ----------
export function bki(kg, cm) {
  const m = cm / 100;
  return kg / (m * m);
}
export function bkiSinif(v) {
  if (v < 18.5) return { ad: 'Zayıf', renk: 'uyari' };
  if (v < 25) return { ad: 'Normal', renk: 'iyi' };
  if (v < 30) return { ad: 'Fazla kilolu', renk: 'uyari' };
  if (v < 35) return { ad: 'Obezite 1. derece', renk: 'uyari' };
  if (v < 40) return { ad: 'Obezite 2. derece', renk: 'uyari' };
  return { ad: 'Obezite 3. derece', renk: 'uyari' };
}
export const BKI_SINIRLARI = [0, 18.5, 25, 30, 35, 40, 50];
export function bkiKilo(bkiDeger, cm) {
  const m = cm / 100;
  return bkiDeger * m * m;
}

// Mifflin-St Jeor (1990): kilolu bireylerde en isabetli bulunan BMR denklemi.
export function bmr(p) {
  return 10 * p.kilo + 6.25 * p.boy - 5 * p.yas + (p.cinsiyet === 'k' ? -161 : 5);
}
export function tdeeFormul(p) {
  return bmr(p) * p.aktivite;
}
// ==== 118/bilgi: alternatif BMR denklemleri (yalnız Mebran'ın "başka yöntemler" anlatımı için; plan() Mifflin'i kullanır) ====
// Harris-Benedict, Roza ve Shizgal 1984 düzeltmesi. Katch-McArdle ve Cunningham yağsız kütle (kg) ister.
export function bmrHarrisBenedict(p) {
  return p.cinsiyet === 'k' ? 447.593 + 9.247 * p.kilo + 3.098 * p.boy - 4.33 * p.yas : 88.362 + 13.397 * p.kilo + 4.799 * p.boy - 5.677 * p.yas;
}
export const bmrKatchMcArdle = (yagsizKg) => 370 + 21.6 * yagsizKg;
export const bmrCunningham = (yagsizKg) => 500 + 22 * yagsizKg;

// Protein: kg başına 1,6 g, ama mevcut kilo yerine hedef kiloya göre (fazla yağ dokusu protein istemez).
export function referansKilo(p) {
  const ust = bkiKilo(27, p.boy);
  return Math.min(p.kilo, Math.max(p.hedefKilo || ust, Math.min(ust, p.kilo)));
}

// Y4 (1.15.0) kademeli protein: yalnız bu sürümle kurulan kullanıcıda (p.proteinKademe), varsayılan olarak (deneyim
// sorusu ilk günlerde sorulur; cevap gelene kadar da kademe geçerli, hedef hiç düşmez, yalnız artar). Kurulum gününden
// sayılır: 1.–2. hafta 1,2 g/kg, 3.–4. hafta 1,4 g/kg, sonra 1,6 g/kg (referans kilo). "Daha önce saydım" (p.deneyim
// === 'var') ve "Tam hedefle başla" (p.proteinTam) tam hedefe çıkarır. Böbrekte kademe yok: böbrek sınırı her zaman önce.
// Eski profillerde proteinKademe alanı yok; onlar göç etmeden tam hedefle sürer.
export const PROTEIN_TAM = 1.6;
export const PROTEIN_KADEME = [{ sonHafta: 2, gKg: 1.2 }, { sonHafta: 4, gKg: 1.4 }];
// Koordinatör kararları 9: "Planın hazır" bugünkü kademeyi gösterir, sonraki kademeler küçük yazıyla ("3. haftada 1,4 g/kg")
export function proteinSonrakiKademeler(hafta) {
  if (hafta == null) return [];
  const l = PROTEIN_KADEME.filter((x) => x.sonHafta >= hafta).map((x, i, d) => ({ hafta: x.sonHafta + 1, gKg: d[i + 1]?.gKg ?? PROTEIN_TAM }));
  return l;
}
export function proteinKademesi(p, a = anahtar()) {
  const tam = { gKg: PROTEIN_TAM, hafta: null, artacak: null };
  // Diyetisyen denetimi P2-4: zayıflama iğnesinde (GLP-1) kademe yok: iştah azalınca kas kaybı riski artar, protein baştan tam
  if (!p?.proteinKademe || p.proteinTam || p.deneyim === 'var' || p.saglik?.bobrek || p.saglik?.glp1 || !p.baslangicTarih) return tam;
  const hafta = Math.floor(Math.max(0, gunFarki(p.baslangicTarih, a)) / 7) + 1;
  const k = PROTEIN_KADEME.find((x) => hafta <= x.sonHafta);
  return k ? { gKg: k.gKg, hafta, artacak: k.sonHafta } : { ...tam, hafta };
}
// Sıra 0 (P0-1, güvenlik): hamilelik ya da emzirme seçiliyse Kiloa yalnız kayıt aracıdır. Kalori açığı önerilmez:
// hedef = formülle günlük harcama (TDEE), açık 0; kilo hedefi, hız, varış tahmini ve "kaldı / aşma" dili gösterilmez.
// Bu dönemde tartı artışı beklenir (gebelik) ya da kilo değişimi emzirmeye bağlıdır; uyarlanabilir harcama (tartı trendinden)
// yanıltır ve hedefi düşürebilir. Bu yüzden yalnız formül kullanılır, haftalık kontrol ve modlar (bakım, mola) devre dışı.
// Kaynak: ACOG Committee Opinion 548 (2013) ve IOM 2009, gebelikte kilo verme diyeti önerilmez; ihtiyaç doktorla belirlenir.
export const kayitModu = (p = store.get().profil) => !!p?.saglik?.hamile;

// Diyetisyen denetimi (17 Aralık, P0-1 ve P0-2, güvenlik): kalori açığı yalnız yetişkinde ve kilo boyuna göre sağlıklı
// aralığın alt sınırının (BKİ 18,5) üstündeyse. Hedef kilo bu sınırın altına inmez (kurulum, Profil ve plan() birlikte).
//   'yas'   : 18 yaşın altı (büyüme çağı): açık yok, hedef = harcama. Kurulum 18 yaştan başlar; bu, eski profiller içindir.
//   'zayif' : kilo BKİ 18,5 sınırında ya da altında: açık yok, kilo verme önerilmez.
// Kaynaklar dosya sonunda (DSÖ BKİ sınıfları; AAP 2023 ergen obezitesi; NICE CG189 ve yeme bozukluğu riski).
export const BKI_HEDEF_ALT = 18.5;
export const YETISKIN_YAS = 18;
export const hedefKiloAlt = (boy) => Math.ceil(bkiKilo(BKI_HEDEF_ALT, boy) * 10) / 10;
export function kiloVermeEngeli(p = store.get().profil) {
  if (!p) return null;
  if (p.yas != null && p.yas < YETISKIN_YAS) return 'yas';
  if (p.boy > 0 && p.kilo > 0 && p.kilo - hedefKiloAlt(p.boy) <= 0.5) return 'zayif';
  return null;
}
// Hesapta kullanılan hedef kilo: yazılan hedef, ama BKİ 18,5 sınırından aşağı değil (eski profilde daha düşük yazılmış olabilir)
export function etkinHedefKilo(p = store.get().profil) {
  const h = p?.hedefKilo || p?.kilo;
  return p?.boy > 0 && h ? Math.max(h, hedefKiloAlt(p.boy)) : h;
}
// Sıra 0b: ölçü bölgelerinin "Neden önemli?" metni (content.js) kayıt modunu buradan sorar
kayitSorgusuKur(() => kayitModu());

// Diyetisyen denetimi P2-2: "Hızlı" (haftada %1) sağlıklı kilo aralığında (BKİ < 25) ve 65 yaş üstünde kapalı: kayıp
// oranı yükseldikçe yağsız kütle payı artar; zayıfa yakın kişide ve yaşlıda kas kaybı riski en yüksek (kaynak dosya sonunda).
export const HIZLI_SINIR = { bki: 25, yas: 65, enCok: 0.75 };
export function hizliKapali(p) {
  if (p?.yas >= HIZLI_SINIR.yas) return '65 yaş üstünde kası korumak için kapalı';
  if (p?.kilo && p?.boy && bki(p.kilo, p.boy) < HIZLI_SINIR.bki) return 'Sağlıklı kilo aralığında kası korumak için kapalı';
  return null;
}
export function plan(p = store.get().profil) {
  const formul = tdeeFormul(p);
  if (kayitModu(p)) return kayitPlani(p, formul);
  const uyar = p.uyarlanabilir ? uyarlanabilirTdee() : null;
  // Güvene göre harmanla: düşük → formül, orta → yarı yarıya, yüksek → tamamen veri.
  let tdee = formul;
  let tdeeKaynak = 'formul';
  // Bekçi (T formülün 0,6–1,5 katı dışında): hedef değişmez, formül kalır; koç kartı kayıtları sorar
  if (uyar?.tdee != null && !uyar.bekci && uyar.guven === 'yuksek') { tdee = uyar.tdee; tdeeKaynak = 'veri'; }
  else if (uyar?.tdee != null && !uyar.bekci && uyar.guven === 'orta') { tdee = (uyar.tdee + formul) / 2; tdeeKaynak = 'karma'; }
  const engel = kiloVermeEngeli(p);
  const kalanKg = p.kilo - etkinHedefKilo(p);
  const vermek = kalanKg > 0.5 && !engel;
  // Y2: insülin / şeker düşürücü ilaçta "Hızlı" yok (en çok Dengeli), açık en çok TDEE'nin %20'si ve 500 kcal
  const insulin = !!p.saglik?.insulin;
  const hiz = insulin || hizliKapali(p) ? Math.min(p.hiz, HIZLI_SINIR.enCok) : p.hiz;
  const haftalikKg = vermek ? (p.kilo * hiz) / 100 : 0;
  const kE = kgEnerjisi(p); // ~7.800 kcal/kg (yağ ≈ %32) … ~6.800 (yağ ≈ 20 kg): Forbes / Hall 2007
  let acik = (haftalikKg * kE) / 7;
  acik = Math.min(acik, 1000, tdee * 0.3); // günde en fazla 1000 kcal ve TDEE'nin %30'u
  // Bakım (kademeli geçiş) ve diyet molası: açık yalnızca küçülür, güvenlik sınırları aynı kalır.
  // Y7 mini toparlanma (bakımda 14 gün −300 kcal) açığı büyütür: yine en çok 1000 kcal ve TDEE'nin %30'u, taban aşağıda.
  const md = modDurumu(p);
  const ma = modAcigi(Math.min((p.kilo * hiz * kE) / 100 / 7, 1000, tdee * 0.3), md);
  if (ma != null) acik = Math.min(ma, 1000, tdee * 0.3);
  if (insulin) acik = Math.min(acik, tdee * SAGLIK_SINIR.insulinAcikOran, SAGLIK_SINIR.insulinAcikUst);
  if (engel) acik = 0; // Diyetisyen denetimi P0-1/2: 18 yaş altı ya da BKİ 18,5 sınırında: modlar da açık açamaz
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  // İnsülinde yukarı yuvarlanır: 10'a yuvarlama açığı sınırın (500 kcal / %20) üstüne taşımasın
  let hedef = (insulin ? Math.ceil : Math.round)(Math.max(taban, tdee - acik) / 10) * 10;
  // Haftalık kontrol (BILIM_PLANI §2.4): hedef veriden geliyorsa kontrol gününde yeniden hesaplanır, haftada en fazla
  // ±150 kcal değişir, arada sabit kalır. Formül modunda profil değişikliği hemen yansır.
  // Ö-01: "Şimdilik kalsın" seçimi de haftalikKontrol'de uygulanır; hedefi okuyan her ekran bu tek sayıyı görür.
  let kontrol = null;
  const kontrolSinir = { tdee, acik, taban, insulin };
  if (p === store.get().profil && p.kurulum && p.uyarlanabilir && tdeeKaynak !== 'formul' && (md?.mod ?? 'kayip') === 'kayip') {
    kontrol = haftalikKontrol({ ham: hedef, ...kontrolSinir, uyar });
    hedef = kontrol.hedef;
  }
  // Y2 güvenlik sınırı haftalık yumuşatmadan önce gelir: insülinde açık hiçbir zaman %20 / 500 kcal'i aşmaz
  if (insulin) hedef = Math.max(hedef, Math.ceil((tdee - Math.min(tdee * SAGLIK_SINIR.insulinAcikOran, SAGLIK_SINIR.insulinAcikUst)) / 10) * 10);
  const ref = referansKilo(p);
  // Y2: böbrek hastalığında hedef kiloya göre 0,8 g/kg; doktorun önerdiği değer yazıldıysa o geçerli.
  // Y4: böbrek yoksa kademeli protein (yalnız yeni kurulum + "ilk kez"), yoksa 1,6 g/kg.
  const pk = proteinKademesi(p);
  const protein = p.saglik?.bobrek
    ? Math.round(p.proteinElle > 0 ? p.proteinElle : (p.hedefKilo || ref) * SAGLIK_SINIR.bobrekProtein)
    : Math.round(ref * pk.gKg);
  const yag = Math.round((hedef * 0.28) / 9);
  const karb = Math.max(50, Math.floor((hedef - protein * 4 - yag * 9) / 4));
  const lif = lifHedefi(p);
  return {
    bmr: Math.round(bmr(p)),
    tdeeFormul: Math.round(formul),
    tdee: Math.round(tdee),
    tdeeKaynak,
    uyarlanabilir: uyar,
    acik: Math.round(tdee - hedef),
    hedef,
    haftalikKg: ((tdee - hedef) * 7) / kE,
    kgEnerji: Math.round(kE),
    protein,
    proteinGKg: p.saglik?.bobrek ? null : pk.gKg,
    proteinArtacak: p.saglik?.bobrek ? null : pk.artacak, // kademede: hedefin artacağı haftanın sonu (2 ya da 4)
    yag,
    karb,
    lif,
    su: suHedefi(p),
    sodyum: sodyumHedefi(p), // TÜBER: günde en fazla 5 g tuz ≈ 2.000 mg sodyum; tansiyonda ve kalp hastalığında 1.500
    tabanaTakildi: hedef === taban && tdee - acik < taban,
    insulin,
    mod: md,
    kontrol,
    kontrolSinir: kontrol ? kontrolSinir : null, // kontrolSecimi() aynı girdiyle sorar (Ö-01)
    engel,
  };
}

// Kayıt modu (hamilelik / emzirme): hedef = harcama, açık 0. Taban yine geçerli (harcama tabanın altına inmez);
// protein ve diğer hedefler plan() ile aynı kurallardan.
function kayitPlani(p, formul) {
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  const hedef = Math.round(Math.max(taban, formul) / 10) * 10;
  const ref = referansKilo({ ...p, hedefKilo: null });
  const protein = p.saglik?.bobrek
    ? Math.round(p.proteinElle > 0 ? p.proteinElle : ref * SAGLIK_SINIR.bobrekProtein)
    : Math.round(ref * 1.6);
  const yag = Math.round((hedef * 0.28) / 9);
  return {
    bmr: Math.round(bmr(p)), tdeeFormul: Math.round(formul), tdee: Math.round(formul), tdeeKaynak: 'formul', uyarlanabilir: null,
    acik: 0, hedef, haftalikKg: 0, kgEnerji: Math.round(kgEnerjisi(p)), protein, yag,
    karb: Math.max(50, Math.floor((hedef - protein * 4 - yag * 9) / 4)), lif: lifHedefi(p),
    su: suHedefi(p), sodyum: sodyumHedefi(p), tabanaTakildi: false, insulin: !!p.saglik?.insulin,
    mod: null, kontrol: null, kayit: true,
  };
}

// 119/plan "Yoğun mod" (kullanıcı kararı, 11 Aralık): onaylı, 12 haftalık, BKİ ≥ 30 ve 18–65 yaş. Varsayılanı değiştirmez:
// plan() bu işlevi çağırmaz. Kalori tabanı aynı (E 1500 / K 1200); açık en çok 1250 kcal ve TDEE'nin %40'ı (varsayılan
// 1000 kcal ve %30). Hedef = istenen kalori bu sınırlara kırpılarak. Kaynaklar dosya sonunda (Yoğun mod).
export const YOGUN_SINIR = { acikUst: 1250, acikOran: 0.4, yasAlt: 18, yasUst: 65, bkiAlt: 30, hafta: 12, kontrolHafta: [4, 8], hizliKayipYuzde: 1.5, proteinGKg: 1.2 };
export function yogunSinirlari(p = store.get().profil, tdee = plan(p).tdee) {
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  const acikUst = Math.min(YOGUN_SINIR.acikUst, tdee * YOGUN_SINIR.acikOran);
  return { tdee, taban, acikUst: Math.round(acikUst), enAz: Math.ceil(Math.max(taban, tdee - acikUst) / 10) * 10 };
}
export function yogunHedef(istenen, p = store.get().profil, tdee) {
  const s = yogunSinirlari(p, tdee);
  return Math.max(s.enAz, Math.round((istenen || 0) / 10) * 10);
}

// Lif: günde en az 25 g (Diyetisyen denetimi P2-5: kcal'e bağlı hesap 1.200 kcal'de 17 g'a iniyordu; EFSA 2010 ve DSÖ 2023
// yetişkinde günde en az 25 g). 1.20 birleşimi: hedef koordinatör kararıyla kadında 25 g, erkekte 30 g (lifHedefi aşağıda);
// ikisi de bu tabanın altına inmez. Kaynaklar dosya sonunda.
export const LIF_EN_AZ = 25;

// Sodyum: hedef 2.000 mg (TÜBER, ≈ 5 g tuz), tansiyonda 1.500 mg. Hazır menü ve otomatik plan günü bu hedefin
// en fazla %125'ine izin verir (tek tek günlerde küçük aşım olur; haftalık ortalama hedefe yakın kalır).
export const SODYUM_PAY = 1.25;
// Diyetisyen denetimi P2-3: kalp hastalığında da 1.500 mg (AHA 2021; kaynak dosya sonunda)
export const sodyumHedefi = (p = store.get().profil) => (p?.saglik?.tansiyon || p?.saglik?.kalp ? 1500 : SAYAC.sodyumHedef);
export const gunlukSodyumSiniri = (p = store.get().profil) => Math.round(sodyumHedefi(p) * SODYUM_PAY);

// Su: referans kilo × 35 ml, 2–3,5 L arası; o gün yapılan hareket kadar ek.
// Mevcut kilo değil referans kilo: yağ dokusu su ihtiyacını kilo kadar artırmaz (114 kg → ~3,1 L, 4 L değil).
export const SU_AYAR = { mlKg: 35, alt: 2000, ust: 3500, tekSeferde: 500 };
export function suHedefi(p, gunVeri) {
  if (p.suHedef) return p.suHedef;
  let ml = Math.min(SU_AYAR.ust, Math.max(SU_AYAR.alt, referansKilo(p) * SU_AYAR.mlKg));
  if (gunVeri?.hareket?.length) {
    const dk = gunVeri.hareket.reduce((a, h) => a + (h.dk || 0), 0);
    ml += Math.round(dk / 30) * 350;
  }
  return Math.round(ml / 100) * 100;
}

// ABD Donanması vücut yağı formülü (Hodgdon & Beckett, 1984). cm cinsinden.
export function vucutYagi(p, o) {
  if (!o) return null;
  const { boyun, kalca } = o;
  // Formül erkeklerde göbek hizasını, kadınlarda belin en ince yerini kullanır.
  const bel = p.cinsiyet === 'k' ? o.bel || o.karin : o.karin || o.bel;
  if (!boyun || !bel) return null;
  if (p.cinsiyet === 'k') {
    if (!kalca || bel + kalca - boyun <= 0) return null;
    return 495 / (1.29579 - 0.35004 * Math.log10(bel + kalca - boyun) + 0.221 * Math.log10(p.boy)) - 450;
  }
  if (bel - boyun <= 0) return null;
  return 495 / (1.0324 - 0.19077 * Math.log10(bel - boyun) + 0.15456 * Math.log10(p.boy)) - 450;
}
export function yagSinif(p, v) {
  const e = p.cinsiyet !== 'k';
  const s = e ? [6, 14, 18, 25] : [14, 21, 25, 32];
  if (v < s[0]) return 'Çok düşük';
  if (v < s[1]) return 'Atletik';
  if (v < s[2]) return 'Fit';
  if (v < s[3]) return 'Ortalama';
  return 'Yüksek';
}
export function belBoy(bel, boy) {
  const v = bel / boy;
  let ad = 'Sağlıklı', renk = 'iyi';
  if (v >= 0.6) { ad = 'Yüksek risk'; renk = 'uyari'; }
  else if (v >= 0.5) { ad = 'Artmış risk'; renk = 'uyari'; }
  return { v, ad, renk };
}
export function belKalca(p, bel, kalca) {
  const v = bel / kalca;
  const sinir = p.cinsiyet === 'k' ? 0.85 : 0.9;
  return { v, ad: v > sinir ? 'Riskli (DSÖ)' : 'Sağlıklı', renk: v > sinir ? 'uyari' : 'iyi' };
}

// Her bölge için en son ölçüyü topla.
export function sonOlcumler() {
  const s = store.get();
  const son = {}, ilk = {}, tarih = {};
  for (const o of s.olcum) {
    for (const [k, v] of Object.entries(o)) {
      if (k === 't' || v == null || v === '') continue;
      if (ilk[k] == null) ilk[k] = v;
      son[k] = v;
      tarih[k] = o.t;
    }
  }
  return { son, ilk, tarih };
}

// ---------- Ölçü günü (Sıra 9 / P1-2, 30 günlük yolculuk denetimi): TEK kaynak ----------
// Eskiden üç yer üç ayrı gün söylüyordu: rutin "programGunu % 14 === 1" (29. ve 43. gün; 28. günün ertesi yine ölçü),
// bildirim son ölçü + 14 (42. gün), Ölçüm ekranı "14 gün sonra". Artık rutin görev, bildirim ve Ölçüm ekranı buradan:
//   - Program sürerken (açık, 1–28. gün, kayıt modu değil): programın ölçü günleri (content.js PROGRAM'da 4 temel ölçü
//     görevi olan günler: 1, 14, 28)
//   - Bakım modunda: ayın 1'i (rutinGorevleri ile aynı)
//   - Sonra: son temel ölçüden (boyun, bel, karın, kalça) 14 günde bir; hiç ölçü yoksa programın 28. gününden
//     (program yoksa başlangıçtan) 14 günde bir. Ölçü kaçarsa gün kaymaz: bir sonraki 14. gün (her gün sormaz);
//     ölçü alınınca sayaç o günden yeniden başlar. Programı 28. günde ölçüyle bitiren için 42., 56. … gün.
export const OLCU_ARALIK = 14;
export const PROGRAM_OLCU_GUNLERI = PROGRAM.map((g, i) => (g.gorevler.some((x) => x.kontrol === 'olcu4') ? i + 1 : 0)).filter(Boolean);
const TEMEL_OLCU = ['boyun', 'bel', 'karin', 'kalca'];
// a gününden önceki (a hariç) son temel ölçünün tarihi
function sonTemelOlcu(a, s) {
  let t = null;
  for (const o of s.olcum || []) if (o.t < a && TEMEL_OLCU.some((b) => o[b] != null && o[b] !== '')) t = !t || o.t > t ? o.t : t;
  return t;
}
export function olcuGunuMu(a, s = store.get(), { bakim } = {}) {
  const pb = s.program?.aktif && s.program?.baslangic;
  const n = pb ? gunFarki(pb, a) + 1 : 0;
  if (pb && !kayitModu(s.profil) && n >= 1 && n <= PROGRAM.length) return PROGRAM_OLCU_GUNLERI.includes(n);
  if (bakim ?? modDurumu(s.profil, a)?.mod === 'bakim') return tarihten(a).getDate() === 1;
  const son = sonTemelOlcu(a, s);
  const programSonu = pb && !kayitModu(s.profil) ? gunEkle(pb, PROGRAM.length - 1) : null;
  const taban = son && (!programSonu || son >= programSonu || a <= programSonu) ? son
    : programSonu || s.program?.baslangic || s.profil?.baslangicTarih;
  if (!taban) return false;
  const f = gunFarki(taban, a);
  return f > 0 && f % OLCU_ARALIK === 0;
}
// bugun ya da sonrasındaki ilk ölçü günü. Bugün ölçü alındıysa bugünden sonraki (ölçüyü yapan için sıradaki gün).
export function sonrakiOlcuGunu(bugun = anahtar(), s = store.get()) {
  const bugunOlcu = (s.olcum || []).some((o) => o.t === bugun && TEMEL_OLCU.some((b) => o[b] != null && o[b] !== ''));
  for (let i = bugunOlcu ? 1 : 0; i < 400; i++) { const d = gunEkle(bugun, i); if (olcuGunuMu(d, s)) return d; }
  return null;
}

// ---------- Enerji 2.0: yağ oranı ve kilo değişiminin enerji karşılığı (docs/bilim/BILIM_PLANI.md §2.1–2.2)
// Ölçü varsa Navy ile RFM ortalaması (6 puandan çok ayrışırsa RFM), yoksa Deurenberg. Erkekte Navy ve RFM karın
// (göbek hizası) çevresini kullanır; kadında Navy bel + kalça.
export function yagDurumu(p = store.get().profil, olcu = null, kilo = p.kilo) {
  const o = olcu || (store.get().olcum?.length ? sonOlcumler().son : {});
  const erkek = p.cinsiyet !== 'k';
  const bel = erkek ? (o.karin ?? o.bel) : (o.bel ?? o.karin);
  const r = yagOrani({ erkek, boy: p.boy, kilo, yas: p.yas || 35, bel, boyun: o.boyun, kalca: o.kalca });
  const oran = Math.min(60, Math.max(5, r.oran));
  return { ...r, oran, F: (kilo * oran) / 100 };
}
export const kgEnerjisi = (p = store.get().profil, kilo = p.kilo) => kgEnerji(yagDurumu(p, null, kilo).F);

// ---------- Öğün bütçesi ----------
// Günlük hedef öğünlere bölünür; yüzdeler Daha > Profil'den değiştirilebilir.
export const OGUN_DAGILIM = { kahvalti: 25, ogle: 30, aksam: 30, ara: 15 };
export function ogunDagilimi(p = store.get().profil) {
  if (ramazanMi()) return RAMAZAN_DAGILIM;
  const d = { ...OGUN_DAGILIM, ...(p.ogunDagilim || {}) };
  const top = Object.values(d).reduce((a, b) => a + b, 0);
  return top === 100 ? d : OGUN_DAGILIM;
}
export function ogunButceleri(hedef, p = store.get().profil, { disarida = false } = {}) {
  const d = ogunDagilimi(p);
  if (disarida && d.aksam != null) return disaridaButceleri(hedef, d);
  const b = {};
  for (const k of Object.keys(d)) b[k] = Math.round((hedef * d[k]) / 100);
  return b;
}

// ---------- Y6: dışarıda ya da misafirlikte yemek (ANA_PLAN §3.2) ----------
// Gün, "Bugün dışarıda yiyeceğim" seçilince akşam bütçesi günlük bütçenin %45–50'si olur (varsayılan %47,5; kişinin kendi
// akşam payı bu aralıktaysa o kalır). Kalan öğünler kalanı kendi paylarıyla bölüşür; toplam günlük hedefe tam eşittir.
// Günlük hedef ve güvenlik sınırları değişmez: yalnız öğünler arasındaki paylaşım değişir. Ertesi gün telafi yok.
// Öğrenme haftası (A4) ve kayıt modu (hamilelik / emzirme) bütçe dili kullanmaz: orada ayırma hiç yapılmaz.
export const DISARIDA_AKSAM = { alt: 0.45, ust: 0.5, varsayilan: 0.475 };
function disaridaButceleri(hedef, d) {
  const kendi = d.aksam / 100;
  const pay = kendi >= DISARIDA_AKSAM.alt ? Math.min(DISARIDA_AKSAM.ust, kendi) : DISARIDA_AKSAM.varsayilan;
  // Yuvarlama da aralığın içinde kalır (%45 ≤ akşam ≤ %50)
  const b = { aksam: Math.min(Math.floor(hedef * DISARIDA_AKSAM.ust), Math.max(Math.ceil(hedef * DISARIDA_AKSAM.alt), Math.round(hedef * pay))) };
  const digerler = Object.keys(d).filter((k) => k !== 'aksam');
  const digerPay = digerler.reduce((t, k) => t + d[k], 0);
  for (const k of digerler) b[k] = digerPay > 0 ? Math.round(((hedef - b.aksam) * d[k]) / digerPay) : 0;
  // Yuvarlama artığı en büyük diğer öğüne: toplam = hedef
  const artik = Math.round(hedef) - Object.values(b).reduce((t, v) => t + v, 0);
  const en = digerler.reduce((m, k) => (b[k] > (b[m] ?? -1) ? k : m), digerler[0]);
  if (artik && en) b[en] += artik;
  return b;
}
// Seçim günün kaydında (gunler[a].disarida); ayırma yalnız bütçe dili olan günlerde geçerli
export const disaridaSecili = (a, s = store.get()) => !!s.gunler?.[a]?.disarida;
export const disaridaGunu = (a, s = store.get()) => disaridaSecili(a, s) && !kayitModu(s.profil) && !ogrenmeHaftasi(a, s);
// Akşama ayrılan kcal (Bugün'deki "Akşama N kcal ayrıldı"): günün hedefinden (gunHedefi, hareket payı dahil). Ayırma yoksa 0.
export function aksamAyrilan(a, pl = plan()) {
  return disaridaGunu(a) ? ogunButceleri(gunHedefi(a, pl), store.get().profil, { disarida: true }).aksam : 0;
}

// Bütçe haftasının ilk günü (Sıra 3 / P0-4, 30 günlük yolculuk denetimi). Program sürerken (1–28. gün) "bu hafta" program
// haftasıdır: 2. haftanın ilk günü (8. gün) yeni hafta başlar, öğrenme haftasının günleri hiç sayılmaz. Program kapalıysa
// (deneyimli kullanıcı, gizlenen görev kartı) ya da bittiyse takvim haftası (pazartesi), eski davranış.
// Dönüş: { bas, programHaftasi: 1–4 | null }
export function butceHaftasi(a, s = store.get()) {
  const pb = s.program?.aktif && s.program?.baslangic;
  const n = pb ? gunFarki(pb, a) + 1 : 0;
  if (n >= 1 && n <= PROGRAM.length) {
    const hafta = Math.floor((n - 1) / 7) + 1;
    return { bas: gunEkle(pb, (hafta - 1) * 7), programHaftasi: hafta };
  }
  return { bas: gunEkle(a, -((tarihten(a).getDay() + 6) % 7)), programHaftasi: null };
}

// Haftalık bütçe: bütçe haftasının ilk gününden (butceHaftasi) a gününe kadar kayıt girilen günlerin toplamı, aynı günlerin
// hedefleriyle karşılaştırılır. pazartesi: eski ad, bas ile aynı (program haftasında pazartesi olmayabilir).
export function haftalikButce(a, pl = plan()) {
  const { bas, programHaftasi } = butceHaftasi(a);
  const pazartesi = bas;
  let yenen = 0, butce = 0, gunSay = 0;
  const gunSayisi = gunFarki(bas, a) + 1;
  for (let i = 0; i < gunSayisi; i++) {
    const d = gunEkle(bas, i);
    const t = gunToplam(d);
    if (!t.kayit) continue;
    yenen += t.k;
    butce += gunHedefi(d, pl);
    gunSay++;
  }
  return { bas, pazartesi, programHaftasi, yenen, butce, gunSay, gunSayisi, fark: butce - yenen };
}

// ---------- Türkiye sayaçları: çay, şeker, ekmek, sebze-meyve ----------
export const SAYAC = {
  sekerKupG: 2.8, // bir küp şeker ≈ 2,8 g ≈ 11 kcal (1 kg pakette 360 küp; kaynak dosya sonunda)
  sodyumHedef: 2000,
  ekmekTurleri: [
    { id: 'beyaz-ekmek', ad: 'Beyaz' },
    { id: 'tam-bugday-ekmek', ad: 'Tam buğday' },
    { id: 'kepekli-ekmek', ad: 'Kepekli' },
    { id: 'cavdar-ekmek', ad: 'Çavdar' },
  ],
  sebzeHedef: 5, // TÜBER 2022: günde en az 5 porsiyon sebze-meyve
  sebzePorsiyonG: 80,
};
const besinBy = new Map([...TEKRAR, ...FOODS].map((f) => [f.id, f])); // TEKRAR: listeden kalkan ama eski tarifte ve kayıtta duran kimlikler
const dilimG = (id) => (besinBy.get(id)?.por.find(([a]) => /^1 dilim/.test(a)) || [0, 30])[1];

// Sayaçların gün toplamına katkısı (kalori, makro, eklenen şeker).
export function sayacDegeri(g) {
  const s = g?.sayac || {};
  const d = { k: 0, p: 0, c: 0, f: 0, l: 0, s: 0, ekSeker: 0, cay: s.cay || 0, seker: s.seker || 0, ekmek: 0 };
  const ekle = (id, gram) => {
    const b = besinBy.get(id);
    if (!b || !gram) return;
    const r = gram / 100;
    d.k += b.k * r; d.p += b.p * r; d.c += b.c * r; d.f += b.f * r; d.l += (b.l || 0) * r; d.s += (b.s || 0) * r;
  };
  ekle('cay-sekersiz', d.cay * 100);
  ekle('seker', d.seker * SAYAC.sekerKupG);
  d.ekSeker = d.seker * SAYAC.sekerKupG;
  for (const [id, n] of Object.entries(s.ekmek || {})) { ekle(id, n * dilimG(id)); d.ekmek += n; }
  return d;
}

// Günün en tuzlu kalemleri (öğün kayıtları + ekmek sayacı), sodyuma göre azalan.
export function enTuzlular(a, n = 2) {
  const g = gunOku(a);
  const l = [];
  for (const o of OGUNLER) for (const e of g?.ogun?.[o.id] || []) if (e.s > 0) l.push({ ad: e.ad.replace(/ \((?!az tuzlu).*\)$/, ''), s: e.s });
  for (const [id, adet] of Object.entries(g?.sayac?.ekmek || {})) {
    const b = besinBy.get(id);
    if (b && adet) l.push({ ad: `${b.ad.replace(/ \(.*\)$/, '')} (${adet} dilim)`, s: ((b.s || 0) * adet * dilimG(id)) / 100 });
  }
  return l.sort((x, y) => y.s - x.s).slice(0, n);
}

// Tuzlu ürün rozeti: 100 g'da 700 mg+ sodyum ya da porsiyonu tuzlu içecek.
export const tuzlu = (b) => !!b && ((b.s || 0) >= 700 || ['ayran', 'ayran-light', 'salgam'].includes(b.id));

const SEBZE_YEMEGI = /zeytinyagli|turlu|ispanak|pirasa|kabak|taze fasulye|enginar|bamya|bezelye|firin sebze|izgara sebze|imam bayildi|karniyarik|dolma|sarma|salata|cacik|piyaz|kisir/;
const SEBZE_DEGIL = /patates|tursu|ketcap|salca/;
// Öğün kayıtlarından sebze-meyve porsiyonu (≈ 80 g = 1 porsiyon, kalem başına en fazla 2) + elle eklenen.
// Bir öğün kaleminin sebze-meyve porsiyonu (kalem başına en fazla 2; tabak modeli de kullanır, js/beslenmeKalite.js)
export function kalemSebzePorsiyon(e) {
  const b = e?.fid && besinBy.get(e.fid);
  if (!b || !e.g) return 0;
  const ad = b.id.replace(/-/g, ' ');
  const sayilir = (b.kat === 'Meyve' && !/^kuru|hurma/.test(ad)) || (b.kat === 'Sebze' && !SEBZE_DEGIL.test(ad)) || (b.kat === 'Ev Yemekleri' && SEBZE_YEMEGI.test(ad));
  return sayilir ? Math.min(2, e.g / SAYAC.sebzePorsiyonG) : 0;
}
export function sebzeMeyve(a) {
  const g = gunOku(a);
  let otomatik = 0;
  for (const o of OGUNLER) for (const e of g?.ogun?.[o.id] || []) otomatik += kalemSebzePorsiyon(e);
  otomatik = Math.floor(otomatik * 2) / 2;
  const elle = g?.sayac?.sebze || 0;
  return { otomatik, elle, toplam: otomatik + elle };
}

// Eklenen şeker (g): çay sayacı + şeker kayıtları + şekerli çay/kahve.
export function eklenenSeker(a) {
  const g = gunOku(a);
  let toplam = sayacDegeri(g).ekSeker;
  for (const o of OGUNLER) {
    for (const e of g?.ogun?.[o.id] || []) {
      if (e.fid === 'seker') toplam += e.g || 0;
      else if (e.fid === 'cay-sekerli') toplam += SAYAC.sekerKupG * (e.mik || 1);
      else if (e.fid === 'turk-kahvesi-sekerli') toplam += 5 * (e.mik || 1);
    }
  }
  return toplam;
}

// ---------- Gün toplamları ----------
export function gunToplam(a) {
  const g = gunOku(a);
  const t = { k: 0, p: 0, c: 0, f: 0, l: 0, s: 0, yakilan: 0, su: g?.su || 0, kayit: 0 };
  if (!g) return t;
  for (const o of OGUNLER) {
    for (const e of g.ogun?.[o.id] || []) {
      t.k += e.k; t.p += e.p; t.c += e.c; t.f += e.f; t.l += e.l || 0; t.s += e.s || 0;
      t.kayit++;
    }
  }
  // Çay, şeker ve ekmek sayaçları da günün toplamına girer.
  const sy = sayacDegeri(g);
  if (sy.cay || sy.seker || sy.ekmek) {
    t.k += sy.k; t.p += sy.p; t.c += sy.c; t.f += sy.f; t.l += sy.l; t.s += sy.s;
    t.kayit++;
  }
  t.yakilan = (g.hareket || []).reduce((a, h) => a + (h.kcal || 0), 0) + adimKcal(g.adim || 0);
  return t;
}
export function ogunToplam(liste) {
  return liste.reduce((a, e) => ({ k: a.k + e.k, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { k: 0, p: 0, c: 0, f: 0 });
}

// Bir besinin seçilen gramajdaki değerleri.
// Günlük lif hedefi (17 Aralık, koordinatör kararı): kadında 25 g, erkekte 30 g. Kaynaklar dosya sonunda (Lif).
export const lifHedefi = (p) => (p?.cinsiyet === 'k' ? LIF_EN_AZ : 30);

export function besinDeger(b, g) {
  const r = g / 100;
  const y = (x, n = 1) => Math.round((x || 0) * r * 10 ** n) / 10 ** n;
  return { k: Math.round(b.k * r), p: y(b.p), c: y(b.c), f: y(b.f), l: y(b.l), s: Math.round((b.s || 0) * r) };
}

// Noom benzeri renk: kalori yoğunluğu (kcal/100 g).
export function yogunluk(b) {
  const sivi = b.kat === 'İçecekler' || b.kat === 'Kahve & Çay';
  const k = b.k;
  if (sivi) return k <= 20 ? 'yesil' : k <= 60 ? 'sari' : 'turuncu';
  return k <= 100 ? 'yesil' : k <= 240 ? 'sari' : 'turuncu';
}

// ---------- Hareket ----------
// MET değerleri: Ainsworth ve ark., 2011 Compendium of Physical Activities.
export const HAREKETLER = [
  { id: 'yuruyus-yavas', ad: 'Yürüyüş (yavaş)', met: 2.8 },
  { id: 'yuruyus', ad: 'Yürüyüş (tempolu)', met: 4.3 },
  { id: 'yuruyus-yokus', ad: 'Yokuş / eğimli bant', met: 6.0 },
  { id: 'kosu', ad: 'Hafif koşu', met: 7.0 },
  { id: 'bisiklet', ad: 'Bisiklet (orta)', met: 6.8 },
  { id: 'kondisyon-bisiklet', ad: 'Kondisyon bisikleti', met: 5.5 },
  { id: 'eliptik', ad: 'Eliptik', met: 5.0 },
  { id: 'yuzme', ad: 'Yüzme (orta)', met: 5.8 },
  { id: 'agirlik', ad: 'Ağırlık antrenmanı', met: 5.0 },
  { id: 'merdiven', ad: 'Merdiven çıkma', met: 8.0 },
  { id: 'futbol', ad: 'Halı saha', met: 7.0 },
  { id: 'basketbol', ad: 'Basketbol', met: 6.5 },
  { id: 'tenis', ad: 'Tenis / padel', met: 7.3 },
  { id: 'yoga', ad: 'Yoga / esneme', met: 2.5 },
  { id: 'pilates', ad: 'Pilates', met: 3.0 },
  { id: 'dans', ad: 'Dans', met: 5.0 },
  { id: 'ev', ad: 'Ev işi / temizlik', met: 3.3 },
  { id: 'bahce', ad: 'Bahçe işi', met: 4.0 },
];
// Net kalori: dinlenme harcaması (1 MET) zaten TDEE'de sayıldığı için düşülür.
export function hareketKcal(met, dk, kg = store.get().profil.kilo) {
  return Math.round((met - 1) * kg * (dk / 60));
}
// Adım: adım boyu ≈ boy × 0,415; yürüyüşün net maliyeti ≈ 0,5 kcal/kg/km.
export function adimKcal(adim, p = store.get().profil) {
  if (!adim) return 0;
  const km = (adim * p.boy * 0.415) / 100000;
  return Math.round(km * p.kilo * 0.5);
}
export function adimKm(adim, p = store.get().profil) {
  return (adim * p.boy * 0.415) / 100000;
}

// ---------- Trend (Happy Scale / Hacker's Diet yöntemi) ----------
// Eksik günleri doğrusal doldurup üstel hareketli ortalama (α = 0,1) alır.
export function trend(tarti = store.get().tarti) {
  if (!tarti.length) return [];
  const sonuc = [];
  let onceki = tarti[0];
  let ema = tarti[0].kg;
  sonuc.push({ t: onceki.t, kg: onceki.kg, trend: ema });
  for (let i = 1; i < tarti.length; i++) {
    const x = tarti[i];
    const fark = gunFarki(onceki.t, x.t);
    for (let d = 1; d <= fark; d++) {
      const ara = onceki.kg + ((x.kg - onceki.kg) * d) / fark;
      ema = ema + 0.1 * (ara - ema);
    }
    sonuc.push({ t: x.t, kg: x.kg, trend: ema });
    onceki = x;
  }
  return sonuc;
}

// Haftalık değişim: son 14–28 gündeki trendin eğimi (kg/hafta, negatif = kayıp).
export function haftalikHiz(gun = 21) {
  const tr = trend();
  if (tr.length < 2) return null;
  const son = tr[tr.length - 1];
  const sinir = gunEkle(son.t, -gun);
  const bas = tr.find((x) => x.t >= sinir) || tr[0];
  const d = gunFarki(bas.t, son.t);
  if (d < 7) return null;
  return ((son.trend - bas.trend) / d) * 7;
}

// Projeksiyon (Hall ve ark. 2011, BILIM_PLANI §2.5): bugünkü trend kilodan, haftalık kontrol kuralıyla (her hafta
// hedef = bakım − açık, güvenlik sınırları aynı) model üzerinde gün gün ilerler. Bant: kullanıcı hedefin %90'ında
// (iyimser) ya da %110'unda (kötümser) yerse. Ayrıca hedef kilodaki bakım kalorisi. Sonuç gün içinde önbellekte.
let tahminOnb = null;
export function hallYolu(p, baslangicKg, oran = 1, { gun = 1095, yag = null } = {}) {
  const erkek = p.cinsiyet !== 'k';
  const h = new Hall({ kilo: baslangicKg, boy: p.boy, yas: p.yas || 35, erkek, pal: p.aktivite || 1.375, yagYuzde: yag ?? yagDurumu(p, null, baslangicKg).oran });
  const taban = erkek ? 1500 : 1200;
  // plan() ile aynı sınırlar: insülin / şeker ilacında hız en çok Dengeli, açık ≤ bakımın %20'si ve ≤ 500 kcal
  // (İnceleme 1, madde 1: kurulumdaki tarih ile kcal aynı hesaptan gelsin)
  const insulin = !!p.saglik?.insulin;
  const hiz = insulin || hizliKapali({ ...p, kilo: baslangicKg }) ? Math.min(p.hiz || 0.75, HIZLI_SINIR.enCok) : p.hiz || 0.75;
  const yol = [{ g: 0, kg: h.kilo }];
  let hedef = 0, varis = null;
  for (let d = 0; d < gun; d++) {
    if (d % 7 === 0) {
      const bakim = h.bakim();
      let acik = Math.min((h.kilo * hiz / 100) * kgEnerji(h.F) / 7, 1000, bakim * 0.3);
      if (insulin) acik = Math.min(acik, bakim * SAGLIK_SINIR.insulinAcikOran, SAGLIK_SINIR.insulinAcikUst);
      hedef = Math.max(taban, bakim - acik);
    }
    h.gun(hedef * oran, hedef * oran * 0.5);
    if (d % 7 === 6) yol.push({ g: d + 1, kg: h.kilo });
    if (varis == null && h.kilo <= (p.hedefKilo || 0)) { varis = d + 1; break; }
  }
  return { yol, varis, son: h };
}
// Kilo koridoru (GRAFIK.md §7): Hall modeli projeksiyonu ilk tartıdan, planlanan kaloriyle; genişlik ±(0,35 + 0,018 × gün) kg,
// en çok ±2 kg. Model yoksa hedef hızıyla doğrusal yol. Gün gün [{ t, alt, ust }] (uzun dönemde seyreltilir).
export function kiloKoridoru(p, s, bas, bit) {
  const ilk = s.tarti[0];
  if (!ilk || kayitModu(p)) return null; // Sıra 0: kayıt modunda kilo verme yolu çizilmez
  const toplam = gunFarki(ilk.t, bit);
  if (toplam < 1) return null;
  let kgAt;
  const hk = etkinHedefKilo(p);
  const vermek = !kiloVermeEngeli(p) && p.hedefKilo && hk < ilk.kg - 0.5;
  if (vermek && hk !== p.hedefKilo) p = { ...p, hedefKilo: hk };
  const yol = vermek ? hallYolu(p, ilk.kg, 1, { gun: toplam + 7 }).yol : null;
  if (yol?.length >= 2) {
    kgAt = (g) => { let a = yol[0]; for (const b of yol) { if (b.g >= g) { const o = b.g === a.g ? 0 : (g - a.g) / (b.g - a.g); return a.kg + (b.kg - a.kg) * o; } a = b; } return Math.max(p.hedefKilo, yol.at(-1).kg); };
  } else {
    const haftalik = vermek ? (ilk.kg * (p.hiz || 0.75)) / 100 : 0;
    kgAt = (g) => Math.max(vermek ? p.hedefKilo : -Infinity, ilk.kg - (haftalik / 7) * g);
  }
  const g0 = Math.max(0, gunFarki(ilk.t, bas)), adim = toplam - g0 > 150 ? 3 : 1;
  const l = [];
  for (let g = g0; g <= toplam; g += adim) {
    const m = kgAt(g), w = Math.min(2, 0.35 + 0.018 * g);
    l.push({ t: gunEkle(ilk.t, g), alt: m - w, ust: m + w });
  }
  if (l.at(-1)?.t !== bit) { const m = kgAt(toplam), w = Math.min(2, 0.35 + 0.018 * toplam); l.push({ t: bit, alt: m - w, ust: m + w }); }
  // Tartı günlerinde tam değer (bölge sınıflaması için)
  for (const x of s.tarti) if (x.t >= bas && x.t <= bit && !l.some((k) => k.t === x.t)) { const g = gunFarki(ilk.t, x.t), m = kgAt(g), w = Math.min(2, 0.35 + 0.018 * g); l.push({ t: x.t, alt: m - w, ust: m + w }); }
  return l.sort((a, b) => (a.t < b.t ? -1 : 1));
}

// Kilo kartı özeti (İnceleme 3, madde 3): Bugün kilo kartı, İlerleme kilo kartı ve haftalık özet aynı kuralı buradan alır.
// İlk hafta: 7'den az tartı ya da ilk tartıdan bu yana 10 günden kısa → tartı noktaları yan yana, çizgi ve bant yok;
// büyük sayı son tartı, altında ilk tartıdan fark. Sonrası: tartı noktaları soluk, trend çizgisi üstte; büyük sayı son tartı,
// altında trend. Y ekseni yalnız veriden (tartı ve trend; koridor değil), en az 1,5 kg; koridor çizimde bu aralığa kırpılır.
// haftalik: son 7 günde trendin değişimi (kg; haftalık özetteki "Kilo trendi" ile aynı hesap). yon: 'azalis' | 'artis' | 'sabit'
// (0,1 kg'a yuvarlanmış değere göre; çip azalışta yeşil, diğerlerinde nötr).
// bugun: ilk hafta ve haftalık değişimin günü. bas–bit: noktaların penceresi (varsayılan son 30 gün; ilk haftada bütün tartılar).
export const KILO_ILK_HAFTA = { tarti: 7, gun: 10 };
export const KILO_Y_EN_AZ = 1.5;
export function kiloOzeti(s = store.get(), { bugun = anahtar(), bas = null, bit = null } = {}) {
  // İçe aktarılan veride sıra garanti değil: tarihe göre sırala (çapraz inceleme)
  const tartilar = (s.tarti || []).filter((x) => x.t <= bugun && Number.isFinite(x.kg)).sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
  if (!tartilar.length) return null;
  const ilk = tartilar[0], son = tartilar.at(-1);
  const tr = trend(tartilar);
  const ilkHafta = tartilar.length < KILO_ILK_HAFTA.tarti || gunFarki(ilk.t, bugun) < KILO_ILK_HAFTA.gun;
  const trendAt = (a) => { let v = null; for (const x of tr) { if (x.t <= a) v = x.trend; else break; } return v; };
  const t1 = trendAt(bugun), t0 = trendAt(gunEkle(bugun, -7));
  // "Bu hafta" yalnız iki uçta da veri varsa: son tartı son 7 günde ve 7–14 gün önce en az bir tartı. Yoksa uzun aradaki
  // değişim "bu hafta" diye görünürdü (60 gün ara + bir tartı = "−5,2 kg bu hafta"; çapraz inceleme).
  const yakin = son.t >= gunEkle(bugun, -7);
  const onceki = tartilar.some((x) => x.t >= gunEkle(bugun, -14) && x.t <= gunEkle(bugun, -7));
  const haftalik = ilkHafta || t0 == null || !yakin || !onceki ? null : t1 - t0;
  const onda = haftalik == null ? null : Math.round(haftalik * 10);
  const yon = onda == null ? null : onda < 0 ? 'azalis' : onda > 0 ? 'artis' : 'sabit';
  const pBit = ilkHafta ? bugun : bit || bugun;
  // Varsayılan pencere son 30 gün; seyrek tartıda en az son 7 tartı görünsün (uzun aradan sonra grafik boş kalmasın)
  const yedinci = tr.at(-Math.min(tr.length, KILO_ILK_HAFTA.tarti))?.t;
  const pBas = ilkHafta ? ilk.t : bas || [gunEkle(pBit, -29), yedinci].sort()[0];
  const noktalar = tr.filter((x) => x.t >= pBas && x.t <= pBit).map((x) => ({ t: x.t, kg: x.kg, trend: x.trend }));
  // Y aralığı: yalnız görünen tartılar (ilk haftada) ya da tartılar + trend; %20 pay, en az 1,5 kg, ortalanmış
  const degerler = noktalar.flatMap((x) => (ilkHafta ? [x.kg] : [x.kg, x.trend]));
  let yAralik = null;
  if (degerler.length) {
    const mn = Math.min(...degerler), mx = Math.max(...degerler);
    const gen = Math.max(KILO_Y_EN_AZ, (mx - mn) * 1.2), orta = (mn + mx) / 2;
    yAralik = [orta - gen / 2, orta + gen / 2];
  }
  const koridor = !ilkHafta && noktalar.length ? kiloKoridoru(s.profil, s, pBas, pBit) : null;
  return {
    ilkHafta, ilk: { t: ilk.t, kg: ilk.kg }, son: { t: son.t, kg: son.kg }, adet: tartilar.length,
    ilkFark: son.kg - ilk.kg, gun: gunFarki(ilk.t, bugun) + 1, trend: tr.at(-1).trend, haftalik, yon, noktalar, yAralik, koridor, bas: pBas, bit: pBit,
  };
}
export function tahmin() {
  const s = store.get();
  let p = s.profil;
  const tr = trend();
  if (!tr.length || !p.hedefKilo || kayitModu(p)) return null; // Sıra 0: kayıt modunda varış tahmini yok
  if (kiloVermeEngeli(p)) return null; // Diyetisyen denetimi P0-1/2: kilo verme önerilmiyor, varış tarihi yok
  if (etkinHedefKilo(p) !== p.hedefKilo) p = { ...p, hedefKilo: etkinHedefKilo(p) };
  const simdi = tr[tr.length - 1].trend;
  const kalan = simdi - p.hedefKilo;
  if (kalan <= 0) return { ulasti: true };
  const hiz = haftalikHiz();
  const anah = `${anahtar()}|${simdi.toFixed(2)}|${p.hedefKilo}|${p.hiz}|${p.aktivite}|${s.olcum.length}`;
  if (tahminOnb?.anah === anah) return tahminOnb.sonuc;
  const orta = hallYolu(p, simdi, 1), iyi = hallYolu(p, simdi, 0.9), kotu = hallYolu(p, simdi, 1.1);
  const tarih = (g) => { if (g == null) return null; const d = new Date(); d.setDate(d.getDate() + g); return d; };
  const bakimKg = { ...p, kilo: p.hedefKilo };
  const hb = new Hall({ kilo: p.hedefKilo, boy: p.boy, yas: p.yas || 35, erkek: p.cinsiyet !== 'k', pal: p.aktivite || 1.375, yagYuzde: yagDurumu(bakimKg, null, p.hedefKilo).oran });
  const sonuc = {
    kalan, hiz, model: 'hall',
    hafta: orta.varis != null ? orta.varis / 7 : null, tarih: tarih(orta.varis),
    iyimser: tarih(iyi.varis), kotumser: tarih(kotu.varis),
    bakim: Math.round(hb.bakim() / 10) * 10,
    yol: orta.yol, yolIyi: iyi.yol, yolKotu: kotu.yol,
  };
  tahminOnb = { anah, sonuc };
  return sonuc;
}

// ---------- Uyarlanabilir TDEE: Kalman filtresi (enerji 2.0, BILIM_PLANI §2.3) ----------
// Durum: W = su dalgası ayıklanmış doku kilosu, T = yazılan kaloriyle denk günlük harcama. Eksik yazmayı kendiliğinden
// telafi eder (T "yazılana göre" harcamadır). Yalnızca tamamlanmış günler "yazılı" sayılır; diğerleri son 7 yazılı günün
// ortalamasıyla, yüksek belirsizlikle. Her gün geçmiş baştan hesaplanır (saklanan ara durum yok), günde bir önbellek.
// Kırpma bandı yok; T formülün 0,6–1,5 katı dışındaysa "bekçi": hedef değişmez, koç kartı sorar.
// Güven T_sd'den: < 120 yüksek, < 220 orta. Harmanlama (yüksek → veri, orta → yarı yarıya) plan()'da aynı.
export const TDEE_AYAR = { bekciAlt: 0.6, bekciUst: 1.5, enAzKayitli: 7, suDonemi: 14, suGurultu: 2, surum: 3 };

// Gün "tamamlanmış" sayılır: kullanıcı "Günü tamamla" dediyse ya da üç ana öğünün hepsi yazılmışsa.
// Eksik kayıtlı günler harcamayı olduğundan düşük gösterir; bu yüzden hesaba yalnızca bunlar girer.
export function tamamlanmis(a) {
  const g = gunOku(a);
  if (!g || g.tahmini) return false; // tahmini girilen gün gerçek kayıt değil
  if (g.tamam) return true;
  return ['kahvalti', 'ogle', 'aksam'].every((o) => g.ogun?.[o]?.length);
}

// Kalman girdisi: ilk tartıdan düne kadar her gün { yazilan, tarti } (aynı gün tek tartı: store zaten günlük)
export function enerjiGunleri(bugun = anahtar(), s = store.get()) {
  if (!s.tarti.length) return { gunler: [], bas: null };
  const bas = s.tarti[0].t, dun = gunEkle(bugun, -1);
  const tartiGun = new Map(s.tarti.map((x) => [x.t, x.kg]));
  const gunler = [];
  for (let a = bas; a <= dun; a = gunEkle(a, 1)) {
    let yazilan = null;
    if (tamamlanmis(a)) { const k = gunToplam(a).k; if (k >= 500) yazilan = k; }
    // Diyetin ilk 14 günü: tartı düşüşünün büyük kısmı glikojen ve su; bu tartılar yüksek gürültüyle (2 kg) girer
    // Y3: hs = hafta sonu (Cmt/Paz); Kalman boş günü aynı türden son 4 kayıtla doldurur (referans.py)
    const gt = tarihten(a).getDay();
    gunler.push({ t: a, yazilan, tarti: tartiGun.get(a) ?? null, hs: gt === 0 || gt === 6, ...(gunFarki(bas, a) < TDEE_AYAR.suDonemi ? { r: TDEE_AYAR.suGurultu } : {}) });
    if (gunler.length > 730) gunler.shift();
  }
  return { gunler, bas };
}

// Filtrenin gün gün çıktısı; "Gerçek harcaman" sayısı ve haftalık çizgisi (harcamaHaftalari) aynı hesaptan gelir
function harcamaYolu(gunler, s) {
  const ilk = { ...s.profil, kilo: s.tarti[0].kg };
  return kalman(gunler, tdeeFormul(ilk), yagDurumu(ilk, null, ilk.kilo).F);
}
// Y-04: harcamanın haftalık değerleri (eskiden bugüne, en çok 12 hafta; son nokta dünün değeri = kartın sayısı). Her
// nokta o gün bilinen harcamadır. Diyetin ilk 14 günü (su dalgası), 7 tamamlanmış günden önce ve güveni düşük haftalar
// girmez. En az 3 hafta yoksa boş liste: kart çizgisiz, bugünkü hâliyle kalır.
export const HARCAMA_CIZGI = { hafta: 12, enAz: 3 };
export function harcamaHaftalari(bugun = anahtar(), s = store.get()) {
  if (!s.tarti.length || kayitModu(s.profil)) return [];
  const { gunler } = enerjiGunleri(bugun, s);
  if (!gunler.length) return [];
  const out = harcamaYolu(gunler, s);
  const l = [];
  for (let i = gunler.length - 1; i >= TDEE_AYAR.suDonemi && l.length < HARCAMA_CIZGI.hafta; i -= 7) {
    if (guvenDuzeyi(out[i].T_sd) === 'dusuk' || gunler.slice(0, i + 1).filter((g) => g.yazilan != null).length < TDEE_AYAR.enAzKayitli) break;
    l.unshift({ t: gunler[i].t, y: Math.round(out[i].T), sd: Math.round(out[i].T_sd) });
  }
  return l.length >= HARCAMA_CIZGI.enAz ? l : [];
}

export function uyarlanabilirHam(bugun = anahtar()) {
  const s = store.get();
  const p = s.profil;
  const A = TDEE_AYAR;
  if (!s.tarti.length) return null;
  const { gunler, bas } = enerjiGunleri(bugun, s);
  const formul = tdeeFormul(p);
  const hazirTarih = gunEkle(bas, 28) > bugun ? gunEkle(bas, 28) : gunEkle(bugun, 7);
  if (!gunler.length) return { tdee: null, guven: 'dusuk', hazirTarih, tamamGun: 0, sure: 0, kayitliToplam: 0, sonTartiYeni: true };
  const out = harcamaYolu(gunler, s);
  const son = out[out.length - 1];
  const son28 = gunler.slice(-28);
  const tamamGun = son28.filter((g) => g.yazilan != null).length;
  const kayitliToplam = gunler.filter((g) => g.yazilan != null).length;
  const tartilar = son28.filter((g) => g.tarti != null);
  const ortalama = tamamGun ? son28.reduce((t, g) => t + (g.yazilan || 0), 0) / tamamGun : null;
  const sonTartiYeni = gunFarki(s.tarti[s.tarti.length - 1].t, gunEkle(bugun, -1)) <= 14;
  let guven = guvenDuzeyi(son.T_sd);
  if (kayitliToplam < A.enAzKayitli || !sonTartiYeni) guven = 'dusuk';
  const bekci = son.T < formul * A.bekciAlt || son.T > formul * A.bekciUst;
  const olagandisi = gunler.map((g, i) => (g.tarti != null && out[i].yenilik != null && Math.abs(out[i].yenilik) > 4 ? g.t : null)).filter(Boolean);
  const w28 = out[Math.max(0, out.length - 28)].W;
  return {
    tdee: Math.round(son.T), tdee_sd: Math.round(son.T_sd), ham: Math.round(son.T), formul: Math.round(formul), bekci,
    ortalama: ortalama != null ? Math.round(ortalama) : null, degisim: son.W != null && w28 != null ? son.W - w28 : null, doku: son.W,
    sure: gunler.length, tamamGun, oran: tamamGun / Math.max(1, son28.length), tartiSay: tartilar.length, guven, hazirTarih, olagandisi,
    kayitliToplam, sonTartiYeni,
  };
}

// Denetim 8 / C31 (K3): harcamanın öğrenme çubuğu, güvenin gerçek koşuluna bağlı (uyarlanabilirHam): en az
// TDEE_AYAR.enAzKayitli (7) tamamlanmış gün, son 14 günde tartı ve belirsizlik < 220 kcal (guvenDuzeyi 'orta').
// Sıra 2 / E2: çubuk etiketle aynı ölçüyü gösterir ("Tamamlanan gün n/7" → dolum n/7; 7/7 tam dolu). eksik: hangi koşul
// eksik ('gun' | 'tarti' | 'belirsiz'). Alt cümle (ogrenmeCumlesi) gerçek koşulu söyler: 7 gün dolunca hedef hemen
// değişmez, belirsizlik düşene kadar tartılar gerekir; bu yüzden gün ya da tarih sözü verilmez.
export const OGRENME_GUN = TDEE_AYAR.enAzKayitli;
export function ogrenmeIlerleme(u) {
  const gun = Math.max(0, Math.min(OGRENME_GUN, u?.kayitliToplam || 0));
  const tamam = !!u && u.tdee != null && u.guven !== 'dusuk';
  const eksik = tamam ? null : gun < OGRENME_GUN ? 'gun' : u?.sonTartiYeni === false ? 'tarti' : 'belirsiz';
  return { gun, toplam: OGRENME_GUN, tamam, eksik, oran: tamam ? 1 : gun / OGRENME_GUN };
}
export const OGRENME_EKSIK = { tarti: 'Son tartı 14 günden eski', belirsiz: 'Tartılar henüz az' };
export function ogrenmeCumlesi(og) {
  if (og.tamam) return 'Hedefin bu harcamaya göre ayarlanıyor.';
  if (og.eksik === 'gun') return `${og.toplam - og.gun} gün daha tamamla; hedefin tartıldıkça ayarlanır.`;
  if (og.eksik === 'tarti') return 'Yeniden tartıl; hedefin tartıldıkça ayarlanır.';
  return 'Harcaman netleşiyor; hedefin tartıldıkça ayarlanır.';
}

// ---------- Y2: Sağlık güvenliği (docs/bilim/GEMINI_DEGERLENDIRME.md) ----------
// Tansiyon kuralları saglik.js'te, değişmedi. Kırmızı renk yalnız bu uyarılarda; metinler suçlamasız, "tanı değil".
export const SAGLIK_SINIR = {
  insulinAcikOran: 0.2, insulinAcikUst: 500, // insülin / şeker düşürücü ilaç: açık ≤ TDEE %20 ve ≤ 500 kcal
  bobrekProtein: 0.8, // g/kg hedef kilo
  hizliKayipYuzde: 1.5, hizliKayipHafta: 3, ilkGun: 14, // ilk 14 günden sonra art arda 3 hafta > %1,5/hafta
  kisitlamaOran: 0.8, kisitlamaGun: 5, // art arda 5 tamamlanmış gün alım < tabanın %80'i (E 1.200, K 960)
};
// Hız seçilebilir mi? İnsülin kullananda "Hızlı" kapalı.
// Kilitli hızın tek satır nedeni (UYARI_KARTLARI: "Soluk gri bırakıp açıklamasız geçme"), açıksa null.
// İnsülinde "Hızlı" kapalı; hızlı kayıp uyarısında hız yavaşlatıldıysa 4 hafta daha hızlı seçenekler kapalı.
export const HIZ_KILIT_GUN = 28;
export function hizKilidi(p, v, bugun = anahtar()) {
  if (p.saglik?.insulin && v >= 1) return 'İlacın nedeniyle kapalı';
  if (v >= 1 && hizliKapali(p)) return hizliKapali(p);
  const hy = p.hizYavasla;
  if (hy && hy.yeni < hy.once && v > hy.yeni && gunFarki(hy.tarih, bugun) < HIZ_KILIT_GUN) return 'Hızlı kayıp uyarısı nedeniyle 4 hafta kapalı';
  return null;
}
export const hizSecilebilir = (p, v, bugun) => !hizKilidi(p, v, bugun);

// Hız seçenekleri (kurulum ve Profil). Her seçeneğin kcal'i ve haftalık hızı plan()'dan, varış günü ve yolu aynı sınırlarla
// hallYolu()'ndan gelir. Çelişki kuralı (24 Aralık): iki seçenek ekranda hiçbir zaman aynı haftalık hızı göstermez. Güvenlik
// sınırı (ilaç, taban, açık tavanı, yaş, sağlıklı kilo) ya da yuvarlama ikisini eşitliyorsa tek seçenek kalır: aynı kcal'de
// Dengeli (önerilen), kcal farklıysa kişinin seçtiği. `degerler` gruptaki hız değerleri, `sinir` nedeni.
// kayitli: kurulumu bitmiş kişinin kendi verisi: harcama gerçek kayıtlardan, yol son kilo trendinden (Bugün, Planım, İlerleme
// ve Mebran'daki sayılarla aynı).
export function hizSecenekleri(t, bugun = anahtar(), { kayitli = false } = {}) {
  const kayit = kayitli ? store.get().profil : null, son = kayitli ? trend().at(-1)?.trend : null;
  const ayniKisi = kayit && ['cinsiyet', 'yas', 'boy', 'kilo', 'hedefKilo', 'aktivite', 'uyarlanabilir', 'mod'].every((k) => kayit[k] === t[k]) && !!kayit.saglik?.insulin === !!t.saglik?.insulin;
  const l = [];
  for (const h of HIZLAR) {
    const kilit = hizKilidi(t, h.v, bugun);
    if (kilit) { l.push({ ...h, kilit, degerler: [h.v] }); continue; }
    const tt = { ...t, hiz: h.v, ...(kayitli ? {} : { uyarlanabilir: false }) };
    const pl = ayniKisi && kayit.hiz === h.v && (kayit.mod ?? 'kayip') === 'kayip' ? plan() : plan(tt);
    const bas = son ?? t.kilo, hk = kayitli ? etkinHedefKilo(tt) : t.hedefKilo;
    const yol = hk < bas ? hallYolu({ ...tt, hedefKilo: hk }, bas, 1, { gun: kayitli ? 1095 : 1825 }) : null;
    const x = { ...h, hedef: pl.hedef, haftalikKg: pl.haftalikKg, varisGun: yol?.varis ?? null, yol: yol?.yol ?? null, basKg: bas, hedefKg: hk, degerler: [h.v], sinir: null };
    const once = [...l].reverse().find((y) => !y.kilit);
    if (once && Math.round(once.haftalikKg * 10) === Math.round(x.haftalikKg * 10)) {
      const kalan = once.hedef !== x.hedef && [once.v, x.v].includes(t.hiz) ? (once.v === t.hiz ? once : x) : once.v === 0.75 ? once : x;
      kalan.degerler = [...once.degerler, h.v];
      kalan.sinir = pl.insulin ? 'İlacın nedeniyle hız sınırlı'
        : pl.tabanaTakildi ? `Günde en az ${pl.hedef.toLocaleString('tr-TR')} kcal sınırı nedeniyle hız sınırlı`
          : 'Güvenlik sınırı nedeniyle hız sınırlı';
      if (kalan === once) continue;
      l.splice(l.indexOf(once), 1);
    }
    l.push(x);
  }
  return l;
}
// Kayıtlı hız artık ayrı bir seçenek değilse (sınır onu daha yavaş bir hızla aynı kaloriye indiriyorsa) o seçeneğin değeri;
// değilse null. O günün sayıları değişmez, yalnız seçimin adı düzelir. Kendiliğinden hiçbir zaman hızlandırmaz; mola ve
// bakımda, hedefe varınca da dokunmaz (o günlerde bütün hızlar aynı sayıyı verir, kişinin seçimi silinmesin).
export function hizDuzeltmesi(p, bugun = anahtar()) {
  if (!p?.kurulum || kayitModu(p) || kiloVermeEngeli(p) || !(p.hiz > 0) || (p.mod ?? 'kayip') !== 'kayip' || p.kilo - etkinHedefKilo(p) <= 0.5) return null;
  if (p.hiz > HIZLI_SINIR.enCok && hizKilidi(p, p.hiz, bugun) && !(p.hizYavasla && p.hizYavasla.yeni < p.hizYavasla.once)) return HIZLI_SINIR.enCok;
  const x = hizSecenekleri(p, bugun, { kayitli: true }).find((y) => !y.kilit && y.degerler.includes(p.hiz));
  return x && x.v < p.hiz ? x.v : null;
}
export const INSULIN_NOTU = 'Kilo verirken şeker ilacının dozunun ayarlanması gerekebilir; başlamadan doktoruna söyle. Titreme, terleme, baş dönmesi olursa şekerini ölç.';

// Hızlı kayıp: ilk tartıdan 14 gün sonra başlayan, art arda 3 haftanın her birinde trend kilonun %1,5'inden fazla
// düştüyse { haftalar: [% …] }, yoksa null.
export function hizliKayip(bugun = anahtar(), s = store.get()) {
  if (kayitModu(s.profil)) return null; // Sıra 0: hız yok; kilo değişimini doktor izler
  const tr = trend(s.tarti);
  if (tr.length < 2) return null;
  const ilk = s.tarti[0].t;
  const H = SAGLIK_SINIR.hizliKayipHafta;
  if (gunFarki(ilk, bugun) < SAGLIK_SINIR.ilkGun + 7 * H) return null;
  const trendAt = (a) => { let v = null; for (const x of tr) { if (x.t <= a) v = x.trend; else break; } return v; };
  const haftalar = [];
  for (let w = 0; w < H; w++) {
    const son = trendAt(gunEkle(bugun, -7 * w)), once = trendAt(gunEkle(bugun, -7 * (w + 1)));
    if (son == null || once == null) return null;
    haftalar.push(((once - son) / once) * 100);
  }
  return haftalar.every((y) => y > SAGLIK_SINIR.hizliKayipYuzde) ? { haftalar: haftalar.reverse() } : null;
}

// Aşırı kısıtlama: dünden geriye art arda 5 tamamlanmış gün, kayıtlı alım tabanın %80'inin altında.
export function asiriKisitlama(bugun = anahtar(), s = store.get()) {
  const sinir = (s.profil.cinsiyet === 'k' ? 1200 : 1500) * SAGLIK_SINIR.kisitlamaOran;
  const gunler = [];
  for (let i = 1; i <= SAGLIK_SINIR.kisitlamaGun; i++) {
    const a = gunEkle(bugun, -i);
    if (!tamamlanmis(a)) return null;
    const k = gunToplam(a).k;
    if (!(k > 0 && k < sinir)) return null;
    gunler.push(k);
  }
  return { sinir, ortalama: Math.round(gunler.reduce((x, y) => x + y, 0) / gunler.length) };
}

// Protein önerileri (koç, takas, öneri sıralaması) böbrek hastalığında kapalı.
export const proteinOnerisiKapali = (p = store.get().profil) => !!p.saglik?.bobrek;

// ---------- Haftalık kontrol ----------
// Bu haftanın kontrol günü (profil.kontrolGunu, 0 = Pazar … 6; varsayılan 1 = Pazartesi): bugünden geriye en yakın.
export function kontrolGunuTarihi(bugun = anahtar(), gun = store.get().profil.kontrolGunu ?? 1) {
  return gunEkle(bugun, -((tarihten(bugun).getDay() - gun + 7) % 7));
}
// Eski motorun (v2) son hedefi: göçte ilk kontrol bundan en fazla 150 kcal uzaklaşır
function gecisHedefi({ acik, taban }) {
  const e = store.get().profil.eskiTdee;
  if (!e?.tdee || !['yuksek', 'orta'].includes(e.guven)) return null;
  const formul = tdeeFormul(store.get().profil);
  const t = e.guven === 'yuksek' ? e.tdee : (e.tdee + formul) / 2;
  return Math.round(Math.max(taban, t - acik) / 10) * 10;
}
// Y3: haftalık kontrol için veri yeterliliği (kontrol gününden önceki 7 gün)
export const YETERLILIK = { gun: 4, tarti: 3 };
export function haftalikYeterlilik(kontrolGunu, s = store.get()) {
  let gun = 0;
  for (let i = 1; i <= 7; i++) if (tamamlanmis(gunEkle(kontrolGunu, -i))) gun++;
  const bas = gunEkle(kontrolGunu, -7);
  const tarti = s.tarti.filter((x) => x.t >= bas && x.t < kontrolGunu).length;
  return { gun, tarti, yeterli: gun >= YETERLILIK.gun && tarti >= YETERLILIK.tarti };
}
// ---------- Ö-01: haftalık kontrolde seçim (kabul et / şimdilik kalsın) ----------
// Güncel güvenlik sınırlarının izin verdiği en düşük hedef: açık ≤ 1000 kcal ve ≤ %30, insülinde ≤ %20 ve ≤ 500, taban.
export function kontrolEnAz({ tdee, taban, insulin = false }) {
  const acikUst = Math.min(1000, tdee * 0.3, ...(insulin ? [tdee * SAGLIK_SINIR.insulinAcikOran, SAGLIK_SINIR.insulinAcikUst] : []));
  return (insulin ? Math.ceil : Math.round)(Math.max(tdee - acikUst, taban) / 10) * 10;
}
// Kilo beklenenden hızlı mı iniyor? Hızlı kayıp uyarısı, o uyarıyla yavaşlatılmış hız (4 hafta) ya da ilk 14 günden
// sonra son 3 haftanın trendi en hızlı seçenekten (haftada %1) hızlı.
function kiloHiziFazla(bugun, s) {
  const p = s.profil, hy = p.hizYavasla;
  if (hy && hy.yeni < hy.once && gunFarki(hy.tarih, bugun) < HIZ_KILIT_GUN) return true;
  if (hizliKayip(bugun, s)) return true;
  if (!s.tarti.length || gunFarki(s.tarti[0].t, bugun) < SAGLIK_SINIR.ilkGun) return false;
  const h = haftalikHiz();
  return h != null && -h > (p.kilo * HIZLAR.at(-1).v) / 100;
}
// Kontrolün seçimi: { eski, yeni, neden, secilir } ya da null (ilk kontrol, hedef değişmedi).
// Hedef düşüyorsa eski hedef daha yüksektir, kalması güvenlidir. Yükseliyorsa ve yükselişin güvenlik nedeni varsa seçim
// sunulmaz, yeni hedef hemen geçerlidir. neden: 'sinir' (eski hedef güncel sınırın altında) | 'acik' (18 yaş altı, BKİ
// sınırı ya da hedefe ulaşma: planda açık yok) | 'hiz' | 'kisitlama' (5 gün çok düşük alım). Hamilelik ve emzirmede
// kontrol hiç yapılmaz (kayitPlani). Bu hafta bir kez güvenlik için geri alınan seçim (k.geri) yeniden sunulmaz.
export function kontrolSecenegi(k, sinir, bugun = anahtar(), s = store.get()) {
  if (!k || k.onceki == null || !sinir) return null;
  const enAz = kontrolEnAz(sinir);
  const eski = k.onceki, yeni = Math.max(k.yeni ?? k.hedef, enAz);
  if (eski === yeni) return null;
  const neden = yeni < eski ? null : eski < enAz ? 'sinir' : sinir.acik <= 0 ? 'acik' : k.geri ? k.geri
    : kiloHiziFazla(bugun, s) ? 'hiz' : asiriKisitlama(bugun, s) ? 'kisitlama' : null;
  return { eski, yeni, neden, secilir: !neden };
}
export const kontrolSecimi = (pl = plan(), bugun = anahtar()) => kontrolSecenegi(pl?.kontrol, pl?.kontrolSinir, bugun);
// karar: 'kabul' | 'kalsin' | null (geri al). Dönüş: geçerli hedef; seçim sunulmuyorsa 'kalsin' uygulanmaz (null döner).
export function kontrolKarari(karar, bugun = anahtar()) {
  const pl = plan(), o = kontrolSecimi(pl, bugun);
  if (!pl.kontrol || (karar === 'kalsin' && !o?.secilir)) return null;
  store.guncelle((d) => {
    const k = d.kontroller.at(-1);
    k.yeni ??= k.hedef;
    k.hedef = karar === 'kalsin' ? o.eski : k.yeni;
    k.goruldu = !!karar;
    if (karar) k.secim = karar; else delete k.secim;
  });
  return plan().hedef;
}
// "Şimdilik kalsın" denmiş hafta: tutulan eski hedef her hesapta güncel sınırlardan yeniden geçer. Sınır yükseldiyse hedef
// sınıra çıkar; bir güvenlik nedeni doğduysa yeni hedefe geçilir ve kart nedeniyle yeniden görünür.
function kalanKontrol(k, sinir, bugun, s) {
  const o = kontrolSecenegi(k, sinir, bugun, s);
  const hedef = o?.neden ? o.yeni : Math.max(k.hedef, kontrolEnAz(sinir));
  if (hedef === k.hedef) return k;
  store.sessiz((d) => {
    const x = d.kontroller.at(-1);
    x.hedef = hedef;
    if (o?.neden) { x.geri = o.neden; x.goruldu = false; delete x.secim; }
  });
  return store.get().kontroller.at(-1);
}
export function haftalikKontrol({ ham, tdee, acik, taban, uyar, insulin = false }, bugun = anahtar()) {
  const s = store.get();
  const kg = kontrolGunuTarihi(bugun);
  const son = s.kontroller?.at(-1);
  // Bu haftanın kontrolü yapılmış: hedef sabit
  if (son && son.t >= kg) return son.secim === 'kalsin' ? kalanKontrol(son, { tdee, acik, taban, insulin }, bugun, s) : son;
  const onceki = son?.hedef ?? gecisHedefi({ acik, taban });
  let hedef = onceki == null ? ham : Math.min(onceki + 150, Math.max(onceki - 150, ham));
  // Y3 yeterlilik kapısı: kontrol gününden önceki 7 günde en az 4 tamamlanmış gün ve 3 tartı yoksa hedef değişmez.
  // Kalman arka planda öğrenmeyi sürdürür; yalnız hedef donar.
  const yeterlilik = haftalikYeterlilik(kg, s);
  if (onceki != null && !yeterlilik.yeterli) hedef = onceki;
  // Güvenlik: açık ≤ 1000 ve ≤ %30 (sınır kaydırması açığı büyütemez), taban
  hedef = Math.max(hedef, tdee - Math.min(1000, tdee * 0.3), taban);
  hedef = Math.round(hedef / 10) * 10;
  const k = { t: kg, hedef, onceki: onceki ?? null, ham, tdee: Math.round(tdee), guven: uyar?.guven || null, tdee_sd: uyar?.tdee_sd ?? null,
    ...(onceki != null && !yeterlilik.yeterli ? { yetersiz: { gun: yeterlilik.gun, tarti: yeterlilik.tarti } } : {}) };
  store.sessiz((d) => { d.kontroller = [...(d.kontroller || []), k].slice(-104); });
  return k;
}

// Günde bir kez hesaplanır ve saklanır (veri değişince sürüm anahtarı değişir). Hedefin haftalık ±150 kcal sınırı
// haftalık kontrolde (kontrolHedefi), harcamada değil.
export function uyarlanabilirTdee(bugun = anahtar()) {
  const s = store.get();
  const onb = s.profil.sonTdee;
  const imza = `${s.tarti.length}|${s.tarti.at(-1)?.t}|${s.tarti.at(-1)?.kg}|${Object.keys(s.gunler).length}`;
  if (onb && onb.t === bugun && onb.v === TDEE_AYAR.surum && onb.imza === imza && (!onb.sonuc || 'kayitliToplam' in onb.sonuc)) return onb.sonuc; // C31: eski önbellekte koşul alanları yok
  const sonuc = uyarlanabilirHam(bugun);
  store.sessiz((d) => {
    // Göç: eski motorun (v2) son harcaması bir kez saklanır; ilk haftalık kontrol hedefi ondan en fazla 150 kcal uzaklaştırır
    if (onb && onb.v < TDEE_AYAR.surum && onb.sonuc?.tdee != null && !d.profil.eskiTdee) d.profil.eskiTdee = { tdee: onb.sonuc.tdee, guven: onb.sonuc.guven };
    d.profil.sonTdee = { t: bugun, v: TDEE_AYAR.surum, imza, sonuc };
  });
  return sonuc;
}

// ---------- Günün kalori hedefi (Denetim 8 / A4: tek kaynak) ----------
// Bugün, Öğünler, öneriler, görev ve haftalık bütçe aynı sayıyı buradan alır: plan hedefi + o günün hareket payı
// (ve kullanıcı açtıysa esnek hafta sonunun günlük farkı, aşağıda esnekFark).
// Kurulumun son ekranı ve öğrenme haftasındaki "≈N" ise hareket payı olmadan plan().hedef'i gösterir (günden bağımsız).
// Not: plan() profilin son kilosuyla ve son ölçülerle (yağ oranı → kg başına enerji) hesaplanır; tartı ya da ölçü
// girildikçe hedef 10 kcal oynayabilir (ör. 114 kg → 113,1 kg: 2.020 → 2.010). Bu yüzden 1. haftada sayı "≈" ile yazılır.
export function gunHedefi(a, pl = plan()) {
  return pl.hedef + esnekFark(a, pl) + hareketEki(a, pl).kcal;
}

// ---------- 1202/ayar, Y8b: esnek hafta sonu (ANA_PLAN §4.2 b; varsayılan kapalı) ----------
// Pazartesiden perşembeye günde 100 ya da 150 kcal az, cuma ve cumartesi aynı haftalık toplamda fazla (4 × az = 2 × fazla),
// pazar değişmez. Yeni beslenme formülü değil, plan().hedef'in hafta içi dağıtımı: haftalık toplam birebir aynı.
// Güvenlik: hiçbir gün kalori tabanının (E 1500 / K 1200) ya da günlük en yüksek açığın (1000 kcal, TDEE %30) dışına çıkmaz;
// az kısmı sınıra takılırsa hafta sonunun fazlası da aynı oranda küçülür. Engel varsa (esnekEngel) fark hep 0.
// Ayar: profil.esnek = [{ kcal: 0|100|150, bas: 'YYYY-MM-DD' (pazartesi) }]. Değişiklik ilk pazartesi başlar; böylece yarım
// haftada yalnız fazla ya da yalnız az gün kalmaz ve geçmiş haftaların hedefi değişmez.
export const ESNEK = { secenek: [100, 150], az: [1, 2, 3, 4], fazla: [5, 6], enAz: 50 };
export const esnekSecimi = (p = store.get().profil, a = null) => {
  const x = (Array.isArray(p?.esnek) ? p.esnek : []).filter((e) => !a || e.bas <= a).at(-1);
  return ESNEK.secenek.includes(x?.kcal) ? x.kcal : 0;
};
// Saf: yeni seçimle ayar geçmişi (bugün pazartesiyse bugün, değilse gelecek pazartesi başlar)
export function esnekAyarla(liste, kcal, bugun = anahtar()) {
  const bas = haftaBasi(bugun) === bugun ? bugun : gunEkle(haftaBasi(bugun), 7);
  const l = (Array.isArray(liste) ? liste : []).filter((x) => x.bas < bas);
  if ((l.at(-1)?.kcal || 0) !== kcal) l.push({ kcal, bas });
  return l.slice(-30);
}
// Kapalı kalmasının nedeni (Profil'de yazılır) ya da null. Hafta bütün olarak değerlendirilir: bir günü bakım, mola ya da
// Ramazan olan haftada dağıtım yok (toplam bozulmasın).
export function esnekEngel(p = store.get().profil, pl = plan(p), a = anahtar(), s = store.get()) {
  if (pl.kayit || kayitModu(p)) return 'Bu dönemde kapalı';
  if (p.yas != null && p.yas < YETISKIN_YAS) return '18 yaş altında kapalı';
  if (pl.engel) return 'Güvenlik sınırın nedeniyle kapalı';
  if (pl.acik < 10) return 'Yalnız kilo verme döneminde açılır'; // açık yok: hedefe ulaşılmış
  const pzt = haftaBasi(a);
  for (let i = 0; i < 7; i++) {
    if (modDurumu(p, gunEkle(pzt, i)).mod !== 'kayip') return 'Yalnız kilo verme döneminde açılır';
    if (ramazanMi(gunEkle(pzt, i))) return 'Ramazan haftalarında kapalı';
  }
  const hy = p.hizYavasla;
  const yumusak = pl.insulin || pl.tabanaTakildi || (hizliKapali(p) && p.hiz > HIZLI_SINIR.enCok)
    || (hy && hy.yeni < hy.once && gunFarki(hy.tarih, pzt) < HIZ_KILIT_GUN) || s.plan?.yogunMod?.acik;
  if (yumusak) return 'Güvenlik sınırın nedeniyle kapalı';
  return esnekKesinti(ESNEK.secenek[0], p, pl) ? null : 'Günlük açığın sınırda; daha yavaş bir hızda açılır';
}
// Saf: hafta içi bir günden gerçekte kısılan kcal (10'un katı); güvenlik sınırına kadar. Sınıra 50 kcal'den az yer kaldıysa
// 0: 10–40 kcal'lik oynama anlamsız, ayar kapalı görünür.
export function esnekKesinti(kcal, p, pl) {
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  const enAz = Math.ceil(Math.max(taban, pl.tdee - Math.min(1000, pl.tdee * 0.3)) / 10) * 10;
  const k = Math.min(kcal, Math.floor((pl.hedef - enAz) / 10) * 10);
  return k >= ESNEK.enAz ? k : 0;
}
// Günün hedefine eklenen fark (kcal): eksi, sıfır ya da artı. Yalnız gunHedefi ve planGunu kullanır, ekranlar gösterir.
export function esnekFark(a, pl = plan(), s = store.get()) {
  const kcal = esnekSecimi(s.profil, a);
  if (!kcal) return 0;
  const g = tarihten(a).getDay();
  const kat = ESNEK.az.includes(g) ? -1 : ESNEK.fazla.includes(g) ? ESNEK.az.length / ESNEK.fazla.length : 0;
  return !kat || esnekEngel(s.profil, pl, a, s) ? 0 : kat * esnekKesinti(kcal, s.profil, pl);
}

// Kalori bandı (Denetim 8 / A5, K3): grafiklerdeki "Hedefte (±%7)" bandı ve haftanın özetindeki "hedefi aşmadın" sayımı
// aynı ölçütü kullanır. Aşmadın = bandın üstünde olmayan gün (charts.js bolge() ile 'ust' değil).
export const KALORI_BANT_ORAN = 0.07;
export function kaloriBandi(hedef) {
  return { alt: Math.round(hedef * (1 - KALORI_BANT_ORAN)), ust: Math.round(hedef * (1 + KALORI_BANT_ORAN)) };
}

// ---------- Hareketin hedefe eklenmesi ----------
// Hareket katsayısı zaten belli bir günlük adımı içerir; yalnızca bunun üstü sayılır.
export const ADIM_TABANI = { 1.2: 3000, 1.375: 6000, 1.55: 9000, 1.725: 12000 };
// 1. hafta (öğrenme haftası): kalori hedefi gösterilmez, yalnızca yenen yazılır. Yaprak işlev (yalnız store): program.js
// ve hikayeler.js buradan alır; hikayeler.js'in program → hikaye.js zinciri kurmaması için (Denetim 8 K3).
export function ogrenmeHaftasi(a = anahtar(), s = store.get()) {
  if (!s.program?.aktif || !s.program?.baslangic) return false;
  const n = gunFarki(s.program.baslangic, a) + 1;
  return n >= 1 && n <= 7;
}

export function hareketEki(a, pl = plan()) {
  const p = store.get().profil;
  const g = gunOku(a);
  const egzersiz = (g?.hareket || []).reduce((t, h) => t + (h.kcal || 0), 0);
  const adim = g?.adim || 0;
  const toplam = egzersiz + adimKcal(adim, p);
  if (!toplam) return { kcal: 0, toplam: 0, not: null };
  if (pl.tdeeKaynak !== 'formul') {
    return { kcal: 0, toplam, not: 'Harcaman tartı trendinden ölçülüyor; hareket ayrıca eklenmez, zaten hesabın içinde.' };
  }
  const taban = ADIM_TABANI[p.aktivite] ?? 6000;
  const fazlaAdim = Math.max(0, adim - taban);
  const kcal = Math.round((egzersiz + adimKcal(fazlaAdim, p)) * 0.5);
  let not;
  if (kcal === 0) not = `Günlük ${taban.toLocaleString('tr-TR')} adım hareket düzeyinde zaten sayılı; bunun üstündeki adımlar ve egzersiz hedefe eklenir.`;
  else not = `Egzersizin ve ${taban.toLocaleString('tr-TR')} adımın üstündeki yürüyüşün yarısı hedefe eklendi; cihaz ve formül tahminleri genelde abartılıdır.`;
  return { kcal, toplam, not };
}

// Arka arkaya kayıt girilen gün sayısı.
// ---------- Seri (BILIM_PLANI §3.3, Duolingo) ----------
// Seri = o gün bir şey kaydetmek (öğün, tartı ya da su); hedefe uymak şart değil.
// Haftada (pazartesi–pazar) 1 otomatik dondurma: tek boş gün seriyi bozmaz. İki gün üst üste boşsa seri biter.
export function kayitGunu(a, s = store.get()) {
  return gunToplam(a).kayit > 0 || (s.gunler[a]?.su || 0) > 0 || s.tarti.some((x) => x.t === a);
}
const haftaBasi = (a) => gunEkle(a, -((tarihten(a).getDay() + 6) % 7));
export function seriDurumu(bugun = anahtar(), s = store.get()) {
  let a = bugun;
  if (!kayitGunu(a, s)) a = gunEkle(a, -1); // bugün henüz bitmedi
  let gun = 0;
  const donduruldu = [];
  for (let i = 0; i < 2000; i++) {
    if (kayitGunu(a, s)) { gun++; a = gunEkle(a, -1); continue; }
    const once = gunEkle(a, -1);
    if (gun > 0 && kayitGunu(once, s) && !donduruldu.some((d) => haftaBasi(d) === haftaBasi(a))) { donduruldu.push(a); a = once; continue; }
    break;
  }
  // Dönüş: seri bittiyse (2+ boş gün) son kayıt günü ve ondan önceki seri; suçlamayan "kaldığın yerden" kartı için
  let donus = null;
  if (gun <= 1) {
    let b = gunEkle(kayitGunu(bugun, s) ? bugun : gunEkle(bugun, -1), -gun); // serinin önündeki ilk boş gün
    let bos = 0;
    while (bos < 60 && !kayitGunu(b, s)) { b = gunEkle(b, -1); bos++; }
    if (bos >= 2 && bos < 60) {
      let onceki = 0, c = b;
      while (onceki < 2000 && kayitGunu(c, s)) { onceki++; c = gunEkle(c, -1); }
      if (onceki >= 2) donus = { sonKayit: b, bosGun: bos, oncekiSeri: onceki };
    }
  }
  return { gun, donduruldu, donus };
}
export const seri = () => seriDurumu().gun;

// ---------- Tutarlılık oranı ve kayıt takvimi (ANA_PLAN §5 madde 4 ve 5, Ö-04) ----------
// Seri yerine geçmez, yanında durur: tek boş gün oranı yalnız biraz oynatır. Kayıt tanımı seriyle aynı (kayitGunu: öğün,
// su ya da tartı). Pencere: son 28 gün; bugün henüz bir şey yazılmadıysa dünde biter (süren gün eksik sayılmaz). Kiloa
// 28 günden kısa süredir kullanılıyorsa payda başlangıçtan bu yana geçen gündür.
export const TUTARLILIK = { gun: 28, hafta: 12 };
// Kullanımın ilk günü: kurulum günü ya da ondan önceye yazılmış ilk öğün / su günü. Kurulumdan önceki tartılar (içe
// aktarılan geçmiş) günü geriye çekmez; kayıt yoksa ve kurulum günü bilinmiyorsa ilk tartı.
export function kullanimBasi(bugun = anahtar(), s = store.get()) {
  const kurulum = s.profil?.baslangicTarih || null;
  const ilk = Object.keys(s.gunler || {}).filter((a) => a <= bugun && (!kurulum || a < kurulum) && (gunToplam(a).kayit > 0 || (s.gunler[a]?.su || 0) > 0)).sort()[0];
  return ilk || kurulum || s.tarti?.[0]?.t || null;
}
// { yazilan, gun, oran, bas, bit }; henüz sayılacak gün yoksa gun 0
export function tutarlilik(bugun = anahtar(), s = store.get()) {
  const bas0 = kullanimBasi(bugun, s);
  const bit = kayitGunu(bugun, s) ? bugun : gunEkle(bugun, -1);
  if (!bas0 || bas0 > bit) return { yazilan: 0, gun: 0, oran: 0, bas: null, bit: null };
  const bas = [bas0, gunEkle(bit, -(TUTARLILIK.gun - 1))].sort()[1];
  const gun = gunFarki(bas, bit) + 1;
  let yazilan = 0;
  for (let i = 0; i < gun; i++) if (kayitGunu(gunEkle(bas, i), s)) yazilan++;
  return { yazilan, gun, oran: yazilan / gun, bas, bit };
}
// Son 12 haftanın günleri, pazartesiden pazara, eski haftadan bu haftaya. Durum: 'tam' (tamamlanmis: üç ana öğün ya da
// "Günü tamamla"), 'kayit' (bir şey yazıldı), 'bos', 'bugun' (bugün, henüz kayıt yok), 'once' (kullanımdan önce), 'ileri'.
export function kayitTakvimi(bugun = anahtar(), s = store.get(), hafta = TUTARLILIK.hafta) {
  const bas = kullanimBasi(bugun, s);
  const ilk = gunEkle(haftaBasi(bugun), -7 * (hafta - 1));
  const gunler = Array.from({ length: hafta * 7 }, (_, i) => {
    const t = gunEkle(ilk, i);
    const durum = t > bugun ? 'ileri' : !bas || t < bas ? 'once' : tamamlanmis(t) ? 'tam' : kayitGunu(t, s) ? 'kayit' : t === bugun ? 'bugun' : 'bos';
    return { t, durum };
  });
  const say = (...d) => gunler.filter((g) => d.includes(g.durum)).length;
  return { gunler, hafta, tam: say('tam'), yazilan: say('tam', 'kayit'), gun: say('tam', 'kayit', 'bos') };
}

// ---------- Adım (Prompt R3): uyarlanan hedef, özet, kaynak ----------
// Uyarlanan hedef (kademeli artış koçu): son 7 günün ortalaması + 500, 500'e yuvarlı, en az 3.000, en çok 10.000; veri yoksa 5.000.
export const ADIM = { artis: 500, ust: 10000, alt: 3000, varsayilan: 5000, gun: 7 };

export function adimGunleri(bugun = anahtar(), n = 30, s = store.get()) {
  return Array.from({ length: n }, (_, i) => {
    const t = gunEkle(bugun, -(n - 1 - i));
    const g = s.gunler?.[t] ?? gunOku(t);
    return { t, adim: g?.adim || 0, kaynak: g?.adimKaynak || null };
  });
}

// Sıra 9 / P1-5 (30 günlük yolculuk denetimi): adım hedefinin TEK kaynağı. Eskiden Bugün'deki kutu son 7 günün
// ortalamasını (+500), aynı ekrandaki program görevi ise ilk haftanın ortalamasını (+1.000/hafta) gösteriyordu.
//   - Program sürerken (rehberli program açık, 1–28. gün, kayıt modu değil): program hedefi (programAdimHedefi)
//   - Değilse: son 7 günün ortalaması + 500 (ortalamaAdimHedefi)
// Üst sınır her yerde yaşa göre (adimUstSiniri): 60 yaş altı 10.000, 60 ve üstü 8.000 (Paluch 2022). Kutu, adım
// ayrıntısı, görev, İlerleme'nin Hareket kartı, Sağlık ve hikâyeler buradan okur; Planım (1.16.0) da buna bağlanır.
export const ADIM_UST_60 = 8000;
export const adimUstSiniri = (p = store.get().profil) => ((p?.yas || 0) >= 60 ? ADIM_UST_60 : ADIM.ust);
// Programın yürüyüş basamağı: ilk 7 günün (kayıtlı günler) ortalaması taban, her hafta +1.000
export const YURUYUS = { artis: 1000, varsayilanTaban: 5000 };
export function programAdimHedefi(a = anahtar(), s = store.get()) {
  const bas = s.program?.baslangic || s.profil.baslangicTarih || a;
  const ilk = [];
  // Bugün ve sonrası sayılmaz: süren günün yarım adımı 1. haftanın tabanını oynatmasın (ortalamaAdimHedefi gibi)
  const bugunA = anahtar();
  for (let i = 0; i < 7; i++) { const d = gunEkle(bas, i); if (d >= bugunA) break; const g = s.gunler?.[d] ?? gunOku(d); if (g?.adim > 0) ilk.push(g.adim); }
  const taban = ilk.length ? Math.round(ilk.reduce((x, y) => x + y, 0) / ilk.length / 500) * 500 : YURUYUS.varsayilanTaban;
  const hafta = Math.max(0, Math.floor(gunFarki(bas, a) / 7));
  const ust = adimUstSiniri(s.profil);
  return { taban, hafta: hafta + 1, hedef: Math.min(ust, Math.max(taban, taban + hafta * YURUYUS.artis)), tabanOlculdu: ilk.length > 0, ust };
}
export function ortalamaAdimHedefi(bugun = anahtar(), s = store.get()) {
  const ust = adimUstSiniri(s.profil);
  // Bugün sayılmaz (gün bitmedi); dünden geriye son 7 gün, kaydı olan günler
  const l = adimGunleri(gunEkle(bugun, -1), ADIM.gun, s).filter((x) => x.adim > 0);
  if (l.length < 3) return { hedef: Math.min(ust, ADIM.varsayilan), ortalama: null, uyarlandi: false, ust };
  const ort = l.reduce((t, x) => t + x.adim, 0) / l.length;
  const hedef = Math.max(ADIM.alt, Math.min(ust, Math.round((ort + ADIM.artis) / 500) * 500));
  return { hedef, ortalama: Math.round(ort), uyarlandi: true, ust };
}
// Program sürüyor mu (adım hedefi için): açık program, 1–28. gün, kayıt modu değil
export function adimProgramda(a = anahtar(), s = store.get()) {
  if (!s.program?.aktif || !s.program?.baslangic || kayitModu(s.profil)) return false;
  const n = gunFarki(s.program.baslangic, a) + 1;
  return n >= 1 && n <= PROGRAM.length;
}
// Dönüş: { hedef, kaynak: 'program' | 'ortalama', ortalama, uyarlandi, ust, hafta?, taban? }
// ortalama: son 7 günün ortalaması (programda da hesaplanır; adım hikâyesi çizer)
export function adimHedefi(bugun = anahtar(), s = store.get()) {
  const o = ortalamaAdimHedefi(bugun, s);
  if (!adimProgramda(bugun, s)) return { ...o, kaynak: 'ortalama' };
  const p = programAdimHedefi(bugun, s);
  return { hedef: p.hedef, kaynak: 'program', ortalama: o.ortalama, uyarlandi: o.uyarlandi, ust: p.ust, hafta: p.hafta, taban: p.taban, tabanOlculdu: p.tabanOlculdu };
}

export function adimOzeti(bugun = anahtar(), n = 7, s = store.get()) {
  const l = adimGunleri(bugun, n, s);
  const dolu = l.filter((x) => x.adim > 0);
  const ort = dolu.length ? Math.round(dolu.reduce((t, x) => t + x.adim, 0) / dolu.length) : 0;
  const enIyi = dolu.reduce((m, x) => (!m || x.adim > m.adim ? x : m), null);
  return { gunler: l, ortalama: ort, enIyi, kayitli: dolu.length };
}

// İlerleme'nin Hareket kartı (R7, İ-33): son 8 haftanın günlük ortalama adımı, başlangıçtan önceki haftalar yok.
// Denetim 8 / C30: adım yalnız bu haftadaysa (ilk hafta) tek sütun yerine son 7 günün günlük çubukları ('gunluk');
// tek dolu hafta geçmişteyse (ör. 9–11 gün önce) haftalık kutular kalır (K3).
export function hareketGorunumu(bugun = anahtar(), s = store.get()) {
  const hBas = s.profil?.baslangicTarih || Object.keys(s.gunler || {}).sort()[0] || bugun;
  const haftalar = Array.from({ length: 8 }, (_, i) => {
    const sonGun = gunEkle(bugun, -7 * (7 - i));
    const l = adimGunleri(sonGun, 7, s).filter((x) => x.adim > 0);
    return { sonGun, ort: l.length ? Math.round(l.reduce((t, x) => t + x.adim, 0) / l.length) : 0, gun: l.length };
  }).filter((h, i) => i === 7 || h.gun || h.sonGun >= hBas);
  const dolu = haftalar.filter((h) => h.gun).length;
  return { tur: !dolu ? 'bos' : dolu === 1 && haftalar.at(-1).gun > 0 ? 'gunluk' : 'haftalik', haftalar, gunler: adimGunleri(bugun, 7, s), hedef: adimHedefi(bugun, s).hedef };
}

// "Saatinden, 09:40" / "Telefondan, 09:40" / "Elle girildi": kutunun alt satırı
export function adimKaynagi(tarih = anahtar(), s = store.get()) {
  const g = s.gunler?.[tarih];
  if (!g?.adim) return null;
  // Telefonun sayacı açıldığı andan sayar: o gün yarımdır ve bu yazılır (önceki günler boştur, 0 değil)
  const telBas = s.saatKur?.telBas ? new Date(s.saatKur.telBas) : null;
  if (telBas && anahtar(telBas) === tarih && (g.adimKaynak === 'tel' || (g.adimKaynak === 'hc' && g.adimYer === 'tel'))) return `Telefonundan, ${telBas.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} sonrası`;
  if (g.adimKaynak === 'tel') return 'Telefonundan';
  if (g.adimKaynak === 'hc') {
    // 1202/ayar: eşitleme bugün değilse gün de yazılır ("dün 05:07"; yalnız saat bugünkü sanılıyordu)
    const senk = s.hc?.sonSenk ? new Date(s.hc.sonSenk) : null, fark = senk ? gunFarki(anahtar(senk), tarih) : 0;
    const gunu = fark === 1 ? 'dün ' : fark > 1 ? `${senk.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} ` : '';
    const saat = senk ? gunu + senk.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : null;
    // Kaynağı bilinen günde yalnız o söylenir: telefonun sayacı "Saatinden" görünüyordu
    const yer = g.adimYer === 'tel' ? 'Telefonundan' : g.adimYer === 'saat' ? 'Saatinden' : g.adimKaynakAd ? g.adimKaynakAd : s.saatKur?.yol === 'telefon' ? 'Telefonundan' : s.profil.saat && s.profil.saat !== 'yok' ? 'Saatinden' : 'Health Connect';
    return saat && tarih === anahtar() ? `${yer}, ${saat}` : yer;
  }
  return 'Elle girildi';
}

// 1202/ayar, Y8a (ANA_PLAN §4.2 a): Health Connect'in son eşitlemesi 24 saatten eskiyse { zaman, saat }, değilse null.
// Bugün'deki adım kutusunda "!" bununla çıkar. Bağlı değilse, adım okuma kapalıysa ya da adım elle giriliyorsa (bugünün,
// bugün boşsa son 7 günün en yakın adımı elle yazılmışsa) null. Saf: simdi verilebilir.
export const ESITLEME_ESKI_SAAT = 24;
export function eskiEsitleme(s = store.get(), simdi = new Date()) {
  const hc = s.hc;
  if (!hc?.bagli || hc.oku?.adim === false || !hc.sonSenk) return null;
  const bugun = anahtar(simdi);
  for (let i = 0; i < 7; i++) {
    const g = s.gunler?.[gunEkle(bugun, -i)];
    if (!(g?.adim > 0)) continue;
    if (g.adimKaynak !== 'hc') return null;
    break;
  }
  const saat = (simdi.getTime() - new Date(hc.sonSenk).getTime()) / 3600000;
  return saat > ESITLEME_ESKI_SAAT ? { zaman: hc.sonSenk, saat: Math.floor(saat) } : null;
}

// ---------- Sıra 6 (Koç paketi 2): "Planım", 30 günlük rutin ----------
// Yeni hesap yok: haftalık menü, suHedefi, adimHedefi, ev kuvvet programı (antrenman.js), başlangıç programındaki ölçü
// günleri ve uyku bandı tek bir günlük planda toplanır (docs/besin/KOC_PAKETI.md §2). Yaprak işlev: yalnız store, calc ve
// antrenman.js (ilk yükleme ağacında; yeni modül eklenmez).
// Gün 1 = başlangıç programının ilk günü (yoksa kurulum günü). Plan 30 gün sürer; sonrasında günün görevi rutini sürer
// (content.js rutinGorevleri). Haftalık şablon planın kendi haftasına göre kurulur (1. gün = şablonun "Pzt"si): böylece
// kuvvet günleri başlangıç programının antrenman görevleriyle (15, 18, 22, 25. gün) aynı güne düşer.
export const PLAN = {
  gun: 30,
  hafta: ['tanışma', 'ritim', 'güç', 'alışkanlık'],
  // Şablon (§2.2): haftanın 1.–7. günü. Kuvvet 2 gün: Pzt, Per; 3 gün (program 3 güne geçince): Pzt, Çar, Cum.
  sablon: { 2: ['kuvvet', 'yuruyus', 'dinlenme', 'kuvvet', 'yuruyus', 'uzun', 'dinlenme'], 3: ['kuvvet', 'yuruyus', 'kuvvet', 'yuruyus', 'kuvvet', 'uzun', 'dinlenme'] },
  // Yürüyüş dakikası basamakları: 1. hafta 10–15, 2. hafta 20, 3. hafta 25, 4. hafta 30 (DSÖ 150 dk/hafta alt sınırı)
  yuruyus: [[10, 15], [20, 20], [25, 25], [30, 30]],
  uzunKat: 1.5,
  kuvvetDk: 20,
  ortaTempoBasamak: 3, // "orta tempo: konuşabilir ama şarkı söyleyemez" yalnız 30 dk basamağında (4. hafta)
  hareketliAktivite: 1.55, // orta ve çok hareketli: bir basamak yukarıdan başlar
  ogunPay: 0.05, // menü günün hedefine ±%5 (tarifler.js TOLERANS)
  uyku: { alt: 7, ust: 9, once: 8, kalkis: '07:00', gece: 14 },
  riskBki: 40,
};
export const planBaslangici = (s = store.get()) => s.program?.baslangic || s.profil?.baslangicTarih || anahtar();
// Kayıt modu (hamilelik / emzirme) önce gelir. Risk: BKİ ≥ 40, kalp hastalığı, şeker ilacı ya da tansiyon (Y4 sağlık soruları)
export function planRiski(p = store.get().profil) {
  if (!p || kayitModu(p)) return false;
  const sg = p.saglik || {};
  return !!(sg.kalp || sg.insulin || sg.tansiyon || (p.kilo && p.boy && bki(p.kilo, p.boy) >= PLAN.riskBki));
}
const saatDk = (x) => (/^\d\d:\d\d$/.test(x || '') ? +x.slice(0, 2) * 60 + +x.slice(3) : null);
const dkSaat = (d) => { const m = ((Math.round(d / 15) * 15) % 1440 + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
// Uyku: 7–9 saat bandı; yatış önerisi = kalkış − 8 saat (15 dk'ya yuvarlı). Kalkış son 14 gecenin ortalaması, yoksa 07:00.
function planUyku(a, s) {
  const sinir = gunEkle(a, -PLAN.uyku.gece);
  const k = (s.saglikVeri?.uyku || []).filter((u) => u.t > sinir && u.t <= a).map((u) => saatDk(u.kalkis)).filter((x) => x != null);
  const kalkisDk = k.length ? k.reduce((t, x) => t + x, 0) / k.length : saatDk(PLAN.uyku.kalkis);
  return { alt: PLAN.uyku.alt, ust: PLAN.uyku.ust, kalkis: dkSaat(kalkisDk), yatis: dkSaat(kalkisDk - PLAN.uyku.once * 60), varsayilan: !k.length };
}
const haftaNo = (n) => Math.ceil(n / 7);

// tarih gününün planı ya da plan dışındaysa (1.–30. gün değil) null.
//   ogunler: { slotlar (haftalık menüden {kahvalti: [{t, m}], …} ya da null), hedef (kcal; öğrenme haftasında ve kayıt
//            modunda null: hedef dili yok), bant ±%5 }
//   su: { ml, ekMl } · adim: { hedef (1. haftada null: "şu anki ortalaman"), ortalama, ust }
//   hareket: { tur: kuvvet | yuruyus | dinlenme, uzun, dk, aralik, tempo, doktor, dur, kuvvetGun, antrenmanHaftasi }
//   olcum: { tarti, olcu, foto } · uyku: { alt, ust, kalkis, yatis, varsayilan } · ders: null (günün dersi planEkran'da dersler.gununDersi(gun) ile, tembel)
//   durum: bugün ve geçmiş günlerde dört göstergenin tamamlanması ve oran; gelecekte null
export function planGunu(tarih = anahtar(), s = store.get(), { pl = null, bugun = anahtar() } = {}) {
  const p = s.profil || {};
  const bas = planBaslangici(s);
  const n = gunFarki(bas, tarih) + 1;
  if (!(n >= 1 && n <= PLAN.gun)) return null;
  const hafta = haftaNo(n);
  const kayit = kayitModu(p);
  const risk = planRiski(p);
  const gecmis = tarih < bugun, buGun = tarih === bugun, gelecek = tarih > bugun;
  const g = s.gunler?.[tarih] || null;

  // Hareket (§2.2): kuvvet gün sayısı haftanın ilk günündeki program haftasından (2 → 3 hafta içinde değişmez; boşluk korunur)
  const haftaBasi = gunEkle(bas, (hafta - 1) * 7);
  const ah = antrenmanHaftasi(haftaBasi, s);
  const kuvvetGun = ah ? haftaPlani(ah).gun : 2;
  const slot = PLAN.sablon[kuvvetGun === 3 ? 3 : 2][(n - 1) % 7];
  const tur = slot === 'uzun' ? 'yuruyus' : slot;
  const uzun = slot === 'uzun';
  const basamak = Math.min(PLAN.yuruyus.length - 1, hafta - 1 + ((p.aktivite || 0) >= PLAN.hareketliAktivite ? 1 : 0));
  let aralik = null, dk = null, tempo = null;
  if (!kayit && tur === 'yuruyus') {
    aralik = PLAN.yuruyus[basamak].map((x) => (uzun ? Math.round(x * PLAN.uzunKat) : x));
    dk = aralik[1];
    tempo = risk || basamak < PLAN.ortaTempoBasamak ? 'rahat' : 'orta';
  }
  if (!kayit && tur === 'kuvvet') dk = PLAN.kuvvetDk;
  const hareket = {
    tur, uzun, dk, aralik, tempo,
    doktor: kayit && tur !== 'dinlenme', // hamilelik / emzirme: "doktorunla belirlediğin"
    dur: risk && tur === 'kuvvet', // göğüs ağrısı, nefes darlığı, baş dönmesi: dur (her kuvvet gününde)
    kuvvetGun, antrenmanHaftasi: tur === 'kuvvet' ? Math.max(1, antrenmanHaftasi(tarih, s)) : null,
  };

  // Su: suHedefi + hareket eki. Bugün ve geçmişte yapılan hareketle (Bugün'deki su kartıyla aynı sayı), gelecekte planla.
  const ml = suHedefi(p, gelecek ? { hareket: hareket.dk ? [{ dk: hareket.dk }] : [] } : g);
  const su = { ml, ekMl: Math.max(0, ml - suHedefi(p, null)) };

  // Adım: 1. hafta ölçülür ("şu anki ortalaman"); sonra adimHedefi, Bugün'deki Adım kartı ve görevle aynı sayı (Sıra 6b,
  // tek kaynak). İleri günler: rehberli program açıksa programın o haftası (+1.000/hafta; 29–30. gün aynı basamakla
  // sürer, düşmez), değilse bugünkü hedef + 500/hafta.
  // Üst sınır adimUstSiniri'nden (60 altı 10.000, 60 ve üstü 8.000; Paluch 2022). Dinlenme günü düşürmez.
  const ust = adimUstSiniri(p);
  const referans = tarih < bugun ? tarih : bugun;
  const ortL = adimGunleri(gunEkle(referans, -1), ADIM.gun, s).filter((x) => x.adim > 0 && x.t >= bas);
  const ortalama = ortL.length ? Math.round(ortL.reduce((t, x) => t + x.adim, 0) / ortL.length) : null;
  let adimH = null, adimKaynak = null;
  if (hafta > 1) {
    if (!gelecek) ({ hedef: adimH, kaynak: adimKaynak } = adimHedefi(tarih, s));
    else if (s.program?.aktif && s.program?.baslangic && !kayit) { adimH = programAdimHedefi(tarih, s).hedef; adimKaynak = 'program'; }
    else {
      adimKaynak = 'ortalama';
      const bn = gunFarki(bas, bugun) + 1;
      const bugunHafta = bn >= 1 ? haftaNo(bn) : 1;
      adimH = Math.max(ADIM.alt, Math.min(ust, adimHedefi(bugun, s).hedef + ADIM.artis * (hafta - Math.max(2, bugunHafta))));
    }
  }
  // artis: gün sayfasındaki "her hafta … artar" (program 1.000, son 7 gün ortalaması 500)
  const adim = { hedef: adimH, ortalama, ust, kaynak: adimKaynak, artis: adimKaynak === 'program' ? YURUYUS.artis : ADIM.artis };

  // Öğünler: haftalık menüden (kayıtlı plan o günü kapsıyorsa). Hedef dili yalnız 2. haftadan ve kayıt modu dışında.
  const ogrenme = ogrenmeHaftasi(tarih, s);
  const hp = s.haftalikPlan;
  const slotlar = hp?.gunler?.[tarih] && Object.values(hp.gunler[tarih]).some((x) => x?.length) ? hp.gunler[tarih] : null;
  let hedef = null;
  if (!kayit && !ogrenme) { const pp = pl || plan(p); hedef = gelecek ? pp.hedef + esnekFark(tarih, pp, s) : gunHedefi(tarih, pp); }
  const ogunler = { slotlar, hedef, bant: hedef ? { alt: Math.round(hedef * (1 - PLAN.ogunPay)), ust: Math.round(hedef * (1 + PLAN.ogunPay)) } : null, ogrenme };

  // Ölçüm: her sabah tartı (kayıt modunda haftada bir); ölçü günü başlangıç programındaki gün (1, 14, 28; sonra 14 günde bir);
  // fotoğraf ayda bir (1. ve 29. gün; ölçü gününe denk). Kayıt modunda ölçü ve fotoğraf günü yok (kayıt programıyla aynı).
  const olcuGunu = n <= PROGRAM.length ? PROGRAM[n - 1].gorevler.some((x) => x.id === 'olcu') : n % 14 === 1;
  const olcum = kayit ? { tarti: (n - 1) % 7 === 0, olcu: false, foto: false } : { tarti: true, olcu: olcuGunu, foto: (n - 1) % 28 === 0 };

  // Bugün ve geçmiş: göstergelerin tamamlanması (fotoğraf IndexedDB'de; sayılmaz)
  let durum = null;
  if (!gelecek) {
    const hDk = (g?.hareket || []).reduce((t, h) => t + (h.dk || 0), 0);
    const d = {
      su: (g?.su || 0) >= su.ml,
      adim: adim.hedef ? (g?.adim || 0) >= adim.hedef : (g?.adim || 0) > 0,
      hareket: tur === 'dinlenme' ? true : tur === 'kuvvet' && !hareket.doktor ? antrenmanYapildi(tarih, s) || hDk >= PLAN.kuvvetDk : hDk >= (aralik ? aralik[0] : 1),
    };
    if (olcum.tarti || olcum.olcu) d.olcum = (!olcum.tarti || s.tarti.some((x) => x.t === tarih)) && (!olcum.olcu || (s.olcum || []).some((x) => x.t === tarih));
    const l = Object.values(d);
    durum = { ...d, oran: l.filter(Boolean).length / l.length };
  }
  return { tarih, gun: n, hafta, haftaAdi: PLAN.hafta[hafta - 1] || null, baslangic: bas, bugun: buGun, gecmis, gelecek, kayit, risk,
    ogunler, su, adim, hareket, olcum, uyku: planUyku(referans, s), ders: null, durum };
}
// 30 günün hepsi (takvim ekranı): plan() bir kez hesaplanır
export function planGunleri(s = store.get(), { bugun = anahtar() } = {}) {
  const bas = planBaslangici(s);
  const pl = plan(s.profil);
  return Array.from({ length: PLAN.gun }, (_, i) => planGunu(gunEkle(bas, i), s, { pl, bugun }));
}

// Ürün etiketi trafik ışığı (17 Aralık, ürün içerik sayfası): yağ, doymuş yağ, şeker ve tuz için düşük / orta / yüksek.
// Eşikler İngiltere ön yüz etiketi (kaynak dosya sonunda). Yiyecekte 100 g, içecekte 100 ml başına; porsiyonu 100 g'dan
// büyük üründe porsiyon başına "yüksek" sınırı da bakılır (günlük referansın %30'u). Dönen: { yag, doymus, seker, tuz } her
// biri 'dusuk' | 'orta' | 'yuksek' | null (değer yoksa).
export const TRAFIK_ESIK = {
  yiyecek: { yag: [3, 17.5], doymus: [1.5, 5], seker: [5, 22.5], tuz: [0.3, 1.5] },
  icecek: { yag: [1.5, 8.75], doymus: [0.75, 2.5], seker: [2.5, 11.25], tuz: [0.3, 0.75] },
  porsiyon: { yag: 21, doymus: 6, seker: 27, tuz: 1.8 },
};
export function trafikIsigi({ yag, doymus, seker, tuz }, { icecek = false, porsiyonG = 0 } = {}) {
  const e = icecek ? TRAFIK_ESIK.icecek : TRAFIK_ESIK.yiyecek;
  const sonuc = {};
  for (const [k, v] of Object.entries({ yag, doymus, seker, tuz })) {
    if (v == null || !Number.isFinite(v)) { sonuc[k] = null; continue; }
    let d = v <= e[k][0] ? 'dusuk' : v > e[k][1] ? 'yuksek' : 'orta';
    if (!icecek && porsiyonG > 100 && (v * porsiyonG) / 100 > TRAFIK_ESIK.porsiyon[k]) d = 'yuksek';
    sonuc[k] = d;
  }
  return sonuc;
}

/* Kaynaklar
 - Mifflin MD ve ark. Am J Clin Nutr 1990;51:241–7 (BMR)
 - Hodgdon JA, Beckett MB. Naval Health Research Center 1984 (vücut yağı)
 - Ashwell M ve ark. Obes Rev 2012 (bel/boy oranı 0,5)
 - DSÖ 2008, Waist circumference and waist–hip ratio (bel/kalça)
 - Ainsworth BE ve ark. Med Sci Sports Exerc 2011 (MET)
 - Morton RW ve ark. Br J Sports Med 2018 (protein 1,6 g/kg)
 - Jäger R ve ark. J Int Soc Sports Nutr 2017;14:20, ISSN protein görüşü (1,4–2,0 g/kg aralığı; Y4 kademesinin
   1,4 → 1,6 g/kg basamağı bu aralıkta kalır)
 - Leidy HJ ve ark. Am J Clin Nutr 2015;101:1320S (1,2–1,6 g/kg tokluk ve kas koruma; 1,2 g/kg alt basamak)
 - Y4 uyum gerekçesi (docs/bilim/GEMINI_DEGERLENDIRME.md): ilk kez sayan kişide 1,6 g/kg ilk haftalarda zor tutulur;
   yeni kurulumda 1.–2. hafta 1,2, 3.–4. hafta 1,4, sonra 1,6 g/kg; "daha önce saydım" diyen tam hedefe geçer.
   Böbrekte 0,8 g/kg sınırı her zaman önce gelir.
 - Hall KD. Int J Obes 2008 (7700 kcal/kg yaklaşımı)
 - 118/bilgi, yalnız anlatım için alternatif BMR denklemleri: Roza AM, Shizgal HM. Am J Clin Nutr 1984;40:168–82
   (Harris-Benedict düzeltmesi); Katch-McArdle: McArdle WD, Katch FI, Katch VL, Exercise Physiology (370 + 21,6 × yağsız kütle);
   Cunningham JJ. Am J Clin Nutr 1980;33:2372–4 (500 + 22 × yağsız kütle). Yağsız kütle yagDurumu()'ndan (Navy/RFM/Deurenberg).
 - Planım (Sıra 6, docs/besin/KOC_PAKETI.md §0 ve §2): DSÖ 2020 hareket rehberi (haftada 150–300 dk orta şiddette
   aerobik, en az 2 gün kas güçlendirme; yürüyüş 10–15 → 30 dk); Paluch AE ve ark. Lancet Public Health 2022;7:e219
   (günlük adım faydası 60 yaş altında 8.000–10.000, 60 ve üstünde 6.000–8.000 adımda düzleşir: adimUstSiniri,
   60 ve üstünde 8.000; Adım kartı, görev, yürüyüş programı ve plan aynı sınırı kullanır, Sıra 6b);
   iki kuvvet günü arasında 48 saat (DSÖ 2020, ACSM); EFSA 2010 (su). Yüksek riskte (BKİ ≥ 40, kalp, şeker ilacı,
   tansiyon) yürüyüş rahat tempoda ve kuvvet günlerinde "dur" uyarısı (ACSM katılım öncesi tarama, 2015)
 - ACOG Committee Opinion No. 548, Obstet Gynecol 2013 ve IOM 2009 (Weight Gain During Pregnancy): gebelikte kilo verme
   diyeti önerilmez; emzirmede ihtiyaç bireyseldir. Kayıt modu (Sıra 0): açık 0, hedef = formülle harcama
 - Y6 dışarıda yemek (ANA_PLAN §3.2): akşam payı %45–50 koordinatör tasarımı; esnek, haftalık bakış ve telafi
   kısıtlaması olmaması: Smith CF ve ark. Appetite 1999;32:295 (katı kısıtlama yerine esnek kontrol daha az aşırı
   yeme ve daha düşük BKİ ile ilişkili). Günlük hedef ve güvenlik sınırları değişmez.
 - Lif (lifHedefi, 17 Aralık): kadında 25 g/gün, erkekte 30 g/gün. EFSA NDA Panel 2010, Scientific Opinion on Dietary
   Reference Values for carbohydrates and dietary fibre, EFSA Journal 8(3):1462 (yetişkinde yeterli alım 25 g/gün; hamilelik
   ve emzirmede de 25 g); DSÖ (WHO) 2023, Carbohydrate intake for adults and children (yetişkinde en az 25 g/gün doğal lif).
   Erkekte 30 g: erkeğin enerji ihtiyacı daha yüksek olduğu için IOM 2005 ölçütünün (1.000 kcal başına 14 g) ılımlı
   uygulaması. Önceki hesap (hedef kcal / 1.000 × 14) düşük kalori hedefinde 17–21 g veriyordu, EFSA alt sınırının altı.
 - Küp şeker: Türkiye'de 1 kg'lık küp şeker paketleri 360 (Irmak, Torku) ya da 405 adet; bir küp 2,5–2,8 g, sayaçta
   2,8 g (387 kcal/100 g ile ≈ 11 kcal). Eski 4 g değeri ithal küp ölçüsüydü (Aralık 2026, anlatım cilası).
 - Yemek kaşığı sıvı yağ: USDA FoodData Central, Oil, olive, salad or cooking: 1 tbsp = 13,5 g = 119 kcal
   (foods.js zeytinyağı ve ayçiçek yağı porsiyonu; tarif hesabının varsayılanı da 13,5 g).
 - Mezurasız beden tahmini (js/bedenTahmin.js, "Bedenimi bul"): Gordon CC ve ark. 2014, "2012 Anthropometric Survey
   of U.S. Army Personnel: Methods and Summary Statistics", NATICK/TR-15/007 (ANSUR II; 4.082 erkek, 1.986 kadın; kamu
   malı, Penn State Open Design Lab). Göğüs, karın (göbek hizası), kalça, boyun ve iç bacak için cinsiyete göre en küçük
   kareler regresyonu: ölçü = a + b·kilo + c·boy + d·yaş (tools/ansur-katsayi.py; R² 0,61–0,89, artık sd 1,2–4,8 cm).
   Şekil seçimi (düz/orta/şişkin, dar/orta/geniş) aynı boy-kilodaki alt/orta/üst üçte biri: ±1,09·sd. Pantolon beli
   karınla aynı alınır (yaklaşık). Veri aralığı dışında (ör. yaş > 58) güven düşük; hamilelikte tahmin yapılmaz.
 - HOMA-IR (js/mebraPlan.js homaIr, 119/mebran-plan): Matthews DR ve ark., "Homeostasis model assessment: insulin
   resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man", Diabetologia
   1985;28:412–419. HOMA-IR = açlık glukozu (mg/dL) × açlık insülini (µU/mL) / 405; glukoz mmol/L ise / 22,5. Eşik
   laboratuvara ve topluma göre değişir; asistan yorum yapmaz, hekime yönlendirir.
 - 119/plan Yoğun mod (kullanıcı kararı, 11 Aralık; varsayılan sınırlar değişmez, plan() kullanmaz): onaylı, en çok
   12 hafta, 18–65 yaş, BKİ ≥ 30, hamilelik/emzirme ve son 30 günde yeme bozukluğu ya da kriz işareti yokken. Açık
   ≤ 1250 kcal ve ≤ TDEE %40, taban aynı (E 1500 / K 1200); protein ≥ 1,2 g/kg; 4. ve 8. haftada kontrol; art arda
   iki hafta > %1,5/hafta kayıpta normal moda dönüş önerisi. Kaynaklar: NICE CG189 (2014, güncelleme 2023) obezitede
   düşük kalorili diyet (800–1600 kcal/gün) ve 600 kcal açık; çok düşük kalorili diyet (< 800) yalnız tıbbi gözetimle ve
   en çok 12 hafta. Jensen MD ve ark. 2013 AHA/ACC/TOS obezite kılavuzu, Circulation 2014;129:S102 (E 1500–1800,
   K 1200–1500 kcal; 500–750 kcal açık; yoğun girişimde tıbbi izlem). Hızlı kayıpta safra kesesi taşı riski:
   Erlinger S. Gastroenterol Clin Biol 2000 ve Johansson K ve ark. Int J Obes 2014;38:279 (haftada > %1,5 kayıpta risk
   artar). Protein 1,2 g/kg alt basamak: Leidy HJ ve ark. 2015 (yukarıda).
 - Ürün etiketi trafik ışığı (trafikIsigi, 17 Aralık): UK Department of Health, Food Standards Agency ve İskoç/Galler
   yönetimleri, "Guide to creating a front of pack (FoP) nutrition label for pre-packed products sold through retail
   outlets", Haziran 2013 (güncelleme Kasım 2016). 100 g yiyecekte düşük / yüksek: yağ ≤ 3 / > 17,5 g; doymuş yağ ≤ 1,5 /
   > 5 g; şeker ≤ 5 / > 22,5 g; tuz ≤ 0,3 / > 1,5 g. 100 ml içecekte yarısı (tuz yüksek > 0,75 g). Porsiyonu 100 g'dan
   büyük üründe porsiyon başına yüksek: yağ > 21 g, doymuş yağ > 6 g, şeker > 27 g, tuz > 1,8 g (günlük referansın
   %30'u). Uygulamada "yüksek" kırmızı değil turuncu gösterilir (kırmızı yalnız güvenlik uyarıları için).
 - Ürün koç notunda günlük şeker ve tuz: DSÖ (WHO) 2015, Guideline: Sugars intake for adults and children (serbest şeker
   günlük enerjinin %10'undan az, 2.000 kcal'de ≈ 50 g; %5 ≈ 25 g ek yarar); DSÖ 2012, Guideline: Sodium intake for adults
   and children (tuz < 5 g/gün).
 - İşlenme düzeyi (NOVA 1-4): Monteiro CA ve ark., "Ultra-processed foods: what they are and how to identify them",
   Public Health Nutrition 2019;22(5):936-941. Değer Open Food Facts'in hesapladığı NOVA grubudur.
 - Diyetisyen denetimi (17 Aralık, docs/DIYETISYEN_DENETIMI.md):
   P0-1 hedef kilo tabanı BKİ 18,5 ve bu sınırda/altında açık yok: DSÖ BKİ sınıflaması (Obesity: preventing and managing
   the global epidemic, TRS 894, 2000); kilo vermeye yönelik hedefin sağlıklı aralığın altına inmemesi yeme bozukluğu
   riskine karşı temel güvenlik ilkesidir (NICE NG69, Eating disorders, 2017; APA Practice Guideline 2023).
   P0-2 18 yaş altı açık yok: Hampl SE ve ark. AAP Clinical Practice Guideline, Pediatrics 2023;151:e2022060640 (çocuk ve
   ergende BKİ persentille değerlendirilir, kalori kısıtlaması aile hekimi/çocuk doktoru ve diyetisyenle); Mifflin ve St Jeor
   yetişkin denklemidir.
   P0-3 hamilelik ve emzirmede enerji ihtiyacı: IOM, Dietary Reference Intakes for Energy (2005): 2. üç ay +340, 3. üç ay
   +452 kcal; emzirme +330 (ilk 6 ay) ve +400 kcal; EFSA NDA Panel 2013 (EFSA Journal 11:3005): +70 / +260 / +500 kcal,
   emzirme +500 kcal. Kayıt modunda hedef değişmez (doktorla belirlenir); harcama sayısının sınır olmadığı söylenir.
   P2-2 "Hızlı" tempo BKİ < 25 ve 65 yaş üstünde kapalı: Helms ER ve ark. J Int Soc Sports Nutr 2014;11:20 (yağı az
   kişide haftada %0,5–1, yavaş kayıp yağsız kütleyi korur); Forbes GB. Ann N Y Acad Sci 2000;904:359 (başlangıç yağ
   kütlesi azaldıkça kaybın yağsız kütle payı artar); Villareal DT ve ark. Obes Res 2005;13:1849 ve Donini LM ve ark.
   ESPEN/EASO 2022 sarkopenik obezite uzlaşısı (yaşlıda ılımlı açık, yeterli protein ve kuvvet çalışması).
   P2-3 kalp hastalığında sodyum 1.500 mg: Lichtenstein AH ve ark. 2021 Dietary Guidance to Improve Cardiovascular Health,
   AHA Scientific Statement, Circulation 2021;144:e472 (ideal ≤ 1.500 mg, özellikle tansiyon ve kalp hastalığında);
   kalp yetersizliğinde sıvı sınırı kişiye özeldir (ESC 2021 kalp yetersizliği kılavuzu), bu yüzden yalnız not.
   P2-4 zayıflama iğnesi (GLP-1): Mozaffarian D ve ark. Nutritional priorities to support GLP-1 therapy for obesity,
   Am J Clin Nutr 2025 (ACLM/ASN/OMA/TOS ortak tavsiyesi: protein 1,2–1,6 g/kg, yeterli sıvı ve lif, kuvvet çalışması);
   Wilding JPH ve ark. N Engl J Med 2021;384:989 (STEP 1, DXA alt çalışmasında kaybın ~%40'ı yağsız kütle). Hamilelikte
   kullanılmaz (ilaç prospektüsleri; DSÖ 2025 GLP-1 kılavuzu).
   P2-5 lif en az 25 g: EFSA NDA Panel, EFSA Journal 2010;8:1462 (yetişkinde 25 g/gün yeterli alım); DSÖ 2023
   Carbohydrate intake for adults (doğal kaynaklı lif ≥ 25 g/gün). 1.000 kcal başına 14 g: IOM DRI 2005.
 - Beden tahmini (js/bedenTahmin.js, js/bedenEmin.js, js/bedenHesap.js; ayrıntı ve doğruluk docs/beden/DOGRULUK.md):
   erkek göğüs, karın, kalça: Johnson RW. Fitting percentage of body fat to simple body measurements, J Stat Educ 1996;4(1)
   (250 sivil erkek); kadın kalça ve karın: CDC NHANES 2017-2020 ve 2021-2023 vücut ölçüleri (7417 kadın); kadın doğal bel:
   Gordon CC ve ark. 1988 Anthropometric Survey of US Army Personnel (ANSUR I), Natick/TR-89/044; boyun, iç bacak, kadın göğüs:
   Gordon CC ve ark. 2012 ANSUR II, NATICK/TR-15/007; kadın deneme: Heinz G ve ark. J Stat Educ 2003;11(2).
*/
