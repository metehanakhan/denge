#!/usr/bin/env node
// Sağlık panosu, Uyku ve ölçü ekranları (24 Aralık): saati bağlı demo, saatsiz demo ve kayıtsız profil; yazılar uydurma.
//   node tools/saglik2-cekim.mjs <klasör> [--gen 360] [--tema ikisi] [hâl...]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const arg = process.argv.slice(2), sec = [], ayar = { gen: '360', tema: 'ikisi', yazi: '1' };
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith('--')) ayar[arg[i].slice(2)] = arg[++i]; else sec.push(arg[i]);
const CIKTI = sec.shift() || 'cekim-saglik2', G = +ayar.gen, Y = 780;
/** Saati bağlı gibi doldurur: 7 saatlik evreli geceler, gün gün nabız, oksijen, mesafe… (uydurma) */
export const SAAT_VERI = `const { store, anahtar, gunEkle } = await import('/js/store.js'); store.guncelle((s) => {
  const b = anahtar(), d = (l) => l.map((x, i) => [gunEkle(b, i - l.length + 1), x]), k = { kaynak: 'hc', kaynakAd: 'Huawei Health' };
  const ev = [['h20 d50 h40 r15 h45 d35 h40 r30 h35 u5 h30 r35 h20', '23:50'], ['h15 d60 h50 r20 h30 d40 u10 h45 r25 h50 r40 h15', '23:20'], ['h25 d35 h30 u8 h40 d25 h50 r25 h40 r20', '00:40'], ['h10 d65 h45 r20 h40 d45 h35 r35 h40 r45 h20', '23:05'], ['h20 d45 h50 r15 u12 h45 d30 h40 r30 h40 r25', '23:55'], ['h15 d55 h45 r25 h50 d30 h45 r40 u6 h40 r30 h25', '23:30'], ['h20 d55 h45 r20 h40 d40 u8 h45 r35 h40 r40 h20', '23:15']];
  const dk = (x) => { const [a, c] = x.split(':'); return a * 60 + +c; }, sa = (n) => String(Math.floor((n % 1440) / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  const g = d(ev).map(([t, [c, y]]) => { const e = { d: 0, r: 0, h: 0, u: 0 }; let n = 0; for (const p of c.split(' ')) { e[p[0]] += +p.slice(1); n += +p.slice(1); } const u = n - e.u; return { t, yatis: y, kalkis: sa(dk(y) + n), saat: Math.round((u / 60) * 100) / 100, derin: Math.round((e.d / u) * 100), rem: Math.round((e.r / u) * 100), evre: { ...e, c }, ...k }; });
  s.saglikVeri.uyku = [...s.saglikVeri.uyku.filter((x) => x.t < g[0].t), ...g];
  s.saglikVeri.nabiz = d([68, 67, 69, 66, 66, 65, 67, 64, 66, 65, 64, 63, 65, 64]).map(([t, deger]) => ({ t, deger, ...k }));
  s.hcGunluk = { kalp: d([[58, 131, 78], [56, 118, 74], [60, 142, 81], [55, 124, 75], [57, 109, 73], [54, 138, 77], [56, 121, 74]]).map(([t, [min, max, ort]]) => ({ t, min, max, ort })), mesafe: d([4200, 5100, 3600, 6400, 4800, 7200, 3900]).map(([t, deger]) => ({ t, deger })), aktifKalori: d([260, 310, 220, 390, 290, 440, 210]).map(([t, deger]) => ({ t, deger })), kat: d([4, 6, 3, 9, 5, 11, 4]).map(([t, deger]) => ({ t, deger })), kaynak: { kalp: 'Huawei Health', mesafe: 'Huawei Health', aktifKalori: 'Huawei Health', kat: 'Huawei Health' } };
  s.hcGosterge = { spo2: d([96.4, 97, 95.8, 96.6, 97.2, 96.1, 96.8]).map(([t, deger]) => ({ t, deger })), hrv: d([38, 42, 35, 44, 40, 47, 43]).map(([t, deger]) => ({ t, deger })) };
  const h = gunEkle(b, -1); if (s.gunler[h]) s.gunler[h].hareket = [{ id: 'hc-a', tip: 'yuruyus', ad: 'Yürüyüş (tempolu)', dk: 42, kcal: 190, ...k }];
  s.saatKur = { marka: 'huawei', dosya: { tur: 'huawei', t: b }, nasil: { huawei: true } };
}); await new Promise((r) => setTimeout(r, 60));`;
const ac = (t) => `(await import('/js/saglikEkran.js')).saglikAc('${t}'); await new Promise((r) => setTimeout(r, 700));`;
// [ad, profil, rota, önce, sonra, tam boy mu]
const HALLER = [
  ['bugun', 'demo', '#/bugun', SAAT_VERI, '', false], ['bugun-saatsiz', 'demo', '#/bugun', '', '', false],
  ['saglik', 'demo', '#/vucut?bolum=saglik', SAAT_VERI, '', true], ['saglik-saatsiz', 'demo', '#/vucut?bolum=saglik', '', '', true], ['saglik-bos', 'yeni', '#/vucut?bolum=saglik', '', '', true],
  ['uyku', 'demo', '#/vucut?bolum=saglik', SAAT_VERI, ac('uyku'), true], ['uyku-saatsiz', 'demo', '#/vucut?bolum=saglik', '', ac('uyku'), true], ['uyku-bos', 'yeni', '#/vucut?bolum=saglik', '', ac('uyku'), true],
  ['uyku-30', 'demo', '#/vucut?bolum=saglik', SAAT_VERI, `${ac('uyku')} document.querySelector('[data-uy-donem="30"]').click(); await new Promise((r) => setTimeout(r, 300));`, true],
  ...['kalp', 'nabiz', 'spo2', 'mesafe', 'hareket', 'tansiyon', 'tahlil', 'form', 'adim'].map((t) => [t, 'demo', '#/vucut?bolum=saglik', SAAT_VERI, ac(t), true]),
  ['nabiz-bos', 'yeni', '#/vucut?bolum=saglik', '', ac('nabiz'), true],
];
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
let n = 0;
for (const tema of ayar.tema === 'ikisi' ? ['koyu', 'acik'] : [ayar.tema]) for (const [id, profil, rota, once, sonra, tam] of HALLER.filter(([i]) => !sec.length || sec.includes(i))) {
  await t.boyut(G, Y, 2, true); await t.git(`/?s=${++n}#/daha`); await profilYukle(t.js, profil, tema);
  try {
    if (once) await t.js(`${once} return 1`);
    await t.git(`/?s=${++n}${rota}`); await bekle(900);
    if (ayar.yazi !== '1') await t.js(`document.documentElement.style.fontSize = '${16 * +ayar.yazi}px'; return 1`);
    if (sonra) await t.js(`${sonra} return 1`);
  } catch (e) { console.log(`HATA ${id}: ${e.message.split('\n')[0]}`); continue; }
  await bekle(500);
  const tas = await t.js(`const s = [...document.querySelectorAll('.sayfa')].at(-1) || document.querySelector('#icerik'); return [...s.querySelectorAll('button, b, p, h2, h3, span, em, strong, small')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && !x.closest('svg, .hs-kaydir, [data-yatay], .cip-sira, .gorunmez') && (r.right > innerWidth + 1 || r.left < -1); }).slice(0, 5).map((x) => (x.className || x.tagName) + ': ' + x.textContent.trim().slice(0, 40))`);
  if (tas.length) console.log(`TASMA ${id}-${tema}:`, tas.join(' | '));
  if (tam) { const boy = await t.js(`const s = document.querySelector('.sayfa .sayfa-govde'); return s ? s.scrollHeight - s.clientHeight + innerHeight : document.documentElement.scrollHeight`); if (boy > Y) { await t.boyut(G, Math.min(4200, Math.round(boy * 1.04)), 2, true); await bekle(350); } }
  await writeFile(join(CIKTI, `${id}-${tema}.png`), await t.goruntu());
}
if (t.hatalar.length) console.log('konsol:', [...new Set(t.hatalar)].slice(0, 6));
await t.kapat(); process.exit(0);
