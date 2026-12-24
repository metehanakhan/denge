// Adımlarınla Türkiye turu: veri, harita, hikâye, damga ve pasaport bütünlüğü. Turun hesabı: turkiyeTur.test.mjs
import test from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const { IL, BOLGELER, nokta } = await import('../js/turkiyeIller.js');
const R = await import('../js/turkiyeRota.js');
const Z = await import('../js/turkiyeTur.js');
const { KOMSU } = await import('../js/turkiyeKomsu.js');
const { sahne, damga } = await import('../js/turkiyeCizim.js');
const { store } = await import('../js/store.js');

const PROFIL = { boy: 180, kilo: 90 };
const kmAdim = (km) => Math.ceil((km * 100000) / (180 * 0.415)); // calc.js adimKm'nin tersi
const durum = (gunler) => ({ profil: PROFIL, gunler: Object.fromEntries(Object.entries(gunler).map(([t, adim]) => [t, { adim }])) });

test('Türkiye turu: 81 il, yedi bölge; her ilin komşusu var, her merkez kendi sınırının içinde', () => {
  assert.equal(Object.keys(IL).length, 81);
  assert.deepEqual(BOLGELER.map((b) => b.iller.length), [11, 18, 13, 8, 8, 14, 9]);
  for (const p of Object.keys(IL)) { assert.ok(KOMSU[p]?.length, IL[p].ad); for (const k of KOMSU[p]) assert.ok(KOMSU[k].includes(+p), `${IL[p].ad} ve ${IL[k].ad}`); }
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
  assert.ok(Object.keys(KOMSU).every((p) => KOMSU[p].every((k) => Z.yolKm(+p, k) >= 1 && Z.yolKm(+p, k) === Z.yolKm(k, +p))));
});
test('Türkiye turu: hikâye sayfaları; varılmayan il açılır ama damgasız görünür', async () => {
  const { hikayeSayfalari } = await import('../js/turkiyeHikaye.js'), s = durum({ '2026-12-11': 1369 }); Z.basla(s, 24, '2026-12-11'); Z.yonSec(s, 29, '2026-12-11');
  const once = JSON.stringify(s.turkiye);
  for (const k of [...Object.keys(IL), 'tuz']) { const l = hikayeSayfalari(s, k, '2026-12-11'); assert.ok(l.length && l.every((p) => p.ad && p.durum && p.d), k); assert.equal(l[0].geldin, k === '24', k); }
  assert.match(hikayeSayfalari(s, '29', '2026-12-11')[0].durum, /^Gümüşhane'ye ~\d+ bin adım kaldı$/); assert.equal(hikayeSayfalari(s, '24', '2026-12-11')[0].durum, '11.12.2026 tarihinde geldin');
  assert.ok(hikayeSayfalari(s, '34', '2026-12-11').length > 10); assert.equal(JSON.stringify(s.turkiye), once);
});
test('Türkiye turu: yedekten dönüşte tur korunur, tüm veriyi silince gider', () => {
  store.guncelle((s) => { s.profil.kurulum = true; s.gunler['2026-12-10'] = { adim: 5000 }; Z.basla(s, 17, '2026-12-10'); Z.goruldu(s); });
  const y = store.disaAktar(); store.sifirla(); assert.equal(store.get().turkiye, undefined);
  store.iceAktar(y); assert.equal(store.get().turkiye.yol.il, 17); assert.deepEqual(store.get().turkiye.cakilan, [17]); assert.ok(store.get().turkiye.damga[17]); store.sifirla();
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

test('Türkiye turu: harita her ilden çıkan yolda, her bölgede ve bütün ülkede çizilir; il adları yazılır', async () => {
  const H = await import('../js/turkiyeHarita.js');
  for (const p of Object.keys(IL)) for (const [en, boy] of [[412, 480], [360, 370]]) {
    const q = durum({ '2026-12-10': 1369 }); Z.basla(q, +p, '2026-12-10'); const t = Z.turDurumu(q, '2026-12-10'), y = t.yol;
    const s = H.haritaSvg({ pencere: H.yolPenceresi(y, en, boy), en, gecilen: new Set([+p]), tabela: new Set([+p]), yol: y, km: y.km / 2, sonraki: t.sonraki.k, etiket: 'Tur' });
    assert.ok(!/NaN|undefined/.test(s), p); assert.equal(s.match(/class="tt-tabela"/g).length, 1); assert.doesNotMatch(s, /tt-yol-(isilti|kenar|ic|eski)/, 'geçilen yolun çizgisi yok'); assert.match(s, /class="tt-il-ad/); assert.match(s, /class="tt-durak-ad/);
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
  const { haritaSvg, U_RESIM } = await import('../js/turkiyeHarita.js'), sq = durum({ '2026-12-10': 1369 }); Z.basla(sq, 24, '2026-12-10'); Z.yonSec(sq, 29, '2026-12-10'); const yol = Z.turDurumu(sq, '2026-12-10').yol;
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
test('göller: kıyıları doğru yerde, küçükler yalnız yakında; il adı suya yazılmaz, resim gölü kapatmaz; hiçbir gezi yeri açıkta kalmaz', async () => {
  const G = await import('../js/turkiyeGol.js'), H = await import('../js/turkiyeHarita.js'), { nokta } = await import('../js/turkiyeIller.js'), { hikayeSayfalari } = await import('../js/turkiyeHikaye.js'), { GEZI_YER } = await import('../js/turkiyeGeziYer.js');
  const golde = (b, e, u = 1.5) => G.goleDeger(G.gorunenGoller(u), [...nokta(b, e), 0, 0]);
  for (const [b, e] of [[42.9, 38.65], [33.35, 38.75], [31.5, 37.75], [30.86, 37.95], [29.55, 40.43]]) assert.ok(golde(b, e), `${b} ${e}`);
  for (const [b, e] of [[43.38, 38.5], [42.1, 38.4], [33.54, 39.0], [30.55, 37.76], [31.75, 37.67], [32.5, 37.87]]) assert.ok(!golde(b, e), `karada: ${b} ${e}`);
  assert.deepEqual(G.gorunenGoller(9), ['van', 'tuz', 'beysehir', 'egirdir']); assert.equal(G.gorunenGoller(2).length, Object.keys(G.GOLLER).length);
  for (const u of [1.6, 2.4, 3, 4.5, 9]) { const s = H.haritaSvg({ pencere: [-40, -50, 3656, 1640], en: 3656 / u, etiket: 'x' }), gor = G.gorunenGoller(u); assert.ok(!/NaN|undefined/.test(s)); assert.ok(gor.slice(0, 4).every((_, i) => (s.match(/class="tt-gol/g) || []).length > i), `${u}`);
    for (const [, x, y, f, ad] of s.matchAll(/<text class="tt-il-ad[^"]*" x="(-?\d+)" y="(-?\d+)" font-size="([\d.]+)">([^<]+)</g)) { const w = ad.length * f * 0.5; assert.ok(!G.goleDeger(gor, [x - w / 2, y - f * 0.7, w, f * 0.7]), `${ad} suda, ${u}`); } }
  const q = durum({ '2026-12-10': 1369 }); Z.basla(q, 24, '2026-12-10'); const yol = Z.turDurumu(q, '2026-12-10').yol;
  for (const u of [1.6, 2.2, 3]) { const l = []; H.haritaSvg({ bolum: true, pencere: [-300, -300, 4200, 2200], en: 4200 / u, yol, km: 1, gorunen: [-300, -300, 4200, 2200], yerlesim: l }); const kapatan = l.filter((a) => a.diger && G.goleDeger(G.gorunenGoller(u), [a.x - a.r * u, a.y - a.r * u, a.r * 2 * u, a.r * 2 * u])).map((a) => a.ad); assert.ok(kapatan.length <= 2 && !kapatan.some((a) => /Van|Bitlis|Isparta|Konya/.test(a)), `${u}: ${kapatan}`); }
  const adlar = Object.keys(IL).flatMap((k) => hikayeSayfalari(q, k).map((x) => x.d)); for (const [k, y] of Object.entries(GEZI_YER)) assert.ok(adlar.includes(y), k); // resimler ilin dairesinden açılan hikâyede
});
test('dağlar: her biri kendi ilinde, resmi yerinde ve önbellekte; il adı ve resmi dağı örtmez; Toroslar Mersin boyunca uzanır', async () => {
  const D = await import('../js/turkiyeDag.js'), H = await import('../js/turkiyeHarita.js'), { existsSync } = await import('node:fs'), sw = readFileSync('sw.js', 'utf8');
  for (const [ad, d] of Object.entries(D.DAGLAR)) { const r = D.dagResmi(ad); assert.ok(existsSync(r), r); assert.ok(sw.includes(`'./${r}'`), `sw.js: ${r}`); assert.equal(d.o.length, 4, ad); }
  const icinde = (p, X, Y) => { let ic = false; for (const parca of IL[p].d.split('M').slice(1)) { const [bas, ...l] = parca.split(/[lz]/).filter(Boolean), n = [...bas.match(/-?\d+/g), ...l.flatMap((q) => q.match(/-?\d+/g) || [])].map(Number), q = []; let x = 0, y = 0; for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; q.push([x, y]); } for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > Y !== q[j][1] > Y && X < ((q[j][0] - q[i][0]) * (Y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) ic = !ic; } return ic; };
  const orta = (u, ad) => D.gorunenDaglar(u).find((x) => x.ad === ad); for (const [ad, il] of [['erciyes', 38], ['uludag', 16], ['cilo', 30], ['munzur', 24], ['palandoken', 25]]) assert.ok(icinde(il, orta(2.7, ad).X + orta(2.7, ad).w / 2, orta(2.7, ad).Y + orta(2.7, ad).h * 0.3), `${ad} ${il} ilinde değil`);
  const uzak = D.gorunenDaglar(9).map((x) => x.ad), yakin = D.gorunenDaglar(2).map((x) => x.ad); for (const ad of ['erciyes', 'agri', 'suphan', 'uludag', 'bati', 'orta', 'ala', 'dogu', 'kackar', 'munzur', 'cilo', 'hasan']) assert.ok(uzak.includes(ad), ad); assert.ok(yakin.length > uzak.length);
  // Sıradağlar gerçek hattında: doruklar kendi ilinde, Toroslar Antalya Körfezi'ni sarar, Mersin'in arkasında kıyıya paralel gider; harita büyüyüp küçülünce hat kaymaz
  const { nokta } = await import('../js/turkiyeIller.js'), doruk = (ad, b, e, iller) => { const [x, y] = nokta(b, e), q = D.DAGLAR[ad].hat.reduce((m, k) => (Math.hypot(k[0] - x, k[1] - y) < Math.hypot(m[0] - x, m[1] - y) ? k : m)); assert.ok(Math.hypot(q[0] - x, q[1] - y) < 24, `${ad} ${b} ${e}: ${q}`); assert.ok(iller.some((p) => icinde(p, ...q)), `${ad} ${q} yanlış ilde`); };
  for (const q of [['bati', 30.1, 36.59, [7]], ['orta', 34.63, 37.39, [33, 51, 42]], ['ala', 35.16, 37.8, [51, 1, 38]], ['kackar', 41.16, 40.84, [53, 8]], ['munzur', 39.03, 39.45, [24, 62]], ['cilo', 44, 37.49, [30]], ['cilo', 43.82, 37.53, [30]], ['dogu', 37.43, 37.97, [46, 44, 2]]]) doruk(...q);
  for (const ad of ['bati', 'orta', 'ala', 'dogu', 'kackar', 'munzur', 'cilo']) for (const [x, y] of D.DAGLAR[ad].hat) assert.ok(Object.keys(IL).some((p) => icinde(p, x, y)), `${ad} ${x} ${y} denizde`);
  for (const ad of ['bati', 'orta', 'ala']) for (const u of [1.3, 5, 9]) { const a = orta(2.7, ad), b = orta(u, ad); assert.ok(Math.hypot(a.X - b.X, a.Y - b.Y, a.w - b.w) < 1, `${ad} ${u}`); }
  const q = durum({ '2026-12-10': 1369 }); Z.basla(q, 35, '2026-12-10'); const yol = Z.turDurumu(q, '2026-12-10').yol;
  for (const u of [1.6, 2.2, 2.7, 3.3]) { const l = []; const { ust } = H.haritaSvg({ bolum: true, pencere: [-300, -300, 4200, 2200], en: 4200 / u, yol, km: 1, gorunen: [-300, -300, 4200, 2200], yerlesim: l }); for (const ad of ['erciyes', 'agri', 'suphan', 'uludag', 'bati', 'orta', 'ala', 'dogu', 'kackar', 'munzur', 'cilo', 'hasan']) assert.ok(ust.includes(`img/dag/${ad}.webp`), `${u}: ${ad} yok`); assert.ok((ust.match(/class="tt-dag"/g) || []).length >= yakin.length - 3, `${u}`);
    const orten = l.filter((a) => a.diger && D.dagaDeger(D.gorunenDaglar(u), [a.x - a.r * u, a.y - a.r * u, a.r * 2 * u, a.r * 2 * u])).map((a) => a.ad); assert.ok(orten.length <= 2 && !orten.some((a) => /Kayseri|Bursa|Mersin|Antalya|Iğdır|Hakkari/.test(a)), `${u}: ${orten}`);
    const g = (ad) => D.gorunenDaglar(u).find((x) => x.ad === ad), il = (p) => l.find((x) => x.k === p); // Uludağ Bursa'nın altında, Ağrı Dağı kıyıdan taşmaz, Antalya ve Mersin Toroslar'ın deniz yanında, Karaman ve Niğde öte yanında, adları dağa değmez
    assert.ok(g('agri').X + g('agri').w <= 3496, `${u}: Ağrı`); if (il(16)?.diger) assert.ok(il(16).y < g('uludag').Y + g('uludag').h * 0.2, `${u}: Bursa`);
    if (u < 3) { for (const i of l) if (i.diger && Object.values(D.DAGLAR).some((d) => d.il.includes(i.k))) assert.ok(i.r >= (u < 1.95 ? 17 : u < 2.5 ? 15 : 12), `${u}: ${i.ad} dairesi küçük (${i.r})`); for (const p of [16, 51, 33, 7, 76, 70, 23, 24, 62, 53, 30, 1]) { const q = il(p); if (q?.diger) assert.ok(icinde(p, q.x, q.y), `${u}: ${q.ad} ilinin dışında`); } if (il(16)?.diger) assert.ok(il(16).r >= (u < 1.95 ? 24 : u < 2.5 ? 17 : 14), `${u}: Bursa ${il(16).r}`); }
    for (const [ad, p] of [['bati', 7], ['orta', 33], ['orta', 70], ['orta', 51], ['ala', 51]]) if (il(p)?.diger && u < 3) assert.ok(!D.yanlisYan(g(ad), p, il(p).x, il(p).y) && !D.dagaDeger([g(ad)], [il(p).x - 14 * u, il(p).y, 28 * u, (il(p).r + 12) * u]), `${u}: ${ad} ${p}`); }
  const s = H.haritaSvg({ pencere: H.butunTurkiye, en: 412, adlar: '', kal: 4, etiket: 'x' }); assert.equal((s.match(/class="tt-dag"/g) || []).length, uzak.length); assert.equal((H.haritaSvg({ pencere: H.butunTurkiye, en: 412, adlar: '', sus: false }).match(/class="tt-(dag|gol)["\s]/g) || []).length, 0);
});
