#!/usr/bin/env node
// Gezginin haritadaki yolculuğu: ekran saati elle ilerletilir, her kare ayrı çekilir (örnek; uygulama koduna girmez)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const K0 = join(KOK, 'docs', 'tasarim', 'onay', 'turkiye-harita', 'gezgin'); await mkdir(K0, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), { js, git, boyut, cdp } = t, no = (i) => String(i).padStart(3, '0');
const cek = async (ad) => writeFile(join(K0, `${ad}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64'));
const SAHNE = { 'k-tunceli': ['k', 'acik', [25, 24, 62, 23], 1], 'e-bitlis': ['e', 'acik', [12, 49, 13, 65], 1], 'k-nevsehir': ['k', 'koyu', [58, 38, 50, 68], 1], 'e-van': ['e', 'koyu', [49, 13, 65, 30], 1] };
const sec = process.argv.find((x) => x.startsWith('--sahne='))?.slice(8).split(',') || Object.keys(SAHNE), adim = 1000 / 30;
for (const ad of sec) {
  const [cins, tema, d, i] = SAHNE[ad];
  await boyut(412, 915, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema);
  await js(`const { store, anahtar, gunEkle } = await import('/js/store.js'); const r = await import('/js/turkiyeRota.js'), b = anahtar(); store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; r.yolaCik(s, 'agri', b); r.varislariIsle(s, b); s.turkiye.bekleyen = []; }); return 1;`);
  await bekle(200); await git(`/?h=${Math.random()}#/daha`); await bekle(1800); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return 1;"); await bekle(400);
  await js(`const { yer } = await import('/js/turkiyeHarita.js'), { IL } = await import('/js/turkiyeIller.js'), { kusUcusu } = await import('/js/turkiyeRota.js'); const d = ${JSON.stringify(d)}; let km = 0; const duraklar = d.map((k, i) => { if (i) km += kusUcusu(IL[d[i - 1]], IL[k]); return { k, km }; });
    const yol = { id: 'ornek${ad}', ad: 'Türkiye turu', d, duraklar, km, odak: [d[${i}], d[${i + 1}]] }; window.__o = { bas: duraklar[${i}].km, son: duraklar[${i + 1}].km, km: duraklar[${i}].km };
    window.__durum = () => ({ yol, km: __o.km, sonraki: duraklar.find((q) => q.km > __o.km + 1), gecilen: new Set(d.slice(0, ${i + 1})), etiket: 'Örnek', gezgin: '${cins}' });
    const m = await import('/js/turkiyeEkran.js'); await m.turkiyeAc(); for (let i = 0; i < 12 && !window.__harita; i++) { document.querySelector('.tt-varis [data-tt-geri]')?.click(); await new Promise((r) => setTimeout(r, 150)); } return 1;`);
  await bekle(3500); await cek(`${ad}-once`);
  const olc = process.argv.find((x) => x.startsWith('--olc='))?.slice(6);
  if (olc) { // gerçek saatle, işlemci yavaşlatılmış: yürüyüş sırasında kare araları
    await js("const G = await import('/js/turkiyeGezgin.js'); await G.gezginHazirla('" + cins + "'); return 1;"); await cdp('Emulation.setCPUThrottlingRate', { rate: +olc }); await bekle(800);
    console.log('ölçüm', ad, olc, await js(`const l = []; let s = 0, on = true; const f = (z) => { if (s) l.push(z - s); s = z; if (on) requestAnimationFrame(f); }; __o.km = __o.son; __harita.guncelle(__o.bas); requestAnimationFrame(f); await __harita.yuru(__o.bas); on = false; const q = [...l].sort((a, b) => a - b); return JSON.stringify({ kare: l.length, orta: +q[q.length >> 1].toFixed(1), p95: +q[Math.floor(q.length * .95)].toFixed(1), enUzun: +q.at(-1).toFixed(1), takilan: l.filter((x) => x > 25).length, uzun: l.filter((x) => x > 50).length, ilk1sn: l.slice(0, 50).filter((x) => x > 25).length });`)); await cdp('Emulation.setCPUThrottlingRate', { rate: 1 }); continue;
  }
  // Ekran saatini ele al
  await js(`let simdi = performance.now(); performance.now = () => simdi; const q = new Map(); let n = 1e6; window.requestAnimationFrame = (f) => { q.set(++n, f); return n; }; window.cancelAnimationFrame = (i) => q.delete(i); window.__ileri = (ms) => { simdi += ms; const l = [...q.values()]; q.clear(); for (const f of l) f(simdi); }; __o.km = __o.son; __harita.guncelle(__o.bas); __harita.yuru(__o.bas).then((x) => { window.__bitti = x ? 1 : 2; }); return 1;`);
  let k = 0, sonra = 0; for (; k < 480 && sonra < 40; k++) { await js(`__ileri(${adim}); await new Promise((r) => setTimeout(r, ${k < 45 ? 34 : 0})); return 1;`); await cek(`${ad}-${no(k)}`); if (await js('return window.__bitti || 0;')) sonra++; }
  console.log(ad, 'kare', k, await js('return [window.__bitti, JSON.stringify(__harita.gorunum())].join(" ");'));
}
console.log('hata', [...new Set(t.hatalar)].slice(0, 6).join('\n')); await t.kapat();
