// Sayı seçici cetvel (Prompt R §1 "Sayı seçici"): klavye yerine kaydırmalı cetvel.
// yatay: kilo (0,1 adım); dikey: boy (1 cm); cark: yaş (büyük satırlar). Ortada vurgu imleci, kenarlar maskeyle silinir,
// her tam birimde hafif titreşim; altında "elle yaz" bağlantısı gizli girdiyi açar (ekran okuyucu da onu kullanır).
// Değer ↔ kaydırma dönüşümleri saf işlevlerdir (tests/cetvel.test.mjs).

export const ARALIK = { yatay: 9, dikey: 10, cark: 52 }; // px: bir adımın cetvel üzerindeki uzunluğu

export const kayma = ({ min, adim }, deger, px) => Math.round(((deger - min) / adim) * px);
export function degerden({ min, max, adim }, kaymaPx, px) {
  const n = Math.round(kaymaPx / px);
  const v = min + n * adim;
  const sinirli = Math.max(min, Math.min(max, v));
  const k = adim < 1 ? Math.round(1 / adim) : 1; // 5 g gibi tam adımlarda bölen 1 (0 olursa NaN)
  return Math.round(sinirli * k) / k; // kayan nokta tortusu olmasın (120.10000000000001 değil 120.1)
}
const yuvarla = (v, adim) => (adim < 1 ? Math.round(v * 10) / 10 : Math.round(v));
const yaz = (v, adim) => (adim < 1 ? v.toFixed(1).replace('.', ',') : String(Math.round(v)));
const oku = (s) => parseFloat(String(s).replace(',', '.'));

// HTML: id, birim, min, max, adim, deger, yon ('yatay' | 'dikey' | 'cark'), etiket (ekran okuyucu)
// hayalet: geçen değer (ince çizgi ve küçük yazı, ör. "geçen sefer 121,5"); yalnızca yatay cetvelde.
export function cetvel({ id, birim, min, max, adim = 1, deger, yon = 'yatay', etiket = '', hayalet = null, hayaletYazi = '' }) {
  const px = ARALIK[yon];
  const n = Math.round((max - min) / adim);
  const v = Math.max(min, Math.min(max, deger ?? min));
  let isaretler = '';
  if (yon === 'cark') {
    for (let i = 0; i <= n; i++) isaretler += `<span class="ct-satir" style="top:${i * px}px">${yaz(min + i * adim, adim)}</span>`;
  } else {
    // Uzun çizgi ve rakam: 0,1 adımda her tam birimde, 0,5 adımda her 5 birimde, 1 adımda her 10 adımda. Rakamların arası
    // böylece hep 90 px kalır (0,5 adımda her tam birim yalnız 18 px'ti, üç haneli rakamlar üst üste biniyordu).
    const buyukAdim = adim < 1 ? Math.round(adim * 100) : 10;
    for (let i = 0; i <= n; i++) {
      // 0,1 adımda uzun çizgi gerçek tam sayıda (alt sınır 60,6 iken "61" yazısı 60,6'nın üstünde duruyordu)
      const sira = adim < 1 ? Math.round((min + i * adim) * 10) : i;
      const uzun = sira % buyukAdim === 0, orta = !uzun && sira % (adim === 0.5 ? 10 : buyukAdim / 2) === 0; // 0,5 adımda orta çizgi tam santimetre
      const konum = yon === 'yatay' ? `left:${i * px}px` : `top:${i * px}px`;
      isaretler += `<i class="ct-cizgi${uzun ? ' uzun' : orta ? ' orta' : ''}" style="${konum}"></i>`;
      if (uzun) isaretler += `<span class="ct-rakam" style="${konum}">${Math.round(min + i * adim)}</span>`; // tam birim: 119, 120
    }
  }
  const boy = n * px;
  if (hayalet != null && yon === 'yatay' && hayalet >= min && hayalet <= max) {
    isaretler += `<i class="ct-hayalet" style="left:${kayma({ min, adim }, hayalet, px)}px"><span>${hayaletYazi || yaz(hayalet, adim)}</span></i>`;
  }
  return `<div class="cetvel ct-${yon}" data-cetvel="${id}" data-min="${min}" data-max="${max}" data-adim="${adim}" data-yon="${yon}">
    <div class="ct-deger" aria-hidden="true" data-ct-elle-ac><b data-ct-deger>${yaz(v, adim)}</b><small>${birim}</small></div>
    <div class="ct-sar"><div class="ct-pencere" tabindex="-1" aria-hidden="true"><div class="ct-serit" style="${yon === 'yatay' ? `width:${boy}px` : `height:${boy}px`}">${isaretler}</div></div><span class="ct-imlec" aria-hidden="true"></span></div>
    <button type="button" class="ct-elle metin-dugme" data-ct-elle>Elle yaz</button>
    <div class="ct-girdi" hidden><input id="${id}" class="girdi" inputmode="decimal" value="${yaz(v, adim)}" aria-label="${etiket || birim}"><span>${birim}</span></div>
  </div>`;
}

// Bağla: kaydırınca değer güncellenir (onDegis), durunca en yakın adıma oturur; girdi yazınca cetvel oraya kayar.
export function cetvelBagla(kok, onDegis = () => {}) {
  for (const c of kok.querySelectorAll('[data-cetvel]')) {
    const ayar = { min: +c.dataset.min, max: +c.dataset.max, adim: +c.dataset.adim };
    const yon = c.dataset.yon;
    const px = ARALIK[yon];
    const pen = c.querySelector('.ct-pencere');
    const girdi = c.querySelector('input');
    const goster = c.querySelector('[data-ct-deger]');
    const yatay = yon === 'yatay';
    const yaz_ = (n) => (yatay ? (pen.scrollLeft = n) : (pen.scrollTop = n));
    const oku_ = () => (yatay ? pen.scrollLeft : pen.scrollTop);
    let deger = yuvarla(oku(girdi.value), ayar.adim);
    let sonTam = Math.floor(deger);
    const kur = (v, kaydir = true) => {
      deger = yuvarla(v, ayar.adim);
      goster.textContent = yaz(deger, ayar.adim);
      if (document.activeElement !== girdi) girdi.value = yaz(deger, ayar.adim);
      if (kaydir) yaz_(kayma(ayar, deger, px));
      onDegis(c.dataset.cetvel, deger);
    };
    // Başlangıç konumu (yerleşim bitince)
    requestAnimationFrame(() => yaz_(kayma(ayar, deger, px)));
    let zaman = null;
    pen.addEventListener('scroll', () => {
      const v = degerden(ayar, oku_(), px);
      if (v !== deger) {
        kur(v, false);
        if (Math.floor(v) !== sonTam) { sonTam = Math.floor(v); try { navigator.vibrate?.(4); } catch { /* yok */ } }
      }
      clearTimeout(zaman);
      zaman = setTimeout(() => { const hedef = kayma(ayar, deger, px); if (Math.abs(oku_() - hedef) > 0.5) pen.scrollTo({ [yatay ? 'left' : 'top']: hedef, behavior: 'smooth' }); }, 140);
    }, { passive: true });
    girdi.addEventListener('input', () => {
      const v = oku(girdi.value);
      if (v >= ayar.min && v <= ayar.max) kur(v);
    });
    const elleAc = () => {
      const kutu = c.querySelector('.ct-girdi');
      kutu.hidden = !kutu.hidden;
      if (!kutu.hidden) { girdi.focus(); girdi.select?.(); }
    };
    c.querySelector('[data-ct-elle]').addEventListener('click', elleAc);
    c.querySelector('[data-ct-elle-ac]').addEventListener('click', elleAc); // sayıya dokununca da klavye açılır
    c.cetvelKur = (v) => kur(Math.max(ayar.min, Math.min(ayar.max, v))); // dışarıdan değer verme (ör. ikinci ölçüm)
    // Klavye: ok tuşlarıyla bir adım (erişilebilirlik)
    pen.tabIndex = 0;
    pen.setAttribute('role', 'slider');
    pen.setAttribute('aria-hidden', 'false');
    pen.setAttribute('aria-label', girdi.getAttribute('aria-label'));
    pen.setAttribute('aria-valuemin', ayar.min); pen.setAttribute('aria-valuemax', ayar.max);
    const aria = () => { pen.setAttribute('aria-valuenow', deger); pen.setAttribute('aria-valuetext', `${yaz(deger, ayar.adim)} ${c.querySelector('.ct-deger small').textContent}`); };
    aria();
    pen.addEventListener('keydown', (e) => {
      const yon_ = { ArrowRight: 1, ArrowUp: yatay ? 1 : -1, ArrowLeft: -1, ArrowDown: yatay ? -1 : 1 }[e.key];
      if (!yon_) return;
      e.preventDefault();
      kur(Math.max(ayar.min, Math.min(ayar.max, deger + yon_ * ayar.adim)));
      aria();
    });
    pen.addEventListener('scroll', aria, { passive: true });
  }
}
