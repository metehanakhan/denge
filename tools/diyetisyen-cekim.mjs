#!/usr/bin/env node
// Diyetisyen denetimi (docs/DIYETISYEN_DENETIMI.md) kanıt ve onay görüntüleri: bulguların ekranları, ÖNCE (eski sürüm,
// --kok ile ayrı klasörden) ve SONRA, iki temada (gece = koyu, gün = açık), telefon 412×915. Yalnız yapay profiller.
//   node tools/diyetisyen-cekim.mjs <once|sonra> [--kok klasör] [--tema gece|gun] [--sahne ad]
//   → docs/tasarim/onay/diyetisyen/<sahne>-<evre>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sTema, sSahne] = ['kok', 'tema', 'sahne'].map(bayrak);
const [evre] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/diyetisyen-cekim.mjs <once|sonra> [--kok klasör]'); process.exit(2); }
const kok = sKok ? resolve(sKok) : KOK;
// Araçlar çekilen sürümün kendi klasöründen (eski sürümün kurulum ekranları ve profilleri farklı olabilir)
const { kurulumuGec } = await import(pathToFileURL(join(kok, 'tools', 'kurulum-gec.mjs')).href);
const { profilYukle } = await import(pathToFileURL(join(kok, 'tools', 'profiller.mjs')).href);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'diyetisyen');
await mkdir(CIKTI, { recursive: true });

const KADIN = { ad: 'Ece', cins: 'k', yas: 25, boy: 165, akt: '1.375', hiz: '0.75' }; // yapay
// sahne: { kurulum: kurulumuGec değerleri ve dur, sonra bekle } ya da { profil, rota, kaydir: seçici }
const SAHNELER = {
  'kurulum-yas': { kurulum: { ...KADIN, dur: 'cinsiyet' } },
  'kurulum-saglik': { kurulum: { ...KADIN, kilo: 90, dur: 'kilo' } },
  'kurulum-hedef-dusuk': { kurulum: { ...KADIN, kilo: 55, dur: 'saglik' }, sonra: async (js) => { await js(`const e = document.querySelector('#k-hedef'); if (e) { e.value = '45'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } return 1`); } },
  'kurulum-hedef-zayif': { kurulum: { ...KADIN, kilo: 48, dur: 'saglik' } },
  'kurulum-plan-zayif': { kurulum: { ...KADIN, kilo: 48, hedef: 44, dur: 'hesap' }, bekle: 2600 },
  'kurulum-hiz-bki24': { kurulum: { ...KADIN, kilo: 66, hedef: 58, dur: 'gun' } },
  'kurulum-plan-hamile': { kurulum: { ...KADIN, kilo: 68, saglik: ['hamile'], dur: 'hesap' }, bekle: 2600 },
  'hamile-ilerleme': { profil: 'hamile', rota: 'ilerleme', kaydir: '.icgoru-kart, [data-icgoru], .kart:has(.k-plan-hedef), .kart' },
  'plato-ilerleme': { profil: 'y9-plato', rota: 'ilerleme', kaydir: '.plato-kart' },
};
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema).filter((x) => evre === 'sonra' || x === 'gece' || sTema);

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok });
const { js, git } = t;
let n = 0, sayi = 0;
for (const [ad, sh] of Object.entries(SAHNELER)) {
  if (sSahne && sSahne !== ad) continue;
  for (const tema of TEMA) {
    const koyu = tema === 'gece' ? 'koyu' : 'acik';
    if (sh.kurulum) {
      await git(`/?h=${++n}`); await bekle(200);
      await js(`localStorage.clear(); return 1`);
      await git(`/?k=${++n}`); await bekle(400);
      await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${koyu}'; }); (await import('/js/ui.js')).temaUygula('${koyu}'); return 1`);
      await kurulumuGec({ js, bekle }, sh.kurulum);
      await bekle(sh.bekle || 900);
      if (sh.sonra) { await sh.sonra(js); await bekle(500); }
    } else {
      await git(`/?h=${++n}#/daha`); await bekle(300);
      await profilYukle(js, sh.profil, koyu);
      await git(`/?c=${++n}#/${sh.rota}`); await bekle(1400);
      await js(`document.querySelector('.hk-kapat')?.click(); try { const T = await import('/js/mebraTop.js'); T.ipucuGizle?.(); } catch {} return 1`);
      await bekle(400);
      await js(`const l = ${JSON.stringify(sh.kaydir)}.split(',').map((x) => x.trim()); let e = null; for (const s of l) { e = document.querySelector(s); if (e) break; }
        if (e) window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - 120)); return !!e`);
      await bekle(500);
    }
    await js(`document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return 1`).catch(() => {});
    await writeFile(join(CIKTI, `${ad}-${evre}-${tema}.png`), await t.goruntu()); sayi++;
    process.stdout.write(`  ${ad} ${tema}\n`);
  }
}
console.log(`${sayi} görüntü: ${CIKTI}; konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
process.exit(0);
