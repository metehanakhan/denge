#!/usr/bin/env node
// Sanal Android 15 (eski WebView): saat ve pil şeridi her tema çiftinde okunuyor mu, "Sorun bildir" posta uygulamasını açıyor mu.
//   node tools/cubuk-cihaz.mjs <klasör>   (adb PATH'te, hata ayıklama APK'sı kurulu; .github/workflows/olcum-cihaz.yml)
import { execFileSync as ex } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const C = process.argv[2] || 'cubuk', P = 'io.github.denge.saglik';
const adb = (...a) => ex('adb', a, { encoding: 'utf8', maxBuffer: 5e7, timeout: 25000, stdio: ['ignore', 'pipe', 'ignore'] });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(C, { recursive: true });
for (const i of ['POST_NOTIFICATIONS', 'ACTIVITY_RECOGNITION']) try { adb('shell', 'pm', 'grant', P, `android.permission.${i}`); } catch { /* yok */ }
// Yazılımla çizen öykünücü değişen karonun yalnız bir parçasını yenileyince eski görüntü kalıyor: kısmi çizim kapalı
adb('shell', 'echo "_ --disable-webgl --disable-partial-raster" > /data/local/tmp/webview-command-line');
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'); // öykünücünün kendi "yanıt vermiyor" penceresi görüntüyü örtmesin
adb('shell', 'am', 'set-debug-app', '--persistent', P);
const ac = () => adb('shell', 'monkey', '-p', P, '-c', 'android.intent.category.LAUNCHER', '1');
async function baglan() {
  ac(); await bekle(9000);
  let pid = '';
  for (let i = 0; i < 4 && !pid; i++) { try { pid = adb('shell', 'pidof', P).trim().split(' ')[0]; } catch { ac(); await bekle(6000); } }
  adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  let hedef = null;
  for (let i = 0; i < 25 && !hedef; i++) { try { hedef = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).find((t) => t.type === 'page'); } catch { /* daha açılmadı */ } if (!hedef) await bekle(1000); }
  const ws = new WebSocket(hedef.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let no = 0; const bekleyen = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) bekleyen.get(m.id)?.(m); });
  const cdp = (method, params = {}) => new Promise((r) => { const id = ++no; bekleyen.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  return { js: async (k) => (await cdp('Runtime.evaluate', { expression: `(async () => { ${k} })()`, awaitPromise: true, returnByValue: true })).result?.result?.value, yenile: async () => { await cdp('Page.enable'); await cdp('Page.reload'); await bekle(7000); }, kapat: () => ws.close() };
}
const cek = async (ad) => { await bekle(4500); writeFileSync(join(C, `${ad}.png`), ex('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 5e7 })); };

let t = await baglan();
console.log('WebView:', await t.js('return navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0]'));
await t.js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); store.iceAktar(JSON.stringify(d.demoVeri())); store.guncelle((s) => { s.profil.tema = 'koyu'; s.profil.hatirlatma = {}; }); return 1`);
for (const tel of ['no', 'yes']) {
  adb('shell', 'cmd', 'uimode', 'night', tel); await bekle(3000);
  for (const tema of ['koyu', 'acik']) {
    await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); (await import('/js/ui.js')).temaUygula('${tema}'); return 1`);
    console.log(tel === 'no' ? 'telefon açık' : 'telefon koyu', tema, JSON.stringify(await t.js(`const g = await import('/js/guvenliAlan.js'); return { serit: await g.cubukZemini(), yedek: document.documentElement.style.getPropertyValue('--yedek-ust') }`)));
    await cek(`${tel === 'no' ? 'telefon-acik' : 'telefon-koyu'}-uygulama-${tema}`);
  }
}
// Yeniden açılış: ilk karelerde de okunur
t.kapat(); adb('shell', 'am', 'force-stop', P); t = await baglan(); await cek('yeniden-acilis');
// Eksik karo: aynı ekran bir kaydırıştan sonra; günlükte "tile memory limits exceeded" var mı
await t.js(`const e = document.scrollingElement; e.scrollTo(0, 260); await new Promise((r) => setTimeout(r, 900)); e.scrollTo(0, 0); return 1`);
await cek('kaydirip-donunce');
console.log('karo günlüğü:', adb('logcat', '-d').split('\n').filter((l) => /tile_manager|tile memory|GL error|Out of memory|gralloc.*fail/i.test(l)).map((l) => l.slice(0, 180)).slice(-6).join('\n') || 'yok');
// Sorun bildir: yalnız posta uygulamasını açma isteği görülür, hiçbir şey gönderilmez
adb('logcat', '-c');
await t.js(`location.hash = '#/daha'; await new Promise((r) => setTimeout(r, 1500)); document.querySelector('[data-e="sorun"]').click(); return 1`);
await bekle(2500);
const istek = adb('logcat', '-d').split('\n').filter((l) => /START u0|SENDTO|mailto|ActivityNotFound/.test(l)).join('\n');
console.log('posta isteği:', /mailto|SENDTO/.test(istek) ? 'açıldı' : 'görülmedi');
// Alıcı ve konu: adres günlüğe yazılmaz, yalnız koddakiyle aynı mı bakılır (dumpsys isteğin verisini kısaltmadan tutar)
const { SORUN_ADRESI, sorunKonusu } = await import('../js/sorunBildir.js').catch(() => ({}));
if (SORUN_ADRESI) {
  const ham = `${istek}\n${adb('shell', 'dumpsys activity activities')}`, coz = (x) => { try { return decodeURIComponent(x); } catch { return x; } };
  console.log('alıcı doğru:', ham.includes(SORUN_ADRESI) || ham.includes(encodeURIComponent(SORUN_ADRESI)) ? 'evet' : 'görülemedi', '| konu doğru:', coz(ham.replace(/%(?![0-9A-Fa-f]{2})/g, '%25')).includes(sorunKonusu()) ? 'evet' : 'görülemedi');
}
await cek('sorun-bildir');
process.exit(0);
