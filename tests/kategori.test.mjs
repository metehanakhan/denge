// Kategori gezinmesi (17 Aralık; kullanıcı: "Ürünler çoğaldı; Getir ve Yemeksepeti mantığı gibi kategoriye bölmek önemli").
// js/katalogAgac.js saf ağacı: her kayıt (genel, kafe zinciri, markalı paketli) tam bir birincil rafa düşer, kategorisiz kayıt
// kalmaz, sayılar toplamı tutar; bilinen kayıtlar doğru rafta; sıralama, marka süzgeci ve hazır listeler.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
const { FOODS, PISMEMIS, paketliYukle } = await import('../js/foods.js');
await paketliYukle();
const A = await import('../js/katalogAgac.js');
const ag = A.agacKur(FOODS);

test('her kayıt tam bir birincil rafta; kategorisiz kayıt yok; sayılar toplamı tutar', () => {
  assert.ok(FOODS.length >= 4000, `kayıt ${FOODS.length}`);
  const LISTE = FOODS.filter((b) => !PISMEMIS.has(b.id)); // çiğ malzeme raflarda yok (1206)
  for (const b of LISTE) {
    const y = ag.yer.get(b.id);
    const u = A.UST_BY.get(y?.ust);
    assert.ok(u && !u.ikincil, `${b.id}: üst ${y?.ust}`);
    assert.ok(u.alt.some(([a]) => a === y.alt), `${b.id}: alt ${y.ust}/${y.alt}`);
    assert.ok(ag.raf.get(y.ust).get(y.alt).includes(b), `${b.id}: rafta yok`);
  }
  const birincil = A.UST.filter((u) => !u.ikincil).reduce((t, u) => t + ag.sayi.get(u.id), 0);
  assert.equal(birincil, LISTE.length);
  // Her üst kategori dolu; "Diğer" rafı büyümesin (Atıştırmalık'ta %5'ten az)
  // Yeni raflar (Dondurulmuş) görsel partileriyle dolar: en az 10
  for (const u of A.UST) assert.ok(ag.sayi.get(u.id) >= 20, `${u.id}: ${ag.sayi.get(u.id)}`);
  const at = ag.raf.get('atistirmalik');
  assert.ok(at.get('diger').length < ag.sayi.get('atistirmalik') * 0.05, `atıştırmalık diğer ${at.get('diger').length}`);
  // Izgarada 16 üst kategori (4×4; Sağlıklı süzgeç, ızgarada yok), kutucuk adları kısa (360 px'te iki satır), her birinin kapağı var
  assert.equal(A.UST.filter((u) => !u.ikincil).length, 16);
  for (const u of A.UST.filter((x) => !x.ikincil)) assert.ok(existsSync(new URL(`../img/kategori/${u.id}.webp`, import.meta.url)), `${u.id} kapağı`);
  for (const u of A.UST) assert.ok(u.kisa.length <= 15, u.kisa);
});

test('bilinen kayıtlar doğru rafta', () => {
  const yer = (re) => { const b = FOODS.find((x) => (typeof re === 'string' ? x.id === re : re.test(x.ad))); assert.ok(b, String(re)); const y = ag.yer.get(b.id); return `${y.ust}/${y.alt}`; };
  const BEKLENEN = [
    ['mercimek-corbasi', 'ev/corba'], ['karniyarik', 'ev/sebze'], ['kuru-fasulye', 'ev/bakliyat'], ['coban-salata', 'salata/salata'],
    ['menemen', 'kahvalti/yumurta'], ['beyaz-peynir', 'sarkuteri/peynir'], ['lahmacun', 'fastfood/sokak'], ['hamburger', 'fastfood/burger'],
    ['baklava', 'tatli/serbetli'], ['sutlac', 'tatli/sutlu'], ['cheesecake', 'tatli/pasta'], ['starbucks-cheesecake', 'kafe/starbucks'],
    ['kahve-dunyasi-brownie', 'kafe/kahve-dunyasi'], ['elma', 'meyve/meyve'], ['ayran', 'icecek/sut'], ['yogurt-tam-yagli', 'kahvalti/yogurt'],
    [/^Ülker Çokonat$/, 'atistirmalik/cikolata'], [/^Doritos/, 'atistirmalik/cips'], [/^Ülker Biskrem$/, 'atistirmalik/biskuvi'],
    [/^Coca-Cola/, 'icecek/gazli'], [/^Eti Gong Mısır & Pirinç/, 'atistirmalik/cips'], [/Whey Protein$/, 'diger/takviye'],
    [/^Algida Magnum/, 'dondurma/cubuk'], [/Kırmızı Mercimek$/, 'tahil/bakliyat'], [/Bademli Icecek/, 'icecek/sut'],
  ];
  for (const [k, b] of BEKLENEN) assert.equal(yer(k), b, String(k));
  // Sağlıklı rafı ikincil: ürün kendi rafında da durur; şekerli ya da porsiyonu 250 kcal üstü olan girmez
  const s = new Set([...ag.raf.get('saglikli').values()].flat());
  assert.ok(s.size >= 100);
  for (const b of s) { assert.ok(A.porsiyonKcal(b) <= 250 && (b.sk ?? 0) <= 15, b.id); assert.notEqual(ag.yer.get(b.id).ust, 'saglikli'); }
});

test('raf listesi: alt kategori, marka süzgeci, sıralamalar ve hazır listeler', () => {
  const tum = A.rafListesi(ag, FOODS, { ust: 'atistirmalik' });
  assert.equal(tum.length, ag.sayi.get('atistirmalik'));
  const bis = A.rafListesi(ag, FOODS, { ust: 'atistirmalik', alt: 'biskuvi' });
  assert.ok(bis.length && bis.every((b) => ag.yer.get(b.id).alt === 'biskuvi'));
  const m = A.markalar(bis);
  assert.ok(m.length >= 5 && m[0][1] >= m[1][1]);
  const eti = A.rafListesi(ag, FOODS, { ust: 'atistirmalik', alt: 'biskuvi', marka: 'Eti' });
  assert.ok(eti.length && eti.every((b) => b.marka === 'Eti'));
  const art = (l, f) => l.every((b, i) => i === 0 || f(l[i - 1]) <= f(b));
  assert.ok(art(A.rafListesi(ag, FOODS, { ust: 'tatli', sira: 'kcal' }), A.porsiyonKcal));
  assert.ok(art(A.rafListesi(ag, FOODS, { ust: 'atistirmalik', sira: 'protein' }), (b) => -b.p));
  assert.ok(art(A.rafListesi(ag, FOODS, { ust: 'atistirmalik', sira: 'lif' }), (b) => -b.l));
  // Önerilen: görselli ürün önce; 100 g'ı neredeyse kalorisiz içecek listeyi kapmaz
  const on = A.rafListesi(ag, FOODS, { ust: 'atistirmalik' });
  assert.ok(on.slice(0, 24).every((b) => b.gt && b.k >= 80), on.slice(0, 24).map((b) => `${b.ad} ${b.k}`).join(', '));
  for (const k of A.KOLEKSIYON) {
    const l = A.rafListesi(ag, FOODS, { koleksiyon: k.id });
    assert.ok(l.length >= 3, `${k.id}: ${l.length}`);
    assert.ok(l.every((b) => k.suz(b, ag.yer.get(b.id))), k.id);
  }
  const iki = A.rafListesi(ag, FOODS, { koleksiyon: 'k-200' });
  assert.ok(iki.every((b) => A.porsiyonKcal(b) <= 200 && ag.yer.get(b.id).ust === 'atistirmalik'));
});

test('kart porsiyonu kısa; bu öğüne uygun öneri kalan kaloriye sığar', () => {
  assert.equal(A.kisaPorsiyon({ por: [['1 porsiyon (30 g)', 30]] }), '30 g');
  assert.equal(A.kisaPorsiyon({ por: [['1 paket (33 g)', 33]] }), '1 paket');
  assert.equal(A.kisaPorsiyon({}), '100 g');
  for (const ogun of ['kahvalti', 'ogle', 'aksam', 'ara']) {
    const l = A.ogunOnerisi(FOODS, ag.yer, ogun, 300, 10);
    assert.ok(l.length >= 3, `${ogun}: ${l.length}`);
    assert.ok(l.every((b) => A.porsiyonKcal(b) <= 300), ogun);
    if (ogun !== 'ara') assert.ok(l.every((b) => b.barkod === undefined), `${ogun}: ana öğünde paketli ürün`);
  }
  assert.ok(A.ogunOnerisi(FOODS, ag.yer, 'aksam', null, 10).length === 10);
});

test('kategori: manifestin üst grubu (gr) paketli ürünün rafını belirler', async () => {
  const { yerBul } = await import('../js/katalogAgac.js');
  const b = (ad, gr, kat = 'Paketli Atıştırmalık') => yerBul({ id: 'x', ad, marka: 'Örnek', kat, k: 100, barkod: '8690000000017', gr, por: [['100 g', 100]] });
  assert.equal(b('Örnek Kakaolu Dondurma', 'Dondurma ve tatlı').ust, 'dondurma');
  assert.equal(b('Örnek Nohut Konservesi', 'Temel gıda ve konserve').ust, 'diger');
  assert.equal(b('Örnek Ayran', 'Süt ürünleri').ust, 'icecek');
  assert.equal(b('Örnek Süzme Yoğurt', 'Süt ürünleri').ust, 'sut');
  assert.equal(b('Örnek Granül Kahve', 'Kahve ve çay').alt, 'kahve');
  assert.equal(b('Örnek Mercimek Çorbası', 'Hazır yemek').ust, 'hazir');
  assert.equal(b('Örnek Kaşar Peyniri', 'Peynir ve şarküteri').ust, 'sarkuteri');
  assert.equal(b('Örnek Dana Sucuk', 'Peynir ve şarküteri').alt, 'sarkuteri');
  assert.equal(b('Örnek Baldo Pirinç', 'Tahıl ve kuru gıda').alt, 'pirinc');
  assert.equal(b('Örnek Domates Ketçap', 'Sos ve yağ').alt, 'sos');
  assert.deepEqual(b('Örnek Bezelye', 'Dondurulmuş'), { ust: 'hazir', alt: 'donuk' });
  // 1.20.1 alt raf birleştirmeleri ve yeni kutucuklar
  assert.equal(b('Örnek Tuzlu Kraker', 'Atıştırmalık').alt, 'cips');
  assert.equal(b('Örnek Fındıklı Gofret', 'Atıştırmalık').alt, 'cikolata');
  assert.equal(b('Örnek Siyah Çay', 'Kahve ve çay').alt, 'cay');
  assert.equal(b('Örnek Kakaolu Fındık Kreması', 'Kahvaltılık').alt, 'krem');
  assert.equal(b('Örnek Tam Buğday Ekmeği', 'Tahıl ve kuru gıda').ust, 'ekmek');
  assert.equal(b('Örnek Tahin Helvası', 'Kahvaltılık').ust, 'tatli');
  assert.deepEqual(b('Örnek Magnum Badem', 'Dondurma ve tatlı'), { ust: 'dondurma', alt: 'cubuk' });
  // Bilinmeyen grup Diğer'e düşer; kategorisiz kalmaz
  assert.deepEqual(b('Örnek Ürün', 'Hiç görülmemiş grup'), { ust: 'diger', alt: 'diger' });
});

test('süzgeçler (1.20.1): her birinin kuralı ve simgesi var; eşikler beyan sınırlarıyla aynı; Sağlıklı tanımı tutarlı', () => {
  const y = (ust, alt = 'diger') => ({ ust, alt });
  assert.ok(A.SUZGEC.length >= 7);
  for (const s of A.SUZGEC) { assert.ok(s.kural.length > 30 && s.ad && s.ikon && s.renk, s.id); }
  const Z = (id, b, yer = y('ev')) => A.SUZGEC_BY.get(id).suz(b, yer, {});
  // Yüksek protein: kalorinin en az %20'si; şekersiz: ≤ 0,5 g ve şeker bilinmiyorsa sayılmaz
  assert.equal(Z('protein', { k: 100, p: 5 }), true);
  assert.equal(Z('protein', { k: 100, p: 4.9 }), false);
  assert.equal(Z('sekersiz', { sk: 0.5 }), true);
  assert.equal(Z('sekersiz', { sk: null }), false);
  // Düşük kalorili: katıda 40, içecekte 20 kcal
  assert.equal(Z('hafif', { k: 35, por: [['1 porsiyon', 200]] }), true);
  assert.equal(Z('hafif', { k: 35 }, y('icecek', 'gazli')), false);
  // Sağlıklı: işlenmiş et, fast food, çikolata ve NOVA 4 sayılmaz; yoğurt sayılır
  const yogurt = { id: 'y', k: 60, p: 4, l: 0, sk: 4, s: 50 };
  assert.equal(A.saglikliMi(yogurt, y('sut', 'yogurt')), true);
  assert.equal(A.saglikliMi(yogurt, y('sut', 'yogurt'), { nova: () => 4 }), false);
  assert.equal(A.saglikliMi({ ...yogurt, p: 15 }, y('sarkuteri', 'sarkuteri')), false);
  assert.equal(A.saglikliMi({ ...yogurt, p: 15 }, y('fastfood', 'burger')), false);
  assert.equal(A.saglikliMi({ ...yogurt, l: 4 }, y('atistirmalik', 'cikolata')), false);
  // Birden çok süzgeç: hepsine uyan kalır
  assert.equal(A.suzgecUygun({ k: 50, p: 5, sk: 0 }, y('sut', 'yogurt'), ['protein', 'sekersiz']), true);
  assert.equal(A.suzgecUygun({ k: 50, p: 5, sk: 3 }, y('sut', 'yogurt'), ['protein', 'sekersiz']), false);
});
