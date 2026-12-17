#!/usr/bin/env node
// 120/hareket: uygulama geneli akıcılık ölçümü. Başsız Chrome, 412×915, dokunma, CPU ×4 (orta sınıf Android'e yakın).
// Her sahnede: uzun görevler (> 50 ms; sayı ve toplam), uzun animasyon kareleri (LoAF > 50 ms), kare düşmesi (rAF
// aralığı > 25 ms olan kare oranı), CLS (layout-shift toplamı, kullanıcı girdisiz), ve stil/yerleşim süresi (LoAF içindeki).
//   node tools/akicilik-olcum.mjs                  → bu kopya
//   node tools/akicilik-olcum.mjs --kok <klasör>   → başka kopya (ör. önce)
//   node tools/akicilik-olcum.mjs --json <dosya> --tekrar 3 --cpu 4
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad, v = null) => { const i = argv.indexOf('--' + ad); return i < 0 ? v : argv[i + 1]; };
const kok = bayrak('kok');
const TEKRAR = +bayrak('tekrar', 3);
const CPU = +bayrak('cpu', 4);
const jsonYol = bayrak('json');
const SAHNE = bayrak('sahne'); // ada göre süz (ör. sekme)
const EK_CSS = bayrak('css'); // karşılaştırma için sayfaya eklenen CSS
const t = await tarayiciAc({ kok: kok ? resolve(kok) : KOK });
const { js, git, cdp } = t;
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });

const OLCER = `
  window.__o = { lt: [], loaf: [], cls: 0, kareler: [], c: true };
  window.__po = [
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__o.lt.push(e.duration); }),
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__o.loaf.push({ d: e.duration, sl: e.duration - ((e.styleAndLayoutStart || e.startTime + e.duration) - e.startTime), blk: e.blockingDuration || 0 }); }),
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__o.cls += e.value; }),
  ];
  window.__po[0].observe({ type: 'longtask' });
  try { window.__po[1].observe({ type: 'long-animation-frame' }); } catch {}
  window.__po[2].observe({ type: 'layout-shift' });
  let son = 0; const f = (z) => { if (son) window.__o.kareler.push(z - son); son = z; if (window.__o.c) requestAnimationFrame(f); }; requestAnimationFrame(f);
  return true;`;
const BITIR = `window.__o.c = false; await new Promise((r) => setTimeout(r, 60)); window.__po.forEach((p) => p.disconnect());
  const o = window.__o; const k = o.kareler;
  return { ltSay: o.lt.length, ltTop: Math.round(o.lt.reduce((a, b) => a + b, 0)), ltEn: Math.round(Math.max(0, ...o.lt)),
    loafSay: o.loaf.length, stilYer: Math.round(o.loaf.reduce((a, b) => a + Math.max(0, b.sl), 0)),
    kare: k.length, dusen: k.filter((x) => x > 25).length, cls: +o.cls.toFixed(4) };`;

async function sahne(ad, hazirla, eylem, ms = 900) {
  if (SAHNE && !ad.includes(SAHNE)) return null;
  const l = [];
  for (let i = 0; i < TEKRAR; i++) {
    await hazirla?.();
    await bekle(400);
    await js(OLCER);
    await eylem();
    await bekle(ms);
    l.push(await js(BITIR));
  }
  // Ortanca (her ölçüt ayrı)
  const ort = (k) => { const v = l.map((x) => x[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
  const r = { ad, ltSay: ort('ltSay'), ltTop: ort('ltTop'), ltEn: ort('ltEn'), stilYer: ort('stilYer'), dusenOran: +(ort('dusen') / Math.max(1, ort('kare'))).toFixed(2), kare: ort('kare'), cls: ort('cls') };
  console.log(`  ${ad.padEnd(44)} uzun görev ${String(r.ltSay).padStart(2)} (${String(r.ltTop).padStart(4)} ms, en uzun ${String(r.ltEn).padStart(3)}) · stil+yerleşim ${String(r.stilYer).padStart(4)} ms · düşen kare %${Math.round(r.dusenOran * 100)} · CLS ${r.cls}`);
  return r;
}
const hash = (h) => js(`location.hash = '${h}'; return true;`);
const tikla = (s) => js(`document.querySelector(${JSON.stringify(s)})?.click(); return true;`);

await git('/#/daha'); await bekle(300);
await profilYukle(js, 'demo', 'koyu');
await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: true }; }); return true;`);
await git('/?o=' + Date.now() + '#/bugun');
await js(`const M = await import('/js/mebraTop.js'); for (let i = 0; i < 150 && (M.T.durum !== 'kose' || M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); return true;`);
// Bütün ekranlar bir kez (modüller önbellekte; ölçülen çizim ve hareket)
for (const h of ['#/ogunler', '#/ilerleme', '#/vucut', '#/bugun']) { await hash(h); await bekle(700); }
if (EK_CSS) await js(`const s = document.createElement('style'); s.textContent = ${JSON.stringify(EK_CSS)}; document.head.append(s); return true;`);
await cdp('Emulation.setCPUThrottlingRate', { rate: CPU });
console.log(`Akıcılık · CPU ×${CPU} · ${TEKRAR} tekrarın ortancası · ${kok || 'bu kopya'}`);
const S = [];
S.push(await sahne('sekme: Bugün → Öğünler', () => hash('#/bugun'), () => hash('#/ogunler')));
S.push(await sahne('sekme: Öğünler → İlerleme', () => hash('#/ogunler'), () => hash('#/ilerleme')));
S.push(await sahne('sekme: İlerleme → Ölçüm', () => hash('#/ilerleme'), () => hash('#/vucut')));
S.push(await sahne('sekme: Ölçüm → Bugün', () => hash('#/vucut'), () => hash('#/bugun')));
S.push(await sahne('İlerleme: Kilo sekmesi (grafik çizimi)', async () => { await hash('#/ilerleme'); await bekle(500); await tikla('[data-ilerleme-sekme="ozet"]'); }, () => tikla('[data-ilerleme-sekme="kilo"]'), 1400));
S.push(await sahne('alt sayfa açılış', async () => { await hash('#/bugun'); }, () => js(`const u = await import('/js/ui.js'); window.__s = u.sayfaAc({ baslik: 'Deneme', icerik: '<p>' + 'Deneme metni. '.repeat(60) + '</p>' }); return true;`)));
S.push(await sahne('alt sayfa kapanış', async () => { await js(`window.__s?.kapat(); const u = await import('/js/ui.js'); window.__s = u.sayfaAc({ baslik: 'Deneme', icerik: '<p>Deneme</p>' }); return true;`); await bekle(500); }, () => js(`window.__s.kapat(); return true;`)));
S.push(await sahne('kart açılır (ayrıntı)', async () => { await hash('#/ogunler'); await bekle(500); await js(`document.querySelectorAll('details.ayrinti-kart[open]').forEach((d) => { d.open = false; }); return true;`); }, () => tikla('details.ayrinti-kart > summary')));
S.push(await sahne('Bugün kaydırma (1,2 sn)', async () => { await hash('#/bugun'); await bekle(300); await js('scrollTo(0, 0); return true;'); }, () => js(`const t0 = performance.now(); await new Promise((r) => { const f = (z) => { const x = Math.min(1, (z - t0) / 1200); scrollTo(0, x * (document.documentElement.scrollHeight - innerHeight)); if (x < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); return true;`), 300));
S.push(await sahne('yemek ekleme (Öğünler, satır + toplamlar)', async () => { await hash('#/ogunler'); await bekle(400); }, () => js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { const g = (s.gunler[anahtar()] ??= {}); g.ogun ??= { kahvalti: [], ogle: [], aksam: [], ara: [] }; g.ogun.ara.push({ id: 'ak' + Date.now(), ad: 'Elma', k: 80, p: 0, c: 20, f: 0, fid: 'elma' }); }); return true;`)));
S.push(await sahne('Mebran sohbet açılış', async () => { await hash('#/bugun'); await bekle(300); await js(`document.querySelector('.mb-sohbet [data-kapat]')?.click(); return true;`); await bekle(1200); }, () => js(`(await import('/js/mebraTop.js')).sohbetiAc(); return true;`), 1400));
S.push(await sahne('Mebran sohbet kapanış', async () => { await js(`(await import('/js/mebraTop.js')).sohbetiAc(); return true;`); await bekle(1800); }, () => js(`document.querySelector('.mb-sohbet [data-kapat]')?.click(); return true;`), 1200));
await cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
await t.kapat();
if (jsonYol) await writeFile(jsonYol, JSON.stringify({ kok: kok || '.', cpu: CPU, tekrar: TEKRAR, sahneler: S.filter(Boolean) }, null, 1));
process.exit(0); // tarayıcı kapanışı bazen beklemede kalıyor
