// Mebra tarif anı (docs/tasarim/MEBRA.md §Tarif anı): uygulamadaki tariflerin tek kapısı. İki kaynak var:
//   y: yemek kaydının kendi tarifi (yemekTarifleri.js; adımlar { m, dk?, mal? }, porsiyon değeri tarifin hesabından),
//   h: hafif tarifler (tarifler.js; adımlar düz metin, süre metinden çıkarılır: "15 dakika", "4–5 dakika", "2 saat").
// Ağ yok; hepsi telefondaki veriden. Tarif adı eşlemesi: sadeleştirilmiş kelimeler, Türkçe ekler, bir harf yazım hatası.
import { FOODS } from './foods.js';
import { tarifler, tarifBul, tarifKalemi } from './tarifler.js';
import { YEMEK_TARIFLERI, yemekTarifHesabi, HAFIF_BAG, yemekGorseli } from './yemekTarifleri.js';
import { tarifGorseli } from './yemekGorsel.js';
import { sadelestir, kokEslesir, uzaklik } from './bedenSohbet.js';
import { store } from './store.js';
import { icerikBul, tercihOku as yemekTercihi, tercihBos, tercihUyar } from './alerjen.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const parantezsiz = (x) => String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
// Tarif adında ayırt etmeyen kelimeler (eşlemede sayılmaz)
const BOS = new Set(['ve', 'ile', 'li', 'lu', 'usulu', 'hafif', 'az', 'yagli', 'sekerli', 'tam', 'ev', 'yapimi', 'tatli', 'kasigi', 'kasik', 'orta', 'buyuk', 'kucuk', 'bir', 'tane', 'porsiyon']);
// Sorudaki dolgu kelimeleri (tarif adının parçası sayılmaz)
const DOLGU = new Set(['tarif', 'tarifi', 'tarifini', 'tarifin', 'tarifinin', 'nasil', 'yapilir', 'yapilisi', 'yapilisini', 'hazirlanir', 'hazirlanisi', 'hazirlanisini', 'pisirilir', 'pisiririm', 'pisirelim', 'yaparim', 'yapabilirim', 'yapiyorum', 'ver', 'verir', 'misin', 'musun', 'soyle', 'anlat', 'bana', 'bir', 'de', 'da', 'icin', 'ben', 'benim', 'lutfen', 'istiyorum', 'isterim', 'acar', 'goster', 'peki', 'ya', 'bu', 'su', 'onun', 'bunun', 'adim', 'adimlari', 'nedir', 'ne', 'mi', 'mu', 'ki', 'evde', 'kolay', 'pratik', 'yemek', 'yemegi', 'yemegin', 'yemegini', 'aksam', 'aksama', 'ogle', 'ogleye', 'kahvalti', 'kahvaltilik', 'ogun', 'hafif', 'saglikli', 'guzel', 'lezzetli', 'baska', 'oner', 'birlikte', 'pisirelim', 'yapalim', 'var', 'elimde']);

let liste = null;
// Bütün tarifler: { k, kaynak, id, ad, n: [sade kelimeler] }
export function tarifListesi() {
  if (liste) return liste;
  const l = [];
  for (const id of Object.keys(YEMEK_TARIFLERI)) {
    const f = besinBy.get(id);
    if (!f || !YEMEK_TARIFLERI[id].adimlar?.length) continue;
    l.push({ k: `y:${id}`, kaynak: 'y', id, ad: f.ad });
  }
  for (const t of tarifler()) if (t.adimlar?.length) l.push({ k: `h:${t.id}`, kaynak: 'h', id: t.id, ad: t.ad });
  const kelimeler = (a) => sadelestir(a).split(' ').filter((w) => w.length >= 3 && !BOS.has(w));
  // n: adın asıl kelimeleri (kapsam bunlarla); ek: parantez içi ("Mücver (kızartma)"), yalnız ayırt etmede küçük artı
  liste = l.map((x) => ({ ...x, n: kelimeler(parantezsiz(x.ad)), ek: kelimeler((String(x.ad).match(/\((.*?)\)/g) || []).join(' ')) })).filter((x) => x.n.length);
  return liste;
}
const kelimeTutar = (soru, w) => soru === w || kokEslesir(soru, w) || (w.length >= 6 && soru.length >= 5 && soru[0] === w[0] && uzaklik(soru, w) <= 1)
  || (soru.length >= 4 && w.startsWith(soru) && w.length - soru.length <= 3);
// Metindeki tarif adayları (sadeleştirilmiş metin), puana göre. Kapsam: tarif adının kelimelerinin ne kadarı soruda;
// soruKapsam: sorudaki kelimelerin ne kadarı tarifte. Eşitlikte yemeğin kendi tarifi önce.
export function tarifAra(n) {
  const t = String(n || '').split(' ').filter((w) => w.length >= 3 && !DOLGU.has(w));
  if (!t.length) return [];
  const l = [];
  for (const x of tarifListesi()) {
    let p = 0, harf = 0;
    for (const w of x.n) if (t.some((s) => kelimeTutar(s, w))) { p++; harf += w.length; }
    if (!p) continue;
    const kapsam = p / x.n.length;
    const soruKapsam = t.filter((s) => x.n.some((w) => kelimeTutar(s, w)) || x.ek.some((w) => kelimeTutar(s, w))).length / t.length;
    if (kapsam < 0.5 && soruKapsam < 1) continue;
    const ek = x.ek.filter((w) => t.some((s) => kelimeTutar(s, w))).length;
    l.push({ k: x.k, ad: x.ad, kapsam, soruKapsam, puan: kapsam * 2 + soruKapsam + harf / 100 + ek * 0.3 - x.ek.length * 0.02 + (x.kaynak === 'y' ? 0.01 : 0) });
  }
  return l.sort((a, b) => b.puan - a.puan);
}
// Tek bir tarif: adın tamamı soruda geçiyorsa ya da açık ara öndeyse; "tavuk tarifi" gibi geniş sorularda null (aday sorulur)
export function tarifEsle(n) {
  const [a, b] = tarifAra(n);
  if (!a) return null;
  if (a.kapsam === 1 || !b || a.puan - b.puan >= 0.4) return a.k;
  return null;
}
export const tarifAdaylari = (n, adet = 3) => tarifAra(n).slice(0, adet);
// Tarif isteği ifadesi (adlı ya da adsız): "tarifi", "nasıl yapılır", "yapılışı", "hazırlanışı", "nasıl pişirilir"
export const TARIF_ISTEK = /(^| )(tarifi|tarifini|tarifinin|nasil yapilir|nasil yapilir mi|nasil yaparim|nasil yapabilirim|nasil yapiliyor|yapilisi|yapilisini|yapilis|hazirlanisi|hazirlanisini|hazirlanis|nasil hazirlanir|nasil pisirilir|nasil pisiririm|adim adim|yapmayi ogret|yapmayi ogretir misin|yapmayi ogretsene|pisirmeyi ogret|pisirmeyi ogretir misin|nasil yapildigini ogret)( |$)/;
export const KALORI_SORU = /(^| )(kac kalori|kalorisi|kalori|kcal|kac kcal|protein|karbonhidrat|kac gram|besin degeri)( |$)/;

// Süre çıkarımı (dakika): "15 dakika" → 15, "4–5 dakika" → 5, "2 saat" → 120, "1,5 saat" → 90, "yarım saat" → 30.
// Yalnız beklenecek süreler: "her 5 dakikada bir" de sayılır (ilk süre alınır).
export function dkCikar(metin) {
  const n = String(metin || '').toLocaleLowerCase('tr').replace(/(\d),(\d)/g, '$1.$2');
  if (/yarım saat/.test(n)) return 30;
  if (/çeyrek saat/.test(n)) return 15;
  if (/bir saat/.test(n)) return 60;
  const r = n.match(/(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*(dakika|dk|saat|sa)(?![a-zçğıöşü])/);
  if (!r) return null;
  const x = Number(r[2] || r[1]);
  const dk = /^sa/.test(r[3]) ? x * 60 : x;
  return dk > 0 && dk <= 24 * 60 ? Math.round(dk) : null;
}

const malzemeAdi = (m) => m.ad || parantezsiz(besinBy.get(m.fid)?.ad)?.replace(/^Haşlanmış yumurta$/, 'Yumurta') || m.fid; // tarifte çiğ girer; besin kaydının adı haşlanmıştır
// Düz metinli adımın malzemeleri: malzeme adının ilk ayırt edici kelimesi adımda geçiyorsa
function adimMalzemeleri(metin, malzemeler) {
  const t = sadelestir(metin).split(' ');
  return malzemeler.filter((m) => {
    const w = sadelestir(malzemeAdi(m)).split(' ').find((x) => x.length >= 4 && !BOS.has(x));
    return w && t.some((s) => s === w || kokEslesir(s, w));
  }).map((m) => m.fid);
}
// Tarif kartının verisi: { k, ad, porsiyon, sure, kcal, protein, foto?, malzemeler: [{ id, ad, olcu }], adimlar: [{ m, dk, mal: [ad] }] }
export function tarifDetayi(k) {
  const [kaynak, id] = String(k || '').split(/:(.*)/s);
  if (kaynak === 'y') {
    const t = YEMEK_TARIFLERI[id], f = besinBy.get(id);
    if (!t || !f) return null;
    const h = yemekTarifHesabi(id);
    const ad = (fid) => malzemeAdi(t.malzemeler.find((m) => m.fid === fid) || { fid });
    return {
      k, kaynak, id, ad: f.ad, porsiyon: t.porsiyon, sure: t.sure || null, kcal: h?.porsiyonDeger.k ?? null, protein: h?.porsiyonDeger.p ?? null, porsiyonG: h?.porsiyonG ?? null,
      malzemeler: t.malzemeler.map((m) => ({ id: m.fid, ad: malzemeAdi(m), olcu: m.o || `${m.g} g` })),
      adimlar: t.adimlar.map((a) => ({ m: a.m, dk: a.dk || null, mal: (a.mal || []).map(ad) })),
      hafif: HAFIF_BAG[id] && tarifBul(HAFIF_BAG[id]) ? `h:${HAFIF_BAG[id]}` : null,
    };
  }
  if (kaynak === 'h') {
    const t = tarifBul(id);
    if (!t) return null;
    return {
      k, kaynak, id, ad: t.ad, porsiyon: t.porsiyon || 1, sure: t.sure || null, kcal: t.deger.k, protein: t.deger.p, porsiyonG: t.porsiyonG,
      malzemeler: t.malzemeler.map((m) => ({ id: m.fid, ad: malzemeAdi(m), olcu: m.o || `${m.g} g` })),
      adimlar: t.adimlar.map((m) => ({ m, dk: dkCikar(m), mal: adimMalzemeleri(m, t.malzemeler).map((fid) => malzemeAdi(t.malzemeler.find((x) => x.fid === fid))) })),
      hafif: null,
    };
  }
  return null;
}
// Hafif tarif kimliği (tarifOner kartları) → tarif anahtarı
export const hafifAnahtar = (id) => `h:${id}`;
// Bir porsiyonu öğüne yazmak için kalem (öğünler aynı biçimi kullanır)
export function porsiyonKalemi(k) {
  const d = tarifDetayi(k);
  if (!d) return null;
  if (d.kaynak === 'h') return tarifKalemi(d.id, 1);
  const f = besinBy.get(d.id);
  const g = d.porsiyonG || 0;
  const r = g / 100, y = (x) => Math.round((x || 0) * r * 10) / 10;
  // Kaydın 100 g değeriyle (öğünlerdeki aynı yemek satırıyla birebir)
  return { fid: f.id, ad: f.ad, g, por: '1 porsiyon', mik: 1, k: Math.round(f.k * r), p: y(f.p), c: y(f.c), f: y(f.f), l: y(f.l), s: Math.round((f.s || 0) * r) };
}
// Süre yazımı: 40 → "40 dk", 150 → "2 sa 30 dk"
export const sureYaz = (dk) => (dk >= 60 ? `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}` : `${dk} dk`);

// ---------- Fotoğraf: öneri kartı ve tür listesi küçük (img/yemek/k/<id>.webp), tarif kartı kapak (img/yemek/<id>.webp) ----------
// Hafif tarifte kendi görseli yoksa: bağlı yemek (HAFIF_BAG), temsilî benzer yemek (tasarım kuralı: temsilî benzer yemek
// fotoğrafı açık), aynı adlı yemek kaydı; hiçbiri yoksa arayüz renkli harf kutusu çizer.
const TEMSILI = {
  'sebzeli-omlet': 'omlet-sade', 'lorlu-tabak': 'lor-peyniri', 'klasik-hafif': 'haslanmis-yumurta', 'suzme-kase': 'yulafli-kahvalti-kasesi', 'ispanakli-yumurta': 'ispanakli-yumurta',
  'peynirli-tost': 'tost-karisik', 'yumurtali-durum': 'lavas', 'firin-borek-ispanak': 'ispanakli-borek', 'lavas-gozleme': 'gozleme-peynirli', 'cilbir-hafif': 'sahanda-yumurta',
  'firin-karniyarik': 'imam-bayildi', 'firin-kofte': 'izgara-kofte', 'tavuklu-bulgur': 'bulgur-pilavi', 'ton-salata': 'ton-balikli-salata', 'firin-tavuk': 'firin-tavuk-sebzeli',
  'yesil-mercimek': 'yesil-mercimek-yemegi', 'tavuk-salata': 'tavuklu-salata', 'firin-somon': 'somon-izgara', 'levrek-bugulama': 'levrek-izgara', 'kiymali-ispanak': 'ispanak-kiymali',
  'karnabahar-nohut': 'karnabahar', 'etli-turlu': 'turlu', 'tavuklu-sebze-corbasi': 'sebze-corbasi', 'ton-makarna': 'makarna-salatasi', 'barbunya-pilaki': 'barbunya',
  'ev-mantisi-hafif': 'manti', 'biber-dolma-etli': 'biber-dolma', 'lahana-sarma-etli': 'lahana-sarmasi', 'imam-bayildi-firin': 'imam-bayildi', 'ezogelin-hafif': 'mercimek-corbasi',
  'ev-tavuk-durum': 'durum-doner-tavuk', 'hunkar-hafif': 'hunkar-begendi', 'izmir-kofte-firin': 'izgara-kofte', 'tas-kebabi-hafif': 'tas-kebabi', 'musakka-firin': 'musakka',
  'cig-kofte-ev': 'cig-kofte', 'elmali-yogurt': 'yogurt-tam-yagli', 'leblebi-mandalina': 'leblebi', 'humus-havuc': 'humus', 'kefir-badem': 'kefir', 'cilekli-kefir': 'kefir',
  'peynirli-ekmek': 'beyaz-peynir', 'yumurta-salatalik': 'haslanmis-yumurta', 'suzme-cevizli': 'yogurt-tam-yagli', 'kabak-tatlisi-az-sekerli': 'balkabagi-cig', 'firin-elma': 'elma',
};
// 1.20.1 ad ve görsel uyumu (docs/ara-notlar/120-1-gorsel-uyum.md, tools/gorsel-uyum.mjs): adda geçen malzeme görselde
// yoksa ya da görsel adla çelişiyorsa yukarıdaki yollardan gelen görsel kullanılmaz. Değer: adla birebir uyan görsel,
// null: görsel yok (renkli harf kutusu).
const GORSEL_DUZELT = {
  'y:pide-kasarli': null,
  'y:simit-tost': null,
  'y:zeytinyagli-kabak': null,
};
const HAFIF_TERS = Object.fromEntries(Object.entries(HAFIF_BAG).map(([a, b]) => [b, a]));
const gorselVar = (id) => { const g = id && yemekGorseli(id); return g?.kucuk ? g : null; };
const gorselCache = new Map();
// Önbellek için: bütün tariflerin küçük fotoğrafları (tekrarsız)
export function kucukGorseller() { return [...new Set(tarifListesi().map((x) => tarifGorsel(x.k)?.kucuk).filter(Boolean))]; }
export function tarifGorsel(k) {
  if (gorselCache.has(k)) return gorselCache.get(k);
  const [kaynak, id] = String(k || '').split(/:(.*)/s);
  if (kaynak === 'h' && tarifGorseli(id)) { const { kucuk, kapak, temsili } = tarifGorseli(id); gorselCache.set(k, { kucuk, kapak, temsili: !!temsili }); return gorselCache.get(k); } // tarif sayfasıyla aynı kapak
  if (k in GORSEL_DUZELT) {
    const d = GORSEL_DUZELT[k] && gorselVar(GORSEL_DUZELT[k]);
    const r = d ? { kucuk: d.kucuk, kapak: d.kapak || d.kucuk, temsili: false } : null;
    gorselCache.set(k, r);
    return r;
  }
  let g = gorselVar(id);
  if (!g && kaynak === 'h') {
    g = gorselVar(HAFIF_TERS[id]) || gorselVar(TEMSILI[id]);
    if (!g) { const t = tarifBul(id); const es = t && tarifEsle(sadelestir(parantezsiz(t.ad))); if (es?.startsWith('y:')) g = gorselVar(es.slice(2)); }
  }
  if (!g && kaynak === 'y') g = gorselVar(TEMSILI[id]);
  const r = g ? { kucuk: g.kucuk, kapak: g.kapak || g.kucuk, temsili: !!g.temsili || g !== gorselVar(id) } : null;
  gorselCache.set(k, r);
  return r;
}

// ---------- Tarif bilgisi (öneri ve tür listesi için; ilk istekte bir kez) ----------
const bilgiCache = new Map();
export function tarifBilgi(k) {
  if (bilgiCache.has(k)) return bilgiCache.get(k);
  const d = tarifDetayi(k);
  const [kaynak, id] = k.split(/:(.*)/s);
  const f = kaynak === 'y' ? besinBy.get(id) : null;
  const h = kaynak === 'h' ? tarifBul(id) : null;
  const b = d && {
    k, ad: d.ad, kcal: d.kcal ?? 0, p: d.protein ?? 0, sure: d.sure, foto: !!tarifGorsel(k),
    ad_n: sadelestir(parantezsiz(d.ad)).split(' ').filter((w) => w.length >= 3 && !BOS.has(w)),
    mal_n: [...new Set(d.malzemeler.flatMap((m) => sadelestir(parantezsiz(m.ad)).split(' ').filter((w) => w.length >= 3)))],
    // Öneriye girmez: tatlı, içecek, sos ve yan lezzet
    yan: (f && ['Tatlılar', 'İçecekler', 'Yağ, Sos & Ek', 'Kuruyemiş & Atıştırmalık', 'Meyve', 'Süt Ürünleri'].includes(f.kat)) || (h && ['yan', 'tatli'].includes(h.tur)),
    kahvalti: (f && f.kat === 'Kahvaltılık') || (h && h.tur === 'kahvalti'),
    ara: h && h.tur === 'ara',
  };
  bilgiCache.set(k, b || null);
  return b || null;
}

// ---------- Türler: "salata öner", "çorba tarifleri", "akşama tavuklu bir şey" ----------
// Anahtarlar sade kelime başı; "=" ile başlayan tam kelime, boşluklu olan ifade
export const KATEGORI = {
  salata: ['Salata', ['salata', 'cacik', 'piyaz', 'ezme', 'kisir', 'tabule', 'semizotu', 'yesillik', 'gavurdag']],
  corba: ['Çorba', ['corba']],
  tavuk: ['Tavuklu', ['tavuk', 'pilic', 'hindi']],
  balik: ['Balık', ['balik', 'somon', 'levrek', 'hamsi', 'cupra', 'karides', 'midye', '=ton', 'sardalya', 'uskumru', 'palamut']],
  et: ['Etli', ['=et', 'etli', 'dana', 'kuzu', 'kiyma', 'kofte', 'kebap', 'kebab', 'biftek', 'bonfile', 'antrikot', 'hamburger', 'burger', 'kavurma']],
  makarna: ['Makarna', ['makarna', 'spagetti', 'lazanya', 'penne', 'eriste', 'manti', 'noodle', 'ravioli']],
  kahvalti: ['Kahvaltılık', ['kahvalti', 'omlet', 'menemen', 'yumurta', 'yulaf', 'pankek', 'krep']],
  sebze: ['Sebze', ['sebze', 'zeytinyagli', 'bamya', 'ispanak', 'pirasa', 'kabak', 'patlican', 'dolma', 'sarma', 'enginar', 'brokoli', 'karnabahar', 'taze fasulye', 'turlu']],
  baklagil: ['Baklagil', ['mercimek', 'nohut', 'fasulye', 'barbunya', 'bakla', 'borulce']],
  pilav: ['Pilav', ['pilav', 'bulgur', 'kinoa', 'risotto']],
  tatli: ['Tatlı', ['tatli', 'kek', 'kurabiye', 'sutlac', 'muhallebi', 'puding', 'brownie', 'cheesecake', 'dondurma', 'kazandibi', 'revani']],
};
const kelimeUyar = (kel, a) => (a.startsWith('=') ? kel.includes(a.slice(1)) : a.includes(' ') ? ` ${kel.join(' ')} `.includes(` ${a}`) : kel.some((k) => k.startsWith(a)));
export function kategoriBul(n) {
  const kel = String(n || '').split(' ').filter(Boolean);
  for (const [k, [, ks]] of Object.entries(KATEGORI)) if (ks.some((a) => kelimeUyar(kel, a))) return k;
  return null;
}
const katCache = new Map();
export function kategoriTarifleri(kat) {
  if (katCache.has(kat)) return katCache.get(kat);
  const ks = KATEGORI[kat]?.[1] || [];
  const l = tarifListesi().map((x) => tarifBilgi(x.k)).filter((b) => b && (ks.some((a) => kelimeUyar(b.ad_n, a))
    || (['tavuk', 'balik', 'et'].includes(kat) && ks.some((a) => kelimeUyar(b.mal_n, a)))) && (kat === 'tatli' || !b.yan || kat === 'salata'));
  // Aynı adlı iki tarif (yemeğin kendisi ve hafif hâli) listede bir kez: fotoğraflı olan kalır
  const goruldu = new Map();
  for (const b of l) { const a = parantezsiz(b.ad).toLocaleLowerCase('tr'); const o = goruldu.get(a); if (!o || (!o.foto && b.foto)) goruldu.set(a, b); }
  const r = [...goruldu.values()].map((b) => b.k);
  katCache.set(kat, r);
  return r;
}
// Kullanıcı yalnız türü mü söyledi ("salata öner", "akşama salata", "çorba tarifleri")
const TUR_DOLGU = new Set([...DOLGU, 'tarifleri', 'tarifler', 'oner', 'onerir', 'onersen', 'onersene', 'onerisi', 'fikri', 'fikir', 'ne', 'yesem', 'yiyeyim', 'canim', 'cekti', 'istiyorum', 'olsun', 'sey', 'bisey', 'turu', 'tur', 'cesit', 'cesidi', 'yiyelim', 'mesela', 'lutfen', 'icin', 'bugun', 'yarin', 'ogleye', 'aksama', 'kahvaltiya', 'ara', 'ogune']);
export function sadeceTur(n, kat) {
  const ks = KATEGORI[kat]?.[1] || [];
  const t = String(n || '').split(' ').filter((w) => w && !TUR_DOLGU.has(w));
  return t.every((w) => ks.some((a) => kelimeUyar([w], a.replace(/ .*/, ''))) || w.startsWith('tarif') || w.startsWith('oner'));
}
// Öneri isteği sözcükleri (tür bir öneri isteğiyle geldiyse tür listesi açılır)
export const ONERI_ISTEK = /(^| )(oner|onerir|onersen|onersene|onerisi|tarif|tarifler|tarifleri|ne yesem|ne yiyeyim|ne yiyebilirim|ne pisir|ne yapsam|fikir|fikri|canim cekti|istiyorum|yiyelim|yapalim|olsun|bir sey|bisey|cesit)/;

// ---------- Öneri: kalan kaloriye sığan, proteini yüksek, fotoğraflı; her seferinde farklı (gösterilenler hariç) ----------
// rast: test için değiştirilebilir rastgelelik
// ---------- Tercih hafızası: sevilen öne, sevilmeyen dışarıda. Uygulama verisinde (s.mebra.tercih), yalnız tarif anahtarları ----------
// 1.16.3: veriye taşındı; böylece yedeğe, IndexedDB aynasına ve "Tüm verileri sil"e girer. 1.16.2'nin ayrı anahtarı ilk okumada taşınır.
export const TERCIH_ANAHTAR = 'kiloa-mebra-tercih';
const TERCIH_UST = 40;
const tercihTemiz = (x) => ({ sev: Array.isArray(x?.sev) ? x.sev.filter((k) => typeof k === 'string').slice(0, TERCIH_UST) : [], sevme: Array.isArray(x?.sevme) ? x.sevme.filter((k) => typeof k === 'string').slice(0, TERCIH_UST) : [] });
const tercihSakla = (t) => store.sessiz((d) => { d.mebra = { ...(d.mebra || {}), tercih: t }; });
function eskiTercihiTasi() {
  let eski = null;
  try { eski = JSON.parse(globalThis.localStorage?.getItem(TERCIH_ANAHTAR) || 'null'); } catch { /* bozuk: yok say */ }
  if (!eski) return;
  if (!store.get().mebra?.tercih) tercihSakla(tercihTemiz(eski));
  try { globalThis.localStorage?.removeItem(TERCIH_ANAHTAR); } catch { /* erişilemiyor */ }
}
export function tercihOku() {
  eskiTercihiTasi();
  return yemekTercihiEkle(kacinmaEkle(tercihTemiz(store.get().mebra?.tercih), store.get().mebra?.tanisma?.kacin)); // 118/diyetisyen: tanışmada kaçınılanlar
}
export function tercihYaz(k, tur) {
  eskiTercihiTasi();
  const t = tercihTemiz(store.get().mebra?.tercih); // 118/diyetisyen: tanışmadan gelen hesaplı liste saklanmaz
  t.sev = t.sev.filter((x) => x !== k); t.sevme = t.sevme.filter((x) => x !== k);
  t[tur === 'sev' ? 'sev' : 'sevme'].unshift(k);
  t.sev = t.sev.slice(0, TERCIH_UST); t.sevme = t.sevme.slice(0, TERCIH_UST);
  tercihSakla(t);
  return t;
}
export function tercihUnut() {
  try { globalThis.localStorage?.removeItem(TERCIH_ANAHTAR); } catch { /* yok */ }
  store.sessiz((d) => { if (d.mebra) delete d.mebra.tercih; });
}

// Kendiliğinden önerilmeyenler: hazır yemek ağırlıklı, yağı ve tuzu yüksek tarifler (adıyla istenirse yine bulunur)
const AGIR = /(burger|pizza|tantuni|kumpir|kokore[cç]|lahmacun|iskender|k[ıi]zart|sosisli|nugget|d[oö]ner|patates k[ıi]z|waffle|bazlama tost|kar[ıi][sş][ıi]k tost)/i;
// istek: { hafif, pratik, etsiz } — cümlede istenen özellik ("hafif bir şey", "pratik", "etsiz"); uyan yeterince yoksa gevşer
const ETLI = ['et', 'eti', 'etli', 'dana', 'kuzu', 'kiyma', 'kofte', 'tavuk', 'pilic', 'hindi', 'balik', 'somon', 'levrek', 'hamsi', 'ton', 'sucuk', 'pastirma', 'kavurma', 'ciger', 'karides', 'iskembe', 'kelle', 'jambon', 'salam', 'sosis', 'biftek', 'bonfile', 'mezgit', 'cipura', 'palamut', 'uskumru', 'lufer', 'istavrit', 'sardalya', 'midye', 'kalamar', 'alabalik', 'doner', 'kebap', 'kebabi', 'pirzola', 'incik', 'kusbasi', 'antrikot', 'tantuni', 'iskender', 'kokorec'];
export const istekBul = (n) => ({ hafif: /(^| )(hafif|diyet|az kalori|dusuk kalori|fit)[a-z]*/.test(n), pratik: /(pratik|hizli|kolay|cabuk|yorgun|ugrastirma|bes dakika|10 dakika|15 dakika|usen|vaktim yok|zamanim yok)/.test(n), etsiz: /(etsiz|vejetaryen|vegan|et (yemiyorum|yemem|olmasin|istemiyorum))/.test(n) });
export function oneriSec({ kalan = null, ogun = 'aksam', gosterilen = [], adet = 4, kat = null, rast = Math.random, tercih = tercihOku(), istek = {} } = {}) {
  const sevme = new Set(tercih.sevme), sev = new Set(tercih.sev);
  const ust = Math.min(kalan ?? 700, 700);
  const goster = new Set(gosterilen);
  const havuz = kat ? kategoriTarifleri(kat) : tarifListesi().map((x) => x.k);
  const uygun = (hepsi) => havuz.map(tarifBilgi).filter((b) => b && !sevme.has(b.k) && (hepsi || !goster.has(b.k)) && (kat || (!b.yan && (ogun === 'kahvalti' ? b.kahvalti : ogun === 'ara' ? b.ara && b.kcal <= 350 : !b.kahvalti && b.kcal >= 150))));
  let aday = uygun(false);
  let yenilendi = false;
  if (aday.length < adet) { aday = uygun(true); yenilendi = true; }
  for (const suz of [!kat && ((b) => !AGIR.test(b.ad.toLocaleLowerCase('tr'))), istek.etsiz && ((b) => ![...b.ad_n, ...b.mal_n].some((w) => ETLI.includes(w) || /^(tavuk|kofte|kiyma|sucuk|balik|dana|kuzu|hindi)/.test(w))), istek.hafif && ((b) => b.kcal <= 380), istek.pratik && ((b) => b.sure && b.sure <= 25)].filter(Boolean)) { const y = aday.filter(suz); if (y.length >= Math.min(adet, 3)) aday = y; }
  const sigan = aday.filter((b) => b.kcal <= ust);
  const l = (sigan.length >= adet || kat ? (sigan.length ? sigan : aday) : aday)
    .map((b) => [b, (b.kcal <= ust ? 2 : 0) + (b.foto ? 1.5 : 0) + (sev.has(b.k) ? 3 : 0) + (b.p / Math.max(1, b.kcal)) * 10 + rast() * 1.2])
    .sort((a, b) => b[1] - a[1]).slice(0, Math.max(adet, 30));
  // İlk 30 içinden karışık 4 (aynı adın iki tarifi birlikte gelmez)
  const secilen = [], adlar = new Set();
  for (const [b] of l.map((x) => [x[0], rast() - (sev.has(x[0].k) ? 1 : 0)]).sort((a, b) => a[1] - b[1])) {
    const a = parantezsiz(b.ad).toLocaleLowerCase('tr');
    if (adlar.has(a)) continue;
    adlar.add(a); secilen.push(b.k);
    if (secilen.length >= adet) break;
  }
  return { kler: secilen, yenilendi, sigmadi: kalan != null && !sigan.length };
}

// ---------- Tarif yoksa: istenen ad ve en yakın 3 tarif (adı ya da malzemesi) ----------
const ISTEK_ATILAN = new Set([...DOLGU, 'tarifleri', 'tarifler', 'yapalim', 'yapmak', 'istiyorum']);
export function istekAdi(ham) {
  const k = String(ham || '').split(/\s+/).filter((w) => { const x = sadelestir(w).replace(/\s/g, ''); return x && !ISTEK_ATILAN.has(x); })
    .map((w) => w.replace(/[?!.,"“”]/g, '').replace(/['’]?(n[ıiuü]n|[ıiuü]n)$/i, (e, _x, i, s) => (s.length - e.length >= 4 ? '' : e)));
  const t = k.join(' ').trim();
  return t ? t.charAt(0).toLocaleUpperCase('tr') + t.slice(1).toLocaleLowerCase('tr') : '';
}
const kokUyar = (kel) => (a) => kel.some((k) => k.startsWith(a.slice(0, Math.max(4, a.length - 2))) || (k.length >= 4 && a.startsWith(k)));
export function benzerler(n, { kat = null, haric = [], rast = Math.random, adet = 3 } = {}) {
  const kel = String(n || '').split(' ').filter((w) => w.length >= 3 && !ISTEK_ATILAN.has(w));
  if (!kel.length && !kat) return [];
  const uy = kokUyar(kel);
  const katL = new Set(kat ? kategoriTarifleri(kat) : []);
  const har = new Set(haric);
  const adlar = new Set();
  return tarifListesi().map((x) => tarifBilgi(x.k)).filter((b) => b && !har.has(b.k)).map((b) => {
    let p = b.ad_n.filter(uy).length * 3 + b.mal_n.filter(uy).length;
    if (katL.has(b.k)) p += 2;
    return [b, p ? p + (b.foto ? 0.5 : 0) + rast() * 0.3 : 0];
  }).filter((x) => x[1] >= 1).sort((a, b) => b[1] - a[1])
    .filter(([b]) => { const a = parantezsiz(b.ad).toLocaleLowerCase('tr'); if (adlar.has(a)) return false; adlar.add(a); return true; })
    .slice(0, adet).map(([b]) => b.k);
}
export const RED = /(^| )(hayir|istemem|istemiyorum|begenmedim|begenmem|begenmiyorum|olmaz|sevmem|sevmiyorum|gerek yok|kalsin|yok|pek degil|hic|vazgec|vazgectim|tutmadi|olmadi)( |$)/;
export const EVET = /(^| )(evet|olur|tamam|isterim|ac|peki|tabii|tabi|guzel|olsun|hadi)( |$)/;

// ==== 118/diyetisyen ====
// Tanışmada söylenen sevilmeyen yiyecekler ve kısıtlar (s.mebra.tanisma.kacin): "g:<grup>" ya da sade bir sözcük kökü
// ("patlican"). Tercih listesine saklanmaz (40 sınırını doldurmaz); tercihOku her okuyuşta tarif adı ve malzemelerinden
// hesaplar. Böylece öneri, yarının menüsü ve ara öğün seçimleri (hepsi tercihOku'yu okur) kendiliğinden dışarıda bırakır.
// "=" ile başlayan tam sözcük, ötekiler sözcük başı (sade metin: ı→i, ş→s…).
export const KACIN_GRUP = {
  balik: ['balik', 'baligi', 'somon', 'levrek', 'hamsi', 'cupra', 'karides', 'midye', '=ton', 'sardalya', 'uskumru', 'palamut', 'kalamar', 'istavrit', 'lufer', 'cipura', 'mezgit', 'alabalik', 'kalkan', '=barbun', '=tekir', 'torik', 'cinekop', 'sazan', 'ahtapot', 'yengec', 'istakoz', 'ancuez', 'havyar', 'surimi'],
  kirmiziEt: ['kiyma', 'dana', 'kuzu', 'biftek', 'sucuk', 'pastirma', 'kavurma', '=et', '=eti', 'kusbasi', 'antrikot', 'bonfile', 'salam', 'sosis', 'ciger', 'jambon', 'doner', 'pirzola', 'incik', 'kaburga', 'gerdan', 'fume', 'tantuni', 'iskender', 'iskembe', 'kelle', 'kokorec'],
  tavuk: ['tavuk', 'pilic', 'hindi'],
  sakatat: ['ciger', 'iskembe', 'bobrek', 'beyin', 'kokorec', 'sakatat'],
  laktoz: ['sut', 'yogur', 'peynir', 'ayran', 'kefir', 'labne', '=lor', 'krema', 'kasar', 'cokelek', 'dondurma', 'mozarella', 'mozzarella', 'parmesan'],
  gluten: ['=un', '=unu', 'ekmeg', 'ekmek', 'bulgur', 'makarna', 'eriste', 'yufka', 'lavas', 'simit', 'irmik', 'arpa', 'kuskus', 'galeta', 'bazlama', 'pide', 'sehriye', 'tarhana', 'bugday', 'manti', 'borek', 'gozleme', 'kraker', 'gevre', 'pogaca', 'tortilla'],
  kuruyemis: ['fisti', 'findik', 'ceviz', 'badem', 'kaju', 'yerfisti'],
  baklagil: ['nohut', 'fasulye', 'mercimek', 'barbunya', 'borulce', 'bakla', 'humus', 'falafel'],
};
export const KACIN_AD = { 'g:balik': 'balık', 'g:kirmiziEt': 'kırmızı et', 'g:tavuk': 'tavuk', 'g:sakatat': 'sakatat', 'g:laktoz': 'süt ürünleri', 'g:gluten': 'glutenli yiyecekler', 'g:kuruyemis': 'kuruyemiş', 'g:baklagil': 'kuru baklagiller' };
const kacinSozleri = new Map();
function tarifSozleri(k) {
  if (kacinSozleri.has(k)) return kacinSozleri.get(k);
  const d = tarifDetayi(k);
  const l = d ? [...new Set([d.ad, ...(d.malzemeler || []).map((m) => m.ad)].flatMap((x) => sadelestir(x).split(' ')).filter(Boolean))] : [];
  kacinSozleri.set(k, l);
  return l;
}
const kokTutar = (w, kok) => (kok.startsWith('=') ? w === kok.slice(1) : w.startsWith(kok));
let kacinOnbellek = { anahtar: null, l: [] };
export function kacinilanTarifler(kacin = []) {
  const l0 = (Array.isArray(kacin) ? kacin : []).filter((x) => typeof x === 'string' && x.length >= 2).slice(0, 16);
  if (!l0.length) return [];
  const anahtar_ = l0.join('|');
  if (kacinOnbellek.anahtar === anahtar_) return kacinOnbellek.l;
  const kokler = l0.flatMap((x) => (x.startsWith('g:') ? KACIN_GRUP[x.slice(2)] || [] : [x]));
  const l = tarifListesi().map((x) => x.k).filter((k) => tarifSozleri(k).some((w) => kokler.some((kok) => kokTutar(w, kok))));
  kacinOnbellek = { anahtar: anahtar_, l };
  return l;
}
export function kacinmaEkle(t, kacin) {
  const l = kacinilanTarifler(kacin);
  if (!l.length) return t;
  const k = new Set(l);
  return { sev: t.sev.filter((x) => !k.has(x)), sevme: [...new Set([...t.sevme, ...l])] };
}

// 22 Aralık: Tarifler ekranında seçilen beslenme biçimi ve kaçınılan alerjenler (s.yemekTercih, js/alerjen.js) Mebran'ın bütün
// önerilerinde de geçerli: uymayan tarif önerilmez, menüye girmez. İçeriği bilinmeyen tarif, tercih varken uygun sayılmaz.
let oturumda = [];
export const oturumKacin = (l) => { oturumda = [...l]; }; // bu sohbette söylenen alerji (js/mebraMutfak.js her soruda yazar)
/** Kaçınılanlar, KACIN_GRUP adlarıyla (js/mebraUretec.js yan yemek seçimi) */
export function kacinGruplari() { const y = yemekTercihi(); const G = { gluten: 'gluten', sut: 'laktoz', yumurta: 'yumurta', kuruyemis: 'kuruyemis', yerfistigi: 'kuruyemis', balik: 'balik', kabuklu: 'balik' }; return [...new Set([...[...y.kacin, ...oturumda].map((x) => G[x]).filter(Boolean), ...(y.diyet ? ['et', 'tavuk', 'balik'] : []), ...(y.diyet === 'vegan' ? ['laktoz', 'yumurta'] : [])])]; }
let uymayanBellek = { anahtar: null, l: [] };
function yemekTercihiEkle(t) {
  const y0 = yemekTercihi(); const y = { ...y0, kacin: [...new Set([...y0.kacin, ...oturumda])] }; if (tercihBos(y)) return t;
  const a = JSON.stringify(y);
  if (uymayanBellek.anahtar !== a) uymayanBellek = { anahtar: a, l: tarifListesi().filter((x) => !tercihUyar(x.kaynak === 'h' ? tarifBul(x.id).icerik : icerikBul(YEMEK_TARIFLERI[x.id].malzemeler), y)).map((x) => x.k) };
  const k = new Set(uymayanBellek.l);
  return { sev: t.sev.filter((x) => !k.has(x)), sevme: [...new Set([...t.sevme, ...k])] };
}
