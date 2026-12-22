// Hızlı ekle (Prompt R4): alt gezinmenin ortasındaki (+) düğmesi. Öğün, su, tartı, ölçü, egzersiz tek dokunuşla.
// Y5b: altta "Hızlı ekle" çipleri (300 / 500 / 800 kcal, "Dışarıda yemek") hızlı kalori alt sayfasını dolu açar.
// Y6 (ANA_PLAN §3.2): en üstte "Bugün dışarıda yiyeceğim" çipi (yalnız bugün için; altta kalırsa 390 px'te bile görünmüyordu). Seçince akşama günlük bütçenin
// %45–50'si ayrılır ve 3 kartlık rehber açılır; yeniden dokununca ayırma kalkar. Öğrenme haftasında ve kayıt modunda
// (hamilelik / emzirme) bütçe dili yok: çip yalnız rehberi açar. Bugün'de çip yok (K8: Bugün 120 kelime; gerekçe
// docs/KOORDINATOR_NOTLARI.md, Sıra 14).
import { store, anahtar, gun } from './store.js';
import { ortak } from './ortak.js';
import { sayfaAc, bildir, sayi, ondalik, ikon } from './ui.js';
import { disaridaSecili, aksamAyrilan, kayitModu, ogrenmeHaftasi, suHedefi } from './calc.js';
import { simgeKutusu } from './simgeler.js';
import { hizliCipleri, DISARIDA, hizliEkleAc as hizliKaloriAc, yemekEkleAc } from './yemekSec.js';

const SECENEK = [
  { id: 'ogun', ad: 'Yemek', alt: 'Ara, yaz ya da barkod okut', simge: 'ogun' },
  { id: 'su', ad: 'Bir bardak su', alt: 'Hemen eklenir', simge: 'su' },
  { id: 'tarti', ad: 'Kilo', alt: 'Tartını yaz', simge: 'kilo' },
  { id: 'olcu', ad: 'Ölçü', alt: 'Bel, karın, kalça', simge: 'olcu' },
  { id: 'egzersiz', ad: 'Hareket', alt: 'Yürüyüş, spor', simge: 'alev' },
  // Beden cilası: kayıt değil araç; tek dokunuşla "Bu ürüne bak" (ürüne göre beden). Hamilelik ve emzirmede de açık
  // (asistanda kilo ve hedef dili yok; hamile-tarama denetler).
  { id: 'beden', ad: 'Bu ürüne bak', alt: 'Ürünün ölçüsüyle bedenini bul', simge: 'aski', ton: { r1: '#FF9A6B', r2: '#FF5E62' } },
];

export function hizliEkleAc() {
  const tarih = ortak.gun || anahtar();
  // Kolaylık turu: bütün seçenekler tek ekrana sığar (küçük telefonda hazır kaloriler alta kaçıyordu); su kutusu bugünkü
  // durumu, tartı kutusu bugünkü kiloyu söyler
  const s = store.get(), g = s.gunler[tarih], bugunKg = s.tarti.find((x) => x.t === tarih)?.kg;
  const durum = { su: `${ondalik((g?.su || 0) / 1000)} / ${ondalik(suHedefi(s.profil, g) / 1000)} L`, tarti: bugunKg ? `${ondalik(bugunKg)} kg yazıldı` : '' };
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Ne eklemek istersin?',
    sinif: 'hizli-sayfa',
    icerik: `${tarih === anahtar() ? `<div class="cip-sira hizli-plan"><button class="cip" data-disarida aria-pressed="${disaridaSecili(tarih) && !yalnizRehber(tarih)}">${ikon('ogun', 'k')}${DISARIDA_CIP}</button></div>` : ''}
      <div class="hizli-izgara">${SECENEK.map((x) => `<button class="hizli-secenek${x.id === 'beden' ? ' hizli-arac' : ''}" data-hizli="${x.id}">${simgeKutusu(x.simge, 40, x.ton)}<b>${x.ad}</b><span>${durum[x.id] || x.alt}</span></button>`).join('')}</div>
      <p class="hizli-baslik">Yalnız kalorisini yaz</p>
      <div class="cip-sira hizli-kcal" role="group" aria-label="Hızlı kalori">${hizliCipleri()}</div>`,
  });
  sayfa.addEventListener('click', async (e) => {
    const hk = e.target.closest('[data-hazir-k], [data-hazir-ad]');
    if (hk) {
      kapat();
      hizliKaloriAc(hk.dataset.hazirK ? { tarih, k: +hk.dataset.hazirK } : { tarih, ad: DISARIDA });
      return;
    }
    if (e.target.closest('[data-disarida]')) { kapat(); disaridaSec(tarih); return; }
    const b = e.target.closest('[data-hizli]');
    if (!b) return;
    kapat();
    const ne = b.dataset.hizli;
    if (ne === 'ogun') yemekEkleAc({ tarih });
    else if (ne === 'su') { const m = await import('./sayfalar.js'); const bardak = store.get().profil.bardak || 250; m.suEkle(tarih, bardak); bildir(`${bardak} ml su eklendi`, { geriAl: () => m.suEkle(tarih, -bardak) }); }
    else if (ne === 'tarti') (await import('./sayfalar.js')).tartiAc(tarih);
    else if (ne === 'olcu') { const m = await import('./views/vucut.js'); m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER }); }
    else if (ne === 'egzersiz') (await import('./sayfalar.js')).hareketAc(tarih);
    else if (ne === 'beden') (await import('./bedenEkran.js')).urunBakAc('ust');
  });
}

// ---------- Y6: dışarıda ya da misafirlikte yemek
export const DISARIDA_CIP = 'Bugün dışarıda yiyeceğim';
const REHBER = 'disarida-aksam';
// Öğrenme haftası (A4) ve kayıt modu: ayırma yok, çip yalnız rehberi açar
export const yalnizRehber = (tarih, s = store.get()) => kayitModu(s.profil) || ogrenmeHaftasi(tarih, s);
export async function disaridaSec(tarih = anahtar()) {
  const rehber = () => import('./hikaye.js').then((m) => m.hikayeAcId(REHBER));
  if (yalnizRehber(tarih)) return rehber();
  if (disaridaSecili(tarih)) {
    store.guncelle(() => { delete gun(tarih).disarida; });
    bildir('Akşam ayırması kaldırıldı');
    return;
  }
  store.guncelle(() => { gun(tarih).disarida = true; });
  bildir(`Akşama ${sayi(aksamAyrilan(tarih))} kcal ayrıldı`, { geriAl: () => store.guncelle(() => { delete gun(tarih).disarida; }) });
  return rehber();
}
