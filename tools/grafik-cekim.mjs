#!/usr/bin/env node
// Tasarım onayı görüntüleri: "Bölge" grafik dili (docs/tasarim/onay/grafik/GRAFIK.md §8). Dolu demo verisi, 390×844,
// Gece (koyu) ve Gün (açık); grafik kartı ekranın ortasına kaydırılır, açılış canlandırması bitince çekilir.
//   node tools/grafik-cekim.mjs                  → docs/tasarim/onay/grafik/g-<yer>-<gece|gun>.png
//   node tools/grafik-cekim.mjs ilerleme-kilo    → yalnız verilen yerler (önek de olur: ilerleme)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const secili = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const TEMA = process.argv.includes('--gece') ? ['koyu'] : process.argv.includes('--gun') ? ['acik'] : ['koyu', 'acik'];
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'grafik');
await mkdir(CIKTI, { recursive: true });

const ac = (modul, ifade) => `const m = await import('${modul}'); const st = await import('/js/store.js'); const a = st.anahtar(); ${ifade};`;
// Sağlık verisi: 30 gün dinlenik nabız, SpO2, uyku, tansiyon (demo veride az olanlar tamamlanır)
const SAGLIK = `s.saglikVeri ??= {};
  const r = (i, k) => Math.sin(i * 1.7 + k) * 0.5 + Math.cos(i * 0.9 + k * 2) * 0.5;
  s.saglikVeri.nabiz = Array.from({ length: 30 }, (_, i) => ({ t: ge(a, i - 29), deger: Math.round(64 - i * 0.08 + r(i, 1) * 3) }));
  s.hcGosterge = { ...(s.hcGosterge || {}), spo2: Array.from({ length: 21 }, (_, i) => ({ t: ge(a, i - 20), deger: Math.round((96.4 + r(i, 2) * 1.3) * 10) / 10 })) };
  s.saglikVeri.uyku = Array.from({ length: 14 }, (_, i) => ({ t: ge(a, i - 13), saat: Math.round((7.1 + r(i, 3) * 1.1) * 10) / 10, yatis: '23:40', kalkis: '07:00', kalite: 3 }));
  s.saglikVeri.tansiyon = Array.from({ length: 24 }, (_, i) => ({ t: ge(a, -Math.floor((23 - i) / 2) * 1 - Math.floor((23 - i) / 2)), zaman: i % 2 ? '21:00' : '08:00', buyuk: Math.round(124 + r(i, 4) * 9 - i * 0.2), kucuk: Math.round(80 + r(i, 5) * 6 - i * 0.1), nabiz: 70 }));`;

// Bugünün saatlik adımı (demo veride yok): sabah yürüyüşü, öğle, akşam; şimdiki saate kadar
const SAATLIK = `const g = (s.gunler[a] ??= { ogun: {} }); const h = [0,0,0,0,0,0,40,620,880,310,260,240,920,450,300,280,520,610,0,0,0,0,0,0]; const simdi = new Date().getHours(); const ham = h.map((v, i) => (i <= simdi ? v : 0)), top = ham.reduce((x, y) => x + y, 0) || 1, gunluk = g.adim || 7440; g.adimSaatlik = ham.map((v) => Math.round((v / top) * gunluk)); g.adimSaatlik[simdi] += gunluk - g.adimSaatlik.reduce((x, y) => x + y, 0); g.adim = gunluk;`;
const YERLER = [
  { id: 'ilerleme-kilo', rota: 'ilerleme', hedef: '[data-tur="kilo"]' },
  { id: 'ilerleme-kalori', rota: 'ilerleme', hedef: '[data-tur="kalori"]' },
  { id: 'ilerleme-denge', rota: 'ilerleme', hedef: '[data-tur="denge"]' },
  { id: 'ilerleme-olcu', rota: 'ilerleme', hedef: '[data-tur="olcu"]' },
  { id: 'ilerleme-hareket', rota: 'ilerleme', hedef: '[data-tur="hareket"]' },
  { id: 'ilerleme-cay', rota: 'ilerleme', hedef: '[data-tur="cay"]' },
  { id: 'bugun-kilo', rota: 'bugun', hedef: '.kilo-kart' },
  { id: 'olcum-satirlar', rota: 'vucut', hedef: '.olcu-satir' },
  { id: 'olcum-bolge', rota: 'vucut', durum: "s.olcum.forEach((o, i) => { o.pantolonBel = Math.round((116 - i * 1.6) * 10) / 10; });", hazirla: ac('/js/views/vucut.js', "m.bolgeAc('pantolonBel')"), hedef: '.sayfa [data-grafik]' },
  { id: 'olcum-modu-sonuc', rota: 'vucut', hazirla: `${ac('/js/olcumModu.js', "m.olcumAc('bel', { liste: ['bel'] })")} await new Promise((r) => setTimeout(r, 600)); const p = document.querySelector('[data-cet="1"] .ct-pencere'); if (p) { p.scrollLeft -= 36; p.dispatchEvent(new Event('scroll')); } await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-om-kaydet]')?.click();`, hedef: '.om-grafik' },
  { id: 'adim-saatlik', rota: 'bugun', durum: SAATLIK, hazirla: ac('/js/adimEkran.js', 'm.adimDetayAc(a)'), hedef: '[data-adim-saatlik]' },
  { id: 'adim-7gun', rota: 'bugun', hazirla: ac('/js/adimEkran.js', 'm.adimDetayAc(a)'), hedef: '[data-adim-donem]' },
  { id: 'adim-30gun', rota: 'bugun', hazirla: `${ac('/js/adimEkran.js', 'm.adimDetayAc(a)')} await new Promise((r) => setTimeout(r, 500)); document.querySelector('[data-adim-donem="30"]')?.click();`, hedef: '[data-adim-donem]' },
  { id: 'saglik-ozet', rota: 'vucut', durum: SAGLIK, hedef: '.g-durumlar' },
  { id: 'saglik-tansiyon', rota: 'vucut', durum: SAGLIK, hazirla: ac('/js/saglikEkran.js', "m.saglikAc('tansiyon')"), hedef: '.sayfa .g-svg' },
  { id: 'saglik-nabiz', rota: 'vucut', durum: SAGLIK, hazirla: ac('/js/saglikEkran.js', "m.saglikAc('nabiz')"), hedef: '.sayfa .g-svg' },
  { id: 'saglik-spo2', rota: 'vucut', durum: SAGLIK, hazirla: ac('/js/saglikEkran.js', "m.saglikAc('nabiz')"), hedef: '.sayfa [data-spo2] .g-svg, .sayfa [data-spo2]' },
  { id: 'saglik-uyku', rota: 'vucut', durum: SAGLIK, hazirla: ac('/js/saglikEkran.js', "m.saglikAc('uyku')"), hedef: '.sayfa .g-svg' },
  { id: 'haftalik-ozet', rota: 'bugun', hazirla: ac('/js/program.js', 'm.haftaOzetiAc(a, { isaretle: false })'), hedef: '.sayfa .g-svg' },
  { id: 'rapor', rota: 'daha', hazirla: ac('/js/raporEkran.js', 'm.raporAc()'), hedef: '.sayfa iframe, .sayfa .rapor, .sayfa' },
].filter((y) => !secili.length || secili.some((s) => y.id === s || y.id.startsWith(s)));

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git } = t;
let n = 0;
for (const tema of TEMA) {
  const temaAd = tema === 'koyu' ? 'gece' : 'gun';
  for (const y of YERLER) {
    await git(`/?hazirla=${++n}#/daha`);
    await js(`
      const { store, anahtar, gunEkle: ge } = await import('/js/store.js');
      const d = await import('/js/demo.js');
      const v = d.demoVeri(); v.profil.tema = '${tema}';
      store.iceAktar(JSON.stringify(v));
      const a = anahtar();
      store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; const k = s.kontroller?.at(-1); if (k) k.goruldu = true; ${y.durum || ''} });
      await new Promise((r) => setTimeout(r, 200));`);
    await git(`/?c=${++n}#/${y.rota}`);
    await bekle(900);
    if (y.hazirla) { await js(y.hazirla); await bekle(800); }
    let ok = false;
    for (let i = 0; i < 30 && !ok; i++) { ok = await js(`return !!document.querySelector(${JSON.stringify(y.hedef)})`); if (!ok) await bekle(100); }
    await js(`const e = document.querySelector(${JSON.stringify(y.hedef)}); e?.closest('section, .kart, .g-kucuk')?.scrollIntoView({ block: 'center' }) ?? e?.scrollIntoView({ block: 'center' });`);
    await bekle(900);
    await writeFile(join(CIKTI, `g-${y.id}-${temaAd}.png`), await t.goruntu());
    console.log(`  ${ok ? '✓' : '✗ (hedef yok)'} g-${y.id}-${temaAd}`);
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
