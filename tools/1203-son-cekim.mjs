#!/usr/bin/env node
// 1.20.3'ün birleşmiş hâli: ana ekranlar ve telefonda bulunan 9 maddenin yerleri. Yapay demo profili; telefon taklidi 394×875, üst 45, alt 20 px pay.
//   node tools/1203-son-cekim.mjs [ad...]  → docs/tasarim/onay/1203-son/<ad>.jpg
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1203-son'); await mkdir(CIKTI, { recursive: true });
const W = 'const W = (ms) => new Promise((r) => setTimeout(r, ms));';
const TUR = "for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); await W(1500); for (const b of document.querySelectorAll('.tt-varis [data-tt-geri]')) b.click(); await W(900);";
const MB = "const T = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (T.T.durum !== 'kose' || T.T.mesgul); i++) await W(100); await T.sohbetiAc(); await W(1700);";
const KART = (id, i) => `(await import('/js/hikaye.js')).hikayeAcId('${id}', { baslangic: ${i} }); await W(2500);`;
const PAS = "document.querySelector('[data-pasaport]').click(); await W(2500);";
const L = [
  ['01-bugun', {}], ['02-bugun-kaymis', { kod: 'scrollTo(0, 560); await W(2200);' }], ['03-bugun-uc-alan', { kod: "document.querySelector('.kesif').scrollIntoView({ block: 'center' }); await W(2200);" }],
  ['04-arti-menusu', { kod: "(await import('/js/hizliEkle.js')).hizliEkleAc(); await W(1800);" }],
  ['05-ogunler', { rota: 'ogunler', kod: 'await W(1500);' }], ['06-ilerleme', { rota: 'ilerleme', kod: 'await W(1500);' }], ['07-olcum', { rota: 'vucut', kod: 'await W(1500);' }], ['08-araclar', { rota: 'daha', kod: 'await W(1500);' }],
  ['09-mebran', { kod: MB }], ['10-mebran-su', { kod: MB + "for (let i = 0; i < 3; i++) { document.querySelector('.mb-ac-su-d button:last-child').click(); await W(140); } await W(1000);" }],
  ['11-harita', { rota: 'daha', kod: TUR }], ['12-harita-yakin', { rota: 'daha', kod: TUR, kistir: 1 }],
  ['13-hikaye', { rota: 'daha', kod: TUR + "await (await import('/js/turkiyeHikaye.js')).hikayeAc(34); await W(2000);" }],
  ['14-pasaport-kapak', { rota: 'daha', kod: TUR + PAS }], ['15-pasaport-sayfa', { rota: 'daha', kod: TUR + PAS + "const g = document.querySelector('[data-surgu]'); g.value = (await import('/js/turkiyePasaport.js')).damgaSayfasi('34'); for (const o of ['input', 'change']) g.dispatchEvent(new Event(o, { bubbles: true })); await W(2500);" }],
  ['16-sehirler', { rota: 'daha', kod: TUR + PAS + "await W(1500); document.querySelector('.tt-pasaport [data-tumu]').click(); await W(2500);" }],
  ['17-bilgi-karti-kalori', { kod: KART('kalori', 0) }], ['18-bilgi-karti-protein', { kod: KART('protein', 0) }],
  ['19-internetsiz-il', { rota: 'daha', engel: 1, kod: TUR + "(await import('/js/turkiyeGeziEkran.js')).sehirAc(25); await W(1800);" }],
  ['20-internetsiz-hikaye', { rota: 'daha', engel: 1, kod: TUR + "const h = await (await import('/js/turkiyeHikaye.js')).hikayeAc(25); await W(900); h.git(1); await W(1800);" }],
  ['24-efes', { rota: 'daha', kod: TUR + "const h = await (await import('/js/turkiyeHikaye.js')).hikayeAc(35); await W(2500); h.git(h.sayfalar().findIndex((x) => x.ad === 'Efes Harabeleri')); await W(3500);" }], ['21-neler-yeni', { kod: "const N = await import('/js/surumNotlari.js'); N.nelerYeniAc({ surum: '1.20.3' }); await W(2500);" }],
  ['22-bahcem', { kod: "(await import('/js/bahceEkran.js')).bahceAc(); await W(4000);" }], ['23-bahcem-evre', { kod: "(await import('/js/bahceEkran.js')).bahceAc(); await W(4000); document.querySelector('.bh-sirada').click(); await W(4500);" }], ['42-bahcem-acik', { tema: 'acik', kod: "(await import('/js/bahceEkran.js')).bahceAc(); await W(4000);" }],
  ['31-bugun-acik', { tema: 'acik' }], ['33-uc-alan-acik', { tema: 'acik', kod: "document.querySelector('.kesif').scrollIntoView({ block: 'center' }); await W(2200);" }], ['39-mebran-acik', { tema: 'acik', kod: MB }],
  ['41-harita-acik', { tema: 'acik', rota: 'daha', kod: TUR }], ['45-ogunler-acik', { tema: 'acik', rota: 'ogunler', kod: 'await W(1500);' }], ['47-bilgi-karti-acik', { tema: 'acik', kod: KART('kalori', 0) }],
];
const sec = process.argv.slice(2), secili = L.filter(([ad]) => !sec.length || sec.some((x) => ad.includes(x)));
await Promise.all([0, 1, 2].map((p) => cek(secili.filter((_, i) => i % 3 === p))));
async function cek(liste) {
  if (!liste.length) return;
  const t = await tarayiciAc({ genislik: 394, yukseklik: 875, olcek: 2 }), { js, git, boyut, cdp } = t; let n = 0;
  await cdp('Network.enable');
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const G = Date, fark = new G(2026, 11, 23, 14, 5, 0).getTime() - G.now(); class S extends G { constructor(...a) { if (a.length) super(...a); else super(G.now() + fark); } static now() { return G.now() + fark; } } globalThis.Date = S;
    document.addEventListener('DOMContentLoaded', () => { const k = document.documentElement.style; k.setProperty('--yedek-ust', '45px'); k.setProperty('--yedek-alt', '20px'); }); })();` });
  await boyut(394, 875, 2, true);
  for (const [ad, o] of liste) {
    try {
      await cdp('Network.setBlockedURLs', { urls: o.engel ? ['*turkiyeGezi25*'] : [] });
      await git(`/?h=${++n}#/daha`); await profilYukle(js, 'demo', o.tema || 'koyu');
      await js(`const { store, anahtar, gun, gunEkle } = await import('/js/store.js'); const Y = await import('/js/turkiyeRota.js'); const R = await import('/js/rozet.js'); const S = await import('/js/surum.js'); const A = await import('/js/mebraAnlar.js');
        store.guncelle((s) => { const a = anahtar(); s.gorulenSurum = S.SURUM; s.mebra = { ilk: '2026-12-01', kutlanan: {} }; s.rozetler = Object.fromEntries(R.ROZETLER.map((r) => [r.id, '2026-11-01'])); gun(a).adim = 4200; gun(a).su = 1;
          const bas = Object.keys(s.gunler).sort()[0]; s.turkiye = { bas, yollar: [{ id: Y.YOLLAR[0].id, t: bas, km: 0 }], damga: {}, bekleyen: [] }; Y.varislariIsle(s, a); s.turkiye.bekleyen = []; s.turkiye.bekleyenGezi = []; });
        store.guncelle((s) => { const k = {}; for (const x of A.kutlamaAdaylari(s, anahtar())) for (const id of [x.id, ...(x.kapsar || [])]) k[id] = { m: anahtar(), t: anahtar() }; s.mebra.kutlanan = k; }); return 1;`);
      await git(`/?c=${++n}#/${o.rota || 'bugun'}`); await bekle(500);
      await js(`${W} ${o.kod || 'await W(5000);'} return 1;`);
      if (o.kistir) { const [x, y] = await js("const r = document.querySelector('[data-alan]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];"); const p = (d) => [{ x, y: y - d, id: 0 }, { x, y: y + d, id: 1 }]; await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(35) }); for (let d = 40; d <= 100; d += 5) { await cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(d) }); await bekle(16); } await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await bekle(1200); }
      await writeFile(join(CIKTI, `${ad}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 84 })).data, 'base64')); console.log('✓', ad);
    } catch (e) { console.log('✗', ad, String(e.message).slice(0, 300)); }
  }
  if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 8).join(' | '));
  await t.kapat();
}
