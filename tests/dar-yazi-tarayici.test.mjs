// Dar ekranda kesilen yazı (23 Aralık): "Bedenimi bul" tablosu ("standart 3XL") ve öğün eklemedeki hazır menü kartı 360 ve 320 px'te,
// büyük yazıda da bütün görünür. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); js = t.js; }); after(async () => { await t?.kapat(); });
const SON = "[...document.querySelectorAll('.sayfa-arka')].at(-1)";
const olc = async (sec) => { const kotu = []; let n = 0; for (const [w, b] of [[360, 0], [320, 0], [360, 1]]) { await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 780, deviceScaleFactor: 1, mobile: true }); await js(`let s = document.querySelector('#by'); if (!s) { s = document.createElement('style'); s.id = 'by'; document.head.append(s); } s.textContent = ${b} ? 'html, body { -webkit-text-size-adjust: 130% !important; text-size-adjust: 130% !important; }' : ''; return 1;`); await bekle(250);
  const r = await js(`const o = []; const l = [...${SON}.querySelectorAll(${JSON.stringify(sec)})].filter((e) => e.offsetParent && e.textContent.trim()); for (const e of l) if (getComputedStyle(e).display !== 'inline' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)) o.push(e.className + ' ' + e.textContent.trim() + ' ' + e.scrollWidth + '/' + e.clientWidth + ' ' + e.scrollHeight + '/' + e.clientHeight); return { o, n: l.length, nokta: ${SON}.innerText.includes('·') };`); n += r.n; if (r.nokta) kotu.push('ara nokta'); kotu.push(...r.o.map((x) => `[${w}${b ? ' büyük' : ''}] ${x}`)); } return { kotu: [...new Set(kotu)], n }; };
test('Bedenimi bul: tablodaki hiçbir yazı kesilmez', { skip: atla, timeout: 90000 }, async () => {
  await t.git('/?k=1#/daha'); await profilYukle(js, 'beden-yapay', 'acik'); await t.git('/?k=2#/bugun'); await bekle(600);
  await js("const m = await import('/js/bedenEkran.js'); m.bedenAsistaniAc(); await new Promise((r) => setTimeout(r, 400)); await m.bedenimiBulAc(); await new Promise((r) => setTimeout(r, 500)); return 1;"); for (let i = 0; i < 6 && await js(`return !!${SON}.querySelector('[data-bb-ileri]')`); i++) { await js(`${SON}.querySelector('[data-bb-ileri]').click(); return 1;`); await bekle(300); }
  const r = await olc('.bb-tur-k span, .bb-tur-k b, .bdn-soz b, .bdn-emin, .bdn-dayanak, .bdn-merdiven span, .bdn-marka-ad b, .bdn-beden b'); assert.ok(r.n > 15, `${r.n}`); assert.deepEqual(r.kotu, []);
});
test('Öğün ekleme: hazır menü kartının değerleri bütün, ara nokta yok', { skip: atla, timeout: 90000 }, async () => {
  await t.git('/?k=3#/daha'); await profilYukle(js, 'demo', 'acik'); await t.git('/?k=4#/bugun'); await bekle(600); await js("(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;"); await bekle(700); await js(`${SON}.querySelector('[data-tur="yemek"]')?.click(); return 1;`); for (let i = 0; i < 40 && !(await js(`return !!${SON}.querySelector('.mn-deger')`)); i++) await bekle(100);
  const r = await olc('.mn-deger, .mn-deger > span'); assert.ok(r.n >= 6, `${r.n}`); assert.deepEqual(r.kotu, []);
});
