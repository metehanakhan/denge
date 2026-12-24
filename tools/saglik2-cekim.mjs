#!/usr/bin/env node
// Sağlık panosu, Uyku ve ölçü ekranları (24 Aralık): saati bağlı demo, saatsiz demo ve kayıtsız profil; yazılar uydurma.
//   node tools/saglik2-cekim.mjs <klasör> [--gen 360] [--tema ikisi] [hâl...]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { SAAT_VERI } from './saat-ornek.mjs';
const arg = process.argv.slice(2), sec = [], ayar = { gen: '360', tema: 'ikisi', yazi: '1' };
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith('--')) ayar[arg[i].slice(2)] = arg[++i]; else sec.push(arg[i]);
const CIKTI = sec.shift() || 'cekim-saglik2', G = +ayar.gen, Y = 780;
const ac = (t) => `(await import('/js/saglikEkran.js')).saglikAc('${t}'); await new Promise((r) => setTimeout(r, 700));`;
// [ad, profil, rota, önce, sonra, tam boy mu]
const HALLER = [
  ['bugun', 'demo', '#/bugun', SAAT_VERI, '', true], ['bugun-saatsiz', 'demo', '#/bugun', '', '', true],
  ['saglik', 'demo', '#/vucut?bolum=saglik', SAAT_VERI, '', true], ['saglik-saatsiz', 'demo', '#/vucut?bolum=saglik', '', '', true], ['saglik-bos', 'yeni', '#/vucut?bolum=saglik', '', '', true],
  ['uyku', 'demo', '#/vucut?bolum=saglik', SAAT_VERI, ac('uyku'), true], ['uyku-saatsiz', 'demo', '#/vucut?bolum=saglik', '', ac('uyku'), true], ['uyku-bos', 'yeni', '#/vucut?bolum=saglik', '', ac('uyku'), true],
  ['uyku-30', 'demo', '#/vucut?bolum=saglik', SAAT_VERI, `${ac('uyku')} document.querySelector('[data-uy-donem="30"]').click(); await new Promise((r) => setTimeout(r, 300));`, true],
  ...['kalp', 'nabiz', 'spo2', 'mesafe', 'hareket', 'tansiyon', 'tahlil', 'form', 'adim'].map((t) => [t, 'demo', '#/vucut?bolum=saglik', SAAT_VERI, ac(t), true]),
  ['saglik-evresiz', 'demo', '#/vucut?bolum=saglik', `${SAAT_VERI} (await import('/js/store.js')).store.guncelle((s) => { for (const u of s.saglikVeri.uyku) delete u.evre; });`, '', true],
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
