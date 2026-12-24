// Tasarım kabul testleri (Prompt R, docs/tasarim/yeni/YENIDEN_TASARIM.md §5).
// "Mezura" kimliğinin gölge/degrade/mezura şeridi testleri kalktı; birim, yazım ve erişilebilirlik kuralları sürüyor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { denetle } from '../tools/kimlik-kontrast.mjs';

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const oku = (p) => readFileSync(join(KOK, p), 'utf8');
const css = oku('css/app.css');

test('tasarım: büyük harfli etiket yok', () => {
  assert.ok(!/text-transform:\s*uppercase/.test(css));
});

test('tasarım: Gece ve Gün metin/zemin çiftleri AA (grafik öğe 3:1)', () => {
  const kotu = denetle().filter((r) => !(r.oran >= r.gerek));
  assert.deepEqual(kotu.map((r) => `${r.tema} --${r.on}/--${r.arka} ${r.oran.toFixed(2)} < ${r.gerek}`), []);
});

test('tasarım: Onest gövde, Unbounded 600 yalnız karşılama ve sahnenin büyük sayısı; Archivo kalktı; yerelde, önbellekte, lisanslı', () => {
  const dosyalar = ['onest-latin.woff2', 'onest-latin-ext.woff2', 'unbounded-600-latin.woff2', 'unbounded-600-latin-ext.woff2'];
  for (const f of dosyalar) assert.ok(statSync(join(KOK, 'fonts', f)).size > 1000, f);
  for (const f of ['ONEST-OFL.txt', 'UNBOUNDED-OFL.txt']) assert.ok(existsSync(join(KOK, 'fonts', f)), f);
  assert.ok(!existsSync(join(KOK, 'fonts', 'archivo-latin.woff2')) && !/Archivo/.test(css), 'Archivo kalmamalı');
  assert.match(css, /font-family: 'Onest'/);
  assert.match(css, /font-family: 'Unbounded'/);
  const sw = oku('sw.js');
  for (const f of dosyalar) assert.ok(sw.includes(`'./fonts/${f}'`), 'sw önbelleği: ' + f);
  const lis = oku('docs/LISANSLAR.md');
  assert.match(lis, /Onest[\s\S]*SIL Open Font License/);
  assert.match(lis, /Unbounded[\s\S]*SIL Open Font License/);
  const toplam = dosyalar.reduce((t, f) => t + statSync(join(KOK, 'fonts', f)).size, 0);
  assert.ok(toplam <= 80 * 1024, `yazı tipleri ${Math.round(toplam / 1024)} KB > 80 KB (Archivo 172 KB'tı)`);
  // Unbounded yalnız karşılamada ve "Ufuk" dilinde ekranın tek büyük sayısında (docs/tasarim/UFUK.md)
  const kullanan = css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').filter((k) => /Unbounded/.test(k.split('{')[1] || '')).map((k) => k.split('{')[0].trim()).filter((x) => x !== '@font-face');
  assert.ok(kullanan.length && kullanan.every((s) => /karsilama|\.gok|\.bh-soz|\.gun-madalya|\.gorev-satir\.bitti/.test(s)), 'Unbounded yalnız karşılama ve sahne sayısı: ' + kullanan.join(' | '));
});

// Kullanıcı metinleri: düğme/bağlantı oku ve emoji yok (JS içindeki dizgeler; yorumlar hariç)
const jsDosyalari = (d = 'js') => readdirSync(join(KOK, d)).flatMap((f) => (statSync(join(KOK, d, f)).isDirectory() ? jsDosyalari(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []));
const dizgeler = (kaynak) => {
  const temiz = kaynak.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  return [...temiz.matchAll(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)].map((m) => m[0]);
};
const EMOJI = /\p{Emoji_Presentation}/u;
// İstisna: koç kartının yaptık kutusunda değişim oku ("Günlük hedefin 2.020 → 2.140 kcal", UYARI_KARTLARI, onaylı)
const DEGISIM_OKU = /^`Günlük hedefin \$\{[^}]+\} → \$\{[^}]+\} kcal`$/;
// İstisna: Mebran'ın takılmaları (kullanıcı isteği, 22 Aralık: arada gülücük); gülücük yalnız bu dosyalarda, → onlarda da yok
const GULUCUK = /mebra(Espri|Saat|Gunluk|Ben|Hediye|Turkiye)\.js$/;
test('tasarım: kullanıcı metinlerinde → ve emoji yok', () => {
  const kotu = [];
  for (const f of jsDosyalari()) for (const d of dizgeler(oku(f))) if ((d.includes('→') && !DEGISIM_OKU.test(d)) || (EMOJI.test(d) && !GULUCUK.test(f))) kotu.push(`${f}: ${d.slice(0, 70)}`);
  assert.deepEqual(kotu, []);
});

// ---------- Bileşen: ilerleme çubuğu (eski mezura() adı korunur) ----------
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: { dataset: {} }, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const ui = await import('../js/ui.js');

test('çubuk: konu rengi, erişilebilir etiket, doluluk, çentiksiz (Denetim 8 / C13), birimli hedef yazısı, nötr aşım', () => {
  const m = ui.mezura({ deger: 918, hedef: 2020 });
  assert.match(m, /role="img"/);
  assert.match(m, /aria-label="918 \/ 2\.020 kcal"/);
  assert.match(m, /class="mezura konu-kalori/);
  const dolu = +m.match(/class="cg-dolu"[^>]*style="width:([\d.]+)%/)[1];
  assert.ok(Math.abs(dolu - (918 / 2020) * 100) < 0.1, 'doluluk: dolu çubuk = hedef ' + dolu);
  assert.ok(!/cg-hedef/.test(m), 'C13: lejantsız çentik yok');
  assert.match(m, />hedef 2\.020 kcal</);
  assert.match(ui.mezura({ deger: 50, hedef: 142, birim: 'g protein', konu: 'protein' }), /konu-protein[\s\S]*>hedef 142 g</);
  assert.ok(!/cg-yazi/.test(ui.mezura({ deger: 89, hedef: 153, yazi: false, birim: 'g' })));
  // Aşım: çubuk dolu, kırmızı yok; turuncu yalnız asim isteyen çubukta (protein gibi alt sınırda değil)
  const a = ui.mezura({ deger: 5000, hedef: 2000 });
  assert.equal(+a.match(/class="cg-dolu"[^>]*style="width:([\d.]+)%/)[1], 100);
  assert.ok(!/risk|#EF4444/.test(a));
  assert.ok(!/ asim/.test(a), 'asim verilmezse turuncu yok');
  assert.match(ui.mezura({ deger: 5000, hedef: 2000, asim: true }), /class="mezura konu-kalori asim"/);
  assert.ok(!/ asim/.test(ui.mezura({ deger: 1900, hedef: 2000, asim: true })), 'hedefin altında turuncu yok');
  assert.match(ui.mezura({ deger: 900, hedef: 2000, once: 600 }), /class="mezura konu-kalori ilerle"[\s\S]*--cg-once:/);
  assert.match(ui.mezura({ deger: 900, hedef: 2000, acilis: true }), /class="mezura konu-kalori acilis"/);
  assert.equal(ui.mezura({ deger: 1, hedef: 0 }), '');
});

test('yazı tipi: css yorumları dengeli; yorum dışı metin ilk @font-face\'i (Onest latin) yutmaz', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  const yalin = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/\/\*|\*\//.test(yalin), 'fazladan yorum işareti: öncesindeki metin kural başlığı sayılır ve sonraki kural düşer');
  assert.ok(yalin.trimStart().startsWith("@font-face { font-family: 'Onest'"), 'dosya ilk kural olarak Onest ile başlamalı');
});
