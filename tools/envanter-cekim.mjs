#!/usr/bin/env node
// Diyetisyen denetimi envanteri (docs/DIYETISYEN_DENETIMI.md, "Hücre hücre envanter"): her ekran, sekme, alt sekme, alt
// sayfa, Planım bölümü, Mebran, rapor ve program günü; ÖNCE (eski sürüm, --kok) ve SONRA, gece ve gün. Telefon 412 px.
// Sekmeler tam sayfa (en çok 4.000 px), alt sayfalar ekran boyu. JPEG (boyut küçük kalsın). Yalnız yapay profiller.
//   node tools/envanter-cekim.mjs <once|sonra> [--kok klasör] [--tema gece|gun] [--sadece ad1,ad2]
//   → docs/tasarim/onay/diyetisyen/envanter/<ad>-<once|sonra>-<gece|gun>.jpg
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sTema, sSadece] = ['kok', 'tema', 'sadece'].map(bayrak);
const [evre] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/envanter-cekim.mjs <once|sonra> [--kok klasör]'); process.exit(2); }
const kok = sKok ? resolve(sKok) : KOK;
const { kurulumuGec } = await import(pathToFileURL(join(kok, 'tools', 'kurulum-gec.mjs')).href);
const { profilYukle } = await import(pathToFileURL(join(kok, 'tools', 'profiller.mjs')).href);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'diyetisyen', 'envanter');
await mkdir(CIKTI, { recursive: true });
const sadece = sSadece ? new Set(sSadece.split(',')) : null;

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const PROFIL = 'yolculuk-15'; // dolu bir yolculuk: 30 günlük planın 15. günü (yapay)
const KURULUM = ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'saglik', 'hedef', 'gun', 'hiz', 'plan'];
const ONCEKI = { ad: 'hosgeldin', cinsiyet: 'ad', yas: 'cinsiyet', boy: 'yas', kilo: 'boy', saglik: 'kilo', hedef: 'saglik', gun: 'hedef', hiz: 'gun', plan: 'hesap' };
const DAHA = ['profil', 'hesap', 'modlar', 'program', 'su', 'hatirlatma', 'tercih', 'ortak', 'hc', 'adim', 'gorunum', 'haftalik', 'kutuphane', 'tarifler',
  'yemeklerim', 'beden', 'magaza', 'eger', 'kartlar', 'rapor', 'csv', 'yardim', 'hakkinda'];
const PLANIM = ['bugun', 'ogunler', 'takviye', 'alisveris', 'asamalar', 'kurallar', 'tahlil', 'yogun-mod'];
// Sahne: { ad, tur: 'kurulum' | 'rota' | 'sayfa', rota, ac (sayfada çalışacak kod), tam (tam sayfa) }
const SAHNELER = [
  ...KURULUM.map((e) => ({ ad: `kurulum-${e}`, tur: 'kurulum', e })),
  { ad: 'bugun', tur: 'rota', rota: 'bugun', tam: true },
  { ad: 'bugun-yeni', tur: 'rota', rota: 'bugun', tam: true, profil: 'yeni' },
  { ad: 'ogunler', tur: 'rota', rota: 'ogunler', tam: true },
  ...['ozet', 'kilo', 'beslenme', 'vucut'].map((x) => ({ ad: `ilerleme-${x}`, tur: 'rota', rota: `ilerleme?sekme=${x}`, tam: true })),
  { ad: 'olcum', tur: 'rota', rota: 'vucut', tam: true },
  { ad: 'daha', tur: 'rota', rota: 'daha', tam: true },
  ...DAHA.map((x) => ({ ad: `daha-${x}`, tur: 'sayfa', rota: 'daha', ac: `document.querySelector('[data-e="${x}"]')?.click();` })),
  ...PLANIM.map((x) => ({ ad: `planim-${x}`, tur: 'sayfa', rota: 'daha', plan: true,
    ac: `const v = await import('/js/views/plan.js'); v.planimAc(); ${ms(700)} document.querySelector('[data-pl-bolum="${x}"]')?.click();` })),
  { ad: 'mebran', tur: 'sayfa', rota: 'bugun', // Top ipucu balonu açıkken (T.mesgul) sohbet açılmaz: balon kapatılır, meşgul bayrağı indirilir
    ac: `const T = await import('/js/mebraTop.js'); T.ipucuGizle?.(); ${ms(600)} if (T.T) T.T.mesgul = false; const m = await import('/js/mebraEkran.js'); m.mebraAc({ soru: 'Bugün ne yapayım?' }); ${ms(2600)}` },
  { ad: 'haftanin-ozeti', tur: 'sayfa', rota: 'bugun', ac: `const m = await import('/js/program.js'); m.haftaOzetiAc(undefined, { isaretle: false });` },
  { ad: 'program-gunleri', tur: 'sayfa', rota: 'bugun', ac: `const m = await import('/js/program.js'); m.programAc();` },
  // Rapor belgesinin kendisi, A4 genişliğinde (794 px = 210 mm); yazdırılabilir yükseklik 277 mm ≈ 1.047 px
  { ad: 'rapor-a4', tur: 'sayfa', rota: 'bugun', a4: true,
    ac: `const R = await import('/js/rapor.js'); const b = R.raporBelgesi(R.raporVerisi(1)); document.open(); document.write(b); document.close(); ${ms(300)}` },
  { ad: 'planim-30-gun', tur: 'sayfa', rota: 'bugun', ac: `const m = await import('/js/planEkran.js'); m.planAc();` },
];
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema).filter((x) => evre === 'sonra' || x === 'gece' || sTema);

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1, kok });
const { js, git, boyut, cdp } = t;
const jpeg = async () => Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 72 })).data, 'base64');
const SAKIN = `document.querySelector('.hk-kapat')?.click(); try { const T = await import('/js/mebraTop.js'); T.ipucuGizle?.(); } catch {}
  ${ms(300)} document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return 1`;
let n = 0, sayi = 0;
const hatali = [];
for (const sh of SAHNELER) {
  if (sadece && !sadece.has(sh.ad)) continue;
  for (const tema of TEMA) {
    const koyu = tema === 'gece' ? 'koyu' : 'acik';
    try {
      await boyut(412, 915, 1, true);
      if (sh.tur === 'kurulum') {
        await git(`/?h=${++n}`); await bekle(150);
        await js('localStorage.clear(); return 1');
        await git(`/?k=${++n}`); await bekle(300);
        await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${koyu}'; }); (await import('/js/ui.js')).temaUygula('${koyu}'); return 1`);
        if (ONCEKI[sh.e]) await kurulumuGec({ js, bekle }, { dur: ONCEKI[sh.e] });
        await bekle(sh.e === 'plan' ? 2600 : 800);
      } else {
        await git(`/?h=${++n}#/daha`); await bekle(250);
        await profilYukle(js, sh.profil || PROFIL, koyu);
        if (sh.plan) await js(`const P = await import('/js/plan.js'); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); P.planKaydet(P.planCoz(md)); return 1`);
        await git(`/?c=${++n}#/${sh.rota}`); await bekle(1200);
        await js(SAKIN).catch(() => {});
        if (sh.a4) await boyut(794, 1123, 1, true);
        if (sh.ac) { await js(`${sh.ac} return 1`); await bekle(900); await js(SAKIN).catch(() => {}); }
        if (sh.a4) {
          const h = await js(`const r = document.querySelector('.rapor'); return Math.ceil(r.getBoundingClientRect().height)`);
          console.log(`  rapor yüksekliği ${h} px (A4 yazdırılabilir ~1.047 px, ${h <= 1047 ? 'tek sayfa' : 'TAŞIYOR'})`);
          await boyut(794, Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 4000), 1, true); await bekle(300);
        }
        if (sh.tam) {
          const h = Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 4000);
          await boyut(412, h, 1, true); await bekle(500);
        }
      }
      await writeFile(join(CIKTI, `${sh.ad}-${evre}-${tema}.jpg`), await jpeg()); sayi++;
    } catch (x) { hatali.push(`${sh.ad} ${tema}: ${x.message.slice(0, 120)}`); }
  }
  process.stdout.write(`  ${sh.ad}\n`);
}
console.log(`${sayi} görüntü: ${CIKTI}; konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (hatali.length) console.log('Çekilemeyen:\n  ' + hatali.join('\n  '));
await t.kapat();
process.exit(0);
