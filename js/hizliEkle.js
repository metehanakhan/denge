// Hızlı ekle (Prompt R4): alt gezinmenin ortasındaki (+) düğmesi. Öğün, su, tartı, ölçü, egzersiz tek dokunuşla.
import { store, anahtar } from './store.js';
import { ortak } from './ortak.js';
import { sayfaAc, ikon, bildir } from './ui.js';

const SECENEK = [
  { id: 'ogun', ad: 'Öğün', alt: 'Ara ya da tek satırda yaz', ikon: 'ogun', konu: 'kalori' },
  { id: 'su', ad: 'Bir bardak su', alt: 'Hemen eklenir', ikon: 'damla', konu: 'su' },
  { id: 'tarti', ad: 'Tartı', alt: 'Sabah, aç karnına', ikon: 'terazi', konu: 'kilo' },
  { id: 'olcu', ad: 'Ölçü', alt: 'Boyun, bel, karın, kalça', ikon: 'serit', konu: 'protein' },
  { id: 'egzersiz', ad: 'Egzersiz', alt: 'Yürüyüş, antrenman', ikon: 'adim', konu: 'adim' },
];

export function hizliEkleAc() {
  const tarih = ortak.gun || anahtar();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Ne eklemek istersin?',
    sinif: 'hizli-sayfa',
    icerik: `<div class="hizli-izgara">${SECENEK.map((x) => `<button class="hizli-secenek konu-${x.konu}" data-hizli="${x.id}"><span class="hs-ikon">${ikon(x.ikon)}</span><b>${x.ad}</b><span>${x.alt}</span></button>`).join('')}</div>`,
  });
  sayfa.addEventListener('click', async (e) => {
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
