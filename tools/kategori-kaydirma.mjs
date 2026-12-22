#!/usr/bin/env node
// Kategori listesinin aşağı kaydırınca devamını yüklemesi: yavaş işlemcide yeniden üretme ve denetim.
//   node tools/kategori-kaydirma.mjs [--tekrar 20] [--hiz 1,6] [--ayrinti]
// Her denemede kategori sayfası baştan açılır, dört yoldan biriyle dibe inilir ve liste durulana kadar beklenir.
// "takıldı": listenin sonu görünür, gösterilecek ürün var, 2,5 sn'dir yeni kart gelmiyor (kullanıcı dipte bekler, liste bitmiş gibi durur).
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const arg = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? v : process.argv[i + 1]; };
const TEKRAR = +arg('tekrar', 20), HIZ = arg('hiz', '1,6').split(',').map(Number), AYRINTI = process.argv.includes('--ayrinti');
const son = `[...document.querySelectorAll('.sayfa')].pop()`;
const t = await tarayiciAc({ genislik: 360, yukseklik: 800, olcek: 1 });
const { js, git, cdp, boyut } = t;
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await git('/#/daha'); await profilYukle(js, 'demo', 'koyu'); await git('/?a=1#/bugun');
await js(`const K = await import('/js/katalogEkran.js'); await K.agacYukle(); await K.gorselHazir();
  const IO = window.IntersectionObserver; window.__io = [];
  window.IntersectionObserver = class extends IO { constructor(f, o) { super((g, x) => { window.__io.push(...g.map((e) => (e.isIntersecting ? 1 : 0))); f(g, x); }, o); } };
  window.__ac = () => { window.__io = []; window.__k = K.kategoriAc({ ust: 'atistirmalik', tur: 'urun', ogunAl: () => 'ara', besinAc() {}, hizliEkle() {} }); return 1; }; return 1;`);
const olc = () => js(`const s = ${son}, g = s.querySelector('.sayfa-govde'), d = s.querySelector('[data-daha]').getBoundingClientRect(), r = g.getBoundingClientRect(), k = s.querySelectorAll('.kt-kart');
  return { n: k.length, uc: d.top < r.bottom && d.bottom > r.top, top: Math.round(g.scrollTop), yuk: g.scrollHeight, gor: g.clientHeight, kart: Math.round(k[0].getBoundingClientRect().height), io: window.__io.join('') };`);
const YOL = {
  'tek sıçrama': () => js(`const s = ${son}; s.querySelector('[data-daha]').scrollIntoView(); s.querySelector('.sayfa-govde').scrollBy(0, 99999); return 1;`),
  'parmakla hızlı kaydırma': async () => { for (let i = 0; i < 4; i++) await cdp('Input.synthesizeScrollGesture', { x: 180, y: 600, yDistance: -2600, speed: 9000, gestureSourceType: 'touch', preventFling: false }); },
  'dibe kadar kesintisiz': () => js(`const g = ${son}.querySelector('.sayfa-govde'); const b = performance.now(); await new Promise((r) => { const f = () => { g.scrollTop = g.scrollHeight; performance.now() - b < 1500 ? requestAnimationFrame(f) : r(); }; f(); }); return 1;`),
  'dibe inince hemen ekleme': () => js(`const g = ${son}.querySelector('.sayfa-govde'); const m = new MutationObserver(() => { g.scrollTop = g.scrollHeight; }); m.observe(${son}.querySelector('[data-kartlar]'), { childList: true }); g.scrollTop = g.scrollHeight; await new Promise((r) => setTimeout(r, 1500)); m.disconnect(); return 1;`),
};
let takilan = 0;
const kosu = async (ad, hiz, yol, n) => {
  let kotu = 0, az = 0; const ornek = [];
  await cdp('Emulation.setCPUThrottlingRate', { rate: hiz });
  for (let i = 0; i < n; i++) {
    await js('return __ac()');
    await bekle(yol ? [0, 40, 120, 400][i % 4] * hiz : 600 * hiz); // sayfa açılırken de kaydırılabilir
    const ilk = await olc();
    await yol?.();
    let o = await olc(), sabit = 0, once = o.n;
    while (sabit < 2500) { await bekle(250); sabit += 250; o = await olc(); if (o.n !== once) { once = o.n; sabit = 0; } if (o.n > 400) break; }
    const takildi = o.uc && o.n <= 400;
    if (takildi) kotu++; else if (yol && o.n <= 24) az++;
    if (AYRINTI || ((takildi || (yol && o.n <= 24)) && ornek.length < 3)) ornek.push(JSON.stringify({ i, ilk, son: o }));
    await js(`__k.kapat(); return 1;`); await bekle(350 + 100 * hiz);
  }
  takilan += kotu;
  console.log(`${ad} · işlemci ${hiz}× yavaş: ${n} denemede ${kotu} takılma, ${az} kez sondan önce durup 24 kartta kalma`);
  for (const x of ornek) console.log('    ' + x);
};
for (const h of HIZ) for (const [ad, f] of Object.entries(YOL)) await kosu(ad, h, f, TEKRAR);
for (const [g, y] of [[820, 1180], [1280, 1600]]) { await boyut(g, y, 1, false); await kosu(`geniş ekran ${g}×${y}, kaydırmadan`, 1, null, 3); }
await t.kapat();
console.log(`\nToplam takılma: ${takilan}`);
process.exit(takilan ? 1 : 0);
