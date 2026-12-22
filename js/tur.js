// Tanıtım turu (koç işaretleri) ve terimlerin yanındaki (?) açıklamaları.
import { store, anahtar } from './store.js';
import { SOZLUK } from './content.js';
import { sayfaAc, esc, katmanEkle, ikon } from './ui.js';
import { hikayeAcId } from './hikaye.js';

// ---------- (?) ----------
export function soru(id) {
  const t = SOZLUK[id];
  if (!t) return '';
  return `<button type="button" class="soru" data-soru="${id}" aria-label="${esc(t.baslik)} nedir?">?</button>`;
}
// Denetim 8 / C9: makro adı (Bugün protein kartı, Öğünler özeti): renkli nokta ve düz yazı, açıklama (?) ayrı düğme.
// Sıra 10 (Paket 2 teftişi, P2): makrolar için tek (?) ('makro': protein, karbonhidrat, yağ bir arada); id null → (?) yok
export function makroEtiket(ad, id, renk) {
  return `<span class="makro-ad"><i class="makro-nokta" style="background:${renk}" aria-hidden="true"></i>${esc(ad)}${id ? soru(id) : ''}</span>`;
}
// (?) → 2–3 kartlık mini hikâye; hikâye yüklenemezse (ör. çevrimdışı ilk açılış) eski kısa metin
export async function soruAc(id) {
  const t = SOZLUK[id];
  if (!t) return;
  const h = await hikayeAcId('sozluk-' + id).catch(() => null);
  if (!h) sayfaAc({ baslik: t.baslik, icerik: `<p>${esc(t.metin)}</p><button class="dugme tam" data-kapat>Anladım</button>` });
}
document.addEventListener('click', (e) => {
  const q = e.target.closest('[data-soru]');
  if (q) { e.preventDefault(); soruAc(q.dataset.soru); return; }
  const ik = e.target.closest('[data-ipucu-kapat]');
  if (ik) { e.preventDefault(); ipucuKapat(ik.dataset.ipucuKapat); }
});

// Denetim 8 / C40: (?) düğmesi tek başına alt satıra düşmez; önündeki son kelimeyle birlikte kırılır. CSS Text 3'e göre
// satır içi düğmenin (atomik öğe) önünde, bölünmez boşluk olsa bile kırılma fırsatı vardır; bu yüzden son kelime ve düğme
// kırılmayan bir sarmalayıcıya (span.soru-sar, white-space: nowrap) alınır. Esnek/ızgara kapsayıcıda (ör. kart başlığı)
// satır kırılması yok, dokunulmaz. Bütün (?) düğmeleri (soru(), ayrintiSoru(), elle yazılan class="soru") için tek yer:
// sayfaya eklenen her düğmeyi gözlemci yakalar.
export const SORU_SAR = 'soru-sar';
export const SORU_KELIME_EN_COK = 16; // daha uzun son kelime sarılmaz (dar başlıkta taşmasın)
export function soruYapistir(kok, esnekMi = (el) => /flex|grid/.test(getComputedStyle(el).display)) {
  const liste = kok?.matches?.('.soru') ? [kok] : [...(kok?.querySelectorAll?.('.soru') || [])];
  for (const b of liste) {
    const ust = b.parentNode;
    if (!ust || ust.nodeType !== 1 || ust.classList?.contains(SORU_SAR) || esnekMi(ust)) continue;
    const o = b.previousSibling;
    const m = o?.nodeType === 3 && o.data.match(/(\S+)(\s*)$/);
    if (!m || [...m[1]].length > SORU_KELIME_EN_COK) continue; // K3: çok uzun kelime nowrap ile taşmasın
    const d = b.ownerDocument;
    const sar = d.createElement('span');
    sar.className = SORU_SAR;
    o.data = o.data.slice(0, m.index);
    ust.insertBefore(sar, b);
    sar.appendChild(d.createTextNode(m[1] + (m[2] ? ' ' : '')));
    sar.appendChild(b);
  }
}
if (typeof MutationObserver !== 'undefined' && document.body) {
  soruYapistir(document.body);
  new MutationObserver((l) => { for (const m of l) for (const d of m.addedNodes) if (d.nodeType === 1) soruYapistir(d); })
    .observe(document.body, { childList: true, subtree: true });
}

// ---------- Tek seferlik ipuçları (K8, İnceleme 3 madde 4c) ----------
// Öğretici satırlar bir kez gösterilir: kapatılınca (×) ya da ilk görüldüğü günden IPUCU_GUN gün sonra bir daha çıkmaz.
// Ekran başına en çok bir ipucu: görünüm adayları öncelik sırasıyla verir, ipucuSec ilk uygun olanı döndürür.
export const IPUCU_GUN = 3;
// Durum bilgisi olan satırlar gün sınırıyla emekli olmaz; koşulları (ör. öğrenme haftası) kendileri sınırlar (çapraz inceleme)
export const SURESIZ_IPUCU = new Set(['ogrenme']);
export function ipucuAcik(id, s = store.get()) {
  const k = s.ipucu?.[id];
  if (!k) return true;
  if (k.kapandi) return false;
  if (SURESIZ_IPUCU.has(id)) return true;
  return !k.ilk || (new Date(anahtar()) - new Date(k.ilk)) / 864e5 < IPUCU_GUN;
}
// adaylar: [id, …] (koşulu tutmayanlar önceden süzülür). Seçilen ipucu "görüldü" diye tarihlenir (sessiz kayıt).
export function ipucuSec(adaylar) {
  const id = adaylar.filter(Boolean).find((x) => ipucuAcik(x)) || null;
  if (id && !store.get().ipucu?.[id]?.ilk) store.sessiz((s) => { s.ipucu ??= {}; s.ipucu[id] = { ...(s.ipucu[id] || {}), ilk: anahtar() }; });
  return id;
}
export function ipucuKapat(id) {
  store.guncelle((s) => { s.ipucu ??= {}; s.ipucu[id] = { ...(s.ipucu[id] || {}), kapandi: true }; });
}
// Sıra 10 (Denetim 8 Paket 1 teftişi, P2): öğrenme haftası notu göstergenin altındaki "Hedef 2. haftada"yı tekrarlamaz;
// tek satır ve "Neden?" (kcal terimi, "1. hafta: sadece yaz" kartı) bağlantılı. Bugün ve Öğünler aynı satırı kullanır.
export const OGRENME_NOTU = 'Öğrenme haftası: sadece yaz. <button type="button" class="hikaye-bag" data-hikaye="sozluk-kcal" data-hikaye-kart="3">Neden?</button>';
// Tek satır ipucu: metin ≤ 60 karakter, sağda kapat düğmesi
export function ipucuHtml(id, metin, sinif = '') {
  return `<p class="ipucu-satir${sinif ? ' ' + sinif : ''}" data-ipucu="${id}"><span>${metin}</span><button type="button" class="ipucu-x" data-ipucu-kapat="${id}" aria-label="İpucunu kapat">${ikon('kapat', 'k')}</button></p>`;
}

// ---------- Tanıtım turu ----------
// m: metin ya da durumdan metin üreten işlev.
const TURLAR = {
  // Kavramlar ilk açılıştaki "hoş geldin" hikâyesinde; balon yalnızca bir öğeyi göstermek gerektiğinde
  bugun: [
    { s: '.gorev-kart', m: 'Burası koçun. Her gün 1–3 küçük görev verir; göreve dokun, nasıl yapılacağını anlatır.' },
    { s: '.menu-ogesi[href="#/ogunler"]', m: 'Yediklerini buradan eklersin. En kolayı yemekten hemen sonra yazmak.' },
  ],
  ogunler: [
    { s: '[data-tur="ozet"]', m: 'Günün toplamı: ne kadar yediğin, protein, karbonhidrat ve yağ. Gün bitince “Günü tamamla”ya dokun.' },
    // Sıra 0: hamilelik / emzirmede (kayıt modu, calc.js kayitModu) öğün bütçesi yok
    { s: '.ogun-kart', m: () => (store.get().profil.saglik?.hamile ? 'Her öğün ayrı yazılır; toplamı öğünün başında görürsün. “Ekle” ile ara, porsiyonu seç, bitti.' : 'Her öğünün kendi bütçesi var; çubuk o öğünde ne kadar yediğini gösterir. “Ekle” ile ara, porsiyonu seç, bitti.') },
    { s: '[data-tur="menuler"]', m: 'Ne yiyeceğini bilmiyorsan hazır menülerden birini tek dokunuşla ekle, yemediklerini sonra sil.' },
  ],
  vucut: [
    { s: '.m3-sahne', m: 'Mankeni parmağınla sağa sola çevirebilirsin. Bir etikete ya da halkaya dokun: o bölgenin nasıl ölçüleceğini resimle gösterir.' },
    { s: '[data-sihirbaz]', m: '“Ölçü günü” sırayla ölçüleri sorar. İki haftada bir yeterli.' },
  ],
  ilerleme: [
    // Z2: İlerleme Özet sekmesiyle açılır; kilo kartı Özet'te (kilo-ozet), büyük grafik Kilo sekmesinde (kilo)
    { s: '[data-tur="kilo-ozet"], [data-tur="kilo"]', m: 'Noktalar tartıların, çizgi trend. Günlük oynamalara değil çizginin yönüne bak.' },
  ],
};

let aktif = null;

function gorunur(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
}
function hedefBul(secici) {
  return [...document.querySelectorAll(secici)].find(gorunur) || null;
}

// Henüz hiç öğün yazılmadı mı (kurulum yeni bitti)
export const ilkGunMu = (s = store.get()) => !Object.values(s.gunler || {}).some((g) => Object.values(g?.ogun || {}).some((l) => l?.length));

export function turKontrol(ekran, bilgi = {}) {
  const s = store.get();
  if (aktif || s.tur?.[ekran] || !TURLAR[ekran]) return;
  setTimeout(() => {
    if (aktif || store.get().tur?.[ekran] || document.querySelector('.sayfa-arka')) return;
    if (!location.hash.startsWith('#/' + ekran)) return;
    // İlk açılış: önce "Denge'ye hoş geldin" hikâyesi, kapanınca Bugün'ün balonları
    if (ekran === 'bugun' && !store.get().tur?.hosgeldin) {
      store.sessiz((s) => { s.tur ??= {}; s.tur.hosgeldin = true; });
      aktif = { bekliyor: true };
      // 22 Aralık ilk açılış turu: kurulumu yeni bitiren karşılamayı ve planını az önce gördü; ikinci bir karşılama hikâyesi
      // yerine tek ekran: bugünün işi. Kaydı olan (tanıtımı yeniden açan) eskisi gibi hikâyeyi görür.
      if (ilkGunMu()) {
        import('./ilkGun.js').then((m) => m.ilkGunAc({ sonra: () => { aktif = null; setTimeout(() => { if (location.hash.startsWith('#/bugun') && !store.get().tur?.bugun) turBaslat(ekran, bilgi); }, 300); }, yaz: () => { aktif = null; } }))
          .catch(() => { aktif = null; turBaslat(ekran, bilgi); });
        return;
      }
      hikayeAcId('hosgeldin', { onKapat: () => { aktif = null; setTimeout(() => { if (location.hash.startsWith('#/bugun') && !store.get().tur?.bugun) turBaslat(ekran, bilgi); }, 300); } })
        .then((h) => { if (!h) { aktif = null; turBaslat(ekran, bilgi); } }).catch(() => { aktif = null; turBaslat(ekran, bilgi); });
      return;
    }
    turBaslat(ekran, bilgi);
  }, 500);
}

export function turlariSifirla() {
  store.sessiz((s) => { s.tur = {}; });
}

function bitir(gorulduIsaretle = true, tarayicidan = false) {
  if (!aktif) return;
  const { ekran, kok, temizle, gecmis } = aktif;
  if (gorulduIsaretle) store.sessiz((s) => { s.tur ??= {}; s.tur[ekran] = true; });
  temizle();
  gecmis(tarayicidan);
  kok.classList.add('kapaniyor');
  setTimeout(() => kok.remove(), 220);
  aktif = null;
}

// Görünür alan: üst bar ile alt menü arası (sabit menüdeki hedefler için tüm ekran).
function alan(sabit) {
  const ub = document.querySelector('.ust-bar');
  const am = document.querySelector('.alt-menu');
  const ust = ub && !ub.hidden ? ub.getBoundingClientRect().bottom + 8 : 8;
  const altMenuVar = am && !am.hidden && getComputedStyle(am).display !== 'none';
  const alt = (altMenuVar && !sabit ? am.getBoundingClientRect().top : innerHeight) - 8;
  return { ust, alt };
}

export function turBaslat(ekran, bilgi = {}) {
  const adimlar = TURLAR[ekran].filter((a) => hedefBul(a.s));
  if (!adimlar.length) return;
  const kok = document.createElement('div');
  kok.className = 'tur-kok';
  kok.innerHTML = `<div class="tur-isik"></div>
    <div class="tur-balon" role="dialog" aria-modal="true" aria-live="polite">
      <span class="tur-ok" aria-hidden="true"></span>
      <p class="tur-metin"></p>
      <div class="tur-alt"><span class="tur-sayac"></span>
        <button class="metin-dugme soluk-d" data-tur-gec>Geç</button>
        <button class="dugme kucuk-d" data-tur-ileri>İleri</button></div>
    </div>`;
  document.body.appendChild(kok);
  const isik = kok.querySelector('.tur-isik');
  const balon = kok.querySelector('.tur-balon');
  const ok = kok.querySelector('.tur-ok');
  const PAY = 6, ARA = 14;
  let i = 0;

  const sabitMi = (el) => !!el?.closest('.alt-menu, .yan-menu');
  // Hedef ve balon birlikte sığmıyorsa sayfayı kaydır: hedef üstte, balon altında boş tarafta dursun.
  const sigdir = (el) => {
    if (sabitMi(el)) return;
    const { ust, alt } = alan(false);
    const r = el.getBoundingClientRect();
    const bh = balon.offsetHeight || 140;
    const yer = alt - ust;
    const h = Math.min(r.height, yer - bh - ARA - PAY * 2);
    // Balon önce hedefin altına (boş tarafa) konur; sığmıyorsa hedef ekranın üstüne kaydırılır.
    // Sayfa daha fazla kaymıyorsa (en altta) balon üste geçer.
    const altaSigar = r.top - PAY >= ust && r.top + h + PAY + ARA + bh <= alt;
    if (!altaSigar) window.scrollTo({ top: window.scrollY + r.top - ust - PAY - 8, behavior: 'instant' });
  };
  const konumla = () => {
    const el = hedefBul(adimlar[i].s);
    if (!el) return;
    const sabit = sabitMi(el);
    const { ust, alt } = alan(sabit);
    const r = el.getBoundingClientRect();
    const bw = Math.min(360, innerWidth - 32);
    balon.style.width = bw + 'px';
    const bh = balon.offsetHeight || 140;
    // Uzun hedefte (manken) ışık yalnızca balona yer bırakacak kadar uzanır
    const h = Math.max(24, Math.min(r.height, alt - ust - bh - ARA - PAY * 2));
    Object.assign(isik.style, { left: `${r.left - PAY}px`, top: `${r.top - PAY}px`, width: `${r.width + PAY * 2}px`, height: `${h + PAY * 2}px` });
    const altBos = alt - (r.top + h + PAY);
    const ustBos = r.top - PAY - ust;
    const altta = altBos >= bh + ARA || altBos >= ustBos;
    const top = altta ? Math.min(r.top + h + PAY + ARA, alt - bh) : Math.max(ust, r.top - PAY - ARA - bh);
    const left = Math.max(16, Math.min(innerWidth - bw - 16, r.left + r.width / 2 - bw / 2));
    balon.style.top = `${top}px`;
    balon.style.left = `${left}px`;
    balon.classList.toggle('ustte', !altta);
    ok.style.left = `${Math.max(20, Math.min(bw - 20, r.left + r.width / 2 - left))}px`;
  };
  const goster = () => {
    const a = adimlar[i];
    kok.querySelector('.tur-metin').textContent = typeof a.m === 'function' ? a.m(bilgi) : a.m;
    kok.querySelector('.tur-sayac').textContent = `${i + 1}/${adimlar.length}`;
    kok.querySelector('[data-tur-ileri]').textContent = i === adimlar.length - 1 ? 'Anladım' : 'İleri';
    const el = hedefBul(a.s);
    if (el) sigdir(el);
    konumla();
    requestAnimationFrame(konumla);
    setTimeout(konumla, 320); // kaydırma ve yazı tipi oturduktan sonra son konum
  };
  const ileri = () => { if (i < adimlar.length - 1) { i++; goster(); } else bitir(); };
  kok.addEventListener('click', (e) => {
    if (e.target.closest('[data-tur-gec]')) bitir();
    else if (e.target.closest('[data-tur-ileri]') || !e.target.closest('.tur-balon')) ileri();
  });
  const yenile = () => requestAnimationFrame(konumla);
  const tus = (e) => { if (e.key === 'Escape') bitir(); };
  window.addEventListener('resize', yenile);
  window.addEventListener('scroll', yenile, { passive: true });
  window.addEventListener('keydown', tus);
  const sayfaDegisti = () => bitir(false, true);
  window.addEventListener('hashchange', sayfaDegisti);
  // Android geri tuşu turu kapatır (görüldü sayılır)
  const gecmis = katmanEkle(() => bitir(true, true));
  aktif = {
    ekran, kok, gecmis,
    temizle: () => {
      window.removeEventListener('resize', yenile);
      window.removeEventListener('scroll', yenile);
      window.removeEventListener('keydown', tus);
      window.removeEventListener('hashchange', sayfaDegisti);
    },
  };
  requestAnimationFrame(() => kok.classList.add('acik'));
  goster();
  kok.querySelector('[data-tur-ileri]').focus({ preventScroll: true });
}
