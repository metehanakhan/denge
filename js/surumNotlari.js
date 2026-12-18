// "Neler yeni" (1.15.0 §2.8): uygulama yeni sürümle ilk açıldığında 3 kartlık kart pencere (js/hikaye.js), bir kez.
// Sürüm notları tek yerde: SURUM_NOTLARI (sürüm → 3 madde). Kural: 3 madde, başlık + metin toplamı (pencere adı dahil)
// ≤ NOT_KELIME kelime, sade koç dili; her sayının yanında birimi. Tembel yüklenir (app.js, açılıştan biraz sonra).
// Gösterim kuralları (nelerYeniKarar):
//  - Gösterilen son sürüm store'da: s.gorulenSurum. Kartlar açılırken yazılır; kapatılsa da bir daha çıkmaz.
//  - Kurulumu yeni bitiren (js/views/kurulum.js) ya da yedekten geri yükleyen (store.iceAktar) bu sürümle tanışmış sayılır.
//  - Atlanan sürümlerden yalnız en yenisinin notu gösterilir; yeni sürümün notu yoksa sessizce "görüldü" yazılır.
//  - Ertelenir (bir sonraki açılışa; hiçbir şey yazılmaz): kurulum bitmemişse, Bugün tanıtım turu henüz görülmemişse
//    (hoş geldin hikâyesi aranmaz: turu o hikâyeden önce görmüş eski kullanıcıda hiç yazılmamış olabilir), açık bir
//    alt sayfa ya da pencere varsa, açılış Bugün dışında bir ekransa, APK soğuk başlatmada simge kısayoluyla açıldıysa
//    (kısayol işleyicisi açık pencerede kısayolu yok sayar: js/kisayol.js).
import { SURUM, surumKarsilastir } from './surum.js';

export const NOT_KELIME = 40;
export const NELER_YENI_AD = 'Neler yeni';

// Görsel türleri: numara (kurulumdaki soru ekranı sayısı, EKRANLAR'dan sayılır: kurulum.js SORU_EKRANLARI,
// "9 soru"), telefon (yaz ve ekle), mikrofon
export const SURUM_NOTLARI = {
  '1.15.0': [
    { gorsel: 'numara', baslik: 'Daha kısa kurulum', metin: 'Koçun ilk günlerde günde bir soruyla seni tanır.' },
    { gorsel: 'telefon', baslik: 'Öğün 10 saniyede', metin: 'Sık yediğini tek dokunuşla ekle ya da kaloriyi doğrudan yaz.' },
    { gorsel: 'mikrofon', baslik: 'Sesle yaz', metin: "Android'de yemeği söyle, yazıya dönsün." },
  ],
  '1.20.0': [
    { gorsel: 'telefon', baslik: 'Raflarda 5 bin ürün', metin: 'İçindekileri, katkıları ve alerjenleri gör.' },
    { gorsel: 'tik', baslik: 'Mebran daha bilgili', metin: 'Sohbetle haftalık menü kurar, ekranı gezdirir.' },
    { gorsel: 'tik', baslik: 'Tabağın dengesi', metin: 'Öğünün yarısı sebze mi, tek bakışta gör.' },
  ],
  '1.20.1': [
    { gorsel: 'telefon', baslik: 'Market ürünleri ayrı', metin: 'Raf raf gez, fotoğrafıyla seç.' },
    { gorsel: 'tik', baslik: 'Hazır menüler', metin: 'Tek dokunuşla bütün öğünü ekle.' },
    { gorsel: 'tik', baslik: 'Akıllı süzgeçler', metin: 'Yüksek protein, lifli, az şekerli ürünleri bul.' },
  ],
};

export const kelimeSay = (t) => (String(t).match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu) || []).length;
export const notKelime = (maddeler, ad = NELER_YENI_AD) => kelimeSay(ad) + maddeler.reduce((a, m) => a + kelimeSay(m.baslik) + kelimeSay(m.metin), 0);

// (gorulen, surum] aralığındaki en yeni not; yoksa null
export function nelerYeniNotu(gorulen, surum = SURUM, notlar = SURUM_NOTLARI) {
  const aday = Object.keys(notlar)
    .filter((v) => surumKarsilastir(v, gorulen || '0') > 0 && surumKarsilastir(v, surum) <= 0)
    .sort(surumKarsilastir);
  const v = aday.at(-1);
  return v ? { surum: v, maddeler: notlar[v] } : null;
}

/**
 * Döner: { durum: 'goster', not } | { durum: 'notYok' } (sessizce görüldü yaz) | { durum: 'goruldu' } |
 *        { durum: 'ertele', neden: 'kurulum'|'tur'|'kisayol'|'pencere'|'rota' }
 */
export function nelerYeniKarar(s, { surum = SURUM, notlar = SURUM_NOTLARI, acikPencere = false, kisayol = false, rota = 'bugun' } = {}) {
  if (!s?.profil?.kurulum) return { durum: 'ertele', neden: 'kurulum' };
  if (s.gorulenSurum && surumKarsilastir(s.gorulenSurum, surum) >= 0) return { durum: 'goruldu' };
  const not = nelerYeniNotu(s.gorulenSurum, surum, notlar);
  if (!not) return { durum: 'notYok' };
  if (!s.tur?.bugun) return { durum: 'ertele', neden: 'tur' };
  if (kisayol) return { durum: 'ertele', neden: 'kisayol' };
  if (acikPencere) return { durum: 'ertele', neden: 'pencere' };
  if (rota !== 'bugun') return { durum: 'ertele', neden: 'rota' };
  return { durum: 'goster', not };
}

// ---------- Kart pencere
const mikrofonCizim = () => `<svg class="hk-svg" viewBox="0 0 300 240" aria-hidden="true"><g class="hk-yuz">
  <circle class="hk-p" cx="150" cy="112" r="84"/><rect class="hk-v" x="122" y="48" width="56" height="100" rx="28"/>
  <path class="hk-cv" d="M98 112a52 52 0 0 0 104 0M150 164v26M122 192h56" fill="none" stroke-width="10" stroke-linecap="round"/></g>
  <g class="hk-belir" style="--g:.3s"><path class="hk-cv" d="M250 82a40 40 0 0 1 0 60M50 82a40 40 0 0 0 0 60" fill="none" stroke-width="8" stroke-linecap="round" opacity=".55"/></g></svg>`;

export async function nelerYeniKartlari(not) {
  const [C, { SORU_EKRANLARI }] = await Promise.all([import('./hikayeCizim.js'), import('./views/kurulum.js')]);
  const gorsel = { numara: () => C.sayiKart(`${SORU_EKRANLARI.length} soru`), telefon: () => C.telefon(), mikrofon: mikrofonCizim };
  return not.maddeler.map((m) => ({ gorsel: (gorsel[m.gorsel] || C.tik)(), baslik: m.baslik, metin: m.metin }));
}

// Açılışta bir kez (app.js). kisayolGeldi: APK'da bu açılışta bir simge kısayolu işlendi mi. surum: testler için.
export async function nelerYeniKontrol({ kisayolGeldi = false, surum = SURUM } = {}) {
  const [{ store }, ui] = await Promise.all([import('./store.js'), import('./ui.js')]);
  const karar = () => nelerYeniKarar(store.get(), {
    surum,
    acikPencere: ui.acikKatmanVar() || !!document.querySelector('.hikaye:not(.kapaniyor), .tur-kok, .sayfa-arka'),
    kisayol: kisayolGeldi || location.hash.includes('?'), // parametre (kısayol, bağlantı) henüz işlenmemiş
    rota: location.hash.slice(2).split('?')[0] || 'bugun',
  });
  let k = karar();
  if (k.durum === 'notYok') store.sessiz((s) => { s.gorulenSurum = surum; });
  if (k.durum !== 'goster') return k;
  const [{ hikayeAc }, kartlar] = await Promise.all([import('./hikaye.js'), nelerYeniKartlari(k.not)]);
  k = karar(); // modüller gelirken başka bir pencere açılmış olabilir
  if (k.durum !== 'goster') return k;
  store.sessiz((s) => { s.gorulenSurum = surum; });
  hikayeAc({ konu: NELER_YENI_AD, kartlar });
  return k;
}
