// Kilo kartı (İnceleme 3, madde 3): az tartıda "ilk hafta" görünümü, sonra soluk tartılar + trend; y ekseni yalnız veriden.
// Profiller tools/profiller.mjs ile aynı kurulur (yeni, tarti-1/3/6/7/30). Ortak kural js/calc.js kiloOzeti.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const { store, anahtar, gunEkle } = await import('../js/store.js');
const D = await import('../js/demo.js');
const { kiloOzeti, trend, KILO_Y_EN_AZ } = await import('../js/calc.js');
const { kiloMetinleri, kiloCipi, tartiNoktalari, miniBolge, bolgeCizgi, KILO_ILK_HAFTA_NOT, yaziGenisligi } = await import('../js/charts.js');

// tools/profiller.mjs profilKodu ile aynı veri (tarayıcısız)
function profil(ad) {
  const yeni = ad === 'yeni';
  const n = yeni ? 3 : Number(ad.split('-')[1]);
  const v = D.demoVeri({ gun: yeni ? 4 : Math.max(n, 1) });
  const gunler = Object.keys(v.gunler).sort();
  const kg = yeni ? [120, 119.6, 119.1] : null;
  const gunSec = yeni ? [gunler[0], gunler[1], gunler[3]] : gunler.slice(-n);
  const eski = new Map(v.tarti.map((x) => [x.t, x.kg]));
  v.tarti = gunSec.map((t, i) => ({ t, kg: kg ? kg[i] : (eski.get(t) ?? 120 - 0.12 * i) }));
  v.tarti[0].kg = 120;
  v.program.baslangic = gunler[0];
  v.profil.kilo = v.tarti.at(-1).kg;
  v.profil.baslangicTarih = gunler[0];
  delete v.demo;
  store.iceAktar(JSON.stringify(v));
  return store.get();
}
// Elle tartı dizisi: bugünden geriye `gun` güne yayılmış kg listesi
const dizi = (kgler, gun = kgler.length) => kgler.map((kg, i) => ({ t: gunEkle(anahtar(), -Math.round(((kgler.length - 1 - i) * (gun - 1)) / Math.max(1, kgler.length - 1))), kg }));
const durum = (tarti) => ({ ...store.get(), tarti });
const yuv = (n) => Math.round(n * 10) / 10;

test('ilk hafta: 1, 3, 6 tartı (ve yeni kullanıcı) → tartı noktaları, çizgi ve bant yok', () => {
  for (const [ad, n] of [['tarti-1', 1], ['tarti-3', 3], ['tarti-6', 6], ['yeni', 3]]) {
    const s = profil(ad);
    const o = kiloOzeti(s);
    assert.equal(o.ilkHafta, true, ad);
    assert.equal(o.noktalar.length, n, ad + ' nokta sayısı');
    assert.equal(o.son.kg, s.tarti.at(-1).kg, ad + ': büyük sayı son tartı');
    assert.equal(o.koridor, null, ad + ': ilk haftada bant yok');
    assert.equal(o.haftalik, null, ad + ': ilk haftada çip yok');
    const m = kiloMetinleri(o);
    assert.equal(m.not, `${KILO_ILK_HAFTA_NOT} (${o.adet}/7)`, ad);
    assert.equal(kiloCipi(m), '', ad);
    if (n === 1) assert.equal(m.alt, 'ilk tartın');
    else assert.match(m.alt, /^ilk tartıdan [+−±]\d+,\d kg$/, ad);
  }
});

test('yeni kullanıcı (120,0 → 119,6 → 119,1 kg): büyük sayı 119,1 kg, "ilk tartıdan −0,9 kg"; trend değil', () => {
  const o = kiloOzeti(profil('yeni'));
  const m = kiloMetinleri(o);
  assert.equal(m.deger, '119,1');
  assert.equal(m.alt, 'ilk tartıdan −0,9 kg');
  assert.equal(yuv(o.ilkFark), -0.9);
  assert.ok(!/toplam|trend/.test(m.alt));
  // Y aralığı en az 1,5 kg; üç nokta da içinde
  assert.ok(o.yAralik[1] - o.yAralik[0] >= KILO_Y_EN_AZ - 1e-9);
  for (const x of o.noktalar) assert.ok(x.kg >= o.yAralik[0] && x.kg <= o.yAralik[1]);
  // Çizim (Denetim 8 / C8): üç nokta ince çizgiyle bağlı, ilk tartı hizasında kesikli taban; yalnız son değer yazılı, bant yok
  const svg = tartiNoktalari(o.noktalar, { yAralik: o.yAralik, genislik: 300, etiket: m.etiket });
  assert.equal((svg.match(/<circle/g) || []).length, 3);
  assert.equal((svg.match(/<text/g) || []).length, 1, 'yalnız son değer');
  assert.ok(svg.includes('>119,1 kg<'));
  for (const t of ['120,0 kg', '119,6 kg']) assert.ok(!svg.includes(`>${t}<`), t + ' noktanın üstünde yazmaz');
  assert.match(svg, /<polyline class="g-tarti-cizgi"/);
  assert.match(svg, /<line class="g-taban"/);
  assert.ok(!/g-koridor|g-mini-bant/.test(svg));
  assert.ok(!/NaN/.test(svg));
  assert.match(m.etiket, /120,0 kg, 119,6 kg, 119,1 kg/);
});

test('7 tartı: 10 günden kısa sürede hâlâ ilk hafta; ≥ 10 günde trend görünümü', () => {
  assert.equal(kiloOzeti(profil('tarti-7')).ilkHafta, true, 'tarti-7 profili 7 günde: ilk tartıdan bu yana 10 günden kısa');
  const s = durum(dizi([120, 119.8, 119.5, 119.6, 119.2, 119.0, 118.8], 12));
  const o = kiloOzeti(s);
  assert.equal(o.ilkHafta, false);
  assert.equal(o.son.kg, 118.8, 'büyük sayı son tartı');
  const m = kiloMetinleri(o);
  assert.equal(m.deger, '118,8');
  assert.match(m.alt, /^trend \d{3},\d kg$/);
  assert.equal(m.not, null);
  assert.ok(o.yAralik[1] - o.yAralik[0] >= KILO_Y_EN_AZ - 1e-9, 'y aralığı ≥ 1,5 kg');
  // 8 tartı ama 10 günden kısa: not tartıyı değil günü söyler (koordinatör denetimi 5)
  const sekiz = kiloOzeti(durum(dizi([120, 119.8, 119.6, 119.5, 119.3, 119.2, 119.0, 118.9], 4)));
  assert.equal(sekiz.ilkHafta, true);
  assert.equal(kiloMetinleri(sekiz).not, 'Trend 10. günden sonra belirginleşir (4/10)');
  // 8 noktada da yalnız son tartının değeri yazılır (C8)
  const svg = tartiNoktalari(sekiz.noktalar, { yAralik: sekiz.yAralik, genislik: 300 });
  assert.equal((svg.match(/<text/g) || []).length, 1);
  // 6 tartı uzun sürede bile ilk hafta (7'den az)
  assert.equal(kiloOzeti(durum(dizi([120, 119.5, 119, 118.6, 118.2, 117.9], 40))).ilkHafta, true);
});

test('30 tartı: soluk noktalar + trend; büyük sayı son tartı, altında trend; y yalnız veriden, en az 1,5 kg', () => {
  const s = profil('tarti-30');
  const o = kiloOzeti(s);
  assert.equal(o.ilkHafta, false);
  assert.equal(o.son.kg, s.tarti.at(-1).kg);
  const tr = trend(s.tarti);
  assert.equal(kiloMetinleri(o).alt, `trend ${tr.at(-1).trend.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`);
  assert.equal(o.noktalar.length, 30);
  const deg = o.noktalar.flatMap((x) => [x.kg, x.trend]);
  const mn = Math.min(...deg), mx = Math.max(...deg);
  const gen = Math.max(KILO_Y_EN_AZ, (mx - mn) * 1.2);
  assert.ok(Math.abs(o.yAralik[1] - o.yAralik[0] - gen) < 1e-9, 'aralık yalnız tartı ve trendden');
  assert.ok(o.yAralik[1] - o.yAralik[0] >= KILO_Y_EN_AZ);
  assert.ok(o.koridor?.length, 'koridor var (çizimde kırpılır)');
});

test('koridor y eksenini genişletmez: kilo artarken model düşüş bekliyor, bant aralığın dışında kalır ve kırpılır', () => {
  const kgler = Array.from({ length: 20 }, (_, i) => 120 + i * 0.05);
  const s = durum(dizi(kgler, 20));
  s.profil = { ...s.profil, hedefKilo: 90, hiz: 1 };
  const o = kiloOzeti(s);
  assert.equal(o.ilkHafta, false);
  const korMin = Math.min(...o.koridor.map((k) => k.alt));
  assert.ok(korMin < o.yAralik[0] - 0.5, `koridor (${korMin}) aralığın (${o.yAralik[0]}) altına iniyor`);
  assert.ok(o.yAralik[1] - o.yAralik[0] < 2, 'aralık veriye göre dar kaldı: ' + (o.yAralik[1] - o.yAralik[0]));
  // Büyük grafik: eksen etiketleri veri aralığında; koridor kırpma alanında
  const svg = bolgeCizgi({ noktalar: o.noktalar.map((x) => ({ t: x.t, y: x.kg })), koridor: o.koridor, trend: o.noktalar.map((x) => ({ t: x.t, y: x.trend })), yAralik: o.yAralik, birim: 'kg', genislik: 340 });
  const etiketler = [...svg.matchAll(/<text class="g-ek" x="\d+(?:\.\d)?" y="[\d.]+">([\d.,]+)<\/text>/g)].map((x) => Number(x[1].replace('.', '').replace(',', '.')));
  assert.ok(etiketler.length >= 2, 'y etiketleri');
  for (const e of etiketler) assert.ok(e >= Math.floor(o.yAralik[0]) && e <= Math.ceil(o.yAralik[1]), 'y etiketi veri dışında: ' + e);
  assert.match(svg, /<clipPath id="gk\d+">/);
  assert.match(svg, /g-ortalama g-trend/);
  assert.match(svg, /g-nokta g-soluk/);
  assert.ok(!/NaN/.test(svg));
  // Mini: koridor kırpılır, hiçbir koordinat yüksekliğin dışına taşmaz
  const kor = new Map(o.koridor.map((k) => [k.t, [k.alt, k.ust]]));
  const mini = miniBolge(o.noktalar.map((x) => x.trend), { soluk: o.noktalar.map((x) => x.kg), koridor: o.noktalar.map((x) => kor.get(x.t)), yAralik: o.yAralik, genislik: 130, yukseklik: 48 });
  const ys = [...mini.matchAll(/(?:cy="|[ML][\d.]+ )(-?[\d.]+)/g)].map((x) => +x[1]);
  assert.ok(ys.length > 10);
  for (const y of ys) assert.ok(y >= 0 && y <= 48, 'mini y taşması: ' + y);
});

test('haftalık çip: azalışta yeşil, artışta ve değişmezken nötr; asla kırmızı; metin ≤ 60 karakter', () => {
  const az = kiloOzeti(profil('tarti-30'));
  assert.equal(az.yon, 'azalis');
  const ma = kiloMetinleri(az);
  assert.match(ma.cip, /^−\d+,\d kg bu hafta$/);
  assert.equal(ma.cipSinif, 'iyi');
  assert.match(kiloCipi(ma), /class="rozet kilo-hafta iyi"/);

  const art = kiloOzeti(durum(dizi(Array.from({ length: 14 }, (_, i) => 118 + i * 0.1), 14)));
  assert.equal(art.yon, 'artis');
  const mr = kiloMetinleri(art);
  assert.match(mr.cip, /^\+\d+,\d kg bu hafta$/);
  assert.equal(mr.cipSinif, '');

  const sabit = kiloOzeti(durum(dizi(Array(14).fill(118), 14)));
  assert.equal(sabit.yon, 'sabit');
  const ms = kiloMetinleri(sabit);
  assert.equal(ms.cip, '±0,0 kg bu hafta');
  assert.equal(ms.cipSinif, '');
  for (const m of [ma, mr, ms]) {
    assert.ok(!/guvenlik|risk|kirmizi/.test(kiloCipi(m)));
    for (const t of [m.alt, m.cip, m.not].filter(Boolean)) assert.ok(t.length <= 60 && !t.includes('·'), t);
  }
});

test('uzun ara: 60 gün tartısızlıktan sonra "bu hafta" çipi yok; grafik boş kalmaz; sırasız tartılar sıralanır', () => {
  const b = anahtar();
  const eski = Array.from({ length: 30 }, (_, i) => ({ t: gunEkle(b, -90 + i), kg: 120 - i * 0.1 }));
  // 60 gün ara, bugün tek tartı
  const o1 = kiloOzeti(durum([...eski, { t: b, kg: 112 }]));
  assert.equal(o1.haftalik, null);
  assert.ok(!kiloMetinleri(o1).cip, 'uzun aradan sonra haftalık çip çıkmamalı');
  assert.ok(o1.noktalar.length >= 7, 'seyrek tartıda en az son 7 tartı çizilir');
  // 60 gündür hiç tartı yok
  const o2 = kiloOzeti(durum(eski));
  assert.equal(o2.haftalik, null);
  assert.ok(o2.noktalar.length >= 7);
  // Sırasız dizi: büyük sayı ve fark tarih sırasına göre
  const s3 = [{ t: b, kg: 118 }, { t: gunEkle(b, -5), kg: 120 }, { t: gunEkle(b, -2), kg: 119 }];
  const o3 = kiloOzeti(durum(s3));
  assert.equal(o3.son.kg, 118);
  assert.equal(yuv(o3.ilkFark), -2);
});

test('haftalık özet aynı kural: geçmiş bir haftanın sonunda o güne kadarki tartılar', () => {
  const s = profil('tarti-30');
  const a = gunEkle(anahtar(), -7);
  const o = kiloOzeti(s, { bugun: a, bas: gunEkle(a, -6) });
  assert.equal(o.son.t <= a, true);
  assert.equal(o.son.kg, s.tarti.filter((x) => x.t <= a).at(-1).kg);
  assert.equal(o.noktalar.length, 7);
  // İlk haftası içindeki bir özet ilk hafta görünümünü alır
  const ilk = kiloOzeti(s, { bugun: gunEkle(s.tarti[0].t, 5) });
  assert.equal(ilk.ilkHafta, true);
  assert.equal(ilk.noktalar.length, 6);
});

test('tartı noktaları (C8): tek etiket son noktanın sağında ve çizimin içinde; noktalar etiketin solunda; NaN yok', () => {
  const n = Array.from({ length: 9 }, (_, i) => ({ t: gunEkle(anahtar(), i - 8), kg: 120 - i * 0.2 }));
  for (const w of [110, 160, 300]) {
    const svg = tartiNoktalari(n, { yAralik: [118, 120.5], genislik: w });
    assert.ok(!/NaN/.test(svg));
    const t = [...svg.matchAll(/<text class="g-ekb" x="([\d.]+)" y="([\d.]+)" text-anchor="start">([^<]+)</g)];
    assert.equal(t.length, 1, w + ': tek etiket');
    const tx = +t[0][1];
    const cx = [...svg.matchAll(/<circle class="g-(?:nokta|son)" cx="([\d.]+)"/g)].map((m) => +m[1]);
    assert.ok(Math.max(...cx) < tx, w + ': etiket son noktanın sağında');
    assert.ok(tx + yaziGenisligi(t[0][3], 11, 600) <= w + 0.5, w + ': etiket çizimden taşmaz');
  }
  // Tek tartı: çizgi yok, taban ve etiket var
  const tek = tartiNoktalari(n.slice(0, 1), { yAralik: [118, 120.5], genislik: 300 });
  assert.ok(!/polyline/.test(tek) && /g-taban/.test(tek) && /<text/.test(tek));
  assert.equal(tartiNoktalari([], {}), '');
});
