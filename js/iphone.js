// iPhone'da web sürümü: ana ekrana ekleme anlatımı ve Safari'deki kayıtları uygulamaya taşıma. Yalnız iPhone'da yüklenir
// (js/app.js, js/views/kurulum.js); Android uygulaması ve masaüstü bu dosyayı hiç indirmez.
// iPhone'da Safari ile ana ekrandaki uygulamanın kayıtları AYRIDIR (WebKit 181849): anlatım bu yüzden kurulumdan önce çıkar,
// Safari'de kaydı olan da panoyla taşır. Panoya yalnız kullanıcı dokununca yazılır ve oradan okunur.
import { store, anahtar } from './store.js';
import { sayfaAc, bildir, simgeYolu, acikKatmanVar } from './ui.js';

const UA = navigator.userAgent;
export const iphoneMu = (ua = UA) => /iPhone|iPod|iPad/.test(ua) && !window.Capacitor?.isNativePlatform?.();
export const kurulu = () => navigator.standalone === true || !!window.matchMedia?.('(display-mode: standalone)').matches;
// 'yeni': Safari 26+ (menü düğmesinin içinde Paylaş), 'safari': eski Safari, 'diger': Chrome, Edge, Firefox; 'ic': Instagram gibi uygulamaların içindeki tarayıcı
export function tarayici(ua = UA) {
  if (/CriOS|FxiOS|EdgiOS|OPT\/|DuckDuckGo/.test(ua)) return 'diger';
  const v = /Version\/(\d+)/.exec(ua);
  if (!v || !/Safari\//.test(ua) || /FBAN|FBAV|Instagram|Line\/|MicroMessenger/.test(ua)) return 'ic';
  return +v[1] >= 26 ? 'yeni' : 'safari';
}

export function stilYukle() {
  if (document.querySelector('link[data-iphone]')) return Promise.resolve();
  return new Promise((r) => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/iphone.css', onload: r, onerror: r }); l.dataset.iphone = ''; document.head.append(l); });
}

// iPhone'un kendi simgeleri (çizim bizim): Paylaş, menü, artı
const S = (ic) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`;
export const GLIF = {
  paylas: S('<path d="M12 14.5V3.6M8.2 7.2 12 3.4l3.8 3.8M8.4 10H6.6A1.6 1.6 0 0 0 5 11.6v7.3a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6v-7.3a1.6 1.6 0 0 0-1.6-1.6h-1.8"/>'),
  menu: S('<g class="dolu"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></g>'),
  ekle: S('<rect x="4" y="4" width="16" height="16" rx="4.4"/><path d="M12 8.4v7.2M8.4 12h7.2"/>'),
  kopya: S('<rect x="8.4" y="8.4" width="11" height="11.6" rx="2.6"/><path d="M15.4 5.6A2 2 0 0 0 13.4 4H6.6A2.6 2.6 0 0 0 4 6.6v7a2 2 0 0 0 1.6 2"/>'),
  onay: S('<path d="m5.5 12.5 4.3 4.3 8.7-9.4"/>'),
  pusula: S('<circle cx="12" cy="12" r="8.6"/><path class="dolu" d="m15.8 8.2-2.4 5.2-5.2 2.4 2.4-5.2z"/>'),
};
export const adimlar = (l) => `<ol class="ip-adimlar">${l.map(([g, m]) => `<li><span class="ip-glif">${GLIF[g] || g}</span><p>${m}</p></li>`).join('')}</ol>`;

const ADIMLAR = {
  yeni: [['menu', 'Sağ alttaki <b>•••</b> düğmesine dokun, <b>Paylaş</b>’ı seç'], ['ekle', '<b>Ana Ekrana Ekle</b>’yi seç<small>Görünmüyorsa önce Daha Fazla’ya dokun</small>'], ['onay', '<b>Ekle</b>’ye dokun']],
  safari: [['paylas', 'Altta <b>Paylaş</b> simgesine dokun'], ['ekle', '<b>Ana Ekrana Ekle</b>’yi seç'], ['onay', '<b>Ekle</b>’ye dokun']],
  diger: [['paylas', 'Adres çubuğundaki <b>Paylaş</b> simgesine dokun'], ['ekle', '<b>Ana Ekrana Ekle</b>’yi seç'], ['onay', '<b>Ekle</b>’ye dokun']],
  ic: [['kopya', 'Bağlantıyı kopyala'], ['pusula', '<b>Safari</b>’yi aç, adres çubuğuna yapıştır'], ['ekle', 'Oradan ana ekrana ekle']],
};

// Ana ekran çizimi: simge yerine oturur
const telefon = () => `<div class="ip-sahne" aria-hidden="true"><div class="ip-telefon"><span class="ip-ada"></span><div class="ip-izgara">${'<i></i>'.repeat(2)}<span class="ip-yeni"><img src="${simgeYolu(store.get().profil.simge, 'icon.svg')}" alt=""><small>Kiloa</small></span>${'<i></i>'.repeat(5)}</div></div></div>`;
const kayitVar = () => { const s = store.get(); return !!s.profil.kurulum; };

export async function ekleAc({ kendiliginden = false } = {}) {
  await stilYukle();
  const tur = tarayici(), tasi = kayitVar() && tur !== 'ic';
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Kiloa’yı ana ekranına ekle',
    sinif: 'ip-sayfa',
    icerik: `${telefon()}
      <p class="ip-neden">Tam ekran açılır, internetsiz çalışır.</p>
      ${tasi ? `<button class="ip-tasi" data-ip-kopya><span class="ip-glif">${GLIF.kopya}</span><span><b>Önce kayıtlarını kopyala</b><small>Uygulamayı açınca yapıştırırsın</small></span></button>` : ''}
      ${adimlar(ADIMLAR[tur])}
      ${tur === 'ic' ? '<button class="dugme tam" data-ip-adres>Bağlantıyı kopyala</button>' : ''}
      ${kendiliginden && !kayitVar() ? '<p class="ip-dip">Burada başlarsan kayıtların uygulamaya kendiliğinden geçmez.</p>' : ''}
      <button class="metin-dugme ip-sonra" data-kapat>${kendiliginden ? 'Şimdilik burada kalayım' : 'Tamam'}</button>`,
  });
  sayfa.addEventListener('click', async (e) => {
    const k = e.target.closest('[data-ip-kopya]');
    if (k) {
      if (!(await panoyaYaz(store.disaAktar()))) { bildir('Kopyalanamadı. Araçlar’dan yedek al.'); return; }
      const foto = await import('./foto.js').then((m) => m.metaListe()).catch(() => []);
      k.classList.add('tamam');
      k.innerHTML = `<span class="ip-glif">${GLIF.onay}</span><span><b>Kayıtların kopyalandı</b><small>${foto.length ? 'Fotoğrafların için ayrıca yedek al' : 'Şimdi aşağıdaki adımlara geç'}</small></span>`;
    }
    if (e.target.closest('[data-ip-adres]')) { bildir((await panoyaYaz(location.origin + location.pathname)) ? 'Bağlantı kopyalandı' : 'Kopyalanamadı'); }
  });
  return { sayfa, kapat };
}
async function panoyaYaz(m) { try { await navigator.clipboard.writeText(m); return true; } catch { return false; } }

// ---------- Uygulama ilk açılınca: Safari'deki kayıtları getir ----------
// Pano metni Kiloa yedeği mi? Başka bir şey kopyalanmışsa hiçbir şey değişmez.
export function yedekMi(metin) { try { const o = JSON.parse(metin); return !!(o && typeof o === 'object' && (o.uygulama === 'kiloa-sifreli' || o.veri?.profil || (o.profil && o.gunler))); } catch { return false; } }
export async function kayitGetirAc(dosyaSec) {
  await stilYukle();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Kayıtlarını getir', sinif: 'ip-sayfa',
    icerik: `${adimlar([['pusula', 'Kiloa’yı <b>Safari</b>’de aç'], ['ekle', 'Daha, <b>Ana ekrana ekle</b>, <b>Kayıtlarını kopyala</b>'], ['onay', 'Burada yapıştır, sorunca <b>İzin Ver</b>’i seç']])}
      <button class="dugme tam" data-ip-yapistir>Yapıştır</button>
      <button class="metin-dugme ip-sonra" data-ip-dosya>Yedek dosyasından yükle</button>`,
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-ip-dosya]')) { dosyaSec(); kapat(); return; } // dosya seçici dokunuşun içinde açılmalı
    if (!e.target.closest('[data-ip-yapistir]')) return;
    const metin = await navigator.clipboard.readText().catch(() => null);
    if (metin == null) { bildir('Yapıştırma izni verilmedi'); return; }
    if (!yedekMi(metin)) { bildir('Kopyalanan şey Kiloa kaydı değil'); return; }
    try {
      const m = await import('./sayfalar.js'), duz = await m.yedekDosyasiOku(metin);
      if (duz == null) return;
      await m.yedektenGeriYukle(duz);
      try { localStorage.removeItem('denge.kurulum'); } catch { /* yok */ }
      navigator.clipboard.writeText('').catch(() => {}); // kayıtlar panoda kalmasın
      history.replaceState(null, '', location.pathname + '#/bugun');
      location.reload();
    } catch (err) { bildir('Kayıtlar alınamadı: ' + err.message); }
  });
}

// ---------- Ne zaman çıkar ----------
// Kendiliğinden yalnız bir kez (24 Aralık, kullanıcı: "tekrar tekrar düşmesin önüne"). Sonra Araçlar > Ana ekrana ekle'de durur.
// Kurulu uygulamada hiç çıkmaz.
const ANAHTAR = 'kiloa.iphone';
export const sirasiMi = (d) => !d?.n;
export function iphoneBaslat() {
  document.documentElement.classList.add('iphone');
  stilYukle();
  // Ayarlardaki satırlar (js/views/daha.js) Android'i anlatır; iPhone'da kendi ekranı açılır
  const EKRAN = { yukle: () => ekleAc(), hatirlatma: () => import('./takvimHatirlat.js').then((m) => m.takvimHatirlatAc()), hc: () => import('./saatEkran.js').then((m) => m.saatBaglaAc({ secili: 'apple', nasil: true })) };
  // Ana ekrandaki Kiloa bildirim gösterebilir (iOS 16.4); orada Hatırlatmalar'ın kendi ekranı açılır, takvim yolu onun altında durur
  if (kurulu()) delete EKRAN.hatirlatma;
  document.addEventListener('click', (e) => { const ac = EKRAN[e.target.closest('[data-e]')?.dataset.e]; if (ac) { e.stopPropagation(); e.preventDefault(); ac(); } }, true);
  if (kurulu()) { document.documentElement.classList.add('iphone-kurulu'); return; }
  const oku = () => { try { return JSON.parse(localStorage.getItem(ANAHTAR)); } catch { return null; } };
  if (!sirasiMi(oku())) return;
  setTimeout(() => {
    if (acikKatmanVar() || document.hidden || (!kayitVar() && !document.querySelector('.k-hosgeldin'))) return; // araya girmez; sonraki açılışta
    try { localStorage.setItem(ANAHTAR, JSON.stringify({ n: (oku()?.n || 0) + 1, son: anahtar() })); } catch { return; }
    ekleAc({ kendiliginden: true });
  }, kayitVar() ? 3500 : 2200);
}
