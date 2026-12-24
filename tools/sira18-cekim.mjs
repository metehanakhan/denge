#!/usr/bin/env node
// Sıra 18 (Z6-F4 "Bu ürüne bak") önce/sonra görüntüleri. Profil yalnız tools/profiller.mjs'teki "beden-yapay" (yapay
// beden profili; gerçek ölçü yok). Referans kıyafet ve ürün sayıları da uydurmadır.
//   node tools/sira18-cekim.mjs <once|sonra> [ekran...] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira18/<ekran>-<evre>-<genişlik>-<gece|gun>-beden-yapay.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü için: git archive 690dd6e çıktısı)
// Önce ağacında "Bu ürüne bak" yok: yeni ekranlar yalnız "sonra"da; giriş ve Giysi ölçülerim iki evrede.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sGenislik, sTema, sKok] = ['genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira18-cekim.mjs <once|sonra> [ekran...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira18');
await mkdir(CIKTI, { recursive: true });

// Yapay referans tişört (koltuk altı 52,5 cm × 2, boy 74 cm) ve uydurma ürün tablosu
const REFERANS = `s.beden = { ...(s.beden || {}), referans: [{ id: 'yapay-1', ad: 'Lacivert tişört', tur: 'ust', olcu: { gogus: 105, boy: 74 } }] };`;
const TABLO = 'Beden Göğüs (cm) Boy (cm)\\nS 50 70\\nM 53 72\\nL 56 74\\nXL 59 76';
const bekleMs = (ms) => `await new Promise((r) => setTimeout(r, ${ms}));`;
const asistan = `const m = await import('/js/bedenEkran.js'); m.bedenAsistaniAc({ tur: 'ust' }); ${bekleMs(500)}`;
const ubAc = `${asistan} document.querySelector('[data-urune-bak]').click(); for (let i = 0; i < 40 && !document.querySelector('[data-ub-ince]'); i++) ${bekleMs(100)} document.querySelector('[data-ub-ince]').click(); ${bekleMs(700)}`;
const yaz = (sec, v) => `{ const e = document.querySelector('${sec}'); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); }`;
const kaydir = (sec, blok = 'start') => `document.querySelector('${sec}')?.scrollIntoView({ block: '${blok}' });`;
const tepe = `document.querySelector('.sayfa-arka:last-of-type .sayfa-govde')?.scrollTo(0, 0);`;

export const EKRANLAR = [
  // Giriş: önce ağacında düğme yok; aynı yer (Ölçülerim şeridinin altı) çekilir
  { id: 'beden-asistani-girisi', hazirla: asistan, kaydir: tepe },
  { id: 'iki-sayi', yalniz: 'sonra', hazirla: ubAc, kaydir: tepe },
  { id: 'sonuc', yalniz: 'sonra', ek: REFERANS, hazirla: `${ubAc} ${yaz('[data-ub-a]', '53')} ${yaz('[data-ub-b]', '72')} ${bekleMs(200)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  { id: 'metin-yapistir', yalniz: 'sonra', ek: REFERANS, hazirla: `${ubAc} document.querySelector('[data-ub-sekme="metin"]').click(); ${bekleMs(300)} ${yaz('[data-ub-metin]', TABLO.replace(/\\n/g, '\n'))} ${bekleMs(200)}`, kaydir: tepe },
  { id: 'metin-sonuc', yalniz: 'sonra', ek: REFERANS, hazirla: `${ubAc} document.querySelector('[data-ub-sekme="metin"]').click(); ${bekleMs(300)} ${yaz('[data-ub-metin]', TABLO.replace(/\\n/g, '\n'))} ${bekleMs(200)} document.querySelector('[data-ub-yarim="1"]')?.click(); ${bekleMs(200)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  { id: 'sonuc-pantolon', yalniz: 'sonra', hazirla: `${ubAc} document.querySelector('[data-ub-tur="pantolon"]').click(); ${bekleMs(300)} ${yaz('[data-ub-a]', '57')} ${yaz('[data-ub-b]', '82')} ${yaz('[data-ub-paca]', '19')} ${bekleMs(200)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  // Referans kıyafetlerim: önce ağacında yalnız Giysi ölçülerim
  { id: 'referans-kiyafetlerim', ek: REFERANS, hazirla: asistan, kaydir: kaydir('.giysi-olculer') },
  { id: 'kiyafet-ekle', yalniz: 'sonra', hazirla: `${asistan} document.querySelector('[data-ref-ekle]').click(); ${bekleMs(700)}`, kaydir: tepe },
  // Pantolon: paçadan kalıp satırı ve kalıp kartı
  { id: 'kalip-karti', yalniz: 'sonra', hazirla: `${ubAc} document.querySelector('[data-ub-tur="pantolon"]').click(); ${bekleMs(300)} ${yaz('[data-ub-a]', '57')} ${yaz('[data-ub-b]', '82')} ${yaz('[data-ub-paca]', '19')} ${bekleMs(200)} document.querySelector('[data-ub-kalip]').click(); ${bekleMs(700)}`, kaydir: tepe },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => (!e.yalniz || e.yalniz === evre) && (!secili.length || secili.includes(e.id)));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of ekranlar) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, 'beden-yapay', tema === 'gece' ? 'koyu' : 'acik');
    if (e.ek) await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { ${e.ek} });`);
    await git(`/?c=${++n}#/vucut`); await bekle(900);
    await js(`document.querySelector('.hk-kapat')?.click(); return true;`); await bekle(200);
    try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: hazırlık ${x.message}`); }
    await bekle(500);
    if (e.kaydir) { await js(e.kaydir); await bekle(400); }
    // Yatay taşma: açık sayfada ekrandan taşan öğe (yatay kaydırılan şeritlerin içi sayılmaz)
    const tasma = await js(`const s = document.querySelector('.sayfa-arka:last-of-type .sayfa') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.className.baseVal ?? x.className).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${e.id} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-beden-yapay.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira18/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
