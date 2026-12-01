#!/usr/bin/env node
// Prompt V belgeleri: Vücut ekranı ve 11 bölge kartının 2x görüntüleri, animasyon kare dizileri.
//   node tools/vucut3d-cekim.mjs once  [--kok <başka çalışma ağacı>]   → docs/tasarim/vucut3d/*-once*.png
//   node tools/vucut3d-cekim.mjs sonra                                → *-sonra*.png + tools/manken/cikti/kareler/ (GIF için)
// --kok: önce görüntülerini eski sürümün çalışma ağacından (git worktree) çekmek için; çıktı yine bu depoya yazılır.
import { writeFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const evre = process.argv[2] === 'once' ? 'once' : 'sonra';
const ki = process.argv.indexOf('--kok');
if (ki > 0) process.env.DENGE_KOK = process.argv[ki + 1];
const CIKTI = join(KOK, 'docs', 'tasarim', 'vucut3d');
const KARE = join(KOK, 'tools', 'manken', 'cikti', 'kareler');
await mkdir(CIKTI, { recursive: true });
const BOLGE = ['boyun', 'omuz', 'gogus', 'kol', 'onkol', 'bilek', 'bel', 'karin', 'kalca', 'uyluk', 'baldir'];

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2, kok: process.env.DENGE_KOK });
const { js, git, boyut, cdp, kapat } = t;
let n = 0;
const kaydet = async (ad, clip) => {
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
  await writeFile(ad, Buffer.from(data, 'base64'));
};
async function veri(durum, tema) {
  await git('/?hazirla#/daha');
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js');
    const v = ${durum === 'dolu' ? 'd.demoVeri()' : 'd.ilkGunVeri()'}; v.profil.tema = '${tema}'; store.iceAktar(JSON.stringify(v));
    try { localStorage.removeItem('denge.manken'); } catch {}`);
}
async function mankenBekle() {
  for (let i = 0; i < 60; i++) {
    if (await js(`const im = [...document.querySelectorAll('.m3-katman img')]; return !document.querySelector('.m3-katman') || (im.length && im[0].complete && im[0].naturalWidth > 0)`)) break;
    await bekle(100);
  }
  await bekle(900);
}

// 1) Vücut ekranı: telefon koyu/açık × boş/dolu, tablet koyu dolu
for (const durum of ['bos', 'dolu']) {
  for (const tema of ['koyu', 'acik']) {
    await boyut(390, 844, 2, true);
    await veri(durum, tema);
    await git(`/?c=${++n}#/vucut`);
    await mankenBekle();
    await kaydet(join(CIKTI, `vucut-${evre}-telefon-${tema}-${durum}.png`));
  }
}
await boyut(1280, 800, 2, false);
await veri('dolu', 'koyu');
await git(`/?c=${++n}#/vucut`);
await mankenBekle();
await kaydet(join(CIKTI, `vucut-${evre}-tablet-koyu-dolu.png`));

// 2) Bölge kartları (telefon, koyu, dolu)
await boyut(390, 844, 2, true);
await veri('dolu', 'koyu');
for (const b of BOLGE) {
  await git(`/?c=${++n}#/vucut`);
  await js(`(await import('/js/views/vucut.js')).bolgeAc('${b}')`);
  await bekle(1100);
  await kaydet(join(CIKTI, `kart-${b}-${evre}.png`));
}
await veri('dolu', 'acik');
await git(`/?c=${++n}#/vucut`);
await js(`(await import('/js/views/vucut.js')).bolgeAc('bel')`);
await bekle(1100);
await kaydet(join(CIKTI, `kart-bel-${evre}-acik.png`));

if (evre === 'sonra') {
  await rm(KARE, { recursive: true, force: true });
  await mkdir(KARE, { recursive: true });
  await veri('dolu', 'koyu');
  await git(`/?c=${++n}#/vucut`);
  await mankenBekle();
  const kutu = await js(`const r = document.querySelector('.m3').getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, width: r.width, height: r.height }`);
  await js(`window.scrollTo(0, ${Math.max(0, kutu.y - 70)})`);
  await bekle(200);
  const alan = async () => { const r = await js(`const r = document.querySelector('.m3').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }`); return r; };
  // a) zaman kaydırıcısı: ilk günden hedefe
  const enCok = await js(`return +document.querySelector('[data-m3-zaman]').max`);
  for (let i = 0; i <= enCok; i++) {
    await js(`const z = document.querySelector('[data-m3-zaman]'); z.value = ${i}; z.dispatchEvent(new Event('input', { bubbles: true }));`);
    await bekle(260);
    await kaydet(join(KARE, `zaman-${String(i).padStart(3, '0')}.png`), await alan());
  }
  await js(`const z = document.querySelector('[data-m3-zaman]'); z.value = ${enCok - 1}; z.dispatchEvent(new Event('input', { bubbles: true }));`);
  // b) döndürme: fareyle sürükleme (pointer olayları)
  const r = await alan();
  const x0 = r.x + r.width / 2, y0 = r.y + r.height * 0.3;
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0 - 140, y: y0, button: 'left', clickCount: 1 });
  for (let i = 0; i <= 24; i++) {
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 - 140 + i * 13, y: y0, button: 'left', buttons: 1 });
    await bekle(120);
    await kaydet(join(KARE, `dondur-${String(i).padStart(3, '0')}.png`), await alan());
  }
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x0 + 172, y: y0, button: 'left', clickCount: 1 });
  await bekle(1200);
  // c) yeni tartı kaydedilince incelme animasyonu: önceki hâl 1,4 seviye daha kilolu kabul edilir
  await js(`const m = JSON.parse(localStorage.getItem('denge.manken')); m.p += 1.4; m.kg += 2.1; localStorage.setItem('denge.manken', JSON.stringify(m));`);
  await git(`/?c=${++n}#/vucut`);
  await js(`window.scrollTo(0, ${Math.max(0, kutu.y - 70)})`);
  const t0 = Date.now();
  for (let i = 0; i < 22; i++) {
    await kaydet(join(KARE, `animasyon-${String(i).padStart(3, '0')}.png`), await alan().catch(() => kutu));
    await bekle(Math.max(0, t0 + (i + 1) * 90 - Date.now()));
  }
}
console.log(`tamam · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
