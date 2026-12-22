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

// "Ön bacak ve kalça"
const kasAdlari = (a) => { const l = a.kas.filter(([, g]) => g).map(([ad], i) => (i ? ad.toLocaleLowerCase('tr') : ad)); return l.length > 1 ? `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}` : l[0]; };
export function sahne(id, { kucuk = false, ayna = false } = {}) {
  const a = ANLATIM[id], f = a.fazlar[0];
  if (kucuk) return `<div class="an-sahne kucuk"><img src="${klipYolu(`${id}-b`, 'webp')}" alt="" decoding="async"></div>`;
  const ic = azHareket()
    ? `<div class="an-durak"><img src="${klipYolu(id, 'webp')}" alt="Başlangıç" decoding="async"><img src="${klipYolu(`${id}-kas`, 'webp')}" alt="Çalışan kaslar: ${esc(kasAdlari(a))}" decoding="async"></div>`
    : `<div class="an-oda" style="border-image-source:url('${klipYolu(id, 'webp')}')"></div><div class="an-kare"><img src="${klipYolu(id, 'webp')}" alt="" decoding="async"><canvas width="640" height="640" aria-hidden="true"></canvas></div>
      <video muted loop autoplay playsinline disablepictureinpicture preload="auto" src="${klipYolu(id, 'webm')}" aria-hidden="true"></video>`;
  return `<div class="an-sahne${ayna ? ' ayna' : ''}" data-oynat="${id}">${ic}<p class="an-kas-ad" data-kas-ad>${esc(kasAdlari(a))}</p></div>
    <div class="an-ipucu" data-ipucu><b data-ip-ad>${esc(f.ad)}</b><span data-ip-metin>${esc(f.metin)}</span></div>
    <div class="an-tempo" data-tempo aria-hidden="true">${a.fazlar.map((x, i) => `<div class="${i === 0 ? 'suan' : ''}" style="flex:${(x.son - x.bas).toFixed(2)}"><i></i><span>${NEFES[x.nefes] || '&nbsp;'}</span></div>`).join('')}</div>`;
}

// Döner: { basaSar(bekle), dur(evet), birak() }. onTur: klip bir turu bitirince (bir tekrar). Klip oynatılamazsa (dosya yok,
// internetsiz ve önbellekte değil) ya da "Animasyonları azalt" açıkken aynı sürelerle kendi saati işler: sayaç hiç durmaz.
export function sahneBagla(kok, { onTur } = {}) {
  const s = kok.querySelector('[data-oynat]'), v = s?.querySelector('video');
  if (!s) return { basaSar() {}, dur() {}, birak() {} };
  const a = ANLATIM[s.dataset.oynat], tuval = s.querySelector('canvas'), c = tuval?.getContext('2d', { alpha: false });
  const tempo = [...kok.querySelectorAll('[data-tempo] > div')], ip = kok.querySelector('[data-ipucu]'), ad = ip.querySelector('[data-ip-ad]'), metin = ip.querySelector('[data-ip-metin]');
  let faz = 0, tur = 0, sonT = 0, saat = !v, saatBas = performance.now(), durdu = false, durT = 0, bitti = false, kasZorla = false, kasSimdi = 0;
  if (!v) s.classList.add('kasli');
  const simdi = () => (saat ? (durdu ? durT : ((performance.now() - saatBas) / 1000) % a.sure) : Math.min(v.currentTime, a.sure));
  const ciz = (t = simdi()) => {
    if (t < sonT - a.sure * .4) { tur++; onTur?.(); if (bitti) return; }
    sonT = t;
    kasSimdi += ((kasZorla ? 1 : kasOrani(tur, t, a.sure)) - kasSimdi) * (kasZorla || kasSimdi > .02 ? .18 : 1);
    const o = kasSimdi < .01 ? 0 : kasSimdi;
    if (c && v.videoWidth && v.readyState >= 2) {
      const en = v.videoWidth;
      c.globalAlpha = 1; c.drawImage(v, 0, 0, en, en, 0, 0, tuval.width, tuval.height);
      if (o > 0) { c.globalAlpha = o; c.drawImage(v, 0, en, en, en, 0, 0, tuval.width, tuval.height); }
      s.classList.add('hazir');
    }
    if (v) s.classList.toggle('kasli', o > .35);
    const i = fazBul(a, t), f = a.fazlar[i];
    if (i !== faz) {
      faz = i; ad.textContent = f.ad; metin.textContent = f.metin;
      if (!azHareket()) ip.animate?.([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      tempo.forEach((d, k) => d.classList.toggle('suan', k === i));
    }
    tempo.forEach((d, k) => { d.firstElementChild.style.setProperty('--o', k < i ? 1 : k > i ? 0 : ((t - f.bas) / (f.son - f.bas)).toFixed(3)); });
  };
  const kare = () => { if (bitti || !s.isConnected) return; ciz(); (!saat && v.requestVideoFrameCallback ? v.requestVideoFrameCallback.bind(v) : requestAnimationFrame)(kare); };
  const saateGec = () => { if (saat || bitti) return; saat = true; saatBas = performance.now() - sonT * 1000; s.classList.add('kasli'); requestAnimationFrame(kare); };
  v?.addEventListener('error', saateGec);
  // Klip 4 sn içinde başlamazsa bekletme
  const bekci = v && setTimeout(() => { if (v.readyState < 2) saateGec(); }, 4000);
  if (v?.requestVideoFrameCallback) v.requestVideoFrameCallback(kare); else requestAnimationFrame(kare);
  s.kareCiz = (n, t) => { tur = n; sonT = t; kasSimdi = kasOrani(n, t, a.sure); ciz(t); }; // çekim aracı için
  const oynat = () => v?.play?.().catch(() => {});
  oynat();
  // Dokununca kaslar hemen görünür / gizlenir (sayacı etkilemez)
  s.addEventListener('click', () => { if (!saat) kasZorla = !kasZorla; });
  return {
    basaSar(bekle = false) { tur = 0; sonT = 0; durdu = bekle; durT = 0; saatBas = performance.now(); if (v && !saat) { v.currentTime = 0; bekle ? v.pause() : oynat(); } },
    dur(evet) { durT = simdi(); durdu = evet; if (!evet) saatBas = performance.now() - durT * 1000; if (v && !saat) evet ? v.pause() : oynat(); },
    birak() { bitti = true; clearTimeout(bekci); v?.pause(); },
  };
}
