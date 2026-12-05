// Rapor ve CSV ekranları. Tarayıcıda "Yazdır → PDF olarak kaydet"; APK'da rapor dosyası paylaşılır.
import { anahtar } from './store.js';
import { raporVerisi, raporHtml, raporBelgesi, RAPOR_CSS, csvDosyalari } from './rapor.js';
import { sayfaAc, ikon, bildir, tire } from './ui.js';
import { yerel } from './surum.js';

function stilEkle() {
  if (document.getElementById('rapor-stil')) return;
  const st = document.createElement('style');
  st.id = 'rapor-stil';
  st.textContent = RAPOR_CSS;
  document.head.appendChild(st);
}

async function dosyaPaylas(dosyalar, baslik) {
  const files = dosyalar.map(([ad, metin, tur]) => new File([metin], ad, { type: tur }));
  if (navigator.canShare?.({ files })) {
    try { await navigator.share({ files, title: baslik }); return true; } catch (e) { if (e.name === 'AbortError') return true; }
  }
  for (const f of files) {
    const url = URL.createObjectURL(f);
    const a = Object.assign(document.createElement('a'), { href: url, download: f.name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  bildir(files.length > 1 ? `${files.length} dosya indirildi` : 'Dosya indirildi');
  return false;
}

export function raporAc() {
  stilEkle();
  let ay = 1;
  const apk = yerel();
  const { sayfa } = sayfaAc({
    baslik: 'Doktor raporu',
    sinif: 'tam-boy',
    icerik: `<p class="ikincil">Son 1 ya da 3 ayın tek sayfalık özeti: kilo trendi, ölçüler, tansiyon, kan değerleri, beslenme ortalamaları ve kayıt uyumu. Kontrole giderken yanında götür.</p>
      <div class="cip-sira"><button class="cip" data-ay="1" aria-pressed="true">Son 1 ay</button><button class="cip" data-ay="3" aria-pressed="false">Son 3 ay</button></div>
      <div class="rapor-onizleme" data-onizleme><div class="rapor-sayfa" data-sayfa></div></div>
      <div class="satir" style="gap:var(--b-2)">
        ${apk ? '' : `<button class="dugme esnek" data-yazdir>${ikon('indir', 'k')} Yazdır / PDF</button>`}
        <button class="dugme ${apk ? '' : 'ikincil-d'} esnek" data-paylas>${ikon('paylas', 'k')} Paylaş</button>
      </div>
      <p class="ikincil kucuk">${apk ? 'Rapor bir HTML dosyası olarak paylaşılır; tarayıcıda açıp oradan yazdırabilir ya da PDF olarak kaydedebilirsin.' : 'Yazdır penceresinde hedef olarak “PDF olarak kaydet”i seç. Kağıt boyutu A4, kenar boşluğu varsayılan.'}</p>`,
  });
  // Önizleme kâğıt gibi: A4 sayfası kutunun genişliğine küçültülür (yatay kaydırma yok)
  const ciz = () => {
    const kutu = sayfa.querySelector('[data-onizleme]');
    const ic = kutu.querySelector('[data-sayfa]');
    ic.innerHTML = raporHtml(raporVerisi(ay));
    const k = Math.min(1, (kutu.clientWidth - 2) / ic.offsetWidth);
    ic.style.transform = k < 1 ? `scale(${k})` : '';
    kutu.style.height = `${Math.ceil(ic.offsetHeight * k) + 2}px`;
  };
  sayfa.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ay]');
    if (a) { ay = +a.dataset.ay; sayfa.querySelectorAll('[data-ay]').forEach((b) => b.setAttribute('aria-pressed', b === a)); ciz(); return; }
    if (e.target.closest('[data-yazdir]')) {
      const kap = Object.assign(document.createElement('div'), { id: 'baski', innerHTML: raporHtml(raporVerisi(ay)) });
      document.body.appendChild(kap);
      const temizle = () => { kap.remove(); window.removeEventListener('afterprint', temizle); };
      window.addEventListener('afterprint', temizle);
      window.print();
      setTimeout(temizle, 60000);
      return;
    }
    if (e.target.closest('[data-paylas]')) dosyaPaylas([[`kiloa-rapor-${anahtar()}.html`, raporBelgesi(raporVerisi(ay)), 'text/html']], 'Kiloa sağlık özeti');
  });
  requestAnimationFrame(ciz);
}

export function csvAc() {
  const d = csvDosyalari();
  const satirSay = (m) => m.split('\r\n').filter(Boolean).length - 1;
  const AD = { 'kiloa-tarti.csv': 'Tartılar', 'kiloa-olculer.csv': 'Çevre ölçüleri', 'kiloa-gunluk.csv': 'Günlük toplamlar', 'kiloa-saglik.csv': 'Sağlık değerleri', 'kiloa-giysi-olculeri.csv': 'Giysi ölçülerim' };
  const { sayfa } = sayfaAc({
    baslik: 'Verileri dışa aktar (CSV)',
    icerik: `<p class="ikincil">Excel ve Google ${tire('E-Tablolar')}'da açılır (Türkçe ayar: noktalı virgül, ondalık virgül).</p>
      <div class="liste">${Object.entries(d).map(([ad, m]) => `<button class="liste-ogesi" data-csv="${ad}">${ikon('indir')}<span class="esnek"><b>${AD[ad]}</b><span>${ad}, ${satirSay(m)} satır</span></span></button>`).join('')}</div>
      <button class="dugme tam" data-hepsi>${ikon('paylas', 'k')} Hepsini paylaş</button>`,
  });
  sayfa.addEventListener('click', (e) => {
    const c = e.target.closest('[data-csv]');
    if (c) { dosyaPaylas([[c.dataset.csv, d[c.dataset.csv], 'text/csv']], AD[c.dataset.csv]); return; }
    if (e.target.closest('[data-hepsi]')) dosyaPaylas(Object.entries(d).map(([ad, m]) => [ad, m, 'text/csv']), 'Kiloa verileri');
  });
}
