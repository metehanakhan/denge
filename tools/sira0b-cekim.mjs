#!/usr/bin/env node
// Sıra 0b (H1–H4, hamilelik ve emzirme güvenlik eki) önce/sonra görüntüleri. Profil yalnız tools/profiller.mjs'teki yapay "hamile".
//   node tools/sira0b-cekim.mjs <once|sonra> [ekran…] [--kok <kod ağacı>] [--cikti <alt klasör>] [--genislik 360|390|412] [--tema gece|gun]
//   → docs/tasarim/onay/sira0b/[<alt klasör>/]<ekran>-<evre>-<genişlik>-<gece|gun>-hamile.png
// Ekranlar: daha (tam sayfa; Aralıklı oruç kartı ya da yerine gelen satır), modlar (Daha > Modlar alt sayfası, tam boy),
// olcum (Ölçüm tam sayfa; Vücut kompozisyonu ya da yerine gelen satır), ilerleme (tam sayfa; "Ölçü değişimi" kartı),
// kuvvet (Ölçüm'deki Ev kuvvet programı kartı, kırpılmış).
// --kok: başka bir kod ağacını sun (ör. değişiklikten önceki commit'in git archive çıktısı; "önce" için).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sGenislik, sTema, sCikti] = ['kok', 'genislik', 'tema', 'cikti'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira0b-cekim.mjs <once|sonra> [ekran…] [--kok <ağaç>]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira0b', ...(sCikti ? [sCikti] : []));
await mkdir(CIKTI, { recursive: true });

const EKRANLAR = ['daha', 'modlar', 'olcum', 'ilerleme', 'kuvvet'].filter((e) => !secili.length || secili.includes(e));
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok });
const { js, git, boyut, kapat, cdp } = t;
let n = 0, sayi = 0;
const dosya = (e, g, tema) => join(CIKTI, `${e}-${evre}-${g}-${tema}-hamile.png`);
// Tam sayfa: görünüm yüksekliği içerik yüksekliğine çekilir (en çok 4.000 px), görüntü alınır, eski boy geri gelir
async function tamSayfa(g, olcu = 'Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)') {
  await js(`document.documentElement.classList.add('hareketsiz'); window.scrollTo(0, 0)`);
  const h = Math.min(4000, await js(`return Math.ceil(${olcu})`));
  await boyut(g, Math.max(YUKSEKLIK[g], h), 2, true); await bekle(700);
  const png = await t.goruntu();
  await boyut(g, YUKSEKLIK[g], 2, true);
  return png;
}
// Bir öğeyi kenar payıyla kırp (öğe görünüme kaydırılır)
async function kirp(sec, pay = 12) {
  await js(`document.documentElement.classList.add('hareketsiz'); document.querySelector(${JSON.stringify(sec)})?.scrollIntoView({ block: 'center' })`); await bekle(500);
  const k = await js(`const r = document.querySelector(${JSON.stringify(sec)})?.getBoundingClientRect(); return r ? { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } : null`); // clip belge koordinatında
  if (!k) return null;
  const x = Math.max(0, k.x - pay), y = Math.max(0, k.y - pay);
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', clip: { x, y, width: k.w + pay * 2, height: k.h + pay * 2, scale: 1 } });
  return Buffer.from(data, 'base64');
}
const temaKodu = (tema) => (tema === 'gece' ? 'koyu' : 'acik');
const ROTA = { daha: 'daha', olcum: 'vucut', ilerleme: 'ilerleme', kuvvet: 'vucut', modlar: 'daha' };

for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(400);
  await profilYukle(js, 'hamile', temaKodu(tema));
  for (const e of EKRANLAR) {
    await git(`/?c=${++n}#/${ROTA[e]}`); await bekle(1400);
    let png;
    if (e === 'modlar') {
      await js(`document.documentElement.classList.add('hareketsiz'); document.querySelector('[data-e="modlar"]')?.click()`); await bekle(900);
      // Alt sayfa tam boy: görünüm, sayfanın içerik yüksekliği kadar uzatılır
      png = await tamSayfa(g, `(() => { const s = [...document.querySelectorAll('.sayfa')].at(-1); const b = s?.querySelector('.sayfa-govde'); return s ? s.offsetTop + (b ? b.scrollHeight : 0) + 120 : 0; })()`);
    } else if (e === 'kuvvet') {
      png = await kirp('[data-tur="kuvvet"]');
    } else png = await tamSayfa(g);
    if (!png) { console.log(`  ${e}: bulunamadı`); continue; }
    await writeFile(dosya(e, g, tema), png); sayi++;
  }
  process.stdout.write(`  ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → ${CIKTI.slice(KOK.length + 1)} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
