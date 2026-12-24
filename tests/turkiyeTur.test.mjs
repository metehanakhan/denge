// Türkiye turunun hesabı (js/turkiyeTur.js): başlangıç, yol ayrımı, damga, varış, başka ile geçiş, kayıt ve beklenmedik durumlar; uzun benzetim.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const { IL } = await import('../js/turkiyeIller.js');
const { KOMSU } = await import('../js/turkiyeKomsu.js');
const { GEZI_IL } = await import('../js/turkiyeGeziYer.js');
const T = await import('../js/turkiyeTur.js');

const gunEkle = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const B = '2027-01-01', PROFIL = { boy: 170, cinsiyet: 'k' }, kisi = (ek = {}) => ({ profil: { ...PROFIL }, gunler: {}, tarti: [{ t: B, kg: 80 }], ...ek });
const adimKm = (km, boy = 170) => Math.ceil((km * 1e5) / (boy * 0.415));
const yuru = (s, t, adim) => { (s.gunler[t] ??= { su: 0, adim: 0 }).adim = adim; T.isle(s, t); };
const kopya = (x) => JSON.parse(JSON.stringify(x));
const E = 1e-6;
/** Her an doğru olması gerekenler */
function saglam(s, not = '') {
  const t = s.turkiye, y = t.yol;
  assert.ok(IL[y.il], not); assert.ok(y.km >= -E && Number.isFinite(y.km) && Number.isFinite(y.uz), `${not} km ${y.km} uz ${y.uz}`);
  if (y.hedef) { assert.ok(y.km < y.uz + E, `${not} yol aşıldı`); assert.ok(!t.damga[y.hedef], `${not} gezilmiş ile gidiliyor: ${y.hedef}`); }
  assert.equal(t.iz.at(-1).at(-1), y.il, not);
  const say = Object.values(t.gun).reduce((a, g) => a + g[2], 0); if (!t.kapali) assert.ok(Math.abs(say - t.top[0]) < 0.01, `${not} sayılan km toplamı ${say} ${t.top[0]}`);
  const d = T.turDurumu(s, Object.keys(s.gunler).sort().at(-1) || B); assert.ok(d.oran >= 0 && d.oran <= 1 + E, not); assert.ok(d.km <= d.yol.km + E, not);
}

test('Komşu iller: karşılıklı, tek parça; bilinen komşular var, uzak il komşu değil', () => {
  assert.equal(Object.keys(KOMSU).length, 81);
  for (const [p, l] of Object.entries(KOMSU)) for (const q of l) assert.ok(KOMSU[q].includes(+p), `${p}-${q}`);
  const g = new Set([34]), k = [34]; while (k.length) for (const q of KOMSU[k.pop()]) if (!g.has(q)) { g.add(q); k.push(q); } assert.equal(g.size, 81);
  for (const [a, b] of [[34, 41], [34, 59], [49, 13], [49, 12], [24, 62], [6, 71], [65, 30], [61, 29], [35, 45], [67, 74]]) assert.ok(KOMSU[a].includes(b), `${IL[a].ad}-${IL[b].ad}`);
  for (const [a, b] of [[34, 6], [65, 34], [35, 7], [61, 55]]) assert.ok(!KOMSU[a].includes(b), `${IL[a].ad}-${IL[b].ad}`);
});

test('Başlangıç: seçilen ilin damgası o gün vurulur, bugünün adımı sayılır, önceki günler sayılmaz', () => {
  const s = kisi(); s.gunler['2026-12-31'] = { adim: 20000 }; s.gunler[B] = { adim: 5000 };
  assert.equal(T.turDurumu(s, B), null); assert.equal(T.isle(s, B), false); assert.equal(s.turkiye, undefined, 'seçilmeden tur başlamaz');
  assert.equal(T.basla(s, 999, B), false); assert.equal(s.turkiye, undefined);
  T.basla(s, 49, B); saglam(s);
  assert.deepEqual(s.turkiye.damga, { 49: B }); assert.ok(Math.abs(s.turkiye.yol.km - 3.5275) < 0.01); assert.equal(s.turkiye.varis, null, 'başlarken tam ekran çıkmaz');
  const d = T.turDurumu(s, B); assert.ok(d.ayrim.length >= 2 && d.ayrim.length <= 3); assert.equal(d.hedef, d.ayrim[0]); for (const p of d.ayrim) assert.ok(KOMSU[49].includes(p));
});

test('Yol ayrımı: yolun üçte birine kadar yön değişir, yürünen yeni yola sayılır; sonra değişmez; seçim kalıcıdır', () => {
  const s = kisi(); T.basla(s, 24, B); yuru(s, B, adimKm(10)); const [a, b] = T.ayrim(s.turkiye), km = s.turkiye.yol.km;
  assert.equal(T.yonSec(s, 34, B), false, 'seçenekte olmayan il'); assert.equal(T.yonSec(s, b, B), true); assert.equal(s.turkiye.yol.hedef, b); assert.equal(s.turkiye.yol.km, km); assert.notEqual(a, b);
  const s2 = kopya(s); T.isle(s2, B); assert.equal(s2.turkiye.yol.hedef, b); assert.equal(T.turDurumu(s2, B).secildi, true);
  yuru(s, gunEkle(B, 1), adimKm(s.turkiye.yol.uz / 3)); assert.deepEqual(T.ayrim(s.turkiye), []); assert.equal(T.yonSec(s, a, B), false); saglam(s);
});

test('Varış: bir kez kaydedilir, kalan adım yeni yola geçer; birkaç il birden geçilirse yalnız sonuncusu gösterilir', () => {
  const s = kisi(); T.basla(s, 24, B); const uz = s.turkiye.yol.uz, h = s.turkiye.yol.hedef;
  yuru(s, B, 50000); yuru(s, gunEkle(B, 1), adimKm(uz) - 50100); assert.equal(s.turkiye.varis, null);
  yuru(s, gunEkle(B, 2), 5000); assert.equal(s.turkiye.varis.k, h); assert.equal(s.turkiye.varis.t, gunEkle(B, 2)); assert.equal(s.turkiye.damga[h], gunEkle(B, 2)); assert.ok(Math.abs(s.turkiye.yol.km - (4900 * 170 * 0.415) / 1e5) < 0.01);
  s.turkiye.varis = null; T.isle(s, gunEkle(B, 2)); T.isle(s, gunEkle(B, 3)); assert.equal(s.turkiye.varis, null, 'kapatılan varış yeniden çıkmaz'); assert.equal(T.degisti(s, gunEkle(B, 3)), false);
  // 40 gün uygulama açılmadı, veri sonradan geldi: tarihler kendi gününden, ekran tek
  for (let i = 3; i < 43; i++) s.gunler[gunEkle(B, i)] = { adim: 12000 };
  T.isle(s, gunEkle(B, 43)); saglam(s); const il = Object.keys(s.turkiye.damga).length; assert.ok(il >= 5, String(il)); assert.equal(s.turkiye.varis.k, s.turkiye.yol.il); assert.equal(s.turkiye.varis.ara.length, il - 3);
  assert.ok(new Set(Object.values(s.turkiye.damga)).size >= 5); assert.ok(s.turkiye.yeni.length <= 5);
});

test('Gezi yerleri: yol boyunca sırayla, ilki 3. km civarında, sonraki ile varmadan hepsi; İstanbul dahil', () => {
  for (const p of Object.keys(IL)) {
    const s = kisi(); T.basla(s, p, B); const y = s.turkiye.yol, n = y.yer.length; assert.ok(n >= GEZI_IL[p].yerler.length);
    let once = 0; for (let i = 0; i < n; i++) { const k = T.yerKm(y, i); assert.ok(k > once - E, p); if (i) assert.ok(k - once >= 2.9, `${IL[p].ad} ${k - once}`); once = k; } assert.ok(once < y.uz);
    yuru(s, B, 1); yuru(s, gunEkle(B, 1), Math.min(99000, adimKm(y.uz * 0.86))); if (adimKm(y.uz * 0.86) < 99000) assert.equal(T.sehirDurumu(s, p).acik, GEZI_IL[p].yerler.length + 1, IL[p].ad);
  }
});

test('Adım düzeltmeleri: silinen adım yalnız içinde olunan yolu kısaltır, geri gelen veri iki kez sayılmaz, varış geri alınmaz', () => {
  const s = kisi(); T.basla(s, 24, B); yuru(s, B, 8000); const km = s.turkiye.yol.km;
  yuru(s, B, 0); assert.ok(s.turkiye.yol.km < 0.01); yuru(s, B, 8000); assert.ok(Math.abs(s.turkiye.yol.km - km) < 0.01, 'kaybolup dönen veri');
  const uz = s.turkiye.yol.uz, g2 = gunEkle(B, 1); yuru(s, g2, adimKm(uz - km) + 500); const il = s.turkiye.yol.il, kalan = s.turkiye.yol.km; assert.notEqual(il, 24);
  yuru(s, g2, 0); assert.equal(s.turkiye.yol.il, il, 'varış geri alınmaz'); assert.ok(s.turkiye.yol.km < 0.01);
  yuru(s, g2, adimKm(uz - km) + 500); assert.ok(Math.abs(s.turkiye.yol.km - kalan) < 0.01, `yarısı silinip dönen gün: ${s.turkiye.yol.km} ${kalan}`); saglam(s);
  // Aynı güne iki kaynaktan sırayla farklı sayı gelirse en çok görülen kadar sayılır
  const g3 = gunEkle(B, 2), k0 = s.turkiye.yol.km; for (const a of [4000, 6500, 4000, 6500, 6400, 6500]) yuru(s, g3, a); assert.ok(Math.abs(s.turkiye.yol.km - k0 - (6500 * 170 * 0.415) / 1e5) < 0.02); saglam(s);
});

test('Tuhaf veriler: aşırı adım, eksi, yazı, boş gün, eksik boy, boy değişimi', () => {
  const s = kisi(); T.basla(s, 34, B); yuru(s, B, 5e7); assert.ok(s.turkiye.top[1] <= 100000); saglam(s);
  for (const a of [-500, NaN, null, undefined, 'abc', {}, Infinity]) { const q = kisi(); T.basla(q, 34, B); yuru(q, B, a); saglam(q, String(a)); }
  const q = kisi(); T.basla(q, 34, B); q.gunler.bozuk = { adim: 9000 }; q.gunler['2027-01-02'] = null; T.isle(q, '2027-01-03'); assert.equal(q.turkiye.top[1], 0); q.gunler = null; T.isle(q, '2027-01-03'); assert.ok(T.turDurumu(q, B));
  const r = kisi(); delete r.profil.boy; T.basla(r, 34, B); yuru(r, B, 10000); assert.ok(Math.abs(r.turkiye.yol.km - 7.055) < 0.01);
  const km = r.turkiye.yol.km; r.profil.boy = 200; T.isle(r, B); assert.equal(r.turkiye.yol.km, km, 'boy değişince geçmiş yol oynamaz'); yuru(r, gunEkle(B, 1), 10000); assert.ok(Math.abs(r.turkiye.yol.km - km - 8.3) < 0.01);
});

test('Tarih: gece yarısı, ileri ve geri alınan saat; hiçbir gün iki kez sayılmaz, hiçbir gün kaybolmaz', () => {
  const s = kisi(); T.basla(s, 24, B); yuru(s, B, 5000); yuru(s, gunEkle(B, 1), 3000); const t = s.turkiye.top[1]; assert.equal(t, 8000);
  // Saat bir yıl ileri alındı, orada adım yazıldı, sonra düzeldi
  const ileri = '2028-06-01'; yuru(s, ileri, 1000); assert.equal(s.turkiye.top[1], 9000); T.isle(s, gunEkle(B, 1)); assert.equal(s.turkiye.top[1], 9000);
  for (let i = 2; i < 12; i++) yuru(s, gunEkle(B, i), 2000); assert.equal(s.turkiye.top[1], 29000, 'saat düzelince günler sayılmaya devam eder');
  // Saat geri alındı: başlangıçtan önceki gün sayılmaz, ileride yine sürer
  yuru(s, '2026-11-01', 7000); assert.equal(s.turkiye.top[1], 29000); yuru(s, gunEkle(B, 12), 1000); assert.equal(s.turkiye.top[1], 30000); saglam(s);
  // Uzun süre: eski günlerin ayrıntısı atılır, yeniden sayılmaz
  for (let i = 13; i < 200; i++) yuru(s, gunEkle(B, i), 3000); const top = s.turkiye.top[1]; assert.ok(Object.keys(s.turkiye.gun).length <= 60); T.isle(s, gunEkle(B, 200)); assert.equal(s.turkiye.top[1], top); s.gunler[gunEkle(B, 20)].adim = 90000; T.isle(s, gunEkle(B, 200)); assert.equal(s.turkiye.top[1], top);
});

test('Başka ile geçiş: damga ilk 3 km sonra, yarım yol saklanır ve kaldığı yerden sürer, adım iki yola yazılmaz', () => {
  const s = kisi(); T.basla(s, 34, B); yuru(s, B, adimKm(40)); const y0 = kopya(s.turkiye.yol), top = s.turkiye.top[0];
  assert.equal(T.gec(s, 34, B), false, 'zaten orada'); assert.equal(T.gec(s, 65, B), true); saglam(s);
  let d = T.turDurumu(s, B); assert.equal(d.il, 65); assert.equal(d.bekle, true); assert.equal(d.geri, 34); assert.equal(s.turkiye.varis, null); assert.ok(!s.turkiye.damga[65]); assert.ok(d.ayrim.every((p) => KOMSU[65].includes(p)) && d.ayrim.length >= 2); assert.equal(s.turkiye.top[0], top);
  const g = gunEkle(B, 1); yuru(s, g, adimKm(2)); assert.ok(!s.turkiye.damga[65]); yuru(s, g, adimKm(3.1)); assert.equal(s.turkiye.damga[65], g); assert.equal(s.turkiye.haber.k, '65'); assert.equal(s.turkiye.varis, null, 'geçişte tam ekran yok'); assert.equal(T.turDurumu(s, g).geri, 0);
  assert.ok(s.turkiye.damga[34]); assert.equal(s.turkiye.iz.length, 2); assert.equal(T.gec(s, 34, g), true); assert.ok(Math.abs(s.turkiye.yol.km - y0.km) < E, 'İstanbul kaldığı yerden'); assert.equal(s.turkiye.yol.hedef, y0.hedef); assert.ok(s.turkiye.yarim[65]); saglam(s);
});

test('Yanlış geçiş geri alınır; aynı gün birkaç geçişte adım kaybolmaz; yarım yolun hedefi gezildiyse yenisi seçilir', () => {
  const s = kisi(); T.basla(s, 34, B); yuru(s, B, adimKm(40)); const once = kopya(s.turkiye);
  T.gec(s, 65, B); assert.equal(T.geriAl(s, B), true); assert.deepEqual(s.turkiye, once, 'iz bırakmaz'); assert.equal(T.geriAl(s, B), false);
  T.gec(s, 65, B); yuru(s, B, adimKm(41)); T.gec(s, 7, B); T.gec(s, 61, B); yuru(s, B, adimKm(42)); assert.equal(s.turkiye.iz.length, 2, 'yürünmeyen duraklar iz bırakmaz'); assert.ok(Math.abs(s.turkiye.yol.km - 2) < 0.01, `iki km taşındı: ${s.turkiye.yol.km}`); saglam(s);
  T.gec(s, 34, B); assert.ok(Math.abs(s.turkiye.yol.km - 42) < 0.02); assert.equal(s.turkiye.iz.length, 1); assert.deepEqual(Object.keys(s.turkiye.damga), ['34']); saglam(s);
  // Hedefi başka yoldan gezilmiş yarım yol
  const h = s.turkiye.yol.hedef; T.gec(s, h, B); yuru(s, gunEkle(B, 1), adimKm(5)); assert.ok(s.turkiye.damga[h]); T.gec(s, 34, gunEkle(B, 1)); assert.notEqual(s.turkiye.yol.hedef, h); assert.ok(s.turkiye.yol.hedef); saglam(s);
  // Gezilmiş ile geçiş: yeni damga yok, kalan gezi yerleri sürer
  const r = kisi(); T.basla(r, 34, B); yuru(r, B, adimKm(10)); T.gec(r, 6, B); yuru(r, gunEkle(B, 1), adimKm(12)); const acik = T.sehirDurumu(r, 6).acik; T.gec(r, 34, gunEkle(B, 1)); T.gec(r, 6, gunEkle(B, 1)); assert.equal(r.turkiye.damga[6], gunEkle(B, 1)); assert.equal(T.sehirDurumu(r, 6).acik, acik); saglam(r);
});

test('Geçiş gününde sonradan gelen adım yeni yola yazılır; geçişten hemen sonra silinen adım eksiye düşürmez', () => {
  const s = kisi(); T.basla(s, 34, B); yuru(s, B, 9000); T.gec(s, 65, B); yuru(s, B, 12000); assert.ok(Math.abs(s.turkiye.yol.km - (3000 * 170 * 0.415) / 1e5) < 0.01); yuru(s, B, 2000); saglam(s); assert.ok(s.turkiye.yol.km < 0.01); yuru(s, B, 12000); assert.ok(Math.abs(s.turkiye.yol.km - (3000 * 170 * 0.415) / 1e5) < 0.02); saglam(s);
});

test('Komşusu kalmayan il: her ilde en az iki seçenek, gidilen yol hep kısa kalır', () => {
  const hepsi = Object.keys(IL).map(Number);
  for (const p of hepsi) { const g = new Set([p, ...KOMSU[p]]), l = T.secenekler(p, g); assert.equal(l.length, 2, IL[p].ad); assert.ok(l.every((q) => !g.has(q))); for (const q of l) assert.ok(T.yolKm(p, q) <= 120); }
  const son = new Set(hepsi.filter((p) => p !== 34)); assert.deepEqual(T.secenekler(65, son), [34]); assert.deepEqual(T.secenekler(65, new Set(hepsi)), []);
});

test('81 il: 81 başlangıcın hepsinde biter, kapanış bir kez; yeni turda eski damgalar pasaportta kalır, adım yeniden sayılmaz', () => {
  for (const p of Object.keys(IL)) {
    const s = kisi(); T.basla(s, p, B); let i = 0; while (!s.turkiye.bitti && i < 200) { yuru(s, gunEkle(B, ++i), 100000); }
    assert.ok(s.turkiye.bitti, IL[p].ad); assert.equal(Object.keys(s.turkiye.damga).length, 81); assert.equal(T.gezilenYer(s), Object.values(GEZI_IL).reduce((a, g) => a + g.yerler.length, 0), IL[p].ad); assert.equal(s.turkiye.varis.son, 1); assert.ok(i < 125, String(i));
    s.turkiye.varis = null; yuru(s, gunEkle(B, i + 1), 9000); assert.equal(s.turkiye.varis, null); assert.equal(T.turDurumu(s, gunEkle(B, i + 1)).bitti, true); assert.deepEqual(T.turDurumu(s, gunEkle(B, i + 1)).ayrim, []);
    const g = gunEkle(B, i + 1); assert.equal(T.yenidenBasla(s, 34, g), true); assert.equal(Object.keys(s.turkiye.damga).length, 1); assert.ok(Object.keys(T.damgalar(s)).length > 370); assert.equal(s.turkiye.top[1], 0); yuru(s, g, 10000); assert.equal(s.turkiye.top[1], 1000, 'eski turda sayılan 9.000 adım yeniden sayılmaz'); saglam(s);
  }
});

test('Eski sürümün kaydı ve bozuk kayıt: hata vermez, yalnız tur sıfırlanır ya da onarılır, öteki veriler aynı kalır', () => {
  const eski = { bas: '2026-12-20', yollar: [{ id: 'agri', km: 0, t: '2026-12-20' }], damga: { 24: '2026-12-20' }, bekleyen: ['24'], gezi: { karanlikkanyon: '2026-12-22' }, bekleyenGezi: ['karanlikkanyon'] };
  const s = kisi({ turkiye: eski, oruc: { plan: 16 } }); s.gunler[B] = { su: 900, adim: 7000 }; const once = kopya(s);
  assert.equal(T.turDurumu(s, B), null); assert.equal(T.degisti(s, B), true); assert.equal(T.isle(s, B), false); assert.equal(s.turkiye, undefined); delete once.turkiye; assert.deepEqual(s, once); T.basla(s, 34, B); saglam(s);
  for (const x of [null, 5, 'x', [], {}, { v: 2 }, { v: 2, yol: {} }, { v: 2, yol: { il: 999 } }, { v: 3, yol: { il: 34 } }]) { const q = kisi({ turkiye: x }); assert.equal(T.turDurumu(q, B), null); T.isle(q, B); assert.equal(q.turkiye, undefined, JSON.stringify(x)); }
  // Sağlam bir turun her alanı tek tek bozulur
  const iyi = kisi(); T.basla(iyi, 34, B); for (let i = 1; i < 30; i++) yuru(iyi, gunEkle(B, i), 9000); T.gec(iyi, 65, gunEkle(B, 29)); yuru(iyi, gunEkle(B, 30), 9000);
  for (const k of Object.keys(iyi.turkiye).filter((x) => x !== 'v')) for (const x of [undefined, null, 'x', -3, [], {}, NaN]) {
    const q = kopya(iyi); q.turkiye[k] = x; T.onar(q, gunEkle(B, 30)); T.isle(q, gunEkle(B, 31)); if (!q.turkiye) continue; const y = q.turkiye.yol; assert.ok(IL[y.il] && Number.isFinite(y.km) && y.uz >= 0, `${k}=${x}`); const d = T.turDurumu(q, gunEkle(B, 31)); assert.ok(d.yol.duraklar.length, k); yuru(q, gunEkle(B, 32), 20000); T.gec(q, 7, gunEkle(B, 32)); T.geriAl(q, gunEkle(B, 32));
    if (k !== 'damga') assert.ok(q.turkiye.damga[34], `${k}: damgalar durur`);
  }
  const ayni = kopya(iyi.turkiye); T.onar(iyi, B); assert.deepEqual(kopya(iyi.turkiye), ayni, 'sağlam kayda dokunulmaz');
});

test('Yazarken kapanan uygulama ve yedekten dönüş: aynı kayıt yeniden işlenince sonuç aynıdır', () => {
  const s = kisi(); T.basla(s, 34, B); for (let i = 1; i < 20; i++) yuru(s, gunEkle(B, i), 8000);
  const yedek = kopya(s); for (let i = 20; i < 40; i++) yuru(s, gunEkle(B, i), 8000);
  for (let i = 20; i < 40; i++) yedek.gunler[gunEkle(B, i)] = { adim: 8000 }; T.isle(yedek, gunEkle(B, 39)); // yedekten dönen telefon aradaki günleri saatten yeniden alır
  assert.deepEqual(yedek.turkiye.damga, s.turkiye.damga); assert.ok(Math.abs(yedek.turkiye.yol.km - s.turkiye.yol.km) < 0.01); const a = JSON.stringify(s.turkiye); T.isle(s, gunEkle(B, 39)); T.isle(s, gunEkle(B, 39)); assert.equal(JSON.stringify(s.turkiye), a);
});

test('Damga haberi: bugün ve dün görünür, sonra kendiliğinden kalkar', () => {
  const s = kisi(); T.basla(s, 24, B); yuru(s, B, 6000); assert.ok(T.turDurumu(s, B).haber); assert.ok(T.turDurumu(s, gunEkle(B, 1)).haber); assert.equal(T.turDurumu(s, gunEkle(B, 2)).haber, null);
});

// ---------- Uzun benzetim: uygulamanın kendi hesabıyla, her başlangıçtan, farklı yürüyüşlerle
const rast = (t) => () => { t |= 0; t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
const orta = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
test('Benzetim: az, orta ve çok yürüyen; il arası süre, tam ekran sayısı ve sağlamlık', () => {
  const cikti = {};
  for (const [ad, ort, en, cok] of [['az', 3000, 30, 55], ['orta', 7000, 13, 24], ['cok', 12000, 7, 14]]) {
    const ara = [], ilk = [], ekran = [];
    for (const p of Object.keys(IL)) {
      const r = rast(+p * 97 + ort), s = kisi(); T.basla(s, p, B); let n = 0, son = 0, iller = 1;
      for (let i = 1; i <= 365; i++) {
        const t = gunEkle(B, i); s.gunler[t] = { adim: r() < 0.06 ? 0 : Math.round(ort * (0.4 + 1.3 * r())) };
        if (r() < 0.25) continue; // o gün uygulama açılmadı
        if (i > 1 && r() < 0.05) s.gunler[gunEkle(t, -1)].adim += 700; // dünün verisi geç geldi
        T.isle(s, t); if (s.turkiye.varis) { n++; s.turkiye.varis = null; } const m = Object.keys(s.turkiye.damga).length; if (m > iller) { if (iller === 1) ilk.push(i); ara.push((i - son) / (m - iller)); son = i; iller = m; }
        if (r() < 0.1) { const a = T.ayrim(s.turkiye); if (a.length) T.yonSec(s, a[Math.floor(r() * a.length)], t); }
      }
      saglam(s, `${ad} ${IL[p].ad}`); ekran.push(n);
    }
    cikti[ad] = { ilArasi: orta(ara), ilkIl: orta(ilk), yildaTamEkran: orta(ekran) };
    assert.ok(orta(ara) >= en && orta(ara) <= cok, `${ad} ${JSON.stringify(cikti[ad])}`); assert.ok(Math.max(...ekran) < 60);
  }
  console.log(JSON.stringify(cikti));
});

test('Rastgele kullanım: 300 kişi, karışık geçiş, geri alma, silme, saat oynatma; kayıt hiç bozulmaz, adım ne kaybolur ne çoğalır', () => {
  for (let n = 0; n < 300; n++) {
    const r = rast(n + 5), s = kisi(), iller = Object.keys(IL); T.basla(s, iller[Math.floor(r() * 81)], B); let bugun = B;
    for (let i = 0; i < 120; i++) {
      const z = r(), rasgeleIl = iller[Math.floor(r() * 81)];
      if (z < 0.55) { bugun = gunEkle(bugun, 1); s.gunler[bugun] = { adim: Math.round(r() * 25000) }; T.isle(s, bugun); }
      else if (z < 0.65) T.gec(s, rasgeleIl, bugun); else if (z < 0.7) T.geriAl(s, bugun); else if (z < 0.8) { const a = T.ayrim(s.turkiye); if (a.length) T.yonSec(s, a[Math.floor(r() * a.length)], bugun); }
      else if (z < 0.9) { const g = gunEkle(bugun, -Math.floor(r() * 5)); if (s.gunler[g]) { s.gunler[g].adim = Math.round(r() * 25000); T.isle(s, bugun); } }
      else if (z < 0.95) Object.assign(s, kopya(s)); else { const o = JSON.stringify(s.turkiye); T.onar(s, bugun); assert.equal(JSON.stringify(s.turkiye), o, `onarım sağlam kaydı değiştirdi (${n})`); }
      saglam(s, `${n}/${i}`);
    }
    const gercek = Object.entries(s.gunler).filter(([t]) => t >= B).reduce((a, [, g]) => a + g.adim, 0); assert.ok(s.turkiye.top[1] >= gercek - 130, `${n}: ${s.turkiye.top[1]} < ${gercek}`); // yalnız varışta harcanmış adım geri alınmaz: sayılan, gerçekten az olamaz
  }
});
test('Damgaları sıfırlama: yalnız bitirene açık; süren tur, tabelalar ve adımlar kalır; bir sonraki bitişe kadar gizli; yedekten dönünce eski damgalar gelir', () => {
  const s = kisi({ gunler: { '2026-12-10': { adim: 9000 } } }); T.basla(s, 34, '2026-12-10'); assert.equal(T.sifirlanabilir(s), false); assert.equal(T.damgaSifirla(s), false);
  for (const p of Object.keys(IL)) s.turkiye.damga[p] = '2026-12-10'; s.turkiye.yol = { il: 35, hedef: 0, uz: 0, km: 0, yer: [], t: '2026-12-10' }; s.turkiye.iz = [[34, 35]]; s.turkiye.bitti = '2026-12-10';
  assert.ok(T.sifirlanabilir(s)); assert.ok(T.yenidenBasla(s, 49, '2026-12-11')); assert.equal(T.turDurumu(s, '2026-12-11').tur, 2); assert.equal(T.gecilenIller(s).size, 1, 'tabelalar sıfırlandı'); assert.deepEqual(T.yeniTabela(s.turkiye), [49]);
  assert.equal(Object.keys(T.damgalar(s)).length > 80, true, 'damgalar kaldı'); s.gunler['2026-12-12'] = { adim: 20000 }; T.isle(s, '2026-12-12'); T.goruldu(s); assert.deepEqual(T.yeniTabela(s.turkiye), []);
  const yedek = JSON.parse(JSON.stringify(s)), yol = JSON.stringify([s.turkiye.yol, s.turkiye.iz, s.turkiye.damga, s.turkiye.cakilan, s.turkiye.top, s.gunler]);
  assert.ok(T.damgaSifirla(s)); assert.deepEqual(T.damgalar(s), {}); assert.equal(JSON.stringify([s.turkiye.yol, s.turkiye.iz, s.turkiye.damga, s.turkiye.cakilan, s.turkiye.top, s.gunler]), yol); assert.equal(T.sifirlanabilir(s), false);
  assert.equal(T.onar(s, '2026-12-12'), false, 'kayıt sağlam'); s.gunler['2026-12-13'] = { adim: 90000 }; T.isle(s, '2026-12-13'); assert.ok(Object.keys(T.damgalar(s)).length > 0, 'sonraki yerler boş pasaporta basılır'); assert.equal(T.sifirlanabilir(s), false);
  assert.ok(Object.keys(T.damgalar(yedek)).length > 80); assert.ok(T.sifirlanabilir(yedek));
});
test('Son görülen yer: ilerleyince eski yer döner, geçişten ve geri düşen adımdan sonra yürüyüş istenmez; bozuk alanlar onarılır', () => {
  const b = '2026-12-10', s = kisi({ gunler: { [b]: { adim: 3000 } } }); T.basla(s, 24, b); assert.equal(T.gorulenKm(s.turkiye, T.turDurumu(s, b)), null, 'ilk açılış'); T.goruldu(s); const once = T.turDurumu(s, b).km;
  s.gunler[b].adim = 9000; T.isle(s, b); assert.ok(Math.abs(T.gorulenKm(s.turkiye, T.turDurumu(s, b)) - once) < 1e-9); T.goruldu(s); s.gunler[b].adim = 5000; T.isle(s, b); assert.equal(T.gorulenKm(s.turkiye, T.turDurumu(s, b)), null);
  T.gec(s, 65, b); assert.equal(T.gorulenKm(s.turkiye, T.turDurumu(s, b)), null);
  s.turkiye.cakilan = 'x'; s.turkiye.gorulen = { il: 999 }; s.turkiye.silinen = [5, 'yok']; s.turkiye.eski = 'bozuk'; assert.ok(T.onar(s, b)); assert.deepEqual(s.turkiye.cakilan, []); assert.equal(s.turkiye.gorulen, undefined); assert.equal(s.turkiye.silinen, undefined); assert.deepEqual(Object.keys(T.damgalar(s)).includes('24'), true);
});
test('Günün sözü: adım yokken çağrı, günden güne değişir; adım varken ve tur bitince susar', async () => {
  const { turSozu, BOS_SOZ } = await import('../js/turkiyeSoz.js'), { DAVET } = await import('../js/turkiyeDavet.js'), { IL } = await import('../js/turkiyeIller.js'), d = { hedef: 13, kalanAdim: 2000, gunlukAdim: 7000, bugunAdim: 3000, bitti: false };
  assert.deepEqual(Object.keys(DAVET).sort(), Object.keys(IL).sort()); assert.equal(new Set(Object.values(DAVET)).size, 81);
  for (const [p, x] of Object.entries(DAVET)) { assert.doesNotMatch(x, /\d|adım/, `${p}: görev gibi sayı yok`); assert.ok(x.length <= 98, `${p}: ${x.length}`); }
  assert.deepEqual(turSozu(d), { tur: 'yakin', bas: DAVET[13], alt: "Bitlis'e az kaldı", dugmeler: [] });
  assert.equal(turSozu({ ...d, kalanAdim: 40000 }), null); assert.equal(turSozu({ ...d, kalanAdim: 14000, gunlukAdim: 7000 }), null);
  const bos = { ...d, kalanAdim: 40000, bugunAdim: 0 }, s = new Set(); for (let g = 0; g < 10; g++) s.add(turSozu(bos, { gunNo: g }).bas); assert.equal(s.size, BOS_SOZ.length, 'sözler dönüşür');
  assert.deepEqual(turSozu(bos, { kaynak: 'bagli' }).dugmeler.map((x) => x[0]), ['getir', 'yaz']); assert.deepEqual(turSozu(bos, { kaynak: 'baglanir' }).dugmeler.map((x) => x[0]), ['bagla', 'yaz']); assert.deepEqual(turSozu(bos).dugmeler.map((x) => x[0]), ['yaz']);
  assert.equal(turSozu({ ...d, bitti: true }), null); assert.equal(turSozu({ ...d, hedef: 0 }), null); assert.equal(turSozu(null), null);
});

test('Sürpriz bitmeden ele verilmez: tanıtım, gizli rozet ve tur ekranı ne beklediğini söylemez', async () => {
  const { YAZI } = await import('../js/turkiyeTanitim.js'), { SOZ } = await import('../js/turkiyeKutlama.js'), oku = (d) => readFileSync(new URL(`../js/${d}.js`, import.meta.url), 'utf8');
  assert.equal(YAZI.length, 4); assert.doesNotMatch(JSON.stringify(YAZI), /madalya|rozet|kutlama|uçak|havai|Dünya|ödül/i);
  assert.doesNotMatch(oku('turkiyeTanitim'), /aria-label="[^"]*(madalya|kutlama|ödül)/i);
  const gizli = oku('rozet').match(/const GIZLI = '([^\n]*)'/)[1]; assert.doesNotMatch(gizli, /81|Türkiye|tur-81|madalya|il\b/);
  assert.equal(SOZ.final[0], "Çok yakında Dünya'ya açılıyoruz.");
});
