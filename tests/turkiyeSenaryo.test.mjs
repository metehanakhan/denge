// Türkiye turu, akla gelmeyen durumlar: uygulamanın kendi deposu (store.js), aynası, dosya yedeği, adım kaynakları, rozetleri ve Mebran'ıyla.
// Turun saf hesabı tests/turkiyeTur.test.mjs'te; burada uçtan uca kayıt sınanır.
import test from 'node:test';
import assert from 'node:assert/strict';
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.dispatchEvent ??= () => {}; globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { dataset: {} } };
const { store, anahtar, gunEkle, aynaAyarla } = await import('../js/store.js');
const T = await import('../js/turkiyeTur.js'), R = await import('../js/rozet.js');
const { IL } = await import('../js/turkiyeIller.js'), { GEZI_YER } = await import('../js/turkiyeGeziYer.js');
const { hcBirlestir, hcAdimKullan } = await import('../js/saglikbag.js'), { telBirlestir } = await import('../js/telefonAdim.js');
const { gezginCinsi } = await import('../js/turkiyeGezgin.js'), { otoYedek } = await import('../js/otoYedek.js'), { sifrele, coz } = await import('../js/yedekSifre.js');

const B = anahtar(), g = (n) => gunEkle(B, n), kopya = (x) => JSON.parse(JSON.stringify(x));
const PROFIL = { ad: 'Deneme', kurulum: true, cinsiyet: 'k', yas: 30, boy: 170, kilo: 80, hedefKilo: 70, saglik: {} };
const yukle = (ek = {}) => { store.iceAktar(JSON.stringify({ v: 3, profil: PROFIL, gunler: {}, tarti: [{ t: B, kg: 80 }], ...ek })); return store.get(); };
/** Uygulamanın açılışta ve tur ekranında yaptığı iş (turkiyeEkran.js islet) */
const islet = (bugun) => { if (T.degisti(store.get(), bugun)) store.sessiz((s) => { T.isle(s, bugun); }); return store.get(); };
const adim = (t, n) => store.sessiz((s) => { (s.gunler[t] ??= { su: 0 }).adim = n; });
const yedekle = () => store.disaAktar(), don = (m) => { store.iceAktar(m); return store.get(); };
/** 81 ili bitirir; döner: biten günün sırası */
function bitir(bas = 34) { yukle(); store.sessiz((s) => { T.basla(s, bas, B); }); let i = 0; while (!store.get().turkiye.bitti && i < 200) { adim(g(++i), 90000); islet(g(i)); } assert.ok(store.get().turkiye.bitti); return i; }
const vitrin = () => { let ic = ''; const d = globalThis.document; const once = d.querySelector; try { ic = R.rozetRafi({ son: 3 }); } finally { d.querySelector = once; } return ic; };

test('Uzun ara: 90 gün sonra açılınca iller kendi günleriyle damgalanır, tek ekran bekler, ikinci açılışta hiçbir şey olmaz', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 49, B); }); for (let i = 1; i <= 90; i++) adim(g(i), 8000);
  const s = islet(g(90)), n = Object.keys(s.turkiye.damga).length; assert.ok(n >= 6, String(n)); assert.equal(s.turkiye.varis.k, s.turkiye.yol.il); assert.ok(s.turkiye.varis.ara.length <= 6); assert.ok(s.turkiye.yeni.length <= 5);
  store.sessiz((q) => { q.turkiye.varis = null; }); const once = JSON.stringify(s.turkiye); islet(g(90)); assert.equal(JSON.stringify(store.get().turkiye), once); assert.equal(T.degisti(store.get(), g(91)), false);
});

test('Hiç başlamayan, seçimi yarıda bırakan: adım birikir, tur kendiliğinden başlamaz, hiçbir ekran bozulmaz', () => {
  const s = yukle(); for (let i = 0; i <= 40; i++) adim(g(i), 9000); islet(g(40)); assert.equal(s.turkiye, undefined); assert.equal(T.turDurumu(s, g(40)), null); assert.deepEqual(T.damgalar(s), {}); assert.equal(T.bitisOzeti(s), null); assert.equal(T.sifirlanabilir(s), false);
  store.sessiz((q) => { T.basla(q, 34, g(40)); }); assert.equal(s.turkiye.top[1], 9000, 'yalnız başladığı günün adımı');
  // Yol ayrımı hiç açılmaz ya da kapatılır: yol ilk seçenekle sürer; sonradan seçilebilir
  const ilk = s.turkiye.yol.hedef, d = T.turDurumu(s, g(40)); assert.equal(d.secildi, false); assert.equal(ilk, d.ayrim[0]); store.sessiz((q) => { T.yonSec(q, d.ayrim[1], g(40)); }); assert.equal(s.turkiye.yol.hedef, d.ayrim[1]);
});

test('Yanlış il: geçiş geri alınınca kayıt eskisiyle birebir aynı, yedekten dönünce de geri alınabilir', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); adim(g(1), 12000); islet(g(1)); const once = kopya(store.get().turkiye);
  store.sessiz((s) => { T.gec(s, 65, g(1)); }); don(yedekle()); store.sessiz((s) => { assert.ok(T.geriAl(s, g(1))); }); assert.deepEqual(kopya(store.get().turkiye), once);
});

test('İki kaynak: saat, telefon ve elle giriş aynı günde toplanmaz; geç gelen ve düzeltilen gün iki kez sayılmaz', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 24, B); }); const d = g(1), [y, a, gu] = d.split('-').map(Number), saat = (h) => new Date(y, a - 1, gu, h).getTime();
  const tel = (l) => store.sessiz((s) => { telBirlestir(s, l.map(([h, n]) => ({ bas: saat(h), adim: n }))); }), hc = (n) => store.sessiz((s) => { hcBirlestir(s, [{ t: d, deger: n }], []); });
  tel([[9, 2000], [14, 1500]]); islet(d); assert.equal(store.get().turkiye.top[1], 3500);
  hc(5200); islet(d); assert.equal(store.get().turkiye.top[1], 5200, 'saat telefonun yerine geçer'); tel([[9, 2000], [14, 1500], [18, 4000]]); islet(d); assert.equal(store.get().turkiye.top[1], 5200, 'telefon saatin üstüne yazmaz');
  hc(4800); islet(d); hc(6100); islet(d); assert.ok(Math.abs(store.get().turkiye.top[1] - 6100) <= 1, 'azalıp artan saat verisi');
  store.sessiz((s) => { Object.assign(s.gunler[d], { adim: 9000, adimKaynak: 'elle' }); }); islet(d); hc(7000); islet(d); assert.ok(Math.abs(store.get().turkiye.top[1] - 9000) <= 1, 'elle giriş geçerli');
  store.sessiz((s) => { hcAdimKullan(s, d); }); islet(d); assert.ok(Math.abs(store.get().turkiye.top[1] - 7000) <= 1); store.sessiz((s) => { delete s.gunler[d]; }); islet(d); assert.ok(store.get().turkiye.yol.km >= 0);
  adim(d, 7000); islet(d); assert.ok(Math.abs(store.get().turkiye.top[1] - 7000) <= 1, 'silinip yeniden gelen gün'); const once = store.get().turkiye.top[1]; adim(g(-3), 20000); islet(g(2)); assert.equal(store.get().turkiye.top[1], once, 'turdan önceki gün sonradan girilse de sayılmaz');
});

test('Aşırı ve anlamsız adım: günde en çok 100 bin sayılır, eksi ya da yazı sayılmaz', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); adim(B, 9e9); islet(B); assert.equal(store.get().turkiye.top[1], 100000);
  for (const x of [-1, NaN, 'çok', null, {}, []]) { yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); adim(B, x); islet(B); assert.equal(store.get().turkiye.top[1], 0, String(x)); }
});

test('Saat ileriyken başlanan tur: saat düzelince adımlar yeniden sayılır; süren turda geçici saat değişimi adım kazandırmaz', () => {
  yukle(); const ileri = g(400); store.sessiz((s) => { T.basla(s, 34, ileri); }); adim(ileri, 3000); islet(ileri); assert.equal(store.get().turkiye.top[1], 3000);
  adim(B, 5000); islet(B); assert.equal(store.get().turkiye.top[1], 8000, 'saat düzeldi'); adim(g(1), 6000); islet(g(1)); assert.equal(store.get().turkiye.top[1], 14000); assert.ok(store.get().turkiye.damga[34]);
  // Batıya uçuş: takvim bir gün geri gider, sonra ilerler
  yukle(); store.sessiz((s) => { T.basla(s, 34, g(1)); }); adim(g(1), 1000); islet(g(1)); adim(B, 8000); islet(B); assert.equal(store.get().turkiye.top[1], 1000, 'tura başlamadan önceki gün'); adim(g(1), 4000); islet(g(1)); assert.equal(store.get().turkiye.top[1], 4000);
  // Süren turda saat bir ay geri
  for (let i = 2; i < 6; i++) { adim(g(i), 2000); islet(g(i)); } const t = store.get().turkiye.top[1]; adim(g(-30), 9000); islet(g(-30)); assert.equal(store.get().turkiye.top[1], t); islet(g(6)); assert.equal(store.get().turkiye.top[1], t); assert.equal(store.get().turkiye.t0, g(1));
});

test('Gece yarısı: 23.59 ve 00.01 iki ayrı gün; yaz ve kış saatinde gün atlanmaz, bütün saat dilimlerinde aynı', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, '2027-03-13'); });
  for (const [t, n] of [['2027-03-13', 3000], ['2027-03-14', 3000], ['2027-03-28', 3000], ['2027-03-29', 3000], ['2027-10-31', 3000], ['2027-11-01', 3000], ['2027-11-07', 3000]]) { adim(t, n); islet(t); }
  assert.equal(store.get().turkiye.top[1], 21000); assert.equal(Object.keys(store.get().turkiye.gun).length, 7);
});

test('Yedek: dosyadan, paroladan ve otomatik yedekten dönünce tur aynı; aradaki adımlar yeniden gelince aynı yere varılır', async () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); for (let i = 1; i < 15; i++) { adim(g(i), 9000); islet(g(i)); } const once = kopya(store.get().turkiye), dosya = yedekle();
  for (let i = 15; i < 30; i++) { adim(g(i), 9000); islet(g(i)); } const sonra = kopya(store.get().turkiye);
  assert.deepEqual(kopya(don(dosya).turkiye), once); for (let i = 15; i < 30; i++) adim(g(i), 9000); islet(g(29)); assert.deepEqual(store.get().turkiye.damga, sonra.damga); assert.ok(Math.abs(store.get().turkiye.yol.km - sonra.yol.km) < 0.01);
  assert.deepEqual(kopya(don(await coz(await sifrele(dosya, 'parola-123'), 'parola-123')).turkiye), once);
  const yazilan = []; assert.equal(await otoYedek({ zorla: true, fs: { writeFile: async (x) => { yazilan.push(x.data); }, readdir: async () => ({ files: [] }), deleteFile: async () => {} } }), 'tamam'); assert.deepEqual(kopya(don(yazilan[0]).turkiye), once);
});

test('Yeni telefon ve silinen depo: ayna kaydından dönünce tur kaldığı yerden sürer', async () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); adim(g(1), 30000); islet(g(1)); const once = kopya(store.get().turkiye), json = JSON.stringify(store.get());
  for (const ham of [null, json.slice(0, json.length >> 1)]) { // depo boş ya da yazarken kapandığı için yarım
    for (const k of Object.keys(depo)) delete depo[k]; if (ham) depo['denge.v1'] = ham;
    const w = console.warn; console.warn = () => {}; const m = await import(`../js/store.js?senaryo=${ham ? 'yarim' : 'bos'}`); console.warn = w; m.aynaAyarla({ oku: async () => ({ json, zaman: 1 }), yaz: async () => {}, sil: async () => {} });
    assert.equal(await m.aynadanKurtar(), true); assert.deepEqual(kopya(m.store.get().turkiye), once);
  }
  aynaAyarla(null);
});

test('Bozuk kayıt: açılışta kendiliğinden onarılır, ekranı kapatmaz; bozulmayan alanlar ve öteki veriler kalır', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); for (let i = 1; i < 25; i++) { adim(g(i), 9000); islet(g(i)); } const iyi = JSON.parse(yedekle()).veri;
  for (const k of Object.keys(iyi.turkiye)) for (const x of [null, 'x', -3, [], {}]) {
    const v = kopya(iyi); v.turkiye[k] = x; don(JSON.stringify(v)); adim(g(25), 9000); const s = islet(g(25)); assert.equal(s.tarti.length, 1); if (!s.turkiye) { assert.ok(['v', 'yol'].includes(k), k); continue; }
    const d = T.turDurumu(s, g(25)); assert.ok(IL[d.il] && Number.isFinite(d.kalan), k); assert.equal(d.bitti, false, `${k}: bitmemiş tur bitmiş sayılmaz`); T.damgalar(s); T.yeniTabela(s.turkiye); assert.equal(T.bitisOzeti(s), null); assert.ok(!R.rozetDurumu().some((r) => r.gizem), `${k}: madalya kazanılmış görünmez`);
  }
});

test('1.20.3 kaydı: hata vermez, yalnız tur yeniden seçilir; öteki veriler aynı kalır', () => {
  const eski = { bas: '2026-12-20', yollar: [{ id: 'agri', km: 12, t: '2026-12-20' }], damga: { 24: '2026-12-20' }, bekleyen: ['24'], gezi: { karanlikkanyon: '2026-12-22' }, bekleyenGezi: [] };
  yukle({ turkiye: eski, gunler: { [B]: { su: 750, adim: 6000 } } }); const s = islet(B); assert.equal(s.turkiye, undefined); assert.equal(s.gunler[B].su, 750); assert.equal(s.gunler[B].adim, 6000); assert.ok(!R.rozetDurumu().some((r) => r.gizem)); store.sessiz((q) => { T.basla(q, 49, B); }); assert.equal(s.turkiye.top[1], 6000);
});

test('Boy ve cinsiyet: değişince ya da eksikken yürünen yol oynamaz, gezgin hep vardır', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); adim(B, 10000); islet(B); const km = store.get().turkiye.yol.km;
  store.guncelle((s) => { s.profil.boy = 190; s.profil.cinsiyet = 'e'; }); islet(B); assert.equal(store.get().turkiye.yol.km, km); assert.equal(gezginCinsi(store.get()), 'e');
  for (const x of [undefined, null, 0, 'uzun', 999]) { store.guncelle((s) => { s.profil.boy = x; delete s.profil.cinsiyet; }); const d = T.turDurumu(islet(B), B); assert.ok(d.kalanAdim > 0 && Number.isFinite(d.kalanAdim), String(x)); assert.ok(['k', 'e'].includes(gezginCinsi(store.get()))); }
});

test('Madalya bitmeden hiçbir yerde görünmez: rozet listesi, raf, Mebran', async () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); for (let i = 1; i < 40; i++) { adim(g(i), 9000); islet(g(i)); }
  assert.ok(R.rozetDurumu().every((r) => r.id !== 'tur-81')); assert.ok(!R.rozetKontrol().some((r) => r.id === 'tur-81')); assert.equal(store.get().rozetler?.['tur-81'], undefined); assert.doesNotMatch(vitrin(), /tur-81|81 il/);
  const { kutlamaAdaylari } = await import('../js/mebraAnlar.js'); assert.ok(!kutlamaAdaylari(store.get(), g(39)).some((x) => x.id === 'tur-81'));
  const { readFileSync } = await import('node:fs'), ks = readFileSync(new URL('../js/rozet.js', import.meta.url), 'utf8').match(/const GIZLI = '([^']+)'/)[1]; assert.doesNotMatch(ks, /81|Türkiye|tur\b|madalya/i, 'soru işaretli yer bir şey ele vermez');
});

test('81 il bitince: rakamlar o günde donar, kapanış bir kez; yeni tur, damga sıfırlama, onarım ve yedekten sonra madalya ve rakamlar durur', () => {
  const n = bitir(), s0 = store.get(), o = kopya(T.bitisOzeti(s0)); assert.equal(s0.turkiye.varis.son, 1); assert.equal(o[2], n + 1); assert.equal(o[3], 81 + Object.keys(GEZI_YER).length); assert.equal(o[4], g(n));
  const yeni = R.rozetKontrol().map((r) => r.id); assert.ok(yeni.includes('tur-81')); assert.ok(!R.rozetKontrol().length, 'bir kez'); const tarih = s0.rozetler['tur-81'], var_ = (not) => { assert.equal(store.get().rozetler['tur-81'], tarih, not); assert.ok(R.rozetDurumu().some((r) => r.id === 'tur-81' && r.kazanildi), not); };
  store.sessiz((s) => { s.turkiye.varis = null; }); adim(g(n + 1), 20000); adim(g(n + 2), 20000); islet(g(n + 2)); assert.deepEqual(T.bitisOzeti(store.get()), o, 'sonraki adımlar bitişin rakamını değiştirmez'); assert.equal(store.get().turkiye.varis, null);
  const tam = yedekle();
  // Onayda vazgeçmek: hiçbir şey çağrılmaz, kayıt aynı kalır. Sıfırlama bitmiş turda
  assert.ok(T.sifirlanabilir(store.get())); store.sessiz((s) => { assert.ok(T.damgaSifirla(s)); }); assert.deepEqual(T.damgalar(store.get()), {}); var_('sıfırlama'); assert.deepEqual(T.bitisOzeti(store.get()), o); don(yedekle()); islet(g(n + 2)); assert.deepEqual(T.bitisOzeti(store.get()), o); assert.equal(T.turDurumu(store.get(), g(n + 2)).bitti, true);
  // Sıfırlamadan önceki yedekten dönüş: damgalar geri gelir
  don(tam); assert.ok(Object.keys(T.damgalar(store.get())).length > 370); assert.ok(T.sifirlanabilir(store.get())); var_('yedek');
  // Damgaları silmeden yeni tur, turun ortasında sıfırlama
  store.sessiz((s) => { assert.ok(T.yenidenBasla(s, 6, g(n + 3))); }); assert.ok(Object.keys(T.damgalar(store.get())).length > 370); assert.deepEqual(T.bitisOzeti(store.get()), o); var_('yeni tur'); for (let i = 3; i < 10; i++) { adim(g(n + i), 30000); islet(g(n + i)); }
  const yol = JSON.stringify([store.get().turkiye.yol, store.get().turkiye.iz, store.get().turkiye.top]); store.sessiz((s) => { assert.ok(T.damgaSifirla(s)); }); assert.equal(JSON.stringify([store.get().turkiye.yol, store.get().turkiye.iz, store.get().turkiye.top]), yol, 'süren tur aynı'); assert.deepEqual(T.bitisOzeti(store.get()), o); var_('tur ortasında sıfırlama');
  don(yedekle()); islet(g(n + 10)); assert.deepEqual(T.bitisOzeti(store.get()), o); assert.equal(T.bitisSayisi(T.tur(store.get())), 1); var_('son yedek');
  // İkinci bitiş
  let i = n + 10; while (!store.get().turkiye.bitti && i < n + 250) { adim(g(++i), 90000); islet(g(i)); } assert.equal(T.bitisSayisi(T.tur(store.get())), 2); assert.equal(T.bitisOzeti(store.get())[4], g(i)); var_('ikinci bitiş'); assert.ok(T.sifirlanabilir(store.get()));
});

test('81 ili ülkenin içinde atlayarak bitirmek de biter; madalyanın yer sayısı gerçekte gezilen kadardır', () => {
  yukle(); store.sessiz((s) => { T.basla(s, 34, B); }); const iller = Object.keys(IL).map(Number); let i = 0;
  for (const p of iller.filter((x) => x !== 34)) { i++; store.sessiz((s) => { T.gec(s, p, g(i)); }); adim(g(i), 6000); islet(g(i)); }
  assert.equal(Object.keys(store.get().turkiye.damga).length, 81); while (!store.get().turkiye.bitti && i < 140) { adim(g(++i), 60000); islet(g(i)); } const o = T.bitisOzeti(store.get()); assert.ok(o, 'bitti'); assert.ok(o[3] >= 81 && o[3] < 81 + Object.keys(GEZI_YER).length); assert.equal(store.get().turkiye.varis.son, 1);
  // Bittikten sonra kalan yerler için başka ile geçilebilir; kapanış yeniden açılmaz, rakam değişmez
  store.sessiz((s) => { s.turkiye.varis = null; T.gec(s, 6, g(i)); }); adim(g(i + 1), 40000); islet(g(i + 1)); assert.equal(store.get().turkiye.varis, null); assert.deepEqual(T.bitisOzeti(store.get()), o); assert.equal(T.turDurumu(store.get(), g(i + 1)).bitti, true);
});
