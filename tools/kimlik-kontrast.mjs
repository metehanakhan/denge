// Tasarım (Prompt R: Gece + Gün) kontrast denetimi: css/app.css'teki koyu (:root, "Gece") ve açık
// (:root[data-tema="acik"], "Gün") tokenlarından metin/zemin çiftlerini WCAG 2.1 oranıyla hesaplar.
// tests/kimlik.test.mjs kullanır; doğrudan çalıştırınca docs/TEMA.md için Markdown tablo basar:  node tools/kimlik-kontrast.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KOK = new URL('..', import.meta.url);
const css = () => readFileSync(new URL('css/app.css', KOK), 'utf8');

function blokTokenlari(metin, bas) {
  const i = metin.indexOf(bas);
  if (i < 0) throw new Error('blok yok: ' + bas);
  const j = metin.indexOf('\n}', i);
  const t = {};
  for (const m of metin.slice(i, j).matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})\b/g)) t[m[1]] = m[2].toUpperCase();
  return t;
}
export function tokenlar() {
  const m = css();
  const koyu = blokTokenlari(m, '\n:root {');
  return { koyu, acik: { ...koyu, ...blokTokenlari(m, ':root[data-tema="acik"] {') } };
}

const kanal = (h) => { const c = parseInt(h, 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const parlaklik = (hex) => 0.2126 * kanal(hex.slice(1, 3)) + 0.7152 * kanal(hex.slice(3, 5)) + 0.0722 * kanal(hex.slice(5, 7));
export function oran(a, b) {
  const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// [ön plan, arka plan, gerekli oran, nerede, temalar]
export const CIFTLER = [
  ['metin', 'zemin', 4.5, 'ana metin'],
  ['metin', 'yuzey-dolu', 4.5, 'kart ve alt sayfa metni'],
  ['soluk', 'zemin', 4.5, 'ikincil metin'],
  ['soluk', 'yuzey-dolu', 4.5, 'kartta ikincil metin'],
  ['birincil-yazi', 'birincil-zemin', 4.5, 'birincil düğme'],
  ['sekme-soluk', 'menu-zemin', 4.5, 'seçili olmayan sekme'],
  ['vurgu-yazi', 'zemin', 4.5, 'kalori rengi yazı'],
  ['kutu-yazi', 'kutu-kalori', 4.5, 'kalori kutusu (Gün)', ['acik']],
  ['kutu-yazi', 'kutu-adim', 4.5, 'adım kutusu (Gün)', ['acik']],
  ['kutu-yazi', 'kutu-su', 4.5, 'su kutusu (Gün)', ['acik']],
  ['kutu-yazi', 'kutu-protein', 4.5, 'protein kutusu (Gün)', ['acik']],
  ['nane', 'zemin', 3, 'adım halkası (grafik)'],
  ['su', 'zemin', 3, 'su göstergesi (grafik)'],
  ['protein', 'zemin', 3, 'protein çubuğu (grafik)', ['koyu']],
  ['mezura-kenar', 'zemin', 3, 'kilo ve ilerleme çizgisi (grafik)'],
  ['hedef', 'zemin', 3, 'hedef işareti (grafik)'],
  ['su-metin', 'zemin', 4.5, 'su yazısı'],
  ['risk-metin', 'zemin', 4.5, 'güvenlik uyarısı'],
];

export function denetle() {
  const t = tokenlar();
  const satirlar = [];
  for (const tema of ['koyu', 'acik']) {
    for (const [on, arka, gerek, yer, temalar] of CIFTLER) {
      if (temalar && !temalar.includes(tema)) continue;
      const a = t[tema][on], b = t[tema][arka];
      satirlar.push({ tema, on, arka, a, b, oran: a && b ? oran(a, b) : NaN, gerek, yer });
    }
  }
  return satirlar;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log('| Tema | Ön plan | Arka plan | Oran | Gerekli | Kullanım |\n|---|---|---|---|---|---|');
  for (const r of denetle()) console.log(`| ${r.tema === 'koyu' ? 'Gece' : 'Gün'} | --${r.on} ${r.a} | --${r.arka} ${r.b} | ${r.oran.toFixed(2).replace('.', ',')} ${r.oran >= r.gerek ? '✓' : '✗'} | ${String(r.gerek).replace('.', ',')} | ${r.yer} |`);
}
