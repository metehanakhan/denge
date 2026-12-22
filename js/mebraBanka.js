// Danışma sohbetinin cevap bankası: 39 konu, 392 alt soru (js/zeka/bilgi.json içinde "sohbet"; kaynağı tools/asistan-egitim/veri/sohbet).
// Model soruyu doğrudan alt soruya koyar (n:dn-<konu>.<alt>). Konu açıkken gelen eksik cümle ("peki kaç gün?") modele açık
// konunun adıyla birlikte verilir. Kişinin kayıtları yetiyorsa cevabın kayıtlı hâli (v), yetmiyorsa genel hâli (c) söylenir;
// aynı sayılar bir sohbette iki kez söylenmez. Emin olunmadığında cevap uydurulmaz: seç() null döner ya da iki yakın soru önerilir.
import { sayi, ondalikSabit } from './ui.js';
import { tahmin } from './mebraZeka.js';

let B = {}; let KONU = new Map();
export function sohbetKur(v) { B = v || {}; KONU = new Map(); for (const k of Object.keys(B)) { const [a] = k.split('.'); KONU.set(a, [...(KONU.get(a) || []), k]); } }
export const sohbetVar = () => KONU.size > 0;
export const sohbetKonu = (id) => KONU.has(id);
const ON = 'n:dn-';
const altMi = (e) => e.startsWith(ON) && B[e.slice(ON.length)];

// Yer tutucular: değer yoksa ya da cümleye uymuyorsa null (o zaman genel cevap verilir)
const kc = (x) => `${sayi(Math.round(x))} kcal`; const kg = (x) => `${ondalikSabit(Math.round(x * 10) / 10)} kg`; const lt = (x) => `${ondalikSabit(Math.round(x / 100) / 10)} litre`;
const DEGER = {
  hedef: (K) => (K.hedef ? kc(K.hedef) : null), kalan: (K, k) => (k === 'kalori.asinca' ? (K.kalan < 0 ? `${kc(-K.kalan)} fazla` : null) : K.kalan >= 150 ? kc(K.kalan) : null), ortK: (K) => (K.gun >= 3 ? kc(K.k) : null),
  protein: (K) => (K.gun >= 3 && K.p ? `${sayi(Math.round(K.p))} g` : null), proteinHedef: (K) => (K.pH ? `${sayi(Math.round(K.pH))} g` : null), su: (K) => (K.su ? lt(K.su) : null), suHedef: (K) => (K.suH ? lt(K.suH) : null),
  adim: (K) => (K.adim ? sayi(Math.round(K.adim)) : null), ort7: (K) => (K.ort7 ? kg(K.ort7) : null), fark28: (K) => (K.fark28 != null && K.fark28 <= -0.4 ? kg(-K.fark28) : null),
  verilen: (K) => (K.toplam >= 1 ? kg(K.toplam) : null), kalanKilo: (K) => (K.kalanKg >= 0.5 ? kg(K.kalanKg) : null), hiz: (K) => (K.hiz != null && K.hiz <= -0.1 ? kg(-K.hiz) : null),
};
const yerler = (m) => [...new Set([...m.matchAll(/\{(\w+)\}/g)].map((x) => x[1]))];
// Baştaki "Evet," ya da "Hayır," yalnız soru o alt sorunun kendi biçimindeyse kalır ("spor şart mı" sorusuna "Evet, evde olur" denmez)
const BICIM = { sart: /(sart|gerek|zorunda|lazim|mecbur|kesmeli|birakmali)/, olur: /(olur|olmaz|s[ae]m( |$)|yenir|icilir|yiyebil|icebil|yapabil|serbest|yiyeyim|iceyim)/, yapar: /(yapar|aldir|zayiflat|erit|yakar|yakti|artir|bozar|etkiler|zarar|yarar|ise yara)/, iyi: /(normal|dogru|saglikli|iyi|sorun|fazla|az m|cok m|yeter)/, gider: /(veril|verebil|verir|zayiflan|gider|gecer|olacak|kalici|duzelir|doner)/ };
export const soruMu = (n) => /(^| )m[iu](y[a-z]*|s[a-z]*|d[a-z]*)?( |$)/.test(n);
export const bicimler = (n) => Object.keys(BICIM).filter((b) => BICIM[b].test(n));
export function basiDuzelt(metin, k, n) {
  if (!/^(Evet|Hayır)\b/.test(metin) && !/^Hayır/.test(metin)) return metin; if (!n) return metin;
  if (soruMu(n)) { const t = B[k]?.t || []; const y = bicimler(n); if (t.some((x) => y.includes(x)) || (!y.length && t.length)) return metin; }
  const m = metin.replace(/^(Evet|Hayır)[,;.:]? +/, ''); return m.charAt(0).toLocaleUpperCase('tr') + m.slice(1);
}
export function sohbetMetni(k, K, soylenen = []) {
  const x = B[k]; if (!x) return null;
  if (x.v) { const y = yerler(x.v); const d = Object.fromEntries(y.map((a) => [a, DEGER[a]?.(K, k)])); if (y.every((a) => d[a]) && !y.some((a) => soylenen.includes(a))) return { metin: x.v.replace(/\{(\w+)\}/g, (_, a) => d[a]), sayilar: y }; }
  return { metin: x.c, sayilar: [] };
}
// Alt sorunun tek başına anlaşılan söylenişi (çip olarak da kullanılır)
export const sohbetSoru = (k) => B[k]?.q || null;

// Konulara göre topla: [{ konu, p, altlar: [{ k, p }] }] ve bankanın dışındaki en güçlü sınıf
function topla(tah, kardes) {
  const m = new Map(); let disi = { e: '', p: 0 };
  for (const { e, p } of tah) {
    const k = altMi(e) ? e.slice(ON.length) : null; const konu = k ? k.split('.')[0] : kardes?.(e);
    if (!konu || !KONU.has(konu)) { if (p > disi.p) disi = { e, p }; continue; }
    const x = m.get(konu) || { konu, p: 0, altlar: [] }; x.p += k ? p : p * 0.8; if (k) x.altlar.push({ k, p }); m.set(konu, x);
  }
  return { l: [...m.values()].sort((a, b) => b.p - a.p), disi };
}
// Başarı kutlaması yalnız kişi gerçekten bir başarı anlatıyorsa
const BASARI = /(verdim|basar|tuttum|biraktim|azalttim|dayandim|yemedim|icmedim|indim|indirdim|gitti|mutlu|sevin|harika|super|oturdu|duzene|basladim|alistim|ulastim|geldim|tutturdum|basardik|hallettim|yaptim|yuruyorum|aldim|yapmisim|attim|durdum|kaldim|dustum|inceldi|kolay gel|duzeldi|iyiydi|iyi gecti|ilk defa|gecemedi|birakmadim|izledim|ilk kez|yiyorum|haftadir|aydir)/;
const uygunAlt = (k, n) => !/\.(basardim|basari|hedefeulasti|azdurdum)$/.test(k) || BASARI.test(n);
// Konu belli olunca alt soru, açık konunun adıyla ikinci kez sorulur: bilgi konularına dağılan olasılık burada toplanır
function altSec(n, konu, ilk = []) {
  const m = new Map(ilk.filter((x) => uygunAlt(x.k, n)).map((x) => [x.k, x.p])); for (const { e, p } of tahmin(`zq${konu} ${n}`, 40)) if (altMi(e) && e.startsWith(`${ON}${konu}.`) && uygunAlt(e.slice(ON.length), n)) m.set(e.slice(ON.length), (m.get(e.slice(ON.length)) || 0) + p);
  const l = [...m].map(([k, p]) => ({ k, p })).sort((a, b) => b.p - a.p); const top = l.reduce((t, x) => t + x.p, 0); if (!l.length) return [{ k: `${konu}.genel`, p: 0 }];
  // Çok zayıf bir tahmin konunun genel cevabının önüne geçmez
  const g = l.find((x) => x.k === `${konu}.genel`); if (top < 0.12 || (g && l[0] !== g && l[0].p < g.p * 1.15)) return [g || { k: `${konu}.genel`, p: 0 }, ...l.filter((x) => x !== g)];
  return l;
}
// İlk cümle: { k, konu, p, yakin } ya da null. zorla: söyleyişinden konusu kesin olan cümlenin konusu
export function sohbetSec(n, tah, kardes, zorla = null) {
  if (!sohbetVar()) return null; const { l, disi } = topla(tah, kardes); const u = zorla && KONU.has(zorla) ? l.find((x) => x.konu === zorla) || { konu: zorla, p: 0.5, altlar: [] } : l[0];
  const uzun = n.split(' ').length >= 5 && disi.e.startsWith('bilgi:'); // dert anlatan uzun cümlede daha düşük olasılık da yeter
  if (!u || (!zorla && (u.p < (uzun ? 0.14 : 0.25) || u.p < disi.p * 1.1))) return null;
  const a = altSec(n, u.konu, u.altlar); return { k: a[0].k, konu: u.konu, p: Math.max(u.p, zorla ? 0.7 : 0), yakin: a.slice(1).filter((x) => x.p > 0.05).map((x) => x.k) };
}
// Konu açıkken gelen cümle: hem açık konunun adıyla hem yalın hâliyle okunur, iki okuma toplanır (ayrılmış konuşmalarda en
// iyisi bu çıktı). gor: bu sohbette verilmiş alt cevaplar. Döner { k, konu, p, yakin, tekrar, disi } (p: 0–1 güven)
export function sohbetDevam(metin, konu, gor, kardes) {
  if (!KONU.has(konu)) return null; const m = new Map(); const ek = new Map(); let disi = { e: '', p: 0 };
  for (const [l, w] of [[tahmin(`zq${konu} ${metin}`, 80), 1], [tahmin(metin, 80), 0.6]]) for (const { e, p } of l) {
    if (altMi(e)) { const k = e.slice(ON.length); if (uygunAlt(k, metin)) m.set(k, (m.get(k) || 0) + p * w / 1.6); } else { const kk = kardes?.(e); if (kk) ek.set(kk, (ek.get(kk) || 0) + p * w / 1.6); else if (p * w / 1.6 > disi.p) disi = { e, p: p * w / 1.6 }; }
  }
  const l = [...m].map(([k, p]) => ({ k, p: p + Math.min(0.1, (ek.get(k.split('.')[0]) || 0) * 0.15) })).sort((a, b) => b.p - a.p); if (!l.length) return { yok: true, p: 0, disi };
  const yeni = l.filter((x) => !gor.includes(x.k)); const s = yeni[0]; const top = l.reduce((a, x) => a + x.p, 0);
  return { k: s?.k || null, tekrar: gor.includes(l[0].k) && l[0].p > (s?.p || 0) * 1.5 ? l[0].k : null, konu: s ? s.k.split('.')[0] : konu, p: s?.p || 0, top, yakin: yeni.slice(1, 6).filter((x) => x.p > 0.03).map((x) => x.k), disi };
}
// Sıradaki olası sorular: modelin yakın bulduğu, sonra konunun söylenmemiş ötekileri
export function sohbetCip(k, yakin = [], gor = [], n = 3) {
  const konu = k.split('.')[0]; return [...new Set([...yakin, ...(KONU.get(konu) || [])])].filter((x) => x !== k && !gor.includes(x) && !/\.(basardim|genel)$/.test(x)).map(sohbetSoru).filter(Boolean).slice(0, n);
}
