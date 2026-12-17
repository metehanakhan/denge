import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const t = await tarayiciAc({});
await t.git('/#/daha'); await profilYukle(t.js, 'demo', 'koyu');
await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: true, sohbet: { mesajlar: [], baglam: {} } }; }); return 1`);
await t.git('/?x=' + Date.now() + '#/bugun');
await t.js(`const M = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (M.T.durum !== 'kose' || M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); return 1`);
const olc = (ad, kod) => t.js(`window.__l = []; const po = new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l.push({ d: Math.round(e.duration), blk: Math.round(e.blockingDuration||0), rs: Math.round(e.renderStart - e.startTime), sty: Math.round((e.styleAndLayoutStart||0) - e.startTime), sc: (e.scripts||[]).map(s => (s.sourceFunctionName||'') + '@' + (s.sourceURL||'').split('/').pop() + ':' + Math.round(s.duration)).join(' | ') }); }); po.observe({ type: 'long-animation-frame', buffered: false });
  ${kod}
  await new Promise(r => setTimeout(r, 2500)); po.disconnect(); return JSON.stringify(window.__l);`).then((x) => console.log(ad, x));
await olc('ac1', `(await import('/js/mebraTop.js')).sohbetiAc();`);
await olc('soru', `const g = document.querySelector('.mb-sohbet [data-mb-soru]'); g.value = 'Su ne kadar içmeliyim?'; document.querySelector('.mb-sohbet [data-form]').requestSubmit(); await new Promise(r => setTimeout(r, 4000));`);
await olc('kapa', `document.querySelector('.mb-sohbet [data-kapat]').click();`);
await bekle(1000);
await olc('ac2', `(await import('/js/mebraTop.js')).sohbetiAc();`);
await t.kapat();
