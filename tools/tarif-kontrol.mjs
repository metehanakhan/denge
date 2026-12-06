// Yemek kaydı tarifi denetimi (KOC_PAKETI §5.5). Bir aday dosyayı (export default { id: tarif, ... }) ya da
// js/yemekTarifleri.js'i denetler: ±%10 hassasiyet, malzeme varlığı, adım kuralları.
//   node tools/tarif-kontrol.mjs [aday.mjs]
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const _hata = console.error; console.error = () => {};
const { FOODS } = await import('../js/foods.js');
const { tarifHesapla } = await import('../js/tarif.js');
console.error = _hata;
const besin = new Map(FOODS.map((f) => [f.id, f]));
const yol = process.argv[2];
const veri = yol ? (await import(pathToFileURL(resolve(yol)).href)).default : (await import('../js/yemekTarifleri.js')).YEMEK_TARIFLERI;

let hata = 0;
for (const [id, t] of Object.entries(veri)) {
  const sorun = [];
  const kayit = besin.get(id);
  if (!kayit) { console.log(`✗ ${id}: foods.js'te böyle kayıt yok`); hata++; continue; }
  for (const x of t.malzemeler || []) {
    if (!besin.has(x.fid)) sorun.push(`malzeme yok: ${x.fid}`);
    if (!(x.g > 0) || !x.o) sorun.push(`gram/ev ölçüsü eksik: ${x.fid}`);
  }
  if (!(t.porsiyon >= 1) || !(t.sure > 0) || !(t.pismisG > 0)) sorun.push('porsiyon, sure ya da pismisG eksik');
  if (!(t.gerekce?.length > 10)) sorun.push('gerekce yok');
  if (!(t.adimlar?.length >= 3 && t.adimlar.length <= 6)) sorun.push(`adım sayısı ${t.adimlar?.length}`);
  const mal = new Set((t.malzemeler || []).map((x) => x.fid));
  const gecen = new Set();
  for (const a of t.adimlar || []) {
    if (!a.m || a.m.length > 160) sorun.push(`adım boş ya da >160: ${String(a.m).slice(0, 40)}`);
    if (/·/.test(a.m)) sorun.push('adımda ara nokta (·)');
    for (const f of a.mal || []) { if (!mal.has(f)) sorun.push(`adımda tarifte olmayan malzeme ${f}`); gecen.add(f); }
    if (a.dk != null && !(a.dk >= 1 && a.dk <= 60)) sorun.push(`dk ${a.dk}`);
  }
  for (const f of mal) if (!gecen.has(f)) sorun.push(`hiçbir adımda yok: ${f}`);
  let fark = NaN, h = null;
  if (!sorun.some((s) => s.startsWith('malzeme yok'))) {
    h = tarifHesapla({ malzemeler: t.malzemeler, porsiyon: t.porsiyon, pismisG: t.pismisG });
    fark = h.yuzGram.k / kayit.k - 1;
    if (!(Math.abs(fark) <= 0.10)) sorun.push(`±%10 dışı`);
  }
  const ozet = h ? `kayıt ${kayit.k}, tarif ${h.yuzGram.k} kcal/100 g (%${(fark * 100).toFixed(1)}); P ${kayit.p}/${h.yuzGram.p} K ${kayit.c}/${h.yuzGram.c} Y ${kayit.f}/${h.yuzGram.f}; porsiyon ${h.porsiyonG} g` : '';
  console.log(`${sorun.length ? '✗' : '✓'} ${id}: ${ozet}${sorun.length ? ' — ' + sorun.join('; ') : ''}`);
  if (sorun.length) hata++;
}
console.log(`\n${Object.keys(veri).length} tarif, ${hata} sorunlu`);
process.exitCode = hata ? 1 : 0;
