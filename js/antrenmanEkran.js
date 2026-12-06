// Antrenman oturumu: tek elle kullanılabilir büyük düğmeler, geri sayım, set/tekrar kaydı, dinlenme sayacı.
// Ekran açık kalsın diye Wake Lock API (varsa) kullanılır.
import { store, anahtar } from './store.js';
import { HAREKETLER_K, DINLENME, haftaPlani, antrenmanHaftasi, antrenmanKaydet, haftaninAntrenmani, simdiBaslat } from './antrenman.js';
import { hareketSvg } from './hareketCizim.js';
import { sayfaAc, ikon, esc, bildir, titret } from './ui.js';
import { kocKarti } from './kocKarti.js';

export const cizim = (id, cls = '') => hareketSvg(id, cls);

function agriMetni(h) {
  return Object.entries(h.agri || {}).map(([yer, m]) => `<p><b>${{ diz: 'Dizinde', bel: 'Belinde', omuz: 'Omzunda' }[yer]} ağrı varsa:</b> ${esc(m.replace(/^(Dizinde|Belinde|Omzunda) ağrı varsa /, ''))}</p>`).join('');
}

// Denetim 8 / C42: çizim(ler) üstte ortada, başlık ve alt yazı altında tam genişlik (dar sütuna sıkışmaz).
// C43: "Nasıl yapılır?" satırı tarayıcının ▶ işareti yerine uygulamanın kendi ok simgesiyle açılır.
export function hareketKartlariAc(hafta = 1) {
  const p = haftaPlani(hafta);
  sayfaAc({
    baslik: 'Hareketler',
    sinif: 'tam-boy',
    icerik: `<p class="ikincil">${hafta}. hafta: haftada ${p.gun} gün, her hareketten ${p.set} set. Hepsi ekipmansız; sandalye, duvar, basamak ve su şişeli bir çanta yeter.</p>
      ${p.hareketler.map((h) => `
        <div class="kart duz hareket-kart hk-tam" data-hareket-karti>
          ${cizim(h.id, 'hk-cizim')}
          <div class="hk-baslik"><b>${esc(h.ad)}</b><p class="ikincil kucuk">${esc(h.kas)}, ${h.tur === 'sure' ? `${h.hedef} sn` : `${h.hedef} tekrar${h.ciftTaraf ? ' (her taraf)' : ''}`}</p></div>
          <ol class="teknik">${h.teknik.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
          <div class="agri">${agriMetni(h)}</div>
        </div>`).join('')}`,
  });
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
    const sonraki = adimlar[i + 1];
    const ust = `<div class="antrenman-ust"><span class="rozet notr">${i + 1}/${adimlar.length}</span><span class="ikincil kucuk">${esc(h.kas)}</span></div>`;
    if (durum === 'dinlen') {
      kok.innerHTML = `${ust}
        <div class="dinlenme"><p class="ikincil">Dinlen</p><div class="dev-sayi" data-sayac>${sayac}</div>
          <p>Sıradaki: <b>${esc(sonraki.h.ad)}</b>, set ${sonraki.set}</p>${cizim(sonraki.h.id, 'kucuk-cizim')}</div>
        <button class="dugme tam buyuk-dugme ikincil-d" data-gec>Dinlenmeyi geç</button>`;
      return;
    }
    const sure = h.tur === 'sure';
    kok.innerHTML = `${ust}
      <h3 class="hareket-adi">${esc(h.ad)}</h3>
      ${cizim(h.id, 'buyuk-cizim')}
      <p class="hedef">Set ${set}/${plan.set}, <b>${sure ? `${h.hedef} saniye` : `${h.hedef} tekrar${h.ciftTaraf ? ' her taraf' : ''}`}</b></p>
      ${sure
        ? (durum === 'geri'
          ? `<div class="dev-sayi" data-sayac>${sayac}</div><button class="dugme tam buyuk-dugme ikincil-d" data-erken>Bitir</button>`
          : `<button class="dugme tam buyuk-dugme" data-basla>${ikon('saat', 'k')} Başlat</button>`)
        : `<div class="tekrar-sec"><button class="ikon-dugme dev" data-tekrar="-1" aria-label="Bir eksik">${ikon('eksi', 'b')}</button><div class="dev-sayi">${tekrar}</div><button class="ikon-dugme dev" data-tekrar="1" aria-label="Bir fazla">${ikon('arti', 'b')}</button></div>
           <button class="dugme tam buyuk-dugme" data-bitti>${ikon('tamam', 'k')} Seti bitirdim</button>`}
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
