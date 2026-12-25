// Paketli ürün görsellerinin lisansı (1202/gorsel; kullanıcı kararı 22 Aralık: market ve marka fotoğrafı yok). img/urun altındaki
// her dosyanın tools/veri/urun-tur.json'da kaynağı ve izinli lisansı var; yetim, eksik ya da büyük dosya yok.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';

const { URETIM } = await import('../js/yemekGorsel.js');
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
  const kullanilan = new Set([...Object.values(S.turler).map((x) => x.gorsel).filter(Boolean), ...Object.keys(URETIM), ...Object.values(JSON.parse(oku('tools/veri/urun-ozel.json')).urunler)]);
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

test('lisans: paketsiz kayıtların ortak görselleri kendi üretimimiz; büyük ve küçük dosya yerinde, yetim yok', () => {
  for (const g of Object.keys(URETIM)) {
    assert.equal(S.gorseller[g]?.lisans, 'Kendi üretimimiz', g);
    assert.ok(existsSync(yol(`img/urun/tur/${g}.webp`)), `${g}: küçük`);
    assert.ok(statSync(yol(`img/uretim/${g}.webp`)).size <= 80 * 1024, `${g}: kapak`);
  }
  assert.deepEqual(readdirSync(yol('img/uretim/')).sort(), Object.keys(URETIM).map((g) => `${g}.webp`).sort());
  const idler = Object.values(URETIM).flatMap(([, l]) => l.split(' '));
  assert.equal(new Set(idler).size, idler.length, 'bir kayıt iki görsele bağlı');
});

test('lisans: Creative Commons fotoğrafların hepsinde fotoğrafçı, kaynak adresi, lisans adresi ve değişiklik notu uygulamada', async () => {
  const { YEMEK_GORSELLERI, fotoAltyazi, lisansAdresi } = await import('../js/yemekGorsel.js');
  const { COMMONS } = await import('../js/fotoKaynak.js');
  const { uret } = await import('../tools/foto-kaynak-uret.mjs');
  assert.equal(oku('js/fotoKaynak.js'), uret(), 'node tools/foto-kaynak-uret.mjs');
  const satirlar = new Map(oku('docs/gorsel/KAYNAKLAR.md').split('\n').map((s) => s.split('|').map((x) => x.trim()))
    .filter((h) => /^`img\/yemek\/[a-z0-9-]+\.webp`$/.test(h[1] || '')).map((h) => [h[1].slice(11, -6), h]));
  const cc = readdirSync(yol('img/yemek/')).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).filter((id) => /^CC BY/.test(satirlar.get(id)?.[5] || ''));
  assert.ok(cc.length > 0, 'CC fotoğraf kalmadıysa bu sınama ve künye altyapısı kaldırılabilir'); // sayı, sahibin ürettiği resimler geldikçe azalır (1206)
  for (const id of cc) {
    const g = YEMEK_GORSELLERI[id]; const h = satirlar.get(id);
    assert.ok(g?.foto && h[4].includes(g.foto), `${id}: fotoğrafçı`);
    assert.equal(g.lisans, h[5], `${id}: lisans`);
    assert.equal(`https://commons.wikimedia.org/wiki/File:${decodeURI(COMMONS[id] || '')}`, decodeURI(h[3]), `${id}: kaynak adresi`);
    assert.match(lisansAdresi(g.lisans), /^https:\/\/creativecommons\.org\/licenses\/by(-sa)?\/\d\.\d\/([a-z]{2}\/)?$/, `${id}: lisans adresi`);
    assert.equal(fotoAltyazi(g), `Fotoğraf: ${g.foto}, Wikimedia, ${g.lisans}, değiştirildi`);
  }
  for (const [id, g] of Object.entries(YEMEK_GORSELLERI)) if (/^CC BY/.test(g.lisans || '')) assert.ok(COMMONS[id], `${id}: Commons adresi`);
  // Pexels dışındaki kaynak Pexels diye yazılmaz
  for (const [id, h] of satirlar) if (/unsplash\.com/.test(h[3]) && YEMEK_GORSELLERI[id]) assert.equal(YEMEK_GORSELLERI[id].kaynak, 'Unsplash', id);
});

test('lisans: kategori kapaklarında CC BY ya da CC BY-SA fotoğraf yok', () => {
  const md = oku('docs/gorsel/KAYNAKLAR.md');
  const arac = oku('tools/kategori-kapak.py'); const kapak = arac.slice(arac.indexOf('KAPAK = {'), arac.indexOf('\n}\n', arac.indexOf('KAPAK = {')));
  const adlar = [...kapak.matchAll(/'([a-z0-9/-]+)'(?!:)/g)].map((m) => m[1]);
  assert.ok(adlar.length > 40);
  for (const a of adlar) {
    if (a.startsWith('tur/')) { assert.match(S.gorseller[a.slice(4)]?.lisans || '', /^(Kendi üretimimiz|Pexels License|CC0|Kamu malı)$/, a); continue; }
    const satir = md.split('\n').find((l) => l.startsWith(`| \`img/yemek/${a}.webp\``));
    assert.ok(satir, `${a}: kayıt yok`); assert.doesNotMatch(satir, /\| CC BY/, `${a}: kapakta CC BY fotoğraf`);
  }
});
