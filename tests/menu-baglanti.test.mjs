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

test('her tarifin görseli ayrı ve yemeğin kendisi: pişen yemekte çiğ malzeme kolajı yok, boş kapak yok', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const Y = await import('../js/yemekGorsel.js');
  const kok = (y) => new URL(`../${y}`, import.meta.url);
  // Yan yana yiyecek yalnız çiğ yenen atıştırmalıkta kalır
  assert.deepEqual(Object.keys(Y.TARIF_VITRIN).sort(), ['cevizli-hurma', 'elma-fistik', 'kefir-badem', 'leblebi-mandalina', 'muzlu-sut-ev']);
  const kaynak = JSON.parse(readFileSync(kok('tools/tarif-tabak-kaynak.json'), 'utf8'));
  assert.deepEqual(Object.keys(kaynak).sort(), Object.keys(Y.TARIF_TABAK).sort());
  const kareler = [...Object.entries(kaynak), ...Object.entries(Y.TARIF_VITRIN)];
  for (const [id, v] of kareler) for (const n of v) { const g = Y.YEMEK_GORSELLERI[n]; assert.ok(g && !g.eksik, `${id}: ${n}`); assert.ok(!/BY-SA/.test(g.lisans || ''), `${id}: ${n} paylaşımlı lisans`); }
  const ids = new Set(T.tarifler().map((t) => t.id)), yol = new Map(), bas = new Map();
  for (const m of [Y.TARIF_TABAK, Y.TARIF_VITRIN, Y.TARIF_GORSELLERI]) for (const id of Object.keys(m)) assert.ok(ids.has(id), id);
  for (const t of T.tarifler()) {
    assert.equal([Y.TARIF_TABAK, Y.TARIF_VITRIN, Y.TARIF_GORSELLERI].filter((m) => m[t.id]).length, 1, `${t.id}: tek yerde`);
    const g = Y.tarifGorseli(t.id), [p] = Y.gorselParcalari({ tarif: t.id });
    for (const y of [g.kapak, g.kucuk]) assert.ok(existsSync(kok(y)), y);
    if (Y.TARIF_TABAK[t.id]) assert.ok(g.temsili && !g.vitrin && /temsilî/.test(g.alt), t.id);
    if (t.id === 'yan-suzme') continue; // süzme yoğurt da yoğurttur: tek bilinçli ortaklık
    assert.ok(!yol.has(g.kapak), `${t.id} ile ${yol.get(g.kapak)} aynı görsel`); yol.set(g.kapak, t.id);
    if (t.id.startsWith('yan-')) continue; // yalın besin (mandalina, ayran) malzemenin kendisini gösterir
    assert.ok(!bas.has(p), `${t.id} ile ${bas.get(p)} aynı baş fotoğraf`); bas.set(p, t.id);
  }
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

test('afiş: menüsü ve öğünü gerçek, dosyası var, 1040×650 ve en çok 150 KB; kart yalnız o öğünde afişi gösterir', async () => {
  const { AFIS, afisYolu, afisSahnesi } = await import('../js/menuAfis.js');
  const { readdirSync } = await import('node:fs');
  for (const [id, og] of Object.entries(AFIS)) {
    const m = M.MENULER.find((x) => x.id === id);
    assert.ok(m?.ogunler[og]?.length, `${id}: ${og}`);
    const d = readFileSync(new URL(`../${afisYolu(id)}`, import.meta.url)), i = d.indexOf('VP8 ');
    assert.deepEqual([d.readUInt16LE(i + 14) & 0x3fff, d.readUInt16LE(i + 16) & 0x3fff], [1040, 650], id);
    assert.ok(d.length <= 150 * 1024, `${id}: ${d.length}`);
    assert.ok(afisSahnesi(m).includes(afisYolu(id)));
  }
  assert.deepEqual(readdirSync(new URL('../img/menu/', import.meta.url)).map((x) => x.replace('.webp', '')).sort(), Object.keys(AFIS).sort(), 'kaydı olmayan afiş dosyası yok');
  assert.equal(afisSahnesi({ id: 'yok' }), '');
  const K = await import('../js/katalogEkran.js');
  await K.gorselHazir();
  const html = (og) => { K.menuSetleri(og, '2026-12-22', { ...store.get(), profil: { ...store.get().profil, ...P } }); return K.menuSeridiHtml(og, '2026-12-22'); };
  for (const og of ['kahvalti', 'ogle', 'aksam']) for (const [, id] of html(og).matchAll(/img\/menu\/([a-z-]+)\.webp/g)) assert.equal(AFIS[id], og, `${id} ${og}`);
});

test('Şefin menüleri: afişteki öğünün içeriği süzgeçlere doğru girer', () => {
  const ic = (id) => M.menuOzellikleri(M.MENULER.find((m) => m.id === id)).icerik.alerjen;
  const icOku = (id) => A.icerikBul([{ fid: id }]).alerjen;
  assert.ok(['yumurta', 'sut'].every((a) => icOku('ispanak-pose-yumurta').includes(a)));
  assert.ok(icOku('kuskonmazli-levrek').includes('balik') && !icOku('kuskonmazli-levrek').includes('sut'));
  assert.deepEqual(icOku('portakalli-kinoa'), []);
  assert.ok(['gluten', 'sut'].every((a) => icOku('begendili-incik').includes(a)));
  assert.ok(['susam', 'soya', 'kuruyemis'].every((a) => icOku('guc-kasesi').includes(a)) && !icOku('guc-kasesi').includes('gluten'));
  assert.ok(ic('deniz-esintisi').includes('balik') && ic('ege-sabahi').includes('kuruyemis'));
});

// Kullanıcı (26 Aralık): "resimler ile açıklamalar örtüşmeme durumu söz konusu". Kartta afişin altında duran ilk cümle o afişteki öğünü anlatır.
test('hazır menü açıklaması: ilk cümle afişteki öğünün yemeklerini sayar, karta sığar', async () => {
  const { AFIS } = await import('../js/menuAfis.js');
  const { MENULER } = await import('../js/menuler.js');
  const { kayitBul } = await import('../js/foods.js');
  const { tarifBul } = await import('../js/tarifler.js');
  const kok = (x) => x.toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/).filter((w) => w.length > 2 && !/^(hafif|light|yağ|tam|şeker|izgara|ızgara|fırında|yağsız|buğday)/.test(w)).map((w) => w.slice(0, 4));
  for (const m of MENULER) {
    assert.ok(m.aciklama.length <= 95 && /\.$/.test(m.aciklama), `${m.id}: ${m.aciklama.length}`);
    const ilk = kok(m.aciklama.split('. ')[0]);
    const adlar = m.ogunler[AFIS[m.id]].map(([f]) => (f.startsWith('t:') ? tarifBul(f.slice(2)) : kayitBul(f)).ad);
    const yok = adlar.filter((ad) => !kok(ad).some((w) => ilk.includes(w)));
    assert.ok(yok.length <= adlar.length / 3, `${m.id}: açıklamada yok: ${yok.join(', ')}`);
  }
});
