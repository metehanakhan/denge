// Anlatım kartları (Prompt A → A2): ekranın ortasında küçük kart pencere, arkası mevcut ekran (bulanık + koyu perde).
// İçeride kaydırmalı kartlar: sağ %65'e dokun → ileri, sol %35 → geri; yatay kaydırma (50 px); ←/→/Esc; Android geri
// tuşu ve pencere dışına dokunmak kapatır. 6 sn'de kendiliğinden ilerler, basılı tutunca durur.
// İki tür konu:
//  - bilgi (varsayılan): son karttan 4 sn sonra kendiliğinden kapanır; son kartta uygulama içi eylem varsa kapanmaz.
//  - rehber (kurulum / izin): son kartta [Sonra] [Asıl eylem]; asıl eylem ilgili Android ayarına ya da uygulamaya
//    götürür (js/yonlendir.js), kendiliğinden kapanmaz. Ara kartlarda da eylem olabilir ("Play Store'da aç").
// Animasyonları azalt açıksa geçiş animasyonu, otomatik ilerleme ve otomatik kapanma yok.
// Okunan konular s.okunanHikayeler'e (konu → ilk okunduğu gün) yazılır.
import { simgeKutusu } from './simgeler.js';
import { store, anahtar } from './store.js';
import { esc, ikon, katmanEkle, azHareket } from './ui.js';

const SURE = 6000;
const KAPANMA = 4000;
let acik = null;

export const okundu = (id, s = store.get()) => !!s.okunanHikayeler?.[id];
// Sıra 10 (Denetim 8 Paket 1 teftişi, P2): sayı ile ölçü birimi bölünmez boşlukla bağlanır; "kcal." satırda tek kalmaz
// (yoğunluk 2. kart "20 ve 60 kcal.", yolculuk 2. kart "≈ 2.345 kcal."). Bütün kartların başlık, metin ve küçük notunda.
const BIRIM_BAG = /(\d)[ \t]+(kcal|kg|g|cm|mg|ml|L)(?=[\s.,;:!?)’”]|$)/g;
export const birimBagla = (m) => String(m ?? '').replace(BIRIM_BAG, '$1 $2');
// Açık hikâyenin denetimi (tools/hikaye-tasma.mjs; başka modülün açtığı hikâyeler için)
export const acikHikaye = () => acik;

/**
 * @param {{ id?: string, konu: string, tur?: 'bilgi'|'rehber',
 *   kartlar: { gorsel: string, baslik: string, metin: string, kucuk?: string,
 *     eylem?: { ad: string, calistir?: Function, yonlendir?: string, kalsin?: boolean } }[],
 *   baslangic?: number, onBitir?: Function, onKapat?: Function }} o
 */
export function hikayeAc({ id = null, konu, tur = 'bilgi', kartlar, baslangic = 0, onBitir, onKapat }) {
  if (!kartlar?.length) return null;
  acik?.kapat(false);
  const oncekiOdak = document.activeElement;
  const hareketsiz = azHareket();
  const rehber = tur === 'rehber';
  const kok = document.createElement('div');
  kok.className = `hikaye${hareketsiz ? ' hareketsiz' : ''}${rehber ? ' rehber' : ''}`;
  const son = kartlar.length - 1;
  const eylemHtml = (k, n) => {
    if (!k.eylem) return '';
    if (rehber && n === son) return `<div class="hk-ikili"><button class="dugme hayalet" data-hk-sonra>Sonra</button><button class="dugme hk-eylem" data-hk-eylem="${n}">${esc(k.eylem.ad)}</button></div>`;
    return `<button class="dugme tam hk-eylem${k.eylem.yonlendir ? ' ikincil-d' : ''}" data-hk-eylem="${n}">${k.eylem.yonlendir ? ikon('sag', 'k') + ' ' : ''}${esc(k.eylem.ad)}</button>`;
  };
  kok.innerHTML = `
    <section class="hk-pencere" role="dialog" aria-modal="true" aria-label="${esc(konu)}">
      <div class="hk-serit" aria-hidden="true">${kartlar.map(() => '<span><b></b></span>').join('')}</div>
      <div class="hk-ust"><span class="hk-logo" aria-hidden="true">${simgeKutusu(rehber ? 'yardim' : 'kartlar', 28)}</span><span>${esc(konu)}</span></div>
      <button class="hk-kapat" data-hk-kapat aria-label="Kapat">${ikon('kapat')}</button>
      <div class="hk-sahne">${kartlar.map((k, n) => `
        <article class="hk-kart" aria-hidden="${n !== baslangic}">
          <div class="hk-gorsel">${k.gorsel || ''}</div>
          <div class="hk-metin"><h2>${esc(birimBagla(k.baslik))}</h2>${k.seviye ? `<span class="hk-seviye kk-${k.seviye}">${esc(k.ust || '')}</span>` : ''}<p>${esc(birimBagla(k.metin))}</p>${k.kucuk ? `<p class="hk-kucuk">${esc(birimBagla(k.kucuk))}</p>` : ''}${eylemHtml(k, n)}</div>
        </article>`).join('')}</div>
      <div class="hk-dokun sol" aria-hidden="true"></div><div class="hk-dokun sag" aria-hidden="true"></div>
      <div class="hk-erisim"><button class="sr-only" data-hk-geri>Önceki kart</button><button class="sr-only" data-hk-ileri>Sonraki kart</button></div>
      <p class="sr-only" aria-live="polite" data-hk-duyuru></p>
    </section>`;
  document.body.appendChild(kok);
  document.body.classList.add('kilitli');
  const pencere = kok.querySelector('.hk-pencere');
  // Metin alanı: konunun en uzun kartı kadar (Denetim 8 A1). Bütün kartlar aynı pencerede, sahne ve başlık kaymaz;
  // kısa konularda boşluk kalmaz. Sahne kalan yeri kaplar (css --hk-gorsel). Yazı tipi yüklenince ve genişlik değişince
  // yeniden ölçülür.
  const metinOlc = () => {
    let en = 0;
    for (const m of pencere.querySelectorAll('.hk-metin')) {
      let h = 0;
      for (const c of m.children) {
        const cs = getComputedStyle(c);
        h += c.getBoundingClientRect().height + parseFloat(cs.marginBottom) + (c.matches('.hk-eylem, .hk-ikili') ? 0 : parseFloat(cs.marginTop));
      }
      en = Math.max(en, h);
    }
    pencere.style.setProperty('--hk-metin', `${Math.ceil(en) + 40}px`); // 38 px: metin alanının iç boşluğu
  };
  metinOlc();
  document.fonts?.ready?.then(() => { if (!kapandi) metinOlc(); });
  let sonEn = innerWidth;
  const boyut = () => { if (innerWidth !== sonEn) { sonEn = innerWidth; metinOlc(); } };
  addEventListener('resize', boyut);
  const sayfalar = [...kok.querySelectorAll('.hk-kart')];
  const seritler = [...kok.querySelectorAll('.hk-serit span')];
  const duyuru = kok.querySelector('[data-hk-duyuru]');
  let i = -1, zaman = null, kalan = SURE, basla = 0, durdu = false, kapandi = false;

  // Son kartta: bilgi konusu (eylemsiz) 4 sn sonra kapanır; eylemli kart ve rehber beklenir
  const sondaBekle = () => i === son && (rehber || !!kartlar[son].eylem);
  const zamanla = () => {
    clearTimeout(zaman);
    if (hareketsiz || sondaBekle()) return;
    basla = performance.now();
    zaman = setTimeout(() => (i === son ? kapat() : goster(i + 1)), kalan);
  };
  const duraklat = () => {
    if (durdu || hareketsiz) return;
    durdu = true;
    clearTimeout(zaman);
    kalan = Math.max(300, kalan - (performance.now() - basla));
    kok.classList.add('durdu');
  };
  const surdur = () => {
    if (!durdu) return;
    durdu = false;
    kok.classList.remove('durdu');
    zamanla();
  };

  function goster(n) {
    n = Math.max(0, Math.min(son, n));
    if (n === i) return;
    i = n;
    sayfalar.forEach((el, j) => {
      el.classList.toggle('once', j < n);
      el.classList.toggle('sonra', j > n);
      el.setAttribute('aria-hidden', String(j !== n));
      if (j === n) for (const x of el.querySelectorAll('.hk-belir, .hk-dol')) { x.style.animation = 'none'; void x.getBoundingClientRect(); x.style.animation = ''; }
    });
    const sonSure = n === son && !sondaBekle() && !hareketsiz;
    seritler.forEach((sp, j) => { sp.className = j < n ? 'bitti' : j === n ? (hareketsiz || sondaBekle() ? 'bitti' : sonSure ? 'simdi son' : 'simdi') : ''; });
    duyuru.textContent = `Kart ${n + 1} / ${kartlar.length}: ${kartlar[n].baslik}`;
    kalan = n === son ? KAPANMA : SURE;
    durdu = false;
    kok.classList.remove('durdu');
    if (n === son && id) store.sessiz((s) => { s.okunanHikayeler ??= {}; s.okunanHikayeler[id] ??= anahtar(); });
    if (n === son) onBitir?.();
    zamanla();
  }

  const katman = katmanEkle(() => kapat(true));
  function kapat(gecmistenMi = false) {
    if (kapandi) return;
    kapandi = true;
    clearTimeout(zaman);
    document.removeEventListener('keydown', tus, true);
    removeEventListener('resize', boyut);
    katman(gecmistenMi === true);
    kok.classList.add('kapaniyor');
    if (!document.querySelector('.sayfa-arka')) document.body.classList.remove('kilitli');
    setTimeout(() => kok.remove(), hareketsiz ? 0 : 220);
    acik = null;
    oncekiOdak?.focus?.({ preventScroll: true });
    onKapat?.();
  }

  // Dokunma (yalnızca pencere içinde): basılı tut → dur; kısa dokunuş → sol/sağ bölge; yatay kaydırma → ileri/geri
  let x0 = null, y0 = null, t0 = 0;
  pencere.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    x0 = e.clientX; y0 = e.clientY; t0 = performance.now();
    duraklat();
  });
  pencere.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0, uzun = performance.now() - t0 > 350;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { goster(i + (dx < 0 ? 1 : -1)); return; }
    if (!uzun && Math.abs(dx) < 10 && Math.abs(dy) < 10 && e.target.closest('.hk-dokun, .hk-gorsel, .hk-metin h2, .hk-metin p')) {
      const r = pencere.getBoundingClientRect();
      goster(i + (e.clientX - r.left > r.width * 0.35 ? 1 : -1));
      return;
    }
    surdur();
  });
  pencere.addEventListener('pointercancel', () => { x0 = null; surdur(); });
  kok.addEventListener('click', async (e) => {
    if (e.target === kok) { kapat(); return; } // pencere dışı (perde)
    if (e.target.closest('[data-hk-kapat], [data-hk-sonra]')) { kapat(); return; }
    const ey = e.target.closest('[data-hk-eylem]');
    if (ey) {
      const n = +ey.dataset.hkEylem, k = kartlar[n].eylem;
      if (k.yonlendir) {
        const { yonlendir } = await import('./yonlendir.js');
        // Ara karttaki yönlendirme (ör. Play Store) pencereyi açık bırakır: kullanıcı dönünce kaldığı karttan sürer
        const sonKart = n === son;
        if (sonKart && !k.kalsin) kapat();
        else duraklat();
        await yonlendir(k.yonlendir, { konu: id });
        return;
      }
      kapat();
      setTimeout(() => k.calistir?.(), hareketsiz ? 0 : 240);
      return;
    }
    if (e.target.closest('.sr-only[data-hk-ileri]')) goster(i + 1);
    else if (e.target.closest('.sr-only[data-hk-geri]')) goster(i - 1);
  });
  function tus(e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); goster(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goster(i - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); kapat(); }
  }
  document.addEventListener('keydown', tus, true);

  requestAnimationFrame(() => kok.classList.add('acik'));
  goster(baslangic);
  kok.querySelector('[data-hk-kapat]').focus({ preventScroll: true });
  acik = { kapat, goster: (n) => goster(n), simdi: () => i, kok };
  return acik;
}

// Kayıtlı konuyu id ile aç (içerik js/hikayeler.js'te, tembel)
// secenek: baglam (kurulumdaki gibi henüz kaydedilmemiş plan), eylemsiz (son kartta düğme olmasın),
// sonEylem (son kartta düğme yoksa bu eklenir, ör. görevin "Hadi başla"sı), onBitir, onKapat
// ilkNot (Sıra 9 / P1-1): ilk kartın altına küçük satır (ör. görevin "Nasıl?" katmanında günün amacı)
export async function hikayeAcId(id, { baglam, eylemsiz, sonEylem, ilkNot, ...secenek } = {}) {
  // Saat bağlama artık kart değil, adım adım ekran (js/saatEkran.js); eski düğmeler aynı kimlikle oraya gider
  if (id === 'rehber-saat') { (await import('./saatEkran.js')).saatBaglaAc(); return null; }
  const { konuBul } = await import('./hikayeler.js');
  const k = konuBul(id, { ...(baglam || {}), eylemsiz });
  if (!k) return null;
  let kartlar = eylemsiz ? k.kartlar.map(({ eylem, ...x }) => x) : k.kartlar;
  if (sonEylem && !kartlar.at(-1).eylem) kartlar = [...kartlar.slice(0, -1), { ...kartlar.at(-1), eylem: sonEylem }];
  if (ilkNot) kartlar = [{ ...kartlar[0], kucuk: kartlar[0].kucuk ? `${ilkNot} ${kartlar[0].kucuk}` : ilkNot }, ...kartlar.slice(1)];
  return hikayeAc({ id, konu: k.ad, tur: k.tur === 'rehber' ? 'rehber' : 'bilgi', kartlar, ...secenek });
}

// Ekranlarda "Neden?" / "Nasıl?" / (?) düğmesi: data-hikaye="konu-id"; data-hikaye-kart="n" verilirse n. karttan açılır
document.addEventListener('click', (e) => {
  const d = e.target.closest('[data-hikaye]');
  if (!d) return;
  e.preventDefault();
  const n = Number(d.dataset.hikayeKart) || 0;
  hikayeAcId(d.dataset.hikaye, n > 1 ? { baslangic: n - 1 } : {});
});
