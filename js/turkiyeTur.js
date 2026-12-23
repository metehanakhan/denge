// Adımlarınla Türkiye turu: turun hesabı (ekran yok; tests/turkiyeTur.test.mjs). Tur, kullanıcının zaten yürüdüğü adımların
// kilometresiyle ilerler (g.adim → calc.js adimKm; elle, saatten ya da telefondan gelmesi fark etmez, internet gerekmez).
//
// Kurgu: başlangıç ilini kullanıcı seçer. Bir ile varınca komşu, gezilmemiş 2-3 il seçenek olur; seçilmezse yol ilkine gider, adım beklemez.
// Yolun üçte birine kadar yön değişir. İlin gezi yerleri o yola yayılır. İki il arası, merkezleri arasındaki kuş uçuşu km'dir.
//
// ozet: bitiş anının rakamları [adım, km, gün, yer, tarih] (kutlama ve madalya); yeni turda eski.ozet'e geçer
// Kayıt: s.turkiye = { v: 2, t0, gun, kapali, yol, iz, yarim, geri, damga, gezi, yeni, haber, varis, bitti, eski, top }
//  t0: turun başladığı gün. gun: { gün: [görülen adım, sayılan adım, km] }: her günün km'si sayıldığı an yazılır, boy değişse de geçmiş oynamaz.
//  yol: { il, hedef (0: gidilecek il kalmadı), uz, km, yer: [gezi yeri], sec: 1 (kullanıcı seçti), bekle: 1 (il damgası ilk 3 km'de), t }
//  iz: [[il, il], [il]] gezilen iller, sırasıyla; başka ile geçince yeni parça başlar. yarim: { il: yol } geçişte yarım kalan yollar
//  geri: { il, km } yanlış geçiş geri alınabilir (3 km yürünene kadar). damga/gezi: { il ya da yer: gün }. yeni: pasaportta basılacak damgalar
//  cakilan: [il] haritada tabelasının dikilişi gösterilen iller; gorulen: { n, il, km } gezginin en son görüldüğü yer
//  silinen: [damga] pasaporttan silinen ama bu turda gezilmiş sayılan yerler (eski.sifir: kaçıncı bitişte silindiği)
//  haber: { k, t, g, n } son damga haberi. varis: { k, t, ara } bir kez açılacak varış ekranı. eski: bitmiş turun damgaları
// Damga bir kez vurulur, adım sonradan düzeltilse de geri alınmaz.
import { IL } from './turkiyeIller.js';
import { KOMSU } from './turkiyeKomsu.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { kusUcusu } from './turkiyeRota.js';

export const SURUM = 2, BEKLE = 3, GERI = 3;
const OTOBUS = 120, ARA = 4, PAY = 0.85, ILK = 3, CIKMAZ = 28, SAKLA = 60, EN_COK_ADIM = 100000, EN_COK_YENI = 5, E = 1e-6;
const PLAKA = Object.keys(IL).map(Number), TARIH = /^\d{4}-\d\d-\d\d$/;
const kay = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, dun = (t) => kay(t, -1), ertesi = (t) => kay(t, 1);
const nesne = (x) => !!x && typeof x === 'object' && !Array.isArray(x), sayi = (x) => (Number.isFinite(+x) ? +x : 0);

// ---------- Mesafe ve yol ayrımı
/** Bir adım kaç km (calc.js adimKm ile aynı oran); boy yoksa ya da bozuksa 170 cm sayılır */
export const adimBoyu = (p) => { const b = +p?.boy; return ((b >= 100 && b <= 250 ? b : 170) * 0.415) / 100000; };
const arasi = (a, b) => Math.max(1, Math.round(kusUcusu(IL[a], IL[b])));
const uzaklik = {};
/** a'dan bütün illere, komşudan komşuya en kısa yol (km) */
function uzakliklar(a) {
  if (uzaklik[a]) return uzaklik[a];
  const d = { [a]: 0 }, kal = new Set(PLAKA);
  while (kal.size) {
    let m = 0; for (const p of kal) if (d[p] != null && (!m || d[p] < d[m])) m = p;
    if (!m) break;
    kal.delete(m); for (const k of KOMSU[m]) { const x = d[m] + arasi(m, k); if (d[k] == null || x < d[k]) d[k] = x; }
  }
  return (uzaklik[a] = d);
}
/** İki il arası yürünecek km. Komşu değilse gezilmiş illerin içinden otobüsle geçilir: en çok OTOBUS km sayılır */
export const yolKm = (a, b) => (KOMSU[a].includes(+b) ? arasi(a, b) : Math.min(OTOBUS, uzakliklar(a)[b] ?? OTOBUS));
/** Gidilebilecek iller, en çok 3; ilki kendiliğinden gidilen: yakın olan ve arkada tek başına il bırakmayan */
export function secenekler(il, gezilen) {
  const bos = (p) => p !== il && !gezilen.has(p), d = uzakliklar(il), l = KOMSU[il].filter(bos);
  if (l.length < 2) l.push(...PLAKA.filter((p) => bos(p) && !l.includes(p)).sort((a, b) => d[a] - d[b] || a - b).slice(0, 2 - l.length));
  const puan = (p) => d[p] + CIKMAZ * Math.min(4, KOMSU[p].filter((q) => q !== il && !gezilen.has(q)).length);
  return l.sort((a, b) => puan(a) - puan(b) || a - b).slice(0, 3);
}
const uzunluk = (il, hedef, n) => Math.max(hedef ? yolKm(il, hedef) : 0, Math.ceil((n * ARA) / PAY));
/** Yoldaki i. gezi yerinin açıldığı km: ilki 3. km'de (il damgası bekleniyorsa ondan sonra), sonuncusu yolun %85'inde */
export function yerKm(y, i) {
  const n = y.yer.length, son = y.uz * PAY, ilk = Math.min(ILK * (y.bekler ? 2 : 1), son / n);
  return n < 2 ? ilk : ilk + ((son - ilk) * i) / (n - 1);
}

// ---------- Kayıt
export const gezilenler = (T) => new Set(Object.keys(T?.damga || {}).filter((k) => IL[k]).map(Number));
/** Geçerli tur kaydı ya da null. Eski sürümün kaydı (v yok) tur sayılmaz */
export const tur = (s) => { const T = s?.turkiye; return nesne(T) && T.v === SURUM && nesne(T.yol) && IL[T.yol.il] ? T : null; };
const kalanYerler = (T, il) => [...(GEZI_IL[il]?.yerler || []), ...(+il === 68 ? ['tuz'] : [])].filter((k) => !T.gezi[k]); // Tuz Gölü damgası Aksaray'dan geçerken
function yeniYol(T, il, km, t, sec = 0) {
  const hedef = secenekler(il, gezilenler(T).add(il))[0] || 0, yer = kalanYerler(T, il);
  return { il, hedef, uz: uzunluk(il, hedef, yer.length), km, yer, sec, t };
}
// Birkaç gündür süren turda saatin geçici geri alınması bundan ayrılır: orada başlangıçtan sonra sayılmış günler vardır
const saatIleriydi = (T, bugun) => T.t0 > ertesi(bugun) && !Object.keys(nesne(T.gun) ? T.gun : {}).some((t) => t > T.t0);
const ozetMi = (o) => Array.isArray(o) && o.length === 5 && o.slice(0, 4).every(Number.isFinite) && TARIH.test(o[4]);
const izTemiz = (iz) => (Array.isArray(iz) ? iz : []).map((l) => (Array.isArray(l) ? l.map(Number).filter((p) => IL[p]) : [])).filter((l) => l.length);
/** Bozuk ya da eksik kaydı onarır; kurtarılamayan tur silinir (başlangıç yeniden seçilir). Döner: değişti mi */
export function onar(s, bugun) {
  const T = s.turkiye;
  if (T === undefined) return false;
  if (!nesne(T) || T.v !== SURUM) { delete s.turkiye; return true; } // eski kurgu ya da bozuk kayıt: yalnız tur sıfırlanır
  const once = JSON.stringify(T), gunlu = (o, var_) => Object.fromEntries(Object.entries(nesne(o) ? o : {}).filter(([k, t]) => var_(k) && TARIH.test(t)));
  T.damga = gunlu(T.damga, (k) => IL[k]); T.gezi = gunlu(T.gezi, (k) => GEZI_YER[k] || k === 'tuz');
  const varMi = (k) => !!(T.damga[k] || T.gezi[k]);
  if (!TARIH.test(T.t0)) T.t0 = Object.values(T.damga).sort()[0] || bugun;
  if (saatIleriydi(T, bugun)) T.t0 = bugun; // tur saat ileriyken başladı, saat düzeldi: adımlar bugünden sayılır
  T.gun = Object.fromEntries(Object.entries(nesne(T.gun) ? T.gun : {}).filter(([t, g]) => TARIH.test(t) && Array.isArray(g) && g.length === 3 && g.every((x) => Number.isFinite(x) && x >= 0)));
  if (!TARIH.test(T.kapali)) T.kapali = '';
  T.iz = izTemiz(T.iz);
  T.yeni = (Array.isArray(T.yeni) ? T.yeni : []).map(String).filter(varMi);
  if (!nesne(T.haber) || !varMi(T.haber.k)) T.haber = null;
  if (!nesne(T.varis) || !IL[T.varis.k]) T.varis = null;
  T.top = Array.isArray(T.top) && T.top.length === 2 ? T.top.map((x) => Math.max(0, sayi(x))) : [0, 0];
  if (gezilenler(T).size < 81) { delete T.bitti; delete T.ozet; } else if (T.bitti && !TARIH.test(T.bitti)) T.bitti = Object.values(T.damga).sort().at(-1);
  if (T.ozet !== undefined && !(T.bitti && ozetMi(T.ozet))) delete T.ozet;
  T.cakilan = (Array.isArray(T.cakilan) ? T.cakilan : []).map(Number).filter((p) => T.damga[p]);
  if (T.silinen !== undefined) { T.silinen = (Array.isArray(T.silinen) ? T.silinen : []).map(String).filter(varMi); if (!T.silinen.length) delete T.silinen; }
  if (nesne(T.eski)) T.eski = { damga: gunlu(T.eski.damga, (k) => IL[k]), gezi: gunlu(T.eski.gezi, (k) => GEZI_YER[k] || k === 'tuz'), bitti: TARIH.test(T.eski.bitti) ? T.eski.bitti : '', tur: Math.max(0, Math.floor(sayi(T.eski.tur))), sifir: Math.max(0, Math.floor(sayi(T.eski.sifir))), ...(ozetMi(T.eski.ozet) ? { ozet: T.eski.ozet, iz: izTemiz(T.eski.iz) } : {}) }; else delete T.eski;
  if (!nesne(T.gorulen) || !IL[T.gorulen.il] || !(sayi(T.gorulen.km) >= 0)) delete T.gorulen;
  const yolOnar = (y) => {
    if (!nesne(y) || !IL[y.il]) return null;
    const yer = (Array.isArray(y.yer) ? y.yer : []).filter((k) => GEZI_YER[k]?.il === +y.il || (k === 'tuz' && +y.il === 68)), q = { ...y, il: +y.il, hedef: IL[y.hedef] ? +y.hedef : 0, km: Math.max(0, sayi(y.km)), yer };
    if (!(sayi(y.uz) > 0) && (q.hedef || yer.length)) q.uz = uzunluk(q.il, q.hedef, yer.length); else q.uz = Math.max(0, sayi(y.uz));
    return q;
  };
  T.yarim = Object.fromEntries(Object.entries(nesne(T.yarim) ? T.yarim : {}).map(([k, y]) => [k, yolOnar(y)]).filter(([k, y]) => y && y.il === +k));
  if (!nesne(T.geri) || !T.yarim[T.geri.il]) T.geri = null;
  const son = T.iz.at(-1)?.at(-1);
  T.yol = yolOnar(T.yol) || (son ? yeniYol(T, son, 0, bugun) : null);
  if (!T.yol) { delete s.turkiye; return true; }
  if (T.iz.at(-1)?.at(-1) !== T.yol.il) T.iz.push([T.yol.il]);
  if (!T.yol.hedef && !T.bitti && gezilenler(T).size < 81) T.yol = { ...yeniYol(T, T.yol.il, T.yol.km, bugun), bekle: T.yol.bekle, bekler: T.yol.bekler };
  return JSON.stringify(T) !== once;
}

// ---------- İlerleme
function damgala(T, k, t, bugun) {
  (IL[k] ? T.damga : T.gezi)[k] ??= t;
  T.yeni = [...T.yeni.filter((x) => x !== String(k)), String(k)].slice(-EN_COK_YENI);
  T.haber = { k: String(k), t, g: bugun, n: T.haber && T.haber.g === bugun ? T.haber.n + 1 : 1 };
}
// Yolda geçilen her şey, sırasıyla: bekleyen il damgası, gezi yerleri, varış (kalan km yeni yola yazılır)
function olaylar(T, t, bugun) {
  for (let i = 0; i < 200; i++) {
    const y = T.yol;
    if (T.geri && y.km - T.geri.km >= GERI) T.geri = null;
    if (y.bekle && y.km + E >= BEKLE) { delete y.bekle; damgala(T, y.il, t, bugun); }
    y.yer.forEach((k, j) => { if (!T.gezi[k] && y.km + E >= yerKm(y, j)) damgala(T, k, t, bugun); });
    if (y.km + E < y.uz) return;
    if (!y.hedef) { y.km = y.uz; if (!T.bitti && gezilenler(T).size === 81) { T.bitti = t; T.ozet = ozetle(T); T.varis = { k: y.il, t, son: 1 }; } return; }
    const il = y.hedef; T.geri = null;
    damgala(T, il, t, bugun); T.iz.at(-1).push(il);
    T.varis = { k: il, t, once: y.il, adim: y.uz, ara: T.varis ? [...(T.varis.ara || []), T.varis.k].slice(-6) : [] };
    T.yol = yeniYol(T, il, y.km - y.uz, t);
  }
}
const adimlar = (s, t) => Math.min(EN_COK_ADIM, Math.max(0, Math.round(sayi(s.gunler?.[t]?.adim))));
const gunleri = (s, T, bugun) => Object.keys(nesne(s.gunler) ? s.gunler : {}).filter((t) => TARIH.test(t) && t >= T.t0 && t > T.kapali && t <= bugun).sort();
// Her kayıt oturumda bir kez denetlenir (açılış, yedekten dönüş): eksik ya da bozuk alan ekranı kapatmasın
const saglamlar = new WeakSet();
const kirik = (T, bugun) => saatIleriydi(T, bugun) || (!saglamlar.has(T) && onar({ turkiye: JSON.parse(JSON.stringify(T)) }, bugun));
/** Yazmadan bakar: sayılmamış ya da değişmiş adım, ya da onarılacak kayıt var mı */
export const degisti = (s, bugun) => { const T = tur(s); if (T && kirik(T, bugun)) return true; if (T) saglamlar.add(T); return T ? gunleri(s, T, bugun).some((t) => adimlar(s, t) !== (T.gun[t]?.[0] ?? 0)) : s.turkiye !== undefined; };
/**
 * Yeni adımları yola yazar (store.sessiz içinde çağrılır). Artan adım içinde olunan yolu uzatır; azalan adım yalnız o yolu kısaltır.
 * Aynı adım iki kez sayılmaz: her günün sayılan adımı ayrı tutulur, düşüp geri gelen veri yolu ilerletmez.
 */
export function isle(s, bugun) {
  if (!tur(s) || !saglamlar.has(s.turkiye) || saatIleriydi(s.turkiye, bugun)) { onar(s, bugun); if (!tur(s)) return false; saglamlar.add(s.turkiye); }
  const T = s.turkiye, boy = adimBoyu(s.profil); let oldu = false;
  for (const t of gunleri(s, T, bugun)) {
    const a = adimlar(s, t), g = (T.gun[t] ?? [0, 0, 0]);
    if (a === g[0]) continue;
    oldu = true; g[0] = a; T.gun[t] = g;
    if (a > g[1]) {
      const n = a - g[1], km = n * boy; g[1] = a; g[2] += km; T.top[0] += km; T.top[1] += n;
      if (T.bitti && !T.yol.hedef && T.yol.km + E >= T.yol.uz) continue; // tur bitti: adım yalnız toplama yazılır
      T.yol.km += km; olaylar(T, t, bugun);
    } else if (a < g[1] && g[2] > 0) {
      const oran = g[2] / g[1], al = Math.min((g[1] - a) * oran, T.yol.km), n = al / oran;
      g[1] = Math.max(a, Math.round(g[1] - n)); g[2] -= al; T.yol.km -= al; T.top[0] = Math.max(0, T.top[0] - al); T.top[1] = Math.max(0, Math.round(T.top[1] - n));
    }
  }
  const l = Object.keys(T.gun).sort();
  if (l.length > SAKLA) { const at = l.slice(0, l.length - SAKLA); for (const t of at) delete T.gun[t]; if (at.at(-1) > T.kapali) T.kapali = at.at(-1); }
  return oldu;
}

// ---------- Kullanıcının seçimleri
/** Tura başla: ilin damgası hemen vurulur, bugünün adımları sayılır */
export function basla(s, il, bugun, { gun = {}, kapali = '' } = {}) {
  il = +il; if (!IL[il]) return false;
  const eski = nesne(s.turkiye) && s.turkiye.v === SURUM ? s.turkiye.eski : undefined;
  // yollar: 1.20.3 ve öncesi bu alanı bekler (yedek eski sürümde açılırsa hata vermesin)
  s.turkiye = { v: SURUM, bas: bugun, t0: bugun, gun, kapali, iz: [[il]], yarim: {}, geri: null, damga: {}, gezi: {}, yeni: [], cakilan: [], haber: null, varis: null, top: [0, 0], yollar: [], ...(eski ? { eski } : {}) };
  const T = s.turkiye; damgala(T, il, bugun, bugun); T.haber = null; T.yol = yeniYol(T, il, 0, bugun);
  isle(s, bugun); return true;
}
const ucte = (y) => y.km <= y.uz / 3 + E;
/** Yol ayrımındaki iller; yön artık değişemiyorsa boş */
export function ayrim(T) {
  const y = T?.yol; if (!y?.hedef || !ucte(y)) return [];
  const l = secenekler(y.il, gezilenler(T).add(y.il));
  return l.length < 2 ? [] : l.includes(y.hedef) ? l : [y.hedef, ...l].slice(0, 3);
}
export function yonSec(s, hedef, bugun) {
  const T = tur(s), y = T?.yol; hedef = +hedef;
  if (!ayrim(T).includes(hedef)) return false;
  y.sec = 1; if (hedef !== y.hedef) { y.hedef = hedef; y.uz = uzunluk(y.il, hedef, y.yer.length); olaylar(T, bugun, bugun); }
  return true;
}
/** Başka ilden devam et. Yarım yol saklanır; henüz başlanmamış geçişin birkaç adımı yeni ile taşınır, hiçbir adım iki kez sayılmaz */
export function gec(s, il, bugun) {
  const T = tur(s); il = +il;
  if (!T || !IL[il] || il === T.yol.il) return false;
  isle(s, bugun); // bugüne kadar yürünen adım önce eski yola yazılır
  if (il === T.yol.il) return false;
  if (T.geri?.il === il) return geriAl(s, bugun);
  const y = T.yol, tasi = T.geri ? Math.max(0, y.km - T.geri.km) : 0;
  if (T.geri) { gecisiBirak(T); } else { T.yarim[y.il] = y; T.geri = { il: y.il, km: 0 }; }
  const q = T.yarim[il], gez = gezilenler(T); delete T.yarim[il];
  if (q) { T.yol = q; if (!q.hedef || gez.has(q.hedef)) T.yol = { ...yeniYol(T, il, q.km, bugun), ...(q.bekle ? { bekle: 1, bekler: 1 } : {}) }; }
  else T.yol = { ...yeniYol(T, il, 0, bugun), ...(T.damga[il] ? {} : { bekle: 1, bekler: 1 }) };
  T.geri.km = T.yol.km; T.varis = null; T.iz.push([il]);
  T.yol.km += tasi; olaylar(T, bugun, bugun); return true;
}
// Geri alınabilir geçişi iz bırakmadan kaldırır (yarım yolu varsa geri konur)
function gecisiBirak(T) {
  const y = T.yol; if (T.geri.km > 0) T.yarim[y.il] = { ...y, km: T.geri.km };
  T.iz.pop();
}
/** Yanlış geçişi geri al: eski yol kaldığı yerden sürer, arada yürünen ona yazılır */
export function geriAl(s, bugun) {
  isle(s, bugun);
  const T = tur(s), eski = T?.geri && T.yarim[T.geri.il]; if (!eski) return false;
  const tasi = Math.max(0, T.yol.km - T.geri.km); gecisiBirak(T); delete T.yarim[eski.il];
  T.yol = eski; T.geri = null; T.yol.km += tasi; olaylar(T, bugun, bugun); return true;
}
/** 81 il bitince yeni tur: eski damgalar pasaportta kalır, iller yeniden gezilir; eski turda sayılan adım yeniden sayılmaz */
export function yenidenBasla(s, il, bugun) {
  const T = tur(s); if (!T?.bitti || !IL[il]) return false;
  const { gun, kapali } = T, kal = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !T.silinen?.includes(k)));
  T.eski = { damga: { ...T.eski?.damga, ...kal(T.damga) }, gezi: { ...T.eski?.gezi, ...kal(T.gezi) }, bitti: T.bitti, tur: (T.eski?.tur || 0) + 1, sifir: T.eski?.sifir || 0, ozet: bitisOzeti(s), iz: T.iz };
  return basla(s, il, bugun, { gun, kapali });
}

/** 81 il kaç kez bitirildi */
export const bitisSayisi = (T) => (T ? (T.eski?.tur || 0) + (T.bitti ? 1 : 0) : 0);
/** Son bitişin rakamları: [adım, km, gün, gezilen yer, bittiği gün]; bitirmemişse null. Yeni tur başlasa da kalır */
export const bitisOzeti = (s) => { const T = tur(s); return T?.bitti ? T.ozet || ozetle(T) : T?.eski?.ozet || null; };
/** Son bitirilen turda yürünen yol: il plakası listeleri (yolunu değiştirdiyse birden çok parça) */
export const bitisYolu = (s) => { const T = tur(s); return (T?.bitti ? T.iz : T?.eski?.iz) || []; };
function ozetle(T) { return [Math.round(T.top[1]), Math.round(T.top[0]), Math.max(1, Math.round((Date.parse(T.bitti) - Date.parse(T.t0)) / 864e5) + 1), Object.keys(T.damga).length + Object.keys(T.gezi).filter((k) => GEZI_YER[k]).length, T.bitti]; }
/** Pasaportu boşaltma düğmesi yalnız 81 ili bitirene görünür; kullanınca bir sonraki bitişe kadar gizlenir */
export const sifirlanabilir = (s) => { const T = tur(s); return bitisSayisi(T) > (T?.eski?.sifir || 0) && Object.keys(damgalar(s)).length > 0; };
/** Pasaporttaki bütün damgaları siler. Süren turun yolu, gezilen illeri, tabelaları ve adımları kalır */
export function damgaSifirla(s) {
  if (!sifirlanabilir(s)) return false;
  const T = s.turkiye; T.silinen = [...Object.keys(T.damga), ...Object.keys(T.gezi)];
  T.eski = { damga: {}, gezi: {}, bitti: T.eski?.bitti || '', tur: T.eski?.tur || 0, sifir: bitisSayisi(T), ...(T.eski?.ozet ? { ozet: T.eski.ozet, iz: T.eski.iz } : {}) }; T.yeni = []; T.haber = null; return true;
}

// ---------- Ekranların okuduğu durum
/** Son 14 günün yürünen günlerinden günlük ortalama km; veri yoksa 0 */
function gunlukKm(s, bugun) {
  const b = adimBoyu(s.profil), l = Object.keys(s.gunler || {}).filter((t) => t < bugun).sort().slice(-14).map((t) => adimlar(s, t) * b).filter((x) => x > 0.2);
  return l.length ? l.reduce((a, x) => a + x, 0) / l.length : 0;
}
export function turDurumu(s, bugun) {
  const T = tur(s); if (!T) return null;
  const y = T.yol, b = adimBoyu(s.profil), km = Math.min(y.uz, y.km), kalan = Math.max(0, y.uz - km), hiz = gunlukKm(s, bugun), bugunAdim = Math.max(0, sayi(s.gunler?.[bugun]?.adim));
  // Haritadaki yol: bu parçanın son altı ili ve gidilen il. Daha eskisi ve öteki parçalar 'eski' çizgilerdir
  const parca = T.iz.at(-1), son = parca.slice(-6), duraklar = []; let top = 0;
  son.forEach((k, i) => { if (i) top += yolKm(son[i - 1], k); duraklar.push({ k, km: top }); });
  const baska = ayrim(T), basKm = top; if (y.hedef) duraklar.push({ k: y.hedef, km: top + Math.max(1, y.uz) });
  const yol = { id: `${T.iz.length}-${duraklar.map((d) => d.k).join('-')}-${y.uz}`, d: duraklar.map((d) => d.k), duraklar, km: duraklar.at(-1).km, odak: [y.il, ...(y.hedef ? [y.hedef] : []), ...(y.sec ? [] : baska)], eski: [...T.iz.slice(0, -1), parca.slice(0, Math.max(0, parca.length - 5))].filter((l) => l.length > 1) };
  return { il: y.il, hedef: y.hedef, yol, km: basKm + km, yolKm: km, uz: y.uz, oran: y.uz ? km / y.uz : 1, kalan, kalanAdim: Math.ceil(kalan / b), gun: y.hedef && hiz ? Math.max(1, Math.ceil(kalan / hiz)) : null,
    gunlukAdim: Math.round((hiz || 0) / b), bitti: !!T.bitti, tur: (T.eski?.tur || 0) + 1, onceki: { k: y.il }, sonraki: y.hedef ? { k: y.hedef } : null, ayrim: baska, secildi: !!y.sec, bekle: !!y.bekle, geri: T.geri?.il || 0,
    toplamKm: T.top[0], toplamAdim: T.top[1], bugunAdim, bugunKm: bugunAdim * b, gecilen: Object.keys(T.damga), haber: T.haber && T.haber.g >= dun(bugun) ? T.haber : null, varis: T.varis, adimBoyu: b };
}
/** Kullanıcının haritada en son gördüğü yer, bugünkü yolun km'siyle; aynı parçada değilse ya da geride kaldıysa null */
export function gorulenKm(T, d) {
  const g = T?.gorulen, q = g && g.n === T.iz.length && d.yol.duraklar.find((x) => x.k === g.il);
  return q && q.km + g.km < d.km ? q.km + g.km : null;
}
/** Tabelası haritada henüz dikilmemiş iller */
export const yeniTabela = (T) => Object.keys(T?.damga || {}).map(Number).filter((p) => IL[p] && !T.cakilan?.includes(p));
export const goruldu = (s) => { const T = tur(s); if (T) T.gorulen = { n: T.iz.length, il: T.yol.il, km: Math.min(T.yol.uz, T.yol.km) }, T.cakilan = Object.keys(T.damga).map(Number); };
/** Pasaporttaki bütün damgalar (biten turunkiler de) */
export const damgalar = (s) => { const T = tur(s); if (!T) return {};
  const bu = { ...T.gezi, ...T.damga }; for (const k of T.silinen || []) delete bu[k]; return { ...T.eski?.gezi, ...T.eski?.damga, ...bu }; };
export const gecilenIller = (s) => gezilenler(tur(s));
/** Bir ilin gezi yerleri: { ana, toplam, acik, yerler: [{ id, tarih, kalan (km; 0: bu yolda değil) }], sonraki }; sayılara ilin ana yeri de girer */
export function sehirDurumu(s, il) {
  const g = GEZI_IL[il], T = tur(s); if (!g) return null;
  const y = T?.yol.il === +il ? T.yol : null;
  const yerler = g.yerler.map((id) => { const i = y ? y.yer.indexOf(id) : -1, tarih = T?.gezi[id] || ''; return { id, tarih, kalan: tarih || i < 0 ? 0 : Math.max(0.05, yerKm(y, i) - y.km) }; });
  const acik = yerler.filter((x) => x.tarih).length + (T?.damga[il] ? 1 : 0);
  return { ana: g.ana, toplam: yerler.length + 1, acik, yerler, sonraki: yerler.filter((x) => !x.tarih).sort((a, b) => (a.kalan || 1e9) - (b.kalan || 1e9))[0] || null };
}
export const gezilenYer = (s) => Object.keys(tur(s)?.gezi || {}).filter((k) => GEZI_YER[k]).length;

// Kalan yol adımla yazılır: "~65 bin adım", "~4.200 adım"
const binlik = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const adimYaz = (n) => (n >= 1e6 ? `${String(Math.round(n / 1e5) / 10).replace('.', ',')} milyon` : n >= 9950 ? `${binlik(Math.round(n / 1000))} bin` : binlik(Math.max(100, Math.round(n / 100) * 100)));
export const kmAdim = (s, km) => Math.ceil(km / adimBoyu(s.profil));
