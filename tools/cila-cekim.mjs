#!/usr/bin/env node
// Detay cilası önce ve sonra görüntüleri (docs/DIYETISYEN_DENETIMI.md "Detay cilası"). Her sahne bir öğenin çevresini keser.
// Dokunma hedefi sahnelerinde etkin isabet alanı (öğe ve ::before genişletmesi) kesik çizgiyle çizilir; yeşil 44 px ve üstü,
// turuncu altı. Yalnız yapay profiller.
//   node tools/cila-cekim.mjs <once|sonra> [--kok eski-ağaç] [--sadece ad1,ad2]
//   → docs/tasarim/onay/diyetisyen/cila/<ad>-<once|sonra>.jpg
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sSadece] = ['kok', 'sadece'].map(bayrak);
const [evre] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/cila-cekim.mjs <once|sonra> [--kok klasör]'); process.exit(2); }
const sadece = sSadece ? new Set(sSadece.split(',')) : null;
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'diyetisyen', 'cila');
await mkdir(CIKTI, { recursive: true });
const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const metinli = (sec, metin) => `[...document.querySelectorAll('${sec}')].find((x) => x.textContent.includes(${JSON.stringify(metin)}))`;
const HEDEF = '.kk-x, .g-hap, .g-degerler, .hikaye-bag, .kutu-eylem, .ikon-dugme, .gs-metin, .ps-g, .tekrar-dugme, .bb-neden';

// { ad, profil, rota, g, tema, ac, kes: öğeyi bulan ifade, hedef: true (isabet alanı çiz) }
const SAHNELER = [
  { ad: 'bugun-mebran-serit', profil: 'tarti-1', rota: 'bugun', g: 360, tema: 'gece', kes: `document.querySelector('.mbr-serit')` },
  { ad: 'ogunler-uzun-ad', profil: 'yolculuk-15', rota: 'ogunler', g: 360, tema: 'gun', ac: `const d = ${metinli('.liste-ogesi', 'Süzme yoğurt')}?.closest('details'); if (d) d.open = true;`, kes: `${metinli('.liste-ogesi', 'Süzme yoğurt')}?.closest('.liste')` },
  { ad: 'daha-ortak-uzun-ad', profil: 'yolculuk-15', rota: 'daha', g: 360, tema: 'gece', ac: `document.querySelector('[data-e="ortak"]').click();`, kes: `[...document.querySelectorAll('.sayfa')].pop()` },
  { ad: 'daha-kartlar-uzun-ad', profil: 'yolculuk-15', rota: 'daha', g: 360, tema: 'gece', ac: `document.querySelector('[data-e="kartlar"]').click();`, kes: `[...document.querySelectorAll('.sayfa')].pop()` },
  { ad: 'koc-karti-seviye-gun', profil: 'yolculuk-15', rota: 'ilerleme?sekme=ozet', g: 412, tema: 'gun', kes: `document.querySelector('.koc-kart')` },
  { ad: 'daha-yedek-durumu-gun', profil: 'yolculuk-15', rota: 'daha', g: 412, tema: 'gun', kes: `document.querySelector('.kk-durum')?.closest('section, .kart, .koc-kart')` },
  { ad: 'beslenme-kalori-durum-gun', profil: 'yolculuk-15', rota: 'ilerleme?sekme=beslenme', g: 412, tema: 'gun', kes: `document.querySelector('.g-durum')?.closest('section, .kart')` },
  { ad: 'planim-asama-no', profil: 'yolculuk-15', rota: 'daha', g: 412, tema: 'gece', plan: true, ac: `const v = await import('/js/views/plan.js'); v.planimAc(); ${ms(700)} document.querySelector('[data-pl-bolum="asamalar"]')?.click();`, kes: `document.querySelector('.pl-asama.simdi')?.parentElement` },
  { ad: 'olcum-fark-hapi-gun', profil: 'tarti-1', rota: 'vucut', g: 412, tema: 'gun', kes: `document.querySelector('.md-farklar')?.closest('.md-panel, section, .kart') || document.querySelector('.md-farklar')` },
  { ad: 'bugun-dunku-gibi-dokunma', profil: 'yolculuk-15', rota: 'bugun', g: 412, tema: 'gece', hedef: true, kes: `document.querySelector('.tekrar-dugme')?.closest('section, .kart')` },
  { ad: 'ilerleme-kilo-dokunma', profil: 'yolculuk-15', rota: 'ilerleme?sekme=kilo', g: 412, tema: 'gece', hedef: true, kes: `document.querySelector('[data-g-donem]')?.closest('section, .kart')` },
  { ad: 'koc-karti-kapat-dokunma', profil: 'yolculuk-15', rota: 'bugun', g: 412, tema: 'gece', hedef: true, kes: `document.querySelector('.kk-x')?.closest('.koc-kart, section')` },
];

// Etkin isabet alanı: öğe kutusu ile ::before kutusunun birleşimi (::before konumlu ve içerikliyse)
const CIZ = `(() => {
  for (const e of document.querySelectorAll('${HEDEF}')) {
    const r = e.getBoundingClientRect(); if (r.width < 1) continue;
    const s = getComputedStyle(e, '::before');
    let k = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    if (s.content !== 'none' && s.position === 'absolute') { const px = (v) => (v.endsWith('px') ? parseFloat(v) : 0); k = { l: Math.min(k.l, r.left + px(s.left)), t: Math.min(k.t, r.top + px(s.top)), r: Math.max(k.r, r.right - px(s.right)), b: Math.max(k.b, r.bottom - px(s.bottom)) }; }
    const w = k.r - k.l, h = k.b - k.t, ok = w >= 43.5 && h >= 43.5;
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;pointer-events:none;z-index:99999;border:1.5px dashed ' + (ok ? '#22c55e' : '#f59e0b') + ';border-radius:6px;left:' + (k.l + scrollX) + 'px;top:' + (k.t + scrollY) + 'px;width:' + w + 'px;height:' + h + 'px';
    document.body.appendChild(d);
  }
})()`;

const kok = sKok ? resolve(sKok) : KOK;
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok });
let n = 0, sayi = 0;
for (const sh of SAHNELER) {
  if (sadece && !sadece.has(sh.ad)) continue;
  try {
    await t.boyut(sh.g, 2400, 2, true);
    await t.git(`/?h=${++n}#/daha`); await bekle(250);
    await profilYukle(t.js, sh.profil, sh.tema === 'gece' ? 'koyu' : 'acik');
    if (sh.plan) await t.js(`const P = await import('/js/plan.js'); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); P.planKaydet(P.planCoz(md)); return 1`);
    await t.git(`/?c=${++n}#/${sh.rota}`); await bekle(1300);
    await t.js(`document.querySelector('.hk-kapat')?.click(); try { const T = await import('/js/mebraTop.js'); T.ipucuGizle?.(); document.querySelector('.mb-top')?.style.setProperty('display', 'none'); } catch {} return 1`).catch(() => {});
    if (sh.ac) { await t.js(`${sh.ac} return 1`); await bekle(1000); }
    await t.js(`document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return 1`).catch(() => {});
    if (sh.hedef) await t.js(`${CIZ}; return 1`);
    await bekle(300);
    const k = await t.js(`const e = ${sh.kes}; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, Math.min(r.height, 1400)]`);
    if (!k) throw new Error('öğe yok');
    const p = await t.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82, captureBeyondViewport: true, clip: { x: Math.max(0, k[0] - 8), y: Math.max(0, k[1] - 8), width: Math.min(sh.g, k[2] + 16), height: k[3] + 16, scale: 1 } });
    await writeFile(join(CIKTI, `${sh.ad}-${evre}.jpg`), Buffer.from(p.data, 'base64')); sayi++;
  } catch (x) { console.log(`  ${sh.ad}: ${x.message.slice(0, 100)}`); }
}
console.log(`${sayi} görüntü: ${CIKTI}; konsol hatası: ${t.hatalar.length}`);
await t.kapat();
process.exit(0);
