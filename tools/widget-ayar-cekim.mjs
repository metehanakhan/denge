#!/usr/bin/env node
// 120/widget: Ayarlar > Görünüm > "Ana ekran widget'ları" (yalnız APK) onay görüntüleri. APK, sahte bir Capacitor
// nesnesiyle taklit edilir (isNativePlatform: true, KiloaWidget eklentisi bellek içi). Profil: tools/profiller.mjs demo (yapay).
//   node tools/widget-ayar-cekim.mjs → docs/tasarim/onay/120-widget/ayar-<satir|sayfa|web>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '120-widget');
await mkdir(CIKTI, { recursive: true });
const SAHTE_APK = `window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { KiloaWidget: {
  durum: async () => ({ sabitleme: true, ekli: { ozet: 1, hizli: 0, su: 1, kilo: 0, mebran: 0 } }), yaz: async () => {}, kuyruk: async () => ({ ogeler: [] }),
  kuyrukSil: async () => {}, bekleyen: async () => ({}), addListener: async () => ({ remove() {} }), sabitle: async () => ({ istendi: true }) } } };`;
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git, boyut, kapat, cdp } = t;
let n = 0;
try {
  for (const tema of ['gece', 'gun']) {
    await boyut(390, 844, 2, true);
    const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: SAHTE_APK });
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, 'demo', tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/daha`); await bekle(1200);
    console.log(await js(`const b = document.querySelector('[data-e="widget"]'); if (!b) return 'satır yok'; b.scrollIntoView({ block: 'center' }); return 'satır';`));
    await bekle(400);
    await writeFile(join(CIKTI, `ayar-satir-${tema}.png`), await t.goruntu());
    console.log(await js(`document.querySelector('[data-e="widget"]').click(); return 'açıldı';`));
    await bekle(1200);
    await writeFile(join(CIKTI, `ayar-sayfa-${tema}.png`), await t.goruntu());
    // Web (Capacitor yok): Görünüm grubunda satır yok
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    await git(`/?w=${++n}#/daha`); await bekle(1200);
    console.log('web:', await js(`const g = document.querySelector('[data-ds-grup="gorunum"]'); g?.scrollIntoView({ block: 'center' }); return document.querySelector('[data-e="widget"]') ? 'SATIR VAR (hata)' : 'satır yok (doğru)';`));
    await bekle(400);
    await writeFile(join(CIKTI, `ayar-web-${tema}.png`), await t.goruntu());
  }
  console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
} finally {
  await kapat();
}
