// 118/ekran: sohbet ekranının canlılığı (docs/tasarim/MEBRA.md §3). Saf işlevler (js/mebraCanli.js): düşünme işaretinin
// art arda tekrar etmemesi, akıllı çip sıralaması ve sayacı, karşılama kartları, yazarken öneriler, sohbette arama,
// "Daha kısa", ses düğmelerinin gizlenmesi ve tercih saklama. Profil yalnız yapay "demo" (js/demo.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const C = await import('../js/mebraCanli.js');
const oku = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

function kur(ek = null) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (ek) ek(s); });
  return store.get();
}
// Sıralı sözde rastgele (tekrarlanabilir)
const tohum = (n = 7) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

test('düşünme işareti: dokuz işaret, art arda aynısı hiç gelmez, hepsi zamanla çıkar', () => {
  const kaynak = oku('js/mebraEkran.js');
  const l = JSON.parse(kaynak.match(/export const ISARETLER = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  assert.ok(l.length >= 8, 'en az dört yeni işaret');
  for (const t of ['yorunge', 'nabiz', 'top', 'parilti', 'izgara']) assert.ok(l.includes(t), t);
  const css = oku('css/app.css');
  for (const t of l) assert.match(css, new RegExp(`\\.mb-is-${t}\\b`), `${t} için CSS`);
  let son = '';
  const gorulen = new Set();
  const r = tohum();
  for (let i = 0; i < 500; i++) { const y = C.isaretSec(l, son, r); assert.notEqual(y, son); gorulen.add(y); son = y; }
  assert.equal(gorulen.size, l.length);
  // Rastgele sayı en uca gelse de liste dışına çıkmaz
  assert.ok(l.includes(C.isaretSec(l, 'dortlu', () => 0.9999999)));
  assert.equal(C.isaretSec(['tek'], 'tek'), 'tek');
});

test('akıllı çipler: sabah kahvaltı, akşam yemek ve özet, su azsa su öne; cevap bekleyen seçenekler sırasını korur', () => {
  const l = ['Kilom nasıl gidiyor?', 'Akşama ne yesem?', 'Suyum ne durumda?', 'Kahvaltıya ne yesem?', 'Bugün nasıldı?'];
  assert.equal(C.cipSirala(l, { saat: 8 })[0], 'Kahvaltıya ne yesem?');
  assert.equal(C.cipSirala(l, { saat: 18 })[0], 'Akşama ne yesem?');
  assert.equal(C.cipSirala(l, { saat: 23 })[0], 'Bugün nasıldı?');
  const d = { su: 250, suH: 2500, yazilan: 2, kayit: false };
  assert.equal(C.cipSirala(l, { saat: 16, d })[0], 'Suyum ne durumda?', 'öğleden sonra yalnız 1 bardak: su önde');
  assert.notEqual(C.cipSirala(l, { saat: 16, d: { ...d, su: 2000 } })[0], 'Suyum ne durumda?');
  // Kayıt yok: "Bugün ne yapayım?" öne
  assert.equal(C.cipSirala(['Kalori nedir?', 'Bugün ne yapayım?'], { saat: 13, d: { su: 0, suH: 0, yazilan: 0 } })[0], 'Bugün ne yapayım?');
  // Son konu: kilo konuşulduysa kilo çipi öne
  assert.equal(C.cipSirala(['Kalori nedir?', 'Kilom nasıl gidiyor?'], { saat: 3, sonKonu: 'kilo' })[0], 'Kilom nasıl gidiyor?');
  assert.equal(C.sonKonusu('kiloTrend', 'kilo'), 'kilo');
  assert.equal(C.sonKonusu('su', 'bugun'), 'su');
  // Ruh hâli seçenekleri ({ metin, ek }) yerinde kalır
  const ruh = [{ metin: 'Harika', ek: { bekleyen: 'ruh' } }, { metin: 'Keyifsiz', ek: { bekleyen: 'ruh' } }, 'Akşama ne yesem?'];
  assert.deepEqual(C.cipSirala(ruh, { saat: 19 }), ruh);
  // Puanı eşit çipler asıl sırasını korur (kararlı)
  assert.deepEqual(C.cipSirala(['Şaka yap', 'Sen kimsin?', 'Verilerim nerede?'], { saat: 3 }), ['Şaka yap', 'Sen kimsin?', 'Verilerim nerede?']);
});

test('çip sayacı: gösterilip dokunulmayan çip geri düşer, dokunulan kalır; yeni günde unutulur; en çok 40 anahtar', () => {
  const l = ['Şaka yap', 'Sen kimsin?'];
  let sy = {};
  for (let i = 0; i < 12; i++) sy = C.cipSayacGuncelle(sy, { goster: l, bugun: '2026-12-11' });
  assert.equal(sy[C.cipAnahtari('Şaka yap')].g, 12);
  sy = C.cipSayacGuncelle(sy, { tikla: 'Sen kimsin?', bugun: '2026-12-11' });
  for (let i = 0; i < 4; i++) sy = C.cipSayacGuncelle(sy, { tikla: 'Sen kimsin?', bugun: '2026-12-11' });
  assert.deepEqual(C.cipSirala(l, { saat: 3, sayac: sy }), ['Sen kimsin?', 'Şaka yap'], 'kullanılmayan "Şaka yap" geri düştü');
  // Ertesi gün gösterim yarıya iner
  const yarin = C.cipSayacGuncelle(sy, { goster: ['Şaka yap'], bugun: '2026-12-12' });
  assert.equal(yarin[C.cipAnahtari('Şaka yap')].g, 7);
  // Sınır
  let cok = {};
  for (let i = 0; i < 60; i++) cok = C.cipSayacGuncelle(cok, { goster: [`Soru ${i}`], bugun: `2026-11-${String((i % 28) + 1).padStart(2, '0')}` });
  assert.ok(Object.keys(cok).length <= C.CIP_SINIR);
  // Girdi değişmez (saf)
  const once = JSON.stringify(sy);
  C.cipSayacGuncelle(sy, { goster: l, bugun: '2026-12-13' });
  assert.equal(JSON.stringify(sy), once);
});

test('yazarken öneriler: bütün niyetlerin örnekleri; önek önde, motor her ek örneği anlar', () => {
  kur();
  const havuz = C.ornekHavuzu(M.ORNEKLER, C.EK_ORNEK, Object.values(M.ORNEK));
  assert.ok(havuz.length > M.ORNEKLER.length + 40, `havuz ${havuz.length}`);
  assert.equal(new Set(havuz.map(C.cipAnahtari)).size, havuz.length, 'tekrar yok');
  const o = (y) => C.yazarkenOneri(y, havuz, { sade: M.sadelestir });
  assert.ok(o('ders').includes('Bugünün dersi'));
  assert.equal(o('su')[0], 'Suyum ne durumda?');
  assert.ok(o('kalor').every((x) => /kalori/i.test(x)));
  assert.ok(o('kebap').includes('Kebapçıdayım, ne yesem?'));
  assert.ok(o('menu').includes('Yarının menüsü'));
  assert.deepEqual(o('x'), []);
  assert.ok(o('bugun ne').length >= 1);
  for (const q of C.EK_ORNEK) {
    const c = M.cevapla(q, store.get(), {}, { simdi: new Date('2026-12-11T13:00:00') });
    assert.ok(!['bilinmeyen', 'belirsiz', 'anlasilmadi'].includes(c.niyet), `${q} → ${c.niyet}`);
  }
});

test('sohbette ara: Türkçe harfler gevşek eşleşir, yerler özgün metinde doğru', () => {
  assert.equal(C.katla('ŞEKER İçtim ığ').length, 'ŞEKER İçtim ığ'.length);
  assert.equal(C.katla('ŞEKER İçtim'), 'seker ictim');
  const m = 'Şeker değil, şekerli içecek az olmalı. SU iç.';
  assert.deepEqual(C.eslesmeAraliklari(m, 'seker'), [[0, 5], [13, 18]]);
  assert.equal(m.slice(13, 18), 'şeker');
  assert.deepEqual(C.eslesmeAraliklari(m, 'su'), [[39, 41]]);
  assert.equal(m.slice(39, 41), 'SU');
  assert.deepEqual(C.eslesmeAraliklari(m, 's'), [], 'tek harf aranmaz');
  assert.deepEqual(C.aramaSonuclari(['Su iç', 'Kalori', 'su bardağı'], 'SU'), [0, 2]);
});

test('"Daha kısa anlat": ilk cümle (çok kısaysa iki); tek cümlede seçenek yok, yeni söz eklenmez', () => {
  const m = '998 kcal kaldı. Bugün 1.042 kcal yazdın, günlük hedefin 2.040 kcal. Akşama hafif bir çorba iyi gider.';
  const k = C.kisalt(m);
  assert.equal(k, '998 kcal kaldı. Bugün 1.042 kcal yazdın, günlük hedefin 2.040 kcal.');
  assert.ok(m.startsWith(k));
  assert.equal(C.kisalt('Tek cümlelik cevap.'), null);
  assert.equal(C.kisalt('Uzun bir ilk cümle ki altmış harften uzun olsun diye biraz daha uzatıyorum. İkinci cümle de biraz uzun.'), 'Uzun bir ilk cümle ki altmış harften uzun olsun diye biraz daha uzatıyorum.');
  assert.ok(C.BEGENI_TEPKI.length >= 3);
  let son = '';
  for (let i = 0; i < 50; i++) { const t = C.tepkiSec(son); assert.notEqual(t, son); son = t; }
  assert.deepEqual(C.IYILESTIR.map((x) => x.id), ['kisa', 'baska', 'yanlis']);
});

test('karşılama kartları: 3–4 kart, sayılar günün durumundan, kayıt modunda kalori yok, her açılışta karışık', () => {
  const s = kur();
  const simdi = new Date('2026-12-11T19:30:00');
  const d = M.gunOzeti(s, simdi);
  const oneriler = M.karsilamaVerisi(s, { simdi }).oneriler;
  const k = C.karsilamaKartlari(d, { oneriler, rnd: tohum(3) });
  assert.ok(k.length >= 3 && k.length <= 4, `${k.length} kart`);
  assert.equal(new Set(k.map((x) => x.soru)).size, k.length, 'aynı soru iki kez yok');
  const kalan = k.find((x) => x.id === 'kalan');
  if (kalan) assert.equal(kalan.deger, Math.round(d.kalan));
  const su = C.karsilamaKartlari(d, { oneriler, rnd: () => 0 }).concat(C.karsilamaKartlari(d, { oneriler, rnd: () => 0.99 })).find((x) => x.id === 'su');
  if (su) { assert.equal(su.deger, d.suKalanBardak); assert.ok(su.dolu <= su.toplam); }
  // Farklı rastgele → farklı sıra (en az bir kez)
  const sira = new Set(Array.from({ length: 12 }, (_, i) => C.karsilamaKartlari(d, { oneriler, rnd: tohum(i + 1) }).map((x) => x.id).join()));
  assert.ok(sira.size > 1);
  // Kayıt modu (ör. hamilelik): kalori sayısı yok
  const dk = { ...d, kayit: true };
  for (let i = 0; i < 10; i++) assert.ok(!C.karsilamaKartlari(dk, { oneriler, rnd: tohum(i + 2) }).some((x) => x.id === 'kalan' || x.id === 'aksam'));
  // Sabah, kahvaltı yazılmadıysa kahvaltı kartı öne çıkanlardan
  const sabah = { ...M.gunOzeti(s, new Date('2026-12-11T08:00:00')), ogunler: [{ id: 'kahvalti', n: 0 }], yazilan: 0, saat: 8 };
  assert.ok(C.karsilamaKartlari(sabah, { oneriler: [], rnd: () => 0 }).slice(0, 1).some((x) => x.id === 'kahvalti' || x.id === 'su'));
  // Motor her kartın sorusunu anlar
  for (const x of C.karsilamaKartlari(d, { oneriler, rnd: () => 0.5 })) {
    const c = M.cevapla(x.soru, s, {}, { simdi });
    assert.ok(!['bilinmeyen', 'belirsiz'].includes(c.niyet), `${x.soru} → ${c.niyet}`);
  }
});

test('ses: tanıma yoksa mikrofon, Türkçe yerel ses yoksa sesli oku görünmez; tercih s.mebra.sesli', () => {
  const dugme = () => ({ hidden: false });
  const mik = dugme(), okuD = dugme();
  assert.deepEqual(C.sesDugmeleri({ mik, oku: okuD }, { dinle: C.sesDurumu({ kaynak: null, w: {} }).dinle, ses: null }), { mik: false, oku: false });
  assert.equal(mik.hidden, true);
  assert.equal(okuD.hidden, true);
  C.sesDugmeleri({ mik, oku: okuD }, { dinle: C.sesDurumu({ kaynak: 'web' }).dinle, ses: { lang: 'tr-TR' } });
  assert.equal(mik.hidden, false);
  assert.equal(okuD.hidden, false);
  assert.equal(C.sesDurumu({ w: {} }).oku, false);
  assert.equal(C.sesDurumu({ w: { speechSynthesis: {}, SpeechSynthesisUtterance: class {} } }).oku, true);
  // İnternet isteyen ses (localService: false) seçilmez; Türkçe yoksa null
  const sesler = [{ lang: 'en-US', localService: true }, { lang: 'tr-TR', localService: false, name: 'ag' }, { lang: 'tr_TR', localService: true, name: 'cihaz' }];
  assert.equal(C.trSesi(sesler).name, 'cihaz');
  assert.equal(C.trSesi(sesler.slice(0, 2)), null);
  assert.equal(C.trSesi([]), null);
  // ses.js'in kaynağı: tarayıcıda Web Speech yoksa null (mikrofon gizli)
  const kaynak = oku('js/mebraEkran.js');
  assert.match(kaynak, /sesDugmeleri\(\{ mik \}, \{ dinle: sesDurumu\(\{ kaynak: sesKaynagi\(\) \}\)\.dinle \}\)/);
  assert.match(kaynak, /data-mb-mik hidden/, 'mikrofon gizli başlar');
  // Tercih saklama
  const s = kur();
  assert.equal(C.sesliAcik(s), false);
  store.guncelle((x) => C.tercihYaz(x, 'sesli', true));
  assert.equal(C.sesliAcik(store.get()), true);
  assert.equal(JSON.parse(store.disaAktar()).veri.mebra.sesli, true, 'yedeğe girer');
  store.guncelle((x) => C.tercihYaz(x, 'sesli', false));
  assert.equal(C.sesliAcik(store.get()), false);
});

test('kurallar: yeni modüller sw.js önbelleğinde; satır içi stil yok; CSS 118 bloğunda', () => {
  const sw = oku('sw.js');
  for (const f of ['mebraCanli.js', 'mebraEtkilesim.js']) assert.ok(sw.includes(`./js/${f}`), f);
  for (const f of ['js/mebraCanli.js', 'js/mebraEtkilesim.js', 'js/mebraEkran.js']) assert.doesNotMatch(oku(f), /style="/, f);
  const css = oku('css/app.css');
  const i = css.indexOf('/* ==== 118/ekran ==== */');
  assert.ok(i > 0);
  for (const sec of ['.mb-mik', '.mb-menu', '.mb-asagi', '.mb-ara', '.mb-kk', '.mb-hayalet', '.mb-iyilestir']) assert.ok(css.indexOf(sec, i) > i, sec);
  // Asistanın adı düz yazılmaz (ASISTAN_ADI)
  for (const f of ['js/mebraCanli.js', 'js/mebraEtkilesim.js']) assert.doesNotMatch(oku(f).replace(/^\/\/.*$/gm, ''), /Mebran?\b/, f);
});
