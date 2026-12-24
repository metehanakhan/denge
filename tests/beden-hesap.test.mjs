// Beden hesabı (js/bedenHesap.js): çeşitli kadın ve erkek profilleri, girilen ölçünün önceliği, kilo değişince ölçü, başkası için
// sorma, yüzde göstermeme. Profiller yapaydır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { bedenHesapla, vucutCikar, bedenAdi, markaKapsami, GENELE_KATILMAZ } = await import('../js/bedenHesap.js');
const { TABLOLAR } = await import('../js/beden-tablolari.js');
const { store, anahtar, gunEkle } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');
const M = await import('../js/bedenimEkran.js');
const B = await import('../js/bedenBulEkran.js');
const UE = await import('../js/bedenUrunEkran.js');
const TUR = { e: ['ust', 'gomlek', 'dis', 'pantolon', 'jean', 'takim'], k: ['ust', 'elbise', 'pantolon', 'jean', 'gomlek', 'dis', 'takim'] };
const sira = (r) => bedenAdi(r.beden).sira;

test('boy, kilo ve yaşın her birleşiminde beden mantıklı: kilo artınca küçülmez, boş ya da bozuk cümle yok', () => {
  for (const cinsiyet of ['e', 'k']) for (const boy of [152, 165, 178, 192]) for (const yas of [19, 38, 67]) for (const tur of TUR[cinsiyet]) {
    let once = -Infinity;
    for (const bki of [18.5, 22, 26, 31, 37]) {
      const r = bedenHesapla({ cinsiyet, boy, yas, kilo: bki * (boy / 100) ** 2, tur });
      const ad = `${cinsiyet} ${boy} ${yas} ${tur} BKİ ${bki}`;
      assert.ok(['tamam', 'yok'].includes(r.durum), ad);
      assert.doesNotMatch(`${r.neden}${r.markalar.map((m) => m.neden).join()}`, /undefined|NaN|null|%/, ad);
      if (!r.beden || !Number.isFinite(sira(r))) continue;
      assert.ok(sira(r) >= once, `${ad}: ${r.beden}`);
      once = sira(r);
    }
  }
});

test('ortalama kişiler beklenen bedende', () => {
  const t = [
    [{ cinsiyet: 'e', boy: 178, kilo: 74, yas: 30, tur: 'ust' }, ['M']], [{ cinsiyet: 'e', boy: 180, kilo: 96, yas: 35, tur: 'ust' }, ['XL', 'L']],
    [{ cinsiyet: 'k', boy: 165, kilo: 55, yas: 28, tur: 'ust' }, ['S']], [{ cinsiyet: 'k', boy: 165, kilo: 55, yas: 28, tur: 'pantolon' }, ['S']],
    [{ cinsiyet: 'k', boy: 165, kilo: 68, yas: 35, tur: 'elbise' }, ['L', 'M']], [{ cinsiyet: 'k', boy: 160, kilo: 90, yas: 45, tur: 'pantolon' }, ['XXL', '3XL', 'XL']],
  ];
  for (const [g, l] of t) assert.ok(l.includes(bedenHesapla(g).beden), `${JSON.stringify(g)} → ${bedenHesapla(g).beden}`);
});

test('girilen ölçü tahminin önüne geçer, yalnız eksik olan tahmin edilir; ölçülen yer ölçülmeyeni de düzeltir', () => {
  const k = { cinsiyet: 'k', boy: 168, kilo: 66, yas: 32 };
  const bos = vucutCikar(k);
  const v = vucutCikar({ ...k, olcu: { gogus: 98, bel: 80 } });
  assert.equal(v.olcu.gogus, 98);
  assert.equal(v.olcu.bel, 80);
  assert.ok(!v.tahmini.includes('gogus') && !v.tahmini.includes('bel') && v.tahmini.includes('kalca'));
  assert.equal(v.sd.gogus, undefined);
  assert.ok(vucutCikar({ ...k, olcu: { bel: bos.olcu.bel + 8 } }).olcu.gogus > bos.olcu.gogus, 'beli kalın olanın göğsü de geniş çıkar');
  // Erkekte karın ölçüsü pantolon belidir
  const e = vucutCikar({ cinsiyet: 'e', boy: 180, kilo: 90, yas: 35, olcu: { karin: 108 } });
  assert.ok(Math.abs(e.olcu.pantolonBel - 108) <= 2, String(e.olcu.pantolonBel));
  // Bütün ölçüler girilmişse tahmine gerek yok
  const h = bedenHesapla({ ...k, olcu: { gogus: 92, bel: 74, kalca: 100 }, tur: 'elbise' });
  assert.ok(!['gogus', 'bel', 'kalca'].some((m) => h.tahmini.includes(m)));
  assert.doesNotMatch(h.neden, /yaklaşık/);
});

test('ölçüden sonra kilo değiştiyse ölçü bugüne taşınır; 2 kilodan az farkta dokunulmaz', () => {
  const k = { cinsiyet: 'e', boy: 180, kilo: 88, yas: 35, olcu: { gogus: 112 }, tur: 'ust' };
  assert.equal(bedenHesapla({ ...k, olcuKilo: { gogus: 89 } }).olcu.gogus, 112);
  const r = bedenHesapla({ ...k, olcuKilo: { gogus: 98 } });
  assert.ok(r.olcu.gogus < 108 && r.olcu.gogus > 100, String(r.olcu.gogus));
  assert.equal(r.tasinan.gogus.kilo, -10);
  assert.match(r.neden, /yaklaşık/);
  assert.ok(sira(r) < sira(bedenHesapla(k)));
});

test('başkası için: kilosu bilinmese de giydiği bedenden bulur, hiçbir şey kaydetmez', () => {
  store.sifirla();
  const once = JSON.stringify(store.get());
  const r = bedenHesapla({ cinsiyet: 'k', boy: 168, giyilen: [{ marka: 'Zara', tur: 'ust', beden: 'M', his: 'tam' }], tur: 'pantolon', marka: 'Mavi' });
  assert.equal(r.durum, 'tamam');
  assert.ok(r.beden);
  const s = bedenHesapla({ cinsiyet: 'k', boy: 168, tur: 'pantolon' });
  assert.equal(s.durum, 'eksik');
  assert.match(s.soru, /\?$/);
  assert.equal(JSON.stringify(store.get()), once);
});

function kur(cinsiyet, ek = {}, kisi = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet, yas: 34, boy: cinsiyet === 'k' ? 166 : 179, kilo: cinsiyet === 'k' ? 68 : 90, hedefKilo: 60, ...kisi }); s.olcum = ek.olcum || []; s.tarti = ek.tarti || []; });
  return store.get();
}
test('ekranlarda doğruluk ya da eminlik yüzdesi yok; kadın kadının, erkek erkeğin türlerini görür', () => {
  for (const c of ['e', 'k']) {
    const s = kur(c), d = B.bulBaslangic(s);
    const h = [...TUR[c].map((tur) => M.bedenimHtml(s, { tur })), ...B.bulAdimlari(s).map((_, i) => B.bulAdimHtml(s, { ...d, adim: i })), E.magazaIcerik(s), UE.hizliHtml(s, { tip: 'ust', marka: 'Zara' }), E.asistanHtml(s, 'ust')].join('').replace(/style="[^"]*"/g, '');
    assert.doesNotMatch(h.replace(/<[^>]+>/g, ' '), /%\s?\d|eminli|yüzde/i, c);
    assert.doesNotMatch(h, /aria-label="[^"]*yüzde/);
    assert.equal(/data-bd-tur="elbise"/.test(h), c === 'k');
    assert.ok(h.includes(`img/giyim/kalip-${c}`) && !h.includes(`img/giyim/kalip-${c === 'k' ? 'e' : 'k'}`), 'manken kişinin cinsiyetinden');
  }
});

test('Ölçüm ekranındaki ölçüler Bedenim, Bedenimi bul ve markalarda doğrudan kullanılır ve yeniden sorulmaz', () => {
  const s = kur('e', { olcum: [{ t: anahtar(), gogus: 104, karin: 98, kalca: 103, boyun: 40 }] });
  assert.deepEqual(B.bulAdimlari(s), ['kalip', 'sonuc']);
  assert.match(M.bedenimHtml(s, { tur: 'ust' }), /Göğsün 104 cm, senin ölçün/);
  assert.equal(E.oner(E.tumTablolar(s).find((x) => x.id === 'nike-e-ust'), s).deger, 104);
  const k = kur('k', { olcum: [{ t: anahtar(), gogus: 96, bel: 78, kalca: 104 }] });
  assert.deepEqual(B.bulAdimlari(k), ['kalip', 'sonuc']);
  assert.match(M.bedenimHtml(k, { tur: 'pantolon' }), /senin ölçün/);
  // Ölçüden beri 9 kilo verdi: söyler ve yeniden ölçmeyi önerir
  const t = gunEkle(anahtar(), -90);
  const z = kur('e', { olcum: [{ t, gogus: 112, karin: 108, kalca: 108 }], tarti: [{ t, kg: 99 }, { t: anahtar(), kg: 90 }] });
  assert.match(M.bedenimHtml(z, { tur: 'ust' }), /ölçtüğünden beri 9 kilo verdin/);
});

test('hesap hızlı: biçimleyici bir kez kurulur', () => {
  for (const f of ['beden', 'bedenHesap', 'bedenEmin']) assert.doesNotMatch(readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8'), /toLocaleString\(/, f);
});

test('marka kapsamı: 35 marka, kadın ve erkek ayrı; yeni markalar adıyla sorulunca beden verir ama genel bedeni kaydırmaz', () => {
  const hepsi = markaKapsami();
  assert.equal(hepsi.length, 35);
  assert.ok(markaKapsami('k').some((x) => x.marka === 'İpekyol') && !markaKapsami('e').some((x) => x.marka === 'İpekyol'));
  assert.ok(!markaKapsami('e').some((x) => x.turler.e.includes('elbise')), 'erkekte elbise yok');
  const g = { cinsiyet: 'k', boy: 165, kilo: 60, yas: 30, tur: 'ust' };
  for (const x of markaKapsami('k')) if (x.turler.k.includes('ust')) assert.ok(['tamam', 'yok'].includes(bedenHesapla({ ...g, marka: x.marka }).durum), x.marka);
  const eski = bedenHesapla(g, TABLOLAR.filter((t) => !GENELE_KATILMAZ.has(t.marka)));
  assert.equal(bedenHesapla(g).beden, eski.beden);
});

test('Tüm markalar araması: Türkçe harf, okunduğu gibi yazım ve tek harf yanlışı bulur; olmayan marka çıkmaz', () => {
  const ara = (q) => markaKapsami().map((x) => x.marka).filter((m) => M.markaUyar(m, q));
  for (const [q, m] of [['lakost', 'Lacoste'], ['LACOSTE', 'Lacoste'], ['piyer kardin', 'Pierre Cardin'], ['nort feys', 'The North Face'], ['ipekyol', 'İpekyol'], ['İPEKYOL', 'İpekyol'], ['lcw', 'LC Waikiki'], ['kotton', 'Koton'], ['adiddas', 'Adidas'], ['levis', "Levi's"], ['h&m', 'H&M'], ['pul', 'Pull&Bear'], ['kelvin', 'Calvin Klein'], ['zar', 'Zara']]) assert.ok(ara(q).includes(m), `${q} → ${ara(q)}`);
  assert.equal(ara('').length, 35);
  assert.deepEqual(ara('gucci'), []);
  assert.ok(ara('lakost').length <= 2, 'alakasız marka gelmez');
});
