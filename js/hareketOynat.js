// Hareket oynatıcısı (medya/hareket/<cins>-<id>.webm). Video çift katlı: üst yarı antrenör, alt yarı aynı kare çalışan
// kaslarıyla. İki kat aynı videoda olduğu için hiç kaymadan canvas'ta karışır: önce iki temiz tekrar, sonra kaslar yumuşakça
// belirir, bir tekrar görünür, kaybolur. İpucu, nefes ve tempo klibin o anıyla eşleşir (hareketAnlatim.js).
// "Animasyonları azalt" açıkken durağan kareler. Kadın kullanıcı kadın, erkek kullanıcı erkek antrenörü görür.
import { store } from './store.js';
import { ANLATIM, fazBul } from './hareketAnlatim.js';
import { esc, azHareket } from './ui.js';

const cinsKod = () => (store.get().profil?.cinsiyet === 'k' ? 'k' : 'e');
export const klipYolu = (id, uz, c = cinsKod()) => `medya/hareket/${c}-${id}.${uz}`;
const NEFES = { al: 'Nefes al', ver: 'Nefes ver', dogal: 'Doğal nefes' };
export const TEMIZ_TEKRAR = 2, KASLI_TEKRAR = 1, GECIS = .7;

// Kasların görünürlüğü (0–1): tur kaçıncı tekrar (0'dan), t klibin saniyesi. Belirme son temiz tekrarın bitiminde değil,
// kaslı tekrarın başında; kaybolma onun sonunda.
export function kasOrani(tur, t, sure) {
  const k = tur % (TEMIZ_TEKRAR + KASLI_TEKRAR);
  if (k < TEMIZ_TEKRAR) return 0;
  const bas = k === TEMIZ_TEKRAR ? Math.min(1, t / GECIS) : 1, son = k === TEMIZ_TEKRAR + KASLI_TEKRAR - 1 ? Math.min(1, (sure - t) / GECIS) : 1;
  const x = Math.max(0, Math.min(bas, son));
  return x * x * (3 - 2 * x);
}

const kasAdlari = (a) => a.kas.filter(([, g]) => g).map(([ad]) => ad).join(', ');
export function sahne(id, { kucuk = false } = {}) {
  const a = ANLATIM[id], f = a.fazlar[0];
  if (kucuk) return `<div class="an-sahne kucuk"><img src="${klipYolu(`${id}-b`, 'webp')}" alt="" decoding="async"></div>`;
  const ic = azHareket()
    ? `<div class="an-durak"><img src="${klipYolu(id, 'webp')}" alt="Başlangıç" decoding="async"><img src="${klipYolu(`${id}-kas`, 'webp')}" alt="Çalışan kaslar: ${esc(kasAdlari(a))}" decoding="async"></div>`
    : `<img src="${klipYolu(id, 'webp')}" alt="" decoding="async"><canvas width="640" height="640" aria-hidden="true"></canvas>
      <video muted loop autoplay playsinline disablepictureinpicture preload="auto" src="${klipYolu(id, 'webm')}" aria-hidden="true"></video>`;
  return `<div class="an-sahne" data-oynat="${id}">${ic}<p class="an-kas-ad" data-kas-ad>${esc(kasAdlari(a))}</p></div>
    <div class="an-ipucu" data-ipucu><b data-ip-ad>${esc(f.ad)}</b><span data-ip-metin>${esc(f.metin)}</span></div>
    <div class="an-tempo" data-tempo aria-hidden="true">${a.fazlar.map((x, i) => `<div class="${i === 0 ? 'suan' : ''}" style="flex:${(x.son - x.bas).toFixed(2)}"><i></i><span>${NEFES[x.nefes] || '&nbsp;'}</span></div>`).join('')}</div>`;
}

export function sahneBagla(kok) {
  const s = kok.querySelector('[data-oynat]'), v = s?.querySelector('video');
  if (!v) { s?.classList.add('kasli'); return; }
  const a = ANLATIM[s.dataset.oynat], tuval = s.querySelector('canvas'), c = tuval.getContext('2d', { alpha: false });
  const tempo = [...kok.querySelectorAll('[data-tempo] > div')], ip = kok.querySelector('[data-ipucu]'), ad = ip.querySelector('[data-ip-ad]'), metin = ip.querySelector('[data-ip-metin]');
  let faz = 0, tur = 0, sonT = 0;
  const ciz = () => {
    const t = Math.min(v.currentTime, a.sure);
    if (t < sonT - .5) tur++;
    sonT = t;
    const en = v.videoWidth, o = kasOrani(tur, t, a.sure);
    if (en && v.readyState >= 2) {
      c.globalAlpha = 1; c.drawImage(v, 0, 0, en, en, 0, 0, tuval.width, tuval.height);
      if (o > 0) { c.globalAlpha = o; c.drawImage(v, 0, en, en, en, 0, 0, tuval.width, tuval.height); }
      s.classList.add('hazir');
    }
    s.classList.toggle('kasli', o > .35);
    const i = fazBul(a, t), f = a.fazlar[i];
    if (i !== faz) {
      faz = i; ad.textContent = f.ad; metin.textContent = f.metin;
      ip.animate?.([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      tempo.forEach((d, k) => d.classList.toggle('suan', k === i));
    }
    tempo.forEach((d, k) => { d.firstElementChild.style.setProperty('--o', k < i ? 1 : k > i ? 0 : ((t - f.bas) / (f.son - f.bas)).toFixed(3)); });
  };
  const sirada = v.requestVideoFrameCallback ? (f) => v.requestVideoFrameCallback(f) : (f) => requestAnimationFrame(f);
  const kare = () => { if (!v.isConnected) return; ciz(); sirada(kare); };
  sirada(kare);
  s.kareCiz = (n, t) => { tur = n; sonT = t; ciz(); }; // çekim aracı için
  v.play?.().catch(() => {});
  // Dokununca kaslar hemen görünür / gizlenir
  s.addEventListener('click', () => { const k = tur % (TEMIZ_TEKRAR + KASLI_TEKRAR); tur += k < TEMIZ_TEKRAR ? TEMIZ_TEKRAR - k : KASLI_TEKRAR; v.currentTime = 0; sonT = 0; });
}
