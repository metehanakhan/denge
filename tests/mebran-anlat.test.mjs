// "Mebran anlatsın" (js/mebraAnlat.js, js/mebraAnlatKonu.js; docs/tasarim/MEBRAN_ANLAT.md): konu metinleri dolu, boş,
// ilk hafta ve kayıt modunda; dil kuralları; her konunun sorusu asistanca tanınır; balonun yeri; ipucu balonu yok.
// Tarayıcıda uçtan uca: node tools/mebran-anlat-cekim.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], documentElement: { classList: { toggle() {} } }, body: {} };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const { demoVeri } = await import('../js/demo.js');
const A = await import('../js/mebraAnlat.js');
const { KONULAR } = await import('../js/mebraAnlatKonu.js');
const M = await import('../js/mebra.js');
const Calc = await import('../js/calc.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const BUGUN = anahtar();
const IDLER = Object.keys(A.BASLIK);
const HAMILE = { hamile: true };

function kur(degistir) {
  const v = demoVeri();
  degistir?.(v);
  store.iceAktar(JSON.stringify(v));
}
const bosalt = (v) => { v.gunler = {}; v.tarti = []; v.olcum = []; v.saglikVeri = { tansiyon: [], nabiz: [], uyku: [], tahlil: [], form: [] }; v.rozetler = {}; v.antrenman = { ...(v.antrenman || {}), gecmis: [] }; v.kontroller = []; v.profil.baslangicTarih = BUGUN; delete v.profil.sonTdee; v.program = { ...(v.program || {}), aktif: false }; };
const kayitYap = (v) => { v.profil.cinsiyet = 'k'; v.profil.saglik = { ...HAMILE }; };
const HALLER = {
  dolu: () => kur(),
  bos: () => kur(bosalt),
  'ilk hafta': () => kur((v) => { v.program = { ...(v.program || {}), aktif: true, baslangic: gunEkle(BUGUN, -2) }; v.tarti = v.tarti.slice(-3); }),
  'fazla gün': () => kur((v) => { v.gunler[BUGUN].ogun.ogle.push({ ad: 'Deneme', k: 2400, p: 40, c: 200, f: 100 }); v.gunler[gunEkle(BUGUN, -1)].ogun.ogle.push({ ad: 'Deneme', k: 3400, p: 40, c: 200, f: 100 }); v.gunler[BUGUN].su = 4000; v.gunler[BUGUN].adim = 14000; }),
  'az gün': () => kur((v) => { v.gunler[gunEkle(BUGUN, -1)].ogun = { kahvalti: [{ ad: 'Deneme', k: 300, p: 10, c: 40, f: 10 }], ogle: [], aksam: [], ara: [] }; v.gunler[BUGUN].adim = 900; }),
  'şeker, böbrek, kalp': () => kur((v) => { v.profil.saglik = { bobrek: true, kalp: true, insulin: true, tansiyon: true }; v.saglikVeri.tansiyon.push({ t: BUGUN, zaman: '08:00', buyuk: 184, kucuk: 112 }); }),
  'zayıf sınırda': () => kur((v) => { v.profil.kilo = 60; v.profil.boy = 181; v.profil.hedefKilo = 58; }),
  '17 yaş': () => kur((v) => { v.profil.yas = 17; }),
  'kayıt modu, dolu': () => kur(kayitYap),
  'kayıt modu, boş': () => kur((v) => { bosalt(v); kayitYap(v); }),
};
const hepsi = function* () {
  for (const [hal, f] of Object.entries(HALLER)) {
    f();
    for (const id of IDLER) for (const gun of [BUGUN, gunEkle(BUGUN, -1)]) yield { hal, id, gun, l: KONULAR[id].metin(store.get(), BUGUN, gun), soru: KONULAR[id].soru(store.get(), BUGUN, gun) };
  }
};

test('konular: istenen bütün kimlikler var; başlık, metin ve soru tam', () => {
  for (const id of ['kalan-kalori', 'protein', 'su', 'adim', 'kilo', 'haftalik-ortalama', 'hedef-tarihi', 'enerji-dengesi', 'tabak', 'bel', 'seri', 'rozet', 'uyku', 'tansiyon', 'hafta']) assert.ok(A.anlatVar(id), id);
  assert.deepEqual(Object.keys(KONULAR), IDLER);
  assert.ok(!A.anlatVar('yok') && !A.anlatVar('toString'));
});

test('metinler: her hâlde bir ila üç kısa cümle, bozuk değer yok', () => {
  for (const { hal, id, l } of hepsi()) {
    const ad = `${hal} / ${id}: ${l.join(' ')}`;
    assert.ok(l.length >= 1 && l.length <= 3, ad);
    for (const c of l) {
      assert.match(c, /^[\p{Lu}\d%].*[.]$/u, ad);
      assert.ok(c.split(/\s+/).length <= 18, ad);
      assert.doesNotMatch(c, /undefined|NaN|null|Infinity|\[object/, ad);
    }
    assert.ok(l.join(' ').length <= 230, `${ad} (${l.join(' ').length})`);
  }
});

test('metinler: yasak söz, uzun tire, emoji, tırnaktan sonra ek yok; kilo tek ondalıkla', () => {
  for (const { hal, id, l } of hepsi()) {
    const m = l.join(' '), ad = `${hal} / ${id}: ${m}`;
    assert.doesNotMatch(m, /(?<!\p{L})(aştın|aştı|başarısız|kötü(?!mser)|ceza|yasak)/iu, ad);
    assert.doesNotMatch(m, /[—–·]|\p{Extended_Pictographic}/u, ad);
    assert.doesNotMatch(m, /['’"”]\p{Ll}/u, ad);
    if (id !== 'rozet') for (const x of m.matchAll(/([\d.,]+) kg/g)) assert.match(x[1], /^\d+,\d$/, ad);
  }
});

test('kayıt modu (hamilelik, emzirme): kilo verme, hedef kilo, kalori hedefi ve açık dili yok', () => {
  for (const { hal, id, l } of hepsi()) {
    if (!hal.startsWith('kayıt modu')) continue;
    const m = l.join(' '), ad = `${hal} / ${id}: ${m}`;
    assert.doesNotMatch(m, /hedef kilo|kilo ver|indi\b|aşağıda|inceldi|zayıfla|açık var|kcal kaldı|kcal yerin|varış/i, ad);
    assert.doesNotMatch(m, /hedef[^.]*kcal|kcal[^.]*hedef/i, ad);
    if (id === 'rozet') assert.doesNotMatch(m, /kg|kilo|bel\b|beden/i, ad);
  }
});

test('kalori tabanı: tabanın altında kalan günde az yemek övülmez, 18 yaş altı ve zayıfta varış tarihi yok', () => {
  HALLER['az gün']();
  const m = KONULAR['enerji-dengesi'].metin(store.get(), BUGUN).join(' ');
  assert.match(m, /1\.500 kcal altında/); assert.match(m, /öğün atlama/);
  HALLER.dolu(); // demo: dünkü açık planın epey üstünde
  assert.match(KONULAR['enerji-dengesi'].metin(store.get(), BUGUN).join(' '), /açık var\. (Planından büyük|Tek güne)/);
  for (const h of ['zayıf sınırda', '17 yaş']) { HALLER[h](); assert.match(KONULAR['hedef-tarihi'].metin(store.get(), BUGUN).join(' '), /tarih vermiyorum/, h); }
});

test('tansiyon: yalnız ne gösterdiği; değer yorumlanmaz, uyarı varsa karta yönlendirir', () => {
  for (const { hal, id, l } of hepsi()) if (id === 'tansiyon') assert.doesNotMatch(l.join(' '), /yüksek|düşük|normal|optimal|evre|iyi\b/i, hal);
  HALLER['şeker, böbrek, kalp']();
  assert.match(KONULAR.tansiyon.metin(store.get(), BUGUN).join(' '), /uyarıyı mutlaka oku/);
});

test('sayılar kartla aynı kaynaktan: kalan kalori, protein, su, adım', () => {
  HALLER.dolu();
  const s = store.get(), t = Calc.gunToplam(BUGUN), f = (n) => Math.round(n).toLocaleString('tr-TR');
  assert.ok(KONULAR['kalan-kalori'].metin(s, BUGUN).join(' ').includes(`${f(Calc.gunHedefi(BUGUN) - Math.round(t.k))} kcal yerin`));
  assert.ok(KONULAR.protein.metin(s, BUGUN).join(' ').includes(`${f(Calc.plan().protein)} g`));
  assert.ok(KONULAR.adim.metin(s, BUGUN).join(' ').includes(f(Calc.adimHedefi(BUGUN).hedef)));
  assert.ok(KONULAR.seri.metin(s, BUGUN)[0].startsWith(`${Calc.seriDurumu().gun} gündür`));
});

test('"Devamını sor": her konu bir soru verir ve asistan onu tanır', () => {
  const gorulen = new Set();
  for (const { hal, id, soru } of hepsi()) {
    assert.ok(typeof soru === 'string' && soru.length > 5 && soru.length <= 60, `${hal} / ${id}`);
    if (gorulen.has(soru)) continue;
    gorulen.add(soru);
    const c = M.cevapla(soru, store.get(), {});
    assert.ok(!['bilinmeyen', 'belirsiz'].includes(c.niyet) && c.metin.length > 20, `${soru} → ${c.niyet}`);
  }
});

test('düğme: 44 px dokunma alanı, 24 px yüz, erişilebilir ad ve data-anlat; bilinmeyen konuda boş', () => {
  const h = A.anlatDugmesi('su');
  assert.match(h, /^<button type="button" class="mb-anlat-d" data-anlat="su" aria-expanded="false" aria-label="Mebran anlatsın: Su">/);
  assert.equal(A.anlatDugmesi('yok'), '');
  const css = oku('css/app.css');
  assert.match(css, /\.mb-anlat-d \{[^}]*width: var\(--dokun\); height: var\(--dokun\)/);
  assert.match(css, /\.mb-anlat-d \.mbr-kure \{ --boy: 24px/);
});

test('balonun yeri: altta, sığmazsa üstte; en küçük kaydırma; uzun kartta ekranın içinde', () => {
  const y = (o) => A.yerSec({ ust: 80, alt: 800, boy: 160, enAz: -500, enCok: 500, ...o });
  assert.deepEqual(y({ kartUst: 200, kartAlt: 400 }), { yon: 'alt', kay: 0, y: 410 });
  assert.deepEqual(y({ kartUst: 500, kartAlt: 700 }), { yon: 'ust', kay: 0, y: 330 });
  const k = y({ kartUst: 700, kartAlt: 900 }); // ekranın altında: 100 px kayar, balon üstte
  assert.deepEqual(k, { yon: 'ust', kay: 100, y: 430 });
  const u = y({ kartUst: 300, kartAlt: 1000 });
  assert.ok(u.sigmadi && u.y >= 80 && u.y + 160 <= 800);
  // Sayfa sonunda kaydırılamıyorsa üstte
  assert.equal(A.yerSec({ ust: 80, alt: 800, boy: 160, kartUst: 500, kartAlt: 790, enAz: -500, enCok: 0 }).yon, 'ust');
});

test('topun yolu: tek yay, hedefte biter, hız sıçramaz; süre 500–700 ms', () => {
  const a = { x: 338, y: 763, s: 1 }, b = { x: 7, y: 420, s: 0.82 };
  for (const [p, q] of [[a, b], [b, a], [a, { ...a, y: 700 }]]) {
    const l = A.yayKareleri(p, q);
    assert.deepEqual([l.at(-1).x, l.at(-1).y, l.at(-1).s, l.at(-1).o].map((x) => +x.toFixed(6)), [q.x, q.y, q.s, 1]);
    const v = [p, ...l].slice(1).map((k, i) => Math.hypot(k.x - [p, ...l][i].x, k.y - [p, ...l][i].y));
    const uzun = v.reduce((t, x) => t + x, 0);
    assert.ok(Math.max(...v.slice(1).map((x, i) => Math.abs(x - v[i]))) < uzun * 0.03 + 1, 'hız sıçraması');
    assert.ok(l.every((k) => k.y >= 0));
    const ms = A.yolSuresi(p, q); assert.ok(ms >= 500 && ms <= 700, String(ms));
  }
});

test('ipucu balonu kalktı: kendiliğinden konuşma yok; eski ayar anahtarı veride sorun çıkarmaz', () => {
  for (const f of ['js/mebraTop.js', 'js/mebraEkran.js', 'js/mebraTur.js', 'css/app.css']) assert.doesNotMatch(oku(f), /ipucuGoster|ipucuGizle|mb-ipucu/, f);
  assert.equal(M.ipuclari, undefined);
  kur((v) => { v.mebra = { ...(v.mebra || {}), ipucuKapali: true, ipucu: { gun: BUGUN, n: 2, son: 1 } }; });
  assert.equal(store.get().mebra.ipucuKapali, true);
  assert.ok(KONULAR.su.metin(store.get(), BUGUN).length);
  // Modüller çevrimdışı listesinde ve app.js açılışta tek dinleyiciyi kurar
  for (const f of ['mebraAnlat.js', 'mebraAnlatKonu.js']) assert.ok(oku('sw.js').includes(`'./js/${f}'`), f);
  assert.match(oku('js/app.js'), /import\('\.\/mebraAnlat\.js'\)\.then\(\(m\) => m\.anlatKur\(\)\)/);
});
