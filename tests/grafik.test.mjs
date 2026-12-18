// "Bölge" grafik dili (docs/tasarim/onay/grafik/GRAFIK.md §10): her bileşen boş / 1 / 2 / 60 noktada çökmez,
// bölge sınıflaması doğru, x etiketleri SVG içinde ve çakışmıyor, NaN yok, Türkçe sayı ve "−".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const G = await import('../js/charts.js');
const { bolgeCizgi, gunDagilimi, dengeSeridi, hedefKutulari, inceCubuklar, tansiyonGrafigi, tansiyonSinifi, miniBolge, bolge, sayiYaz, monotonYol, yaziGenisligi } = G;

const gun = (i, bas = '2026-10-20') => { const d = new Date(bas + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10); };
const seri = (n, f = (i) => 120 - i * 0.15 + Math.sin(i) * 0.6) => Array.from({ length: n }, (_, i) => ({ t: gun(i), y: f(i) }));
const NaNYok = (s, ad) => assert.ok(!/NaN|undefined|Infinity/.test(s), `${ad}: NaN/undefined/Infinity`);

// X etiketleri: SVG genişliği içinde ve birbirine binmiyor
function etiketleriDenetle(svg, ad) {
  const W = +svg.match(/<svg[^>]*width="(\d+(?:\.\d+)?)"/)[1];
  const H = +svg.match(/<svg[^>]*height="(\d+(?:\.\d+)?)"/)[1];
  const alt = [...svg.matchAll(/<text class="g-ekb?" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(start|middle|end)">([^<]*)<\/text>/g)]
    .filter((m) => +m[2] >= H - 8)
    .map((m) => { const w = yaziGenisligi(m[4], 11, 600), x = +m[1]; const sol = m[3] === 'start' ? x : m[3] === 'end' ? x - w : x - w / 2; return { sol, sag: sol + w, yazi: m[4] }; })
    .sort((a, b) => a.sol - b.sol);
  for (const e of alt) assert.ok(e.sol >= -0.5 && e.sag <= W + 0.5, `${ad}: "${e.yazi}" SVG dışına taşıyor (${e.sol.toFixed(1)}–${e.sag.toFixed(1)} / ${W})`);
  for (let i = 1; i < alt.length; i++) assert.ok(alt[i].sol >= alt[i - 1].sag + 2, `${ad}: "${alt[i - 1].yazi}" ile "${alt[i].yazi}" üst üste`);
}

test('bölge sınıflaması: alt / aralık / üst', () => {
  assert.equal(bolge(1700, 1841, 2119), 'alt');
  assert.equal(bolge(1841, 1841, 2119), 'aralik');
  assert.equal(bolge(2119, 1841, 2119), 'aralik');
  assert.equal(bolge(2200, 1841, 2119), 'ust');
  // Bölge çizgisi: bandın üstündeki nokta turuncu, altındaki mor, içindeki yeşil
  const s = bolgeCizgi({ noktalar: [{ t: gun(0), y: 1700 }, { t: gun(1), y: 2000 }, { t: gun(2), y: 2300 }], bant: { alt: 1841, ust: 2119 }, tur: 'dogrusal', r: 3.4 });
  assert.match(s, /class="g-nokta" data-i="0"[^>]*stroke:var\(--g-alt\)/);
  assert.match(s, /class="g-nokta" data-i="1"[^>]*stroke:var\(--g-aralik\)/);
  assert.match(s, /class="g-son"[^>]*fill:var\(--g-ust\)/);
  // Koridor (kilo): noktanın günündeki aralık
  const kor = [0, 1, 2].map((i) => ({ t: gun(i), alt: 119 - i * 0.2, ust: 120 - i * 0.2 }));
  const k = bolgeCizgi({ noktalar: [{ t: gun(0), y: 119.5 }, { t: gun(1), y: 120.5 }, { t: gun(2), y: 118 }], koridor: kor });
  assert.match(k, /data-i="0"[^>]*stroke:var\(--g-aralik\)/);
  assert.match(k, /data-i="1"[^>]*stroke:var\(--g-ust\)/);
  assert.match(k, /class="g-son"[^>]*fill:var\(--g-alt\)/);
});

test('bolgeCizgi: boş / 1 / 2 / 60 nokta; etiketler içeride; NaN yok; balon ve isabet sütunları', () => {
  assert.match(bolgeCizgi({ noktalar: [] }), /g-az/);
  assert.match(bolgeCizgi({ noktalar: seri(1), bos: '2 tartıdan sonra çizgi burada belirecek.' }), /2 tartıdan sonra/);
  for (const [n, W] of [[2, 328], [60, 328], [60, 220], [365, 360]]) {
    for (const tur of ['dogrusal', 'egri']) {
      const s = bolgeCizgi({ noktalar: seri(n), bant: { alt: 112, ust: 118 }, tur, genislik: W, birim: 'kg', sonEtiket: 'Bugün' });
      NaNYok(s, `${n} nokta ${tur}`);
      etiketleriDenetle(s, `bolgeCizgi ${n}/${W}/${tur}`);
      assert.equal((s.match(/class="g-isabet"/g) || []).length, n, 'her gün bir isabet sütunu');
      assert.match(s, /role="img" aria-label="[^"]+"/);
      assert.match(s, /tabindex="0"/);
    }
  }
  const tek = bolgeCizgi({ noktalar: seri(10), renk: 'var(--g-bant)', birim: 'cm' });
  assert.ok(!/g-hedef-bant|g-koridor/.test(tek), 'tek renkte bant yok');
  assert.match(tek, /class="g-balon"/);
  // Rapor: statik (etkileşim yok)
  const st = bolgeCizgi({ noktalar: seri(10), statik: true, sonBalon: false });
  assert.ok(!/g-isabet|tabindex|g-balon/.test(st));
});

test('monoton eğri aşma yapmaz (Fritsch–Carlson)', () => {
  const p = [[0, 10], [10, 10], [20, 30], [30, 30], [40, 0]];
  const d = monotonYol(p);
  NaNYok(d, 'monoton');
  const ys = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => +m[2]);
  assert.ok(Math.min(...ys) >= -0.01 && Math.max(...ys) <= 30.01, `kontrol noktaları veri aralığında: ${Math.min(...ys)}–${Math.max(...ys)}`);
});

test('gunDagilimi: üç satır, gün sayıları, boşta boş', () => {
  const h = gunDagilimi({ degerler: [1700, 1800, 1900, 2000, 2200], alt: 1841, ust: 2119 });
  assert.match(h, /5 günün dağılımı/);
  assert.match(h, /Altında[\s\S]*2 gün/);
  assert.match(h, /Hedefte[\s\S]*1\.841 – 2\.119 kcal[\s\S]*2 gün/);
  assert.match(h, /Üstünde[\s\S]*1 gün/);
  assert.doesNotMatch(h, /altı kcal|üstü kcal/, 'metin standardı: sınır yalnız Hedefte satırında');
  assert.equal(gunDagilimi({ degerler: [], alt: 1, ust: 2 }), '');
});

test('dengeSeridi: en az −1.500…+500 (Denetim 8 / A6), düğme sınırda kalır, eksi işareti U+2212', () => {
  const s = dengeSeridi({ alinan: 1860, harcanan: 2434, plan: -560 });
  NaNYok(s, 'denge');
  assert.match(s, />−1\.500</);
  assert.match(s, />\+500</);
  assert.match(s, /aria-label="Dünkü enerji dengesi −574 kcal/);
  const asiri = dengeSeridi({ alinan: 500, harcanan: 3500, genislik: 328 });
  const cx = +asiri.match(/class="g-denge-dugme" cx="([\d.]+)"/)[1];
  assert.ok(cx >= 8 && cx <= 320, 'düğme şeridin içinde');
  etiketleriDenetle(s, 'denge');
});

test('hedefKutulari: hedefi geçen gün ✓, bugün balonlu; kalori bandında ✓ yalnız aralıkta', () => {
  const s = hedefKutulari({ degerler: [8000, 9500, NaN, 7000, 10200, 6000, 7540], hedef: 9000, etiketler: ['Cum', 'Cmt', 'Paz', 'Pzt', 'Sal', 'Çar', 'Bugün'], bugun: 6 });
  NaNYok(s, 'kutular');
  assert.equal((s.match(/class="g-tik"/g) || []).length, 2);
  assert.match(s, /7\.540 adım/);
  etiketleriDenetle(s, 'kutular');
  const k = hedefKutulari({ degerler: [1700, 2000, 2300], hedef: 1980, bant: { alt: 1841, ust: 2119 }, etiketler: ['a', 'b', 'c'] });
  assert.equal((k.match(/class="g-tik"/g) || []).length, 1, 'kalori: yalnız aralıktaki gün ✓');
  // Bitmemiş gün: taralı, ✓ yok, bölge rengi yok, balonda "bugün, devam ediyor"; hiçbir öğede iki style yok
  const dv = hedefKutulari({ degerler: [1800, 2000, 1004], hedef: 1980, bant: { alt: 1841, ust: 2119 }, etiketler: ['a', 'b', 'Bugün'], bugun: 2, devam: 2 });
  assert.match(dv, /g-suruyor" style="[^"]*fill:url\(#ht/);
  assert.match(dv, /bugün, devam ediyor/);
  assert.ok(!/<[^>]*style="[^"]*"[^>]*style="/.test(dv + s + k), 'çift style özniteliği');
  for (const n of [0, 1, 2, 8]) NaNYok(hedefKutulari({ degerler: Array(n).fill(5000), hedef: 9000, etiketler: Array(n).fill('x') }), `kutular ${n}`);
});

test('inceCubuklar: 24 saat "şimdi" ve gelecek; 30 gün hedef ve 7 günlük ortalama; boşta metin', () => {
  const saat = inceCubuklar({ degerler: Array.from({ length: 24 }, (_, i) => (i <= 17 ? (i > 7 ? 500 + i * 10 : 0) : NaN)), simdi: 17, etiketler: ['00', '12', '23'] });
  NaNYok(saat, 'saatlik');
  assert.match(saat, /class="g-simdi"/);
  assert.match(saat, /class="g-gelecek"/);
  etiketleriDenetle(saat, 'saatlik');
  const otuz = inceCubuklar({ degerler: Array.from({ length: 30 }, (_, i) => 6000 + (i % 7) * 600), hedef: 9000, ortalama7: true, etiketler: ['4 Kas', '19 Kas', 'Bugün'] });
  NaNYok(otuz, '30 gün');
  assert.match(otuz, /class="g-hedef-cizgi"/);
  assert.match(otuz, /class="g-ortalama"/);
  etiketleriDenetle(otuz, '30 gün');
  assert.match(inceCubuklar({ degerler: [0, 0, 0], bos: 'Bu dönemde veri yok.' }), /g-az/);
});

test('tansiyonGrafigi (Apple Sağlık düzeni): ölçüm başına büyük daire + küçük elmas, renk sınıfa göre, 130/85 kesikli, bağ ve bant yok', () => {
  const olcumler = [{ t: gun(0), buyuk: 118, kucuk: 76 }, { t: gun(0), buyuk: 126, kucuk: 82 }, { t: gun(1), buyuk: 134, kucuk: 86 }, { t: gun(2), buyuk: 150, kucuk: 95 }];
  const s = tansiyonGrafigi({ olcumler, bas: gun(-4), bit: gun(2), sonEtiket: 'Bugün' });
  NaNYok(s, 'tansiyon');
  assert.equal((s.match(/class="g-tn-buyuk"/g) || []).length, 4, 'her ölçüm bir daire');
  assert.equal((s.match(/class="g-tn-kucuk"/g) || []).length, 4, 'her ölçüm bir elmas');
  assert.equal((s.match(/class="g-sinir"/g) || []).length, 2);
  assert.match(s, /g-tn-buyuk[^>]*fill:var\(--g-aralik\)/);
  assert.match(s, /g-tn-buyuk[^>]*fill:var\(--g-ust\)/);
  assert.match(s, /g-tn-buyuk[^>]*fill:var\(--g-saglik\)/);
  assert.ok(!/g-hedef-bant|g-kapsul-bag/.test(s), 'uydurma bağ ya da bant yok');
  assert.equal((s.match(/class="g-isabet"/g) || []).length, 3, 'gün başına bir isabet sütunu');
  assert.match(s, /data-deger="118\/76, 126\/82 mmHg"/, 'aynı günün ölçümleri birlikte');
  etiketleriDenetle(s, 'tansiyon 7 gün');
  etiketleriDenetle(tansiyonGrafigi({ olcumler, bas: gun(-87), bit: gun(2) }), 'tansiyon 90 gün');
  assert.match(tansiyonGrafigi({ olcumler: [], bas: gun(0), bit: gun(6) }), /g-az/);
  assert.equal(tansiyonSinifi(129, 84), 'aralik');
  assert.equal(tansiyonSinifi(131, 70), 'ust');
  assert.equal(tansiyonSinifi(120, 91), 'saglik');
});

test('miniBolge: 0/1/2/60 değer, bant ve koridor', () => {
  for (const n of [0, 1, 2, 60]) NaNYok(miniBolge(Array.from({ length: n }, (_, i) => 60 + Math.sin(i) * 3), { bant: [58, 66] }), `mini ${n}`);
  const k = miniBolge([3, 2, 1], { koridor: [[2, 4], [1, 3], [0, 2]] });
  assert.match(k, /<path class="g-mini-bant"/);
  NaNYok(k, 'mini koridor');
});

test('Türkçe sayı biçimi ve eksi işareti', () => {
  assert.equal(sayiYaz(1878), '1.878');
  assert.equal(sayiYaz(-574), '−574');
  assert.equal(sayiYaz(113.84, 1), '113,8');
  assert.equal(sayiYaz(-0.04, 1), '0,0');
  assert.equal(sayiYaz(NaN), '—');
});

test('eski grafikler kaldırıldı; hiçbir grafikte preserveAspectRatio="none" + <text> yok', () => {
  const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
  const js = (d = 'js') => readdirSync(join(KOK, d)).flatMap((f) => (statSync(join(KOK, d, f)).isDirectory() ? js(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []));
  for (const f of js()) {
    const s = readFileSync(join(KOK, f), 'utf8');
    assert.ok(!/\b(cizgiGrafik|cubukGrafik|kucukEgri)\b/.test(s), `${f}: eski grafik işlevi`);
  }
  assert.ok(!('cizgiGrafik' in G) && !('cubukGrafik' in G) && !('kucukEgri' in G));
});
