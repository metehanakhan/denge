// Mebran'ın uygulama bilgisi: her ekran, düğme ve ayar için nerede, ne işe yarar, nasıl yapılır, neden görünmüyor.
// Bilgi js/zeka/uygulama.json'da durur; kaynağı tools/asistan-egitim/veri/uygulama/*.jsonl, üreten araç tools/asistan-egitim/uygulama-uret.mjs.
// Eşleme internetsiz ve kurallıdır: sorunun sözleri konu ve ayrıntı sözleriyle, yazım hatasına dayanıklı biçimde tartılarak karşılaştırılır.
import { sadelestirZ } from './mebraZeka.js';

export const UYGULAMA_YOL = 'js/zeka/uygulama.json';
let U = null;

// Soru kalıbı sözleri konu seçmez, yalnız sorunun türünü belirler
const DOLGU = new Set(('ne nedir neydi neymis nasil nasi nerede nerde nereden nerden nereye nere neresi neresinde nerdeydi neredeydi nerdedir neden niye niçin nicin mi mu mudur midir musun misin miyim muyum miyiz var varmi yok bir bi bu su o sey seyi seyin sunu bunu onu bana ben benim beni sen senin '
  + 've ile icin gibi kadar da de ki ya yani acaba peki ama hani diye cok daha en her hic uygulama uygulamada uygulamanin uygulamadan uygulamaya kiloa kiloada mebran mebra kisim kismi kismini bolum bolumu ekran ekrani ekraninda ekranda ekranini sayfa sayfasi sayfasinda buton butonu buton dugme dugmesi dugmesini '
  + 'yapilir yapiliyor yapiliyo yaparim yapicam yapacagim yapcam yapmam yapabilirim yapayim yapiyorum yapiyoruz yapiyo yapiyor yapilcak napcam napicam ediyorum ederim edilir ediliyo edebilirim oluyor oluyo olur oldu olan olmus olarak ise yarar yariyo yariyor yarıyor demek anlama geliyo geliyor lazim gerek gerekiyor istiyorum isterim istiyom '
  + 'bul bulurum bulamiyorum bulamadim bulabilirim acilir acarim acilio aciliyo aciliyor gorurum gorebilirim gorucem gorebilir misin anlat anlatir anlatsana soyle soyler hangi hangisi falan filan ya abi canim lutfen simdi bide birde orda orada burda burada burasi orasi').split(/\s+/));
const TUR = [
  ['yok', /(^| )(gelmiyo[a-z]*|gelmedi[a-z]*|gorunmuyo[a-z]*|gozukmuyo[a-z]*|calismiyo[a-z]*|cikmiyo[a-z]*|cikmadi|acilmiyo[a-z]*|acilmadi|olmuyo[a-z]*|olmadi|yuklenmiyo[a-z]*|alinmiyo[a-z]*|okumuyo[a-z]*|okunmuyo[a-z]*|cekmiyo[a-z]*|artmiyo[a-z]*|degismiyo[a-z]*|goremiyo[a-z]*|goremedim|bagla[a-z]*miyo[a-z]*|kaybol[a-z]*|silin(di|mis)[a-z]*|gitti|gitmis|bos|eksik|yanlis|bozuk|bozuldu|takildi|hata|sifir|kayip|(neden|niye|nicin) .*(yok|az|farkli|ayni|kapali|gri|sonuk|soluk)|yok)( |$)/],
  ['nerede', /(^| )(nerede[a-z]*|nerde[a-z]*|nereden|nerden|nereye|nereyi|neresi[a-z]*|hangi (ekran|sayfa|bolum|menu|sekme|kisim)[a-z]*|bulami[a-z]*|bulamadim|bulurum|nasil (ulas|bul|gir)[a-z]*)( |$)/],
  ['nasil', /(^| )(nasil|nasi|napcam|napicam|ne yap[a-z]*|yapabilir miyim|[a-z]+(abilir|ebilir) (miyim|miyiz|mi)|istiyo[a-z]*|[a-z]+(icam|icem|acagim|ecegim|eyim|ayim)|degistir[a-z]*|duzelt[a-z]*|kapat[a-z]*)( |$)/],
  ['nedir', /(^| )(nedir|ne ?(ise|ie|is) (yar|yari)[a-z]*|ne demek|neymis|neydi|ne (var|anlat|goster|yaz|yapi)[a-z]*|ne icin|anlat[a-z]*|bu ne|ne|kim|hangisi)( |$)/],
];
export const uygTur = (n) => { for (const [t, re] of TUR) if (re.test(n)) return t; return null; };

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
  if (typeof process !== 'undefined' && process.versions?.node) { const { readFileSync } = await import('node:fs'); return uygulamaKur(readFileSync(new URL('./zeka/uygulama.json', import.meta.url), 'utf8')); }
  const r = await fetch(UYGULAMA_YOL); if (!r.ok) throw new Error('uygulama bilgisi alınamadı');
  return uygulamaKur(await r.json());
}

// Sorunun her sözü için sözlükteki en yakın sözler; sonuç: [{ i: söz no, b: benzerlik }]
function esle(q) { const l = []; for (let i = 0; i < U.soz.length; i++) { const b = benzer(q, U.soz[i]); if (b > 0) l.push([i, b]); } return new Map(l); }
export function uygAra(metin, { son = null, kac = 5 } = {}) {
  if (!U) return [];
  const q = [...new Set(kelimeler(metin))]; if (!q.length) return [];
  const E = q.map(esle); const enIdf = Math.log(1 + U.V.konular.length);
  const w = q.map((x, i) => { let t = 0; let b = 0; for (const [j, s] of E[i]) if (s > b || (s === b && U.idf[j] < t)) { b = s; t = U.idf[j]; } return b ? t : enIdf * 0.75; });
  const top = w.reduce((a, x) => a + x, 0);
  const kap = (kume) => q.map((_, i) => { let b = 0; for (const [j, s] of E[i]) if (s > b && kume.has(j)) b = s; return b; });
  const r = [];
  const konuK = new Map();
  for (const u of U.birim) {
    let kk = konuK.get(u.ki); if (!kk) { kk = { k: kap(u.konuKel), en: 0 }; konuK.set(u.ki, kk); }
    let en = 0; let enS = null;
    for (const s of u.soz) { // ifade ile iki yönlü örtüşme
      let a = 0; const vur = new Set();
      for (let i = 0; i < q.length; i++) { let b = 0; let v = -1; for (const j of s) { const x = E[i].get(j) || 0; if (x > b) { b = x; v = j; } } if (v >= 0) vur.add(v); a += b * w[i]; }
      let c = 0; let ct = 0; for (const j of s) { ct += U.idf[j]; if (vur.has(j)) c += U.idf[j]; }
      const P = c / ct; const R = a / top; const f = P + R ? (2 * P * R) / (P + R) : 0; if (f > en) { en = f; enS = s; }
    }
    const m = kap(u.metin); const sk = new Set(u.soz.flat()); const sKap = kap(sk);
    // Sorudaki sözlerin bu birimde karşılığı: kendi sözü tam, konunun sözü az eksik, açıklama metni yarım değerde
    const R = q.reduce((t, _, i) => t + Math.max(sKap[i], kk.k[i] * 0.85, m[i] * 0.5) * w[i], 0) / top;
    if (u.ai < 0) kk.en = en;
    const p = u.ai < 0 ? 0.55 * en + 0.45 * R : 0.42 * en + 0.18 * kk.en + 0.4 * R;
    if (p > 0.2) r.push({ konu: U.V.konular[u.ki], ay: u.ai, p: p + (son && U.V.konular[u.ki].id === son ? 0.12 : 0), en, R });
  }
  return r.sort((a, b) => b.p - a.p).slice(0, kac);
}
