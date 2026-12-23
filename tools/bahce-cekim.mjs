#!/usr/bin/env node
// Bahçe ve Bugün'ün sonu: onay görüntüleri (yapay veri). node tools/bahce-cekim.mjs → docs/tasarim/onay/1202-b/
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-b');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, cdp } = t;
const BUYUK = process.argv.includes('--buyuk'); // yazı %130
const jpg = async (ad0) => { const ad = BUYUK ? `buyuk-${ad0}` : ad0;  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); await writeFile(join(CIKTI, ad), Buffer.from(data, 'base64')); };
// gun: kayıt tutulan gün sayısı; en: önceki en yüksek bakım
const VERI = (gun, ek = 0) => `const { store, anahtar, gunEkle } = await import('/js/store.js'); const b = anahtar();
  store.guncelle((s) => { delete s.bahce; s.gunler = {}; s.saglikVeri ??= {}; s.saglikVeri.uyku = [];
    for (let i = 0; i < ${gun}; i++) { const t = gunEkle(b, -i); s.gunler[t] = { ogun: { kahvalti: [], ogle: i ? [{ id: 'mercimek-corbasi', p: 0, m: 1 }] : [], aksam: [], ara: [] }, su: 1250, adim: i % 3 ? 5200 : 0, hareket: [] }; if (i % 2 && i > 1) s.saglikVeri.uyku.push({ t, yatis: '23:30', kalkis: '07:00', saat: 7.5, kalite: 3 }); }
    ${ek ? `s.bahce = { enCok: ${ek}, gorulen: ${ek} };` : ''} }); return true;`;
const AC = `const m = await import('/js/bahceEkran.js'); await m.bahceAc(); return true;`;
const E = [
  { id: 'dolu', veri: VERI(28), saat: 11, adim: [AC], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
  { id: 'aksam', veri: VERI(12), saat: 19, adim: [AC], cek: [[412, 'koyu']] },
  { id: 'gece', veri: VERI(24, 178), saat: 23, adim: [AC], cek: [[412, 'koyu'], [360, 'koyu']] },
  { id: 'sabah', veri: VERI(5), saat: 7, adim: [AC], cek: [[412, 'acik']] },
  { id: 'bos', veri: VERI(0), saat: 11, adim: [AC], cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'balon', veri: VERI(28), saat: 11, adim: [AC, `document.querySelector('.bh-kat [data-bitki="1"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); return true;`], cek: [[412, 'acik']] },
  { id: 'bitkiler', veri: VERI(24, 178), saat: 11, adim: [AC, `document.querySelector('[data-bitkiler]').click(); return true;`], cek: [[412, 'koyu'], [412, 'acik'], [360, 'koyu']] },
  { id: 'bitkiler-alt', veri: VERI(24, 178), saat: 11, adim: [AC, `document.querySelector('[data-bitkiler]').click(); return true;`, `document.querySelector('.bh-bitkiler .tt-kaydir').scrollTop = 9999; return true;`], cek: [[412, 'acik']] },
  { id: 'bugun-sonu', yol: 'bugun', saat: 13, adim: [`document.documentElement.scrollTop = 99999; for (const x of document.querySelectorAll('main, .icerik, #kok')) x.scrollTop = 99999; return true;`], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
];
const YUK = { 360: 740, 412: 915 };
let n = 0;
for (const e of E.filter((x) => !BUYUK || ['dolu', 'bos', 'bitkiler', 'bugun-sonu'].includes(x.id))) for (const [g, tema] of BUYUK ? [[360, 'acik']] : e.cek) {
  await boyut(g, YUK[g], 2, true);
  const birak = await saatSabitle(t, e.saat);
  await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema);
  if (e.veri) await js(e.veri); await bekle(250);
  await git(`/?c=${++n}#/${e.yol || 'daha'}`); await bekle(900);
  if (BUYUK) await js(`document.documentElement.style.fontSize = '130%'; return true;`);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`);
  for (const a of e.adim) { await js(a); await bekle(3300); }
  await jpg(`${e.id}-${g}-${tema}.jpg`);
  const tasma = await js(`return [...document.querySelectorAll('.tt-kat:last-of-type *')].filter((x) => !x.closest('svg, .tt-rotalar, .bh-yagmur') && (x.getBoundingClientRect().right > innerWidth + 1 || (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== 'visible'))).slice(0, 6).map((x) => x.className || x.tagName);`);
  process.stdout.write(`  ${e.id} ${g} ${tema}${tasma?.length ? ' TAŞMA ' + tasma.join(', ') : ''}\n`);
  await birak();
}
console.log(`${n} görüntü, konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
