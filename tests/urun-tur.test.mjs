// Paketli ürün → tür → ortak görsel (1202/gorsel). Eşleyici derleme anında çalışır (tools/urun-tur.mjs); uygulama yalnız gt okur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const kok = new URL('..', import.meta.url);
const { turBul, turGorseli } = await import('../tools/urun-tur.mjs');
const { turle, birlestir } = await import('../tools/paketli-uret.mjs');
const { PAKETLI } = await import('../js/paketli.js');
const S = JSON.parse(readFileSync(new URL('tools/veri/urun-tur.json', kok), 'utf8'));
const M = JSON.parse(readFileSync(new URL('tools/veri/urun-manifest.json', kok), 'utf8'));
const t = (ad, kategori, ek = {}) => turBul({ ad: `Örnek ${ad}`, marka: 'Örnek', kategori, ...ek });

test('tür: çeşit doğru (sütlü, bitter, beyaz; sade, meyveli)', () => {
  for (const [ad, kategori, tur] of [
    ['Sütlü Çikolata', 'cikolata', 'cikolata-sutlu'], ['%70 Kakao Bitter Çikolata', 'cikolata', 'cikolata-bitter'], ['Beyaz Çikolata', 'cikolata', 'cikolata-beyaz'],
    ['Bütün Fındıklı Sütlü Çikolata', 'cikolata', 'cikolata-findikli'], ['Fındık Kreması Dolgulu Sütlü Çikolata', 'cikolata', 'cikolata-sutlu'],
    ['Fındıklı Gofret', 'gofret', 'gofret'], ['Kremalı Bisküvi', 'biskuvi', 'biskuvi-kremali'], ['Damla Çikolatalı Kurabiye', 'biskuvi', 'kurabiye-damla'],
    ['Peynirli Kraker', 'kraker', 'kraker'], ['Susamlı Çubuk Kraker', 'kraker', 'cubuk-kraker'],
    ['Acı Biberli Patates Cipsi', 'cips', 'cips'], ['Peynirli Mısır Cipsi', 'cips', 'cips-misir'], ['Fırınlanmış Nohut Cipsi', 'cips', 'cips-baklagil'], ['Zeytinyağlı Popcorn', 'cips', 'patlamis-misir'],
    ['Kaymaksız Yoğurt', 'yogurt', 'yogurt'], ['Çilekli Yoğurt', 'yogurt', 'yogurt-cilekli'], ['Şeftalili Kayısılı Yoğurt', 'yogurt', 'yogurt-meyveli'],
    ['Sade Kefir', 'kefir-ayran', 'icecek-kefir'], ['Çilekli Kefir', 'kefir-ayran', 'kefir-cilekli'], ['Ekşi Ayran', 'kefir-ayran', 'icecek-ayran'], ['Çikolatalı Süt', 'sut-urunu', 'icecek-kakaolu-sut'],
    ['Taze Kaşar Peyniri', 'peynir', 'peynir-kasar'], ['Tulum Peyniri', 'peynir', 'peynir-tulum'], ['Labne', 'labne-lor', 'krem-peynir'], ['Dana Macar Salam', 'sarkuteri', 'salam'], ['Hindi Füme', 'sarkuteri', 'jambon'], ['Dana Kangal Sucuk', 'sarkuteri', 'sucuk'],
    ['Çizik Yeşil Zeytin', 'kahvaltilik', 'yesil-zeytin'], ['Yağlı Sele Zeytin', 'kahvaltilik', 'siyah-zeytin'], ['Vişne Reçeli', 'kahvaltilik', 'recel-koyu'], ['Kayısı Reçeli', 'kahvaltilik', 'recel-turuncu'],
    ['Kakaolu Fındık Kreması', 'kahvaltilik', 'findik-kremasi'], ['Yer Fıstığı Ezmesi', 'kahvaltilik', 'kuruyemis-ezmesi'], ['Çam Balı', 'kahvaltilik', 'bal'], ['Tahin Helvası', 'kahvaltilik', 'helva'],
    ['Kırmızı Mercimek', 'temel-gida', 'mercimek-kirmizi'], ['Yeşil Mercimek', 'temel-gida', 'mercimek-yesil'], ['Spagetti Makarna', 'temel-gida', 'spagetti'], ['Burgu Makarna', 'temel-gida', 'makarna-kesme'],
    ['Kavrulmuş Badem İçi', 'kuruyemis', 'badem'], ['Kabuklu Yer Fıstığı', 'kuruyemis', 'yer-fistigi-kabuklu'], ['Barbekü Soslu Yer Fıstığı', 'kuruyemis', 'kuruyemis-soslu'], ['Kuru İncir', 'kuru-meyve', 'kuru-incir'],
    ['Kornişon Turşusu', 'konserve', 'tursu'], ['Acı Biber Turşusu', 'konserve', 'tursu-diger'], ['Tatlı Biber Salçası', 'konserve', 'salca-biber'], ['Domates Salçası', 'konserve', 'salca-domates'],
    ['Domates Çorbası', 'hazir-yemek', 'corba-domates'], ['Fıstıklı Dondurma', 'dondurma', 'dondurma-fistikli'], ['Kornet Dondurma', 'dondurma', 'dondurma-kulah'],
  ]) assert.equal(t(ad, kategori), tur, ad);
});

test('tür: içecekler aynı bardak setine; marka adı türü değiştirmez', () => {
  for (const [ad, kategori, tur] of [
    ['Doğal Maden Suyu', 'gazli-icecek', 'icecek-soda'], ['Limonlu Maden Suyu', 'gazli-icecek', 'icecek-meyveli-soda'], ['Gazoz', 'gazli-icecek', 'icecek-gazoz'], ['Kola', 'gazli-icecek', 'icecek-kola'], ['Portakallı Gazoz', 'gazli-icecek', 'gazoz-portakal'],
    ['Portakal Meyveli İçecek', 'meyveli-icecek', 'icecek-portakal'], ['%100 Elma Suyu', 'meyveli-icecek', 'icecek-elma'], ['%100 Elma Vişne Suyu', 'meyveli-icecek', 'icecek-visne'], ['Mango Ananas Nektarı', 'meyveli-icecek', 'icecek-karisik'], ['Domates Suyu', 'meyveli-icecek', 'icecek-domates'],
    ['Şeftali Aromalı Soğuk Çay', 'meyveli-icecek', 'icecek-soguk-cay'], ['Limonata', 'meyveli-icecek', 'icecek-limonata'], ['Enerji İçeceği', 'enerji-icecegi', 'icecek-enerji'], ['Şalgam Suyu', 'diger-icecek', 'icecek-salgam'],
    ['Earl Grey Bardak Poşet Çay', 'cay', 'icecek-cay'], ['Limonlu Yeşil Çay', 'bitki-cayi', 'icecek-yesil-cay'], ['Papatya Çayı', 'bitki-cayi', 'icecek-bitki-cayi'], ['Türk Kahvesi', 'kahve', 'icecek-kahve'], ["3'ü 1 Arada", 'hazir-kahve', 'icecek-sutlu-kahve'], ['Soğuk Kahve Latte', 'hazir-kahve', 'icecek-soguk-kahve'], ['Sıcak Çikolata', 'hazir-kahve', 'icecek-sicak-cikolata'],
  ]) assert.equal(t(ad, kategori), tur, ad);
  assert.equal(turBul({ ad: 'Kahve Dünyası Sütlü Çikolata', marka: 'Kahve Dünyası', kategori: 'cikolata' }), 'cikolata-sutlu');
  assert.equal(turBul({ ad: 'Tat Domates Salçası', marka: 'Tat', kategori: 'konserve' }), 'salca-domates');
});

test('tür belli değilse belirsiz: görsel yok, ambalaj kartı', () => {
  assert.equal(t('Bilinmeyen Şey', 'cikolata'), 'belirsiz');
  assert.equal(turGorseli(S, 'belirsiz'), null);
  assert.throws(() => turGorseli(S, 'olmayan-tur'));
});

test('sözlük: her türün adı var; görseli olan kayıtlı, olmayanın arama sözü var', () => {
  for (const [k, v] of Object.entries(S.turler)) {
    assert.match(k, /^[a-z0-9-]+$/); assert.ok(v.ad, k);
    if (v.gorsel) assert.ok(S.gorseller[v.gorsel], `${k}: ${v.gorsel} kayıtlı değil`);
    else if (k !== 'belirsiz') assert.ok(v.arama, `${k}: arama sözü yok`);
  }
});

test('üretilen katalog: gt eşleyicinin sonucu ve kayıtlı bir görsel; bütün türler sözlükte; ürünlerin yarısından çoğu görselli', () => {
  const { sonuc, eslesme } = birlestir(PAKETLI, M.urunler);
  const tur = turle(sonuc, eslesme, S);
  const by = new Map(sonuc.map((x) => [x.id, x]));
  assert.equal(sonuc.length, PAKETLI.length);
  for (const b of PAKETLI) {
    assert.equal(b.gt, by.get(b.id)?.gt, `${b.id}: js/paketli.js eski (node tools/paketli-uret.mjs)`);
    if (b.gt) assert.ok(existsSync(new URL(`img/urun/tur/${b.gt}.webp`, kok)) || /^icecek-/.test(b.gt), `${b.id}: ${b.gt} dosyası yok`);
  }
  const kullanilan = new Set(tur.values());
  assert.ok(kullanilan.size >= 150, `${kullanilan.size} tür`);
  assert.ok(PAKETLI.filter((b) => b.gt).length > PAKETLI.length / 2);
  assert.ok([...tur.values()].filter((x) => x === 'belirsiz').length < PAKETLI.length * 0.1);
});

test('eksik listesi: görseli olmayan ve ürünü olan her tür docs/gorsel/EKSIK_URUN.md içinde', () => {
  const { sonuc, eslesme } = birlestir(PAKETLI, M.urunler);
  const t = turle(sonuc, eslesme, S);
  const gorselsiz = new Set(sonuc.filter((x) => !x.gt).map((x) => t.get(x.id))); // ürüne özel görsel (urun-ozel.json) alan listeden çıkar
  const tur = new Set(t.values());
  const d = readFileSync(new URL('docs/gorsel/EKSIK_URUN.md', kok), 'utf8');
  for (const k of tur) if (k !== 'belirsiz') assert.equal(d.includes(`(\`${k}\`)`), !S.turler[k].gorsel && gorselsiz.has(k), `${k} (node tools/paketli-uret.mjs --eksik-yaz)`);
});

test('ürüne özel görsel (tools/veri/urun-ozel.json): kayıt ürünlerde var, görseli kendi türünden değil, görsel sözlükte', () => {
  const ozel = JSON.parse(readFileSync(new URL('tools/veri/urun-ozel.json', kok), 'utf8')).urunler;
  const by = new Map(PAKETLI.map((x) => [x.id, x]));
  for (const [id, g] of Object.entries(ozel)) {
    assert.ok(S.gorseller[g], `${id}: ${g} sözlükte yok`);
    assert.equal(by.get(id)?.gt, g, `${id}: ürün yok ya da artık türünden görsel alıyor (kaydı sil)`);
  }
});
