// Paketli ürün görsellerinin lisansı (1202/gorsel; kullanıcı kararı 22 Aralık: market ve marka fotoğrafı yok). img/urun altındaki
// her dosyanın tools/veri/urun-tur.json'da kaynağı ve izinli lisansı var; yetim, eksik ya da büyük dosya yok.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';

const kok = new URL('..', import.meta.url);
const yol = (y) => new URL(y, kok);
const oku = (y) => readFileSync(yol(y), 'utf8');
const S = JSON.parse(oku('tools/veri/urun-tur.json'));
const IZINLI = ['Pexels License', 'Unsplash License', 'CC0', 'Kamu malı', 'Kendi üretimimiz'];
const YASAK = /migros|macrocenter|\bmarka\b|a101|\bbim\b|carrefour|trendyol|hepsiburada|getir\b|bilinmiyor/i;

const dosyalar = (k) => readdirSync(yol(k), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? dosyalar(`${k}${d.name}/`) : [`${k}${d.name}`]));

test('lisans: img/urun altındaki her dosyanın kaynağı ve izinli lisansı var; yetim dosya yok', () => {
  assert.deepEqual(S.izinliLisans, IZINLI);
  for (const f of dosyalar('img/urun/')) {
    const ad = f.match(/^img\/urun\/tur\/([a-z0-9-]+)\.webp$/)?.[1];
    assert.ok(ad, `${f}: ürün fotoğrafı klasörde kalmamalı (yalnız img/urun/tur/)`);
    assert.ok(S.gorseller[ad], `${f}: sözlükte kaynağı yok`);
    assert.ok(statSync(yol(f)).size <= 24 * 1024, `${f}: 24 KB'tan büyük`);
  }
});

test('lisans: her görselin kaydı izinli; market, marka ya da bilinmeyen kaynak yok; dosya yerinde (yalnız icecek-* bekleyebilir)', (t) => {
  const kaynaklar = oku('docs/gorsel/KAYNAKLAR.md');
  const kullanilan = new Set(Object.values(S.turler).map((x) => x.gorsel).filter(Boolean));
  const bekleyen = [];
  for (const [ad, g] of Object.entries(S.gorseller)) {
    assert.ok(IZINLI.includes(g.lisans), `${ad}: lisans ${g.lisans}`);
    assert.ok(g.aciklama, `${ad}: açıklama`);
    assert.doesNotMatch(JSON.stringify([g.kaynak, g.kaynakDosya, g.fotografci, g.lisans, g.uretim]), YASAK, ad);
    assert.ok(kullanilan.has(ad), `${ad}: hiçbir tür kullanmıyor`);
    if (g.uretim) { assert.equal(g.lisans, 'Kendi üretimimiz', ad); }
    else {
      assert.match(g.kaynak, /^https:\/\/(www\.pexels\.com\/photo|unsplash\.com|commons\.wikimedia\.org\/wiki)\//, `${ad}: kaynak sayfası`);
      assert.ok(g.fotografci && existsSync(yol(g.kaynakDosya)), `${ad}: fotoğrafçı ve kaynak dosya`);
      // Aynı fotoğrafın kaydı ve lisansı docs/gorsel/KAYNAKLAR.md ile aynı
      const satir = kaynaklar.split('\n').find((l) => l.startsWith(`| \`${g.kaynakDosya}\``));
      assert.ok(satir?.includes(g.kaynak) && satir.includes(`| ${g.lisans} |`), `${ad}: KAYNAKLAR.md ile uyuşmuyor`);
    }
    if (!existsSync(yol(`img/urun/tur/${ad}.webp`))) { assert.match(ad, /^icecek-/, `${ad}: dosya yok (python3 tools/urun-tur-gorsel.py ${ad})`); bekleyen.push(ad); }
  }
  t.diagnostic(`bekleyen içecek görseli: ${bekleyen.length}${bekleyen.length ? ` (${bekleyen.join(', ')})` : ''}`);
});

test('lisans: market ve marka görseli kaydı manifestte, seçimde ve uygulamada kalmadı; geri getiren araçlar durur', () => {
  const m = JSON.parse(oku('tools/veri/urun-manifest.json'));
  for (const u of m.urunler) {
    assert.equal(u.gorsel, null, u.ad); assert.equal(u.gorselUrl, null, u.ad);
    assert.ok([null, 'off', 'off-benzer'].includes(u.gorselKaynak), `${u.ad}: ${u.gorselKaynak}`);
    assert.ok(!u.lisans?.gorsel || u.lisans.gorsel === 'CC BY-SA 3.0', `${u.ad}: ${u.lisans?.gorsel}`);
  }
  assert.deepEqual(JSON.parse(oku('tools/veri/gorsel-secim.json')).secim, {});
  assert.doesNotMatch(oku('js/urunDetay.js') + oku('js/paketli.js'), /migrosone|migros\.com|img\/urun\/secim/);
  assert.match(oku('tools/urun-gorsel-market.py'), /if __name__ == '__main__':\n {4}sys\.exit\(KARAR\)\n\n/);
  assert.match(oku('tools/urun-gorsel-bul.py'), /'--uygula' in sys\.argv:\n {4}sys\.exit\(KARAR\)/);
  assert.match(oku('tools/urun-secim.py'), /if __name__ == '__main__':\n {4}sys\.exit\(KARAR\)\n\n/);
});
