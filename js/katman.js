// Tam ekran katman (Türkiye turu, bahçe, özet): başlık, geri tuşu, odak tuzağı, Esc; ve ekranın kendi stil dosyasını tembel yükleme.
import { esc, ikon, katmanEkle, azHareket } from './ui.js';

const stiller = {};
export const stilEkle = (ad) => (stiller[ad] ??= new Promise((ok) => {
  const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `css/${ad}.css` });
  l.onload = l.onerror = () => ok(); document.head.append(l); setTimeout(ok, 2500);
}));

// ---------- Tam ekran katman: geri tuşu, odak, Esc. sonme: kapanma süresi; sakin: alttaki katman bu kadar ms sonra (açılış ve kapanış hareketi bitince) devre dışı kalır ya da geri gelir, hareket takılmasın
const acikKatlar = [];
export function kat({ ad, sinif = '', ic, sag = '', onKapat, baslik = ad, sonme = 230, sakin = 0 }) {
  const once = document.activeElement, el = document.createElement('section');
  el.className = `tt-kat ${sinif}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', ad);
  el.innerHTML = `<header class="tt-bas"><button type="button" class="tt-dg" data-tt-geri aria-label="Geri">${ikon('sol')}</button><h2>${esc(baslik)}</h2>${sag || '<span></span>'}</header>${ic}`;
  const ustteki = acikKatlar.at(-1);
  let sakinle = 0;
  if (sakin) sakinle = setTimeout(() => { if (!bitti) ustteki?.el.setAttribute('inert', ''); }, sakin); else ustteki?.el.setAttribute('inert', '');
  document.body.append(el); document.body.classList.add('kilitli');
  let bitti = false;
  const birak = katmanEkle((t) => kapat(t === true));
  function kapat(gecmisten = false) {
    if (bitti) return; bitti = true;
    birak(gecmisten === true); document.removeEventListener('keydown', tus, true);
    acikKatlar.splice(acikKatlar.indexOf(kayit), 1);
    el.classList.add('kapaniyor'); setTimeout(() => el.remove(), azHareket() ? 0 : sonme);
    clearTimeout(sakinle); if (sakin) setTimeout(() => { if (acikKatlar.at(-1) === ustteki) ustteki?.el.removeAttribute('inert'); }, sonme + 40); else ustteki?.el.removeAttribute('inert');
    if (!acikKatlar.length && !document.querySelector('.sayfa-arka')) document.body.classList.remove('kilitli');
    onKapat?.(); once?.focus?.({ preventScroll: true });
  }
  const tus = (e) => {
    if (acikKatlar.at(-1) !== kayit || document.querySelector('.sayfa-arka.acik .onay-sayfa')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); }
    if (e.key === 'Tab') { const l = [...el.querySelectorAll('button:not(:disabled), [tabindex="0"]')].filter((x) => x.offsetParent); if (!l.length) return; const i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l.at(e.shiftKey ? -1 : 0).focus(); } }
  };
  document.addEventListener('keydown', tus, true);
  const kayit = { el, kapat }; acikKatlar.push(kayit);
  el.querySelector('[data-tt-geri]').addEventListener('click', () => kapat());
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('acik')));
  el.querySelector('[data-tt-geri]').focus({ preventScroll: true });
  return { el, kapat };
}
export const ustteMi = (k) => acikKatlar.at(-1)?.el === k.el;
