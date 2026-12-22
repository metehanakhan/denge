// Çizilmiş ambalaj kartı (18 Aralık; kullanıcı kuralı "Resimsiz de kalmasın"): hiçbir markalı ürün görselsiz çizilmez.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const oku = (y) => readFileSync(new URL(`../${y}`, import.meta.url), 'utf8');
const { PAKETLI } = await import('../js/paketli.js');
const M = await import('../js/ambalaj.js');

test('ambalaj: ortak görseli olmayan her markalı ürüne kart; şekil türden, ton markadan (kararlı, kırmızı yok)', () => {
  const yok = PAKETLI.filter((b) => !b.gt);
  assert.ok(yok.length > 100);
  const sekil = new Set();
  for (const b of yok) {
    const s = M.ambalajSvg(b);
    assert.match(s, /^<svg class="amb" viewBox="0 0 64 64"/, b.id);
    assert.match(s, /class="amb-m"[^>]*>[^<]+</, `${b.id}: marka yazısı`);
    sekil.add(M.ambalajSekli(b));
  }
  assert.ok(sekil.size >= 10, [...sekil].join(','));
  assert.deepEqual(M.markaTonu('Ülker'), M.markaTonu('ülker'));
  for (const b of PAKETLI.slice(0, 400)) { const [h] = M.markaTonu(b.marka); assert.ok(h >= 20 && h <= 340, `${b.marka}: ${h}`); }
  assert.equal(M.ambalajSekli({ ad: 'Örnek Kaşar Peyniri', kat: 'Süt Ürünleri' }), 'peynir');
  assert.equal(M.ambalajSekli({ ad: 'Örnek Patates Cipsi', kat: 'Paketli Atıştırmalık' }), 'cips');
  assert.equal(M.ambalajSekli({ ad: 'Örnek Sütlü Çikolata', kat: 'Paketli Atıştırmalık' }), 'bar');
  // Şekil ürünün kendisinden gelir, malzeme ya da marka adındaki hece yanıltmaz (22 Aralık: Milka süt kutusu, patlıcan teneke çiziliyordu)
  for (const [ad, sekil] of [['Milka Beyaz Çikolata', 'bar'], ['Örnek Peynirli Kraker', 'paket'], ['Örnek Közlenmiş Patlıcan', 'kavanoz'], ['Örnek Acı Biber Turşusu', 'kavanoz'],
    ['Örnek Peynir Aromalı Mısır Cipsi', 'cips'], ['Örnek Kola Aromalı Şekerleme', 'dikPoset'], ['Örnek Peynirli Noodle', 'kase'], ['Örnek Süt', 'karton'], ['Örnek Çilekli Milkshake', 'karton'], ['Örnek Enerji İçeceği', 'teneke']]) {
    assert.equal(M.ambalajSekli({ ad, kat: 'Paketli Atıştırmalık' }), sekil, ad);
  }
  assert.doesNotMatch(oku('js/ambalaj.js'), /\(\?</, 'geriye bakış eski WebView sürümlerinde modülü düşürür');
  const e = M.etiketYazisi({ marka: 'Örnek', ad: 'Örnek Fındıklı Gofret 40 g' });
  assert.equal(e.marka, 'Örnek'); assert.deepEqual(e.satir, ['Fındıklı', 'Gofret']);
});

test('ambalaj: liste, katalog kartı ve görsel inmeyince yedek kartı kullanır', () => {
  const ys = oku('js/yemekSec.js'), ke = oku('js/katalogEkran.js');
  assert.match(ys, /if \(b\.barkod !== undefined\) return `<span class="kf amb-kutu" data-amb-id=/);
  assert.match(ys, /import\('\.\/ambalaj\.js'\)/); assert.doesNotMatch(ys, /from '\.\/ambalaj\.js'/, 'ilk yükleme ağacına girmez');
  assert.match(ys, /data-yedek-id=/); assert.match(ys, /ambalajHtml\(b\)\); im\.remove\(\)/);
  assert.match(ke, /amb-kutu">\$\{ambalajSvg\(b\)\}/);
  assert.match(oku('sw.js'), /'\.\/js\/ambalaj\.js'/);
});
