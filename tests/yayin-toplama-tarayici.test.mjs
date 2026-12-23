// 23 Aralık: site ve APK, iş akışlarındaki kopyalama satırlarıyla toplanır. fonts/ o satırlarda yoktu: sw.js listesi 404 alıyor,
// servis çalışanı hiç kurulmuyor, uygulama internetsiz açılmıyordu. Depodan açan testler bunu göremez; burada toplanan dosyalar
// sınanır ve pages.yml'nin kendi komutlarıyla toplanan site, sunucu kapalıyken açılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { tarayiciAc, bekle, KOK } from '../tools/tarayici.mjs';

const oku = (y) => readFileSync(join(KOK, y), 'utf8');
const LISTE = [.../const DOSYALAR = \[([\s\S]*?)\n\];/.exec(oku('sw.js'))[1].matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
const AKIS = { pages: '_site', android: 'www', 'apk-deneme': 'www' };
// Kopyalanan kökler: "cp -r a b c hedef/" satırlarından
const kokler = (ad) => [...oku(`.github/workflows/${ad}.yml`).matchAll(/cp -r ([^\n#&|]+)/g)].map((m) => m[1].trim().split(/\s+/)).filter((l) => l.at(-1).startsWith(AKIS[ad])).flatMap((l) => l.slice(0, -1));

for (const ad of Object.keys(AKIS)) test(`${ad}.yml: ön indirme listesi, yazı tipleri ve klipler kopyalanır`, () => {
  const k = kokler(ad); const var_ = (y) => k.some((x) => y === x || y.startsWith(`${x}/`));
  assert.ok(LISTE.length > 200, `liste ${LISTE.length}`);
  assert.deepEqual(LISTE.filter((y) => !var_(y)), [], 'kopyalanmayan');
  assert.deepEqual(LISTE.filter((y) => !existsSync(join(KOK, y))), [], 'depoda olmayan');
  for (const y of ['fonts/onest-latin.woff2', 'medya/hareket/e-otur-kalk.webm', 'medya/beden/boyun-gece.webm']) { assert.ok(existsSync(join(KOK, y)), y); assert.ok(var_(y), y); }
});

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = !chromeVar ? 'Chrome/Edge yok' : process.platform === 'win32' ? 'bash gerekir' : false;

test('pages.yml ile toplanan site internetsiz açılır: yazı tipleri gelir, izlenen klip oynar, izlenmeyen durağan görsele döner', { skip: atla, timeout: 120000 }, async () => {
  const gecici = mkdtempSync(join(tmpdir(), 'kiloa-site-')), site = join(gecici, '_site');
  let t;
  try {
    const adim = /name: Site dosyalarını topla\n\s+run: \|\n((?: {10}.*\n)+)/.exec(oku('.github/workflows/pages.yml'))[1].replace(/^ {10}/gm, '').replaceAll('_site', site);
    execFileSync('bash', ['-ec', adim], { cwd: KOK });
    assert.equal(readdirSync(join(site, 'medya/beden')).length, 132);
    // Yerel adreste servis çalışanı kapalıdır; burada yayındaki gibi uygulamanın kendisi kursun
    const app = join(site, 'js/app.js'), kod = readFileSync(app, 'utf8'); const acik = kod.replace(/const yerelTest = .*/, 'const yerelTest = false;');
    assert.notEqual(acik, kod); writeFileSync(app, acik);
    t = await tarayiciAc({ genislik: 360, yukseklik: 800, olcek: 1, kok: site });
    await t.git('/');
    const kuruldu = await t.js(`for (let i = 0; i < 300; i++) { const r = await navigator.serviceWorker.getRegistration(); if (r?.active && navigator.serviceWorker.controller) return r.active.state; await new Promise((c) => setTimeout(c, 100)); } return 'kurulmadı';`);
    assert.match(kuruldu, /activ/);
    const oynat = (olcu) => t.js(`const M = await import('/js/manken.js'); const k = document.createElement('div'); k.id = 'dene'; document.getElementById('dene')?.remove();
      k.innerHTML = M.bedenKlipHtml('${olcu}', { azalt: false, tema: 'gece', yedek: M.yakinYol('e', '${olcu}', 'dogru') }); document.body.append(k); const v = k.querySelector('video'); v.play().catch(() => {});
      for (let i = 0; i < 100; i++) { const y = k.querySelector('.klip-yedek'); if (v.currentTime > 0.2) return 'oynadı'; if (y?.complete && y.naturalWidth) return 'durağan görsel'; await new Promise((c) => setTimeout(c, 100)); } return 'boş: ' + k.innerHTML.slice(0, 300);`);
    assert.equal(await oynat('karin'), 'oynadı');
    // Durağan görsel, ölçüm ekranında daha önce açılmış olsun
    await t.js("const M = await import('/js/manken.js'); await fetch('/' + M.yakinYol('e', 'kalca', 'dogru')); await new Promise((c) => setTimeout(c, 500)); return 1;");

    // İnternet kesilir: sunucu bütünüyle kapanır
    t.sunucu.closeAllConnections(); await new Promise((c) => t.sunucu.close(c)); await bekle(200);
    await assert.rejects(fetch(`${t.ADRES}/index.html`));
    await t.git('/?cevrimdisi=1');
    const s = await t.js(`const yazi = {}; for (const f of ['400 16px Onest', '600 16px Unbounded']) yazi[f] = (await document.fonts.load(f, 'Aşğ')).length > 0 && document.fonts.check(f, 'Aşğ');
      return { baslik: document.title, dolu: document.body.innerText.trim().length > 40, yazi };`);
    assert.deepEqual(s, { baslik: 'Kiloa', dolu: true, yazi: { '400 16px Onest': true, '600 16px Unbounded': true } });
    assert.equal(await oynat('karin'), 'oynadı', 'izlenmiş klip');
    assert.equal(await oynat('kalca'), 'durağan görsel', 'hiç izlenmemiş klip');
  } finally { await t?.kapat().catch(() => {}); rmSync(gecici, { recursive: true, force: true }); }
});
