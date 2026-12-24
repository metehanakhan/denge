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
const KARTLAR = [.../\/\*kart\*\/([\s\S]*?)\/\*kart-son\*\//.exec(SW)[1].matchAll(/'([\w-]+)'/g)].map((m) => m[1]);
let t;
before(async () => { if (!atla) t = await tarayiciAc({ genislik: 360, yukseklik: 800, olcek: 1 }); });
after(async () => { await t?.kapat(); });

test('servis çalışanı kurulur; listedeki her dosya ve 27 madalya önbellekten açılır', { skip: atla, timeout: 90000 }, async () => {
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
  assert.deepEqual(s, { eksik: [], bozuk: [], madalya: 27 });
  // Evde spor: klip ve kas haritası ilk izlemede kalıcı önbelleğe girer; sonraki istek (video parçası da) ağa hiç gitmez.
  // Ağsızlığın kanıtı: önbellekteki kopya işaretlenir, sayfaya sunucudaki değil o işaretli kopya gelir.
  const spor = await t.js(`for (let i = 0; i < 100 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 100));
    if (!navigator.serviceWorker.controller) return 'sayfa çalışana bağlanmadı';
    const { klipYolu } = await import('/js/hareketOynat.js'); const id = 'otur-kalk';
    const klip = new URL('/' + klipYolu(id, 'webm'), location.origin).href, harita = new URL('/' + klipYolu(id + '-harita', 'webp'), location.origin).href;
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.src = klip; document.body.append(v); v.play().catch(() => {});
    for (let i = 0; i < 150 && !(v.currentTime > 0.2); i++) await new Promise((r) => setTimeout(r, 100));
    const oynadi = v.currentTime > 0.2; v.remove();
    const h = (await fetch(harita)).status;
    const c = await caches.open('kiloa-medya-1'); const bak = async () => [!!(await c.match(klip)), !!(await c.match(harita))].join();
    let kayitli = await bak(); for (let i = 0; i < 50 && kayitli !== 'true,true'; i++) { await new Promise((r) => setTimeout(r, 100)); kayitli = await bak(); } // yazma yanıttan sonra biter
    for (const y of [klip, harita]) await c.put(y, new Response('ISARETLI', { headers: { 'Content-Type': 'text/plain' } }));
    const parca = await fetch(klip, { headers: { Range: 'bytes=0-3' } });
    return { oynadi, h, kayitli, durum: parca.status, parca: await parca.text(), harita: await (await fetch(harita)).text() };`);
  assert.deepEqual(spor, { oynadi: true, h: 200, kayitli: 'true,true', durum: 206, parca: 'ISAR', harita: 'ISARETLI' });
  // Bilgi kartlarının sahneleri: hiç kart açılmadan arka planda kalıcı önbelleğe iner; hepsi gerçek, tam boy resim
  const kart = await t.js(`const l = ${JSON.stringify(KARTLAR)}, c = await caches.open('kiloa-yemek-1'); let n = 0;
    for (let i = 0; i < 200; i++) { n = (await c.keys()).filter((r) => r.url.includes('/img/kart/')).length; if (n >= l.length) break; await new Promise((r) => setTimeout(r, 100)); }
    const kotu = []; for (const a of l) { const v = await c.match(new URL('/img/kart/' + a + '.webp', location.origin).href), g = v && await createImageBitmap(await v.blob()).catch(() => null); if (g?.width !== 800 || g?.height !== 728) kotu.push(a); }
    return { n, kotu };`);
  assert.deepEqual(kart, { n: KARTLAR.length, kotu: [] });
  await t.js(`for (const k of await navigator.serviceWorker.getRegistrations()) await k.unregister(); for (const a of await caches.keys()) await caches.delete(a); return 1;`);
});
