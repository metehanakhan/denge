// Kalıp sözlüğü: ne yapıldığını iki kökten tanır ("kahve" + "demle") ve o işe özel kısa karşılık verir.
// Veri: js/zeka/gundelik.json "kalip" → [kök grupları, karşılıklar, olumsuz karşılıklar, dışlananlar]. Kaynak: tools/asistan-egitim/veri/gundelik/kalip.jsonl
const EMOJI = /\p{Extended_Pictographic}/u;
const OLUMSUZ = /[a-z]{2,}(m[ae](d[iu][a-z]?|dik|duk|dil[ae]r|mis[a-z]*|z|zler|yec[a-z]*|yac[a-z]*|yic[a-z]*|yiz|m|mi[sz][a-z]*)|m[iu]yo[a-z]*|m[iu]yor[a-z]*)( |$)|(^| )(yok|yoktu|degil|degildi|hic)( |$)/;
const KOK_OLUMSUZ = /m[ae]d|m[ae]m|m[iu]y|m$|yok|degil/;
let AC = null; let kaynak = null;
function ac(l) { if (kaynak === l) return AC; kaynak = l; AC = l.map(([k, c, y, x]) => ({ g: k.map((a) => a.split('|').map((b) => ` ${b}`)), c, y: y || null, x: x ? x.flatMap((a) => a.split('|')).map((b) => ` ${b}`) : null, ad: `k-${k.join('+').slice(0, 24)}` })); return AC; }
/** n: sadeleşmiş söz. Dönüş { ad, l, puan, n: olumsuz mu } ya da null. kul: son kullanılan adlar, sade: emojisiz */
export function kalipBul(n, veri, { kul = [], sade = false } = {}) {
  if (!veri || !n || n.length > 160) return null; const m = ` ${n} `; let en = null; const eksi = OLUMSUZ.test(n); const uzun = n.split(' ').length > 9;
  for (const z of ac(veri)) {
    const tek = z.g.length === 1; if (tek && uzun) continue; // uzun cümlede tek sözcük cümleyi anlatmaz
    let p = 0; let ok = true; let kokEksi = false;
    for (const g of z.g) { let u = 0; for (const b of g) { const i = b.length > u ? m.indexOf(b) : -1; if (i < 0 || (tek && m.indexOf(' ', i + b.length) - i - b.length > 6)) continue; u = b.length; if (KOK_OLUMSUZ.test(b.trim())) kokEksi = true; } if (!u) { ok = false; break; } p += u + 4; }
    if (!ok || (en && p <= en.p) || kul.includes(z.ad) || (z.x && z.x.some((b) => m.includes(b)))) continue;
    if (eksi && !z.y && !kokEksi) continue; // olumsuz söze olumlu karşılık verilmez
    const l = (eksi && z.y ? z.y : z.c).filter((t) => !sade || !EMOJI.test(t)); if (l.length) en = { ad: z.ad, l, p, g: z.g.length, eksi };
  }
  return en;
}
