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

// Belge düzeyinde tek dinleyici (modül bir kez değerlendirilir): [data-mebran-sor] her ekranda aynı çalışır
globalThis.document?.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-mebran-sor]');
  if (!b || b.disabled) return;
  e.preventDefault();
  mebranAc(b.dataset.mebranSor || '');
});
