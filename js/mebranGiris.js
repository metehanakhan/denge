// 118/tema: asistana hızlı giriş. Sekmelerdeki küçük "Mebran'a sor" düğmeleri, boş durum yönlendirmeleri ve Ayarlar'daki
// Asistan bölümünün küre simgesi. Sohbet her zaman mevcut API'yle açılır: mebraEkran.mebraAc({ soru }).
// Topa (js/mebraTop.js) ve sohbet ekranına (js/mebraEkran.js) dokunmaz. Modül tembel yüklenir (ilk yük modül sayısı
// artmasın); Bugün onu açılışta dinamik içe aktarır, belge düzeyindeki tek tıklama dinleyicisi böylece hep kuruludur.
import { ASISTAN_ADI } from './asistanAd.js';
import { yonelmeEki, bulunmaEki, ayrilmaEki } from './beden.js';
import { esc } from './ui.js';

export { ASISTAN_ADI };
// bedenSohbet.adEki ile aynı kural (ünlü uyumu beden.js ek kurucularından); ağır sohbet modülü yüklenmesin diye burada
export const adEki = (tur = '', ad = ASISTAN_ADI) => ({ yonelme: yonelmeEki, bulunma: bulunmaEki, ayrilma: ayrilmaEki }[tur]?.(ad) ?? ad);

// Küçük, durağan küre (topun renkleri; göz kırpma ve hareket yok). boy: 'k' 22 px, '' 32 px, 'b' 44 px
export const kure = (boy = '') => `<span class="mbr-kure${boy ? ' ' + boy : ''}" aria-hidden="true"><i></i><i></i></span>`;

// Satır içi "Mebran'a sor" düğmesi; soru boşsa sohbet yalnız açılır
export function sorDugmesi(soru = '', { metin = `${adEki('yonelme')} sor`, sinif = '' } = {}) {
  const etiket = soru ? `${adEki('yonelme')} sor: ${soru}` : `${adEki('yonelme')} sor`;
  return `<button type="button" class="mbr-sor${sinif ? ' ' + sinif : ''}" data-mebran-sor="${esc(soru)}" aria-label="${esc(etiket)}">${kure('k')}<span>${esc(metin)}</span></button>`;
}

export function mebranAc(soru = '') {
  return import('./mebraEkran.js').then((m) => m.mebraAc(soru ? { soru } : {}));
}

// ---------- "Anlat" düğmesi (22 Aralık: ipuçları kalktı, bilgiyi Mebran verir) ----------
// Konu kimlikleri: ui.js anlatDugmesi(konu, ...). Liste ve her konuda anlatılacaklar:
// js/mebraAnlatKonu.js. Karta özel anlatımı olanlar ui.js ANLATIM'da; burada soru, anlatımı olmayan konunun sohbet sorusu.
export const KONULAR = {
  'kalori-hedefi': { ad: 'Kalori hedefin', soru: 'Kalori hedefim nasıl hesaplanıyor?' },
  trend: { ad: 'Trend', soru: 'Trend neden tartıdan farklı?' },
  yolculuk: { ad: 'Hedefe yolculuk', soru: 'Hedefime ne zaman varırım?' },
  harcama: { ad: 'Gerçek harcaman', soru: 'Harcamam nasıl hesaplanıyor?' },
  'uyku-tarti': { ad: 'Uyku ve tartı', soru: 'Uyku kiloyu etkiler mi?' },
  'enerji-dengesi': { ad: 'Dünkü enerji dengesi', soru: 'Kalori açığı nedir?' },
  tabak: { ad: 'Tabağın dengesi', soru: 'Tabak dengesi ne?' },
  cesitlilik: { ad: 'Besin çeşitliliği', soru: 'Besin çeşitliliği nedir?' },
  'ogun-ozeti': { ad: 'Günün özeti', soru: 'Makro nedir?' },
  kompozisyon: { ad: 'Vücut kompozisyonu', soru: 'Bel boy oranı nasıl hesaplanır?' },
  'su-hedefi': { ad: 'Su hedefi', soru: 'Günde ne kadar su içmeliyim?' },
  hafta: { ad: 'Bu hafta', soru: 'Haftam nasıl geçti?' },
  tibbi: { ad: 'Tıbbi uyarı', soru: 'Sen doktor musun?' },
};
// Karta özel anlatımı olmayan konu: sohbeti konunun sorusuyla açar.
export function mebranAnlat(konu, kart = null) {
  return mebranAc(KONULAR[konu]?.soru || '');
}

// Belge düzeyinde tek dinleyici (modül bir kez değerlendirilir): [data-mebran-sor] her ekranda aynı çalışır
globalThis.document?.addEventListener('click', (e) => {
  const an = e.target.closest?.('[data-mebran-anlat]');
  if (an) { e.preventDefault(); mebranAnlat(an.dataset.mebranAnlat, an.closest('.kart, .gok, section')); return; }
  const b = e.target.closest?.('[data-mebran-sor]');
  if (!b || b.disabled) return;
  e.preventDefault();
  mebranAc(b.dataset.mebranSor || '');
});
