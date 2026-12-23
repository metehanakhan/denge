// Uygulama bilgisini tek dosyada toplar: veri/uygulama/*.jsonl → js/zeka/uygulama.json
// Çalıştır: node tools/asistan-egitim/uygulama-uret.mjs [--yol]   (--yol: karttaki yolları yazar)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const D = new URL('./veri/uygulama/', import.meta.url); const cikti = new URL('../../js/zeka/uygulama.json', import.meta.url);
export const uygulamaKaynak = () => readdirSync(D).filter((f) => f.endsWith('.jsonl')).sort().flatMap((f) => readFileSync(new URL(f, D), 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x)));
const PROFIL = 'Baş harfin (sağ üst)'; const AYAR = 'Araçlar ve ayarlar';
// Karttaki yol ("Ölçüm › Sağlık › Uyku"): "yer" cümlesindeki adlardan çıkar; konuda "yol" yazılıysa o geçer
export function yolCikar(x) {
  if (x.yol) return x.yol;
  const p = x.yer.split(/(?<=[.;])\s/); let c = p[0]; if (/yuvarla\S* dokun;$/.test(c) && p[1]) c += ` ${p[1]}`;
  c = c.replace(/(iPhone\S*|Android\S*) [^“]*?ekran/, (m) => m).replace(/sağ üst(teki|ündeki)[^,;.“]*?yuvarla\S*|[Pp]rofil yuvarla\S*/g, `“${PROFIL}”`).replace(/(^|[^“\p{L}])(Bugün|İlerleme|Öğünler|Ölçüm|Araçlar ve ayarlar|Planım|Bahçem|Türkiye turu)(?=['’ ,](ekran|sekme|nde|ın|haritas| ))/gu, '$1“$2”').replace(/artı düğmesi\S*/g, '“Artı düğmesi”');
  let l = [...c.matchAll(/“([^”]+)”/g)].map((m) => m[1]).filter((m, i, a) => m.length <= 34 && !m.startsWith('…') && a.indexOf(m) === i);
  const a = l.indexOf('Artı düğmesi'); if (a > 0) l = l.slice(0, a);
  if (l[0] === 'Saatini bağla' || l[0] === 'Saatin') l = ['Bugün', PROFIL, ...l];
  if (['Profil ve hedefler', 'Hakkında ve gizlilik', 'Hatırlatmalar', 'Yedek al'].includes(l[0])) l = [AYAR, ...l];
  if (['Ev kuvvet programı', 'Giysi ölçülerim', 'Referans kıyafetlerim', 'Kendi tablonu ekle'].includes(l[0])) l = ['Ölçüm', l[0] === 'Ev kuvvet programı' ? 'Sağlık' : 'Beden', ...l];
  if (l[0] === AYAR) l = ['Bugün', PROFIL, ...l.slice(1)];
  if (l[0] === PROFIL) l = ['Bugün', ...l];
  return l.length > 1 && l.length <= 5 ? l : [];
}
const AC = (m) => m && m.replace(/^(.*?)Araçlar ve ayarlar ekran(ında|ının|ı)(?!.*yuvarla)/, (t, o, e) => (/yuvarla/.test(o) ? t : `${o}Araçlar ve ayarlar ekran${e} (Bugün’de sağ üstteki baş harfin)`));
if (process.argv[1]?.endsWith('uygulama-uret.mjs')) {
  const l = uygulamaKaynak(); const id = new Set(); for (const x of l) { if (id.has(x.id)) throw new Error(`aynı konu iki kez: ${x.id}`); id.add(x.id); }
  if (process.argv.includes('--yol')) { for (const x of l) console.log(x.id, '|', yolCikar(x).join(' › ')); process.exit(); }
  const al = (x) => Object.fromEntries(Object.entries({ id: x.id, ad: x.ad, kisa: x.kisa, soz: x.soz, ac: x.ac, acEk: x.acEk, yol: yolCikar(x), yer: AC(x.yer), ne: x.ne, nasil: x.nasil, yok: x.yok, ayrinti: x.ayrinti }).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));
  writeFileSync(cikti, JSON.stringify({ konular: l.map(al) }));
  console.log(`${l.length} konu, ${l.reduce((a, x) => a + (x.ayrinti?.length || 0), 0)} ayrıntı, ${l.filter((x) => yolCikar(x).length).length} yol`);
}
