// Uygulamanın adı Kiloa (docs/tasarim/onay/ISIM.md, kullanıcı kararı 3 Aralık). appId, depo, depolama anahtarları
// ve sw önbellek adı değişmez; görünen her "Denge" Kiloa olur, Türkçe ekler kalın ünlüyle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const oku = (y) => readFileSync(join(KOK, y), 'utf8');
const jsDosyalari = (d = 'js') => readdirSync(join(KOK, d)).flatMap((f) => (statSync(join(KOK, d, f)).isDirectory() ? jsDosyalari(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []));
const yorumsuz = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1').replace(/<!--[\s\S]*?-->/g, '');
// 1.20: "Denge egzersizi" sağlık terimi; "Pınar Denge", "Uno Denge" gerçek ürün adları (Open Food Facts / market etiketi)
const IZIN = [/github\.io\/denge/g, /metehanakhan\/denge/g, /ESKI_KLASOR = 'Denge'/g, /eski Belgeler\/Denge/g, /Denge egzersiz/g, /(Pınar|Uno) Denge/g];
const DOSYALAR = () => [...jsDosyalari(), 'index.html', 'manifest.webmanifest', 'privacypolicy.html', 'capacitor.config.json'];

test('görünen yerlerde büyük harfle marka "Denge" yok ("Dengeli" gibi sözcükler serbest)', () => {
  const kotu = [];
  for (const f of DOSYALAR()) {
    let s = yorumsuz(oku(f));
    for (const r of IZIN) s = s.replace(r, '');
    for (const m of s.matchAll(/\bDenge(?![A-Za-zÇĞİÖŞÜçğıöşü])/g)) kotu.push(`${f}: …${s.slice(Math.max(0, m.index - 30), m.index + 20).replace(/\n/g, ' ')}…`);
  }
  assert.deepEqual(kotu, []);
});

test('Kiloa ardından ince ünlülü ek yok (Kiloa\'ye, Kiloa\'yi, Kiloa\'nin, Kiloa\'de)', () => {
  for (const f of DOSYALAR()) {
    assert.ok(!/Kiloa\\?['’](ye|yi|nin|de|den|deki|yle)(?![a-zçğıöşü])/.test(oku(f)), `${f}: ince ek`);
  }
});

test('ad, alt başlık, Android adı ve APK dosya adı Kiloa; kimlikler değişmedi', () => {
  const man = JSON.parse(oku('manifest.webmanifest'));
  assert.equal(man.short_name, 'Kiloa');
  assert.equal(man.name, 'Kiloa — Kişisel Kilo Koçu');
  const cap = JSON.parse(oku('capacitor.config.json'));
  assert.equal(cap.appName, 'Kiloa');
  assert.equal(cap.appId, 'io.github.denge.saglik', 'appId değişmez (veri ve güncelleme zinciri)');
  assert.match(oku('index.html'), /<title>Kiloa<\/title>/);
  assert.match(oku('js/app.js'), /Kiloa<small>Kişisel Kilo Koçu<\/small>/);
  assert.match(oku('sw.js'), /denge-v\d+\.\d+\.\d+/, 'sw önbellek adı değişmez');
  assert.match(oku('js/store.js'), /'denge\.v1'/, 'depolama anahtarı değişmez');
  const yml = oku('.github/workflows/android.yml');
  assert.match(yml, /echo "dosya=kiloa-\$ad\$ek"/);
  assert.match(yml, /files: \$\{\{ steps\.surum\.outputs\.dosya \}\}\.apk/);
  // K9: -on etiketi ön sürüm (pre-release), en son sürüm sayılmaz
  assert.match(yml, /\*-on\) on=true; ek="-on"/);
  assert.match(yml, /prerelease: \$\{\{ steps\.surum\.outputs\.on \}\}/);
  assert.match(yml, /grep -oP "denge-v/);
  assert.match(oku('js/rapor.js'), /Kiloa, sağlık özeti/);
});

test('otomatik yedek Belgeler/Kiloa; eski Belgeler/Denge dosyaları silinmez, listede görünür, denge-yedek kabul edilir', async () => {
  const oy = await import('../js/otoYedek.js');
  assert.equal(oy.KLASOR, 'Kiloa');
  assert.equal(oy.ESKI_KLASOR, 'Denge');
  assert.ok(oy.DOSYA.test('kiloa-yedek-2026-12-03.json') && oy.DOSYA.test('denge-yedek-2026-11-20.json'));
  const dosyalar = { Kiloa: ['kiloa-yedek-2026-12-03.json'], Denge: ['denge-yedek-2026-11-20.json', 'denge-yedek-2026-12-01.json', 'baska.txt'] };
  const fs = { readdir: async ({ path }) => ({ files: (dosyalar[path] || []).map((name) => ({ name })) }) };
  const l = await oy.yedekDosyalari(fs);
  assert.deepEqual(l.map((x) => `${x.klasor}/${x.ad}`), ['Kiloa/kiloa-yedek-2026-12-03.json', 'Denge/denge-yedek-2026-12-01.json', 'Denge/denge-yedek-2026-11-20.json']);
  // Silme yalnız yeni klasörde
  const s = oku('js/otoYedek.js');
  assert.match(s, /fs\.deleteFile\(\{ path: `\$\{KLASOR\}\//);
  assert.ok(!/deleteFile\(\{ path: `\$\{ESKI_KLASOR\}/.test(s));
});
