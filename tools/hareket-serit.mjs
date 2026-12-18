#!/usr/bin/env node
// 120/hareket: hareketlerin 6 karelik şeritleri (docs/tasarim/onay/120-hareket/). Gerçek zamanlı ekran yayını
// (Page.startScreencast) kaydedilir; hareketin süresine eşit aralıklı 6 kare seçilir, sayfada tuvalde yan yana dizilir.
//   node tools/hareket-serit.mjs --etiket sonra            → bu kopya
//   node tools/hareket-serit.mjs --kok <klasör> --etiket once
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad, v = null) => { const i = argv.indexOf('--' + ad); return i < 0 ? v : argv[i + 1]; };
const kok = bayrak('kok');
const etiket = bayrak('etiket', 'sonra');
const YALNIZ = bayrak('yalniz');
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '120-hareket');
await mkdir(CIKTI, { recursive: true });
const W = 412, H = 915;
const t = await tarayiciAc({ genislik: W, yukseklik: H, olcek: 1, kok: kok ? resolve(kok) : KOK });
const { js, git, cdp } = t;
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
const kareler = [];
t.olaylarDinle('Page.screencastFrame', (p) => { kareler.push({ t: p.metadata.timestamp * 1000, veri: p.data }); cdp('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {}); });

async function hazirla(tema) {
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: tema === 'acik' ? 'light' : 'dark' }] });
  await git('/?s=' + Date.now() + '#/daha'); await bekle(300);
  await profilYukle(js, 'demo', tema);
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: true }; }); return true;`);
  await git('/?s=' + Date.now() + '#/bugun');
  await js(`const M = await import('/js/mebraTop.js'); for (let i = 0; i < 150 && (M.T.durum !== 'kose' || M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); M.ogeler().top.dataset.durum = 'td'; await import('/js/mebraEkran.js'); return true;`);
}
// Hareketi kaydeder: yayın açılır, eylem yapılır, ms boyunca kare toplanır; eylemden sonraki ilk 'sure' ms'ye 6 kare
async function serit(ad, tema, eylem, sure = 600, bekleMs = 1200) {
  kareler.length = 0;
  await cdp('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1, maxWidth: W, maxHeight: H });
  await bekle(300);
  const t0 = Date.now();
  try { await eylem(); await bekle(bekleMs); } finally { await cdp('Page.stopScreencast').catch(() => {}); }
  const l = kareler.filter((k) => k.t >= t0 - 30);
  if (l.length < 2) { console.log(`  ${ad}: kare yok`); return; }
  const secilen = Array.from({ length: 6 }, (_, i) => { const hedef = t0 + (sure * i) / 5; return l.reduce((a, b) => (Math.abs(b.t - hedef) < Math.abs(a.t - hedef) ? b : a)); });
  const png = await js(`const l = ${JSON.stringify(secilen.map((k) => k.veri))}; const zs = ${JSON.stringify(secilen.map((k) => Math.round(k.t - t0)))};
    const imgs = await Promise.all(l.map((v) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/jpeg;base64,' + v; })));
    const w = 206, h = Math.round(imgs[0].height * w / imgs[0].width), p = 8;
    const c = document.createElement('canvas'); c.width = (w + p) * 6 + p; c.height = h + 34; const g = c.getContext('2d');
    g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
    imgs.forEach((im, i) => { g.drawImage(im, p + i * (w + p), 26, w, h); g.fillStyle = '#ddd'; g.font = '600 14px sans-serif'; g.fillText(zs[i] + ' ms', p + i * (w + p) + 4, 18); });
    return c.toDataURL('image/png').split(',')[1];`);
  const dosya = join(CIKTI, `${etiket}-${ad}-${tema === 'koyu' ? 'gece' : 'gun'}.png`);
  await writeFile(dosya, Buffer.from(png, 'base64'));
  console.log(`  ${ad} (${tema}): ${l.length} kare kaydedildi → ${dosya.split(/[\\/]/).slice(-1)[0]}`);
}
// [ad, önce (kayıt dışı), eylem (kayıt), şeridin kapsadığı süre, kayıt süresi]
const SAHNELER = [
  ['sohbet-acilis', null, () => js(`(await import('/js/mebraTop.js')).sohbetiAc(); return true;`), 900],
  ['sohbet-kapanis', () => js(`const M = await import('/js/mebraTop.js'); for (let i = 0; i < 80 && !(document.querySelector('.mb-sohbet [data-kapat]') && !M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 500)); return true;`), () => js(`document.querySelector('.mb-sohbet [data-kapat]').click(); return true;`), 650],
  ['sekme-gecisi', () => bekle(800), () => js(`location.hash = '#/ogunler'; return true;`), 360],
  ['alt-sayfa', async () => { await js(`location.hash = '#/bugun'; return true;`); await bekle(900); }, () => js(`const u = await import('/js/ui.js'); u.sayfaAc({ baslik: 'Deneme', icerik: '<p>' + 'Deneme metni. '.repeat(40) + '</p>' }); return true;`), 420],
  ['grafik-cizimi', async () => { await js(`document.querySelector('.sayfa-arka [data-kapat]')?.click(); location.hash = '#/ilerleme'; return true;`); await bekle(1200); }, () => js(`document.querySelector('[data-ilerleme-sekme="kilo"]')?.click(); return true;`), 1100],
  ['rehberli-tur', async () => { await js(`location.hash = '#/bugun'; return true;`); await bekle(1200); }, () => js(`dispatchEvent(new CustomEvent('kiloa:mebranTur', { detail: { ekran: 'bugun' } })); return true;`), 1000, 2000],
];
for (const tema of ['koyu', 'acik']) {
  await hazirla(tema);
  for (const [ad, once, eylem, sure, kayit] of SAHNELER) {
    if (YALNIZ && !YALNIZ.split(',').includes(ad)) continue;
    try { await once?.(); await serit(ad, tema, eylem, sure, kayit || 1200); } catch (e) { console.log(`  ${ad}: ${e.message}`); }
  }
  await js(`(await import('/js/mebraTur.js').catch(() => null))?.turBitir?.(); return true;`).catch(() => {});
}
process.exit(0);
