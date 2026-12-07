// Kiloa Asistan topu (docs/tasarim/BEDEN_SOHBET.md §Top): asistanın adı (tek sabit), top çizimi ve ana sekmelerde sağ
// altta süzülen giriş. Küçük ve bağımsız: app.js açılışta yükler; sohbet ekranı (bedenSohbetEkran.js) tembel gelir.
// Top özgündür: Kiloa vurgu degradeli cam küre (iç ışık, üstte parlama, alt gölge, dış hale), içinde iki göz.
// Bütün hareketler CSS'te (transform/opacity); hareket azaltılmışsa top durağandır. Hale bulanıklık süzgeci kullanmaz.
import { store } from './store.js';
import { esc, azHareket } from './ui.js';

// Asistanın adı: TEK yer (kullanıcı değiştirebilir). Metinler adı buradan alır; ekler ünlü uyumuyla üretilir
// (bedenSohbet.adEki: "Kiloa Asistan'a"), ad değişince metin bozulmaz (tests/beden-sohbet.test.mjs başka adlarla dener).
export const ASISTAN_ADI = 'Kiloa Asistan';
export const IPUCU_METNI = 'Bedenini sor';
// Süreler (ms): BEDEN_SOHBET.md'deki durum makinesiyle aynı
export const SURE = { basildi: 90, acilis: 440, kapanis: 380, ipucu: 6000 };

// boy: 'kose' 52 (sağ alt), 'buyuk' 84 (karşılama), 'baslik' 24, '' 28 (mesaj avatarı); durum: 'dusunuyor' | 'yaziyor' | 'sabit'
export const topHtml = (boy = '', durum = '', stil = '') => `<span class="kt${boy ? ` kt-${boy}` : ''}${durum ? ` ${durum}` : ''}"${stil ? ` style="${esc(stil)}"` : ''} aria-hidden="true"><span class="kt-hale"></span><span class="kt-kure"><span class="kt-ic"></span><span class="kt-parla"></span><span class="kt-yuz"><span class="kt-gozler"><span class="kt-goz"></span><span class="kt-goz"></span></span></span></span></span>`;

// ---------- Sağ alttaki top ----------
let fab = null, kayZaman = 0, ipucuZaman = 0, ucuyor = false;
// app.js her çizimde çağırır: kurulum bitmişse görünür; alt sayfa açıkken CSS gizler (body.kilitli)
export function asistanTopuKur(gorunur) {
  if (!fab) {
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'kt-fab';
    fab.setAttribute('aria-label', `${ASISTAN_ADI}: bedenini sor`);
    fab.innerHTML = topHtml('kose');
    document.body.appendChild(fab);
    fab.addEventListener('click', topaDokun);
    // Kaydırırken küçülür ve yarı saydamlaşır (içeriği örtmesin); durunca geri gelir
    window.addEventListener('scroll', () => {
      fab.classList.add('kayiyor'); ipucuKapat();
      clearTimeout(kayZaman); kayZaman = setTimeout(() => fab.classList.remove('kayiyor'), 320);
    }, { passive: true });
    // Ekran görünmüyorken boşta animasyonlar durur
    document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('sekme-gizli', document.hidden));
  }
  fab.hidden = !gorunur;
  if (gorunur && !store.get().ipucu?.asistanTop) ipucuGoster();
}
// İlk kullanımda bir kez: topun yanında "Bedenini sor" (bayrak s.ipucu.asistanTop; küçük JSON)
function ipucuGoster() {
  if (document.querySelector('.kt-ipucu')) return;
  store.sessiz((d) => { d.ipucu = { ...(d.ipucu || {}), asistanTop: true }; });
  const b = document.createElement('div');
  b.className = 'kt-ipucu';
  b.setAttribute('role', 'status');
  b.textContent = IPUCU_METNI;
  document.body.appendChild(b);
  ipucuZaman = setTimeout(ipucuKapat, SURE.ipucu);
}
function ipucuKapat() {
  clearTimeout(ipucuZaman);
  const b = document.querySelector('.kt-ipucu');
  if (!b) return;
  b.classList.add('gidiyor');
  setTimeout(() => b.remove(), 220);
}

// Dokunma: basılma (CSS :active), sonra top sohbetteki karşılama topuna (geçmiş varsa başlıktaki topa) büyüyerek
// taşınır: aynı top uçar, varışta sayfadaki eşi görünür olur (FLIP; Web Animations, yalnız transform).
// Kapanınca aynı yoldan köşeye küçülerek döner.
async function topaDokun() {
  if (ucuyor) return;
  ipucuKapat();
  const { bedenSohbetiAc } = await import('./bedenEkran.js');
  const kure = fab.querySelector('.kt');
  if (azHareket()) { bedenSohbetiAc(); return; }
  ucuyor = true;
  const r0 = kure.getBoundingClientRect();
  fab.classList.add('ucuyor');
  let hedef = null;
  const ekran = await bedenSohbetiAc({ kapaninca: (el) => donus(el) });
  hedef = ekran?.hedefTop?.();
  if (!hedef) { bitir(); return; }
  // Varış: sayfa henüz aşağıda (açılış kayması başlamadı); kaymanın sonundaki yer hesaplanır
  const sayfa = hedef.closest('.sayfa');
  const m = new DOMMatrixReadOnly(getComputedStyle(sayfa).transform === 'none' ? undefined : getComputedStyle(sayfa).transform);
  const r1 = hedef.getBoundingClientRect();
  const dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2);
  const dy = r1.top - m.m42 + r1.height / 2 - (r0.top + r0.height / 2);
  const k = r1.width / r0.width;
  hedef.classList.add('kt-bekle');
  const a = kure.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }],
    { duration: SURE.acilis, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'forwards' });
  a.onfinish = () => { hedef.classList.remove('kt-bekle'); bitir(); a.cancel(); };
  function bitir() { fab.classList.remove('ucuyor'); ucuyor = false; }
}
// Kapanış: sayfadaki top (karşılama ya da başlık) gizlenir, köşedeki top onun yerinden küçülerek yerine döner
function donus(el) {
  if (!fab || !el || azHareket()) return;
  const kure = fab.querySelector('.kt');
  const r1 = el.getBoundingClientRect();
  const r0 = kure.getBoundingClientRect();
  if (!r1.width || !r0.width) return;
  el.classList.add('kt-bekle');
  fab.classList.add('ucuyor', 'donuyor');
  const dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2);
  const dy = r1.top + r1.height / 2 - (r0.top + r0.height / 2);
  const a = kure.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${r1.width / r0.width})` }, { transform: 'none' }],
    { duration: SURE.kapanis, easing: 'cubic-bezier(.3, .7, .2, 1)' });
  a.onfinish = a.oncancel = () => fab.classList.remove('ucuyor', 'donuyor');
}
