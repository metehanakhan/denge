// 119/apk-hareket: Mebra topu "asla kaybolmaz". Kayıp koşulları DOM taklidiyle sınanır (js/mebraTop.js):
// sohbet top gezinirken açılınca eski zincir kesilir; animasyonun bitişi gelmese de zaman aşımıyla biter; bekçi geçici
// durumda takılan, sürüklemede parmak olayı gelmeyen, ekran dışında kalan ya da DOM'dan düşen topu köşeye geri koyar.
// Tarayıcıda uçtan uca denetim: node tools/top-denetimi.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.innerHeight = 915;
globalThis.innerWidth = 412;
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.cancelAnimationFrame = (z) => clearTimeout(z);
globalThis.getComputedStyle = () => ({ display: 'block', transform: 'none' });
let saat = 1000; // performance.now taklidi (bekçinin süre sınırları için)
Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => saat } });

// Animasyon taklidi: 'hemen' bitti; 'asili' bitişi hiç gelmez (Android WebView arka planda kare üretmez)
let mod = 'hemen';
const tumAnimasyonlar = [];
function animasyon(sahip, sure) {
  let coz, red;
  const finished = new Promise((c, r) => { coz = c; red = r; });
  finished.catch(() => {});
  const a = {
    playState: 'running', finished, effect: { getComputedTiming: () => ({ endTime: sure }) },
    cancel() { if (a.playState === 'idle') return; a.playState = 'idle'; sahip.anim.delete(a); red(new Error('iptal')); },
    finish() { a.playState = 'finished'; sahip.anim.delete(a); coz(a); },
  };
  sahip.anim.add(a); tumAnimasyonlar.push(a);
  if (mod === 'hemen') queueMicrotask(() => a.finish());
  return a;
}
function oge() {
  const o = {
    style: { setProperty() {} }, dataset: {}, hidden: false, isConnected: true, anim: new Set(), textContent: '',
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, v) { (v ?? !this._s.has(c)) ? this._s.add(c) : this._s.delete(c); }, contains(c) { return this._s.has(c); } },
    on: {}, setAttribute() {}, addEventListener(ad, fn) { o.on[ad] = fn; }, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 56, bottom: 56, width: 56, height: 56 }),
    animate(_kf, o2 = {}) { return animasyon(o, o2.duration ?? 0); },
    getAnimations() { return [...o.anim]; },
  };
  let ic = null;
  Object.defineProperty(o, 'firstElementChild', { get: () => (ic ||= oge()) });
  const cocuk = new Map();
  o.querySelector = (s) => { if (!cocuk.has(s)) cocuk.set(s, oge()); return cocuk.get(s); };
  o.querySelectorAll = () => [oge(), oge()];
  Object.defineProperty(o, 'innerHTML', { set() {}, get: () => '' });
  return o;
}
const eklenen = [];
let sohbetEkrani = null;
globalThis.document = {
  hidden: false, documentElement: { clientWidth: 412, classList: { toggle() {} } },
  body: { ...oge(), append: (...l) => { for (const e of l) { e.isConnected = true; eklenen.push(e); } } },
  querySelector: (s) => (s === '.mb-sohbet' ? sohbetEkrani : null), querySelectorAll: () => [], addEventListener() {}, createElement: () => oge(),
};
let azalt = false;
globalThis.matchMedia = (q) => ({ matches: q.includes('reduced-motion') ? azalt : false });

const M = await import('../js/mebraTop.js');
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const KOSE = { x: 412 - 56 - 24, y: 915 - 56 - 24 }; // alt menü yok: sağ alt 24 px
M.mebraTopuKur(true, { rota: 'daha' });
const { top } = M.ogeler();
top.dataset.durum = 'test'; // boşta döngü araya girmesin (yalnız yüz 'bos' iken oynar)
const koseyeAl = () => { M.kurtar(); top.dataset.durum = 'test'; mod = 'hemen'; };

test('kurulum: top köşede, durum köşe', () => {
  assert.equal(M.T.durum, 'kose');
  assert.deepEqual(M.konumu(), { ...KOSE, s: 1 });
});

test('animasyonun bitişi gelmezse zaman aşımıyla biter (süre + pay) ve animasyon sonuna atlatılır', async () => {
  mod = 'asili';
  const o = document.createElement('div'); // topun kendisi değil (bekçi köşedeki topun konum animasyonunu ayrıca temizler)
  const a = o.animate([], { duration: 30 });
  const t0 = Date.now();
  const s = await M.bitis(a, 40);
  assert.equal(s, 'zaman');
  assert.ok(Date.now() - t0 < 1000, 'zaman aşımı uzun sürdü');
  assert.equal(a.playState, 'finished', 'sonuna atlatılmadı');
  mod = 'hemen';
  assert.equal(await M.bitis(o.animate([], { duration: 30 })), 'bitti');
  assert.equal(await M.bitis(null), 'bitti', 'animasyon yoksa bekletmez');
});

test('kök neden 1: top gezinirken sohbet açılınca eski zincir kesilir, topu geri çekemez', async () => {
  koseyeAl();
  mod = 'asili'; // gezinti uçuşu yarıda (bitiş henüz gelmedi)
  M.antik('saklan');
  await bekle(5);
  assert.equal(M.T.durum, 'gezinti');
  assert.ok(top.getAnimations().length, 'gezinti uçuşu başlamadı');
  // Bugün şeridinden sohbet: mebraEkran.ac() önce sohbetKatmani(true) çağırır
  M.sohbetKatmani(true);
  assert.equal(M.T.durum, 'ucus', 'sohbet uçuşu için durum');
  assert.equal(top.getAnimations().length, 0, 'eski uçuş iptal edilmedi');
  // Sohbetin kendi uçuşu karşılamaya
  mod = 'hemen';
  await M.git([{ x: 178, y: 198.5, s: 1.65 }], 20);
  M.T.durum = 'kahraman';
  const once = tumAnimasyonlar.length;
  await bekle(80);
  assert.deepEqual(M.konumu(), { x: 178, y: 198.5, s: 1.65 }, 'eski zincir topu köşeye / ekran dışına çekti');
  assert.equal(tumAnimasyonlar.length, once, 'kesilen zincir yeni uçuş başlattı');
  assert.equal(M.T.durum, 'kahraman');
  // Sohbet kapanır (mebraEkran.kapat): köşeye
  await M.git([{ ...KOSE, s: 1 }], 20);
  M.T.durum = 'kose'; M.sohbetKatmani(false);
  assert.deepEqual(M.konumu(), { ...KOSE, s: 1 });
});

test('yay dönüşü sürerken sohbet açılırsa dönüş topu köşeye koymaz', async () => {
  koseyeAl();
  mod = 'asili';
  M.T.durum = 'donus';
  const a = top.animate([], { duration: 400 }); // birak()'ın yay animasyonu yerine
  M.sohbetKatmani(true);
  assert.equal(a.playState, 'idle', 'yay animasyonu kesilmedi');
  assert.equal(M.T.durum, 'ucus');
  M.sohbetKatmani(false); koseyeAl();
});

test('bekçi: geçici durumda takılan top (bitiş hiç gelmedi) sınır aşılınca köşeye döner', () => {
  koseyeAl();
  M.yerlestir(420, 300, 1); // saklanırken ekranın dışında
  M.T.durum = 'gezinti';
  assert.equal(M.bekci(), 'tamam', 'sınırdan önce dokunmaz');
  saat += M.DURUM_SINIR.gezinti + 1;
  assert.equal(M.bekci(), 'kurtar');
  assert.equal(M.T.durum, 'kose');
  assert.deepEqual(M.konumu(), { ...KOSE, s: 1 });
  assert.equal(M.ogeler().dugme.hidden, false, 'dokunma düğmesi açılmadı');
  for (const d of ['donus', 'tur']) {
    M.T.durum = d; saat += M.DURUM_SINIR[d] + 1;
    assert.equal(M.bekci(), 'kurtar', d);
    assert.equal(M.T.durum, 'kose');
  }
  assert.equal(M.T.mesgul, false, 'tur kurtarılınca meşgul kalmamalı');
});

test('bekçi: köşedeyken ekran dışında kalan (dönüş, klavye) top güncel köşeye konur', () => {
  koseyeAl();
  M.yerlestir(338, 763, 1); // dikeyde köşe
  globalThis.innerHeight = 412; document.documentElement.clientWidth = 915; // yatay
  assert.equal(M.bekci(), 'yerlestir');
  assert.deepEqual(M.konumu(), { x: 915 - 80, y: 412 - 80, s: 1 });
  globalThis.innerHeight = 915; document.documentElement.clientWidth = 412;
  M.bekci();
  assert.deepEqual(M.konumu(), { ...KOSE, s: 1 });
  assert.equal(M.bekci(), 'tamam', 'yerindeyse dokunmaz');
});

test('bekçi: DOM\'dan düşen top ve düğme geri eklenir', () => {
  koseyeAl();
  const { top: t, dugme } = M.ogeler();
  t.isConnected = false; dugme.isConnected = false;
  M.bekci();
  assert.ok(t.isConnected && dugme.isConnected);
  assert.ok([t, dugme].every((e) => eklenen.includes(e)));
});

test('bekçi: sohbet açık sayılıyor ama sohbet ekranı yok (kapanış yarıda kaldı): iki denetimde köşeye', () => {
  koseyeAl();
  M.sohbetKatmani(true); M.T.durum = 'baslik'; M.T.mesgul = true;
  sohbetEkrani = {};
  assert.equal(M.bekci(), 'bekle', 'sohbet ekranı varken dokunmaz');
  sohbetEkrani = null;
  assert.equal(M.bekci(), 'bekle', 'ilk denetimde bekler (kapanış sürüyor olabilir)');
  assert.equal(M.bekci(), 'kurtar');
  assert.equal(M.T.sohbet, false); assert.equal(M.T.mesgul, false); assert.equal(M.T.durum, 'kose');
});

test('kök neden 2: sürüklerken parmak olayı hiç gelmezse 8 sn sonra bırakılmış sayılır, top köşeye döner', async () => {
  koseyeAl();
  const { dugme } = M.ogeler();
  const p = (x, y) => ({ isPrimary: true, pointerId: 7, pointerType: 'touch', button: 0, clientX: x, clientY: y });
  dugme.on.pointerdown(p(KOSE.x + 28, KOSE.y + 28));
  dugme.on.pointermove(p(KOSE.x - 60, KOSE.y - 200));
  await bekle(5);
  assert.equal(M.T.durum, 'surukle', 'sürükleme başlamadı');
  assert.notDeepEqual(M.konumu(), { ...KOSE, s: 1 }, 'top parmakla gitmedi');
  // pointerup / pointercancel hiç gelmiyor (uygulama arka plana gitti)
  saat += 2000;
  assert.equal(M.bekci(), 'tamam', 'parmak dinlenirken bırakılmaz');
  saat += M.SURUKLE_SESSIZ;
  assert.equal(M.bekci(), 'birak');
  await bekle(20);
  assert.equal(M.T.durum, 'kose');
  assert.deepEqual(M.konumu(), { ...KOSE, s: 1 });
  // Yakalama kaybı da bırakır
  dugme.on.pointerdown(p(KOSE.x + 28, KOSE.y + 28));
  dugme.on.pointermove(p(KOSE.x - 80, KOSE.y - 100));
  await bekle(5);
  assert.equal(M.T.durum, 'surukle');
  dugme.on.lostpointercapture({ pointerId: 7 });
  await bekle(20);
  assert.equal(M.T.durum, 'kose');
});

test('sürükleme yokken basış kaydı kaybolduysa (durum parmakta, kayıt yok) bekçi hemen köşeye koyar', () => {
  koseyeAl();
  M.T.durum = 'surukle';
  assert.equal(M.bekci(), 'kurtar');
  assert.equal(M.T.durum, 'kose');
});

test('hareket azaltma açılınca kurtarma topu durağan ve köşede bırakır', () => {
  koseyeAl();
  M.yerlestir(100, 100, 1.3); M.T.durum = 'gezinti';
  azalt = true;
  M.kurtar();
  assert.equal(M.T.durum, 'kose');
  assert.deepEqual(M.konumu(), { ...KOSE, s: 1 });
  azalt = false;
});

test('büyük yazıda köşe: altta düğme varsa yukarıda boş yere kayar, boşsa yerinde kalır, yer yoksa kaymaz', () => {
  const taban = { x: 338, y: 767, s: 1 }, kutu = (left, top, w, h) => ({ left, top, right: left + w, bottom: top + h });
  assert.equal(M.kaymaBul(taban, []), 0);
  const arti = kutu(346, 748, 34, 34), k = M.kaymaBul(taban, [arti]); assert.ok(k > 40 && k <= 90, String(k));
  assert.equal(M.kaymaBul(taban, [arti], k + 12), k + 12, 'şimdiki yer boşsa korunur');
  assert.equal(M.kaymaBul(taban, [kutu(330, 300, 70, 520)]), 0, 'yer yoksa köşede kalır');
});
