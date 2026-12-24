// 1.20.4 ile adayın açılışı ve Mebran'ın ilk yüklenmesi (işlemci 4 kat yavaş, 6 tur, sırayla)
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const orta = (l) => l.sort((a, b) => a - b)[l.length >> 1], S = {};
for (const [ad, kok] of [['1.20.4', process.argv[2]], ['1.20.5', process.argv[3]]]) {
  const t = await tarayiciAc({ genislik: 393, yukseklik: 851, olcek: 2, kok }), { js, git, cdp } = t, r = { ilkBoya: [], bugun: [], kb: [], istek: [], mebran: [], mebranKb: [] };
  await git('/?s=0#/daha'); await profilYukle(js, 'demo', 'koyu');
  await cdp('Network.enable').catch(() => {}); await cdp('Network.setCacheDisabled', { cacheDisabled: true }); await cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  for (let i = 1; i <= 6; i++) {
    await cdp('Page.navigate', { url: 'about:blank' }); await bekle(400);
    await git(`/?s=${i}#/bugun`);
    const o = await js(`for (let k = 0; k < 400 && !document.querySelector('.kalori-gosterge'); k++) await new Promise((r) => setTimeout(r, 25)); const bugun = performance.now(); await new Promise((r) => setTimeout(r, 6000)); const e = performance.getEntriesByType('resource'); return { bugun, ilk: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0, kb: e.reduce((a, x) => a + x.encodedBodySize, 0) / 1024, n: e.length, zeka: e.filter((x) => x.name.includes('zeka/')).length };`);
    const m = await js(`const n = performance.getEntriesByType('resource').length, a = performance.now(); const E = await import('/js/mebraDiyalog.js'); const Z = await E.zekaYukle(); const ms = performance.now() - a; const e = performance.getEntriesByType('resource').filter((x) => x.name.includes('zeka/')); return { ms, kb: e.reduce((a, x) => a + x.encodedBodySize, 0) / 1024, l: e.map((x) => x.name.split('/').pop().split('?')[0]) };`);
    r.ilkBoya.push(o.ilk); r.bugun.push(o.bugun); r.kb.push(o.kb); r.istek.push(o.n); r.mebran.push(m.ms); r.mebranKb.push(m.kb); if (i === 1) console.log(ad, 'açılışta zeka dosyası:', o.zeka, 'Mebran:', m.l.join(' '));
  }
  S[ad] = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(orta(v))])); console.log(ad, JSON.stringify(S[ad]), 'ham bugün', r.bugun.map(Math.round).join(','));
  await t.kapat();
}
