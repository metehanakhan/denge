// APK'nın WebView'ında gerçek kıstırma: node dene.mjs <ad> <çıktı klasörü>
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { profilYukle } from '../profiller.mjs';
const [, , ad, cikti] = process.argv, sh = (k) => execSync(k, { encoding: 'utf8' }), bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const PAKET = process.env.PAKET;
let sayfa;
for (let i = 0; i < 60 && !sayfa; i++) { await bekle(1000); try { const pid = sh(`adb shell pidof ${PAKET}`).trim(); sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`); sayfa = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((x) => x.type === 'page'); } catch { /* daha açılmadı */ } }
if (!sayfa) throw new Error('WebView bulunamadı');
const ws = new WebSocket(sayfa.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let n = 0; const bekleyen = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); bekleyen.get(m.id)?.(m); };
const cdp = (method, params = {}) => new Promise((r, x) => { const id = ++n; bekleyen.set(id, (m) => (m.error ? x(new Error(method + ' ' + JSON.stringify(m.error))) : r(m.result))); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => x(new Error(method + ' zaman aşımı')), 90000); });
const js = async (kod) => { const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${kod} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
const ek = (x) => writeFileSync(`${cikti}/${ad}-${x}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 5e7 }));
await bekle(4000);
console.log(ad, 'WebView', (await cdp('Browser.getVersion').catch(() => ({}))).product, await js('return JSON.stringify({ gorus: document.querySelector("meta[name=viewport]").content, ta: getComputedStyle(document.documentElement).touchAction, W: innerWidth, H: innerHeight, apk: !!window.Capacitor?.isNativePlatform?.() });'));
const kistir = async (yer) => {
  const o = await js('return [innerWidth, innerHeight];');
const X = Math.round(o[0] / 2), Y = Math.round(o[1] * .45), p = (d) => [{ x: X, y: Y - d, id: 0 }, { x: X, y: Y + d, id: 1 }];
  try { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(40) }); for (let d = 46; d <= 200; d += 10) { await cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(d) }); await bekle(16); } await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } catch (e) { console.log('kistirma', e.message); }
  await bekle(900); const s = await js('return Math.round(visualViewport.scale * 100) / 100;'); ek(yer); console.log(`SONUC ${ad} ${yer} ${s}`); return s;
};
console.log('SONUC', ad, 'yazı boyu 16 px harf satırı', await js("const e = document.createElement('span'); e.textContent = 'Kiloa deneme'; e.style.cssText = 'position:fixed;font:16px sans-serif;white-space:nowrap'; document.body.append(e); const g = Math.round(e.getBoundingClientRect().width); e.remove(); return g;"));
ek('ilk-once'); await kistir('ilk');
if (process.env.KISA) process.exit(0);
try {
await profilYukle(js, 'demo', 'koyu'); await js("location.hash = '#/bugun'; setTimeout(() => location.reload(), 50);"); await bekle(9000);
await js("document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click();"); await bekle(700); ek('acik');
await kistir('bugun');
await js('scrollTo(0, 600)'); await bekle(500); console.log('KAYMA', ad, await js('return scrollY;'));
await js("document.querySelector('.menu-arti').click();"); await bekle(1500); await kistir('arti');
console.log('YAZI', ad, await js("return getComputedStyle(document.querySelector('.sayfa h2, .sayfa-bas *') || document.body).fontSize;"));
await js("(await import('/js/turkiyeEkran.js')).turkiyeAc();"); await bekle(2500); await kistir('harita');
} catch (e) { console.log('ATLANDI', e.message.slice(0, 200)); }
process.exit(0);
