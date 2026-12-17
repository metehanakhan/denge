#!/usr/bin/env node
// 120/widget: widget maketinden (tools/widget-maket.html) görüntü üretir.
//   node tools/widget-onizleme.mjs [--onizleme] [--onay]
//   --onizleme → native/android/widget/res/drawable-nodpi/wg_onizleme_<tur>.png (gündüz) ve drawable-night-nodpi (gece):
//                Android 11 ve altındaki widget seçicisinin previewImage'ı (12+ previewLayout gerçek yerleşimi gösterir)
//   --onay     → docs/tasarim/onay/120-widget/maket-<sahne>-<palet>-<gece|gun>.png (koordinatör onayı)
// Bağımsız; Chrome/Edge DevTools ile (tools/tarayici.mjs). Örnek veri yapaydır (maketin içinde).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const argv = process.argv.slice(2);
const hepsi = !argv.includes('--onizleme') && !argv.includes('--onay');
const t = await tarayiciAc({ genislik: 412, yukseklik: 900, olcek: 2, mobil: false });
const ac = async (sorgu) => {
  await t.cdp('Page.navigate', { url: `${t.ADRES}/tools/widget-maket.html?${sorgu}` });
  for (let i = 0; i < 40; i++) { await bekle(100); if (await t.js('return document.readyState === "complete" && !!document.querySelector("[data-wg]")').catch(() => false)) break; }
  await bekle(200);
};
const kes = async (secici, olcek) => {
  const k = await t.js(`const r = document.querySelector(${JSON.stringify(secici)}).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };`);
  const { data } = await t.cdp('Page.captureScreenshot', { format: 'png', clip: { ...k, scale: olcek }, captureBeyondViewport: true });
  return Buffer.from(data, 'base64');
};
try {
  if (hepsi || argv.includes('--onizleme')) {
    await t.cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    for (const [tema, klasor] of [['gun', 'drawable-nodpi'], ['gece', 'drawable-night-nodpi']]) {
      const hedef = join(KOK, 'native', 'android', 'widget', 'res', klasor);
      await mkdir(hedef, { recursive: true });
      await ac(`sahne=tek&palet=kiloa&tema=${tema}`);
      for (const tur of ['ozet', 'hizli', 'su', 'kilo', 'mebran']) {
        await writeFile(join(hedef, `wg_onizleme_${tur}.png`), await kes(`[data-wg="${tur}"]`, 1.5));
        console.log(`${klasor}/wg_onizleme_${tur}.png`);
      }
    }
    await t.cdp('Emulation.setDefaultBackgroundColorOverride', {});
  }
  if (hepsi || argv.includes('--onay')) {
    const hedef = join(KOK, 'docs', 'tasarim', 'onay', '120-widget');
    await mkdir(hedef, { recursive: true });
    for (const sahne of ['ekran', 'ekran2']) for (const palet of ['kiloa', 'dinamik']) for (const tema of ['gece', 'gun']) {
      await ac(`sahne=${sahne}&palet=${palet}&tema=${tema}`);
      const ad = `maket-${sahne}-${palet}-${tema}.png`;
      await writeFile(join(hedef, ad), await kes('.ekran', 2));
      console.log(ad);
    }
  }
} finally {
  await t.kapat();
}
