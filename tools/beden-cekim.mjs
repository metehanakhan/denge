#!/usr/bin/env node
// Tasarım onayı görüntüleri: Beden asistanı F0 ve F1 (PLAN_BEDEN2 s4 §4). Dolu demo verisi, 390×844, Gece ve Gün.
// Ölçüler F0 doğruluk vektörünün uydurma "göbek büyük" profili (kişinin gerçek ölçüleri değil).
//   node tools/beden-cekim.mjs            → docs/tasarim/onay/beden/f0-<yer>-<gece|gun>.png, f1-<yer>-…
//   node tools/beden-cekim.mjs jean       → yalnız verilen yerler
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const secili = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden');
await mkdir(CIKTI, { recursive: true });

const PROFIL = `s.profil.boy = 184; s.olcum.push({ t: a, gogus: 110, karin: 123, kalca: 124, pantolonBel: 111, icBacak: 84 });`;
const YERLER = [
  // Üst: kumaş çipi, göbek açıklaması, H&M "arada" + elastan notu
  { id: 'ust', ac: `m.bedenAsistaniAc({ tur: 'ust' })`, hedef: '.beden-sayfa [data-kalip]', blok: 'start' },
  { id: 'ust-kart', ac: `m.bedenAsistaniAc({ tur: 'ust' })`, hedef: '.beden-sayfa .beden-k' },
  // Jean: Mavi aralık dışı → arada W44/W46, W46 yok notu, bel yüksekliği, uzun bacak (L34)
  { id: 'jean', ac: `m.bedenAsistaniAc({ tur: 'jean', marka: 'Mavi' })`, hedef: '.beden-sayfa .beden-k' },
  // Zara üst: karına uyan beden yok
  { id: 'zara', ac: `m.bedenAsistaniAc({ tur: 'ust', marka: 'Zara' })`, hedef: '.beden-sayfa .beden-k' },
  // Mağazadayım: pantolon oturma ipucu
  { id: 'magaza', ac: `m.magazaAc()`, hedef: '[data-oturma-ipucu]' },
  // F1: "Ölçülerim %N tamam" şeridi ve Giysi ölçülerim (omuz genişliği, kol boyu dolu; dış bacak boş; uyluk, pazu Ölçüm'den)
  { id: 'olculer', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'gomlek' })`, hedef: '.beden-sayfa .olcu-serit', blok: 'start' },
  // F1: eksik ölçülü şerit (jean, iç bacak yok)
  { id: 'serit-eksik', faz: 'f1', ek: `delete s.olcum.at(-1).icBacak;`, ac: `m.bedenAsistaniAc({ tur: 'jean' })`, hedef: '.beden-sayfa .olcu-serit', blok: 'start' },
  // F1: Giysi ölçüsü giriş sayfası (geçmişiyle)
  { id: 'giris', faz: 'f1', ac: `m.giysiOlcuAc('omuzGenisligi')`, hedef: '[data-giysi-kaydet]' },
].filter((y) => !secili.length || secili.some((s) => y.id.startsWith(s)));

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git } = t;
let n = 0;

for (const tema of ['koyu', 'acik']) {
  const temaAd = tema === 'koyu' ? 'gece' : 'gun';
  for (const y of YERLER) {
    await git(`/?hazirla=${++n}#/daha`);
    await js(`
      const { store, anahtar } = await import('/js/store.js');
      const d = await import('/js/demo.js');
      const v = d.demoVeri(); v.profil.tema = '${tema}';
      store.iceAktar(JSON.stringify(v));
      const a = anahtar();
      store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; ${PROFIL} ${y.ek || ''} });
      await new Promise((r) => setTimeout(r, 200));`);
    await git(`/?c=${++n}#/vucut`);
    await bekle(900);
    await js(`const m = await import('/js/bedenEkran.js'); ${y.ac};`);
    await bekle(700);
    for (let i = 0; i < 40 && !(await js(`return !!document.querySelector(${JSON.stringify(y.hedef)})`)); i++) await bekle(100);
    const ok = await js(`const e = document.querySelector(${JSON.stringify(y.hedef)}); if (e) e.scrollIntoView({ block: '${y.blok || 'center'}' }); return !!e`);
    await bekle(600);
    await writeFile(join(CIKTI, `${y.faz || 'f0'}-${y.id}-${temaAd}.png`), await t.goruntu());
    console.log(`  ${ok ? '✓' : '✗ (hedef yok)'} ${y.faz || 'f0'}-${y.id}-${temaAd}`);
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
