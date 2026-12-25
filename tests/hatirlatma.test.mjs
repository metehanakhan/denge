// 1.20.2: Hatırlatmalar ekranı (Y-15) ve saatleri kayıtlardan öğrenme (ANA_PLAN §5 madde 2). Yapay veri, sabit tarih.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: {}, body: {} };
const B = await import('../js/bildirim.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Y-15: açıklama tek satır, en çok 40 karakter; satır başına saat ve anahtar; tarayıcı notu tek satır', () => {
  for (const h of B.HATIRLATMALAR) {
    assert.ok(h.acik.length <= 40, `${h.id}: ${h.acik.length} karakter`);
    assert.ok(!/[\n–—]/.test(h.acik), h.id);
    assert.ok(h.ad.length <= 16, `${h.id} adı 360 px'te tek satıra sığar`);
  }
  const d = oku('js/views/daha.js');
  assert.match(d, /type="checkbox" role="switch" data-h="\$\{h\.id\}"/);
  const not = d.match(/\$\{\(web && !kapaliyken\) \|\| !destek \? '<p class="[^"]+">([^<]+)<\/p>' : ''\}/);
  assert.ok(not && not[1].length <= 45, 'tarayıcı notu tek satır');
  assert.ok(!d.includes('Bildirimler APK sürümünde</b>'), 'uyarı kutusu kalktı');
});

// ---------- Akıllı hatırlatma ----------
const { store, gunEkle, anahtar, goc } = await import('../js/store.js');
const BUGUN = '2026-12-18';
const SABAH = new Date(2026, 11, 18, 6, 0);
const kalem = (saat) => ({ id: 'k' + saat, ad: 'Örnek', k: 400, p: 20, c: 40, f: 10, ...(saat == null ? {} : { saat }) });
// saatler: dünden geriye her günün [öğle, akşam] kayıt saati (null: o gün saatsiz kayıt)
function kur(saatler, ek = {}) {
  store.guncelle((s) => {
    s.gunler = Object.fromEntries(saatler.map(([o, a], i) => [gunEkle(BUGUN, -1 - i), { ogun: { kahvalti: [], ogle: [kalem(o)], aksam: [kalem(a)], ara: [] }, su: 0, hareket: [], adim: 0 }]));
    s.hatirlatma = {}; s.hatirlatmaAkilli = true; s.program = { aktif: false }; s.profil.ramazan = null; s.profil.mod = 'kayip';
    Object.assign(s, ek);
  });
  return store.get();
}
const gunler = (n, o, a) => Array.from({ length: n }, () => [o, a]);
const hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const kurulan = (kod) => [...new Set(B.bildirimPlani(SABAH, 3).filter((x) => Math.floor(x.id / 100) === kod).map((x) => hm(x.zaman)))];

test('ortanca: tek, çift ve boş liste', () => {
  assert.equal(B.ortanca([3, 1, 2]), 2);
  assert.equal(B.ortanca([4, 1, 2, 3]), 2.5);
  assert.equal(B.ortanca([]), null);
});

test('öğrenme: 14 günün ortancası + 30 dk; saat 13 kaydı 13.30 sayılır; aykırı gün ortancayı bozmaz', () => {
  kur([...gunler(6, 13, 20), [22, 23]]);
  const o = B.ogrenilenSaatler(store.get(), BUGUN);
  assert.deepEqual(o, { ogle: { gun: 7, saat: '14:00' }, aksam: { gun: 7, saat: '21:00' } });
  assert.deepEqual([kurulan(2), kurulan(3)], [['14:00'], ['21:00']]);
});

test('öğrenme: 5 günden az veri, saatsiz (sonradan yazılmış) kayıt, 14 günden eskisi ve bugün sayılmaz', () => {
  kur([...gunler(4, 14, 19), ...gunler(6, null, null), ...gunler(4, null, null), ...gunler(9, 14, 19)]);
  store.guncelle((s) => { s.gunler[BUGUN] = { ogun: { kahvalti: [], ogle: [kalem(14)], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 }; });
  const o = B.ogrenilenSaatler(store.get(), BUGUN);
  assert.deepEqual([o.ogle, o.aksam], [{ gun: 4, saat: null }, { gun: 4, saat: null }]);
  assert.deepEqual([kurulan(2), kurulan(3)], [['12:30'], ['20:30']], 'ayarlı saat kalır');
});

test('öğrenme: makul aralığa kırpılır (öğle 11.00–15.30, akşam 18.00–22.30)', () => {
  let o = B.ogrenilenSaatler(kur(gunler(5, 21, 23)), BUGUN);
  assert.deepEqual([o.ogle.saat, o.aksam.saat], ['15:30', '22:30']);
  o = B.ogrenilenSaatler(kur(gunler(5, 8, 15)), BUGUN);
  assert.deepEqual([o.ogle.saat, o.aksam.saat], ['11:00', '18:00']);
});

test('varsayılan kapalı: yeni ve eski (yedekten gelen) kullanıcıda bildirim saati değişmez', () => {
  kur(gunler(10, 14, 19), { hatirlatmaAkilli: undefined });
  assert.deepEqual([kurulan(2), kurulan(3)], [['12:30'], ['20:30']]);
  assert.notEqual(goc({ v: 1, profil: {} }).hatirlatmaAkilli, true);
});

test('elle seçilen saat geçerlidir: işaretli ya da varsayılandan farklı; öğrenmeye dönünce kalkar', () => {
  kur(gunler(10, 14, 19), { hatirlatma: { ogle: { acik: true, saat: '13:10' }, aksam: { acik: true, saat: '20:30', elle: true } } });
  assert.deepEqual([kurulan(2), kurulan(3)], [['13:10'], ['20:30']]);
  store.guncelle((s) => { s.hatirlatma = { ogle: B.ogrenmeyeDon('ogle', s.hatirlatma.ogle), aksam: B.ogrenmeyeDon('aksam', s.hatirlatma.aksam) }; });
  assert.deepEqual([kurulan(2), kurulan(3)], [['15:00'], ['20:00']]);
});

test('kaydetme: ekranda öğrenilen saat değiştirilmeden kaydedilirse ayara yazılmaz; değişirse kullanıcının seçimi olur', () => {
  const k = { acik: true, saat: '12:30' };
  assert.deepEqual(B.saatKaydi(k, '14:00', '14:00'), k);
  assert.deepEqual(B.saatKaydi(k, '14:00', '12:30'), { acik: true, saat: '12:30', elle: true });
});

test('susturma ve Ramazan korunur: yazılan öğle gelmez, kapalı hatırlatma kapalı; Ramazan saatleri ve günleri ayrı', () => {
  kur(gunler(10, 14, 19), { hatirlatma: { aksam: { acik: false, saat: '20:30' } } });
  store.guncelle((s) => { s.gunler[BUGUN] = { ogun: { kahvalti: [], ogle: [kalem(5)], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 }; });
  assert.equal(B.bildirimPlani(SABAH, 3).filter((x) => Math.floor(x.id / 100) === 2).length, 2, 'bugünkü öğle yazıldı');
  assert.deepEqual(kurulan(3), []);
  kur(gunler(10, 14, 19));
  const kapali = kurulan(3);
  store.guncelle((s) => { s.profil.ramazan = { acik: true, bas: gunEkle(BUGUN, -10), bit: gunEkle(BUGUN, 10), iftar: '18:20', sahur: '05:30' }; });
  assert.deepEqual(B.ogrenilenSaatler(store.get(), BUGUN).aksam, { gun: 0, saat: null }, 'Ramazan günleri öğrenmeye girmez');
  store.guncelle((s) => { s.hatirlatmaAkilli = false; });
  const akilsiz = B.bildirimPlani(SABAH, 3).map((x) => +x.zaman);
  store.guncelle((s) => { s.hatirlatmaAkilli = true; });
  assert.deepEqual(B.bildirimPlani(SABAH, 3).map((x) => +x.zaman), akilsiz, 'Ramazan planı aynı');
  assert.deepEqual(kapali, ['20:00']);
});

test('sözleşme: öğün kaleminde yalnız saat var, tartıda yok (tartı öğrenilmez)', () => {
  assert.deepEqual(Object.keys(B.OGRENME.aralik), ['ogle', 'aksam']);
  assert.match(oku('js/store.js'), /saatEk = \(tarih\) => \(tarih === anahtar\(\) \? \{ saat: new Date\(\)\.getHours\(\) \}/);
  assert.equal(anahtar(), BUGUN);
});

test('Y-18: Hakkında kaynakları katlanır liste; hiçbir kaynak eksilmedi, sayı listeden gelir', () => {
  const d = oku('js/views/daha.js');
  assert.match(d, /<details class="ic-ayrinti hk-kaynak"><summary>.*Hesap kaynakları \(\$\{HESAP_KAYNAKLARI\.length\}\)/);
  const l = d.match(/const HESAP_KAYNAKLARI = \[\n([\s\S]*?)\n\];/)[1];
  assert.equal(l.split('\n').length, 8);
  for (const k of ['Mifflin-St Jeor', 'Hodgdon & Beckett, 1984', 'Ashwell (2012)', 'DSÖ (2008)', 'Ainsworth Compendium (2011)', 'Morton ve ark. (2018)', 'TürKomp', 'USDA FoodData Central', 'Open Food Facts (ODbL)']) assert.ok(l.includes(k), k);
});

test('Kesin alarm izni yokken planlama kişiyi Android izin sayfasına atmaz; izin varsa kesin planlanır', async () => {
  let izin = 'denied'; const giden = [];
  const LN = { checkPermissions: async () => ({ display: 'granted' }), checkExactNotificationSetting: async () => ({ exact_alarm: izin }), getPending: async () => ({ notifications: [] }),
    schedule: async ({ notifications }) => { giden.push(notifications); } };
  const { store } = await import('../js/store.js'), { demoVeri } = await import('../js/demo.js');
  store.iceAktar(JSON.stringify(demoVeri()));
  globalThis.Capacitor = { isNativePlatform: () => true, Plugins: { LocalNotifications: LN } };
  try {
    await B.planla(); izin = 'granted'; await B.planla(); izin = 'denied'; await B.zamanlayiciBildirimi(60, 'Çay');
    assert.equal(giden.length, 3); assert.ok(giden[0].length);
    assert.ok(giden[0].every((n) => n.isExactNotification === false)); assert.ok(giden[1].every((n) => n.isExactNotification === true)); assert.equal(giden[2][0].isExactNotification, false);
  } finally { delete globalThis.Capacitor; }
});
