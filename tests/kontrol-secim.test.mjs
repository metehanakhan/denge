// Ö-01 haftalık kontrol olayı: "Kabul et / Şimdilik kalsın" ve güvenliğin önceliği. Yapay profil (§4 referansı), sabit gün.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.location ??= { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.history ??= { pushState() {}, replaceState() {}, back() {} };
globalThis.requestAnimationFrame ??= () => 0;
globalThis.matchMedia ??= () => ({ matches: false });
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };
const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');

const B = anahtar();
const KG = calc.kontrolGunuTarihi(B);
const REF = { ad: 'Test', cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, kurulum: true, baslangicKilo: 114, saglik: {}, mod: 'kayip', hizYavasla: null, sonTdee: null, eskiTdee: null };
// 60 günlük kayıt; kgGun: günlük tartı değişimi. Veri modunda (yüksek güven) plan üretir.
function kur(onceki, { profil = {}, kcal = 2200, kgGun = -0.1, sonHafta = {} } = {}) {
  store.guncelle((s) => {
    Object.assign(s.profil, REF, profil);
    s.gunler = {}; s.tarti = []; s.kontroller = [];
    for (let i = 60; i >= 1; i--) {
      const a = gunEkle(B, -i);
      gun(a).ogun.kahvalti = [{ id: 'x' + i, ad: 'Örnek', k: kcal, p: 120, c: 200, f: 60, l: 20, s: 1500 }];
      gun(a).tamam = true;
      s.tarti.push({ t: a, kg: Math.round((114 + kgGun * (60 - i)) * 100) / 100 });
    }
    s.profil.kilo = s.tarti.at(-1).kg;
  });
  if (onceki == null) return calc.plan();
  const oneri = calc.plan().hedef;
  store.guncelle((s) => { s.kontroller = [{ t: gunEkle(KG, -7), hedef: typeof onceki === 'function' ? onceki(oneri) : onceki }]; });
  return calc.plan();
}
const son = () => store.get().kontroller.at(-1);

test('seçim yapılmazsa bugünkü davranış: yeni hedef uygulanır, kart kapansa da değişmez', () => {
  const pl = kur((h) => h + 100);
  const o = calc.kontrolSecimi(pl);
  assert.deepEqual([o.eski - o.yeni, o.neden, o.secilir], [100, null, true]);
  assert.equal(pl.hedef, o.yeni);
  store.guncelle((s) => { s.kontroller.at(-1).goruldu = true; });
  assert.equal(calc.plan().hedef, o.yeni);
  assert.equal(son().secim, undefined);
});

test('Şimdilik kalsın: bu hafta eski hedef; plan, gunHedefi ve kayıt aynı sayı; geri alınabilir', () => {
  const o = calc.kontrolSecimi(kur((h) => h + 100));
  assert.equal(calc.kontrolKarari('kalsin'), o.eski);
  const pl = calc.plan();
  assert.equal(pl.hedef, o.eski);
  assert.equal(calc.gunHedefi(B, pl), o.eski);
  assert.equal(son().hedef, o.eski);
  assert.equal(pl.acik, pl.tdee - o.eski);
  assert.deepEqual([son().secim, son().goruldu, son().yeni], ['kalsin', true, o.yeni]);
  assert.equal(calc.kontrolKarari(null), o.yeni, 'geri al');
  assert.deepEqual([son().secim, son().goruldu], [undefined, false]);
  assert.equal(calc.kontrolKarari('kabul'), o.yeni);
  assert.equal(son().secim, 'kabul');
});

test('bir sonraki haftalık kontrolde yeniden sorulur; adım yine tutulan hedeften en çok 150 kcal', () => {
  const o = calc.kontrolSecimi(kur((h) => h + 300));
  calc.kontrolKarari('kalsin');
  store.guncelle((s) => { s.kontroller.at(-1).t = gunEkle(KG, -7); });
  const pl = calc.plan();
  assert.equal(store.get().kontroller.length, 3);
  assert.equal(son().onceki, o.eski);
  assert.equal(pl.hedef, o.eski - 150);
  assert.ok(calc.kontrolSecimi(pl).secilir);
  assert.ok(!son().goruldu);
});

test('güvenlik: eski hedef güncel açık sınırının altındaysa seçim yok, yeni hedef hemen geçerli', () => {
  const pl = kur(1500);
  const o = calc.kontrolSecimi(pl);
  assert.equal(o.neden, 'sinir');
  assert.equal(o.secilir, false);
  assert.ok(pl.hedef > 1500);
  assert.equal(calc.kontrolKarari('kalsin'), null, 'kalsın uygulanmaz');
  assert.equal(calc.plan().hedef, pl.hedef);
  assert.equal(son().secim, undefined);
});

test('güvenlik: kilo sınırın üstünde hızla iniyorsa yükselen hedef hemen geçerli', () => {
  // Haftada ~1,5 kg iniş (%1'in üstünde); eski hedef önerinin 100 altında ama açık sınırının içinde
  const pl = kur((h) => h - 100, { kgGun: -0.21, kcal: 2100, profil: { hiz: 0.5 } });
  const o = calc.kontrolSecimi(pl);
  assert.ok(o.yeni > o.eski && o.eski >= calc.kontrolEnAz(pl.kontrolSinir), JSON.stringify(o));
  assert.deepEqual([o.neden, o.secilir], ['hiz', false]);
});

test('güvenlik nedeni olmadan yükselen hedefte seçim var', () => {
  const o = calc.kontrolSecimi(kur((h) => h - 100, { profil: { hiz: 0.5 } }));
  assert.ok(o.yeni > o.eski);
  assert.deepEqual([o.neden, o.secilir], [null, true]);
});

test('güvenlik: planda açık yoksa (18 yaş altı, BKİ sınırı) yükselen hedefte seçim yok', () => {
  const o = calc.kontrolSecimi(kur((h) => h - 100, { profil: { yas: 17 } }));
  assert.deepEqual([o.neden, o.secilir], ['acik', false]);
});

test('tutulan eski hedef hafta içinde de güncel sınırlardan geçer: insülin işaretlenince sınıra çıkar', () => {
  kur((h) => h + 60);
  calc.kontrolKarari('kalsin');
  const once = calc.plan().hedef;
  store.guncelle((s) => { s.profil.saglik = { insulin: true }; });
  const pl = calc.plan();
  assert.ok(pl.hedef > once);
  assert.ok(pl.tdee - pl.hedef <= Math.min(500, pl.tdee * 0.2) + 1, `açık ${pl.tdee - pl.hedef}`);
  assert.equal(son().hedef, pl.hedef, 'kayıt ve plan aynı');
  assert.equal(son().goruldu, false, 'neden yeniden gösterilir');
  assert.equal(calc.kontrolSecimi(pl).secilir, false);
});

test('tutulan daha düşük hedef, hafta içinde hız uyarısı gelince yeni hedefe döner ve o hafta yeniden sunulmaz', () => {
  const o = calc.kontrolSecimi(kur((h) => h - 100, { profil: { hiz: 0.5 } }));
  assert.equal(calc.kontrolKarari('kalsin'), o.eski);
  store.guncelle((s) => { s.profil.hizYavasla = { tarih: B, once: 0.75, yeni: 0.5 }; });
  assert.equal(calc.plan().hedef, o.yeni);
  store.guncelle((s) => { s.profil.hizYavasla = null; });
  assert.deepEqual((({ neden, secilir }) => [neden, secilir])(calc.kontrolSecimi()), ['hiz', false]);
  assert.equal(calc.plan().hedef, o.yeni);
});

test('kalori tabanı: hiçbir seçim hedefi tabanın ya da açık sınırının altına indirmez', () => {
  for (const cins of ['e', 'k']) for (const fark of [-800, -200, -40, 40, 200]) for (const karar of ['kabul', 'kalsin']) {
    const p0 = kur((h) => h + fark, { profil: { cinsiyet: cins, boy: cins === 'k' ? 158 : 181 }, kcal: 1500, kgGun: -0.05 });
    if (!p0.kontrol) continue;
    calc.kontrolKarari(karar);
    const pl = calc.plan();
    assert.ok(pl.hedef >= (cins === 'k' ? 1200 : 1500), `${cins} ${fark} ${karar}: ${pl.hedef}`);
    assert.ok(pl.tdee - pl.hedef <= Math.min(1000, pl.tdee * 0.3) + 6, `${cins} ${fark} ${karar}: açık ${pl.tdee - pl.hedef}`);
  }
});

test('hamile ve emziren: kontrol yok, hafta içinde işaretlenirse tutulan hedef geçersiz', () => {
  kur((h) => h + 100);
  calc.kontrolKarari('kalsin');
  store.guncelle((s) => { s.profil.saglik = { hamile: true }; });
  const pl = calc.plan();
  assert.equal(calc.kontrolSecimi(pl), null);
  assert.equal(pl.acik, 0);
  assert.equal(calc.kontrolKarari('kalsin'), null);
});

test('ilk kontrolde ve değişmeyen hedefte seçim yok', () => {
  assert.equal(calc.kontrolSecimi(kur(null)), null);
  assert.equal(calc.kontrolSecimi(kur((h) => h)), null);
});

test('kart: eski → yeni geçişi ve iki düğme; güvenlikte neden ve seçim yok', async () => {
  const V = await import('../js/views/bugun.js');
  const h = V.hedefGecisi({ eski: 1980, yeni: 1920, secilir: true });
  assert.match(h, /aria-label="Eski hedef 1\.980 kcal, yeni hedef 1\.920 kcal, fark −60"/);
  assert.match(h, /data-hikaye="kontrol"/);
  assert.doesNotMatch(V.hedefGecisi({ eski: 1500, yeni: 1900, secilir: false }), /data-hikaye/);
  for (const m of Object.values(V.KONTROL_NEDEN)) assert.match(m, /hemen geçerli\.$/);
  const { ortak } = await import('../js/ortak.js');
  const ciz = () => { ortak.gun = B; store.sessiz((s) => { s.kocSira = { t: B, id: 'kontrol', son: {}, acik: true }; }); const kok = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] }; V.render(kok); return /<section class="koc-kart[^"]*kontrol-kart[\s\S]*?<\/section>/.exec(kok.innerHTML)?.[0] || ''; };
  kur((x) => x + 100);
  let k = ciz();
  assert.match(k, /data-kontrol-karar="kalsin">Şimdilik kalsın[\s\S]*data-kontrol-karar="kabul">Kabul et/);
  calc.kontrolKarari('kalsin');
  assert.equal(ciz(), '', 'seçimden sonra kart kapanır');
  kur(1500);
  k = ciz();
  assert.match(k, /güvenli sınırın altında/);
  assert.doesNotMatch(k, /data-kontrol-karar/);
});
