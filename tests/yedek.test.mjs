// Y1 veri koruma (docs/bilim/GEMINI_DEGERLENDIRME.md): IndexedDB aynası, açılışta kurtarma, APK otomatik dosya
// yedeği (son 4), web'de Filesystem yokken hatasızlık, eski yedek göçü.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = {
  getItem: (k) => (k in depo ? depo[k] : null),
  setItem: (k, v) => { depo[k] = String(v); },
  removeItem: (k) => { delete depo[k]; },
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const bellekAyna = () => {
  const a = { kayit: null, yazim: 0, oku: async () => a.kayit, yaz: async (k) => { a.kayit = k; a.yazim++; }, sil: async () => { a.kayit = null; } };
  return a;
};
const iyiVeri = (ad = 'Deniz') => ({ v: 2, profil: { ad, kurulum: true, cinsiyet: 'e', yas: 35, boy: 188, kilo: 112.2, hedefKilo: 95 }, tarti: [{ t: '2026-11-01', kg: 115 }, { t: '2026-12-01', kg: 112.2 }], gunler: {}, olcum: [{ t: '2026-11-20', bel: 118.5 }] });
let no = 0;
// Her senaryo kendi store örneğiyle (açılıştaki localStorage hâli farklı)
async function yeniStore(ham) {
  for (const k of Object.keys(depo)) delete depo[k];
  if (ham != null) depo['denge.v1'] = ham;
  return import(`../js/store.js?senaryo=${++no}`);
}

test('ayna: boş localStorage + dolu IndexedDB → tam geri yükleme', async () => {
  const m = await yeniStore(null);
  assert.equal(m.yuklemeDurumu(), 'bos');
  const a = bellekAyna(); a.kayit = { json: JSON.stringify(iyiVeri()), zaman: 1 };
  m.aynaAyarla(a);
  assert.equal(await m.aynadanKurtar(), true);
  const s = m.store.get();
  assert.equal(s.profil.ad, 'Deniz'); assert.equal(s.tarti.length, 2); assert.equal(s.olcum[0].bel, 118.5);
  assert.equal(JSON.parse(depo['denge.v1']).profil.ad, 'Deniz', 'localStorage da yeniden yazıldı');
});

test('ayna: bozuk JSON → IndexedDB\'den kurtarma; bozuk ham saklanır', async () => {
  const m = await yeniStore('{"profil": {"ad": "Den');
  assert.equal(m.yuklemeDurumu(), 'bozuk');
  assert.equal(depo['denge.v1.bozuk'], '{"profil": {"ad": "Den');
  const a = bellekAyna(); a.kayit = { json: JSON.stringify(iyiVeri('Kurtarılan')), zaman: 1 };
  m.aynaAyarla(a);
  assert.equal(await m.aynadanKurtar(), true);
  assert.equal(m.store.get().profil.ad, 'Kurtarılan');
});

test('ayna: kurtarma denenene dek kilitli (boş durum iyi kopyanın üstüne yazılmaz), sonra her kayıtta yazılır', async () => {
  const m = await yeniStore('bozuk{');
  const a = bellekAyna(); a.kayit = { json: JSON.stringify(iyiVeri('İyi kopya')), zaman: 1 };
  m.aynaAyarla(a);
  m.store.guncelle((s) => { s.profil.ad = 'açılışta yazılan'; });
  await m.aynayaYaz();
  assert.equal(JSON.parse(a.kayit.json).profil.ad, 'İyi kopya', 'kilitliyken ayna ezildi');
  await m.aynadanKurtar();
  m.store.guncelle((s) => { s.profil.ad = 'Yeni ad'; });
  await m.aynayaYaz();
  assert.equal(JSON.parse(a.kayit.json).profil.ad, 'Yeni ad');
  assert.equal(a.kayit.v, m.SURUM_VERI);
  // Ayna boşsa (yeni kullanıcı) kurtarma yok, kilit açılır
  const m2 = await yeniStore(null);
  const b = bellekAyna(); m2.aynaAyarla(b);
  assert.equal(await m2.aynadanKurtar(), false);
  m2.store.guncelle((s) => { s.profil.ad = 'Yeni kullanıcı'; });
  await m2.aynayaYaz();
  assert.equal(JSON.parse(b.kayit.json).profil.ad, 'Yeni kullanıcı');
  // "Tüm verileri sil" aynayı da siler
  m2.store.sifirla(); await new Promise((r) => setTimeout(r, 5));
  assert.equal(b.kayit, null);
});

test('ayna: sağlam localStorage varken aynaya bakılmaz; ayna yokken (eski tarayıcı) hata yok', async () => {
  const m = await yeniStore(JSON.stringify(iyiVeri('Yerel')));
  assert.equal(m.yuklemeDurumu(), 'tamam');
  const a = bellekAyna(); a.kayit = { json: JSON.stringify(iyiVeri('Eski ayna')), zaman: 1 };
  m.aynaAyarla(a);
  assert.equal(await m.aynadanKurtar(), false);
  assert.equal(m.store.get().profil.ad, 'Yerel');
  const m2 = await yeniStore(null);
  m2.aynaAyarla(null);
  assert.equal(await m2.aynadanKurtar(), false);
  await m2.aynayaYaz();
});

test('göç: eski (1.0) yedek dosyası içe aktarılır, aynaya güncel şemayla yazılır', async () => {
  const m = await yeniStore(null);
  const a = bellekAyna(); m.aynaAyarla(a); await m.aynadanKurtar();
  const eski = { v: 1, profil: { ad: 'Eski', kurulum: true, cinsiyet: 'k', yas: 40, boy: 165, kilo: 80, hedefKilo: 68, baslangicTarih: '2025-01-01' }, gunler: {}, tarti: [{ t: '2025-01-01', kg: 80 }], olcum: [] };
  m.store.iceAktar(JSON.stringify({ uygulama: 'denge', veri: eski }));
  await m.aynayaYaz();
  const v = JSON.parse(a.kayit.json);
  assert.equal(v.v, m.SURUM_VERI); assert.equal(v.profil.mod, 'kayip'); assert.ok(v.program, 'program alanı göçte eklendi');
});

// ---------- APK otomatik dosya yedeği ----------
function sahteFs(dosyalar = []) {
  const fs = { dosyalar: new Map(dosyalar.map((d) => [d, '{}'])), silinen: [], izinIstendi: 0,
    writeFile: async ({ path, data, directory, recursive }) => { assert.equal(directory, 'DOCUMENTS'); assert.ok(recursive); fs.dosyalar.set(path.split('/').pop(), data); },
    readdir: async () => ({ files: [...fs.dosyalar.keys()].map((name) => ({ name })) }),
    deleteFile: async ({ path }) => { fs.silinen.push(path); fs.dosyalar.delete(path.split('/').pop()); },
    requestPermissions: async () => { fs.izinIstendi++; return { publicStorage: 'granted' }; },
  };
  return fs;
}

test('otomatik yedek: Belgeler/Kiloa/kiloa-yedek-TARİH.json yazılır, son 4 dosya tutulur, tarih kaydedilir', async () => {
  const { store } = await import('../js/store.js');
  const oy = await import('../js/otoYedek.js');
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, iyiVeri().profil); s.tarti = iyiVeri().tarti; s.sonOtoYedek = null; });
  const fs = sahteFs(['kiloa-yedek-2026-10-01.json', 'kiloa-yedek-2026-10-08.json', 'kiloa-yedek-2026-10-15.json', 'kiloa-yedek-2026-11-26.json', 'baska.txt']);
  assert.equal(await oy.otoYedek({ fs, bugun: '2026-12-03' }), 'tamam');
  const adlar = [...fs.dosyalar.keys()].filter((x) => oy.DOSYA.test(x)).sort();
  assert.deepEqual(adlar, ['kiloa-yedek-2026-10-08.json', 'kiloa-yedek-2026-10-15.json', 'kiloa-yedek-2026-11-26.json', 'kiloa-yedek-2026-12-03.json']);
  assert.ok(fs.dosyalar.has('baska.txt'), 'başka dosyaya dokunulmaz');
  assert.equal(JSON.parse(fs.dosyalar.get('kiloa-yedek-2026-12-03.json')).veri.profil.ad, 'Deniz');
  assert.equal(store.get().sonOtoYedek, '2026-12-03');
  // Aynı gün ve 7 gün dolmadan (kontrol günü değil) yeniden yazılmaz; zorla yazılır
  assert.equal(await oy.otoYedek({ fs, bugun: '2026-12-03' }), 'gerek-yok');
  assert.equal(await oy.otoYedek({ fs, bugun: '2026-12-05' }), 'gerek-yok');   // Cumartesi
  assert.equal(await oy.otoYedek({ fs, bugun: '2026-12-07' }), 'tamam');       // Pazartesi: kontrol günü
  assert.equal(await oy.otoYedek({ fs, bugun: '2026-12-08', zorla: true }), 'tamam');
  assert.equal(oy.yedekZamaniMi({ ...store.get(), sonOtoYedek: '2026-12-01', profil: { ...store.get().profil, kontrolGunu: 3 } }, '2026-12-08'), true, '7 gün geçti');
});

test('otomatik yedek: web\'de Filesystem yok → sessizce atlanır; yazma hatası kaydedilir, uygulama düşmez', async () => {
  const oy = await import('../js/otoYedek.js');
  const { store } = await import('../js/store.js');
  assert.equal(oy.eklentiBul({}), null);
  assert.equal(oy.eklentiBul({ Capacitor: { isNativePlatform: () => false, Plugins: { Filesystem: {} } } }), null);
  assert.equal(await oy.otoYedek({ fs: null }), 'web');
  const bozuk = { writeFile: async () => { throw new Error('izin yok'); }, requestPermissions: async () => ({ publicStorage: 'denied' }) };
  store.guncelle((s) => { s.sonOtoYedek = null; s.otoYedekHata = null; });
  assert.equal(await oy.otoYedek({ fs: bozuk, bugun: '2026-12-03', zorla: true }), 'hata');
  assert.match(store.get().otoYedekHata, /izin yok/);
  // İzin verilince yeniden denenir
  let n = 0;
  const izinli = { writeFile: async () => { if (!n++) throw new Error('izin gerek'); }, readdir: async () => ({ files: [] }), deleteFile: async () => {}, requestPermissions: async () => ({ publicStorage: 'granted' }) };
  assert.equal(await oy.otoYedek({ fs: izinli, bugun: '2026-12-03', zorla: true }), 'tamam');
});

test('kalıcı depolama açılışta istenir, ayna açılışta denenir; Filesystem yalnız APK bağımlılığı', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /navigator\.storage\?\.persist\?\.\(\)/);
  assert.match(app, /aynadanKurtar\(\)/);
  assert.match(app, /import\('\.\/otoYedek\.js'\)/, 'otomatik yedek tembel yüklenir');
  const pk = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.ok(pk.devDependencies['@capacitor/filesystem'], 'Filesystem eklentisi APK derlemesine girer');
  assert.ok(!pk.dependencies, 'web koduna npm bağımlılığı yok');
});
