// Ayın ve yılın hikâyesi: bir dönemin güzel yanları (yalnız hesap; ekran js/hikayemEkran.js, testler tests/hikayem.test.mjs).
// Kural (değişmez): kalori, açık, eksik gün ya da hedefi kaçırma anlatılmaz. Kilo yalnız kullanıcı kapanışta kendi açarsa, yalnız
// paylaşım görselinde görünür; kayıt modunda (hamilelik) hiç sunulmaz. Verisi az olan konunun sayfası çıkmaz, az kayıtlı ay kısa ama tam olur.
import { gunEkle } from './store.js';
import { FOODS } from './foods.js';
import { adimKm, kayitModu, trend } from './calc.js';
import { IL } from './turkiyeIller.js';
import { kusUcusu, durak } from './turkiyeRota.js';
import { bakimGunleri, BOY, BAHCELER, YATAK } from './bahce.js';

const iki = (n) => String(n).padStart(2, '0');
export const ayId = (t) => t.slice(0, 7);
/** @param {string} id 'YYYY-MM' ya da 'YYYY' */
export function donem(id, bugun) {
  const [y, a] = id.split('-').map(Number), bas = `${y}-${iki(a || 1)}-01`, sonAy = a ? new Date(Date.UTC(y, a, 0)).getUTCDate() : 31, son = `${y}-${iki(a || 12)}-${iki(sonAy)}`;
  return { id, yil: y, ay: a || null, bas, son: son > bugun ? bugun : son, tam: son <= bugun, gunSay: a ? sonAy : null };
}
// Sofranın yıldızı olmayanlar (yağ, sos, ekmek, pilav, süt, içecek, kuruyemiş) "en çok yediğin" sayılmaz
let kat = null;
const YAN = /^(domates|salatalik|limon|biber|maydanoz|sogan|sarimsak|marul|roka)(-|$)/;
const yan = (fid) => { kat ??= new Map(FOODS.map((f) => [f.id, f.kat])); const k = kat.get(fid); return ['Yağ, Sos & Ek', 'Kahve & Çay', 'Ekmek & Tahıl', 'Süt Ürünleri', 'İçecekler', 'Kuruyemiş & Atıştırmalık'].includes(k) || /(^su$|ekme[kğ]|^seker|^bal$|^recel|lavas|bazlama)/.test(fid || '') || YAN.test(fid || ''); };
const yemekSay = (g) => Object.values(g?.ogun || {}).flat().filter(Boolean);
const uykular = (s) => new Map((s.saglikVeri?.uyku || []).filter((u) => +u.saat > 0).map((u) => [u.t, +u.saat]));
const kayitVar = (g, u) => !!u || (+g?.su || 0) > 0 || (+g?.adim || 0) > 0 || !!g?.hareket?.length || yemekSay(g).length > 0;
// Kaydı olan aylar (yeni önce) ve yıllar
export function donemler(s, bugun) {
  const u = uykular(s), gunler = [...new Set([...Object.keys(s.gunler || {}), ...u.keys()])].filter((t) => t <= bugun && kayitVar(s.gunler?.[t], u.get(t)));
  const aylar = [...new Set(gunler.map(ayId))].sort().reverse(), yillar = [...new Set(gunler.map((t) => t.slice(0, 4)))].sort().reverse().filter((y) => aylar.filter((a) => a.startsWith(y)).length > 1);
  return { aylar, yillar };
}
// Açılışta: ayın ilk haftasında biten ay, sonra içinde bulunulan ay; yoksa kaydı olan son ay
export function varsayilanDonem(s, bugun) {
  const { aylar } = donemler(s, bugun), bu = ayId(bugun), gecen = ayId(gunEkle(`${bu}-01`, -1));
  if (+bugun.slice(8) <= 7 && aylar.includes(gecen)) return gecen;
  return aylar.includes(bu) ? bu : aylar[0] || null;
}
// Yürünen yola en yakın tanıdık iki şehir arası (kuş uçuşu; 40 km altında benzetme yok)
const CIFT = [[34, 41], [35, 45], [7, 15], [34, 59], [35, 9], [6, 42], [7, 48], [34, 16], [61, 55], [34, 14], [34, 26], [35, 20], [6, 26], [35, 7], [34, 6], [34, 35], [6, 35], [34, 7], [6, 61], [34, 1], [34, 61], [34, 21], [35, 21], [34, 65], [22, 65]];
const CIFTLER = CIFT.map(([a, b]) => ({ a, b, km: kusUcusu(durak(a), durak(b)) })).sort((x, y) => x.km - y.km);
export function yolBenzet(km) {
  if (km < CIFTLER[0].km * 0.9) return null;
  const uzun = CIFTLER.at(-1);
  if (km >= uzun.km * 1.6) { const c = CIFTLER.find((x) => x.a === 34 && x.b === 7); return { ...c, kez: Math.floor(km / c.km) }; }
  return { ...(CIFTLER.filter((x) => x.km <= km * 1.05).at(-1)), kez: 1 };
}
export function ozetle(s, id, bugun) {
  const d = donem(id, bugun), u = uykular(s), p = s.profil || {}, gunler = [];
  for (let t = d.bas; t <= d.son; t = gunEkle(t, 1)) gunler.push(t);
  const G = (t) => s.gunler?.[t], kayitli = gunler.filter((t) => kayitVar(G(t), u.get(t))), say = {}, hareket = Array(7).fill(0);
  let seri = 0, dizi = 0, adim = 0, adimGun = 0, enAdim = null, su = 0, suGun = 0, dk = 0, enDk = null, ogun = 0;
  for (const t of gunler) {
    const g = G(t); dizi = kayitVar(g, u.get(t)) ? dizi + 1 : 0; seri = Math.max(seri, dizi);
    if (!g) continue;
    const a = Math.max(0, +g.adim || 0); if (a) { adim += a; adimGun++; if (!enAdim || a > enAdim.n) enAdim = { t, n: a }; }
    if (+g.su > 0) { su += +g.su; suGun++; }
    const h = (g.hareket || []).reduce((x, y) => x + Math.max(0, +y.dk || 0), 0); if (h) { dk += h; hareket[(new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7] += h; if (!enDk || h > enDk.n) enDk = { t, n: h }; }
    const l = yemekSay(g); ogun += Object.values(g.ogun || {}).filter((x) => x?.length).length;
    for (const f of new Set(l.map((x) => x.fid || x.ad).filter(Boolean))) { const k = l.find((x) => (x.fid || x.ad) === f); (say[f] ??= { fid: k.fid || null, tarif: k.tarif || null, ad: String(k.ad || '').replace(/ \(.*\)$/, ''), n: 0 }).n++; }
  }
  const yemek = Object.values(say).filter((x) => x.ad && !yan(x.fid)).sort((a, b) => b.n - a.n || a.ad.localeCompare(b.ad, 'tr'));
  const uy = gunler.filter((t) => u.has(t)).map((t) => u.get(t)), km = p.boy ? adimKm(adim, p) : 0;
  const iller = Object.entries({ ...s.turkiye?.eski?.damga, ...s.turkiye?.damga }).filter(([k, t]) => t >= d.bas && t <= d.son && IL[k]).sort((a, b) => a[1].localeCompare(b[1])).map(([k, t]) => ({ k, t }));
  // Bahçe: dönem içinde açan bitkiler (bakım eşiği dönemde geçilen)
  const b = bakimGunleri(s), once = b.filter((g) => g.t < d.bas).reduce((x, g) => x + g.n, 0), sonra = b.filter((g) => g.t <= d.son).reduce((x, g) => x + g.n, 0);
  const acan = []; for (let i = Math.floor(once / BOY); i < Math.floor(sonra / BOY); i++) acan.push(BAHCELER[Math.floor(i / YATAK) % BAHCELER.length].d[i % YATAK]);
  const o = { ...d, kayit: kayitli.length, kayitli: new Set(kayitli), aylik: d.ay ? null : Array.from({ length: 12 }, (_, i) => kayitli.filter((t) => +t.slice(5, 7) === i + 1).length), seri, adim, adimGun, enAdim, km, yol: yolBenzet(km), su: su / 1000, suGun, dk, hareket, enDk, yemek: yemek.slice(0, 5), cesit: yemek.length, ogun, uyku: uy.length ? uy.reduce((a, x) => a + x, 0) / uy.length : null, uykuGece: uy.length, iller, acan };
  o.sayfalar = ['kapak', 'kayit', o.adim >= 1000 && 'adim', o.yemek.length && 'yemek', o.su >= 1 && 'su', o.dk >= 10 && 'hareket', o.uykuGece >= 3 && 'uyku', o.iller.length && 'tur', o.acan.length && 'bahce', 'kapanis'].filter(Boolean);
  return o;
}
// Kilo değişimi (yalnız kapanıştaki anahtar için): kayıt modunda ve iki tartıdan azında null → anahtar hiç çıkmaz
export function kiloFarki(s, o) {
  if (kayitModu(s.profil)) return null;
  const l = trend((s.tarti || []).filter((x) => x.t <= o.son)).filter((x) => x.t >= o.bas);
  return l.length < 2 ? null : Math.round((l.at(-1).trend - l[0].trend) * 10) / 10;
}
export const MEVSIM = ['kis', 'kis', 'bahar', 'bahar', 'bahar', 'yaz', 'yaz', 'yaz', 'guz', 'guz', 'guz', 'kis'];
