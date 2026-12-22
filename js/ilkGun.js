// İlk gün ekranı (22 Aralık ilk açılış turu): kurulum biter bitmez Bugün'ün üstünde bir kez açılır (js/tur.js).
// Tek işi var: ilk öğünü yazdırmak. İkinci düğme ana ekrana bırakır, ardından Bugün'ün iki balonluk tanıtımı gelir.
// Sayı ve program dili plan() ile program.js'ten; kayıt modunda (hamilelik, emzirme) kilo hedefi dili yok.
import { store, anahtar } from './store.js';
import { plan, kayitModu, ogrenmeHaftasi } from './calc.js';
import { simgeKutusu } from './simgeler.js';
import { sayfaAc, esc, sayi } from './ui.js';

export function ilkGunAdimlari(s = store.get(), bugun = anahtar()) {
  const p = s.profil;
  const l = [
    { simge: 'ogun', baslik: 'Şimdi son öğününü yaz', metin: 'Yemeği bul, miktarını seç. Kalorisini Kiloa hesaplar.' },
    { simge: 'kilo', baslik: 'Yarın sabah tartıl', metin: 'Kalkınca, kahvaltıdan önce.' },
  ];
  if (kayitModu(p)) l.push({ simge: 'kalp', baslik: 'Her gün kaydını tut', metin: 'Bu dönemde kilo hedefi yok; ne kadar yiyeceğini doktorunla belirle.' });
  else if (ogrenmeHaftasi(bugun)) l.push({ simge: 'takvimOnay', baslik: 'İlk hafta sadece yaz', metin: `Günlük ≈${sayi(plan(p).hedef)} kcal hedefin 2. haftada başlar.` });
  else l.push({ simge: 'takvimOnay', baslik: 'Her gün Bugün ekranına bak', metin: `Günlük hedefin ${sayi(plan(p).hedef)} kcal.` });
  return l;
}

export function ilkGunHtml(s = store.get(), bugun = anahtar()) {
  const ad = (s.profil.ad || '').trim().split(/\s+/)[0] || '';
  return `<h1 class="karsilama">Hazırsın${ad ? `, <span>${esc(ad)}</span>` : ''}</h1>
    <p class="ny-alt">Bugün tek işin ilk öğününü yazmak.</p>
    <ol class="ny-liste ig-liste">${ilkGunAdimlari(s, bugun).map((x, i) => `<li style="--i:${i}"${i ? '' : ' class="ig-simdi"'}>${simgeKutusu(x.simge, 44)}<span><b>${esc(x.baslik)}</b><small>${esc(x.metin)}</small></span></li>`).join('')}</ol>
    <div class="ny-eylem ig-eylem"><button type="button" class="dugme tam" data-ilkgun-yaz>İlk öğünümü yaz</button><button type="button" class="metin-dugme" data-ilkgun-sonra data-kapat>Önce ana ekrana bakayım</button></div>`;
}

export function ilkGunAc({ sonra = () => {}, yaz = () => {} } = {}) {
  let yazmaya = false;
  return sayfaAc({
    baslik: 'İlk günün', sinif: 'ny-sayfa ilkgun-sayfa', icerik: ilkGunHtml(),
    onAc: (sayfa) => {
      const b = sayfa.querySelector('[data-ilkgun-yaz]');
      b.addEventListener('click', () => { yazmaya = true; location.hash = '#/ogunler?ekle=1'; }); // sayfa rota değişince kapanır
      b.focus({ preventScroll: true });
    },
    onKapat: () => (yazmaya ? yaz() : sonra()),
  });
}
