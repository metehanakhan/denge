#!/usr/bin/env node
// K8 metin bütçesi (ANA_PLAN §0.3, İnceleme 3 madde 4): beş sekmede (İlerleme'nin dört alt sekmesi ayrı) görünür kelime,
// kart başına ikincil satır ve ipucu sayısı.
//   node tools/kelime-butcesi.mjs --sekme ilerleme-ozet   → yalnız İlerleme Özet sekmesi
//   node tools/kelime-butcesi.mjs                     → demo, yeni, yolculuk-15 (ve tarti-30 Bugün), 360 / 390 / 412 px, saat 08, 13 ve 20
//   node tools/kelime-butcesi.mjs --profil demo --genislik 390 --ayrinti   → kart kart metin dökümü
//   node tools/kelime-butcesi.mjs --saat 8           → yalnız sabah 08:00 (virgülle birden çok: --saat 8,13,20)
// Saat: ekranlar günün saatine göre değişir (sabah kahvaltı kartı, akşam öğün önerisi). Sayfa açılmadan önce sayfanın
// Date'i o saate sabitlenir (Page.addScriptToEvaluateOnNewDocument ile sayfa içi sahte Date: tarih bugün kalır, saat
// verilen saatten akar). Saat dilimi ve sistem saati değişmez.
// Ölçüm:
//   - Görünür kelime: sayfanın tamamı (kaydırılan kısım dahil), sabit alt ve yan menü hariç. Gizli (display:none, hidden,
//     görünmez, ekran okuyucuya özel 1 px) metin sayılmaz. Kelime: [\p{L}\p{N}][\p{L}\p{N}'’.,%-]*
//   - İkincil satır: kart içindeki açıklama satırı (.ikincil, .kucuk, small, .g-dipnot, .kk-not, .kutu-not, .g-aciklama)
//     ya da kartın ana metninden sonraki ek paragraf; ≥ 25 karakterlik metin blokları. Kart başına en çok 1, ≤ 60 karakter.
//   - İpucu: [data-ipucu] öğeleri ve tanıtım balonu (.tur-balon); ekran başına en çok 1 (yeni profilde de).
// Bütçe aşılırsa çıkış kodu 1; aşımlar listelenir. Duman testi bu dosyanın olcKelime() işlevini kullanabilir.
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

// Z2 (ANA_PLAN §3.1): İlerleme dört sekmeye bölündü; her sekme ayrı ölçülür, sekme başına ≤ 220 kelime.
// "ilerleme-<sekme>" adı #/ilerleme?sekme=<sekme> rotasıyla açılır (sekmeRotasi).
export const ILERLEME_SEKMELERI = ['ozet', 'kilo', 'beslenme', 'vucut'];
// Metin standardı (18 Aralık, kullanıcı: "çok yazı gözümü yoruyor"): sınırlar ölçülen en yüksek sayının hemen üstüne çekildi.
// Eski sınırlar: Bugün 120, Öğünler 200, İlerleme sekmeleri ve Ölçüm ve Daha 220. Ölçüm 390 px, saat 08/13/20, demo, yeni,
// yolculuk-15, tarti-30 (en yüksek: Bugün 116, Öğünler 179, Özet 88, Kilo 92, Beslenme 144, İlerleme-Vücut 115, Ölçüm 86,
// Daha 175). Yeni metin eklerken bu sınırlar gevşetilmez; açıklama "Nasıl?" ya da Mebran'a sor arkasına gider.
export const BUTCE = { bugun: 118, ogunler: 182, 'ilerleme-ozet': 90, 'ilerleme-kilo': 94, 'ilerleme-beslenme': 146, 'ilerleme-vucut': 118, vucut: 88, daha: 178 };
// 23 Aralık 2026: kullanıcı Bugün'e adı ve bilgisi olan Türkiye turu, Bahçem ve ayın hikâyesi alanlarını istedi. Alanların
// kendi küçük bütçesi var (üç ad ve üç kısa bilgi); Bugün'ün geri kalanının sınırı (118) değişmedi, alanlar ona sayılmaz.
export const KESIF_BUTCE = 12;
// 24 Aralık: Bugün'deki Sağlık kısayolu da (kullanıcı istedi) kendi küçük bütçesiyle ayrı sayılır (ad, uyku ve nabız değeri).
export const KISAYOL_BUTCE = 9;
// 24 Aralık: Ölçüm'de kapalı duran ölçüler ve vücut kompozisyonu ayrıntıları kullanıcının isteğiyle görselli kutularda açık durur. Kutuların
// kendi bütçesi var (ölçü başına ad, sayı ve fark); ekranın geri kalanının sınırı (88) değişmedi.
export const OLCU_BUTCE = 40;
export const SEKMELER = Object.keys(BUTCE);
export const sekmeRotasi = (sekme) => (sekme.startsWith('ilerleme-') ? `ilerleme?sekme=${sekme.slice(9)}` : sekme);
export const IKINCIL_SINIR = { satir: 1, karakter: 60 };
export const SAATLER = [8, 13, 20];
// Kelime bütçesinin denetlendiği profiller. demo: beş sekme. yolculuk-15 (Sıra 6b, K8 kararı): 30 günlük planın 15. günündeki
// dolu kullanıcı; Bugün'de görev, "Bugünün planı" satırı ve plan kartları birlikte göründüğü için Bugün ≤ 120 burada da.
// tarti-30 (Sıra 16, 6b raporu): programın 30. günü; yedek, haftalık kontrol, ilk ay ve program bitişi kartları aynı gün
// çıkar, Bugün yalnız birini kısa hâlde gösterir (koc.js kocSirasiSec). Bu profil yalnız bütçeli sekmelerinde ölçülür.
export const BUTCE_PROFILLERI = { demo: SEKMELER, 'yolculuk-15': ['bugun'], 'tarti-30': ['bugun'] };
const TUM_SEKME_PROFILLERI = ['demo', 'yeni', 'yolculuk-15'];

// Gün, araç başlarken bir kez alınır: koşu gece yarısını geçerse profil bir gün, ölçüm ertesi gün olmasın (22 Aralık bulutta oldu).
const BUGUN = (() => { const d = new Date(); return [d.getFullYear(), d.getMonth(), d.getDate()]; })();
// Sayfa içi sahte Date: bugünün tarihinde, verilen saatten başlayıp gerçek zamanla akar (new Date(), Date.now()).
// Argümanlı new Date(...) ve Date.UTC / Date.parse değişmez.
export const saatBetigi = (saat) => `(() => {
  const Gercek = Date, h = new Gercek(${BUGUN.join(', ')}, ${Number(saat)});
  const fark = h.getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;
// Tarayıcının sonraki sayfa açılışlarında saati sabitler; dönen işlev betiği kaldırır.
export async function saatSabitle(t, saat) {
  const { identifier } = await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: saatBetigi(saat) });
  return () => t.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}
const saatYaz = (h) => String(h).padStart(2, '0') + ':00';

// Sayfada çalışır (Function.toString ile js() içine verilir; kaçış gerekmez).
export function sayfaOlcumu() {
  const KELIME = /[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu;
  const DISARI = '.alt-menu, .yan-menu, script, style, noscript, template, .tur-kok, .sayfa-arka, .hk-kok';
  const gorunur = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const st = getComputedStyle(e);
      if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity < 0.05) return false;
      // Kapalı <details>: yalnız kendi <summary>'si görünür (içerik content-visibility ile gizli, ama ölçü verir)
      if (e.tagName === 'DETAILS' && !e.open && e !== el) {
        const ozet = el.closest('summary');
        if (!ozet || ozet.parentElement !== e) return false;
      }
    }
    return true;
  };
  // Yatay kaydırılan şeritler (gün şeridi, çip sırası) ve taşanı kırpan kutular: kutunun dışında kalan metin görünmez sayılır.
  // Sayfanın kendisi dikey kaydırıldığı için pencere sınırı kullanılmaz (kaydırılan kısım dahil).
  const kirpanlar = (el) => {
    const l = [];
    for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      const st = getComputedStyle(e);
      if (st.overflowX !== 'visible' || st.overflowY !== 'visible') l.push(e.getBoundingClientRect());
    }
    return l;
  };
  const metinGorunur = (dugum) => {
    const r = document.createRange();
    r.selectNodeContents(dugum);
    const kutular = kirpanlar(dugum);
    return [...r.getClientRects()].some((x) => x.width > 1 && x.height > 1
      && kutular.every((k) => x.right > k.left + 1 && x.left < k.right - 1 && x.bottom > k.top + 1 && x.top < k.bottom - 1));
  };
  // 1) Görünür kelimeler
  const yuru = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let kelime = 0, svgKelime = 0, kesif = 0, kisayol = 0, olcu = 0;
  const gorunenMetin = new Set();
  for (let d = yuru.nextNode(); d; d = yuru.nextNode()) {
    const t = d.nodeValue;
    if (!t || !t.trim()) continue;
    const ana = d.parentElement;
    if (!ana || ana.closest(DISARI)) continue;
    if (!metinGorunur(d) || !gorunur(ana)) continue;
    const n = (t.match(KELIME) || []).length;
    if (ana.closest('.kesif')) kesif += n; else if (ana.closest('.sp-kisa')) kisayol += n; else if (ana.closest('.olcu-kutu, .vk-kutu')) olcu += n; else kelime += n;
    if (ana.closest('svg')) svgKelime += n;
    gorunenMetin.add(d);
  }
  // 2) Kartlar ve ikincil satırlar
  const KART = '#icerik .kart, #icerik .kutu, #icerik .koc-kart, #icerik .bolum, #icerik section';
  const IKINCIL = '.ikincil, .kucuk, small, .g-dipnot, .kk-not, .kutu-not, .g-aciklama, .ogrenme-not, .tuz-not, .ipucu-satir';
  const HARIC = 'button, a, .liste-ogesi, .secenek, .lejant, .g-lejant, .cip, .rozet, label, svg, .kart-bas, .g-bas, .kk-bas, .pk-bas, .kutu-bas, h1, h2, h3, .dugme';
  const yaziOf = (el) => el.innerText.replace(/\s+/g, ' ').trim();
  const kartlar = [];
  const enIcKart = (el) => el.closest(KART);
  for (const kart of document.querySelectorAll(KART)) {
    if (!gorunur(kart) || kart.getBoundingClientRect().height < 2) continue;
    if (kart.parentElement?.closest(KART) && !kart.matches('.koc-kart, .kart')) continue; // iç bölümler üst karta sayılır
    const baslik = yaziOf(kart.querySelector('h2, h3, .kutu-bas, .g-ad') || kart).slice(0, 40);
    // Bloklar: kartın (iç kartlar hariç) metin blokları
    const bloklar = [...kart.querySelectorAll('p, small, div, span')].filter((el) => {
      if (enIcKart(el) !== kart) return false;
      if (el.closest(HARIC)) return false;
      if (!gorunur(el)) return false;
      const st = getComputedStyle(el);
      if (st.display.startsWith('inline') && el.tagName !== 'SMALL' && !el.matches('.g-dipnot')) return false;
      // Yaprak metin bloğu: içinde başka blok yok
      if ([...el.children].some((c) => !getComputedStyle(c).display.startsWith('inline') && !c.matches('br'))) return false;
      return yaziOf(el).length >= 25;
    });
    const ikincil = bloklar.filter((el, i) => el.matches(IKINCIL) || el.closest(IKINCIL) || (el.tagName === 'P' && bloklar.slice(0, i).some((o) => o.tagName === 'P')));
    kartlar.push({ baslik, ikincil: ikincil.map((el) => yaziOf(el)), bloklar: bloklar.map((el) => yaziOf(el)) });
  }
  // 3) İpuçları
  const ipucu = [...document.querySelectorAll('[data-ipucu], .tur-balon')].filter((el) => gorunur(el) && el.getBoundingClientRect().height > 1).map((el) => el.dataset.ipucu || 'tur');
  return { kelime, svgKelime, kesif, kisayol, olcu, kartlar, ipucu, yukseklik: document.documentElement.scrollHeight };
}

export async function sekmeOlc(t, sekme) {
  await t.git(`/?k=${Date.now()}#/${sekmeRotasi(sekme)}`); await bekle(900);
  // Açık hikâye ya da pencere kalmasın (rozet kutlaması, tanıtım)
  await t.js(`document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`);
  await bekle(300);
  return t.js(`return (${sayfaOlcumu.toString()})()`);
}

export function denetle(sonuc, { profil, genislik, sekme, saat }) {
  const asim = [];
  const yer = `${saat != null ? saatYaz(saat) + ' ' : ''}${profil} ${genislik} px ${sekme}`;
  if (BUTCE_PROFILLERI[profil]?.includes(sekme) && sonuc.kelime > BUTCE[sekme]) asim.push(`${yer}: ${sonuc.kelime} kelime > ${BUTCE[sekme]} kelime`);
  if (sonuc.olcu > OLCU_BUTCE) asim.push(`${yer}: ölçü kutuları ${sonuc.olcu} kelime > ${OLCU_BUTCE} kelime`);
  if (sonuc.kisayol > KISAYOL_BUTCE) asim.push(`${yer}: Sağlık kısayolu ${sonuc.kisayol} kelime > ${KISAYOL_BUTCE} kelime`);
  if (sonuc.kesif > KESIF_BUTCE) asim.push(`${yer}: keşfet alanları ${sonuc.kesif} kelime > ${KESIF_BUTCE} kelime`);
  for (const k of sonuc.kartlar) {
    if (k.ikincil.length > IKINCIL_SINIR.satir) asim.push(`${yer}: "${k.baslik}" kartında ${k.ikincil.length} ikincil satır: ${k.ikincil.map((x) => `"${x.slice(0, 50)}"`).join(', ')}`);
    for (const x of k.ikincil) if (x.length > IKINCIL_SINIR.karakter) asim.push(`${yer}: "${k.baslik}" ikincil satır ${x.length} karakter > ${IKINCIL_SINIR.karakter}: "${x.slice(0, 70)}…"`);
  }
  if (sonuc.ipucu.length > 1) asim.push(`${yer}: ${sonuc.ipucu.length} ipucu (${sonuc.ipucu.join(', ')}) > 1`);
  return asim;
}

// ---------- Komut satırı ----------
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/').replace(/^\//, '')}`) {
  const argv = process.argv.slice(2);
  const bayrak = (ad) => { const i = argv.indexOf('--' + ad); return i < 0 ? null : argv[i + 1]; };
  const AYRINTI = argv.includes('--ayrinti');
  const PROFIL = bayrak('profil') ? [bayrak('profil')] : [...new Set([...TUM_SEKME_PROFILLERI, ...Object.keys(BUTCE_PROFILLERI)])];
  const GENISLIK = bayrak('genislik') ? [Number(bayrak('genislik'))] : [360, 390, 412];
  const SEKME = bayrak('sekme') ? [bayrak('sekme')] : SEKMELER;
  const SAAT = bayrak('saat') ? bayrak('saat').split(',').map(Number).filter((h) => h >= 0 && h <= 23) : SAATLER;
  const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 });
  const tablo = {};
  const asimlar = [];
  try {
    // Profil en dışta: demo, yeni profilden kalan tarayıcı durumundan (IndexedDB) etkilenmesin (eski sıra korunur)
    for (const profil of PROFIL) for (const saat of SAAT) {
      const kaldir = await saatSabitle(t, saat);
      for (const g of GENISLIK) {
        await t.boyut(g, 800, 1, true);
        await t.git('/?hazirla#/daha'); await bekle(400);
        await profilYukle(t.js, profil);
        const sekmeler = bayrak('sekme') || TUM_SEKME_PROFILLERI.includes(profil) ? SEKME : SEKME.filter((x) => BUTCE_PROFILLERI[profil]?.includes(x));
        for (const sekme of sekmeler) {
          let r = await sekmeOlc(t, sekme);
          // Aşım varsa ekran oturduktan sonra bir kez daha ölçülür: gelip geçen bildirim ya da yükleme yazısı ekranın sözü değil
          if (denetle(r, { profil, genislik: g, sekme, saat }).length) { await bekle(4000); r = await t.js(`return (${sayfaOlcumu.toString()})()`); }
          (tablo[`${saatYaz(saat)} ${profil} ${g} px`] ??= {})[sekme] = `${r.kelime}${r.ipucu.length ? ` (${r.ipucu.length} ipucu)` : ''}`;
          asimlar.push(...denetle(r, { profil, genislik: g, sekme, saat }));
          if (AYRINTI) {
            console.log(`\n== ${saatYaz(saat)} ${profil} ${g} px ${sekme}: ${r.kelime} kelime (svg ${r.svgKelime}), ipucu: ${r.ipucu.join(', ') || 'yok'}`);
            for (const k of r.kartlar) {
              console.log(`  [${k.baslik}] ikincil ${k.ikincil.length}`);
              for (const b of k.bloklar) console.log(`     ${k.ikincil.includes(b) ? '*' : '-'} (${b.length}) ${b.slice(0, 140)}`);
            }
          }
        }
      }
      await kaldir();
    }
  } finally { await t.kapat(); }
  console.log('\nGörünür kelime (bütçe: ' + SEKMELER.map((s) => `${s} ${BUTCE[s]}`).join(', ') + ')');
  console.table(tablo);
  if (t.hatalar.length) console.log('Konsol hatası: ' + [...new Set(t.hatalar)].slice(0, 5).join(' | '));
  if (asimlar.length) { console.log(`\n${asimlar.length} aşım:\n  ` + asimlar.join('\n  ')); process.exit(1); }
  console.log('\nBütçe tamam: kelime, ikincil satır ve ipucu sınırları aşılmadı.');
}
