// Eski WebView (sanal Android 11, WebView 83): uygulama açılamıyorsa boş ekran yerine güncelleme yazısı çıkar
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
setInterval(() => {}, 1e6);
const c = process.argv[2], sh = (k) => execSync(k, { encoding: 'utf8' }), bekle = (ms) => new Promise((r) => setTimeout(r, ms)), P = process.env.PAKET;
let s; for (let i = 0; i < 90 && !s; i++) { await bekle(1000); try { sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${sh(`adb shell pidof ${P}`).trim()}`); s = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((x) => x.type === 'page'); } catch { /* açılmadı */ } }
if (!s) throw new Error('WebView yok'); const ws = new WebSocket(s.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let n = 0; const b = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); b.get(m.id)?.(m.result); }; const js = (k) => new Promise((r) => { b.set(++n, (x) => r(x.result.value)); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: k, returnByValue: true } })); });
await bekle(25000); console.log(await js('navigator.userAgent')); const y = await js("document.getElementById('icerik').innerText"); console.log('YAZI', y); writeFileSync(`${c}/01-eski.png`, execSync('adb exec-out screencap -p', { maxBuffer: 5e7 }));
const iyi = /WebView güncellenince/.test(y) && await js("document.querySelector('.eski-tarayici a').href.indexOf('com.google.android.webview') > 0"); console.log(iyi ? '✓ güncelleme yazısı' : '✗ güncelleme yazısı yok'); process.exit(iyi ? 0 : 1);
