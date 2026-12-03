// Z6-F2 pilot (docs/PLAN_BEDEN2.md F2, §5): pantolon beli animasyonlu ölçü kartları.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const kok = new URL('..', import.meta.url);
const oku = (y) => readFileSync(new URL(y, kok), 'utf8');
const { bedenKlipHtml, bedenMedya, BEDEN_KLIP } = await import('../js/manken.js');

test('klip oynatıcısı: WebM önce, MP4 yedek, poster; sessiz, döngü, satır içi', () => {
  const h = bedenKlipHtml('pantolonBel', { etiket: 'Pantolon beli nasıl ölçülür', azalt: false, tema: 'gece' });
  assert.match(h, /<video muted loop playsinline autoplay preload="auto" poster="\.\/medya\/beden\/pantolon-beli-gece\.jpg"/);
  assert.ok(h.indexOf('.webm') < h.indexOf('.mp4'), 'WebM önce');
  assert.match(h, /aria-label="Pantolon beli nasıl ölçülür"/);
  assert.match(h, /data-klip-oynat[^>]*hidden/);
  assert.equal(bedenKlipHtml('yok'), '');
  assert.equal(BEDEN_KLIP.pantolonBel, 'pantolon-beli');
  assert.equal(bedenMedya('pantolonBel', 'gun', '.mp4'), './medya/beden/pantolon-beli-gun.mp4');
});

test('azaltılmış harekette ya da veri tasarrufunda kendiliğinden oynamaz: poster ve "Oynat" düğmesi', () => {
  const h = bedenKlipHtml('pantolonBel', { azalt: true, tema: 'gun' });
  assert.match(h, /preload="none"/);
  assert.ok(!/autoplay/.test(h));
  assert.ok(!/data-klip-oynat[^>]*hidden/.test(h), 'Oynat düğmesi görünür');
  assert.match(oku('js/manken.js'), /navigator\.connection\?\.saveData/);
});

test('servis çalışanı: medya kalıcı önbellekte, sürüm değişince silinmez, video parça isteği 206', () => {
  const sw = oku('sw.js');
  assert.match(sw, /const MEDYA = 'kiloa-medya-1'/);
  assert.match(sw, /url\.pathname\.includes\('\/medya\/'\)/);
  assert.match(sw, /caches\.open\(MEDYA\)/);
  // Etkinleştirmede yalnız eski sürüm önbellekleri (denge-*) silinir; kiloa-medya-* kalır
  assert.match(sw, /k\.startsWith\('denge-'\) && k !== SURUM/);
  assert.match(sw, /status: 206/);
});

test('medya dosyaları: iki tema, WebM + MP4 ≤ 400 KB, poster ve kart görselleri', () => {
  for (const tema of ['gece', 'gun']) {
    for (const ek of ['.webm', '.mp4']) {
      const y = new URL(`medya/beden/pantolon-beli-${tema}${ek}`, kok);
      assert.ok(existsSync(y), `${tema}${ek} yok`);
      const kb = statSync(y).size / 1024;
      assert.ok(kb <= 400 && kb > 20, `${tema}${ek}: ${kb.toFixed(0)} KB`);
    }
    for (const ek of ['.jpg', '-durus.jpg', '-oku.jpg']) assert.ok(existsSync(new URL(`medya/beden/pantolon-beli-${tema}${ek}`, kok)), `${tema}${ek} yok`);
  }
});

test('pantolon beli kartları (§5): 5 kart, 2. kart video, 4. kart dikkat seviyesi, W numarası ölçüden', async () => {
  const { store } = await import('../js/store.js');
  const { konuBul } = await import('../js/hikayeler.js');
  store.guncelle((s) => { s.olcum = []; });
  const kartlar = konuBul('olcu-pantolonBel', { eylemsiz: true }).kartlar;
  assert.equal(kartlar.length, 5);
  assert.deepEqual(kartlar.map((k) => k.baslik), ['Duruş', 'Mezura yolu', 'Oku', 'Doğal belden ölçme', 'Neye yarar?']);
  assert.match(kartlar[1].gorsel, /<video/);
  assert.equal(kartlar[3].seviye, 'dikkat');
  assert.match(kartlar[2].metin, /bir parmak sığsın, iki parmak sığmasın/);
  assert.match(kartlar[4].metin, /Ölçünce W numaran/);
  store.guncelle((s) => { s.olcum = [{ t: '2026-12-01', pantolonBel: 98 }]; });
  assert.match(konuBul('olcu-pantolonBel', { eylemsiz: true }).kartlar[4].metin, /Senin W'n: 39 \(son ölçün 98 cm\)/);
  for (const k of kartlar) assert.ok(k.metin.length <= 140, `metin uzun: ${k.baslik}`);
});
