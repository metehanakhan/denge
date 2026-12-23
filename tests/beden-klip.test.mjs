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

test('medya dosyaları: iki tema, WebM + MP4 ≤ 150 KB, poster ve kart görselleri', () => {
  for (const tema of ['gece', 'gun']) {
    for (const ek of ['.webm', '.mp4']) {
      const y = new URL(`medya/beden/pantolon-beli-${tema}${ek}`, kok);
      assert.ok(existsSync(y), `${tema}${ek} yok`);
      const kb = statSync(y).size / 1024;
      assert.ok(kb <= 150 && kb > 20, `${tema}${ek}: ${kb.toFixed(0)} KB`);
    }
    for (const ek of ['.jpg', '-durus.jpg', '-oku.jpg', '-sonuc.jpg']) assert.ok(existsSync(new URL(`medya/beden/pantolon-beli-${tema}${ek}`, kok)), `${tema}${ek} yok`);
  }
});

// Yapay profil (KARARLAR 4): göğüs 110, karın 123, kalça 124, pantolon beli 111, iç bacak 84, boy 184
const YAPAY = { gogus: 110, karin: 123, kalca: 124, pantolonBel: 111, icBacak: 84 };
async function kartlarIle(olcum, { cinsiyet = 'e' } = {}) {
  const { store } = await import('../js/store.js');
  const { konuBul } = await import('../js/hikayeler.js');
  store.guncelle((s) => { s.olcum = olcum; s.profil.boy = 184; s.profil.cinsiyet = cinsiyet; s.beden = {}; });
  return konuBul('olcu-pantolonBel', { eylemsiz: true }).kartlar;
}

test('pantolon beli kartları (§5): 5 kart, 2. kart video, 4. kart dikkat seviyesi, storyboard metinleri', async () => {
  const kartlar = await kartlarIle([]);
  assert.equal(kartlar.length, 5);
  assert.deepEqual(kartlar.map((k) => k.baslik), ['Aynanın karşısında rahat dur', 'Kemerinin oturduğu yerden geç', 'Bir parmak sığsın, ikisi sığmasın', 'Doğal belinle karıştırma', 'Kot numaran buradan çıkar']);
  assert.match(kartlar[1].gorsel, /<video/);
  assert.equal(kartlar[3].seviye, 'dikkat');
  assert.match(kartlar[2].metin, /bir parmak sığsın, iki parmak sığmasın/);
  assert.equal(kartlar[2].kucuk, 'İki kez ölç, ortalamayı alırız.');
  for (const k of kartlar) assert.ok(k.metin.length <= 140, `metin uzun: ${k.baslik}`);
  for (const k of kartlar) assert.ok(!/·/.test(k.metin + (k.kucuk || '')), 'orta nokta yok');
});

test('F2 (d): render kartları görsel alanını kenardan kenara doldurur, pencerenin köşesinde kırpılır', async () => {
  const kartlar = await kartlarIle([]);
  for (const i of [0, 2, 3, 4]) assert.match(kartlar[i].gorsel, /^<figure class="hk-medya"><img /, `kart ${i + 1}`);
  assert.match(kartlar[0].gorsel, /pantolon-beli-gece-durus\.jpg/);
  assert.match(kartlar[2].gorsel, /pantolon-beli-gece-oku\.jpg/);
  assert.match(kartlar[4].gorsel, /pantolon-beli-gece-sonuc\.jpg/);
  const css = oku('css/app.css');
  const kural = css.match(/\.hk-medya \{[^}]*\}/)[0];
  assert.match(kural, /overflow: hidden/);
  assert.match(kural, /inset: 0/);
  assert.match(css, /\.hk-medya img[^{]*\{[^}]*object-fit: cover/);
  assert.match(css, /\.hk-pencere \{[^}]*overflow: hidden/);
});

test('F2 (c): 5. kartta çizgi film mezura yok; W çipi motordan (bedenOner + tr-e-jean), elle yuvarlama yok', async () => {
  const { bedenOner } = await import('../js/beden.js');
  const { TABLOLAR } = await import('../js/beden-tablolari.js');
  const jean = TABLOLAR.find((t) => t.id === 'tr-e-jean');
  // Yapay profil (pantolon beli 111): W42 ile W44 sınırının 1 cm içinde, motor "arada" der; çip iki numarayı yazar
  let k5 = (await kartlarIle([{ t: '2026-12-01', ...YAPAY }]))[4];
  const yapay = bedenOner(jean, { ...YAPAY, boy: 184 }, { kumas: 'bilmiyorum' });
  assert.equal(yapay.durum, 'arada');
  assert.deepEqual([yapay.arada.kucuk, yapay.arada.buyuk], ['W42', 'W44']);
  assert.match(k5.gorsel, /data-w-cip><small>Senin W'n<\/small><b>W42 ile W44 arası<\/b>/);
  assert.equal(k5.metin, "Jean'de W numaranı, pantolonda bedenini belirler.", 'W yalnız çipte, metinde tekrar yok');
  assert.ok(!/hk-svg|hk-v2/.test(k5.gorsel), 'çizgi film mezura çizimi yok');
  // Aralığın ortasında: tek numara (motorun bedeni)
  k5 = (await kartlarIle([{ t: '2026-12-01', pantolonBel: 100 }]))[4];
  const tamam = bedenOner(jean, { pantolonBel: 100 }, { kumas: 'bilmiyorum' });
  assert.equal(tamam.durum, 'tamam');
  assert.match(k5.gorsel, new RegExp(`data-w-cip><small>Senin W'n</small><b>${tamam.beden}</b>`));
  assert.ok(!k5.metin.includes(tamam.beden), 'W metinde tekrar etmez');
  assert.ok(!/hk-w-cip uzun/.test(k5.gorsel));
  // Sınırda: motor "arada" der, iki numara birlikte yazılır (ham yuvarlama 98 / 2,54 = W39 olurdu)
  k5 = (await kartlarIle([{ t: '2026-12-01', pantolonBel: 98 }]))[4];
  const arada = bedenOner(jean, { pantolonBel: 98 }, { kumas: 'bilmiyorum' });
  assert.equal(arada.durum, 'arada');
  assert.match(k5.gorsel, new RegExp(`<b>${arada.arada.kucuk} ile ${arada.arada.buyuk} arası</b>`));
  assert.match(k5.gorsel, /hk-w-cip uzun/);
  assert.ok(!/W39/.test(k5.gorsel + k5.metin));
  // Tablonun üstünde: motor "yok" der
  k5 = (await kartlarIle([{ t: '2026-12-01', pantolonBel: 130 }]))[4];
  assert.match(k5.gorsel, /<b>Tabloda yok<\/b>/);
  assert.ok(!/W\d/.test(k5.metin), 'W metinde yok');
  // Ölçü yok: çip görünmez; yalnız doğal bel varsa da (pantolon beli ölçülmeden W söylenmez)
  for (const olcum of [[], [{ t: '2026-12-01', bel: 124 }]]) {
    k5 = (await kartlarIle(olcum))[4];
    assert.ok(!/data-w-cip/.test(k5.gorsel));
    assert.match(k5.metin, /Ölçünce W numaran burada görünür/);
  }
  // Kadın: standart kadın jean tablosu yok (F3); çip yok
  k5 = (await kartlarIle([{ t: '2026-12-01', pantolonBel: 98 }], { cinsiyet: 'k' }))[4];
  assert.ok(!/data-w-cip/.test(k5.gorsel));
  // Kaynakta ham W hesabı kalmadı
  assert.ok(!/2\.54/.test(oku('js/hikayeler.js')), 'hikayeler.js içinde cm → inç yuvarlaması yok');
});
