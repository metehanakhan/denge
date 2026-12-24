// R6 Ölçüm (docs/tasarim/yeni/OLCUM.md, YENIDEN_TASARIM.md §4b): öğren adımları, 3B klipler, Türkçe tarih.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const kok = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const { adimGorselleri, ogrenMetni, OGREN, BOLUM, rehberYolu, REHBER_HAZIR } = await import('../js/olcumIcerik.js');
const { klipHtml, KLIPLI, klipYolu } = await import('../js/manken.js');
const { TUM_BOLGELER } = await import('../js/content.js');

test('uygulamada tarayıcının tarih kutusu yok (input type=date), tarihler Türkçe takvimle', () => {
  const dosyalar = [];
  const gez = (d) => { for (const f of readdirSync(join(kok, d), { withFileTypes: true })) { if (f.isDirectory()) gez(join(d, f.name)); else if (f.name.endsWith('.js')) dosyalar.push(join(d, f.name)); } };
  gez('js');
  for (const f of dosyalar) assert.ok(!/type=["']date["']/.test(readFileSync(join(kok, f), 'utf8')), `${f}: input type="date" kaldı`);
});

test('temel 4 bölgede Bul, Sar ve Oku görselleri birbirinden farklı (iki cinsiyet, iki tema)', () => {
  for (const cins of ['e', 'k']) for (const tema of ['gece', 'gun']) for (const b of KLIPLI) {
    const g = adimGorselleri(cins, b, tema);
    const imza = ['bul', 'sar', 'oku'].map((k) => `${g[k].poster}|${g[k].video ? g[k].bolum.join('-') : 'durağan'}`);
    assert.equal(new Set(imza).size, 3, `${cins}-${b}-${tema}: ${imza.join(' , ')}`);
  }
  assert.ok(BOLUM.sar[1] <= BOLUM.oku[0] && BOLUM.oku[1] <= 3, 'Sar ve Oku bölümleri çakışmaz, klip 3 sn');
});

test('her bölgede her adım tek büyük cümle + bir küçük cümle', () => {
  assert.deepEqual(Object.keys(OGREN).sort(), TUM_BOLGELER.filter((x) => !x.giyim).map((x) => x.id).sort(), 'her ölçünün kendi cümleleri var');
  for (const r of TUM_BOLGELER.filter((x) => !x.giyim)) for (const cins of ['e', 'k']) {
    const m = ogrenMetni(r, cins);
    for (const k of ['bul', 'sar', 'oku', 'hata']) {
      assert.equal(m[k].length, 2, `${r.id} ${k}`);
      assert.ok(m[k][0].length <= 60, `${r.id} ${k}: büyük cümle uzun (${m[k][0].length})`);
      assert.ok(m[k][1].length <= 110, `${r.id} ${k}: küçük cümle uzun (${m[k][1].length})`);
      assert.ok(!/kadın|erkek/i.test(m[k].join(' ')), `${cins} ${r.id} ${k}: cümle karşı cinsten söz etmez, doğrudan kişiye söyler`);
    }
  }
});

test('klip: azaltılmış harekette kendiliğinden oynamaz, poster ve Oynat düğmesi görünür', () => {
  const az = klipHtml('e', 'bel', { azalt: true, tema: 'gece' });
  assert.ok(!/\bautoplay\b/.test(az) && /preload="none"/.test(az), 'azaltılmışta autoplay var');
  assert.match(az, /data-klip-oynat[^>]*aria-label="Klibi oynat"\s*>/, 'Oynat düğmesi gizli');
  const normal = klipHtml('e', 'bel', { azalt: false, tema: 'gun' });
  assert.match(normal, /\bautoplay\b/); assert.match(normal, /\bmuted\b/); assert.match(normal, /\bplaysinline\b/); assert.match(normal, /\bloop\b/);
  assert.match(normal, /e-bel-gun\.mp4/); assert.match(normal, /e-bel-gun\.webm/); assert.match(normal, /poster="img\/manken\/klip\/e-bel-gun\.webp"/);
  assert.equal(klipHtml('e', 'bilek'), '', 'klibi olmayan bölgede boş');
});

test('her temel bölgenin klibi var ve boyut sınırında (≤ 250 KB video, iki tema, iki cinsiyet)', () => {
  for (const cins of ['e', 'k']) for (const tema of ['gece', 'gun']) for (const b of KLIPLI) {
    for (const u of ['mp4', 'webm', 'webp']) {
      const yol = join(kok, klipYolu(cins, b, tema, u));
      assert.ok(existsSync(yol), `${yol} yok`);
      if (u !== 'webp') assert.ok(statSync(yol).size <= 250 * 1024, `${yol}: ${Math.round(statSync(yol).size / 1024)} KB`);
    }
    for (const ek of ['-bul', '-sar']) assert.ok(existsSync(join(kok, klipYolu(cins, b, tema, 'webp').replace('.webp', `${ek}.webp`))), `${cins}-${b}-${tema}${ek}.webp yok`);
  }
  const konum = JSON.parse(readFileSync(join(kok, 'img/manken/klip/klip.json'), 'utf8'));
  for (const cins of ['e', 'k']) for (const b of KLIPLI) {
    const k = konum[`${cins}-${b}`];
    assert.ok(k && k.isaret.length >= 1 && k.cizgi.length === 4, `${cins}-${b}: Bul konumları eksik`);
    for (const [, x, y] of k.isaret) assert.ok(x > 0 && x < 1 && y > 0 && y < 1, `${cins}-${b}: nirengi kadraj dışında`);
  }
});

test('ölçü rehberi: hazır bölgelerde iki model, dört adım; dosyalar yerinde ve küçük', () => {
  for (const id of REHBER_HAZIR) for (const cins of ['e', 'k']) for (const adim of ['bul', 'sar', 'oku', 'hata']) for (const uz of ['webm', 'mp4', 'webp']) {
    const yol = join(kok, rehberYolu(cins, id, adim, uz));
    assert.ok(existsSync(yol), `${yol} yok`);
    assert.ok(statSync(yol).size <= (uz === 'webp' ? 60 : 320) * 1024, `${yol}: ${Math.round(statSync(yol).size / 1024)} KB`);
  }
});
