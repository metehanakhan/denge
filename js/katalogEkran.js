// Kategori gezinmesi (17 Aralık; kullanıcı: "Ürünler çoğaldı; Getir ve Yemeksepeti mantığı gibi kategoriye bölmek önemli").
// Yemek ekleme ekranında arama kutusunun altında: üst kategori ızgarası (görsel, ad, ürün sayısı), "bu öğüne uygun" şeridi ve
// hazır koleksiyonlar. Kutucuğa dokununca kategori sayfası: alt kategori çipleri, marka ve sıralama, iki sütunlu kartlar
// (görsel, ad, marka, porsiyon kcal), karta dokununca ayrıntı, "+" ile seçili öğüne hızlı ekleme. Kartlar 24'erli eklenir
// (aşağı kaydırdıkça), görseller tembel. Bu modül ilk yüklemede yok: yemekSec.js seçici açılınca içe aktarır.
import { FOODS, paketliHazir, paketliYukle } from './foods.js';
import { store, ogunYonelme } from './store.js';
import { plan, gunHedefi, gunToplam, kayitModu, ogrenmeHaftasi } from './calc.js';
import { sayfaAc, ikon, esc, sayi, bosDurum, azHareket } from './ui.js';
import { urunFoto, katIkonu, gorselYukle } from './yemekSec.js';
import { ambalajSvg } from './ambalaj.js';
import { aracSimgesi } from './simgeler.js';
import * as A from './katalogAgac.js';

export { A };
// Önerilen sıralamada fotoğraflı kayıt önce: ambalaj fotoğrafı ya da yemek fotoğrafı
const gorselVar = (b) => !!b.foto || !!gorsel?.yemekGorseli(b.id)?.kucuk;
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

// Kartın görseli: ambalaj fotoğrafı (beyaz zemin), yemek fotoğrafı ya da kategori simgesi. Yer önceden ayrılır (kayma yok).
let gorsel = null;
export const gorselHazir = () => gorselYukle().then((m) => (gorsel = m));
function gorselHtml(b, sinif) {
  if (b.foto) return `<span class="${sinif} urun amb-kutu">${ambalajSvg(b)}<img src="${urunFoto(b)}" alt="" loading="lazy" decoding="async" data-yedek-ikon="${katIkonu(b.kat)}" data-yedek-id="${esc(b.id)}"></span>`;
  if (b.barkod !== undefined) return `<span class="${sinif} amb-kutu">${ambalajSvg(b)}</span>`;
  const u = gorsel?.yemekGorseli(b.id)?.kucuk;
  return u ? `<span class="${sinif}"><img src="${u}" alt="" loading="lazy" decoding="async"></span>` : `<span class="${sinif} ikonlu">${ikon(katIkonu(b.kat))}</span>`;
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
      <span class="kt-kutu-gorsel kapak"><img src="img/kategori/${u.id}.webp" alt="" width="160" height="160" decoding="async"></span>
      <b>${esc(u.kisa || u.ad)}</b><span class="kt-sayi">${n ? sayi(n) : '&nbsp;'}</span></button>`;
  };
  // Market ürünleri: üstte barkod kartı (paketi okut, içeriğini gör)
  const barkod = tur === 'urun' ? `<button type="button" class="kt-barkod" data-barkod aria-label="Barkod tara"><span class="kt-barkod-simge">${aracSimgesi('barkodTara', 26)}</span><span><b>Barkodla ürün bul</b><span>Paketi okut, besin değerini ve içeriğini gör</span></span></button>` : '';
  return `${turSecici(tur)}${barkod}<div class="kt-izgara" data-tur-izgara="${tur}">${A.TUR[tur].map((id) => A.UST_BY.get(id)).map(kutu).join('')}</div>`;
}

// "Bu öğüne uygun" şeridi ve hazır koleksiyonlar
export function akilliHtml({ ogun, tarih, tur = turAl() }) {
  if (!agacHazir()) return '';
  const ag = agacAl();
  const kalan = kalanKcal(tarih);
  // Bu öğüne uygun öneriler yalnız Yemekler sekmesinde; hazır listeler sekmeye göre süzülür
  const l = tur === 'yemek' ? A.ogunOnerisi(FOODS, ag.yer, ogun, kalan, 10, { gorselVar }) : [];
  const serit = l.length ? `<p class="ye-baslik">${ikon('yildiz', 'k')} ${esc(ogunYonelme(ogun))} uygun${kalan != null && kalan > 0 ? `, ${sayi(kalan)} kcal kaldı` : ''}</p>
    <div class="fav-serit">${l.map((b) => { const p = A.porsiyon(b); return `<button class="fav-cip kt-oneri" data-besin="${esc(b.id)}">${gorselHtml(b, 'kf')}<span class="fc-yazi"><b>${esc(b.ad)}</b><span>${esc(p.ad)}, ${sayi(A.porsiyonKcal(b))} kcal</span></span></button>`; }).join('')}</div>` : '';
  const kol = A.KOLEKSIYON.map((k) => [k, FOODS.filter((b) => ag.yer.get(b.id) && k.suz(b, ag.yer.get(b.id)) && A.turUygun(b, ag.yer.get(b.id), tur)).length]).filter(([, n]) => n >= 3);
  return `${serit}${kol.length ? `<p class="ye-baslik">Hazır listeler</p><div class="cip-sira solma">${kol.map(([k]) => `<button class="cip" data-koleksiyon="${k.id}" data-kol-tur="${tur}">${esc(k.ad)}</button>`).join('')}</div>` : ''}`;
}

// ---------- Kategori sayfası ----------
export const rafListesi = (durum, ag = agacAl()) => A.rafListesi(ag, FOODS, durum, { gorselVar });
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
      <b class="kt-ad">${esc(b.ad)}</b><span class="kt-alt">${esc(b.marka || rafAdi(b))}</span>
      <span class="kt-kcal"><b>${sayi(k)}</b> kcal, ${esc(A.kisaPorsiyon(b))}</span></button>
    <button class="kt-ekle" data-hizli-ekle="${esc(b.id)}" aria-label="${esc(b.ad)}, ${esc(p.ad)}, ${sayi(k)} kcal: ${esc(ogunYonelme(ogun).toLocaleLowerCase('tr'))} ekle">${ikon('arti', 'k')}</button>
  </div>`;
}

// ust: üst kategori kimliği ya da koleksiyon: koleksiyon kimliği. ogunAl: seçili öğün (ana ekranla ortak), besinAc: ayrıntı ya
// da porsiyon, hizliEkle: varsayılan porsiyonu seçili öğüne ekler, kaydı döndürür
export function kategoriAc({ ust = null, koleksiyon = null, alt = null, ogunAl, besinAc, hizliEkle, tur = null }) {
  const u = ust ? A.UST_BY.get(ust) : null;
  const k = koleksiyon ? A.KOLEKSIYON.find((x) => x.id === koleksiyon) : null;
  if (!u && !k) return null;
  const ag = agacAl();
  const durum = { ust, alt, koleksiyon, marka: '', sira: 'oneri', tur };
  const { sayfa, kapat } = sayfaAc({
    baslik: u ? u.ad : k.ad,
    sinif: 'tam-boy yemek-sayfa kt-sayfa',
    icerik: `<div class="kt-ust">
        ${u ? `<div class="cip-sira solma" data-altlar role="group" aria-label="Alt kategori"></div>` : ''}
        <div class="kt-arac">
          <label class="kt-sec"><span>Sırala</span><select class="girdi" data-sirala>${A.SIRALAMA.map(([id, ad]) => `<option value="${id}">${esc(ad)}</option>`).join('')}</select></label>
          <label class="kt-sec"><span>Marka</span><select class="girdi" data-marka></select></label>
        </div>
        <p class="kt-not" data-ogun-not></p>
      </div>
      <div class="kt-kartlar" data-kartlar></div>
      <div class="kt-daha" data-daha></div>`,
  });
  const kartlar = sayfa.querySelector('[data-kartlar]');
  const daha = sayfa.querySelector('[data-daha]');
  const markaSec = sayfa.querySelector('[data-marka]');
  let liste = [];
  let cizilen = 0;

  const notCiz = () => { sayfa.querySelector('[data-ogun-not]').textContent = `+ ile ${ogunYonelme(ogunAl()).toLocaleLowerCase('tr')} eklenir`; };
  function altCiz() {
    const kutu = sayfa.querySelector('[data-altlar]');
    if (!kutu) return;
    const r = ag.raf.get(ust);
    const tum = rafListesi({ ust, tur }, ag).length;
    const say = (l) => (tur ? l.filter((b) => A.turUygun(b, ag.yer.get(b.id), tur)).length : l.length);
    const c = [[null, 'Tümü', tum], ...u.alt.map(([id, ad]) => [id, ad, say(r.get(id) || [])]).filter(([, , n]) => n)];
    kutu.innerHTML = c.map(([id, ad, n]) => `<button class="cip" data-alt="${id || ''}" aria-pressed="${(id || null) === durum.alt}">${esc(ad)} <span class="kt-cip-sayi">${sayi(n)}</span></button>`).join('');
  }
  function markaCiz() {
    const taban = rafListesi({ ...durum, marka: '' }, ag);
    const m = markalar(taban);
    if (durum.marka && !m.some(([x]) => x === durum.marka)) durum.marka = '';
    markaSec.innerHTML = `<option value="">Tüm markalar</option>${m.map(([x, n]) => `<option value="${esc(x)}" ${x === durum.marka ? 'selected' : ''}>${esc(x)} (${sayi(n)})</option>`).join('')}`;
    markaSec.closest('.kt-sec').hidden = m.length < 2;
  }
  function parcaEkle() {
    const yeni = liste.slice(cizilen, cizilen + PARCA);
    kartlar.insertAdjacentHTML('beforeend', yeni.map((b) => kartHtml(b, ogunAl())).join(''));
    cizilen += yeni.length;
    daha.innerHTML = cizilen < liste.length && !gozcu ? `<button class="dugme hayalet kucuk-d" data-daha-goster>Daha fazla göster</button>` : '';
  }
  function listeCiz({ gecis = false } = {}) {
    liste = rafListesi(durum, ag);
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
  // Aşağı kaydırdıkça 24 kart daha (IntersectionObserver yoksa düğme)
  const gozcu = typeof IntersectionObserver === 'function' ? new IntersectionObserver((g) => { if (g.some((x) => x.isIntersecting) && cizilen < liste.length) parcaEkle(); }, { root: null, rootMargin: '600px' }) : null;
  gozcu?.observe(daha);

  sayfa.addEventListener('click', (e) => {
    const a = e.target.closest('[data-alt]');
    if (a) { if ((a.dataset.alt || null) !== durum.alt) altSec(a.dataset.alt || null); return; }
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
  sayfa.addEventListener('change', (e) => {
    if (e.target.matches('[data-sirala]')) { durum.sira = e.target.value; listeCiz({ gecis: true }); }
    if (e.target.matches('[data-marka]')) { durum.marka = e.target.value; listeCiz({ gecis: true }); }
  });
  notCiz(); altCiz(); markaCiz(); listeCiz();
  // Görsel modülü gelince yalnız simgeli kutular yerinde fotoğrafa döner (liste yeniden çizilmez, kaydırma yeri korunur)
  if (!gorsel) gorselHazir().then(() => {
    if (!sayfa.isConnected) return;
    kartlar.querySelectorAll('[data-besin] .kt-foto.ikonlu').forEach((k) => { const x = FOODS.find((y) => y.id === k.closest('[data-besin]').dataset.besin); if (x) k.outerHTML = gorselHtml(x, 'kt-foto'); });
  }).catch(() => {});
  return { sayfa, kapat, durum, yenile: () => { notCiz(); listeCiz(); } };
}
