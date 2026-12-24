// Beden hesabının tek kapısı (saf: store'a dokunmaz, hiçbir şey kaydetmez). Ekranlar (Bedenim, Bedenimi bul, ürüne bak,
// Mağazadayım) ve Mebran aynı işlevi çağırır; bu yüzden aynı kişi için her yerde aynı beden çıkar. Kişi uygulamanın
// kullanıcısı olmak zorunda değil: "kız arkadaşım 165 boyunda, Zara'dan M giyiyor" da aynı girdiyle sorulur.
//
// bedenHesapla(girdi, tablolar?) → sonuç
// girdi: {
//   cinsiyet: 'k' | 'e'                    (şart)
//   boy, kilo, yas                         (cm, kg, yıl; üçü de isteğe bağlı. Kilo yoksa ölçü ya da giyilen beden gerekir)
//   olcu: { gogus, bel, karin, pantolonBel, kalca, boyun, icBacak }   (cm, bilinenler)
//   sekil: { karin: 'duz'|'orta'|'siskin', gogus|kalca: 'dar'|'orta'|'genis' }
//   giyilen: [{ marka, tur, beden, his: 'dar'|'tam'|'bol', kilo }]    (kilo: o bedeni giydiği zamanki kilosu)
//   tur: 'ust'|'gomlek'|'dis'|'pantolon'|'jean'|'takim'|'elbise'      (yoksa 'ust')
//   marka: 'Zara'                          (yoksa markaların ortak sonucu)
//   kalip: 'dar'|'normal'|'rahat', kumas: 'esnek'|'esnekDegil'|'bilmiyorum', hamile
// }
// sonuç: {
//   durum: 'tamam' | 'eksik' | 'hamile' | 'tabloYok' | 'yok' (bu markada bedeni yok)
//   eksik: ['kilo'], soru: 'Sorulacak tek cümle'
//   beden: 'M', numara: '38', ikinci: 'L' | null, olasilik: 0–1, derece: 'kesin'|'guclu'|'arada'|'zayif', emin: 'Büyük olasılıkla'
//   neden: 'Göğüs yaklaşık 92 cm, markaların çoğunda M'  (kişi eki yok: "sen" için de "o" için de okunur)
//   markalar: [{ marka, beden, ikinci, olasilik, neden, yaklasik, yok }]
//   olcu, sd, tahmini: [ölçü adları], kesinlestir: { olcu, once, sonra } | null
// }
import { TABLOLAR } from './beden-tablolari.js';
import { bedenOner, birincilOlculer, turBirincil, araliklar, tabloSutunu, sapmaHesapla, OLCU_AD, turBul } from './beden.js';
import { vucutTahmin, kiloEgimi } from './bedenTahmin.js';
import { giyilenGozlem, bedenOlasiligi, MEZURA_SD } from './bedenEmin.js';

const cinsi = (g) => (g.cinsiyet === 'k' || g.cins === 'k' ? 'k' : 'e');
const SAYI = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const fmt = (x) => SAYI.format(Math.round(x * 2) / 2);
const buyuk = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));

// ---------- Beden adları ----------
const HARF = ['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL'];
const ESAD = { '2XS': 'XXS', '3XS': 'XXXS', '2XL': 'XXL', XXXL: '3XL', XXXXL: '4XL' };
// "2XL (56)" → { ad: 'XXL', sistem: 'harf', sira: 7, numara: '56' }; "W34" → { ad: 'W34', sistem: 'w' }; "52" → { sistem: 'sayi' }
export function bedenAdi(ham) {
  const m = String(ham ?? '').match(/^(.*?)\s*(?:\((.*)\))?$/);
  const ad = ESAD[m[1]] || m[1];
  const i = HARF.indexOf(ad);
  if (i >= 0) return { ad, sistem: 'harf', sira: i, numara: /^\d+$/.test(m[2] || '') ? m[2] : null };
  const w = ad.match(/^W(\d+)$/);
  if (w) return { ad, sistem: 'w', sira: +w[1], numara: null };
  return { ad, sistem: 'sayi', sira: parseFloat(ad) || 0, numara: null };
}

// ---------- Vücut ----------
const BOY_ORT = { e: 174, k: 161 }, BOY_SD = 6.5; // yalnız boy bilinmiyorsa
const BKI_ORT = { e: 27, k: 26.5 }, BKI_SD = 4.5; // yalnız kilo bilinmiyorsa
const YAS_ORT = 35;
const tabloBul = (tablolar, cins, { tablo, marka, tur }) => tablolar.find((t) => (tablo ? t.id === tablo : t.marka === marka && t.tur === tur) && t.cins === cins);
// Kişinin yazdığı ad tablodakiyle birebir olmayabilir: "XXL" ↔ "2XL (56)", "56" ↔ "2XL (56)", "38" ↔ "M (38)"
export function tablodaBeden(tablo, ad) {
  const b = tablo.bedenler;
  const s = String(ad ?? '').trim().toLocaleUpperCase('en');
  return (b.find((x) => x.ad === ad) || b.find((x) => bedenAdi(x.ad).ad === (ESAD[s] || s)) || b.find((x) => bedenAdi(x.ad).numara === s) || b.find((x) => x.ad.replace(/^W/, '') === s))?.ad || null;
}
// Aynı boy, kilo ve yaştaki insanlarda ölçüler birlikte oynar (artıkların bağıntısı): erkek 250 sivil (bodyfat), kadın
// ANSUR I ile bdims ortalaması. Ölçülen yer, ölçülmeyenin tahminini bu kadar düzeltir. Kaynak: docs/beden/DOGRULUK.md
const ILINTI = {
  e: { 'gogus|karin': 0.20, 'gogus|kalca': -0.24, 'gogus|boyun': 0.03, 'karin|kalca': 0.22, 'boyun|karin': -0.16, 'boyun|kalca': -0.26 },
  k: { 'bel|gogus': 0.45, 'gogus|karin': 0.27, 'gogus|kalca': -0.20, 'bel|karin': 0.51, 'bel|kalca': -0.09, 'kalca|karin': 0.17 },
};
const ilinti = (cins, a, b) => (a === b ? 1 : ILINTI[cins][[a, b].sort().join('|')] ?? 0);
function coz(A, b) { // küçük doğrusal dizge (Gauss)
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    const p = M.slice(i).reduce((en, r, k) => (Math.abs(r[i]) > Math.abs(M[en][i]) ? i + k : en), i);
    [M[i], M[p]] = [M[p], M[i]];
    if (Math.abs(M[i][i]) < 1e-9) return b.map(() => 0);
    for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
// Ölçülenlerin öbür ölçülere söylediği: { olcu, orta, sd, ilinti }[] (tahminle birleşecek gözlem biçiminde)
function ilintiGozlemi(cins, olcu, taban) {
  const S = ['gogus', 'bel', 'karin', 'kalca', 'boyun'].filter((m) => olcu[m] != null && taban.olcu[m] != null);
  if (!S.length) return [];
  const A = S.map((a) => S.map((b) => ilinti(cins, a, b)));
  const z = S.map((m) => Math.max(-3, Math.min(3, (olcu[m] - taban.olcu[m]) / taban.sd[m])));
  const l = [];
  for (const m of ['gogus', 'bel', 'karin', 'kalca', 'boyun']) {
    if (olcu[m] != null || taban.olcu[m] == null) continue;
    const r = S.map((a) => ilinti(cins, a, m)), w = coz(A, r);
    const acik = w.reduce((t, x, i) => t + x * r[i], 0); // açıklanan pay
    if (!(acik > 0.01)) continue;
    const kay = w.reduce((t, x, i) => t + x * z[i], 0), sd = taban.sd[m];
    // Koşullu ortalama ve belirsizliği verecek eşdeğer gözlem
    const v = 1 / (1 / (sd * sd * (1 - acik)) - 1 / (sd * sd));
    l.push({ olcu: m, orta: taban.olcu[m] + (kay * sd) / acik, sd: Math.sqrt(v), ilinti: true });
  }
  return l;
}
const TASI_KG = 2; // bu kadar kilo değişince mezura ölçüsü eskimiş sayılır (≈1,5 cm, mezuranın kendi payı kadar)
// Kişinin bütün ölçüleri: bilinenler olduğu gibi, eksikler tahminle; her birinin belirsizliği (sd, cm)
// girdi.olcuKilo: { gogus: 92 } o ölçü alındığındaki kilo; belirgin değiştiyse ölçü bugünkü kiloya taşınır (tasinan)
// Döner: { durum: 'tamam' | 'hamile' | 'eksik', eksik, olcu, sd, tahmini, tasinan, tahmin, dayanak }
export function vucutCikar(girdi, tablolar = TABLOLAR) {
  const cins = cinsi(girdi);
  const olcu = Object.fromEntries(Object.entries(girdi.olcu || {}).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, +v]));
  const boyVar = girdi.boy > 0, kiloVar = girdi.kilo > 0;
  if (boyVar) olcu.boy = +girdi.boy;
  const cik = (x) => ({ olcu, sd: {}, tahmini: [], tasinan: {}, tahmin: null, dayanak: [], ...x });
  if (girdi.hamile) return cik({ durum: 'hamile' });
  const giyilen = (girdi.giyilen || []).map((g) => { const tablo = tabloBul(tablolar, cins, g); return tablo && { tablo, his: g.his, kilo: g.kilo, beden: tablodaBeden(tablo, g.beden) }; }).filter((g) => g?.beden);
  const kanit = ['gogus', 'bel', 'karin', 'pantolonBel', 'kalca'].filter((m) => olcu[m] != null);
  if (!kiloVar && !kanit.length && !giyilen.length) return cik({ durum: 'eksik', eksik: ['kilo'] });
  const boy = boyVar ? +girdi.boy : BOY_ORT[cins];
  const yas = girdi.yas > 0 ? +girdi.yas : YAS_ORT;
  const cinsiyet = cins;
  let kilo = +girdi.kilo, ekSd = {};
  if (!kiloVar) {
    // Kilo bilinmiyor: verilen ölçü ve giyilen bedenle en uyumlu kilo aranır (BKİ 16–50 taranır), belirsizliği ölçülere eklenir
    const goz = giyilen.flatMap((g) => giyilenGozlem({ ...g, kilo: null }, { cins, boy, kilo: null }));
    let W = 0, M = 0, K2 = 0;
    for (let b = 16; b <= 50; b += 0.5) {
      const kg = b * (boy / 100) ** 2;
      const t = vucutTahmin({ cinsiyet, boy, kilo: kg, yas }, girdi.sekil);
      let L = -0.5 * ((b - BKI_ORT[cins]) / BKI_SD) ** 2;
      for (const m of kanit) if (t.olcu[m] != null) L -= 0.5 * (olcu[m] - t.olcu[m]) ** 2 / (t.sd[m] ** 2 + MEZURA_SD ** 2);
      for (const x of goz) if (t.olcu[x.olcu] != null) L -= 0.5 * (x.orta - t.olcu[x.olcu]) ** 2 / (t.sd[x.olcu] ** 2 + x.sd ** 2);
      const w = Math.exp(L);
      W += w; M += w * kg; K2 += w * kg * kg;
    }
    kilo = M / W;
    const sdKg = Math.sqrt(Math.max(0, K2 / W - kilo * kilo));
    for (const m of ['gogus', 'karin', 'pantolonBel', 'bel', 'kalca', 'boyun']) ekSd[m] = Math.abs(kiloEgimi(cins, m, boy, kilo)) * sdKg;
  }
  if (!boyVar) for (const m of ['gogus', 'karin', 'pantolonBel', 'bel', 'kalca', 'boyun', 'icBacak']) ekSd[m] = Math.hypot(ekSd[m] || 0, (m === 'icBacak' ? 0.6 : 0.15) * BOY_SD);
  const gozlem = giyilen.flatMap((g) => giyilenGozlem(g, { cins, boy, kilo }));
  const tasinan = {}, tsd = {};
  const taban = vucutTahmin({ cinsiyet, boy, kilo, yas }, girdi.sekil, [], ekSd);
  if (kiloVar) for (const [m, kg0] of Object.entries(girdi.olcuKilo || {})) {
    const fark = kilo - kg0;
    if (olcu[m] == null || !(kg0 > 0) || Math.abs(fark) < TASI_KG) continue;
    const kay = kiloEgimi(cins, m, boy, (kilo + kg0) / 2) * fark; // iki kilonun ortasındaki eğim
    if (!kay) continue;
    let x = olcu[m] + kay, sd = Math.hypot(MEZURA_SD, 0.35 * kay); // kişiden kişiye eğim payı (yaklaşık)
    const t = taban.olcu?.[m];
    if (t != null) { const w = sd ** 2 / (sd ** 2 + taban.sd[m] ** 2); x += w * (t - x); sd *= Math.sqrt(1 - w); } // çok kilo değiştiyse boy-kilo tahmini de söz alır
    tasinan[m] = { once: olcu[m], kilo: Math.round(fark * 10) / 10 };
    olcu[m] = Math.round(x * 2) / 2;
    tsd[m] = sd;
  }
  gozlem.push(...ilintiGozlemi(cins, olcu, taban));
  // Erkekte pantolon beli göbek hizasıdır: karnını ölçmüşse o; yalnız doğal bel varsa ondan yaklaşık (göbek ≈3 cm geniş)
  if (cins === 'e' && olcu.pantolonBel == null) {
    // Göbek büyüdükçe pantolon altına oturur, ne kadar altına oturduğu kişiye göre değişir: pay BKİ ile genişler (yaklaşık)
    if (olcu.karin != null) gozlem.push({ olcu: 'pantolonBel', orta: olcu.karin, sd: 1.5 + 0.3 * Math.max(0, kilo / (boy / 100) ** 2 - 27), ilinti: true });
    else if (olcu.bel != null) gozlem.push({ olcu: 'pantolonBel', orta: olcu.bel + 3, sd: 4, ilinti: true });
  }
  // Kadın tablolarındaki bel doğal beldir; yalnız pantolon beli ölçülmüşse doğal bel ondan yaklaşık çıkarılır
  if (cins === 'k' && olcu.bel == null && olcu.pantolonBel != null) gozlem.push({ olcu: 'bel', orta: olcu.pantolonBel - 4.5, sd: 4, ilinti: true });
  const tahmin = vucutTahmin({ cinsiyet, boy, kilo, yas }, girdi.sekil, gozlem, ekSd);
  const tahmini = Object.keys(tahmin.olcu).filter((m) => olcu[m] == null);
  const sd = { ...tsd };
  for (const m of tahmini) { olcu[m] = tahmin.olcu[m]; sd[m] = tahmin.sd[m]; }
  return cik({ durum: 'tamam', sd, tahmini, tasinan, tahmin, dayanak: tahmin.dayanak, kilo, kiloTahmini: !kiloVar });
}

// ---------- Tek tablo ----------
// secenek: { kalip, kumas, sapma, yas }. Döner: bedenOner sonucu + tahmini bayrakları + r.emin (istenince hesaplanır)
export function tabloOner(tablo, vucut, secenek = {}) {
  const r = bedenOner(tablo, vucut.olcu, secenek);
  if (vucut.tahmin && r.durum !== 'olcuYok' && birincilOlculer(tablo).some((m) => vucut.tahmini.includes(m))) {
    r.tahmini = true;
    r.aralikDisi = vucut.tahmin.aralikDisi;
    r.tahminiOlcu = vucut.tahmini.includes(r.olcu);
    if (r.guven) r.guven = vucut.tahmin.aralikDisi ? 'dusuk' : r.guven === 'yuksek' ? 'orta' : r.guven;
  }
  let emin;
  Object.defineProperty(r, 'emin', { enumerable: false, get: () => (emin === undefined ? (emin = bedenOlasiligi(tablo, vucut.olcu, vucut.sd, secenek, r)) : emin) });
  return r;
}

// ---------- Markaların ortak sonucu ----------
// Türkiye'de en çok sorulanlar önce (sıralama tercihi; favoriler ekranda bunların da önüne geçer)
export const MARKA_SIRASI = ['LC Waikiki', 'DeFacto', 'Koton', 'Zara', 'H&M', 'Mavi', 'Bershka', 'Pull&Bear', 'Trendyol Collection', 'Mango', 'U.S. Polo Assn.', "Levi's", 'Nike', 'Adidas', 'Puma', 'Decathlon', 'Jack & Jones', 'Tommy Hilfiger', 'Uniqlo', 'ASOS', 'Massimo Dutti',
  'İpekyol', 'Lacoste', 'Calvin Klein', 'Pierre Cardin', 'Cacharel', 'Under Armour', 'New Balance', 'Hummel', 'Lee', 'Wrangler', 'GAP', 'Marks & Spencer', 'The North Face', 'Guess'];
const markaSirasi = (m) => { const i = MARKA_SIRASI.indexOf(m); return i < 0 ? 99 : i; };
const AGIRLIK = (t) => (t.dogrulandi || t.ozel ? 1 : 0.3); // yaklaşık tablo tek başına sonucu belirlemesin
const orta = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
export const DERECE_METNI = { kesin: 'Neredeyse kesin', guclu: 'Büyük olasılıkla', arada: 'İki beden arasındasın', zayif: 'Markaya göre değişiyor' };
const dereceBul = (p) => (p >= 0.8 ? 'kesin' : p >= 0.6 ? 'guclu' : p >= 0.4 ? 'arada' : 'zayif');

// Türün en çok (doğrulanmış) tabloda kullanılan adlandırması
function anaSistem(satirlar) {
  const say = {};
  for (const x of satirlar) { const s = bedenAdi(x.t.bedenler[0].ad).sistem; say[s] = (say[s] || 0) + AGIRLIK(x.t); }
  return Object.entries(say).sort((a, b) => b[1] - a[1])[0]?.[0] || 'harf';
}
function dagilim(satirlar, sistem, eminAl) {
  const p = new Map();
  let top = 0;
  for (const x of satirlar) {
    if (bedenAdi(x.t.bedenler[0].ad).sistem !== sistem) continue;
    const e = eminAl(x);
    if (!e) continue;
    const w = AGIRLIK(x.t);
    top += w;
    for (const o of e.olasi) { const ad = /^yok-/.test(o.beden) ? o.beden : bedenAdi(o.beden).ad; p.set(ad, (p.get(ad) || 0) + o.p * w); }
  }
  return [...p].map(([ad, v]) => ({ ad, p: v / top })).sort((a, b) => b.p - a.p);
}
// "Markaların çoğunda" sözü Türkiye'de en çok giyilen markalardan çıkar: bunlar satırında görünür ama genel bedeni kaydırmaz
// (yurt dışı kalıpları bir harf büyük; docs/beden/DOGRULUK.md ölçümü bu markalar olmadan yapıldı).
// Mebran ve ekranlar için: beden bilinen bütün markalar, en çok giyilenler önce (saf). cinsiyet 'k' | 'e' verilirse yalnız onlar.
// Döner: [{ marka, turler: { k: ['ust', 'elbise'], e: [...] } }]
export function markaKapsami(cinsiyet = null, tablolar = TABLOLAR) {
  const m = new Map();
  for (const t of tablolar) {
    if (t.standart || (cinsiyet && t.cins !== cinsiyet)) continue;
    if (!m.has(t.marka)) m.set(t.marka, { marka: t.marka, turler: {} });
    const x = m.get(t.marka).turler; (x[t.cins] ??= []).includes(t.tur) || x[t.cins].push(t.tur);
  }
  return [...m.values()].sort((a, b) => markaSirasi(a.marka) - markaSirasi(b.marka));
}
export const GENELE_KATILMAZ = new Set(['İpekyol', 'Lacoste', 'Calvin Klein', 'Pierre Cardin', 'Cacharel', 'Under Armour', 'New Balance', 'Hummel', 'Lee', 'Wrangler', 'GAP', 'Marks & Spencer', 'The North Face', 'Guess']);
// secenek: { kalip, kumas, sapma: (tablo) => cm, yas }. Döner: { beden, numara, ikinci, olasilik, derece, dagilim, satirlar, sistem, yaklasik }
export function genelBeden(tablolar, tur, cins, vucut, secenek = {}) {
  const sec = (t) => ({ kalip: secenek.kalip, kumas: secenek.kumas, yas: secenek.yas ?? null, sapma: secenek.sapma?.(t) || 0 });
  const satirlar = tablolar.filter((t) => t.tur === tur && t.cins === cins && !t.standart).map((t) => ({ t, s: sec(t), r: tabloOner(t, vucut, sec(t)) })).filter((x) => x.r.durum !== 'olcuYok');
  if (!satirlar.length) return null;
  const cok = satirlar.filter((x) => !GENELE_KATILMAZ.has(x.t.marka)), say = cok.length ? cok : satirlar;
  const sistem = anaSistem(say);
  const l = dagilim(say, sistem, (x) => x.r.emin);
  // Birçok markanın en büyüğüne sığmasa da öbürlerinde bedeni varsa o söylenir; sığmayan markalar satırlarında görünür
  const olan = l.filter((x) => !/^yok-/.test(x.ad)), olanP = olan.reduce((a, x) => a + x.p, 0);
  // Markaların ortancası: en sık çıkan ad değil. Bazı markaların bedeni bitince büyük kişiye küçük ad çıkmasın (kilo artınca küçülmez)
  const yer = (x) => (x.ad === 'yok-kucuk' ? -999 : x.ad === 'yok-buyuk' ? 999 : bedenAdi(x.ad).sira);
  const d = [...l].sort((a, b) => yer(a) - yer(b)), top = d.reduce((a, x) => a + x.p, 0);
  let bir = 0, i = 0;
  while (i < d.length - 1 && (bir += d[i].p) < top / 2) i++;
  const ort = d[i], uc = d.filter((x) => !/^yok-/.test(x.ad));
  const orta1 = !ort ? null : ort.ad === 'yok-buyuk' ? uc.at(-1) : ort.ad === 'yok-kucuk' ? uc[0] : ort;
  if (olanP >= 0.25) for (const x of olan) x.p /= olanP;
  const ana = olanP >= 0.25 ? orta1 : l[0], iki = olan.find((x) => x !== ana && x.p >= 0.12) || null;
  const yok = !ana || /^yok-/.test(ana.ad) ? (ana?.ad === 'yok-kucuk' ? 'kucuk' : 'buyuk') : null;
  const nm = say.map((x) => x.t.bedenler.map((b) => bedenAdi(b.ad)).find((b) => b.ad === ana?.ad)?.numara).filter(Boolean);
  const numara = nm.length ? [...nm].sort((a, b) => nm.filter((x) => x === b).length - nm.filter((x) => x === a).length)[0] : null;
  return { tur, cins, sistem, beden: yok ? null : ana.ad, yok, numara, ikinci: iki?.ad || null, olasilik: ana?.p || 0, derece: dereceBul(ana?.p || 0), dagilim: olanP >= 0.25 ? olan : l, satirlar, yaklasik: !say.some((x) => x.t.dogrulandi) };
}

// ---------- Marka satırları: beden + farkın kısa nedeni ----------
export function markaNedeni(genel, x) {
  const { t, r } = x;
  const d = bedenAdi(r.beden);
  if (r.durum === 'yok') {
    const uc = bedenAdi(t.bedenler[r.yon === 'kucuk' ? 0 : t.bedenler.length - 1].ad).ad;
    return r.yon === 'kucuk' ? `En küçüğü ${uc}, bol gelir` : `En büyüğü ${uc}, dar gelir`;
  }
  if (d.sistem !== genel.sistem) return { w: 'Bel numarasıyla satıyor', sayi: 'Numarayla satıyor', harf: 'Harf bedenle satıyor' }[d.sistem];
  const sut = tabloSutunu(t, r.olcu);
  if (d.ad === genel.beden || !genel.beden || !sut) return '';
  // Genel bedenin bu markadaki üst sınırı, öbür markaların ortancasından ne kadar farklı?
  const ust = (tab) => { const i = tab.bedenler.findIndex((b) => bedenAdi(b.ad).ad === genel.beden); return i < 0 ? null : araliklar(tab, sut)?.[i]?.[1] ?? null; };
  const bu = ust(t), ref = orta(genel.satirlar.filter((y) => y.t.dogrulandi && y.t !== t).map((y) => ust(y.t)).filter((v) => v != null));
  const buyukMu = d.sira > bedenAdi(genel.beden).sira;
  if (bu == null || ref == null) return buyukMu ? 'Kalıbı dar' : 'Kalıbı bol';
  const f = Math.round(Math.abs(ref - bu) * 2) / 2;
  if (f < 1.5 || (ref > bu) !== buyukMu) return `${genel.beden} ile ${d.ad} sınırındasın`;
  return buyukMu ? `${genel.beden} burada ${fmt(f)} cm dar` : `${genel.beden} burada ${fmt(f)} cm geniş`;
}
export function markaSatirlari(genel, { favoriler = [] } = {}) {
  if (!genel) return [];
  const sira = (m) => (favoriler.includes(m) ? favoriler.indexOf(m) - 50 : markaSirasi(m));
  return genel.satirlar.map((x) => {
    const e = x.r.emin, yok = x.r.durum === 'yok';
    const ikinci = !yok && e?.ikinci && !/^yok-/.test(e.ikinci.beden) && e.ikinci.p >= 0.2 ? bedenAdi(e.ikinci.beden).ad : null;
    return { marka: x.t.marka, tablo: x.t.id, beden: yok ? null : bedenAdi(x.r.beden).ad, uzunluk: x.r.uzunluk || null, tam: x.r.beden || null, ikinci, olasilik: e?.p ?? null, yok, neden: markaNedeni(genel, x), yaklasik: !x.t.dogrulandi && !x.t.ozel, t: x.t, r: x.r };
  }).sort((a, b) => sira(a.marka) - sira(b.marka) || a.marka.localeCompare(b.marka, 'tr'));
}

// Sonucu en çok kesinleştirecek tek ölçü: o ölçü mezurayla alınsa olasılık kaça çıkar?
export function kesinlestir(genel, vucut) {
  if (!genel?.beden) return null;
  let en = null;
  for (const m of turBirincil(genel.tur, genel.cins)) {
    if (!vucut.tahmini.includes(m) && !vucut.tasinan?.[m]) continue;
    const sd = { ...vucut.sd };
    delete sd[m];
    const l = dagilim(genel.satirlar, genel.sistem, (x) => bedenOlasiligi(x.t, vucut.olcu, sd, x.s, x.r));
    const olanP = l.filter((x) => !/^yok-/.test(x.ad)).reduce((a, x) => a + x.p, 0) || 1;
    const p = (l.find((x) => x.ad === genel.beden)?.p || 0) / olanP;
    if (!en || p > en.sonra) en = { olcu: m, once: genel.olasilik, sonra: p };
  }
  return en && en.sonra - en.once >= 0.04 ? en : null;
}

// Kilo verdikçe beden ne zaman küçülür? Ölçüler modelin eğimiyle 1 kg'lık adımlarla taşınır (en çok 30 kg).
// Döner: { beden: 'L', kilo: 84, fark: 6 } | null
export function sonrakiBeden(genel, vucut, girdi) {
  if (!genel?.beden || !(girdi.kilo > 0) || !(girdi.boy > 0)) return null;
  const sira = bedenAdi(genel.beden).sira;
  const L = genel.satirlar.filter((x) => bedenAdi(x.t.bedenler[0].ad).sistem === genel.sistem);
  const olcu = { ...vucut.olcu };
  const tasinan = ['gogus', 'karin', 'pantolonBel', 'bel', 'kalca', 'boyun'].filter((m) => olcu[m] != null);
  // Markaların ortancası (genelBeden ile aynı kural)
  const ortanca = () => {
    const l = L.map((x) => { const r = bedenOner(x.t, olcu, x.s); return { ad: r.beden ? bedenAdi(r.beden).ad : null, s: r.beden ? bedenAdi(r.beden).sira : r.yon === 'kucuk' ? -999 : 999, w: AGIRLIK(x.t) }; }).sort((a, b) => a.s - b.s);
    const top = l.reduce((a, x) => a + x.w, 0);
    let bir = 0;
    return l.find((x) => (bir += x.w) >= top / 2)?.ad;
  };
  if (ortanca() !== genel.beden) return null; // sınırda: kesin kilo söylenmez
  for (let k = 1; k <= 30 && girdi.kilo - k >= 18.5 * (girdi.boy / 100) ** 2; k++) {
    for (const m of tasinan) olcu[m] -= kiloEgimi(genel.cins, m, girdi.boy, girdi.kilo - k + 0.5);
    const en = ortanca();
    if (en && bedenAdi(en).sira < sira) return { beden: en, kilo: Math.round(girdi.kilo - k), fark: k };
  }
  return null;
}

// ---------- Tek kapı ----------
const EKSIK_SORU = { kilo: 'Kilosunu ya da üstüne tam oturan bir kıyafetin markasını ve bedenini söyler misin?' };
export function bedenHesapla(girdi = {}, tablolar = TABLOLAR) {
  const cins = cinsi(girdi);
  const tur = turBul(girdi.tur) ? girdi.tur : 'ust';
  if (girdi.cinsiyet !== 'k' && girdi.cinsiyet !== 'e') return { durum: 'eksik', eksik: ['cinsiyet'], soru: 'Kadın mı erkek mi?', tur };
  const vucut = vucutCikar(girdi, tablolar);
  if (vucut.durum === 'eksik') return { durum: 'eksik', eksik: vucut.eksik, soru: EKSIK_SORU[vucut.eksik[0]], tur };
  const sapma = Array.isArray(girdi.geribildirim) ? (t) => sapmaHesapla(girdi.geribildirim, t.marka, t.tur) : null;
  const genel = genelBeden(tablolar, tur, cins, vucut, { kalip: girdi.kalip || 'normal', kumas: girdi.kumas || 'bilmiyorum', sapma, yas: girdi.olcuYasi ?? null });
  const temel = { tur, olcu: vucut.olcu, sd: vucut.sd, tahmini: vucut.tahmini, tasinan: vucut.tasinan, dayanak: vucut.dayanak };
  if (!genel) return { ...temel, durum: vucut.durum === 'hamile' ? 'hamile' : 'tabloYok', markalar: [] };
  const markalar = markaSatirlari(genel, { favoriler: girdi.favoriler || [] });
  const sec = girdi.marka ? markalar.find((m) => m.marka === girdi.marka) : null;
  const ornek = (sec?.r || genel.satirlar.find((x) => bedenAdi(x.r.beden).ad === genel.beden)?.r || genel.satirlar[0].r);
  const olcuSoz = ornek.olcu ? `${buyuk(OLCU_AD[ornek.olcu])} ${vucut.tahmini.includes(ornek.olcu) || vucut.tasinan?.[ornek.olcu] ? 'yaklaşık ' : ''}${fmt(vucut.olcu[ornek.olcu] ?? ornek.deger)} cm` : '';
  const sonuc = {
    ...temel, durum: 'tamam', markalar, genel, kesinlestir: kesinlestir(genel, vucut), sonraki: sonrakiBeden(genel, vucut, girdi),
    beden: genel.beden, numara: genel.numara, ikinci: genel.ikinci, olasilik: genel.olasilik, derece: genel.derece,
    neden: genel.beden ? `${olcuSoz}, ${genel.olasilik >= 0.5 || !genel.ikinci ? `markaların çoğunda ${genel.beden}` : `markaya göre ${[genel.beden, genel.ikinci].sort((a, b) => bedenAdi(a).sira - bedenAdi(b).sira).join(' ya da ')}`}` : `${olcuSoz}, çoğu markanın ${genel.yok === 'kucuk' ? 'en küçüğünden küçük' : 'en büyüğünden büyük'}`,
  };
  if (girdi.marka && !sec) return { ...sonuc, durum: 'tabloYok', marka: girdi.marka };
  if (sec) {
    const p = sec.olasilik ?? 0;
    Object.assign(sonuc, { marka: sec.marka, beden: sec.beden, numara: bedenAdi(sec.tam).numara, ikinci: sec.ikinci, olasilik: p, derece: dereceBul(p), yaklasik: sec.yaklasik, durum: sec.yok ? 'yok' : 'tamam' });
    sonuc.neden = sec.yok ? `${olcuSoz}. ${sec.neden}` : `${olcuSoz}, ${sec.marka} ${sec.beden} aralığında${sec.neden ? `. ${sec.neden}` : ''}`;
    if (sec.yok) sonuc.secenekler = markalar.filter((m) => !m.yok).slice(0, 3).map((m) => ({ marka: m.marka, beden: m.beden }));
  }
  if (sonuc.durum === 'tamam' && !sonuc.beden) sonuc.durum = 'yok';
  sonuc.emin = DERECE_METNI[sonuc.derece];
  return sonuc;
}
