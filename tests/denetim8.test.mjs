// Denetim 8 Paket 1 (A3–A8): güven etiketi, öğrenme haftası tek kuralı ve hedefin tek kaynağı, haftanın özeti dili,
// enerji dengesi ölçeği, tire. Çalıştır: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const ui = await import('../js/ui.js');
const { dengeSeridi, dengeOlcegi, bolge } = await import('../js/charts.js');
const { YENI_TARTI, YENI_OLCU, OZET_SINIR_KCAL, OZET_SINIR_ADIM } = await import('../tools/profiller.mjs');

const JS = join(import.meta.dirname, '..', 'js');
const kaynaklar = [...readdirSync(JS).map((f) => join(JS, f)), ...readdirSync(join(JS, 'views')).map((f) => join(JS, 'views', f))]
  .filter((f) => f.endsWith('.js')).map((f) => ({ f, k: readFileSync(f, 'utf8') }));

// §4 referans kişi (kurulum taslağıyla aynı alanlar)
const TASLAK = { cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, deneyim: 'yok', saglik: {} };
function kurulumuBitir(bugun) {
  store.sifirla();
  store.guncelle((s) => {
    s.profil = { ...s.profil, ...TASLAK, uyarlanabilir: true, kurulum: true, baslangicKilo: TASLAK.kilo, baslangicTarih: bugun };
    s.program = { aktif: true, baslangic: bugun, isaret: {}, kutlanan: {} };
    s.tarti = [{ t: bugun, kg: TASLAK.kilo }];
  });
}

test('A3: güven anahtarı etiketle yazılır, ham anahtar metne basılmaz', () => {
  assert.equal(ui.guvenAdi('yuksek'), 'yüksek');
  assert.equal(ui.guvenAdi('orta'), 'orta');
  assert.equal(ui.guvenAdi('dusuk'), 'düşük');
  assert.equal(ui.guvenAdi(undefined), '—');
  // Hiçbir dosya .guven alanını doğrudan şablona basmaz (sınıf/karşılaştırma serbest)
  for (const { f, k } of kaynaklar) assert.ok(!/(güven|Güven)[^`]{0,4}\$\{[\w.?]+\.guven\}/.test(k), `${f}: ham güven anahtarı metinde`);
});

test('A4: 1. haftanın sınırı: program günü 1–7 öğrenme haftası, 8. gün değil', () => {
  const bas = '2026-11-02';
  store.sifirla();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: bas, isaret: {}, kutlanan: {} }; });
  assert.equal(pr.ogrenmeHaftasi(gunEkle(bas, -1)), false, 'program başlamadan önce');
  assert.equal(pr.ogrenmeHaftasi(bas), true, '1. gün');
  assert.equal(pr.ogrenmeHaftasi(gunEkle(bas, 6)), true, '7. gün (son öğrenme günü)');
  assert.equal(pr.ogrenmeHaftasi(gunEkle(bas, 7)), false, '8. gün: hedef başlar');
  assert.equal(pr.programGunu(gunEkle(bas, 6)), 7);
  assert.equal(pr.programGunu(gunEkle(bas, 7)), 8);
  // Rehberli program kapalıysa (deneyimli kullanıcı) öğrenme haftası yok
  store.guncelle((s) => { s.program.aktif = false; });
  assert.equal(pr.ogrenmeHaftasi(bas), false);
});

test('A4: hedef tek kaynaktan: gunHedefi = plan hedefi + hareket payı; ekranlar kendi toplamını yapmaz', () => {
  const bugun = anahtar();
  kurulumuBitir(bugun);
  const pl = calc.plan();
  assert.equal(calc.gunHedefi(bugun, pl), pl.hedef + calc.hareketEki(bugun, pl).kcal);
  store.guncelle(() => { gun(bugun).adim = 14000; });
  assert.ok(calc.gunHedefi(bugun) > pl.hedef, 'fazla adım hedefi artırır');
  for (const { f, k } of kaynaklar) {
    if (f.endsWith('calc.js')) continue;
    assert.ok(!/\.hedef \+ hareketEki\(/.test(k), `${f}: hedef + hareketEki elle toplanmamalı (gunHedefi kullan)`);
  }
});

test('A4: kurulumun son ekranı ile Bugün aynı sayıyı gösterir; 2.010/2.020 farkı tartı ve ölçüden gelir', () => {
  const bugun = anahtar();
  const kurulum = calc.plan({ ...TASLAK, uyarlanabilir: false }).hedef; // kurulum.js 'plan' ekranı
  kurulumuBitir(bugun);
  assert.equal(kurulum, 2020);
  assert.equal(calc.plan().hedef, kurulum, 'kurulum biter bitmez Bugün aynı plan hedefini görür');
  assert.equal(pr.ogrenmeHedefYazisi(calc.plan()).replace(/ /g, ' '), 'Hedef 2. haftada (≈2.020)');
  assert.equal(pr.kurulumOgrenmeYazisi(calc.plan({ ...TASLAK, uyarlanabilir: false })).replace(/ /g, ' '),'1. hafta: sadece yaz. 2. haftadan hedefin ≈2.020 kcal.');
  // "yeni" profili: 3 tartı (114 → 113,1) ve boyun/bel ölçüsü → hedef 10 kcal düşer; bu yüzden 1. haftada "≈"
  store.guncelle((s) => { s.profil.kilo = YENI_TARTI.at(-1); s.olcum = [{ t: bugun, ...YENI_OLCU }]; });
  assert.equal(calc.plan().hedef, 2010);
});

test('A4: öğrenme haftası metinlerinde "kaldı" yok; öğün sayısı yazılan öğünlerden', () => {
  assert.ok(!/kald/i.test(pr.ogrenmeHedefYazisi({ hedef: 2010 })));
  assert.equal(pr.soluHedefYazisi({ hedef: 2010 }, { saglik: {} }), pr.ogrenmeHedefYazisi({ hedef: 2010 }), 'kayıt modu dışında öğrenme yazısı');
  assert.ok(!/kald/i.test(pr.kurulumOgrenmeYazisi({ hedef: 2020 })));
  assert.equal(pr.yazilanOgunSayisi(null), 0);
  assert.equal(pr.yazilanOgunSayisi({ ogun: { kahvalti: [{ k: 1 }], ogle: [], aksam: [{ k: 2 }], ara: [{ k: 3 }] } }), 3);
  // Bugün ve Öğünler kahraman kartı öğrenme haftasında aynı yardımcıları kullanır
  for (const ad of ['bugun.js', 'ogunler.js']) {
    const k = readFileSync(join(JS, 'views', ad), 'utf8');
    // Sıra 0: soluk yazı ortak yardımcıdan (öğrenme haftasında "Hedef 2. haftada (≈N)", kayıt modunda "Harcaman ≈N kcal")
    assert.match(k, /soluHedefYazisi\(pl, /, `${ad}: ortak "Hedef 2. haftada (≈N)"`);
    assert.match(k, /yazilanOgunSayisi\(g\)/, `${ad}: öğün sayısı`);
    assert.ok(!/hedef \$\{sayi\(hedef\)\}, 2\. hafta/.test(k), `${ad}: eski "hedef N, 2. hafta" kalmamalı`);
  }
  assert.match(readFileSync(join(JS, 'views', 'kurulum.js'), 'utf8'), /kurulumOgrenmeYazisi\(pl\)/);
});

test('A5: haftanın özeti "N/N gün hedefi aşmadın" der; "hedefin altında" kalmadı', () => {
  const k = readFileSync(join(JS, 'program.js'), 'utf8');
  assert.match(k, /\$\{o\.hedefAlti\}\/\$\{o\.ortGun\} gün hedefi aşmadın/);
  for (const { f, k: m } of kaynaklar) assert.ok(!/hedefin altında(ydın)?\b/.test(m), `${f}: "hedefin altında" (altında yalnız bantın altı)`);
});

test('A6: enerji dengesi ölçeği dinamik, düğme kırpılmaz, plan etiketi düğmeyle çakışmaz', () => {
  const W = 328;
  const etiketler = (s) => [...s.matchAll(/<text class="g-ek"[^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
  const dugme = (s) => +s.match(/class="g-denge-dugme" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/)[1];
  for (const [fark, alt] of [[-574, '−1.500'], [-1061, '−1.500'], [-1250, '−1.500'], [-1400, '−2.000'], [-2600, '−3.000']]) {
    const s = dengeSeridi({ alinan: 2000, harcanan: 2000 - fark, plan: -847, genislik: W });
    assert.ok(etiketler(s).includes(alt), `${fark}: alt uç ${alt} (${etiketler(s).join(' ')})`);
    const cx = dugme(s);
    assert.ok(cx - 9 - 1.5 >= 0 && cx + 9 + 1.5 <= W, `${fark}: düğme şeridin içinde (cx=${cx})`);
  }
  // Düğme plana çok yakın: plan işareti düğmenin üstünde, üçgenin ucu düğmenin halkasına değmez
  const s = dengeSeridi({ alinan: 2000, harcanan: 2850, plan: -847, genislik: W });
  const [, , cy, r] = s.match(/class="g-denge-dugme" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/).map(Number);
  const uc = Math.max(...s.match(/class="g-denge-plan" d="M[\d.]+ ([\d.]+)h10l-5 7z"/).slice(1).map((y) => +y + 7));
  assert.ok(uc <= cy - r - 1.5 - 2, `üçgenin ucu (${uc}) düğmenin üstünde (${cy - r})`);
  const planY = +s.match(/<text class="g-ek" x="[\d.]+" y="([\d.]+)" text-anchor="middle">plan</)[1];
  assert.ok(planY > 9, 'plan yazısı SVG içinde');
  assert.ok(s.indexOf('g-denge-plan') > s.indexOf('g-denge-dugme'), 'plan işareti düğmeden sonra (üstte) çizilir');
});

test('A8: tire() harf arasındaki "-" işaretini daraltılmış span yapar, metni kaçırır', () => {
  assert.equal(ui.tire('Mifflin-St Jeor'), 'Mifflin<span class="tire">-</span>St Jeor');
  assert.equal(ui.tire('E-Tablolar'), 'E<span class="tire">-</span>Tablolar');
  assert.equal(ui.tire('<b>a-b</b>'), '&lt;b&gt;a<span class="tire">-</span>b&lt;/b&gt;');
  assert.equal(ui.tire('10 - 20, −5'), '10 - 20, −5', 'sayı aralığı ve eksi işareti değişmez');
  // Arayüz metinlerinde geniş tireli sözcükler kalmadı (özel adlar tire() ile)
  for (const { f, k } of kaynaklar) {
    if (f.endsWith('hikayeler.js')) continue; // Paket 1a'nın dosyası
    for (const s of ['Sebze-meyve', 'check-up', "'Sandalyeye otur-kalk'", '30 sn otur-kalk', 'Tahin-pekmez']) assert.ok(!k.includes(s), `${f}: "${s}"`);
    assert.ok(!/(?<!tire\(["'])Mifflin-St Jeor/.test(k.replace(/\/\/.*$/gm, '')), `${f}: Mifflin-St Jeor tire() ile yazılmalı`);
  }
});

// ---------- K3 düzeltmeleri ----------
test('K3 / A5: "hedefi aşmadın" sayımı grafiğin bandıyla aynı ölçüt (bant sınırı + hareketli gün)', () => {
  const bugun = anahtar();
  kurulumuBitir(gunEkle(bugun, -20));
  store.guncelle((s) => { s.profil.uyarlanabilir = false; s.gunler = {}; });
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6));
  store.guncelle(() => {
    gunler.forEach((t, i) => {
      const g = gun(t);
      g.ogun.kahvalti = [{ id: 'k' + i, ad: 'Örnek', k: i < 6 ? OZET_SINIR_KCAL[i] : 900, p: 50, c: 200, f: 60 }];
      g.tamam = i < 6;
      g.adim = OZET_SINIR_ADIM[i] ?? 5000;
    });
  });
  const pl = calc.plan();
  assert.equal(pl.hedef, 2020);
  // Hareketli günde günün hedefi plan hedefinden büyük; sayım bu günü de grafikteki bantla değerlendirir
  const hareketli = calc.gunHedefi(gunler[4], pl);
  assert.ok(hareketli > pl.hedef, `16.000 adımlı gün hareketli: ${hareketli}`);
  // Eski ölçüt (k <= gunHedefi) grafikle çelişiyordu: grafikte Üstünde olan günü de "aşmadın" sayabiliyordu
  const eski = OZET_SINIR_KCAL.filter((k, i) => k <= calc.gunHedefi(gunler[i], pl)).length;
  assert.notEqual(eski, OZET_SINIR_KCAL.length - 1, `eski sayım (${eski}) bu senaryoda grafikle uyuşmuyordu`);
  const o = pr.haftaOzeti(bugun);
  const bant = calc.kaloriBandi(pl.hedef);
  assert.deepEqual(o.bant, bant, 'grafik özetin bandını kullanır');
  assert.deepEqual(bant, { alt: 1879, ust: 2161 });
  const ustunde = OZET_SINIR_KCAL.filter((k) => bolge(k, bant.alt, bant.ust) === 'ust').length;
  assert.equal(ustunde, 1, 'grafikte yalnız 1 gün Üstünde');
  assert.equal(o.ortGun, 6);
  assert.equal(o.hedefAlti, o.ortGun - ustunde, 'aşmadın = grafikte Üstünde olmayan biten gün');
  assert.equal(o.hedefAlti, 5);
  // Grafik ve sayım aynı yardımcıdan: program.js bandı elle yazmaz
  const k = readFileSync(join(JS, 'program.js'), 'utf8') + readFileSync(join(JS, 'views', 'ilerleme.js'), 'utf8');
  assert.ok(!/0\.93|1\.07/.test(k), 'bant oranı yalnız calc.js kaloriBandi()');
});

test('K3 / A4: 1. haftada gösterge ölçeği sağ alttaki ≈N ile aynı; sonra günün hedefi', () => {
  const bugun = anahtar();
  kurulumuBitir(gunEkle(bugun, -3)); // program 4. gün
  store.guncelle((s) => { s.profil.uyarlanabilir = false; gun(bugun).adim = 16000; });
  const pl = calc.plan();
  assert.ok(pr.ogrenmeHaftasi(bugun));
  assert.ok(calc.gunHedefi(bugun, pl) > pl.hedef, 'hareketli gün');
  assert.equal(pr.gostergeHedefi(bugun, pl), pl.hedef, '1. haftada hareket payı yok');
  assert.ok(pr.ogrenmeHedefYazisi(pl).includes(`≈${ui.sayi(pr.gostergeHedefi(bugun, pl))}`), 'gösterge ve yazı aynı sayı');
  store.guncelle((s) => { s.program.baslangic = gunEkle(bugun, -10); });
  assert.equal(pr.ogrenmeHaftasi(bugun), false);
  assert.equal(pr.gostergeHedefi(bugun, pl), calc.gunHedefi(bugun, pl), '2. haftadan itibaren hareket dahil');
  for (const ad of ['bugun.js', 'ogunler.js']) assert.match(readFileSync(join(JS, 'views', ad), 'utf8'), /gostergeHedefi\(tarih, pl\)/, `${ad}: gösterge ölçeği`);
});

test('K3: menü listesi ve menü detayı aynı hedefle ölçeklenir (gunHedefi)', () => {
  const k = readFileSync(join(JS, 'menuEkran.js'), 'utf8'); // 22 Aralık: menü ekranları ogunler.js'ten ayrıldı
  assert.ok(!/menuOlcekle\([^,]+, pl\.hedef/.test(k), 'menü pl.hedef ile ölçeklenmez');
  assert.equal((k.match(/gunHedefi\(tarih, pl\)/g) || []).length, 2);
});

test('K3 / A6: dengeOlcegi dışa aktarılır, NaN değerde şerit çökmez', () => {
  assert.deepEqual(dengeOlcegi(-1250), { alt: -1500, ust: 500 });
  assert.deepEqual(dengeOlcegi(-1400), { alt: -2000, ust: 500 });
  assert.deepEqual(dengeOlcegi(800), { alt: -1500, ust: 1500 });
  assert.deepEqual(dengeOlcegi(NaN), { alt: -1500, ust: 500 });
  for (const [a, h, p] of [[NaN, 2000, -800], [1800, undefined, -800], [1800, 2600, NaN]]) {
    const s = dengeSeridi({ alinan: a, harcanan: h, plan: p });
    assert.ok(!/NaN|undefined|Infinity/.test(s), `NaN yok: ${a}, ${h}, ${p}`);
  }
});

test('Son K3 / A4: 1. haftada adım kartı "hedefine eklendi" demez (gösterge hareket payını katmaz)', () => {
  const k = readFileSync(join(JS, 'views', 'bugun.js'), 'utf8');
  const kutu = k.slice(k.indexOf('function adimKutusu'), k.indexOf('data-adim-kutu'));
  assert.ok(kutu.length > 500 && !/hedefine/.test(kutu.replace(/\/\/.*/g, '')), 'adım kutusu hedefe eklenenden söz etmez (pay yalnız göstergede)');
  // Sıra 0: sadeceKayit = öğrenme haftası ya da kayıt modu (hamilelik / emzirme)
  assert.match(readFileSync(join(JS, 'program.js'), 'utf8'), /export const sadeceKayit = \(a, p = store\.get\(\)\.profil\) => kayitModu\(p\) \|\| ogrenmeHaftasi\(a\);/);
  const h = readFileSync(join(JS, 'hikayeler.js'), 'utf8');
  assert.ok(/b\.ogrenme \? `2\. haftadan bütçen/.test(h), 'kalori bilgi kartı 1. haftada "2. haftadan" der');
  assert.ok(/b\.ogrenme\s*\?\s*\['Halka bugün yediğin'/.test(h), 'gorev-hedef 1. haftada kaldı demez');
});
