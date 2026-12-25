// Denge — giriş noktası: yönlendirme, menüler, üst bar, servis çalışanı.
import { paketliYukle } from './foods.js';
import { store, anahtar, gunEkle, aynadanKurtar } from './store.js';
import { ortak } from './ortak.js';
import { hesapta } from './bolme.js';
import { ikon, esc, tarihYaz, gunAdi, tarihSatiri, bildir, tumSayfalariKapat, temaUygula, yaziBoyuUygula, canlandir, acikKatmanVar, devamiDuzenle, simgeYolu, simgeUygula, takvimAc } from './ui.js';
import * as bugun from './views/bugun.js';
import { programHazirla, kotuGunMu } from './program.js';
import { platform, yerel, iphoneWeb, hataDinle } from './surum.js';
import { seriDurumu } from './calc.js';
import { sekmeSimgesi, harfKutusu } from './simgeler.js';
import { bildirimleriBaslat } from './bildirim.js';
import { hcBaslat, hcYenile } from './saglikbag.js';
import { tarifleriYenile } from './tarif.js';
import { rozetAc, bugunkuRozetler, tebrikNedeni } from './rozet.js';
// Mebra topu ilk yükleme ağacının dışında (≤ 30 modül): ilk çizimde bir kez dinamik yüklenir
let mebraYukle = null;
const mebraTop = () => (mebraYukle ||= import('./mebraTop.js'));

// 1.15.0 §2.8 yerel hata günlüğü: yakalanmayan hatalar ve reddedilen sözler, kırpılmış, yalnız bu cihazda (js/surum.js)
hataDinle();
// Google'dan ya da şifre bağlantısından dönüldüyse kimlik adres çubuğunda ve geçmişte kalmasın; üyelik elden alır (aşağıda)
const uyDonus = /^#(?!\/)./.test(location.hash) ? location.hash : '';
if (uyDonus) history.replaceState(null, '', location.pathname + location.search + '#/bugun');
// Üyelik ekranı birazdan açılacak: tanıtım gibi pencereler araya girmesin (sınıfı js/uyelikEkran.js kaldırır)
try { if (uyDonus || sessionStorage.getItem('kiloa.uyDevam')) document.body.classList.add('uy-katta'); } catch { /* depo yok */ }
// Yazı boyutu ayarı ilk çizimden önce ölçülür; ayar uygulama arkadayken değişmiş olabilir
yaziBoyuUygula();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') yaziBoyuUygula(); });
// Resim gelmezse (internet yok ve daha önce açılmamış) kırık kutu ve üst üste binen açıklama yerine boş tabak ya da
// hiçbir şey görünür (css .resim-yok); ekran okuyucu adı kalır. Bağlantı gelince yeniden istenir.
document.addEventListener('error', (e) => { if (e.target?.tagName === 'IMG') e.target.classList.add('resim-yok'); }, true);
window.addEventListener('online', () => document.querySelectorAll('img.resim-yok').forEach((i) => { i.classList.remove('resim-yok'); i.src = i.src; }));

// İlk açılışta yalnızca Bugün yüklenir; diğer ekranlar (ve menü, tarif, foto, sağlık, rapor modülleri)
// ilk açıldıklarında ya da ilk çizimden sonra boşta kalınca arka planda gelir.
const ROTALAR = {
  bugun: { ad: 'Bugün', ikon: 'bugun', gorunum: bugun, tarihli: true },
  ogunler: { ad: 'Öğünler', ikon: 'ogun', yukle: () => import('./views/ogunler.js'), tarihli: true },
  vucut: { ad: 'Ölçüm', ikon: 'serit', yukle: () => import('./views/vucut.js') },
  ilerleme: { ad: 'İlerleme', ikon: 'ilerleme', yukle: () => import('./views/ilerleme.js') },
  daha: { ad: 'Araçlar', ikon: 'daha', yukle: () => import('./views/daha.js'), uzunAd: 'Araçlar ve ayarlar' },
};
const KURULUM = { yukle: () => import('./views/kurulum.js') };
function gorunumYukle(r) {
  if (r.gorunum) return Promise.resolve(r.gorunum);
  r.soz ??= r.yukle().then((m) => (r.gorunum = m)).catch((e) => { r.soz = null; throw e; });
  return r.soz;
}
// Görünüm henüz gelmediyse ekranın kabaca biçiminde iskelet kartlar göster (zıplama yok), gelince yeniden çiz.
const ISKELET = `<div class="yukleniyor iskelet" role="status" aria-label="Yükleniyor">
  <div class="kart genis"><span class="isk baslik"></span><span class="isk satir"></span><span class="isk satir kisa"></span></div>
  <div class="kart"><span class="isk baslik"></span><span class="isk halka-isk"></span><span class="isk satir kisa"></span></div>
  <div class="kart"><span class="isk baslik"></span><span class="isk blok"></span></div>
</div>`;
function bekleVeCiz(r) {
  icerik.innerHTML = ISKELET;
  gorunumYukle(r).then(() => ciz()).catch(() => { icerik.innerHTML = '<div class="bos-durum">Ekran yüklenemedi. İnternet yoksa ve uygulama yeni güncellendiyse bir kez çevrimiçi açman gerekir.</div>'; });
}

const icerik = document.getElementById('icerik');
const ustBar = document.querySelector('.ust-bar');
const altMenu = document.querySelector('.alt-menu');
const yanMenu = document.querySelector('.yan-menu');
let aktifRota = null;
// 1202: menü ve üst bar yalnız yazısı değişince yeniden yazılır (her kayıtta boşuna yıkılıp boyanıyordu). SVG kimlik sayacı
// (sk1, sk2…) fark sayılmaz. Dönen: yazıldıysa true.
const sonYazi = new WeakMap();
function yaz(el, html) {
  const sade = html.replace(/\bsk\d+/g, 'sk');
  if (sonYazi.get(el) === sade) return false;
  sonYazi.set(el, sade);
  el.innerHTML = html;
  return true;
}

function rotaAl() {
  const ad = location.hash.slice(2).split('?')[0];
  return ROTALAR[ad] ? ad : 'bugun';
}

function menuCiz(rota) {
  const oge = (id) => { const r = ROTALAR[id]; return `
    <a class="menu-ogesi" href="#/${id}" ${id === rota ? 'aria-current="page"' : ''}>
      <span class="ikon-kutu">${sekmeSimgesi(id, id === rota)}</span><span>${r.ad}</span>
    </a>`; };
  const arti = '<button class="menu-arti" data-hizli-ekle aria-label="Hızlı ekle: öğün, su, tartı, ölçü">' + ikon('arti') + '</button>';
  // R4: alt gezinme Bugün, Öğünler, (+), İlerleme, Ölçüm; Daha sağ üstteki profil yuvarlağından
  yaz(altMenu, oge('bugun') + oge('ogunler') + arti + oge('ilerleme') + oge('vucut'));
  yaz(yanMenu, `<div class="logo"><img src="${simgeYolu(store.get().profil.simge)}" data-logo width="34" height="34" alt=""><span class="logo-ad">Kiloa<small>Kişisel Kilo Koçu</small></span></div>${['bugun', 'ogunler', 'ilerleme', 'vucut', 'daha'].map(oge).join('')}
    <button class="dugme tam yan-arti" data-hizli-ekle>${ikon('arti', 'k')} Hızlı ekle</button>
    <p class="alt-not">${hesapta() ? 'Kayıtların bu cihazda ve hesabında saklanır.' : 'Veriler yalnızca bu cihazda saklanır.'}</p>`);
}
for (const m of [altMenu, yanMenu]) m.addEventListener('click', (e) => { if (e.target.closest('[data-hizli-ekle]')) import('./hizliEkle.js').then((x) => x.hizliEkleAc()); });

// Saate göre selamlama (R4): 05–11 Günaydın, 11–17 İyi günler, 17–22 İyi akşamlar, 22–05 İyi geceler.
// Kilometre taşı günü "Tebrikler"; uzun aradan sonra "Tekrar hoş geldin". Ad yoksa virgül yok.
export function selamlama(s = store.get(), simdi = new Date()) {
  const bugunA = anahtar(simdi);
  const h = simdi.getHours();
  let soz = h >= 5 && h < 11 ? 'Günaydın' : h >= 11 && h < 17 ? 'İyi günler' : h >= 17 && h < 22 ? 'İyi akşamlar' : 'İyi geceler';
  // Denetim 8 / C11: tebrikin nedeni (o gün kazanılan rozetler) selamın altında yazılır
  const rozetler = bugunkuRozetler(s, bugunA);
  // Sıra 10 (30 günlük yolculuk denetimi, P2): kötü günde (aşım kartı açıkken) "Tebrikler" yok; selam saate göre kalır,
  // kazanılan rozetin satırı yine görünür (rozet gerçek, yalnız ton değişir)
  const kotu = rozetler.length && kotuGunMu(bugunA);
  if (rozetler.length && !kotu) soz = 'Tebrikler';
  else if (!rozetler.length && seriDurumu(bugunA, s).donus && s.profil.donusGoruldu !== seriDurumu(bugunA, s).donus.sonKayit) soz = 'Tekrar hoş geldin';
  // Koordinatör denetimi 6: yalnız ilk ad; ad yarıda kesilmez (sığmazsa selamSigdir yalnız selamı bırakır)
  const ad = (s.profil.ad || '').trim().split(/\s+/)[0] || '';
  const ek = { soz, rozetler: soz === 'Tebrikler' || kotu ? rozetler : [] };
  return ad ? { satir1: soz + ',', satir2: ad, metin: `${soz}, ${ad}`, ...ek } : { satir1: soz, satir2: '', metin: soz, ...ek };
}
// Selam tek satıra sığmazsa yazı en çok %20 küçülür; yine sığmazsa yalnız selam kalır. Üç nokta yok.
export function selamSigdir(h) {
  if (!h?.dataset.soz) return;
  h.style.fontSize = ''; h.textContent = h.dataset.tam;
  const f0 = parseFloat(getComputedStyle(h).fontSize) || 30;
  let f = f0;
  while (h.scrollWidth > h.clientWidth + 1 && f > f0 * 0.8) { f = Math.max(f0 * 0.8, f - 1); h.style.fontSize = `${f}px`; }
  if (h.scrollWidth > h.clientWidth + 1) { h.style.fontSize = ''; h.textContent = h.dataset.soz; }
}
addEventListener('resize', () => selamSigdir(document.querySelector('.ust-bar.bugun-bas h1.karsilama')));
document.fonts?.ready.then(() => selamSigdir(document.querySelector('.ust-bar.bugun-bas h1.karsilama')));

function ustBarCiz(rota) {
  const r = ROTALAR[rota];
  const s = store.get();
  if (r.tarihli) {
    const bugunA = anahtar();
    const g = ortak.gun;
    const etiket = g === bugunA ? 'Bugün' : g === gunEkle(bugunA, -1) ? 'Dün' : g === gunEkle(bugunA, 1) ? 'Yarın' : gunAdi(g);
    const sd = rota === 'bugun' ? seriDurumu() : null;
    const sl = rota === 'bugun' ? selamlama(s) : null;
    ustBar.classList.toggle('bugun-bas', rota === 'bugun');
    if (rota === 'bugun') {
      const yeni = yaz(ustBar, `
      <div class="bb-sol">
        ${tarihSatiri(g, bugunA)}
        <h1 class="karsilama"${g === bugunA ? ` data-tam="${esc(sl.metin)}" data-soz="${esc(sl.soz)}"` : ''}>${g === bugunA ? esc(sl.metin) : esc(etiket)}</h1>
        ${g === bugunA && sl.rozetler.length ? `<button class="bb-neden" data-bugun-rozet="${sl.rozetler[0]}">${ikon('yildiz', 'k')}<span>${esc(tebrikNedeni(sl.rozetler))}</span>${ikon('sag', 'k')}</button>` : ''}
      </div>
      <div class="bb-sag">${sd.gun >= 2 ? `<span class="seri-cip" title="${sd.gun} gün üst üste kayıt">${ikon('alev', 'k')}${sd.gun}<span class="birim">gün</span></span>` : ''}
        <a class="avatar" href="#/daha" aria-label="Profil ve ayarlar">${harfKutusu(((s.profil.ad || 'D').trim().charAt(0) || 'D').toLocaleUpperCase('tr'), 44)}</a></div>
`);
      if (yeni) selamSigdir(ustBar.querySelector('h1.karsilama'));
      return;
    }
    yaz(ustBar, `
      <h1>${r.ad}
        <span class="alt-baslik">${tarihYaz(g)}</span></h1>
      <div class="tarih-sec">
        ${rota === 'ogunler' ? '' : `<button class="ikon-dugme" data-gun="-1" aria-label="Önceki gün">${ikon('sol')}</button>`}
        <button class="ikon-dugme tarih-yazi" data-gun-sec aria-label="Tarih seç: ${etiket}">${ikon('takvim')}</button>
        ${rota === 'ogunler' ? '' : `<button class="ikon-dugme" data-gun="1" aria-label="Sonraki gün" ${g >= bugunA ? 'disabled style="opacity:.3"' : ''}>${ikon('sag')}</button>`}
      </div>`);
  } else {
    ustBar.classList.remove('bugun-bas');
    yaz(ustBar, `<h1>${r.uzunAd || r.ad}</h1>`);
  }
}

ustBar.addEventListener('click', (e) => {
  const rz = e.target.closest('[data-bugun-rozet]');
  if (rz) { rozetAc(rz.dataset.bugunRozet); return; }
  const ileri = e.target.closest('[data-gun]');
  if (ileri) {
    const yeni = gunEkle(ortak.gun, +ileri.dataset.gun);
    if (yeni <= anahtar()) { ortak.gun = yeni; ciz(); }
    return;
  }
  if (e.target.closest('[data-gun-sec]')) {
    // Türkçe takvim (R6): tarayıcının tarih kutusu kullanılmaz
    takvimAc({ deger: ortak.gun, max: anahtar(), baslik: 'Hangi gün?' }).then((t) => { if (t && t !== ortak.gun) { ortak.gun = t; ciz(); } });
  }
});

// Sahneli ekranlarda (css .gok) üst çubuk saydamdır; içerik altından geçmeye başlayınca zemin gelir
addEventListener('scroll', () => document.body.classList.toggle('kaydi', scrollY > 12), { passive: true });
// Ekranda sahne var mı: css'te body:has(.gok) yerine sınıf, çünkü :has gövdeye bağlanınca her küçük değişiklikte bütün sayfa yeniden hesaplanıyordu
new MutationObserver(() => document.body.classList.toggle('gok-var', !!icerik.querySelector('.gok'))).observe(icerik, { childList: true, subtree: true });

function ciz() {
  const s = store.get();
  icerik.onclick = icerik.oninput = icerik.onchange = icerik.onkeydown = null;
  document.body.classList.toggle('kurulumda', !s.profil.kurulum);
  // Mebra topu: her ana sekmede sağ altta; kurulumda yok (alt sayfa açıkken CSS gizler). İlk görünüşte Bugün'de açılış turu
  { const gorunur = !!s.profil.kurulum, rota = rotaAl(); mebraTop().then((m) => m.mebraTopuKur(gorunur, { rota })); }
  if (!s.profil.kurulum) {
    altMenu.hidden = yanMenu.hidden = true;
    yaz(ustBar, '');
    ustBar.hidden = true;
    aktifRota = 'kurulum';
    if (!KURULUM.gorunum) { bekleVeCiz(KURULUM); return; }
    KURULUM.gorunum.render(icerik);
    return;
  }
  programHazirla();
  if (!s.platform) store.sessiz((d) => { d.platform = platform().id; });
  altMenu.hidden = yanMenu.hidden = ustBar.hidden = false;
  const rota = rotaAl();
  const degisti = rota !== aktifRota;
  aktifRota = rota;
  menuCiz(rota);
  ustBarCiz(rota);
  const kaydirma = window.scrollY;
  if (!ROTALAR[rota].gorunum) { bekleVeCiz(ROTALAR[rota]); return; }
  ROTALAR[rota].gorunum.render(icerik);
  devamiDuzenle(icerik);
  // Sekme değişince (her veri güncellemesinde değil): kısa kayma/solma, halka ve çubuklar dolarak, sayılar sayarak gelir
  if (degisti) {
    icerik.classList.remove('giris'); void icerik.offsetWidth; icerik.classList.add('giris');
    clearTimeout(girisZaman); girisZaman = setTimeout(() => icerik.classList.remove('giris'), 400);
    canlandir(icerik);
  }
  // Performans ölçümü (tools/duman-testi.mjs okur): ilk ekranın çizildiği an
  if (!performance.getEntriesByName('denge-ilk-cizim').length) performance.mark('denge-ilk-cizim');
  if (degisti) window.scrollTo(0, 0);
  else window.scrollTo(0, kaydirma);
}
ortak.yenile = ciz;
let girisZaman;


// ---------- Android geri tuşu ----------
// Alt sayfa ve tanıtım turu kendi geçmiş kaydıyla kapanır (ui.js, tur.js). Ana ekranda (Bugün) ilk basış
// "Çıkmak için tekrar bas" der; 2 sn içinde ikinci basış uygulamadan çıkar (geçmişte geri gidilecek yer kalmaz).
const KOK_DURUM = { denge: 'kok' };
let cikisZaman = 0;
function kokKaydiKur() {
  if (history.state?.denge !== 'kok' && history.state?.denge !== 'nobet') {
    history.replaceState(KOK_DURUM, '');
    history.pushState({ denge: 'nobet' }, '');
  }
}
window.addEventListener('popstate', (e) => {
  if (e.state?.denge !== 'kok' || acikKatmanVar()) return;
  // Kurulumda geri tuşu bir önceki soruya döner; karşılama ekranında (gidilecek soru yok) uygulamadan çıkış sorulur
  const kurulumda = !store.get().profil.kurulum;
  if (kurulumda ? KURULUM.gorunum?.kurulumGeri(icerik) : rotaAl() !== 'bugun') { history.pushState({ denge: 'nobet' }, ''); if (!kurulumda) ortak.git('bugun'); return; }
  if (Date.now() - cikisZaman < 2000) { history.back(); return; }
  cikisZaman = Date.now();
  bildir('Çıkmak için bir kez daha geri bas');
  setTimeout(() => { if (history.state?.denge === 'kok') history.pushState({ denge: 'nobet' }, ''); }, 2000);
});

// ---------- Klavye açılınca odaktaki alan ve Kaydet görünür kalsın ----------
document.addEventListener('focusin', (e) => {
  const g = e.target.closest?.('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select');
  if (!g || !g.closest('.sayfa')) return;
  setTimeout(() => g.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320);
});
window.visualViewport?.addEventListener('resize', () => {
  const g = document.activeElement;
  document.documentElement.style.setProperty('--klavye', `${Math.max(0, window.innerHeight - window.visualViewport.height)}px`);
  if (g?.closest?.('.sayfa') && g.matches('input, textarea')) g.scrollIntoView({ block: 'center' });
});

window.addEventListener('hashchange', () => {
  tumSayfalariKapat(true);
  ciz();
  icerik.focus({ preventScroll: true });
});
// Tema: tercihe ve (Sistem seçiliyse) telefonun temasına uy
let sonTema = null;
const temaKontrol = () => { const t = store.get().profil.tema || 'koyu'; if (t !== sonTema || t === 'sistem') { sonTema = t; temaUygula(t); } };
temaKontrol();
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', temaKontrol);
simgeUygula(store.get().profil.simge);
store.dinle(() => { temaKontrol(); simgeUygula(store.get().profil.simge); ciz(); });

let boyutZaman;
let sonGenislik = window.innerWidth;
window.addEventListener('resize', () => {
  clearTimeout(boyutZaman);
  boyutZaman = setTimeout(() => {
    if (Math.abs(window.innerWidth - sonGenislik) > 40) { sonGenislik = window.innerWidth; ciz(); }
  }, 200);
});

// Uygulama uzun süre arka planda kaldıysa ve gün değiştiyse bugüne geç.
// 118/adim: gece yarısını açık ve ekranda geçiren uygulama görünürlük olayı almıyordu; Bugün dünde kalıyor, yeni günün
// adımı bugüne yazılsa da ekranda dünün (artık artmayan) sayısı duruyordu. Dakikada bir ve odakta da denetlenir;
// gün değişince Health Connect hemen yeniden okunur.
let sonGun = anahtar();
const gunKontrol = () => {
  if (document.visibilityState !== 'visible' || anahtar() === sonGun) return;
  if (ortak.gun === sonGun) ortak.gun = anahtar();
  sonGun = anahtar();
  ciz();
  hcYenile();
};
document.addEventListener('visibilitychange', gunKontrol);
window.addEventListener('focus', gunKontrol);
setInterval(gunKontrol, 60 * 1000);

window.addEventListener('denge:hata', (e) => bildir(e.detail));

tarifleriYenile();
ciz();
kokKaydiKur();
import('./uyelikEkran.js').then((m) => m.baslat(uyDonus)).catch((e) => console.warn('Üyelik açılamadı', e)); // üyelik (js/uyelikAyar.js boşken hiçbir şey yapmaz)
import('./mebraAnlat.js').then((m) => m.anlatKur()).catch(() => {}); // Mebran anlatsın: [data-anlat] düğmeleri
import('./guvenliAlan.js').then((m) => m.guvenliAlanKur()).catch(() => {});
// Güvenlik sınırı kayıtlı hızı Dengeli ile aynı yaptıysa seçimin adı düzelir (calc.js hizDuzeltmesi); hedef ve tarih değişmez
setTimeout(() => import('./calc.js').then((m) => { const v = m.hizDuzeltmesi(store.get().profil); if (v) store.guncelle((x) => { x.profil.hiz = v; }); }).catch(() => {}), 2500);
bildirimleriBaslat();
hcBaslat();
// Z1b Android simge kısayolları (yalnız APK, tembel; kapalıyken kısayolla açıldıysa ilgili ekrana gider)
// 1.15.0 §2.8 "Neler yeni": kısayol dinleyicisi kurulduktan (soğuk başlatmadaki kısayol işlendikten) ve açılış
// pencereleri (hoş geldin, tanıtım turu) yerleştikten sonra bir kez denetlenir; kurallar js/surumNotlari.js'te.
const NELER_YENI_GECIKME = 1500;
const nelerYeniPlanla = () => setTimeout(async () => {
  const k = yerel() ? await import('./kisayol.js').catch(() => null) : null;
  await import('./surumNotlari.js').then((m) => m.nelerYeniKontrol({ kisayolGeldi: !!k?.kisayolGeldi?.() })).catch(() => {});
  // Türkiye turu: yeni bir ile varıldıysa varış bir kez, başka pencere yokken ve yalnız Bugün'de
  if (store.get().turkiye && !k?.kisayolGeldi?.() && !acikKatmanVar() && (location.hash.slice(2) || 'bugun') === 'bugun') import('./turkiyeEkran.js').then((m) => m.varisKontrol()).catch(() => {});
}, NELER_YENI_GECIKME);
if (yerel()) import('./kisayol.js').then((m) => m.kisayolBaslat()).catch(() => {}).finally(nelerYeniPlanla);
else nelerYeniPlanla();
if (yerel()) import('./widgetKopru.js').then((m) => m.widgetBaslat()).catch(() => {}); // 120/widget: ana ekran widget köprüsü (yalnız APK)
// Y1 veri koruma: localStorage boş ya da bozuksa IndexedDB aynasından geri getir; kalıcı depolama iste;
// APK'da haftalık otomatik dosya yedeği (açılıştan biraz sonra, ilk çizimi yavaşlatmasın)
aynadanKurtar().then((g) => { if (g) bildir('Verilerin yedekten geri getirildi'); }).catch(() => {});
// Chrome ve Safari sessizce karar verir; Firefox pencere açar: orada yalnız Ayarlar > İzinler'den istenir
if (!/Firefox\//.test(navigator.userAgent)) try { navigator.storage?.persist?.().catch(() => {}); } catch { /* desteklenmiyor */ }
setTimeout(() => import('./otoYedek.js').then((m) => m.otoYedek()).catch(() => {}), 4000);
// İlk çizimden sonra, tarayıcı boşta kalınca diğer ekranları önceden getir (sekme geçişi anında olsun).
const bostaIken = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
bostaIken(() => Object.values(ROTALAR).forEach((r) => gorunumYukle(r).catch(() => {})), { timeout: 5000 });
// Markalı paketli ürünler (js/paketli.js) ilk çizimden sonra, boşta: Öğünler'deki ürünler ve arama hazır olsun
bostaIken(() => paketliYukle().catch(() => {}), { timeout: 8000 });

// iPhone'da web sürümü: ana ekrana ekleme anlatımı (yalnız orada iner)
if (iphoneWeb()) import('./iphone.js').then((m) => m.iphoneBaslat()).catch(() => {});

// Web'de hatırlatmalar ve simgedeki sayı (Android uygulamasında bildirim eklentisi var)
if (!yerel()) bostaIken(() => import('./webBildirim.js').then((m) => m.webBildirimBaslat()).catch(() => {}), { timeout: 6000 });

// Çevrimdışı çalışma.
const yerelTest = ['localhost', '127.0.0.1'].includes(location.hostname);
if (yerelTest) navigator.serviceWorker?.getRegistrations().then((r) => r.forEach((x) => x.unregister()));
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !yerelTest) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((kayit) => {
      kayit.addEventListener('updatefound', () => {
        const yeni = kayit.installing;
        yeni?.addEventListener('statechange', () => {
          if (yeni.state === 'installed' && navigator.serviceWorker.controller) {
            bildir('Yeni sürüm hazır', { geriAl: undefined });
            const el = document.querySelector('.bildirim');
            if (el) {
              el.innerHTML = '<span>Yeni sürüm hazır</span><button class="metin-dugme">Yenile</button>';
              el.querySelector('button').onclick = () => location.reload();
            }
          }
        });
      });
    }).catch(() => {});
  });
}
