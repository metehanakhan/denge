// Üyelik ekranlarının çizimi (24 Aralık 2026): kayıt, açık onay, üyelik kartı, e-posta, Hesabım, hesabı silme, yönetici.
// Yalnız HTML döner; bağlama js/uyelikEkran.js'te. Görünüm css/uyelik.css. Google düğmesi Google'ın marka kuralına uyar:
// dört renkli "G" değişmez, beyaz zeminde durur, yazı uygulamaya girildiğini söyler.
import { esc, ikon, sayi, ondalik } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { karsilamaGorseli, mezuraHalka } from './karsilama.js';
import { SORUMLU, YEDEK_GUN } from './uyelikAyar.js';
export { SORUMLU, YEDEK_GUN };

const G = '<svg class="uy-g" viewBox="0 0 256 262" aria-hidden="true"><path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"/><path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"/><path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"/><path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"/></svg>';
export const googleDugme = (yazi = 'Google ile kayıt ol') => `<button type="button" class="uy-google" data-uy="google">${G}<span>${yazi}</span></button>`;
const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>';
const uzunTarih = (z) => new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const adBoyu = (ad) => `${Math.max(1.05, Math.min(1.9, 25 / Math.max(1, ad.length))).toFixed(3)}rem`;

// Karşılama: kayıt düğmeleri altta. duzen 'ust': giriş sağ üstte, hesapsız başlamak üçüncü seçenek; 'alt': giriş düğmelerin
// altında, hesapsız sağ üstte. Yedekten dönüş giriş ekranının altında.
export const karsilamaCiz = (durum = null, duzen = 'ust') => { const G2 = duzen === 'ust'; return `<div class="kurulum k-hosgeldin uy-ilk">${karsilamaGorseli()}<div class="k-ust uy-ust"><button type="button" class="uy-kose" data-uy="${G2 ? 'girise' : 'hesapsiz'}">${G2 ? 'Giriş yap' : 'Hesapsız devam et'}</button></div>
  <div class="k-govde"><div class="k-hos"><h1 class="karsilama k-soru">Hoş <span>geldin</span></h1>
    <p class="k-alt">Diyet listesi yok.<br>Her gün küçük bir adım var.</p></div></div>
  <div class="k-alt-dugmeler">${durum ? hataYaz(durum) : ''}${googleDugme()}
    <button type="button" class="dugme uy-ikinci" data-uy="eposta">E-posta ile kayıt ol</button>
    ${G2 ? `<button type="button" class="uy-ucuncu" data-uy="hesapsiz">Hesapsız başla${ikon('sag', 'k')}</button>` : '<p class="uy-hesabin">Hesabın var mı?<button type="button" data-uy="girise">Giriş yap</button></p>'}</div></div>`; };

const ust = '<div class="k-ust"><button class="k-geri" data-uy="geri" aria-label="Geri">' + ikon('sol') + '</button></div>';

// Açık onay: neyin gideceği, neyin telefonda kalacağı; kutu boş gelir, işaretlemeden saklama başlamaz
export const GIDEN = [['kilo', 'Kilon, ölçülerin ve hedefin'], ['ogun', 'Öğünlerin ve suyun'], ['spor', 'Sporun, adımın ve uykun'], ['kalp', 'Sağlık sorularının cevapları']];
export const onayCiz = ({ onayli = false, geri = true, mesgul = false, durum = null } = {}) => `<div class="kurulum uy-onay">${geri ? ust : '<div class="k-ust k-ust-bos"></div>'}<div class="k-govde">
    <p class="k-ustyazi">Bir onayın gerek</p><h1 class="k-soru">Kayıtların hesabında saklansın mı?</h1>
    <p class="k-neden">Telefonun değişse de kaldığın yerden sürersin.</p>
    <div class="uy-liste">${GIDEN.map(([s, m]) => `<div>${simgeKutusu(s, 34)}<span>${m}</span></div>`).join('')}</div>
    <p class="uy-kalan">${ikon('kilit', 'k')}<span>Fotoğrafların telefonundan çıkmaz. Yönetici ekranında yalnız adın, e-postan ve cinsiyetin görünür. Kiloa 18 yaş ve üstü içindir.</span></p>
    <label class="uy-riza"><input type="checkbox" data-uy-riza${onayli ? ' checked' : ''}><i aria-hidden="true">${TIK}</i><span>Sağlık bilgilerimin Avrupa’daki sunucuda, hesabımda saklanmasına onay veriyorum. <button type="button" class="metin-dugme" data-uy="aydinlatma">Aydınlatma metni</button></span></label>${durum ? hataYaz(durum) : ''}
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="onayla"${onayli && !mesgul ? '' : ' disabled'}>${mesgul ? 'Bir saniye…' : 'Onayla ve devam et'}</button><button class="metin-dugme" data-uy="telefonda">Şimdilik telefonumda kalsın</button></div></div>`;

// Üyelik kartı: isim kartının kardeşi, üst kenarı mezura. beden: { cinsiyet, boy, kilo, hedef } plan soruları bitince dolar, tartıldıkça
// güncellenir (kaynak telefondaki profil; yönetici ekranına hiç gitmez). Kayıt modunda (hamilelik) hedef yoktur.
export const kart = ({ ad = '', eposta, tarih, no, beden = null, sade = false }) => {
  const h = beden ? [['Cinsiyet', beden.cinsiyet === 'k' ? 'Kadın' : 'Erkek'], ['Boy', `${sayi(beden.boy)}<small>cm</small>`], ['Kilo', `${ondalik(beden.kilo)}<small>kg</small>`], ...(beden.hedef ? [['Hedef', `${ondalik(beden.hedef)}<small>kg</small>`]] : [])]
    : ['Cinsiyet', 'Boy', 'Kilo', 'Hedef'].map((x) => [x, '']);
  return `<div class="uy-kart${beden || sade ? '' : ' bekliyor'}"><span class="uy-kart-logo"><img src="./icons/icon.svg" alt="" width="26" height="26">Kiloa${no ? `<small>No ${String(no).padStart(4, '0')}</small>` : ''}</span>
  <span class="uy-kart-kim">${ad ? `<b class="karsilama" style="font-size:${adBoyu(ad)}">${esc(ad)}</b>` : '<b class="uy-adsiz"><i></i></b>'}<span class="uy-kart-eposta">${esc(eposta)}</span></span>
  ${sade ? '' : `<span class="uy-kart-beden">${h.map(([a, v]) => `<span>${a}<b>${v || '<i></i>'}</b></span>`).join('')}</span>
  <span class="uy-kart-alt">${beden ? `${uzunTarih(tarih)} tarihinden beri üye` : 'Boş yerler planını hazırlayınca dolar'}</span>`}</div>`;
};

// Girişin sonu. hal: 'yeni' (sorular sırada) | 'geldi' (kayıtlar geri geldi) | 'kayitli' (kaydolurken hesabı zaten varmış)
// | 'eklendi' (hesapsız kullanan kaydoldu, sorular yeniden sorulmaz) | 'telefonda' (onay vermedi). gelen: [[sayı, ad]]
export const HAZIR = {
  yeni: ['Kaydın tamam', 'Sırada birkaç kısa soru var. Cevapladıkça planın çıkar, kartın dolar.', 'Planımı hazırlayalım'],
  geldi: ['Tekrar hoş geldin', 'Kayıtların bu telefona geri geldi.', 'Kaldığım yerden devam et'],
  kayitli: ['Seni tanıyoruz', 'Bu adresle zaten hesabın vardı. Yenisini açmadık, kayıtların geri geldi.', 'Kaldığım yerden devam et'],
  eklendi: ['Kayıtların hesabında', 'Hiçbir şeyi yeniden sormuyoruz. Kartın da doldu.', 'Devam et'],
  telefonda: ['Kaydın tamam', 'Kayıtların yalnız bu telefonda duracak. Fikrini değiştirirsen Hesabım ekranından açarsın.', 'Planımı hazırlayalım'],
};
/** Hesaptaki kayıtlar inerken; hata: UY_HATA adı */
export const bekleCiz = ({ baslik = 'Kayıtların geliyor', hata = null } = {}) => `<div class="kurulum uy-bekle"><div class="k-ust k-ust-bos"></div><div class="k-govde"><div class="k-hesap"><div class="kh">${mezuraHalka()}<h1 class="k-soru">${hata ? 'Kayıtların bekliyor' : baslik}</h1></div>${hata ? hataYaz(hata) : ''}</div></div>
  <div class="k-alt-dugmeler">${hata ? `<button class="dugme tam" data-uy="tekrar">Yeniden dene</button><button class="metin-dugme" data-uy="sonra">Şimdi değil</button>` : '<span class="k-alt-bag"></span>'}</div></div>`;
const gelenler = (l) => `<div class="uy-gelen" style="--n:${l.length}">${l.map(([n, m]) => `<div><b>${sayi(n)}</b><span>${m}</span></div>`).join('')}</div>`;
export const hazirCiz = (u, hal = 'yeni', gelen = null) => `<div class="kurulum uy-hazir"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru karsilama">${HAZIR[hal][0]}</h1><p class="k-neden">${HAZIR[hal][1]}</p>
    <div class="uy-sahne">${kart(u)}</div>${gelen ? gelenler(gelen) : ''}
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="basla">${HAZIR[hal][2]}</button><span class="k-alt-bag"></span></div></div>`;

// İki yanda da kayıt vardı: ne birleşti. bu, hesap, son: gün sayıları
const deste = (n, ad, sinif) => `<div class="uy-deste ${sinif}"><i aria-hidden="true"></i><b>${sayi(n)}</b><span>${ad}</span></div>`;
export const birlestiCiz = ({ bu, hesap, son }) => `<div class="kurulum uy-hazir uy-birlesti"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru karsilama">Kayıtların birleşti</h1><p class="k-neden">Bu telefonda da hesabında da kayıt vardı. Hepsini bir araya getirdik, hiçbir gün silinmedi.</p>
    <div class="uy-birles"><div>${deste(bu, 'gün bu telefonda', 'k1')}${deste(hesap, 'gün hesabında', 'k2')}</div>
      <svg viewBox="0 0 280 64" aria-hidden="true"><path d="M62 2C62 40 140 22 140 60M218 2C218 40 140 22 140 60"/></svg>${deste(son, 'gün, hepsi bir arada', 'k3')}</div>
    <p class="uy-kalan">${ikon('bilgi', 'k')}<span>Aynı kayıt bir kez sayılır. Aynı gün iki kez tartıldıysan en son yazdığın kalır.</span></p>
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="basla">Devam et</button><span class="k-alt-bag"></span></div></div>`;

// Telefonda önceden kayıt varsa. Hiçbir hesaba bağlı değilse sorulur; "benim değil" silmez, çıkınca yine burada olur.
export const sahipsizCiz = ({ eposta, gun }) => `<div class="kurulum uy-baska"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru">Bu telefondaki kayıtlar senin mi?</h1><p class="k-neden">Burada hiçbir hesaba bağlı olmayan ${sayi(gun)} günlük kayıt var.</p>
    <div class="uy-secim"><button type="button" data-uy="benim">${simgeKutusu('profil', 44)}<span><b>Evet, benim</b><span>${esc(eposta)} hesabına eklenir</span></span>${ikon('sag', 'k')}</button>
      <button type="button" data-uy="degil">${simgeKutusu('gizlilik', 44)}<span><b>Benim değil</b><span>Hesabına karışmaz. Silinmez, sen çıkınca yine burada olur.</span></span>${ikon('sag', 'k')}</button></div>
  </div></div>`;
// Başka bir hesaba bağlıysa SORULMAZ: sağlık bilgisi hesaptan hesaba geçmez. Kayıtlar kenara alınır, yalnız sahibi girince açılır.
export const baskasininCiz = () => `<div class="kurulum uy-hazir uy-baska"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru">Bu telefonda başka bir hesabın kayıtları var</h1><p class="k-neden">Onları göremezsin, senin hesabına da karışmazlar. Sahibi girince geri gelirler.</p>
    <div class="uy-sahne"><span class="uy-kapali-kart" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7.5 10.500V8a4.500 4.500 0 0 1 9 0v2.500"/><rect x="5" y="10.500" width="14" height="10" rx="3" fill="currentColor" stroke="none"/></svg></span></div>
    <p class="uy-kalan">${ikon('bilgi', 'k')}<span>O hesap da seninse önce onunla gir, kayıtlarını indir, sonra buraya yükle.</span></p>
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="basla">Kendi hesabımla devam et</button><button type="button" class="metin-dugme" data-uy="oteki">Öteki hesapla gir</button></div></div>`;

// Araçlar'daki giriş: hesapsızda davet, üyede durum
export const hesapSeridi = (u = null, saklama = true, durum = 'Kayıtların güncel') => `<button type="button" class="uy-serit" data-e="uyelik"><img src="./icons/icon.svg" alt="" width="40" height="40"><span><b>${u ? 'Hesabım' : 'Kayıtların yalnız bu telefonda'}</b><span>${u ? (saklama ? durum : 'Kayıtların yalnız bu telefonda') : 'Hesap aç, kaybolmasınlar'}</span></span>${ikon('sag', 'k')}</button>`;

// Hesapsız kullananın sonradan kaydolması (Araçlar'dan açılan sayfanın içi)
export const hesapAcCiz = ({ gun = 0 } = {}) => `<div class="yigin uy-hesapac"><div class="uy-telefonda">${simgeKutusu('telefon', 52)}<span><b>${gun ? `${sayi(gun)} günlük kaydın` : 'Kayıtların'} yalnız bu telefonda</b><span>Telefon kaybolursa ya da uygulama silinirse gider.</span></span></div>
  <p>Hesap açınca kayıtların olduğu gibi hesabına taşınır. Soruları yeniden sormayız.</p>
  ${googleDugme()}<button type="button" class="dugme ikincil-d tam" data-uy="eposta">E-posta ile kayıt ol</button><button type="button" class="metin-dugme uy-orta" data-uy="girise">Hesabım var, giriş yap</button></div>`;

// E-posta (24 Aralık, kullanıcı): kaydolurken şifre belirlenir, kod yalnız ilk kayıtta bir kez gelir; sonra hep e-posta ve şifre.
// Adres ve şifre bir zarfın üstüne yazılır, kod mektuptan okunur.
// asama: 'kayit' | 'kod' | 'giris' | 'unut' (sıfırlama iste) | 'sifir' (sıfırlama kodu) | 'yeni' (yeni şifre)
const PUL = '<span class="uy-pul" aria-hidden="true"><img src="./icons/icon.svg" alt="" width="40" height="40"></span><svg class="uy-damga" viewBox="0 0 120 60" aria-hidden="true"><path d="M2 12q14-9 28 0t28 0 28 0 28 0M2 24q14-9 28 0t28 0 28 0 28 0M2 36q14-9 28 0t28 0 28 0 28 0M2 48q14-9 28 0t28 0 28 0 28 0"/></svg>';
const GOZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/><path class="uy-cizik" d="M4 20L20 4"/></svg>';
export const SIFRE_EN_AZ = 8;
export const UY_HATA = {
  kod: 'Bu kod tutmadı. Son gelen e-postadaki kodu yaz.', bitti: 'Bu kodun süresi doldu. Yeni kod iste.', cok: 'Çok sık denedin. Biraz bekleyip yeniden dene.',
  ag: 'İnternete ulaşılamadı. Bağlantını kontrol edip yeniden dene.', adres: 'Bu adres eksik görünüyor. Örnek: ad@gmail.com',
  giris: 'E-posta ya da şifre tutmadı. Google ile kaydolduysan Google düğmesini kullan.', kisa: `Şifren en az ${SIFRE_EN_AZ} karakter olsun.`, kolay: 'Bu şifre çok kolay bulunur. Başka bir şey seç.', baska: 'Şu an olmadı. Biraz sonra yeniden dene.',
  baglanti: 'Bu bağlantı kullanılmış ya da süresi dolmuş. Adresini yaz, yenisini yollayalım.', eski: 'Hesabındaki kayıtlar daha yeni bir Kiloa sürümünden. Önce bu telefondaki uygulamayı güncelle.', google: 'Google girişi tamamlanmadı. Yeniden dene ya da e-postanla kaydol.',
};
export const sureYaz = (sn) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
const hataYaz = (d) => `<p class="uy-hata" role="alert"${d ? '' : ' hidden'}>${d ? `${ikon('bilgi', 'k')}<span>${UY_HATA[d]}</span>` : ''}</p>`;
const satirAdres = (e, d) => `<label class="uy-sat"><span>E-posta</span><input type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" enterkeyhint="next" placeholder="ad@gmail.com" data-uy-adres value="${esc(e)}"${d === 'adres' || d === 'giris' ? ' aria-invalid="true"' : ''}></label>`;
const satirSifre = (ad, sf, acik, yeni, d) => `<label class="uy-sat uy-sat-sifre"><span>${ad}</span><input type="${acik ? 'text' : 'password'}" autocomplete="${yeni ? 'new-password' : 'current-password'}" autocapitalize="off" spellcheck="false" enterkeyhint="go" data-uy-sifre value="${esc(sf)}"${['kisa', 'kolay', 'giris'].includes(d) ? ' aria-invalid="true"' : ''}><button type="button" class="uy-goz${acik ? ' acik' : ''}" data-uy="goz" aria-pressed="${acik}" aria-label="Şifreyi ${acik ? 'gizle' : 'göster'}">${GOZ}</button></label>`;
const kural = (n) => `<p class="uy-kural${n >= SIFRE_EN_AZ ? ' oldu' : ''}" data-uy-kural><i aria-hidden="true">${TIK}</i><span>En az ${SIFRE_EN_AZ} karakter. Uzun ama aklında kalan bir cümle de olur.</span></p>`;
const baglanti = (soru, ad, eylem) => `<p class="uy-yeniden">${soru} <button type="button" class="metin-dugme" data-uy="${eylem}">${ad}</button></p>`;
export function epostaCiz({ asama = 'kayit', eposta = '', sifre = '', acik = false, kod = '', durum = null, kalan = 0, mesgul = false } = {}) {
  const kodda = asama === 'kod' || asama === 'sifir', adresTamam = /.+@.+\..{2,}/.test(eposta), sifreTamam = sifre.length >= SIFRE_EN_AZ;
  const B = {
    kayit: ['E-postanla kaydol', 'Adresini doğrulamak için bir kez kod yollarız.', `${satirAdres(eposta, durum)}${satirSifre('Şifre belirle', sifre, acik, true, durum)}`, 'Kaydol', 'kaydol', adresTamam && sifreTamam],
    giris: ['Tekrar hoş geldin', 'E-postan ve şifrenle gir.', `${satirAdres(eposta, durum)}${satirSifre('Şifre', sifre, acik, false, durum)}`, 'Giriş yap', 'gir', adresTamam && !!sifre],
    unut: ['Şifreni yenileyelim', 'Adresini yaz, sana bir kod ve bağlantı yollayalım.', satirAdres(eposta, durum), 'E-posta yolla', 'sifre-iste', adresTamam],
    yeni: ['Yeni şifreni belirle', 'Bundan sonra bu şifreyle girersin.', satirSifre('Yeni şifre', sifre, acik, true, durum), 'Şifremi kaydet', 'sifre-yaz', sifreTamam],
    kod: ['Kodu yaz', `<b>${esc(eposta)}</b> adresine yolladık. <button type="button" class="metin-dugme" data-uy="adres-degis">Değiştir</button>`, '', 'Devam', 'kod-gir', kod.length === 6],
    sifir: ['Kodu yaz', `<b>${esc(eposta)}</b> bizde kayıtlıysa kod az sonra orada. E-postadaki bağlantıya da dokunabilirsin.`, '', 'Devam', 'kod-gir', kod.length === 6],
  }[asama];
  const bitti = kodda && durum === 'bitti';
  return `<div class="kurulum uy-eposta uya-${asama}${durum ? ' hatali' : ''}">${ust}<form class="k-govde" novalidate data-uy-form><h1 class="k-soru">${B[0]}</h1><p class="k-neden">${B[1]}</p>
    ${kodda ? `<div class="uy-mektup"><label class="uy-kod"><input inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" enterkeyhint="done" aria-label="Altı haneli kod" data-uy-kod value="${esc(kod)}">${[0, 1, 2, 3, 4, 5].map((i) => `<span class="${i === Math.min(kod.length, 5) && !durum ? 'sira' : ''}" aria-hidden="true">${esc(kod[i] || '')}</span>`).join('')}</label></div>` : `<div class="uy-zarf${asama === 'unut' || asama === 'yeni' ? ' tek' : ''}">${PUL}${B[2]}</div>`}
    ${asama === 'kayit' || asama === 'yeni' ? (durum ? '' : kural(sifre.length)) : ''}${hataYaz(durum)}
    ${kodda ? `<p class="uy-yeniden">${kalan > 0 ? `Gelmedi mi? Gereksiz kutusuna bak. Yeni kod <b data-uy-sayac>${sureYaz(kalan)}</b> sonra.` : 'Gelmedi mi? <button type="button" class="metin-dugme" data-uy="yeniden">Yeni kod yolla</button>'}</p>` : ''}
    ${asama === 'giris' ? `<p class="uy-yeniden"><button type="button" class="metin-dugme" data-uy="unuttum">Şifremi unuttum</button></p><div class="uy-yada"><span>ya da</span>${googleDugme('Google ile giriş yap')}</div>` : ''}
  </form><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="${bitti ? 'yeniden' : B[4]}"${mesgul || !(bitti || B[5]) ? ' disabled' : ''}>${mesgul ? 'Bir saniye…' : bitti ? 'Yeni kod yolla' : B[3]}</button>
    ${asama === 'kayit' ? baglanti('Hesabın var mı?', 'Giriş yap', 'girise') : asama === 'giris' ? `${baglanti('Hesabın yok mu?', 'Kaydol', 'kayda')}${baglanti('Yedek dosyan mı var?', 'Geri yükle', 'yedek').replace('uy-yeniden', 'uy-yeniden uy-yedek')}` : ''}</div></div>`;
}

/** Şifre yenilendi. baglanti: e-postadaki bağlantıdan, tarayıcıda açıldı */
export const yenilendiCiz = ({ baglanti: b = false } = {}) => `<div class="kurulum uy-hazir uy-yenilendi"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru karsilama">Şifren yenilendi</h1><p class="k-neden">${b ? 'Telefonundaki Kiloa’ya dön, yeni şifrenle gir. İstersen burada da sürebilirsin.' : 'Bundan sonra bu şifreyle girersin.'} Açık kalan öteki cihazlardan çıkış yapıldı.</p>
    <div class="uy-sahne"><span class="uy-muhur" aria-hidden="true">${TIK}</span></div>
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="basla">Devam et</button><span class="k-alt-bag"></span></div></div>`;

// ---------- Aydınlatma metni ----------
// Başlıklar: Aydınlatma Yükümlülüğü Tebliği md. 4 (kimlik, amaç, aktarım, yöntem ve hukuki sebep, haklar). Açık rıza ayrı ekranda
// alınır (md. 5/1-f). Hukuki son kontrol uygulama sahibine aittir. Metin değişirse js/uyelik.js ONAY_METNI de değişir.
const bos = (v, ad) => (v ? esc(v) : `<mark class="uy-bos">${ad}</mark>`);
const maddeler = (l) => `<div class="uy-liste">${l.map(([s, b, a]) => `<div>${simgeKutusu(s, 34)}<span><b>${b}</b>${a ? `<small>${a}</small>` : ''}</span></div>`).join('')}</div>`;
export const AYDINLATMA = (k = SORUMLU) => [
  ['Bilgilerinden kim sorumlu?', `<p>Kiloa’yı <b>${bos(k.ad, 'ad soyad ya da unvan')}</b> geliştirir ve yürütür. Yasadaki adıyla veri sorumlusu odur.</p><p>Soruların için: <b>${bos(k.eposta, 'iletişim e-postası')}</b></p>`],
  ['Neleri saklıyoruz?', `${maddeler([['profil', 'Hesabın', 'Adın, e-posta adresin, kaydolduğun ve son kullandığın gün'], ['kilo', 'Bedenin', 'Kilon, ölçülerin, boyun, yaşın, cinsiyetin, hedefin'], ['ogun', 'Günlerin', 'Öğünlerin, suyun, sporun, adımın ve uykun'], ['kalp', 'Sağlığın', 'Sağlık sorularına verdiğin cevaplar, tansiyon ve nabız kayıtların']])}
    <p class="uy-kalan">${ikon('kilit', 'k')}<span>Fotoğrafların ve Mebran’la konuşmaların telefonundan çıkmaz.</span></p>`],
  ['Neden?', '<p>İki iş için: hesabını açıp korumak ve kayıtlarını saklayıp yeni telefonuna geri getirmek. Reklam için kullanmayız, kimseye satmayız.</p>'],
  ['Nasıl ve neye dayanarak?', `<p>Bilgileri uygulamaya sen yazarsın ya da izin verdiğin saat ve telefon ölçer. Google ile girersen adını ve e-postanı Google iletir. Hepsi elektronik ortamda, otomatik yolla gelir.</p>
    <dl><div><dt>Hesap bilgilerin</dt><dd>İstediğin hesabı açıp yürütebilmek için gerekli olduğundan</dd><dd class="md">KVKK madde 5/2-c</dd></div><div><dt>Beden, gün ve sağlık bilgilerin</dt><dd>Yalnız açık rızanla. Rıza vermezsen telefonunda kalır, uygulama yine çalışır.</dd><dd class="md">KVKK madde 6/3-a</dd></div></dl>`],
  ['Kimlere gidiyor?', `${maddeler([['depo', 'Supabase', 'Kayıtların durduğu sunucuyu işletir. Sunucu Avrupa’da, yani bilgilerin yurt dışına çıkar.'], ['gizlilik', 'Google', 'Yalnız Google ile girersen, sen olduğunu doğrulamak için'], ['eposta', 'E-posta hizmeti', 'Kayıt kodunu ve şifre yenileme bağlantısını taşır, yalnız adresini görür']])}<p>Öteki kullanıcılar seni ve kayıtlarını göremez. Kiloa’nın yönetici ekranında adın, e-postan, cinsiyetin, kaydolduğun ve son kullandığın gün görünür. Kilon, ölçün, öğünün ve sağlık bilgin orada görünmez.</p>`],
  ['Ne kadar süre?', `<p>Hesabın durdukça. <b>Hesabımı sil</b> deyince ya da saklamayı kapatınca:</p><ul><li>Sunucudaki kayıtların hemen silinir.</li><li>Her gece alınan şifreli yedeklerden de en geç ${YEDEK_GUN} gün içinde çıkar.</li><li>Yedeğe dönmemiz gerekirse silinen hesap yeniden silinir. Bunun için yalnız hesap numaran ${YEDEK_GUN + 1} gün daha durur.</li></ul><p>Giriş tarihlerin en çok bir yıl tutulur. Hesabını silince kime ait oldukları da silinir.</p>`],
  ['Hakların', `<p>İstediğin zaman bize yazıp şunları isteyebilirsin:</p><ul><li>Bilgilerinin işlenip işlenmediğini, neden ve nasıl kullanıldığını öğrenmek</li><li>Yurt içinde ya da dışında kime aktarıldığını bilmek</li><li>Yanlışı düzelttirmek, bilgilerini sildirmek ve bunun aktarılan yerlere de bildirilmesini istemek</li><li>Yalnız otomatik sistemlerin çıkardığı, aleyhine bir sonuca itiraz etmek</li><li>Yasaya aykırı kullanımdan zarar gördüysen giderilmesini istemek</li></ul>
    <p>Rızanı <b>Hesabım</b> ekranındaki anahtarla hemen geri alabilirsin. Bu haklar KVKK madde 11’den gelir.</p>`],
];
const YOL = '<svg class="uy-yol" viewBox="0 0 340 120" role="img" aria-label="Kayıtların telefonundan hesabına şifreli gider"><defs><linearGradient id="uy-y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient></defs><path d="M74 60C120 60 116 34 170 34S220 60 268 60" fill="none" stroke="url(#uy-y)" stroke-width="18"/><path d="M74 60C120 60 116 34 170 34S220 60 268 60" fill="none" stroke="#FFF4EE" stroke-width="6" stroke-dasharray="1.6 7" transform="translate(0 -5)"/><rect x="26" y="14" width="52" height="92" rx="12" class="uy-y-kutu"/><rect x="32" y="22" width="40" height="70" rx="5" class="uy-y-ekran"/><path d="M40 62l8-9 7 6 10-14" fill="none" stroke="#FF7A5C" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="99" r="2.6" class="uy-y-ekran"/><rect x="258" y="26" width="62" height="68" rx="16" class="uy-y-kutu"/><circle cx="289" cy="60" r="18" class="uy-y-ekran"/><path d="M289 48v6M289 66v6M277 60h6M295 60h6" stroke="#FF7A5C" stroke-width="3.2" stroke-linecap="round"/><circle cx="289" cy="60" r="5.5" fill="#FF7A5C"/><circle cx="170" cy="34" r="19" class="uy-y-kilit"/><path d="M164 32v-4a6 6 0 0 1 12 0v4" fill="none" class="uy-y-cizgi" stroke-width="2.8" stroke-linecap="round"/><rect x="161" y="31.500" width="18" height="13" rx="3.500" class="uy-y-govde"/></svg>';
export const aydinlatmaCiz = (k = SORUMLU, tarih = 'Aralık 2026') => `<article class="uy-metin"><header>${YOL}<h3 class="karsilama">Bilgilerin nerede, kimde?</h3><p>Kayıtların şifreli bir yoldan hesabına gider. Reklama gitmez, satılmaz. Dilediğin gün silersin.</p></header>
  ${AYDINLATMA(k).map(([b, ic], i) => `<section><h4><i>${i + 1}</i>${b}</h4>${ic}</section>`).join('')}
  <footer>Kişisel verilerin korunması aydınlatma metni, ${tarih}</footer></article>`;

// Hesabım (Araçlar'dan açılan sayfanın içi)
// durum: 'guncel' | 'bekliyor' (gidemedi, telefonda bekliyor) | 'dolu' | 'eski'
export const ESIT = { guncel: 'Kayıtların güncel', bekliyor: 'Gönderilmeyi bekliyor', dolu: 'Hesabında yer kalmadı', eski: 'Uygulamayı güncelle' };
export const hesabimCiz = ({ u, saklama, son, durum = 'guncel', yonetici = false }) => `<div class="yigin uy-hesabim">${kart(u)}
  <div class="uy-esit${saklama && durum === 'guncel' ? '' : ' kapali'}"><i>${saklama ? (durum === 'guncel' ? TIK : ikon('yenile', 'k')) : ikon('kilit', 'k')}</i><span><b>${saklama ? ESIT[durum] : 'Yalnız telefonunda'}</b><span>${saklama ? son : 'Hesabına kayıt gitmiyor'}</span></span></div>
  <div class="kart ds-kart"><div class="liste">
    <label class="liste-ogesi ds-satir ds-anahtar">${simgeKutusu('yedekOnay', 36)}<span class="esnek"><b>Hesabımda sakla</b><span>${saklama ? 'Kapatırsan sunucudaki kopya silinir' : 'Açınca kayıtların hesabına da yazılır'}</span></span><span class="anahtar-dugme"><input type="checkbox" data-uy-sakla${saklama ? ' checked' : ''}><span></span></span></label>
    <button class="liste-ogesi ds-satir" data-uy="indir">${simgeKutusu('depo', 36)}<span class="esnek"><b>Verilerimi indir</b></span>${ikon('sag', 'k')}</button>
    <button class="liste-ogesi ds-satir" data-uy="aydinlatma">${simgeKutusu('gizlilik', 36)}<span class="esnek"><b>Gizlilik ve onayım</b></span>${ikon('sag', 'k')}</button>${yonetici ? `
    <button class="liste-ogesi ds-satir" data-uy="yonetici">${simgeKutusu('ortak', 36)}<span class="esnek"><b>Yönetici</b><span>Kimler kaydolmuş</span></span>${ikon('sag', 'k')}</button>` : ''}
  </div></div>
  <button class="dugme ikincil-d tam" data-uy="cik">Çıkış yap</button>
  <button class="metin-dugme uy-sil" data-uy="sil">Hesabımı sil</button></div>`;

// Çıkış: varsayılan kayıtları bırakır. bekleyen: henüz hesaba gitmemiş kayıt var; o zaman telefondan kaldırma sunulmaz.
export const cikCiz = ({ bekleyen = false } = {}) => `<div class="yigin uy-silme"><p>Hesabındaki kayıtlar yerinde durur, yeniden girince gelir.</p>
  <button class="dugme tam" data-uy="cik-kal">Çık, kayıtlar burada kalsın</button>
  ${bekleyen === null ? '' : bekleyen ? `<p class="uy-kalan">${ikon('bilgi', 'k')}<span>Hesabına henüz gitmemiş kayıtların var. İnternet gelince telefondan da kaldırabilirsin.</span></p>` : '<button class="dugme ikincil-d tam" data-uy="cik-kaldir">Çık ve bu telefondan kaldır</button><p class="uy-kalan">' + ikon('bilgi', 'k') + '<span>Telefonu başkası da kullanıyorsa kaldır. Fotoğrafların hesabında yok, onlar silinmez.</span></p>'}</div>`;
export const silindiCiz = () => `<div class="kurulum uy-hazir uy-yenilendi"><div class="k-ust k-ust-bos"></div><div class="k-govde">
    <h1 class="k-soru karsilama">Hesabın silindi</h1><p class="k-neden">Sunucudaki kayıtların da silindi, şifreli yedeklerden en geç ${YEDEK_GUN} gün içinde çıkar. Bu telefondakiler duruyor.</p>
    <div class="uy-sahne"><span class="uy-muhur" aria-hidden="true">${TIK}</span></div>
  </div><div class="k-alt-dugmeler"><button class="dugme tam" data-uy="basla">Devam et</button><span class="k-alt-bag"></span></div></div>`;
export const silCiz = () => `<div class="yigin uy-silme"><p>Bir kez silinince geri gelmez.</p>
  <ul><li>Hesabın ve sunucudaki kayıtların hemen silinir. Şifreli yedeklerden de en geç ${YEDEK_GUN} gün içinde çıkar.</li><li>Bu telefondaki kayıtlar kalır, hesapsız devam edersin.</li></ul>
  <button class="dugme tam uy-kirmizi" data-uy="sil-kesin">Hesabımı kalıcı olarak sil</button><button class="dugme ikincil-d tam" data-kapat>Vazgeç</button></div>`;

// ---------- Yönetici ----------
// Kim ne zaman kaydolmuş, kim kullanıyor: tek, düz liste. Ad ve cinsiyet yalnız kayıtlarını hesabında saklamaya onay verende olur.
// Kilo, ölçü, öğün, sağlık bilgisi bu ekrana hiç gelmez (uyelik.sql yonetici_* döndürmez).
export const OLAY = { kayit: 'Kaydoldu', giris: 'Yeniden giriş yaptı', silme: 'Bir üye hesabını sildi' };
const TONLAR = ['#C2412A', '#6A43C9', '#0F766A', '#2A6DD8', '#A8326E', '#8A5A00'];
const ton = (no) => TONLAR[no % TONLAR.length];
const gunu = (z) => new Date(z).toLocaleDateString('sv');
const fark = (z, simdi) => Math.round((Date.parse(gunu(simdi)) - Date.parse(gunu(z))) / 864e5);
const saati = (z) => new Date(z).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
const kisaTarih = (z, simdi) => new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', ...(new Date(z).getFullYear() !== new Date(simdi).getFullYear() ? { year: 'numeric' } : {}) });
/** "az önce", "2 saat önce", "dün", "5 gün önce", "3 Kasım" */
export function neZaman(z, simdi = Date.now()) {
  const dk = Math.max(0, Math.floor((simdi - Date.parse(z)) / 6e4)), g = fark(z, simdi);
  if (dk < 5) return 'az önce';
  if (dk < 60) return `${dk} dakika önce`;
  if (g === 0) return `${Math.floor(dk / 60)} saat önce`;
  return g === 1 ? 'dün' : g < 14 ? `${g} gün önce` : kisaTarih(z, simdi);
}
const OK = (yon = 1) => `<svg class="uy-ok" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${yon > 0 ? 'M6 9.500l6 6 6-6' : 'M6 14.500l6-6 6 6'}"/></svg>`;
const yolAdi = { google: 'Google', eposta: 'E-posta' };
export const CINS = { k: 'Kadın', e: 'Erkek' };
const cinsAdi = (u) => CINS[u.cinsiyet] || 'Belirtilmemiş';
const harfler = (u) => esc((u.ad ? u.ad.split(/\s+/).map((x) => x[0]).slice(0, 2).join('') : (u.eposta || '?')[0]).toLocaleUpperCase('tr'));
const kisi = (u) => `<i class="uy-harf" style="--t:${ton(u.no)}" aria-hidden="true">${harfler(u)}</i>`;
export const CINS_SUZ = [['hepsi', 'Hepsi', 'toplam'], ['k', 'Kadınlar', 'kadin'], ['e', 'Erkekler', 'erkek'], ['yok', 'Belirtilmemiş', 'belirsiz']];
export const DURUM_SUZ = [['yeni', 'Bu hafta yeni', 'yeni7'], ['aktif', 'Bu hafta aktif', 'aktif7'], ['sessiz', 'Bir aydır yok', 'sessiz']];
export const SIRALA = [['yeni', 'En yeni kayıt'], ['son', 'Son kullanan'], ['ad', 'Ada göre']];

/** Bir üyenin ayrıntısı: kayıt bilgileri ve geçmişi */
export const uyeAyrinti = (u, simdi) => `<div class="uy-kisi"><div class="uy-kisi-bas">${kisi(u)}<div><b>${esc(u.ad || u.eposta)}</b>${u.ad ? `<span>${esc(u.eposta)}</span>` : ''}</div></div>
  <dl><div><dt>Üye no</dt><dd>${String(u.no).padStart(4, '0')}</dd></div><div><dt>Cinsiyet</dt><dd>${cinsAdi(u)}</dd></div><div><dt>Kaydoldu</dt><dd>${uzunTarih(u.kayit)}, ${saati(u.kayit)}</dd></div><div><dt>Giriş yolu</dt><dd>${yolAdi[u.yol]}</dd></div><div><dt>Son kullanım</dt><dd>${neZaman(u.son, simdi)}</dd></div><div><dt>Hesabında saklama</dt><dd>${u.saklama ? `Açık, ${kisaTarih(u.onay, simdi)} tarihinde onayladı` : 'Kapalı, kayıtları telefonunda'}</dd></div></dl>
  <h4>Geçmişi</h4><ol class="uy-defter">${u.olaylar.map((o) => `<li class="${o.tur}"><b>${OLAY[o.tur]}</b><time>${kisaTarih(o.z, simdi)}, ${saati(o.z)}</time></li>`).join('')}</ol>
  <button type="button" class="dugme ikincil-d tam" data-uy="kopyala" data-eposta="${esc(u.eposta)}">E-postayı kopyala</button>
  <p class="uy-kalan">${ikon('kilit', 'k')}<span>Kilosu, öğünleri ve sağlık bilgisi burada görünmez.</span></p></div>`;

const sutunlar = (gunler, simdi) => {
  const enCok = Math.max(...gunler), n = gunler.length, son = gunler.lastIndexOf(enCok);
  const gun = (i) => kisaTarih(simdi - (n - 1 - i) * 864e5, simdi);
  return `<figure class="uy-grafik"><figcaption>Son 30 günde kaydolanlar</figcaption><div class="uy-sutun">${gunler.map((x, i) => `<button type="button" style="--h:${enCok ? (x / enCok).toFixed(3) : 0}" class="${x ? '' : 'bos'}" data-ipucu="${gun(i)}: ${x ? `${sayi(x)} kişi` : 'kimse'}" aria-label="${gun(i)}: ${sayi(x)} kişi">${enCok && i === son ? `<b>${sayi(x)}</b>` : ''}<i></i></button>`).join('')}</div><div class="uy-eksen"><span>${gun(0)}</span><span>Bugün</span></div></figure>`;
};
const dagilim = (o) => {
  const l = [['k', 'Kadın', o.kadin], ['e', 'Erkek', o.erkek], ['yok', 'Belirtilmemiş', o.belirsiz]].filter((x) => x[2]);
  return `<div class="uy-dagilim"><div class="uy-pay" aria-hidden="true">${l.map(([s, , n]) => `<i class="${s}" style="flex-grow:${n}"></i>`).join('')}</div><ul>${l.map(([s, ad, n]) => `<li class="${s}"><span>${ad}</span><b>${sayi(n)}</b></li>`).join('')}</ul></div>`;
};
const satir = (u, simdi, secili) => `<tr class="uy-uye${secili === u.no ? ' secili' : ''}"><th scope="row"><button type="button" data-uye="${u.no}" aria-pressed="${secili === u.no}">${kisi(u)}<span><b>${esc(u.ad || u.eposta)}</b>${u.ad ? `<small>${esc(u.eposta)}</small>` : '<small>Adını vermedi</small>'}</span></button></th>
  <td class="cins ${u.cinsiyet || 'yok'}">${cinsAdi(u)}</td><td class="yol">${yolAdi[u.yol]}</td><td class="kayit"><time>${fark(u.kayit, simdi) === 0 ? `Bugün, ${saati(u.kayit)}` : kisaTarih(u.kayit, simdi)}</time></td><td class="son${simdi - Date.parse(u.son) < 6048e5 ? ' aktif' : ''}">${neZaman(u.son, simdi)}</td></tr>`;
const basliklar = [['ad', 'Kişi'], [null, 'Cinsiyet'], [null, 'Giriş yolu'], ['yeni', 'Kayıt tarihi'], ['son', 'Son kullanım']];

/** o: yonetici_ozet. uyeler: sunucudan gelen sayfa; eslesen: süzgece uyan toplam. cins, durum birlikte süzer. secili: açık üye */
export function yoneticiCiz({ o, uyeler, simdi = Date.now(), ara = '', cins = 'hepsi', durum = null, sira = 'yeni', secili = null, sekme = 'kisiler', eslesen = o.toplam, bas = 0 }) {
  const doluluk = Math.min(1, o.depo / (500 * 1048576)), azaldi = doluluk > .8, u = secili && uyeler.find((x) => x.no === secili), suzgecli = !!ara || cins !== 'hepsi' || !!durum;
  const kafa = `<header><button class="k-geri" data-uy="kapat" aria-label="Kapat">${ikon('sol')}</button><h2 class="karsilama">Yönetici</h2>
    ${o.toplam ? `<div class="uy-sekme" role="tablist">${[['kisiler', 'Kişiler'], ['gecmis', 'Geçmiş']].map(([id, ad]) => `<button type="button" role="tab" aria-selected="${id === sekme}" data-uy-sekme="${id}">${ad}</button>`).join('')}</div>` : ''}<button class="ikon-dugme" data-uy="tazele" aria-label="Yenile">${ikon('yenile')}</button></header>`;
  if (!o.toplam) return `<div class="uy-yon">${kafa}<div class="uy-ilkuye">${kart({ ad: 'İlk üyen', eposta: 'burada görünecek', tarih: simdi, no: 1, sade: true })}<h3>Henüz kimse kaydolmadı</h3><p>Biri kaydolunca adı, adresi ve tarihi buraya düşer.</p></div></div>`;
  if (sekme === 'gecmis') return `<div class="uy-yon">${kafa}<div class="uy-gecmis"><section><h3>Kim ne zaman geldi</h3><ol class="uy-defter">${o.olaylar.map((x) => `<li class="${x.tur}"><b>${OLAY[x.tur]}</b>${x.eposta ? `<span>${esc(x.ad ? `${x.ad}, ${x.eposta}` : x.eposta)}</span>` : ''}<time>${neZaman(x.z, simdi)}</time></li>`).join('')}</ol></section>
    <section class="uy-depo${azaldi ? ' az' : ''}"><h3>Sunucu</h3><div><span>Ücretsiz alan</span><b>${sayi(Math.max(1, Math.round(o.depo / 1048576)))} / 500 MB</b></div><i><u style="width:${Math.max(1.5, doluluk * 100).toFixed(1)}%"></u></i><p>${azaldi ? 'Alan dolmak üzere. Dolarsa yeni kayıtlar telefonlarda bekler, silinmez.' : 'Kayıtlar bir yıl sonra bu listeden silinir.'}</p></section></div></div>`;
  return `<div class="uy-yon${suzgecli ? ' arar' : ''}${u ? ' acik' : ''}">${kafa}
  <section class="uy-ozet${o.toplam > 9999 ? ' buyuk' : ''}"><div class="uy-ozet-ana"><b>${sayi(o.toplam)}</b><span>üye</span></div>${dagilim(o)}
    <div class="uy-ozet-yan"><div><b>${sayi(o.yeni7)}</b><span>bu hafta yeni</span></div><div><b>${sayi(o.aktif7)}</b><span>bu hafta aktif</span></div></div>${sutunlar(o.gunler, simdi)}</section>
  <div class="uy-arac"><label class="uy-ara">${ikon('ara', 'k')}<input type="search" placeholder="Ad, e-posta ya da üye no" aria-label="Kişilerde ara" value="${esc(ara)}" data-uy-ara></label>
    <div class="uy-suz" role="radiogroup" aria-label="Cinsiyet">${CINS_SUZ.map(([id, ad, s]) => `<button type="button" role="radio" aria-checked="${id === cins}" data-uy-cins="${id}">${ad}<b>${sayi(o[s])}</b></button>`).join('')}</div>
    <div class="uy-suz iki" aria-label="Durum">${DURUM_SUZ.map(([id, ad, s]) => `<button type="button" aria-pressed="${id === durum}" data-uy-esit="${id}">${ad}<b>${sayi(o[s])}</b></button>`).join('')}</div></div>
  <div class="uy-say"><p>${suzgecli ? `<b>${sayi(eslesen)}</b> kişi bulundu <button type="button" class="metin-dugme" data-uy="temizle">Temizle</button>` : `<b>${sayi(o.toplam)}</b> kişi`}</p><label class="uy-sira"><span class="gizli-metin">Sırala</span><select data-uy-sira>${SIRALA.map(([id, ad]) => `<option value="${id}"${id === sira ? ' selected' : ''}>${ad}</option>`).join('')}</select>${OK()}</label></div>
  <div class="uy-govde"><div class="uy-tablo">${uyeler.length ? `<table><thead><tr>${basliklar.map(([id, ad]) => `<th scope="col"${id === sira ? ` aria-sort="${id === 'ad' ? 'ascending' : 'descending'}"` : ''}>${id ? `<button type="button" data-uy-sirala="${id}">${ad}${id === sira ? OK(id === 'ad' ? -1 : 1) : ''}</button>` : ad}</th>`).join('')}</tr></thead><tbody>${uyeler.map((x) => satir(x, simdi, secili)).join('')}</tbody></table>`
    : `<div class="uy-bulunmadi"><b>${ara ? `“${esc(ara)}” bulunamadı` : 'Bu süzgeçte kimse yok'}</b><span>${ara ? 'Adın ya da adresin bir parçasını yazman yeter.' : 'Süzgeci temizleyip bakabilirsin.'}</span></div>`}
    ${eslesen > uyeler.length ? `<nav class="uy-sayfa"><span>${sayi(bas + 1)} ile ${sayi(bas + uyeler.length)} arası</span><button type="button" class="dugme ikincil-d" data-uy="onceki"${bas ? '' : ' disabled'}>Önceki</button><button type="button" class="dugme ikincil-d" data-uy="sonraki"${bas + uyeler.length < eslesen ? '' : ' disabled'}>Sonraki</button></nav>` : ''}</div>
    ${u ? `<aside class="uy-yan"><button type="button" class="ikon-dugme" data-uy="uye-kapat" aria-label="Kapat">${ikon('kapat')}</button>${uyeAyrinti(u, simdi)}</aside>` : ''}</div></div>`;
}
