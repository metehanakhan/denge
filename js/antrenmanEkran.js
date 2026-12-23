// Spor ekranları: hareketler sayfası, hareket ayrıntısı, sağlık kapısı ve programın oturumu (sayaçlar antrenmanOturum.js).
import { store, anahtar } from './store.js';
import { HAREKETLER_K, DINLENME, haftaPlani, antrenmanHaftasi, antrenmanKaydet, haftaninAntrenmani, simdiBaslat } from './antrenman.js';
import { sayfaAc, ikon, esc, bildir } from './ui.js';
import { kocKarti } from './kocKarti.js';
import { ANLATIM } from './hareketAnlatim.js';
import { sahne, sahneBagla, klipYolu, harita } from './hareketOynat.js';
import { oturumAc, miktar } from './antrenmanOturum.js';

const AGRI_YER = { diz: 'Dizinde', bel: 'Belinde', omuz: 'Omzunda' };
function agriMetni(h) {
  return Object.entries(h.agri || {}).map(([yer, m]) => `<p><b>${AGRI_YER[yer]} ağrı varsa:</b> ${esc(m.replace(/^(Dizinde|Belinde|Omzunda) ağrı varsa /, ''))}</p>`).join('');
}

// Haftanın hareketleri: özet ve büyük görselli satırlar; dokununca hareketin sayfası (hareketDetayAc) açılır.
export function hareketKartlariAc(hafta = 1, { basla = false } = {}) {
  const p = haftaPlani(hafta);
  const { sayfa, kapat } = sayfaAc({
    baslik: `${hafta}. hafta hareketleri`,
    sinif: 'tam-boy hareketler-sayfa spor-sayfa',
    icerik: `<div class="sp-olcu"><div><b>${p.gun}</b><span>gün / hafta</span></div><div><b>${p.set}</b><span>set</span></div><div><b>~20</b><span>dakika</span></div></div>
      <p class="ikincil kucuk hr-ekipman">Ekipman gerekmez: sandalye, duvar, basamak ve su şişeli bir çanta yeter. Setler arası 45 sn dinlen.</p>
      <section class="sp-grup">${p.hareketler.map((h) => `<button type="button" class="sp-satir" data-hareket-karti="${h.id}"><img src="${klipYolu(`${h.id}-b`, 'webp')}" alt="" decoding="async" loading="lazy"><span class="esnek"><b>${esc(h.ad)}</b><span>${miktar(h)}</span></span>${ikon('sag', 'k')}</button>`).join('')}</section>
      ${basla ? `<div class="yapiskan-alt"><button class="dugme tam buyuk-dugme" data-program-basla>${ikon('oynat', 'k')} Antrenmanı başlat</button></div>` : ''}`,
  });
  sayfa.addEventListener('click', (e) => {
    const h = e.target.closest('[data-hareket-karti]');
    if (h) return hareketDetayAc(p.hareketler.find((x) => x.id === h.dataset.hareketKarti));
    if (e.target.closest('[data-program-basla]')) { kapat(); setTimeout(() => antrenmanAc(), 260); }
  });
}

// Bir hareketin sayfası: büyük görüntü, tempo, adımlar, çalışan kas, sık hata ve ağrı seçeneği.
export const hareketOzu = (h) => {
  const a = ANLATIM[h.id];
  return `<section class="an-bolum"><h4>Adım adım</h4><ol class="an-adimlar">${h.teknik.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></section>
    <section class="an-bolum"><h4>Çalışan kaslar</h4>${harita(h.id, { buyuk: true })}<div class="an-kaslar">${a.kas.map(([ad, g]) => `<div${g ? ' class="ana"' : ''}><span>${esc(ad)}</span><b>${g ? 'Ana kas' : 'Yardımcı'}</b></div>`).join('')}</div></section>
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
// devam: kapıdan geçince çalışacak iş (hazır antrenmanlar); verilmezse programın oturumu.
export function antrenmanAc(a = anahtar(), { devam = () => antrenmanBaslat(a), hamile = false } = {}) {
  const k = antrenmanKapisi();
  if (!k.kalp && !k.seker && !hamile) return devam();
  const notlar = [
    hamile ? kocKarti({ seviye: 'saglik', simge: 'bebek', baslik: 'Önce doktorunun onayı', metin: 'Bu antrenmana başlamadan doktorunun onayını al. Baş dönmesi, kasılma, kanama ya da nefes darlığı olursa hemen dur.' }) : '',
    k.kalp ? kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Önce doktorunun onayı', metin: 'Kalp hastalığında egzersize başlamadan önce doktorunun onayını al. Göğüs ağrısı, nefes darlığı ya da baş dönmesi olursa hemen dur.' }) : '',
    k.seker ? kocKarti({ seviye: 'saglik', simge: 'sekerIlac', baslik: 'Önce şekerini ölç', metin: '90 mg/dL’nin altındaysa başlamadan bir meyve ya da bir dilim ekmek ye.', not: 'Titreme, terleme ya da baş dönmesi olursa dur ve şekerini ölç.' }) : '',
  ].join('');
  const { sayfa, kapat } = sayfaAc({ baslik: 'Başlamadan önce', icerik: `<div class="yigin" style="gap:var(--b-3)">${notlar}</div>
    <div class="ikili-eylem" style="margin-top:var(--b-4)"><button class="dugme hayalet" data-kapat>Şimdilik değil</button>
      <button class="dugme" data-kapi-gec>${k.kalp || hamile ? 'Doktorumdan onay aldım' : 'Şekerimi ölçtüm'}</button></div>` });
  sayfa.querySelector('[data-kapi-gec]')?.addEventListener('click', () => {
    if (k.kalp) store.guncelle((s) => { s.profil.kalpOnay = anahtar(); });
    kapat();
    setTimeout(devam, 260);
  });
}
function antrenmanBaslat(a = anahtar()) {
  let hafta = antrenmanHaftasi(a);
  if (!hafta) { simdiBaslat(); hafta = 1; }
  const plan = haftaPlani(hafta);
  const adimlar = plan.hareketler.flatMap((h, k) => Array.from({ length: plan.set }, (_, j) => ({ h, set: j + 1, setler: plan.set, ara: j < plan.set - 1 ? DINLENME.set : DINLENME.hareket })));
  oturumAc({
    baslik: `Ev antrenmanı, ${hafta}. hafta`, adimlar, nasil: hareketDetayAc,
    bitti: ({ sonuc, dk, setler }) => ({
      html: `<div class="antrenman-bitti">${ikon('tamam', 'b')}<h3>Antrenman tamam!</h3>
          <p class="ikincil">${dk} dakika, ${setler} set. Bu hafta ${haftaninAntrenmani(a) + 1}/${plan.gun}.</p>
          <p class="ikincil kucuk">Yarın kaslarında hafif ağrı olabilir; bu normaldir. Keskin eklem ağrısı normal değil: o hareketi alternatifiyle yap.</p></div>
        <button class="dugme tam buyuk-dugme" data-kaydet>Kaydet</button>`,
      bagla: (kok, kapat) => kok.querySelector('[data-kaydet]').addEventListener('click', () => {
        antrenmanKaydet({ t: a, hafta, sure: dk, hareketler: Object.entries(sonuc).filter(([, l]) => l.length).map(([id, s]) => ({ id, setler: s })) });
        bildir('Antrenman kaydedildi. Harika iş!');
        kapat();
      }),
    }),
  });
}

export { HAREKETLER_K };
