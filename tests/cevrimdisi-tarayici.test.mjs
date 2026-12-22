// 1.20.2: ön indirme listesi (sw.js DOSYALAR) gerçek tarayıcıda eksiksiz kurulur; rozet madalyaları ağ olmadan önbellekten
// açılır. Yerel adreste app.js servis çalışanını kaldırdığı için burada elle kaydedilir. Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { tarayiciAc } from '../tools/tarayici.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
const SW = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const SURUM = /const SURUM = '([^']+)'/.exec(SW)[1];
const LISTE = [.../const DOSYALAR = \[([\s\S]*?)\n\];/.exec(SW)[1].matchAll(/^\s*'(\.\/[^']*)'/gm)].map((m) => m[1]);
let t;
before(async () => { if (!atla) t = await tarayiciAc({ genislik: 360, yukseklik: 800, olcek: 1 }); });
after(async () => { await t?.kapat(); });

test('servis çalışanı kurulur; listedeki her dosya ve 26 madalya önbellekten açılır', { skip: atla, timeout: 90000 }, async () => {
  assert.ok(LISTE.length > 50, `liste ${LISTE.length}`);
  await t.git('/#/bugun');
  const durum = await t.js(`const k = await navigator.serviceWorker.register('/sw.js');
    const c = k.installing || k.waiting || k.active;
    return await new Promise((r) => { const bak = () => { if (['installed', 'activating', 'activated', 'redundant'].includes(c.state)) r(c.state); }; c.addEventListener('statechange', bak); bak(); setTimeout(() => r('zaman aşımı: ' + c.state), 60000); });`);
  assert.ok(['installed', 'activating', 'activated'].includes(durum), `kurulum: ${durum}`);
  const s = await t.js(`const c = await caches.open(${JSON.stringify(SURUM)}); const eksik = [], bozuk = []; let madalya = 0;
    for (const y of ${JSON.stringify(LISTE)}) {
      const v = await c.match(new URL(y, location.origin + '/').href);
      if (!v || !v.ok) { eksik.push(y); continue; }
      if (!y.startsWith('./img/rozet/')) continue;
      const g = await createImageBitmap(await v.blob()).catch(() => null);
      if (g?.width > 0) madalya++; else bozuk.push(y);
    }
    return { eksik, bozuk, madalya };`);
  assert.deepEqual(s, { eksik: [], bozuk: [], madalya: 26 });
  await t.js(`for (const k of await navigator.serviceWorker.getRegistrations()) await k.unregister(); for (const a of await caches.keys()) await caches.delete(a); return 1;`);
});
