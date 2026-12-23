#!/usr/bin/env node
// Bahçe ve Bugün'ün sonu: onay görüntüleri (yapay veri). node tools/bahce-cekim.mjs → docs/tasarim/onay/bahce/
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'bahce');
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
const tik = (s, n = 0) => `const x = document.querySelectorAll(${JSON.stringify(s)})[${n}]; if (!x) throw new Error('yok: ' + ${JSON.stringify(s)}); x.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true;`;
const SEC = process.argv.find((a) => a.startsWith('--yalniz='))?.slice(9).split(','); // yalnız bu sahneler
const E = [
  { id: 'dolu', veri: VERI(28), saat: 11, adim: [AC], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
  { id: 'aksam', veri: VERI(12), saat: 19, adim: [AC], cek: [[412, 'koyu']] },
  { id: 'gece', veri: VERI(24, 178), saat: 23, adim: [AC], cek: [[412, 'koyu'], [360, 'koyu']] },
  { id: 'dag', veri: VERI(28, 383), saat: 12, adim: [AC], cek: [[412, 'acik']] },
  { id: 'kiraz-bahcesi', veri: VERI(28, 281), saat: 7, adim: [AC], cek: [[412, 'koyu']] },
  { id: 'bos', veri: VERI(0), saat: 11, adim: [AC], cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'balon', veri: VERI(28), saat: 11, adim: [AC, tik('.bh-kat [data-bitki="1"] .bh-dokun')], cek: [[412, 'acik'], [360, 'koyu']] },
  { id: 'evreler', veri: VERI(28), saat: 11, adim: [AC, tik('.bh-sirada'), 'return true;'], cek: [[412, 'koyu'], [412, 'acik'], [360, 'koyu']] },
  { id: 'evreler-nar', veri: VERI(28, 190), saat: 22, adim: [AC, tik('[data-bitkiler]'), tik('[data-tur="nar"]'), 'return true;'], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'evreler-geri', veri: VERI(28, 190), saat: 11, adim: [AC, tik('[data-bitkiler]'), tik('[data-tur="gelincik"]'), 'return true;', tik('.bh-evreler button', 5)], cek: [[412, 'acik']] },
  { id: 'bitkiler', veri: VERI(24, 178), saat: 11, adim: [AC, tik('[data-bitkiler]'), 'return true;'], cek: [[412, 'koyu'], [412, 'acik'], [360, 'koyu']] },
  { id: 'bitkiler-alt', veri: VERI(24, 178), saat: 11, adim: [AC, tik('[data-bitkiler]'), `document.querySelector('.bh-bitkiler .tt-kaydir').scrollTop = 9999; return true;`, 'return true;', 'return true;'], cek: [[412, 'acik'], [360, 'koyu']] },
  { id: 'hikaye-bahce', veri: VERI(28), saat: 11, adim: [`const m = await import('/js/hikayemEkran.js'); await m.hikayemAc(); return true;`, ...Array(8).fill(`const k = document.querySelector('.hy-kat .hy-bahce'); if (!k.classList.contains('acik')) document.querySelector('.hy-sayfalar').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); return true;`)], kisa: 700, cek: [[412, 'koyu']] },
  { id: 'bugun-sonu', yol: 'bugun', saat: 13, adim: [`document.documentElement.scrollTop = 99999; for (const x of document.querySelectorAll('main, .icerik, #kok')) x.scrollTop = 99999; return true;`], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
];
const YUK = { 360: 740, 412: 915 };
let n = 0;
for (const e of E.filter((x) => !SEC || SEC.includes(x.id)).filter((x) => !BUYUK || ['dolu', 'bos', 'balon', 'evreler', 'bitkiler'].includes(x.id))) for (const [g, tema] of BUYUK ? [[360, 'acik']] : e.cek) {
  await boyut(g, YUK[g], 2, true);
  const birak = await saatSabitle(t, e.saat);
  await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema);
  if (e.veri) await js(e.veri); await bekle(250);
  await git(`/?c=${++n}#/${e.yol || 'daha'}`); await bekle(900);
  if (BUYUK) await js(`document.documentElement.style.fontSize = '130%'; return true;`);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`);
  for (const a of e.adim) { await js(a); await bekle(e.kisa || (a === 'return true;' ? 2600 : 2300)); }
  await jpg(`${e.id}-${g}-${tema}.jpg`);
  const tasma = await js(`return [...document.querySelectorAll('.tt-kat:last-of-type *')].filter((x) => !x.closest('svg, .tt-rotalar, .bh-yagmur') && (x.getBoundingClientRect().right > innerWidth + 1 || (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== 'visible'))).slice(0, 6).map((x) => x.className || x.tagName);`);
  process.stdout.write(`  ${e.id} ${g} ${tema}${tasma?.length ? ' TAŞMA ' + tasma.join(', ') : ''}\n`);
  await birak();
}
console.log(`${n} görüntü, konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
