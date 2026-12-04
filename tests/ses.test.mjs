// Z1a sesle yazma köprüsü (js/ses.js): tarayıcıda eski Web Speech yolu, APK'da sahte eklenti nesnesiyle izin ve tanıma.
// Sonuç metni tek satır alanına eklenir ve ayrıştırıcıya (ayristir.js) gider.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ses = await import('../js/ses.js');
const { ayristir } = await import('../js/ayristir.js');

const dugmeYap = () => {
  const s = new Set();
  return { hidden: false, sinif: s, classList: { add: (x) => s.add(x), remove: (x) => s.delete(x), contains: (x) => s.has(x) } };
};

// Sahte @capgo/capacitor-speech-recognition: izin durumu, cihaz üstü tanıma ve tanıma sonucu ayarlanabilir
function sahteEklenti({ izin = 'granted', istek = 'granted', cihazda = true, sonuc = ['2 yumurta 1 simit 2 çay'], hata = null, var_ = true } = {}) {
  const k = { start: [], istekSay: 0, durdur: 0 };
  return {
    kayit: k,
    available: async () => ({ available: var_ }),
    checkPermissions: async () => ({ speechRecognition: izin }),
    requestPermissions: async () => { k.istekSay++; return { speechRecognition: istek }; },
    isOnDeviceRecognitionAvailable: async (o) => { k.dilSorgu = o.language; return { available: cihazda }; },
    start: async (o) => {
      k.start.push(o);
      if (hata && (typeof hata !== 'function' || hata(o))) throw new Error(typeof hata === 'function' ? 'On-device recognition is not available for language: tr-TR' : hata);
      return { matches: sonuc };
    },
    stop: async () => { k.durdur++; },
  };
}

function ortam(se, ek = {}) {
  const k = { bildir: [], not: 0, anlat: 0, ayrisan: null };
  const girdi = { value: '' };
  const o = {
    eklentiAl: (ad) => (ad === 'SpeechRecognition' ? se : null),
    w: {},
    bildir: (m) => k.bildir.push(m),
    not: () => { k.not++; },
    anlatildi: async () => true,
    anlat: async (devam) => { k.anlat++; return devam(); },
    ...ek,
  };
  const ayir = () => { k.ayrisan = ayristir(girdi.value); };
  return { k, o, girdi, ayir };
}

test('tarayıcı: eklenti ve Web Speech yoksa sessiz (düğme çizilmez, hata yok)', async () => {
  assert.equal(ses.sesKaynagi({ w: {}, eklentiAl: () => null }), null);
  const { k, o, girdi, ayir } = ortam(null);
  const d = dugmeYap();
  assert.equal(await ses.sesleYaz(d, girdi, ayir, o), 'yok');
  assert.deepEqual(k.bildir, []);
  assert.equal(d.hidden, false);
});

test('tarayıcı: Web Speech API varsa eski yol aynen çalışır (tr-TR, tek sonuç, ayrıştırıcıya gider)', async () => {
  let ornek = null;
  class SahteTanima {
    constructor() { ornek = this; }
    start() { setTimeout(() => { this.onresult({ results: [[{ transcript: '1 simit' }]] }); this.onend(); }, 5); }
    stop() { this.onend(); }
  }
  assert.equal(ses.sesKaynagi({ w: { webkitSpeechRecognition: SahteTanima }, eklentiAl: () => null }), 'web');
  const { k, o, girdi, ayir } = ortam(null, { w: { webkitSpeechRecognition: SahteTanima } });
  girdi.value = '2 yumurta';
  const d = dugmeYap();
  const p = ses.sesleYaz(d, girdi, ayir, o);
  assert.ok(d.sinif.has('dinliyor'), 'dinlerken düğme nabız');
  assert.equal(await p, 'tamam');
  assert.equal(ornek.lang, 'tr-TR');
  assert.equal(ornek.interimResults, false);
  assert.equal(ornek.maxAlternatives, 1);
  assert.equal(girdi.value, '2 yumurta 1 simit');
  assert.deepEqual(k.ayrisan.filter((x) => x.besin).map((x) => x.besin.id), ['haslanmis-yumurta', 'simit']);
  assert.ok(!d.sinif.has('dinliyor'));
  assert.ok(!ses.dinliyorMu());
});

test('tarayıcı: tanıma hatası eski mesajı verir', async () => {
  class Hatali { start() { setTimeout(() => { this.onerror({}); this.onend(); }, 1); } }
  const { k, o, girdi, ayir } = ortam(null, { w: { SpeechRecognition: Hatali } });
  assert.equal(await ses.sesleYaz(dugmeYap(), girdi, ayir, o), 'hata');
  assert.deepEqual(k.bildir, ['Ses anlaşılamadı; yazarak dene']);
});

test('APK: eklenti varsa Web Speech yerine eklenti; izin verildi, cihaz üstü tanıma (çevrimdışı tercih) ve sonuç ayrıştırıcıya gider', async () => {
  const se = sahteEklenti();
  assert.equal(ses.sesKaynagi({ w: { SpeechRecognition: class {} }, eklentiAl: () => se }), 'apk');
  const { k, o, girdi, ayir } = ortam(se, { w: { SpeechRecognition: class { start() { throw new Error('web yolu kullanılmamalı'); } } } });
  const d = dugmeYap();
  assert.equal(await ses.sesleYaz(d, girdi, ayir, o), 'tamam');
  assert.equal(se.kayit.dilSorgu, 'tr-TR');
  assert.equal(se.kayit.start.length, 1);
  assert.deepEqual(se.kayit.start[0], { language: 'tr-TR', maxResults: 1, partialResults: false, popup: false, useOnDeviceRecognition: true });
  assert.equal(se.kayit.istekSay, 0, 'izin zaten var: yeniden sorulmaz');
  assert.equal(k.anlat, 0, 'izin varken kart açılmaz');
  assert.equal(k.not, 0, 'cihaz üstü tanımada "İnternet gerekebilir" yok');
  assert.equal(girdi.value, '2 yumurta 1 simit 2 çay');
  assert.deepEqual(k.ayrisan.filter((x) => x.besin).map((x) => x.besin.id), ['haslanmis-yumurta', 'simit', 'cay-sekersiz']);
  assert.ok(!d.sinif.has('dinliyor') && !d.hidden);
});

test('APK: ilk kullanım: izin kart penceresiyle anlatılır, "İzin ver" Android iznini ister, sonra dinler', async () => {
  const se = sahteEklenti({ izin: 'prompt' });
  const { k, o, girdi, ayir } = ortam(se, { anlatildi: async () => false });
  assert.equal(await ses.sesleYaz(dugmeYap(), girdi, ayir, o), 'tamam');
  assert.equal(k.anlat, 1);
  assert.equal(se.kayit.istekSay, 1);
  assert.equal(se.kayit.start.length, 1);
  assert.equal(girdi.value, '2 yumurta 1 simit 2 çay');
});

test('APK: kart "Sonra" ile kapanırsa izin istenmez, dinlenmez', async () => {
  const se = sahteEklenti({ izin: 'prompt' });
  const { o, girdi, ayir } = ortam(se, { anlatildi: async () => false, anlat: async () => undefined });
  assert.equal(await ses.sesleYaz(dugmeYap(), girdi, ayir, o), 'anlatiliyor');
  assert.equal(se.kayit.istekSay, 0);
  assert.equal(se.kayit.start.length, 0);
});

test('APK: izin reddedildi: düğme sessizce gizlenir, tanıma başlamaz, metin değişmez', async () => {
  const se = sahteEklenti({ izin: 'prompt', istek: 'denied' });
  const { k, o, girdi, ayir } = ortam(se);
  girdi.value = '1 simit';
  const d = dugmeYap();
  assert.equal(await ses.sesleYaz(d, girdi, ayir, o), 'izinYok');
  assert.equal(d.hidden, true);
  assert.equal(se.kayit.start.length, 0);
  assert.deepEqual(k.bildir, [], 'sessiz');
  assert.equal(girdi.value, '1 simit');
  assert.equal(k.ayrisan, null, 'ayrıştırıcı çalışmaz');
});

test('APK: cihaz üstü tanıma yoksa "İnternet gerekebilir" tek satırı ve telefonun tanıma hizmeti', async () => {
  const se = sahteEklenti({ cihazda: false });
  const { k, o, girdi, ayir } = ortam(se);
  assert.equal(await ses.sesleYaz(dugmeYap(), girdi, ayir, o), 'tamam');
  assert.equal(k.not, 1);
  assert.equal(se.kayit.start[0].useOnDeviceRecognition, false);
  assert.equal(ses.INTERNET_NOTU, 'İnternet gerekebilir');
});

test('APK: cihaz üstü dil paketi hatası: bir kez telefonun tanıma hizmetiyle denenir', async () => {
  const se = sahteEklenti({ hata: (o) => o.useOnDeviceRecognition });
  const { k, o, girdi, ayir } = ortam(se);
  assert.equal(await ses.sesleYaz(dugmeYap(), girdi, ayir, o), 'tamam');
  assert.deepEqual(se.kayit.start.map((x) => x.useOnDeviceRecognition), [true, false]);
  assert.equal(k.not, 1);
});

test('APK: anlaşılmayan ses, tanıma hizmeti yok ve ikinci dokunuşla durdurma', async () => {
  let se = sahteEklenti({ sonuc: [] });
  let e = ortam(se);
  assert.equal(await ses.sesleYaz(dugmeYap(), e.girdi, e.ayir, e.o), 'bos');
  assert.deepEqual(e.k.bildir, ['Ses anlaşılamadı; yazarak dene']);
  assert.equal(e.k.ayrisan, null);

  se = sahteEklenti({ var_: false });
  e = ortam(se);
  const d = dugmeYap();
  assert.equal(await ses.sesleYaz(d, e.girdi, e.ayir, e.o), 'tanimaYok');
  assert.equal(d.hidden, true);
  assert.equal(se.kayit.start.length, 0);

  // Dinlerken ikinci dokunuş durdurur; durdurulunca hata mesajı yok
  let bitir;
  se = sahteEklenti();
  se.start = () => new Promise((_, red) => { bitir = red; });
  se.stop = async () => { bitir(new Error('Recognition stopped before final results were produced.')); };
  e = ortam(se);
  const p = ses.sesleYaz(dugmeYap(), e.girdi, e.ayir, e.o);
  await new Promise((r) => setTimeout(r, 5));
  assert.ok(ses.dinliyorMu());
  assert.equal(await ses.sesleYaz(dugmeYap(), e.girdi, e.ayir, e.o), 'durdu');
  assert.equal(await p, 'durdu');
  assert.deepEqual(e.k.bildir, []);
});

test('"İnternet gerekebilir" giriş satırının altında bir kez çizilir', async () => {
  const eklenen = [];
  const kutu = { querySelector: (s) => (s === '[data-ses-not]' ? eklenen[0] || null : null) };
  const satir = { parentElement: kutu, after: (p) => eklenen.push(p) };
  const girdi = { value: '', closest: (s) => (s === '.satir' ? satir : null) };
  const eskiDoc = globalThis.document;
  globalThis.document = { ...eskiDoc, createElement: () => ({ setAttribute(k) { this[k] = ''; } }) };
  try {
    const se = sahteEklenti({ cihazda: false });
    const o = { eklentiAl: () => se, bildir: () => {}, anlatildi: async () => true };
    await ses.sesleYaz(dugmeYap(), girdi, () => {}, o);
    await ses.sesleYaz(dugmeYap(), girdi, () => {}, o);
  } finally { globalThis.document = eskiDoc; }
  assert.equal(eklenen.length, 1);
  assert.equal(eklenen[0].textContent, 'İnternet gerekebilir');
  assert.match(eklenen[0].className, /ikincil kucuk/);
  assert.ok('data-ses-not' in eklenen[0]);
});

test('ekran bağlantısı: yemekSec.js mikrofonu eklentiyle de gösterir, köprüyü tek satırla tembel çağırır', () => {
  const y = readFileSync(resolve(KOK, 'js/yemekSec.js'), 'utf8');
  assert.match(y, /const SES = window\.SpeechRecognition \|\| window\.webkitSpeechRecognition \|\| eklenti\('SpeechRecognition'\);/);
  assert.match(y, /const sesleYaz = \(d\) => import\('\.\/ses\.js'\)\.then\(\(m\) => m\.sesleYaz\(d, tekGirdi, ayir\)\);/);
  assert.ok(!/new SES\(/.test(y), 'Web Speech kodu köprüye taşındı');
  assert.match(y, /data-mikrofon/);
  // İlk yükleme sınırı: köprü app.js'in statik içe aktarma ağacında değil
  const agac = new Set();
  const gez = (f) => {
    if (agac.has(f)) return;
    agac.add(f);
    for (const m of readFileSync(f, 'utf8').matchAll(/^import [^'"]*from '([^']+)'|^import '([^']+)'/gm)) gez(resolve(dirname(f), m[1] || m[2]));
  };
  gez(resolve(KOK, 'js/app.js'));
  const statik = [...agac].map((f) => relative(KOK, f).split(sep).join('/'));
  assert.ok(!statik.includes('js/ses.js') && !statik.includes('js/kisayol.js'), 'köprüler tembel');
  assert.ok(readFileSync(resolve(KOK, 'sw.js'), 'utf8').includes("'./js/ses.js'"), 'çevrimdışı önbellekte');
});

test('izin kart penceresi: rehber, 2 kart, son kartın ikincil satırı ≤ 60 karakter ve interneti söyler', async () => {
  const { konuBul } = await import('../js/hikayeler.js');
  const k = konuBul(ses.IZIN_KONUSU);
  assert.equal(k.tur, 'rehber');
  assert.equal(k.kartlar.length, 2);
  for (const c of k.kartlar) assert.ok(!c.eylem, 'eylem ses.js tarafından sonEylem olarak eklenir');
  const son = k.kartlar.at(-1);
  assert.ok(son.kucuk.length <= 60, son.kucuk);
  assert.match(son.kucuk, /internet gerekebilir/i);
  assert.match(son.metin, /kaydetmez/);
  assert.ok(!/·/.test(JSON.stringify(k.kartlar.map((c) => [c.baslik, c.metin, c.kucuk]))), 'orta nokta yok');
});
