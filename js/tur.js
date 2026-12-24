// Terimlerin (?) açıklamaları, tek seferlik işaretler ve kurulum sonrası karşılama.
import { store, anahtar } from './store.js';
import { SOZLUK } from './content.js';
import { sayfaAc, esc } from './ui.js';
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
  if (!h) sayfaAc({ baslik: t.baslik, sinif: 'as as-yardim', icerik: `<p class="mk-metin">${esc(t.metin)}</p><button class="dugme tam" data-kapat>Anladım</button>` });
}
document.addEventListener('click', (e) => {
  const q = e.target.closest('[data-soru]');
  if (q) { e.preventDefault(); soruAc(q.dataset.soru); return; }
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
// 22 Aralık: öğretici satır kalmadı; kayıt yalnız "bir kez işaretle" için (Öğünler şablon noktası).
// Bir kez gösterilir: kapatılınca ya da ilk görüldüğü günden IPUCU_GUN gün sonra bir daha çıkmaz.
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
// ---------- Karşılama ----------
// 22 Aralık (kullanıcı: "hint istemiyorum", "hint yerine uygulama Mebran ile anlatsın"): kendiliğinden çıkan tanıtım balonları
// kalktı. Ekranı isteyene Mebran gezdirir (Yardım › Mebran ekranı gezdirsin, js/mebraTur.js); kartı kendi "Anlat" düğmesi
// anlatır (js/mebranGiris.js mebranAnlat). Burada yalnız kurulumun hemen ardından bir kez açılan karşılama kaldı.
// s.tur.bugun: karşılama bitti (Neler yeni sayfası bunu bekler).
let aktif = false;

// Henüz hiç öğün yazılmadı mı (kurulum yeni bitti)
export const ilkGunMu = (s = store.get()) => !Object.values(s.gunler || {}).some((g) => Object.values(g?.ogun || {}).some((l) => l?.length));

export function karsilamaKontrol() {
  const gorduMu = () => { const t = store.get().tur; return t?.bugun || t?.hosgeldin; };
  const isaretle = () => store.sessiz((s) => { s.tur ??= {}; s.tur.bugun = true; });
  // Karşılama açıkken uygulama kapandıysa: bir daha açılmaz, "bitti" işareti konur
  if (!aktif && store.get().tur?.hosgeldin && !store.get().tur.bugun) isaretle();
  if (aktif || gorduMu()) return;
  setTimeout(() => {
    if (aktif || gorduMu() || document.querySelector('.sayfa-arka') || document.body.classList.contains('uy-katta') || !location.hash.startsWith('#/bugun')) return;
    store.sessiz((s) => { s.tur ??= {}; s.tur.hosgeldin = true; });
    aktif = true;
    const bitti = () => { aktif = false; isaretle(); };
    // 22 Aralık ilk açılış turu: kurulumu yeni bitiren karşılamayı ve planını az önce gördü; ikinci bir karşılama hikâyesi
    // yerine tek ekran: bugünün işi. Kaydı olan (ör. yedekten dönen) eskisi gibi hikâyeyi görür.
    if (ilkGunMu()) import('./ilkGun.js').then((m) => m.ilkGunAc({ sonra: bitti, yaz: bitti })).catch(bitti);
    else hikayeAcId('hosgeldin', { onKapat: bitti }).then((h) => { if (!h) bitti(); }).catch(bitti);
  }, 500);
}
