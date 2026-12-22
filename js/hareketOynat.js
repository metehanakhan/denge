// Hareket oynatıcısı: klip + klibin o anıyla eşleşen ipucu ve tempo şeridi. Klip sessiz ve döngülü; "Animasyonları azalt"
// açıkken durağan başlangıç/bitiş kareleri gösterilir. Kadın kullanıcı kadın, erkek kullanıcı erkek antrenörü görür.
import { store } from './store.js';
import { ANLATIM, fazBul } from './hareketAnlatim.js';
import { esc, azHareket } from './ui.js';

const cinsKod = () => (store.get().profil?.cinsiyet === 'k' ? 'k' : 'e');
export const klipYolu = (id, uz, c = cinsKod()) => `medya/hareket/${c}-${id}.${uz}`;
const NEFES = { al: 'Nefes al', ver: 'Nefes ver' };

export function sahne(id, { kucuk = false } = {}) {
  const a = ANLATIM[id], az = azHareket(), f = a.fazlar[0];
  const video = az
    ? `<div class="an-durak"><img src="${klipYolu(id, 'webp')}" alt="Başlangıç" decoding="async"><img src="${klipYolu(`${id}-b`, 'webp')}" alt="Bitiş" decoding="async"></div>`
    : `<video muted loop autoplay playsinline disablepictureinpicture preload="auto" poster="${klipYolu(id, 'webp')}" aria-hidden="true">
        <source src="${klipYolu(id, 'webm')}" type="video/webm"><source src="${klipYolu(id, 'mp4')}" type="video/mp4"></video>`;
  if (kucuk) return `<div class="an-sahne kucuk" data-oynat="${id}">${video}</div>`;
  return `<div class="an-sahne" data-oynat="${id}">${video}</div>
    <div class="an-ipucu" data-ipucu><b data-ip-ad>${esc(f.ad)}</b><span data-ip-metin>${esc(f.metin)}</span></div>
    <div class="an-tempo" data-tempo aria-hidden="true">${a.fazlar.map((x, i) => `<div class="${i === 0 ? 'suan' : ''}" style="flex:${(x.son - x.bas).toFixed(2)}"><i></i><span>${NEFES[x.nefes] || '&nbsp;'}</span></div>`).join('')}</div>`;
}

// Klibin zamanını izler; yalnız faz değişince yazıyı, her karede ilerleme çubuğunun ölçeğini yeniler. Sayfadan çıkınca durur.
export function sahneBagla(kok) {
  const s = kok.querySelector('.an-sahne:not(.kucuk)[data-oynat]'), v = s?.querySelector('video');
  if (!v) return;
  const a = ANLATIM[s.dataset.oynat], tempo = [...kok.querySelectorAll('[data-tempo] > div')];
  const ip = kok.querySelector('[data-ipucu]'), ad = ip.querySelector('[data-ip-ad]'), metin = ip.querySelector('[data-ip-metin]');
  let onceki = 0;
  const kare = () => {
    if (!v.isConnected) return;
    const t = Math.min(v.currentTime, a.sure), i = fazBul(a, t), f = a.fazlar[i];
    if (i !== onceki) {
      onceki = i; ad.textContent = f.ad; metin.textContent = f.metin;
      ip.animate?.([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      tempo.forEach((d, k) => d.classList.toggle('suan', k === i));
    }
    tempo.forEach((d, k) => { d.firstElementChild.style.setProperty('--o', k < i ? 1 : k > i ? 0 : ((t - f.bas) / (f.son - f.bas)).toFixed(3)); });
    (v.requestVideoFrameCallback ? v.requestVideoFrameCallback.bind(v) : requestAnimationFrame)(kare);
  };
  kare();
  v.play?.().catch(() => {});
  s.addEventListener('click', () => (v.paused ? v.play().catch(() => {}) : v.pause()));
}
