// Saat verisini dosyadan alma: Apple Sağlık dışa aktarma dosyası ya da Huawei'nin gönderdiği ZIP. Dosya tarayıcının içinde
// okunur, hiçbir yere gönderilmez. Okuyucular: js/appleDosya.js, js/huaweiDosya.js; yazma iphoneSaglik.js aktar ile aynı.
import { store, anahtar } from './store.js';
import { sayfaAc, bildir, esc, ikon, sayi } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { stil } from './saatEkran.js';

const TUR = {
  apple: { ad: 'Apple Sağlık dosyası', marka: 'apple', kabul: '.zip,.xml,application/zip,text/xml', ne: 'Sağlık’tan dışa aktardığın ZIP dosyasını seç.' },
  huawei: { ad: 'Huawei dosyası', marka: 'huawei', kabul: '.zip,application/zip', ne: 'Huawei’nin hazırladığı ZIP dosyasını seç.' },
};
/** Saf: okunan veri → özet satırları [sayı, ad] */
export function dosyaOzeti(v) {
  const n = (l, ad) => (l?.length ? [[sayi(l.length), ad]] : []);
  return [...n(v.uyku, 'gece uyku'), ...n(v.adim, 'gün adım'), ...n(v.nabiz, 'gün nabız'), ...n(v.egzersiz, 'egzersiz'), ...n(v.kilo, 'tartı'), ...n(v.dinlenmeNabiz, 'dinlenme nabzı'), ...n(v.spo2, 'oksijen ölçümü'), ...n(v.tansiyon, 'tansiyon')];
}
export function dosyaAlAc(tur = 'apple', { dosya = null } = {}) {
  stil();
  const T = TUR[tur];
  const { sayfa, kapat } = sayfaAc({ baslik: T.ad, sinif: 'as as-hc as-saat', icerik: '<div class="yigin" data-da aria-live="polite"></div>' });
  const kok = sayfa.querySelector('[data-da]'), girdi = Object.assign(document.createElement('input'), { type: 'file', accept: T.kabul, hidden: true });
  sayfa.append(girdi);
  let secili = null, veri = null, no = 0;
  const sec = (hata = '') => { kok.innerHTML = `<div class="sb-sorun">${simgeKutusu('yedek', 64)}<h3>${hata ? 'Dosya okunamadı' : 'Dosyayı seç'}</h3><p>${esc(hata || T.ne)}</p>
      <button type="button" class="dugme tam" data-da-sec>${hata ? 'Başka dosya seç' : 'Dosya seç'}</button></div>
      <div class="sb-dip"><button type="button" class="sb-nasil" data-da-nasil>${ikon('bilgi', 'k')} Dosyayı nasıl alırım?</button></div><p class="sb-not">Dosya telefonundan çıkmaz.</p>`; };
  const parolaSor = (yanlis) => { kok.innerHTML = `<form class="sb-sorun" data-da-parola>${simgeKutusu('gizlilik', 64)}<h3>${yanlis ? 'Parola uymadı' : 'Dosyanın parolası'}</h3><p>Huawei’den isterken senin koyduğun parola.</p>
      <input type="password" class="girdi" autocomplete="off" aria-label="Dosyanın parolası" required><button class="dugme tam">Aç</button></form>`; kok.querySelector('input').focus(); };
  const oku = async (f, parola) => {
    const bu = ++no; secili = f;
    kok.innerHTML = '<div class="sb-sorun"><h3>Okunuyor</h3><div class="da-cubuk" role="progressbar" aria-label="Okunuyor"><i></i></div><p>Büyük dosyada biraz sürebilir, bu ekranı kapatma.</p></div>';
    const c = kok.querySelector('.da-cubuk i'), ilerleme = (o) => { if (bu === no) c.style.width = `${Math.round(o * 100)}%`; };
    const H = tur === 'huawei' ? await import('./huaweiDosya.js') : null;
    try {
      const v = H ? await H.huaweiZipOku(f, { parola, ilerleme }) : await (await import('./appleDosya.js')).appleDosyaOku(f, { ilerleme });
      if (bu !== no || !sayfa.isConnected) return;
      const l = dosyaOzeti(v);
      if (!l.length) { sec('Dosyada son bir yıla ait sağlık verisi yok.'); return; }
      veri = v;
      kok.innerHTML = `<div class="da-ozet">${l.slice(0, 6).map(([x, ad]) => `<div><b>${x}</b><span>${ad}</span></div>`).join('')}</div>
        <p class="sb-not">Elle yazdıkların değişmez.</p><button type="button" class="dugme tam" data-da-ekle>Kiloa’ya ekle</button>`;
    } catch (e) {
      if (bu !== no) return;
      if (H && e instanceof H.ParolaHatasi) parolaSor(!!parola); else { console.warn('dosya', e); sec(e?.message || 'Dosya okunamadı.'); }
    }
  };
  girdi.addEventListener('change', () => { if (girdi.files[0]) oku(girdi.files[0]); girdi.value = ''; });
  sayfa.addEventListener('submit', (e) => { e.preventDefault(); const p = e.target.querySelector('input')?.value; if (p) oku(secili, p); });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-da-sec]')) girdi.click();
    if (e.target.closest('[data-da-nasil]')) { const [{ nasilAc }, { marka }] = await Promise.all([import('./nasilYap.js'), import('./saatMarka.js')]); nasilAc({ ...marka(T.marka), ...(tur === 'huawei' ? { yolId: 'dosya' } : {}) }, { yolSec: () => girdi.click() }); }
    if (e.target.closest('[data-da-ekle]') && veri) {
      const { aktar } = await import('./iphoneSaglik.js');
      let n = 0;
      store.guncelle((s) => { n = aktar(s, { ...veri, kaynakAd: tur === 'huawei' ? 'Huawei Health' : 'Apple Sağlık' }); s.saatKur = { ...(s.saatKur || {}), dosya: { tur, t: anahtar() } }; });
      kapat(); bildir(n ? 'Sağlık verin eklendi' : 'Yeni veri yok, hepsi güncel');
    }
  });
  if (dosya) oku(dosya); else sec();
  return { sayfa, oku };
}
