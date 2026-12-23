#!/usr/bin/env node
// Üst üste binme denetimi (23 Aralık 2026; kullanıcı: Su kutusunda yazı bardakların altında kalmıştı, sayfa alt barın altından akıyordu).
//   node tools/ust-uste.mjs [--yazi 100,130] [--genislik 394] [--parca 1/3]
// Her yerde (tools/tasma-denetimi.mjs YERLER ve Mebran'ın açılış ekranı):
//   1. ust-uste   : aynı kartta iki yazı, ya da yazı ile küçük simge/görsel, birbirinin üstüne biniyor
//   2. alt-aralik : dibe yapışık ya da sabit bir çubuğun altında ekranın dibine kadar boşluk var (altından sayfa görünür)
//   3. bar-saydam : alt çubuğun zemini saydam (arkasından sayfa görünür)
// Rapor: çıktı ve docs/tasarim/onay/ust-uste/<genişlik>-<yazı>.txt
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { YERLER } from './tasma-denetimi.mjs';

const arg = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? v : process.argv[i + 1]; };
const YAZI = arg('yazi', '100,130').split(',').map(Number), G = +arg('genislik', 394);
const [pn, pt] = arg('parca', '1/1').split('/').map(Number);
const SOHBET = ['mebran-acilis', 'bugun', "const T = await import('/js/mebraTop.js'); const W = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 120 && (T.T.durum !== 'kose' || T.T.mesgul); i++) await W(100); await T.sohbetiAc(); await W(1200)"];

export const OLC = `return (() => {
  const H = innerHeight, W = innerWidth, sorun = [];
  const kok = [...document.querySelectorAll('.mb-sohbet.acik, .sayfa')].filter((e) => e.getBoundingClientRect().height).at(-1) || document.body;
  const gor = (e) => { for (let a = e; a && a !== document.documentElement; a = a.parentElement) { const s = getComputedStyle(a); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .15) return false; } return true; };
  const kirp = (e, r) => { let k = { l: r.left, t: r.top, r: r.right, b: r.bottom }; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX === 'visible' && s.overflowY === 'visible') continue; const q = a.getBoundingClientRect(); k = { l: Math.max(k.l, q.left), t: Math.max(k.t, q.top), r: Math.min(k.r, q.right), b: Math.min(k.b, q.bottom) }; } return k; };
  const sabit = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === 'fixed' || p === 'sticky') return a; } return null; };
  // İkisi de o noktada gerçekten görünüyor mu: aralarında dolu zeminli başka bir katman yoksa
  const dolu = (e) => { const m = /rgba?\\(([^)]+)\\)/.exec(getComputedStyle(e).backgroundColor)?.[1].split(/[ ,/]+/).map(Number); return m && (m.length < 4 || m[3] > .85); };
  const birlikte = (a, b, x, y) => { const s = document.elementsFromPoint(x, y), i = s.findIndex((e) => e === a || a.contains(e)), j = s.findIndex((e) => e === b || b.contains(e)); if (i < 0 || j < 0) return false; const [u, d, alt] = i < j ? [i, j, b] : [j, i, a]; return !s.slice(u, d).some((e) => dolu(e) && !e.contains(alt)); };
  const DISI = '.gizli-metin, .sr-only, .alt-menu, .yan-menu, .mb-top, .mb-top-dugme, .bildirim, script, style';
  const l = [];
  const y = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
  for (let n; (n = y.nextNode());) {
    const e = n.parentElement; if (!n.data.trim() || !e || e.closest(DISI) || e.closest('svg') || !gor(e)) continue;
    const a = document.createRange(); a.selectNodeContents(n);
    const fs = parseFloat(getComputedStyle(e).fontSize);
    for (const r of a.getClientRects()) { const k = kirp(e, r); const pay = Math.max(0, (k.b - k.t - fs) / 2); if (k.r - k.l > 3 && k.b - k.t > 5) l.push({ e, tur: 'yazi', ad: n.data.trim().slice(0, 28), l: k.l, r: k.r, t: k.t + pay, b: k.b - pay, s: sabit(e) }); }
  }
  for (const e of kok.querySelectorAll('svg, img, i')) {
    if (e.closest(DISI) || (e.tagName !== 'svg' && e.closest('svg')) || !gor(e)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6 || r.width > 72 || r.height > 72) continue;
    const k = kirp(e, r); if (k.r - k.l > 4 && k.b - k.t > 4) l.push({ e, tur: 'simge', ad: '<' + e.tagName + '.' + String(e.getAttribute('class') || '').split(' ')[0] + '>', l: k.l, r: k.r, t: k.t, b: k.b, s: sabit(e) });
  }
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j]; if (a.e === b.e || a.s !== b.s || (a.tur === 'simge' && b.tur === 'simge') || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), z = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (x > 4 && z > 4 && birlikte(a.e, b.e, (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2, (Math.max(a.t, b.t) + Math.min(a.b, b.b)) / 2)) sorun.push({ tur: 'ust-uste', ayrinti: '"' + a.ad + '" ile "' + b.ad + '" ' + Math.round(x) + 'x' + Math.round(z) + ' @' + Math.round(a.t) });
  }
  const bar = document.querySelector('.alt-menu');
  if (kok === document.body && bar && getComputedStyle(bar).display !== 'none') {
    const r = bar.getBoundingClientRect(), z = getComputedStyle(bar).backgroundColor;
    if (Math.abs(r.bottom - H) > 1 || r.left > 1 || r.right < W - 1) sorun.push({ tur: 'alt-aralik', ayrinti: 'alt menü ' + [r.left, r.right, r.bottom].map(Math.round) + ' / ' + W + 'x' + H });
    if (/rgba|\\//.test(z)) sorun.push({ tur: 'bar-saydam', ayrinti: z });
  }
  for (const e of kok.querySelectorAll('*')) {
    const s = getComputedStyle(e); if (!['fixed', 'sticky'].includes(s.position) || e.closest(DISI) || !gor(e)) continue;
    const r = e.getBoundingClientRect(); if (r.width < W * .6 || r.height < 30 || r.height > H * .4) continue;
    if (r.bottom < H - 2 && r.bottom > H - 60 && r.top > H * .6) sorun.push({ tur: 'alt-aralik', ayrinti: e.tagName + '.' + String(e.className).split(' ')[0] + ' altında ' + Math.round(H - r.bottom) + ' px' });
  }
  return sorun;
})()`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = await tarayiciAc({ genislik: G, yukseklik: 875, olcek: 1 });
  const { js, git, kapat } = t;
  const yerler = [...YERLER, SOHBET].filter((_, i) => i % pt === pn - 1);
  const cikti = join(KOK, 'docs', 'tasarim', 'onay', 'ust-uste'); await mkdir(cikti, { recursive: true });
  let n = 0, toplam = 0;
  for (const y of YAZI) {
    const satir = new Set();
    await git('/?hazirla#/daha'); await bekle(300); await profilYukle(js, 'demo', 'koyu');
    for (const [ad, rota, hazirla] of yerler) {
      await git(`/?c=${++n}#/${rota}`);
      await js(`const k = document.documentElement.style; k.fontSize = '${y}%'; k.setProperty('--yedek-ust', '45px'); k.setProperty('--yedek-alt', '20px');`); await bekle(350);
      if (hazirla) { try { await js(hazirla); } catch (e) { satir.add(`${ad} [acilmadi] ${String(e.message).slice(0, 90)}`); continue; } await bekle(500); }
      const boy = await js(`const s = [...document.querySelectorAll('.mb-sohbet.acik .mb-akis, .sayfa .sayfa-govde')].at(-1) || document.scrollingElement; globalThis.__k = s; return [s.scrollHeight, s.clientHeight];`);
      for (let k = 0; k < Math.min(6, Math.ceil(boy[0] / boy[1])); k++) {
        await js(`__k.scrollTop = ${k * boy[1] * 0.85};`); await bekle(120);
        for (const s of await js(OLC)) satir.add(`${ad} [${s.tur}] ${s.ayrinti.replace(/ @-?\d+$/, '')}`);
      }
    }
    toplam += satir.size;
    console.log(`== ${G} px, yazı %${y}: ${satir.size} bulgu, ${yerler.length} yer`); for (const s of satir) console.log('  ' + s);
    await writeFile(join(cikti, `${G}-${y}-${pn}.txt`), [...satir].join('\n') + '\n');
  }
  if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 8).join(' | '));
  await kapat();
  process.exit(0);
}
