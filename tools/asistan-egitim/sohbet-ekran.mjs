#!/usr/bin/env node
// Verilen konuşmaları gerçek sohbet ekranında yazar, cevapları döker ve ekran görüntüsü alır (yapay "demo" profili).
//   CHROME=/yol node tools/asistan-egitim/sohbet-ekran.mjs <çıktı klasörü> [--kok <uygulama klasörü>] [--tema gun|gece] [--hazir "s.yemekTercih = …"] ad="soru > devam > …" …
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from '../tarayici.mjs';
import { profilYukle } from '../profiller.mjs';
const argv = process.argv.slice(2); const bayrak = (ad) => { const i = argv.indexOf('--' + ad); return i < 0 ? null : argv.splice(i, 2)[1]; };
const kok = bayrak('kok'), tema = bayrak('tema') || 'gun', hazir = bayrak('hazir') || '', genislik = +(bayrak('genislik') || 412), yukseklik = +(bayrak('yukseklik') || 915); const [cikti, ...l] = argv; await mkdir(cikti, { recursive: true });
const b = await tarayiciAc({ genislik, yukseklik, kok }); let sira = 0;
try { for (const x of l) {
  const [ad, ...r] = x.split('='); const turlar = r.join('=').split(' > ');
  await b.tema(tema === 'gece'); await b.git('/?hazirla=1#/daha'); await profilYukle(b.js, 'demo', tema === 'gece' ? 'koyu' : 'acik');
  await b.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; ${hazir} }); return 1;`); await b.git(`/?c=${++sira}#/bugun`); await bekle(700);
  await b.js("const T = await import('/js/mebraTop.js'); for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) await new Promise((r) => setTimeout(r, 100)); await T.sohbetiAc(); await new Promise((r) => setTimeout(r, 900)); return 1;");
  for (const m of turlar) {
    // "[Düğme adı]" yazılırsa son kartta o düğmeye dokunulur
    const c = await b.js(`const T = await import('/js/mebraTop.js'); const W = (ms) => new Promise((r) => setTimeout(r, ms)); const m = ${JSON.stringify(m)}; const n = document.querySelectorAll('.mb-o').length;
      if (/^\\[.*\\]$/.test(m)) { const d = [...document.querySelectorAll('.mb-o button')].filter((z) => z.offsetParent && z.textContent.includes(m.slice(1, -1))).at(-1); if (!d) return 'DÜĞME YOK'; d.click(); }
      else { const g = document.querySelector('[data-mb-soru]'); g.value = m; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); }
      for (let i = 0; i < 160; i++) { await W(100); if (document.querySelectorAll('.mb-o').length > n && !T.T.mesgul) break; if (i > 25 && m[0] === '[' && !T.T.mesgul) break; }
      const s = [...document.querySelectorAll('.mb-o')].at(-1); return (s?.querySelector('p.gizli-metin')?.textContent || s?.textContent || '').slice(0, 900) + ' ‖ ' + document.querySelector('.mb-durum-yazi').textContent;`);
    console.log(`[${ad}] ${m}\n   → ${c.replace(/\u00a0/g, ' ')}`);
  }
  await b.js("const a = document.querySelector('.mb-akis'); a.scrollTop = a.scrollHeight; await new Promise((r) => setTimeout(r, 2500)); a.scrollTop = a.scrollHeight; return 1;");
  const t = await b.js("return document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.mb-akis *')].some((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.mbk-kaydir, .mb-w-tarif, .mb-tr, [style*=scroll]') && getComputedStyle(e.parentElement).overflowX === 'visible');"); if (t) console.log(`[${ad}] TAŞMA`);
  await writeFile(join(cikti, `${ad}-${tema}.png`), await b.goruntu());
} } finally { if (b.hatalar.length) console.log('HATA', b.hatalar.slice(0, 5)); await b.kapat(); }
process.exit(0);
