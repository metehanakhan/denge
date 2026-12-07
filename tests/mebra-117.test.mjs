// Mebra 1.17 (beden ve anlar): mağaza modu, hedef kıyafet, kutlama anları, ruh hâli kaydı. Uçtan uca konuşmalar
// (M.cevapla) ve saf işlevler (js/mebraAnlar.js). Profil yalnız tools/profiller.mjs'teki yapay "demo"dan (js/demo.js)
// kurulur; kimsenin gerçek ölçüsü değildir. Her sayı motordan (bedenEkran.oner, beden.araliklar, calc.trend) gelir.
import test from 'node:test';
import assert from 'node:assert/strict';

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
const E = await import('../js/bedenEkran.js');
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };
const Calc = await import('../js/calc.js');

// Her test temiz demo verisiyle başlar; ek: veriyi değiştiren işlev
function kur(ek = null) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (ek) ek(s); });
  return store.get();
}
// Uçtan uca: cevap → (varsa) kayıt uygulanır → bağlam sürer (arayüzdeki sor() gibi)
function konus(sorular, zaman = SAAT) {
  let b = {};
  return sorular.map((q) => {
    const c = M.cevapla(q, store.get(), b, zaman);
    if (c.kayit) store.guncelle((s) => M.kayitUygula(s, c.kayit));
    b = c.baglam;
    return c;
  });
}
const tablo = (marka, tur) => E.tumTablolar(store.get()).find((t) => t.marka === marka && t.tur === tur && t.cins === E.cins(store.get()));

// ---------- 1. Mağaza modu ----------
test('mağaza modu: "Mağazadayım" favori markalarda motorun bedeni + "Mağaza modunu aç"', () => {
  kur();
  const [c] = konus(['Mağazadayım']);
  assert.equal(c.niyet, 'magaza');
  assert.ok(c.eylemler.some((e) => e.tip === 'magaza' && e.ad === 'Mağaza modunu aç'));
  assert.ok(c.kartlar.length >= 1);
  for (const k of c.kartlar) assert.equal(k.beden, E.oner(tablo(k.marka, k.tur)).beden, `${k.marka} bedeni motordan`);
});

test('mağaza modu: "şu an LCW\'deyim" markayı anlar; "peki pantolonda?" türü değiştirir; "Zara\'da hangi bedeni alayım"', () => {
  kur();
  const [lcw, pant] = konus(["şu an LCW'deyim", 'peki pantolonda?']);
  assert.equal(lcw.niyet, 'magaza');
  assert.equal(lcw.kartlar[0].marka, 'LC Waikiki');
  assert.equal(lcw.kartlar[0].beden, E.oner(tablo('LC Waikiki', 'ust')).beden);
  assert.match(lcw.metin, /LC Waikiki/);
  assert.equal(pant.niyet, 'magaza');
  assert.equal(pant.baglam.b.tur, 'pantolon');
  assert.ok(pant.eylemler.some((e) => e.tip === 'magaza'));
  const [zara] = konus(["Zara'da hangi bedeni alayım"]);
  assert.equal(zara.niyet, 'magaza');
  assert.match(zara.metin, /Zara/);
  // Zara'da bu profile üst beden yok: uydurmaz, motorun "yok" cevabı ve başka markalar gelir
  assert.equal(E.oner(tablo('Zara', 'ust')).durum, 'yok');
  for (const k of zara.kartlar) assert.equal(k.beden, E.oner(tablo(k.marka, k.tur)).beden);
});

test('mağaza modu: ölçü yoksa beden söylemez, önce hangi ölçüyü alacağını söyler (Göğüs ölç)', () => {
  kur((s) => { s.olcum = []; });
  for (const q of ['Mağazadayım', "H&M'deyim"]) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'magaza', q);
    assert.equal(c.kartlar.length, 0, q);
    assert.match(c.metin, /göğüs/i, q);
    assert.ok(c.eylemler.some((e) => e.tip === 'olcuAl' && e.bolge === 'gogus'), q);
    assert.ok(c.eylemler.some((e) => e.tip === 'magaza'), q);
  }
});

// ---------- 2. Hedef kıyafet ----------
const A = await import('../js/mebraAnlar.js');
const B = await import('../js/beden.js');
test('hedef kıyafet: "Hedefim L beden gömlek" kaydedilir; kalan cm tablonun aralığından; "ne durumda?" ve kaldırma', () => {
  kur();
  const [koy, durum] = konus(['Hedefim L beden gömlek', 'Hedef kıyafetim ne durumda?']);
  assert.equal(koy.niyet, 'hedefKiyafet');
  const h = store.get().mebra.hedefKiyafet;
  assert.equal(h.tur, 'gomlek');
  assert.equal(h.beden, 'L');
  assert.ok(h.tablo && h.tarih);
  assert.equal(koy.w.tip, 'hedefKiyafet');
  // Kalan cm: motorun aralığının üst sınırı ile ölçü farkı (uydurma sayı yok)
  const t = E.tumTablolar(store.get()).find((x) => x.id === h.tablo);
  const i = A.bedenIndeksiBul(t, 'L');
  const gogus = E.olculerTahminli(store.get()).olcu.gogus;
  const ust = B.araliklar(t, 'gogus')[i][1];
  assert.ok(koy.w.satirlar.find((x) => x.ad === 'Göğüs'), 'göğüs satırı');
  assert.equal(A.hedefDurumu(store.get()).satirlar.find((x) => x.m === 'gogus').kalan, Math.round((gogus - ust) * 10) / 10);
  assert.match(koy.metin, /cm kaldı/);
  assert.equal(durum.niyet, 'hedefKiyafetDurum');
  assert.equal(durum.w.tip, 'hedefKiyafet');
  const [kaldir, sonra] = konus(['Hedef kıyafetimi kaldır', 'Hedef kıyafetim ne durumda?']);
  assert.equal(kaldir.niyet, 'hedefKiyafetKaldir');
  assert.equal(store.get().mebra.hedefKiyafet, undefined);
  assert.match(sonra.metin, /Henüz bir hedef kıyafetin yok/);
});

test('hedef kıyafet: "34 beden pantolona girmek istiyorum" pantolon; "H&M\'de L beden" L (H&M\'deki M değil); kilo hedefi karışmaz', () => {
  kur();
  const [c] = konus(['34 beden pantolona girmek istiyorum']);
  assert.equal(c.niyet, 'hedefKiyafet');
  assert.equal(store.get().mebra.hedefKiyafet.beden, '34');
  assert.ok(['pantolon', 'jean'].includes(E.tumTablolar(store.get()).find((x) => x.id === store.get().mebra.hedefKiyafet.tablo).tur));
  const [hm] = konus(["H&M'de L beden gömleğe girmek istiyorum"]);
  assert.equal(hm.niyet, 'hedefKiyafet');
  assert.equal(store.get().mebra.hedefKiyafet.beden, 'L');
  assert.equal(store.get().mebra.hedefKiyafet.marka, 'H&M');
  const [kilo] = konus(['hedef kilom 60']);
  assert.notEqual(kilo.niyet, 'hedefKiyafet');
});

test('hedef kıyafet: kayıt modunda (hamilelik/emzirme) küçülme hedefi konmaz, nazikçe ertelenir', () => {
  kur((s) => { s.profil.saglik = { ...(s.profil.saglik || {}), hamile: 'hamile' }; });
  const [c, d] = konus(['Hedefim M beden gömlek', 'Hedef kıyafetim ne durumda?']);
  assert.equal(c.kayit, null);
  assert.equal(store.get().mebra?.hedefKiyafet, undefined);
  assert.match(c.metin, /küçülme hedefi koymuyoruz/);
  assert.equal(d.w, null);
});

// ---------- 3. Kutlama anları ----------
const AKSAM = { simdi: new Date('2026-12-07T19:00:00') };
// Karşılamayı arayüz gibi aç: kutlama varsa kaydı uygula; sırayla gelen anların kimlikleri
function karsilamalar(n = 12) {
  const l = [];
  for (let i = 0; i < n; i++) {
    const k = M.karsilamaVerisi(store.get(), AKSAM).kutlama;
    if (!k) break;
    l.push(k.id);
    assert.equal(k.w.tip, 'zafer');
    assert.ok(k.w.kutlama && k.w.baslik);
    store.guncelle((s) => M.kayitUygula(s, k.kayit));
  }
  return l;
}
test('kutlama: gerçek veriden anlar (trend kg, seri, rozet), her an bir kez; küçük anlar büyüğüyle birlikte kapanır', () => {
  kur();
  const ilk = A.kutlamaAdaylari(store.get(), '2026-12-07').map((x) => x.id);
  assert.ok(ilk.some((x) => /^kg-\d+$/.test(x)), 'trend kilo anı');
  assert.ok(ilk.includes('seri-30'), 'seri anı');
  const l = karsilamalar();
  assert.ok(l.length >= 2);
  assert.equal(new Set(l).size, l.length, 'aynı an iki kez kutlanmaz');
  assert.equal(M.karsilamaVerisi(store.get(), AKSAM).kutlama, null, 'hepsi kutlandı');
  // Büyük an küçükleri kapsar: −5 kg kutlanınca "ilk 1 kg", 30 gün kutlanınca "7 gün" ayrıca gelmez
  assert.ok(!l.includes('ilk-kg') && !l.includes('seri-7'));
  assert.ok(store.get().mebra.kutlanan['ilk-kg'] && store.get().mebra.kutlanan['seri-7']);
  // Sayı uydurulmaz: kilo anı calc.trend'den

  const tl = [...store.get().tarti].sort((a, b) => (a.t < b.t ? -1 : 1));
  const kayip = store.get().profil.baslangicKilo - Calc.trend(tl).at(-1).trend;
  assert.equal(l[0], `kg-${Math.floor(kayip / 5) * 5}`);
});

test('kutlama: ana sayfa topu balonda bir kez söyler; Mebra karşılaması yine kartla kutlar', () => {
  kur();
  const ip = M.ipuclari(store.get(), AKSAM);
  assert.equal(ip[0].konu, 'kutlama');
  store.guncelle((s) => M.kayitUygula(s, ip[0].kayit));
  const ip2 = M.ipuclari(store.get(), AKSAM);
  assert.notEqual(ip2[0].kayit?.ids?.[0], ip[0].kayit.ids[0], 'aynı an topta ikinci kez yok');
  assert.equal(M.karsilamaVerisi(store.get(), AKSAM).kutlama.id, ip[0].kayit.ids[0], 'karşılamada kartla kutlanır');
});

test('kutlama: kayıt modunda kilo kaybı kutlanmaz (yalnız seri, su, protein gibi)', () => {
  kur((s) => { s.profil.saglik = { ...(s.profil.saglik || {}), hamile: 'hamile' }; });
  const ad = A.kutlamaAdaylari(store.get(), '2026-12-07');
  assert.ok(ad.length >= 1);
  for (const x of ad) {
    assert.ok(!A.KILO_ANLARI.has(x.id) && !/^(kg-|hafta-|kiyafet-)/.test(x.id), x.id);
    assert.doesNotMatch(`${x.baslik} ${x.metin}`, /kg|kilo/i, x.id);
  }
  for (const id of karsilamalar()) assert.ok(['seri-30', 'seri-7', 'su-7', 'protein-7', 'ilk-tam-gun', 'gun-30', 'antrenman-1', 'antrenman-12'].includes(id), id);
  for (const x of M.ipuclari(store.get(), AKSAM)) assert.doesNotMatch(x.metin, /kg|kilo/i);
});

test('kutlama: hedef kıyafete ulaşınca bir kez; yeni kullanıcıda kutlama yok', () => {
  kur((s) => { s.rozetler = {}; s.tarti = s.tarti.slice(0, 2); s.gunler = {}; });
  konus(['Hedefim 2XL tişört']);
  assert.equal(M.karsilamaVerisi(store.get(), AKSAM).kutlama?.id, 'kiyafet-ust-2XL');
  karsilamalar();
  assert.equal(M.karsilamaVerisi(store.get(), AKSAM).kutlama, null);
  store.sifirla();
  assert.equal(M.karsilamaVerisi(store.get(), AKSAM).kutlama, null);
});
