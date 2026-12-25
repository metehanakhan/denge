#!/usr/bin/env node
// Menüdeki eski resimleri yeni takıma geçirecek 12'lik Gemini metinleri (tools/veri/gorsel-istek.json). Takım kullanıcının 25 Aralık kararı:
// mat arduvaz grisi tabak, çorba ve kâse yemeklerinde gri kahve taş kâse, zemin düz #808080, tam tepeden. Sahan ve güveç kendi kabında.
// Kullanım: node tools/gorsel-istek.mjs [tur no]   (resmi yerleşmiş yemeğin yanında "(var)" yazar)
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const KAP = {
  tabak: ['gri tabak', 'on the exact same matte slate-gray round ceramic plate from the reference image', 'plates'],
  kase: ['taş kâse', 'in the exact same rustic matte gray-brown stoneware ceramic bowl from the reference image', 'bowls'],
  sahan: ['bakır sahan', 'in the same round copper Turkish sahan pan with two small ornate brass handles', 'pans'],
  guvec: ['toprak güveç', 'in the same round rustic brown clay casserole dish', 'dishes'],
};
export const ISTEK = JSON.parse(readFileSync(new URL('./veri/gorsel-istek.json', import.meta.url), 'utf8'));
const adi = (id) => ISTEK.yemekler[id][0].replace(/, tam üstten$/, '');
const varMi = async () => { try { return (await import('../js/yapayGorsel.js')).YAPAY; } catch { return {}; } };
export function istekMetni(t) {
  const [, kap, k] = KAP[t.kap]; const n = t.idler.length; const [sut, sat] = n === 12 ? [4, 3] : n === 9 ? [3, 3] : [3, 2];
  return `Aynı kurallarla yeni görsel üret, yatay, ${sut} sütun ${sat} satır, ${n} yemek. Same rules, same lighting, same solid flat #808080 background as before. Every dish ${kap}. All ${k} are the same size, seen exactly from above, fully visible, centered in equal cells, never touching. The food is large.

${t.idler.map((id, i) => `${i + 1}. ${adi(id)}: ${ISTEK.yemekler[id][1]}`).join('\n')}

No cutlery, no glasses, no napkins, no grid lines, no text, no numbers.`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const v = await varMi();
  for (const t of ISTEK.turlar) if (!process.argv[2] || +process.argv[2] === t.no) {
    const b = t.idler.filter((id) => v[id]);
    console.log(`### Tur ${t.no}: ${t.ad} (${KAP[t.kap][0]}, ${t.idler.length} yemek${b.length ? `, ${b.length} tanesi var` : ''})\n\n${istekMetni(t)}\n`);
  }
}
