// Duman testi ve tasarım çekimi için ortak, bağımlılıksız tarayıcı sürücüsü.
// Node 22+ (yerleşik WebSocket ve fetch) ve bilgisayardaki Chrome/Edge, DevTools protokolüyle sürülür.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const TURLER = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
export const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export async function tarayiciAc({ genislik = 412, yukseklik = 915, olcek = 2, mobil = true, kok = KOK } = {}) {
  kok = kok || KOK;
  // ---------- Yerel sunucu ----------
  const sunucu = createServer(async (iste, yanit) => {
    try {
      let yol = decodeURIComponent(new URL(iste.url, 'http://x').pathname);
      if (yol.endsWith('/')) yol += 'index.html';
      const dosya = join(kok, yol);
      if (!dosya.startsWith(kok)) throw new Error('yasak');
      const veri = await readFile(dosya);
      // Video konumlandırması için parça (Range) isteği
      const [, r0, r1] = /^bytes=(\d+)-(\d*)$/.exec(iste.headers.range || '') || [];
      if (r0) {
        const son = r1 ? Math.min(+r1, veri.length - 1) : veri.length - 1;
        yanit.writeHead(206, { 'content-type': TURLER[extname(dosya)] || 'application/octet-stream', 'content-range': `bytes ${r0}-${son}/${veri.length}`, 'accept-ranges': 'bytes', 'cache-control': 'no-store' });
        yanit.end(veri.subarray(+r0, son + 1)); return;
      }
      yanit.writeHead(200, { 'content-type': TURLER[extname(dosya)] || 'application/octet-stream', 'cache-control': 'no-store' });
      yanit.end(veri);
    } catch {
      yanit.writeHead(404); yanit.end();
    }
  });
  await new Promise((coz) => sunucu.listen(0, '127.0.0.1', coz));
  const ADRES = `http://127.0.0.1:${sunucu.address().port}`;

  // ---------- Tarayıcı ----------
  const adaylar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const chrome = adaylar.find((x) => existsSync(x));
  if (!chrome) { console.error('Chrome ya da Edge bulunamadı. CHROME=/yol ile belirt.'); process.exit(2); }
  const profil = await mkdtemp(join(tmpdir(), 'denge-tarayici-'));
  const indirme = join(profil, 'indirilen');
  await mkdir(indirme);
  // Linux'ta başsız Chrome harf enlerini tam piksele yuvarlar: metin Windows ve Android'den ~%17 geniş ölçülüyordu. İpucu (hinting) kapalıyken gerçek en kullanılır.
  const tarayici = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', ...(process.platform === 'linux' ? ['--font-render-hinting=none'] : []), `--window-size=${genislik},${yukseklik}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsAdres = await new Promise((coz, red) => {
    let tampon = '';
    tarayici.stderr.on('data', (d) => { tampon += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(tampon); if (m) coz(m[1]); });
    setTimeout(() => red(new Error('Tarayıcı açılmadı')), 20000);
  });
  const port = new URL(wsAdres).port;
  const hedef = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(hedef.webSocketDebuggerUrl);
  await new Promise((coz) => ws.addEventListener('open', coz, { once: true }));
  let no = 0;
  const bekleyen = new Map();
  const olaylar = [];
  const dinleyici = new Map(); // CDP olayı → işlev (ör. Fetch.requestPaused; tools/anlatim-cekim.mjs)
  const hatalar = [];
  ws.addEventListener('message', (m) => {
    const x = JSON.parse(m.data);
    if (x.id && bekleyen.has(x.id)) { const { coz, red } = bekleyen.get(x.id); bekleyen.delete(x.id); x.error ? red(new Error(x.error.message)) : coz(x.result); }
    else if (x.method) olaylar.push(x);
  });
  const cdp = (method, params = {}) => new Promise((coz, red) => { const id = ++no; bekleyen.set(id, { coz, red }); ws.send(JSON.stringify({ id, method, params })); });
  async function js(ifade) {
    const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${ifade} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async function git(yol) {
    await cdp('Page.navigate', { url: ADRES + yol });
    // Görünümler tembel yüklenir: yer tutucu gidene kadar bekle
    for (let i = 0; i < 50; i++) { await bekle(100); if (await js('return document.readyState === "complete" && !!document.querySelector("#icerik")?.children.length && !document.querySelector("#icerik > .yukleniyor, #icerik > .iskelet")').catch(() => false)) break; }
    // Yazı tipi (Onest, font-display: swap) yüklenmeden ölçülürse yedek yazı tipiyle ölçülür: temiz Linux'ta (CI,
    // koordinatör) yedek çok daha geniş, düğmeler ve hikâye yazıları yanlış "taşıyor" görünür. En çok 3 sn beklenir.
    // fonts.ready, yükleme henüz başlamamışsa hemen çözülür (CI'da C28 ve P0-3 bu yüzden yedek yazı tipiyle ölçüldü);
    // bu yüzden Onest'in iki alt kümesi (latin ve Türkçe harfli latin-ext), kullanılan ağırlıklarla açıkça yüklenir.
    await js(`const y = ['400', '500', '600', '700'].map((w) => document.fonts.load(w + ' 16px Onest', 'Aaışğüöçİ'));
      await Promise.race([Promise.all(y).then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 5000))]); return true;`).catch(() => false);
    await bekle(300);
  }
  async function boyut(g, y, o = olcek, m = mobil) {
    await cdp('Emulation.setDeviceMetricsOverride', { width: g, height: y, deviceScaleFactor: o, mobile: m });
  }
  async function tema(koyu) {
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: koyu ? 'dark' : 'light' }] });
  }

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await boyut(genislik, yukseklik);
  await cdp('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: indirme }).catch(() => cdp('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: indirme }));
  // confirm/alert pencerelerini kabul et; hataları topla
  const dongu = setInterval(() => {
    for (const o of olaylar.splice(0)) {
      dinleyici.get(o.method)?.(o.params);
      if (o.method === 'Page.javascriptDialogOpening') cdp('Page.handleJavaScriptDialog', { accept: true });
      if (o.method === 'Runtime.exceptionThrown') hatalar.push(o.params.exceptionDetails.exception?.description || o.params.exceptionDetails.text);
      if (o.method === 'Runtime.consoleAPICalled' && o.params.type === 'error') hatalar.push(o.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  }, 50);

  async function kapat() {
    clearInterval(dongu);
    ws.close();
    tarayici.kill();
    sunucu.close();
    await bekle(300);
    await rm(profil, { recursive: true, force: true }).catch(() => {});
  }
  async function goruntu() {
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    return Buffer.from(data, 'base64');
  }
  const olaylarDinle = (method, fn) => dinleyici.set(method, fn);
  return { ADRES, sunucu, chrome, cdp, js, git, boyut, tema, goruntu, kapat, hatalar, indirme, olaylarDinle };
}
