// Mebran topunun duracağı yer (23 Aralık 2026): %130 yazıda açılış turu kalori sayısının önünde durmaz; sohbette büyük top
// kaydırınca ve klavye açılınca başlığın ya da öneri çiplerinin üstüne binmez, başlıktaki küçük yerine geçer, geri döner.
// Yapay profil; Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 740, olcek: 1 }); ({ js, git } = t); await git('/?m=1#/daha'); await profilYukle(js, 'demo', 'acik'); await js("const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; }); document.fonts?.ready;"); });
after(async () => { await t?.kapat(); });
const T = "const T = await import('/js/mebraTop.js'); const W = (ms) => new Promise((r) => setTimeout(r, ms));";

test('%130 yazıda açılış turunun hiçbir durağı yazıya değmez', { skip: atla, timeout: 60000 }, async () => {
  // Büyük yazı telefonda baştan vardır: sayfa yüklenirken konur (sonradan konursa top yerini küçük yazıya göre seçmiş olur)
  const { identifier } = await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "new MutationObserver((_, g) => { if (document.documentElement) { document.documentElement.style.fontSize = '130%'; g.disconnect(); } }).observe(document, { childList: true }); if (document.documentElement) document.documentElement.style.fontSize = '130%';" });
  await git('/?m=2#/bugun');
  await t.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  assert.equal(await js('return document.documentElement.style.fontSize'), '130%');
  const r = await js(`${T} const l = []; let on = null;
    for (let i = 0; i < 160 && T.T.durum !== 'kose'; i++) { await W(80); const e = document.querySelector('.mb-top .mb-kure'); if (!e || T.T.durum !== 'tur') continue;
      const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, dur = on && Math.hypot(x - on[0], y - on[1]) < 2 && b.width > 30; on = [x, y]; if (!dur) continue;
      const q = [...document.querySelectorAll('.kalori-gosterge *')].find((z) => !z.children.length && /^\\d/.test(z.textContent.trim()) && parseFloat(getComputedStyle(z).fontSize) > 30)?.getBoundingClientRect(); if (!q) return 'sayı bulunamadı';
      const dx = x - Math.max(q.left, Math.min(q.right, x)), dy = y - Math.max(q.top, Math.min(q.bottom, y)); l.push(Math.hypot(dx, dy) - b.width / 2); }
    return { durum: T.T.durum, n: l.length, enAz: Math.min(...l) };`);
  assert.equal(r.durum, 'kose', JSON.stringify(r)); assert.ok(r.n > 0 && r.enAz > -8, JSON.stringify(r));
});

test('sohbet: büyük top kaydırınca ve klavye açılınca başlığa geçer, yer açılınca döner', { skip: atla, timeout: 60000 }, async () => {
  await js(`${T} await T.sohbetiAc(); for (let i = 0; i < 40 && T.T.mesgul; i++) await W(100); await W(300);`);
  // Topun durduğu yer (.mb-top) ölçülür: içindeki küre gündüz kendiliğinden zıplar ve esner, ölçüm anına denk gelirse yer yanlış çıkardı
  const olc = (on = '') => js(`${T} ${on} await W(900); const b = document.querySelector('.mb-top').getBoundingClientRect(), a = document.querySelector('.mb-akis').getBoundingClientRect(), y = document.querySelector('.mb-bas-yer').getBoundingClientRect();
    return { boy: Math.round(b.width), icinde: b.top >= a.top - 3 && b.bottom <= a.bottom, dx: Math.round(b.x + b.width / 2 - y.x - y.width / 2), dy: Math.round(b.y + b.height / 2 - y.y - y.height / 2) };`);
  let o = await olc(); assert.ok(o.boy > 80 && o.icinde, 'karşılamada büyük: ' + JSON.stringify(o));
  o = await olc("document.querySelector('.mb-akis').scrollTop = 120;"); assert.ok((Math.abs(o.dx) < 6 && Math.abs(o.dy) < 16) && o.boy < 45, 'kaydırınca: ' + JSON.stringify(o));
  o = await olc("document.querySelector('.mb-akis').scrollTop = 0;"); assert.ok(o.boy > 80 && o.icinde, 'geri dönünce: ' + JSON.stringify(o));
  await t.boyut(360, 330, 1); await bekle(300);
  o = await olc(); assert.ok(o.icinde || (Math.abs(o.dx) < 6 && Math.abs(o.dy) < 16), 'klavye açık: ' + JSON.stringify(o));
  await t.boyut(360, 740, 1); await bekle(300);
  o = await olc(); assert.ok(o.boy > 80 && o.icinde, 'klavye kapanınca: ' + JSON.stringify(o));
});

test('köşede duran top düğmenin üstünde kalmaz (%100 ve %130)', { skip: atla, timeout: 90000 }, async () => {
  await t.boyut(412, 915, 1);
  const olc = async (yazi) => { await git('/?m=' + yazi + '#/bugun'); return js(`${T} document.documentElement.style.fontSize = '${yazi}%'; for (let i = 0; i < 140 && T.T.durum !== 'kose'; i++) await W(100); await W(1800); for (let i = 0; i < 30 && T.T.durum !== 'kose'; i++) await W(100);
    const m = document.querySelector('.mb-top').getBoundingClientRect(), a = document.querySelector('.alt-menu').getBoundingClientRect(), x = m.x + m.width / 2, y = m.y + m.height / 2;
    const altta = [...document.querySelectorAll('#icerik button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= 20 && r.width <= 220 && r.height >= 20 && r.height <= 76 && r.top < a.top - 4 && Math.hypot(x - Math.max(r.left, Math.min(r.right, x)), y - Math.max(r.top, Math.min(r.bottom, y))) < 26; }).map((e) => e.getAttribute('aria-label') || e.textContent.trim());
    return { bosluk: Math.round(a.top - m.bottom), altta, durum: T.T.durum };`); };
  const b = await olc(130); assert.deepEqual(b.altta, [], JSON.stringify(b));
  const n = await olc(100); assert.deepEqual(n.altta, [], JSON.stringify(n)); assert.ok(n.bosluk >= 13, JSON.stringify(n));
});

test('kaydırınca duran top hiçbir düğmeyi kapatmaz: beş ekran, beş kaydırma yeri', { skip: atla, timeout: 160000 }, async () => {
  await t.boyut(394, 875, 1); const kotu = []; let kaydi = 0;
  for (const rota of ['bugun', 'ogunler', 'ilerleme', 'vucut', 'daha']) {
    await git(`/?k=${rota}#/${rota}`);
    const l = await js(`${T} for (let i = 0; i < 140 && T.T.durum !== 'kose'; i++) await W(100); const c = [], S = document.scrollingElement;
      for (const o of [0, .25, .5, .75, 1]) { scrollTo(0, (S.scrollHeight - innerHeight) * o); await W(1500); for (let i = 0; i < 60 && (T.T.durum !== 'kose' || T.T.mesgul || T.oynuyor()); i++) await W(100); await W(800);
        const m = document.querySelector('.mb-top').getBoundingClientRect(), a = document.querySelector('.alt-menu').getBoundingClientRect(), x = m.x + m.width / 2, y = m.y + m.height / 2;
        const alt = [...document.querySelectorAll('#icerik :is(button, a[href], input, select, [role="button"])')].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= 20 && r.width <= 220 && r.height >= 20 && r.height <= 76 && r.top < a.top - 4 && Math.hypot(x - Math.max(r.left, Math.min(r.right, x)), y - Math.max(r.top, Math.min(r.bottom, y))) < 26; }).map((e) => e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30));
        c.push({ o, bosluk: Math.round(a.top - m.bottom), alt }); } return c;`);
    for (const x of l) { if (x.alt.length) kotu.push({ rota, ...x }); if (x.bosluk > 20) kaydi++; }
  }
  assert.deepEqual(kotu, []); assert.ok(kaydi > 0, 'en az bir yerde top gerçekten kaydı');
});

test('alt barın kenarından yarısı görünen artıya da değmez (Su kutusu, 23 Aralık görüntüsü)', { skip: atla, timeout: 120000 }, async () => {
  await t.boyut(394, 875, 1); const kotu = [];
  await git('/?y=1#/bugun');
  const l = await js(`${T} const k = document.documentElement.style; k.setProperty('--yedek-ust', '45px'); k.setProperty('--yedek-alt', '20px'); for (let i = 0; i < 140 && T.T.durum !== 'kose'; i++) await W(100); const c = [];
    const arti = document.querySelector('#icerik .su-dugmeler button:last-child');
    for (const gorunen of [6, 12, 20, 28, 36]) { const a = document.querySelector('.alt-menu').getBoundingClientRect().top; scrollBy(0, arti.getBoundingClientRect().top - (a - gorunen)); await W(1500); for (let i = 0; i < 60 && (T.T.durum !== 'kose' || T.T.mesgul || T.oynuyor()); i++) await W(100); await W(800);
      const m = document.querySelector('.mb-top').getBoundingClientRect(), x = m.x + m.width / 2, y = m.y + m.height / 2;
      const r = arti.getBoundingClientRect(), bosluk = Math.hypot(x - Math.max(r.left, Math.min(r.right, x)), y - Math.max(r.top, Math.min(r.bottom, y))) - m.width / 2;
      c.push({ gorunen, gercek: Math.round(a - r.top), bosluk: Math.round(bosluk * 10) / 10, ad: arti.getAttribute('aria-label') || arti.outerHTML.slice(0, 80) }); } return c;`);
  for (const x of l) { assert.ok(Math.abs(x.gercek - x.gorunen) < 3, 'kaydırma: ' + JSON.stringify(x)); if (x.bosluk < 3.5) kotu.push(x); }
  assert.deepEqual(kotu, [], JSON.stringify(l));
});
