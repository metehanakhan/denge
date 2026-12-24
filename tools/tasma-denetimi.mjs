#!/usr/bin/env node
// K7 taşma denetimi (ANA_PLAN §0.3): bütün sekme ve alt sayfalar, 360 / 390 / 412 px, yeni ve demo profilleri.
//   node tools/tasma-denetimi.mjs            → sorun varsa listeler, çıkış kodu 1
//   node tools/tasma-denetimi.mjs --hizli    → yalnız 360 px ve yeni profil (duman testi için)
// Denetlenen:
//   1. Sayfada yatay kayma: document.scrollingElement.scrollWidth > innerWidth
//   2. Ekrandan taşan öğe: kutusu görünür alanın dışına çıkan ve yatay kaydırılan/kırpılan bir atası olmayan öğe
//   3. Kesilen metin: overflow gizli, metni sığmıyor ve üç nokta (text-overflow: ellipsis) yok
//   4. Büzüşen grafik: görünür grafik ya da halka SVG'si 20 px'ten küçük
//   5. Kesik çip (Denetim 8 / A7): taşan yatay çip satırında kenar soluklaştırma maskesi yok
//   6. Karttan taşan yazı (Denetim 8 K3 / C20): yaprak yazı kartın iç kenarını aşıyor (ekran içinde kalsa da)
import { fileURLToPath } from 'node:url';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const HIZLI = process.argv.includes('--hizli');
const ac = (m, f) => `const m = await import('${m}'); const st = await import('/js/store.js'); const a = st.anahtar(); ${f};`;
const tikla = (e) => `document.querySelector('[data-e="${e}"]')?.click()`;
export const YERLER = [
  ['bugun', 'bugun'], ['ogunler', 'ogunler'], ['vucut', 'vucut'], ['daha', 'daha'],
  // Z2: İlerleme'nin dört sekmesi ayrı yer; Vücut'ta ölçü değişim rozetinin tamamı ve "Haftayı paylaş" alt sayfası
  ...['ozet', 'kilo', 'beslenme', 'vucut'].map((x) => [`ilerleme-${x}`, `ilerleme?sekme=${x}`]),
  ['ilerleme-olcu-rozet-tum', 'ilerleme?sekme=vucut', "document.querySelector('[data-olcu-rozet-tum]')?.click()"],
  ['ilerleme-hafta-paylas', 'ilerleme?sekme=ozet', "document.querySelector('[data-hafta-paylas]')?.click()"],
  ['yemek-ekle', 'ogunler', ac('/js/yemekSec.js', "m.yemekEkleAc({ tarih: a, ogun: 'ogle' })")],
  ['porsiyon', 'ogunler', ac('/js/yemekSec.js', "m.porsiyonAc(m.besinBul('mercimek-corbasi'), { tarih: a, ogun: 'ogle' })")],
  // Y5: Şablonlarım listesi (yeni profilde boş durum), "+" menüsündeki Hızlı ekle çipleri, çiple açılan hızlı kalori
  ['sablonlar', 'ogunler', ac('/js/yemekSec.js', "m.yemekEkleAc({ tarih: a, ogun: 'kahvalti' }); await new Promise((r) => setTimeout(r, 500)); document.querySelector('.sayfa [data-sekme=\"sablon\"]').click()")],
  ['arti-hizli-ekle', 'bugun', ac('/js/hizliEkle.js', 'm.hizliEkleAc()')],
  ['hizli-kalori', 'ogunler', ac('/js/yemekSec.js', "m.hizliEkleAc({ tarih: a, k: 300, ad: 'Dışarıda yemek' })")],
  // Y5: 3. tekrarda "Bunu şablon yapalım mı?" kartı (bugünkü kahvaltı dün ve önceki gün de yazılmış, şablonu yok)
  ['sablon-oneri', 'ogunler', ac('/js/store.js', `const K = [{ id: 'x1', fid: 'simit', ad: 'Simit', g: 110, por: '1 adet', mik: 1, k: 300, p: 9, c: 55, f: 6, l: 2, s: 400 },
    { id: 'x2', fid: 'ayran', ad: 'Ayran', g: 200, por: '1 su bardağı', mik: 1, k: 76, p: 4, c: 6, f: 4, l: 0, s: 90 }];
    m.store.guncelle((s) => { for (const i of [0, 1, 2]) m.gun(m.gunEkle(a, -i)).ogun.kahvalti = K.map((x) => ({ ...x, id: x.id + i })); s.sablonlar = []; s.ipucu = { ...(s.ipucu || {}) }; delete s.ipucu.sablonOner; })`)],
  ['haftalik-ozet', 'bugun', ac('/js/program.js', 'm.haftaOzetiAc(a, { isaretle: false })')],
  // Sıra 6: Planım, 30 gün takvimi ve bugünün gün sayfası
  ['planim-30gun', 'daha', ac('/js/planEkran.js', 'm.planAc()')],
  ['planim-gun', 'daha', ac('/js/planEkran.js', 'await m.gunSayfasiAc(a)')],
  // 119/plan: yeni Planım (yapay örnek plan, tests/veri/ornek-plan.md): plan yokken, bölümler, içe aktarma ve oluşturma önizlemesi
  ['planim-bos', 'bugun', ac('/js/plan.js', "m.planSil(); const v = await import('/js/views/plan.js'); v.planimAc()")],
  ...['bugun', 'ogunler', 'takviye', 'alisveris', 'asamalar', 'kurallar', 'tahlil', 'yogun-mod'].map((b) => [`planim-${b}`, 'bugun', ac('/js/plan.js', `const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); m.planKaydet(m.planCoz(md)); const v = await import('/js/views/plan.js'); v.planimAc({ bolum: '${b}' })`)]),
  ['planim-ice-aktar', 'bugun', ac('/js/views/plan.js', "m.iceAktarAc(); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); document.querySelector('[data-pl-yapistir]').value = md; document.querySelector('[data-pl-onizle]').click()")],
  ['planim-olustur', 'bugun', ac('/js/views/plan.js', 'm.olusturOnizle({})')],
  ['program', 'daha', ac('/js/program.js', 'm.programAc()')],
  ...['hesap', 'profil', 'modlar', 'hatirlatma', 'izinler', 'hc', 'su', 'kartlar', 'hakkinda', 'gorunum'].map((e) => [e, 'daha', tikla(e)]),
  ['foto-kaynaklari', 'daha', ac('/js/yemekGorsel.js', 'await m.fotoKaynaklariAc()')],
  ['beden', 'daha', ac('/js/bedenEkran.js', 'm.bedenAsistaniAc()')],
  // Beden asistanı: tür çipleri sona kaymış hâlde (jean) ve giysi ölçüsü girme alt penceresi (Z6-F1)
  ['beden-jean', 'daha', ac('/js/bedenEkran.js', "m.bedenAsistaniAc({ tur: 'jean' })")],
  // Beden cilası: aranan markada beden yok (mezura dışarıda, alternatif çipleri) ve tüm markalar listesi
  ['beden-ara-zara', 'daha', ac('/js/bedenEkran.js', "m.bedenAsistaniAc({ tur: 'ust', marka: 'Zara' })")],
  // Hızlı menüden (+) "Bu ürüne bak": asistan açılmadan doğrudan alt sayfa
  ['beden-urune-bak-hizli', 'bugun', ac('/js/bedenEkran.js', "await m.urunBakAc('ust')")],
  ...['omuzGenisligi', 'kolBoyu', 'disBacak'].map((g) => [`beden-giysi-${g}`, 'daha', ac('/js/bedenEkran.js', `m.giysiOlcuAc('${g}')`)]),
  // Z6-F5: "Beden takvimi" alt sayfası (tür başına zaman şeridi; yeni profilde şeritler gizli)
  ['beden-takvim', 'daha', ac('/js/bedenEkran.js', 'm.bedenTakvimiAc()')],
  // Beden asistanı sohbeti: karşılama ve kartlı, eylemli iki cevap (yazma alanı + Gönder; akış bitene dek beklenir)
  ['beden-sohbet', 'daha', ac('/js/bedenEkran.js', `const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
    await m.bedenSohbetiAc(); await bekle(1800);
    for (const q of ["Zara'da bedenim ne?", 'peki pantolonda?', 'Mavi W kaç L kaç?']) { const g = document.querySelector('[data-mb-soru]'); g.value = q; g.dispatchEvent(new Event('input', { bubbles: true })); for (let i = 0; i < 20 && g.value; i++) { document.querySelector('[data-mb-gonder]').click(); await bekle(600); } await bekle(4500); }`)], // önceki cevap akarken gönder beklenir
  // Sıra 18 (Z6-F4): "Bu ürüne bak" 2 sayı (dolu, sonuçlu), metin yapıştır (tablo önizlemesi), kalıp kartı, kıyafet ekle
  ...[
    ['beden-urune-bak', `yaz('[data-ub-a]', '53'); yaz('[data-ub-b]', '72');`],
    ['beden-urune-bak-metin', `document.querySelector('[data-ub-sekme="metin"]').click(); await bekle(300);
      yaz('[data-ub-metin]', ['Beden Göğüs (cm) Boy (cm)', 'S 50 70', 'M 53 72', 'L 56 74', 'XL 59 76'].join(String.fromCharCode(10)));`],
    ['beden-urune-bak-kalip', `document.querySelector('[data-ub-tur="pantolon"]').click(); await bekle(300);
      yaz('[data-ub-a]', '57'); yaz('[data-ub-b]', '82'); yaz('[data-ub-paca]', '19'); await bekle(200); document.querySelector('[data-ub-kalip]').click();`],
  ].map(([ad, f]) => [ad, 'daha', ac('/js/bedenEkran.js', `const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
    const yaz = (sec, v) => { const e = document.querySelector(sec); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    await m.urunBakAc('ust'); await bekle(300); document.querySelector('[data-ub-ince]').click(); await bekle(700); ${f}`)]),
  ['beden-kiyafet-ekle', 'daha', ac('/js/bedenUrunEkran.js', "m.referansEkleAc({ grup: 'pantolon' })")],
  // Bedenim: tek menü, kadın profilinde ve türlerde aynı düzen
  ['bedenim', 'vucut', ac('/js/bedenEkran.js', 'await m.bedenimAc()')],
  ['bedenim-jean', 'vucut', ac('/js/bedenEkran.js', "await m.bedenimAc({ tur: 'jean' })")],
  ['beden-sekmesi', 'vucut', `document.querySelector('[data-olcum-bolum="beden"]')?.click()`],
  // Mezurasız "Bedenimi bul" (BEDEN_BUL.md): akışın altı adımı (üstte ve pantolonda giyilen, kalıp, karın, göğüs, sonuç)
  ...[1, 2, 3, 4, 5, 6].map((n) => [`beden-bul-${n}`, 'daha', ac('/js/bedenEkran.js', `await m.bedenimiBulAc(); await new Promise((r) => setTimeout(r, 400));
    for (let i = 1; i < ${n}; i++) { document.querySelector('.sayfa-arka:last-of-type [data-bb-ileri]')?.click(); await new Promise((r) => setTimeout(r, 200)); }`)]),
  ['tarif', 'ogunler', ac('/js/tarifEkran.js', 'm.tarifAc()')],
  ['haftalik-menu', 'daha', ac('/js/haftalikEkran.js', 'm.haftalikMenuAc()')],
  // Sıra 7: mutfak dersi kutusu tarif kartında (lahmacun) ve porsiyon alt sayfasında (kola)
  ['hazir-menuler', 'ogunler', ac('/js/menuEkran.js', "m.menuListesiAc((await import('/js/store.js')).anahtar())")],
  ['menu-sayfasi', 'ogunler', ac('/js/menuEkran.js', "m.menuDetayAc('vegan-ev', (await import('/js/store.js')).anahtar())")],
  ['beslenme-tercihi', 'ogunler', ac('/js/menuEkran.js', 'm.tercihSayfasiAc()')],
  ['tarifler', 'ogunler', ac('/js/haftalikEkran.js', 'm.kutuphaneAc()')],
  ['tarif-kart-ders', 'daha', ac('/js/haftalikEkran.js', "m.tarifDetayAc('lavas-lahmacun')")],
  ['porsiyon-ders', 'ogunler', ac('/js/yemekSec.js', "m.porsiyonAc(m.besinBul('kola'), { tarih: a, ogun: 'ogle' })")],
  ...['tansiyon', 'nabiz', 'uyku', 'tahlil', 'form'].map((t) => [t, 'vucut', ac('/js/saglikEkran.js', `m.saglikAc('${t}')`)]),
  ['adim', 'bugun', ac('/js/adimEkran.js', 'm.adimDetayAc(a)')],
  ['antrenman', 'vucut', ac('/js/antrenmanEkran.js', 'm.antrenmanAc(a)')],
  ['olcum-bel', 'vucut', ac('/js/olcumModu.js', "m.olcumAc('bel')")],
  ['olcum-kol', 'vucut', ac('/js/olcumModu.js', "m.olcumAc('kol')")],
  ['rapor', 'daha', ac('/js/raporEkran.js', 'm.raporAc()')],
  // "Bedenimi bul" kaydedilmiş: asistanda tahmini kartlar ve pantolon tablosu (bul ayarı yazılır: listenin sonuna yakın)
  ...['ust', 'pantolon'].map((tur) => [`beden-bul-tahmini-${tur}`, 'daha', ac('/js/bedenEkran.js', `st.store.guncelle((s) => { s.beden = { ...(s.beden || {}), bul: { karin: 'orta', gogus: 'bilmiyorum', kalca: 'bilmiyorum' } }; });
    m.bedenAsistaniAc({ tur: '${tur}' })`)]),
  // Denetim 8 K3 (C20): 4 haneli kalan. Program 10. gün (öğrenme haftası bitti), yalnız kahvaltı 411 kcal yazılmış:
  // "1.599 kcal | 411 yenen · 2.010 hedef". Durumu değiştirdiği için listenin sonunda (sonraki yerlere sızmaz).
  ...['ogunler', 'bugun'].map((r) => [`${r}-4-haneli-kalan`, r, ac('/js/store.js', `m.store.guncelle((s) => {
    s.program = { isaret: {}, kutlanan: {}, ...(s.program || {}), aktif: true, baslangic: m.gunEkle(a, -9) };
    const g = m.gun(a); g.ogun = { kahvalti: [{ id: 'k4', fid: null, ad: 'Kahvaltı', g: 0, por: 'hızlı', mik: 1, k: 411, p: 20, c: 40, f: 15, l: 2, s: 300 }], ogle: [], aksam: [], ara: [] }; g.tamam = false; })`)]),
];
const GENISLIK = HIZLI ? [[360, 780]] : [[360, 780], [390, 844], [412, 915]];
const PROFIL = HIZLI ? ['yeni'] : ['yeni', 'demo'];

const OLC = `return (() => {
  const W = innerWidth, sorun = [];
  const se = document.scrollingElement;
  if (se.scrollWidth > W + 1) sorun.push({ tur: 'sayfa-yatay', ayrinti: se.scrollWidth + ' > ' + W });
  const gor = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  const kirpan = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || s.overflow === 'hidden' || s.clipPath !== 'none') return a; } return null; };
  const ad = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') + ' "' + (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30) + '"';
  // Alt sayfa açıksa yalnız en üstteki sayfa denetlenir (arkadaki sekme görünmüyor)
  const kok = [...document.querySelectorAll('.sayfa')].filter(gor).at(-1) || document.body;
  const anlamli = (e) => (e.innerText || '').trim() || /^(BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO|svg|A)$/.test(e.tagName);
  // Ekran okuyucu metni (1 px kırpılmış) taşma sayılmaz
  const okuyucu = (e) => e.closest('.gizli-metin, .sr-only') || (e.getBoundingClientRect().width <= 1);
  for (const e of kok.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName !== 'svg') continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || !gor(e) || !anlamli(e) || okuyucu(e)) continue;
    // 2. ekrandan taşan öğe (kırpan ya da kaydıran atası yoksa)
    if ((r.right > W + 1 || r.left < -1) && !kirpan(e) && getComputedStyle(e).position !== 'fixed') sorun.push({ tur: 'ekran-disi', ayrinti: ad(e) + ' ' + Math.round(r.left) + '–' + Math.round(r.right) });
    // 2b. kırpan atanın dışında kalan yazı (kaydırılabilir ata değilse)
    const k = kirpan(e);
    if (k && e.childElementCount === 0 && (e.innerText || '').trim()) {
      const ks = getComputedStyle(k), kr = k.getBoundingClientRect();
      const kayar = /auto|scroll/.test(ks.overflowX);
      if (!kayar && (r.right > kr.right + 1 || r.left < kr.left - 1) && kr.width > 40) sorun.push({ tur: 'kirpilan', ayrinti: ad(e) + ' kutu ' + Math.round(kr.left) + '–' + Math.round(kr.right) + ', yazı ' + Math.round(r.left) + '–' + Math.round(r.right) });
    }
    // 6. karttan taşan yazı (Denetim 8 K3 / C20): öğenin kendi yazısı (doğrudan metin düğümleri) kartın iç kenarını
    // (dolgu hariç) aşıyor; arada kaydıran ya da kırpan ata yoksa. Ekran içinde kalan taşmalar 2. denetime görünmez.
    const metinler = [...e.childNodes].filter((d) => d.nodeType === 3 && d.textContent.trim());
    const kart = metinler.length ? e.closest('.kart, .kutu') : null;
    if (kart && kok.contains(kart) && (!k || !kart.contains(k) || k === kart)) {
      const kr = kart.getBoundingClientRect(), ks = getComputedStyle(kart);
      const ic = [kr.left + parseFloat(ks.paddingLeft) - 2, kr.right - parseFloat(ks.paddingRight) + 2];
      for (const d of metinler) {
        const rg = document.createRange(); rg.selectNodeContents(d); const tr = rg.getBoundingClientRect();
        if (tr.width && (tr.right > ic[1] || tr.left < ic[0])) { sorun.push({ tur: 'karttan-tasan', ayrinti: ad(e) + ' iç ' + Math.round(ic[0]) + '–' + Math.round(ic[1]) + ', yazı ' + Math.round(tr.left) + '–' + Math.round(tr.right) }); break; }
      }
    }
    // 4. büzüşen grafik (koordinatör denetimi 6): görünür grafik ya da halka SVG'si 20 px'ten küçük olamaz
    if (e.tagName === 'svg' && (e.classList.contains('kutu-halka') || e.classList.contains('g-svg')) && (r.width < 20 || r.height < 20))
      sorun.push({ tur: 'kucuk-grafik', ayrinti: ad(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height) });
    // 3. kesilen metin
    const s = getComputedStyle(e);
    if (e.childElementCount === 0 && (e.innerText || '').trim() && (s.overflow === 'hidden' || s.overflowX === 'hidden') && e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== 'ellipsis' && s.whiteSpace === 'nowrap')
      sorun.push({ tur: 'kesik-metin', ayrinti: ad(e) });
    // 5. kenarda kesik çip (Denetim 8 / A7): taşan yatay çip satırında kenar soluklaştırma maskesi şart
    const mk = s.maskImage || s.webkitMaskImage || 'none';
    // Satır = yatay dizilen çocuklar (flex satırı ya da sütun akışlı ızgara); çocuk türüne bakılmaz (K3)
    const satirDizim = /flex/.test(s.display) ? !/column/.test(s.flexDirection) : /grid/.test(s.display) && /column/.test(s.gridAutoFlow);
    if (/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.children.length > 1 && satirDizim && mk === 'none')
      sorun.push({ tur: 'kesik-cip', ayrinti: ad(e) });
  }
  return sorun;
})()`;

// Yalnız doğrudan çalıştırılınca koşar; YERLER başka araçlarca da kullanılır (tools/ust-uste.mjs)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
const t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 });
const { js, git, boyut, kapat } = t;
const sonuc = [];
let n = 0;
for (const profil of PROFIL) for (const [g, y] of GENISLIK) {
  await boyut(g, y, 1, true);
  await git('/?hazirla#/daha'); await bekle(400);
  await profilYukle(js, profil);
  for (const [ad, rota, hazirla] of YERLER) {
    await git(`/?c=${++n}#/${rota}`); await bekle(600);
    if (hazirla) { try { await js(hazirla); } catch (e) { sonuc.push({ yer: ad, profil, g, tur: 'acilmadi', ayrinti: String(e.message).slice(0, 80) }); continue; } await bekle(700); }
    for (const s of await js(OLC)) sonuc.push({ yer: ad, profil, g, ...s });
  }
}
// Aynı sorunu genişlikler arasında birleştir
const anahtar = (s) => `${s.yer} | ${s.tur} | ${s.ayrinti.replace(/\d+–\d+|\d+ > \d+/g, '…')}`;
const grup = new Map();
for (const s of sonuc) { const k = anahtar(s); if (!grup.has(k)) grup.set(k, { ...s, yerler: [] }); grup.get(k).yerler.push(`${s.profil}/${s.g}`); }
if (grup.size) {
  console.log(`Taşma: ${grup.size} sorun`);
  for (const [, s] of grup) console.log(`  ✗ ${s.yer} [${s.tur}] ${s.ayrinti}  (${[...new Set(s.yerler)].join(', ')})`);
} else console.log(`Taşma yok (${YERLER.length} yer × ${GENISLIK.length} genişlik × ${PROFIL.length} profil)`);
if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 5).join(' | '));
await kapat();
process.exit(grup.size ? 1 : 0);
}
