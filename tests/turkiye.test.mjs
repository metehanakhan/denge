// Adımlarınla Türkiye turu: yollar, sayaç, varış, damga ve yeni yol (js/turkiyeRota.js); veri ve pasaport bütünlüğü.
import test from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const { IL, BOLGELER, nokta } = await import('../js/turkiyeIller.js');
const R = await import('../js/turkiyeRota.js');
const { sahne, damga } = await import('../js/turkiyeCizim.js');
const { store } = await import('../js/store.js');

const PROFIL = { boy: 180, kilo: 90 };
const kmAdim = (km) => Math.ceil((km * 100000) / (180 * 0.415)); // calc.js adimKm'nin tersi
const durum = (gunler) => ({ profil: PROFIL, gunler: Object.fromEntries(Object.entries(gunler).map(([t, adim]) => [t, { adim }])) });

test('Türkiye turu: 81 il, yedi bölge; her il en az bir yolda, her merkez kendi sınırının içinde', () => {
  assert.equal(Object.keys(IL).length, 81);
  assert.deepEqual(BOLGELER.map((b) => b.iller.length), [11, 18, 13, 8, 8, 14, 9]);
  const yolda = new Set(R.YOLLAR.flatMap((y) => y.d));
  assert.deepEqual(Object.keys(IL).filter((p) => !yolda.has(+p)), []);
  for (const i of Object.values(IL)) {
    const halka = []; let x = 0, y = 0;
    for (const [, c, l] of i.d.matchAll(/([Mlz])([^Mlz]*)/g)) { const n = l.match(/-?\d+/g)?.map(Number) || []; for (let k = 0; k < n.length; k += 2) { if (c === 'M') { x = n[k]; y = n[k + 1]; halka.push([]); } else { x += n[k]; y += n[k + 1]; } halka.at(-1).push([x, y]); } }
    let ic = false, yakin = 1e9;
    for (const h of halka) h.forEach((a, k) => { const b = h.at(k - 1); yakin = Math.min(yakin, Math.hypot(a[0] - i.x, a[1] - i.y)); if ((a[1] > i.y) !== (b[1] > i.y) && i.x < ((b[0] - a[0]) * (i.y - a[1])) / (b[1] - a[1]) + a[0]) ic = !ic; });
    assert.ok(ic || yakin < 12, `${i.ad} merkezi sınırının dışında`); // Mersin ve Sinop kıyıda
    const [nx, ny] = nokta(i.boylam, i.enlem); assert.ok(Math.hypot(nx - i.x, ny - i.y) < 6, i.ad);
  }
});
test('Türkiye turu: mesafe kuş uçuşu, bilinen aralıklarla tutarlı ve artan', () => {
  assert.ok(Math.abs(R.kusUcusu(IL[34], IL[6]) - 350) < 8, 'İstanbul-Ankara');
  for (const y of R.YOLLAR) { assert.equal(y.duraklar[0].km, 0); y.duraklar.forEach((d, i) => i && assert.ok(d.km > y.duraklar[i - 1].km, y.id)); assert.equal(y.km, y.duraklar.at(-1).km); }
});
test('Türkiye turu: yola çıkınca başlangıç ili damgalanır; adım arttıkça ilerler, adım geri alınsa da damga kalır', () => {
  const s = durum({ '2026-12-01': 9000, '2026-12-10': 0 });
  assert.equal(R.turDurumu(s, '2026-12-10'), null);
  assert.deepEqual(R.yolaCik(s, 'kapadokya', '2026-12-10'), ['34']);
  assert.equal(R.turDurumu(s, '2026-12-10').km, 0, 'yola çıkmadan önceki adımlar sayılmaz');
  s.gunler['2026-12-11'] = { adim: kmAdim(50) }; s.gunler['2026-12-12'] = { adim: kmAdim(40) };
  assert.ok(R.degisti(s)); assert.deepEqual(R.varislariIsle(s, '2026-12-13'), ['41']);
  assert.equal(s.turkiye.damga[41], '2026-12-12', 'damga, km\'nin dolduğu günün tarihini taşır');
  assert.deepEqual(R.varislariIsle(s, '2026-12-13'), [], 'ikinci kez vurulmaz');
  const d = R.turDurumu(s, '2026-12-13'); assert.equal(d.sonraki.k, 54); assert.ok(d.kalan > 30 && d.kalan <= 34);
  s.gunler['2026-12-12'].adim = 0;
  R.varislariIsle(s, '2026-12-13'); assert.equal(s.turkiye.damga[41], '2026-12-12'); assert.equal(R.turDurumu(s, '2026-12-13').sonraki.k, 41);
});
test('Türkiye turu: bir günde birden çok il sırayla bekler; geriye dönük girilen adım sayılır', () => {
  const s = durum({ '2026-12-10': 0 }); R.yolaCik(s, 'kapadokya', '2026-12-10'); s.turkiye.bekleyen = [];
  s.gunler['2026-12-15'] = { adim: kmAdim(130) };
  assert.deepEqual(R.varislariIsle(s, '2026-12-15'), ['41', '54']); assert.deepEqual(s.turkiye.bekleyen, ['41', '54']);
  s.gunler['2026-12-12'] = { adim: kmAdim(60) };
  assert.deepEqual(R.varislariIsle(s, '2026-12-16'), ['81']);
});
test('Türkiye turu: yol bitince fazlası yeni yola yazılır; aynı il ikinci kez damgalanmaz; yarıda geçiş fazlayı taşımaz', () => {
  const y = R.yolBul('kapadokya'), s = durum({ '2026-12-10': kmAdim(y.km + 60) }); R.yolaCik(s, 'kapadokya', '2026-12-10');
  let d = R.turDurumu(s, '2026-12-10'); assert.ok(d.bitti); assert.equal(d.km, y.km); assert.equal(d.sonraki, null); assert.ok(R.bitenYollar(s).has('kapadokya'));
  assert.deepEqual(R.yolaCik(s, 'karadeniz', '2026-12-11'), ['67', '74']);
  d = R.turDurumu(s, '2026-12-11'); assert.ok(d.km > 59 && d.km < 61.1);
  R.yolaCik(s, 'marmara', '2026-12-11'); assert.equal(Math.round(R.turDurumu(s, '2026-12-11').km), 0); assert.ok(!R.bitenYollar(s).has('karadeniz'));
  assert.equal(R.gecilenIller(s).size, 8 + 2 + 1);
});
test('Türkiye turu: yarıda yol değişince bugünün adımları yeni yola sayılır; dünküler eski yolda kalır', () => {
  const s = durum({ '2026-12-10': kmAdim(5), '2026-12-11': 1369 }); R.yolaCik(s, 'kapadokya', '2026-12-10'); R.yolaCik(s, 'agri', '2026-12-11');
  const d = R.turDurumu(s, '2026-12-11'); assert.ok(Math.abs(d.km - d.bugunKm) < 1e-6 && d.km > 1, `${d.km}`); assert.equal(d.sonraki.k, 29);
  R.yolaCik(s, 'van', '2026-12-11'); assert.ok(Math.abs(R.turDurumu(s, '2026-12-11').km - d.km) < 1e-6);
});
test('Türkiye turu: hikâye sayfaları; varılmayan il açılır ama damgasız görünür', async () => {
  const { hikayeSayfalari } = await import('../js/turkiyeHikaye.js'), s = durum({ '2026-12-11': 1369 }); R.yolaCik(s, 'agri', '2026-12-11');
  const once = JSON.stringify(s.turkiye);
  for (const k of [...Object.keys(IL), 'tuz']) { const l = hikayeSayfalari(s, k, '2026-12-11'); assert.ok(l.length && l.every((p) => p.ad && p.durum && p.d), k); assert.equal(l[0].geldin, k === '24', k); }
  assert.match(hikayeSayfalari(s, '29', '2026-12-11')[0].durum, /^Gümüşhane'ye ~\d+ km kaldı$/); assert.equal(hikayeSayfalari(s, '24', '2026-12-11')[0].durum, '11.12.2026 tarihinde geldin');
  assert.ok(hikayeSayfalari(s, '34', '2026-12-11').length > 10); assert.equal(JSON.stringify(s.turkiye), once);
});
test('Türkiye turu: yedekten dönüşte tur korunur, tüm veriyi silince gider', () => {
  store.guncelle((s) => { s.profil.kurulum = true; s.gunler['2026-12-10'] = { adim: 5000 }; R.yolaCik(s, 'ege', '2026-12-10'); });
  const y = store.disaAktar(); store.sifirla(); assert.equal(store.get().turkiye, undefined);
  store.iceAktar(y); assert.equal(store.get().turkiye.yollar[0].id, 'ege'); assert.ok(store.get().turkiye.damga[17]); store.sifirla();
});
test('Türkiye turu: ekler doğru', () => {
  for (const [a, b, c] of [['Bolu', "Bolu'dasın", "Bolu'ya"], ['Muş', "Muş'tasın", "Muş'a"], ['Denizli', "Denizli'desin", "Denizli'ye"], ['Bilecik', "Bilecik'tesin", "Bilecik'e"], ['Kapadokya', "Kapadokya'dasın", "Kapadokya'ya"], ['Tuz Gölü', "Tuz Gölü'ndesin", "Tuz Gölü'ne"], ['Hakkâri', "Hakkâri'desin", "Hakkâri'ye"]]) { assert.equal(R.varisSozu(a), b); assert.equal(R.yonelme(a), c); }
});
test('Türkiye turu: her durağın manzarası ve damgası çizilir', () => {
  for (const [k, d] of [...Object.entries(IL), ['tuz', R.EK.tuz]]) for (const s of [sahne(d), damga(k, d), damga(k, d, { tarih: '23.12.2026' })]) { assert.ok(s.length > 200, d.ad); assert.doesNotMatch(s, /NaN|undefined/, d.ad); }
});
test('Türkiye turu: yerine göre çizilen duraklar ortak yapı çizimini kullanmaz; denizi olmayan ilde deniz yok', () => {
  const govde = (d) => sahne(d).replace(/tt[a-z]\d+/g, '');
  for (const d of [66, 31, 27, 44].map((k) => IL[k])) assert.doesNotMatch(sahne(d), /M-10 424H390V500H-10Z/, `${d.ad}: deniz çizilmiş`);
  const hepsi = [...Object.values(IL), R.EK.tuz]; // 81 il ve Tuz Gölü: hepsinin kendi çizimi var, hiçbiri ötekine eş değil
  for (const d of hepsi) assert.notEqual(govde(d), govde({ ...d, plaka: undefined, tur: 'kale' }), d.ad);
  assert.equal(new Set(hepsi.map(govde)).size, 82);
});
test('pasaport: 81 ilin her birinin kendi sayfaları var; il ve Tuz Gölü damgaları birer kez, sayfada en çok beş yer', async () => {
  const { SAYFALAR, damgaSayfasi, ilSayfasi, sayfaSvg } = await import('../js/turkiyePasaport.js');
  const l = SAYFALAR.flatMap((s) => s.d || []); assert.equal(new Set(l).size, l.length); for (const k of [...Object.keys(IL), 'tuz']) assert.ok(l.includes(k), k);
  assert.ok(SAYFALAR.every((s) => !s.d || (s.d.length >= 2 && s.d.length <= 5)));
  assert.equal(new Set(SAYFALAR.map((s) => s.il).filter(Boolean)).size, 81); assert.equal(SAYFALAR[ilSayfasi(34)].no, 1); assert.equal(SAYFALAR[damgaSayfasi('tuz')].il, '68');
  const n = damgaSayfasi('34'); assert.equal(SAYFALAR[n].b, 'mar'); assert.match(sayfaSvg(n, { damgalar: { 34: '2026-12-23' } }), /23\.12\.2026/); assert.doesNotMatch(sayfaSvg(n, { damgalar: { 34: '2026-12-23' }, gizli: new Set(['34']) }), /23\.12\.2026/);
  assert.doesNotMatch(sayfaSvg(0), /<text/, 'kapakta yazı yok: yalnız ay yıldız');
});

test('Türkiye turu: harita her yolda, her bölgede ve bütün ülkede çizilir; il adları yazılır', async () => {
  const H = await import('../js/turkiyeHarita.js');
  for (const y of R.YOLLAR) for (const [en, boy] of [[412, 480], [360, 370]]) {
    const s = H.haritaSvg({ pencere: H.yolPenceresi(y, en, boy), en, gecilen: new Set([y.d[0]]), yol: y, km: y.km / 2, sonraki: y.duraklar.find((d) => d.km > y.km / 2).k, etiket: y.ad });
    assert.ok(!/NaN|undefined/.test(s), y.id); assert.match(s, /class="tt-il-ad/); assert.match(s, /class="tt-durak-ad/);
  }
  for (const b of BOLGELER) { const s = H.haritaSvg({ pencere: H.bolgePenceresi(b.iller, 46), en: 396, gecilen: new Set(), iller: b.iller, adlar: 'hepsi', kal: 6, etiket: b.ad }); assert.ok(!/NaN|undefined/.test(s), b.id); assert.ok((s.match(/tt-il-ad/g) || []).length >= b.iller.length - 1, `${b.ad}: ${(s.match(/tt-il-ad/g) || []).length}/${b.iller.length}`); }
  const s = H.haritaSvg({ pencere: H.butunTurkiye, en: 412, gecilen: new Set([34]), adlar: '', sus: true, kal: 4, etiket: 'Türkiye' }); assert.ok(!/NaN|undefined/.test(s));
});

test('atıf uygulamanın içinde: kaynaklar sayfası il sınırlarının sahibini, lisansını ve değişikliği yazar', async () => {
  const { readFileSync } = await import('node:fs');
  const k = readFileSync(new URL('../js/yemekGorsel.js', import.meta.url), 'utf8').split('export async function fotoKaynaklariAc')[1].split('\n}\n')[0];
  for (const x of ['https://github.com/alpers/Turkey-Maps-GeoJSON', "'Apache License 2.0')}, değiştirildi"]) assert.ok(k.includes(x), x);
});
test('akıcılık: body:has(...) yok; harita ve hikâyede yalnız transform ve opacity hareketi', () => {
  // body:has: sayfanın herhangi bir yerine öğe eklenince bütün sayfanın biçimi yeniden hesaplanıyordu (4 kat yavaş işlemcide 50-100 ms)
  for (const f of readdirSync('css').filter((x) => x.endsWith('.css'))) assert.ok(!/(^|[\s,{}])(body|html|:root)[^\s,{}]*:has\(/m.test(readFileSync(`css/${f}`, 'utf8').replace(/\/\*[^]*?\*\//g, '')), f);
  const g = readFileSync('css/turkiyeGezinti.css', 'utf8'); assert.ok(!/clip-path|transition: (left|top|width|height)/.test(g), 'yalnız transform ve opacity');
});
test('gezilen harita: yakınlaşınca neredeyse her ilin resmi görünür, üst üste binmez, harita kayınca değişmez', async () => {
  const { haritaSvg, U_RESIM } = await import('../js/turkiyeHarita.js'), yol = R.YOLLAR.find((y) => y.id === 'agri');
  const dizi = (u, yazi = 1, gorunen = [-300, -300, 4200, 2200]) => { const l = []; haritaSvg({ bolum: true, pencere: [-300, -300, 4200, 2200], en: 4200 / u, yol, km: 1, sonraki: 29, gorunen, yerlesim: l, yazi }); return l; };
  for (const [u, en] of [[1.5, 79], [2.2, 76], [3, 70], [U_RESIM, 62]]) assert.ok(dizi(u).length >= en, `${u}: ${dizi(u).length}`);
  assert.ok(dizi(U_RESIM + 0.1).every((q) => !q.diger), 'uzakta yalnız yolun resimleri');
  for (const yazi of [1, 1.3]) for (const u of [1.6, 2.4, 3.2]) { const l = dizi(u, yazi); l.forEach((a, i) => l.slice(i + 1).forEach((b) => { const x = (a.x - b.x) / u + (a.dx - b.dx), y = (a.y - b.y) / u + (a.dy - b.dy); assert.ok(Math.hypot(x, y) > a.r + b.r, `${a.ad} / ${b.ad}`); })); }
  const boy = (l) => Object.fromEntries(l.filter((q) => q.diger).map((q) => [q.k, `${q.r} ${Math.round(q.x)} ${Math.round(q.y)}`]));
  assert.deepEqual(boy(dizi(2.2, 1, [200, 600, 900, 700])), boy(dizi(2.2, 1, [260, 640, 900, 700])));
});
test('HTML yazısında dış çizgi paint-order ile verilmez (Chrome 123 öncesi WebView bilmez, harf kapanır)', () => {
  for (const f of readdirSync('css')) for (const [, ic] of readFileSync(`css/${f}`, 'utf8').matchAll(/\{([^{}]*)\}/g)) assert.ok(!(/text-stroke/.test(ic) && /paint-order/.test(ic)), f);
});
