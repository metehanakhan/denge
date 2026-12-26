// Mebra 1.17 yemek ve bilgi maddeleri (docs/tasarim/MEBRA.md §5): dışarıda yemek modu, "Neden?" gerekçesi, mini dersler.
// Uçtan uca konuşma (M.cevapla) ile: niyet, kart tipi, sayıların foods.js'ten gelmesi, kendiliğinden kayıt olmaması,
// kayıt modunda (hamilelik / emzirme) kilo verme dili olmaması. Profil yalnız tools/profiller.mjs'teki yapay "demo".
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gun } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const Ds = await import('../js/mebraDisarida.js');
const { FOODS } = await import('../js/foods.js');
const { gunToplam } = await import('../js/calc.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const SIMDI = new Date('2026-12-07T14:00:00');
const SAAT = { simdi: SIMDI };

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = () => store.get();
// Konuşma: her soru bir önceki cevabın bağlamıyla; ek: karttan gelen bağlam (ör. seçime dokunma)
function konus(sorular, b0 = {}) {
  let b = b0;
  return sorular.map((q) => {
    const [metin, ek] = Array.isArray(q) ? q : [q, null];
    const c = M.cevapla(metin, s(), { ...b, ...(ek || {}) }, SAAT);
    b = c.baglam;
    return c;
  });
}
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};
const metinSayilari = (m) => (String(m).replace(/ /g, ' ').match(/\d[\d.]*/g) || []).map((x) => Number(x.replace(/\./g, '')));

// ---------- 1. Dışarıda yemek ----------
// Bağımsız hesap: tanımdaki kalemler foods.js'ten (porsiyon gramı × çarpan)
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
function elleHesap(tanim) {
  let k = 0;
  for (const [id, re, carpan = 1] of tanim.kalemler) {
    const b = besinBy.get(id);
    const g = Math.round(b.por.find(([a]) => re.test(a))[1] * carpan);
    k += Math.round((b.k * g) / 100);
  }
  return k;
}

test('dışarıda: mekân cümleleri doğru mekâna gider; kalori ve tarif soruları gitmez', () => {
  const ornek = [
    ['Kebapçıdayım, ne yesem?', 'kebapci'], ['kebapcidayim', 'kebapci'], ['Ocakbaşına geldik', 'kebapci'],
    ['Pidecideyim', 'pideci'], ['Lahmacuncuya geldik ne yiyelim', 'pideci'],
    ['Lokantadayım', 'esnaf'], ['Esnaf lokantasındayım ne yesem', 'esnaf'],
    ['Fast food yiyeceğim', 'fastfood'], ['Burgercideyim', 'fastfood'],
    ['Balıkçıdayım', 'balikci'], ['Kafedeyim', 'kafe'], ['Pastanedeyim ne yesem', 'kafe'],
    ['Dönercideyim', 'donerci'], ['Dürümcüdeyim', 'donerci'],
  ];
  for (const [q, mekan] of ornek) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'disarida', q);
    assert.equal(c.w?.tip, 'disarida', q);
    assert.equal(c.w.mekan, mekan, q);
    assert.ok(c.w.secimler.length >= 3 && c.w.secimler.length <= 4, q);
  }
  for (const q of ['Adana kebap kaç kalori?', 'Lahmacun kaç kalori', 'kebap tarifi', 'Dışarıda yürüdüm', 'Salata öner', 'Lahmacun']) assert.notEqual(konus([q])[0].niyet, 'disarida', q);
});

test('dışarıda: mekân söylenmezse çiplerle sorar (7 mekân); çip ya da tek kelime cevap seçimleri getirir', () => {
  for (const q of ['Dışarıdayım', 'Restorandayım', 'Akşam dışarıda yiyeceğim', 'Yemeğe çıktık']) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'disarida', q);
    assert.equal(c.w, null, q);
    assert.equal(c.ciplar.length, Ds.MEKAN_SIRASI.length, q);
    assert.equal(c.baglam.bekleyen, 'disarida');
  }
  const [, cip] = konus(['Dışarıdayım', 'Pideci ya da lahmacun']);
  assert.equal(cip.w.mekan, 'pideci');
  const [, tek] = konus(['Dışarıdayım', 'balık']);
  assert.equal(tek.niyet, 'disarida');
  assert.equal(tek.w.mekan, 'balikci');
  // Soru bekleyen yoksa "balık" mekân sayılmaz
  assert.notEqual(konus(['balık'])[0].niyet, 'disarida');
});

test('dışarıda: kaloriler ve protein foods.js\'ten hesaplanır; kart sırası en hafiften; metindeki sayılar veriden', () => {
  for (const mekan of Ds.MEKAN_SIRASI) {
    const r = Ds.disaridaOner(mekan);
    assert.ok(r.secimler.length >= 3 && r.secimler.length <= 4, mekan);
    for (const x of r.secimler) {
      const tanim = Ds.MEKANLAR[mekan].secimler[x.i];
      assert.equal(x.k, elleHesap(tanim), `${mekan} ${x.ad}`);
      assert.equal(x.k, x.kalemler.reduce((t, a) => t + a.k, 0));
      assert.ok(x.ipucu && !/\d/.test(x.ipucu), `ipucunda sayı yok: ${x.ipucu}`);
      assert.ok(!/\d/.test(x.ad), `adda sayı yok: ${x.ad}`);
    }
    for (let i = 1; i < r.secimler.length; i++) assert.ok(r.secimler[i - 1].k <= r.secimler[i].k, `${mekan} sırası`);
  }
  const [c] = konus(['Kebapçıdayım, ne yesem?']);
  const d = M.gunOzeti(s(), SIMDI);
  const kalan = Math.round(d.kalan);
  assert.equal(c.w.kalan, kalan);
  for (const n of metinSayilari(c.metin)) assert.ok(n === kalan || c.w.secimler.some((x) => x.k === n) || n <= 4, `uydurma sayı ${n}: ${c.metin}`);
});

test('dışarıda: kalan kaloriye göre "sığar / biraz aşar / fazla gelir"', () => {
  assert.equal(Ds.secimDurumu(400, 500), 'sigar');
  assert.equal(Ds.secimDurumu(500, 500), 'sigar');
  assert.equal(Ds.secimDurumu(500 + Ds.BIRAZ_ASAR, 500), 'biraz');
  assert.equal(Ds.secimDurumu(501 + Ds.BIRAZ_ASAR, 500), 'fazla');
  assert.equal(Ds.secimDurumu(500, null), null);
  // Bugüne bir öğün eklenince kalan azalır; durumlar kalana göre değişir
  const a = anahtar(SIMDI);
  store.guncelle(() => { gun(a).ogun.ara.push({ id: 'test-dis', ad: 'Deneme', k: 550, p: 0, c: 0, f: 0, l: 0, s: 0 }); });
  try {
    const [c] = konus(['Dönercideyim']);
    const kalan = Math.round(M.gunOzeti(s(), SIMDI).kalan);
    assert.equal(c.w.kalan, kalan);
    for (const x of c.w.secimler) assert.equal(x.durum, Ds.secimDurumu(x.k, kalan), x.ad);
    assert.ok(c.w.secimler.some((x) => x.durum !== 'sigar'), 'bir seçim aşmalı');
    // Demo verisi bugüne göre üretilir; o gün sayı dolmuşsa "Bugünkü sayın doldu" cümlesi gelir (o da doğru davranış)
    assert.match(c.metin, kalan > 0 ? /sığar|aşar|fazla gelir/ : /doldu/);
  } finally {
    store.guncelle(() => { const g = gun(a); g.ogun.ara = g.ogun.ara.filter((e) => e.id !== 'test-dis'); });
  }
});

test('dışarıda: seçime dokununca onay kartı (yazKayit) gelir; kendiliğinden kaydetmez', () => {
  const a = anahtar(SIMDI);
  const once = gunToplam(a).k;
  const [c] = konus(['Balıkçıdayım']);
  const secim = c.w.secimler[1];
  const [, onay] = konus(['Balıkçıdayım', [secim.ad, { disaridaSec: { m: c.w.mekan, i: secim.i } }]]);
  assert.equal(onay.niyet, 'disaridaSecim');
  assert.equal(onay.w.tip, 'yazKayit');
  assert.equal(onay.w.kalemler.reduce((t, x) => t + x.k, 0), secim.k);
  for (const k of onay.w.kalemler) assert.ok(besinBy.has(k.fid) && k.g > 0 && k.por, JSON.stringify(k));
  assert.equal(onay.kayit, null);
  assert.equal(gunToplam(a).k, once, 'kendiliğinden yazılmadı');
  // Karttan gelen seçim bağlama yazılmaz (bir sonraki soru normal akar)
  assert.equal(onay.baglam.disaridaSec, undefined);
});

test('dışarıda: kayıt modunda (hamilelik) kalan, aşma ve kilo dili yok', () => {
  kayitModundaIken(() => {
    for (const q of ['Kebapçıdayım', 'Fast food yiyeceğim', 'Dışarıdayım', 'Kafedeyim']) {
      const [c] = konus([q]);
      assert.equal(c.niyet, 'disarida', q);
      assert.deepEqual(tara([c.metin, ...c.adimlar, ...c.ciplar].join('\n')), [], `${q}: ${c.metin}`);
      if (c.w) { assert.equal(c.w.kalan, null); assert.ok(c.w.secimler.every((x) => x.durum == null)); }
    }
  });
});

// ---------- 2. "Neden?" gerekçesi ----------
const ONERILER = [
  ['Akşama ne yesem?', 'tarifOner', 'tarif'], ['Yarının menüsü', 'yarinMenu', 'menu'], ['Bugün ne yapayım?', 'bugunNe', 'bugun'],
  ['Kaç kalorim kaldı?', 'kalanKalori', 'kalan'], ['Kebapçıdayım', 'disarida', 'disarida'],
];

test('neden: öneri veren cevaplar gerekçe kaydı bırakır; selam, kavram, dünkü kalan ve kayıt modu kalanı bırakmaz', () => {
  for (const [q, niyet, tur] of ONERILER) {
    const [c] = konus([q]);
    assert.equal(c.niyet, niyet, q);
    assert.equal(c.neden?.tur, tur, q);
    assert.deepEqual(M.asistanMesaji(c).neden, c.neden, `${q}: mesajla saklanır (Neden? çipi buna bakar)`);
    assert.ok(M.nedenCumleleri(c.neden).length >= 2, q);
  }
  for (const q of ['Merhaba', 'Kalori açığı ne?', 'Dün kaç kalori yedim?', 'Dışarıdayım', 'Suyum ne durumda?']) {
    const [c] = konus([q]);
    assert.equal(c.neden, null, q);
    assert.equal(M.asistanMesaji(c).neden, undefined, `${q}: çip çıkmaz`);
  }
  kayitModundaIken(() => assert.equal(konus(['Kaç kalorim kaldı?'])[0].neden, null));
});

test('neden: "neden?" yazınca ya da çipe dokununca son önerinin gerekçesi; sayılar gerekçe kaydından', () => {
  const sayilar = (o) => new Set(JSON.stringify(o).match(/\d+(\.\d+)?/g).map(Number));
  for (const [q] of ONERILER) {
    const [c, n] = konus([q, 'Neden?']);
    assert.equal(n.niyet, 'nedenOneri', q);
    const kayit = sayilar(c.neden);
    // Kayıttan türeyen sayılar: fark (TDEE − hedef) ve 100 kcal başına protein
    const turev = new Set();
    if (c.neden.tdee) turev.add(c.neden.tdee - c.neden.plHedef);
    const liste = [...(c.neden.tarifler || []), ...(c.neden.secimler || [])];
    for (const x of liste) turev.add(Math.round((x.p / Math.max(1, x.kcal ?? x.k)) * 100));
    // Sayaçlar: gösterilen öneri sayısı ve kalana sığanların sayısı
    turev.add(liste.length).add(liste.filter((x) => (x.kcal ?? x.k) <= c.neden.kalan).length);
    for (const sayi of metinSayilari(n.metin)) {
      assert.ok(kayit.has(sayi) || [...kayit].some((x) => Math.round(x) === sayi) /* 150,16 kcal ekranda 150 */ || kayit.has(sayi / 100) /* saat: 11.00 */ || turev.has(sayi) || [7, 9, 10, 21, 60, 100].includes(sayi), `${q}: gerekçede kayıtta olmayan sayı ${sayi}: ${n.metin}`);
    }
    // Çip yolu: bağlamda başka şey olsa da karttaki kayıt kullanılır
    const [, cip] = konus(['Merhaba', ['Neden?', { nedenZorla: c.neden }]]);
    assert.equal(cip.niyet, 'nedenOneri');
    assert.equal(cip.metin, n.metin, q);
  }
  // Kalan: metin hesabın kendisini gösterir
  const [k, kn] = konus(['Kaç kalorim kaldı?', 'neden?']);
  const tr = (x) => x.toLocaleString('tr-TR');
  assert.ok(kn.metin.replace(/ /g, ' ').includes(`${tr(k.neden.hedef)} kcal − ${tr(k.neden.yenen)} kcal = ${tr(k.neden.kalan)} kcal`), kn.metin);
  // Gerekçeden sonra bir "neden?" daha: aynı kayıt (yeni hesap yok)
  const [, a, b] = konus(['Akşama ne yesem?', 'neden?', 'neden?']);
  assert.equal(b.metin, a.metin);
});

test('neden: gerekçe yoksa "neden?" Mebra\'nın gerekçe niyetine gitmez; uzun "neden" soruları kendi niyetinde kalır', () => {
  assert.notEqual(konus(['Merhaba', 'neden?'])[1].niyet, 'nedenOneri');
  assert.notEqual(konus(['neden?'])[0].niyet, 'nedenOneri');
  assert.equal(konus(['Akşama ne yesem?', 'Kilom neden durdu?'])[1].niyet, 'durgunluk');
  // Öneriden sonra başka konuya geçilince gerekçe yeni öneriye göre
  const [, , n] = konus(['Akşama ne yesem?', 'Kaç kalorim kaldı?', 'neden?']);
  assert.match(n.metin, /yazdın/);
});

test('neden: kayıt modunda (hamilelik) gerekçelerde kilo verme ve kalori sınırı dili yok', () => {
  kayitModundaIken(() => {
    for (const [q] of ONERILER) {
      const [c, n] = konus([q, 'Neden?']);
      if (!c.neden) continue;
      assert.equal(n.niyet, 'nedenOneri', q);
      assert.deepEqual(tara([n.metin, ...n.ciplar].join('\n')), [], `${q}: ${n.metin}`);
      assert.doesNotMatch(n.metin, /altına inmez|yerin vardı|güvenli sınır|açık/, `${q}: ${n.metin}`);
    }
  });
});

// ---------- 3. Mini dersler ----------
const Dr = await import('../js/dersler.js');
const MD = await import('../js/mebraDers.js');
// Cevap metni birimBag'den geçer (bölünmez boşluk, U+2060 birleştirici); karşılaştırmada düz metin
const duz = (t) => String(t ?? '').replace(/⁠/g, '').replace(/[  ]/g, ' ');
const gorulenSifirla = () => store.guncelle((x) => { if (x.mebra) delete x.mebra.ders; });
// Kart yalnız dersler.js'ten: özet + devam = dersin metni, "Bugün dene" aynı
function dersTutarli(c, kayit = false) {
  const d = Dr.ders(c.w.no, { kayit });
  assert.equal(c.w.tip, 'ders');
  assert.equal(c.w.baslik, d.baslik);
  assert.equal(c.w.toplam, Dr.DERS_SAYISI);
  assert.equal(duz(c.w.dene), duz(d.dene));
  const ozet = c.metin.slice(c.metin.indexOf(':') + 1).trim().replace(/^“[^”]*”\.\s*/, '');
  const birlesik = duz(`${c.metin} ${c.w.devam}`);
  assert.ok(birlesik.includes(duz(d.metin).split(/(?<=[.!?])\s+/)[0]), `özet dersin ilk cümlesi: ${c.metin}`);
  if (c.w.devam) assert.ok(duz(d.metin).endsWith(duz(c.w.devam)), `devam dersin kalanı: ${c.w.devam}`);
  assert.ok(ozet.length > 0);
  return d;
}

test('ders: tetikleyiciler ders açar; konu derse, kavram kavram cevabına; "matematik dersi" ve tarif istemi ders değil', () => {
  gorulenSifirla();
  for (const q of ['Bana bir şey öğret', 'Bugünün dersi', 'Mini ders', 'Sıradaki ders', 'Başka ders', 'Yeni bir şey öğrenmek istiyorum', 'Kısa bir ders ver', 'öğret']) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'ders', q);
    dersTutarli(c);
    assert.deepEqual(c.kayit, { tip: 'ders', no: c.w.no }, q);
  }
  const KONU = { 'Tuz dersi': 6, 'Protein dersi': 4, 'Lahmacun dersi': 9, 'Çay dersi': 3, 'Bana yağı öğret': 1, 'Uyku dersi': 13, 'Dışarıda yemek dersi': 8, 'Porsiyon dersi': 12, 'Tartı dersi': 14 };
  for (const [q, no] of Object.entries(KONU)) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'ders', q);
    assert.equal(c.w.no, no, q);
    dersTutarli(c);
  }
  for (const [q, re] of [['Kalori açığı dersi', /Kalori açığı/], ['Kalori dersi', /Kalori, yediğin/], ['TDEE dersi', /TDEE/]]) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'ders', q);
    assert.match(c.metin, /mini dersim yok/, q);
    assert.match(c.metin, re, q);
    assert.equal(c.kayit, null, `${q}: kavram görülen derse yazılmaz`);
  }
  for (const q of ['Matematik dersi', 'Dersim var', 'Ders çalışmam lazım', 'Kısır tarifi öğret', 'Tuz neden önemli?', 'Protein nereden alırım?']) assert.notEqual(konus([q])[0].niyet, 'ders', q);
});

test('ders: "Devamı" kalan cümleleri ve "Bugün dene"yi verir; "başka" sıradaki ders', () => {
  gorulenSifirla();
  const [c, dv, b] = konus(['Bana bir şey öğret', 'Devamı', 'başka']);
  const d = dersTutarli(c);
  assert.equal(dv.niyet, 'dersDevam');
  assert.ok(duz(dv.metin).includes(duz(`Bugün dene: ${d.dene}`)), dv.metin);
  if (c.w.devam) assert.ok(duz(dv.metin).startsWith(duz(c.w.devam)), dv.metin);
  assert.equal(b.niyet, 'ders');
  // "devamı" yalnız dersin hemen ardından
  assert.notEqual(konus(['Merhaba', 'Devamı'])[1].niyet, 'dersDevam');
});

test('ders: görülenler s.mebra.ders\'e yazılır; sıradaki görülmemiş ilk ders, hepsi görülünce en eskisi; bugünün dersi planla aynı', () => {
  gorulenSifirla();
  const sira = [];
  for (let i = 0; i < Dr.DERS_SAYISI + 2; i++) {
    const [c] = konus(['Sıradaki ders']);
    sira.push(c.w.no);
    store.guncelle((x) => M.kayitUygula(x, c.kayit));
  }
  assert.deepEqual(sira.slice(0, Dr.DERS_SAYISI), Dr.GUN_SIRASI, 'ilk tur planın sırası');
  assert.equal(new Set(sira.slice(0, Dr.DERS_SAYISI)).size, Dr.DERS_SAYISI, '15 farklı ders');
  assert.deepEqual(sira.slice(Dr.DERS_SAYISI), Dr.GUN_SIRASI.slice(0, 2), 'hepsi görülünce en eski görülen');
  const l = s().mebra.ders;
  assert.ok(Array.isArray(l) && l.length === Dr.DERS_SAYISI && l.every((x) => Number.isInteger(x)), 'küçük liste: yalnız numaralar');
  assert.ok(JSON.stringify(l).length < 60);
  // Tekrar görülen sona taşınır
  assert.deepEqual(MD.gorulenEkle([1, 2, 3], 1), [2, 3, 1]);
  // Bugünün dersi: Planım ile aynı (program günü → gununDersi)
  const g = s().program?.baslangic ? Math.round((new Date(anahtar(SIMDI)) - new Date(s().program.baslangic)) / 86400000) + 1 : null;
  const [bc] = konus(['Bugünün dersi']);
  assert.equal(bc.w.no, Dr.gununDersi(g).no);
  assert.match(bc.metin, /^Bugünün dersi/);
  gorulenSifirla();
});

test('ders: kayıt modunda (hamilelik) dersler.js\'in nötr metinleri; kilo verme dili yok', () => {
  gorulenSifirla();
  kayitModundaIken(() => {
    for (const no of Dr.GUN_SIRASI) {
      const q = `${Dr.ders(no, { kayit: true }).baslik} dersi`;
      const c = M.cevapla('Sıradaki ders', s(), {}, SAAT);
      store.guncelle((x) => M.kayitUygula(x, c.kayit));
      assert.equal(c.niyet, 'ders', q);
      dersTutarli(c, true);
      const [, dv] = konus(['Bana bir şey öğret', 'Devamı']);
      assert.deepEqual(tara([c.metin, c.w.devam, c.w.dene, dv.metin, ...c.ciplar].join('\n')), [], `${c.w.no}: ${c.metin} ${c.w.devam}`);
    }
    assert.match(konus(['Kas dersi'])[0].w.devam || konus(['Kas dersi'])[0].metin, /doktor/);
    assert.match(konus(['Kalori açığı dersi'])[0].metin, /doktor/);
  });
  gorulenSifirla();
});

test('1.17 birleştirme sonrası: geçmiş zaman mekân cümlesi seçim ister, tek başına "neden?" nazik cevap, "yapmayı öğret" tarif açar', () => {
  const [a] = konus(['Kebapçıda adana yedim']);
  assert.equal(a.niyet, 'disarida');
  assert.equal(a.w?.tip, 'disarida');
  assert.match(a.metin, /Afiyet olsun/);
  assert.equal(konus(['kebapçıda adana kebap yedim'])[0].niyet, 'yazKayit', 'tanınan yemek doğrudan kayda');
  assert.notEqual(konus(['dışarıda yürüdüm'])[0].niyet, 'disarida');
  const [n] = konus(['neden?']);
  assert.equal(n.niyet, 'nedenYok');
  assert.ok(!/marka/i.test(n.metin), n.metin);
  const [t] = konus(['Bana menemen yapmayı öğret']);
  assert.equal(t.niyet, 'tarifDetay');
  assert.equal(t.w?.tip, 'tarifDetay');
});
