// Diyetisyen denetimi, yenilik (17 Aralık, docs/DIYETISYEN_DENETIMI.md): uyku ve tartı.
// Kısa uykudan (< 7 saat, saglik.js UYKU_BANDI.alt) sonraki sabahlarda tartının trendden sapması, yeterli uykudan sonrakilerle
// karşılaştırılır. Neden-sonuç iddiası yok: az uyku iştahı açar (grelin artar, leptin azalır; Spiegel K ve ark. Ann Intern Med
// 2004;141:846) ve kısa uykuda yağ yerine yağsız kütle kaybı artar (Nedeltcheva AV ve ark. Ann Intern Med 2010;153:435).
// Saf veri işlevi ve kart; yalnız İlerleme > Kilo kullanır. Uyku kaydı yoksa kart yok.
import { store, anahtar, gunEkle } from './store.js';
import { trend } from './calc.js';
import { UYKU_BANDI } from './saglik.js';
import { ondalik, isaretli, esc, tarihYaz } from './ui.js';
import { inceCubuklar, lejant, gunEtiketi } from './charts.js';

export const UYKU_TARTI = { gun: 28, cizim: 14, enAzGece: 3, enAzGrup: 2, belirgin: 0.2 };

// { geceler: [{ t, saat, kisa, sapma }], ort, kisa: { ort, n } | null, yeterli: { ort, n } | null, fark }
export function uykuTartiVerisi(s = store.get(), bugun = anahtar()) {
  const bas = gunEkle(bugun, -UYKU_TARTI.gun + 1);
  const uyku = (s.saglikVeri?.uyku || []).filter((u) => u.t >= bas && u.t <= bugun && Number.isFinite(u.saat) && u.saat > 0)
    .sort((a, b) => (a.t < b.t ? -1 : 1));
  if (uyku.length < UYKU_TARTI.enAzGece) return null;
  const tr = new Map(trend(s.tarti || []).map((x) => [x.t, x]));
  // Uyku kaydının tarihi kalkış sabahıdır; o sabahın tartısı trendle karşılaştırılır
  const geceler = uyku.map((u) => { const x = tr.get(u.t); return { t: u.t, saat: u.saat, kisa: u.saat < UYKU_BANDI.alt, sapma: x ? x.kg - x.trend : null }; });
  const grup = (kisa) => {
    const l = geceler.filter((g) => g.kisa === kisa && g.sapma != null);
    return l.length >= UYKU_TARTI.enAzGrup ? { ort: l.reduce((t, g) => t + g.sapma, 0) / l.length, n: l.length } : null;
  };
  const kisa = grup(true), yeterli = grup(false);
  return {
    geceler, ort: uyku.reduce((t, u) => t + u.saat, 0) / uyku.length, kisaGece: geceler.filter((g) => g.kisa).length,
    kisa, yeterli, fark: kisa && yeterli ? kisa.ort - yeterli.ort : null,
  };
}

export function uykuTartiOnerisi(v) {
  if (!v) return null;
  if (v.fark != null && v.fark >= UYKU_TARTI.belirgin) return `Kısa geceden sonra tartı ${ondalik(v.fark)} kg yüksek; çoğu su, yağ değil.`;
  if (v.fark != null) return 'Uyku süren tartını belirgin oynatmıyor.';
  if (!v.kisaGece) return `${v.geceler.length} gecenin hepsi ${UYKU_BANDI.alt} saat ve üstü; böyle devam.`;
  return `${v.kisaGece} gece ${UYKU_BANDI.alt} saatin altında; yatışı 30 dakika öne al.`;
}

// Kart: ortalama uyku, son 14 gecenin çubukları (7 saat çizgisi), iki karşılaştırma kutusu, tek öneri
export function uykuTartiKarti(v) {
  if (!v) return '';
  // Mutlak sapma hızlı kayıpta trendin gerisinde kaldığı için yanıltır; yalnız iki grubun farkı gösterilir
  const kutu = (sinif, ad, deger, alt) => `<div class="ut-kutu ${sinif}"><span>${ad}</span><b>${deger}</b><small>${alt}</small></div>`;
  return `<section class="kart genis uyku-tarti-kart" data-tur="uykuTarti">
      <div class="kart-bas"><h2><button type="button" class="kart-bas-dugme" data-mebran-sor="Uyku kiloyu nasıl etkiler?" aria-label="Uyku ve tartı. Asistana sor: Uyku kiloyu nasıl etkiler?">Uyku ve tartı<span class="tbk-soru" aria-hidden="true">?</span></button></h2><span class="sag ut-ort"><b>${ondalik(v.ort)}</b> saat ort.</span></div>
      <div class="g-cizim ut-cizim" data-uyku-tarti-grafik></div>
      ${lejant([{ tur: 'kesikli', ad: `${UYKU_BANDI.alt} saat` }, { tur: 'nokta', renk: 'var(--ut-kisa)', ad: 'Kısa gece' }])}
      <div class="ut-kutular">${kutu('kisa', 'Kısa gece', `${v.kisaGece}<small>/${v.geceler.length}</small>`, `${UYKU_BANDI.alt} saatten az`)}${kutu('', 'Ertesi sabah',
        v.fark != null ? `${isaretli(v.fark)}<small> kg</small>` : '–', v.fark != null ? 'tartı farkı' : 'az veri')}</div>
      <p class="tk-oneri">${esc(uykuTartiOnerisi(v))}</p>
    </section>`;
}

// Son 14 gecenin çubukları: 7 saat kesikli çizgi, kısa gece ayrı renk; dokununca gece ve süre (js/views/ilerleme.js yerleştirir)
export function uykuTartiGrafigi(v, genislik = 328, bugun = anahtar()) {
  const son = v.geceler.slice(-UYKU_TARTI.cizim), ad = (t) => (t === bugun ? 'Bugün' : tarihYaz(t, true));
  return inceCubuklar({ degerler: son.map((g) => g.saat), hedef: UYKU_BANDI.alt, enGenis: 14, genislik, yukseklik: 128, birim: 'saat', deger: (h) => `${ondalik(h)} saat`,
    renkler: (h) => (h < UYKU_BANDI.alt ? 'var(--ut-kisa)' : 'var(--ut-yeterli)'), noktaEtiket: (i) => gunEtiketi(son[i].t),
    etiketler: [ad(son[0].t), son.length >= 7 ? ad(son[Math.floor(son.length / 2)].t) : '', ad(son.at(-1).t)],
    etiket: `Son ${son.length} gecenin uykusu: ${son.map((g) => `${ondalik(g.saat)} saat`).join(', ')}` });
}
