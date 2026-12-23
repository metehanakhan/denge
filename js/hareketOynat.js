// Hareket oynatıcısı (medya/hareket/<cins>-<id>.webm: kare, sessiz, döngülü). Antrenör hiç değişmez; iki temiz tekrardan
// sonra köşede kas haritası (<cins>-<id>-harita.webp: solda ön, sağda arka beden) yumuşakça belirir, bir tekrar durur,
// kaybolur. İpucu, nefes ve tempo klibin o anıyla eşleşir (hareketAnlatim.js). Klip oynamazsa durağan görüntü kalır, sayaç
// kendi saatiyle sürer. "Animasyonları azalt" açıkken de böyle. Kadın kullanıcı kadın, erkek kullanıcı erkek antrenörü görür.
import { store } from './store.js';
import { ANLATIM, fazBul } from './hareketAnlatim.js';
import { YER } from './hareketYer.js';
import { esc, azHareket } from './ui.js';

const cinsKod = () => (store.get().profil?.cinsiyet === 'k' ? 'k' : 'e');
// Telefonda kalıcı saklanır (sw.js MEDYA): klipler ya da görseller değişince bu sayı ve sw.js'teki HAREKET artar.
export const MEDYA_SURUM = 1;
export const klipYolu = (id, uz, c = cinsKod()) => `medya/hareket/${c}-${id}.${uz}?v=${MEDYA_SURUM}`;
const NEFES = { al: 'Nefes al', ver: 'Nefes ver', dogal: 'Doğal nefes' };
// Bir fazın yeri yazısına yetmiyorsa (altı fazlı hareketler) yalnız o anki nefes yazar
const darNefes = (a) => a.fazlar.some((x) => x.nefes && (x.son - x.bas) / a.sure < ({ al: .17, ver: .2, dogal: .26 })[x.nefes]);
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

const sirala = (l) => l.map(([ad], i) => (i ? ad.toLocaleLowerCase('tr') : ad)).join(', ');
// Kas haritası: yan yana ön ve arka beden, altında kasların adı. Aynalı tarafta her beden kendi yerinde aynalanır.
export function harita(id, { buyuk = false } = {}) {
  const k = ANLATIM[id].kas, ana = sirala(k.filter(([, g]) => g)), yar = sirala(k.filter(([, g]) => !g)), yol = klipYolu(`${id}-harita`, 'webp');
  const beden = (ad) => `<div class="an-beden ${ad === 'Ön' ? 'on' : 'arka'}"><span><img src="${yol}" alt="" decoding="async"></span><small>${ad}</small></div>`;
  return `<div class="an-harita${buyuk ? ' buyuk' : ''}" data-harita role="img" aria-label="Çalışan kaslar: ${esc(ana)}${yar ? `. Yardımcı: ${esc(yar)}` : ''}"><div class="an-bedenler">${beden('Ön')}${beden('Arka')}</div>
    ${buyuk ? '' : `<p><b>${esc(ana)}</b>${yar ? `<span>Yardımcı: ${esc(yar.toLocaleLowerCase('tr'))}</span>` : ''}</p>`}</div>`;
}
// Haritanın yeri: antrenörün klip boyunca hiç gelmediği en geniş boşluk (YER), üst köşeden başlayarak. gen, yuk: sahne;
// kartYuk(w): w genişlikteki kartın yüksekliği; kay: görüntünün yana kaydırılması (px, + sağa). Döner: { sag, x, y, w }; x kenardan uzaklık.
export function haritaYeri(anahtar, gen, yuk, kartYuk, { ayna = false, enCok = Math.min(128, gen * .36), enAz = 84, kay = 0 } = {}) {
  const t = YER[anahtar], n = 20, pay = 8, bos = Math.max(0, (gen - yuk) / 2);
  const satir = (sag, i) => { const k = (sag !== ayna ? n : 0) + i; return bos + (sag ? -kay : kay) + (t ? parseInt(t[k], 36) / 35 : .2) * yuk; };
  const sigar = (w, y, h, sag) => {
    let en = Infinity; for (let i = Math.floor(Math.max(0, y - 4) / yuk * n), b = Math.min(n - 1, Math.floor((y + h + 4) / yuk * n)); i <= b; i++) en = Math.min(en, satir(sag, i));
    return en - pay - 4 >= w;
  };
  // Önce köşeler (üst, sonra alt), rahat okunan genişlikte; olmazsa kenar boyunca en geniş yer
  for (const kose of [true, false]) for (let w = enCok; w >= (kose ? Math.min(enCok, Math.max(enAz, 104)) : enAz); w -= 4) {
    const h = kartYuk(w), alt = yuk - pay - h;
    if (alt < pay) continue;
    const yer = kose ? [pay, alt] : Array.from({ length: Math.floor((alt - pay) / (yuk / n / 2)) + 1 }, (_, i) => pay + i * yuk / n / 2);
    for (const y of yer) for (const sag of [true, false]) if (sigar(w, y, h, sag)) return { sag, x: pay, y, w };
  }
  return null;
}
// Kare görüntü hiç kırpılmaz; sahne ondan genişse iki yanda aynı görüntünün bulanık aynası oda gibi sürer.
export const oda = (yol) => `<div class="an-oda" aria-hidden="true">${`<img src="${yol}" alt="" decoding="async">`.repeat(3)}</div>`;
// yan: iki yanlı harekette hangi taraf (görüntünün üstünde yazar)
export function sahne(id, { kucuk = false, ayna = false, yan = '' } = {}) {
  const a = ANLATIM[id], f = a.fazlar[0];
  if (kucuk) return `<div class="an-sahne kucuk"><img src="${klipYolu(`${id}-b`, 'webp')}" alt="" decoding="async"></div>`;
  const az = azHareket(), ilk = klipYolu(az ? `${id}-b` : id, 'webp');
  const klip = az ? '' : `<video muted loop autoplay playsinline disablepictureinpicture disableremoteplayback preload="auto" src="${klipYolu(id, 'webm')}" aria-hidden="true" tabindex="-1"></video>`;
  return `<div class="an-sahne${ayna ? ' ayna' : ''}" data-oynat="${id}">${oda(ilk)}<div class="an-kare"><img src="${ilk}" alt="" decoding="async">${klip}</div>${harita(id)}${yan ? `<p class="an-yan-ad">${esc(yan)}</p>` : ''}</div>
    <div class="an-ipucu" data-ipucu><b data-ip-ad>${esc(f.ad)}</b><span data-ip-metin>${esc(f.metin)}</span></div>
    <div class="an-tempo${darNefes(a) ? ' dar' : ''}" data-tempo aria-hidden="true">${a.fazlar.map((x, i) => `<div class="${i === 0 ? 'suan' : ''}" style="flex:${(x.son - x.bas).toFixed(2)}"><i></i><span>${NEFES[x.nefes] || '&nbsp;'}</span></div>`).join('')}</div>`;
}

// Kartı sahnenin gerçek ölçüsüne göre yerleştirir; ekran dönünce ya da boyu değişince yeniden.
function haritaYerlestir(s, kart, id) {
  const p = kart.querySelector('p'), koy = () => {
    const g = s.clientWidth, y = s.clientHeight; if (!g || !y) return;
    const an = `${cinsKod()}-${id}`, sec = { ayna: s.classList.contains('ayna') };
    // Dik (adlar altta), yatay (adlar yanda; yatarak yapılan hareketlerde üst ya da alt bant boş) ve adsız: bedenleri en büyük
    // gösteren seçilir; ad varken bedenler okunuyorsa adsız denenmez.
    const dene = (yatay, adsiz, o = {}) => {
      kart.classList.toggle('yatay', yatay); p.hidden = adsiz;
      const r = haritaYeri(an, g, y, (w) => { kart.style.width = `${w}px`; return kart.offsetHeight; }, { ...sec, ...o });
      return r && { ...r, kay: o.kay || 0, yatay, adsiz, beden: (r.w - 14) * (yatay ? .5 : 1) };
    };
    const en = { enCok: Math.min(230, g * .6), enAz: 150 }, bos = Math.max(0, (g - y) / 2);
    let l = [dene(false, false), dene(true, false, en)].filter(Boolean);
    // Sığmıyorsa görüntü yandaki boşluğa kayar (oda onunla sürer), o da yetmezse adlar hareketin sayfasında kalır
    if (!l.some((x) => x.beden >= 72)) for (const o of [.5, 1]) { if (l.some((x) => x?.beden >= 72)) break; for (const kay of [-bos * o, bos * o]) l.push(dene(false, false, { kay }), dene(true, false, { ...en, kay })); }
    if (!l.some((x) => x?.beden >= 72)) for (const kay of [0, -bos, bos]) l.push(dene(false, true, { enAz: 70, kay }));
    l = l.filter(Boolean);
    const r = l.sort((a, b) => b.beden - a.beden)[0];
    kart.classList.toggle('yatay', !!r?.yatay); p.hidden = !!r?.adsiz;
    kart.classList.toggle('yok', !r); s.style.setProperty('--kay', `${r?.kay || 0}px`); if (!r) return;
    kart.style.width = `${r.w}px`; kart.style.top = `${r.y}px`; kart.style.left = r.sag ? 'auto' : `${r.x}px`; kart.style.right = r.sag ? `${r.x}px` : 'auto';
    // Taraf yazısı ("1. taraf") karşı köşede; antrenöre denk geliyorsa altta
    const t = s.querySelector('.an-yan-ad'); if (!t) return;
    const w = t.offsetWidth, h = t.offsetHeight;
    const dolu = (yy) => { for (let i = Math.floor(yy / y * 20); i <= Math.min(19, Math.floor((yy + h) / y * 20)); i++) { const k = (!r.sag !== sec.ayna ? 20 : 0) + i; if (Math.max(0, (g - y) / 2) + (r.sag ? r.kay : -r.kay) + parseInt(YER[an]?.[k] ?? '9', 36) / 35 * y < w + 14) return true; } return false; };
    const alt = dolu(8) && !dolu(y - h - 8);
    Object.assign(t.style, { top: alt ? 'auto' : '8px', bottom: alt ? '8px' : 'auto', left: r.sag ? '8px' : 'auto', right: r.sag ? 'auto' : '8px' });
  };
  koy();
  if (typeof ResizeObserver === 'undefined') return () => {};
  const g = new ResizeObserver(koy); g.observe(s); return () => g.disconnect();
}

// Döner: { basaSar(bekle), dur(evet), birak() }. onTur: klip bir turu bitirince (bir tekrar). Klip oynatılamazsa (dosya yok,
// internetsiz ve önbellekte değil, telefon oynatmaya izin vermiyor, takıldı) ya da "Animasyonları azalt" açıkken aynı sürelerle kendi saati işler: sayaç hiç durmaz.
export function sahneBagla(kok, { onTur } = {}) {
  const s = kok.querySelector('[data-oynat]'), v = s?.querySelector('video');
  if (!s) return { basaSar() {}, dur() {}, birak() {} };
  const id = s.dataset.oynat, a = ANLATIM[id], kart = s.querySelector('[data-harita]');
  const tempo = [...kok.querySelectorAll('[data-tempo] > div')], ip = kok.querySelector('[data-ipucu]'), ad = ip.querySelector('[data-ip-ad]'), metin = ip.querySelector('[data-ip-metin]');
  let faz = 0, tur = 0, sonT = 0, saat = !v, saatBas = performance.now(), durdu = false, durT = 0, bitti = false, kasZorla = null, kasSimdi = 0;
  const ayir = haritaYerlestir(s, kart, id);
  const simdi = () => (saat ? (durdu ? durT : ((performance.now() - saatBas) / 1000) % a.sure) : Math.min(v.currentTime, a.sure));
  const goster = (o) => { kasSimdi = +o; kart.style.opacity = kasSimdi.toFixed(3); s.classList.toggle('kasli', kasSimdi > .35); };
  const ciz = (t = simdi()) => {
    if (t < sonT - a.sure * .4) { tur++; onTur?.(); if (bitti) return; }
    sonT = t;
    if (kasZorla === false && tur % (TEMIZ_TEKRAR + KASLI_TEKRAR) === 0) kasZorla = null; // elle gizlendi: sonraki turda yine kendi belirir
    goster(kasZorla ?? (v ? kasOrani(tur, t, a.sure) : 1)); // animasyonsuzda harita hep durur
    const i = fazBul(a, t), f = a.fazlar[i];
    if (i !== faz) {
      faz = i; ad.textContent = f.ad; metin.textContent = f.metin;
      if (!azHareket()) ip.animate?.([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      tempo.forEach((d, k) => d.classList.toggle('suan', k === i));
    }
    tempo.forEach((d, k) => { d.firstElementChild.style.setProperty('--o', k < i ? 1 : k > i ? 0 : ((t - f.bas) / (f.son - f.bas)).toFixed(3)); });
  };
  const kare = () => {
    if (bitti || !s.isConnected) return;
    if (!saat && v.readyState >= 2) s.classList.add('hazir'); // ilk karesi gelene dek durağan görüntü
    ciz(); (!saat && v.requestVideoFrameCallback ? v.requestVideoFrameCallback.bind(v) : requestAnimationFrame)(kare);
  };
  // Klip yerine durağan görüntü ve kendi saati; harita ve sayaç aynen sürer
  const saateGec = () => {
    if (saat || bitti) return;
    saat = true; durT = sonT; saatBas = performance.now() - sonT * 1000; clearInterval(bekci); v.pause(); s.classList.remove('hazir');
    if (v.requestVideoFrameCallback) requestAnimationFrame(kare);
  };
  const oynat = () => v?.play?.().catch((e) => { if (e.name !== 'AbortError') saateGec(); });
  v?.addEventListener('error', saateGec);
  // Bekçi: oynaması gereken klip ilerlemiyorsa önce yeniden dener, 4 sn sonra kendi saatine geçer
  let sonV = -1, takili = 0;
  const bekci = v && setInterval(() => {
    if (bitti || !s.isConnected) return clearInterval(bekci);
    if (durdu || document.hidden || v.currentTime !== sonV) { sonV = v.currentTime; takili = 0; return; }
    takili++; if (takili === 3) oynat(); else if (takili >= 8) saateGec();
  }, 500);
  if (v?.requestVideoFrameCallback) v.requestVideoFrameCallback(kare); else requestAnimationFrame(kare);
  s.kareCiz = (n, t) => { tur = n; sonT = t; s.classList.add('hazir'); ciz(t); }; // çekim aracı için
  oynat();
  // Dokununca harita hemen görünür / gizlenir (sayacı etkilemez)
  s.addEventListener('click', () => { kasZorla = !(kasSimdi > .5); goster(kasZorla); });
  return {
    basaSar(bekle = false) { tur = 0; sonT = 0; durdu = bekle; durT = 0; saatBas = performance.now(); if (v && !saat) { v.currentTime = 0; bekle ? v.pause() : oynat(); } },
    dur(evet) { durT = simdi(); durdu = evet; if (!evet) saatBas = performance.now() - durT * 1000; if (v && !saat) evet ? v.pause() : oynat(); },
    birak() { bitti = true; ayir(); clearInterval(bekci); v?.pause(); },
  };
}
