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

// ---------- Geliş biçimleri (js/mebraGelis.js) ----------
const G = await import('../js/mebraGelis.js');
const { tohumlu } = await import('../js/mebraHareket.js');
const YER = { // 412 ve 360 px telefonda gerçek ölçüler: balon kartın üstünde / altında
  'sol sütun 412': { a: { x: 338, y: 763, s: 1 }, b: { x: 7, y: 416, s: 46 / 56 }, W: 412, H: 915, kart: { l: 16, t: 479, r: 200, b: 666 }, sayi: { l: 31, t: 542, r: 185, b: 573 }, yon: 'ust' },
  'üstteki kart 412': { a: { x: 338, y: 763, s: 1 }, b: { x: 7, y: 278, s: 46 / 56 }, W: 412, H: 915, kart: { l: 16, t: 84, r: 200, b: 271 }, sayi: { l: 31, t: 147, r: 185, b: 178 }, yon: 'alt' },
  'üstteki kart 360': { a: { x: 286, y: 588, s: 1 }, b: { x: 7, y: 278, s: 46 / 56 }, W: 360, H: 740, kart: { l: 16, t: 84, r: 174, b: 271 }, sayi: { l: 31, t: 147, r: 159, b: 178 }, yon: 'alt' },
};
const evreler = (p) => p.perde || [p];

test('geliş: yedi biçim, üç dönüş; süre sınırları; hedefte biter, ekrandan taşmaz, küre bozulmaz', () => {
  assert.equal(Object.keys(G.GELISLER).length, 7);
  assert.deepEqual(Object.keys(G.GELISLER), Object.keys(G.GELIS_AD));
  assert.ok(Object.keys(G.DONUSLER).length >= 3);
  for (const [yer, o] of Object.entries(YER)) {
    const l = G.planlar(o), geri = { ...o, a: o.b, b: o.a }, d = G.planlar(geri, G.DONUSLER, A.yayKareleri(o.b, o.a));
    assert.deepEqual(Object.keys(l), Object.keys(G.GELISLER), yer);
    assert.deepEqual(Object.keys(d), Object.keys(G.DONUSLER), yer);
    for (const [p, hedef, enCok] of [...Object.values(l).map((p) => [p, o.b, 950]), ...Object.values(d).map((p) => [p, o.a, 599])]) {
      const ad = `${yer} / ${p.ad}`;
      assert.ok(p.ms <= enCok && p.ms >= 400, `${ad}: ${p.ms} ms`);
      assert.ok((p.balon ?? G.BALON_AN) >= 0.8 && (p.balon ?? G.BALON_AN) < 0.95, ad);
      assert.equal(evreler(p).reduce((t, e) => t + e.ms, 0), p.ms, ad);
      const son = evreler(p).at(-1).yol.at(-1);
      assert.deepEqual([son.x, son.y, son.s, son.o], [hedef.x, hedef.y, hedef.s, 1], ad);
      for (const e of evreler(p)) {
        e.yol.forEach((k, i) => { assert.ok([k.x, k.y, k.s, k.o].every(Number.isFinite) && k.s > 0 && k.o > (e.yol[i - 1]?.o ?? 0), ad); assert.ok(k.x + 28 - 28 * k.s >= 0 && k.x + 28 + 28 * k.s <= o.W && k.y + 28 - 28 * k.s >= 0 && k.y + 28 + 28 * k.s <= o.H, ad); });
        for (const g of e.govde || []) assert.ok(Math.max((g.sx ?? 1) / (g.sy ?? 1), (g.sy ?? 1) / (g.sx ?? 1)) <= 1.085, `${ad}: ezilme`);
        // Ani sıçrama yok: topun hızı kareden kareye yumuşak değişir (belirme, yer değiştirirken görünmez)
        const v = e.yol.slice(1).map((k, i) => (k.op === 0 || e.yol[i].op === 0 ? 0 : Math.hypot(k.x - e.yol[i].x, k.y - e.yol[i].y)));
        assert.ok(Math.max(...v.slice(1).map((x, i) => Math.abs(x - v[i]))) < 9, `${ad}: hız sıçraması`);
      }
      if (!p.perde) assert.ok(G.sayiOrt(o, p) <= G.SAYI_ORT, `${ad}: sayının üstünde`);
    }
    // Tam tur: yuvarlanmanın sonunda yüz dimdik, geri sarmaz
    const r = l.yuvarlan.govde.map((g) => g.r); assert.ok(Math.abs(Math.abs(r.at(-1)) - 360) < 1e-6);
    assert.ok(r.slice(1).every((x, i) => Math.abs(x) >= Math.abs(r[i]) - 1e-9 && Math.abs(x - r[i]) < 20), yer);
  }
});

test('geliş: yer elverişsizse o biçim elenir, en az biri hep kalır', () => {
  const o = YER['sol sütun 412'], ad = (x) => Object.keys(G.planlar({ ...o, ...x }));
  const tavan = ad({ b: { ...o.b, y: 16 }, kart: { l: 16, t: 79, r: 200, b: 300 }, sayi: null });
  assert.ok(!tavan.includes('suzul') && !tavan.includes('zipla') && !tavan.includes('kenar'), tavan.join());
  assert.ok(!ad({ kart: { ...o.kart, b: 800 } }).includes('kenar')); // kart köşenin hizasına iniyor: altından girilemez
  assert.ok(!ad({ b: { ...o.b, x: 330 } }).includes('yuvarlan')); // yuvarlanacak yer yok
  for (const b of [{ x: 7, y: 416 }, { x: 300, y: 740 }, { x: 338, y: 700 }, { x: 7, y: 10 }]) assert.ok(ad({ b: { ...b, s: 46 / 56 } }).length >= 1, JSON.stringify(b));
});

test('geliş seçici: saf; aynısı art arda gelmez, son üçü tekrar etmez, hepsi görülür', () => {
  const hepsi = Object.keys(G.GELISLER), rnd = tohumlu(7), sayim = {};
  assert.equal(G.gelisSec(hepsi, [], () => 0), hepsi[0]);
  assert.equal(G.gelisSec(hepsi, [], () => 0.999999), hepsi.at(-1));
  let son = [];
  for (let i = 0; i < 2000; i++) { const ad = G.gelisSec(hepsi, son, rnd); assert.ok(!son.slice(0, 3).includes(ad)); son = [ad, ...son]; sayim[ad] = (sayim[ad] || 0) + 1; }
  for (const ad of hepsi) assert.ok(sayim[ad] > 200, `${ad}: ${sayim[ad]}`);
  // Seçenek azsa en eskisi geri döner, aynısı yine art arda gelmez; tek seçenek varsa o gelir
  assert.equal(G.gelisSec(['yay', 'belir'], ['yay', 'belir', 'yay'], rnd), 'belir');
  assert.equal(G.gelisSec(['yay'], ['yay'], rnd), 'yay');
  assert.equal(G.gelisSec([], [], rnd), null);
  // Kurucu geçmişi kendi tutar
  let once = null;
  for (let i = 0; i < 40; i++) { const p = G.gelisKur(YER['sol sütun 412'], rnd); assert.notEqual(p.ad, once); once = p.ad; }
});

test('ipucu balonu kalktı: kendiliğinden konuşma yok; eski ayar anahtarı veride sorun çıkarmaz', () => {
  for (const f of ['js/mebraTop.js', 'js/mebraEkran.js', 'js/mebraTur.js', 'css/app.css']) assert.doesNotMatch(oku(f), /ipucuGoster|ipucuGizle|mb-ipucu/, f);
  assert.equal(M.ipuclari, undefined);
  kur((v) => { v.mebra = { ...(v.mebra || {}), ipucuKapali: true, ipucu: { gun: BUGUN, n: 2, son: 1 } }; });
  assert.equal(store.get().mebra.ipucuKapali, true);
  assert.ok(KONULAR.su.metin(store.get(), BUGUN).length);
  // Modüller çevrimdışı listesinde ve app.js açılışta tek dinleyiciyi kurar
  for (const f of ['mebraAnlat.js', 'mebraAnlatKonu.js', 'mebraGelis.js']) assert.ok(oku('sw.js').includes(`'./js/${f}'`), f);
  assert.match(oku('js/app.js'), /import\('\.\/mebraAnlat\.js'\)\.then\(\(m\) => m\.anlatKur\(\)\)/);
});
