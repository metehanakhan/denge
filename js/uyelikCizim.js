// Üyelik ekranlarının çizimi (24 Aralık 2026): kayıt, açık onay, üyelik kartı, e-posta, Hesabım, hesabı silme, yönetici.
// Yalnız HTML döner; bağlama js/uyelikEkran.js'te. Görünüm css/uyelik.css. Google düğmesi Google'ın marka kuralına uyar:
// dört renkli "G" değişmez, beyaz zeminde durur, yazı uygulamaya girildiğini söyler.
import { esc, ikon, sayi } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { karsilamaGorseli } from './karsilama.js';

const G = '<svg class="uy-g" viewBox="0 0 256 262" aria-hidden="true"><path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"/><path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"/><path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"/><path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"/></svg>';
export const googleDugme = (yazi = 'Google ile kayıt ol') => `<button type="button" class="uy-google" data-uy="google">${G}<span>${yazi}</span></button>`;
const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>';
const uzunTarih = (z) => new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const adBoyu = (ad) => `${Math.max(1.05, Math.min(1.9, 25 / Math.max(1, ad.length))).toFixed(3)}rem`;

// Karşılama: tek dokunuşla kayıt en üstte; hesapsız kullanım ve yedek altta
export const karsilamaCiz = () => `<div class="kurulum k-hosgeldin uy-ilk">${karsilamaGorseli()}<div class="k-ust k-ust-bos"></div>
  <div class="k-govde"><div class="k-hos"><h1 class="karsilama k-soru">Hoş <span>geldin</span></h1>
    <p class="k-alt">Diyet listesi yok.<br>Her gün küçük bir adım var.</p></div></div>
  <div class="k-alt-dugmeler">${googleDugme()}
    <button type="button" class="dugme uy-ikinci" data-uy="eposta">E-posta ile kayıt ol</button>
    <div class="uy-baglar"><button class="metin-dugme" data-uy="hesapsiz">Hesapsız başla</button><button class="metin-dugme" data-uy="yedek">Yedeğim var</button></div></div></div>`;

const ust = '<div class="k-ust"><button class="k-geri" data-uy="geri" aria-label="Geri">' + ikon('sol') + '</button></div>';

// Açık onay: neyin gideceği, neyin telefonda kalacağı; kutu boş gelir, işaretlemeden saklama başlamaz
export const GIDEN = [['kilo', 'Kilon, ölçülerin ve hedefin'], ['ogun', 'Öğünlerin ve suyun'], ['spor', 'Sporun, adımın ve uykun'], ['kalp', 'Sağlık sorularının cevapları']];
export const onayCiz = ({ onayli = false } = {}) => `<div class="kurulum uy-onay">${ust}<div class="k-govde">
    <p class="k-ustyazi">Bir onayın gerek</p><h1 class="k-soru">Kayıtların hesabında saklansın mı?</h1>
    <p class="k-neden">Telefonun değişse de kaldığın yerden sürersin.</p>
    <div class="uy-liste">${GIDEN.map(([s, m]) => `<div>${simgeKutusu(s, 34)}<span>${m}</span></div>`).join('')}</div>
    <p class="uy-kalan">${ikon('kilit', 'k')}<span>Fotoğrafların telefonundan çıkmaz. Öteki kullanıcılar kayıtlarını göremez.</span></p>
    <label class="uy-riza"><input type="checkbox" data-uy-riza${onayli ? ' checked' : ''}><i aria-hidden="true">${TIK}</i><span>Sağlık bilgilerimin Avrupa’daki sunucuda, hesabımda saklanmasına onay veriyorum. <button type="button" class="metin-dugme" data-uy="aydinlatma">Aydınlatma metni</button></span></label>
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="onayla"${onayli ? '' : ' disabled'}>Onayla ve devam et</button><button class="metin-dugme" data-uy="telefonda">Şimdilik telefonumda kalsın</button></div></div>`;

// Üyelik kartı: isim kartının kardeşi, üst kenarı mezura
export const kart = ({ ad, eposta, tarih, no }) => `<div class="uy-kart"><span class="uy-kart-logo"><img src="./icons/icon.svg" alt="" width="26" height="26">Kiloa</span>
  <span class="uy-kart-kim"><b class="karsilama" style="font-size:${adBoyu(ad)}">${esc(ad)}</b><span class="uy-kart-eposta">${esc(eposta)}</span></span>
  <span class="uy-kart-alt"><span>Üyelik<b>${uzunTarih(tarih)}</b></span>${no ? `<span>Üye no<b>${String(no).padStart(4, '0')}</b></span>` : ''}</span></div>`;

// Kayıt bitti (gelen yok) ya da eski kayıtlar geri geldi (gelen: [[sayı, ad]])
export const hazirCiz = (u, gelen = null) => `<div class="kurulum uy-hazir"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru karsilama">${gelen ? 'Tekrar hoş geldin' : 'Kaydın tamam'}</h1>
    <p class="k-neden">${gelen ? 'Kayıtların bu telefona geri geldi.' : 'Artık kayıtların seninle gelir.'}</p>
    <div class="uy-sahne">${kart(u)}</div>
    ${gelen ? `<div class="uy-gelen">${gelen.map(([n, m]) => `<div><b>${sayi(n)}</b><span>${m}</span></div>`).join('')}</div>` : ''}
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="basla">${gelen ? 'Kaldığım yerden devam et' : 'Planımı hazırlayalım'}</button><span class="k-alt-bag"></span></div></div>`;

// E-posta: şifre yok, altı haneli kod. asama: 'adres' | 'kod'
export const epostaCiz = ({ asama = 'adres', eposta = '', kod = '' } = {}) => `<div class="kurulum uy-eposta">${ust}<div class="k-govde">
    ${asama === 'adres' ? `<h1 class="k-soru">E-posta adresin?</h1><p class="k-neden">Şifre yok. Sana altı haneli bir kod yollarız, onunla girersin.</p>
      <input class="girdi uy-adres" type="email" inputmode="email" autocomplete="email" placeholder="ornek@eposta.com" aria-label="E-posta adresi" value="${esc(eposta)}">`
    : `<h1 class="k-soru">Kodu yaz</h1><p class="k-neden"><b>${esc(eposta)}</b> adresine yolladık. Gelmediyse gereksiz kutusuna da bak.</p>
      <label class="uy-kod"><input inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Altı haneli kod" value="${esc(kod)}">${[0, 1, 2, 3, 4, 5].map((i) => `<span class="${i === kod.length ? 'sira' : ''}" aria-hidden="true">${esc(kod[i] || '')}</span>`).join('')}</label>
      <button class="metin-dugme uy-yeniden" data-uy="yeniden">Yeni kod yolla</button>`}
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="${asama === 'adres' ? 'kod-yolla' : 'kod-gir'}"${asama === 'adres' ? (eposta ? '' : ' disabled') : kod.length === 6 ? '' : ' disabled'}>${asama === 'adres' ? 'Kod yolla' : 'Devam'}</button><span class="k-alt-bag"></span></div></div>`;

// Hesabım (Araçlar'dan açılan sayfanın içi)
export const hesabimCiz = ({ u, saklama, son }) => `<div class="yigin uy-hesabim">${kart(u)}
  <div class="uy-durum${saklama ? '' : ' kapali'}"><i>${saklama ? TIK : ikon('kilit', 'k')}</i><span><b>${saklama ? 'Kayıtların güncel' : 'Yalnız telefonunda'}</b><span>${saklama ? son : 'Hesabına kayıt gitmiyor'}</span></span></div>
  <div class="kart ds-kart"><div class="liste">
    <label class="liste-ogesi ds-satir ds-anahtar">${simgeKutusu('yedekOnay', 36)}<span class="esnek"><b>Hesabımda sakla</b><span>Kapatırsan sunucudaki kopya silinir</span></span><span class="anahtar-dugme"><input type="checkbox" data-uy-sakla${saklama ? ' checked' : ''}><span></span></span></label>
    <button class="liste-ogesi ds-satir" data-uy="indir">${simgeKutusu('depo', 36)}<span class="esnek"><b>Verilerimi indir</b></span>${ikon('sag', 'k')}</button>
    <button class="liste-ogesi ds-satir" data-uy="aydinlatma">${simgeKutusu('gizlilik', 36)}<span class="esnek"><b>Gizlilik ve onayım</b></span>${ikon('sag', 'k')}</button>
  </div></div>
  <button class="dugme ikincil-d tam" data-uy="cik">Çıkış yap</button>
  <button class="metin-dugme uy-sil" data-uy="sil">Hesabımı sil</button></div>`;

export const silCiz = () => `<div class="yigin uy-silme"><p>Bir kez silinince geri gelmez.</p>
  <ul><li>Hesabın ve sunucudaki bütün kayıtların hemen silinir.</li><li>Bu telefondaki kayıtlar kalır, hesapsız devam edersin.</li></ul>
  <button class="dugme tam uy-kirmizi" data-uy="sil-kesin">Hesabımı kalıcı olarak sil</button><button class="dugme ikincil-d tam" data-kapat>Vazgeç</button></div>`;

// Yönetici: kim ne zaman kaydolmuş. Kilo, öğün gibi hiçbir sağlık bilgisi bu ekrana gelmez.
export const OLAY = { kayit: 'Kaydoldu', giris: 'Giriş yaptı', cikis: 'Çıkış yaptı', silme: 'Hesabını sildi' };
export const yoneticiCiz = ({ toplam, yeni7, aktif7, gunler, uyeler, olaylar }) => {
  const enCok = Math.max(1, ...gunler);
  return `<div class="yigin uy-yonet"><div class="uy-ozet"><div class="ana"><b>${sayi(toplam)}</b><span>üye</span></div><div><b>${sayi(yeni7)}</b><span>bu hafta yeni</span></div><div><b>${sayi(aktif7)}</b><span>bu hafta aktif</span></div>
    <figure><div class="uy-sutun" role="img" aria-label="Son 14 günde kayıtlar">${gunler.map((n) => `<i style="--h:${(n / enCok).toFixed(2)}"${n ? '' : ' class="bos"'}></i>`).join('')}</div><figcaption><span>14 gün önce</span><span>Bugün</span></figcaption></figure></div>
  <section><p class="ds-baslik">Üyeler</p><div class="kart ds-kart"><div class="liste">${uyeler.map((u) => `<div class="liste-ogesi uy-uye"><i style="--t:${u.ton}">${esc(u.eposta[0].toLocaleUpperCase('tr'))}</i><span class="esnek"><b>${esc(u.eposta)}</b><span>${u.yol === 'google' ? 'Google' : 'E-posta'}, ${esc(u.kayit)}</span></span><span class="uy-son">${esc(u.son)}</span></div>`).join('')}</div></div></section>
  <section><p class="ds-baslik">Kayıt defteri</p><ol class="uy-defter">${olaylar.map((o) => `<li class="${o.tur}"><time>${esc(o.saat)}</time><span><b>${OLAY[o.tur]}</b> ${esc(o.kim)}</span></li>`).join('')}</ol></section>
  <p class="uy-kalan">${ikon('kilit', 'k')}<span>Kilo, öğün ve sağlık bilgisi burada görünmez.</span></p></div>`;
};
