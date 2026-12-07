// Mebra menü yardımcıları (saf işlevler, DOM yok):
//   malzemeyleTarif  "Elimde tavuk, brokoli, yoğurt var" → tanınan malzemeler ve bunlarla yapılabilecek tarifler
//   yarininMenusu    hedef kaloriye (±%10) uyan kahvaltı + öğle + akşam (+ gerekirse ara öğün); asla 1200'ün altı değil
//   alisverisListesi seçilen tariflerin malzemeleri: aynı malzeme tek satır, gramlar toplanır, market düzenine göre grup
// Ağ yok; tarifler ve besinler telefondaki veriden (mebraTarif.js, foods.js).
import { FOODS } from './foods.js';
import { tarifBul } from './tarifler.js';
import { YEMEK_TARIFLERI } from './yemekTarifleri.js';
import { sadelestir, kokEslesir } from './bedenSohbet.js';
import { tarifListesi, tarifBilgi, oneriSec } from './mebraTarif.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const parantezsiz = (x) => String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const buyukBas = (x) => (x ? x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) : x);

// ---------- İstek sözcükleri (sadeleştirilmiş metinde aranır) ----------
export const MENU_ISTEK = {
  malzeme: /(^| )(elimde|elimdekiler|elimdekilerle|evde .*var|dolapta|dolabimda|buzdolabinda|bunlarla ne|malzemelerle|malzemeyle)( |$)/,
  yarin: /(^| )(yarin ne yiyeyim|yarin ne yesem|yarina menu|yarinin menusu|yarin icin menu|menu kur|menu hazirla|menu olustur|menu yap|gunluk menu)( |$)/,
  alisveris: /(^| )(alisveris listesi|alisveris listesini|alisveris|ne almaliyim|ne alayim|neler almaliyim|markete|market listesi)( |$)/,
};

// ---------- Tarifin ham malzemeleri: [{ fid, ad, g, o }] (tarifin tamamı için) ----------
function hamMalzemeler(k) {
  const [kaynak, id] = String(k || '').split(/:(.*)/s);
  const t = kaynak === 'y' ? YEMEK_TARIFLERI[id] : kaynak === 'h' ? tarifBul(id) : null;
  if (!t?.malzemeler) return null;
  return t.malzemeler.map((m) => ({ fid: m.fid, ad: m.ad || parantezsiz(besinBy.get(m.fid)?.ad) || m.fid, g: m.g || 0, o: m.o || '' }));
}

// Evde hep bulunan temel malzemeler: eksik sayılmaz (tuz, su, yağ, şeker, baharat)
const TEMEL_ID = /^(tuz|su|karabiber|pul-biber|kirmizi-toz-biber|kimyon|kekik|nane|zeytinyagi|ayicek-yagi|aycicek-yagi|sivi-yag|tereyagi|seker|sirke|baharat)/;
const TEMEL_KELIME = new Set(['tuz', 'su', 'karabiber', 'kimyon', 'kekik', 'nane', 'baharat', 'zeytinyagi', 'tereyagi', 'sirke', 'seker']);
const temelMi = (m) => TEMEL_ID.test(m.fid) || sadelestir(m.ad).split(' ').some((w) => TEMEL_KELIME.has(w)) || /(ayicek|aycicek|sivi) yag/.test(sadelestir(m.ad));

// Malzeme adındaki ayırt etmeyen nitelikler (eşlemede sayılmaz)
const NITELIK = new Set(['haslanmis', 'pismis', 'cig', 'taze', 'kuru', 'suzme', 'yagsiz', 'yagli', 'tam', 'yarim', 'light', 'dondurulmus', 'konserve', 'haslama', 'kizartma', 'izgara', 'firin', 'firinda', 'rendelenmis', 'dogranmis', 'kiyilmis', 'sade', 'ev', 'adet', 'orta', 'buyuk', 'kucuk', 'ince', 'kalin', 'beyaz', 'kirmizi', 'yesil', 'sari', 'siyah', 'ile', 've', 'usulu', 'yapimi', 'proteinli', 'sekersiz', 'tuzsuz']);
// Kullanıcı metnindeki dolgu sözcükleri
const DOLGU = new Set(['elimde', 'elimdeki', 'elimdekiler', 'elimdekilerle', 'evde', 'evdeki', 'dolapta', 'dolabimda', 'buzdolabinda', 'buzdolabimda', 'mutfakta', 'bende', 'var', 'varsa', 'sadece', 'yalniz', 'biraz', 'bir', 'iki', 'uc', 'dort', 'bes', 'tane', 'adet', 'kilo', 'gram', 'paket', 'kutu', 'kase', 'yarim', 've', 'ile', 'de', 'da', 'ne', 'neler', 'yapabilirim', 'yapsam', 'yaparim', 'pisirebilirim', 'pisireyim', 'pisirsem', 'olan', 'kaldi', 'kalan', 'birkac', 'bazi', 'tarif', 'tarifi', 'tarifler', 'oner', 'onerir', 'misin', 'icin', 'mi', 'mu', 'ama', 'hem', 'malzeme', 'malzemeler', 'malzemelerle', 'malzemeyle', 'bunlarla', 'bunlar', 'yemek', 'yemegi', 'aksam', 'ogle', 'kahvalti', 'bugun', 'yarin', 'lutfen', 'peki', 'bana', 'ben', 'benim', 'cok', 'az', 'gibi', 'falan', 'filan', 'seyler', 'sey', 'bisey']);

// Malzeme sözlüğü: sade kelime → görünen kelime ("yogurt" → "Yoğurt"). Tarif malzemeleri ve malzeme türündeki besinler.
const MALZEME_KAT = new Set(['Sebze', 'Meyve', 'Et, Tavuk & Balık', 'Süt Ürünleri', 'Baklagil', 'Ekmek & Tahıl', 'Kuruyemiş & Atıştırmalık', 'Yağ, Sos & Ek']);
let sozluk = null;
function malzemeSozlugu() {
  if (sozluk) return sozluk;
  sozluk = new Map();
  const ekle = (ad) => {
    for (const w of parantezsiz(ad).split(' ')) {
      const s = sadelestir(w);
      if (s.length >= 3 && !NITELIK.has(s) && !sozluk.has(s)) sozluk.set(s, buyukBas(w.toLocaleLowerCase('tr')));
    }
  };
  for (const { k } of tarifListesi()) for (const m of hamMalzemeler(k) || []) ekle(m.ad);
  for (const f of FOODS) if (MALZEME_KAT.has(f.kat)) ekle(f.ad);
  return sozluk;
}
// Kullanıcı kelimesi bir malzeme kelimesini tutuyor mu ("tavugum" ~ "tavuk", "yogurdu" ~ "yogurt")
const tutar = (soz, w) => soz === w || kokEslesir(soz, w) || (w.length >= 5 && soz.length >= 4 && soz.slice(0, -1) === w.slice(0, -1))
  || (w.length >= 5 && soz.startsWith(w.slice(0, -1)) && soz.length - w.length <= 3);
const malKelimeleri = (ad) => parantezsiz(ad).split(' ').map(sadelestir).filter((s) => s.length >= 3 && !NITELIK.has(s));

// ---------- 1. Elimdeki malzemelerle tarif ----------
export function malzemeyleTarif(metin, { adet = 4 } = {}) {
  const t = sadelestir(metin).split(' ').filter((w) => w.length >= 3 && !DOLGU.has(w));
  const sz = malzemeSozlugu();
  // Tanınan malzemeler: her kullanıcı kelimesi en çok bir sözlük kelimesine (önce tam eşleşme)
  const taninan = []; // [{ s: sade kelime, ad: görünen }]
  for (const soz of t) {
    let bulunan = sz.has(soz) ? soz : null;
    if (!bulunan) for (const w of sz.keys()) if (tutar(soz, w)) { bulunan = w; break; }
    if (bulunan && !taninan.some((x) => x.s === bulunan)) taninan.push({ s: bulunan, ad: sz.get(bulunan) });
  }
  if (!taninan.length) return { malzemeler: [], tarifler: [] };
  const l = [], adlar = new Set();
  for (const { k } of tarifListesi()) {
    const b = tarifBilgi(k), mal = hamMalzemeler(k);
    if (!b || !mal) continue;
    const asil = mal.filter((m) => !temelMi(m));
    if (!asil.length) continue;
    const eslesen = [], eksik = [], kullanilan = new Set();
    for (const m of asil) {
      const kel = malKelimeleri(m.ad);
      const x = taninan.find((u) => kel.some((w) => w === u.s || tutar(w, u.s)));
      if (x) { eslesen.push(m.ad); kullanilan.add(x.s); } else eksik.push(m.ad);
    }
    if (!eslesen.length) continue;
    const oran = eslesen.length / asil.length;
    const puan = oran * 2 + (kullanilan.size / taninan.length) * 1.5 - eksik.length * 0.08 + (b.foto ? 0.05 : 0);
    l.push({ k, ad: b.ad, eslesen: [...new Set(eslesen)], eksik: [...new Set(eksik)], kcal: Math.round(b.kcal || 0), puan });
  }
  l.sort((a, b) => b.puan - a.puan || a.eksik.length - b.eksik.length);
  // Aynı adın iki tarifi (yemeğin kendisi ve hafif hâli) bir kez
  const tarifler = [];
  for (const x of l) {
    const a = parantezsiz(x.ad).toLocaleLowerCase('tr');
    if (adlar.has(a)) continue;
    adlar.add(a);
    const { puan, ...r } = x;
    tarifler.push(r);
    if (tarifler.length >= adet) break;
  }
  return { malzemeler: taninan.map((x) => x.ad), tarifler };
}

// ---------- 2. Yarının menüsü ----------
export const MENU_TABAN = 1200; // güvenlik: toplam asla bunun altında önerilmez (CLAUDE.md kalori tabanı)
const adAnahtar = (k) => parantezsiz(tarifBilgi(k)?.ad || k).toLocaleLowerCase('tr');
export function yarininMenusu({ hedef = 1800, rast = Math.random, gosterilen = [], tercih } = {}) {
  hedef = Math.max(MENU_TABAN, Math.round(Number(hedef) || 1800));
  const alt = Math.max(MENU_TABAN, Math.round(hedef * 0.9)), ust = Math.max(alt, Math.round(hedef * 1.1));
  // Her öğüne geniş aday havuzu (oneriSec öğün başına en çok 700 kcal'e sığanı öne alır)
  const sec = (ogun, kalan, adet) => oneriSec({ kalan, ogun, gosterilen, adet, rast, ...(tercih ? { tercih } : {}) })
    .kler.map((k) => ({ k, a: adAnahtar(k), kcal: Math.round(tarifBilgi(k)?.kcal || 0) })).filter((x) => x.kcal > 0);
  const K = sec('kahvalti', 700, 20), O = sec('ogle', 700, 25), A = sec('aksam', 700, 25), R = sec('ara', 350, 10);
  // Bütün birleşimler arasında hedefe en yakın, aralıkta olan; aynı yemek iki öğünde olmaz. Ara öğün yalnız gerekirse.
  let iyi = null;
  const dene = (top, parcalar) => {
    const icinde = top >= alt && top <= ust;
    // Önce aralıkta olan, sonra tabanı geçen; içlerinde hedefe yakın ve az öğünlü olan
    const puan = (icinde ? 0 : top >= MENU_TABAN ? 10000 : 20000) + Math.abs(top - hedef) + (parcalar.length - 3) * 25;
    if (!iyi || puan < iyi.puan) iyi = { puan, parcalar, top };
  };
  (() => { for (const k of K) for (const o of O) for (const a of A) {
    if (o.a === a.a || k.a === o.a || k.a === a.a) continue;
    const uc = k.kcal + o.kcal + a.kcal;
    dene(uc, [k, o, a]);
    if (iyi.puan <= 15) return; // yeterince yakın: ara öğünsüz, hedefe ±15 kcal
    if (uc >= alt) continue;
    for (let i = 0; i < R.length; i++) {
      const r = R[i];
      if ([k.a, o.a, a.a].includes(r.a)) continue;
      dene(uc + r.kcal, [k, o, a, r]);
      if (uc + r.kcal >= alt) continue;
      for (let j = i + 1; j < R.length; j++) if (![k.a, o.a, a.a, r.a].includes(R[j].a)) dene(uc + r.kcal + R[j].kcal, [k, o, a, r, R[j]]);
    }
  } })();
  if (!iyi) return { ogunler: [], toplam: 0 };
  const ADLAR = ['Kahvaltı', 'Öğle', 'Akşam', 'Ara', 'Ara'];
  const ogunler = iyi.parcalar.map((x, i) => ({ ogun: ADLAR[i], k: x.k, ad: tarifBilgi(x.k).ad, kcal: x.kcal }));
  return { ogunler, toplam: iyi.top };
}

// ---------- 3. Alışveriş listesi ----------
export const MARKET_GRUPLARI = ['Sebze ve meyve', 'Et, tavuk, balık', 'Süt ve yumurta', 'Bakliyat ve tahıl', 'Diğer'];
const GRUP_KAT = {
  'Sebze': 'Sebze ve meyve', 'Meyve': 'Sebze ve meyve',
  'Et, Tavuk & Balık': 'Et, tavuk, balık',
  'Süt Ürünleri': 'Süt ve yumurta', 'Kahvaltılık': 'Süt ve yumurta',
  'Baklagil': 'Bakliyat ve tahıl', 'Ekmek & Tahıl': 'Bakliyat ve tahıl',
};
// porsiyon: her tarif kaç kez yapılacak (1 = tarifte yazdığı kadar; ölçü metni o zaman aynen kalır)
export function alisverisListesi(tarifKimlikleri, { porsiyon = 1 } = {}) {
  const carpan = Math.max(0.25, Number(porsiyon) || 1);
  const kalem = new Map(); // fid → { ad, g, olculer: [] }
  for (const k of tarifKimlikleri || []) {
    for (const m of hamMalzemeler(k) || []) {
      if (m.fid === 'su' || sadelestir(m.ad) === 'su') continue; // su alınmaz
      const x = kalem.get(m.fid) || { fid: m.fid, ad: m.ad, g: 0, olculer: [] };
      x.g += m.g * carpan;
      if (m.o) x.olculer.push(carpan === 1 ? m.o : `${m.o} ×${carpan}`);
      kalem.set(m.fid, x);
    }
  }
  const gruplar = new Map(MARKET_GRUPLARI.map((g) => [g, []]));
  for (const x of kalem.values()) {
    const grup = GRUP_KAT[besinBy.get(x.fid)?.kat] || 'Diğer';
    const g = Math.round(x.g);
    const miktar = `${g >= 1000 ? `${Math.round(g / 100) / 10} kg` : `${g} g`}${x.olculer.length ? ` (${[...new Set(x.olculer)].join(' + ')})` : ''}`;
    gruplar.get(grup).push({ ad: x.ad, miktar });
  }
  return MARKET_GRUPLARI.filter((g) => gruplar.get(g).length)
    .map((grup) => ({ grup, kalemler: gruplar.get(grup).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')) }));
}
