// Mebran ve ürün kataloğu (17 Aralık, kullanıcı isteği: "yapay zeka hepsini tanısın, anlamlı sorgular ve çıkarımlar yapabilsin").
// Markalı paketli ürünler (js/paketli.js, Open Food Facts) ve kafe zinciri ürünleri (foods.js, marka alanlı) için:
//   tanıma     marka ya da ad, yazım hatası, Türkçe karaktersiz yazım, kısaltma; birden çok aday varsa 2-3 seçenek
//   değer      kalori, protein, şeker, lif, tuz; 100 g, porsiyon, paket, "yarısı", "2 tane"
//   karşılaştırma  "X mi Y mi daha hafif", "hangisi daha lifli"
//   filtre     "200 kcal altı atıştırmalık", "en az şekerli bisküvi", "proteinli bar öner", "kalan kalorime ne sığar"
//   takas      aynı türde daha hafif ya da daha doyurucu (protein ve lif yüksek) seçenek; suçlamadan
//   ekleme     "şunu akşama ekle": onay kartıyla (yazKayit), kaydetmeden önce kullanıcı dokunur
// Saf modül: veri foods.js'ten, metin kalıbı burada; cevap nesnesini mebra.js kurar. Ürün verisi tembel gelir
// (mebra.js açılınca paketliYukle); gelince dizin yeniden kurulur.
import { FOODS, paketliDinle } from './foods.js';
import { sayi, ondalikSabit, iki } from './ui.js';
import { besinDeger } from './calc.js';
import * as B from './bedenSohbet.js';
import { kelimeDuzelt } from './mebraSozluk.js';

const sade = (x) => B.sadelestir(String(x || ''));
// Ürün adı da sorunun gördüğü düzeltmeden geçer ("MMMAX" → "max", "Bi" → "bir"): iki taraf aynı yazımda buluşur
const duz = (x) => sade(x).split(' ').filter(Boolean).flatMap((w) => kelimeDuzelt(w).split(' ')).join(' ');
const kcal = (x) => `${sayi(x)} kcal`;
const g1 = (x) => ondalikSabit(Math.round(x * 10) / 10);
const tuzG = (sodyumMg) => (sodyumMg * 2.5) / 1000;
const tuzYaz = (sodyumMg) => { const t = tuzG(sodyumMg); return t > 0 && t < 0.1 ? iki(t) : g1(t); };

// Soru ve miktar sözleri: ürün adında aranmaz
const DOLGU = new Set(('kac kalori kalorisi kalorili kcal var ne bir tane adet porsiyon porsiyonu paket paketi paketinde paketin kutu kutusu sise sisesi icinde '
  + 'mi mu peki ya bu su sunu bunu onu kadar eder degeri degerleri iceriyor icerir yesem yersem yedim icsem ictim protein proteini proteinli seker sekeri sekerli '
  + 'lif lifi lifli tuz tuzu sodyum yag yagi karbonhidrat karbonhidrati gram gr ml yarisi iki uc dort bes alti tamami hepsi butun '
  + 'daha hafif hangisi hangisinin hangisinde az en cok yuksek dusuk oner onerir onerebilir misin musun ekle ekler yaz kaydet aksama aksam ogleye ogle kahvaltiya '
  + 'kahvalti ara ogune ogun icin ile ya da yoksa veya ve de da gibi benzer yerine alternatif besin doyurucu saglikli iyi kotu var mi nedir ne kadar lutfen '
  + 'acaba bana bi litre lt kg kilo bugun gunde bardak fincan kupa kase dilim hafta '
  // 1.20: manifest 5.213 ürüne çıkınca gündelik sözler marka önekine düştü ("doğru mu" → Doğruluk, "esmer şeker" → Esmerim)
  + 'dogru dogrumu yanlis akilli esmer').split(' '));

// Ürün türleri: filtre ve takasta aynı türden seçmek için (ad ve kategoriye bakılır)
const TURLER = [
  { ad: 'bisküvi', soz: /^(biskuvi|biskuviler|kurabiye|kurabiyeler|cookie)$/, urun: /(biskuvi|kurabiye|cookie|petibor|hanimeller|burcak|biskrem)/ },
  { ad: 'kraker', soz: /^(kraker|krakerler)$/, urun: /(kraker|krispi|galeta|grissini|cubuk)/ },
  { ad: 'cips', soz: /^(cips|cipsler)$/, urun: /(cips|chips|doritos|ruffles|pringles|cheetos|nachos|patos)/ },
  { ad: 'gofret', soz: /^(gofret|gofretler)$/, urun: /gofret/ },
  { ad: 'bar', soz: /^(bar|barlar|bari)$/, urun: /(^| )(bar|barr|bari)( |$)/ },
  { ad: 'çikolata', soz: /^(cikolata|cikolatalar)$/, urun: /(^| )cikolata(si)?( |$)|bitter|sutlu cikolata|tablet/ },
  { ad: 'kek', soz: /^(kek|kekler)$/, urun: /(^| )(kek|keki|browni|brownie|muffin)( |$)/ },
  { ad: 'dondurma', soz: /^(dondurma|dondurmalar)$/, urun: /(dondurma|cornetto|magnum|carte d or|nogger|max)/ },
  { ad: 'yoğurt', soz: /^(yogurt|yogurtlar)$/, urun: /yogurt/ },
  { ad: 'ayran ve kefir', soz: /^(ayran|kefir)$/, urun: /(ayran|kefir)/ },
  { ad: 'granola', soz: /^(granola|musli|gevrek|misir gevregi)$/, urun: /(granola|musli|gevrek|corn flakes|cocopops)/ },
  { ad: 'kuruyemiş', soz: /^(kuruyemis|kuruyemisler|cerez)$/, kat: ['Kuruyemiş & Atıştırmalık'] },
  { ad: 'içecek', soz: /^(icecek|icecekler|gazli|kola|gazoz|meyve suyu)$/, kat: ['İçecekler'] },
  { ad: 'kahve', soz: /^(kahve|kahveler)$/, kat: ['Kahve & Çay'] },
  { ad: 'tatlı', soz: /^(tatli|tatlilar)$/, kat: ['Tatlılar', 'Kek & Kurabiye'] },
  { ad: 'atıştırmalık', soz: /^(atistirmalik|atistirmaliklar|abur cubur)$/, kat: ['Paketli Atıştırmalık', 'Kuruyemiş & Atıştırmalık', 'Kek & Kurabiye'] },
];
const turunde = (tur, x) => (tur.urun ? tur.urun.test(x.sa) && !['İçecekler'].includes(x.b.kat) : tur.kat.includes(x.b.kat));

// ---------- Dizin ----------
let DIZIN = null;
paketliDinle(() => { DIZIN = null; });
function dizin() {
  if (DIZIN) return DIZIN;
  // Genel sözler: markasız besinlerin adı ve arama sözleri, kategori adları ("atıştırmalık", "içecek")
  const genel = new Set([...FOODS.filter((b) => !b.marka).flatMap((b) => sade(`${b.ad} ${b.arama || ''}`).split(' ')), ...FOODS.flatMap((b) => sade(b.kat).split(' ')), 'market', 'icecek', 'icecegi', 'atistirmalik', 'tatli'].filter((w) => w.length >= 3));
  const markaTok = new Set();
  const liste = FOODS.filter((b) => b.marka).map((b) => {
    const mt = [...new Set([...sade(b.marka.replace(/['’]/g, ' ')).split(' '), ...sade(b.marka).split(' ')])].filter(Boolean);
    for (const w of mt) markaTok.add(w);
    const at = [...sade(b.ad.replace(/['’]/g, ' ')).split(' '), ...sade(b.ad).split(' '), ...duz(b.ad).split(' ')];
    const t = [...new Set([...mt, ...at])].filter((w) => w.length >= 2 || /\d/.test(w));
    return { b, t, m: new Set(mt), sa: duz(b.ad), sa2: duz(b.ad.replace(/['’]/g, ' ')) };
  });
  const df = new Map();
  for (const x of liste) for (const w of x.t) df.set(w, (df.get(w) || 0) + 1);
  const N = liste.length;
  const idfH = new Map([...df].map(([w, n]) => [w, Math.log(1 + N / n)]));
  DIZIN = { liste, idf: (w) => idfH.get(w) || 0.5, genel, markaTok, sozluk: [...df.keys()] };
  return DIZIN;
}

// Yazım hatası payı: tek harf eklenmiş, eksik, değişmiş ya da yer değiştirmiş
function mesafe(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  let onc = Array.from({ length: n + 1 }, (_, j) => j), ikionc = null;
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(onc[j] + 1, cur[j - 1] + 1, onc[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (ikionc && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], ikionc[j - 2] + 1);
    }
    ikionc = onc; onc = cur;
  }
  return onc[n];
}
// Türkçe ad ekleri (sadeleştirilmiş): "-in, -nin, -i, -yi, -da, -ta, -dan"
const EK = /^(n?in|n?un|y?i|y?u|s?i|s?u|da|de|ta|te|dan|den|tan|ten|la|le|yla|yle|ndan|nden|nda|nde)$/;
function eslesenler(k, sozluk, marka) {
  const r = new Map();
  const sayiK = /\d/.test(k);
  for (const w of sozluk) {
    let a = 0;
    if (w === k) a = 1;
    else if (sayiK || /\d/.test(w)) continue;
    else if (k.length >= 4 && w.startsWith(k) && w.length - k.length <= 4) a = 0.85;
    else if (w.length >= 4 && k.startsWith(w) && EK.test(k.slice(w.length))) a = 0.95; // ekli söz: "cokonatin", "biskremin", "tadellenin"
    else if (w.length >= 5 && k.startsWith(w) && k.length - w.length <= 3) a = 0.8;
    else if (k.length >= 5 && w.length >= 6 && mesafe(k, w) <= (k.length >= 9 ? 2 : 1) && (k.length >= 7 || marka.has(w))) a = 0.65; // yazım hatası: "dorritos", "tadele"
    if (a) r.set(w, a);
  }
  return r;
}
const sozler = (n) => sade(n).split(' ').filter((w) => w && !DOLGU.has(w) && (w.length >= 2 || /\d/.test(w)));

// Aday ürünler, puana göre. Kapı: en az bir söz markaya ya da genel besin adlarında olmayan bir ürün sözüne denk gelmeli
// ("latte kaç kalori" genel latteye gider, "pınar sütaş latte" ürüne)
export function urunAdaylari(n, { sinir = 5 } = {}) {
  const q = sozler(n);
  if (!q.length) return [];
  const { liste, idf, genel, markaTok, sozluk } = dizin();
  const es = q.map((k) => eslesenler(k, sozluk, markaTok));
  // Kapıyı açan söz: genel besin adı değil, sayı değil; tam ya da en az 5 harfle eşleşmiş ("simit" Simit Sarayı'nı, "kaldı" Aldi'yi açmaz)
  const ayirt = (w, k, a) => !/\d/.test(w) && !genel.has(w) && !genel.has(k) && (a === 1 ? (markaTok.has(w) ? w.length >= 3 : w.length >= 5) : k.length >= 5 && w.length >= 5);
  if (!es.some((m, i) => [...m].some(([w, a]) => ayirt(w, q[i], a)))) return [];
  const sonuc = [];
  for (const x of liste) {
    let p = 0, bos = 0, ayirtVar = false;
    const kapsanan = new Set();
    es.forEach((m, i) => {
      let en = 0, ew = null;
      for (const w of x.t) { const a = m.get(w); if (a && a * idf(w) > en) { en = a * idf(w); ew = w; } }
      if (ew) { p += en; kapsanan.add(ew); if (ayirt(ew, q[i], m.get(ew))) ayirtVar = true; } else if (m.size) bos++;
    });
    if (!p || !ayirtVar) continue;
    const top = x.t.reduce((t, w) => t + idf(w), 0);
    const kap = [...kapsanan].reduce((t, w) => t + idf(w), 0) / top;
    // Marka sözü yoksa ürünün adının en az üçte biri kapsanmalı ("spor ekle" Spor Gıdası'nı, "tartı" Tartini'yi açmaz)
    const markaEs = [...kapsanan].some((w) => x.m.has(w) && !genel.has(w));
    const adTam = x.t.filter((w) => !x.m.has(w)).every((w) => kapsanan.has(w)); // markası dışındaki her söz soruda
    if (!markaEs && kap < 0.34) continue;
    sonuc.push({ b: x.b, puan: p * (0.5 + kap) * 0.75 ** bos, kap, bos, markaEs, adTam });
  }
  return sonuc.sort((a, b) => b.puan - a.puan || a.b.ad.length - b.b.ad.length).slice(0, sinir);
}
// Tam ad: soru sözleri dışındaki her söz ürünün adıyla aynıysa (sıra önce, sonra küme) o ürün ("Uludağ Şekersiz Limonata",
// "Eti Lif"; ayırt edici sözler dolgu sayılmaz)
const SORU = new Set('kac kalori kalorisi kcal ne kadar mi mu var degeri degerleri besin icinde iceriyor peki acaba bana lutfen'.split(' '));
function tamAd(n, ham0 = '') {
  // Önce yalnız sondaki soru kalıbı atılarak (adında "kalori" geçen ürün: "Daha Az Kalori")
  // Ham adla birebir (ad yalnız "&" / "ve" ile ayrılan iki ürün: "Mısır & Pirinç" ile "Mısır ve Pirinç")
  const katla = (x) => String(x).toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]);
  const ham = katla(ham0 || n).replace(/\s+(kac kalori|kac kcal|kalorisi|kalorisi ne kadar|ne kadar|kac)\s*\??$/, '').trim();
  const h0 = dizin().liste.find((y) => katla(y.b.ad) === ham);
  if (h0) return h0.b;
  const son = sade(n).replace(/ (kac kalori|kac kcal|kalorisi|kalorisi ne kadar|ne kadar|kac)$/, '');
  const x0 = dizin().liste.find((y) => y.sa === son || y.sa2 === son);
  if (x0) return x0.b;
  const q = sade(n).split(' ').filter((w) => w && !SORU.has(w));
  if (!q.length) return null;
  const { liste } = dizin();
  const dizi = q.join(' ');
  const x = liste.find((y) => y.sa === dizi || y.sa2 === dizi);
  if (x) return x.b;
  const qs = new Set(q);
  if (q.length < 2) return null;
  const l = liste.filter((y) => { const a = new Set(y.sa.split(' ')); return a.size === qs.size && [...a].every((w) => qs.has(w)); });
  return l.length === 1 ? l[0].b : null;
}
// Tek ürün ya da seçenekler: tam ad; değilse ilk aday açık farkla öndeyse o; değilse en çok 3 seçenek
export function urunBul(n, ham = '') {
  const t = tamAd(n, ham);
  if (t) return { b: t, guclu: true };
  const l = urunAdaylari(n);
  if (!l.length) return null;
  const [a, b] = l;
  if (!b || a.puan >= b.puan * 1.12 || (a.kap === 1 && a.bos === 0 && b.kap < 1)) return { b: a.b, guclu: a.markaEs || a.kap >= 0.5 };
  // Yakın adaylardan yalnız biri adının tamamıyla sorulduysa o ("biskrem" → Ülker Biskrem, Biskrem Kakaolu değil)
  const yakin = l.filter((x) => x.puan >= a.puan * 0.85);
  const tam = yakin.filter((x) => x.adTam);
  if (tam.length === 1) return { b: tam[0].b, guclu: true };
  return { adaylar: l.filter((x) => x.puan >= a.puan * 0.8).slice(0, 3).map((x) => x.b) };
}

// ---------- Miktar ----------
const SAY = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yarim: 0.5 };
export function miktar(b, n) {
  const paketPor = b.por?.find(([l]) => /paket|kutu|şişe/.test(l));
  const adetPor = b.por?.find(([l]) => /^1 (adet|dilim|kase|bardak)/.test(l));
  const porsiyonPor = b.por?.find(([l]) => /porsiyon/.test(l));
  const sivi = /ml/.test(b.por?.[0]?.[0] || '') || ['İçecekler', 'Kahve & Çay'].includes(b.kat);
  const yuz = [sivi ? '100 ml' : '100 g', 100];
  const paketSoru = /(^| )(paket|paketi|paketin|kutu|kutusu|sise|sisesi|tamami|hepsi|butun)( |$)/.test(n);
  // Varsayılan: küçük paket (≤ 150 g/ml) bir paket; büyükte etiketteki porsiyon, o da yoksa 100 g
  const temel = (paketSoru && paketPor) || (paketPor && paketPor[1] <= 150 ? paketPor : null) || adetPor || porsiyonPor || b.por?.[0] || yuz;
  const gr = n.match(/(^| )(\d{2,4}) ?(g|gr|gram|ml)( |$)/);
  if (gr) return { g: +gr[2], ad: `${gr[2]} ${gr[3] === 'ml' ? 'ml' : 'g'}`, paketPor, yuz };
  const birim = (t) => t[0].replace(/^1 /, '').replace(/\s*\(.*\)$/, '');
  const olcu = (g) => `${sayi(Math.round(g * 10) / 10)} ${sivi ? 'ml' : 'g'}`;
  if (/(^| )(yarisi|yarim paket|yarim kutu|yarim sise|paketin yarisi)( |$)/.test(n)) { const t = paketPor || temel; return { g: t[1] / 2, ad: `yarım ${birim(t)} (${olcu(t[1] / 2)})`, paketPor, yuz }; }
  const ad = n.match(/(^| )(\d{1,2}|bir|iki|uc|dort|bes|alti|yarim) (tane|adet|paket|kutu|sise|porsiyon|dilim|kase|bardak)/);
  if (ad) {
    const k = SAY[ad[2]] ?? +ad[2];
    const t = /paket|kutu|sise/.test(ad[3]) ? paketPor || temel : temel;
    return { g: t[1] * k, ad: k === 1 ? t[0] : `${k === 0.5 ? 'yarım' : sayi(k)} ${birim(t)} (${olcu(t[1] * k)})`, paketPor, yuz };
  }
  if (/(^| )100 ?(g|gr|gram|ml)?( |$)|yuz gram/.test(n)) return { g: 100, ad: yuz[0], paketPor, yuz };
  return { g: temel[1], ad: temel[0], paketPor, yuz };
}
const deger = (b, gram) => ({ ...besinDeger(b, gram), sk: b.sk != null ? (b.sk * gram) / 100 : null });

// ---------- Niyet ----------
const OZELLIK = [
  ['protein', /(^| )(protein|proteini|proteinli)( |$)/], ['seker', /(^| )(seker|sekeri|sekerli|sekersiz)( |$)/], ['lif', /(^| )(lif|lifi|lifli)( |$)/],
  ['tuz', /(^| )(tuz|tuzu|tuzlu|sodyum)( |$)/], ['yag', /(^| )(yag|yagi|yagli)( |$)/], ['karb', /(^| )(karbonhidrat|karbonhidrati)( |$)/],
];
const ozellikOf = (n) => OZELLIK.find(([, r]) => r.test(n))?.[0] || null;
const DEGER_SORU = /(^| )(kac|kalori|kalorisi|kcal|ne kadar|degeri|degerleri|besin degeri|iceriyor|icerir|var mi|kac gram|protein|proteini|seker|sekeri|lif|lifi|tuz|tuzu|sodyum|yag|yagi|karbonhidrat)( |$)/;
const EKLE = /(^| )(ekle|ekler misin|ekleyebilir misin|ekle lutfen|yaz|yazar misin|kaydet|kaydeder misin)( |$)/;
const ZAMIR = /(^| )(sunu|bunu|onu|onlardan|ondan|bundan)( |$)/;
const KARS = /(^| )(daha|hangisi|hangisinin|hangisinde|fark|farki|karsilastir)( |$)/;
const AYIR = / (mi|mu|mı|ya da|yoksa|veya|ile|vs) /;
const TAKAS = /(^| )(yerine|alternatif|alternatifi|benzeri|benzer|daha hafif bir|daha hafifi|daha doyurucu bir|daha doyurucusu|hafif bir sey|ne yiyebilirim)( |$)/;
const FILTRE = /(^| )(oner|onerir misin|onerebilir misin|oneri|var mi|hangisi|listele|neler|bul|ne sigar|sigar|sigan|uygun|en az|en cok|en dusuk|en yuksek|en hafif|en lifli|alti|altinda|altindaki)( |$)/;
const KALAN = { test: (n) => /(kalan|kalorime|kaloriye|kalanima|bugune)/.test(n) && /(sigar|sigan|uygun|ne yesem|oner|atistirmalik)/.test(n) };

// Niyet: { tur: 'ekle'|'kars'|'takas'|'filtre'|'deger'|'sec', ... } ya da null (genel besin yoluna devam)
export function urunNiyeti(n, baglam = {}, ham = '') {
  // Genel bilgi sorusu bilgi bankasında kalır ("protein bar sağlıklı mı", "granola nedir")
  if (/(^| )(saglikli mi|sagliksiz mi|zararli mi|faydali mi|iyi mi|nedir|ne ise yarar|ne demek)( |$)/.test(n) && !/(^| )(kac|hangisi|daha)( |$)/.test(n)) return null;
  const sonBesin = baglam.besin ? FOODS.find((x) => x.id === baglam.besin && x.marka) : null;
  // Ekleme: "çokonat akşama ekle", "şunu akşama ekle" (son konuşulan ürün)
  if (EKLE.test(n) && !/(^| )(kac|kalori|kcal|ne kadar)( |$)/.test(n)) {
    const u = urunBul(n, ham);
    if (u?.b && u.guclu) return { tur: 'ekle', b: u.b };
    if (u?.b) return null;
    if (!u && ZAMIR.test(n) && sonBesin) return { tur: 'ekle', b: sonBesin };
    if (u?.adaylar) return { tur: 'sec', adaylar: u.adaylar, ek: 'ekle' };
    return null;
  }
  // Karşılaştırma: iki taraf, en az biri ürün
  if (KARS.test(n) && AYIR.test(` ${n} `)) {
    const KARS_SOZ = new Set(['hangisi', 'hangisinin', 'hangisinde', 'daha', 'hafif', 'lifli', 'proteinli', 'sekerli', 'tuzlu', 'yagli', 'doyurucu', 'az', 'cok', 'fark', 'farki', 'karsilastir', 'saglikli', 'iyi', 'kalorili']);
    const parca = ` ${n} `.split(AYIR).filter((x, i) => i % 2 === 0).map((x) => x.trim().split(' ').filter((w) => w && !KARS_SOZ.has(w)).join(' ')).filter(Boolean);
    if (parca.length >= 2) {
      const iki = parca.slice(0, 2).map((p) => { const u = urunBul(p); return u?.b || u?.adaylar?.[0] || null; });
      if (iki.some(Boolean)) return { tur: 'kars', iki, parca: parca.slice(0, 2), ozellik: ozellikOf(n) || (/doyurucu/.test(n) ? 'doyurucu' : 'kcal') };
    }
  }
  const tur = TURLER.find((t) => sade(n).split(' ').some((w) => t.soz.test(w)) || t.soz.test(n.match(/misir gevregi|meyve suyu|abur cubur/)?.[0] || '-'));
  // Takas: "çokonat yerine ne yesem", "daha hafif bir gofret"
  if (TAKAS.test(n)) {
    const u = urunBul(n, ham);
    if (u?.b) return { tur: 'takas', b: u.b, doyurucu: /doyurucu|tok tut/.test(n) };
    if (!u && sonBesin) return { tur: 'takas', b: sonBesin, doyurucu: /doyurucu|tok tut/.test(n) };
  }
  // Filtre ve öneri: tür sözü ya da kalan kalori
  const kalan = KALAN.test(n);
  const sinir = n.match(/(\d{2,4}) ?(kcal|kalori)(nin|nin|un|dan|den|tan|ten)?( |$)(alti|altinda|altindaki|az|asagi|asagisi)?/);
  // Genel tür ("atıştırmalık öner", "tatlı öner") ölçütsüz kendi cevabında kalır; ölçüt ya da sınır varsa filtre
  const genelTur = tur && ['atıştırmalık', 'tatlı', 'içecek', 'kahve', 'kuruyemiş'].includes(tur.ad);
  if ((tur && (FILTRE.test(n) || sinir) && (!genelTur || ozellikOf(n) || sinir)) || kalan) {
    const ilk = kalan || sinir ? null : (tamAd(n) || urunAdaylari(n, { sinir: 1 })[0]);
    if (!ilk || (ilk.kap != null && ilk.kap < 0.6)) {
      return { tur: 'filtre', urunTur: tur || null, kalan, sinir: sinir && (sinir[5] || /alt|az/.test(n)) ? +sinir[1] : null, ozellik: ozellikOf(n), enAz: /(^| )(en az|en dusuk|dusuk|az|sekersiz)( |$)/.test(n), hafif: /(en hafif|dusuk kalorili|az kalorili|hafif)/.test(n) };
    }
  }
  // Değer sorusu: ürün adı ve soru sözü
  if (DEGER_SORU.test(n)) {
    const u = urunBul(n, ham);
    if (u?.b) return { tur: 'deger', b: u.b, ozellik: ozellikOf(n), guclu: u.guclu };
    if (u?.adaylar) return { tur: 'sec', adaylar: u.adaylar, ek: 'deger' };
  }
  return null;
}

// ---------- Cevap metinleri ----------
const kisaAd = (b) => b.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
const lifYaz = (b, l) => `${g1(l)} g lif${b.lt ? ' (yaklaşık)' : ''}`;
function degerSatiri(b, d, ozellik) {
  const parca = [`${g1(d.p)} g protein`];
  if (d.sk != null) parca.push(`${g1(d.sk)} g şeker`);
  parca.push(lifYaz(b, d.l), `${tuzYaz(d.s)} g tuz`);
  const lider = { protein: `${g1(d.p)} g protein`, seker: d.sk != null ? `${g1(d.sk)} g şeker` : null, lif: lifYaz(b, d.l), tuz: `${tuzYaz(d.s)} g tuz`, yag: `${g1(d.f)} g yağ`, karb: `${g1(d.c)} g karbonhidrat` }[ozellik];
  return lider ? `${lider} (${kcal(d.k)})` : `${kcal(d.k)}; ${parca.join(', ')}`;
}
export function degerCevabi(b, n, ozellik) {
  const mk = miktar(b, n);
  const d = deger(b, mk.g);
  let m = `${kisaAd(b)}, ${mk.ad}: ${degerSatiri(b, d, ozellik)}.`;
  if (mk.paketPor && mk.paketPor[1] !== mk.g && !/yarim/.test(mk.ad)) m += ` Paketin tamamı (${mk.paketPor[0].replace(/^1 [a-zçğışöü/]+ \((.*)\)$/, '$1')}) ${kcal(Math.round((b.k * mk.paketPor[1]) / 100))}.`;
  if (mk.g !== 100) m += ` ${mk.yuz[0] === '100 ml' ? '100 mililitresi' : '100 gramı'} ${kcal(b.k)}.`;
  if (b.yk) m += ' Zincirin kendi tablosu değil, benzer tariflerin ortalaması.';
  const kaynak = b.yk ? 'Değer zincirin tablosundan değil, benzer tariflerin ortalamasından' : 'Değer ürünün etiketinden (Open Food Facts)';
  return { metin: m, b, g: mk.g, adEt: mk.ad, k: d.k, adimlar: ['Sorunu okudum', `Ürünü buldum: ${b.ad}`, `${mk.ad} için hesapladım`, kaynak] };
}
export function secimCevabi(adaylar, ek) {
  const ciplar = adaylar.map((b) => (ek === 'ekle' ? `${kisaAd(b)} ekle` : `${kisaAd(b)} kaç kalori?`));
  return { metin: `Birkaç ürün buldum; hangisini kastediyorsun? ${adaylar.map((b) => kisaAd(b)).join(', ')}.`, ciplar, adimlar: ['Sorunu okudum', `${adaylar.length} benzer ürün buldum`, 'Hangisi olduğunu soruyorum'] };
}

// Karşılaştırma: her biri kendi varsayılan miktarında (paket ya da porsiyon) ve 100 gramda
const OZ_AD = { kcal: ['kalori', 'daha hafif', (d) => d.k, -1], protein: ['protein', 'daha proteinli', (d) => d.p, 1], lif: ['lif', 'daha lifli', (d) => d.l, 1], seker: ['şeker', 'daha az şekerli', (d) => d.sk ?? 0, -1], tuz: ['tuz', 'daha az tuzlu', (d) => d.s, -1], yag: ['yağ', 'daha az yağlı', (d) => d.f, -1], doyurucu: ['doyuruculuk', 'daha doyurucu', (d) => (d.p + d.l) / Math.max(1, d.k), 1] };
export function karsilastirmaCevabi(iki, ozellik, besinBul) {
  const [a, b] = iki;
  if (!a || !b) return null;
  const [ozAd, kip, f, yon] = OZ_AD[ozellik] || OZ_AD.kcal;
  const ma = miktar(a, ''), mb = miktar(b, '');
  const da = deger(a, ma.g), db = deger(b, mb.g);
  const ya = deger(a, 100), yb = deger(b, 100);
  const yaz = (x, d) => (ozellik === 'kcal' || ozellik === 'doyurucu' ? kcal(d.k) : ozellik === 'tuz' ? `${tuzYaz(d.s)} g tuz` : `${g1(f(d))} g ${ozAd}`);
  const fark = (fa, fb) => (Math.abs(fa - fb) < 1e-9 ? 0 : (fa - fb) * yon > 0 ? 1 : -1);
  const kaz = fark(f(da), f(db));
  const kaz100 = fark(f(ya), f(yb));
  const adA = kisaAd(a), adB = kisaAd(b);
  let m = `${adA}, ${ma.ad}: ${yaz(a, da)}. ${adB}, ${mb.ad}: ${yaz(b, db)}.`;
  m += kaz === 0 ? ' Bu miktarlarda eşitler.' : ` Bu miktarlarda ${kaz > 0 ? adA : adB} ${kip}.`;
  if (kaz100 !== kaz && kaz100 !== 0) m += ` 100 gramda ise ${kaz100 > 0 ? adA : adB} ${kip}; fark paket boyundan.`;
  if (ozellik === 'kcal' || ozellik === 'doyurucu') m += ` Protein ve lif: ${adA} ${g1(da.p)} g ve ${g1(da.l)} g, ${adB} ${g1(db.p)} g ve ${g1(db.l)} g.`;
  return { metin: m, adimlar: ['İki ürünü buldum', 'Her birini kendi paketinde ve 100 gramda hesapladım', `${ozAd} değerini karşılaştırdım`], ciplar: [`${adA} kaç kalori?`, `${adB} kaç kalori?`] };
}

// Varsayılan miktarda puan: doyuruculuk (protein + lif / kcal) yüksek, şeker düşük
const doyurma = (d) => (d.p + d.l * 1.5) / Math.max(20, d.k) - (d.sk ?? 0) / Math.max(20, d.k) * 0.3;
function aday(tur) {
  const { liste } = dizin();
  // Toz, sos ve şurup atıştırmalık değil (protein tozu, chili sos)
  return liste.filter((x) => (tur ? turunde(tur, x) : ['Paketli Atıştırmalık', 'Kuruyemiş & Atıştırmalık', 'Kek & Kurabiye'].includes(x.b.kat)) && x.b.k > 0 && !/(^| )(tozu|toz|powder|sos|sosu|surup|ezmesi|kremasi|krem)( |$)/.test(x.sa));
}
const urunSatiri = (b, mk, d) => `${kisaAd(b)}, ${mk.ad}: ${kcal(d.k)}, ${g1(d.p)} g protein, ${lifYaz(b, d.l)}${d.sk != null ? `, ${g1(d.sk)} g şeker` : ''}`;

// Filtre ve öneri. ctx: { kalan (kcal, kayıt modu ve öğrenme haftasında null), kayit }
export function filtreCevabi(f, ctx = {}) {
  const tur = f.urunTur;
  let l = aday(tur).map((x) => { const mk = miktar(x.b, ''); return { b: x.b, mk, d: deger(x.b, mk.g), y: deger(x.b, 100) }; });
  const adimlar = [`${tur ? `${tur.ad} türündeki` : 'Atıştırmalık'} ${l.length} ürüne baktım`];
  let sinir = f.sinir;
  if (f.kalan && ctx.kalan != null) { sinir = Math.max(0, Math.round(ctx.kalan)); adimlar.push(`Bugün kalan kaloriyi aldım: ${kcal(sinir)}`); }
  if (sinir != null) { l = l.filter((x) => x.d.k <= sinir); adimlar.push(`Bir paket ya da porsiyonu ${kcal(sinir)} ve altında olanları ayırdım`); }
  const oz = f.ozellik;
  let neye;
  if (oz === 'seker') { l = l.filter((x) => x.y.sk != null).sort((a, b) => a.y.sk - b.y.sk || a.d.k - b.d.k); neye = 'en az şekerli'; }
  else if (oz === 'lif') { l = l.filter((x) => x.y.l >= 3); l.sort((a, b) => b.y.l - a.y.l || a.d.k - b.d.k); neye = 'en lifli'; }
  else if (oz === 'protein') { l = l.filter((x) => x.y.p >= 8); l.sort((a, b) => b.y.p / Math.max(1, b.y.k) - a.y.p / Math.max(1, a.y.k)); neye = 'proteini yüksek'; }
  else if (oz === 'tuz') { l.sort((a, b) => a.y.s - b.y.s); neye = 'en az tuzlu'; }
  else if (f.hafif) { l.sort((a, b) => a.d.k - b.d.k); neye = 'en hafif'; }
  else { l.sort((a, b) => doyurma(b.d) - doyurma(a.d)); neye = 'doyurucu (protein ve lifi yüksek, şekeri düşük)'; }
  adimlar.push(`Sıraladım: ${neye}`);
  // Aynı ürünün boyları tek satır
  const gor = new Set();
  const sec = l.filter((x) => { const k = sade(kisaAd(x.b)).replace(/\d+ ?(g|ml)/g, '').trim(); if (gor.has(k)) return false; gor.add(k); return true; }).slice(0, 3);
  if (!sec.length) {
    const m = sinir != null && sinir < 60 ? 'Bu sınıra uyan paketli ürün bulamadım. Canın bir şey çekiyorsa bir meyve, bir kase yoğurt ya da bir bardak ayran hafif seçeneklerdir.' : `Bu ölçüte uyan ${tur ? tur.ad : 'ürün'} bulamadım. Ölçütü biraz gevşetip yeniden sorabilirsin.`;
    return { metin: m, adimlar, ciplar: ['Atıştırmalık nasıl seçilir?'] };
  }
  const bas = f.kalan && ctx.kalan != null ? `Bugüne sığan, ${neye} ${tur ? tur.ad : 'atıştırmalık'} seçenekleri:` : `${buyukBas(neye)} ${tur ? tur.ad : 'atıştırmalık'} seçenekleri${sinir != null ? ` (${kcal(sinir)} ve altı)` : ''}:`;
  return { metin: `${bas} ${sec.map((x) => urunSatiri(x.b, x.mk, x.d)).join('; ')}.`, adimlar, ciplar: sec.slice(0, 3).map((x) => `${kisaAd(x.b)} ekle`), urunler: sec.map((x) => x.b) };
}
const buyukBas = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);

// Takas: aynı türde, bir paketi en az %15 daha hafif ya da daha doyurucu; suçlamadan, seçim kullanıcıda
export function takasCevabi(b, { doyurucu = false } = {}) {
  const { liste } = dizin();
  const x0 = liste.find((x) => x.b === b);
  const tur = TURLER.find((t) => t.urun && t.urun.test(x0?.sa || '')) || TURLER.find((t) => t.kat?.includes(b.kat) && t.ad !== 'atıştırmalık') || null;
  const mk0 = miktar(b, ''), d0 = deger(b, mk0.g);
  // 17 Aralık (koordinatör): manifestte üst grup varsa (Atıştırmalık, Dondurma ve tatlı, İçecek...) benzerler yalnız aynı gruptan;
  // grup yoksa eski tür ve kategori kuralı. Türle hiç aday çıkmazsa grubun tamamına bakılır.
  const ayni = (x) => x.b !== b && sade(x.b.marka) + sade(kisaAd(x.b)) !== sade(b.marka) + sade(kisaAd(b));
  let havuz = aday(tur);
  if (b.grup) {
    havuz = havuz.filter((x) => x.b.grup === b.grup);
    if (!havuz.some(ayni)) havuz = liste.filter((x) => x.b.grup === b.grup && x.b.k > 0 && !/(^| )(tozu|toz|powder|sos|sosu|surup|ezmesi|kremasi|krem)( |$)/.test(x.sa));
  }
  let l = havuz.filter(ayni).map((x) => { const mk = miktar(x.b, ''); return { b: x.b, mk, d: deger(x.b, mk.g) }; });
  l = doyurucu
    ? l.filter((x) => doyurma(x.d) > doyurma(d0) * 1.2 && x.d.k <= d0.k * 1.15).sort((a, c) => doyurma(c.d) - doyurma(a.d))
    : l.filter((x) => x.d.k <= d0.k * 0.85 && x.d.k >= 40 && doyurma(x.d) >= doyurma(d0) * 0.8).sort((a, c) => doyurma(c.d) - doyurma(a.d) || a.d.k - c.d.k);
  const gor = new Set();
  const sec = l.filter((x) => { const k = sade(kisaAd(x.b)).replace(/\d+ ?(g|ml)/g, '').trim(); if (gor.has(k)) return false; gor.add(k); return true; }).slice(0, 3);
  const adimlar = [`${b.ad}: ${mk0.ad} ${kcal(d0.k)}`, b.grup ? `${b.grup} grubunda benzerlere baktım` : `${tur ? tur.ad : b.kat} türünde benzerlere baktım`, doyurucu ? 'Protein ve lifi daha yüksek olanları seçtim' : 'Daha hafif ve tok tutanları seçtim'];
  if (!sec.length) return { metin: `${kisaAd(b)}, ${mk0.ad}: ${kcal(d0.k)}. Aynı türde belirgin ${doyurucu ? 'daha doyurucu' : 'daha hafif'} bir ürün bulamadım; porsiyonu küçültmek ya da yanına bir bardak ayran eklemek de işe yarar.`, adimlar, ciplar: ['Atıştırmalık nasıl seçilir?'] };
  return {
    metin: `${kisaAd(b)}, ${mk0.ad}: ${kcal(d0.k)}. Canın çektiyse o da olur; benzer ${doyurucu ? 've daha doyurucu' : 've daha hafif'} seçenekler: ${sec.map((x) => urunSatiri(x.b, x.mk, x.d)).join('; ')}.`,
    adimlar, ciplar: sec.map((x) => `${kisaAd(x.b)} ekle`), urunler: sec.map((x) => x.b),
  };
}

// Ekleme: yazKayit onay kartının kalemi (kaydetmeden önce kullanıcı "Kaydet" düğmesine dokunur)
export function ekleKalemi(b, n) {
  const mk = miktar(b, n);
  const adetM = mk.ad.match(/^([\d,]+) × (.*)$/);
  const mik = adetM ? Number(adetM[1].replace(',', '.')) : /^yarım /.test(mk.ad) ? 0.5 : 1;
  const por = adetM ? adetM[2] : mk.ad.replace(/^(1|yarım) /, '');
  return { fid: b.id, ad: b.ad, g: Math.round(mk.g), por, mik, ...besinDeger(b, mk.g) };
}
export const ogunOf = (n) => (/kahvalti/.test(n) ? 'kahvalti' : /ogle/.test(n) ? 'ogle' : /aksam/.test(n) ? 'aksam' : /(ara ogun|atistir)/.test(n) ? 'ara' : null);

// 120/mebran: senaryo adımları (js/mebraSenaryo.js) için yardımcılar. Tür adıyla filtre ("tatlı", "atıştırmalık") ve bir
// ürünün varsayılan miktarı (paket ya da porsiyon) ile değerleri; sayılar yine etiketten.
export const turBul = (ad) => TURLER.find((t) => t.ad === ad) || null;
export function varsayilan(b) { const mk = miktar(b, ''); return { mk, d: deger(b, mk.g) }; }
export const urunKisaAd = kisaAd;
