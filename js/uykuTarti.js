// Diyetisyen denetimi, yenilik (17 Aralık, docs/DIYETISYEN_DENETIMI.md): uyku ve tartı.
// Kısa uykudan (< 7 saat, saglik.js UYKU_BANDI.alt) sonraki sabahlarda tartının trendden sapması, yeterli uykudan sonrakilerle
// karşılaştırılır. Neden-sonuç iddiası yok: az uyku iştahı açar (grelin artar, leptin azalır; Spiegel K ve ark. Ann Intern Med
// 2004;141:846) ve kısa uykuda yağ yerine yağsız kütle kaybı artar (Nedeltcheva AV ve ark. Ann Intern Med 2010;153:435).
// Saf veri işlevi ve kart; yalnız İlerleme > Kilo kullanır. Uyku kaydı yoksa kart yok.
import { store, anahtar, gunEkle } from './store.js';
import { trend } from './calc.js';
import { UYKU_BANDI } from './saglik.js';
import { ondalik, isaretli, esc } from './ui.js';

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
  if (v.fark != null && v.fark >= UYKU_TARTI.belirgin) return `Kısa gecelerden sonra tartı ortalama ${ondalik(v.fark)} kg daha yüksek. Bu çoğunlukla su ve iştahtır, yağ değil; ${UYKU_BANDI.alt} saat uyumak tartıyı da sakinleştirir.`;
  if (v.fark != null) return 'Uyku süren tartını belirgin oynatmıyor. Yine de 7 saatin altındaki gecelerde iştah artar; akşam ekranı erken kapat.';
  if (!v.kisaGece) return `Son ${v.geceler.length} gecenin hepsi ${UYKU_BANDI.alt} saat ve üstü; uyku diyetinin parçası, böyle devam.`;
  return `${v.geceler.length} gecenin ${v.kisaGece} tanesi ${UYKU_BANDI.alt} saatin altında. Kısa gecelerden sonra iştah artar; yatış saatini 30 dakika öne al.`;
}

// Kart: ortalama uyku, son 14 gecenin çubukları (7 saat çizgisi), iki karşılaştırma kutusu, tek öneri
export function uykuTartiKarti(v) {
  if (!v) return '';
  const son = v.geceler.slice(-UYKU_TARTI.cizim);
  const ust = 10;
  const yuz = (h) => `${Math.round((Math.min(h, ust) / ust) * 100)}%`;
  // Mutlak sapma hızlı kayıpta trendin gerisinde kaldığı için yanıltır; yalnız iki grubun farkı gösterilir
  const kutu = (sinif, ad, deger, alt) => `<div class="ut-kutu ${sinif}"><span>${ad}</span><b>${deger}</b><small>${alt}</small></div>`;
  return `<section class="kart genis uyku-tarti-kart" data-tur="uykuTarti">
      <div class="kart-bas"><h2>Uyku ve tartı</h2><span class="sag ut-ort"><b>${ondalik(v.ort)}</b> saat ortalama</span></div>
      <div class="ut-cubuklar" role="img" aria-label="${esc(`Son ${son.length} gecenin uykusu: ${son.map((g) => `${ondalik(g.saat)} saat`).join(', ')}`)}" style="--ut-cizgi:${yuz(UYKU_BANDI.alt)}">
        ${son.map((g) => `<i class="${g.kisa ? 'kisa' : ''}${g.sapma != null ? ' tartili' : ''}" style="height:${yuz(g.saat)}"></i>`).join('')}
      </div>
      <div class="ut-lejant" aria-hidden="true"><span class="ut-l kisa">${UYKU_BANDI.alt} saatten az</span><span class="ut-l">${UYKU_BANDI.alt} saat ve üstü</span><span class="ut-l cizgi">${UYKU_BANDI.alt} saat</span></div>
      <div class="ut-kutular">${kutu('kisa', 'Kısa gece', `${v.kisaGece}<small>/${v.geceler.length}</small>`, `${UYKU_BANDI.alt} saatten az`)}${kutu('', 'Kısa geceden sonraki sabah',
        v.fark != null ? `${isaretli(v.fark)}<small> kg</small>` : '–', v.fark != null ? 'yeterli uykuya göre tartı' : 'karşılaştırma için az sabah')}</div>
      <p class="tk-oneri">${esc(uykuTartiOnerisi(v))}</p>
    </section>`;
}
