// Kimlik "Mezura" kontrast denetimi: css/app.css'teki koyu (:root) ve açık (:root[data-tema="acik"]) tokenlarından
// metin/zemin çiftlerini WCAG 2.1 oranıyla hesaplar. tests/kimlik.test.mjs kullanır; doğrudan çalıştırınca
// docs/TEMA.md için Markdown tablo basar:  node tools/kimlik-kontrast.mjs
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

// [ön plan, arka plan, gerekli oran, nerede]
export const CIFTLER = [
  ['metin', 'zemin', 4.5, 'ana metin'],
  ['metin', 'yuzey', 4.5, 'gruplanmış satır metni'],
  ['soluk', 'zemin', 4.5, 'ikincil metin'],
  ['soluk', 'yuzey', 4.5, 'satır açıklaması'],
  ['vurgu-metni', 'mercan', 4.5, 'birincil düğme yazısı'],
  ['zemin', 'metin', 4.5, 'seçili çip yazısı'],
  ['vurgu-yazi', 'zemin', 4.5, 'mercan yazı (uyarı/vurgu)'],
  ['vurgu-yazi', 'yuzey', 4.5, 'mercan yazı yüzeyde'],
  ['mezura-cizgi', 'mezura', 4.5, 'mezura üstündeki rakamlar'],
  ['mezura-kenar', 'zemin', 3, 'mezura şeridinin kenarı (grafik öğe)'],
  ['hedef', 'zemin', 3, 'hedef çizgisi (grafik öğe)'],
  ['nane', 'zemin', 3, 'tamamlandı işareti (grafik öğe)'],
  ['su', 'zemin', 3, 'su bardakları (grafik öğe)'],
  ['ince', 'zemin', 1.2, 'ayırıcı (süs değil, bilgi taşımaz)'],
  ['su-metin', 'zemin', 4.5, 'su yazısı'],
  ['risk-metin', 'zemin', 4.5, 'güvenlik uyarısı'],
];

export function denetle() {
  const t = tokenlar();
  const satirlar = [];
  for (const tema of ['koyu', 'acik']) {
    for (const [on, arka, gerek, yer] of CIFTLER) {
      const a = t[tema][on], b = t[tema][arka];
      satirlar.push({ tema, on, arka, a, b, oran: a && b ? oran(a, b) : NaN, gerek, yer });
    }
  }
  return satirlar;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log('| Tema | Ön plan | Arka plan | Oran | Gerekli | Kullanım |\n|---|---|---|---|---|---|');
  for (const r of denetle()) console.log(`| ${r.tema === 'koyu' ? 'Koyu' : 'Açık'} | --${r.on} ${r.a} | --${r.arka} ${r.b} | ${r.oran.toFixed(2).replace('.', ',')} ${r.oran >= r.gerek ? '✓' : '✗'} | ${String(r.gerek).replace('.', ',')} | ${r.yer} |`);
}
