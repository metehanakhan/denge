// Öğünler: günün kayıtları, öğün bütçeleri, haftalık bütçe, hazır menüler ve kalan kaloriye göre öneriler.
import { simgeKutusu, simgeGlif } from '../simgeler.js';
import { store, anahtar, OGUNLER, gunOku, gunEkle, gun, uid, ramazanMi, kalemleriCikar, ogunBelirtme } from '../store.js';
import { sodyumHedefi, plan, gunToplam, ogunToplam, gunHedefi, ogunButceleri, haftalikButce } from '../calc.js';
import { disaridaGunu } from '../calc.js'; // Y6: dışarıda yemek günü (akşam payı, protein ağırlıklı öneri, ertesi gün dili)
import { yemekOnerileri } from '../oneri.js';
import { menuListesi } from '../menuler.js';
import { yemekGorseli, kalemGorseli, tarifGorseli, gorselParcalari } from '../yemekGorsel.js';
import { ortak } from '../ortak.js';
import { ikon, esc, sayi, ondalik, mezura, tarihYaz, sayfaAc, bildir, titret, takvimAc, GUN_KISA, azHareket, renkStili, veriKutu } from '../ui.js';
import { yemekEkleAc, porsiyonAc, besinBul, ogunTahmin, hizliEkleAc, katIkonu } from '../yemekSec.js';
import { ogunKopyala } from '../sayfalar.js';
import { yazilanOgunSayisi, gostergeHedefi, sadeceKayit, soluHedefYazisi } from '../program.js';
import { ipucuSec, ipucuKapat, makroEtiket } from '../tur.js';
import { FOODS } from '../foods.js';
import { sorDugmesi, adEki } from '../mebranGiris.js'; // 118/tema: asistana bağlama uygun giriş
import { nedenBlok, kocTiklama, kocGirdi, kocDegisim } from '../kocEkran.js';
import { ogunTakasi, takasMetni, takasUygula, takasGec, haftalikTakas } from '../takas.js';
import { tabakSatiri } from '../beslenmeKalite.js'; // Diyetisyen denetimi: tabak modeli geri bildirimi
import { planSlotu, planiKaydet, slotOzet, slotKcal, haftalikMenuAc, kutuphaneAc } from '../haftalikEkran.js';
import { sablonlar, sablonKaydet, sablonSil, kalemleriEkle, sonOgunler, ozetle, toplam as kalemToplam, VARSAYILAN_AD, sablonAdayi, kisaOzet } from '../store.js';

let oneriOgun = null;
let oneriAcik = false; // K8: öneriler kapalı ayrıntı kartı; açılınca oturum boyunca açık
// K8: hazır seçeneklerde kısa özet (store.kisaOzet: ilk yemek ve "+N")

// Hazır menü ve öneri fotoğrafları: yemek setinin küçük kopyası (img/yemek/k, saydam), temanın foto zemininde.
// Görseller süs (aria-hidden); yemeğin adı hemen yanında yazılı.
const fotoK = (fid) => yemekGorseli(fid)?.kucuk || null;
export const fotoImg = (u) => `<img src="${u}" alt="" width="400" height="400" loading="lazy" decoding="async">`;
export const kucukFoto = (fid) => { const u = fotoK(fid); return `<span class="kf${u ? '' : ' bos'}" aria-hidden="true">${u ? fotoImg(u) : ''}</span>`; };
// 119/ogunler: öğün satırının küçük görseli. Fotoğraf varsa o (temsilî kurala göre yemekGorsel.js), yoksa yemeğin
// kategorisine uygun sade simge (hızlı kalori: alev). Süs: aria-hidden, ad hemen yanında.
const satirFoto = (x) => {
  const u = x.fid ? fotoK(x.fid) : x.tarifK ? tarifGorseli(x.tarifK)?.kucuk : null;
  if (u) return `<span class="kf" aria-hidden="true">${fotoImg(u)}</span>`;
  return `<span class="kf ikonlu" aria-hidden="true">${ikon(x.por === 'hızlı' ? 'alev' : katIkonu(besinBul(x.fid)?.kat), 'k')}</span>`;
};

// 119/ogunler mikro animasyonlar: ekleme ve silmeden sonra sayılar eski değerden yeni değere sayar, yeni satırlar süzülerek
// girer, çubuklar eski genişlikten ilerler. Yalnız aynı gün yeniden çizildiğinde; hareket azaltmada hiçbiri yok.
const onceki = { tarih: null, sayac: new Map(), idler: null, cubuk: new Map() };
function canlandirOgunler(kok, tarih) {
  if (typeof kok.querySelectorAll !== 'function') return; // testlerin sahte kökü
  const ayni = onceki.tarih === tarih && onceki.idler;
  const sayaclar = [...kok.querySelectorAll('[data-sayac]')];
  const cubuklar = [...kok.querySelectorAll('.ogun-ozet .cg-dolu')]; // sıra: günlük, protein, karbonhidrat, yağ, hafta
  const satirlar = [...kok.querySelectorAll('[data-kayit]')];
  if (ayni && !azHareket()) {
    for (const s of satirlar) if (!onceki.idler.has(s.dataset.kayit)) s.classList.add('giris');
    const sayilar = sayaclar.map((el) => ({ el, a: onceki.sayac.get(el.dataset.sayac), b: Number(el.dataset.deger) })).filter((x) => x.a != null && x.a !== x.b);
    // 1202: sayı metin düğümünün içinde değişir (textContent düğümü yeniden kurar ve her karede yüzlerce öğenin stilini
    // yeniden hesaplatıyordu: :has() ve sıra seçicileri çocuk değişimine bakar)
    for (const x of sayilar) { x.el.closest('.ok-top, .oo-sayi')?.classList.add('degisti'); x.d = x.el.firstChild; x.d.data = sayi(x.a); }
    if (sayilar.length) {
      const t0 = performance.now(), sure = 560;
      const adim = (t) => {
        const o = Math.min(1, (t - t0) / sure), e = 1 - (1 - o) ** 3;
        for (const x of sayilar) if (x.el.isConnected) { const y = sayi(Math.round(x.a + (x.b - x.a) * e)); if (x.d.data !== y) x.d.data = y; }
        if (o < 1) requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    }
    const eski = cubuklar.map((c, i) => ({ c, w: onceki.cubuk.get(i) })).filter((x) => x.w != null && x.w !== x.c.style.width);
    for (const x of eski) { x.yeni = x.c.style.width; x.c.style.transition = 'none'; x.c.style.width = x.w; }
    if (eski.length) {
      void kok.offsetWidth;
      requestAnimationFrame(() => { for (const x of eski) { x.c.style.transition = 'width 560ms cubic-bezier(.2, .8, .2, 1)'; x.c.style.width = x.yeni; } });
    }
  }
  onceki.tarih = tarih;
  onceki.idler = new Set(satirlar.map((s) => s.dataset.kayit));
  onceki.sayac = new Map(sayaclar.map((el) => [el.dataset.sayac, Number(el.dataset.deger)]));
  onceki.cubuk = new Map(cubuklar.map((c, i) => [i, c.style.width]));
}
// Öğünün yüzü: en yüksek kalorili fotoğraflı kalem
const ogunFotosu = (liste) => [...liste].sort((a, b) => b.k - a.k).map((x) => (x.fid ? fotoK(x.fid) : x.tarifK ? tarifGorseli(x.tarifK)?.kucuk : null)).find(Boolean) || null;
// Öğünün günün saatini söyleyen simgesi: doğan güneş, tepedeki güneş, ay, elma (renk karttan)
const ISIN = (n, r1, r2, bas, y) => Array.from({ length: n }, (_, i) => { const a = bas + i * (y / Math.max(1, n - (y === 360 ? 0 : 1))), k = (Math.PI * a) / 180; return `M${(12 + r1 * Math.cos(k)).toFixed(1)} ${(12 + r1 * Math.sin(k)).toFixed(1)}L${(12 + r2 * Math.cos(k)).toFixed(1)} ${(12 + r2 * Math.sin(k)).toFixed(1)}`; }).join('');
const svgSimge = (ic) => `<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>`;
const OGUN_SIMGE = {
  kahvalti: svgSimge(`<g transform="translate(0 4)"><path d="M6.6 12a5.4 5.4 0 0 1 10.8 0z"/><path fill="none" d="${ISIN(5, 8.4, 10.4, 180, 180)}M2.5 16h19"/></g>`),
  ogle: svgSimge(`<circle cx="12" cy="12" r="4.6"/><path fill="none" d="${ISIN(8, 8.2, 10.4, 0, 360)}"/>`),
  aksam: svgSimge('<path d="M20 14.2A8.4 8.4 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2z"/>'),
  ara: svgSimge('<path d="M12 8c-1.6-1.2-3.2-1.5-4.8-.8C4.600 8.300 3.900 11.500 4.900 14.900 5.900 18.200 8 20.800 10 20.700c.8 0 1.200-.4 2-.4s1.200.4 2 .4c2 .1 4.100-2.500 5.100-5.800 1-3.400.3-6.600-2.300-7.700-1.600-.7-3.200-.4-4.800.8z"/><path fill="none" d="M12 7.500c0-2.200.8-3.800 2.600-4.700"/>'),
};
// Canlanan sayı: data-sayac anahtarı ve gerçek değer (ekran okuyucu ve sayaç son değeri bilir)
const sayac = (id, v) => `<span data-sayac="${id}" data-deger="${Math.round(v || 0)}">${sayi(v)}</span>`;
// Öğünün ana tabağı: tabakta servis edilen (ürün olmayan) en yüksek kalorili kalem; yoksa listedeki ilk fotoğraflı kalem
// (menü yazarı öğünü ana yiyecekle başlatır: yumurta, menemen, omlet).
const tabakAdaylari = (liste = []) => {
  const f = liste.filter((x) => kalemGorseli(x.besin));
  const t = f.filter((x) => x.besin.tarif || x.besin.kat === 'Et, Tavuk & Balık' || !yemekGorseli(x.besin.id).urun).sort((a, b) => b.k - a.k);
  return [...t, ...f.filter((x) => !t.includes(x))];
};
export const anaTabak = (liste) => tabakAdaylari(liste)[0] || null;
const ANA_OGUNLER = ['kahvalti', 'ogle', 'aksam'];
// Günün üç tabağı birbirinden ayırt edilsin: her öğünün ana tabağı; görselde aynı yiyecek yinelenirse o öğünün sıradaki kalemi
const benzer = (a, b) => {
  const x = gorselParcalari(a.besin), y = gorselParcalari(b.besin);
  return x[0] === y[0] ? 9 : x.includes(y[0]) || y.includes(x[0]) ? 4 : x.some((n) => y.includes(n)) ? 1 : 0;
};
export function gunTabaklari(o) {
  const [A, B, C] = ANA_OGUNLER.map((id) => { const a = tabakAdaylari(o.ogunler[id]?.liste).slice(0, 4); return a.length ? a : [null]; });
  const fark = (a, b) => (a && b ? benzer(a, b) : 0);
  let iyi = null, en = Infinity;
  A.forEach((a, i) => B.forEach((b, j) => C.forEach((c, n) => {
    const puan = (i + j + n) * 5 + fark(a, b) + fark(a, c) + fark(b, c);
    if (puan < en) { en = puan; iyi = [a, b, c]; }
  })));
  return iyi;
}
const tabakAdi = (x) => x.ad.replace(/ \(.*\)$/, '');
// Üç sütun: tabağın fotoğrafı, altında öğünü ve o fotoğraftaki yemeğin adı
export const gunSahnesi = (o) => `<span class="gun-sahne">${gunTabaklari(o).map((x, i) => (x ? `<span class="gs-tabak">${fotoImg(kalemGorseli(x.besin))}<span class="gs-ogun">${OGUNLER.find((y) => y.id === ANA_OGUNLER[i]).ad}</span><span class="gs-ad">${esc(tabakAdi(x))}</span></span>` : '')).join('')}</span>`;
// Tanıtım kartında ilk menünün üç ana tabağı (ölçeklemeden; ana tabak seçimi yalnız sıra ve tabak türüne bakar)
const tanitimTabaklari = () => {
  const m = menuListesi({ tarih: ortak.gun })[0] || menuListesi({ tarih: ortak.gun, tercih: { diyet: null, kacin: [] } })[0];
  return `<div class="mk-sahne mt-sahne">${tabakDizisi({ ogunler: Object.fromEntries(ANA_OGUNLER.map((id) => [id, { liste: (m.ogunler[id] || []).map(([f]) => ({ besin: f.startsWith('t:') ? { id: f, tarif: f.slice(2) } : { id: f }, k: 0 })) }])) })}</div>`;
};
export const tabakDizisi = (o) => `<span class="mk-tabaklar" aria-hidden="true">${gunTabaklari(o).map((x) => (x ? fotoImg(kalemGorseli(x.besin)) : '')).join('')}</span>`;

// Denetim 8 / C15, C18: öğün adının yönelme ("Kahvaltıya ekle") ve şablon satırı ("Öğle menünü şablon yap") biçimleri
const OGUN_YONELME = { Kahvaltı: 'Kahvaltıya', Sahur: 'Sahura', Öğle: 'Öğle yemeğine', Akşam: 'Akşam yemeğine', İftar: 'İftara', 'Ara öğün': 'Ara öğüne' };
export const ekleYazisi = (ad) => `${OGUN_YONELME[ad] || ad} ekle`;
export const sablonYazisi = (ad) => `${ad} menünü şablon yap`;
// Y6 ertesi gün (ANA_PLAN §3.2): telafi kısıtlaması yok, haftalık bütçe dili (haftalık bütçe satırının altında)
export const ERTESI_GUN = 'Dünkü akşam haftanın içinde; bugün normal planın, telafi yok.';

// "1 kase" × 1,5 → "1,5 kase"
export function porYaz(mik, por) {
  const m = /^1\s+(.+)$/.exec(por || '');
  return m ? `${ondalik(mik)} ${esc(m[1])}` : `${ondalik(mik)} × ${esc(por)}`;
}

// Y-16: öneri kutusu (yatay şeritte): fotoğraf, ad, kcal, protein, "Ekle". Bütün kutu tek düğme: porsiyon sayfasını açar.
export const oneriKutusu = (a) => `<button class="on-kutu" data-oneri="${a.b.id}" aria-label="${esc(a.b.ad)}, ${esc(a.porAd)}, ${sayi(a.kcal)} kcal, ${a.protein} g protein. Ekle">
  ${satirFoto({ fid: a.b.id })}<b>${esc(a.b.ad)}</b><span class="on-kcal">${sayi(a.kcal)}<span class="birim">kcal</span></span><span class="on-protein">${a.protein} g protein</span>
  <span class="on-ekle">${ikon('arti', 'k')}Ekle</span></button>`;

// 1202: yalnız değişen bölüm yeniden yazılır. Yemek ekleyince bütün ekran baştan kuruluyordu (menü tanıtımı, değişmeyen
// öğünler, gün şeridi); şimdi bölümlerin yazısı önceki çizimle karşılaştırılır, aynı olana dokunulmaz (kaydırma ve odak
// da korunur). Bölümler ilk çizimde ya da sırası değişince (Ramazan, başka ekrandan dönüş) toptan yazılır.
// Dönen: yazılan bölümlerin kimlikleri.
const cizim = new WeakMap(); // kök → { imza, kap, oge: Map(id → öğe), yazi: Map(id → html) }
const sade = (html) => html.replace(/\bsk\d+/g, 'sk'); // SVG kimlik sayacı fark sayılmaz
export function degisenBolumler(once, simdi) {
  return simdi.filter(([id, html]) => !once || once.get(id) !== sade(html)).map(([id]) => id);
}
function bolumleriYaz(kok, bolumler) {
  const imza = bolumler.map(([id]) => id).join();
  const yazi = new Map(bolumler.map(([id, html]) => [id, sade(html)]));
  const on = cizim.get(kok);
  if (on && on.imza === imza && on.kap.parentNode === kok && kok.children.length === 2) {
    const degisen = new Set(degisenBolumler(on.yazi, bolumler));
    for (const [id, html] of bolumler) {
      if (!degisen.has(id)) continue;
      const kalip = document.createElement('template');
      kalip.innerHTML = html;
      const yeni = kalip.content.firstElementChild;
      on.oge.get(id).replaceWith(yeni);
      on.oge.set(id, yeni);
    }
    on.yazi = yazi;
    return degisen;
  }
  const [[, serit], ...kalan] = bolumler;
  kok.innerHTML = `${serit}<div class="izgara iki">${kalan.map(([, html]) => html).join('')}</div>`;
  if (kok.children) { // testlerin sahte kökünde yok
    const kap = kok.lastElementChild;
    cizim.set(kok, { imza, kap, yazi, oge: new Map(bolumler.map(([id], i) => [id, i ? kap.children[i - 1] : kok.firstElementChild])) });
  }
  return new Set(yazi.keys());
}

export function render(kok) {
  const s = store.get();
  const tarih = ortak.gun;
  const pl = plan(s.profil);
  const t = gunToplam(tarih);
  const g = gunOku(tarih);
  const hedef = gunHedefi(tarih, pl);
  const kalan = hedef - t.k;
  // Sıra 0: hamilelik / emzirmede (kayıt modu) özet her gün öğrenme haftası gibi; öğün bütçesi, haftalık bütçe ve takas yok
  const ogrenme = sadeceKayit(tarih);
  const kayit = !!pl.kayit;
  const olcek = gostergeHedefi(tarih, pl); // 1. haftada ≈N ile aynı ölçek (K3)
  // Sıra 10 (30 günlük yolculuk denetimi, P2; A4 tek kural): öğrenme haftasında da öğün bütçesi yok ("408 / 528", "528 bütçe"
  // hedef gibi okunuyordu); öğün başlığında yalnız yazılan kcal. Bütçeler 2. haftadan (C16 "bütçe" sözü orada sürer).
  // Y6: dışarıda yeme günü akşama pay ayırır (kayıt modunda ve öğrenme haftasında bütçe yok).
  const disarida = disaridaGunu(tarih);
  const butceler = kayit || ogrenme ? {} : ogunButceleri(olcek, s.profil, { disarida });
  const p = ortak.parametre('oneri');
  if (p) { oneriOgun = p; oneriAcik = true; }
  if (ortak.parametre('ekle')) setTimeout(() => yemekEkleAc({ tarih }), 50);
  if (ortak.parametre('menu')) setTimeout(() => menuListesiAc(tarih), 50);
  const aktifOneri = oneriOgun || (tarih === anahtar() ? ogunTahmin() : 'aksam');
  const hb = haftalikButce(tarih, pl);
  const butceAsim = !ogrenme && hb.gunSay && hb.fark < 0;
  // Y5a: aynı öğün 3. kez yazıldıysa şablon önerisi. 119/ogunler (ipucu temizliği): kartta yazılı ipucu satırı yok; ilgili
  // öğünün "⋯" düğmesinde küçük bir işaret, menüde "Şablon olarak kaydet" en üstte. Menü açılınca işaret bir daha çıkmaz.
  const aday = tarih === anahtar() ? sablonAdayi(tarih) : null;
  const sablonIsaret = aday ? ipucuSec(['sablonOner']) === 'sablonOner' : false;

  // R5: sade özet. Büyük sayı kalan (öğrenme haftasında yenen), altında çubuk, üç makro yan yana.
  // 119/ogunler: (?) düğmeleri ve öğrenme haftası ipucu satırı yok; makrolar üç küçük karo (ad, değer, çubuk).
  const makro = [['Protein', 'protein', t.p, pl.protein, 'protein'], ['Karbonhidrat', 'karbonhidrat', t.c, pl.karb, 'karb'], ['Yağ', 'yag', t.f, pl.yag, 'yag']];
  const ramazan = ramazanMi(tarih);
  const gunOgunleri = OGUNLER.filter((o) => !(ramazan && o.id === 'ogle' && !g?.ogun?.ogle?.length));
  // Sofra (22 Aralık, Ufuk): günün öğünleri sahnede birer tabak; yenen öğün kendi yemeğiyle dolu, halkası bütçesi kadar,
  // boş öğün boş porselen. Dolu tabak kartına iner, boş tabak o öğüne ekler.
  const sofra = `<div class="os-sofra" role="group" aria-label="Günün öğünleri">${gunOgunleri.map((o) => {
    const liste = g?.ogun?.[o.id] || [], top = ogunToplam(liste), b = butceler[o.id], foto = ogunFotosu(liste);
    const oran = liste.length ? (b > 0 ? Math.min(1, top.k / b) : 1) : 0;
    return `<button class="os-tabak${liste.length ? ' dolu' : ''}" data-os-tabak="${o.id}" aria-label="${o.ad}${liste.length ? `, ${sayi(top.k)} kcal, kayda git` : ', boş, yemek ekle'}">
      <span class="os-daire" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37"/>${oran ? `<circle class="os-oran" cx="40" cy="40" r="37" pathLength="100" stroke-dasharray="${(oran * 100).toFixed(1)} 100"/>` : ''}</svg>${foto ? fotoImg(foto) : ikon(liste.length ? 'ogun' : 'arti', 'k')}</span>
      <span class="os-ad" aria-hidden="true">${o.ad.split(' ')[0]}</span></button>`;
  }).join('')}</div>`;
  const ozet = `
    <section class="kart ogun-ozet" data-tur="ozet"><div class="os-sahne gok" data-gok="sofra">
      <div class="oo-ust">
        <div><span class="oo-etiket">${ogrenme ? 'Bugün yedin' : kalan >= 0 ? 'Yiyebileceğin' : 'Hedefin üstünde'}</span>
          <b class="oo-sayi">${sayac('ozet', ogrenme ? t.k : Math.abs(kalan))}<span class="birim">kcal</span></b></div>
        ${ogrenme ? `<div class="oo-sag oo-ikili ogrenme"><span>${(() => { const n = yazilanOgunSayisi(g); return n ? `<b>${n}</b> öğün` : 'Henüz öğün yok'; })()}</span> <span class="oo-soluk">${soluHedefYazisi(pl, s.profil)}</span></div>`
          : `<div class="oo-sag oo-ikili"><span><b>${sayi(t.k)}</b> yenen</span> <span><b>${sayi(hedef)}</b> hedef</span></div>`}
      </div>
      ${/* Sıra 0b (H6): hamilelik / emzirmede çubuğun sonu harcamaya denk geldiği için "sınır" gibi okunuyordu; çubuk yok,
        yalnız soluk "Harcaman ≈N kcal" yazısı */ kayit ? '' : mezura({ deger: t.k, hedef: olcek, yazi: false, asim: !ogrenme })}
      ${sofra}</div>
      <div class="oo-makro">
        ${makro.map(([ad, id, v, h, konu]) => `
          <div class="oo-m">${makroEtiket(ad, null, `var(--${konu})`)}
            <span class="oo-deger"><b>${sayac('m-' + id, v)}</b> / ${h} g</span>
            ${mezura({ deger: v, hedef: h, yazi: false, birim: 'g ' + ad.toLocaleLowerCase('tr'), konu })}</div>`).join('')}
      </div>
      ${kayit ? '' : (() => { const ht = haftalikTakas(tarih); return ht.kcal > 0 ? `<p class="takas-ozet">${ikon('yaprak', 'k')} Bu hafta takaslarla ${sayi(ht.kcal)} kcal kazandın</p>` : ''; })()}
      <p class="oo-alt">Lif <b>${sayi(t.l)}</b> / ${pl.lif} g${t.s > pl.sodyum * 0.8 ? `, sodyum <b>${sayi(t.s)}</b> / ${sayi(pl.sodyum)} mg` : ''}</p>${/* metin standardı: sodyum yalnız sınıra yaklaşınca */ ''}
      ${!ogrenme && hb.gunSay ? `
        <div class="haftalik-butce">
          <div class="satir arasi"><span class="ikincil kucuk">${hb.programHaftasi ? `${hb.programHaftasi}. hafta` : 'Bu hafta'} (${hb.gunSay} gün kayıt)</span><b>${sayi(hb.yenen)} / ${sayi(hb.butce)} kcal</b></div>
          ${mezura({ deger: hb.yenen, hedef: Math.max(1, hb.butce), yazi: false, birim: 'kcal bu hafta', asim: true })}
          ${butceAsim ? `<span class="ikincil kucuk">Haftada ${sayi(-hb.fark)} kcal üstünde; normal planına dön, aç kalma.</span>`
            : disaridaGunu(gunEkle(tarih, -1)) ? `<span class="ikincil kucuk" data-disarida-ertesi>${ERTESI_GUN}</span>` : ''}
        </div>` : ''}
      ${t.kayit ? (g?.tamam
        ? `<button class="dugme ikincil-d tam oo-tamam" data-tamam>${ikon('tamam', 'k')} Gün tamamlandı, geri al</button>`
        : `<button class="dugme hayalet tam oo-tamam" data-tamam>${ikon('tamam', 'k')} Günü tamamla</button>`) : ''}
    </section>`;

  const kartlar = gunOgunleri.map((o) => {
    const liste = g?.ogun?.[o.id] || [];
    const top = ogunToplam(liste);
    const b = butceler[o.id];
    // R5: başlıkta öğün adı ve kendi toplamı; yemekler satır; en altta "Kahvaltıya ekle". Boşsa "Dünkü gibi" çipleri.
    // Denetim 8 / C12: öğün çubuğu yok, "408 / 528 kcal" yazısı yeter; bütçe aşılınca turuncu (1. haftada aşım rengi yok).
    // C16: boş öğünde tek söz "bütçe" (1. haftada da).
    const asim = !ogrenme && b > 0 && liste.length && top.k > b;
    const isaret = sablonIsaret && aday?.ogun === o.id;
    return ['ogun-' + o.id, `
      <section class="kart ogun-kart${liste.length ? '' : ' bos'}" data-ogun-kart="${o.id}">
        <div class="ok-bas"><span class="ok-simge" aria-hidden="true">${OGUN_SIMGE[o.id] || ''}</span><h2>${o.ad}</h2>
          <span class="ok-top${asim ? ' asim' : ''}"${b > 0 && liste.length ? ` aria-label="${o.ad}: ${sayi(top.k)} / ${sayi(b)} kcal${asim ? ', bütçenin üstünde' : ''}"` : ''}>${liste.length || !b ? `<b>${sayac('ogun-' + o.id, top.k)}</b>` : ''}${b > 0 ? `${liste.length ? ' / ' : ''}${sayi(b)}` : ''}<span class="birim">kcal</span>${!liste.length && b > 0 ? '<small>bütçe</small>' : ''}</span>
          <button class="ikon-dugme ok-menu" data-menu="${o.id}"${isaret ? ' data-sablon-isaret' : ''} aria-label="${o.ad} seçenekleri${isaret ? ', şablon önerisi var' : ''}">${ikon('daha', 'k')}</button></div>
        ${(() => { const ps = planSlotu(tarih, o.id); return ps && !ps.kayitli ? `<div class="plan-satir">${ikon('kitap', 'k')}<span class="esnek"><span class="ikincil kucuk">Menünde</span> ${esc(slotOzet(ps.slot))}, ${sayi(slotKcal(ps.slot))} kcal</span><button class="dugme kucuk-d" data-plan-kaydet="${o.id}">Kaydet</button></div>` : ''; })()}
        ${!liste.length ? hizliCipler(tarih, o.id) : ''}
        ${liste.length ? `<div class="liste ok-liste">${liste.map((x) => `
          <button class="liste-ogesi" data-kayit="${x.id}" data-ogun="${o.id}">${satirFoto(x)}
            <span class="esnek"><b>${esc(x.ad)}</b><span>${x.por === 'hızlı' ? 'Hızlı kalori' : x.por === 'gram' ? `${sayi(x.g)} g` : porYaz(x.mik, x.por)}</span></span>
            <span class="sag-deger">${sayi(x.k)}<span class="birim">kcal</span></span>
          </button>`).join('')}</div>` : ''}
        ${/* Diyetisyen denetimi: ana öğünde tabak modeli (yarım sebze, çeyrek protein, çeyrek tahıl) */ ''}
        ${liste.length ? tabakSatiri(liste, o.id, pl) : ''}
        ${o.id === 'ara' ? nedenBlok(tarih) : ''}
        ${kayit ? '' : (() => { const tk = ogunTakasi(liste); return tk ? `<div class="takas-satir">${ikon('yaprak', 'k')}<span class="esnek">${esc(takasMetni(tk))}</span><button class="metin-dugme" data-takas="${tk.kalem.id}" data-ogun="${o.id}">Değiştir</button><button class="ikon-dugme" data-takas-gec="${tk.kalem.id}" data-ogun="${o.id}" aria-label="Bu öneriyi gizle">${ikon('kapat', 'k')}</button></div>` : ''; })()}
        <button class="dugme tonlu tam ok-ekle" data-ekle="${o.id}">${ikon('arti', 'k')}${ekleYazisi(o.ad)}</button>
      </section>`];
  });

  const menuKart = `
    <section class="kart genis menu-tanitim">
      <div class="mt-kapak" data-menuler>${tanitimTabaklari()}
        <div class="mt-yazi"><h2>Ne yesem?</h2><p>${menuListesi({ tarih }).length} menü, ${kayit ? 'harcamana göre' : 'hedefine göre'}</p></div></div>
      <button class="dugme tam" style="margin-top:var(--b-3)" data-menuler data-tur="menuler">${ikon('ogun', 'k')} Menülere bak</button>
      <div class="satir menu-ikili" style="gap:var(--b-2);margin-top:var(--b-2)">
        <button class="dugme ikincil-d esnek" data-haftalik>${ikon('liste', 'k')} Haftalık menü</button>
        <button class="dugme ikincil-d esnek" data-kutuphane>${ikon('kitap', 'k')} Tarifler</button>
      </div>
      <div class="mbr-ek">${(() => { const h = new Date().getHours(); const q = h < 11 ? 'Kahvaltıya ne yesem?' : h < 15 ? 'Öğleye ne yesem?' : 'Akşama ne yesem?'; return sorDugmesi(q, { metin: `${adEki('yonelme')} sor` }); })()}</div>
    </section>`;

  const oneriVar = ogrenme || kalan > 80;
  // 1202: kapalı kartta öneri hesabı yapılmaz (bütün besin listesi taranıyordu); kart her açılışta güncel hâliyle dolar
  const oneriIci = () => {
    if (!oneriVar) return '<p class="ikincil">Acıkırsan salatalık, ayran ya da çorba gibi hafif seç.</p>';
    const oneriler = yemekOnerileri({ kalan: ogrenme ? Math.max(kalan, 500) : kalan, proteinAcik: t.p < pl.protein * 0.6, ogun: aktifOneri, tarih, disarida });
    return `
        <div class="bolumlu ogun-secici" role="group" aria-label="Öğün" style="margin-bottom:var(--b-2)">${OGUNLER.map((o) => `<button class="cip" data-oneri-ogun="${o.id}" aria-pressed="${o.id === aktifOneri}">${o.ad}</button>`).join('')}</div>
        ${oneriler.length ? `<div class="on-serit" role="group" aria-label="Öneriler">${oneriler.map(oneriKutusu).join('')}</div>` : '<div class="bos-durum">Bu öğün için uygun öneri yok.</div>'}`;
  };
  // K8: öneriler kapalı ayrıntı kartı (Bugün'den ?oneri= ile gelinirse açık); açıklama paragrafı yok
  const oneriKart = `
    <details class="kart genis ayrinti-kart" data-oneri-kart${oneriAcik ? ' open' : ''}>
      <summary class="kart-bas">${simgeKutusu('ampul', 32)}<h2>${ogrenme ? 'Dengeli seçenekler' : kalan > 80 ? `${sayi(kalan)} kcal için öneriler` : 'Bugünkü hedefe ulaştın'}</h2>${ikon('sag', 'k ayrinti-ok')}</summary>
      <div data-oneri-ic>${oneriAcik ? oneriIci() : ''}</div>
    </details>`;

  const yazilan = bolumleriYaz(kok, [['serit', gunSeridi(tarih)], ['ozet', `<div class="genis">${ozet}</div>`], ...kartlar, ['menu', menuKart], ['oneri', oneriKart]]);

  kok.oninput = (e) => { kocGirdi(e, tarih); };
  kok.onchange = (e) => { kocDegisim(e, tarih); };
  kok.onclick = (e) => {
    if (kocTiklama(e, tarih)) return;
    // Kart açılmadan hemen önce dolar (açılış olayında dolsaydı bir kare boş görünürdü)
    const oz = e.target.closest('[data-oneri-kart] > summary');
    if (oz) { if (!oz.parentElement.open) oz.nextElementSibling.innerHTML = oneriIci(); return; }
    const gg = e.target.closest('[data-gun-git]');
    if (gg) { if (gg.dataset.gunGit !== ortak.gun) { ortak.gun = gg.dataset.gunGit; titret(); ortak.yenile(); } return; }
    if (e.target.closest('[data-tamam]')) {
      const yeni = !g?.tamam;
      store.guncelle(() => { gun(tarih).tamam = yeni; });
      // Sıra 9 / P1-11: tamamlayınca gün özeti ve yarın için tek öneri
      if (yeni) { bildir('Gün tamamlandı'); import('../program.js').then((m) => m.gunuTamamlaAc(tarih)); }
      return;
    }
    const os = e.target.closest('[data-os-tabak]');
    if (os) {
      const id = os.dataset.osTabak;
      if (g?.ogun?.[id]?.length) kok.querySelector(`[data-ogun-kart="${id}"]`)?.scrollIntoView({ behavior: azHareket() ? 'auto' : 'smooth', block: 'center' });
      else yemekEkleAc({ tarih, ogun: id });
      return;
    }
    if (e.target.closest('[data-menuler]')) { menuListesiAc(tarih); return; }
    if (e.target.closest('[data-haftalik]')) { haftalikMenuAc(); return; }
    if (e.target.closest('[data-kutuphane]')) { kutuphaneAc({ tarih }); return; }
    const pk = e.target.closest('[data-plan-kaydet]');
    if (pk) { planiKaydet(tarih, pk.dataset.planKaydet); return; }
    const tk = e.target.closest('[data-takas]');
    if (tk) { const r = takasUygula(tarih, tk.dataset.ogun, tk.dataset.takas); if (r) { titret(15); bildir(r.kazanc > 0 ? `Takas yapıldı, ${sayi(r.kazanc)} kcal daha az` : 'Takas yapıldı'); } return; }
    const tg = e.target.closest('[data-takas-gec]');
    if (tg) { takasGec(tarih, tg.dataset.ogun, tg.dataset.takasGec); return; }
    const ek = e.target.closest('[data-ekle]');
    if (ek) { yemekEkleAc({ tarih, ogun: ek.dataset.ekle }); return; }
    const k = e.target.closest('[data-kayit]');
    if (k) {
      const ogun = k.dataset.ogun;
      const kayit = g.ogun[ogun].find((x) => x.id === k.dataset.kayit);
      if (!kayit) return;
      const besin = kayit.fid ? besinBul(kayit.fid) : null;
      if (besin) porsiyonAc(besin, { tarih, ogun, kayit: { ...kayit, ogun } });
      else kayitPenceresi(tarih, ogun, kayit);
      return;
    }
    const m = e.target.closest('[data-menu]');
    if (m) { ogunMenu(tarih, m.dataset.menu, { sablonOner: sablonIsaret && aday?.ogun === m.dataset.menu }); return; }
    const sb = e.target.closest('[data-sablon-ekle]');
    if (sb) {
      const t = sablonlar().find((x) => x.id === sb.dataset.sablonEkle);
      if (t) { const idler = kalemleriEkle(t.kalemler, tarih, sb.dataset.ogun); bildir(`${t.ad} eklendi, ${sayi(kalemToplam(t.kalemler))} kcal`, { geriAl: () => kalemleriCikar(idler, tarih) }); }
      return;
    }
    const sn = e.target.closest('[data-son-ekle]');
    if (sn) {
      const kalemler = gunOku(sn.dataset.sonEkle)?.ogun?.[sn.dataset.ogun] || [];
      const idler = kalemleriEkle(kalemler, tarih, sn.dataset.ogun);
      bildir(`${kalemler.length} kalem eklendi, ${sayi(kalemToplam(kalemler))} kcal`, { geriAl: () => kalemleriCikar(idler, tarih) });
      return;
    }
    const oo = e.target.closest('[data-oneri-ogun]');
    if (oo) { oneriOgun = oo.dataset.oneriOgun; render(kok); return; }
    const on = e.target.closest('[data-oneri]');
    if (on) { const b = FOODS.find((x) => x.id === on.dataset.oneri); if (b) porsiyonAc(b, { tarih, ogun: aktifOneri }); }
  };

  const ok = kok.querySelector('[data-oneri-kart]');
  if (ok) ok.ontoggle = () => { oneriAcik = ok.open; const ic = ok.querySelector('[data-oneri-ic]'); if (ok.open && !ic.childElementCount) ic.innerHTML = oneriIci(); };
  // Denetim 8 / A7: şerit en sağa kayar; son gün (bugün ya da seçili günün 3 gün sonrası) en sağda, seçili gün görünür
  const ser = yazilan.has('serit') && kok.querySelector('.gun-seridi');
  if (ser) ser.scrollLeft = ser.scrollWidth;
  // 119/ogunler: tanıtım balonu yok; ekran kendini anlatır, soru Mebran'a
  canlandirOgunler(kok, tarih);
}

// Gün şeridi (R5): son 14 gün yatay çip; kayıtlı günde küçük nokta. Daha eskisi üstteki takvimden.
export function gunSeridi(tarih, n = 14) {
  const bugun = anahtar();
  const ileri = gunEkle(tarih, 3);
  const son = ileri > bugun ? bugun : ileri;
  const s = store.get();
  // Sıra 10 (30 günlük yolculuk denetimi, P2): başlangıçtan önceki günler şeritte yok (boş, kaydı olmayan günler); kaydı
  // olan eski gün (ör. yedekten) kalır. Daha eskisi üstteki takvimden.
  const bas = s.profil.baslangicTarih;
  const gunler = Array.from({ length: n }, (_, i) => gunEkle(son, i - (n - 1)))
    .filter((t) => !bas || t >= bas || Object.values(s.gunler[t]?.ogun || {}).some((l) => l?.length));
  return `<nav class="gun-seridi" aria-label="Gün seç">${gunler.map((t) => {
    const d = new Date(t + 'T12:00:00');
    const kayit = Object.values(s.gunler[t]?.ogun || {}).some((l) => l?.length);
    const uzun = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    return `<button class="gs-gun${t === bugun ? ' bugun' : ''}" data-gun-git="${t}"${t === tarih ? ' aria-current="date"' : ''} aria-label="${uzun}${kayit ? ', kayıt var' : ''}"><span>${t === bugun ? 'Bugün' : GUN_KISA[d.getDay()]}</span><b>${d.getDate()}</b><i${kayit ? ' class="var"' : ''}></i></button>`;
  }).join('')}</nav>`;
}

// Hazır menüler ve menü sayfası js/menuEkran.js'te (tembel yüklenir)
export const menuListesiAc = (tarih, secenek) => import('../menuEkran.js').then((m) => m.menuListesiAc(tarih, secenek));

// Kaynağı silinmiş yemek ya da hızlı kalori kaydı için basit pencere.
function kayitPenceresi(tarih, ogun, kayit) {
  const { sayfa, kapat } = sayfaAc({
    baslik: kayit.ad, sinif: 'as as-yemek',
    icerik: `<p class="mk-dev">${sayi(kayit.k)}<small> kcal</small></p>
      <div class="mk-izgara">${[['protein', 'Protein', kayit.p, 4], ['ekmek', 'Karbonhidrat', kayit.c, 4], ['oruc', 'Yağ', kayit.f, 9, 'su']].map(([simge, ad, g, x, glif]) => veriKutu({ simge, glif, ad, deger: ondalik(g || 0), birim: 'g', oran: kayit.k ? (g || 0) * x / kayit.k : 0, sinif: ad === 'Protein' ? 'genis' : '' })).join('')}</div>
      ${kayit.por === 'hızlı' && !kayit.tahmini ? '<button class="dugme tam" data-duzelt>Düzelt</button>' : ''}
      <button class="dugme tehlike tam" data-sil>${ikon('sil', 'k')} Sil</button>`,
  });
  // Hızlı kalori kaydı yemek listesinde yok; kendi sayfasında düzeltilir
  sayfa.querySelector('[data-duzelt]')?.addEventListener('click', async () => { const { hizliEkleAc } = await import('../yemekSec.js'); kapat(); setTimeout(() => hizliEkleAc({ tarih, ogun, kayit }), 240); });
  sayfa.querySelector('[data-sil]').onclick = async () => {
    const { kayitSil } = await import('../yemekSec.js');
    kayitSil(tarih, kayit);
    kapat();
  };
}

// sablonOner (Y5a, 119/ogunler): öğün 3. kez yazıldıysa "Şablon olarak kaydet" en üstte; menü açılınca işaret kapanır
function ogunMenu(tarih, ogunId, { sablonOner = false } = {}) {
  const o = OGUNLER.find((x) => x.id === ogunId);
  const dun = gunEkle(tarih, -1);
  if (sablonOner) ipucuKapat('sablonOner');
  const sablonSatiri = (gunOku(tarih)?.ogun?.[ogunId] || []).length ? `<button type="button" class="mk-kutu rk${sablonOner ? ' genis oneri-secenek' : ''}" style="${renkStili('yildiz')}" data-k="sablon">${cipFotolari(gunOku(tarih).ogun[ogunId]) || simgeGlif('yildiz', 34)}<b>${sablonOner ? sablonYazisi(o.ad) : 'Şablon olarak kaydet'}</b><span>“${VARSAYILAN_AD[ogunId]}” gibi; sonra tek dokunuşla eklersin</span></button>` : '';
  const { sayfa, kapat } = sayfaAc({
    baslik: o.ad, sinif: 'as as-yemek',
    icerik: `<div class="mk-izgara">
      ${sablonOner ? sablonSatiri : ''}
      <button type="button" class="mk-kutu rk" style="${renkStili('tencere')}" data-k="dun">${cipFotolari(gunOku(dun)?.ogun?.[ogunId]) || simgeGlif('tencere', 34)}<b>Dünkü ${ogunBelirtme(ogunId)} kopyala</b><span>${tarihYaz(dun)}</span></button>
      <button type="button" class="mk-kutu rk" style="${renkStili('takvimOnay')}" data-k="tarih">${simgeGlif('takvimOnay', 34)}<b>Başka bir günden kopyala</b><span>Tarih seç</span></button>
      ${sablonOner ? '' : sablonSatiri}
      ${sablonlar(ogunId).length ? `<button type="button" class="mk-kutu rk" style="${renkStili('kartlar')}" data-k="sablonlar">${cipFotolari(sablonlar(ogunId)[0].kalemler) || simgeGlif('kartlar', 34)}<b>Şablonlarım</b><span>${sablonlar(ogunId).length} şablon, düzenle, sil</span></button>` : ''}
      <button type="button" class="mk-kutu rk" style="${renkStili('alev')}" data-k="hizli">${simgeGlif('alev', 34)}<b>Hızlı kalori ekle</b><span>Tahmini değerle</span></button>
    </div>
    <button type="button" class="dugme tehlike tam mk-temizle" data-k="temizle">${ikon('sil', 'k')}<span><b>Öğünü temizle</b><small>Tüm kalemleri sil</small></span></button>`,
  });
  sayfa.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k;
    if (k === 'dun') { ogunKopyala(dun, tarih, ogunId); kapat(); }
    else if (k === 'tarih') { takvimAc({ deger: gunEkle(tarih, -2), max: gunEkle(tarih, -1), baslik: 'Hangi günden?' }).then((t) => { if (t) { ogunKopyala(t, tarih, ogunId); kapat(); } }); }
    else if (k === 'hizli') { kapat(); setTimeout(() => hizliEkleAc({ tarih, ogun: ogunId }), 250); }
    else if (k === 'sablon') { kapat(); setTimeout(() => sablonAdiAc(tarih, ogunId), 250); }
    else if (k === 'sablonlar') { kapat(); setTimeout(() => sablonlarAc(ogunId), 250); }
    else if (k === 'temizle') {
      const g = store.get().gunler[tarih];
      const yedek = [...(g?.ogun?.[ogunId] || [])];
      if (!yedek.length) { kapat(); return; }
      store.guncelle(() => { g.ogun[ogunId] = []; });
      kapat();
      bildir(`${o.ad} temizlendi`, { geriAl: () => store.guncelle(() => { g.ogun[ogunId] = yedek; }) });
    }
  });
}

// Boş öğünde tek dokunuşla ekleme: şablonlar ve son 3 günde bu öğünde yenenler.
function hizliCipler(tarih, ogun) {
  const t = sablonlar(ogun);
  const son = sonOgunler(tarih, ogun, 3).slice(0, 1); // K8: en yakın tek "… gibi" seçeneği
  if (!t.length && !son.length) return '';
  return `<div class="hizli-cipler">${son.map((x) => `
      <button class="hizli-cip" data-son-ekle="${x.tarih}" data-ogun="${ogun}">${cipFotolari(x.kalemler)}<b>${ikon('kopya', 'k')} ${x.gunOnce === 1 ? 'Dünkü' : `${x.gunOnce} gün önceki`}</b><span>${esc(kisaOzet(x.kalemler))}</span><small>${sayi(x.k)} kcal</small></button>`).join('')}
    ${t.map((x) => `
      <button class="hizli-cip sablon" data-sablon-ekle="${x.id}" data-ogun="${ogun}">${cipFotolari(x.kalemler)}<b>${ikon('yildiz', 'k')} ${esc(x.ad)}</b><span>${esc(kisaOzet(x.kalemler))}</span><small>${sayi(kalemToplam(x.kalemler))} kcal</small></button>`).join('')}</div>`;
}
// 119/ogunler: "Dünkü" ve şablon çipinde öğünün ilk üç fotoğraflı kalemi üst üste (süs; içerik yazıda)
export function cipFotolari(kalemler = []) {
  const u = [...new Set(kalemler.map((x) => x.fid && fotoK(x.fid)).filter(Boolean))].slice(0, 3);
  return u.length ? `<span class="hc-fotolar" aria-hidden="true">${u.map((x) => `<span class="kf">${fotoImg(x)}</span>`).join('')}</span>` : '';
}

function sablonAdiAc(tarih, ogun) {
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Şablon olarak kaydet', sinif: 'as as-yemek',
    icerik: `<div class="kp-sahne rk" style="${renkStili('yildiz')}">${cipFotolari(gunOku(tarih)?.ogun?.[ogun]) || simgeGlif('yildiz', 72)}</div>
      <p class="ikincil">Şablonlarım'dan tek dokunuşla yeniden eklersin.</p>
      <div class="alan"><label>Ad</label><input class="girdi" data-ad value="${esc(VARSAYILAN_AD[ogun])}" maxlength="40"></div>
      <p class="ikincil kucuk">${esc(ozetle(gunOku(tarih)?.ogun?.[ogun] || []))}</p>
      <button class="dugme tam" data-kaydet>Kaydet</button>`,
  });
  sayfa.querySelector('[data-kaydet]').onclick = () => {
    const t = sablonKaydet(tarih, ogun, sayfa.querySelector('[data-ad]').value);
    kapat();
    if (t) bildir(`“${t.ad}” kaydedildi; boş öğünde tek dokunuşla eklenir`);
  };
}

function sablonlarAc(ogun) {
  const ciz = () => sablonlar(ogun).map((t) => `<div class="mk-sablon rk" style="${renkStili('yildiz')}">${cipFotolari(t.kalemler)}<b>${esc(t.ad)}</b><span>${esc(ozetle(t.kalemler))}</span><strong>${sayi(kalemToplam(t.kalemler))}<small> kcal</small></strong>
    <button type="button" class="ikon-dugme" data-sil="${t.id}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('') || '<div class="bos-durum">Şablon kalmadı.</div>';
  const { sayfa } = sayfaAc({ baslik: 'Şablonlarım', sinif: 'as as-yemek', icerik: '<div class="yigin" data-l></div>' });
  const l = sayfa.querySelector('[data-l]');
  l.innerHTML = ciz();
  l.addEventListener('click', (e) => { const x = e.target.closest('[data-sil]'); if (!x) return;
    const once = [...store.get().sablonlar];
    sablonSil(x.dataset.sil); l.innerHTML = ciz();
    bildir('Şablon silindi', { geriAl: () => { store.guncelle((s) => { s.sablonlar = once; }); if (l.isConnected) l.innerHTML = ciz(); } });
  });
}
