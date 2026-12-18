// Ürün içerik bölümü (17 Aralık; kullanıcı: "ürün içeriğini yazalım, millet bilinçlenir"): trafik ışığı eşikleri (İngiltere
// FSA), koç notu (DSÖ şeker 50 g, tuz 5 g), besin tablosu sütunları, alerjenlerin kalın yazılması, rozetlerin yalnız kaynakta
// varsa görünmesi, içerik verisi üretimi (tools/paketli-uret.mjs detayKaydi) ve haftalık özet. Dil kuralı: suçlayıcı söz yok.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };

const { trafikIsigi } = await import('../js/calc.js');
const U = await import('../js/urunIcerik.js');
const { detayKaydi } = await import('../tools/paketli-uret.mjs');
const { FOODS, paketliYukle } = await import('../js/foods.js');
await paketliYukle();
const { DETAY } = await import('../js/urunDetay.js');

const BAR = { id: 'ornek-bar', ad: 'Örnek Protein Bar', kat: 'Paketli Atıştırmalık', k: 483, p: 30, c: 29.5, f: 26, l: 4.8, s: 200, sk: 23.7, por: [['1 paket (45 g)', 45]], barkod: '1' };
const KOLA = { id: 'ornek-kola', ad: 'Örnek Kola', kat: 'İçecekler', k: 42, p: 0, c: 10.6, f: 0, l: 0, s: 0, sk: 10.6, por: [['1 kutu (330 ml)', 330], ['1 şişe (1000 ml)', 1000]], barkod: '2' };
const YASAK = /(?<!\p{L})(aştın|aştı|başarısız|kötü|ceza|yasak|zararlı|sakın|asla)/iu;

test('trafik ışığı: FSA eşikleri, içecekte yarısı, büyük porsiyonda porsiyon sınırı', () => {
  assert.deepEqual(trafikIsigi({ yag: 3, doymus: 1.5, seker: 5, tuz: 0.3 }), { yag: 'dusuk', doymus: 'dusuk', seker: 'dusuk', tuz: 'dusuk' });
  assert.deepEqual(trafikIsigi({ yag: 17.5, doymus: 5, seker: 22.5, tuz: 1.5 }), { yag: 'orta', doymus: 'orta', seker: 'orta', tuz: 'orta' });
  assert.deepEqual(trafikIsigi({ yag: 17.6, doymus: 5.1, seker: 22.6, tuz: 1.6 }), { yag: 'yuksek', doymus: 'yuksek', seker: 'yuksek', tuz: 'yuksek' });
  assert.equal(trafikIsigi({ seker: 11.3 }, { icecek: true }).seker, 'yuksek');
  assert.equal(trafikIsigi({ seker: 10.6 }, { icecek: true }).seker, 'orta');
  // 250 g porsiyonda 100 g'da 12 g şeker orta, ama porsiyonda 30 g > 27 g: yüksek
  assert.equal(trafikIsigi({ seker: 12 }, { porsiyonG: 250 }).seker, 'yuksek');
  assert.equal(trafikIsigi({ seker: null }).seker, null);
  assert.deepEqual(U.isiklar(BAR, { dy: 7 }), { yag: 'yuksek', doymus: 'yuksek', seker: 'yuksek', tuz: 'orta' });
  assert.equal(U.isiklar(KOLA).seker, 'orta');
  assert.equal(U.icecekMi(KOLA), true);
  assert.equal(U.icecekMi(BAR), false);
});

test('koç notu: paket şekeri ve tuzu günlük sınıra göre, en çok iki cümle, suçlamaz', () => {
  const n = U.kocNotu(BAR, { dy: 7 });
  assert.ok(n.length >= 1 && n.length <= 2);
  assert.match(n[0], /Bir paketi .*protein|Bir porsiyonu|şeker/);
  // 1 L kola: 106 g şeker, sınıra yakın
  assert.match(U.kocNotu(KOLA)[0], /Bir paketi 106 g şeker içeriyor, günlük şeker sınırına \(50 g\) yakın/);
  const tuzlu = { ...BAR, sk: 1, s: 1200, p: 5, l: 1, por: [['1 paket (100 g)', 100]] };
  assert.match(U.kocNotu(tuzlu).join(' '), /günlük tuz sınırının \(5 g\) yarısı/);
  assert.match(U.kocNotu({ ...BAR, sk: 2, s: 50, p: 2, l: 1 }, { nv: 4 }).join(' '), /Çok işlenmiş bir ürün; ara sıra tüketim için/);
  // Bütün katalogda not boş değil, dil kuralına uyar
  for (const b of FOODS.filter((x) => x.barkod !== undefined)) {
    const m = U.kocNotu(b, DETAY[b.id] || {}).join(' ');
    assert.ok(m.length > 10 && !YASAK.test(m) && !/·|→/.test(m), `${b.id}: ${m}`);
  }
});

test('bölüm: tablo sütunları 100 g, porsiyon ve paket; rozet ve içindekiler yalnız veride varsa', () => {
  const bos = U.icerikHtml(BAR, {}, { tarih: '2026-12-17' });
  assert.match(bos, /<th scope="col">100 g<\/th><th scope="col">paket \(45 g\)<\/th>/);
  assert.ok(!/Doymuş yağ/.test(bos), 'doymuş yağ yoksa satır yok');
  assert.ok(!/ui-rozet|İçindekiler|Katkı maddeleri|İşlenme düzeyi/.test(bos));
  assert.match(bos, /Kaynak: Open Food Facts katkıcıları \(ODbL\), 17 Aralık 2026/);
  const tam = U.icerikHtml(BAR, { dy: 7, ic: 'Süt tozu, fındık, şeker, emülgatör (E471)', al: ['süt', 'fındık'], iz: ['yer fıstığı'], ka: ['E471'], nv: 4, ns: 'd', pm: false, tt: true, vg: false, vj: true, gl: true, kn: 'market' });
  assert.match(tam, /<b>Süt<\/b> tozu, <b>fındık<\/b>/);
  assert.match(tam, /İz miktarda içerebilir: yer fıstığı/);
  assert.match(tam, /data-katki="E471"/);
  assert.match(tam, /İşlenme düzeyi 4:<\/b> çok işlenmiş; ara sıra tüketim için/);
  assert.match(tam, /Nutri-Score <b>D<\/b>/);
  for (const r of ['Palm yağı yok', 'Tatlandırıcı içerir', 'Vejetaryen', 'Glutensiz']) assert.ok(tam.includes(r), r);
  assert.ok(!tam.includes('Vegan'));
  assert.match(tam, /Kaynak: Market etiketi/);
  assert.match(tam, /<tr class="ic"><th scope="row">Doymuş yağ<\/th><td>7<\/td><td>3,2<\/td><\/tr>/);
  const kola = U.icerikHtml(KOLA, {});
  assert.match(kola, /100 ml<\/th><th scope="col">kutu \(330 ml\)<\/th><th scope="col">şişe \(1000 ml\)/);
  assert.ok(!YASAK.test(tam.replace(/<[^>]+>/g, ' ')));
});

test('içerik verisi: manifest alanları kısa anahtarlara; yalnız kaynakta olan yazılır; her paketli ürünün kaydı tutarlı', () => {
  assert.deepEqual(detayKaydi({ doymusYag: 7.04, kaynak: 'https://x', lif: 3 }), { dy: 7, kn: 'off' });
  const d = detayKaydi({ doymusYag: null, kaynak: 'market-etiketi', lif: null, lifTahmin: 2, icindekiler: ' Süt  tozu, şeker ', alerjenler: ['süt'], izEser: 'fındık, yer fıstığı',
    katkilar: ['e 471', 'E322'], nova: 4, nutriscore: 'D', palmYagi: 'evet', tatlandirici: false, vegan: null, glutensiz: true, uretici: 'Örnek AŞ', mensei: 'Türkiye' });
  assert.deepEqual(d, { ic: 'Süt tozu, şeker', al: ['süt'], iz: ['fındık', 'yer fıstığı'], ka: ['E471', 'E322'], nv: 4, ns: 'd', pm: true, tt: false, gl: true, ur: 'Örnek AŞ', me: 'Türkiye', kn: 'market', lt: true });
  const ids = new Set(FOODS.map((b) => b.id));
  for (const [id, x] of Object.entries(DETAY)) {
    assert.ok(ids.has(id), `${id}: katalogda yok`);
    assert.ok(['off', 'market'].includes(x.kn), id);
    if (x.dy != null) assert.ok(x.dy >= 0 && x.dy <= 100, id);
  }
  assert.ok(Object.keys(DETAY).length >= 3300);
});

test('haftalık özet: son 7 günde katkılar ve çok işlenmiş oranı', async () => {
  const [a, b2] = Object.keys(DETAY);
  const { detayYukle } = U;
  const m = await detayYukle();
  m.DETAY[a] = { ...m.DETAY[a], ka: ['E471', 'E322'], nv: 4 };
  m.DETAY[b2] = { ...m.DETAY[b2], ka: ['E471'], nv: 3 };
  const gunler = { '2026-12-17': { ogun: { ogle: [{ fid: a }, { fid: b2 }, { fid: 'mercimek-corbasi' }] } }, '2026-12-01': { ogun: { aksam: [{ fid: a }] } } };
  const o = await U.haftalikIcerikOzeti(gunler, '2026-12-17');
  assert.equal(o.urun, 2);
  assert.deepEqual(o.katkilar, [['E471', 2], ['E322', 1]]);
  assert.deepEqual(o.nova, { bilinen: 2, cok: 1 });
  assert.equal(o.oran, 0.5);
});

test('gerçek veri: manifestin içerik alanları üretilen içerik dosyasında; gerçek bir üründe içindekiler, alerjen ve tatlandırıcı görünür', async () => {
  const { PAKETLI } = await import('../js/paketli.js');
  const { DETAY } = await import('../js/urunDetay.js');
  const v = Object.values(DETAY);
  for (const [k, en] of [['ic', 500], ['al', 300], ['ka', 300], ['nv', 300], ['ns', 500], ['tt', 50], ['vg', 30]]) assert.ok(v.filter((d) => d[k] != null).length >= en, `${k} az`);
  assert.ok(v.every((d) => Object.values(d).every((x) => x !== '' && x !== null && !(Array.isArray(x) && !x.length))), 'boş alan yazılmaz');
  assert.ok(PAKETLI.every((b) => b.gr), 'her markalı üründe üst grup');
  const salep = PAKETLI.find((b) => /^Tikveşli Salep$/.test(b.ad));
  const h = U.icerikHtml(salep, DETAY[salep.id]);
  assert.match(h, /İçindekiler/); assert.match(h, /mısır nişastası/); assert.match(h, /<b>süt<\/b>|<strong>süt<\/strong>|inek sütü/i);
  const tat = PAKETLI.find((b) => DETAY[b.id]?.tl?.length);
  assert.match(U.icerikHtml(tat, DETAY[tat.id]), /Tatlandırıcı: /);
});

test('fotoğraf kaynağı: kod → ad (market görselleri dahil), ürün atfı lisans ve bağlantıyla; büyük görselde sağ alt hap', async () => {
  assert.equal(U.kaynakAdi('off'), 'Open Food Facts'); assert.equal(U.kaynakAdi('migros'), 'Migros'); assert.equal(U.kaynakAdi('a101'), 'A101');
  assert.equal(U.kaynakAdi('marka'), 'Üretici'); assert.equal(U.kaynakAdi('yenimarket'), 'Yenimarket');
  const a = U.urunGorselAtif({ barkod: '8690000000017' }, { gy: 'ornek' });
  assert.equal(a.kisa, 'Open Food Facts'); assert.equal(a.lisans, 'CC BY-SA 3.0'); assert.match(a.url, /openfoodfacts\.org\/product\/8690000000017/);
  assert.equal(U.urunGorselAtif({ barkod: '1' }, { gk: 'migros' }).kisa, 'Migros');
  const h = U.kaynakHapi(a);
  assert.match(h, /class="foto-kaynak"[^>]*aria-label="Fotoğraf kaynağı: Open Food Facts"/); assert.match(h, /data-foto-atif hidden/);
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.foto-kaynak \{ position: absolute; right: 4px; bottom: 4px;[^}]*font-size: 4px;[^}]*text-size-adjust: none;[^}]*white-space: nowrap;[^}]*opacity: \.6;/);
  assert.match(css, /\.foto-atif \{[^}]*font-size: \.75rem/, 'tam atıf okunur boyutta');
  assert.match(h, /title="Fotoğraf: Open Food Facts/);
  assert.match(readFileSync(new URL('../js/besinAyrinti.js', import.meta.url), 'utf8'), /data-foto-kaynak/);
});
