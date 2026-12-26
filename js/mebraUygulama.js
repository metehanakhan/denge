// Mebran'ın uygulama bilgisi: her ekran, düğme ve ayar için nerede, ne işe yarar, nasıl yapılır, neden görünmüyor.
// Bilgi js/zeka/uygulama.json'da durur; kaynağı tools/asistan-egitim/veri/uygulama/*.jsonl, üreten araç tools/asistan-egitim/uygulama-uret.mjs.
// Eşleme internetsiz ve kurallıdır: sorunun sözleri konu ve ayrıntı sözleriyle, yazım hatasına dayanıklı biçimde tartılarak karşılaştırılır.
import { sadelestirZ, modelOku, tahmin } from './mebraZeka.js';

export const UYGULAMA_YOL = 'js/zeka/uygulama.json';
export const UYGULAMA_MODEL = 'js/zeka/uygulama.bin';
let U = null; let MU = null;

// Soru kalıbı sözleri konu seçmez, yalnız sorunun türünü belirler
const DOLGU = new Set(('ne nedir neydi neymis nasil nasi nerede nerde nereden nerden nereye nere neresi neresinde nerdeydi neredeydi nerdedir neden niye niçin nicin mi mu mudur midir musun misin miyim muyum miyiz var varmi yok bir bi bu su o sey seyi seyin sunu bunu onu bana ben benim beni sen senin '
  + 've ile icin gibi kadar da de ki ya yani acaba peki ama hani diye cok daha en her hic uygulama uygulamada uygulamanin uygulamadan uygulamaya kiloa kiloada mebran mebra kisim kismi kismini bolum bolumu ekran ekrani ekraninda ekranda ekranini sayfa sayfasi sayfasinda buton butonu buton dugme dugmesi dugmesini '
  + 'yapilir yapiliyor yapiliyo yaparim yapicam yapacagim yapcam yapmam yapabilirim yapayim yapiyorum yapiyoruz yapiyo yapiyor yapilcak napcam napicam ediyorum ederim edilir ediliyo edebilirim oluyor oluyo olur oldu olan olmus olarak ise yarar yariyo yariyor yarıyor demek anlama geliyo geliyor lazim gerek gerekiyor istiyorum isterim istiyom '
  + 'bul bulurum bulamiyorum bulamadim bulabilirim acilir acarim acilio aciliyo aciliyor gorurum gorebilirim gorucem gorebilir misin anlat anlatir anlatsana soyle soyler hangi hangisi falan filan ya abi canim lutfen simdi bide birde orda orada burda burada burasi orasi').split(/\s+/));
const TUR = [
  ['nasil', /(^| )(nasil|nasi|nereden|nerden) (sil|duzelt|degistir|geri al|azalt|iptal|cikar)[a-z]*( |$)/],
  ['yok', /(^| )(gelmiyo[a-z]*|gelmedi[a-z]*|gorunmuyo[a-z]*|gozukmuyo[a-z]*|calismiyo[a-z]*|cikmiyo[a-z]*|cikmadi|acilmiyo[a-z]*|acilmadi|olmuyo[a-z]*|olmadi|yuklenmiyo[a-z]*|alinmiyo[a-z]*|okumuyo[a-z]*|okunmuyo[a-z]*|cekmiyo[a-z]*|artmiyo[a-z]*|degismiyo[a-z]*|goremiyo[a-z]*|goremedim|bagla[a-z]*miyo[a-z]*|kaybol[a-z]*|silin(di|mis)[a-z]*|gitti|gitmis|bos|eksik|yanlis|bozuk|bozuldu|takildi|hata|sifir|kayip|(neden|niye|nicin) .*(yok|az|farkli|ayni|kapali|gri|sonuk|soluk)|yok)( |$)/],
  ['nerede', /(^| )(nerede[a-z]*|nerde[a-z]*|nereden|nerden|nereye(?! gid)|nereyi|neresi[a-z]*|hangi (ekran|sayfa|bolum|menu|sekme|kisim)(i|si)?(da|de|nda|nde|dan|den|ya|ye)|bulami[a-z]*|bulamadim|bulurum|nasil (ulas|bul|gir)[a-z]*)( |$)/],
  ['nasil', /(^| )(nasil|nasi|napcam|napicam|ne yap[a-z]*|yapabilir miyim|[a-z]+(abilir|ebilir) (miyim|miyiz|mi)|istiyo[a-z]*|[a-z]+(icam|icem|acagim|ecegim|eyim|ayim)|degistir[a-z]*|duzelt[a-z]*|kapat[a-z]*)( |$)/],
  ['nedir', /(^| )(nedir|ne ?(ise|ie|is) (yar|yari)[a-z]*|ne demek|neymis|neydi|ne (var|anlat|goster|yaz|yapi)[a-z]*|ne icin|anlat[a-z]*|bu ne|ne|kim|hangisi)( |$)/],
];
// Güvenlik modelinin kuşkusunu bastıracak kadar açık uygulama sorusu (açık tehlike sözü olan cümleye uygulanmaz, js/mebraDiyalog.js)
// Bir ekranın kendisi sorulduğu çok açık ("yazışmamda bir kelime aradım bulunamadı"): modelin tek başına güvenlik kuşkusu bunu acil saymaz
// Modelin kriz ya da acil kuşkusunu yalnız uygulamanın kendi sözü geçen, açık bir ekran sorusu susturur; "her şeyi silip gitmek istiyorum" susturamaz
const UYG_SOZ = /(^| )(uygulama|bahce|cicek|manken|sablon|plan|simge|yemek ekle|yazisma|konusmam|takvim|arama|isaretle|secenek|logo|ekran|sayfa|kart|bildirim|hatirlat|uyari|ayar|yedek|dosya|mebran|sohbet|cevab|mesaj|harita|gezgin|damga|pasaport|grafik|dugme|buton|sekme|kutu|liste|rapor|ozet|hedef|kalori|aktar|ogun|porsiyon|adim|saatim|saatten|eslestir|senkron|profil|widget|rozet|gorev|barkod|foto|hesaplandi|kaydedil|gonderil|takip et)[a-z]*( |$)/;
// Derdini anlatıp uygulamada nasıl yapacağını soran: "bunu nereye yazayım", "grafiğini nasıl görürüm", "eklemek istiyorum, nasıl yaparım"
const NASIL_BEN = /(^| )(nasil|nasi|nereden|nerden|nerede|nerde|nereye)( [a-z]+)? (gor(ur|ebilir|ecegim)|bak(arim|abilir|ayim)|ayarla|bul(urum|abilir|ayim)|gir(erim|ebilir|eyim)|yaz(arim|abilir|ayim|dir)|kaydeder|kaydede|isle(rim|yeyim|yebilir)|gecir(irim|eyim|ebilir)|degistir|duzelt|sil(erim|ebilir|eyim)|ac(arim|abilir|ayim)|kapat|durdur|baslat|takip ed|tutar|ogren(irim|ebilir)|bildir|yolla|paylas|ekle|doldur|sec(erim|ebilir|eyim)|aktar|bagla|konustur|haber ver|listele|kaldir|geri al|yok ed|say(arim|abilir|ayim)|baslar|baslay|don(erim|ebilir)|tasi|kur(arim|abilir|ayim)|isaretle|yukle|indir|gelsin|kestir|oku(rum|yabilir))[a-z]*( |$)|(istiyorum|istiyom|istesem|lazim|bilir miyim|yaziyim)( [a-z]+)? (nasil|nereden)( (yap|ed)[a-z]*)?$/;
export const nasilBen = (n) => NASIL_BEN.test(n);
// Güvenlik sözü geçmeyen bir ekran sorusunda modelin zayıf kuşkusu yetmez ("o dosyadan her şeyi geri getirmek istiyorum, nasıl yaparım")
// Ekran adı geçmeyen açık soruda, tehlike çağrıştıran tek söz bile varsa karar güvenlik katmanında kalır
const TEHLIKE = /(^| )(intihar|olme|olsem|olec|oleyim|olmus|oldur|yasam|hayat|dunya|dayanam|kaldiram|biktim|bitsin|bitir|bitmek|git(mek|sem|cem|ece|iyo|mis)|veda|elveda|helal|kendi(m|n|si)|zarar|kes(tim|iyo|mek|tik)|ilac|hap(i|lar|im)?( |$)|nefes|kan( |i|li|iyo)|gog(us|su)|bayil|uyus|felc|sanci|agri|titri|yumul|sis(ti|iyo)|zehir|yut(tu|mus)|bogul|bogaz|dus(tu|mus|up)|kaza|uyanm|duymuyo|gormuyo|korku|yalniz|kimse|iz kal|bana ait|ait hic|anlam(i|sizi) yok|yok ol|kaybol|cares|umut|nobet|ates|kus(uyo|tu)|doktor|hastane)[a-z]*/;
export const uygSozu = (n) => UYG_SOZ.test(n);
export const uygNet = (metin, n) => { if (!U || !MU) return false; const { uyg, l } = uygAra(metin); const p = l[0]?.p || 0; return UYG_SOZ.test(n) ? uyg > 0.8 && p >= 0.5 : !TEHLIKE.test(n) && ((uyg > 0.9 && p >= 0.6) || (nasilBen(n) && uyg > 0.3 && p > 0.7)); };
export const uygTemiz = (n) => !TEHLIKE.test(n);
export const uygAcik = (metin) => { if (!U || !MU) return false; const { uyg, l } = uygAra(metin); return (uyg > 0.98 && (l[0]?.m || 0) >= 0.6 && l[0].p >= 0.8) || (uyg > 0.9 && l[0]?.p >= 0.5 && (UYG_SOZ.test(sadelestirZ(metin)) || (uyg > 0.95 && l[0].p >= 0.6 && !TEHLIKE.test(sadelestirZ(metin))))); };
export const uygKesin = (metin) => { if (!U || !MU) return false; const { uyg, l } = uygAra(metin); return (uyg > 0.93 && (l[0]?.s || 0) > 0.5) || (uyg > 0.98 && (l[0]?.m || 0) >= 0.6 && l[0].p >= 0.8); };
export const uygTur = (n0) => { const n = n0.replace(/(^| )(saatim|saati|mezuram|metrem|tartim|health sync|telefonda saat|kayit) yok( |$)/, ' '); for (const [t, re] of TUR) if (re.test(n)) return t; return null; };

const kelimeler = (t) => sadelestirZ(t).split(' ').filter((w) => w && !DOLGU.has(w) && (w.length > 1 || /\d/.test(w)));
const uzaklik1 = (a, b) => { // bir harf eksik, fazla, değişik ya da yer değiştirmiş mi
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
};
// Türkçede kök başta, ek sonda: ortak baş uzunluğu kısa olanın çoğunu kaplıyorsa aynı kök sayılır
export function benzer(a, b) {
  if (a === b) return 1;
  const k = Math.min(a.length, b.length); if (k < 2) return 0;
  let i = 0; while (i < k && a[i] === b[i]) i++;
  if (i === k && k >= 3) return k >= 4 ? 0.95 : 0.85;
  if (i === k && k === 2) return Math.max(a.length, b.length) <= 5 ? 0.7 : 0;
  if (i >= 3 && i >= k - 1 && k <= 5) return 0.85; // renk/rengi, kart/kardı
  if (i >= 4 && i >= Math.min(5, k * 0.6)) return i >= 5 ? 0.85 : 0.6;
  if (k >= 5 && uzaklik1(a, b)) return 0.75;
  if (k >= 6 && uzaklik1(a.slice(0, 5), b.slice(0, 5)) && a[0] === b[0]) return 0.55;
  return 0;
}

export function uygulamaKur(v) {
  const V = typeof v === 'string' ? JSON.parse(v) : v;
  const sozluk = new Map(); const df = []; const no = (w) => { let i = sozluk.get(w); if (i === undefined) { i = sozluk.size; sozluk.set(w, i); df.push(0); } return i; };
  const ifade = (t) => [...new Set(kelimeler(t).map(no))];
  const birim = [];
  V.konular.forEach((k, ki) => {
    const soz = [k.ad, ...(k.soz || [])].map(ifade).filter((x) => x.length); const konuKel = new Set(soz.flat());
    const metin = new Set(ifade([k.yer, k.ne, k.nasil, k.yok].filter(Boolean).join(' ')));
    const but = new Set([...konuKel, ...metin]);
    birim.push({ ki, ai: -1, soz, konuKel, metin }); const ay = (k.ayrinti || []).map((a, ai) => { const s = a.k.map(ifade).filter((x) => x.length); const m = new Set(ifade(a.m)); s.flat().forEach((x) => but.add(x)); m.forEach((x) => but.add(x)); return { ki, ai, soz: s, konuKel, metin: m }; });
    birim.push(...ay); but.forEach((x) => { df[x]++; });
  });
  const N = V.konular.length; const idf = df.map((d) => Math.log(1 + N / (d || 1)));
  U = { V, soz: [...sozluk.keys()], idf, birim, yer: new Map(V.konular.map((k, i) => [k.id, i])) };
  return U;
}
export const uygulamaVar = () => !!U;
export const uygKonu = (id) => (U ? U.V.konular[U.yer.get(id)] || null : null);
export const uygKonular = () => (U ? U.V.konular : []);
export async function uygulamaYukle() {
  if (U) return U;
  if (globalThis.process?.versions?.node) { const { readFileSync } = await import('node:fs'); MU = modelOku(readFileSync(new URL('./zeka/uygulama.bin', import.meta.url))); return uygulamaKur(readFileSync(new URL('./zeka/uygulama.json', import.meta.url), 'utf8')); }
  const al = async (yol) => { const r = await fetch(yol); if (!r.ok) throw new Error('uygulama bilgisi alınamadı'); return r; };
  const [m, v] = await Promise.all([al(UYGULAMA_MODEL).then((r) => r.arrayBuffer()), al(UYGULAMA_YOL).then((r) => r.json())]);
  MU = modelOku(m); return uygulamaKur(v);
}

// Sorunun her sözü için sözlükteki en yakın sözler; sonuç: [{ i: söz no, b: benzerlik }]
function esle(q) { const l = []; for (let i = 0; i < U.soz.length; i++) { const b = benzer(q, U.soz[i]); if (b > 0) l.push([i, b]); } return new Map(l); }
const SOZ_BEL = new Map(); let sozU = null; // aynı cümle bir cevapta birkaç kez aranır
function sozAra(metin) {
  if (sozU !== U) { SOZ_BEL.clear(); sozU = U; }
  let r = SOZ_BEL.get(metin); if (r) return r;
  r = sozAraHesap(metin); if (SOZ_BEL.size >= 8) SOZ_BEL.delete(SOZ_BEL.keys().next().value); SOZ_BEL.set(metin, r); return r;
}
function sozAraHesap(metin) {
  const q = [...new Set(kelimeler(metin))]; if (!q.length) return [];
  const E = q.map(esle); const enIdf = Math.log(1 + U.V.konular.length);
  const w = q.map((x, i) => { let t = 0; let b = 0; for (const [j, s] of E[i]) if (s > b || (s === b && U.idf[j] < t)) { b = s; t = U.idf[j]; } return b ? t : enIdf * 0.75; });
  const top = w.reduce((a, x) => a + x, 0);
  const kap = (kume) => q.map((_, i) => { let b = 0; for (const [j, s] of E[i]) if (s > b && kume.has(j)) b = s; return b; });
  const r = [];
  const konuK = new Map();
  for (const u of U.birim) {
    let kk = konuK.get(u.ki); if (!kk) { kk = { k: kap(u.konuKel), en: 0 }; konuK.set(u.ki, kk); }
    let en = 0;
    for (const s of u.soz) { // ifade ile iki yönlü örtüşme
      let a = 0; const vur = new Set();
      for (let i = 0; i < q.length; i++) { let b = 0; let v = -1; for (const j of s) { const x = E[i].get(j) || 0; if (x > b) { b = x; v = j; } } if (v >= 0) vur.add(v); a += b * w[i]; }
      let c = 0; let ct = 0; for (const j of s) { ct += U.idf[j]; if (vur.has(j)) c += U.idf[j]; }
      const P = c / ct; const R = a / top; const f = P + R ? (2 * P * R) / (P + R) : 0; if (f > en) en = f;
    }
    const m = kap(u.metin); const sk = new Set(u.soz.flat()); const sKap = kap(sk);
    // Sorudaki sözlerin bu birimde karşılığı: kendi sözü tam, konunun sözü az eksik, açıklama metni yarım değerde
    const R = q.reduce((t, _, i) => t + Math.max(sKap[i], kk.k[i] * 0.85, m[i] * 0.5) * w[i], 0) / top;
    if (u.ai < 0) kk.en = en;
    const p = u.ai < 0 ? 0.55 * en + 0.45 * R : 0.42 * en + 0.18 * kk.en + 0.4 * R;
    const ek = u.ai < 0 ? 0 : q.reduce((t, _, i) => t + Math.max(0, sKap[i] - kk.k[i]) * w[i], 0) / top; // ayrıntının konu adından fazla karşıladığı pay
    if (p > 0.2) r.push({ ki: u.ki, ai: u.ai, p, ek });
  }
  return r;
}
// İki kaynağın ortak kararı: eğitilmiş küçük model (anlam ve söyleyiş) ile söz eşlemesi (ekrandaki adlar).
// Dönen: { uyg: uygulama sorusu olma olasılığı, l: [{ konu, ay, p, m, s }] }
export function uygAra(metin, { son = null, kac = 5 } = {}) {
  if (!U || !MU) return { uyg: 0, l: [] };
  const birim = new Map(); const konuM = new Map(); let x = 0;
  for (const { e, p } of tahmin(metin, 60, MU)) { if (e === 'x') { x = p; continue; } const [id, a] = e.split('#'); const ki = U.yer.get(id); if (ki === undefined) continue; const ai = a === undefined ? -1 : Number(a); birim.set(`${ki}#${ai}`, { ki, ai, m: p, s: 0 }); konuM.set(ki, (konuM.get(ki) || 0) + p); }
  const konuS = new Map();
  for (const { ki, ai, p, ek } of sozAra(metin)) { const k = `${ki}#${ai}`; const b = birim.get(k) || { ki, ai, m: 0, s: 0 }; b.s = p; b.ek = ek; birim.set(k, b); konuS.set(ki, Math.max(konuS.get(ki) || 0, p)); }
  const pay = 1 / Math.max(0.05, 1 - x); // "uygulama sorusu değil" payı konu sıralamasını etkilemesin
  const l = [...birim.values()].map((b) => ({ konu: U.V.konular[b.ki], ay: b.ai, m: b.m * pay, s: b.s, ek: b.ek || 0, p: AGIR.km * (konuM.get(b.ki) || 0) * pay + AGIR.ks * (konuS.get(b.ki) || 0) + AGIR.bm * b.m * pay + AGIR.bs * b.s + (son && U.V.konular[b.ki].id === son ? AGIR.son : 0) }));
  return { uyg: 1 - x, l: l.sort((a, b) => b.p - a.p).slice(0, kac) };
}
/** Konusu bilinen devam sorusu: "nasıl silerim" son konuşulan kaydın düzeltme anlatımına gider */
export const uygSil = (konu) => { const [id, ay] = SIL[konu] || []; const k = id && uygKonu(id); return k ? uygCevap(k, 'nasil', ay ?? -1) : null; };
const SIL = { uyku: ['uyku-duzelt'], adim: ['adim-yaz'], su: ['su-kutusu', 0], tansiyon: ['tansiyon', 0], yemek: ['ogun-duzelt'], kalori: ['ogun-duzelt'], protein: ['ogun-duzelt'], kilo: ['tarti-gecmisi'], olcu: ['olcu-gecmisi'] };
/** Cümle hem sözleriyle hem anlamıyla tek bir ekrana açıkça uyuyor mu */
export const uygGuclu = (metin) => { const a = uygAra(metin, { kac: 1 }).l[0]; return !!a && a.p >= 0.8 && a.s >= 0.5 && a.m >= 0.2; };
export const AGIR = { km: 0.5, ks: 0.5, bm: 0.3, bs: 0.3, son: 0.15 };

// ---------- Cevap ----------
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: ['Uygulama bilgime baktım'], tepki: null, ...ek });
const TUR_AD = { nerede: 'nerede?', nedir: 'ne işe yarar?', nasil: 'nasıl yapılır?', yok: 'neden görünmüyor?' };
const kisaAd = (k) => k.kisa || (k.ad.length > 34 ? k.ad.replace(/\s*[(:].*$/, '') : k.ad);
export const uygCip = (k, t) => `${kisaAd(k)}: ${TUR_AD[t] || t}`;
const cumle = (m) => String(m || '').trim().replace(/([^.!?…”])$/, '$1.');
// Ekranı açan düğme: js/mebraYonet.js EKRAN işi; kendiliğinden açmaz, kullanıcı dokunur
const dugme = (k) => (k.ac ? [{ tip: 'yonetAc', is: k.ac, ...(k.acEk || {}), ...(k.acEk?.ad ? {} : { ad: `${kisaAd(k)}` }), kaynak: 'uygulama' }] : []);
const SORU = [['uyku', 'Dün gece nasıl uyudum?'], ['adim', 'Bugün kaç adım attım?'], ['su-', 'Bugün ne kadar su içtim?'], ['kilo', 'Kilom nasıl gidiyor?'], ['tarti', 'Kilom nasıl gidiyor?'], ['protein', 'Bugün ne kadar protein aldım?'], ['kalori', 'Bugün kaç kalorim kaldı?'], ['ogun', 'Bugün ne yedim?'], ['tansiyon', 'Son tansiyonum kaçtı?'], ['olcu', 'Son bel ölçüm kaçtı?']];
/** Bulunmuş bir eşleşmenin cevabı: uygAra satırı ve sadeleşmiş cümle */
export const uygKonuCevap = (e, n) => { const l = e.ay >= 0 ? e.ay : -1; return uygCevap(e.konu, uygTur(n) || 'nedir', l); };
function uygCevap(k, tur, ay = -1, yan = -1) {
  const a = ay >= 0 ? k.ayrinti[ay] : null; let m; let t = tur;
  if (a) m = cumle(a.m);
  else {
    if (!t || !k[{ nerede: 'yer', nedir: 'ne', nasil: 'nasil', yok: 'yok' }[t]]) t = t === 'yok' ? 'nasil' : t === 'nasil' ? 'nerede' : 'nedir';
    m = t === 'nerede' ? cumle(k.yer) : t === 'nasil' ? `${cumle(k.nasil || k.ne)}` : t === 'yok' ? cumle(k.yok) : `${cumle(k.ne)}`;
  }
  if (!a && yan >= 0) { const e = cumle(k.ayrinti[yan].m); if (m.length + e.length <= 330) m = `${m} ${e}`; } // yakın ayrıntı da varsa eklenir
  const gor = a ? `a${ay}` : t; const cip = [];
  if (!a && t !== 'nasil' && k.nasil) cip.push(uygCip(k, 'nasil')); if (t !== 'nerede' || a) cip.push(uygCip(k, 'nerede')); if (t !== 'nedir' && !a) cip.push(uygCip(k, 'nedir')); if (t !== 'yok' && k.yok && cip.length < 3) cip.push(uygCip(k, 'yok'));
  const v = SORU.find(([o]) => k.id.startsWith(o)); if (v) cip.unshift(v[1]);
  const adim = !a && t !== 'nasil' && k.nasil ? k.nasil : null;
  return C(m, { niyet: 'uygulama', uyg: k.id, uygGor: gor, eylemler: dugme(k), ciplar: [...new Set(cip)].slice(0, 4), w: { tip: 'uyg', ad: kisaAd(k), yol: k.yol || [], yer: t === 'nerede' && !a ? '' : k.yol ? '' : k.yer, nasil: t === 'nerede' && adim ? adim : '' } });
}
const adN = (k) => sadelestirZ(kisaAd(k));
// Çipten gelen söz ("Uyku ekranı: nasıl yapılır?") doğrudan konusuna gider
function cipten(metin) {
  const i = String(metin).lastIndexOf(':'); if (i < 2) return null;
  const n = sadelestirZ(metin.slice(0, i)); const t = Object.keys(TUR_AD).find((x) => sadelestirZ(TUR_AD[x]) === sadelestirZ(metin.slice(i + 1))); if (!t) return null;
  const k = U.V.konular.find((x) => adN(x) === n); return k ? uygCevap(k, t) : null;
}
const KENDI = new Set(['ozet', 'gunOzet', 'haftaOzet', 'dunOzet', 'haftalikOrt', 'kiloTrend', 'kalanKalori', 'aliskanlik', 'nasilGidiyorum', 'eksikler', 'zafer', 'bugunNe', 'ogunDurum']);
const KISA_ISLEM = /(^| )(nasil|nereden|nerden|nerede|nerde|neden|niye|peki|sil[a-z]*|duzelt[a-z]*|degistir[a-z]*|ekle[a-z]*|gorunmuyo[a-z]*|gelmiyo[a-z]*|acilmiyo[a-z]*|bulamad[a-z]*|bulamiyo[a-z]*)( |$)/;
// Devam sorusu: önce cümle tek başına güçlü biçimde başka bir ekranı söylüyor mu bakılır; değilse son ekranın ve kardeşlerinin içinde aranır
function devamAra(metin, son, oz) {
  const aile = (id) => id.split('-')[0]; const A = aile(son); const y = uygAra(metin, { kac: 1 }); const yalin = y.l[0]; if (oz.length >= 2 && y.uyg < 0.15) return null;
  if (yalin && aile(yalin.konu.id) !== A && yalin.s >= 0.55 && yalin.m >= 0.5) return null;
  const k0 = uygKonu(son); const l = uygAra(`${k0.ad} ${metin}`, { son, kac: 40 }).l.filter((x) => x.konu.id === son || aile(x.konu.id) === A); const a = l[0]; if (!a) return null;
  const kendi = uygAra(metin, { kac: 60 }).l.filter((x) => (x.konu.id === son || aile(x.konu.id) === A) && (x.s >= 0.4 || x.m >= 0.2))[0];
  return kendi && (kendi.p > 0.45 || !a) ? { konu: kendi.konu, ay: kendi.ay } : { konu: a.konu.id === son || a.p > 0.9 ? a.konu : k0, ay: a.konu.id === son || a.p > 0.9 ? (a.ek > 0.1 ? a.ay : -1) : -1 };
}
// Karar. X: { b: sohbet bağlamı, ust: ana modelin ilk tahmini, zayif: başka hiçbir katman anlamadı }
const ESIK_SORU = 0.2;
const uygSecim = (soz, l, tur) => C(soz, { niyet: 'uygulamaSec', ciplar: [...new Set(l.map((x) => x.konu))].slice(0, 3).map((k) => uygCip(k, tur || 'nedir')) });
export function uygulamaCevabi(metin, n, s, X = {}) {
  if (!U || !MU) return null;
  const c = cipten(metin); if (c) return c;
  // "dün gece nasıl uyudum": kendi kaydını soruyor; az önce ekran konuşulmuş olsa da ekran anlatılmaz
  if (/(^| )(nasil|kac|ne|ne kadar|neler|iyi mi)( |$)/.test(n) && /(^| )(uyudum|uyumusum|yedim|yemisim|ictim|icmisim|attim|atmisim|yurudum|yurumusum|yaktim|verdim|vermisim|kosmusum|kostum)( mi| acaba| ben| bugun| dun)*$/.test(n)) return null;
  const son = X.b?.uyg?.id || null; const kel = n.split(' ').length; const tur = uygTur(n); const oz = kelimeler(metin);
  // Neyin silineceği belli değilse sorulur; "tüm verileri sil" hiç tahmin edilmez
  if ((!son || X.b.uyg.yas > 0) && /^(peki |bunu |onu |yanlis (yazdim|ekledim|girdim) |ben )*(nasil|nereden|nerden|nasi) (sil|duzelt|geri al)[a-z]*( peki| ya)?$/.test(n)) return C('Neyi silmek ya da düzeltmek istiyorsun?', { niyet: 'uygulamaSec', ciplar: ['Yanlış yemeği nasıl silerim?', 'Yanlış tartıyı nasıl silerim?', 'Uyku kaydı nasıl silinir?', 'Fazla suyu nasıl azaltırım?'] });
  if (son && X.b.uyg.yas === 0 && /^(peki |ama |iyi de |e )*(neden|niye|nicin)( ki| ya| acaba)*$/.test(n)) { const k = uygKonu(son); const t = X.b.uyg.gor === 'yok' ? 'nasil' : 'yok'; if (k?.[t]) return uygCevap(k, t); }
  if (son && !oz.length && tur && kel <= 5 && X.b.uyg.yas === 0) { const k = uygKonu(son); if (k) return uygCevap(k, tur); }
  // Az önce bir ekran konuşulduysa eksik söylenen devam cümlesi ("peki nasıl siliyorum", "grafiği var mı") o ekranın ailesinde aranır
  const dev = son && X.b.uyg.yas === 0 && kel <= 6 && (tur || KISA_ISLEM.test(n) || /(^| )(mi|mu|miyim|muyum|nereye|kac)( |$)/.test(n)) ? devamAra(metin, son, oz) : null; if (dev) return uygCevap(dev.konu, tur || 'nedir', dev.ay);
  // Konunun kendisi ("uyku neden önemli") ya da kişinin kendi değeri ("bedenim ne") soruluyor, ekran değil
  if (/(neden|niye|nicin) (bu kadar |cok )?(onemli|gerekli)|faydasi ne|faydalari|ne faydasi/.test(n) || /^(kendi |benim |peki |simdi )*(ust |alt |pantolon |tisort )?bedenim (ne|kac|nedir|kacti)( peki| benim)?$/.test(n)) return null;
  const { uyg, l } = uygAra(metin); const a = l[0]; if (!a) return null;
  const ustP = X.ust?.p || 0; const ustE = X.ust?.e || '';
  const buyruk = !X.zayif && !tur && /(^| )(ac|sil|kapat|esitle|tamamla|yap|al|gec|yaz|ekle|kaydet|goster|durdur|baslat|temizle|sifirla|kaldir|anlat|degistir|ayarla)( hepsini| hepsi| lutfen| artik| hadi| bi)?$/.test(n); if (buyruk || /(^| )(ac|sil|kapat|goster|temizle|sifirla|kaldir) (hepsini|hepsi|tumunu)$/.test(n) && !/nasil|nere/.test(n)) return null; // komut: önce onu yapan katman
  const soru = !!tur || /(^| )(mi|mu|kac|neler|hangi)( |$)/.test(n);
  const nb = !X.zayif && nasilBen(n); const acik = uyg > 0.9 && a.p > 0.7 && kel >= 4;
  if (!X.zayif && !soru && !acik && !nb && X.eski && KENDI.has(X.eski())) return null; // "haftanın özeti": soru değil, kendi verisini istiyor
  const kaniti = (x) => x.m >= 0.25 || x.s >= 0.62;
  let esik = X.zayif ? 0.12 : ustP < 0.5 ? 0.4 : 0.5;
  if (!X.zayif) {
    if (/(^| )(nerede|nerde|nereden|nerden|nereye|ekran|ekrani|ekraninda|buton[a-z]*|dugme[a-z]*|sekme[a-z]*|kart[a-z]*|ayarlar[a-z]*|uygulama[a-z]*|gorunmuyo[a-z]*|cikmiyo[a-z]*|acilmiyo[a-z]*|gelmiyo[a-z]*)( |$)/.test(n) && a.s > 0.5) esik = 0.25;
    if (/(^| )(rozet[a-z]*|widget[a-z]*|pasaport[a-z]*|damga[a-z]*|yedek[a-z]*|bahcem[a-z]*)( |$)/.test(n) && a.s > 0.6) esik = 0.25; // yalnız uygulamada geçen adlar
    if (/^k-/.test(ustE) && ustP > 0.5 && !soru) esik = 0.9;
    if (/^s-/.test(ustE) && ustP > 0.6) esik = 0.75;
    if (/^bilgi:/.test(ustE) && ustP > 0.8) esik = Math.max(esik, 0.6);
  }
  if (!X.zayif && soru && kel >= 3 && a.p > 0.75 && kaniti(a)) esik = Math.min(esik, ESIK_SORU);
  if (nb) esik = Math.min(esik, a.p >= 0.5 ? 0.1 : 0.25);
  if (uyg < esik) return null;
  // Konu uygulama ama hangi ekran olduğu belirsiz: uydurmaz, en yakın üç ekranı sorar
  if (a.p < (X.zayif ? 0.42 : 0.5)) return kel >= 4 && a.p >= 0.24 && (uyg > 0.9 || (nb && a.p >= 0.3)) ? uygSecim('Tam emin olamadım, hangisini soruyorsun?', l, tur) : null;
  let ay = a.ay; const kd = l.filter((x) => x.konu === a.konu && x.ay >= 0)[0];
  if (ay < 0 && kd && ((kaniti(kd) && kd.m > a.m + 0.1 && kd.s >= a.s * 0.8) || (kd.ek > 0.15 && kd.p > a.p - 0.15))) ay = kd.ay;
  if (ay >= 0 && !kaniti(a) && a.ay === ay) { const g = l.find((x) => x.konu === a.konu && x.ay < 0); if (g && g.p > a.p - 0.08) ay = -1; }
  const r = l.find((x) => x.konu !== a.konu);
  if (r && a.p < 0.56 && a.p - r.p < 0.06 && kel <= 5) return uygSecim('Hangisini soruyorsun?', l, tur);
  if (X.zayif && /(^| )(ac|acar misin|goster|gotur)$/.test(n) && a.konu.ac) { const d = dugme(a.konu); return C(`${kisaAd(a.konu)} açılıyor.`, { niyet: 'komut', uyg: a.konu.id, eylemler: [{ ...d[0], oto: true }], ciplar: [uygCip(a.konu, 'nedir'), uygCip(a.konu, 'nasil')] }); }
  return uygCevap(a.konu, tur || 'nedir', ay, ay < 0 && kd && (kd.ek > 0.05 || kd.m >= 0.12) ? kd.ay : -1);
}
