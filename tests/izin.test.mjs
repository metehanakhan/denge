// İzinlerin tek akışı (js/izin.js), web hatırlatmaları (js/webBildirim.js), sunuculu bildirim (js/webPush.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = new Map();
globalThis.localStorage = { getItem: (k) => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: (k) => depo.delete(k) };
globalThis.document = { addEventListener() {}, visibilityState: 'visible', querySelector: () => null };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { store } = await import('../js/store.js');
const I = await import('../js/izin.js'), W = await import('../js/webBildirim.js'), P = await import('../js/webPush.js'), PR = await import('../js/program.js');

const telefon = (plugins) => { globalThis.Capacitor = { isNativePlatform: () => true, Plugins: plugins }; };
test('cevap kaydı: yedekle taşınır, sürüm göçünde kaybolmaz', () => {
  store.sifirla(); assert.equal(I.cevap('kamera'), null);
  I.cevapYaz('kamera', false); I.cevapYaz('bildirim', true);
  assert.equal(I.cevap('kamera'), 'hayir');
  const y = store.disaAktar(); store.sifirla(); assert.equal(I.cevap('kamera'), null);
  store.iceAktar(y); assert.equal(I.cevap('kamera'), 'hayir'); assert.equal(I.cevap('bildirim'), 'evet');
  store.sifirla();
});
test('hayır diyene ve sistemin artık sormadığı izne pencere açılmaz; açık izin sorulmaz', async () => {
  let istek = 0, durum = 'prompt';
  telefon({ LocalNotifications: { checkPermissions: async () => ({ display: durum }), requestPermissions: async () => { istek++; return { display: 'granted' }; } } });
  I.cevapYaz('bildirim', false);
  assert.equal(await I.izinAl('bildirim'), false); // pencere açmaya kalksa sahte document düşerdi
  durum = 'denied'; store.sifirla(); assert.equal(await I.izinAl('bildirim'), false);
  durum = 'granted'; assert.equal(await I.izinAl('bildirim'), true);
  assert.equal(istek, 0);
  delete globalThis.Capacitor;
});
test('sistem penceresinin cevabı yazılır; kameranın olmaması "hayır" sayılmaz', async () => {
  store.sifirla();
  telefon({ LocalNotifications: { requestPermissions: async () => ({ display: 'denied' }) } });
  assert.equal(await I.izinIste('bildirim'), false); assert.equal(I.cevap('bildirim'), 'hayir');
  delete globalThis.Capacitor;
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const kur = (ad) => Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { userAgent: '', mediaDevices: { getUserMedia: async () => { throw Object.assign(new Error('x'), { name: ad }); } } } });
  kur('NotFoundError'); assert.equal(await I.izinIste('kamera'), false); assert.equal(I.cevap('kamera'), null);
  kur('NotAllowedError'); assert.equal(await I.izinIste('kamera'), false); assert.equal(I.cevap('kamera'), 'hayir');
  Object.defineProperty(globalThis, 'navigator', nav); store.sifirla();
});
test('bildirim sorusu: başka yerde cevaplanmışsa ilk günlerde yeniden sorulmaz', () => {
  const s = store.get(), t = new Date().toISOString().slice(0, 10);
  const p = { ...s, izin: undefined, program: { baslangic: t }, profil: { ...s.profil, kurulum: true, baslangicTarih: t, tanis: { deneyim: '2020-01-01' } } };
  assert.equal(PR.tanisSorusu(undefined, p, { bildirim: true })?.id, 'bildirim');
  assert.equal(PR.tanisSorusu(undefined, { ...p, izin: { bildirim: { cevap: 'hayir' } } }, { bildirim: true })?.id, 'neden');
});
test('izin isteyen her yer js/izin.js üstünden geçer', () => {
  for (const f of ['js/bildirim.js', 'js/tanis.js', 'js/views/daha.js', 'js/views/plan.js']) assert.doesNotMatch(oku(f), /Notification\.requestPermission|\.requestPermissions\(/, f);
  for (const f of ['js/yemekSec.js', 'js/fotoEkran.js']) assert.match(oku(f), /izin\.js/, f);
  // Firefox kalıcı depolama için pencere açar: açılışta istenmez
  const app = oku('js/app.js'); assert.equal((app.match(/storage\?\.persist/g) || []).length, 1); assert.match(app, /Firefox[^\n]*persist/);
});
test('eski Android: kendiliğinden yedek depolama iznini istemez, kişi isteyince ister', async () => {
  const { otoYedek } = await import('../js/otoYedek.js');
  store.sifirla(); store.guncelle((s) => { s.profil.kurulum = true; });
  let yaz = 0;
  const fs = { checkPermissions: async () => ({ publicStorage: 'prompt' }), requestPermissions: async () => ({ publicStorage: 'granted' }), writeFile: async () => { yaz++; }, readdir: async () => ({ files: [] }) };
  assert.equal(await otoYedek({ fs }), 'izin'); assert.equal(yaz, 0);
  assert.equal(await otoYedek({ fs, zorla: true }), 'tamam'); assert.equal(yaz, 1);
  store.sifirla();
});
test('web hatırlatması: yalnız açan kişide, en erken saat; geç kalan gösterilmez', () => {
  const a = { zaman: new Date(2026, 1, 1, 12) }, b = { zaman: new Date(2026, 1, 1, 9) };
  assert.equal(W.siradaki([a, b]), b); assert.equal(W.siradaki([]), null);
  assert.ok(!W.istedi({ profil: { kurulum: true } })); assert.ok(W.istedi({ profil: { kurulum: true }, hatirlatma: {} })); assert.ok(W.istedi({ profil: { kurulum: true }, plan: { hatirlatma: { x: true } } }));
  assert.ok(W.GEC <= 5 * 60000);
});
test('sunuculu bildirim onaysız kapalı; açıkken sunucuya yalnız adres ve saat gider', () => {
  store.sifirla(); I.cevapYaz('bildirim', true); assert.equal(P.pushVar(), false, 'eski bildirim izni sunucu onayı sayılmaz');
  const s = P.SUNUCU; P.pushSunucusu(null); assert.equal(P.pushOlur(), false, 'ayar boşken kapalı'); P.pushSunucusu(s);
  const plan = [{ zaman: new Date(1_800_000_030_000), baslik: 'Tartı zamanı', metin: 'gizli', rota: 'bugun' }, { zaman: new Date(1_800_000_031_000), baslik: 'x', metin: 'y', rota: 'z' }];
  const g = P.gonderilecek('https://web.push.apple.com/x', plan);
  assert.deepEqual(Object.keys(g), ['adres', 'saatler']); assert.equal(g.saatler.length, 1); assert.ok(!JSON.stringify(g).includes('Tartı'));
  assert.ok(oku('sw.js').includes(`'${P.PLAN_DEPO}'`) && oku('sw.js').includes(`'${P.PLAN_YOL}'`), 'servis çalışanı aynı planı okur');
});
test('kapalıyken bildirim açıksa gizlilik metinleri bunu söyler (yanlış bilgiyle yayın olmaz)', () => {
  if (!/const ANAHTAR = '/.test(oku('js/webPush.js'))) return;
  const g = oku('privacypolicy.html'), u = oku('js/uyelikMetin.js');
  assert.ok(/bildirim adresi/i.test(g) && !g.includes('Bildirimler cihazında yerel olarak planlanır.'), 'privacypolicy.html: "Kapalıyken bildirim" bölümü eksik ya da eski cümle duruyor');
  assert.ok(/bildirim adresi/i.test(u), 'js/uyelikMetin.js: aydınlatma metninde bildirim adresi ve saatler yok');
});
