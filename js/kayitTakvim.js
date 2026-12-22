// Tutarlılık kartı ve kayıt takvimi (ANA_PLAN §5 madde 4 ve 5, Ö-04): İlerleme > Özet.
// Hesap js/calc.js'te (tutarlilik, kayitTakvimi); bu dosya yalnız çizer. Kartta tek cümle ve son 12 haftanın kareleri;
// açıklama ve lejant karta dokununca açılan sayfada (kelime bütçesi). Dil: yazılan gün sayılır, boş gün anılmaz.
// Karenin anlamı yalnız renkte değil biçimde: tam gün dolu kare, tek kayıt yarısı dolu, boş gün çerçeve; bugün halkalı.
import { tutarlilik, kayitTakvimi, seriDurumu } from './calc.js';
import { store, anahtar } from './store.js';
import { sayfaAc, ikon, sayi } from './ui.js';

// "24'ünde", "6'sında", "20'sinde": iyelik ve bulunma eki sayının okunuşuna göre
const BIRLER = ['ında', 'inde', 'sinde', 'ünde', 'ünde', 'inde', 'sında', 'sinde', 'inde', 'unda'];
const ONLAR = { 1: 'unda', 2: 'sinde', 3: 'unda', 4: 'ında', 5: 'sinde', 6: 'ında', 7: 'inde', 8: 'inde', 9: 'ında' };
export const sayiInde = (n) => `${n}'${n % 10 || !n ? BIRLER[n % 10] : ONLAR[(n / 10) % 10] || 'ünde'}`;

export function tutarlilikCumlesi({ yazilan, gun }) {
  if (!gun) return 'İlk kaydınla takvim dolmaya başlar';
  if (!yazilan) return 'Bir kayıtla yeniden başla';
  if (gun === 1) return 'İlk gününü yazdın';
  return `Son ${gun} günün ${yazilan === gun ? 'hepsinde' : sayiInde(yazilan)} yazdın`;
}

const GUN_ADI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const tarih = (a, s) => new Date(a + 'T12:00:00').toLocaleDateString('tr-TR', s);
const izgara = (v, bugun) => v.gunler.map((g) => `<i class="tk-${g.durum}${g.t === bugun ? ' tk-simdi' : ''}"></i>`).join('');

// Ekran okuyucu özeti: renk ve biçim görünmeden de aynı bilgi
export function takvimOzeti(v) {
  if (!v.gun) return `Son ${v.hafta} haftanın kayıt takvimi, henüz boş`;
  return `Son ${v.hafta} haftanın kayıt takvimi: ${v.gun} günün ${sayiInde(v.yazilan)} kayıt var, ${sayi(v.tam)} gün tam yazıldı`;
}

export function tutarlilikKarti(s = store.get(), bugun = anahtar()) {
  const v = kayitTakvimi(bugun, s);
  return `
    <section class="kart genis tutarlilik-kart" data-tur="tutarlilik">
      <div class="kart-bas">${ikon('takvim')}<h2>${tutarlilikCumlesi(tutarlilik(bugun, s))}</h2></div>
      <button type="button" class="tk-dugme" data-takvim-ac aria-label="${takvimOzeti(v)}. Ayrıntıyı aç"><span class="tk-izgara" style="--hafta:${v.hafta}" aria-hidden="true">${izgara(v, bugun)}</span></button>
    </section>`;
}

// Sayfa: aynı kareler gün ve ay adlarıyla, lejant, tek açıklama ve sürüyorsa seri. Haftalık sayılar ekran okuyucu için liste.
export function takvimSayfasi(s = store.get(), bugun = anahtar()) {
  const v = kayitTakvimi(bugun, s);
  const haftalar = Array.from({ length: v.hafta }, (_, i) => v.gunler.slice(i * 7, i * 7 + 7));
  // Ay adı ayın ilk göründüğü haftanın üstünde; ilk sütunda ay 2 haftadan az kalıyorsa yazılmaz (yan yana iki ad çakışır)
  const ayOf = (h) => h[0].t.slice(0, 7);
  const aylar = haftalar.map((h, i) => {
    if (i && ayOf(h) === ayOf(haftalar[i - 1])) return '';
    if (!i && ayOf(haftalar[1]) !== ayOf(h)) return '';
    return tarih(h[0].t, { month: 'short' });
  });
  const seri = seriDurumu(bugun, s).gun;
  return `
    <p class="tk-cumle"><b>${tutarlilikCumlesi(tutarlilik(bugun, s))}.</b></p>
    <div class="tk-buyuk" role="img" aria-label="${takvimOzeti(v)}">
      <div class="tk-aylar" style="--hafta:${v.hafta}" aria-hidden="true">${aylar.map((a) => `<span>${a}</span>`).join('')}</div>
      <div class="tk-gunler" aria-hidden="true">${GUN_ADI.map((g) => `<span>${g}</span>`).join('')}</div>
      <div class="tk-izgara" style="--hafta:${v.hafta}" aria-hidden="true">${izgara(v, bugun)}</div>
    </div>
    <ul class="sr-only">${haftalar.filter((h) => h.some((g) => !['once', 'ileri'].includes(g.durum))).map((h) => `<li>${tarih(h[0].t, { day: 'numeric', month: 'long' })} haftası: ${h.filter((g) => g.durum === 'tam' || g.durum === 'kayit').length} gün</li>`).join('')}</ul>
    <div class="tk-lejant"><span><i class="tk-tam"></i>Gün tam yazıldı</span><span><i class="tk-kayit"></i>Kayıt var</span><span><i class="tk-bos"></i>Kayıt yok</span></div>
    <p class="ikincil">Öğün, su ya da tartı: biri o günü doldurur. Tek boş gün bu oranı yalnız biraz oynatır.</p>
    ${seri >= 2 ? `<p class="ikincil">Serin ${sayi(seri)} gün. Haftada bir boş gün onu bozmaz.</p>` : ''}
    <button class="dugme tam" style="margin-top:var(--b-4)" data-kapat>Kapat</button>`;
}
export const takvimAc = () => sayfaAc({ baslik: 'Kayıt takvimi', icerik: takvimSayfasi() });
