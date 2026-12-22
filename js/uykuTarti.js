// Diyetisyen denetimi, yenilik (17 Aralık, docs/DIYETISYEN_DENETIMI.md): uyku ve tartı.
// Kısa uykudan (< 7 saat, saglik.js UYKU_BANDI.alt) sonraki sabahlarda tartının trendden sapması, yeterli uykudan sonrakilerle
// karşılaştırılır. Neden-sonuç iddiası yok: az uyku iştahı açar (grelin artar, leptin azalır; Spiegel K ve ark. Ann Intern Med
// 2004;141:846) ve kısa uykuda yağ yerine yağsız kütle kaybı artar (Nedeltcheva AV ve ark. Ann Intern Med 2010;153:435).
// Saf veri işlevi ve kart; yalnız İlerleme > Kilo kullanır. Uyku kaydı yoksa kart yok.
import { store, anahtar, gunEkle } from './store.js';
import { trend } from './calc.js';
import { UYKU_BANDI } from './saglik.js';
import { anlatDugmesi, ondalik, isaretli, esc, tarihYaz } from './ui.js';
import { gunEtiketi } from './charts.js';
import { simgeKutusu } from './simgeler.js';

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

// Kart: tek cümlelik cevap, son 14 gecenin sütunları (7 saat çizgisi), altında iki değer: kısa gece sayısı ve ertesi sabah farkı
export function uykuTartiKarti(v) {
  if (!v) return '';
  // Mutlak sapma hızlı kayıpta trendin gerisinde kaldığı için yanıltır; yalnız iki grubun farkı gösterilir
  const sabah = v.fark == null ? 'az veri' : Math.abs(v.fark) < 0.05 ? 'fark yok' : `${isaretli(v.fark)} kg`;
  return `<section class="kart genis uyku-tarti-kart" data-tur="uykuTarti">
      <div class="kart-bas">${simgeKutusu('oruc', 32)}<h2>Uyku ve tartı</h2>${anlatDugmesi('uyku-tarti', 'Uyku ve tartı')}</div>
      <p class="ut-soz"><b>${ondalik(v.ort)}</b><small>saat ort.</small></p>
      <div class="g-cizim ut-cizim" data-uyku-tarti-grafik></div>
      <div class="ut-iki"><p class="kisa"><b>${v.kisaGece}/${v.geceler.length}</b> kısa gece</p><p>Ertesi sabah <b>${sabah}</b></p></div>
      <p class="tk-oneri">${esc(uykuTartiOnerisi(v))}</p>
    </section>`;
}

// Son 14 gecenin sütunları: 7 saat çizgisi hepsinin üstünden geçer, kısa gece ayrı renk; dokununca gece ve süre
// (js/views/ilerleme.js yerleştirir, etkileşim charts.js grafikBagla)
export function uykuTartiGrafigi(v, genislik = 328, bugun = anahtar()) {
  const son = v.geceler.slice(-UYKU_TARTI.cizim), ad = (t) => (t === bugun ? 'Bugün' : tarihYaz(t, true)), f = (x) => x.toFixed(1);
  const W = Math.max(220, Math.round(genislik)), H = 164, ust = 22, alt = H - 26, n = son.length, yuva = W / n, w = Math.min(26, yuva * 0.72);
  const tavan = Math.max(UYKU_BANDI.alt, ...son.map((g) => g.saat)) * 1.04, y = (h) => alt - (h / tavan) * (alt - ust), hy = y(UYKU_BANDI.alt);
  const saat = (h) => `${ondalik(h)} saat`;
  return `<svg class="g-svg ut" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Son ${n} gecenin uykusu: ${son.map((g) => saat(g.saat)).join(', ')}`)}" tabindex="0" data-g-etkilesim>`
    + son.map((g, i) => `<rect class="ut-gece" x="${f(yuva * (i + 0.5) - w / 2)}" y="${f(y(g.saat))}" width="${f(w)}" height="${f(alt - y(g.saat))}" rx="${f(Math.min(10, w / 2.4))}" style="--i:${i};fill:var(${g.kisa ?? g.saat < UYKU_BANDI.alt ? '--ut-kisa' : '--ut-yeterli'})"/>`).join('')
    + `<line class="g-hedef-cizgi" x1="0" x2="${W}" y1="${f(hy)}" y2="${f(hy)}"/><text class="hs-hedef-yazi" x="0" y="${ust - 10}">${UYKU_BANDI.alt} saat</text>`
    + `<text class="ilg-x" x="0" y="${H - 6}" text-anchor="start">${esc(ad(son[0].t))}</text><text class="ilg-x simdi" x="${W}" y="${H - 6}" text-anchor="end">${esc(ad(son.at(-1).t))}</text>`
    + son.map((g, i) => `<rect class="g-isabet" data-i="${i}" data-x="${f(yuva * (i + 0.5))}" data-y="${f(y(g.saat))}" data-etiket="${esc(gunEtiketi(g.t))}" data-deger="${esc(saat(g.saat))}" data-durum="${g.saat < UYKU_BANDI.alt ? 'Hedefin altında' : 'Hedefte'}" x="${f(yuva * i)}" y="0" width="${f(yuva)}" height="${alt}"/>`).join('') + '</svg>';
}
