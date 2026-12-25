#!/usr/bin/env node
// Kesilmiş yapay zekâ resimlerini uygulamaya bağlar. Önce: python3 tools/tabak-kirp.py <kare.jpg> 4x3 id,id,… --yaz
// Sonra: node tools/yapay-yerlestir.mjs id id …
// Yaptıkları: js/yapayGorsel.js'e kaydı ekler; eski fotoğrafın kaynak satırını, hazırlık ayarını ve görsel kaydını siler (o fotoğraf artık
// uygulamada yok); docs/gorsel/KAYNAKLAR.md'ye üretim satırını yazar; js/fotoKaynak.js'i ve besin kaynak satırlarını yeniler.
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ISTEK } from './gorsel-istek.mjs';
import { YAPAY } from '../js/yapayGorsel.js';

const kok = new URL('..', import.meta.url); const yol = (y) => new URL(y, kok);
const oku = (y) => readFileSync(yol(y), 'utf8'); const yaz = (y, s) => writeFileSync(yol(y), s);
const idler = process.argv.slice(2).flatMap((x) => x.split(',')).filter(Boolean);
if (!idler.length) { console.log('kullanım: node tools/yapay-yerlestir.mjs id id …'); process.exit(1); }
const kayit = { ...YAPAY };
for (const id of idler) {
  const [alt, , pay = ''] = ISTEK.yemekler[id] || [];
  if (!alt) throw new Error(`${id}: tools/veri/gorsel-istek.json'da yok`);
  for (const y of [`img/yemek/${id}.webp`, `img/yemek/k/${id}.webp`]) if (!existsSync(yol(y))) throw new Error(`${y} yok`);
  kayit[id] = pay ? [alt, pay] : [alt];
}
const bas = oku('js/yapayGorsel.js').split('export const YAPAY')[0];
yaz('js/yapayGorsel.js', `${bas}export const YAPAY = {\n${Object.entries(kayit).map(([k, v]) => `  '${k}': [${v.map((x) => `'${x.replace(/'/g, '’')}'`).join(', ')}],`).join('\n')}\n};\n`);

// Eski görsel kayıtları (kendi satırı ve bu resmi paylaşacak kayıtların satırı)
const hepsi = new Set(Object.entries(kayit).flatMap(([k, [, p = '']]) => [k, ...p.split(' ').filter(Boolean)]));
let g = oku('js/yemekGorsel.js'); const b = g.indexOf('export const YEMEK_GORSELLERI = {'); const s = g.indexOf('\n};', b);
g = g.slice(0, b) + g.slice(b, s).split('\n').filter((l) => { const m = /^ {2}'?([^':\s]+)'?: \{.*\},/.exec(l); return !(m && hepsi.has(m[1])); }).join('\n') + g.slice(s);
yaz('js/yemekGorsel.js', g);
for (const [d, k] of [['tools/gorsel-ayar.json', 'yemekler'], ['tools/urun-ayar.json', 'urunler']]) {
  const j = JSON.parse(oku(d)); const n = j[k].length; j[k] = j[k].filter((y) => !hepsi.has(y.id));
  if (j[k].length !== n) yaz(d, `${JSON.stringify(j, null, 2)}\n`);
}
const BASLIK = '## Yapay zekâ ile üretilen yemek resimleri';
let md = oku('docs/gorsel/KAYNAKLAR.md');
// Paketli ürün türü görseli (img/urun/tur) eski fotoğraftan hazırlanmışsa fotoğrafın kaydı o dosyanın adıyla kalır
let tur = oku('tools/veri/urun-tur.json'); const tasinan = [];
for (const l of md.split('\n')) {
  const m = /^\| `img\/yemek\/([a-z0-9-]+)\.webp` \|/.exec(l); if (!m || !hepsi.has(m[1]) || l.includes('Yapay zekâ üretimi')) continue;
  tur = tur.replace(new RegExp(`"([a-z0-9-]+)": \\{"kaynakDosya": "img/yemek/${m[1]}\\.webp"`, 'g'), (_, ad) => { tasinan.push(l.replace(`img/yemek/${m[1]}.webp`, `img/urun/tur/${ad}.webp`)); return `"${ad}": {"kaynakDosya": "img/urun/tur/${ad}.webp"`; });
}
yaz('tools/veri/urun-tur.json', tur);
const TASI = '## Paketli ürün görsellerinin fotoğrafları';
if (tasinan.length) {
  const k = md.indexOf(BASLIK); const son = k >= 0 ? md.slice(k) : ''; let on = (k >= 0 ? md.slice(0, k) : md).trimEnd();
  if (!on.includes(TASI)) on += `\n\n${TASI}\n\nYemek kaydında yerini üretilen resme bırakan, ama paketli ürünün tür görselinde duran fotoğraflar.\n\n| Dosya | Yemek | Kaynak sayfa | Fotoğrafçı | Lisans | Not |\n|---|---|---|---|---|---|`;
  md = `${on}\n${tasinan.join('\n')}\n\n${son}`;
}
// Kaldırılan fotoğrafların kaydı ayrı dosyada durur: hafif tarif tabakları (img/tarif) bu fotoğraflardan kesilmiş parçalar taşır
const ESKI = 'docs/gorsel/KAYNAKLAR-eski.md'; const eski = existsSync(yol(ESKI)) ? oku(ESKI) : '# Yemek kaydından kalkan fotoğraflar\n\nYerini üretilen resme bıraktı. Hafif tarif tabaklarında (`img/tarif/`) parçaları durduğu için kaynağı ve lisansı burada tutulur.\n\n| Dosya (artık yok) | Yemek | Kaynak sayfa | Fotoğrafçı | Lisans | Not |\n|---|---|---|---|---|---|\n';
const giden = md.split('\n').filter((l) => { const m = /^\| `img\/yemek\/([a-z0-9-]+)\.webp` \|/.exec(l); return m && hepsi.has(m[1]) && !l.includes('Yapay zekâ üretimi') && !eski.includes(l); });
if (giden.length) yaz(ESKI, `${eski.trimEnd()}\n${giden.join('\n')}\n`);
for (const id of hepsi) if (!kayit[id]) for (const y of [`img/yemek/${id}.webp`, `img/yemek/k/${id}.webp`]) rmSync(yol(y), { force: true });
const i = md.indexOf(BASLIK); if (i >= 0) md = md.slice(0, i);
md = md.split('\n').filter((l) => { const m = /^\| `img\/yemek\/([a-z0-9-]+)\.webp` \|/.exec(l); return !(m && hepsi.has(m[1])); }).join('\n').trimEnd();
md += `\n\n${BASLIK}

Bu resimler fotoğraf değildir. Uygulamanın sahibi 25 Aralık 2026'dan başlayarak Gemini'de tek takımla üretti (mat gri tabak, taş kâse, bakır sahan); \`tools/tabak-kirp.py\` tabağı kareden kesti, ölçeğini ve gölgesini sete uydurdu. İstek metinleri: \`tools/gorsel-istek.mjs\`. Uygulamada kapakta "temsilî" yazar.

| Dosya | Yemek (\`foods.js\` id) | Kaynak sayfa | Üreten | Lisans | Not |
|---|---|---|---|---|---|
${Object.entries(kayit).map(([k, [alt, p]]) => `| \`img/yemek/${k}.webp\` | \`${k}\` | Yapay zekâ üretimi | Uygulamanın sahibi (Gemini) | Kendi üretimimiz | ${alt}${p ? `; aynı resim: ${p.split(' ').map((x) => `\`${x}\``).join(', ')}` : ''} |`).join('\n')}\n`;
yaz('docs/gorsel/KAYNAKLAR.md', md);
for (const t of ['tools/foto-kaynak-uret.mjs', 'tools/besin-kaynak-uret.mjs']) execFileSync(process.execPath, [t], { cwd: kok, stdio: 'inherit' });
console.log(`${idler.length} resim bağlandı, toplam ${Object.keys(kayit).length}`);
