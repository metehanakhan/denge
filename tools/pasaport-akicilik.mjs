#!/usr/bin/env node
// Pasaportun akıcılığı: işlemci yavaşlatılır (zayıf telefon), gerçek dokunma olayları verilir, her hareketin kare araları ölçülür.
//   node tools/pasaport-akicilik.mjs [--hiz=4,6]  → docs/tasarim/onay/pasaport-akicilik/olcum.txt
// takılan: 25 ms'den uzun kare arası; uzun: 50 ms'den uzun; kayıp: atlanan karelerin süresi (tools/turkiye-akicilik.mjs ile aynı ölçü).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'pasaport-akicilik'); await mkdir(CIKTI, { recursive: true });
const hizlar = (process.argv.find((a) => a.startsWith('--hiz='))?.slice(6) || '4,6').split(',').map(Number), satir = [];
const yaz = (x) => { console.log(x); satir.push(x); };
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), { js, git, cdp } = t;
const dok = (type, l = []) => cdp('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
const hareket = async (f, ms) => { await dok('touchStart', f(0)); const t0 = Date.now(); for (let o = 0; o < 1;) { await bekle(12); o = Math.min(1, (Date.now() - t0) / ms); await dok('touchMove', f(o)); } await dok('touchEnd'); };
const yer = (s) => js(`const r = [...document.querySelectorAll(${JSON.stringify(s)})].at(-1)?.getBoundingClientRect(); return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;`);
const cizik = (r, a, b, ya = 0.7, yb = 0.62) => (o) => [[r.x + r.w * (a + (b - a) * o), r.y + r.h * (ya + (yb - ya) * o)]];
const dokun = async (s) => { const r = await yer(s); if (!r) return; await dok('touchStart', [[r.x + r.w / 2, r.y + r.h / 2]]); await bekle(40); await dok('touchEnd'); };
const sayfa = () => js(`return document.querySelector('.tt-pasaport [data-ad]')?.textContent + (document.querySelector('.tt-pasaport [data-toplam]')?.textContent || '')`);

await git('/?k=1#/daha'); await profilYukle(js, 'demo', 'koyu');
for (const hiz of process.argv.includes('--yalniz-iz') ? [] : hizlar) {
  await cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  // İstanbul, Kocaeli, Sakarya gezildi; bir damga vurulmayı bekliyor
  await js("const { store, anahtar } = await import('/js/store.js'); const r = await import('/js/turkiyeRota.js'); const { GEZI_IL } = await import('/js/turkiyeGeziYer.js'); const b = anahtar(); store.guncelle((s) => { delete s.turkiye; s.gunler[b].adim = 1369; r.yolaCik(s, 'kapadokya', b); const T = s.turkiye; T.damga = { 34: b, 41: b, 54: b, 6: b, 7: b, 49: b }; T.gezi = {}; for (const p of [34, 41, 54, 6, 7, 49]) for (const k of GEZI_IL[p].yerler) T.gezi[k] = b; T.bekleyen = ['34']; T.bekleyenGezi = GEZI_IL[34].yerler.slice(0, 2); }); return 1;");
  await git(`/?k=${Math.random()}#/daha`); await bekle(500);
  await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(2500);
  await js("window.__o = { l: [], g: [], on: false }; let s = 0; const f = (z) => { if (__o.on) __o.l.push(z - s); s = z; requestAnimationFrame(f); }; requestAnimationFrame(f); new PerformanceObserver((q) => { if (__o.on) for (const e of q.getEntries()) __o.g.push(e.duration); }).observe({ type: 'longtask' }); return 1;");
  await cdp('Emulation.setCPUThrottlingRate', { rate: hiz }); await bekle(800);
  yaz(`\nİşlemci ${hiz} kat yavaş\n${'hareket'.padEnd(30)}${['kare', 'takılan', 'uzun', 'en uzun', 'kayıp ms', 'uzun iş'].map((x) => x.padStart(9)).join('')}`);
  const T = { kare: 0, takilan: 0, uzun: 0, en: 0, kayip: 0, is: 0 };
  const olc = async (ad, f) => {
    await js('__o.l = []; __o.g = []; __o.on = true; return 1;'); await f();
    const r = await js('__o.on = false; const l = __o.l.slice(1); return { kare: l.length, takilan: l.filter((x) => x > 25).length, uzun: l.filter((x) => x > 50).length, en: Math.round(Math.max(...l)), kayip: Math.round(l.reduce((a, x) => a + Math.max(0, x - 17), 0)), is: __o.g.length };');
    yaz(ad.padEnd(30) + [r.kare, r.takilan, r.uzun, r.en, r.kayip, r.is].map((x) => String(x).padStart(9)).join('') + `   ${await sayfa()}`);
    for (const k of Object.keys(T)) T[k] = k === 'en' ? Math.max(T.en, r.en) : T[k] + r[k]; await bekle(600);
  };
  await olc('pasaport açılışı, üç damga', async () => { await dokun('[data-pasaporta]'); await bekle(7500); });
  const D = await yer('.tt-defter');
  await olc('sola çek, dört sayfa', async () => { for (let i = 0; i < 4; i++) { await hareket(cizik(D, 0.9, 0.15), 260); await bekle(700); } });
  await olc('sağa çek, dört sayfa', async () => { for (let i = 0; i < 4; i++) { await hareket(cizik(D, 0.1, 0.88), 260); await bekle(700); } });
  await olc('yavaş çek, bırakmadan', async () => { await hareket((o) => [[D.x + D.w * (0.55 + 0.38 * Math.cos(o * 9)), D.y + D.h * (0.7 - 0.2 * Math.sin(o * 5))]], 2600); await bekle(700); });
  await olc('sonraki düğmesi, üç kez', async () => { for (let i = 0; i < 3; i++) { await dokun('.tt-pasaport [data-ileri]'); await bekle(850); } });
  await olc('son sayfaya', async () => { await dokun('.tt-pasaport [data-son]'); await bekle(1700); });
  await olc('ilk sayfaya', async () => { await dokun('.tt-pasaport [data-ilk]'); await bekle(1700); });
  const S = await yer('.tt-pasaport [data-surgu]');
  await olc('sürgüyü baştan sona kaydır', async () => { await hareket((o) => [[S.x + 14 + (S.w - 28) * o * 0.8, S.y + S.h / 2]], 1800); await bekle(800); });
  await olc('şehir seç, deftere dön', async () => { await dokun('.tt-pasaport [data-tumu], .tt-pasaport [data-icindekiler]'); await bekle(1300); await dokun('.tt-kat:last-of-type [data-il="50"], .tt-kat:last-of-type [data-sayfa]'); await bekle(1800); });
  await olc('pasaportu kapat', async () => { await dokun('.tt-pasaport [data-tt-geri]'); await bekle(900); });
  yaz('TOPLAM'.padEnd(30) + Object.values(T).map((x) => String(x).padStart(9)).join(''));
  await js('history.back(); return 1;'); await bekle(500);
}
// --iz: tek hareketin izi; ana iş parçacığında süre neye gidiyor (kendi süresi) ve 25 ms'yi aşan işlerin içi
if (process.argv.includes('--iz')) {
  await cdp('Emulation.setCPUThrottlingRate', { rate: 1 }); await git('/?iz=1#/daha'); await bekle(500);
  await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(1500); await js("document.querySelector('[data-pasaport]').click(); return 1;"); await bekle(2500); await js("document.querySelector('.tt-serit-yer [data-il=\"34\"]')?.click(); return 1;"); await bekle(2500);
  await cdp('Emulation.setCPUThrottlingRate', { rate: 4 }); await bekle(800);
  const D = await yer('.tt-defter'), isler = { son: async () => { await dokun('.tt-pasaport [data-son]'); await bekle(1500); }, ilk: async () => { await dokun('.tt-pasaport [data-ilk]'); await bekle(1500); }, cek: async () => { for (let i = 0; i < 2; i++) { await hareket(cizik(D, 0.9, 0.15), 260); await bekle(800); } }, surgu: async () => { const S = await yer('.tt-pasaport [data-surgu]'); await hareket((o) => [[S.x + 14 + (S.w - 28) * o * 0.8, S.y + S.h / 2]], 900); await bekle(600); } };
  for (const [ad, f] of Object.entries(isler)) {
    const olay = []; let bitti; const son = new Promise((ok) => { bitti = ok; }); t.olaylarDinle('Tracing.dataCollected', (x) => olay.push(...(x.value || x.params?.value || []))); t.olaylarDinle('Tracing.tracingComplete', () => bitti());
    await cdp('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'toplevel', 'disabled-by-default-devtools.timeline.invalidationTracking', 'disabled-by-default-devtools.timeline.stack'] } }); await f(); await cdp('Tracing.end'); await Promise.race([son, bekle(15000)]);
    const adlar = new Map(olay.filter((e) => e.name === 'thread_name').map((e) => [`${e.pid}:${e.tid}`, e.args.name])), kol = new Map();
    for (const e of olay) if (e.ph === 'X' && e.dur) { const k = `${e.pid}:${e.tid}`; if (!kol.has(k)) kol.set(k, []); kol.get(k).push(e); }
    yaz(`\nİZ ${ad} (${olay.length} olay)`);
    const say = {}; for (const e of olay) if (/InvalidationTracking/.test(e.name)) { const d = e.args?.data || {}, a = [e.name.replace('InvalidationTracking', ''), d.nodeName, d.reason, d.changedAttribute || d.changedClass || d.changedId || d.changedPseudo || d.extraData || '', d.selectorPart || (d.invalidationSet || '').slice(0, 90) || ''].join(' ¦ '); say[a] = (say[a] || 0) + 1; }
    for (const [a, v] of Object.entries(say).sort((x, y) => /BODY|HTML/.test(y[0]) - /BODY|HTML/.test(x[0]) || y[1] - x[1]).slice(0, 6)) yaz(`   ${v} × ${a}`);
    for (const e of olay.filter((x) => x.name === 'ScheduleStyleInvalidationTracking' && /BODY/.test(x.args?.data?.nodeName)).slice(0, 6)) yaz(`   yığın: ${(e.args.data.stackTrace || []).slice(0, 5).map((f) => `${f.functionName}@${(f.url || '').split('/').pop()}:${f.lineNumber}:${f.columnNumber}`).join(' < ') || 'yok'}`);
    for (const [k, l] of kol) {
      l.sort((a, b) => a.ts - b.ts || b.dur - a.dur); const yigin = [], top = {}, ust = [];
      for (const e of l) { while (yigin.length && yigin.at(-1).ts + yigin.at(-1).dur <= e.ts) yigin.pop(); e.oz = e.dur; e.ic = {}; if (yigin.length) yigin.at(-1).oz -= e.dur; else ust.push(e); e.kok = yigin[0] || e; yigin.push(e); }
      for (const e of l) { const a = e.name + (e.name === 'FunctionCall' ? ` ${e.args?.data?.functionName}@${(e.args?.data?.url || '').split('/').pop()}` : ''); top[a] = (top[a] || 0) + e.oz; e.kok.ic[a] = (e.kok.ic[a] || 0) + e.oz; }
      const toplam = ust.reduce((a, e) => a + e.dur, 0) / 1000; if (toplam < 60) continue;
      const ilk = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([a, v]) => `${a} ${(v / 1000).toFixed(1)}`).join(', ');
      yaz(`${adlar.get(k) || k}: ${toplam.toFixed(0)} ms | ${ilk(top, 14)}`);
      if (/RendererMain|Raster|Worker|Compositor|VizC|GpuMain/.test(adlar.get(k) || '')) for (const e of ust.filter((x) => x.dur > 25000).slice(0, 14)) yaz(`   +${((e.ts - ust[0].ts) / 1000).toFixed(0)} ${(e.dur / 1000).toFixed(0)} ms: ${ilk(e.ic, 7)}`);
    }
  }
}
yaz(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? ' ' + t.hatalar[0].slice(0, 300) : ''}`);
await writeFile(join(CIKTI, 'olcum.txt'), satir.join('\n') + '\n');
await t.kapat();
