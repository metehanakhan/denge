// Türkiye turu, illerin içindeki gezi yerleri: veri bütünlüğü, çizimler, damgalar, pasaport sayfaları ve açılma hesabı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const { IL } = await import('../js/turkiyeIller.js');
const R = await import('../js/turkiyeRota.js');
const H = await import('../js/turkiyeGeziHesap.js');
const { GEZI_IL, GEZI_YER } = await import('../js/turkiyeGeziYer.js');
const { GEZI_SIMGE } = await import('../js/turkiyeGeziSimge.js');
const { geziYukle, GEZI_CIZIM } = await import('../js/turkiyeGezi.js');
const { sahne, MUREKKEP } = await import('../js/turkiyeCizim.js');
const { geziDamga } = await import('../js/turkiyeGeziDamga.js');
const P = await import('../js/turkiyePasaport.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const PROFIL = { boy: 180, kilo: 90 }, kmAdim = (km) => Math.ceil((km * 100000) / (180 * 0.415));
const durum = (km, gun = '2026-12-10') => ({ profil: PROFIL, gunler: { [gun]: { adim: kmAdim(km) } } });

test('gezi yerleri: kimlik tek, il var, cümle kısa, her yer pasaportta tam bir kez; ilin ana damgası da sayfada', () => {
  const kimlik = [...oku('js/turkiyeGeziYer.js').matchAll(/^ {4}\['([a-z0-9]+)', '/gm)].map((m) => m[1]);
  assert.equal(new Set(kimlik).size, kimlik.length, 'kimlik iki kez kullanılmış');
  for (const [p, g] of Object.entries(GEZI_IL)) {
    assert.ok(IL[p], p);
    const d = g.sayfa.flatMap((s) => s.d), yer = Object.values(GEZI_YER).filter((y) => String(y.il) === p);
    assert.equal(new Set(d).size, d.length, `${IL[p].ad}: aynı yer iki sayfada`);
    assert.ok(d.includes(p), `${IL[p].ad}: ana damga yok`); assert.equal(d.length, yer.length + 1, IL[p].ad); assert.equal(g.yerler.length, yer.length);
    for (const s of g.sayfa) { assert.ok(s.d.length >= 2 && s.d.length <= 5, `${IL[p].ad}, ${s.ad}: ${s.d.length} yer`); assert.ok(GEZI_YER[s.fon], `${IL[p].ad}, ${s.ad}: fon`); }
  }
  for (const y of Object.values(GEZI_YER)) { assert.ok(!(y.gezi in IL) && !R.EK[y.gezi]); assert.ok(y.cumle.length <= 62, `${y.ad}: cümle uzun (${y.cumle.length})`); assert.ok(y.kisa.length <= 18, y.ad); assert.doesNotMatch(y.ad + y.cumle, /[—–]/); }
});
test('gezi yerleri: her yerin kendi çizimi ve damga simgesi var; çizimde bozuk sayı yok', async () => {
  assert.ok(await geziYukle(Object.keys(GEZI_IL)), 'çizim dosyası eksik');
  const gorulen = new Map();
  for (const y of Object.values(GEZI_YER)) {
    assert.ok(GEZI_CIZIM[y.gezi], `${y.ad}: çizim yok`); assert.ok(GEZI_SIMGE[y.gezi], `${y.ad}: simge yok`);
    for (const k of ['tam', 'kart', 'dikey']) assert.doesNotMatch(sahne(y, k), /NaN|undefined/, y.ad);
    assert.ok(!gorulen.has(GEZI_SIMGE[y.gezi]), `${y.ad}: simge ${gorulen.get(GEZI_SIMGE[y.gezi])} ile aynı`); gorulen.set(GEZI_SIMGE[y.gezi], y.ad);
    for (const t of ['', '23.12.2026']) assert.doesNotMatch(geziDamga(y, GEZI_SIMGE[y.gezi], MUREKKEP, { tarih: t }), /NaN|undefined/, y.ad);
  }
  for (const f of readdirSync(new URL('../js/', import.meta.url)).filter((x) => /^turkiyeGezi\d+[a-z]?\.js$/.test(x))) { assert.ok(oku('js/turkiyeGezi.js').includes(`'./${f}'`), `${f} yükleyicide yok`); assert.doesNotMatch(oku(`js/${f}`), /simge: '/, `${f}: node tools/gezi-simge.mjs çalıştır`); }
});
test('gezi yerleri: ile varınca yürüdükçe sırayla açılır, sonraki ile varmadan hepsi biter; il hesabı değişmez', () => {
  const s = durum(0); R.yolaCik(s, 'kapadokya', '2026-12-10');
  assert.deepEqual(H.geziIsle(s, '2026-12-10'), [], 'varınca yalnız ilin kendisi');
  const ilk = GEZI_IL[34].yerler, y = H.geziYerleri(s).filter((q) => q.il === 34), izmit = R.yolBul('kapadokya').duraklar[1].km;
  assert.deepEqual(y.map((q) => q.id), ilk); assert.ok(y.every((q, i) => !i || q.km > y[i - 1].km)); assert.ok(y.at(-1).km < izmit && y[0].km <= 2);
  s.gunler['2026-12-11'] = { adim: kmAdim(y[1].km + 0.1) };
  assert.ok(H.geziDegisti(s)); assert.deepEqual(H.geziIsle(s, '2026-12-12'), ilk.slice(0, 2));
  assert.equal(s.turkiye.gezi[ilk[0]], '2026-12-11'); assert.deepEqual(s.turkiye.bekleyenGezi, ilk.slice(0, 2)); assert.deepEqual(H.geziIsle(s, '2026-12-12'), []);
  assert.deepEqual(Object.keys(s.turkiye.damga), ['34']); assert.deepEqual(R.varislariIsle(s, '2026-12-12'), []); assert.deepEqual(s.turkiye.bekleyen, ['34']);
  const d = H.sehirDurumu(s, 34); assert.equal(d.acik, 3); assert.equal(d.toplam, ilk.length + 1); assert.equal(d.sonraki.id, ilk[2]); assert.ok(d.sonraki.kalan > 0 && d.sonraki.kalan <= 2);
  s.gunler['2026-12-11'].adim = 0; H.geziIsle(s, '2026-12-13'); assert.equal(H.sehirDurumu(s, 34).acik, 3, 'adım geri alınsa da gezilen yer kalır');
});
test('gezi yerleri: eski kayıt bozulmaz; önceden geçilen ilin yerleri damgalanır ama en çok üçü gösterilir', () => {
  const s = durum(300); s.turkiye = { bas: '2026-12-10', yollar: [{ id: 'kapadokya', km: 0, t: '2026-12-10' }], damga: { 34: '2026-12-10', 41: '2026-12-10' }, bekleyen: [] };
  const once = JSON.stringify([s.turkiye.damga, s.turkiye.yollar, s.turkiye.bekleyen]);
  H.geziIsle(s, '2026-12-23');
  assert.equal(JSON.stringify([s.turkiye.damga, s.turkiye.yollar, s.turkiye.bekleyen]), once);
  assert.ok(GEZI_IL[34].yerler.every((k) => s.turkiye.gezi[k])); assert.equal(s.turkiye.bekleyenGezi.length, 3);
});
test('gezi yerleri: yarım bırakılan yolda varılmayan il açılmaz', () => {
  const s = durum(10); R.yolaCik(s, 'ege', '2026-12-10'); R.yolaCik(s, 'karadeniz', '2026-12-10');
  assert.ok(H.geziYerleri(s).every((q) => q.il !== 34)); assert.equal(H.geziYerleri({ gunler: {} }).length, 0); assert.equal(H.geziDegisti({ gunler: {} }), false);
});
test('gezi yerleri: ekler doğru', () => {
  for (const [a, b] of [['Ayasofya', "Ayasofya'dasın"], ['Topkapı Sarayı', "Topkapı Sarayı'ndasın"], ['Galata Köprüsü', "Galata Köprüsü'ndesin"], ['Kapalıçarşı', "Kapalıçarşı'dasın"], ['Efes Harabeleri', "Efes Harabeleri'ndesin"], ['Olimpos', "Olimpos'tasın"], ['Laodikya', "Laodikya'dasın"], ['İzmir Agorası', "İzmir Agorası'ndasın"], ['Balat', "Balat'tasın"], ['Ulu Cami', "Ulu Cami'desin"]]) assert.equal(H.yerdesin(a), b);
});
test('pasaport: ilin bütün sayfaları art arda; il damgası ve gezi yerleri aynı ilin sayfasına vurulur; sayfa numarası doğru', () => {
  const L = P.SAYFALAR, damgalar = { 34: '2026-12-10', ayasofya: '2026-12-11' };
  for (const [p, g] of Object.entries(GEZI_IL)) { const i = P.ilSayfasi(p); g.sayfa.forEach((s, k) => { assert.equal(L[i + k].il, p); assert.equal(L[i + k].no, k + 1); assert.equal(L[i + k].n, g.sayfa.length); }); assert.equal(L[P.damgaSayfasi(p)].il, p); for (const k of g.yerler) assert.equal(L[P.damgaSayfasi(k)].il, p, k); }
  assert.equal(L.length, 2 + Object.values(GEZI_IL).reduce((a, g) => a + g.sayfa.length, 0));
  const i = P.damgaSayfasi('ayasofya'), svg = P.sayfaSvg(i, { damgalar }); assert.match(svg, /11\.12\.2026/); assert.match(svg, /AYASOFYA/); assert.match(svg, new RegExp(`text-anchor="end"[^>]*>${i}</text>`));
  assert.doesNotMatch(P.sayfaSvg(i, { damgalar, gizli: new Set(['ayasofya']) }), /11\.12\.2026/);
  assert.match(P.sayfaSvg(1, { damgalar }), /1 \/ 81 il, 1 yer/);
  L.forEach((s, n) => { const t = P.sayfaSvg(n, { damgalar }); assert.doesNotMatch(t, /NaN|undefined/, s.ad); assert.doesNotMatch(t, /<filter/, `${s.ad}: sayfada süzgeç çevirmeyi takıltır`); });
});
test('pasaport şehirleri: 81 kutu defterin sırasında; damga sayısı doğru; arama Türkçe harfe takılmaz', async () => {
  const S = await import('../js/turkiyeSehirler.js');
  assert.equal(S.SIRA.length, 81); assert.deepEqual(S.ilDurumu('34', { 34: 'x', ayasofya: 'x' }), { damga: 2, yer: GEZI_IL[34].yerler.length + 1, sayfa: GEZI_IL[34].sayfa.length });
  assert.equal(S.sade(' İSTANBUL'), 'istanbul'); assert.equal(S.sade('Iğdır'), 'igdir'); assert.equal(S.sade('Şanlıurfa'), 'sanliurfa');
  assert.deepEqual(S.bul('34', 'istan'), { sayfa: P.ilSayfasi(34), yer: '' }); assert.deepEqual(S.bul('34', 'ayasof'), { sayfa: P.damgaSayfasi('ayasofya'), yer: 'Ayasofya' }); assert.equal(S.bul('6', 'ayasof'), null);
  // Kısa adıyla yazan da bulur; kimlik eskisiyle aynı kalır ki kazanılmış damga silinmesin
  for (const q of ['efes', 'efes harabeleri']) assert.equal(S.bul('35', q).yer, 'Efes Harabeleri'); assert.equal(GEZI_YER.efes.ad, 'Efes Harabeleri');
  // Türkçe söylenişiyle yazılan yerler eski yazımıyla da bulunur; kimlikler değişmez
  for (const [il, id, ad, ...eski] of [['7', 'phaselis', 'Faselis', 'phaselis'], ['7', 'olympos', 'Olimpos', 'olympos'], ['9', 'miletos', 'Milet', 'miletos'], ['20', 'laodikeia', 'Laodikya', 'laodikeia'], ['35', 'smyrna', 'İzmir Agorası', 'smyrna'], ['35', 'ayasuluk', 'Ayasuluk Kalesi', 'st. jean', 'selcuk kalesi'], ['34', 'pierreloti', 'Piyer Loti Tepesi', 'pierre loti'], ['31', 'saintpierre', 'Saint Pierre Kilisesi', 'sen piyer', 'aziz petrus'], ['48', 'kaunos', 'Kaunos Kaya Mezarları', 'kral mezar']]) {
    assert.equal(GEZI_YER[id].ad, ad); assert.equal(GEZI_YER[id].il, +il); if (il !== '35') for (const q of [S.sade(ad), ...eski]) assert.deepEqual(S.bul(il, q), { sayfa: P.damgaSayfasi(id), yer: ad }, q); else for (const q of eski) assert.equal(S.bul(il, q).yer, ad, q);
  }
  for (const q of ['muratpasa', 'murat koprusu']) assert.deepEqual(S.bul('49', q), { sayfa: P.damgaSayfasi('49'), yer: 'Muratpaşa Köprüsü' }); assert.equal(S.bul('68', 'tuz gol').yer, 'Tuz Gölü');
});

