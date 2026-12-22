// Temel besinlerin kaynak satırı: tools/veri/temel-denetim.json → js/besinKaynak.js
// Çalıştır: node tools/besin-kaynak-uret.mjs   (denetim dosyası değişince; tests/besin-denetim.test.mjs eşitliği denetler)
import { readFileSync, writeFileSync } from 'node:fs';
const KOK = new URL('../', import.meta.url);
// Değeri uygulamadaki tariften ya da foods.js'teki "bileşen g + bileşen g (toplam … g)" notundan hesaplanan yemekler
export async function hesaplananlar() {
  const bos = () => {};
  globalThis.localStorage ??= { getItem: () => null, setItem: bos, removeItem: bos };
  globalThis.window ??= globalThis; globalThis.addEventListener ??= bos; globalThis.dispatchEvent ??= bos; globalThis.CustomEvent ??= class {};
  globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener: bos, createElement: () => ({}) };
  const { YEMEK_TARIFLERI } = await import('../js/yemekTarifleri.js');
  const foods = readFileSync(new URL('js/foods.js', KOK), 'utf8');
  const bilesik = [...foods.matchAll(/\(toplam \d+ g\)\n\s*\{ id: ['"]([^'"]+)/g)].map((m) => m[1]);
  return [...new Set([...Object.keys(YEMEK_TARIFLERI), ...bilesik])].sort();
}
export function kaynakMetni(hesapli, d = JSON.parse(readFileSync(new URL('tools/veri/temel-denetim.json', KOK), 'utf8'))) {
  const te = {}, tk = {}, yb = {}, tablo = [];
  for (const [id, x] of Object.entries(d.besinler)) {
    if (x.sinif === 'te') te[id] = +/(\d+) ürün/.exec(x.kaynak)[1];
    else if (x.sinif === 'tk') tk[id] = x.kaynak;
    else if (!hesapli.includes(id)) { if (!tablo.includes(x.kaynak)) tablo.push(x.kaynak); yb[id] = tablo.indexOf(x.kaynak); }
  }
  const s = (ad, o) => `const ${ad} = ${JSON.stringify(o)};\n`;
  return `// ÜRETİLDİ: node tools/besin-kaynak-uret.mjs (elle değiştirme; kaynak tools/veri/temel-denetim.json, 22 Aralık besin denetimi).
// Temel besinin değeri nereden geldi: TE Türkiye'de satılan kaç ürünün etiketi (ortanca), TK Türk çalışması ya da
// resmî kaynağı, YB yabancı resmî tablo, HESAP uygulamadaki tarifin malzemelerinden hesap. Hiçbirinde olmayan değer tahminidir ve öyle yazar.
${s('TE', te)}${s('TK', tk)}${s('TABLO', tablo)}${s('YB', yb)}const HESAP = new Set(${JSON.stringify(hesapli)});

export const kaynakSinifi = (id) => (id in TE ? 'te' : id in TK ? 'tk' : HESAP.has(id) ? 'he' : id in YB ? 'yb' : 'ta');
/** Porsiyon ve yemek sayfasındaki tek satır. */
export function kaynakNotu(id) {
  if (id in TE) return TE[id] > 1 ? \`Türkiye'de satılan \${TE[id]} ürünün etiketinden\` : 'Türkiye etiketinden';
  if (id in TK) return \`Kaynak: \${TK[id]}\`;
  if (HESAP.has(id)) return 'Ev tarifinin malzemelerinden hesaplandı, tahmini';
  if (id in YB) return \`Yabancı kaynak, tahmini: \${TABLO[YB[id]]}\`;
  return 'Tahmini değer; Türk kaynağıyla henüz doğrulanmadı';
}
`;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  writeFileSync(new URL('js/besinKaynak.js', KOK), kaynakMetni(await hesaplananlar()));
  console.log('js/besinKaynak.js yazıldı');
}
