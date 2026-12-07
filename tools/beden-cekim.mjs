#!/usr/bin/env node
// Tasarım onayı görüntüleri: Beden asistanı F0 ve F1 (PLAN_BEDEN2 s4 §4; koordinatör kararları 4, F1 d).
// Profiller tools/profiller.mjs'ten: "yeni" (hiç beden ölçüsü yok) ve "beden-yapay" (yapay beden profili, kişinin
// gerçek ölçüleri değil). 360×780 ve 412×915 px, Gece ve Gün. F0 yerleri yalnız yapay profille (yeni kullanıcıda
// kartlar yalnız "ölçü gir" der), F1 yerleri iki profille.
//   node tools/beden-cekim.mjs            → docs/tasarim/onay/beden/<f0|f1>-<yer>-<yeni|yapay>-<360|412>-<gece|gun>.png
//   node tools/beden-cekim.mjs giris      → yalnız adı verilen önekle başlayan yerler
import { writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const secili = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden');
await mkdir(CIKTI, { recursive: true });

const PROFIL = { yeni: 'yeni', yapay: 'beden-yapay' };
const GENISLIK = [[360, 780], [412, 915]];
const nasilAc = `m.giysiOlcuAc('omuzGenisligi'); await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-giysi-nasil]').click();`;
const YERLER = [
  // Üst: kalıp ve kumaş etiketleri düğmelerin üstünde, göbek açıklaması, Adidas "arada" + elastan notu
  { id: 'ust', ac: `m.bedenAsistaniAc({ tur: 'ust' })`, hedef: '.beden-sayfa [data-tur-cipleri]', blok: 'start' },
  { id: 'ust-kart', ac: `m.bedenAsistaniAc({ tur: 'ust' })`, hedef: '.beden-sayfa .beden-k' },
  // Jean: Mavi W44 L34 (resmî boy tablosu) ve bel yüksekliği notu
  { id: 'jean', ac: `m.bedenAsistaniAc({ tur: 'jean', marka: 'Mavi' })`, hedef: '.beden-sayfa .beden-k' },
  // Zara üst: karnına uyan beden yok
  { id: 'zara', ac: `m.bedenAsistaniAc({ tur: 'ust', marka: 'Zara' })`, hedef: '.beden-sayfa .beden-k' },
  // Mağazadayım: pantolon oturma ipucu
  { id: 'magaza', ac: `m.magazaAc()`, hedef: '[data-oturma-ipucu]' },
  // F1: "Ölçülerim %N tamam" şeridi ve Giysi ölçülerim
  { id: 'olculer', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'gomlek' })`, hedef: '.beden-sayfa .olcu-serit', blok: 'start' },
  // F1: eksik ölçülü şerit (jean, iç bacak yok)
  { id: 'serit-eksik', faz: 'f1', ek: `delete s.olcum.at(-1).icBacak;`, ac: `m.bedenAsistaniAc({ tur: 'jean' })`, hedef: '.beden-sayfa .olcu-serit', blok: 'start' },
  // F1 (b) ve (c): tür çipleri (sağ kenar solması) ve "Kalıp tercihi" etiketi düğmelerin üstünde; gömlek ve jean aynı düzen
  { id: 'secim-gomlek', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'gomlek' })`, hedef: '.beden-sayfa [data-tur-cipleri]', blok: 'start' },
  { id: 'secim-jean', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'jean' })`, hedef: '.beden-sayfa [data-tur-cipleri]', blok: 'start' },
  // F1 (a): giysi ölçüsü girme alt penceresi (tek satır yönerge + "Nasıl ölçülür?") ve açtığı kart
  { id: 'giris', faz: 'f1', ac: `m.giysiOlcuAc('omuzGenisligi')`, hedef: '[data-giysi-kaydet]' },
  { id: 'nasil', faz: 'f1', ac: nasilAc, hedef: '.hikaye .hk-pencere', bekle: 1400 },
  // Denetim 7 (1): jean ve pantolon sonucu; pantolon beli yoksa (yeni) sonuç kartı yerine "Önce pantolon belini ölç"
  { id: 'jean-sonuc', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'jean', marka: 'Mavi' })`, hedef: '.beden-sayfa [data-pantolon-cagri], .beden-sayfa .beden-k' },
  // Çapraz inceleme: Nike pantolonu kalçayla önerir (yapay profil); Bedenim kartında pantolon beli yokken kısa çağrı
  { id: 'nike-pantolon', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'pantolon', marka: 'Nike' })`, hedef: '.beden-sayfa [data-pantolon-cagri], .beden-sayfa .beden-k' },
  // Koordinatör kararları 9: bel + kalça var, pantolon beli yok → Nike kalçadan önerir, "Kalçana göre; …" satırı
  { id: 'nike-kalca', faz: 'f1', ek: `delete s.olcum.at(-1).pantolonBel; s.olcum.at(-1).kalca ??= 124;`, ac: `m.bedenAsistaniAc({ tur: 'pantolon', marka: 'Nike' })`, hedef: '.beden-sayfa .beden-k' },
  { id: 'bedenim', faz: 'f1', ek: `delete s.olcum.at(-1).pantolonBel; s.olcum.at(-1).gogus ??= 120;`, ac: '', hedef: '[data-beden-ozet] .liste' },
  { id: 'pantolon-sonuc', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'pantolon' })`, hedef: '.beden-sayfa [data-pantolon-cagri], .beden-sayfa .beden-k' },
  // Denetim 7 (5): "Tüm markalarda" tablosu (jean: "W44, L32" tek satır); yeni kullanıcıda tablo yerine çağrı
  { id: 'tablo-jean', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'jean' })`, hedef: '.beden-sayfa .beden-tablo, .beden-sayfa [data-pantolon-cagri]', blok: 'start' },
  { id: 'tablo-ust', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'ust' })`, hedef: '.beden-sayfa .beden-tablo', blok: 'start' },
  // Denetim 7 (3) Y-19: güven çipi + (?) ve (?)'nin açtığı kaynak hikâyesi
  { id: 'kaynak', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'ust', marka: 'H&M' }); await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-beden-kaynak]').click();`, hedef: '.hikaye .hk-pencere', bekle: 1400 },
  { id: 'kaynak-duzelt', faz: 'f1', ac: `m.bedenAsistaniAc({ tur: 'ust', marka: 'H&M' }); await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-beden-kaynak]').click(); await new Promise((r) => setTimeout(r, 900)); for (let i = 0; i < 2; i++) document.querySelector('.hikaye [data-hk-ileri]').click();`, hedef: '.hikaye .hk-pencere', bekle: 1400 },
].filter((y) => !secili.length || secili.some((s) => y.id.startsWith(s)));

// Tam çekimde eski adlandırmadaki görüntüler silinir (yerlerine yenileri yazılır)
if (!secili.length) for (const f of await readdir(CIKTI)) if (/^f[01]-.*\.png$/.test(f)) await unlink(join(CIKTI, f));

const t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 2 });
const { js, git, boyut } = t;
let n = 0, hata = 0;

for (const [g, h] of GENISLIK) {
  await boyut(g, h, 2, true);
  for (const tema of ['koyu', 'acik']) {
    const temaAd = tema === 'koyu' ? 'gece' : 'gun';
    for (const [pAd, profil] of Object.entries(PROFIL)) {
      for (const y of YERLER) {
        const faz = y.faz || 'f0';
        if (faz === 'f0' && pAd !== 'yapay') continue;
        await git(`/?hazirla=${++n}#/daha`);
        await bekle(300);
        await profilYukle(js, profil, tema);
        if (y.ek) await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { ${y.ek} });`);
        await git(`/?c=${++n}#/vucut`);
        await bekle(900);
        await js(`const m = await import('/js/bedenEkran.js'); ${y.ac}`);
        await bekle(y.bekle || 700);
        for (let i = 0; i < 40 && !(await js(`return !!document.querySelector(${JSON.stringify(y.hedef)})`)); i++) await bekle(100);
        const ok = await js(`const e = document.querySelector(${JSON.stringify(y.hedef)}); if (e && !e.closest('.hikaye')) e.scrollIntoView({ block: '${y.blok || 'center'}' }); return !!e`);
        await bekle(600);
        const ad = `${faz}-${y.id}-${pAd}-${g}-${temaAd}`;
        await writeFile(join(CIKTI, `${ad}.png`), await t.goruntu());
        if (!ok) hata++;
        console.log(`  ${ok ? '✓' : '✗ (hedef yok)'} ${ad}`);
      }
    }
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
process.exit(hata || t.hatalar.length ? 1 : 0);
