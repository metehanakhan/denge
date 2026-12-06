// Y6 (ANA_PLAN §3.2) ve Koç paketi ders 8 "Dışarıda yemek" (docs/besin/KOC_PAKETI.md §3) ortak verisi.
// Kural: her sayı foods.js'ten (ve tartı çizgisi calc.js trend()'inden) HESAPLANIR, metne elle yazılmaz.
// Yaprak modül: yalnız foods.js ve calc.js; tembel yüklenir (hikayeler.js ve dersler.js üzerinden, ilk yüklemeye girmez).
import { FOODS } from './foods.js';
import { SAYAC, trend } from './calc.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const besin = (id) => {
  const b = besinBy.get(id);
  if (!b) throw new Error(`disarida: ${id} foods.js'te yok`);
  return b;
};
// Porsiyon gramı: foods.js'teki ev ölçüsü ([ad, g])
const porG = (id, re) => {
  const p = besin(id).por.find(([a]) => re.test(a));
  if (!p) throw new Error(`disarida: ${id} porsiyonu ${re} yok`);
  return p[1];
};
// g gramın değeri (yuvarlanmamış; yuvarlama metinde)
const deger = (id, g) => { const b = besin(id); const r = g / 100; return { k: b.k * r, s: (b.s || 0) * r }; };

// Tartı çizgisinin tek güne tepkisi (ders 14 ile aynı senaryo): iki ardışık tartı, ikincisi 1 kg fazla
export const TARTI_SICRAMA = 1;

export function disaridaVerisi() {
  const donerG = porG('pilav-ustu-doner', /porsiyon/);
  const doner = deger('pilav-ustu-doner', donerG);
  const et = deger('doner-et', porG('doner-et', /^1 porsiyon/)).k;
  const salata = deger('mevsim-salata', porG('mevsim-salata', /kase/)).k;
  const dilimG = porG('baklava', /^1 adet/);
  const tabakG = porG('baklava', /^1 porsiyon/);
  const t = trend([{ t: '2026-01-01', kg: 80 }, { t: '2026-01-02', kg: 80 + TARTI_SICRAMA }]);
  return {
    // Ders 8
    doner: doner.k,
    iskender: deger('iskender', porG('iskender', /^1 porsiyon/)).k,
    cigDurum: deger('cig-kofte-durum', porG('cig-kofte-durum', /adet/)).k,
    cigPorsiyon: deger('cig-kofte', porG('cig-kofte', /porsiyon/)).k,
    // Y6 rehberi: pilavsız porsiyon et + bir kase salata
    et, salata, etSalata: et + salata,
    // Tatlıdan tadım: bir porsiyon baklava ve tek dilim
    baklavaAdet: Math.round(tabakG / dilimG), baklavaPorsiyon: deger('baklava', tabakG).k, baklavaDilim: deger('baklava', dilimG).k,
    // Ertesi sabah tartı: yemeğin sodyumu ve çizginin tepkisi
    donerNa: doner.s, sodyumSinir: SAYAC.sodyumHedef,
    tartiSicrama: TARTI_SICRAMA, cizgi: Math.round((t[1].trend - t[0].trend) * 10) / 10,
  };
}
