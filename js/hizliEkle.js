// Hızlı ekle (Prompt R4): alt gezinmenin ortasındaki (+) düğmesi. Öğün, su, tartı, ölçü, egzersiz tek dokunuşla.
// Y5b: altta "Hızlı ekle" çipleri (300 / 500 / 800 kcal, "Dışarıda yemek") hızlı kalori alt sayfasını dolu açar.
import { store, anahtar } from './store.js';
import { ortak } from './ortak.js';
import { sayfaAc, bildir } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { hizliCipleri, DISARIDA } from './yemekSec.js';

const SECENEK = [
  { id: 'ogun', ad: 'Öğün', alt: 'Ara ya da tek satırda yaz', simge: 'ogun' },
  { id: 'su', ad: 'Bir bardak su', alt: 'Hemen eklenir', simge: 'su' },
  { id: 'tarti', ad: 'Tartı', alt: 'Sabah, aç karnına', simge: 'kilo' },
  { id: 'olcu', ad: 'Ölçü', alt: 'Boyun, bel, karın, kalça', simge: 'olcu' },
  { id: 'egzersiz', ad: 'Egzersiz', alt: 'Yürüyüş, antrenman', simge: 'alev' },
];

export function hizliEkleAc() {
  const tarih = ortak.gun || anahtar();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Ne eklemek istersin?',
    sinif: 'hizli-sayfa',
    icerik: `<div class="hizli-izgara">${SECENEK.map((x) => `<button class="hizli-secenek" data-hizli="${x.id}">${simgeKutusu(x.simge, 48)}<b>${x.ad}</b><span>${x.alt}</span></button>`).join('')}</div>
      <p class="hizli-baslik">Hızlı ekle</p>
      <div class="cip-sira hizli-kcal" role="group" aria-label="Hızlı kalori">${hizliCipleri()}</div>`,
  });
  sayfa.addEventListener('click', async (e) => {
    const hk = e.target.closest('[data-hazir-k], [data-hazir-ad]');
    if (hk) {
      kapat();
      const m = await import('./yemekSec.js');
      m.hizliEkleAc(hk.dataset.hazirK ? { tarih, k: +hk.dataset.hazirK } : { tarih, ad: DISARIDA });
      return;
    }
    const b = e.target.closest('[data-hizli]');
    if (!b) return;
    kapat();
    const ne = b.dataset.hizli;
    if (ne === 'ogun') (await import('./yemekSec.js')).yemekEkleAc({ tarih });
    else if (ne === 'su') { const m = await import('./sayfalar.js'); const bardak = store.get().profil.bardak || 250; m.suEkle(tarih, bardak); bildir(`${bardak} ml su eklendi`); }
    else if (ne === 'tarti') (await import('./sayfalar.js')).tartiAc(tarih);
    else if (ne === 'olcu') { const m = await import('./views/vucut.js'); m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER }); }
    else if (ne === 'egzersiz') (await import('./sayfalar.js')).hareketAc(tarih);
  });
}
