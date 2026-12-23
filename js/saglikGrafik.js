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
 * tur: 'sutun' (y), 'aralik' (alt–ust), 'cizgi' (y)
 * deger(t): sutun ve cizgide sayı ya da null; aralikta { alt, ust } ya da null
 * eks: eksen(); yazE: eksen sayısının yazısı; yaz(t): günün değeri (ekran okuyucu); hedef: { y, ad } ya da null
 */
export function gunGrafik({ tur = 'sutun', gunler, bugun, deger, eks, yazE = String, yaz, hedef = null, secili = null, ad = '', yukseklik = 180, bant = null }) {
  const y = (v) => kis(((v - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100), n = gunler.length;
  const cizgiler = eks.cizgi.map((v) => `<span class="sgr-cizgi" style="bottom:${y(v).toFixed(2)}%"><em>${esc(yazE(v))}</em></span>`).join('');
  const hedefH = hedef ? `<span class="sgr-hedef" style="bottom:${y(hedef.y).toFixed(2)}%"><em>${esc(hedef.ad)}</em></span>` : '';
  const bantH = bant ? `<span class="sgr-bant" style="bottom:${y(bant[0]).toFixed(2)}%;height:${(y(bant[1]) - y(bant[0])).toFixed(2)}%"></span>` : '';
  const nokta = [];
  const sutunlar = gunler.map((t, i) => {
    const d = deger(t), var_ = tur === 'aralik' ? !!d : Number.isFinite(d), s = t === secili ? ' secili' : '';
    if (!var_) return `<span class="sgr-gun bos${s}" data-gun="${t}"></span>`;
    if (tur === 'cizgi') nokta.push([((i + 0.5) / n) * 100, 100 - y(d)]);
    const [a, b] = tur === 'aralik' ? [y(d.alt), y(d.ust)] : [0, y(d)];
    return `<span class="sgr-gun${s}" data-gun="${t}">${tur === 'cizgi' ? `<b style="bottom:${b.toFixed(2)}%"></b>` : `<i style="bottom:${a.toFixed(2)}%;height:${Math.max(2.5, b - a).toFixed(2)}%"></i>`}</span>`;
  }).join('');
  const yol = nokta.length > 1 ? `<svg class="sgr-yol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${nokta.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L')}"/></svg>` : '';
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
/** Kutunun içindeki küçük hâli: son 7 gün, altında gün harfleri; bugün dolu, ötekiler sönük. Dokunma yok, kutu zaten düğme. */
export function mini({ tur = 'sutun', gunler, bugun, deger, alt = 0, ust = null, hedef = null }) {
  const l = gunler.map(deger), s = l.flatMap((d) => (d == null ? [] : typeof d === 'object' ? [d.alt, d.ust] : [d])).filter(Number.isFinite);
  if (!s.length) return '';
  const u = ust ?? Math.max(...s, hedef ?? -Infinity), a = alt ?? Math.min(...s), y = (v) => kis(((v - a) / (u - a || 1)) * 100, 0, 100), n = gunler.length;
  const p = tur === 'cizgi' ? l.map((d, i) => (Number.isFinite(d) ? [((i + 0.5) / n) * 100, 100 - y(d)] : null)).filter(Boolean) : [];
  return `<span class="sgm sgm-${tur}" aria-hidden="true"><span class="sgm-alan">${hedef != null ? `<s style="bottom:${y(hedef).toFixed(1)}%"></s>` : ''}${p.length > 1 ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${p.map((x) => x.map((z) => z.toFixed(1)).join(' ')).join('L')}"/></svg>` : ''}${l.map((d, i) => {
    const c = gunler[i] === bugun ? ' class="son"' : '';
    if (d == null || (typeof d === 'number' && !Number.isFinite(d))) return `<i${c}></i>`;
    const [x0, x1] = typeof d === 'object' ? [y(d.alt), y(d.ust)] : [0, y(d)];
    return `<i${c}>${tur === 'cizgi' ? `<b style="bottom:${x1.toFixed(1)}%"></b>` : `<u style="bottom:${x0.toFixed(1)}%;height:${Math.max(6, x1 - x0).toFixed(1)}%"></u>`}</i>`;
  }).join('')}</span><span class="sgm-ad">${gunler.map((t) => `<em${t === bugun ? ' class="son"' : ''}>${gunKisa(t).charAt(0)}</em>`).join('')}</span></span>`;
}

// ---------- Uyku evreleri ----------
export const EVRE = { u: 'Uyanık', r: 'REM', h: 'Hafif', d: 'Derin' };
const SIRA = ['u', 'r', 'h', 'd'];
const dk = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
/** Saf: 'h40 d55 …' → [{ k, bas, dk }] (bas: yatıştan dakika) */
export function evreParcalari(c) { let b = 0; return String(c || '').split(' ').filter(Boolean).map((x) => { const p = { k: x[0], bas: b, dk: +x.slice(1) }; b += p.dk; return p; }); }
/** Gece çizimi: evreler dört katta, altta gerçek saatler. Evre yoksa tek uyku şeridi. kucuk: kutudaki hâli (kat adı yok) */
export function geceCizimi(u, { kucuk = false } = {}) {
  if (!u?.yatis || !u?.kalkis) return '';
  const bas = dk(u.yatis), sure = ((dk(u.kalkis) - bas + 1440) % 1440) || 1440, l = evreParcalari(u.evre?.c), top = l.reduce((a, x) => a + x.dk, 0) || sure;
  const x = (d) => ((d / top) * 100).toFixed(2), saatler = [];
  const adim = sure > 480 ? 120 : sure > 180 ? 120 : 60;
  for (let d = Math.ceil(bas / adim) * adim; d < bas + sure; d += adim) { const p = ((d - bas) / sure) * 100; if (p > 13 && p < 87) saatler.push([p, `${String(Math.floor((d % 1440) / 60)).padStart(2, '0')}.${String(d % 60).padStart(2, '0')}`]); }
  const nokta = (s) => s.replace(':', '.'), govde = l.length
    ? `<div class="gc-katlar">${kucuk ? '' : SIRA.map((k) => `<span class="gc-kat" style="grid-row:${SIRA.indexOf(k) + 1}"></span>`).join('')}${l.map((p) => `<i class="gc-${p.k}" style="left:${x(p.bas)}%;width:${x(p.dk)}%;top:${SIRA.indexOf(p.k) * 25}%"></i>`).join('')}</div>`
    : '<div class="gc-katlar tek"><i class="gc-h" style="left:0;width:100%;top:0"></i></div>';
  return `<div class="gc${kucuk ? ' kucuk' : ''}" role="img" aria-label="${esc(`${nokta(u.yatis)} ile ${nokta(u.kalkis)} arası uyku`)}">${govde}
    <div class="gc-saat"><b>${nokta(u.yatis)}</b>${saatler.map(([p, s]) => `<span style="left:${p.toFixed(1)}%">${s}</span>`).join('')}<b>${nokta(u.kalkis)}</b></div></div>`;
}
/** Evre süreleri: [{ k, ad, dk, oran }] (oran: uyku içindeki pay; uyanık ayrı) */
export function evreSureleri(u) {
  const e = u?.evre;
  if (e) { const top = e.d + e.r + e.h; return [['d', e.d], ['r', e.r], ['h', e.h], ['u', e.u]].filter(([k, v]) => v > 0 || k !== 'u').map(([k, v]) => ({ k, ad: EVRE[k], dk: v, oran: k === 'u' || !top ? null : Math.round((v / top) * 100) })); }
  // Eski kayıtta yalnız yüzde var: süre toplamdan
  if (u?.derin == null || !(u.saat > 0) || (!u.derin && !u.rem)) return [];
  const t = u.saat * 60, d = (t * u.derin) / 100, r = (t * u.rem) / 100;
  return [['d', d, u.derin], ['r', r, u.rem], ['h', t - d - r, 100 - u.derin - u.rem]].map(([k, v, o]) => ({ k, ad: EVRE[k], dk: Math.round(v), oran: o }));
}
