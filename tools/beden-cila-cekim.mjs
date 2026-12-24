#!/usr/bin/env node
// Beden cilası (beden asistanı, "Bu ürüne bak", referans kıyafetler, hızlı menü) önce/sonra görüntüleri.
// Profiller yalnız tools/profiller.mjs'tekiler ("yeni" ve yapay "beden-yapay"); kimsenin gerçek ölçüsü değil.
// Referans kıyafet ve ürün tablosu sayıları uydurmadır.
//   node tools/beden-cila-cekim.mjs <once|sonra> [ekran...] [--genislik 360|390|412] [--tema gece|gun] [--profil yeni|beden-yapay] [--kok <klasör>]
//   → docs/tasarim/onay/beden-cila/<evre>-<ekran>-<genişlik>-<gece|gun>-<profil>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sGenislik, sTema, sProfil, sKok] = ['genislik', 'tema', 'profil', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/beden-cila-cekim.mjs <once|sonra> [ekran...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden-cila');
await mkdir(CIKTI, { recursive: true });

const REFERANS = `s.beden = { ...(s.beden || {}), referans: [{ id: 'yapay-1', ad: 'Lacivert tişört', tur: 'ust', olcu: { gogus: 105, boy: 74 } }] };`;
const TABLO = 'Beden Göğüs (cm) Boy (cm)\nS 50 70\nM 53 72\nL 56 74\nXL 59 76';
const bekleMs = (ms) => `await new Promise((r) => setTimeout(r, ${ms}));`;
const asistan = (tur = 'ust', marka = '') => `const m = await import('/js/bedenEkran.js'); m.bedenAsistaniAc({ tur: '${tur}', marka: '${marka}' }); ${bekleMs(500)}`;
const ubAc = `${asistan()} document.querySelector('[data-urune-bak]').click(); for (let i = 0; i < 40 && !document.querySelector('[data-ub-ince]'); i++) ${bekleMs(100)} document.querySelector('[data-ub-ince]').click(); for (let i = 0; i < 40 && !document.querySelector('[data-ub-a]'); i++) ${bekleMs(100)} ${bekleMs(300)}`;
const yaz = (sec, v) => `{ const e = document.querySelector('${sec}'); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); }`;
const kaydir = (sec, blok = 'start') => `document.querySelector('.sayfa-arka:last-of-type ${sec}')?.scrollIntoView({ block: '${blok}' });`;
const tepe = `document.querySelector('.sayfa-arka:last-of-type .sayfa-govde')?.scrollTo(0, 0);`;
const metinAc = `${ubAc} document.querySelector('[data-ub-sekme="metin"]').click(); ${bekleMs(300)} ${yaz('[data-ub-metin]', TABLO)} ${bekleMs(200)}`;

export const EKRANLAR = [
  { id: 'asistan-ust', hazirla: asistan(), kaydir: tepe },
  { id: 'asistan-markalar', hazirla: asistan(), kaydir: kaydir('.beden-k, .bm-sonuc, [data-marka-kartlari]') },
  { id: 'asistan-tum-markalar', hazirla: asistan(), kaydir: kaydir('.beden-tablo, [data-tum-markalar]') },
  { id: 'asistan-zara', hazirla: asistan('ust', 'Zara'), kaydir: kaydir('.beden-k', 'center') },
  { id: 'asistan-jean', hazirla: asistan('jean'), kaydir: kaydir('[data-pantolon-cagri], .beden-k', 'center') },
  { id: 'urune-bak', hazirla: ubAc, kaydir: tepe },
  { id: 'urune-bak-sonuc', ek: REFERANS, hazirla: `${ubAc} ${yaz('[data-ub-a]', '53')} ${yaz('[data-ub-b]', '72')} ${bekleMs(250)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  { id: 'urune-bak-metin', ek: REFERANS, hazirla: `${metinAc} document.querySelector('[data-ub-yarim="1"]')?.click(); ${bekleMs(250)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  { id: 'urune-bak-pantolon', hazirla: `${ubAc} document.querySelector('[data-ub-tur="pantolon"]').click(); ${bekleMs(300)} ${yaz('[data-ub-a]', '57')} ${yaz('[data-ub-b]', '82')} ${yaz('[data-ub-paca]', '19')} ${bekleMs(250)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  { id: 'referans-kiyafetler', ek: REFERANS, hazirla: asistan(), kaydir: kaydir('.giysi-olculer') },
  { id: 'kiyafet-ekle', hazirla: `${asistan()} document.querySelector('[data-ref-ekle]').click(); ${bekleMs(700)}`, kaydir: tepe },
  { id: 'hizli-menu', hazirla: `const m = await import('/js/hizliEkle.js'); m.hizliEkleAc(); ${bekleMs(700)}`, kaydir: tepe },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['beden-yapay', 'yeni'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of ekranlar) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    if (e.ek) await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { ${e.ek} });`);
    await git(`/?c=${++n}#/vucut`); await bekle(900);
    await js(`document.querySelector('.hk-kapat')?.click(); return true;`); await bekle(200);
    try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${profil} ${tema} ${g}: hazırlık ${x.message}`); }
    await bekle(500);
    if (e.kaydir) { await js(e.kaydir); await bekle(400); }
    const tasma = await js(`const s = document.querySelector('.sayfa-arka:last-of-type .sayfa') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.className.baseVal ?? x.className).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${evre}-${e.id}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/beden-cila/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
