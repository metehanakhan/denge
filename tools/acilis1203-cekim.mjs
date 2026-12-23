#!/usr/bin/env node
// Alt bar ve Mebran açılış ekranı (23 Aralık 2026) onay görüntüleri. Yapay demo profili; telefon taklidi 394×875, üst 45, alt 20 px pay.
//   node tools/acilis1203-cekim.mjs [ad...]  → docs/tasarim/onay/1203-acilis/<ad>.png
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1203-acilis'); await mkdir(CIKTI, { recursive: true });
const AC = "const T = await import('/js/mebraTop.js'); const W = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 120 && (T.T.durum !== 'kose' || T.T.mesgul); i++) await W(100); await T.sohbetiAc(); await W(1700);";
const SU = (n) => `for (let i = 0; i < ${n}; i++) { document.querySelector('.mb-ac-su-d button:last-child').click(); await W(140); } await W(1000);`;
// veri: demo üstüne; bos: bugün kayıtsız; rozet: 100 bin adım bugün; ilk: ilk açılış
const L = [
  ['bugun-koyu', { saat: 9, rota: 'bugun', kod: 'scrollTo(0, 560); await new Promise((r) => setTimeout(r, 500));' }],
  ['bugun-acik', { saat: 9, rota: 'bugun', tema: 'acik', kod: 'scrollTo(0, 560); await new Promise((r) => setTimeout(r, 500));' }],
  ['bugun-son', { saat: 9, rota: 'bugun', kod: 'scrollTo(0, 99999); await new Promise((r) => setTimeout(r, 2200));' }],
  ['kesif', { saat: 9, rota: 'bugun', tur: 1, kod: "document.querySelector('.kesif').scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 2200));" }],
  ['kesif-acik', { saat: 14, rota: 'bugun', tur: 1, tema: 'acik', kod: "document.querySelector('.kesif').scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 2200));" }],
  ['kesif-yeni-130', { saat: 20, rota: 'bugun', yazi: 130, kod: "document.querySelector('.kesif').scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 2200));" }],
  // Hareket kalorileri: 1.369 adım ve 73 kcal egzersiz; göstergede pay, adım kutusunda yürüyüş, artı menüsünde toplam
  ['hareket', { saat: 9, rota: 'bugun', hareket: 1, kod: 'await new Promise((r) => setTimeout(r, 4500));' }],
  ['hareket-acik-130', { saat: 9, rota: 'bugun', hareket: 1, tema: 'acik', yazi: 130, kod: 'await new Promise((r) => setTimeout(r, 4500));' }],
  ['hareket-adim', { saat: 9, rota: 'bugun', hareket: 1, kod: "document.querySelector('[data-adim-kutu]').scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 2200));" }],
  ['hareket-arti', { saat: 9, rota: 'bugun', hareket: 1, kod: "(await import('/js/hizliEkle.js')).hizliEkleAc(); await new Promise((r) => setTimeout(r, 1800));" }],
  ['arti', { saat: 9, rota: 'bugun', tur: 1, kod: "(await import('/js/hizliEkle.js')).hizliEkleAc(); await new Promise((r) => setTimeout(r, 1800));" }],
  ['arti-acik', { saat: 9, rota: 'bugun', tur: 1, tema: 'acik', kod: "(await import('/js/hizliEkle.js')).hizliEkleAc(); await new Promise((r) => setTimeout(r, 1800));" }],
  ['ogunler', { saat: 13, rota: 'ogunler', kod: 'scrollTo(0, 500); await new Promise((r) => setTimeout(r, 500));' }],
  ['sabah-rozet', { saat: 9, rozet: 1, kod: AC }],
  ['sabah-rozet-acik', { saat: 9, rozet: 1, tema: 'acik', kod: AC }],
  ['sabah', { saat: 9, kod: AC }],
  ['sabah-su3', { saat: 9, kod: AC + SU(3) }],
  ['su-tamam', { saat: 9, kod: AC + SU(16) }],
  ['ogle-dolu', { saat: 14, dolu: 1, kod: AC }],
  ['aksam', { saat: 20, dolu: 1, kod: AC }],
  ['aksam-acik', { saat: 20, dolu: 1, tema: 'acik', kod: AC }],
  ['gece', { saat: 23, dolu: 1, ruh: 1, kod: AC }],
  ['ilk', { saat: 9, ilk: 1, kod: AC }],
  ['yazi-130', { saat: 9, rozet: 1, yazi: 130, kod: AC }],
  ['yazi-130-son', { saat: 9, yazi: 130, kod: AC + "document.querySelector('.mb-akis').scrollTop = 9999; await W(900);" }],
  ['dar-360x640', { saat: 9, g: 360, y: 640, kod: AC }],
  ['dar-360x740', { saat: 20, g: 360, y: 740, dolu: 1, kod: AC }],
  ['konu', { saat: 9, kod: AC + "document.querySelector('.mb-rh-konu:nth-child(2)').click(); await W(900);" }],
  ['soru', { saat: 9, kod: AC + "document.querySelector('[data-kutu=kahvalti]').click(); await W(9000);" }],
];
const sec = process.argv.slice(2);
// Üç tarayıcı yan yana: her biri listenin üçte birini çeker
const secili = L.filter(([ad]) => !sec.length || sec.includes(ad));
await Promise.all([0, 1, 2].map((p) => cek(secili.filter((_, i) => i % 3 === p))));
async function cek(liste) {
if (!liste.length) return;
const t = await tarayiciAc({ genislik: 394, yukseklik: 875, olcek: 2 });
const { js, git, boyut, goruntu, cdp, kapat } = t;
let betik = null, n = 0;
for (const [ad, o] of liste) {
  try {
    if (betik) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: betik });
    betik = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const G = Date, fark = new G(2026, 11, 23, ${o.saat}, 5, 0).getTime() - G.now(); class S extends G { constructor(...a) { if (a.length) super(...a); else super(G.now() + fark); } static now() { return G.now() + fark; } } globalThis.Date = S;
      document.addEventListener('DOMContentLoaded', () => { const k = document.documentElement.style; k.setProperty('--yedek-ust', '45px'); k.setProperty('--yedek-alt', '20px'); ${o.yazi ? `k.fontSize = '${o.yazi}%';` : ''} }); })();` })).identifier;
    await boyut(o.g || 394, o.y || 875, 2, true);
    await git(`/?h=${++n}#/daha`); await profilYukle(js, 'demo', o.tema || 'koyu');
    await js(`const { store, anahtar, gun } = await import('/js/store.js'); const Y = await import('/js/turkiyeRota.js'); const R = await import('/js/rozet.js'); store.guncelle((s) => { const a = anahtar(); const g = gun(a);
      s.mebra = { ${o.ilk ? '' : "ilk: '2026-12-01',"} kutlanan: {} }; s.rozetler = Object.fromEntries(R.ROZETLER.map((r) => [r.id, '2026-11-01'])); ${o.rozet ? "s.rozetler['adim-yuzbin'] = a;" : ''}
      if (!${!!o.dolu}) { g.ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; g.su = 0; g.tamam = false; }
      ${o.tur ? "const bas = Object.keys(s.gunler).sort()[0]; s.turkiye = { bas, yollar: [{ id: Y.YOLLAR[0].id, t: bas, km: 0 }], damga: {}, bekleyen: [] }; Y.varislariIsle(s, a); s.turkiye.bekleyen = [];" : ''} ${o.ruh ? "g.ruh = { d: 'iyi', saat: 20 };" : ''} ${o.hareket ? "g.adim = 1369; g.hareket = [{ ad: 'Yürüyüş', kcal: 73, dk: 20 }]; s.tarti = s.tarti.slice(-3); " : ''}s.tanitim = true; });
      if (!${!!o.rozet}) { const A = await import('/js/mebraAnlar.js'); store.guncelle((s) => { const k = {}; for (const x of A.kutlamaAdaylari(s, anahtar())) for (const id of [x.id, ...(x.kapsar || [])]) k[id] = { m: anahtar(), t: anahtar() }; s.mebra.kutlanan = k; }); }
      else { const A = await import('/js/mebraAnlar.js'); store.guncelle((s) => { const k = {}; for (const x of A.kutlamaAdaylari(s, anahtar())) for (const id of [x.id, ...(x.kapsar || [])]) if (id !== 'adim-yuzbin') k[id] = { m: anahtar(), t: anahtar() }; s.mebra.kutlanan = k; }); }`);
    await git(`/?c=${++n}#/${o.rota || 'bugun'}`); await bekle(500);
    await js(o.kod);
    await writeFile(join(CIKTI, `${ad}.png`), await goruntu());
    console.log('✓', ad, o.rota ? '' : JSON.stringify(await js("const a = document.querySelector('.mb-akis'); return a ? { icerik: a.scrollHeight, alan: a.clientHeight } : null;")));
  } catch (e) { console.log('✗', ad, String(e.message).slice(0, 300)); }
}
if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 8).join(' | '));
await kapat();
}
