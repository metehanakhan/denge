#!/usr/bin/env node
// Sıra 16 (K8 tarti-30) önce/sonra görüntüleri: Bugün'ün tamamı (sayfa boyu) ve tek koç kartının açılmış hâli.
// Profiller yalnız tools/profiller.mjs'ten (yapay veri). Tarih ve saat sahte Date ile sabit: 2026-12-09, 13:15.
//   node tools/sira16-cekim.mjs <once|sonra> [--kok <klasör>] [--genislik 390]
//   → docs/tasarim/onay/sira16/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. on/1.16.0'ın git archive çıktısı; önce görüntüsü için)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sGenislik] = ['kok', 'genislik'].map(bayrak);
const [evre = 'sonra'] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira16-cekim.mjs <once|sonra> [--kok klasör]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira16');
await mkdir(CIKTI, { recursive: true });
const GUN = '2026-12-09';
const G = Number(sGenislik) || 390;
const tarihBetigi = (saat) => `(() => {
  const Gercek = Date, [y, m, d] = ${JSON.stringify(GUN)}.split('-').map(Number);
  const fark = new Gercek(y, m - 1, d, ${saat}, 15, 0).getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;
// bugun: sayfanın tamamı. koc-acik: kısa koç kartına dokunulmuş hâl (yalnız sonra ağacında var)
const SAHNELER = [
  { id: 'bugun', profiller: ['demo', 'tarti-30'] },
  { id: 'koc-acik', profiller: ['tarti-30'], yalnizSonra: true },
];

const t = await tarayiciAc({ genislik: G, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(13) });
let n = 0, sayi = 0;
const rapor = [];
for (const e of SAHNELER) {
  if (e.yalnizSonra && evre === 'once') continue;
  for (const profil of e.profiller) for (const tema of ['gece', 'gun']) {
    const tm = tema === 'gece' ? 'koyu' : 'acik';
    await boyut(G, 915, 2, true);
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tm);
    await git(`/?c=${++n}#/bugun`); await bekle(1000);
    await js(`document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return 1;`);
    await bekle(400);
    let clip = null;
    if (e.id === 'koc-acik') {
      await js(`document.querySelector('[data-koc-ac]')?.click(); return 1;`); await bekle(700);
      clip = await js(`const x = document.querySelector('.koc-kart.kontrol-kart, .koc-kart.program-bitis, .koc-kart.kural-kart, .koc-kart.genis'); if (!x) return null; x.scrollIntoView({ block: 'center' });
        const r = x.getBoundingClientRect(), p = 16; return { x: 0, y: Math.max(0, r.top - p) + scrollY, width: innerWidth, height: r.height + 2 * p, scale: 1 };`);
      rapor.push(`${e.id} ${profil} ${tema}: ${await js(`return (document.querySelector('.koc-kart.kontrol-kart') || {}).innerText?.replace(/\\s+/g, ' ').slice(0, 160) || '(yok)'`)}`);
    } else {
      // Sayfanın tamamı: pencere sayfa boyuna uzatılır
      const h = await js(`return Math.ceil(document.documentElement.scrollHeight)`);
      await boyut(G, Math.min(h, 4000), 2, true); await bekle(500);
      const kisa = await js(`return [...document.querySelectorAll('[data-koc-ac]')].map((x) => x.dataset.kocAc).join(',') || '-'`);
      rapor.push(`${e.id} ${profil} ${tema}: yükseklik ${h}, kısa koç kartı ${kisa}`);
    }
    const { data } = await cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) });
    await writeFile(join(CIKTI, `${e.id}-${evre}-${G}-${tema}-${profil}.png`), Buffer.from(data, 'base64')); sayi++;
  }
}
await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
console.log(`${sayi} görüntü → docs/tasarim/onay/sira16/ · tarih ${GUN} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
console.log('Denetim:\n  ' + rapor.join('\n  '));
await kapat();
