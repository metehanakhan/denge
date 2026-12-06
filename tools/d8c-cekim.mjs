#!/usr/bin/env node
// Denetim 8 Paket 2c (C30–C47: İlerleme, Araçlar ve ayarlar, Alt sayfalar) önce/sonra görüntüleri.
// Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok). Sahne hazırlıkları yalnız öğün kaydı ya da ekran açar.
//   node tools/d8c-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo|beden-yapay] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/denetim8/<madde>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. on/1.15.0'ın git archive çıktısı; önce görüntüsü için)
// Ayrıca her çekimde (?) düğmesi denetimi (C40): düğme, önündeki son kelimeyle aynı satırda mı? Sonuç konsola yazılır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/d8c-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'denetim8');
await mkdir(CIKTI, { recursive: true });

// C32: son 7 günün ara öğünlerinde neden ve açlık etiketi yok (koç "Neden yedin?" davetini yazsın); en az 3 ara öğün
const ARA_ETIKETSIZ = `const { store, anahtar, gunEkle } = await import('/js/store.js');
  store.guncelle((s) => { for (let i = 0; i < 7; i++) { const g = s.gunler[gunEkle(anahtar(), -i)]; if (!g?.ogun) continue;
    g.ogun.ara = (g.ogun.ara || []).map(({ neden, aclik, ...k }) => k);
    if (i < 3 && !g.ogun.ara.length) g.ogun.ara.push({ id: 'c32-' + i, ad: 'Elma', k: 80, p: 0, c: 20, f: 0 }); } });`;
const DAHA_TIKLA = (e) => `document.querySelector('[data-e="${e}"]')?.click();`;
export const SAHNELER = [
  { id: 'C30-hareket', rota: 'ilerleme', hedef: '[data-tur="hareket"]' },
  { id: 'C31-harcama', rota: 'ilerleme', hedef: '[data-harcama]', metin: 'Gerçek harcaman', profiller: ['yeni', 'demo', 'tarti-7'] },
  { id: 'C32-kocnot', rota: 'ilerleme', hazirlaOnce: ARA_ETIKETSIZ, hedef: '[data-icgoru]', profiller: ['yeni', 'demo', 'tarti-30'] },
  { id: 'C33-beden', rota: 'ilerleme', hedef: '[data-beden-gecmis]', profiller: ['yeni', 'demo', 'beden-yapay'] },
  { id: 'C34-kalori', rota: 'ilerleme', hedef: '[data-tur="kalori"]' },
  { id: 'C35-kilo', rota: 'ilerleme', hedef: '[data-tur="kilo"]', profiller: ['yeni', 'demo', 'tarti-30'] },
  { id: 'C36-simge', rota: 'daha', ust: true },
  { id: 'C37-uygulama', rota: 'daha', metin: 'Tema ve simge', icinde: '#icerik' },
  { id: 'C38-sil', rota: 'daha', hedef: '[data-e="sil"]' },
  { id: 'C39-yol', rota: 'daha', ust: true },
  { id: 'C40-su', rota: 'daha', hazirla: DAHA_TIKLA('su'), hedef: '.sayfa .soru' },
  { id: 'C41-hakkinda', rota: 'daha', hazirla: DAHA_TIKLA('hakkinda'), ust: true },
  { id: 'C42-hareketler', rota: 'vucut', hazirla: `(await import('/js/antrenmanEkran.js')).hareketKartlariAc(1);`, ust: true },
  { id: 'C43-antrenman', rota: 'vucut', hazirla: `(await import('/js/antrenmanEkran.js')).antrenmanAc(); await new Promise((r) => setTimeout(r, 300)); const d = document.querySelector('.teknik-kutu'); if (d) d.open = false;`, hedef: '.sayfa .teknik-kutu' },
  { id: 'C44-ozet', rota: 'bugun', hazirla: `(await import('/js/program.js')).haftaOzetiAc((await import('/js/store.js')).anahtar(), { isaretle: false });`, ust: true },
  { id: 'C45-menu', rota: 'daha', hazirla: `const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.haftalikPlan; }); (await import('/js/haftalikEkran.js')).haftalikMenuAc();`, ust: true },
  { id: 'C46-nabiz', rota: 'vucut', hazirla: `(await import('/js/saglikEkran.js')).saglikAc('tansiyon'); await new Promise((r) => setTimeout(r, 400)); document.querySelector('.sayfa [data-saglik-ekle]')?.click();`, ust: true },
  { id: 'C47-hatirlatma', rota: 'daha', hazirla: DAHA_TIKLA('hatirlatma'), hedef: '.sayfa .saat-girdi' },
  { id: 'C47-eger', rota: 'daha', hazirla: `(await import('/js/kocEkran.js')).egerPlanlariAc();`, hedef: '.sayfa [data-saat]' },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id) || secili.includes(e.id.split('-')[0]));
const PROFIL = [...new Set(sahneler.flatMap((e) => e.profiller || ['yeni', 'demo']))].filter((x) => !sProfil || x === sProfil);

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const soruSorunlari = new Set();
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
async function ortala(e) {
  if (e.ust) { await js(`document.querySelector('.sayfa-govde')?.scrollTo(0, 0); window.scrollTo(0, 0);`); }
  else if (e.hedef) {
    for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})?.offsetParent`)); i++) await bekle(100);
    await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'center' })`);
  } else if (e.metin) {
    await js(`const k = document.querySelector(${JSON.stringify(e.icinde || '#icerik')}); if (!k) return false;
      const el = [...k.querySelectorAll('b, span, p, li, div, h2')].filter((x) => x.textContent.includes(${JSON.stringify(e.metin)})).at(-1); // en içteki (C40 sarmalayıcısıyla da)
      if (el) el.scrollIntoView({ block: 'center' }); return !!el;`);
  }
  await bekle(450);
}
// C40: her görünür (?) düğmesi önündeki kelimeyle aynı satırda olmalı (tek başına alt satıra düşmez)
const SORU_DENETIM = `return [...document.querySelectorAll('.soru')].filter((b) => b.offsetParent).map((b) => {
  let o = b.previousSibling; while (o && o.nodeType === 3 && !o.data.trim()) o = o.previousSibling;
  if (!o) return null;
  const r = document.createRange();
  if (o.nodeType === 3) { const m = o.data.replace(/[\\s\\u00a0\\u2060]+$/, ''); if (!m) return null; r.setStart(o, m.length - 1); r.setEnd(o, m.length); } else r.selectNodeContents(o);
  const kr = [...r.getClientRects()].at(-1), br = b.getBoundingClientRect();
  if (!kr) return null;
  return Math.abs((kr.top + kr.bottom) / 2 - (br.top + br.bottom) / 2) > Math.max(kr.height, br.height) * 0.6 ? (b.dataset.soru || b.dataset.kkAyrinti || b.dataset.hikaye || b.getAttribute('aria-label')) : null;
}).filter(Boolean);`;
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  const liste = sahneler.filter((e) => (e.profiller || ['yeni', 'demo']).includes(profil));
  if (!liste.length) continue;
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of liste) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    if (e.hazirlaOnce) await js(e.hazirlaOnce);
    await git(`/?c=${++n}#/${e.rota}`); await bekle(800);
    if (e.hazirla) { await js(e.hazirla); await bekle(900); }
    await ortala(e);
    for (const s of await js(SORU_DENETIM)) soruSorunlari.add(`${e.id} ${profil} ${tema} ${g}: ${s}`);
    await writeFile(dosya(e.id, g, tema, profil), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/denetim8/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
console.log(`(?) satır denetimi: ${soruSorunlari.size ? soruSorunlari.size + ' yetim düğme\n  ' + [...soruSorunlari].join('\n  ') : 'temiz'}`);
await kapat();
