// Menü, haftalık menü ve alışveriş listesi bağlantıları; beslenme tercihi (22 Aralık 2026)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = new Map();
globalThis.localStorage ??= { getItem: (k) => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: (k) => depo.delete(k) };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {}, toggle() {} }, appendChild() {} }, documentElement: { dataset: {}, style: { setProperty() {} } }, createElement: () => ({ classList: { add() {}, remove() {} }, setAttribute() {}, querySelector: () => ({}) }) };
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
const { store, anahtar } = await import('../js/store.js');
const T = await import('../js/tarifler.js');
const M = await import('../js/menuler.js');
const A = await import('../js/alerjen.js');
const H = await import('../js/haftalikEkran.js');
const { YEMEK_TARIFLERI } = await import('../js/yemekTarifleri.js');
const P = { cinsiyet: 'e', yas: 30, boy: 178, kilo: 92, hedefKilo: 80, aktivite: 1.375 };

test('her menü haftalık menüye girer: kalori ve sodyum menü sayfasındakiyle aynı', () => {
  for (const m of M.MENULER) for (const hedef of [1500, 2200]) {
    const o = M.menuOlcekle(m, hedef, P), g = M.menuSlotlari(o);
    for (const s of Object.values(g).flat()) assert.ok(T.tarifBul(s.t), `${m.id}: ${s.t}`);
    assert.ok(Math.abs(T.gunKcal(g) - o.toplam) <= 8, `${m.id} @${hedef}: ${T.gunKcal(g)} / ${o.toplam}`);
    assert.ok(Math.abs(T.gunNa(g) - o.sodyum) <= 60, `${m.id} @${hedef} sodyum: ${T.gunNa(g)} / ${o.sodyum}`);
  }
});

test('plandan kaydedilen kalem: tarif tarifK ile, besin fid ile; az tuzlu yemek adında ve sodyumunda', () => {
  const t = T.tarifKalemi('firin-kofte', 2);
  assert.equal(t.fid, null); assert.equal(t.tarifK, 'firin-kofte');
  const b = T.tarifKalemi('b:mercimek-corbasi:250', 1, 0.5), tam = T.tarifKalemi('b:mercimek-corbasi:250', 1);
  assert.equal(b.fid, 'mercimek-corbasi'); assert.ok(!('tarifK' in b));
  assert.match(b.ad, /az tuzlu/); assert.ok(Math.abs(b.s - tam.s / 2) <= 1);
  assert.equal(T.tarifBul('b:yok-boyle:100'), null); assert.equal(T.tarifBul('b:muz:0'), null);
});

test('alışveriş listesi: tarif malzemeleri, klasik yemek malzemeleriyle; hazır yemek ve çay yazılmaz', () => {
  const g = { a: { ogle: [{ t: 'b:mercimek-corbasi:250', m: 2 }, { t: 'firin-kofte', m: 1 }, { t: 'b:cay-sekersiz:100', m: 2 }, { t: 'b:tavuk-gogsu-izgara:150', m: 1 }] } };
  const l = T.alisverisListesi(g, ['a'], YEMEK_TARIFLERI).flatMap((r) => r.kalemler), id = new Set(l.map((x) => x.fid));
  assert.ok(id.has('kirmizi-mercimek-cig') && !id.has('mercimek-corbasi') && !id.has('cay-sekersiz') && !id.has('tuz'));
  assert.equal(l.find((x) => x.fid === 'tavuk-gogsu-cig').g, 200, 'ızgara 150 g ≈ çiğ 200 g');
  const y = YEMEK_TARIFLERI['mercimek-corbasi'], mk = y.malzemeler.find((x) => x.fid === 'kirmizi-mercimek-cig').g;
  assert.ok(Math.abs(T.malzemeToplami(g, ['a'], YEMEK_TARIFLERI)['kirmizi-mercimek-cig'] - (mk * 500) / y.pismisG) < 0.01);
  const adlar = l.map((x) => x.ad); assert.equal(new Set(adlar).size, adlar.length, 'aynı ad iki kez yazılmaz');
});

test('beslenme tercihi: tarif, menü ve haftalık menüde uymayan hiçbir yemek yok; gün alt sınırın altına inmez', () => {
  for (const t0 of [{ diyet: 'vegan' }, { diyet: 'vejetaryen', kacin: ['gluten'] }, { kacin: ['sut', 'yumurta'] }, { kacin: A.KACINILAN }]) {
    const t = A.tercihTemizle(t0);
    for (const m of M.menuListesi({ tarih: anahtar(), tercih: t })) {
      const o = M.menuOlcekle(m, 2000, P);
      for (const s of Object.values(M.menuSlotlari(o)).flat()) assert.ok(A.tercihUyar(T.tarifBul(s.t).icerik, t), `${m.id}: ${s.t}`);
    }
    for (const [hedef, taban] of [[1200, 1200], [1500, 1500], [2300, 1500]]) {
      const w = T.otomatikDoldur('2026-12-21', hedef, 0, 2500, t, taban);
      assert.ok(w, 'yeterli tarif var');
      for (const g of Object.values(w)) {
        assert.ok(T.gunKcal(g) >= taban && T.gunKcal(g) <= hedef * 1.05, `${JSON.stringify(t0)} ${hedef}: ${T.gunKcal(g)}`);
        for (const s of Object.values(g).flat()) assert.ok(A.tercihUyar(T.tarifBul(s.t).icerik, t), s.t);
      }
    }
  }
  assert.equal(A.tercihUyar({ alerjen: [], bilinmeyen: ['x'], vegan: true }, A.tercihTemizle({ kacin: ['sut'] })), false, 'içeriği bilinmeyen yemek uygun sayılmaz');
});

test('menüyü güne koymak: yalnız o gün değişir, o günün kayıt işareti sıfırlanır; geçersiz tercih temizlenir', () => {
  store.guncelle((s) => { s.profil = { ...s.profil, ...P }; delete s.haftalikPlan; });
  const a = anahtar(), bas = T.haftaBasi(a);
  const slot = M.menuSlotlari(M.menuOlcekle(M.MENULER[0], 2000, P));
  H.gunuPlanaKoy(a, slot, 'not');
  let p = store.get().haftalikPlan;
  assert.equal(p.bas, bas); assert.equal(Object.keys(p.gunler).length, 7); assert.deepEqual(p.gunler[a], slot); assert.equal(p.not[a], 'not');
  store.guncelle((s) => { s.haftalikPlan.kayit = { [`${a}|ogle`]: true, '2000-01-01|ogle': true }; });
  H.gunuPlanaKoy(a, { ogle: [{ t: 'firin-kofte', m: 1 }] });
  p = store.get().haftalikPlan;
  assert.deepEqual(p.kayit, { '2000-01-01|ogle': true }); assert.equal(p.not[a], undefined);
  assert.deepEqual(A.tercihTemizle({ diyet: 'x', kacin: ['sut', '<b>'] }), { diyet: null, kacin: ['sut'] });
});

test('alışverişe eklenen tarif saklanır; en çok 30 ek', () => {
  store.guncelle((s) => { delete s.alisveris; });
  for (let i = 0; i < 32; i++) H.alisveriseEkle([{ t: 'firin-kofte', m: 4, ad: 'fazla alan' }], 'Köfte');
  const e = H.alisEk();
  assert.equal(e.length, 30); assert.deepEqual(e[0], { ad: 'Köfte', l: [{ t: 'firin-kofte', m: 4 }] });
});

test('ekran metinleri: orta nokta ve emoji yok; menü ekranı tembel ve çevrimdışı önbellekte; malzeme görselinde etiket', () => {
  for (const f of ['js/menuEkran.js', 'js/haftalikEkran.js', 'js/tariflerEk.js', 'js/menulerEk.js', 'js/alerjen.js']) {
    const k = oku(f).replace(/^\s*\/\/.*$/gm, '');
    assert.ok(!k.includes('·'), f); assert.ok(!/\p{Extended_Pictographic}/u.test(k), f);
    assert.ok(oku('sw.js').includes(`'./${f}'`), `${f} önbellekte`);
  }
  assert.ok(!/^import .*menuEkran/m.test(oku('js/views/ogunler.js')));
  assert.match(oku('js/haftalikEkran.js'), /g\?\.temsili \? '<span class="ba-temsili">temsilî<\/span>' : g\?\.vitrin \? '<span class="ba-temsili">malzemeleri<\/span>'/);
});

test('adında söz veren menü sözünü tutar: glutensiz, sütsüz, etsiz, bitkisel', () => {
  const SOZ = [[/glutensiz|ekmeksiz/i, 'glutensiz'], [/sütsüz/i, 'sutsuz'], [/etsiz/i, 'vejetaryen'], [/bitkisel/i, 'vegan'], [/yirmi dakika/i, 'pratik'], [/bütçe/i, 'butce'], [/protein/i, 'protein']];
  for (const m of M.MENULER) for (const [re, id] of SOZ) if (re.test(m.ad)) assert.ok(M.menuOzellikleri(m).suzgec.has(id), `${m.ad}: ${id}`);
  for (const x of M.MENU_SUZGEC) assert.ok(M.menuListesi({ tarih: '2026-12-22', suzgec: [x.id], tercih: A.tercihTemizle({}) }).length >= 5, x.id);
});

test('her tarifin görseli ayrı: iki tarif aynı fotoğrafı ya da aynı vitrini göstermez; vitrindeki her nesne tarifin içinden', async () => {
  const { existsSync } = await import('node:fs');
  const Y = await import('../js/yemekGorsel.js');
  const foto = new Map(), vitrin = new Map();
  for (const [id, v] of Object.entries(Y.TARIF_VITRIN)) {
    assert.ok(!Y.TARIF_GORSELLERI[id], `${id}: iki yerde`);
    const imza = v.join();
    assert.ok(!vitrin.has(imza), `${id} ile ${vitrin.get(imza)} aynı`); vitrin.set(imza, id);
    assert.equal(new Set(v).size, v.length, id);
    for (const n of v) { const g = Y.YEMEK_GORSELLERI[n]; assert.ok(g && !g.eksik, `${id}: ${n}`); assert.ok(!/BY-SA/.test(g.lisans || ''), `${id}: ${n} paylaşımlı lisans`); }
    for (const a of ['', 'k/']) assert.ok(existsSync(new URL(`../img/tarif/${a}${id}.webp`, import.meta.url)), id);
  }
  // Pişmiş tabak dışında her nesne tarifin malzemesi (çökelek lorla, ayran yoğurtla gösterilir)
  const ESLIK = { 'cokelekli-biber': ['lor-peyniri'], 'yan-ayran': ['yogurt-tam-yagli'] };
  for (const t of T.tarifler()) for (const n of Y.TARIF_VITRIN[t.id] || []) {
    assert.ok(Y.TABAKTA.has(n) || ESLIK[t.id]?.includes(n) || t.malzemeler.some((x) => x.fid === n || Y.YEMEK_GORSELLERI[x.fid]?.dosya === n), `${t.id}: ${n} malzemesi değil`);
  }
  // Süzme yoğurt da yoğurttur: tek bilinçli ortaklık
  for (const [id, t] of Object.entries(Y.TARIF_GORSELLERI)) if (id !== 'yan-suzme') { const [f] = Y.gorselParcalari({ tarif: id }); assert.ok(!foto.has(f), `${id} ile ${foto.get(f)} aynı fotoğraf`); foto.set(f, id); }
  // Baş fotoğraf hiçbir iki tarifte ortak değil; pişmiş bir tabak da yan nesne olarak yinelenmez (yan-* satırları yalın besindir,
  // malzemenin kendisini gösterir; somon ve leblebi iki tarifte gerçekten var)
  const bas = {}, tabak = {};
  for (const t of T.tarifler()) {
    if (t.id.startsWith('yan-') || t.id === 'yogurt-kase') continue;
    const p = Y.gorselParcalari({ tarif: t.id });
    if (p[0]) (bas[p[0]] ??= []).push(t.id);
    for (const n of p) if (Y.TABAKTA.has(n) || p.length === 1) (tabak[n] ??= []).push(t.id);
  }
  for (const [b, l] of Object.entries(bas)) assert.equal(l.length, 1, `${b}: ${l}`);
  for (const [b, l] of Object.entries(tabak)) assert.ok(l.length === 1 || ['somon-izgara', 'leblebi'].includes(b), `${b}: ${l}`);
});

test('günün üç tabağı ayırt edilir: 55 menünün hepsinde kahvaltı, öğle ve akşam farklı görsel; yazılan ad fotoğraftaki yemek', async () => {
  const O = await import('../js/views/ogunler.js');
  const Y = await import('../js/yemekGorsel.js');
  const ucluler = new Set();
  for (const m of M.MENULER) {
    const o = M.menuOlcekle(m, 1800, P);
    const t = O.gunTabaklari(o).filter(Boolean);
    assert.equal(t.length, ['kahvalti', 'ogle', 'aksam'].filter((x) => o.ogunler[x]?.liste?.length).length, m.id);
    const g = t.map((x) => Y.kalemGorseli(x.besin)), b = t.map((x) => Y.gorselParcalari(x.besin)[0]);
    assert.equal(new Set(g).size, t.length, `${m.id}: aynı görsel`);
    assert.equal(new Set(b).size, t.length, `${m.id}: aynı baş yiyecek ${b}`);
    const h = O.gunSahnesi(o);
    for (const [i, x] of t.entries()) assert.ok(h.indexOf(x.ad.replace(/ \(.*\)$/, '').replace(/&/g, '&amp;')) > h.indexOf(g[i]), `${m.id}: ${x.ad} fotoğrafının altında`);
    ucluler.add(g.join());
  }
  assert.equal(ucluler.size, M.MENULER.length, 'iki menü aynı üç görseli göstermez');
});

test('öğün şeridi: ad ile görsel aynı iki kalem, baş yemek şeritte yinelenmeden önce hepsi görünür', async () => {
  const K = await import('../js/katalogEkran.js');
  const Y = await import('../js/yemekGorsel.js');
  await K.gorselHazir();
  const s = { ...store.get(), profil: { ...store.get().profil, ...P } };
  for (const og of ['kahvalti', 'ogle', 'aksam']) {
    const l = K.menuSetleri(og, '2026-12-22', s);
    assert.ok(l.length >= 12, `${og} ${l.length}`);
    assert.equal(new Set(l.map((x) => x.ad)).size, l.length);
    const bas = l.map((x) => Y.gorselParcalari(x.ana[0].besin)[0]);
    assert.ok(new Set(bas.slice(0, 10)).size >= 9, `${og}: ${bas.slice(0, 10)}`);
    for (const x of l) for (const y of x.ana.slice(0, 2)) assert.ok(x.ad.toLocaleLowerCase('tr').includes(y.ad.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s*,.*$/, '').trim().toLocaleLowerCase('tr')), x.ad);
  }
});
