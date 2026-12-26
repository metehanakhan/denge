// Kategori gezinmesi (17 Aralık; kullanıcı: "Ürünler çoğaldı; Getir ve Yemeksepeti mantığı gibi kategoriye bölmek önemli").
// Yemek ekleme ekranında arama kutusunun altında: üst kategori ızgarası (görsel, ad, ürün sayısı), "bu öğüne uygun" şeridi ve
// hazır koleksiyonlar. Kutucuğa dokununca kategori sayfası: alt kategori çipleri, marka ve sıralama, iki sütunlu kartlar
// (görsel, ad, marka, porsiyon kcal), karta dokununca ayrıntı, "+" ile seçili öğüne hızlı ekleme. Kartlar 24'erli eklenir
// (aşağı kaydırdıkça), görseller tembel. Bu modül ilk yüklemede yok: yemekSec.js seçici açılınca içe aktarır.
import { FOODS, paketliHazir, paketliYukle } from './foods.js';
import { store, ogunYonelme } from './store.js';
import { plan, gunHedefi, gunToplam, kayitModu, ogrenmeHaftasi } from './calc.js';
import { sayfaAc, ikon, esc, sayi, ondalik, bosDurum, azHareket, bildir, ayrinti } from './ui.js';
import { menuListesi, menuOlcekle, satirKaydi, satirGosterim } from './menuler.js';
import { AFIS, afisImg } from './menuAfis.js';
import { urunGorseli, katIkonu, gorselYukle } from './yemekSec.js';
import { ambalajSvg } from './ambalaj.js';
import { aracSimgesi } from './simgeler.js';
import * as A from './katalogAgac.js';
import { AD_NOT } from './yemekAd.js';

export { A };
// Önerilen sıralamada görselli kayıt önce: türün ortak görseli ya da yemek fotoğrafı
const gorselVar = (b) => !!b.gt || !!gorsel?.yemekGorseli(b.id)?.kucuk;
const PARCA = 24;

// Ağaç bir kez kurulur (~4.500 kayıt, ~100 ms); markalı ürünler gelince yeniden
let agac = null;
let agacBoy = 0;
export function agacAl() {
  if (!agac || agacBoy !== FOODS.length) { agac = A.agacKur(FOODS); agacBoy = FOODS.length; }
  return agac;
}
export const agacHazir = () => paketliHazir();
export const agacYukle = () => (paketliHazir() ? Promise.resolve(agacAl()) : paketliYukle().then(agacAl));

// Günün kalan kalorisi (Mebran'la aynı kural): kayıt ve öğrenme haftasında hedef yok, null
export function kalanKcal(tarih, s = store.get()) {
  const p = s.profil;
  if (!p || kayitModu(p) || ogrenmeHaftasi(tarih, s)) return null;
  return Math.round(gunHedefi(tarih, plan(p)) - gunToplam(tarih).k);
}

// Kartın görseli: paketli ürünün tür görseli (yoksa ambalaj kartı), yemek fotoğrafı ya da kategori simgesi. Yer önceden ayrılır (kayma yok).
let gorsel = null;
export const gorselHazir = () => gorselYukle().then((m) => (gorsel = m));
function gorselHtml(b, sinif) {
  if (b.gt) return `<span class="${sinif} urun amb-kutu">${ambalajSvg(b)}<img src="${urunGorseli(b)}" alt="" loading="lazy" decoding="async" data-yedek-ikon="${katIkonu(b.kat)}" data-yedek-id="${esc(b.id)}"></span>`;
  if (b.barkod !== undefined) return `<span class="${sinif} amb-kutu">${ambalajSvg(b)}</span>`;
  const g = gorsel?.yemekGorseli(b.id), u = g?.kucuk;
  return u ? `<span class="${sinif}${g.render ? ' urun' : ''}"><img src="${u}" alt="" loading="lazy" decoding="async"></span>` : `<span class="${sinif} ikonlu">${ikon(katIkonu(b.kat))}</span>`;
}

// ---------- Ana ekran bölümü (arama boşken) ----------
// Ağaç henüz yoksa sayılar boş kalır (yükseklik aynı); hazır olunca yeniden çizilir
// Son seçilen sekme (Yemekler / Market ürünleri) hatırlanır (küçük değer, localStorage)
const TUR_ANAHTAR = 'kiloa-katalog-tur';
export const turAl = () => { try { return localStorage.getItem(TUR_ANAHTAR) === 'urun' ? 'urun' : 'yemek'; } catch { return 'yemek'; } };
export const turKoy = (t) => { try { localStorage.setItem(TUR_ANAHTAR, t); } catch {} };
export function turSecici(tur) {
  return `<div class="bolumlu kt-tur" role="group" aria-label="Katalog">${[['yemek', 'Yemekler'], ['urun', 'Market ürünleri']].map(([id, ad]) => `<button class="cip" data-tur="${id}" aria-pressed="${id === tur}">${ad}</button>`).join('')}</div>`;
}
export function izgaraHtml(ag = agacHazir() ? agacAl() : null, tur = turAl()) {
  const kutu = (u) => {
    // Kapak: lisanslı zeminsiz fotoğraflardan kurulmuş nesne kümesi (tools/kategori-kapak.py; tek görsel dili)
    const n = ag ? A.turSayi(ag, u.id, tur) : 0;
    return `<button class="kt-kutu" data-kat-ac="${u.id}" aria-label="${esc(u.ad)}${n ? `, ${sayi(n)} ürün` : ''}">
      <span class="kt-kutu-gorsel kapak"><img src="img/kategori/${u.id}.webp" alt="" width="320" height="320" decoding="async"></span>
      <b>${esc(u.kisa || u.ad)}</b><span class="kt-sayi">${n ? sayi(n) : '&nbsp;'}</span></button>`;
  };
  // Market ürünleri: üstte barkod kartı (paketi okut, içeriğini gör)
  const barkod = tur === 'urun' ? `<button type="button" class="kt-barkod" data-barkod aria-label="Barkod tara"><span class="kt-barkod-simge">${aracSimgesi('barkodTara', 26)}</span><span><b>Barkodla ürün bul</b><span>Paketi okut, besin değerini ve içeriğini gör</span></span></button>` : '';
  return `${turSecici(tur)}${barkod}<div class="kt-izgara" data-tur-izgara="${tur}">${A.TUR[tur].map((id) => A.UST_BY.get(id)).map(kutu).join('')}</div>`;
}

// ---------- Hazır menüler ve süzgeçler (1.20.1, kullanıcı: "daha güzel menüler süzgeçleri elden geçir öyle") ----------
// "…'a uygun" tek yemek şeridi yerine hazır öğün menüleri (js/menuler.js günlerinin bu öğünü, öğün bütçesine ölçekli),
// "Hazır listeler" yerine ikonlu süzgeçler: ekranda bir şey eklenmedi, iki bölüm yenilendi.
export function akilliHtml({ ogun, tarih, tur = turAl() }) {
  if (!agacHazir()) return '';
  return `${tur === 'yemek' ? menuSeridiHtml(ogun, tarih) : ''}${suzgecBolumu()}`;
}

// Kalemin kısa adı: parantez ve ayrıntı atılır ("Tavuk sote (sebzeli)" → "Tavuk sote")
const kisaAd = (ad) => String(ad).replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s*,.*$/, '').trim();
const SERIT_SINIRI = 20; // yatay şerit; bütün menüler Öğünler, Hazır menüler'de
// Bu öğünün hazır menüleri: aynı kalemlerden oluşan tekrarlar atılır; hedefe sığanlar önce, sonra protein yoğunluğu
export function menuSetleri(ogun, tarih, s = store.get()) {
  const p = s.profil;
  if (!p) return [];
  const hedef = gunHedefi(tarih, plan(p));
  const kalan = kalanKcal(tarih, s);
  const gorulen = new Set();
  const l = [];
  // Beslenme tercihine uymayan menü ve Ramazan dışında Ramazan menüsü önerilmez
  for (const m of menuListesi({ tarih })) {
    const v = menuOlcekle(m, hedef, p).ogunler[ogun];
    if (!v?.liste?.length) continue;
    const imza = v.liste.map((x) => x.besin.id).sort().join();
    if (gorulen.has(imza)) continue;
    gorulen.add(imza);
    const k = Math.round(v.k);
    const pr = Math.round(v.liste.reduce((t, x) => t + x.p, 0));
    l.push({ id: m.id, menu: m, v, k, p: pr, uygun: k <= v.butce * 1.05 && (kalan == null || k <= kalan + 50) });
  }
  l.sort((a, b) => (b.uygun - a.uygun) || b.p / Math.max(1, b.k) - a.p / Math.max(1, a.k));
  // Ad ve görsel aynı iki kalem: önce tabak (tarif, pişmiş yemek), sonra yanındaki (ekmek, yoğurt, meyve); sıra kaloriyle.
  // Baş yemeği şeritte henüz görünmeyen menüler önce gelir; aynı ikiliyi gösteren ikinci menü şeride girmez.
  const tabak = (y) => (y.besin.tarif ? !y.besin.tarif.startsWith('yan-') : y.besin.kat === 'Et, Tavuk & Balık' || !gorsel?.yemekGorseli(y.besin.id)?.urun);
  const bas = new Map(), ikili = new Set();
  for (const x of l) {
    x.ana = [...x.v.liste].sort((a, b) => tabak(b) - tabak(a) || b.k - a.k);
    x.ad = x.ana.slice(0, 2).map((y, i) => { const ad = kisaAd(y.ad); return i ? ad.charAt(0).toLocaleLowerCase('tr') + ad.slice(1) : ad; }).join(', ');
    const g = gorsel?.gorselParcalari(x.ana[0].besin)[0] || x.ana[0].besin.id;
    x.tekrar = bas.get(g) || 0;
    if (!ikili.has(x.ad)) bas.set(g, x.tekrar + 1); else x.tekrar = Infinity;
    ikili.add(x.ad);
  }
  return l.filter((x) => x.tekrar < Infinity).sort((a, b) => (b.uygun - a.uygun) || a.tekrar - b.tekrar).slice(0, SERIT_SINIRI);
}
// Vitrin: adda yazan iki kalemin fotoğrafı, sırasıyla önde ve arkada (kategori kapaklarıyla aynı dil). Yer sabit, kayma yok.
function vitrinHtml(set, ogun) {
  if (AFIS[set.id] === ogun) return afisImg(set.id); // afiş yalnız gösterdiği öğünde
  const f = set.ana.slice(0, 2).map((x) => gorsel?.kalemGorseli(x.besin)).filter(Boolean);
  const yer = f.length === 2 ? ['v-on2', 'v-sol2'] : ['v-tek'];
  return f.map((u, i) => `<img class="${yer[i]}" src="${u}" alt="" width="400" height="400" loading="lazy" decoding="async">`).reverse().join('');
}
const rozet = (set) => `<span class="mn-rozet"${set.uygun ? '' : ' hidden'}>${ikon('tamam', 'k')} Hedefine uygun</span>`;
export function menuSeridiHtml(ogun, tarih) {
  const l = menuSetleri(ogun, tarih);
  if (!l.length) return '';
  return `<p class="ye-baslik">Hazır menüler</p>
    <div class="mn-serit" role="list" aria-label="${esc(ogunYonelme(ogun))} hazır menüler">${l.map((x) => `<button class="mn-kart" role="listitem" data-menu-set="${esc(x.id)}" aria-label="${esc(x.ad)}, ${sayi(x.k)} kcal, ${sayi(x.p)} gram protein${x.uygun ? ', hedefine uygun' : ''}">
      <span class="mn-vitrin" aria-hidden="true">${vitrinHtml(x, ogun)}</span>
      <span class="mn-yazi"><b>${esc(x.ad)}</b><span class="mn-deger"><span><b>${sayi(x.k)}</b> kcal</span> <span>${sayi(x.p)} g protein</span></span>${rozet(x)}</span>
    </button>`).join('')}</div>`;
}
// Menü ayrıntısı: kalemler ve tek dokunuşla hepsini öğüne ekle (ekle: yemekSec'in ekleme akışı; sepet, geri al, kapanış)
export function menuSetAc({ id, ogun, tarih, ekle }) {
  const set = menuSetleri(ogun, tarih).find((x) => x.id === id);
  if (!set) return null;
  const kalemler = set.v.liste.map(satirKaydi);
  const { sayfa, kapat } = sayfaAc({
    baslik: set.ad,
    sinif: 'mn-sayfa as as-menu',
    icerik: `<div class="mn-vitrin buyuk" aria-hidden="true">${vitrinHtml(set, ogun)}</div>
      <div class="td-ust"><p class="td-kcal"><b>${sayi(set.k)}</b><span>kcal</span></p>
        <p class="td-etiketler"><span><b>${sayi(set.p)}</b> g protein</span><span>${set.v.liste.length} kalem</span>${rozet(set)}</p></div>
      <div class="md-izgara mn-liste">${set.v.liste.map((x) => { const u = gorsel?.kalemGorseli(x.besin); return `<button type="button" class="md-tabak" data-mn-bak="${esc(x.tarif || x.besin.id)}"${x.tarif ? ' data-tarifli' : ''}>${u ? `<img src="${u}" alt="" width="400" height="400" loading="lazy" decoding="async">` : ''}<b>${esc(satirGosterim(x).ad)}</b><span>${esc(satirGosterim(x).miktar)}, <strong>${sayi(x.k)} kcal</strong></span></button>`; }).join('')}</div>
      <div class="yapiskan-alt"><button class="dugme tam" data-mn-ekle>${ikon('arti', 'k')} Hepsini ${esc(ogunYonelme(ogun).toLocaleLowerCase('tr'))} ekle</button></div>`,
  });
  // Kaleme dokununca tarifi (adım adım) ya da yemeğin sayfası
  sayfa.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-mn-bak]');
    if (!b) return;
    const H = await import('./haftalikEkran.js');
    if (b.hasAttribute('data-tarifli')) H.tarifDetayAc(b.dataset.mnBak, { tarih, ogun }); else H.besinSayfasi(b.dataset.mnBak, { tarih, ogun });
  });
  sayfa.querySelector('[data-mn-ekle]').onclick = () => { kapat(); ekle(kalemler, set.ad, set.k); };
  return { sayfa, kapat, set };
}

// Süzgeç simgeleri: ui.js simgeleri; başak ve tuzluk burada (aynı çizgi dili)
export const suzgecIkon = (s) => ikon(s.ikon, 'k');
const szCip = (s, { secili = null } = {}) => `<button class="sz-cip sz-${s.renk}" data-suzgec="${s.id}"${secili == null ? '' : ` aria-pressed="${secili}"`} title="${esc(s.kural)}">${suzgecIkon(s)}<span>${esc(s.ad)}</span>${secili ? `<span class="sz-x" aria-hidden="true">${ikon('kapat', 'k')}</span>` : ''}</button>`;
function suzgecBolumu() {
  return `<p class="ye-baslik sz-baslik"><span>Süzgeçler</span><button type="button" class="sz-bilgi" data-sz-bilgi aria-label="Süzgeç ölçütleri">?</button></p>
    <div class="sz-sira solma" role="group" aria-label="Süzgeçler">${A.SUZGEC.map((x) => szCip(x)).join('')}</div>`;
}
// Ölçütler: her süzgecin tek cümlelik kuralı ve dayanağı
export function suzgecBilgiAc() {
  sayfaAc({
    baslik: 'Süzgeç ölçütleri', sinif: 'as as-yemek sz-sayfa',
    icerik: `<p class="ikincil">Değerler 100 g (içecekte 100 ml) içindir. Eşikler, ambalajdaki “yüksek protein”, “az şekerli” gibi beyanların yasal sınırlarıdır. Birden çok süzgeç seçince hepsine uyanlar kalır.</p>
      <div class="sz-kurallar">${A.SUZGEC.map((x) => `<div class="sz-kural-satir sz-${x.renk}"><span class="sz-simge">${suzgecIkon(x)}</span><p><b>${esc(x.ad)}</b>${esc(x.kural)}</p></div>`).join('')}</div>
      ${ayrinti(`<p>Türk Gıda Kodeksi Beslenme ve Sağlık Beyanları Yönetmeliği Ek-1 (AB 1924/2006 ile aynı eşikler); tuz için İngiltere Gıda Standartları Ajansı ön yüz etiketi rehberi; işlenmiş et için Dünya Sağlık Örgütü IARC (2015); işlenme düzeyi için NOVA sınıflaması (Open Food Facts).</p>`, 'Dayanak')}`,
  });
}
// Uzun basınca kural (dokunmatik): 550 ms basılı kalırsa kuralı gösterir, ardından gelen tıklama yutulur
export function uzunBasDinle(kok) {
  let zaman = null, yut = false;
  kok.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('[data-suzgec]');
    if (!c) return;
    yut = false;
    zaman = setTimeout(() => { const x = A.SUZGEC_BY.get(c.dataset.suzgec); if (x) { yut = true; bildir(`${x.ad}: ${x.kural}`); } }, 550);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) kok.addEventListener(t, () => clearTimeout(zaman));
  kok.addEventListener('click', (e) => { if (yut && e.target.closest('[data-suzgec]')) { e.stopPropagation(); e.preventDefault(); yut = false; } }, true);
}

// ---------- Kategori sayfası ----------
// İşlenme düzeyi (NOVA) Sağlıklı süzgecinde: içerik verisi (js/urunDetay.js) süzgeç sayfası açılınca tembel yüklenir
let detay = null;
const nova = (id) => detay?.[id]?.nv;
export const detayYukle = () => (detay ? Promise.resolve(detay) : import('./urunDetay.js').then((m) => (detay = m.DETAY)));
export const rafListesi = (durum, ag = agacAl()) => A.rafListesi(ag, FOODS, durum, { gorselVar, nova });
const markalar = A.markalar;

// Markasız kayıtta kartın alt satırı: rafın adı ("Balık", "Sütlü")
function rafAdi(b) {
  const y = agacAl().yer.get(b.id);
  return (y && A.UST_BY.get(y.ust)?.alt.find(([id]) => id === y.alt)?.[1]) || b.kat;
}
function kartHtml(b, ogun) {
  const p = A.porsiyon(b);
  const k = A.porsiyonKcal(b);
  return `<div class="kt-kart">
    <button class="kt-kart-ana" data-besin="${esc(b.id)}">${gorselHtml(b, 'kt-foto')}
      <b class="kt-ad">${esc(b.ad)}</b><span class="kt-alt">${esc(b.marka || AD_NOT[b.id] || rafAdi(b))}</span>
      <span class="kt-kcal"><b>${sayi(k)}</b> kcal</span><span class="kt-alt kt-por">${esc(A.kisaPorsiyon(b))}</span></button>
    <button class="kt-ekle" data-hizli-ekle="${esc(b.id)}" aria-label="${esc(b.ad)}, ${esc(p.ad)}, ${sayi(k)} kcal: ${esc(ogunYonelme(ogun).toLocaleLowerCase('tr'))} ekle">${ikon('arti', 'k')}</button>
  </div>`;
}

// ust: üst kategori kimliği ya da koleksiyon: koleksiyon kimliği. ogunAl: seçili öğün (ana ekranla ortak), besinAc: ayrıntı ya
// da porsiyon, hizliEkle: varsayılan porsiyonu seçili öğüne ekler, kaydı döndürür
export function kategoriAc({ ust = null, koleksiyon = null, alt = null, ogunAl, besinAc, hizliEkle, tur = null, suzgec = null }) {
  const u = ust ? A.UST_BY.get(ust) : null;
  const k = koleksiyon ? A.KOLEKSIYON.find((x) => x.id === koleksiyon) : null;
  if (!u && !k && !suzgec) return null;
  const ag = agacAl();
  const durum = { ust, alt, koleksiyon, marka: '', sira: 'oneri', tur, suzgec: suzgec ? [...suzgec] : null };
  const { sayfa, kapat } = sayfaAc({
    baslik: u ? u.ad : k ? k.ad : 'Süzgeçler',
    sinif: 'tam-boy yemek-sayfa kt-sayfa as as-yemek',
    icerik: `<div class="kt-ust">
        ${u ? `<div class="cip-sira solma" data-altlar role="group" aria-label="Alt kategori"></div>` : ''}
        ${suzgec ? `<div class="sz-sira solma sz-secici" data-sz-secici role="group" aria-label="Süzgeçler"></div><p class="sz-kural" data-sz-kural></p>` : ''}
        <div class="kt-arac">
          <button type="button" class="kt-sec" data-sec="sira"><span>Sırala</span><b></b>${ikon('sag', 'k')}</button>
          <button type="button" class="kt-sec" data-sec="marka"><span>Marka</span><b></b>${ikon('sag', 'k')}</button>
        </div>
        <p class="kt-not" data-ogun-not></p>
      </div>
      <div class="kt-kartlar" data-kartlar></div>
      <div class="kt-daha" data-daha></div>`,
  });
  const kartlar = sayfa.querySelector('[data-kartlar]');
  const daha = sayfa.querySelector('[data-daha]');
  const markaSec = sayfa.querySelector('[data-sec="marka"]');
  let markaListe = [];
  let liste = [];
  let cizilen = 0;

  const notCiz = () => { sayfa.querySelector('[data-ogun-not]').textContent = `${durum.suzgec ? `${sayi(liste.length)} ${tur === 'urun' ? 'ürün' : tur === 'yemek' ? 'yemek' : 'kayıt'}. ` : ''}+ ile ${ogunYonelme(ogunAl()).toLocaleLowerCase('tr')} eklenir`; };
  // Süzgeç sayfası: seçililer önce ve × ile, sonra öbürleri; seçimin kuralları altta; sayı canlı
  function szCiz() {
    const kutu = sayfa.querySelector('[data-sz-secici]');
    if (!kutu) return;
    const sec = durum.suzgec;
    kutu.innerHTML = [...A.SUZGEC.filter((x) => sec.includes(x.id)), ...A.SUZGEC.filter((x) => !sec.includes(x.id))].map((x) => szCip(x, { secili: sec.includes(x.id) })).join('');
    sayfa.querySelector('[data-sz-kural]').innerHTML = sec.map((id) => A.SUZGEC_BY.get(id)).map((x) => `<span><b>${esc(x.ad)}:</b> ${esc(x.kural)}</span>`).join('') || 'Bir ya da birden çok süzgeç seç.';
  }
  function altCiz() {
    const kutu = sayfa.querySelector('[data-altlar]');
    if (!kutu) return;
    const r = ag.raf.get(ust);
    const tum = rafListesi({ ust, tur }, ag).length;
    const say = (l) => (tur ? l.filter((b) => A.turUygun(b, ag.yer.get(b.id), tur)).length : l.length);
    const c = [[null, 'Tümü', tum], ...u.alt.map(([id, ad]) => [id, ad, say(r.get(id) || [])]).filter(([, , n]) => n)];
    kutu.innerHTML = c.map(([id, ad, n]) => `<button class="cip" data-alt="${id || ''}" aria-pressed="${(id || null) === durum.alt}">${esc(ad)} <span class="kt-cip-sayi">${sayi(n)}</span></button>`).join('');
  }
  const secYaz = () => {
    sayfa.querySelector('[data-sec="sira"] b').textContent = A.SIRALAMA.find(([id]) => id === durum.sira)[1];
    markaSec.querySelector('b').textContent = durum.marka || 'Tüm markalar';
  };
  function secimAc(tur) {
    const l = tur === 'sira' ? A.SIRALAMA : [['', 'Tüm markalar'], ...markaListe.map(([x, n]) => [x, x, n])];
    const s = sayfaAc({
      baslik: tur === 'sira' ? 'Sırala' : 'Marka', sinif: 'as as-yemek',
      icerik: `<div class="kt-secenekler" role="group">${l.map(([id, ad, n]) => `<button type="button" data-id="${esc(id)}" aria-pressed="${id === durum[tur]}"><span>${esc(ad)}</span>${n ? `<small>${sayi(n)}</small>` : ''}${id === durum[tur] ? ikon('tamam', 'k') : ''}</button>`).join('')}</div>`,
    });
    s.sayfa.addEventListener('click', (e) => {
      const b = e.target.closest('[data-id]'); if (!b) return;
      durum[tur] = b.dataset.id; secYaz(); listeCiz({ gecis: true }); s.kapat();
    });
  }
  function markaCiz() {
    const taban = rafListesi({ ...durum, marka: '' }, ag);
    const m = markalar(taban);
    if (durum.marka && !m.some(([x]) => x === durum.marka)) durum.marka = '';
    markaListe = m;
    markaSec.hidden = m.length < 2;
    secYaz();
  }
  function parcaEkle() {
    const yeni = liste.slice(cizilen, cizilen + PARCA);
    kartlar.insertAdjacentHTML('beforeend', yeni.map((b) => kartHtml(b, ogunAl())).join(''));
    cizilen += yeni.length;
    // Gözcü yalnız durum değişince haber verir: listenin sonu ekleme sonrasında da payın içindeyse yeniden sorulur
    if (gozcu) { gozcu.unobserve(daha); if (cizilen < liste.length) gozcu.observe(daha); }
    daha.innerHTML = cizilen < liste.length && !gozcu ? `<button class="dugme hayalet kucuk-d" data-daha-goster>Daha fazla göster</button>` : '';
  }
  function listeCiz({ gecis = false } = {}) {
    liste = durum.suzgec && !durum.suzgec.length ? [] : rafListesi(durum, ag);
    if (durum.suzgec) notCiz();
    cizilen = 0;
    kartlar.innerHTML = liste.length ? '' : bosDurum({ cizim: 'tabak', metin: 'Bu seçimde ürün yok.' });
    if (liste.length) parcaEkle();
    // Seçim değişince yeni liste yumuşakça belirir (hareket azaltmada yok, CSS)
    if (gecis) { kartlar.classList.remove('kt-gir'); void kartlar.offsetWidth; kartlar.classList.add('kt-gir'); }
  }
  // Akıcılık (18 Aralık): alt çip seçimi yerinde güncellenir (çip satırı baştan çizilip kaymaz), seçili çip ortaya kayar;
  // liste yalnız kullanıcı kartların içine inmişse yapışkan başlığın altına taşınır
  function altSec(id) {
    durum.alt = id;
    const kutu = sayfa.querySelector('[data-altlar]');
    kutu?.querySelectorAll('[data-alt]').forEach((c) => c.setAttribute('aria-pressed', String((c.dataset.alt || null) === id)));
    const secili = kutu?.querySelector('[aria-pressed="true"]');
    const yavas = !azHareket();
    secili?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: yavas ? 'smooth' : 'auto' });
    markaCiz(); listeCiz({ gecis: true });
    const g = sayfa.querySelector('.sayfa-govde');
    const ustB = sayfa.querySelector('.kt-ust');
    if (g && ustB && kartlar.getBoundingClientRect().top < ustB.getBoundingClientRect().bottom) {
      g.scrollTo?.({ top: Math.max(0, kartlar.offsetTop - ustB.offsetHeight - 8), behavior: yavas ? 'smooth' : 'auto' });
    }
  }
  // Aşağı kaydırdıkça 24 kart daha (IntersectionObserver yoksa düğme). Kök, kayan alanın kendisi: kök pencere olunca iç içe
  // kaydırmada 600 px'lik pay işlemiyor, yeni kartlar ancak listenin en dibinde geliyordu.
  const gozcu = typeof IntersectionObserver === 'function' ? new IntersectionObserver((g) => { if (g.at(-1).isIntersecting && cizilen < liste.length) parcaEkle(); }, { root: sayfa.querySelector('.sayfa-govde'), rootMargin: '0px 0px 600px 0px' }) : null;

  sayfa.addEventListener('click', (e) => {
    const a = e.target.closest('[data-alt]');
    if (a) { if ((a.dataset.alt || null) !== durum.alt) altSec(a.dataset.alt || null); return; }
    const z = e.target.closest('[data-suzgec]');
    if (z && durum.suzgec) {
      const id = z.dataset.suzgec;
      durum.suzgec = durum.suzgec.includes(id) ? durum.suzgec.filter((x) => x !== id) : [...durum.suzgec, id];
      szCiz(); markaCiz(); listeCiz({ gecis: true });
      return;
    }
    if (e.target.closest('[data-sz-bilgi]')) { suzgecBilgiAc(); return; }
    const sc = e.target.closest('[data-sec]'); if (sc) { secimAc(sc.dataset.sec); return; }
    if (e.target.closest('[data-daha-goster]')) { parcaEkle(); return; }
    const h = e.target.closest('[data-hizli-ekle]');
    if (h) {
      const b = FOODS.find((x) => x.id === h.dataset.hizliEkle);
      if (!b) return;
      hizliEkle(b);
      h.classList.remove('eklendi'); void h.offsetWidth; h.classList.add('eklendi');
      return;
    }
    const b = e.target.closest('[data-besin]');
    if (b) { const x = FOODS.find((y) => y.id === b.dataset.besin); if (x) besinAc(x); }
  });
  if (durum.suzgec) { uzunBasDinle(sayfa); detayYukle().then(() => { if (sayfa.isConnected) { markaCiz(); listeCiz(); } }).catch(() => {}); }
  notCiz(); altCiz(); szCiz(); markaCiz(); listeCiz();
  // Görsel modülü gelince yalnız simgeli kutular yerinde fotoğrafa döner (liste yeniden çizilmez, kaydırma yeri korunur)
  if (!gorsel) gorselHazir().then(() => {
    if (!sayfa.isConnected) return;
    kartlar.querySelectorAll('[data-besin] .kt-foto.ikonlu').forEach((k) => { const x = FOODS.find((y) => y.id === k.closest('[data-besin]').dataset.besin); if (x) k.outerHTML = gorselHtml(x, 'kt-foto'); });
  }).catch(() => {});
  return { sayfa, kapat, durum, yenile: () => { notCiz(); listeCiz(); } };
}
