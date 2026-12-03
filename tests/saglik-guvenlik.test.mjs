// Y2 sağlık güvenliği (docs/bilim/GEMINI_DEGERLENDIRME.md): insülin, böbrek, hızlı kayıp, aşırı kısıtlama.
// Tansiyon kuralları (saglik.js) değişmedi; onların testleri hesap.test.mjs'te.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');

function sifirla(ek = {}, saglik = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, uyarlanabilir: false, saglik, ...ek });
  });
}

test('insülin + Hızlı: açık ≤ TDEE %20 ve ≤ 500 kcal; Hızlı seçilemez; taban korunur', async () => {
  sifirla({ hiz: 1.0 });
  const normal = calc.plan();
  sifirla({ hiz: 1.0 }, { insulin: true });
  const pl = calc.plan();
  assert.ok(normal.acik > 500, `karşılaştırma: insülinsiz açık ${normal.acik}`);
  assert.ok(pl.acik <= 500, `açık ${pl.acik} > 500`);
  assert.ok(pl.acik <= pl.tdee * 0.2 + 10, `açık ${pl.acik} > TDEE %20 (${pl.tdee * 0.2})`);
  assert.ok(pl.hedef >= 1500, 'erkek tabanı');
  assert.equal(pl.insulin, true);
  assert.equal(calc.hizSecilebilir(store.get().profil, 1.0), false);
  assert.equal(calc.hizSecilebilir(store.get().profil, 0.75), true);
  assert.equal(calc.hizKilidi(store.get().profil, 1.0), 'İlacın nedeniyle kapalı');
  // Uyarlanabilir hedef ve haftalık kontrol (±150 kcal yumuşatma) varken de sınır delinmez: demo veriyle
  const demo = (await import('../js/demo.js')).demoVeri();
  demo.profil.saglik = { insulin: true }; demo.profil.hiz = 1.0;
  store.iceAktar(JSON.stringify(demo));
  const dp = calc.plan();
  assert.ok(dp.tdeeKaynak !== 'formul', 'demo veride harcama veriden');
  assert.ok(dp.acik <= 500 && dp.acik <= dp.tdee * 0.2 + 10, `uyarlanabilir hedefte açık ${dp.acik}`);
  // Küçük kadında %20 sınırı 500'den önce gelir, taban 1.200 delinmez
  sifirla({ cinsiyet: 'k', yas: 50, boy: 158, kilo: 78, hedefKilo: 65, aktivite: 1.2, hiz: 1.0 }, { insulin: true });
  const k = calc.plan();
  assert.ok(k.acik <= Math.round(k.tdee * 0.2) + 10, `kadın açık ${k.acik}, TDEE ${k.tdee}`);
  assert.ok(k.hedef >= 1200);
});

test('böbrek + hedef 95 kg → protein 76 g; doktorun önerdiği değer önceliklidir; protein önerileri kapalı', () => {
  sifirla({}, { bobrek: true });
  assert.equal(calc.plan().protein, 76);
  assert.equal(calc.proteinOnerisiKapali(), true);
  store.guncelle((s) => { s.profil.proteinElle = 60; });
  assert.equal(calc.plan().protein, 60);
  sifirla();
  assert.equal(calc.plan().protein, 153, 'böbreksiz: referans kilo × 1,6');
  assert.equal(calc.proteinOnerisiKapali(), false);
  // Koç ve öneri kodu böbrekte protein önermiyor
  assert.match(readFileSync(new URL('../js/oneri.js', import.meta.url), 'utf8'), /!proteinOnerisiKapali\(\)/);
  assert.match(readFileSync(new URL('../js/program.js', import.meta.url), 'utf8'), /'Protein geride'/);
  assert.match(readFileSync(new URL('../js/program.js', import.meta.url), 'utf8'), /o\.ortP < o\.pl\.protein \* 0\.7 && !proteinOnerisiKapali\(\)/);
});

// Günlük tartı: kilo her hafta yuzde% düşer (bileşik)
function tartilar(gunSay, yuzde, bas = 120) {
  const bugun = anahtar();
  return Array.from({ length: gunSay }, (_, i) => ({ t: gunEkle(bugun, i - gunSay + 1), kg: Math.round(bas * (1 - yuzde / 100) ** (i / 7) * 10) / 10 }));
}

test('hızlı kayıp: ilk 14 günden sonra art arda 3 hafta haftada %1,6 → uyarı; %1 → yok; erken dönemde yok', () => {
  sifirla();
  store.guncelle((s) => { s.tarti = tartilar(60, 1.6); });
  const h = calc.hizliKayip();
  assert.ok(h, 'uyarı bekleniyordu');
  assert.equal(h.haftalar.length, 3);
  for (const y of h.haftalar) assert.ok(y > 1.5, `hafta %${y}`);
  store.guncelle((s) => { s.tarti = tartilar(60, 1.0); });
  assert.equal(calc.hizliKayip(), null, '%1/hafta uyarı vermez');
  store.guncelle((s) => { s.tarti = tartilar(30, 2.5); });
  assert.equal(calc.hizliKayip(), null, 'ilk 14 gün + 3 hafta dolmadan uyarı yok');
});

function gunYaz(a, kcal, tamam = true) {
  store.guncelle(() => {
    const g = gun(a);
    g.ogun.kahvalti = [{ id: 'k' + a, ad: 'k', k: Math.round(kcal * 0.3), p: 0, c: 0, f: 0 }];
    g.ogun.ogle = [{ id: 'o' + a, ad: 'o', k: Math.round(kcal * 0.4), p: 0, c: 0, f: 0 }];
    g.ogun.aksam = [{ id: 'a' + a, ad: 'a', k: kcal - Math.round(kcal * 0.3) - Math.round(kcal * 0.4), p: 0, c: 0, f: 0 }];
    g.tamam = tamam;
  });
}

test('aşırı kısıtlama: art arda 5 tamamlanmış gün 1.100 kcal (erkek, sınır 1.200) → uyarı; 4 gün ya da 1.300 → yok', () => {
  sifirla();
  const b = anahtar();
  for (let i = 1; i <= 5; i++) gunYaz(gunEkle(b, -i), 1100);
  const k = calc.asiriKisitlama();
  assert.ok(k, 'uyarı bekleniyordu');
  assert.equal(k.sinir, 1200); assert.equal(k.ortalama, 1100);
  gunYaz(gunEkle(b, -3), 1300);
  assert.equal(calc.asiriKisitlama(), null, 'arada normal gün');
  sifirla({ cinsiyet: 'k' });
  for (let i = 1; i <= 5; i++) gunYaz(gunEkle(b, -i), 900);
  assert.equal(calc.asiriKisitlama().sinir, 960, 'kadın sınırı 960');
  sifirla();
  for (let i = 1; i <= 4; i++) gunYaz(gunEkle(b, -i), 1000);
  assert.equal(calc.asiriKisitlama(), null, '4 gün yetmez');
});

test('Y2 metinleri: suçlamasız, "tanı değil", uydurma telefon numarası yok', () => {
  const koc = readFileSync(new URL('../js/kocEkran.js', import.meta.url), 'utf8');
  assert.match(koc, /Bu bir tanı değil/);
  assert.match(koc, /aile hekim/);
  assert.ok(!/\b(182|112|0 ?800|444 ?\d)\b/.test(koc.slice(koc.indexOf('saglikKarti'), koc.indexOf('// ---------- Koçluk kuralları'))), 'telefon numarası yazılmamalı');
  const kur = readFileSync(new URL('../js/views/kurulum.js', import.meta.url), 'utf8');
  assert.match(kur, /id: 'insulin'/);
  assert.match(calc.INSULIN_NOTU, /Titreme, terleme, baş dönmesi olursa şekerini ölç/);
  assert.match(kur, /t\.saglik\?\.insulin \? insulinKarti\(\)/, 'plan özetinde kalıcı insülin kartı');
  assert.match(readFileSync(new URL('../js/views/daha.js', import.meta.url), 'utf8'), /p\.saglik\?\.insulin \? insulinKarti\(\)/, "Hesaplamalar'da kalıcı kart");
  assert.match(readFileSync(new URL('../js/hikayeler.js', import.meta.url), 'utf8'), /metin: INSULIN_NOTU/, '"Nasıl hesapladık?"ta kart');
});
