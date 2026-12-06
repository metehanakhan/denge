#!/usr/bin/env node
// Tasarım onayı görüntüleri (CLAUDE.md "Tasarım onayı"): koç ve sağlık kartları (UYARI_KARTLARI.md).
// Her yer demo veriyle tetiklenir, kart ekranın ortasına kaydırılır; 390×844, Gece (koyu) ve Gün (açık).
//   node tools/onay-cekim.mjs            → docs/tasarim/onay/y-<yer>-<gece|gun>.png
//   node tools/onay-cekim.mjs hizli yedek → yalnız verilen yerler
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const secili = process.argv.slice(2);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay');
await mkdir(CIKTI, { recursive: true });

// Tarayıcıda çalışan ortak hazırlık: s = store taslağı, a = bugün, ge = gunEkle
const HIZ = `s.profil.hiz = 0.75; s.profil.hizYavasla = { tarih: a, once: 1, yeni: 0.75, yuzde: 1.6, kg: 1.8, hedefOnce: 2020, hedefSonra: 2140 };`;
const KONTROL_GORULDU = `const k = s.kontroller?.at(-1); if (k) k.goruldu = true;`;
const AZ_YEDI = `for (let i = 1; i <= 7; i++) { const t = ge(a, -i); const g = (s.gunler[t] ??= { ogun: {} }); if (i <= 5) { g.ogun = { kahvalti: [{ id: 'k' + i, ad: 'Peynir, domates', k: 260, p: 14, c: 8, f: 18 }], ogle: [{ id: 'o' + i, ad: 'Salata', k: 410, p: 12, c: 30, f: 22 }], aksam: [{ id: 'a' + i, ad: 'Çorba', k: 380, p: 15, c: 40, f: 14 }] }; g.tamam = true; } }`;

const YERLER = [
  { id: 'hizli', rota: 'bugun', durum: `${HIZ} ${KONTROL_GORULDU}`, hedef: '[data-kural="hizli"]' },
  { id: 'kisitlama', rota: 'bugun', durum: `${AZ_YEDI} s.profil.kisitlama = { sayi: 1, son: a, ortalama: 1050 }; ${KONTROL_GORULDU}`, hedef: '[data-kural="kisitlama"]' },
  { id: 'kisitlama-tekrar', rota: 'bugun', durum: `${AZ_YEDI} s.profil.kisitlama = { sayi: 2, son: a, ortalama: 1050 }; ${KONTROL_GORULDU}`, hedef: '[data-kural="kisitlama"]' },
  { id: 'haftalik-kontrol', rota: 'bugun', durum: `const k = s.kontroller?.at(-1); if (k) { k.goruldu = false; k.yetersiz = { gun: 3, tarti: 2 }; k.onceki = k.onceki ?? k.hedef; k.hedef = k.onceki; }
      for (const i of [3, 5, 6, 7]) { const g = s.gunler[ge(a, -i)]; if (g) { g.tamam = false; g.ogun.aksam = []; } }`, hedef: '.kontrol-kart' },
  { id: 'uyku', rota: 'bugun', durum: `${KONTROL_GORULDU} s.saglikVeri ??= {}; s.saglikVeri.uyku = Array.from({ length: 10 }, (_, i) => ({ t: ge(a, -i), saat: 5.6, yatis: '01:00', kalkis: '06:40' }));`, hedef: '[data-kural="uyku"]' },
  { id: 'yedek-hatirlatma', rota: 'bugun', durum: `s.sonYedek = ge(a, -20); s.sonYedekZaman = null; ${KONTROL_GORULDU}`, hedef: '.koc-kart.genis' },
  { id: 'tansiyon-acil', rota: 'vucut', durum: `s.saglikVeri ??= {}; (s.saglikVeri.tansiyon ??= []).push({ t: a, zaman: '08:40', buyuk: 186, kucuk: 122, nabiz: 88 });`, hedef: '.koc-kart.guvenlik' },
  { id: 'tansiyon-doktor', rota: 'vucut', durum: `s.saglikVeri ??= {}; (s.saglikVeri.tansiyon ??= []).push({ t: ge(a, -1), zaman: '08:30', buyuk: 146, kucuk: 94 }, { t: a, zaman: '08:40', buyuk: 148, kucuk: 92 });`, hedef: '[data-tur="saglik"] .koc-kart' },
  { id: 'yedek-guvende', rota: 'daha', durum: `s.sonYedek = a; s.sonYedekZaman = new Date(a + 'T09:12').getTime();`, hedef: '[data-e="yedek"]' },
  { id: 'yedek-eski', rota: 'daha', durum: `s.sonYedek = ge(a, -20); s.sonYedekZaman = null;`, hedef: '[data-e="yedek"]' },
  { id: 'hesaplamalar-insulin', rota: 'daha', durum: `s.profil.saglik = { insulin: true };`, ac: `document.querySelector('[data-e="hesap"]').click();`, hedef: '.sayfa [data-insulin-kart]' },
  { id: 'hiz-kilit-ilac', rota: 'daha', durum: `s.profil.saglik = { insulin: true }; s.profil.hiz = 0.75;`, ac: `document.querySelector('[data-e="profil"]').click();`, hedef: '.sayfa [data-hiz="1"]' },
  { id: 'hiz-kilit-hizli', rota: 'daha', durum: HIZ, ac: `document.querySelector('[data-e="profil"]').click();`, hedef: '.sayfa [data-hiz="1"]' },
  { id: 'bobrek-protein', rota: 'daha', durum: `s.profil.saglik = { bobrek: true }; s.profil.proteinElle = null;`, ac: `document.querySelector('[data-e="profil"]').click();`, hedef: '.sayfa [data-protein-alan]' },
  { id: 'bobrek-protein-doktor', rota: 'daha', durum: `s.profil.saglik = { bobrek: true }; s.profil.proteinElle = 60;`, ac: `document.querySelector('[data-e="profil"]').click();`, hedef: '.sayfa [data-protein-alan]' },
  { id: 'plan-insulin', kurulum: { saglik: ['insulin'] }, ekran: 'plan', hedef: '.doktor-kart' },
  { id: 'hiz-kilit-kurulum', kurulum: { saglik: ['insulin'] }, ekran: 'hiz', hedef: '[data-hiz="1"]' },
].filter((y) => !secili.length || secili.includes(y.id));

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git } = t;
let n = 0;

async function kaydir(hedef) {
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector(${JSON.stringify(hedef)})`)); i++) await bekle(100);
  const var_ = await js(`const e = document.querySelector(${JSON.stringify(hedef)}); if (e) e.scrollIntoView({ block: 'center' }); return !!e`);
  await bekle(500);
  return var_;
}

for (const tema of ['koyu', 'acik']) {
  const temaAd = tema === 'koyu' ? 'gece' : 'gun';
  for (const y of YERLER) {
    const dosya = join(CIKTI, `y-${y.id}-${temaAd}.png`);
    if (y.kurulum) {
      await git(`/?c=${++n}#/`);
      await js(`const { store } = await import('/js/store.js'); store.sifirla(); store.guncelle((s) => { s.profil.tema = '${tema}'; });`);
      await git(`/?c=${++n}#/`);
      let alindi = false;
      await kurulumuGec({ js, bekle }, { ...y.kurulum, once: { [y.ekran]: async () => { await bekle(900); await kaydir(y.hedef); await writeFile(dosya, await t.goruntu()); alindi = true; } }, dur: y.ekran });
      console.log(`  ${alindi ? '✓' : '✗'} y-${y.id}-${temaAd}`);
      continue;
    }
    await git(`/?hazirla=${++n}#/daha`);
    await js(`
      const { store, anahtar, gunEkle: ge } = await import('/js/store.js');
      const d = await import('/js/demo.js');
      const v = d.demoVeri(); v.profil.tema = '${tema}';
      store.iceAktar(JSON.stringify(v));
      const a = anahtar();
      store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; ${y.durum || ''} });
      await new Promise((r) => setTimeout(r, 200));`);
    await git(`/?c=${++n}#/${y.rota}`);
    await bekle(900);
    if (y.ac) { await js(y.ac); await bekle(700); }
    const ok = await kaydir(y.hedef);
    await writeFile(dosya, await t.goruntu());
    console.log(`  ${ok ? '✓' : '✗ (hedef yok)'} y-${y.id}-${temaAd}`);
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
