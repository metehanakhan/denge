// 118/hareket: topun hareket havuzu, ağırlıklı rastgele seçim, saat/gün → ruh hâli, uygulama olayları, dokunuş ve
// sürükleyip bırakınca köşeye yaylı dönüş. Saf işlevler js/mebraHareket.js'te; mebraTop.js DOM taklidiyle denenir.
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
globalThis.getComputedStyle = () => ({ display: 'block' });

// En küçük DOM taklidi: her öğe animate çağrılarını sayar
const sayac = { animate: 0 };
function oge() {
  const o = {
    style: { setProperty() {} }, dataset: {}, hidden: false, children: [], textContent: '',
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, v) { (v ?? !this._s.has(c)) ? this._s.add(c) : this._s.delete(c); }, contains(c) { return this._s.has(c); } },
    setAttribute() {}, addEventListener() {}, append(...l) { o.children.push(...l); }, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 56, bottom: 56, width: 56, height: 56 }),
    animate() { sayac.animate++; return { finished: Promise.resolve(), cancel() {} }; },
    getAnimations: () => [],
  };
  let ic = null;
  Object.defineProperty(o, 'firstElementChild', { get: () => (ic ||= oge()) });
  o.querySelector = () => oge();
  o.querySelectorAll = () => [oge(), oge()];
  Object.defineProperty(o, 'innerHTML', { set() {}, get: () => '' });
  return o;
}
globalThis.document = {
  hidden: false, documentElement: { clientWidth: 412 }, body: oge(),
  querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => oge(),
};
let azalt = false;
globalThis.matchMedia = (q) => ({ matches: q.includes('reduced-motion') ? azalt : false });

const H = await import('../js/mebraHareket.js');
const { store, anahtar, gunEkle } = await import('../js/store.js');

test('hareket havuzu: her hareketin çizimi ve türü var; tekrara düşen ve topu bozan eski hareketler yok', async () => {
  assert.ok(H.HAREKET_ADLARI.length >= 20, `havuz ${H.HAREKET_ADLARI.length}`);
  for (const a of ['zipzip', 'heyecan', 'spiral', 'salla', 'jole', 'dans', 'bak', 'gozDevir', 'kucul', 'isinlan', 'uzan', 'kartSek', 'takla']) assert.ok(!H.HAREKETLER[a], `boşta havuzunda olmamalı: ${a}`);
  for (const a of ['nefes', 'dalga', 'sarkac', 'huzur', 'parmakUcu', 'isilti', 'halka', 'sekiz', 'yuvarlan']) assert.ok(H.HAREKETLER[a], `yeni hareket: ${a}`);
  for (const [a, h] of Object.entries(H.HAREKETLER)) assert.ok(h.t, `${a} türü`);
  const T = await import('../js/mebraTop.js');
  assert.deepEqual([...T.ANTIKLER].sort(), [...H.HAREKET_ADLARI].sort(), 'havuz ile çizimler birebir');
});

test('kare kurucu: gövde dönmez (ışık yerinde), dönüşüm listeleri hep aynı, gölge topun altında kalır', async () => {
  const T = await import('../js/mebraTop.js');
  const k = T.kareler([{}, { x: -8, y: -30, r: 12, sx: 1.05, sy: 0.95, o: 0.5 }, {}]);
  for (const x of k.govde) assert.match(x.transform, /^translate\([-\d.]+px, [-\d.]+px\) scale\([\d.]+, [\d.]+\)$/);
  for (const x of k.yuz) assert.match(x.transform, /^translate\([-\d.]+%, [-\d.]+%\) rotate\([-\d.]+deg\) scale\([\d.]+, 1\)$/);
  assert.match(k.golge[1].transform, /^translate\(-8\.00px, 0px\)/, 'gölge topla yana gider, yükselmez');
  assert.ok(k.golge[1].opacity < k.golge[0].opacity, 'yükselince gölge solar');
  assert.deepEqual(k.govde[0].transform, k.govde[2].transform, 'başladığı yerde biter');
});

test('seçim: son altı hareketten biri ve bir öncekiyle aynı tür gelmez; köşe dışında yer değiştiren hareket yok', () => {
  const rnd = H.tohumlu(118);
  for (const baglam of [{}, { zaman: 'gece', ruh: 'uykulu' }, { zaman: 'sabah', ruh: 'neseli' }, { kose: false }]) {
    const a = H.agirliklar(baglam);
    let son = [];
    for (let i = 0; i < 2000; i++) {
      const y = H.hareketSec(a, son, rnd);
      assert.ok(!son.includes(y), `${i}. seçim son altıda: ${y}`);
      if (son[0]) assert.notEqual(H.HAREKETLER[y].t, H.HAREKETLER[son[0]].t, `${son[0]} ardından ${y}: aynı tür`);
      if (baglam.kose === false) assert.ok(!H.HAREKETLER[y].e.includes('kose'), `${y} köşe dışında seçildi`);
      son = [y, ...son].slice(0, H.TEKRAR_UZAK);
    }
  }
});

test('ağırlık: sürpriz ve gezinti seyrek, uyuklama yalnız gece; sabah enerjik, gece sakin hareket artar', () => {
  const rnd = H.tohumlu(7);
  const say = (baglam, n = 6000) => { const a = H.agirliklar(baglam), c = {}; let son = []; for (let i = 0; i < n; i++) { const y = H.hareketSec(a, son, rnd); c[y] = (c[y] || 0) + 1; son = [y, ...son].slice(0, H.TEKRAR_UZAK); } return c; };
  const g = say({ zaman: 'oglen' });
  for (const s of ['hapsir', 'saklan', 'gezin']) assert.ok((g[s] || 0) < (g.nefes || 0) / 2, `${s} seyrek olmalı`);
  assert.ok(!g.uyukla, 'öğlen uyuklama yok');
  const gece = say({ zaman: 'gece', ruh: 'uykulu' });
  assert.ok(gece.uyukla > (gece.zipla || 0) * 3, 'gece uyuklama zıplamadan çok');
  assert.ok(say({ zaman: 'sabah' }).zipla > g.zipla, 'sabah daha sık zıplar');
  assert.ok(say({ ruh: 'merakli' }).merak > g.merak, 'kayıt yokken meraklı bakış artar');
});

test('saat → ifade: sabah enerjik, öğlen normal, akşam, gece uykulu; aralık sakin ve değişken', () => {
  const beklenen = { 0: 'gece', 3: 'gece', 5: 'gece', 6: 'sabah', 10: 'sabah', 11: 'oglen', 17: 'oglen', 18: 'aksam', 22: 'aksam', 23: 'gece' };
  for (const [s, z] of Object.entries(beklenen)) assert.equal(H.zamanDilimi(Number(s)), z, `saat ${s}`);
  for (let s = 0; s < 24; s++) {
    const [a, b] = H.aralik(H.zamanDilimi(s));
    assert.ok(a >= 4000 && b <= 18000 && b >= a * 2, `saat ${s}: ${a}–${b}`);
  }
  assert.ok(H.aralik('sabah')[1] < H.aralik('oglen')[1], 'sabah daha sık');
  assert.ok(H.aralik('gece')[0] > H.aralik('aksam')[0], 'gece daha seyrek');
  assert.equal(H.ruhHali(2, { suTamam: true, kayitVar: true }).ruh, 'uykulu', 'gece neşeden önce uykulu');
  assert.equal(H.ruhHali(9, {}).zaman, 'sabah');
});

test('gün → ruh: su hedefi tamam ve kayıt varsa neşeli, günlerdir öğün yoksa meraklı; veri yazılmaz', () => {
  store.sifirla();
  const b = anahtar(), dun = gunEkle(b, -1), once = gunEkle(b, -3);
  const kalem = { ad: 'Yumurta', kcal: 78 };
  const gunVer = (ogle, su = 0) => ({ ogun: { kahvalti: [], ogle, aksam: [], ara: [] }, su, hareket: [], adim: 0 });
  store.guncelle((s) => { s.gunler[once] = gunVer([kalem]); });
  let g = H.gunDurumu(store.get(), b, 2500);
  assert.equal(g.kayitsizGun, 3); assert.equal(g.kayitVar, false);
  assert.equal(H.ruhHali(14, g).ruh, 'merakli');
  store.guncelle((x) => { x.gunler[dun] = gunVer([kalem]); });
  assert.equal(H.ruhHali(14, H.gunDurumu(store.get(), b, 2500)).ruh, 'normal', 'dün yazıldıysa merak yok');
  store.guncelle((x) => { x.gunler[b] = gunVer([kalem], 2500); });
  g = H.gunDurumu(store.get(), b, 2500);
  assert.ok(g.suTamam && g.kayitVar && g.kayitsizGun === 0);
  assert.equal(H.ruhHali(14, g).ruh, 'neseli');
  assert.equal(H.ruhHali(14, H.gunDurumu(store.get(), b, 3000)).ruh, 'normal', 'su hedefi tamam değilse neşeli değil');
  const once2 = JSON.stringify(store.get());
  H.gunDurumu(store.get(), b, 2500); H.anlik(store.get(), b, 2500);
  assert.equal(JSON.stringify(store.get()), once2, 'veri yalnız okunur');
});

test('dokunuş: kısa dokunuş, uzun basış (≥ 450 ms) ve sürükleme ayrılır; 1,2 sn içinde 3 dokunuş başı döndürür', () => {
  assert.equal(H.dokunusTuru(120, 2), 'dokun');
  assert.equal(H.dokunusTuru(449, 0), 'dokun');
  assert.equal(H.dokunusTuru(450, 3), 'uzun');
  assert.equal(H.dokunusTuru(200, 8), 'surukle');
  assert.equal(H.dokunusTuru(900, 30), 'surukle', 'kayan uzun basış sürüklemedir');
  assert.equal(H.sersemMi([1000, 1400], 1500), false);
  assert.equal(H.sersemMi([1000, 1400, 1900], 1900), true);
  assert.equal(H.sersemMi([0, 1400, 1900], 1900), false, 'eski dokunuş sayılmaz');
});

test('sürükleyip bırakınca: yaylı yol köşeye oturur, bir kez hafifçe geçer, küçük adımlarla ve 1,6 sn içinde', () => {
  const kose = { x: 338, y: 760 };
  for (const [bas, hiz] of [[{ x: 60, y: 200 }, { x: 0, y: 0 }], [{ x: 200, y: 500 }, { x: 2400, y: -900 }], [{ x: 330, y: 755 }, { x: 0, y: 0 }], [{ x: 5, y: 860 }, { x: -1800, y: 600 }]]) {
    const { kareler, ms } = H.yayYolu(bas, hiz, kose);
    assert.deepEqual(kareler.at(-1), kose, 'son kare tam köşe');
    assert.deepEqual(kareler[0], bas, 'ilk kare parmağın bıraktığı yer');
    assert.ok(ms <= 1700 && ms > 0, `süre ${ms}`);
    const sondan = kareler.at(-2);
    assert.ok(Math.hypot(sondan.x - kose.x, sondan.y - kose.y) < 2, 'son karede sıçrama yok');
    const mesafe = Math.hypot(bas.x - kose.x, bas.y - kose.y);
    // Yay: köşeyi en çok mesafenin %20'si kadar geçer (hızsız bırakışta); hızlı fırlatmada da ekrandan uçmaz
    const gecis = Math.max(...kareler.map((p) => (p.x - kose.x) * Math.sign(kose.x - bas.x || 1)));
    if (!hiz.x && !hiz.y) assert.ok(gecis <= mesafe * 0.2 + 0.5, `geçiş ${gecis.toFixed(1)} / ${mesafe.toFixed(0)}`);
    for (const p of kareler) assert.ok(Math.abs(p.x) < 1500 && Math.abs(p.y) < 2000);
  }
  // Hızsız uzaktan bırakış az sönümlü: köşeyi en az bir kez geçer (yay hissi)
  const { kareler } = H.yayYolu({ x: 60, y: 200 }, { x: 0, y: 0 }, kose);
  assert.ok(kareler.some((p) => p.y > kose.y + 1), 'hafif geçiş var');
  assert.deepEqual(H.sinirla(-40, 2000, 412, 915, 56), { x: 4, y: 855 });
  assert.deepEqual(H.hizBul([{ x: 0, y: 0, t: 0 }, { x: 50, y: 0, t: 50 }]), { x: 1000, y: 0 });
  const h = H.hizBul([{ x: 0, y: 0, t: 0 }, { x: 900, y: 0, t: 100 }]);
  assert.equal(Math.round(Math.hypot(h.x, h.y)), 2500, 'hız sınırlı');
});

test('uygulama olayları: su → yudum, öğün → tat, tartı → onay, su hedefi → sevinç; toplu değişiklik ve gün dönümü tepkisiz', () => {
  store.sifirla();
  const b = anahtar(), HEDEF = 2000;
  const al = () => H.anlik(store.get(), b, HEDEF);
  const gunu = (s) => (s.gunler[b] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
  let once = al();
  store.guncelle((s) => { gunu(s).su += 250; });
  assert.equal(H.olayBul(once, (once = al())), 'su');
  store.guncelle((s) => { gunu(s).ogun.kahvalti.push({ ad: 'Simit', kcal: 280 }); });
  assert.equal(H.olayBul(once, (once = al())), 'ogun');
  store.guncelle((s) => { s.tarti.push({ t: b, kg: 92.4 }); });
  assert.equal(H.olayBul(once, (once = al())), 'tarti');
  store.guncelle((s) => { s.tarti.at(-1).kg = 92.1; });
  assert.equal(H.olayBul(once, (once = al())), 'tarti', 'aynı günün tartısı düzeltilince de onay');
  store.guncelle((s) => { gunu(s).su = 1750; });
  assert.equal(H.olayBul(once, (once = al())), 'su');
  store.guncelle((s) => { gunu(s).su = 2000; });
  assert.equal(H.olayBul(once, (once = al())), 'hedef', 'hedefi geçiren bardak sevinç');
  store.guncelle((s) => { gunu(s).su = 2250; });
  assert.equal(H.olayBul(once, (once = al())), 'su', 'hedef bir kez kutlanır');
  store.guncelle((s) => { s.mebra = { sohbet: { mesajlar: [] } }; });
  assert.equal(H.olayBul(once, (once = al())), null, 'ilgisiz değişiklik');
  store.guncelle((s) => { gunu(s).ogun.kahvalti = []; });
  assert.equal(H.olayBul(once, (once = al())), null, 'silme tepkisiz');
  const toplu = { ...once, kalem: once.kalem + 40 };
  assert.equal(H.olayBul(once, toplu), null, 'yedekten geri yükleme gibi toplu değişiklik tepkisiz');
  assert.equal(H.olayBul({ ...once, gun: '2000-01-01' }, { ...once, su: once.su + 250 }), null, 'gün dönümü');
  assert.equal(H.olayBul(null, once), null);
});

test('başlıktaki top: tepki ve niyetten ifade; ciddi konuda yumuşak, anlaşılmayanda şaşkın, iltifatta utangaç', () => {
  assert.equal(H.tepkiIfadesi('mutlu'), 'gulen');
  assert.equal(H.tepkiIfadesi('goz'), 'gulen');
  assert.equal(H.tepkiIfadesi('kutlama'), 'gulen');
  assert.equal(H.tepkiIfadesi('selam'), null, 'selam kendi hareketiyle (el sallar)');
  assert.equal(H.tepkiIfadesi('yumusak'), 'yumusak');
  assert.equal(H.tepkiIfadesi('mutlu', { ciddi: true }), 'yumusak', 'ciddi her şeyin önünde');
  assert.equal(H.tepkiIfadesi(undefined, { niyet: 'bilinmeyen' }), 'sasirdi');
  assert.equal(H.tepkiIfadesi('kutlama', { niyet: 'sevgi' }), 'utangac');
  assert.equal(H.tepkiIfadesi(undefined, { niyet: 'kaloriSor' }), null);
});

test('açılış turu başlayana dek top görünmez ve köşesinde durur (Safari\'de sol üstte, tarihin üstünde görünüyordu)', async () => {
  const T = await import('../js/mebraTop.js?ilk-acilis'), once = globalThis.requestAnimationFrame;
  azalt = false; globalThis.requestAnimationFrame = () => 0; // ilk kareler henüz gelmedi
  try {
    T.mebraTopuKur(true, { rota: 'bugun' });
    assert.equal(T.konumu().s, 0); assert.ok(T.konumu().x > 0 && T.konumu().y > 0, JSON.stringify(T.konumu()));
  } finally { globalThis.requestAnimationFrame = once; }
});

test('hareket azaltılmışsa top durağan: hiçbir hareket, tepki ya da olay animasyon başlatmaz', async () => {
  const T = await import('../js/mebraTop.js');
  store.sifirla();
  store.guncelle((s) => { s.profil.kurulum = true; });
  azalt = true;
  sayac.animate = 0;
  T.mebraTopuKur(true, { rota: 'bugun' });
  assert.equal(T.T.durum, 'kose', 'tur yok, doğrudan köşe');
  for (const a of T.ANTIKLER) await T.antik(a);
  for (const t of ['mutlu', 'goz', 'kutlama', 'selam', 'yumusak']) await T.tepkiGoster(t, { hareket: 'zipla' });
  await T.tepkiGoster(undefined, { niyet: 'bilinmeyen' });
  const b = anahtar();
  store.guncelle((s) => { s.gunler[b] = { ogun: { kahvalti: [{ ad: 'Simit', kcal: 280 }], ogle: [], aksam: [], ara: [] }, su: 250, hareket: [], adim: 0 }; });
  T.suzul(); T.kirp(); T.bas?.();
  await new Promise((r) => setTimeout(r, 400));
  assert.equal(sayac.animate, 0, `${sayac.animate} animasyon başladı`);
  assert.equal(T.oynuyor(), false);
  // Sağlama: hareket açıkken aynı çağrı gerçekten animasyon başlatır
  azalt = false;
  await T.antik('zipla');
  assert.ok(sayac.animate > 0);
});
