// Yemek seçici: arama, kategoriler, son/favori, porsiyon, hızlı ekleme, kendi yemeğin, barkod.
import { eskiAd, AD_NOT } from './yemekAd.js';
import { FOODS, pismemis, ilkPorsiyon, ilkPorsiyonSira, kayitBul, EK, PAKETLI, paketliYukle, paketliHazir, paketliDinle } from './foods.js';
const TEMEL_ID = new Set(FOODS.filter((b) => !EK.includes(b) && !PAKETLI.includes(b)).map((b) => b.id));
import { kocKarti } from './kocKarti.js';
import { store, gun, uid, OGUNLER, ramazanMi, sablonlar, kalemleriEkle, toplam as kalemToplam, saatEk, kisaOzet, ogunYonelme, kalemleriCikar } from './store.js';
import { ramazanOgunu } from './mod.js';

const koruKoc = (k) => (k ? Object.fromEntries(['saat', 'neden', 'aclik', 'nedenGec', 'takasYok'].filter((x) => k[x] != null).map((x) => [x, k[x]])) : {});
import { besinDeger, yogunluk, tuzlu } from './calc.js';
import { sayfaAc, ikon, esc, sayi, ondalik, okuSayi, sade, bildir, titret, bosDurum, azHareket, alanHatasi } from './ui.js';
import { elOlculeri, EL } from './ayristir.js';
import { eklenti } from './surum.js';
import { aracSimgesi } from './simgeler.js';
import { ayristir } from './ayristir.js';

export function tumBesinler() {
  return [...store.get().ozel, ...FOODS];
}
export function besinBul(id) {
  return store.get().ozel.find((b) => b.id === id) || kayitBul(id);
}
let dizin = null;
// Markalı ürünler tembel gelir: gelince arama dizini yeniden kurulur
paketliDinle(() => { dizin = null; });
const sozler = (s) => s.split(/[^a-z0-9]+/).filter(Boolean);
// Her besin için: s (ad + marka + kategori + arama anahtarları; eleme için), ad, adın ana sözleri (parantez dışı),
// parantez içi sözleri ve ek sözler (foods.js `arama` alanı ve marka: "kasap köfte", "acısız kebap" gibi).
function aramaDizini() {
  const ozel = store.get().ozel;
  if (!dizin || dizin.ozelSay !== ozel.length) {
    dizin = {
      ozelSay: ozel.length,
      liste: tumBesinler().map((b) => {
        // Kısalan ad (js/yemekAd.js): eski adı ve parantez içi sözleri de aranır, sıralama eski adıyla aynı kalır
        const ad = sade(eskiAd(b)), yeni = sade(b.ad);
        // Marka kesmesiz de aranır: "lays" → Lay's, "mcvities" → McVitie's
        const markaAd = b.marka ? `${b.marka} ${b.marka.replace(/['’]/g, '')}` : '';
        const ek = sade((b.arama || '') + ' ' + markaAd);
        return { b, ad, yeni, s: ad + ' ' + (yeni === ad ? '' : yeni + ' ') + ek + ' ' + sade(b.kat || ''), ana: sozler(ad.replace(/\(.*?\)/g, ' ')), ic: sozler((ad.match(/\(.*?\)/g) || []).join(' ') + ' ').concat(yeni === ad ? [] : sozler(yeni).filter((w) => !ad.includes(w))), ek: sozler(ek),
          temel: TEMEL_ID.has(b.id), marka: b.marka ? sozler(sade(markaAd)) : null };
      }),
    };
    // Markasız kayıtların ad sözleri ("pasta", "kola"): marka sayılmaz ("pasta" Pastamilan'ı, "kola" Kola Turka'yı öne almaz;
    // "kola turka" yine Kola Turka'yı getirir)
    dizin.genel = new Set(dizin.liste.filter((x) => !x.marka).flatMap((x) => x.ana));
  }
  return dizin.liste;
}

// Sorgunun her sözü için puan: adın ana sözüyle tam eşleşme (6) > ana sözün başı ya da parantez içi söz (4) > arama anahtarı
// sözü ya da parantez içi söz başı (3) > adın içinde geçme ya da anahtar söz başı (2).
// Yalnız kategoride geçen söz eler ama puan vermez. Ad sorguyla başlıyorsa ve son kullanılanlarda ise ek puan; kısa ad önde.
// Tam söz: iyelik ekli hali de sayılır ("pilav" → "pilavı", "kebap" → "kebabı", "köfte" → "köftesi").
const YUMUSAMA = { p: 'b', t: 'd', k: 'g' };
function tamSoz(w, k) {
  if (w === k || (w.startsWith(k) && /^s?[iu]$/.test(w.slice(k.length)))) return true;
  const y = YUMUSAMA[k.at(-1)];
  return !!y && k.length > 2 && (w === k.slice(0, -1) + y + 'i' || w === k.slice(0, -1) + y + 'u');
}
function sozPuani(k, x) {
  if (x.ana.some((w) => tamSoz(w, k))) return 6;
  if (x.ana.some((w) => w.startsWith(k))) return 4;
  if (x.ic.includes(k)) return 4;
  if (x.ic.some((w) => w.startsWith(k))) return 3;
  if (x.ad.includes(k)) return 2;
  if (x.ek.includes(k)) return 3;
  if (x.ek.some((w) => w.startsWith(k))) return 2;
  return 0;
}

// malzeme: tarif hesaplayıcıda malzeme aranır, çiğ kayıt da gelir. Yemek aramasında pişmemiş malzeme hiç çıkmaz; "tavuk göğsü çiğ"
// yazılınca pişmişi gelir (çiğ köfte, çiğ börek, çiğ badem gibi çiğ yenenler kendi adıyla bulunur).
const CIG_SOZ = new Set(['cig', 'kuru', 'pismemis']);
export function ara(sorgu, sinir = 80, { malzeme = false } = {}) {
  const kelimeler = sade(sorgu).split(/\s+/).filter(Boolean);
  if (!kelimeler.length) return [];
  const tum = kelimeler.join(' ');
  const son = store.get().son;
  const sonuc = [];
  for (const x of aramaDizini()) {
    if (!kelimeler.every((k) => x.s.includes(k)) || (!malzeme && pismemis(x.b))) continue;
    let puan = 0;
    for (const k of kelimeler) puan += sozPuani(k, x);
    // Markalı ürünün adı markayla başlar: ad başı bonusu yalnız marka sorulduysa ("cips" Cipso'yu öne almaz)
    const markaEs = x.marka && kelimeler.some((k) => !dizin.genel.has(k) && x.marka.some((w) => w === k || (k.length >= 5 && w.startsWith(k))));
    if (!x.marka || markaEs) {
      if (x.ad.startsWith(tum) || (kelimeler.length > 1 && x.yeni.startsWith(tum))) puan += 4;
      else if (x.ad.startsWith(kelimeler[0])) puan += 2;
    }
    if (son.includes(x.b.id)) puan += 3;
    // Katalog büyüdü (17 Aralık): eşit eşleşmede ilk katalogdaki yaygın kayıt önde; markalı paketli ürün, sorguda markası
    // geçmiyorsa genel kaydın ("kola", "gofret") arkasında. Marka sorulunca ("ülker", "eti gofret") öne gelir.
    if (x.temel) puan += 0.5;
    if (x.marka) puan += markaEs ? 3 : -1; // "çay" Çaykur'u öne almaz
    puan -= x.ad.length / 40;
    sonuc.push({ b: x.b, puan });
  }
  if (!sonuc.length && !malzeme && kelimeler.length > 1 && kelimeler.some((k) => CIG_SOZ.has(k))) return ara(kelimeler.filter((k) => !CIG_SOZ.has(k)).join(' '), sinir);
  return sonuc.sort((a, b) => b.puan - a.puan).slice(0, sinir).map((x) => x.b);
}

// Paketli ürünün görseli (1202/gorsel, kullanıcı kararı 22 Aralık): ambalaj fotoğrafı değil, türünün ortak ve temsilî görseli
// (gt → img/urun/tur/<gt>.webp; tür derleme anında bulunur, tools/urun-tur.mjs). Tembel yüklenir, sw.js kalıcı önbellekte tutar.
export const urunGorseli = (b) => `img/urun/tur/${b.gt}.webp`;
export const TEMSILI = 'Temsilî görsel';
// Yalnız besin değerinin kaynağı; barkodsuz kayıt market etiketinden (js/urunDetay.js kn)
export const degerKaynagi = (b) => (b.barkod ? 'Besin değeri: Open Food Facts katkıcıları, ODbL' : 'Besin değeri: ürünün etiketi');
// Kafe zinciri ürünleri (yk): zincirin yayımlanmış tablosu yok, değerler benzer tariflerin ortalaması
export const YAKLASIK_NOT = 'Yaklaşık değer: zincirin kendi tablosu değil, benzer tariflerin ortalaması';

// Temel besinin kaynağı (22 Aralık besin denetimi): Türkiye etiketi, Türk çalışması, yabancı tablo ya da tahmin. Kullanıcının kendi besininde yok.
const kaynakSatiri = (b) => (FOODS.includes(b) ? '<p class="por-atif" data-besin-kaynak>&nbsp;</p>' : '');

// Sık yediklerin (17 Aralık, kategori gezinmesi): son 30 günde en az iki kez yazılan yemekler, çoktan aza
export function sikYenenler(gunler, bugun, n = 12) {
  const d = new Date(`${bugun}T12:00:00`); d.setDate(d.getDate() - 30);
  const alt = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const say = new Map();
  for (const [t, g] of Object.entries(gunler || {})) {
    if (t > bugun || t < alt) continue;
    for (const l of Object.values(g?.ogun || {})) for (const x of l || []) if (x.fid) say.set(x.fid, (say.get(x.fid) || 0) + 1);
  }
  return [...say].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
}

const varsayilanPorsiyon = ilkPorsiyon;

// 119/ogunler: satırın küçük görseli. Fotoğraf kaydı (yemekGorsel.js) ilk yüklemede yok; seçici açılınca tembel yüklenir ve
// liste yeniden çizilir. Fotoğrafsız yemekte kategorisine uygun sade simge. Kalori yoğunluğu görselin köşesinde küçük nokta
// (açıklaması porsiyon ekranında yazılı: Hafif, Orta, Yoğun).
let gorsel = null;
export const gorselYukle = () => (gorsel ? Promise.resolve(gorsel) : import('./yemekGorsel.js').then((m) => (gorsel = m)).catch(() => null));
const KAT_IKON = { 'Kahvaltılık': 'ogun', 'Ekmek & Tahıl': 'ekmek', 'Et, Tavuk & Balık': 'alev', 'Baklagil': 'yaprak', 'Ev Yemekleri': 'ogun', 'Çorbalar': 'ogun', 'Sebze': 'yaprak', 'Meyve': 'yaprak', 'Süt Ürünleri': 'damla', 'İçecekler': 'damla', 'Fast Food & Dışarıda': 'ogun', 'Kahve & Çay': 'damla', 'Tatlılar': 'yildiz', 'Kek & Kurabiye': 'yildiz', 'Kuruyemiş & Atıştırmalık': 'yaprak', 'Paketli Atıştırmalık': 'yildiz', 'Yağ, Sos & Ek': 'damla' };
export const katIkonu = (kat) => KAT_IKON[kat] || 'ogun';
// Tür görseli yüklenince altındaki ambalaj kartı gizlenir
globalThis.document?.addEventListener?.('load', (e) => { const im = e.target; if (im?.tagName === 'IMG' && im.dataset?.yedekId) im.parentElement?.classList.add('yuklendi'); }, true);
// Görsel inmezse (dosya yok, bağlantı yok) kutu ambalaj kartına ya da kategori simgesine döner; liste kaymaz
globalThis.document?.addEventListener?.('error', (e) => {
  const im = e.target;
  if (im?.tagName !== 'IMG' || !im.dataset?.yedekIkon) return;
  // Markalı ürün: görsel inmezse çizilmiş ambalaj kartı (js/ambalaj.js; "Resimsiz de kalmasın")
  const b = im.dataset.yedekId && FOODS.find((x) => x.id === im.dataset.yedekId);
  if (b) { const k = im.parentElement; k.classList.remove('urun', 'yuklendi'); k.classList.add('amb-kutu'); k.dataset.ambId = b.id; if (!k.querySelector('.amb')) im.insertAdjacentHTML('afterend', ambalajHtml(b)); im.remove(); return; }
  const kutu = im.closest('.kf');
  if (!kutu) return;
  kutu.className = 'kf ikonlu';
  im.insertAdjacentHTML('afterend', ikon(im.dataset.yedekIkon, 'k'));
  im.remove();
}, true);
// Çizilmiş ambalaj kartı (js/ambalaj.js) tembel: ilk yükleme ≤ 31 modül. Modül gelene kadar aynı boyutta boş kart,
// gelince sayfadaki bütün boş kartlar doldurulur (birkaç KB, bir kez)
let ambalaj = null, ambalajSoz = null;
export function ambalajYukle() {
  return ambalajSoz || (ambalajSoz = import('./ambalaj.js').then((m) => {
    ambalaj = m;
    document.querySelectorAll('[data-amb-id]').forEach((k) => { if (k.querySelector('svg')) return; /* :has() seçicisi iOS 15.4 öncesinde hata atar */ const b = FOODS.find((x) => x.id === k.dataset.ambId); if (b) k.insertAdjacentHTML('afterbegin', m.ambalajSvg(b)); });
    return m;
  }).catch(() => null));
}
export function ambalajHtml(b) {
  if (ambalaj) return ambalaj.ambalajSvg(b);
  ambalajYukle();
  return '';
}
export const YOGUNLUK_AD = { yesil: 'Hafif', sari: 'Orta', turuncu: 'Yoğun' };
export function besinKucuk(b, { nokta = true } = {}) {
  const n = nokta ? `<i class="yogunluk ${yogunluk(b)}"></i>` : '';
  // Markalı paketli ürün: türünün ortak görseli (320 px, zeminsiz, tek tip); yüklenene kadar altında ambalaj kartı
  if (b.gt) return `<span class="kf urun amb-kutu" data-amb-id="${esc(b.id)}" aria-hidden="true">${ambalajHtml(b)}<img src="${urunGorseli(b)}" alt="" width="320" height="320" loading="lazy" decoding="async" data-yedek-ikon="${katIkonu(b.kat)}" data-yedek-id="${esc(b.id)}">${n}</span>`;
  // Görseli olmayan markalı ürün: çizilmiş ambalaj kartı
  if (b.barkod !== undefined) return `<span class="kf amb-kutu" data-amb-id="${esc(b.id)}" aria-hidden="true">${ambalajHtml(b)}${n}</span>`;
  const g = gorsel?.yemekGorseli(b.id), u = g?.kucuk;
  return u ? `<span class="kf${g.render ? ' urun' : ''}" aria-hidden="true"><img src="${u}" alt="" width="400" height="400" loading="lazy" decoding="async">${n}</span>`
    : `<span class="kf ikonlu" aria-hidden="true">${ikon(katIkonu(b.kat), 'k')}${n}</span>`;
}

// ekle: sağda tek dokunuşla varsayılan porsiyonu ekleyen "+" (yemek seçicide; tek satır "Hangi yemek?" listesinde yok)
function besinSatir(b, { ekle = false } = {}) {
  const p = varsayilanPorsiyon(b);
  const kcal = Math.round((b.k * p.g) / 100);
  const ic = `${besinKucuk(b)}
    <span class="esnek">${tuzlu(b) ? `<b class="ad-ekli"><span class="ad">${esc(b.ad)}</span><span class="rozet tuzlu">tuzlu</span></b>` : `<b>${esc(b.ad)}</b>`}<span>${AD_NOT[b.id] ? esc(AD_NOT[b.id]) + ', ' : ''}${esc(p.ad)}${p.ad.includes('g') && /\d/.test(p.ad) ? '' : `, ${sayi(p.g)} g`}${b.marka ? ', ' + esc(b.marka) : ''}</span></span>
    <span class="sag-deger">${sayi(kcal)}<span class="birim">kcal</span></span>`;
  if (!ekle) return `<button class="liste-ogesi besin-satir" data-besin="${esc(b.id)}">${ic}</button>`;
  return `<div class="liste-ogesi besin-satir ekli"><button class="bs-ana" data-besin="${esc(b.id)}">${ic}</button>
    <button class="bs-ekle" data-tek-dokun="${esc(b.id)}" aria-label="${esc(b.ad)} ekle, ${esc(p.ad)}, ${sayi(kcal)} kcal">${ikon('arti', 'k')}</button></div>`;
}

// 119/ogunler: listeden tek dokunuşla ekleme (varsayılan porsiyon; porsiyon ekranındaki "Ekle" ile aynı kayıt biçimi).
// Dönen: eklenen kayıt. Çevrimiçi ve barkod ürünleri kalıcı listeye alınır (geçmişte açılabilsin).
export function varsayilanEkle(besin, { tarih, ogun }) {
  const gramli = !besin.por?.length;
  const p = varsayilanPorsiyon(besin);
  const kayit = { id: uid(), fid: besin.id, ad: besin.ad, g: Math.round(p.g), por: gramli ? 'gram' : p.ad, mik: gramli ? p.g : 1, ...besinDeger(besin, p.g), ...saatEk(tarih) };
  store.guncelle((s) => {
    if (!FOODS.some((x) => x.id === besin.id) && !s.ozel.some((x) => x.id === besin.id)) s.ozel.unshift(besin);
    gun(tarih).ogun[ogun].push(kayit);
    s.son = [besin.id, ...s.son.filter((x) => x !== besin.id)].slice(0, 40);
  });
  return kayit;
}

// Saate göre varsayılan öğün (17 Aralık): saat aralıkları tek yerde, store.js OGUNLER.saat (kahvaltı 5–11, öğle 11–16,
// akşam 17–23); arası ve gece ara öğün. Önceden akşam 18'de başlıyordu: 17.30'da yazılan akşam yemeği ara öğüne düşüyordu.
export function ogunTahmin(d = new Date()) {
  const h = d.getHours();
  if (ramazanMi()) return ramazanOgunu(h + d.getMinutes() / 60);
  return OGUNLER.find((o) => o.id !== 'ara' && h >= o.saat[0] && h < o.saat[1])?.id || 'ara';
}
export { ogunYonelme };
export const ekleYazisi = (ogun) => `${ogunYonelme(ogun)} ekle`;

// Sesle yazma: tarayıcıda Web Speech API (Android Chrome), APK'da ses eklentisi (Z1a). Köprü js/ses.js'te, tembel.
const SES = window.SpeechRecognition || window.webkitSpeechRecognition || eklenti('SpeechRecognition');

// ---------- Ana seçici ----------
// Şablon satırı (Y5a): ad, kısa içerik, toplam kcal ve tek dokunuşla "Ekle"
// İlk sekme: seçili öğünün şablonu varsa "Şablonlarım", yoksa "Son yediklerin" (çip sırası aynı kalır)
export const ilkSekme = (ogun) => (sablonlar(ogun).length ? 'sablon' : 'son');
// Kolaylık turu: arama kutusuna "2 yumurta", "1 simit 2 çay" yazan kullanıcı "listede yok" görüyordu (arama sözcük eşler,
// miktarı bilmez). Yazıda miktar ya da birden çok yemek varsa aynı satır ayrıştırılır ve listenin üstünde tek dokunuşla
// eklenecek kart olur. Tek başına ad ("yumurta") aramadır, kart çıkmaz.
const MIKTAR_SOZU = /(^|\s)(\d+([.,]\d+)?|yar[ıi]m|bir|iki|[üu][çc]|d[öo]rt|be[şs]|[çc]eyrek|bu[çc]uk)(?=\s|$)|[,;+]/i;
const PISMISI = { 'dana-kiyma-cig': 'dana-kiyma', 'dana-kusbasi-cig': 'et-sote', 'tavuk-gogsu-cig': 'tavuk-gogsu-izgara', 'tavuk-but-cig': 'tavuk-but-izgara', 'hindi-gogsu-cig': 'hindi-gogsu', 'hamsi-cig': 'hamsi-izgara', 'mezgit-cig': 'mezgit-tava', 'somon-cig': 'somon-izgara', 'karides-cig': 'karides',
  'kuru-fasulye-cig': 'kuru-fasulye-haslanmis', 'nohut-cig': 'nohut-haslanmis', 'kirmizi-mercimek-cig': 'mercimek-haslanmis', 'yesil-mercimek-cig': 'mercimek-haslanmis', 'barbunya-cig': 'barbunya', 'pirinc-cig': 'pirinc-haslanmis', 'bulgur-cig': 'bulgur-pilavi', 'makarna-cig': 'makarna-sade', 'makarna-tam-bugday-cig': 'makarna-tam-bugday',
  'patates-cig': 'patates-haslanmis', 'patlican-cig': 'patlican-kozlenmis', 'taze-fasulye-cig': 'taze-fasulye-haslanmis', 'pirasa-cig': 'zeytinyagli-pirasa', 'bamya-cig': 'zeytinyagli-bamya', 'enginar-cig': 'zeytinyagli-enginar' };
// Yazıyla eklemede pişmemiş malzeme pişmişine çevrilir; karşılığı olmayan (un, nişasta) bulunamadı sayılır
function pismisiyle(x) {
  if (!x.besin || !pismemis(x.besin)) return x;
  const b = kayitBul(PISMISI[x.besin.id]);
  if (!b) return { bilinmeyen: true, metin: x.metin || x.besin.ad };
  const g = kalemGram(x);
  return { ...x, besin: b, por: { ad: 'gram', g: 1 }, mik: Math.round(g) };
}
export function aramaKalemleri(sorgu) {
  const m = String(sorgu || '').trim();
  // "yarım yağlı süt" miktar değil, ürün adı
  if (m.length < 3 || !MIKTAR_SOZU.test(m.replace(/yar[ıi]m\s+ya[ğg]l/gi, 'yagl'))) return null;
  const l = ayristir(m).map(pismisiyle), bulunan = l.filter((x) => x.besin || x.su != null);
  return l.some((x) => x.besin) ? { kalemler: bulunan, eksik: l.filter((x) => x.bilinmeyen).map((x) => x.metin) } : null;
}
const kalemGram = (x) => (x.por.ad === 'gram' ? x.mik : x.por.g * x.mik);
const kalemMiktar = (x) => (x.por.ad === 'gram' ? `${sayi(x.mik)} g` : x.mik === 1 ? x.por.ad : /^1\s+/.test(x.por.ad) ? `${ondalik(x.mik)} ${x.por.ad.replace(/^1\s+/, '')}` : `${ondalik(x.mik)} × ${x.por.ad}`);
function aramaKartHtml(a, ogun) {
  const k = a.kalemler.reduce((t, x) => t + (x.besin ? besinDeger(x.besin, kalemGram(x)).k : 0), 0);
  return `<div class="ye-anla" data-anla-kart>
    <div class="ye-anla-liste">${a.kalemler.map((x) => (x.besin
      ? `<div class="ye-anla-satir">${besinKucuk(x.besin, { nokta: false })}<span class="esnek"><b>${esc(x.besin.ad)}</b><span>${esc(kalemMiktar(x))}</span></span><span class="sag-deger">${sayi(besinDeger(x.besin, kalemGram(x)).k)}<span class="birim">kcal</span></span></div>`
      : `<div class="ye-anla-satir"><span class="kf ikonlu" aria-hidden="true">${ikon('damla', 'k')}</span><span class="esnek"><b>Su</b><span>${sayi(x.su)} ml</span></span></div>`)).join('')}</div>
    ${a.eksik.length ? `<p class="ikincil kucuk">Bulunamadı: ${esc(a.eksik.join(', '))}</p>` : ''}
    <div class="ye-anla-alt"><button class="dugme tam" data-anla-ekle><span>${ogunYonelme(ogun)} ekle<span class="por-dugme-k">, ${sayi(k)} kcal</span></span></button><button class="metin-dugme" data-anla-duzenle>Miktarı ya da yemeği düzelt</button></div>
  </div>`;
}
// Şablonu seçili öğüne ekler (yeni kimlik, ekleme anının saati; store.kalemKopya). Dönen: şablon ya da null
export function sablonuEkle(id, tarih, ogun) {
  const t = sablonlar().find((x) => x.id === id);
  if (t) kalemleriEkle(t.kalemler, tarih, ogun);
  return t || null;
}
// Tek satırda söylenen öğün adı: tek öğün adı varsa ona geçilir (bildirimle); yoksa ya da birden çoksa seçili öğün kalır
export function ogunGecisi(satirlar, ogun) {
  const yeni = satirlar.ogun;
  return yeni && yeni !== ogun ? { ogun: yeni, bildirim: `${ogunYonelme(yeni)} yazılacak` } : null;
}
function sablonSatir(t) {
  return `<div class="liste-ogesi sablon-satir">
    <span class="esnek"><b>${esc(t.ad)}</b><span>${esc(kisaOzet(t.kalemler, { kalem: true }))}</span></span>
    <span class="sag-deger">${sayi(kalemToplam(t.kalemler))}<small>kcal</small></span>
    <button class="dugme kucuk-d" data-sablon-ekle="${esc(t.id)}" aria-label="${esc(t.ad)} ekle, ${sayi(kalemToplam(t.kalemler))} kcal">Ekle</button>
  </div>`;
}

export function yemekEkleAc({ tarih, ogun = ogunTahmin(), raf = null }) {
  ambalajYukle(); // markalı ürün kartları için (tembel, bir kez)
  // Y5a: seçili öğünün şablonu varsa ilk sekme "Şablonlarım" (tekrarlanan öğün 2 dokunuş: aç + Ekle)
  let sekme = ilkSekme(ogun);
  let sorgu = '';
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Yemek ekle',
    sinif: 'tam-boy yemek-sayfa as as-yemek ye-ana',
    onKapat: () => document.body.classList.remove('sepet-acik'),
    icerik: `
      <div class="ye-ust">
        <div class="ye-arama" data-arama-hap>
          <div class="ye-arama-alan">
            <span class="ye-arama-simge">${aracSimgesi('ara')}</span>
            <input class="ye-arama-girdi" type="search" aria-label="Yemek ara" placeholder="Yemek ya da ürün ara" enterkeyhint="search" autocomplete="off" data-ara>
            <button type="button" class="ye-temizle" data-temizle aria-label="Aramayı temizle" hidden>${aracSimgesi('temizle', 18)}</button>
          </div>
          <button type="button" class="ye-barkod" data-barkod aria-label="Barkod tara">${aracSimgesi('barkodTara', 22)}<span aria-hidden="true">Barkod</span></button>
        </div>
        <div class="bolumlu" data-ogunler role="group" aria-label="Hangi öğüne">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === ogun}">${o.ad}</button>`).join('')}</div>
      </div>
      <button class="ye-tek-ac" data-tek-ac aria-expanded="false">${ikon('kalem', 'k')}<span class="esnek"><b>${SES ? 'Tek satırda yaz ya da söyle' : 'Tek satırda yaz'}</b></span>${ikon('sag', 'k')}</button>
      <div class="tek-satir" data-tek-kutu hidden>
        <div class="satir">
          <input class="girdi esnek" data-tek placeholder="2 yumurta, 1 simit, 2 çay" enterkeyhint="go" autocomplete="off" aria-label="Tek satırla kayıt">
          ${SES ? `<button class="ikon-dugme dolu" data-mikrofon aria-label="Sesle yaz">${ikon('mikrofon')}</button>` : ''}
          <button class="dugme kucuk-d" data-ayir>Ayır</button>
        </div>
        <div data-onay></div>
      </div>
      <div data-favoriler></div>
      <div class="kt-bolum" data-katalog></div>
      <p class="ye-baslik" data-liste-baslik hidden>Sonuçlar</p>
      <div class="cip-sira" data-sekmeler></div>
      <div class="liste" data-liste></div>
      <div class="uclu">
        <button class="dugme ikincil-d kucuk-d" data-hizli>${ikon('alev', 'k')} Hızlı kalori</button>
        <button class="dugme ikincil-d kucuk-d" data-yeni>${ikon('arti', 'k')} Kendi yemeğin</button>
        <button class="dugme ikincil-d kucuk-d" data-tarif>${ikon('kitap', 'k')} Tarif</button>
      </div>
      <div class="ye-sepet" data-sepet hidden role="status"><span class="esnek" data-sepet-yazi></span><button class="ye-sepet-bitti" data-sepet-bitti>Bitti</button></div>`,
  });
  const liste = sayfa.querySelector('[data-liste]');
  const sekmeler = sayfa.querySelector('[data-sekmeler]');
  const aramaGirdi = sayfa.querySelector('[data-ara]');
  const favKutu = sayfa.querySelector('[data-favoriler]');
  const listeBaslik = sayfa.querySelector('[data-liste-baslik]');
  const katalogKutu = sayfa.querySelector('[data-katalog]');
  // 17 Aralık, kategori gezinmesi (js/katalogEkran.js, tembel): ızgara, bu öğüne uygun, hazır listeler. Modül gelene kadar aynı
  // boyda boş ızgara (kayma yok).
  let K = null;
  const katalogBos = `<div class="bolumlu kt-tur" aria-hidden="true"><span class="cip">Yemekler</span><span class="cip">Market ürünleri</span></div><div class="kt-izgara">${'<span class="kt-kutu bos" aria-hidden="true"><span class="kt-kutu-gorsel"></span><b>&nbsp;</b><span class="kt-sayi">&nbsp;</span></span>'.repeat(12)}</div>`;
  function katalogCiz() {
    katalogKutu.hidden = !!sorgu.trim();
    if (katalogKutu.hidden) return;
    katalogKutu.innerHTML = K ? K.izgaraHtml(undefined, K.turAl()) + K.akilliHtml({ ogun, tarih, tur: K.turAl() }) : katalogBos;
  }
  import('./katalogEkran.js').then((m) => {
    K = m;
    if (!liste.isConnected) return;
    m.uzunBasDinle(katalogKutu);
    katalogCiz();
    m.gorselHazir().then(() => { if (liste.isConnected) katalogCiz(); }).catch(() => {});
    m.agacYukle().then(() => { if (liste.isConnected) katalogCiz(); }).catch(() => {});
  }).catch(() => { katalogKutu.innerHTML = ''; });

  // Favoriler ilk ekranda yatay şerit; dokununca porsiyon açılır
  function favoriCiz() {
    const f = store.get().favori.map(besinBul).filter(Boolean).slice(0, 12);
    favKutu.innerHTML = !sorgu.trim() && f.length ? `<p class="ye-baslik">${ikon('yildiz', 'k')} Favorilerin</p><div class="fav-serit">${f.map((b) => {
      const p = varsayilanPorsiyon(b);
      return `<button class="fav-cip" data-besin="${esc(b.id)}">${besinKucuk(b, { nokta: false })}<span class="fc-yazi"><b>${esc(b.ad)}</b><span>${esc(p.ad)}, ${sayi((b.k * p.g) / 100)} kcal</span></span></button>`;
    }).join('')}</div>` : '';
  }

  function sekmeCiz() {
    const s = store.get();
    // Kategoriler 17 Aralık'tan beri üstteki ızgarada (katalogEkran.js); burada kişisel listeler
    const t = [['sablon', 'Şablonlarım'], ['son', 'Son yediklerin'], ['favori', 'Favoriler'], ['sik', 'Sık yediklerin'], ...(s.ozel.length ? [['benim', 'Benim']] : [])];
    sekmeler.innerHTML = t.map(([id, ad]) => `<button class="cip" data-sekme="${esc(id)}" aria-pressed="${id === sekme}">${esc(ad)}</button>`).join('');
  }

  function listeCiz() {
    const s = store.get();
    let besinler;
    let bos = '';
    favoriCiz();
    katalogCiz();
    listeBaslik.hidden = !sorgu.trim(); // aramada "Sonuçlar"; aksi halde sekme çipleri başlık işini görür
    if (sorgu.trim()) {
      besinler = ara(sorgu);
      sekmeler.style.display = 'none';
      bos = `“${esc(sorgu)}” listede yok.`;
    } else {
      sekmeler.style.display = '';
      if (sekme === 'sablon') {
        // Seçili öğünün şablonları önce
        const l = [...sablonlar()].sort((a, b) => (b.ogun === ogun) - (a.ogun === ogun));
        liste.innerHTML = l.length ? l.map(sablonSatir).join('')
          : bosDurum({ cizim: 'tabak', metin: 'Öğün menüsünden “Şablon olarak kaydet”i seç.' });
        return;
      }
      if (sekme === 'son') { besinler = s.son.map(besinBul).filter(Boolean); bos = 'Eklediğin yemekler burada görünecek. Aramayı ya da kategorileri kullan.'; }
      else if (sekme === 'favori') { besinler = s.favori.map(besinBul).filter(Boolean); bos = 'Yemeğin sayfasındaki yıldıza dokunarak favori ekle.'; }
      else if (sekme === 'sik') { besinler = sikYenenler(s.gunler, tarih).map(besinBul).filter(Boolean); bos = 'Son 30 günde iki kez ve daha çok yediklerin burada görünecek.'; }
      else if (sekme === 'benim') besinler = s.ozel;
      else besinler = FOODS.filter((b) => b.kat === sekme && !pismemis(b));
    }
    const coz = (m) => m.replace(/&[^;]+;/g, (x) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }[x] || x));
    // 119/ogunler: aramada bulunamazsa boş durumun tek düğmesi aranan adla "Kendi yemeğin"i açar
    // Aramada yemekler ve market ürünleri ayrı başlıklarla; en iyi eşleşmenin grubu önce (1.20.1)
    const grupla = sorgu.trim() && besinler.some((b) => b.barkod !== undefined) && besinler.some((b) => b.barkod === undefined);
    listeBaslik.hidden = listeBaslik.hidden || grupla;
    let html = grupla ? (() => {
      const y = besinler.filter((b) => b.barkod === undefined), u = besinler.filter((b) => b.barkod !== undefined);
      const g = [['Yemekler', y], ['Market ürünleri', u]];
      if (besinler[0].barkod !== undefined) g.reverse();
      return g.map(([ad, l]) => `<p class="ye-baslik ye-grup">${ad} <span>${sayi(l.length)}</span></p>${l.map((b) => besinSatir(b, { ekle: true })).join('')}`).join('');
    })() : besinler.length ? besinler.map((b) => besinSatir(b, { ekle: true })).join('')
      : bosDurum({ cizim: 'tabak', metin: coz(bos), ...(sorgu.trim() ? { eylem: 'data-yeni', dugme: 'Kendin ekle' } : {}) });
    if (sorgu.trim().length >= 3) {
      html += `<button class="dugme hayalet kucuk-d ye-cevrimici" data-cevrimici>${ikon('ara', 'k')} Paketli ürünlerde ara (Open Food Facts)</button>`;
    }
    // 119/ogunler: renk noktalarının açıklama satırı (ve "?") kaldırıldı; noktanın adı porsiyon ekranında yazılı
    // Kolaylık turu: miktarlı ya da çok yemekli yazı → üstte hazır kart. Hiç eşleşme yoksa "listede yok" boş durumu çıkmaz.
    const anla = aramaKalemleri(sorgu);
    if (anla) { html = aramaKartHtml(anla, ogun) + (besinler.length ? html : ''); if (!besinler.length) listeBaslik.hidden = true; }
    liste.innerHTML = html;
  }

  sekmeCiz();
  listeCiz();
  // Fotoğraf kaydı gelince liste ve favoriler fotoğraflı yeniden çizilir (ilk açılışta bir kez)
  if (!gorsel) gorselYukle().then((m) => { if (m && liste.isConnected) listeCiz(); });
  // Markalı ürünler (js/paketli.js) henüz gelmediyse getir; gelince liste ve arama sonucu yenilenir
  // Arama dizini (~4.500 kayıt) ilk tuşa kalmasın: ürünler hazır olunca boşta kurulur
  const dizinKur = () => (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(() => { if (liste.isConnected) aramaDizini(); });
  if (!paketliHazir()) paketliYukle().then(() => { if (liste.isConnected) listeCiz(); dizinKur(); }).catch(() => {});
  else dizinKur();

  // 119/ogunler: "+" ile eklenenler (Geri al ile çıkarılabilir); altta "N kalem eklendi" ve Bitti
  const sepet = { n: 0, k: 0 };
  const sepetKutu = sayfa.querySelector('[data-sepet]');
  const sepetCiz = () => {
    sepetKutu.hidden = !sepet.n;
    document.body.classList.toggle('sepet-acik', !!sepet.n); // bildirim ("Geri al") sepet çubuğunun üstünde dursun
    sayfa.querySelector('[data-sepet-yazi]').innerHTML = `<b>${sepet.n}</b> kalem eklendi, ${sayi(sepet.k)} kcal`;
  };
  function tekDokun(dugme) {
    const besin = besinBul(dugme.dataset.tekDokun) || cevrimiciOnbellek.get(dugme.dataset.tekDokun);
    if (!besin) return;
    besinEkle(besin);
    dugme.classList.remove('eklendi'); void dugme.offsetWidth; dugme.classList.add('eklendi');
  }
  // Varsayılan porsiyonu seçili öğüne ekler (listedeki ve kategori sayfasındaki "+"); sepet ve Geri al ortak
  function besinEkle(besin) {
    const kayit = varsayilanEkle(besin, { tarih, ogun });
    sepet.n++; sepet.k += kayit.k; sepetCiz();
    titret(15);
    bildir(`${ogunYonelme(ogun)} eklendi: ${besin.ad}, ${sayi(kayit.k)} kcal`, {
      geriAl: () => {
        store.guncelle(() => { for (const o of OGUNLER) gun(tarih).ogun[o.id] = gun(tarih).ogun[o.id].filter((x) => x.id !== kayit.id); });
        sepet.n = Math.max(0, sepet.n - 1); sepet.k = Math.max(0, sepet.k - kayit.k); if (sepetKutu.isConnected) sepetCiz();
      },
    });
    return kayit;
  }

  // ---- Tek satırla kayıt: ayrıştır → onay listesi → tek "Ekle"
  const tekGirdi = sayfa.querySelector('[data-tek]');
  const onay = sayfa.querySelector('[data-onay]');
  let satirlar = [];
  const satirGram = (x) => (x.por.ad === 'gram' ? x.mik : x.por.g * x.mik);
  const porSecenekleri = (b) => [...(b.por || []).map(([ad, g]) => ({ ad, g })), ...elOlculeri(b).map((x) => ({ ad: x.etiket, g: x.g })), { ad: 'gram', g: 1 }];
  function onayCiz() {
    if (!satirlar.length) { onay.innerHTML = ''; return; }
    let toplam = 0;
    const html = satirlar.map((x, i) => {
      if (x.bilinmeyen) return `<div class="onay-satir bilinmeyen"><span class="esnek">“${esc(x.metin)}” anlaşılamadı</span><button class="metin-dugme kucuk" data-onay-ara="${i}">Ara</button><button class="ikon-dugme" data-onay-cikar="${i}" aria-label="Çıkar">${ikon('kapat', 'k')}</button></div>`;
      if (x.su != null) return `<div class="onay-satir"><span class="esnek"><b>Su</b><span>${esc(x.metin)}</span></span><input class="girdi mini" inputmode="numeric" data-onay-su="${i}" value="${x.su}" aria-label="Su (ml)"><span class="birim">ml</span><button class="ikon-dugme" data-onay-cikar="${i}" aria-label="Çıkar">${ikon('kapat', 'k')}</button></div>`;
      const d = besinDeger(x.besin, satirGram(x));
      toplam += d.k;
      return `<div class="onay-satir">
        <button class="esnek onay-ad" data-onay-degistir="${i}"><b>${esc(x.besin.ad)}</b><span>“${esc(x.metin)}”, değiştir</span></button>
        <button class="ikon-dugme" data-onay-cikar="${i}" aria-label="Çıkar">${ikon('kapat', 'k')}</button>
        <input class="girdi mini" inputmode="decimal" data-onay-mik="${i}" value="${ondalik(x.mik)}" aria-label="Miktar">
        <select class="girdi mini por" data-onay-por="${i}" aria-label="Porsiyon">${porSecenekleri(x.besin).map((p) => `<option ${p.ad === x.por.ad ? 'selected' : ''}>${esc(p.ad)}</option>`).join('')}</select>
        <span class="onay-kcal">${sayi(d.k)} kcal</span>
      </div>`;
    }).join('');
    const eklenecek = satirlar.filter((x) => !x.bilinmeyen).length;
    onay.innerHTML = `<div class="onay-liste">${html}</div>
      <button class="dugme tam" data-onay-ekle ${eklenecek ? '' : 'disabled'}><span>${ogunYonelme(ogun)} ekle<span class="por-dugme-k">, ${sayi(toplam)} kcal</span></span></button>`;
  }
  function ayir() {
    const m = tekGirdi.value.trim();
    if (!m) return;
    satirlar = ayristir(m);
    // "kuşlukta", "akşam yemeğinde" gibi tek öğün adı söylendiyse öğün seçimi ona geçer ve kısa bildirim çıkar
    const gec = ogunGecisi(satirlar, ogun);
    if (gec) {
      ogun = gec.ogun;
      sayfa.querySelectorAll('.ye-ust [data-ogun]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.ogun === ogun));
      bildir(gec.bildirim);
    }
    onayCiz();
  }
  tekGirdi.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ayir(); } });
  onay.addEventListener('change', (e) => {
    const mi = e.target.dataset.onayMik, pi = e.target.dataset.onayPor, si = e.target.dataset.onaySu;
    if (mi != null) { const v = okuSayi(e.target.value); if (v > 0) satirlar[mi].mik = v; }
    if (pi != null) {
      const x = satirlar[pi];
      const yeni = porSecenekleri(x.besin).find((p) => p.ad === e.target.value);
      const g = satirGram(x);
      x.por = yeni;
      x.mik = yeni.ad === 'gram' ? Math.round(g) : 1;
    }
    if (si != null) { const v = parseInt(e.target.value, 10); if (v > 0) satirlar[si].su = v; }
    onayCiz();
  });
  // l: ayrıştırılmış satırlar. Dönen: { n, k, geriAl }
  function ayrikEkle(l) {
    const ekle = l.filter((x) => x.besin), idler = ekle.map(() => uid());
    const su = l.filter((x) => x.su != null).reduce((a, x) => a + x.su, 0);
    store.guncelle((s) => {
      const g = gun(tarih);
      ekle.forEach((x, i) => {
        const gram = satirGram(x);
        g.ogun[ogun].push({ id: idler[i], fid: x.besin.id, ad: x.besin.ad, g: Math.round(gram), por: x.por.ad, mik: x.mik, ...besinDeger(x.besin, gram), ...saatEk(tarih) });
        s.son = [x.besin.id, ...s.son.filter((y) => y !== x.besin.id)].slice(0, 40);
      });
      if (su) g.su = (g.su || 0) + su;
    });
    titret(15);
    const k = ekle.reduce((a, x) => a + besinDeger(x.besin, satirGram(x)).k, 0);
    const sonuc = { n: ekle.length, k, geriAl: () => { kalemleriCikar(idler, tarih); if (su) store.guncelle(() => { const g = gun(tarih); g.su = Math.max(0, (g.su || 0) - su); }); } };
    sonuc.yazi = `${ogunYonelme(ogun)} ${ekle.length} kalem eklendi, ${sayi(k)} kcal${su ? `, ${sayi(su)} ml su` : ''}`;
    return sonuc;
  }
  function satirlariEkle() {
    const r = ayrikEkle(satirlar);
    bildir(r.yazi, { geriAl: r.geriAl });
    satirlar = []; tekGirdi.value = ''; onayCiz();
    kapat();
  }
  // Aramadaki hazır kart: ekler, aramayı boşaltır; seçici açık kalır (sıradaki yemek yazılabilsin)
  function anlaEkle() {
    const a = aramaKalemleri(sorgu);
    if (!a) return;
    const r = ayrikEkle(a.kalemler);
    sepet.n += r.n; sepet.k += r.k; sepetCiz();
    bildir(r.yazi, { geriAl: () => { r.geriAl(); sepet.n = Math.max(0, sepet.n - r.n); sepet.k = Math.max(0, sepet.k - r.k); if (sepetKutu.isConnected) sepetCiz(); } });
    aramaGirdi.value = ''; sorgu = ''; temizleCiz(); sekmeCiz(); listeCiz();
  }
  function degistirAc(i) {
    const x = satirlar[i];
    const { sayfa: s2, kapat: k2 } = sayfaAc({
      baslik: 'Hangi yemek?', sinif: 'as as-yemek',
      icerik: `<div class="arama">${ikon('ara')}<input class="girdi" type="search" data-d-ara value="${esc(x.besin?.ad || x.metin)}"></div><div class="liste" data-d-liste></div>`,
    });
    const inp = s2.querySelector('[data-d-ara]');
    const ciz = () => { s2.querySelector('[data-d-liste]').innerHTML = ara(inp.value, 30).map((x) => besinSatir(x)).join('') || '<div class="bos-durum">Bulunamadı</div>'; };
    ciz();
    inp.addEventListener('input', ciz);
    s2.addEventListener('click', (e) => {
      const b = e.target.closest('[data-besin]');
      if (!b) return;
      const besin = besinBul(b.dataset.besin);
      const p0 = besin.por?.[0] || ['100 g', 100];
      satirlar[i] = { metin: x.metin, besin, por: { ad: p0[0], g: p0[1] }, mik: 1 };
      k2(); onayCiz();
    });
  }
  const sesleYaz = (d) => import('./ses.js').then((m) => m.sesleYaz(d, tekGirdi, ayir)).catch(() => bildir('Ses anlaşılamadı; yazarak dene'));

  let z;
  // 17 Aralık: yazarken temizle düğmesi; hapın boş yerine dokununca arama odaklanır
  const temizleD = sayfa.querySelector('[data-temizle]');
  const temizleCiz = () => { temizleD.hidden = !aramaGirdi.value; };
  temizleD.addEventListener('click', () => { aramaGirdi.value = ''; sorgu = ''; temizleCiz(); listeCiz(); aramaGirdi.focus(); });
  sayfa.querySelector('.ye-arama-alan').addEventListener('click', (e) => { if (!e.target.closest('button')) aramaGirdi.focus(); });
  aramaGirdi.addEventListener('input', () => {
    temizleCiz();
    clearTimeout(z);
    z = setTimeout(() => { sorgu = aramaGirdi.value; listeCiz(); }, 120);
  });

  // Tarifli ya da fotoğraflı yemekte önce ayrıntı sayfası (KOC_PAKETI §5.5); diğerlerinde doğrudan porsiyon. Ayrıntı modülleri
  // ilk yüklemede yok (tarifler.js'i çeker); küçük görsel kaydı dokununca, ayrıntı yalnız gerekirse yüklenir.
  function besinAc(besin) {
    if (!besin) return;
    const onBitti = () => { aramaGirdi.value = ''; sorgu = ''; sekmeCiz(); listeCiz(); };
    import('./yemekGorsel.js')
      .then((G) => (G.AYRINTILI.has(besin.id) && FOODS.includes(besin) ? import('./besinAyrinti.js').then((B) => B.besinAyrintiAc(besin, { tarih, ogun, onBitti, porsiyonAc })) : porsiyonAc(besin, { tarih, ogun, onBitti })))
      .catch(() => porsiyonAc(besin, { tarih, ogun, onBitti }));
  }
  sayfa.addEventListener('click', async (e) => {
    const ta = e.target.closest('[data-tek-ac]');
    if (ta) {
      const kutu = sayfa.querySelector('[data-tek-kutu]');
      kutu.hidden = !kutu.hidden;
      ta.setAttribute('aria-expanded', String(!kutu.hidden));
      if (!kutu.hidden) tekGirdi.focus();
      return;
    }
    if (e.target.closest('[data-ayir]')) { ayir(); return; }
    const mk = e.target.closest('[data-mikrofon]');
    if (mk) { sesleYaz(mk); return; }
    if (e.target.closest('[data-onay-ekle]')) { satirlariEkle(); return; }
    if (e.target.closest('[data-anla-ekle]')) { anlaEkle(); return; }
    if (e.target.closest('[data-anla-duzenle]')) {
      // Aynı yazı satır satır düzeltme kutusuna geçer
      const kutu = sayfa.querySelector('[data-tek-kutu]');
      kutu.hidden = false; sayfa.querySelector('[data-tek-ac]').setAttribute('aria-expanded', 'true');
      tekGirdi.value = sorgu; ayir();
      aramaGirdi.value = ''; sorgu = ''; temizleCiz(); listeCiz();
      kutu.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' });
      return;
    }
    const cx = e.target.closest('[data-onay-cikar]');
    if (cx) { satirlar.splice(+cx.dataset.onayCikar, 1); onayCiz(); return; }
    const dg = e.target.closest('[data-onay-degistir]');
    if (dg) { degistirAc(+dg.dataset.onayDegistir); return; }
    const oa = e.target.closest('[data-onay-ara]');
    if (oa) { aramaGirdi.value = satirlar[+oa.dataset.onayAra].metin; sorgu = aramaGirdi.value; listeCiz(); aramaGirdi.scrollIntoView({ block: 'center' }); return; }
    const o = e.target.closest('[data-ogun]');
    if (o) { ogun = o.dataset.ogun; sayfa.querySelectorAll('[data-ogun]').forEach((x) => x.setAttribute('aria-pressed', x === o)); onayCiz(); katalogCiz(); if (sorgu.trim() ? aramaKalemleri(sorgu) : sekme === 'sablon') listeCiz(); return; }
    const se = e.target.closest('[data-sablon-ekle]');
    if (se) {
      const t = sablonlar().find((x) => x.id === se.dataset.sablonEkle);
      if (!t) return;
      const idler = kalemleriEkle(t.kalemler, tarih, ogun);
      titret(15);
      bildir(`${ogunYonelme(ogun)} eklendi: ${t.ad}, ${sayi(kalemToplam(t.kalemler))} kcal`, { geriAl: () => kalemleriCikar(idler, tarih) });
      kapat();
      return;
    }
    const sk = e.target.closest('[data-sekme]');
    if (sk) { sekme = sk.dataset.sekme; sekmeCiz(); listeCiz(); return; }
    const td = e.target.closest('[data-tek-dokun]');
    if (td) { tekDokun(td); return; }
    if (e.target.closest('[data-sepet-bitti]')) { kapat(); return; }
    // Yemekler / Market ürünleri sekmesi (1.20.1): seçim hatırlanır, ızgara ve hazır listeler sekmeye göre
    const tr = e.target.closest('[data-tur]');
    if (tr && K) { if (tr.dataset.tur !== K.turAl()) { K.turKoy(tr.dataset.tur); katalogCiz(); } return; }
    // Hazır menü (1.20.1): ayrıntı sayfası; "Hepsini ekle" şablon gibi ekler (sepet, geri al, seçici kapanır)
    const ms = e.target.closest('[data-menu-set]');
    if (ms && K) {
      K.menuSetAc({ id: ms.dataset.menuSet, ogun, tarih, ekle: (kalemler, ad, k) => {
        const once = gun(tarih).ogun[ogun].length;
        kalemleriEkle(kalemler, tarih, ogun);
        const ids = gun(tarih).ogun[ogun].slice(once).map((x) => x.id);
        titret(15);
        bildir(`${ogunYonelme(ogun)} eklendi: ${ad}, ${sayi(k)} kcal`, { geriAl: () => store.guncelle(() => { gun(tarih).ogun[ogun] = gun(tarih).ogun[ogun].filter((x) => !ids.includes(x.id)); }) });
        kapat();
      } });
      return;
    }
    // Süzgeçler (1.20.1): dokunulan süzgeç seçili açılır, sayfada başkaları da eklenir; (?) ölçütleri gösterir
    if (e.target.closest('[data-sz-bilgi]') && K) { K.suzgecBilgiAc(); return; }
    const sz = e.target.closest('[data-suzgec]');
    if (sz && K) {
      K.agacYukle().then(() => K.kategoriAc({ suzgec: [sz.dataset.suzgec], tur: K.turAl(), ogunAl: () => ogun, besinAc, hizliEkle: besinEkle })).catch(() => {});
      return;
    }
    const kt = e.target.closest('[data-kat-ac], [data-koleksiyon]');
    if (kt && K) {
      const tur = kt.dataset.kolTur || (kt.dataset.katAc ? K.turAl() : null);
      K.agacYukle().then(() => K.kategoriAc({ ust: kt.dataset.katAc || null, koleksiyon: kt.dataset.koleksiyon || null, ogunAl: () => ogun, besinAc, hizliEkle: besinEkle, tur })).catch(() => {});
      return;
    }
    const b = e.target.closest('[data-besin]');
    if (b) { besinAc(besinBul(b.dataset.besin) || cevrimiciOnbellek.get(b.dataset.besin)); return; }
    if (e.target.closest('[data-hizli]')) { hizliEkleAc({ tarih, ogun }); return; }
    if (e.target.closest('[data-yeni]')) { ozelYemekAc({ baslangic: { ad: sorgu }, onKaydet: (yb) => { sekmeCiz(); listeCiz(); porsiyonAc(yb, { tarih, ogun }); } }); return; }
    if (e.target.closest('[data-barkod]')) { barkodAc({ tarih, ogun, elleAra: (q = '') => { aramaGirdi.value = q; sorgu = q; temizleCiz(); listeCiz(); aramaGirdi.focus(); } }); return; }
    if (e.target.closest('[data-tarif]')) { import('./tarifEkran.js').then((m) => m.tarifAc(null, { tarih, ogun })); return; }
    if (e.target.closest('[data-cevrimici]')) {
      const d = e.target.closest('[data-cevrimici]');
      d.disabled = true; d.textContent = 'Aranıyor…';
      try {
        const sonuc = await offAra(sorgu);
        d.remove();
        liste.insertAdjacentHTML('beforeend', sonuc.length
          ? `<p class="bolum-baslik">Open Food Facts</p>${sonuc.map((x) => besinSatir(x, { ekle: true })).join('')}`
          : '<div class="bos-durum">Paketli ürünlerde de bulunamadı. “Kendi yemeğin” ile ekleyebilirsin.</div>');
      } catch {
        d.disabled = false; d.textContent = 'Bağlantı yok, tekrar dene';
      }
    }
  });
  setTimeout(() => { if (window.innerWidth >= 900) aramaGirdi.focus(); }, 250);
  // Ayrıntı sayfası modülleri arkadan önceden yüklensin: yemeğe dokununca sayfa beklemeden açılır (ilk yükleme listesi değişmez).
  setTimeout(() => { import('./yemekGorsel.js').then(() => import('./besinAyrinti.js')).catch(() => {}); }, 300);
  // Mebran'ın sayım kartından gelen raf: ekran açılır açılmaz o kategori sayfası (js/mebraSayimKart.js)
  if (raf) import('./katalogEkran.js').then((Y) => Y.agacYukle().then(() => Y.kategoriAc({ ust: raf.ust, alt: raf.alt || null, tur: raf.tur || null, ogunAl: () => ogun, besinAc, hizliEkle: besinEkle }))).catch(() => {});
  return { kapat };
}

// ---------- Porsiyon ----------
export function porsiyonAc(besin, { tarih, ogun = ogunTahmin(), kayit = null, onBitti }) {
  const eller = elOlculeri(besin).map((x) => ({ ad: x.etiket, g: x.g, el: x.tur }));
  const porlar = [...(besin.por || []).map(([ad, g]) => ({ ad, g })), ...eller, { ad: 'gram', g: 1 }];
  let secili = ilkPorsiyonSira(besin);
  let miktar = 1;
  if (kayit) {
    const i = porlar.findIndex((p) => p.ad === kayit.por);
    secili = i >= 0 ? i : porlar.length - 1;
    miktar = kayit.mik ?? (secili === porlar.length - 1 ? kayit.g : 1);
    ogun = kayit.ogun || ogun;
  } else if (!besin.por?.length) {
    secili = 0; miktar = 100;
  }
  const s = store.get();
  let favori = s.favori.includes(besin.id);

  const { sayfa, kapat } = sayfaAc({
    baslik: besin.ad,
    sinif: 'por-sayfa as as-yemek',
    icerik: `
      <div class="por-ust">
        ${'barkod' in besin ? `<figure class="por-temsili" role="img" aria-label="${esc(besin.ad)}, ${TEMSILI.toLocaleLowerCase('tr')}"><span class="por-foto" data-por-foto>${besinKucuk(besin, { nokta: false })}</span><figcaption>${TEMSILI}</figcaption></figure>` : `<span class="por-foto" data-por-foto>${besinKucuk(besin, { nokta: false })}</span>`}
        <div class="por-ozet" data-onizleme aria-live="polite"></div>
        <button class="ikon-dugme" data-favori aria-label="Favori" aria-pressed="${favori}">${ikon('yildiz')}</button>
      </div>
      <div class="por-makro" data-por-makro></div>
      <p class="por-meta">${tuzlu(besin) ? '<span class="rozet tuzlu">tuzlu</span>' : ''}<span class="por-yog"><i class="yogunluk ${yogunluk(besin)}"></i>${YOGUNLUK_AD[yogunluk(besin)]}</span>${AD_NOT[besin.id] ? `<span>${esc(AD_NOT[besin.id])}</span>` : ''}<span>100 g, ${sayi(besin.k)} kcal${besin.marka ? ', ' + esc(besin.marka) : ''}</span></p>
      ${besin.yk ? `<p class="por-atif">${YAKLASIK_NOT}</p>` : 'barkod' in besin ? `<p class="por-atif" data-por-atif>${degerKaynagi(besin)}</p>` : kaynakSatiri(besin)}
      <div class="alan"><span class="etiket">Porsiyon</span><div class="cip-sira" data-porlar></div></div>
      ${eller.length ? `<div class="alan"><div class="satir arasi"><span class="etiket">Tartın yoksa elinle ölç</span><button class="metin-dugme kucuk" data-el-rehber>Nasıl?</button></div><div class="el-kartlar" data-eller></div></div>` : ''}
      <div class="alan por-miktar"><span class="etiket" data-miktar-etiket>Miktar</span>
        <div class="adimlayici por-buyuk" data-adimlayici>
          <button class="ikon-dugme" data-azalt data-tekrarla aria-label="Azalt">${ikon('eksi')}</button>
          <div class="pb-orta"><input class="girdi" inputmode="decimal" data-miktar aria-label="Miktar"><span class="pb-birim" data-miktar-birim></span></div>
          <button class="ikon-dugme" data-artir data-tekrarla aria-label="Artır">${ikon('arti')}</button>
        </div>
        <div data-gram-cetvel></div>
      </div>
      <div class="alan"><span class="etiket">Öğün</span><div class="bolumlu ogun-secici" role="group" aria-label="Öğün">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === ogun}">${o.ad}</button>`).join('')}</div></div>
      <div class="satir por-alt eylem-alt" style="gap:var(--b-3)">
        ${kayit ? `<button class="dugme tehlike" data-sil aria-label="Sil">${ikon('sil')}</button>` : ''}
        <button class="dugme esnek" data-kaydet><span><span data-kaydet-ad>${kayit ? 'Kaydet' : ekleYazisi(ogun)}</span><span class="por-dugme-k" data-kaydet-k></span></span></button>
      </div>
      ${besin.barkod !== undefined ? '<div data-urun-icerik></div>' : ''}
      <div data-ders-yer></div>`,
  });
  // 17 Aralık: markalı ürünün içerik bölümü (js/urunIcerik.js ve verisi tembel; en altta olduğu için geç gelmesi kaydırmaz)
  const icerikYer = sayfa.querySelector('[data-urun-icerik]');
  const kaynakYer = sayfa.querySelector('[data-besin-kaynak]'); // tembel: ilk açılış ağırlaşmasın
  if (kaynakYer) import('./besinKaynak.js').then((m) => { kaynakYer.textContent = m.kaynakNotu(besin.id); }).catch(() => kaynakYer.remove());
  if (icerikYer) import('./urunIcerik.js').then((m) => m.icerikKur(icerikYer, besin)).catch(() => icerikYer.remove());
  // Koç paketi 3: ilgili mutfak dersi (çay, içecek, döner…) düğmelerin altında kısa bilgi kutusu. Ders modülü tembel yüklenir
  // (ilk yükleme sınırı); kutu en altta olduğu için geç gelmesi hiçbir şeyi kaydırmaz.
  import('./dersler.js').then((d) => { const yer = sayfa.querySelector('[data-ders-yer]'); if (yer) yer.outerHTML = d.besinDersKutusu(besin); }).catch(() => {});

  const porKutu = sayfa.querySelector('[data-porlar]');
  const miktarG = sayfa.querySelector('[data-miktar]');
  const onizleme = sayfa.querySelector('[data-onizleme]');
  const gramModu = () => secili === porlar.length - 1;
  const gram = () => (gramModu() ? miktar : porlar[secili].g * miktar);

  const elKutu = sayfa.querySelector('[data-eller]');
  const cetvelKutu = sayfa.querySelector('[data-gram-cetvel]');
  const adimlayici = sayfa.querySelector('[data-adimlayici]');
  let cetvelModu = null;
  // Gramda klavye yerine cetvel (R5): 0–1000 g, 5 g adım. Cetvel modülü yalnızca gerekince yüklenir.
  async function gramCetveli() {
    if (!gramModu()) { cetvelKutu.innerHTML = ''; cetvelModu = null; adimlayici.hidden = false; return; }
    if (cetvelModu) return;
    cetvelModu = 'yukleniyor';
    const c = await import('./cetvel.js');
    if (!gramModu()) { cetvelModu = null; return; }
    cetvelKutu.innerHTML = c.cetvel({ id: 'por-gram', birim: 'g', min: 0, max: 1000, adim: 5, deger: Math.min(1000, Math.round(miktar / 5) * 5), etiket: 'Miktar (gram)' });
    adimlayici.hidden = true;
    cetvelModu = 'hazir';
    c.cetvelBagla(cetvelKutu, (_, v) => { if (v > 0 && gramModu()) { miktar = v; miktarG.value = ondalik(v); onizlemeCiz(); } });
  }
  function ciz() {
    const cip = (p, i) => `<button class="cip" data-por="${i}" aria-pressed="${i === secili}">${esc(p.ad === 'gram' ? 'Gram' : p.ad)}</button>`;
    porKutu.innerHTML = porlar.map((p, i) => (p.el ? '' : cip(p, i))).join('');
    if (elKutu) elKutu.innerHTML = porlar.map((p, i) => (p.el ? `<button class="el-kart" data-por="${i}" aria-pressed="${i === secili}">${elFoto(p.el)}<b>${esc(EL[p.el].ad)}</b><span>≈ ${sayi(p.g)} g</span></button>` : '')).join('');
    const pAd = porlar[secili].ad.replace(/^1\s+/, '');
    // "100 g" gibi sayıyla başlayan porsiyonda "Kaç 100 g? 1 100 g = 100 g" okunmuyordu
    sayfa.querySelector('[data-miktar-etiket]').textContent = gramModu() ? 'Miktar (gram)' : /^\d/.test(pAd) ? `Kaç tane ${pAd}?` : `Kaç ${pAd}? 1 ${pAd} = ${sayi(porlar[secili].g)} g`;
    sayfa.querySelector('[data-miktar-birim]').textContent = gramModu() ? 'gram' : porlar[secili].ad.replace(/^1\s+/, '');
    if (document.activeElement !== miktarG) miktarG.value = ondalik(miktar);
    onizlemeCiz();
    gramCetveli();
  }
  // 119/ogunler: kalori en üstte büyük (miktar değişince eski değerden sayar), makrolar üç küçük karo, "Ekle" kaloriyi taşır
  const makroKutu = sayfa.querySelector('[data-por-makro]');
  const dugmeK = sayfa.querySelector('[data-kaydet-k]');
  let sonK = null, sayZaman = 0;
  function onizlemeCiz() {
    const d = besinDeger(besin, gram());
    const k = Math.round(d.k);
    if (!onizleme.firstElementChild) onizleme.innerHTML = `<div class="buyuk-sayi"><span data-por-k></span><span class="birim">kcal</span></div><span class="por-gram" data-por-g></span>`;
    const kEl = onizleme.querySelector('[data-por-k]');
    onizleme.querySelector('[data-por-g]').textContent = `${sayi(gram())} g`;
    cancelAnimationFrame(sayZaman);
    if (sonK == null || sonK === k || azHareket()) kEl.textContent = sayi(k);
    else {
      const a = sonK, t0 = performance.now();
      const adim = (t) => { const o = Math.min(1, (t - t0) / 320), e = 1 - (1 - o) ** 3; kEl.textContent = sayi(Math.round(a + (k - a) * e)); if (o < 1) sayZaman = requestAnimationFrame(adim); };
      sayZaman = requestAnimationFrame(adim);
    }
    sonK = k;
    makroKutu.innerHTML = [['Protein', d.p, 'protein', 4], ['Karbonhidrat', d.c, 'karb', 4], ['Yağ', d.f, 'yag', 9]]
      .map(([ad, v, r, kat]) => `<span class="pm" style="--pm-renk:var(--${r});--o:${d.k ? Math.min(100, Math.round((v * kat * 100) / d.k)) : 0}%"><i aria-hidden="true"></i><span>${ad}</span><b>${ondalik(v)}<span class="birim">g</span></b></span>`).join('')
      + `<span class="pm-alt">Lif ${besin.lt ? 'yaklaşık ' : ''}${ondalik(d.l)} g, ${besin.sk != null ? `şeker ${ondalik((besin.sk * gram()) / 100)} g, ` : ''}sodyum ${besin.st ? 'yaklaşık ' : ''}${sayi(d.s)} mg${besin.th ? '. Değerler tahmini' : ''}</span>`;
    dugmeK.textContent = `, ${sayi(k)} kcal`;
  }
  if (!gorsel) gorselYukle().then((m) => { const y = sayfa.querySelector('[data-por-foto]'); if (m && y) y.innerHTML = besinKucuk(besin, { nokta: false }); });
  ciz();

  const adimBoyu = () => (gramModu() ? (miktar >= 100 ? 25 : 10) : miktar < 1 || (miktar === 1 && false) ? 0.25 : 0.5);
  sayfa.addEventListener('click', (e) => {
    const p = e.target.closest('[data-por]');
    if (p) {
      const yeni = +p.dataset.por;
      const g = gram();
      secili = yeni;
      miktar = gramModu() ? Math.round(g) : 1;
      cetvelKutu.innerHTML = ''; cetvelModu = null;
      ciz(); return;
    }
    if (e.target.closest('[data-el-rehber]')) { elRehberiAc(eller); return; }
    if (e.target.closest('[data-artir]')) { miktar = +(miktar + adimBoyu()).toFixed(2); titret(); ciz(); return; }
    if (e.target.closest('[data-azalt]')) { const a = gramModu() ? adimBoyu() : miktar <= 1 ? 0.25 : 0.5; miktar = Math.max(gramModu() ? 5 : 0.25, +(miktar - a).toFixed(2)); titret(); ciz(); return; }
    const o = e.target.closest('[data-ogun]');
    if (o) {
      ogun = o.dataset.ogun; sayfa.querySelectorAll('[data-ogun]').forEach((x) => x.setAttribute('aria-pressed', x === o));
      if (!kayit) sayfa.querySelector('[data-kaydet-ad]').textContent = ekleYazisi(ogun);
      return;
    }
    const f = e.target.closest('[data-favori]');
    if (f) {
      favori = !favori;
      f.setAttribute('aria-pressed', favori);
      store.guncelle((s) => {
        s.favori = s.favori.filter((x) => x !== besin.id);
        if (favori) s.favori.unshift(besin.id);
      });
      bildir(favori ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
      return;
    }
    if (e.target.closest('[data-sil]')) {
      kayitSil(tarih, kayit);
      kapat(); onBitti?.(); return;
    }
    if (e.target.closest('[data-kaydet]')) {
      if (!(gram() > 0)) { alanHatasi(miktarG, 'Ne kadar yediğini yaz.'); return; }
      const d = besinDeger(besin, gram());
      const yeni = { id: kayit?.id || uid(), fid: besin.id, ad: besin.ad, g: Math.round(gram()), por: porlar[secili].ad, mik: miktar, ...d, ...(kayit ? koruKoc(kayit) : saatEk(tarih)) };
      // Barkod/çevrimiçi sonuçları kalıcı listeye al ki geçmişte açılabilsin.
      store.guncelle((s) => {
        if (!FOODS.some((x) => x.id === besin.id) && !s.ozel.some((x) => x.id === besin.id)) s.ozel.unshift(besin);
        const g = gun(tarih);
        if (kayit) {
          for (const o of OGUNLER) g.ogun[o.id] = g.ogun[o.id].filter((x) => x.id !== kayit.id);
        }
        g.ogun[ogun].push(yeni);
        s.son = [besin.id, ...s.son.filter((x) => x !== besin.id)].slice(0, 40);
      });
      titret(15);
      // Kolaylık turu: ekleme ve düzeltme geri alınabilir (düzeltmede eski kayıt eski öğününe döner)
      const eski = kayit ? { ...kayit } : null, eskiOgun = kayit?.ogun;
      if (eski) delete eski.ogun;
      bildir(kayit ? 'Güncellendi' : `${ogunYonelme(ogun)} eklendi: ${besin.ad}, ${sayi(d.k)} kcal`, { geriAl: () => {
        kalemleriCikar([yeni.id], tarih);
        if (eski && eskiOgun) store.guncelle(() => { gun(tarih).ogun[eskiOgun].push(eski); });
      } });
      kapat(); onBitti?.();
    }
  });
  miktarG.addEventListener('input', () => {
    const v = okuSayi(miktarG.value);
    if (v > 0) { miktar = v; onizlemeCiz(); }
  });
  miktarG.addEventListener('blur', ciz);
}

export function kayitSil(tarih, kayit) {
  let yedek = null;
  store.guncelle((s) => {
    const g = gun(tarih);
    for (const o of OGUNLER) {
      const i = g.ogun[o.id].findIndex((x) => x.id === kayit.id);
      if (i >= 0) { yedek = { ogun: o.id, i, kayit: g.ogun[o.id][i] }; g.ogun[o.id].splice(i, 1); }
    }
  });
  if (yedek) bildir(`${kayit.ad} silindi`, {
    geriAl: () => store.guncelle(() => { gun(tarih).ogun[yedek.ogun].splice(yedek.i, 0, yedek.kayit); }),
  });
}

// ---------- Hızlı kalori ----------
// Kayıt: kalori 1–9999 kcal; açıklama isteğe bağlı ("Hızlı kalori"). Dönen: eklenen kalem ya da null
export function hizliKaloriKaydet({ tarih, ogun, k, ad = '', p = 0, c = 0, f = 0 }) {
  const kcal = Math.round(k || 0);
  if (!(kcal > 0 && kcal < 10000)) return null;
  const kayit = { id: uid(), fid: null, ad: String(ad).trim() || 'Hızlı kalori', g: 0, por: 'hızlı', mik: 1, k: kcal, p, c, f, l: 0, s: 0, ...saatEk(tarih) };
  store.guncelle(() => { gun(tarih).ogun[ogun].push(kayit); });
  return kayit;
}
// Y5b hazır çipler: "+" menüsündeki "Hızlı ekle" ve bu alt sayfa aynı listeyi kullanır
export const HIZLI_KCAL = [300, 500, 800];
export const DISARIDA = 'Dışarıda yemek';
export function hizliCipleri({ k = null, ad = '' } = {}) {
  return `${HIZLI_KCAL.map((x) => `<button class="cip" data-hazir-k="${x}" aria-pressed="${x === k}">${x} kcal</button>`).join('')}
    <button class="cip" data-hazir-ad aria-pressed="${ad === DISARIDA}">${DISARIDA}</button>`;
}

// Var olan hızlı kaydı düzeltir: kimliği, saati ve koç notları kalır; öğün değiştiyse yeni öğününe taşınır. Dönen: { yeni, geriAl } ya da null
export function hizliKaloriDuzelt(kayit, { tarih, ogun, k, ad = '', p = 0, c = 0, f = 0 }) {
  const kcal = Math.round(k || 0);
  if (!(kcal > 0 && kcal < 10000)) return null;
  const eskiOgun = OGUNLER.find((o) => gun(tarih).ogun[o.id].some((x) => x.id === kayit.id))?.id;
  if (!eskiOgun) return null;
  const sira = gun(tarih).ogun[eskiOgun].findIndex((x) => x.id === kayit.id), eski = { ...gun(tarih).ogun[eskiOgun][sira] };
  const yeni = { ...eski, ad: String(ad).trim() || 'Hızlı kalori', k: kcal, p, c, f };
  const yaz = (x, cikan, giren) => store.guncelle(() => {
    const o = gun(tarih).ogun;
    o[cikan] = o[cikan].filter((y) => y.id !== x.id);
    if (giren === eskiOgun) o[giren].splice(sira, 0, x); else o[giren].push(x);
  });
  yaz(yeni, eskiOgun, ogun);
  return { yeni, geriAl: () => yaz(eski, ogun, eskiOgun) };
}

// kayit verilirse aynı sayfa o kaydı düzeltir
export function hizliEkleAc({ tarih, ogun = ogunTahmin(), k: k0 = null, ad: ad0 = '', kayit: eski = null }) {
  if (eski) { k0 = eski.k; ad0 = eski.ad === 'Hızlı kalori' ? '' : eski.ad; }
  const makro = (x) => (eski?.[x] ? ` value="${ondalik(eski[x])}"` : '');
  const { sayfa, kapat } = sayfaAc({
    baslik: eski ? 'Kaydı düzelt' : 'Hızlı kalori ekle', sinif: 'as as-yemek hk-sayfa',
    icerik: `
      <div class="cip-sira hizli-kcal" data-hazir role="group" aria-label="Hazır değerler">${hizliCipleri({ k: k0, ad: ad0 })}</div>
      <div class="alan"><label>Kalori</label><div class="girdi-birim"><input class="girdi" inputmode="numeric" data-k placeholder="0" value="${k0 || ''}"><span>kcal</span></div></div>
      <div class="alan"><label>Açıklama (isteğe bağlı)</label><input class="girdi" data-ad placeholder="Ör. düğün yemeği" maxlength="50" value="${esc(ad0)}"></div>
      <div class="form-izgara" style="grid-template-columns:repeat(3,1fr)">
        <div class="alan"><label>Protein</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-p placeholder="—"${makro('p')}><span>g</span></div></div>
        <div class="alan"><label>Karbonhidrat</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-c placeholder="—"${makro('c')}><span>g</span></div></div>
        <div class="alan"><label>Yağ</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-f placeholder="—"${makro('f')}><span>g</span></div></div>
      </div>
      <div class="bolumlu ogun-secici" role="group" aria-label="Öğün">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === ogun}">${o.ad}</button>`).join('')}</div>
      <div class="eylem-alt"><button class="dugme tam" data-kaydet>${eski ? 'Kaydet' : ekleYazisi(ogun)}</button></div>`,
  });
  const kGirdi = sayfa.querySelector('[data-k]');
  const adGirdi = sayfa.querySelector('[data-ad]');
  const hazirCiz = () => {
    sayfa.querySelectorAll('[data-hazir-k]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.hazirK === kGirdi.value.trim())));
    sayfa.querySelector('[data-hazir-ad]').setAttribute('aria-pressed', String(adGirdi.value.trim() === DISARIDA));
  };
  kGirdi.addEventListener('input', hazirCiz);
  adGirdi.addEventListener('input', hazirCiz);
  sayfa.addEventListener('click', (e) => {
    const o = e.target.closest('[data-ogun]');
    if (o) {
      ogun = o.dataset.ogun; sayfa.querySelectorAll('[data-ogun]').forEach((x) => x.setAttribute('aria-pressed', x === o));
      if (!eski) sayfa.querySelector('[data-kaydet]').textContent = ekleYazisi(ogun);
      return;
    }
    const hk = e.target.closest('[data-hazir-k]');
    if (hk) { kGirdi.value = hk.dataset.hazirK; hazirCiz(); titret(); return; }
    if (e.target.closest('[data-hazir-ad]')) {
      adGirdi.value = adGirdi.value.trim() === DISARIDA ? '' : DISARIDA;
      hazirCiz();
      if (!kGirdi.value.trim()) kGirdi.focus();
      return;
    }
    if (!e.target.closest('[data-kaydet]')) return;
    const v = (k) => okuSayi(sayfa.querySelector(`[data-${k}]`).value) || 0;
    const giris = { tarih, ogun, k: v('k'), ad: sayfa.querySelector('[data-ad]').value, p: v('p'), c: v('c'), f: v('f') };
    const duzeltme = eski ? hizliKaloriDuzelt(eski, giris) : null, kayit = eski ? duzeltme?.yeni : hizliKaloriKaydet(giris);
    if (!kayit) { alanHatasi(kGirdi, '1 ile 9.999 arasında bir kalori yaz.'); return; }
    titret(15);
    if (eski) bildir('Güncellendi', { geriAl: duzeltme.geriAl });
    else bildir(`${ogunYonelme(ogun)} eklendi: ${kayit.ad}, ${sayi(kayit.k)} kcal`, { geriAl: () => kalemleriCikar([kayit.id], tarih) });
    kapat();
  });
  // Hazır çiple gelindiyse klavye açılmaz: öğün ve "Ekle" görünür kalsın
  if (!k0 && !ad0) setTimeout(() => kGirdi.focus(), 280);
}

// ---------- Kendi yemeğin ----------
export function ozelYemekAc({ baslangic = {}, onKaydet, duzenle = null }) {
  const b = duzenle || baslangic;
  const porAd = duzenle?.por?.[0]?.[0] || '1 porsiyon';
  const porG = duzenle?.por?.[0]?.[1] || 100;
  const r = porG / 100;
  const deger = (x) => (duzenle ? ondalik((duzenle[x] || 0) * r) : b[x] != null ? ondalik(b[x]) : '');
  const { sayfa, kapat } = sayfaAc({
    baslik: duzenle ? 'Yemeği düzenle' : 'Kendi yemeğini ekle', sinif: 'as as-yemek oy-sayfa',
    icerik: `
      <p class="ikincil">Ambalajdaki değerleri <b>bir porsiyon</b> için gir.</p>
      <div class="alan"><label>Ad</label><input class="girdi" data-ad value="${esc(b.ad || '')}" placeholder="Ör. annemin mercimek köftesi" maxlength="60"></div>
      <div class="form-izgara">
        <div class="alan"><label>Porsiyon adı</label><input class="girdi" data-porad value="${esc(porAd)}"></div>
        <div class="alan"><label>Porsiyon ağırlığı</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-porg value="${ondalik(porG)}"><span>g</span></div></div>
        <div class="alan tam"><label>Kalori (porsiyon)</label><div class="girdi-birim"><input class="girdi" inputmode="numeric" data-k value="${deger('k')}"><span>kcal</span></div></div>
        <div class="alan"><label>Protein</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-p value="${deger('p')}"><span>g</span></div></div>
        <div class="alan"><label>Karbonhidrat</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-c value="${deger('c')}"><span>g</span></div></div>
        <div class="alan"><label>Yağ</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-f value="${deger('f')}"><span>g</span></div></div>
        <div class="alan"><label>Lif</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" data-l value="${deger('l')}"><span>g</span></div></div>
      </div>
      <div class="satir eylem-alt" style="gap:var(--b-3)">
        ${duzenle ? `<button class="dugme tehlike" data-sil aria-label="Bu yemeği sil">${ikon('sil')}</button>` : ''}
        <button class="dugme esnek" data-kaydet>Kaydet</button>
      </div>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-sil]')) {
      const { ozel, favori } = store.get(), once = [[...ozel], [...favori]];
      store.guncelle((s) => { s.ozel = s.ozel.filter((x) => x.id !== duzenle.id); s.favori = s.favori.filter((x) => x !== duzenle.id); });
      bildir('Yemek silindi, eski kayıtların duruyor', { geriAl: () => store.guncelle((s) => { [s.ozel, s.favori] = once; }) });
      kapat(); return;
    }
    if (!e.target.closest('[data-kaydet]')) return;
    const v = (k) => okuSayi(sayfa.querySelector(`[data-${k}]`).value);
    const ad = sayfa.querySelector('[data-ad]').value.trim();
    const g = v('porg');
    const k = v('k');
    const hata = (x, m) => alanHatasi(sayfa.querySelector(`[data-${x}]`), m);
    if (!ad) { hata('ad', 'Yemeğe bir ad ver.'); return; }
    if (!(g > 0)) { hata('porg', 'Bir porsiyon kaç gram? Bilmiyorsan 100 yaz.'); return; }
    if (!(k >= 0)) { hata('k', 'Bir porsiyonun kalorisini yaz.'); return; }
    const c = 100 / g;
    const yuvarla = (x) => Math.round((x || 0) * c * 10) / 10;
    const yb = {
      id: duzenle?.id || 'ozel-' + uid(),
      ad, kat: duzenle?.kat || null, marka: duzenle?.marka, barkod: b.barkod || duzenle?.barkod,
      k: Math.round(k * c), p: yuvarla(v('p')), c: yuvarla(v('c')), f: yuvarla(v('f')), l: yuvarla(v('l')), s: duzenle?.s || 0,
      por: [[sayfa.querySelector('[data-porad]').value.trim() || '1 porsiyon', g]],
    };
    store.guncelle((s) => {
      s.ozel = [yb, ...s.ozel.filter((x) => x.id !== yb.id)];
    });
    bildir('Kaydedildi');
    kapat();
    onKaydet?.(yb);
  });
}

// ---------- Barkod + Open Food Facts ----------
const cevrimiciOnbellek = new Map();
const OFF_ALANLAR = 'code,product_name,product_name_tr,brands,nutriments,serving_quantity,serving_size,categories_tags';

function offDonustur(p, kod) {
  const n = p.nutriments || {};
  let k = n['energy-kcal_100g'];
  if (k == null && n['energy_100g'] != null) k = n['energy_100g'] / 4.184;
  if (k == null) return null;
  const ad = (p.product_name_tr || p.product_name || '').trim();
  if (!ad) return null;
  const sq = parseFloat(p.serving_quantity);
  const icecek = (p.categories_tags || []).some((t) => /beverage|drink|icecek/.test(t));
  const yb = {
    id: 'off-' + (kod || p.code),
    ad,
    marka: (p.brands || '').split(',')[0].trim() || undefined,
    kat: icecek ? 'İçecekler' : null,
    barkod: kod || p.code,
    k: Math.round(k),
    p: Math.round((n.proteins_100g || 0) * 10) / 10,
    c: Math.round((n.carbohydrates_100g || 0) * 10) / 10,
    f: Math.round((n.fat_100g || 0) * 10) / 10,
    l: Math.round((n.fiber_100g || 0) * 10) / 10,
    s: Math.round((n.sodium_100g != null ? n.sodium_100g : (n.salt_100g || 0) / 2.5) * 1000),
    por: sq > 0 ? [[p.serving_size ? `1 porsiyon (${p.serving_size})` : '1 porsiyon', sq], ['100 g', 100]] : [['100 g', 100]],
  };
  return yb;
}

async function offUrun(kod) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(kod)}.json?fields=${OFF_ALANLAR}`);
  if (!r.ok && r.status !== 404) throw new Error('ag');
  const j = await r.json();
  if (j.status !== 1 || !j.product) return null;
  return offDonustur(j.product, kod);
}

async function offAra(sorgu) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(sorgu)}&search_simple=1&action=process&json=1&page_size=24&lc=tr&fields=${OFF_ALANLAR}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('ag');
  const j = await r.json();
  const sonuc = (j.products || []).map((p) => offDonustur(p, p.code)).filter(Boolean);
  sonuc.forEach((b) => cevrimiciOnbellek.set(b.id, b));
  return sonuc;
}

// iPhone'da BarcodeDetector ayarla açılsa da çalışmıyor; orada hep kendi okuyucumuz
async function barkodOkuyucu() {
  if ('BarcodeDetector' in window && !/iPhone|iPad|iPod/.test(navigator.userAgent)) try { return new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] }); } catch { /* biçim desteklenmiyor */ }
  return new (await import('./barkodOku.js')).BarkodOkuyucu();
}

export function barkodAc({ tarih, ogun, elleAra = null }) {
  // APK'da Google ML Kit tarayıcısı (kamera izni istemez, ilk kullanımdan sonra çevrimdışı çalışır);
  // web'de tarayıcının BarcodeDetector'ı; iPhone'da ve olmayan yerde kendi okuyucumuz (js/barkodOku.js).
  const yerelTarayici = eklenti('BarcodeScanner');
  const destek = !yerelTarayici && navigator.mediaDevices?.getUserMedia;
  let akis = null;
  let calisiyor = true;
  // 17 Aralık yenileme: vizör (köşe çerçevesi, tarama ışığı), ipucu, elle numara; önce telefondaki katalogda aranır,
  // bulunamazsa "Elle ara" (yemek ekle aramasına döner) ya da "Değerleri gir"
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Barkod tara',
    sinif: 'bk-sayfa as as-magaza',
    icerik: `
      <div class="bk-vizor" data-vizor>
        ${destek ? '<video playsinline muted></video>' : ''}
        <span class="bk-kose" aria-hidden="true"></span><span class="bk-isik" aria-hidden="true"></span>
        ${destek ? '' : `<div class="bk-vizor-ic">${aracSimgesi('barkodTara', 56)}${yerelTarayici ? '<button class="dugme" data-yerel-tara>Kamerayı aç</button>' : '<p>Bu tarayıcıda kamera açılamıyor. Numarayı aşağıya yazabilirsin.</p>'}</div>`}
      </div>
      ${destek || yerelTarayici ? '<p class="bk-ipucu">Barkodu çerçevenin ortasına, yatay tut. Karanlıksa ürünü ışığa çevir.</p>' : ''}
      <div class="bk-elle"><span class="etiket">Ya da numarayı yaz</span>
        <div class="bk-giris"><input class="girdi" inputmode="numeric" placeholder="Ör. 8690504000000" autocomplete="off" aria-label="Barkod numarası" data-kod><button class="dugme" data-bul>Bul</button></div></div>
      <div data-durum aria-live="polite"></div>
      <p class="bk-gizlilik">Önce telefondaki katalogda aranır. Bulunamazsa yalnızca barkod numarası Open Food Facts'e gönderilir.</p>`,
    onKapat: () => { calisiyor = false; akis?.getTracks().forEach((t) => t.stop()); },
  });
  const durum = sayfa.querySelector('[data-durum]');

  async function bul(kod) {
    kod = String(kod).replace(/\D/g, '');
    if (kod.length < 6) { bildir('Geçerli bir barkod gir'); return; }
    const yerel = store.get().ozel.find((b) => b.barkod === kod);
    if (yerel) { kapat(); porsiyonAc(yerel, { tarih, ogun }); return; }
    // Telefondaki katalog (markalı ürünler, js/paketli.js): internet gerekmez
    await paketliYukle().catch(() => {});
    const katalog = FOODS.find((b) => b.barkod === kod);
    if (katalog) { kapat(); porsiyonAc(katalog, { tarih, ogun }); return; }
    durum.innerHTML = '<p class="bk-araniyor">Aranıyor…</p>';
    try {
      const yb = await offUrun(kod);
      if (yb) { kapat(); porsiyonAc(yb, { tarih, ogun }); return; }
      durum.innerHTML = `<div class="bk-sonuc"><b>Bu barkod bulunamadı</b><p>Adıyla ara ya da ambalajdaki değerleri gir.</p>
        <div class="bk-eylem"><button class="dugme" data-elle-ara>${aracSimgesi('ara', 18)} Elle ara</button><button class="dugme ikincil-d" data-elle>Değerleri gir</button></div></div>`;
      durum.querySelector('[data-elle-ara]').onclick = () => { kapat(); if (elleAra) elleAra(''); else yemekEkleAc({ tarih, ogun }); };
      durum.querySelector('[data-elle]').onclick = () => { kapat(); ozelYemekAc({ baslangic: { barkod: kod }, onKaydet: (b) => porsiyonAc(b, { tarih, ogun }) }); };
    } catch {
      durum.innerHTML = kocKarti({ seviye: 'bilgi', simge: 'telefon', ust: 'Barkod', baslik: 'İnternet bağlantısı yok', kompakt: true, metin: 'Barkod araması için bağlantı gerekiyor.' });
    }
  }
  sayfa.querySelector('[data-bul]').onclick = () => bul(sayfa.querySelector('[data-kod]').value);

  async function yerelTara() {
    try {
      const { available } = await yerelTarayici.isGoogleBarcodeScannerModuleAvailable();
      if (!available) {
        await yerelTarayici.installGoogleBarcodeScannerModule().catch(() => {});
        durum.innerHTML = `<div class="oneri">${ikon('indir')}<div><b>Barkod modülü indiriliyor</b><p>Bir kez indirilir. Birazdan yeniden dene ya da numarayı yaz.</p></div></div>`;
        return;
      }
      const { barcodes } = await yerelTarayici.scan({ formats: ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E', 'CODE_128'] });
      const kod = barcodes?.[0]?.rawValue;
      if (kod) { titret(40); sayfa.querySelector('[data-kod]').value = kod; bul(kod); }
    } catch (e) {
      if (/cancel/i.test(e?.message || '')) return; // kullanıcı vazgeçti
      durum.innerHTML = kocKarti({ seviye: 'bilgi', simge: 'telefon', ust: 'Barkod', baslik: 'Kamera açılamadı', kompakt: true, metin: 'Numarayı elle yazabilirsin.' });
    }
  }
  if (yerelTarayici) {
    sayfa.querySelector('[data-yerel-tara]').onclick = yerelTara;
    setTimeout(yerelTara, 300);
  }
  sayfa.querySelector('[data-kod]').addEventListener('keydown', (e) => { if (e.key === 'Enter') bul(e.target.value); });

  if (destek) {
    // Kamera izni (js/izin.js): ilk kez nedeni vizörde yazar ve dokununca istenir; daha önce verildiyse doğrudan açılır;
    // verilmediyse pencere açılmaz, fotoğraf ve elle numara yolu ile "Kamerayı aç" durur.
    const vizor = sayfa.querySelector('[data-vizor]');
    const kapali = async (yeniden) => {
      vizor.classList.remove('canli');
      const I = await import('./izin.js'), ayar = await I.izinDurumu('kamera') === 'ayar';
      vizor.querySelector('.bk-vizor-ic')?.remove();
      vizor.insertAdjacentHTML('beforeend', `<div class="bk-vizor-ic"><b>${yeniden ? 'Kameraya erişilemedi' : 'Kamera kapalı'}</b><p>Barkodun fotoğrafını çek ya da numarayı elle yaz.</p><button type="button" class="dugme" data-bk-foto>Fotoğraf çek</button>${ayar || yeniden ? '<button type="button" class="metin-dugme" data-bk-nasil>İzin nasıl açılır?</button>' : '<button type="button" class="metin-dugme" data-bk-ac>Kamerayı aç</button>'}<input type="file" accept="image/*" capture="environment" data-bk-dosya hidden></div>`);
      vizor.querySelector('[data-bk-foto]').onclick = () => vizor.querySelector('[data-bk-dosya]').click();
      vizor.querySelector('[data-bk-nasil]')?.addEventListener('click', () => bildir(I.tarayiciYolu('kamera')));
      vizor.querySelector('[data-bk-ac]')?.addEventListener('click', () => kameraBaslat());
      vizor.querySelector('[data-bk-dosya]').onchange = async (e) => {
        const f = e.target.files[0];
        e.target.value = '';
        if (!f) return;
        const url = URL.createObjectURL(f), resim = new Image();
        resim.src = url;
        const [kod] = await resim.decode().then(async () => new (await import('./barkodOku.js')).BarkodOkuyucu().detect(resim)).catch(() => []);
        URL.revokeObjectURL(url);
        if (!kod) { bildir('Barkod okunamadı, daha yakından çek'); return; }
        sayfa.querySelector('[data-kod]').value = kod.rawValue;
        bul(kod.rawValue);
      };
    };
    async function kameraBaslat() {
      try {
        akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
        import('./izin.js').then((I) => I.cevapYaz('kamera', true)).catch(() => {});
        if (!calisiyor) { akis.getTracks().forEach((t) => t.stop()); return; }
        durum.innerHTML = '';
        vizor.querySelector('.bk-vizor-ic')?.remove();
        vizor.classList.add('canli');
        const video = sayfa.querySelector('video');
        video.srcObject = akis;
        await video.play();
        const dedektor = await barkodOkuyucu();
        const dongu = async () => {
          if (!calisiyor) return;
          try {
            const kodlar = await dedektor.detect(video);
            if (kodlar.length) {
              calisiyor = false;
              titret(40);
              akis.getTracks().forEach((t) => t.stop());
              sayfa.querySelector('[data-kod]').value = kodlar[0].rawValue;
              bul(kodlar[0].rawValue);
              return;
            }
          } catch {}
          setTimeout(dongu, 220);
        };
        dongu();
      } catch (e) {
        if (e?.name === 'NotAllowedError') await import('./izin.js').then((I) => I.cevapYaz('kamera', false)).catch(() => {});
        if (sayfa.isConnected) kapali(true);
      }
    }
    import('./izin.js').then(async (I) => {
      const c = I.cevap('kamera'), d = await I.izinDurumu('kamera');
      if (!sayfa.isConnected) return;
      if (d === 'acik' || (c === 'evet' && d !== 'ayar')) { kameraBaslat(); return; }
      if (c === 'hayir' || d === 'ayar') { kapali(false); return; }
      vizor.classList.remove('canli');
      vizor.insertAdjacentHTML('beforeend', `<div class="bk-vizor-ic">${aracSimgesi('barkodTara', 56)}<p>Barkodu okumak için kamerayı kullanır. Görüntü kaydedilmez.</p><button type="button" class="dugme" data-bk-ilk>Kamerayı aç</button></div>`);
      vizor.querySelector('[data-bk-ilk]').onclick = () => kameraBaslat();
    }).catch(() => kameraBaslat());
  }
}

// El ölçüsünün resmi: bilgi kartlarındaki el sahneleri (img/kart), kişinin cinsiyetine göre
const EL_SAHNE = { avucici: 'el-avuc', yumruk: 'el-yumruk', avuc: 'el-dolu', basparmak: 'el-basparmak' };
const elFoto = (id) => `<img class="el-foto" src="img/kart/${EL_SAHNE[id]}-${store.get().profil?.cinsiyet === 'k' ? 'k' : 'e'}.webp" alt="" width="800" height="728" decoding="async">`;
// Tartısız porsiyon rehberi.
export function elRehberiAc(eller = []) {
  sayfaAc({
    baslik: 'El ölçüsü', sinif: 'as as-yemek el-sayfa',
    icerik: `
      <p class="ikincil">Mutfak tartısı gerekmez: elin her zaman yanında ve bedenine göre. ${eller.length ? `Bu besin için: ${eller.map((x) => `<b>${esc(EL[x.el].ad)}</b> ≈ ${sayi(x.g)} g`).join(', ')}.` : ''}</p>
      <div class="el-rehber">${Object.entries(EL).map(([id, e]) => `
        <div class="el-oge">${elFoto(id)}
          <div><b>${e.ad}</b> <span class="rozet notr">${e.ornek}</span><p class="ikincil kucuk">${e.tarif}</p><p class="kucuk">${e.ne}</p></div></div>`).join('')}</div>
      <button class="dugme tam" data-kapat>Anladım</button>`,
  });
}
