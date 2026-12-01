// Görsel kimlik "Mezura" kabul testleri (docs/kimlik/KIMLIK.md "Kabul").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { denetle } from '../tools/kimlik-kontrast.mjs';

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const oku = (p) => readFileSync(join(KOK, p), 'utf8');
const css = oku('css/app.css');
const kurallar = () => css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((k) => k.trim()).filter(Boolean);

test('kimlik: CSS\'te gölge yok (odak halkası hariç)', () => {
  const kotu = kurallar().filter((k) => /box-shadow/.test(k) && !/:focus/.test(k.split('{')[0]));
  assert.deepEqual(kotu.map((k) => k.split('{')[0].trim()), []);
});

// Keskin geçişli (degrade değil) renk bölmeleri ve maske: anlam taşıyan skala, yarım dolu kutu, kamera kılavuz çizgisi, solma maskesi
const DEGRADE_IZINLI = ['.skala', '.sm-kutu.yarim', '.vizor-cizgi', '.plan-onizleme'];
test('kimlik: CSS\'te linear-gradient yok (keskin geçişli bölmeler hariç)', () => {
  const kotu = kurallar().filter((k) => /linear-gradient/.test(k) && !DEGRADE_IZINLI.includes(k.split('{')[0].trim().split(/[\s,]/)[0] === '.sm-kutu.yarim' ? '.sm-kutu.yarim' : k.split('{')[0].trim()));
  assert.deepEqual(kotu.map((k) => k.split('{')[0].trim()), []);
});

test('kimlik: büyük harfli etiket yok', () => {
  assert.ok(!/text-transform:\s*uppercase/.test(css));
});

test('kimlik: bütün metin/zemin çiftleri AA (büyük yazı ve grafik öğe 3:1)', () => {
  const kotu = denetle().filter((r) => !(r.oran >= r.gerek));
  assert.deepEqual(kotu.map((r) => `${r.tema} --${r.on}/--${r.arka} ${r.oran.toFixed(2)} < ${r.gerek}`), []);
});

test('kimlik: Archivo yazı tipi yerelde, önbellekte ve lisanslı', () => {
  for (const f of ['fonts/archivo-latin.woff2', 'fonts/archivo-latin-ext.woff2', 'fonts/ARCHIVO-OFL.txt']) assert.ok(statSync(join(KOK, f)).size > 1000, f);
  assert.match(css, /font-family: 'Archivo'/);
  assert.match(css, /font-display: swap/);
  const sw = oku('sw.js');
  assert.ok(sw.includes("'./fonts/archivo-latin.woff2'") && sw.includes("'./fonts/archivo-latin-ext.woff2'"), 'sw önbelleği');
  assert.match(oku('docs/LISANSLAR.md'), /Archivo[\s\S]*SIL Open Font License/);
  const toplam = ['archivo-latin.woff2', 'archivo-latin-ext.woff2'].reduce((t, f) => t + statSync(join(KOK, 'fonts', f)).size, 0);
  assert.ok(toplam <= 180 * 1024, `yazı tipi ${Math.round(toplam / 1024)} KB > 180 KB`);
});

// Kullanıcı metinleri: düğme/bağlantı oku ve emoji yok (JS içindeki dizgeler; yorumlar hariç)
const jsDosyalari = (d = 'js') => readdirSync(join(KOK, d)).flatMap((f) => (statSync(join(KOK, d, f)).isDirectory() ? jsDosyalari(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []));
const dizgeler = (kaynak) => {
  const temiz = kaynak.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  return [...temiz.matchAll(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)].map((m) => m[0]);
};
const EMOJI = /\p{Emoji_Presentation}/u;
test('kimlik: kullanıcı metinlerinde → ve emoji yok', () => {
  const kotu = [];
  for (const f of jsDosyalari()) for (const d of dizgeler(oku(f))) if (d.includes('→') || EMOJI.test(d)) kotu.push(`${f}: ${d.slice(0, 70)}`);
  assert.deepEqual(kotu, []);
});

// ---------- Bileşen: mezura ----------
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { dataset: {} }, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const ui = await import('../js/ui.js');

test('mezura: çentikler, hedef çizgisi, %8 uzama, nötr aşım, erişilebilir etiket', () => {
  const m = ui.mezura({ deger: 918, hedef: 2120 });
  assert.match(m, /role="img"/);
  assert.match(m, /aria-label="918 \/ 2\.120 kcal"/);
  assert.match(m, /class="mz-hedef"/);
  assert.match(m, />hedef 2\.120 kcal</);
  // 0 … 2.289,6 arası her 50 kcal'de bir çentik: 46 çizgi + hedef çizgisi
  const cizgi = (m.match(/<line /g) || []).length;
  assert.equal(cizgi, 46 + 1);
  // Dolu çentikler 0…900 (19 adet); 0–hedef arası bütün etiketler var (2.000 hedef çizgisine çarpar: çentiğin soluna)
  assert.equal((m.match(/<g class="mz-cent">(.*?)<\/g>/)[1].match(/<line /g) || []).length, 19);
  const etiketler = (svg, sinif) => [...svg.match(new RegExp(`<g class="${sinif}"[^>]*>(.*?)</g>`))[1].matchAll(/<text[^>]*>([^<]+)</g)].map((x) => x[1]);
  assert.deepEqual(etiketler(m, 'mz-dis'), ['500', '1.000', '1.500', '2.000']);
  assert.match(m, /<text x="[\d.]+" y="[\d.]+" text-anchor="end">2\.000</);
  // Kullanıcı hatası (1 Aralık): değer 1.112, hedef 1.950 → sarı kenar 1.000'in üstünden geçse de rakam kaybolmaz;
  // aynı rakamlar dolu alana kırpılmış lacivert kopyada da var (clipPath)
  const k = ui.mezura({ deger: 1112, hedef: 1950 });
  assert.deepEqual(etiketler(k, 'mz-dis'), ['500', '1.000', '1.500']);
  assert.deepEqual(etiketler(k, 'mz-ic'), ['500', '1.000', '1.500']);
  const kid = k.match(/<clipPath id="([^"]+)"><rect class="mz-kirp" x="2" y="0" width="([\d.]+)"/);
  assert.ok(kid && k.includes(`clip-path="url(#${kid[1]})"`), 'lacivert kopya dolu alana kırpılı');
  assert.equal(+kid[2], +k.match(/class="mz-dolu"[^>]*width="([\d.]+)"/)[1], 'kırpma genişliği = dolu genişlik');
  assert.match(k, />hedef 1\.950 kcal</);
  assert.match(ui.mezura({ deger: 50, hedef: 153, adim: 10, etiket: 50, birim: 'g protein' }), />hedef 153 g</);
  // Aşım: şerit hedefin %8 ötesinde durur, kırmızı yok
  const a = ui.mezura({ deger: 5000, hedef: 2000 });
  const g = +a.match(/class="mz-dolu"[^>]*width="([\d.]+)"/)[1];
  assert.ok(Math.abs(g - (360 - 4)) < 0.5, 'tam uzunluk: ' + g);
  assert.ok(!/risk|kirmizi|#EF4444/.test(a));
  // İlerleme ve açılış sınıfları; yazısız küçük şerit
  assert.match(ui.mezura({ deger: 900, hedef: 2000, once: 600 }), /class="mezura ilerle"[\s\S]*--mz-once:/);
  assert.match(ui.mezura({ deger: 900, hedef: 2000, acilis: true }), /class="mezura acilis"/);
  assert.ok(!/mz-hedef-yazi/.test(ui.mezura({ deger: 89, hedef: 153, adim: 10, etiket: 50, bant: 20, yazi: false, birim: 'g' })));
  assert.equal(ui.mezura({ deger: 1, hedef: 0 }), '');
});

// Halka yalnızca gerçekten döngüsel olan şeyde: aralıklı oruç saati (Daha). Kalori, makro, hedef kilo, bütçe mezurada.
const HALKA_IZINLI = { 'js/views/daha.js': 'aralıklı oruç saati (24 saatlik döngü)' };
test('kimlik: halka() yalnızca izinli yerlerde', () => {
  const kullanan = jsDosyalari().map((f) => f.split('\\').join('/')).filter((f) => f !== 'js/ui.js' && /(^|[^.\w])halka\(\{/.test(oku(f)));
  assert.deepEqual(kullanan.filter((f) => !HALKA_IZINLI[f]), []);
  assert.ok(kullanan.includes('js/views/daha.js'), 'oruç saati halkası');
});
