// Koç paketi 1 (docs/besin/KOC_PAKETI.md §1, IS_SIRASI Sıra 5): 19 popüler hafif tarif, 4 yeni malzeme,
// tarif kartının "neden hafif" satırı ve haftalık menü. Belgedeki tablo burada sabit; değerler tarifHesapla'dan gelir.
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

const T = await import('../js/tarifler.js');
const { FOODS } = await import('../js/foods.js');
const { tarifHesapla, TUZ_CK } = await import('../js/tarif.js');

// Belgedeki tablo: porsiyon başına kcal, protein, karbonhidrat, yağ, lif, sodyum (eklenen tuz hariç), klasik kcal.
// Sarma: belgede asma yaprağının lifi ve sodyumu "?" idi. FDC 169393 lif 9,9 g / 100 g → 150 g yaprak, 6 porsiyon:
// porsiyona +2,5 g lif (1,1 → 3,6). Sodyum belgede "eksik"; burada ayrıca denetlenir.
const TABLO = {
  'firin-borek-ispanak': [165, 9, 18.3, 5.7, 1.7, 258, 264],
  'lavas-gozleme': [279, 14.8, 34.3, 9, 2.4, 780, 636],
  'cilbir-hafif': [329, 21.5, 22.2, 16.6, 2, 335, 553],
  'lavas-lahmacun': [302, 16, 38.8, 9, 3, 432, 282],
  'ev-mantisi-hafif': [414, 22.1, 55.3, 13.1, 7.4, 148, 475],
  'zeytinyagli-sarma-hafif': [166, 3.4, 26.8, 5.3, 3.6, null, 273],
  'biber-dolma-etli': [214, 11.9, 18.6, 9.9, 2.8, 76, 312],
  'lahana-sarma-etli': [217, 12.2, 20.4, 9.8, 3.6, 92, 325],
  'imam-bayildi-firin': [157, 3.6, 20.4, 8.2, 8, 13, 325],
  'ezogelin-hafif': [157, 7.4, 25.7, 3.2, 4.4, 64, 188],
  'ev-tavuk-durum': [383, 37, 38.7, 8, 2.8, 386, 588],
  'hunkar-hafif': [296, 24.7, 22.7, 13, 7.6, 179, 495],
  'izmir-kofte-firin': [291, 18, 21.4, 14.5, 3.3, 126, 379],
  'tas-kebabi-hafif': [269, 23.7, 19.5, 11, 3.3, 117, 375],
  'musakka-firin': [216, 13.6, 13.2, 12.5, 5.7, 83, 350],
  'cig-kofte-ev': [240, 7.2, 45, 4.9, 10.4, 279, 240],
  'firin-sutlac-az-sekerli': [158, 6.3, 27.3, 2.6, 0.2, 74, 241],
  'kabak-tatlisi-az-sekerli': [87, 1.5, 17, 2.3, 0.7, 1, 188],
  'firin-elma': [154, 3.2, 30, 3.9, 4.7, 27, null],
};
const TATLILAR = ['firin-sutlac-az-sekerli', 'kabak-tatlisi-az-sekerli', 'firin-elma'];
const tuzNa = 387.58; // 1 g tuzun sodyumu (mg), foods.js "tuz" 38.758 mg / 100 g

test('dört yeni malzeme USDA FDC değerleriyle ve kaynak yorumuyla foods.js içinde', () => {
  const by = new Map(FOODS.map((f) => [f.id, f]));
  const bekle = {
    'asma-yapragi-salamura': [69, 4.27, 11.7, 1.97, 9.9, 2850, 169393],
    yufka: [299, 7.1, 52.6, 6, 1.9, 483, 172791],
    'lahana-cig': [25, 1.28, 5.8, 0.1, 2.5, 18, 169975],
    'balkabagi-cig': [26, 1, 6.5, 0.1, 0.5, 1, 168448],
  };
  const kaynak = readFileSync(new URL('../js/foods.js', import.meta.url), 'utf8');
  for (const [id, [k, p, c, f, l, s, fdc]] of Object.entries(bekle)) {
    const b = by.get(id);
    assert.ok(b, `${id} yok`);
    assert.deepEqual([b.k, b.p, b.c, b.f, b.l, b.s], [k, p, c, f, l, s], id);
    assert.ok(b.por.length && b.kat, `${id} porsiyon ve kategori`);
    assert.ok(kaynak.includes(`FDC ${fdc}`), `${id}: FDC ${fdc} kaynak yorumu`);
  }
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length, 'besin kimlikleri tekil');
});

test('19 tarif: porsiyon kcal belgedeki tablonun ±2 kcal, makrolar ve lif ±1 g içinde', () => {
  const koc = T.tarifler().filter((t) => t.hafif);
  assert.equal(koc.length, 19);
  assert.deepEqual(koc.map((t) => t.id).sort(), Object.keys(TABLO).sort());
  for (const t of koc) {
    const [k, p, c, f, l] = TABLO[t.id];
    assert.ok(Math.abs(t.deger.k - k) <= 2, `${t.id}: ${t.deger.k} kcal ≠ ${k} ± 2`);
    for (const [ad, deger, beklenen] of [['protein', t.deger.p, p], ['karbonhidrat', t.deger.c, c], ['yağ', t.deger.f, f], ['lif', t.deger.l, l]]) {
      assert.ok(Math.abs(deger - beklenen) <= 1, `${t.id} ${ad}: ${deger} ≠ ${beklenen} ± 1`);
    }
    // Değerler elle yazılmaz: tarifHesapla aynı sonucu verir
    assert.deepEqual(t.deger, tarifHesapla({ malzemeler: t.malzemeler, porsiyon: t.porsiyon }).porsiyonDeger, t.id);
    assert.ok(t.adimlar.length >= 2 && t.sure > 0 && t.porsiyon >= 1, `${t.id} adım, süre, porsiyon`);
    assert.ok(t.malzemeler.every((x) => x.fid === 'tuz' || x.o), `${t.id}: her malzemenin ev ölçüsü var`);
    assert.ok(t.etiket.every((e) => T.ETIKETLER.some((x) => x.id === e)), `${t.id} etiketleri tanımlı`);
  }
});

test('tuz: belgedeki sodyum eklenen tuzsuz; varsayılan çay kaşığının yarısı tarifin tuz alanıyla eklenir', () => {
  assert.equal(T.VARSAYILAN_TUZ, TUZ_CK / 2);
  for (const t of T.tarifler().filter((x) => x.hafif)) {
    const tatli = TATLILAR.includes(t.id);
    assert.equal(T.TARIF_TUZ[t.id] || 0, tatli ? 0 : 1.5, `${t.id} tuz alanı`);
    const tuz = t.malzemeler.find((x) => x.fid === 'tuz');
    assert.equal(!!tuz, !tatli, `${t.id}: tuz malzemesi ${tatli ? 'yok' : 'var'}`);
    const naTablo = TABLO[t.id][5];
    if (naTablo != null) {
      const bek = naTablo + (tatli ? 0 : (1.5 * tuzNa) / t.porsiyon);
      assert.ok(Math.abs(t.deger.s - bek) <= 3, `${t.id} sodyum ${t.deger.s} ≠ ${Math.round(bek)}`);
    }
  }
  // Sarma: 150 g salamura yaprak (FDC 2.850 mg / 100 g) tek başına porsiyona ~712 mg sodyum getirir
  const sarma = T.tarifBul('zeytinyagli-sarma-hafif');
  assert.ok(sarma.deger.s >= 712 && sarma.deger.s < 900, `sarma sodyumu ${sarma.deger.s}`);
});

test('kart satırı: fark klasik sürümden hesaplanır; lahmacun ve çiğ köfte için dürüst', () => {
  // Sayı ile "kcal" arası bölünmez boşluk; karşılaştırmada düz boşluğa çevrilir.
  const satir = (t) => { const s = T.hafifSatiri(t); return s && { ...s, baslik: s.baslik.replace(/ /g, ' '), kiyas: s.kiyas?.replace(/ /g, ' ') }; };
  assert.match(T.hafifSatiri(T.tarifBul('lavas-lahmacun')).baslik, /20 kcal/, 'dar ekranda sayı ve birim ayrılmaz');
  for (const t of T.tarifler().filter((x) => x.hafif)) {
    const s = satir(t);
    const klasikK = TABLO[t.id][6];
    if (klasikK == null) { assert.equal(s.fark, null); assert.equal(s.baslik, 'Neden hafif'); continue; }
    assert.ok(Math.abs(t.hafif.klasikDeger.k - klasikK) <= 2, `${t.id} klasik ${t.hafif.klasikDeger.k} ≠ ${klasikK}`);
    assert.equal(s.fark, t.hafif.klasikDeger.k - t.deger.k, t.id);
    assert.ok(s.metin && s.kiyas.includes(`${t.hafif.klasikDeger.k} kcal`), `${t.id} karşılaştırma yazısı`);
    if (s.hafif) assert.match(s.baslik, new RegExp(`^${t.hafif.kiyas} ${s.fark} kcal az: `), t.id);
  }
  const durum = satir(T.tarifBul('ev-tavuk-durum'));
  assert.equal(durum.baslik, 'Dükkândakinden 205 kcal az: tavuk yağsız marine edildi');
  const lah = satir(T.tarifBul('lavas-lahmacun'));
  assert.equal(lah.hafif, false);
  assert.equal(lah.baslik, 'Dükkândakinden hafif değil: 20 kcal fazla');
  assert.match(lah.metin, /adette/);
  // Kart uygulamanın kendi sayısıyla çelişmez: tuzlu ev lahmacunu için "daha az tuz" denmez
  assert.ok(!/az tuz/.test(lah.metin) || T.tarifBul('lavas-lahmacun').deger.s < T.tarifBul('lavas-lahmacun').hafif.klasikDeger.s);
  const cig = satir(T.tarifBul('cig-kofte-ev'));
  assert.equal(cig.hafif, false);
  assert.equal(cig.baslik, 'Dükkândakinden hafif değil: kalorisi aynı');
  assert.match(cig.metin, /dürüm/);
  // Uydurma "hafif" yok: hafif olmayan iki tarifin adında "hafif" geçmez
  for (const id of ['lavas-lahmacun', 'cig-kofte-ev']) assert.ok(!/hafif/i.test(T.tarifBul(id).ad), id);
  // Varsayım notu kartta
  assert.match(T.hafifSatiri(T.tarifBul('izmir-kofte-firin')).varsayim, /60 g yağ/);
});

test('haftalık menü yeni tarifleri kullanır; hedef ölçeklemesi ±%5 ve sodyum sınırı korunur', () => {
  const yeni = new Set(Object.keys(TABLO));
  const kullanilan = new Set();
  // Tansiyonda (1.500 mg hedef, sınır 1.875) iki tuzlu ana yemek (lahmacun + dürüm) aynı güne düşerse planlayıcı başka çift dener.
  for (const [naHedef, hedefler] of [[2000, [1200, 1600, 2000, 2400, 3000]], [1500, [1500, 2000, 2400, 2800]]]) for (const hedef of hedefler) for (let w = 0; w < 6; w++) {
    const bas = T.planGunleri('2026-11-30')[0];
    const sinir = T.sodyumSiniri(naHedef);
    const g = T.otomatikDoldur(bas, hedef, w, sinir);
    const anaYemekler = Object.values(g).flatMap((x) => [x.ogle[0].t, x.aksam[0].t]);
    assert.equal(new Set(anaYemekler).size, 14, `${hedef} kcal tohum ${w}: hafta içinde ana yemek tekrar etmez`);
    for (const gun of Object.values(g)) {
      assert.ok(Math.abs(T.gunKcal(gun) - hedef) <= hedef * T.TOLERANS, `${hedef} kcal tohum ${w}: ${Math.round(T.gunKcal(gun))}`);
      assert.ok(T.gunNa(gun) <= sinir, `${hedef} kcal tohum ${w}: sodyum ${Math.round(T.gunNa(gun))} > ${sinir}`);
      for (const o of T.PLAN_OGUNLER) for (const s of gun[o]) if (yeni.has(s.t)) kullanilan.add(s.t);
    }
  }
  assert.ok(kullanilan.size >= 12, `menüde ${kullanilan.size} yeni tarif: ${[...kullanilan].join(', ')}`);
  for (const tur of ['kahvalti', 'ana', 'ara']) assert.ok([...kullanilan].some((id) => T.tarifBul(id).tur === tur), `${tur} türünden yeni tarif menüde`);
});
