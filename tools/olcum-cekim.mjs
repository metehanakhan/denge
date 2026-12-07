#!/usr/bin/env node
// Ö penceresi (Ölçüm sekmesi premium elden geçirme) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten (yapay).
//   node tools/olcum-cekim.mjs <once|sonra> [--tur 1] [--sahne olcum,ilk,...] [--genislik 360|390|412]
//        [--tema gece|gun] [--profil yeni,demo,...] [--kok <git archive klasörü>]
//   → docs/tasarim/onay/olcum/tur<N>/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png
// Sahneler: olcum (Ölçüler bölümü, sayfanın tamamı), ilk (ilk ekran, 360×640; alt menü dahil),
//   olculer (Ölçülerim ve Ayrıntı açık), bolum-beden ve bolum-saglik (Ö TUR 1 bölümleri; önce sürümünde yoklar),
//   beden (Beden asistanı alt sayfası), saglik (ilk sağlık alt sayfası), kuvvet (Ev kuvvet programı hareket kartları)
// Görüntü 1x. Saat 13:00'e sabitlenir. Yatay taşma ve konsol hatası denetlenir; sahnenin görünür kelime sayısı yazılır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTur, sSahne, sGenislik, sTema, sProfil, sKok] = ['tur', 'sahne', 'genislik', 'tema', 'profil', 'kok'].map(bayrak);
const [evre = 'sonra'] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/olcum-cekim.mjs <once|sonra> [--tur N]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'olcum', `tur${sTur || 1}`);
await mkdir(CIKTI, { recursive: true });

const TUM_SAHNE = ['olcum', 'ilk', 'olculer', 'bolum-beden', 'bolum-saglik', 'beden', 'saglik', 'kuvvet'];
// Sahnenin açıldığı bölüm (önce sürümü bilinmeyen parametreyi yok sayar, tek sayfa çizer)
const BOLUM = { 'bolum-beden': 'beden', beden: 'beden', 'bolum-saglik': 'saglik', saglik: 'saglik', kuvvet: 'saglik' };
const SAHNE = sSahne ? sSahne.split(',') : TUM_SAHNE;
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = sProfil ? sProfil.split(',') : ['yeni', 'demo', 'tarti-7', 'hamile', 'beden-yapay'];
const YUKSEKLIK = { 360: 640, 390: 844, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
const kaldir = await saatSabitle(t, 13);
let n = 0, sayi = 0;
const denetim = [];
const kelimeler = [];
// Görünür kelime: ana içerik (alt menü ve başlık hariç); ilk ekranda yalnız görünüm içindekiler
const KELIME = (ilk) => `
  const kok = document.querySelector('#icerik') || document.body;
  const yuruyen = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
  let say = 0;
  while (yuruyen.nextNode()) {
    const d = yuruyen.currentNode, e = d.parentElement;
    if (!e || !d.textContent.trim() || e.closest('svg text') && false) continue;
    if (e.closest('[hidden], details:not([open]) > :not(summary), .sr-only, script, style, nav, .alt-menu')) continue;
    const st = getComputedStyle(e); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (${ilk ? 'r.top > innerHeight || r.bottom < 0' : 'false'}) continue;
    say += d.textContent.trim().split(/\\s+/).filter((w) => /[\\p{L}\\p{N}]/u.test(w)).length;
  }
  return say;`;
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 1, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(300);
  await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
  for (const sahne of SAHNE) {
    await boyut(g, YUKSEKLIK[g], 1, true);
    await git(`/?c=${++n}#/vucut${BOLUM[sahne] ? `?bolum=${BOLUM[sahne]}` : ''}`); await bekle(1400);
    await js(`document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); document.querySelector('.tur-kok')?.remove(); document.documentElement.classList.add('hareketsiz'); window.scrollTo(0, 0); return true;`); await bekle(500);
    let tamSayfa = true;
    if (sahne === 'ilk') tamSayfa = false;
    if (sahne === 'olculer') { await js(`for (const d of document.querySelectorAll('[data-olculer], details')) d.open = true; return true;`); await bekle(400); }
    if (sahne === 'beden') {
      const var_ = await js(`const b = document.querySelector('[data-beden-ac]'); b?.click(); return !!b;`);
      if (!var_) continue; await bekle(900);
    }
    if (sahne === 'saglik') {
      const var_ = await js(`const b = document.querySelector('[data-saglik-ac]'); b?.click(); return !!b;`);
      if (!var_) continue; await bekle(900);
    }
    if (sahne === 'kuvvet') {
      const var_ = await js(`const b = document.querySelector('[data-kuvvet-hareketler]'); b?.click(); return !!b;`);
      if (!var_) continue; await bekle(1200);
    }
    const tasma = await js(`return document.scrollingElement.scrollWidth > innerWidth + 1 ? 'yatay taşma ' + document.scrollingElement.scrollWidth : ''`);
    if (tasma) denetim.push(`${profil} ${tema} ${g} ${sahne}: ${tasma}`);
    if (['olcum', 'ilk'].includes(sahne) && tema === 'gece') kelimeler.push(`${profil} ${g} ${sahne}: ${await js(KELIME(sahne === 'ilk'))} kelime`);
    if (tamSayfa) {
      const boy = Math.min(9000, await js(`const s = document.querySelector('.sayfa .sayfa-govde'); return Math.ceil(Math.max(document.documentElement.scrollHeight, s ? s.scrollHeight + 120 : 0))`));
      await boyut(g, Math.max(YUKSEKLIK[g], boy), 1, true); await bekle(600);
    }
    await writeFile(join(CIKTI, `${sahne}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
await kaldir();
console.log(`${sayi} görüntü → ${CIKTI} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (kelimeler.length) console.log('Kelime:\n  ' + kelimeler.join('\n  '));
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
