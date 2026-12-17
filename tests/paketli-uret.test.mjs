// Manifest bağlayıcısı (tools/paketli-uret.mjs): ürün görselleri işinin manifesti js/foods.js PAKETLI bölümüne doğru girer.
// Örnek manifest: tests/fixtures/urun-manifest-ornek.json (gerçek manifest birleşimde bağlanır).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const kok = new URL('..', import.meta.url);
const { birlestir, manifestKaydi } = await import('../tools/paketli-uret.mjs');
const { PAKETLI } = await import('../js/foods.js');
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
  assert.equal(manifestKaydi(ornek.urunler[3]).ret, 'besin eksik');
  assert.equal(manifestKaydi(ornek.urunler[4]).ret, 'kategori yok');
});

test('birleştirme: aynı barkod güncellenir (kimlik ve ad korunur), yenisi eklenir, geçersizler sayılır', () => {
  const { sonuc, ret, guncel, yeni } = birlestir(PAKETLI, ornek.urunler, { gorselVar: () => false });
  assert.equal(guncel, 1);
  assert.equal(yeni, 2);
  assert.deepEqual(ret, { 'besin eksik': 1, 'kategori yok': 1 });
  assert.equal(sonuc.length, PAKETLI.length + 2);
  const c = sonuc.find((x) => x.barkod === '8690504027508');
  assert.equal(c.id, 'ulker-cokonat');
  assert.equal(c.ad, 'Ülker Çokonat');
  assert.equal(c.k, 548);
  assert.ok(PAKETLI.find((x) => x.id === 'ulker-cokonat').k !== 548, 'girdi dizisi değişmez');
  const { sonuc: yalniz } = birlestir(PAKETLI, ornek.urunler, { yalniz: true, gorselVar: () => false });
  assert.equal(yalniz.length, 3);
});

test('komut: foods.js kopyasına yazar; çıktı yüklenir ve FOODS kimlikleri tekil', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kiloa-uret-'));
  try {
    const hedef = join(dir, 'foods.js');
    copyFileSync(new URL('js/foods.js', kok), hedef);
    execFileSync(process.execPath, ['tools/paketli-uret.mjs', 'tests/fixtures/urun-manifest-ornek.json', '--cikti', hedef], { cwd: kok });
    const { FOODS, PAKETLI: P } = await import(`${pathToFileURL(hedef).href}?t=${Date.now()}`);
    assert.equal(P.length, PAKETLI.length + 2);
    assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length);
    const bar = P.find((x) => x.ad === 'Örnekmarka Fındıklı Bar');
    assert.equal(bar.barkod, '1000000000017');
    assert.equal(bar.foto, undefined);
    assert.match(readFileSync(hedef, 'utf8'), /Open Database License/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
