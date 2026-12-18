// 118/oyun: asistanın etkileşimli deneyimleri (js/mebraOyun.js + js/mebra.js "118/oyun" bloğu). Uçtan uca konuşma
// (M.cevapla) ve arayüzün yaptığı gibi her cevabın kaydı (M.kayitUygula) uygulanarak: tetikleyiciler, tur akışı, skorun
// hesaplanması ve saklanması, soruların tekrar etmemesi, sayıların foods.js'ten gelmesi, mit kaynakları, meydan okuma
// ilerlemesinin veriden okunması ve kayıt modu kuralı. Profil yalnız tools/profiller.mjs'teki yapay "demo".
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, gun, gunEkle } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const O = await import('../js/mebraOyun.js');
const { FOODS } = await import('../js/foods.js');
const { besinDeger } = await import('../js/calc.js');
const { ASISTAN_ADI } = await import('../js/asistanAd.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const SIMDI = new Date('2026-12-11T14:00:00');
const BUGUN = '2026-12-11';

function sifirla() {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); delete s.mebra; });
}
sifirla();
const s = () => store.get();
// Arayüz gibi konuş: cevap → kayıt uygulanır → bağlam bir sonraki soruya. q: metin ya da [metin, ek]
function konus(sorular, { b0 = {}, simdi = SIMDI } = {}) {
  let b = b0;
  return sorular.map((q) => {
    const [metin, ek] = Array.isArray(q) ? q : [q, null];
    const c = M.cevapla(metin, s(), { ...b, ...(ek || {}) }, { simdi });
    store.guncelle((x) => { if (c.kayit) M.kayitUygula(x, c.kayit); });
    b = c.baglam;
    return c;
  });
}
// Bir turu karttaki düğmelerle oynar; sec(w) seçeneğin değerini döndürür
function turOyna(baslat, sec, { b0 = {} } = {}) {
  const l = konus([baslat], { b0 });
  let c = l[0];
  const cevaplar = [c];
  while (c.w?.tip === 'oyun' && !c.w.bitti) {
    const d = sec(c.w);
    const x = c.w.secenekler.find((y) => y.d === d) || { m: String(d), d };
    c = konus([[x.m, { oyunCevap: { k: c.w.k, i: c.w.i, d } }]], { b0: c.baglam })[0];
    cevaplar.push(c);
    if (cevaplar.length > 12) break;
  }
  return cevaplar;
}
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
// Metindeki bölünmez boşluk ve kelime birleştiricileri (birimBag) karşılaştırmada düz boşluk
const duz = (x) => String(x).replace(/\u2060/g, '').replace(/[\u00A0\u202F]/g, ' ');
const porsiyonKcal = (id) => { const f = besinBy.get(id); return besinDeger(f, f.por[0][1]).k; };
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};

test('tetikleyiciler: oyunlar, meydan okuma, nefes, mola ve günün sorusu doğru niyete gider; alakasız cümleler gitmez', () => {
  const ornek = [
    ['Oyun oynayalım', 'oyun', 'kalori'], ['oyun oynayalım mı', 'oyun', 'kalori'], ['Kalori oyunu', 'oyun', 'kalori'], ['Hangisi daha kalorili oyunu', 'oyun', 'kalori'],
    ['Doğru mu yanlış mı?', 'oyun', 'mit'], ['Mit testi', 'oyun', 'mit'], ['Beni test et', 'oyun', 'mit'],
    ['Porsiyon oyunu', 'oyun', 'porsiyon'], ['Porsiyon tahmini oynayalım', 'oyun', 'porsiyon'],
    ['Bana bir meydan okuma ver', 'meydan'], ['7 günlük hedef ver', 'meydan'], ['Meydan okumam nasıl gidiyor?', 'meydanDurum'], ['Meydan okumayı bırak', 'meydanBirak'],
    ['Stresliyim, nefes', 'nefes'], ['Nefes egzersizi', 'nefes'], ['Kutu nefesi yapalım', 'nefes'], ['Rahatlamak istiyorum', 'nefes'],
    ['5 dakikalık yürüyüş molası', 'mola'], ['Mola verelim', 'mola'],
    ['Günün sorusu', 'gununSorusu'], ['Oyun skorlarım', 'oyunSkor'],
  ];
  for (const [q, niyet, tur] of ornek) {
    sifirla();
    const [c] = konus([q]);
    assert.equal(c.niyet, niyet, q);
    if (tur) assert.equal(c.w?.tur, tur, q);
  }
  sifirla();
  for (const q of ['Mercimek çorbası kaç kalori?', 'Kaç kalorim kaldı?', 'Nefes darlığı çekiyorum', 'Bugün ne yapayım?', 'Stresliyim', 'Bana bir şey öğret', 'Kalori nedir?', 'Su içtim']) {
    const [c] = konus([q]);
    assert.ok(!['oyun', 'meydan', 'nefes', 'mola', 'gununSorusu', 'oyunCevap'].includes(c.niyet), `${q} → ${c.niyet}`);
  }
  // Nefes darlığı tıbbi bir şikâyettir; egzersiz kartı verilmez
  assert.notEqual(konus(['Nefes alamıyorum'])[0].w?.tip, 'nefes');
});

test('kalori oyunu: 5 soru uçtan uca; doğru cevap foods.js porsiyon kalorisinden; açıklamadaki sayılar foods.js; skor ve en iyi skor saklanır', () => {
  sifirla();
  let dogruSay = 0;
  const l = turOyna('Kalori oyunu', (w) => {
    const [a, b] = w.secenekler.map((x) => x.d);
    const dogru = porsiyonKcal(a) >= porsiyonKcal(b) ? a : b;
    // ilk iki soruyu bilerek yanlış cevapla: skor 3 olmalı
    const cevap = w.no <= 2 ? (dogru === a ? b : a) : dogru;
    if (cevap === dogru) dogruSay++;
    return cevap;
  });
  assert.equal(l.length, 6, 'başlangıç + 5 cevap');
  assert.equal(l[0].w.toplam, 5);
  assert.equal(l[0].w.secenekler.length, 2);
  for (const c of l.slice(1)) {
    assert.equal(c.niyet, 'oyunCevap');
    // Açıklamada geçen kaloriler foods.js porsiyonlarından (iki seçeneğin hesaplı kalorisi metinde)
  }
  // Her cevabın metninde, sorulan iki yiyeceğin foods.js'ten hesaplı porsiyon kalorileri geçer
  for (let i = 1; i < l.length; i++) {
    const [a, b] = l[i - 1].w.secenekler.map((x) => x.d);
    const m = duz(l[i].metin);
    for (const id of [a, b]) assert.ok(m.includes(`${porsiyonKcal(id).toLocaleString('tr-TR')} kcal`), `${id}: ${m}`);
  }
  const son = l.at(-1);
  assert.equal(son.w.bitti, true);
  assert.equal(son.w.skor, 3);
  assert.equal(dogruSay, 3);
  assert.equal(son.w.maks, 5);
  assert.match(son.metin, /Skorun 3 \/ 5/);
  assert.deepEqual(son.w.noktalar, [0, 0, 1, 1, 1]);
  const o = s().mebra.oyun;
  assert.equal(o.aktif, null);
  assert.equal(o.enIyi.kalori, 3);
  assert.equal(o.oynanan.kalori, 1);
  // İkinci tur: hepsi doğru → yeni rekor, en iyi skor 5; sorular ilk turla aynı değil
  const ilkCiftler = new Set(l.slice(0, 5).map((c) => c.w.secenekler.map((x) => x.d).sort().join('|')));
  const l2 = turOyna('Yeniden oyna', (w) => { const [a, b] = w.secenekler.map((x) => x.d); return porsiyonKcal(a) >= porsiyonKcal(b) ? a : b; });
  assert.equal(l2[0].w.tur, 'kalori');
  for (const c of l2.slice(0, 5)) assert.ok(!ilkCiftler.has(c.w.secenekler.map((x) => x.d).sort().join('|')), 'çift tekrar etti');
  assert.equal(l2.at(-1).w.skor, 5);
  assert.equal(l2.at(-1).w.yeniRekor, true);
  assert.match(l2.at(-1).metin, /Yeni rekor/);
  assert.equal(s().mebra.oyun.enIyi.kalori, 5);
  // JSON küçük kalır
  assert.ok(JSON.stringify(s().mebra.oyun).length < 4000);
});

test('kalori oyunu: zorluk kolaydan zora; kolay çiftlerde fark bariz, zorda yakın', () => {
  for (let n = 0; n < 6; n++) {
    const o = O.turBaslat('kalori', {}, { tohumMetni: `t${n}` });
    const z = o.aktif.sorular.map((q) => q.z);
    assert.deepEqual(z, ['kolay', 'kolay', 'orta', 'orta', 'zor']);
    for (const q of o.aktif.sorular) {
      const oran = Math.max(porsiyonKcal(q.a), porsiyonKcal(q.b)) / Math.min(porsiyonKcal(q.a), porsiyonKcal(q.b));
      const [alt, ust] = O.ZORLUK[q.z];
      assert.ok(oran >= alt && oran < ust, `${q.z} ${oran}`);
    }
  }
  // En iyi skor ≥ 4 ise tur ortadan başlar
  assert.deepEqual(O.turBaslat('kalori', { enIyi: { kalori: 5 } }, { tohumMetni: 'x' }).aktif.sorular.map((q) => q.z), ['orta', 'orta', 'zor', 'zor', 'zor']);
});

test('yazarak cevap: "ilki", yiyeceğin adı, "doğru/yanlış" ve gram sayısı turdaki soruya cevap olur; tur dışında olmaz', () => {
  sifirla();
  const [c0] = konus(['Doğru mu yanlış mı?']);
  const [c1] = konus(['yanlış'], { b0: c0.baglam });
  assert.equal(c1.niyet, 'oyunCevap');
  assert.equal(c1.w.noktalar.filter((x) => x != null).length, 1);
  const [c2] = konus(['Doğru'], { b0: c1.baglam });
  assert.equal(c2.niyet, 'oyunCevap');
  // Oyunu bırak: aktif kapanır, skor yazılmaz
  const [c3] = konus(['Oyunu bitir'], { b0: c2.baglam });
  assert.equal(c3.niyet, 'oyunBitir');
  assert.equal(s().mebra.oyun.aktif, null);
  assert.equal(s().mebra.oyun.enIyi?.mit, undefined);
  // Kalori: "ilki" ya da yiyeceğin adı
  const [k0] = konus(['Kalori oyunu']);
  const ad = k0.w.secenekler[1].m;
  const [k1] = konus([ad], { b0: k0.baglam });
  assert.equal(k1.niyet, 'oyunCevap', ad);
  const [k2] = konus(['ilki'], { b0: k1.baglam });
  assert.equal(k2.niyet, 'oyunCevap');
  // Konu değişince ("kaç kalorim kaldı") oyun cevabı sayılmaz; "oyuna devam" soruyu yeniden gösterir
  const [k3] = konus(['Kaç kalorim kaldı?'], { b0: k2.baglam });
  assert.equal(k3.niyet, 'kalanKalori');
  const [k4] = konus(['Oyuna devam'], { b0: k3.baglam });
  assert.equal(k4.niyet, 'oyunDevam');
  assert.equal(k4.w.i, 2);
  // Eski kartın düğmesi (geçmiş soru) yeni soruya cevap yazmaz
  const [k5] = konus([[k0.w.secenekler[0].m, { oyunCevap: { k: k0.w.k, i: 0, d: k0.w.secenekler[0].d } }]], { b0: k4.baglam });
  assert.equal(k5.niyet, 'oyunCevap');
  assert.equal(k5.w.i, 2, 'eski düğme turu ilerletmedi');
  assert.match(k5.metin, /geçti/);
  // Porsiyon: sayı yazılır
  const [p0] = konus(['Porsiyon oyunu']);
  const [p1] = konus(['150 gram'], { b0: p0.baglam });
  assert.equal(p1.niyet, 'oyunCevap');
});

test('mit testi: 40+ ifade, her birinin gerçek kurum kaynağı ve açıklaması; sayılar kaynakta ya da foods.js; tur tekrar etmez', () => {
  assert.ok(O.MITLER.length >= 40);
  const kurumlar = /^(WHO|WHO IARC|EFSA|FAO|NIH NIDDK|NIH NCCIH|NIH ODS|NIH NHLBI|CDC|NHS|FDA|USDA MyPlate|ABD Sağlık Bakanlığı \(HHS\)|T\.C\. Sağlık Bakanlığı|Kiloa besin listesi)$/;
  const idler = new Set();
  for (const m of O.MITLER) {
    assert.ok(!idler.has(m.id), m.id); idler.add(m.id);
    assert.equal(typeof m.d, 'boolean', m.id);
    const k = [].concat(m.kaynak);
    assert.ok(k.length, m.id);
    for (const x of k) { assert.ok(O.KAYNAKLAR[x], `${m.id}: ${x}`); assert.match(O.KAYNAKLAR[x].kurum, kurumlar); assert.ok(O.KAYNAKLAR[x].belge.length > 5); }
    // Açıklamada foods.js'ten hesaplanmış sayı varsa kaynakta besin listesi de var
    if (typeof m.aciklama === 'function') assert.ok(k.includes('besin'), m.id);
    assert.ok(O.mitAciklama(m).length > 20, m.id);
  }
  // İki yanlı: doğru ve yanlış ifadeler dengeli
  const dogru = O.MITLER.filter((m) => m.d).length;
  assert.ok(dogru >= 15 && O.MITLER.length - dogru >= 15);
  // foods.js'ten gelen sayılar
  assert.match(O.mitAciklama(O.mitBul('m29')), new RegExp(`${besinDeger(besinBy.get('zeytinyagi'), 13.5).k} kcal`));
  assert.match(O.mitAciklama(O.mitBul('m37')), new RegExp(`${besinDeger(besinBy.get('kola'), 330).k} kcal`));
  // Uçtan uca: her cevapta "Kaynak:" ve kurum adı; 5 soruda tekrar yok; birkaç turda havuz bitene dek tekrar yok
  sifirla();
  const gorulen = new Set();
  for (let t = 0; t < 7; t++) {
    const l = turOyna(t === 0 ? 'Doğru mu yanlış mı?' : 'Yeniden oyna', () => true);
    const sorular = l.slice(0, 5).map((c) => c.w.soru);
    assert.equal(new Set(sorular).size, 5);
    for (const q of sorular) { assert.ok(!gorulen.has(q), `tekrar: ${q}`); gorulen.add(q); }
    for (const c of l.slice(1)) assert.match(c.metin, /Kaynak: (WHO|EFSA|FAO|NIH|CDC|NHS|FDA|USDA|ABD|T\.C\.)/);
    // Skor: doğru cevap sayısı
    const beklenen = l.slice(0, 5).filter((c) => O.MITLER.find((m) => m.ifade === duz(c.w.soru))?.d === true).length;
    assert.equal(l.at(-1).w.skor, beklenen);
  }
});

test('porsiyon tahmini: gramlar foods.js porsiyonlarından; yakınlığa göre 0–3 puan; tur skoru en çok 15', () => {
  assert.equal(O.porsiyonPuani(100, 100), 3);
  assert.equal(O.porsiyonPuani(110, 100), 3);
  assert.equal(O.porsiyonPuani(125, 100), 2);
  assert.equal(O.porsiyonPuani(150, 100), 1);
  assert.equal(O.porsiyonPuani(300, 100), 0);
  for (const x of O.porsiyonHavuzu()) assert.equal(besinBy.get(x.f).por[x.p][1], x.g);
  sifirla();
  // Cevap: sorudaki besin adı (iki noktadan önce) ve porsiyon etiketi tam eşleşir; ad öneki yetmez ("Bal" / "Bal kabağı").
  const l = turOyna('Porsiyon oyunu', (w) => {
    if (!w.soru) return undefined;
    const [ad, ...kalan] = w.soru.split(':');
    const soruEk = kalan.join(':');
    // En uzun etiket: "1 adet" ile "1 adet (küçük)" aynı besinde olabilir (1.20, taze kayısı)
    const y = O.porsiyonHavuzu().filter((x) => besinBy.get(x.f).ad === ad && soruEk.includes(x.l.toLocaleLowerCase('tr'))).sort((a, b) => b.l.length - a.l.length)[0];
    return y && w.secenekler.map((x) => x.d).find((g) => g === y.g);
  });
  assert.equal(l.length, 6);
  for (const c of l.slice(0, 5)) {
    assert.equal(c.w.secenekler.length, 4);
    const ad = c.w.soru.split(':')[0];
    const f = FOODS.find((x) => x.ad === ad);
    assert.ok(f, ad);
    assert.ok(c.w.secenekler.some((x) => f.por.some(([, g]) => g === x.d)), 'doğru gram seçeneklerde');
  }
  assert.equal(l.at(-1).w.maks, 15);
  assert.equal(l.at(-1).w.skor, 15);
  assert.equal(s().mebra.oyun.enIyi.porsiyon, 15);
  // Açıklamada porsiyonun kalorisi foods.js'ten
  const ilk = l[0].w.soru; const f = FOODS.find((x) => x.ad === ilk.split(':')[0]);
  const por = f.por.find(([lb]) => ilk.includes(lb.toLocaleLowerCase('tr')));
  assert.ok(duz(l[1].metin).includes(`${besinDeger(f, por[1]).k.toLocaleString('tr-TR')} kcal`));
  // Skor özeti
  const [sk] = konus(['Oyun skorlarım']);
  assert.equal(sk.niyet, 'oyunSkor');
  assert.ok(sk.w.satirlar.some(([ad, d]) => ad === 'Porsiyon oyunu' && d === '15 / 15'));
});

test('günün sorusu: karşılamada günde bir kez çip; çözülünce kaybolur, yarın yeni soru', () => {
  sifirla();
  assert.equal(M.karsilamaVerisi(s(), { simdi: SIMDI }).gununSorusu, 'Günün sorusu');
  const [c0] = konus(['Günün sorusu']);
  assert.equal(c0.w.tip, 'oyun');
  assert.equal(c0.w.toplam, 1);
  const soru1 = c0.w.soru;
  const [c1] = konus(['Doğru'], { b0: c0.baglam });
  assert.equal(c1.niyet, 'oyunCevap');
  assert.equal(c1.w.bitti, true);
  assert.match(c1.metin, /Kaynak:/);
  assert.equal(M.karsilamaVerisi(s(), { simdi: SIMDI }).gununSorusu, null);
  assert.match(konus(['Günün sorusu'])[0].metin, /çözdün|tamam/);
  const yarin = new Date('2026-12-12T09:00:00');
  assert.equal(M.karsilamaVerisi(s(), { simdi: yarin }).gununSorusu, 'Günün sorusu');
  const [c2] = konus(['Günün sorusu'], { simdi: yarin });
  assert.notEqual(c2.w.soru, soru1);
  // Günün sorusu skor tablosunu etkilemez
  assert.equal(s().mebra.oyun.enIyi, undefined);
});

test('meydan okuma: teklif → kabul; ilerleme yalnız gün kayıtlarından okunur; bitince bir kez kutlanır', () => {
  sifirla();
  const bas = BUGUN;
  const [t0] = konus(['Bana bir meydan okuma ver']);
  assert.equal(t0.w.tip, 'meydan');
  assert.equal(t0.w.teklif, true);
  const [t1] = konus(['Başka meydan okuma'], { b0: t0.baglam });
  assert.notEqual(t1.w.id, t0.w.id);
  // "su" meydan okumasını karttaki düğmeyle kabul et
  const [k] = konus([['Kabul ediyorum', { meydanKabul: 'su' }]], { b0: t1.baglam });
  assert.equal(k.niyet, 'meydanKabul');
  assert.deepEqual(s().mebra.meydan.aktif, { id: 'su', bas });
  // Veri: ilk 5 gün 8 bardak, 6. gün 3 bardak, 7. gün 8 bardak (bardak 250 ml)
  const once = JSON.stringify(s().gunler);
  store.guncelle((x) => { x.profil.bardak = 250; for (let i = 0; i < 7; i++) { const a = gunEkle(bas, i); x.gunler[a] = { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: i === 5 ? 750 : 2000, hareket: [], adim: 0 }; } });
  const veri = JSON.stringify(s().gunler);
  const g3 = new Date(`${gunEkle(bas, 2)}T20:00:00`);
  const [d3] = konus(['Meydan okumam nasıl gidiyor?'], { simdi: g3 });
  assert.equal(d3.niyet, 'meydanDurum');
  assert.equal(d3.w.gun, 3);
  assert.equal(d3.w.tamamSayi, 3);
  assert.deepEqual(d3.w.gunler.map((g) => g.tamam), [true, true, true, false, false, false, false]);
  assert.match(duz(d3.metin), /8 \/ 8 bardak/);
  assert.equal(JSON.stringify(s().gunler), veri, 'ilerleme yalnız okunur');
  // 7. gün bitince (8. gün) karşılamada kutlama: 6 / 7, bir kez
  const g8 = new Date(`${gunEkle(bas, 7)}T10:00:00`);
  // (önce 1.17 kutlama anları gelir: seri, su… onlar kutlanmış sayılır; meydan okuma en sonda)
  let ku = M.kutlamaCevabi(s(), { simdi: g8 });
  for (let i = 0; i < 12 && ku && ku.w.tip !== 'meydan'; i++) { const k0 = ku.kayit; store.guncelle((x) => M.kayitUygula(x, k0)); ku = M.kutlamaCevabi(s(), { simdi: g8 }); }
  assert.ok(ku, 'kutlama bekleniyor');
  assert.equal(ku.w.tip, 'meydan');
  assert.equal(ku.w.kutlama, true);
  assert.match(ku.metin, /6 gününde başardın/);
  assert.doesNotMatch(ku.metin, /başaramadın|kötü|maalesef/i);
  store.guncelle((x) => M.kayitUygula(x, ku.kayit));
  assert.equal(s().mebra.meydan.aktif, null);
  assert.equal(s().mebra.meydan.biten.at(-1).tamam, 6);
  assert.equal(M.kutlamaCevabi(s(), { simdi: g8 }), null, 'bir kez');
  void once;
  // Bırak
  konus([['Kabul ediyorum', { meydanKabul: 'yaz' }]], { simdi: g8 });
  assert.equal(konus(['Meydan okumayı bırak'], { simdi: g8 })[0].niyet, 'meydanBirak');
  assert.equal(s().mebra.meydan.aktif, null);
});

test('meydan okuma: sebze, adım ve yürüyüş günleri kayıtlardan; olumlu dil', () => {
  sifirla();
  const g = { ogun: { kahvalti: [{ ad: 'Domates', k: 20, fid: 'domates' }], ogle: [{ ad: 'Çoban salata', k: 90 }], aksam: [{ ad: 'Zeytinyağlı taze fasulye', k: 190, fid: 'zeytinyagli-taze-fasulye' }], ara: [] }, su: 0, hareket: [{ tip: 'yuruyus', ad: 'Yürüyüş', dk: 25 }], adim: 9000 };
  for (const id of ['sebze', 'adim', 'yuruyus', 'yaz']) assert.equal(O.meydanBul(id).olc(g, BUGUN, s()).tamam, true, id);
  const bos = { ogun: { kahvalti: [], ogle: [{ ad: 'Pilav', k: 300 }], aksam: [], ara: [] }, su: 0, hareket: [], adim: 1200 };
  for (const id of ['sebze', 'adim', 'yuruyus', 'yaz']) assert.equal(O.meydanBul(id).olc(bos, BUGUN, s()).tamam, false, id);
  for (const m of O.MEYDANLAR) assert.doesNotMatch(`${m.baslik} ${m.neden}`, /yeme|yasak|asla|sakın|ceza/i, m.id);
});

test('kayıt modu: kilo verme odaklı meydan okuma ve mit ifadesi gelmez; metinlerde kilo dili yok', () => {
  kayitModundaIken(() => {
    sifirla();
    store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
    const ids = new Set();
    let c = konus(['Bana bir meydan okuma ver'])[0];
    for (let i = 0; i < 8; i++) { ids.add(c.w.id); c = konus(['Başka meydan okuma'], { b0: c.baglam })[0]; }
    assert.ok(!ids.has('kalori'), 'kilo odaklı teklif');
    assert.ok(ids.size >= 4);
    assert.match(konus([['Kabul ediyorum', { meydanKabul: 'kalori' }]])[0].metin, /bulamadım/);
    assert.equal(s().mebra?.meydan?.aktif ?? null, null);
    // Mit turlarında kilo: true ifadeler yok
    const kilo = new Set(O.MITLER.filter((m) => m.kilo).map((m) => m.ifade));
    for (let t = 0; t < 6; t++) {
      const l = turOyna(t ? 'Yeniden oyna' : 'Doğru mu yanlış mı?', () => false);
      for (const x of l) {
        if (x.w?.soru) assert.ok(!kilo.has(duz(x.w.soru)), x.w.soru);
        assert.deepEqual(tara(duz(x.metin)), [], x.metin);
      }
    }
    // Günün sorusu, nefes, mola, kalori ve porsiyon oyunu: yasak kalıp yok
    for (const q of ['Günün sorusu', 'Nefes egzersizi', '5 dakikalık yürüyüş molası', 'Kalori oyunu', 'Porsiyon oyunu', 'Oyun skorlarım']) {
      const [x] = konus([q]);
      assert.deepEqual(tara(duz(x.metin)), [], `${q}: ${x.metin}`);
    }
  });
});

test('nefes ve mola kartları: kutu nefesi 4-4-4-4 dört tur; mola 5 dk; stres sözcüğü ruh hâli kaydına gider', () => {
  sifirla();
  const [n] = konus(['Stresliyim, nefes alalım']);
  assert.equal(n.w.tip, 'nefes');
  assert.equal(n.w.mod, 'kutu');
  assert.deepEqual(n.w.fazlar.map((f) => f[2]), [4, 4, 4, 4]);
  assert.equal(n.w.tur, 4);
  assert.equal(n.kayit?.tip, 'ruh');
  assert.equal(s().gunler[BUGUN]?.ruh?.d, 'keyifsiz');
  const [m] = konus(['5 dakikalık yürüyüş molası']);
  assert.equal(m.w.mod, 'mola');
  assert.equal(m.w.dk, 5);
  // Tur cevapları "başka türlü söyle" ile yeniden sorulmaz
  for (const x of ['oyunCevap', 'oyun', 'nefes', 'meydanKabul']) assert.equal(M.yenidenSoylenir(x), false, x);
  // Asistanın adı metinlerde düz yazılmaz (ad değişebilir)
  for (const c of [n, m]) assert.ok(!c.metin.includes(ASISTAN_ADI));
});

test('kayıt: oyun ve meydan kayıtları yalnız s.mebra altına yazar; arayüz kart tipleri tanımlı', async () => {
  const x = { mebra: { sohbet: { mesajlar: [] } } };
  M.kayitUygula(x, { tip: 'oyun', oyun: { enIyi: { kalori: 2 } } });
  M.kayitUygula(x, { tip: 'meydan', deger: { teklif: 'su' } });
  assert.deepEqual(x.mebra.oyun, { enIyi: { kalori: 2 } });
  assert.deepEqual(x.mebra.meydan, { teklif: 'su' });
  assert.ok(x.mebra.sohbet);
  const kart = await import('node:fs').then((fs) => fs.readFileSync(new URL('../js/mebraKart.js', import.meta.url), 'utf8'));
  for (const t of ['oyun', 'meydan', 'nefes']) assert.match(kart, new RegExp(`${t}: w[A-Z]`));
  const sw = await import('node:fs').then((fs) => fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'));
  assert.match(sw, /'\.\/js\/mebraOyun\.js'/);
});
