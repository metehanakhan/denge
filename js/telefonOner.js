// "Adımını telefonun saysın" önerisi (24 Aralık, kullanıcı: "saati olmayanlarıda düşünmek lazım", "Saatini bağlayamayanlara da
// bu öneriyi sunalım"): Bugün'de ve Adım ekranında resimli kart. Adım kaynağı olmayana bir kez; başlatınca ya da kapatınca
// bir daha çıkmaz. Yalnız Android uygulaması: iPhone ve web telefonun sayacını okuyamaz. Sayım: js/telefonAdim.js.
import { store, anahtar, gunEkle } from './store.js';
import { bildir, ikon } from './ui.js';
import { hcDestek } from './saglikbag.js';
import { telDestek, telefonSaysin } from './telefonAdim.js';
import { yolKartlari } from './yolSecim.js';
import { TELEFON_YOLU } from './saatMarka.js';

/** Saf (destek dışarıdan verilebilir): adım hiçbir yerden gelmiyor ve daha önce önerilmedi */
export function telOnerilir(s = store.get(), bugun = anahtar(), destek = hcDestek() || telDestek()) {
  if (!destek || s.telOneri || telSayiyor(s)) return false;
  return ![0, 1].some((n) => ['hc', 'tel'].includes(s.gunler?.[gunEkle(bugun, -n)]?.adimKaynak));
}
export const telSayiyor = (s = store.get()) => !!(s.telAdim?.acik || s.saatKur?.telBas);
const kapat = () => store.guncelle((s) => { s.telOneri = anahtar(); });
export const telKarti = () => `<div class="tel-oneri">${yolKartlari([TELEFON_YOLU])}<button type="button" class="ikon-dugme" data-tel-gec aria-label="Kapat">${ikon('kapat', 'k')}</button></div>`;

/** Resimli iki adım, sonra izin ve sayım. sonra(oldu): açan ekran tazelenir */
export async function telBaslatAc(sonra = () => {}) {
  const { nasilAc } = await import('./nasilYap.js');
  nasilAc({ id: 'diger', yolId: 'telefon' }, { yolSec: async () => {
    const r = await telefonSaysin();
    if (r.ok) { bildir('Adımını telefonun sayıyor'); sonra(true); return; }
    sonra(false);
    (await import('./saatEkran.js')).saatBaglaAc({ sonuc: r });
  } });
}
/** Kartı yerine koyar; önerilmiyorsa yer boş kalır */
export function telKartiKoy(yer) {
  if (!yer) return;
  if (!telOnerilir()) { yer.replaceChildren(); return; }
  yer.innerHTML = telKarti();
  yer.onclick = (e) => {
    if (e.target.closest('[data-tel-gec]')) { kapat(); yer.replaceChildren(); } else if (e.target.closest('[data-yol="telefon"]')) telBaslatAc(() => { kapat(); yer.replaceChildren(); });
  };
}
