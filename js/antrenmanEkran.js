// Antrenman oturumu: tek elle kullanılabilir büyük düğmeler, geri sayım, set/tekrar kaydı, dinlenme sayacı.
// Ekran açık kalsın diye Wake Lock API (varsa) kullanılır.
import { store, anahtar } from './store.js';
import { HAREKETLER_K, DINLENME, haftaPlani, antrenmanHaftasi, antrenmanKaydet, haftaninAntrenmani, simdiBaslat } from './antrenman.js';
import { sayfaAc, ikon, esc, bildir, titret } from './ui.js';
import { kocKarti } from './kocKarti.js';
import { ANLATIM, anlatimVar } from './hareketAnlatim.js';
import { sahne, sahneBagla, klipYolu } from './hareketOynat.js';

// Ö TUR 1: hareket görselleri gerçekçi 3B manken çekimleri (tools/manken/hareket.py; Ölçüm'deki mankenle aynı kil ten
// ve ışık). Kullanıcı (7 Aralık): iki poz üst üste soldurulunca "iç içe geçmiş" görünüyordu; artık a'dan b'ye 7 karelik
// film şeridi (img/hareket/<cins>-<id>.webp) CSS steps ile oynar: başta ve sonda bekler, ileri-geri gider.
// İlk kare (hr-a) boyutu verir; şerit üstünde. Animasyonları azalt açıkken şerit yok, başlangıç ve bitiş yan yana.
// Çalışan kas mercan. Kadın kullanıcıda kadın manken.
const cinsKod = () => (store.get().profil?.cinsiyet === 'k' ? 'k' : 'e');
export const hareketYolu = (id, poz, c = cinsKod()) => `img/hareket/${c}-${id}${poz ? `-${poz}` : ''}.webp`;
export function cizim(id, cls = '', { tembel = true } = {}) {
  const yukle = tembel ? ' loading="lazy"' : '';
  return `<figure class="hr-foto ${cls}" data-hareket="${id}">
    <img class="hr-a" src="${hareketYolu(id, 'a')}" alt="" decoding="async"${yukle}>
    <span class="hr-film" style="background-image:url('${hareketYolu(id)}')" aria-hidden="true"></span>
    <img class="hr-b" src="${hareketYolu(id, 'b')}" alt="" decoding="async"${yukle}>
  </figure>`;
}

const AGRI_YER = { diz: 'Dizinde', bel: 'Belinde', omuz: 'Omzunda' };
function agriMetni(h) {
  return Object.entries(h.agri || {}).map(([yer, m]) => `<p><b>${AGRI_YER[yer]} ağrı varsa:</b> ${esc(m.replace(/^(Dizinde|Belinde|Omzunda) ağrı varsa /, ''))}</p>`).join('');
}
const miktar = (h) => (h.tur === 'sure' ? `${h.hedef} saniye` : `${h.hedef} tekrar${h.ciftTaraf ? ', her taraf' : ''}`);

// Ö TUR 1 (kullanıcı: "açılır kartlar, bilgiler, anlatılar"): üstte haftanın özeti, altında her hareket açılır kart.
// Kapalıyken küçük görsel, ad, tekrar ve kas; açılınca canlı görsel, 3 adım ve ağrı alternatifi (yumuşak kutu).
// İlk kart açık gelir; aynı anda tek kart açık kalır (uzun sayfa olmasın).
export function hareketKartlariAc(hafta = 1) {
  const p = haftaPlani(hafta);
  const { sayfa } = sayfaAc({
    baslik: `${hafta}. hafta hareketleri`,
    sinif: 'tam-boy hareketler-sayfa',
    icerik: `<div class="hr-hafta">
        <div><b>${p.gun}</b><span>gün / hafta</span></div><div><b>${p.set}</b><span>set</span></div><div><b>${p.hareketler.length}</b><span>hareket</span></div><div><b>~20</b><span>dakika</span></div>
      </div>
      <p class="ikincil kucuk hr-ekipman">Ekipman gerekmez: sandalye, duvar, basamak ve su şişeli bir çanta yeter. Setler arası 45 sn dinlen.</p>
      <div class="hr-liste">${p.hareketler.map((h, i) => `
        <details class="hr-kart" data-hareket-karti${i === 0 ? ' open' : ''}>
          <summary><img class="hr-kucuk" src="${anlatimVar(h.id) ? klipYolu(`${h.id}-b`, 'webp') : hareketYolu(h.id, 'b')}" alt="" decoding="async" loading="lazy"><span class="esnek"><b>${esc(h.ad)}</b><span>${miktar(h)} · ${esc(h.kas)}</span></span>${ikon('sag', 'k hr-ok')}</summary>
          <div class="hr-ic">
            ${cizim(h.id, 'hr-buyuk')}
            <p class="bolum-baslik">Nasıl yapılır?</p>
            <ol class="teknik">${h.teknik.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
            <div class="hr-agri">${ikon('bilgi', 'k')}<div class="agri">${agriMetni(h)}</div></div>
          </div>
        </details>`).join('')}</div>`,
  });
  sayfa.addEventListener('toggle', (e) => {
    if (!e.target.matches?.('details.hr-kart') || !e.target.open) return;
    for (const d of sayfa.querySelectorAll('details.hr-kart[open]')) if (d !== e.target) d.open = false;
  }, true);
}

// Bir hareketin sayfası: büyük görüntü, tempo, adımlar, çalışan kas, sık hata ve ağrı seçeneği.
export const hareketOzu = (h) => {
  const a = ANLATIM[h.id];
  return `<section class="an-bolum"><h4>Adım adım</h4><ol class="an-adimlar">${h.teknik.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></section>
    <section class="an-bolum"><h4>Çalışan kaslar</h4><div class="an-kaslar">${a.kas.map(([ad, g]) => `<div><span>${esc(ad)}</span><i style="--g:${g}"></i></div>`).join('')}</div></section>
    <section class="an-bolum"><h4>Sık yapılan hatalar</h4>${a.hatalar.map(([y, d]) => `<div class="an-hata"><p>${ikon('kapat', 'k')}${esc(y)}</p><p>${ikon('tamam', 'k')}${esc(d)}</p></div>`).join('')}</section>
    <section class="an-bolum"><h4>Ağrın olursa</h4><div class="agri">${agriMetni(h)}</div></section>`;
};
export function hareketDetayAc(h) {
  const { sayfa } = sayfaAc({ baslik: h.ad, sinif: 'tam-boy an-detay', icerik: `${sahne(h.id)}${hareketOzu(h)}` });
  sahneBagla(sayfa);
}

// Oturumu başlat. a: tarih (bugün).
// Sıra 9 / P1-10: başlamadan önce sağlık kapısı. Kalp hastalığında bir kez "Doktorumdan onay aldım" (profil.kalpOnay);
// şeker ilacında her antrenmandan önce şeker notu (ADA 2024 §5: egzersiz öncesi < 90 mg/dL ise 15–30 g karbonhidrat).
export function antrenmanKapisi(p = store.get().profil) {
  const sg = p?.saglik || {};
  return { kalp: !!sg.kalp && !p.kalpOnay, seker: !!sg.insulin };
}
export function antrenmanAc(a = anahtar()) {
  const k = antrenmanKapisi();
  if (!k.kalp && !k.seker) return antrenmanBaslat(a);
  const notlar = [
    k.kalp ? kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Önce doktorunun onayı', metin: 'Kalp hastalığında egzersize başlamadan önce doktorunun onayını al. Göğüs ağrısı, nefes darlığı ya da baş dönmesi olursa hemen dur.' }) : '',
    k.seker ? kocKarti({ seviye: 'saglik', simge: 'sekerIlac', baslik: 'Önce şekerini ölç', metin: '90 mg/dL’nin altındaysa başlamadan bir meyve ya da bir dilim ekmek ye.', not: 'Titreme, terleme ya da baş dönmesi olursa dur ve şekerini ölç.' }) : '',
  ].join('');
  const { sayfa, kapat } = sayfaAc({ baslik: 'Başlamadan önce', icerik: `<div class="yigin" style="gap:var(--b-3)">${notlar}</div>
    <div class="ikili-eylem" style="margin-top:var(--b-4)"><button class="dugme hayalet" data-kapat>Şimdilik değil</button>
      <button class="dugme" data-kapi-gec>${k.kalp ? 'Doktorumdan onay aldım' : 'Şekerimi ölçtüm'}</button></div>` });
  sayfa.querySelector('[data-kapi-gec]')?.addEventListener('click', () => {
    if (k.kalp) store.guncelle((s) => { s.profil.kalpOnay = anahtar(); });
    kapat();
    setTimeout(() => antrenmanBaslat(a), 260);
  });
}
function antrenmanBaslat(a = anahtar()) {
  let hafta = antrenmanHaftasi(a);
  if (!hafta) { simdiBaslat(); hafta = 1; }
  const plan = haftaPlani(hafta);
  const adimlar = plan.hareketler.flatMap((h) => Array.from({ length: plan.set }, (_, i) => ({ h, set: i + 1 })));
  const sonuc = Object.fromEntries(plan.hareketler.map((h) => [h.id, []]));
  let i = 0;
  let durum = 'hareket'; // hareket | geri | dinlen | bitti
  let sayac = 0;
  let zaman = null;
  let kilit = null;
  const baslangic = Date.now();
  let tekrar = adimlar[0].h.hedef;

  const kilitAl = async () => { try { kilit = await navigator.wakeLock?.request('screen'); } catch {} };
  const gorunur = () => { if (document.visibilityState === 'visible' && durum !== 'bitti') kilitAl(); };
  kilitAl();
  document.addEventListener('visibilitychange', gorunur);

  const { sayfa, kapat } = sayfaAc({
    baslik: `Ev antrenmanı, ${hafta}. hafta`,
    sinif: 'tam-boy antrenman-sayfa',
    icerik: '<div class="antrenman" data-a></div>',
    onKapat: () => { clearInterval(zaman); document.removeEventListener('visibilitychange', gorunur); kilit?.release?.().catch(() => {}); },
  });
  const kok = sayfa.querySelector('[data-a]');
  // Başlıkta hareketin adı ve set; dinlenirken ve sonda antrenmanın adı
  const h2 = sayfa.querySelector('.sayfa-bas h2');
  const baslikYaz = (ad = `Ev antrenmanı, ${hafta}. hafta`, alt = '') => { if (h2) h2.innerHTML = `${esc(ad)}${alt ? `<small>${esc(alt)}</small>` : ''}`; };

  function zamanla(saniye, bitince) {
    clearInterval(zaman);
    sayac = saniye;
    zaman = setInterval(() => {
      sayac--;
      const el = kok.querySelector('[data-sayac]');
      if (el) el.textContent = sayac;
      if (sayac <= 3 && sayac > 0) titret(30);
      if (sayac <= 0) { clearInterval(zaman); titret([80, 60, 80]); bitince(); }
    }, 1000);
  }

  function ciz() {
    baslikYaz();
    if (durum === 'bitti') {
      const dk = Math.max(1, Math.round((Date.now() - baslangic) / 60000));
      const toplamSet = Object.values(sonuc).reduce((x, l) => x + l.length, 0);
      kok.innerHTML = `
        <div class="antrenman-bitti">${ikon('tamam', 'b')}<h3>Antrenman tamam!</h3>
          <p class="ikincil">${dk} dakika, ${toplamSet} set. Bu hafta ${haftaninAntrenmani(a) + 1}/${plan.gun}.</p>
          <p class="ikincil kucuk">Yarın kaslarında hafif ağrı olabilir; bu normaldir. Keskin eklem ağrısı normal değil: o hareketi alternatifiyle yap.</p></div>
        <button class="dugme tam buyuk-dugme" data-kaydet>Kaydet</button>`;
      return;
    }
    const { h, set } = adimlar[i];
    // setBitti i'yi ilerlettiği için dinlenirken sıradaki set adimlar[i]
    const sonraki0 = adimlar[i];
    const yeniMi = anlatimVar(h.id);
    kok.classList.toggle('an', durum === 'dinlen' ? anlatimVar(sonraki0.h.id) : yeniMi);
    const ust = `<div class="antrenman-ust"><span class="rozet notr">${i + 1}/${adimlar.length}</span><span class="ikincil kucuk">${esc(h.kas)}</span></div>`;
    // Üstte bütün antrenmanın yolu: her set bir çizgi, hareketler arasında boşluk
    const yol = `<div class="an-yol" role="img" aria-label="${i + 1}. set, toplam ${adimlar.length}">${adimlar.map((x, k) => `<i class="${k < i ? 'bitti' : k === i ? 'suan' : ''}${k && adimlar[k - 1].h.id !== x.h.id ? ' ara' : ''}"></i>`).join('')}</div>`;
    if (durum === 'dinlen') {
      const top = adimlar[i - 1]?.h.id === sonraki0.h.id ? DINLENME.set : DINLENME.hareket;
      kok.innerHTML = anlatimVar(sonraki0.h.id) ? `${yol}
        <div class="an-dinlen"><p>Dinlen</p>
          <div class="an-halka"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/><circle class="on" cx="100" cy="100" r="92" pathLength="1" style="--sn:${top}s;--gecen:-${top - sayac}s"/></svg><div class="dev-sayi" data-sayac>${sayac}</div></div>
          <p class="ikincil">Nefesini toparla, omuzlarını gevşet</p></div>
        <div class="an-sirada">${sahne(sonraki0.h.id, { kucuk: true })}<div><span>Sıradaki</span><b>${esc(sonraki0.h.ad)}</b><span>Set ${sonraki0.set}/${plan.set}, ${miktar(sonraki0.h)}</span></div></div>
        <button class="dugme tam buyuk-dugme ikincil-d" data-gec>Dinlenmeyi geç</button>` : `${ust}
        <div class="dinlenme"><p class="ikincil">Dinlen</p><div class="dev-sayi" data-sayac>${sayac}</div>
          <p>Sıradaki: <b>${esc(sonraki0.h.ad)}</b>, set ${sonraki0.set}</p>${cizim(sonraki0.h.id, 'kucuk-cizim', { tembel: false })}</div>
        <button class="dugme tam buyuk-dugme ikincil-d" data-gec>Dinlenmeyi geç</button>`;
      return;
    }
    const sure = h.tur === 'sure';
    const kontrol = sure
      ? (durum === 'geri'
        ? `<div class="dev-sayi" data-sayac>${sayac}</div><button class="dugme tam buyuk-dugme ikincil-d" data-erken>Bitir</button>`
        : `<button class="dugme tam buyuk-dugme" data-basla>${ikon('saat', 'k')} Başlat</button>`)
      : `<div class="tekrar-sec"><button class="ikon-dugme dev" data-tekrar="-1" aria-label="Bir eksik">${ikon('eksi', 'b')}</button><div class="dev-sayi">${tekrar}</div><button class="ikon-dugme dev" data-tekrar="1" aria-label="Bir fazla">${ikon('arti', 'b')}</button></div>
           <button class="dugme tam buyuk-dugme" data-bitti>${ikon('tamam', 'k')} Seti bitirdim</button>`;
    if (yeniMi) {
      baslikYaz(h.ad, `Set ${set}/${plan.set}, ${miktar(h)}`);
      kok.innerHTML = `${yol}
        ${sahne(h.id)}
        <div class="an-eylem">${kontrol}</div>
        <div class="an-alt"><button class="metin-dugme" data-nasil>Doğru yapılışı</button><button class="metin-dugme soluk-d" data-atla>Bu hareketi atla</button></div>`;
      sahneBagla(kok);
      return;
    }
    kok.innerHTML = `${ust}
      <h3 class="hareket-adi">${esc(h.ad)}</h3>
      ${cizim(h.id, 'buyuk-cizim', { tembel: false })}
      <p class="hedef">Set ${set}/${plan.set}, <b>${sure ? `${h.hedef} saniye` : `${h.hedef} tekrar${h.ciftTaraf ? ' her taraf' : ''}`}</b></p>
      ${kontrol}
      <details class="teknik-kutu"><summary><span>Nasıl yapılır? Ağrı varsa</span>${ikon('sag', 'k tk-ok')}</summary><ol class="teknik">${h.teknik.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><div class="agri">${agriMetni(h)}</div></details>
      <button class="metin-dugme soluk-d" data-atla>Bu hareketi atla</button>`;
  }

  function setBitti(yapilan) {
    const { h } = adimlar[i];
    sonuc[h.id].push(yapilan);
    titret(20);
    if (i >= adimlar.length - 1) { durum = 'bitti'; ciz(); return; }
    const ayniHareket = adimlar[i + 1].h.id === h.id;
    i++;
    tekrar = adimlar[i].h.hedef;
    durum = 'dinlen';
    zamanla(ayniHareket ? DINLENME.set : DINLENME.hareket, () => { durum = 'hareket'; ciz(); });
    ciz();
  }

  kok.addEventListener('click', (e) => {
    const k = (s) => e.target.closest(s);
    const t = k('[data-tekrar]');
    if (t) { tekrar = Math.max(0, tekrar + +t.dataset.tekrar); kok.querySelector('.tekrar-sec .dev-sayi').textContent = tekrar; titret(8); return; }
    if (k('[data-bitti]')) { setBitti(tekrar); return; }
    if (k('[data-basla]')) {
      durum = 'geri';
      const h = adimlar[i].h;
      zamanla(h.hedef, () => setBitti(h.hedef));
      sayac = h.hedef;
      ciz(); return;
    }
    if (k('[data-erken]')) { clearInterval(zaman); setBitti(adimlar[i].h.hedef - sayac); return; }
    if (k('[data-gec]')) { clearInterval(zaman); durum = 'hareket'; ciz(); return; }
    if (k('[data-nasil]')) { hareketDetayAc(adimlar[i].h); return; }
    if (k('[data-atla]')) {
      clearInterval(zaman);
      const id = adimlar[i].h.id;
      while (i < adimlar.length && adimlar[i].h.id === id) i++;
      if (i >= adimlar.length) { durum = 'bitti'; } else { tekrar = adimlar[i].h.hedef; durum = 'hareket'; }
      ciz(); return;
    }
    if (k('[data-kaydet]')) {
      antrenmanKaydet({ t: a, hafta, sure: Math.max(1, Math.round((Date.now() - baslangic) / 60000)), hareketler: Object.entries(sonuc).filter(([, l]) => l.length).map(([id, setler]) => ({ id, setler })) });
      bildir('Antrenman kaydedildi. Harika iş!');
      kapat();
    }
  });
  ciz();
}

export { HAREKETLER_K };
