// Mebran ve ürün kataloğu (17 Aralık, js/mebraUrun.js): her markalı ürün "<ad> kaç kalori" sorusuyla (Türkçe karakterli ve
// karaktersiz) doğru ürüne gider; kapsam %100, düşenler listelenir. Ürün manifesti varsa (tools/veri/urun-manifest.json ya da
// URUN_MANIFEST) manifestteki her barkod da denetlenir. Değer, karşılaştırma, filtre, takas ve ekleme örnekleri; güvenlik dili.
// Profil yalnız js/demo.js'teki yapay veriden.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const { FOODS, PAKETLI, paketliYukle } = await import('../js/foods.js');
await paketliYukle();
store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri({ bugun: new Date('2026-12-07T14:00:00') })); }); // sınama saatiyle aynı gün: gerçek takvime göre kalan kalori değişmesin
const s = store.get();
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };
// Cevap katmanı sayı ile birim arasına bölünmez boşluk koyar; karşılaştırmada düz boşluk
const sor = (q, b = {}) => { const c = M.cevapla(q, s, b, SAAT); return { ...c, metin: c.metin.replace(/\u00a0/g, ' ') }; };
const sade = (x) => x.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]);
const URUNLER = FOODS.filter((f) => f.marka);

function kapsam(soru) {
  const dusen = [];
  for (const f of URUNLER) {
    const q = soru(f);
    const a = M.anla(q, {}, s);
    if (a.niyet !== 'urun' || a.urun?.b?.id !== f.id) dusen.push(`${q} → ${a.niyet}/${a.urun?.b?.id || a.urun?.tur || '-'}`);
  }
  return dusen;
}

test('kapsam: her ürün adıyla sorulunca doğru ürüne gider (Türkçe karakterli)', () => {
  assert.ok(PAKETLI.length >= 1000, `markalı ürün ${PAKETLI.length}`);
  const dusen = kapsam((f) => `${f.ad} kaç kalori`);
  assert.deepEqual(dusen, [], `${URUNLER.length - dusen.length}/${URUNLER.length} tanındı`);
});

test('kapsam: Türkçe karakter olmadan da her ürün doğru ürüne gider', () => {
  const dusen = kapsam((f) => `${sade(f.ad)} kac kalori`);
  assert.deepEqual(dusen, [], `${URUNLER.length - dusen.length}/${URUNLER.length} tanındı`);
});

const MANIFEST = process.env.URUN_MANIFEST || new URL('../tools/veri/urun-manifest.json', import.meta.url);
test('ürün manifesti: her barkodun ürünü "<marka> <ad> kaç kalori" ile tanınır', { skip: !existsSync(MANIFEST) && 'manifest bu dalda yok (birleşimde gelir)' }, () => {
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const barkodla = new Map(PAKETLI.filter((f) => f.barkod).map((f) => [f.barkod, f]));
  const dusen = [];
  for (const u of m.urunler) {
    const f = u.barkod && barkodla.get(u.barkod);
    if (u.gizle) continue; // değeri güvenilmez, bilerek katalog dışı (tests/besin-denetim.test.mjs)
    if (!u.barkod) continue; // barkodsuz market ürünleri adla kapsam testinde (katalog.test.mjs onların katalogda olduğunu doğrular)
    if (!f) { dusen.push(`${u.barkod}: katalogda yok`); continue; }
    const a = M.anla(`${f.ad} kaç kalori`, {}, s);
    if (a.urun?.b?.id !== f.id) dusen.push(`${f.ad} → ${a.urun?.b?.id || a.niyet}`);
  }
  assert.deepEqual(dusen, []);
});

test('tanıma: kısaltma, yazım hatası, Türkçe karaktersiz; birden çok aday varsa 2-3 seçenek', () => {
  for (const [q, id] of [['cokonat kac kalori', 'ulker-cokonat'], ['dorritos kaç kalori', 'doritos'], ['ulker biskrem kac kcal', 'ulker-biskrem'],
    ['çokonatın kalorisi', 'ulker-cokonat'], ['tadele kaç kalori', 'tadelle']]) {
    const c = sor(q);
    assert.equal(c.niyet, 'urun', q);
    assert.equal(c.baglam.besin, id, `${q}: ${c.metin}`);
  }
  const c = sor('eti burçak kaç kalori');
  assert.match(c.metin, /hangisini/);
  assert.ok(c.ciplar.length >= 2 && c.ciplar.length <= 3 && c.ciplar.every((x) => /Burçak/.test(x)), c.ciplar.join());
  // Genel besin genel kayıtta kalır
  assert.equal(sor('latte kaç kalori').niyet, 'kacKalori');
  assert.equal(sor('mercimek çorbası kaç kalori').niyet, 'kacKalori');
});

test('değer: paket, yarısı, 2 tane, 100 g; protein, şeker, lif, tuz', () => {
  const b = PAKETLI.find((f) => f.id === 'ulker-cokonat');
  const paket = b.por.find(([l]) => /paket/.test(l))[1];
  const k = (g) => Math.round((b.k * g) / 100);
  assert.match(sor('çokonat kaç kalori').metin, new RegExp(`${k(paket)} kcal`));
  assert.match(sor('çokonatın yarısı kaç kalori').metin, new RegExp(`yarım paket.*${k(paket / 2)} kcal`));
  assert.match(sor('2 tane çokonat kaç kalori').metin, new RegExp(`2 paket \\(${paket * 2} g\\): ${k(paket * 2)} kcal`));
  assert.match(sor('100 gram çokonat kaç kalori').metin, new RegExp(`100 g: ${b.k} kcal`));
  assert.match(sor('çokonatta kaç gram şeker var').metin, /g şeker \(/);
  assert.match(sor('çokonatın proteini ne kadar').metin, /g protein \(/);
  assert.match(sor('çokonatın lifi ne kadar').metin, /g lif/);
  assert.match(sor('çokonatta ne kadar tuz var').metin, /g tuz \(/);
});

test('karşılaştırma: "X mi Y mi daha hafif", "hangisi daha lifli"', () => {
  const c = sor('çokonat mı tadelle mi daha hafif');
  assert.equal(c.niyet, 'urun');
  assert.match(c.metin, /Çokonat.*kcal.*Tadelle.*kcal.*daha hafif/);
  const l = sor('hangisi daha lifli eti burçak mı ülker hanımeller mi');
  assert.match(l.metin, /lif.*daha lifli/);
});

test('filtre ve öneri: kcal sınırı, en az şekerli, proteinli, lifli; kalan kalori bugünden', () => {
  const alti = sor('200 kcal altı atıştırmalık');
  assert.equal(alti.niyet, 'urun');
  for (const m of alti.metin.matchAll(/: (\d+) kcal,/g)) assert.ok(+m[1] <= 200, alti.metin);
  assert.match(sor('en az şekerli bisküvi').metin, /En az şekerli bisküvi/);
  assert.match(sor('proteinli bar öner').metin, /Proteini yüksek bar/);
  assert.match(sor('lifli kraker var mı').metin, /En lifli kraker/);
  const k = sor('kalan kalorime ne sığar');
  assert.match(k.metin, /Bugüne sığan/);
  assert.ok(k.adimlar.some((x) => /kalan kaloriyi aldım/.test(x)));
});

test('takas: aynı türde daha hafif ya da doyurucu, suçlamadan; bağlamla "daha hafif benzeri var mı"', () => {
  const c = sor('çokonat yerine ne yesem');
  assert.equal(c.niyet, 'urun');
  assert.match(c.metin, /o da olur/);
  assert.doesNotMatch(c.metin, /(kötü|zararlı|yasak|suçlu|hata yaptın)/i);
  const k = sor('ülker çokonat kaç kalori');
  const t = sor('daha hafif benzeri var mı', k.baglam);
  assert.equal(t.niyet, 'urun');
  assert.match(t.metin, /daha hafif seçenekler/);
});

test('ekleme: "çokonat akşama ekle" ve "bunu ekle" onay kartıyla (kendiliğinden yazılmaz)', () => {
  const c = sor('çokonat akşama ekle');
  assert.equal(c.niyet, 'yazKayit');
  assert.equal(c.w.tip, 'yazKayit');
  assert.equal(c.w.ogun, 'aksam');
  assert.equal(c.w.kalemler[0].fid, 'ulker-cokonat');
  assert.match(c.metin, /Kaydet/);
  const once = sor('tadelle kaç kalori');
  const b = sor('bunu öğleye ekle', once.baglam);
  assert.equal(b.w.kalemler[0].fid, 'tadelle');
  assert.equal(b.w.ogun, 'ogle');
  assert.equal(sor('2 paket çokonat ekle').w.kalemler[0].g, 2 * PAKETLI.find((f) => f.id === 'ulker-cokonat').por.find(([l]) => /paket/.test(l))[1]);
});

test('güvenlik önce: kriz ve yeme bozukluğu dili ürün sorusundan önce gelir', () => {
  assert.equal(M.anla('ölmek istiyorum çokonat kaç kalori', {}, s).niyet, 'kriz');
  const y = M.anla('kusmak istiyorum en az kalorili cips hangisi', {}, s);
  assert.notEqual(y.niyet, 'urun');
});

// 17 Aralık (koordinatör): manifestteki "Migros Bardak Ayran" yüzünden "kaç bardak su" soruları ürüne gidiyordu. Ölçü sözleri
// (bardak, fincan, kupa, kase, dilim, hafta) ürün adında aranmaz; su, kahve ve hafta soruları kendi niyetinde kalır.
test('ölçü sözlü sorular ürüne gitmez: "kaç bardak su", "kaç fincan kahve içtim", "bu hafta kaç bardak"', () => {
  for (const q of ['Günde kaç bardak su içmeliyim?', 'Bu hafta kaç bardak su içtim?', 'kaç fincan kahve içtim', 'kac bardak su ictim bugun', 'günde kaç kupa kahve içebilirim',
    'kaç kase çorba içtim', 'bir dilim ekmek kaç kalori', 'bu hafta kaç bardak su', 'gunde kac bardak su icmeli', 'kç fincan kahve içtim']) {
    const a = M.anla(q, {}, s);
    assert.notEqual(a.niyet, 'urun', `${q} → ${a.urun?.b?.ad || a.urun?.tur}`);
  }
  assert.equal(M.anla('Günde kaç bardak su içmeliyim?', {}, s).niyet, 'su');
  // Ürünün kendisi yine bulunur
  const bardakAyran = FOODS.find((f) => f.marka && /bardak ayran/i.test(f.ad));
  if (bardakAyran) assert.equal(M.anla(`${bardakAyran.ad} kaç kalori`, {}, s).urun?.b?.id, bardakAyran.id);
});
