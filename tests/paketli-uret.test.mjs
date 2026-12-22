// Manifest bağlayıcısı (tools/paketli-uret.mjs): ürün görselleri işinin manifesti js/paketli.js bölümüne doğru girer.
// Örnek manifest: tests/fixtures/urun-manifest-ornek.json (gerçek manifest birleşimde bağlanır).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, copyFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const kok = new URL('..', import.meta.url);
const { birlestir, manifestKaydi, secimOku, secimUygula } = await import('../tools/paketli-uret.mjs');
const { FOODS, PAKETLI, paketliYukle } = await import('../js/foods.js');
await paketliYukle();
const ornek = JSON.parse(readFileSync(new URL('tests/fixtures/urun-manifest-ornek.json', kok), 'utf8'));

test('manifest kaydı: değerler, porsiyon, şeker ve sodyum; görsel dosyası yoksa foto yok', () => {
  const { kayit } = manifestKaydi(ornek.urunler[1], { gorselVar: () => false });
  assert.equal(kayit.ad, 'Örnekmarka Fındıklı Bar');
  assert.equal(kayit.kat, 'Paketli Atıştırmalık');
  assert.deepEqual([kayit.k, kayit.p, kayit.c, kayit.f, kayit.l, kayit.s, kayit.sk], [480, 9, 56, 24, 4, 80, 30]);
  assert.deepEqual(kayit.por, [['1 paket (40 g)', 40], ['1 porsiyon (20 g)', 20]]);
  assert.equal(kayit.foto, undefined);
  assert.equal(manifestKaydi(ornek.urunler[1], { gorselVar: () => true }).kayit.foto, 1);
  const ayran = manifestKaydi(ornek.urunler[2], { gorselVar: () => true }).kayit;
  assert.equal(ayran.barkod, null);
  assert.equal(ayran.foto, undefined, 'gorsel: null → simge');
  assert.deepEqual(ayran.por, [['1 su bardağı (200 ml)', 200], ['1 kutu/şişe (300 ml)', 300]], 'büyük şişede önce bir bardak');
  assert.equal(manifestKaydi(ornek.urunler[3]).ret, 'kalori yok', 'yalnız kalorisi olmayan dışarıda kalır');
  // Bilinmeyen kategori dışarıda kalmaz; etikette lif yoksa manifestin tahmini, "yaklaşık" bayrağıyla
  const yeni = manifestKaydi(ornek.urunler[4], { gorselVar: () => true }).kayit;
  assert.equal(yeni.kat, 'Paketli Atıştırmalık');
  assert.equal(yeni.l, 2.5);
  assert.equal(yeni.lt, 1);
  assert.equal(kayit.lt, undefined, 'etiketteki lif tahmin değil');
});

test('birleştirme: aynı barkod güncellenir (kimlik ve ad korunur), yenisi eklenir, geçersizler sayılır', () => {
  const { sonuc, ret, guncel, yeni } = birlestir(PAKETLI, ornek.urunler, { gorselVar: () => false });
  assert.equal(guncel, 1);
  assert.equal(yeni, 3);
  assert.deepEqual(ret, { 'kalori yok': 1 });
  assert.equal(sonuc.length, PAKETLI.length + 3);
  const c = sonuc.find((x) => x.barkod === '8690504027508');
  assert.equal(c.id, 'ulker-cokonat');
  assert.equal(c.ad, 'Ülker Çokonat');
  assert.equal(c.k, 548);
  assert.ok(PAKETLI.find((x) => x.id === 'ulker-cokonat').k !== 548, 'girdi dizisi değişmez');
  const { sonuc: yalniz } = birlestir(PAKETLI, ornek.urunler, { yalniz: true, gorselVar: () => false });
  assert.equal(yalniz.length, 4);
});

test('komut: paketli.js kopyasına yazar; çıktı yüklenir, kimlikler tekil ve genel kayıtlarla çakışmaz', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kiloa-uret-'));
  try {
    const hedef = join(dir, 'paketli.js');
    copyFileSync(new URL('js/paketli.js', kok), hedef);
    execFileSync(process.execPath, ['tools/paketli-uret.mjs', 'tests/fixtures/urun-manifest-ornek.json', '--cikti', hedef], { cwd: kok });
    const { PAKETLI: P } = await import(`${pathToFileURL(hedef).href}?t=${Date.now()}`);
    assert.equal(P.length, PAKETLI.length + 3);
    assert.equal(P.find((x) => x.barkod === '1000000000031').lt, 1, 'lt sıkışık satırdan açılır');
    const genel = FOODS.filter((f) => !f.marka).map((f) => f.id);
    const ids = [...genel, ...P.map((f) => f.id)];
    assert.equal(new Set(ids).size, ids.length);
    const bar = P.find((x) => x.ad === 'Örnekmarka Fındıklı Bar');
    assert.equal(bar.barkod, '1000000000017');
    assert.equal(bar.foto, undefined);
    assert.match(readFileSync(hedef, 'utf8'), /Open Database License/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('gece partisi: görsel yolu manifestin gorsel alanından (barkoddan türetilmez); üst grup gr; temel gıda', () => {
  const u = { ad: 'Örnek Kırmızı Mercimek', marka: 'Örnek', kategori: 'temel-gida', kcal: 340, protein: 24, karbonhidrat: 52, yag: 1.5, barkod: '8690000000017', gorsel: 'img/urun/8690000000999.webp', grup: 'Temel gıda ve konserve' };
  const { kayit } = manifestKaydi(u, { gorselVar: () => true });
  assert.equal(kayit.foto, '8690000000999', 'off-benzer: başka ürünün görseli');
  assert.equal(kayit.gr, 'Temel gıda ve konserve');
  assert.equal(kayit.kat, 'Baklagil');
  assert.equal(manifestKaydi({ ...u, gorsel: 'img/urun/8690000000017.webp' }, { gorselVar: () => true }).kayit.foto, 1);
  assert.equal(manifestKaydi({ ...u, barkod: null, gorsel: 'img/urun/8690000000999.webp' }, { gorselVar: () => true }).kayit.foto, '8690000000999', 'barkodsuz kayıt');
  assert.equal(manifestKaydi({ ...u, gorsel: null }, { gorselVar: () => true }).kayit.foto, undefined);
  assert.equal(manifestKaydi({ ...u, ad: 'Örnek Baldo Pirinç' }, { gorselVar: () => false }).kayit.kat, 'Ekmek & Tahıl');
});

test('elle görsel seçimi: her seçimin dosyası var ve kayda bağlı; kaldırılan görselde foto yok, kaynak üretici ya da market', async () => {
  await paketliYukle();
  const secim = secimOku(new URL('tools/veri/gorsel-secim.json', kok));
  assert.ok(Object.keys(secim).length >= 20);
  const { DETAY } = await import('../js/urunDetay.js');
  for (const [id, s] of Object.entries(secim)) {
    if (id === 'carrefour-donuts-chocolat') continue; // besin değeri boş geldiği için katalog dışı (besin denetimi, 22 Aralık)
    const b = PAKETLI.find((x) => x.id === id);
    assert.ok(b, `kayıt yok: ${id}`);
    if (s.gorsel === null) { assert.ok(!b.foto, id); assert.ok(!DETAY[id]?.gk, id); continue; }
    assert.equal(b.foto, `img/urun/secim/${id}.webp`, id);
    assert.ok(existsSync(new URL(b.foto, kok)), `dosya yok: ${b.foto}`);
    assert.ok(['marka', 'migros', 'off'].includes(DETAY[id]?.gk), id);
  }
  // Uygulama dışı kopyada: seçimsiz kayıt değişmez, kaldırılan foto silinir
  const l = [{ id: 'a', foto: 1 }, { id: 'b', foto: 1 }];
  assert.equal(secimUygula(l, { b: { gorsel: null } }), 1);
  assert.deepEqual(l, [{ id: 'a', foto: 1 }, { id: 'b' }]);
});
