// Sağlık ve Uyku ekranlarının gün gün grafiği (24 Aralık, kullanıcı: "grafikler ... rastgele cizim gibi"). Kural: her grafik
// hangi gün, hangi ölçek ve hangi değer olduğunu söyler. Altta gün adları, sağda ölçek sayıları, varsa hedef çizgisi adıyla;
// dokunulan gün seçilir ve değeri ekranın büyük sayısına yazılır (seçimi açan ekran yönetir). Saf: durum içeri, HTML dışarı.
import { esc, gunKisa, tarihYaz } from './ui.js';
import { gunEkle } from './store.js';

const kis = (x, a, b) => Math.max(a, Math.min(b, x));
/** Bugün en sağda olmak üzere son n gün */
export const sonGunler = (bugun, n = 7) => Array.from({ length: n }, (_, i) => gunEkle(bugun, i - n + 1));
/** Yuvarlak eksen: { alt, ust, adim, cizgi: [değer] }; en çok 4 çizgi */
export function eksen(degerler, { alt = null, ust = null, enAz = 0 } = {}) {
  const l = degerler.filter(Number.isFinite), a0 = alt ?? Math.min(...l), u0 = Math.max(ust ?? -Infinity, ...l, a0 + enAz);
  const ham = (u0 - a0 || 1) / 3, k = 10 ** Math.floor(Math.log10(ham)), adim = [1, 2, 2.5, 5, 10].map((x) => x * k).find((x) => x >= ham);
  const a = alt ?? Math.floor(a0 / adim) * adim, u = Math.max(a + adim, Math.ceil((u0 - 1e-9) / adim) * adim), cizgi = [];
  for (let x = a; x <= u + 1e-9; x += adim) cizgi.push(Math.round(x * 1000) / 1000);
  return { alt: a, ust: u, adim, cizgi };
}
// Gün adları: 7 günde hepsi (bugün "Bugün"), uzun dönemde haftada bir tarih
function adlar(tl, bugun) {
  const n = tl.length;
  return tl.map((t, i) => (n <= 8 ? (t === bugun ? 'Bugün' : gunKisa(t)) : (n - 1 - i) % 7 === 0 ? (t === bugun ? 'Bugün' : tarihYaz(t, true)) : ''));
}
/**
 * tur: 'sutun' (sıfırdan toplam), 'aralik' (günün en düşüğü ve en yükseği, ort verilirse ortasında çizgi), 'nokta' (tek ölçüm: nokta;
 * ince çizgi yalnız art arda günleri bağlar, kayıtsız gün boş kalır)
 * deger(t): sutun ve noktada sayı ya da null; aralikta { alt, ust, ort? } ya da null
 * eks: eksen(); yazE: eksen sayısının yazısı; yaz(t): günün değeri (ekran okuyucu); hedef: { y, ad } ya da null; dolgu(t): sütunun zemini (evre payı)
 */
export function gunGrafik({ tur = 'sutun', gunler, bugun, deger, eks, yazE = String, yaz, hedef = null, secili = null, ad = '', yukseklik = 180, bant = null, dolgu = null }) {
  const y = (v) => kis(((v - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100), n = gunler.length;
  const cizgiler = eks.cizgi.map((v) => `<span class="sgr-cizgi" style="bottom:${y(v).toFixed(2)}%"><em>${esc(yazE(v))}</em></span>`).join('');
  const hedefH = hedef ? `<span class="sgr-hedef" style="bottom:${y(hedef.y).toFixed(2)}%"><em>${esc(hedef.ad)}</em></span>` : '';
  const bantH = bant ? `<span class="sgr-bant" style="bottom:${y(bant[0]).toFixed(2)}%;height:${(y(bant[1]) - y(bant[0])).toFixed(2)}%"></span>` : '';
  const parca = []; let onceki = -2;
  const sutunlar = gunler.map((t, i) => {
    const d = deger(t), var_ = tur === 'aralik' ? !!d : Number.isFinite(d), s = t === secili ? ' secili' : '';
    if (!var_) return `<span class="sgr-gun bos${s}" data-gun="${t}"></span>`;
    if (tur === 'nokta') { if (onceki !== i - 1) parca.push([]); parca.at(-1).push([((i + 0.5) / n) * 100, 100 - y(d)]); onceki = i; }
    const [a, b] = tur === 'aralik' ? [y(d.alt), y(d.ust)] : [0, y(d)];
    return `<span class="sgr-gun${s}" data-gun="${t}">${tur === 'nokta' ? `<b style="bottom:${b.toFixed(2)}%"></b>` : `<i style="bottom:${a.toFixed(2)}%;height:${Math.max(2.5, b - a).toFixed(2)}%${dolgu?.(t) ? `;background:${dolgu(t)}` : ''}"></i>${tur === 'aralik' && d.ort > d.alt && d.ort < d.ust ? `<s style="bottom:${y(d.ort).toFixed(2)}%"></s>` : ''}`}</span>`;
  }).join('');
  const yol = parca.some((x) => x.length > 1) ? `<svg class="sgr-yol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${parca.filter((x) => x.length > 1).map((x) => `M${x.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L')}`).join('')}"/></svg>` : '';
  const dolu = gunler.filter((t) => (tur === 'aralik' ? deger(t) : Number.isFinite(deger(t))));
  const oku = secili && dolu.includes(secili) ? `${tarihYaz(secili)}: ${yaz(secili)}` : `${dolu.length} gün kayıtlı`;
  return `<div class="sgr sgr-t-${tur}${n > 8 ? ' uzun' : ''}" data-sgr style="--n:${n};--y:${yukseklik}px">
    <div class="sgr-alan" tabindex="0" role="slider" aria-label="${esc(ad)}" aria-valuemin="1" aria-valuemax="${Math.max(1, dolu.length)}" aria-valuenow="${Math.max(1, dolu.indexOf(secili) + 1)}" aria-valuetext="${esc(oku)}">${bantH}${cizgiler}${hedefH}${yol}<div class="sgr-gunler">${sutunlar}</div></div>
    <div class="sgr-adlar" aria-hidden="true">${adlar(gunler, bugun).map((x, i) => `<span class="${gunler[i] === secili ? 'secili' : ''}">${x ? `<u>${esc(x)}</u>` : ''}</span>`).join('')}</div></div>`;
}
/** Dokunma, sürükleme ve ok tuşları: sec(t) yalnız kayıtlı günle çağrılır */
export function grafikSec(kok, sec) {
  const enYakin = (alan, x) => {
    const l = [...alan.querySelectorAll('.sgr-gun:not(.bos)')];
    return l.map((g) => { const r = g.getBoundingClientRect(); return [Math.abs(r.left + r.width / 2 - x), g.dataset.gun]; }).sort((a, b) => a[0] - b[0])[0]?.[1];
  };
  kok.addEventListener('click', (e) => { const a = e.target.closest?.('[data-sgr] .sgr-alan'); if (!a) return; const t = enYakin(a, e.clientX); if (t) sec(t, a.closest('[data-sgr]')); });
  kok.addEventListener('keydown', (e) => {
    const a = e.target.closest?.('[data-sgr] .sgr-alan'), y = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!a || !y) return;
    e.preventDefault();
    const l = [...a.querySelectorAll('.sgr-gun:not(.bos)')].map((g) => g.dataset.gun), i = l.indexOf(a.querySelector('.sgr-gun.secili')?.dataset.gun), t = l[kis((i < 0 ? l.length : i) + y, 0, l.length - 1)];
    if (t) { const no = [...kok.querySelectorAll('.sgr-alan')].indexOf(a); sec(t, a.closest('[data-sgr]')); kok.querySelectorAll('.sgr-alan')[no]?.focus({ preventScroll: true }); }
  });
}
/** Günün saat saat aralığı: l [[saat, en düşük, en yüksek]]; ölçülmeyen saat boş kalır */
export function saatGrafik({ l, eks, ad = '', yukseklik = 150 }) {
  const y = (v) => kis(((v - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100), m = new Map(l.map((x) => [x[0], x]));
  return `<div class="sgr sgr-t-aralik saatli" role="img" aria-label="${esc(ad)}" style="--n:24;--y:${yukseklik}px"><div class="sgr-alan">${eks.cizgi.map((v) => `<span class="sgr-cizgi" style="bottom:${y(v).toFixed(2)}%"><em>${v}</em></span>`).join('')}
    <div class="sgr-gunler">${Array.from({ length: 24 }, (_, h) => { const x = m.get(h); return `<span class="sgr-gun${x ? '' : ' bos'}">${x ? `<i style="bottom:${y(x[1]).toFixed(2)}%;height:${Math.max(3.5, y(x[2]) - y(x[1])).toFixed(2)}%"></i>` : ''}</span>`; }).join('')}</div></div>
    <div class="sgr-saatler" aria-hidden="true">${['00.00', '06.00', '12.00', '18.00', '24.00'].map((x) => `<span>${x}</span>`).join('')}</div></div>`;
}
/** Kutunun içindeki küçük hâli: son 7 gün, altında gün harfleri; bugün dolu, ötekiler sönük. Ölçeği iç ekranla aynıdır (eks);
 *  aralık ve noktada ölçek sayıları yazılır, küçük oynama büyük görünmesin. Dokunma yok, kutu zaten düğme. */
export function mini({ tur = 'sutun', gunler, bugun, deger, eks = null, hedef = null, bant = null, yazE = String }) {
  const l = gunler.map(deger), s = l.flatMap((d) => (d == null ? [] : typeof d === 'object' ? [d.alt, d.ust] : [d])).filter(Number.isFinite);
  if (!s.length) return '';
  const a = eks?.alt ?? 0, u = eks?.ust ?? Math.max(...s, hedef ?? -Infinity), y = (v) => kis(((v - a) / (u - a || 1)) * 100, 0, 100), sayili = tur !== 'sutun';
  return `<span class="sgm sgm-${tur}${sayili ? ' sayili' : ''}" aria-hidden="true"><span class="sgm-alan">${sayili ? `<q>${yazE(u)}</q><q>${yazE(a)}</q>` : ''}${bant ? `<em class="sgm-bant" style="bottom:${y(bant[0]).toFixed(1)}%;height:${(y(bant[1]) - y(bant[0])).toFixed(1)}%"></em>` : ''}${hedef != null ? `<s style="bottom:${y(hedef).toFixed(1)}%"></s>` : ''}${l.map((d, i) => {
    const c = gunler[i] === bugun ? ' class="son"' : '';
    if (d == null || (typeof d === 'number' && !Number.isFinite(d))) return `<i${c}></i>`;
    const [x0, x1] = typeof d === 'object' ? [y(d.alt), y(d.ust)] : [0, y(d)];
    return `<i${c}>${tur === 'nokta' ? `<b style="bottom:${x1.toFixed(1)}%"></b>` : `<u style="bottom:${x0.toFixed(1)}%;height:${Math.max(6, x1 - x0).toFixed(1)}%"></u>`}</i>`;
  }).join('')}</span><span class="sgm-ad">${gunler.map((t) => `<em${t === bugun ? ' class="son"' : ''}>${gunKisa(t).charAt(0)}</em>`).join('')}</span></span>`;
}
