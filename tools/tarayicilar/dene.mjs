#!/usr/bin/env node
// Web sürümü üç tarayıcı motorunda: Chromium (Chrome, Edge, Android), WebKit (Safari, iPhone'daki bütün tarayıcılar), Firefox.
// Bulutta koşar (.github/workflows/tarayicilar.yml); Playwright depoya eklenmez, PW klasöründen alınır.
//   PW=<playwright kurulu klasör> node tools/tarayicilar/dene.mjs <chromium|webkit|firefox> <çıktı klasörü> [ayar...]
// Her ekranda: konsol ve sayfa hatası, yatay taşma, ekran dışına çıkan ya da yazısı kesilen düğme. Servis çalışanı, internetsiz
// açılış, bildirim (Chromium) ve izin ekranları ayrıca denenir. Çıkış kodu 1: kusur var.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profilYukle } from '../profiller.mjs';
const KOK = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pw = createRequire(join(process.env.PW, 'x.js'))('playwright');
const [motor, cikti, ...secili] = process.argv.slice(2);
await mkdir(cikti, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const sunucu = createServer(async (i, y) => {
  try {
    let yol = decodeURIComponent(new URL(i.url, 'http://x').pathname); if (yol.endsWith('/')) yol += 'index.html';
    let v = await readFile(join(KOK, yol));
    if (yol === '/js/app.js') v = Buffer.from(v.toString().replace(/const yerelTest = .*/, 'const yerelTest = false;')); // yayındaki gibi: servis çalışanı açık
    const [, a, b] = /^bytes=(\d+)-(\d*)$/.exec(i.headers.range || '') || [], bas = { 'content-type': TUR[extname(yol)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
    if (a) { const s = b ? Math.min(+b, v.length - 1) : v.length - 1; y.writeHead(206, { ...bas, 'content-range': `bytes ${a}-${s}/${v.length}` }); y.end(v.subarray(+a, s + 1)); } else { y.writeHead(200, bas); y.end(v); }
  } catch { y.writeHead(404); y.end(); }
});
await new Promise((r) => sunucu.listen(0, '127.0.0.1', r));
const ADRES = `http://127.0.0.1:${sunucu.address().port}`;
const D = pw.devices, TARAYICI = { chromium: ['Desktop Chrome', 'Pixel 7'], webkit: ['Desktop Safari', 'iPhone 15'], firefox: ['Desktop Firefox', null] }[motor];
const AYAR = [
  { ad: 'telefon-koyu', tema: 'koyu', cihaz: TARAYICI[1], en: 393, boy: 780 },
  { ad: 'telefon-kucuk-acik', tema: 'acik', cihaz: TARAYICI[1], en: 360, boy: 640 },
  { ad: 'masaustu-acik', tema: 'acik', cihaz: TARAYICI[0], en: 1280, boy: 800 },
  { ad: 'masaustu-genis-koyu', tema: 'koyu', cihaz: TARAYICI[0], en: 1920, boy: 1080 },
  ...(motor === 'webkit' ? [{ ad: 'iphone-uygulama-koyu', tema: 'koyu', cihaz: 'iPhone 15', en: 393, boy: 852, kurulu: true }] : []),
].filter((a) => !secili.length || secili.includes(a.ad));
const SEKME = ['bugun', 'ogunler', 'ilerleme', 'vucut', 'daha'];
const EKRAN = ['profil', 'hesap', 'modlar', 'program', 'kartlar', 'planim', 'hatirlatma', 'kalici', 'gorunum', 'bedenBul', 'bedenAsistani', 'magaza', 'takvim', 'eger', 'rozetler', 'rapor', 'csv', 'ortak', 'yedek', 'yardim', 'hakkinda', 'yukle', 'saatBagla', 'elleGir', 'tartiYaz', 'suYaz', 'artiMenu', 'tercih', 'gunuTamamla', 'kayitTakvimi', 'turkiye', 'bahce', 'adimDetay', 'foto', 'evdeSpor', 'haftaOzeti'];
const CEK = new Set(['bugun', 'daha', 'kalici', 'hatirlatma', 'magaza', 'turkiye', 'barkod', 'mebran', 'karsilama', 'foto']);
const kusur = [];
const tarayici = await pw[motor].launch(process.env.CHROME && motor === 'chromium' ? { executablePath: process.env.CHROME } : {});

async function kos(a) {
  const ctx = await tarayici.newContext({ ...(a.cihaz ? D[a.cihaz] : D['Desktop Firefox']), viewport: { width: a.en, height: a.boy }, deviceScaleFactor: 1, colorScheme: a.tema === 'koyu' ? 'dark' : 'light', locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  if (a.kurulu) await ctx.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  const p = await ctx.newPage(); let yer = '';
  const not = (m) => { const s = `${motor} ${a.ad} ${yer}: ${m}`; if (!kusur.includes(s)) kusur.push(s); };
  p.on('pageerror', (e) => not(`HATA ${String(e.stack || e).split('\n').slice(0, 2).join(' ').slice(0, 260)}`));
  p.on('console', (m) => { const y = /Failed to load ‘([^’]+)’\. A ServiceWorker/.exec(m.text()); if (y) { yarim.add(y[1]); return; } if (m.type() === 'error' && !/Failed to load resource|openfoodfacts|net::|NetworkError|CORS|interactive-widget|Context is stopped/i.test(m.text())) not(`konsol ${m.text().slice(0, 220)}`); });
  // Firefox ekran değişirken yarım kalan isteği hata diye yazar: kusur saymadan önce dosya gerçekten geliyor mu bakılır
  // WebKit, sayfadan ayrılırken yarım kalan önbellek işini "Context is stopped" diye yazar: kusur değil
  const yarim = new Set();
  p.on('dialog', (d) => d.accept().catch(() => {}));
  const js = (k) => p.evaluate(`(async () => { ${k} })()`);
  const git = async (y) => { await p.goto(ADRES + y); await p.waitForFunction(() => document.querySelector('#icerik')?.children.length && !document.querySelector('#icerik > .yukleniyor'), null, { timeout: 20000 }).catch(() => not('ekran gelmedi')); await bekle(500); };
  const bak = async (ad) => {
    const l = await p.evaluate(() => {
      const kat = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa, .hikaye, .mb-kok, .tr-kok')].at(-1), kok = kat || document.querySelector('#icerik'), o = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) o.push(`yatay taşma ${document.documentElement.scrollWidth}>${innerWidth}`);
      if (kat && kat.scrollWidth > kat.clientWidth + 1 && getComputedStyle(kat).overflowX !== 'hidden') o.push('alt sayfa yatay taşma');
      const kayan = (x) => { for (let e = x.parentElement; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (/auto|scroll|hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) return true; } return false; };
      for (const x of kok.querySelectorAll('button, .dugme, h1, h2, h3, input')) {
        const r = x.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || x.closest('svg, .gizli-metin, .sr-only') || getComputedStyle(x).visibility === 'hidden') continue;
        if ((r.right > innerWidth + 2 || r.left < -2) && !kayan(x)) o.push(`dışarıda: ${x.className || x.tagName} "${x.textContent.trim().slice(0, 24)}"`);
        else if (x.matches('.dugme') && x.scrollWidth > x.clientWidth + 2) o.push(`kesik: "${x.textContent.trim().slice(0, 24)}"`);
      }
      const top = document.querySelector('.mb-top:not(.gizli)')?.getBoundingClientRect(); if (top && top.width > 20 && top.left < 4 && top.top < 4) o.push('Mebran topu sol üst köşede, yersiz');
      return o.slice(0, 5);
    });
    l.forEach(not);
    if (CEK.has(ad)) await p.screenshot({ path: join(cikti, `${ad}-${a.ad}.png`) }).catch(() => {});
  };
  yer = 'karsilama'; await git('/'); await bekle(3500); await bak('karsilama');
  await js(`localStorage.setItem('kiloa.iphone', '{"n":3,"son":"2026-01-01"}');`);
  await profilYukle(js, 'demo', a.tema).catch((e) => not(`profil ${e.message.slice(0, 120)}`));
  for (const s of SEKME) { yer = s; await git(`/?t=${s}#/${s}`); await p.mouse.wheel?.(0, 1500).catch(() => {}); await bekle(350); await p.evaluate(() => scrollTo(0, 0)); await bak(s); }
  await git('/?t=e#/bugun');
  const kapat = () => js(`const u = await import('/js/ui.js'); u.tumSayfalariKapat(); await new Promise((r) => setTimeout(r, 380));`);
  for (const e of EKRAN) {
    yer = e;
    const kosu = js(`const Y = await import('/js/mebraYonet.js'); if (!Y.YONET_ISLERI.ekran.includes('${e}')) throw new Error('ekran adı yok'); Promise.resolve(Y.yonetAc({ is: '${e}' })).catch((x) => console.error('${e} ' + (x?.stack || x)));`);
    await kosu.catch((x) => not(`açılmadı ${x.message.slice(0, 160)}`));
    await bekle(e === 'turkiye' || e === 'bahce' ? 2600 : 850); await bak(e);
    if (e === 'turkiye' || e === 'bahce' || e === 'foto') await git(`/?t=${e}#/bugun`); else await kapat().catch(() => git('/#/bugun'));
    if (!(await p.evaluate(() => (location.hash.slice(2) || 'bugun').startsWith('bugun')))) await git(`/?t=${e}#/bugun`);
  }
  yer = 'barkod'; await js(`(await import('/js/yemekSec.js')).barkodAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ogle' });`); await bekle(900); await bak('barkod'); await git('/?t=b#/bugun');
  yer = 'mebran'; await p.click('.mb-top-dugme', { timeout: 25000 }).catch((x) => not(x.message.split('\n')[0].slice(0, 200))); await p.waitForFunction(() => document.body.classList.contains('mebra-acik'), null, { timeout: 12000 }).catch(() => {}); await bekle(1500);
  if (!(await p.evaluate(() => document.body.classList.contains('mebra-acik')))) not('Mebran açılmadı');
  await js(`const g = document.querySelector('.mb-sohbet textarea, .mb-sohbet input:not([type=file])'); if (g) { g.value = 'merhaba'; g.dispatchEvent(new Event('input', { bubbles: true })); g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }`).catch(() => {}); await bekle(1800); await bak('mebran');
  // Servis çalışanı ve internetsiz açılış
  yer = 'internetsiz'; await git('/?t=i#/bugun');
  const hazir = await js(`if (!navigator.serviceWorker) return 'yok'; const r = await Promise.race([navigator.serviceWorker.ready.then(() => 'hazir'), new Promise((r) => setTimeout(() => r('bekledi'), 40000))]); return r;`);
  if (hazir !== 'hazir') not(`servis çalışanı ${hazir}`); else if (motor !== 'webkit') { // Playwright WebKit'te setOffline servis çalışanını da kesiyor
    await git('/#/bugun'); await ctx.setOffline(true); await git('/#/bugun'); if (!(await p.evaluate(() => !!document.querySelector('.ust-bar h1')?.textContent))) not('internetsiz açılmadı'); await ctx.setOffline(false);
  }
  for (const u of yarim) if (!(await js(`return fetch(${JSON.stringify(u)}).then((r) => r.ok, () => false);`).catch(() => false))) not(`dosya gelmiyor ${u}`);
  const ozet = await js(`const I = await import('/js/izin.js'), W = await import('/js/webBildirim.js'); const o = {}; for (const id of ['bildirim', 'kamera', 'mikrofon']) o[id] = await I.izinDurumu(id); o.sayi = W.sayiVar(); o.push = 'PushManager' in window; return o;`);
  console.log(`${motor} ${a.ad} izinler: ${JSON.stringify(ozet)}`);
  await ctx.close();
}
async function bildirimDene() { // boş push → yazı telefondaki plandan; dokununca ilgili ekran
  const ctx = await pw.chromium.launchPersistentContext('', { permissions: ['notifications'], channel: process.env.CHROME ? undefined : 'chromium', ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) }), p = await ctx.newPage(); await p.goto(ADRES);
  console.log('bildirim izni', await p.evaluate(() => Notification.permission));
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60000 }).catch(() => {});
  const c = await ctx.newCDPSession(p); let id = null; c.on('ServiceWorker.workerRegistrationUpdated', (x) => x.registrations.forEach((r) => { id = r.registrationId; })); await c.send('ServiceWorker.enable'); await bekle(500);
  const yolla = async () => { await c.send('ServiceWorker.deliverPushMessage', { origin: ADRES, registrationId: id, data: '' }); await bekle(1200); return p.evaluate(async () => { const l = await (await navigator.serviceWorker.ready).getNotifications(); const o = l.map((n) => [n.title, n.body, n.data?.rota]); l.forEach((n) => n.close()); return o; }); };
  const bos = await yolla();
  await p.evaluate(async () => { const P = await import('/js/webPush.js'); await P.planSakla([{ zaman: new Date(Date.now() - 60000), baslik: 'Tartı zamanı', metin: 'Bir dakika sürer.', rota: 'bugun?tarti=1' }]); });
  const dolu = await yolla(); console.log('bildirim plansız', JSON.stringify(bos), 'planlı', JSON.stringify(dolu));
  if (bos[0]?.[0] !== 'Kiloa' || dolu[0]?.[0] !== 'Tartı zamanı') kusur.push('bildirim: boş push yazısı yanlış');
  await ctx.close();
}
if (secili[0] !== 'bildirim') await Promise.all(AYAR.map((a) => kos(a).catch((e) => kusur.push(`${motor} ${a.ad}: koşu durdu ${e.message.slice(0, 300)}`))));
if (motor === 'chromium') await bildirimDene().catch((e) => kusur.push(`bildirim: ${e.message.slice(0, 200)}`));
await tarayici.close(); sunucu.close();
console.log(kusur.length ? `${kusur.length} KUSUR\n${kusur.join('\n')}` : 'kusur yok');
process.exit(kusur.length ? 1 : 0);
