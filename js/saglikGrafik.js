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
/** Saf: noktalardan geçen, aralarında taşma yapmayan yumuşak eğri (Fritsch–Carlson); ölçülen değer değişmez */
export function yumusak(p) {
  const n = p.length, f = (x) => +x.toFixed(2); if (n < 2) return '';
  const e = [], m = []; for (let i = 0; i < n - 1; i++) e.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0] || 1));
  for (let i = 0; i < n; i++) m.push(i === 0 ? e[0] : i === n - 1 ? e[n - 2] : e[i - 1] * e[i] <= 0 ? 0 : (2 * e[i - 1] * e[i]) / (e[i - 1] + e[i]));
  return `M${f(p[0][0])} ${f(p[0][1])}${p.slice(1).map((q, i) => { const a = p[i], d = (q[0] - a[0]) / 3; return `C${f(a[0] + d)} ${f(a[1] + m[i] * d)} ${f(q[0] - d)} ${f(q[1] - m[i + 1] * d)} ${f(q[0])} ${f(q[1])}`; }).join('')}`;
}
// Art arda günler tek parça; kayıtsız gün çizgiyi keser
const gunParcalari = (l, y) => { const o = []; let once = -2; l.forEach((d, i) => { if (!Number.isFinite(d)) return; if (once !== i - 1) o.push([]); o.at(-1).push([((i + 0.5) / l.length) * 100, y(d)]); once = i; }); return o; };
let sira = 0;
// parca: [[x, y]] listeleri (100'lük alan). Tek başına kalan ölçüm çizgi olmaz, noktası durur
function cizgiHtml(parca, { duz = false, sinif = 'sgr-yol', renk = null } = {}) { // renk: [[yükseklik %, sınıf]] çizginin yüksekliğe göre rengi
  const l = parca.filter((x) => x.length > 1); if (!l.length) return '';
  const no = ++sira, yollar = l.map((x) => (duz ? `M${x.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L')}` : yumusak(x)));
  return `<svg class="${sinif}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg${no}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sgr-d1"/><stop offset="1" class="sgr-d2"/></linearGradient>${renk ? `<linearGradient id="sh${no}" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="0">${renk.map(([y, c]) => `<stop offset="${kis(y, 0, 100).toFixed(1)}%" class="${c}"/>`).join('')}</linearGradient>` : ''}</defs>
    ${l.map((x, i) => `<path class="sgr-dolgu" fill="url(#sg${no})" d="${yollar[i]}L${x.at(-1)[0].toFixed(2)} 100L${x[0][0].toFixed(2)} 100Z"/>`).join('')}<path class="sgr-hat"${renk ? ` style="stroke:url(#sh${no})"` : ''} d="${yollar.join('')}"/></svg>`;
}
/**
 * tur: 'sutun' (sıfırdan toplam), 'aralik' (günün en düşüğü ve en yükseği, ort verilirse ortasında çizgi), 'nokta' (günde tek ölçüm:
 * ölçümlerden geçen ince çizgi ve altında solan dolgu; yalnız art arda günler bağlanır, kayıtsız gün boş kalır)
 * deger(t): sutun ve noktada sayı ya da null; aralikta { alt, ust, ort? } ya da null
 * eks: eksen(); yazE: eksen sayısının yazısı; yaz(t): günün değeri (ekran okuyucu); hedef: { y, ad } ya da null; dolgu(t): sütunun zemini (evre payı)
 */
export function gunGrafik({ tur = 'sutun', gunler, bugun, deger, eks, yazE = String, yaz, hedef = null, secili = null, ad = '', yukseklik = 180, dolgu = null }) {
  const y = (v) => kis(((v - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100), n = gunler.length;
  const cizgiler = eks.cizgi.map((v) => `<span class="sgr-cizgi" style="bottom:${y(v).toFixed(2)}%"><em>${esc(yazE(v))}</em></span>`).join('');
  const hedefH = hedef ? `<span class="sgr-hedef" style="bottom:${y(hedef.y).toFixed(2)}%"><em>${esc(hedef.ad)}</em></span>` : '';
  const sutunlar = gunler.map((t, i) => {
    const d = deger(t), var_ = tur === 'aralik' ? !!d : Number.isFinite(d), s = t === secili ? ' secili' : '';
    if (!var_) return `<span class="sgr-gun bos${s}" data-gun="${t}"></span>`;
    const [a, b] = tur === 'aralik' ? [y(d.alt), y(d.ust)] : [0, y(d)];
    return `<span class="sgr-gun${s}" data-gun="${t}">${tur === 'nokta' ? `<b style="bottom:${b.toFixed(2)}%"></b>` : `<i style="bottom:${a.toFixed(2)}%;height:${Math.max(2.5, b - a).toFixed(2)}%${dolgu?.(t) ? `;background:${dolgu(t)}` : ''}"></i>${tur === 'aralik' && d.ort > d.alt && d.ort < d.ust ? `<s style="bottom:${y(d.ort).toFixed(2)}%"></s>` : ''}`}</span>`;
  }).join('');
  const yol = tur === 'nokta' ? cizgiHtml(gunParcalari(gunler.map(deger), (d) => 100 - y(d))) : '';
  const dolu = gunler.filter((t) => (tur === 'aralik' ? deger(t) : Number.isFinite(deger(t))));
  const oku = secili && dolu.includes(secili) ? `${tarihYaz(secili)}: ${yaz(secili)}` : `${dolu.length} gün kayıtlı`;
  return `<div class="sgr sgr-t-${tur}${n > 8 ? ' uzun' : ''}" data-sgr style="--n:${n};--y:${yukseklik}px">
    <div class="sgr-alan" tabindex="0" role="slider" aria-label="${esc(ad)}" aria-valuemin="1" aria-valuemax="${Math.max(1, dolu.length)}" aria-valuenow="${Math.max(1, dolu.indexOf(secili) + 1)}" aria-valuetext="${esc(oku)}">${cizgiler}${hedefH}${yol}<div class="sgr-gunler">${sutunlar}</div></div>
    <div class="sgr-adlar" aria-hidden="true">${adlar(gunler, bugun).map((x, i) => `<span class="${gunler[i] === secili ? 'secili' : ''}">${x ? `<u>${esc(x)}</u>` : ''}</span>`).join('')}</div></div>`;
}
/** Dokunma, sürükleme ve ok tuşları: sec(t) yalnız kayıtlı günle çağrılır */
export function grafikSec(kok, sec) {
  const enYakin = (alan, x) => {
    const l = [...alan.querySelectorAll('.sgr-gun:not(.bos)')];
    return l.map((g) => { const r = g.getBoundingClientRect(); return [Math.abs(r.left + r.width / 2 - x), g.dataset.gun]; }).sort((a, b) => a[0] - b[0])[0]?.[1];
  };
  let tut = null; // parmak basılıyken gün gün gezilir; seçim grafiği baştan çizdiği için olaylar kök öğede tutulur
  kok.addEventListener('pointerdown', (e) => { const a = e.target.closest?.('[data-sgr] .sgr-alan'); tut = a ? [...kok.querySelectorAll('[data-sgr] .sgr-alan')].indexOf(a) : null; });
  kok.addEventListener('pointermove', (e) => {
    if (tut == null || !e.buttons) return;
    const a = kok.querySelectorAll('[data-sgr] .sgr-alan')[tut]; if (!a) return;
    const t = enYakin(a, e.clientX); if (t && t !== a.querySelector('.sgr-gun.secili')?.dataset.gun) { if (!kok.hasPointerCapture?.(e.pointerId)) try { kok.setPointerCapture(e.pointerId); } catch { /* işaretçi bitti */ } sec(t, a.closest('[data-sgr]')); }
  });
  for (const x of ['pointerup', 'pointercancel']) kok.addEventListener(x, () => { tut = null; });
  kok.addEventListener('click', (e) => { const a = e.target.closest?.('[data-sgr] .sgr-alan'); if (!a) return; const t = enYakin(a, e.clientX); if (t) sec(t, a.closest('[data-sgr]')); });
  kok.addEventListener('keydown', (e) => {
    const a = e.target.closest?.('[data-sgr] .sgr-alan'), y = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!a || !y) return;
    e.preventDefault();
    const l = [...a.querySelectorAll('.sgr-gun:not(.bos)')].map((g) => g.dataset.gun), i = l.indexOf(a.querySelector('.sgr-gun.secili')?.dataset.gun), t = l[kis((i < 0 ? l.length : i) + y, 0, l.length - 1)];
    if (t) { const no = [...kok.querySelectorAll('.sgr-alan')].indexOf(a); sec(t, a.closest('[data-sgr]')); kok.querySelectorAll('.sgr-alan')[no]?.focus({ preventScroll: true }); }
  });
}
/** Saf: gün içi ölçümler [[dakika, değer]] → kesintisiz parçalar. Ara, ölçüm sıklığının üç katını (30–60 dk) geçince çizgi kopar */
export function seriParcalari(l) {
  const ara = l.slice(1).map((x, i) => x[0] - l[i][0]).sort((a, b) => a - b), sinir = Math.min(60, Math.max(30, 3 * (ara[Math.floor(ara.length / 2)] || 0)));
  return l.reduce((o, x) => { const p = o.at(-1); if (p && x[0] - p.at(-1)[0] <= sinir) p.push(x); else o.push([x]); return o; }, []);
}
const SAATLER = ['00', '06', '12', '18', '24'];
/** Günün gerçek ölçümleri: ince çizgi, altında solan dolgu, sürüklenen imleç (seriGez). Ölçüm olmayan saat boştur */
export function saatGrafik({ l, eks, secili = null, ad = '', yukseklik = 200, sinir = null, zirve = null, serit = [] }) { // sinir: tempo sınırları (çizgi rengi); serit: [{ bas, son, tur, simge, ad }]
  const y = (v) => kis(((v - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100), x = (d) => (d / 1440) * 100, p = seriParcalari(l), im = l.find((q) => q[0] === secili);
  const g = 7, renk = sinir ? [[y(sinir[0]) - g, 'tp-s'], [y(sinir[0]) + g, 'tp-h'], [Math.max(y(sinir[0]) + g, y(sinir[1]) - g), 'tp-h'], [y(sinir[1]) + g, 'tp-o'], [Math.max(y(sinir[1]) + g, y(sinir[2]) - g), 'tp-o'], [y(sinir[2]) + g, 'tp-y']] : null;
  return `<div class="sgr saatli" style="--y:${yukseklik}px"><div class="sgr-alan" data-sgr-seri tabindex="0" role="slider" aria-label="${esc(ad)}" aria-valuemin="0" aria-valuemax="1440" aria-valuenow="${secili ?? 0}" aria-valuetext="${im ? `${saatYaz(im[0])}, ${im[1]}` : ''}">${eks.cizgi.map((v) => `<span class="sgr-cizgi" style="bottom:${y(v).toFixed(2)}%"><em>${v}</em></span>`).join('')}
    ${cizgiHtml(p.map((q) => q.map(([d, v]) => [x(d), 100 - y(v)])), { duz: true, renk })}${zirve ? `<span class="sgr-zirve${x(zirve.an) > 80 ? ' sag' : x(zirve.an) < 20 ? ' sol' : ''}" style="left:${x(zirve.an).toFixed(2)}%;bottom:${y(zirve.v).toFixed(2)}%"><b>${zirve.v}</b><em>${saatYaz(zirve.an)}</em></span>` : ''}${p.filter((q) => q.length === 1).map(([[d, v]]) => `<span class="sgr-tek" style="left:${x(d).toFixed(2)}%;bottom:${y(v).toFixed(2)}%"></span>`).join('')}
    ${im ? `<span class="sgr-imlec" style="left:${x(im[0]).toFixed(2)}%"><b style="bottom:${y(im[1]).toFixed(2)}%"></b></span>` : ''}</div>
    ${serit.length ? `<div class="sgr-serit" aria-hidden="true">${serit.map((q) => `<i class="${q.tur}" style="left:${x(q.bas).toFixed(2)}%;width:${Math.max(1.5, x(q.son) - x(q.bas)).toFixed(2)}%"><span>${q.simge}</span></i>`).join('')}</div>` : ''}
    <div class="sgr-saatler" aria-hidden="true">${SAATLER.map((h) => `<span>${h}</span>`).join('')}</div></div>`;
}
/** Haftalık ortalamaların küçük gidişi: v değerler, hafta kaç hafta önce olduğu; ilk ve son nokta işaretli */
export function gidisCizgi(v, hafta) {
  const a = Math.min(...v), u = Math.max(...v), pay = Math.max((u - a) * .25, Math.abs(u) * .02, .1), n = hafta[0] || 1, y = (d) => 100 - ((d - a + pay) / (u - a + 2 * pay)) * 100, p = v.map((d, i) => [((n - hafta[i]) / n) * 100, y(d)]);
  return `<div class="ek-cizgi" aria-hidden="true">${cizgiHtml([p])}${[p[0], p.at(-1)].map((q, i) => `<b class="${i ? 'son' : ''}" style="left:${q[0].toFixed(1)}%;bottom:${(100 - q[1]).toFixed(1)}%"></b>`).join('')}</div>`;
}
export const saatYaz = (d) => `${String(Math.floor(d / 60)).padStart(2, '0')}.${String(d % 60).padStart(2, '0')}`;
/** Gün içi grafikte parmak ve ok tuşları: sec([dakika, değer]) en yakın ölçümle çağrılır; grafik baştan çizilmez */
export function seriGez(kok, al, sec) {
  const yaz = (a, q) => { const { l, eks } = al(), i = a.querySelector('.sgr-imlec'); if (!q || !i || !l) return; i.style.left = `${((q[0] / 1440) * 100).toFixed(2)}%`; i.firstElementChild.style.bottom = `${kis(((q[1] - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100).toFixed(2)}%`; a.setAttribute('aria-valuenow', q[0]); a.setAttribute('aria-valuetext', `${saatYaz(q[0])}, ${q[1]}`); sec(q); };
  const git = (e) => { const a = e.target.closest?.('[data-sgr-seri]'); if (!a || !al().l) return; const r = a.getBoundingClientRect(), d = ((e.clientX - r.left) / r.width) * 1440; yaz(a, al().l.reduce((o, q) => (Math.abs(q[0] - d) < Math.abs(o[0] - d) ? q : o))); };
  kok.addEventListener('pointerdown', git);
  kok.addEventListener('pointermove', (e) => { if (e.buttons) git(e); });
  kok.addEventListener('keydown', (e) => { const a = e.target.closest?.('[data-sgr-seri]'), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!a || !k) return; e.preventDefault(); const { l } = al(), i = l.findIndex((q) => q[0] === +a.getAttribute('aria-valuenow')); yaz(a, l[kis((i < 0 ? l.length : i) + k, 0, l.length - 1)]); });
}
/** Kutudaki gün içi çizgi: bugünün ölçümleri, saat adlarıyla */
export function miniSeri({ l, eks }) {
  if (l.length < 2) return '';
  const y = (v) => 100 - kis(((v - eks.alt) / (eks.ust - eks.alt)) * 100, 0, 100), s = l.at(-1);
  return `<span class="sgm sgm-nokta sayili" aria-hidden="true"><span class="sgm-olcek"><q>${eks.ust}</q><q>${eks.alt}</q></span><span class="sgm-alan">${cizgiHtml(seriParcalari(l).map((q) => q.map(([d, v]) => [(d / 1440) * 100, y(v)])), { duz: true })}<b class="sgm-son" style="left:${((s[0] / 1440) * 100).toFixed(1)}%;bottom:${(100 - y(s[1])).toFixed(1)}%"></b></span><span class="sgm-ad saat">${SAATLER.map((h) => `<em>${h}</em>`).join('')}</span></span>`;
}
/** Kutunun içindeki küçük hâli: son 7 gün, altında gün harfleri; bugün dolu, ötekiler sönük. Ölçeği iç ekranla aynıdır (eks);
 *  aralık ve noktada ölçek sayıları yazılır, küçük oynama büyük görünmesin. Dokunma yok, kutu zaten düğme. */
export function mini({ tur = 'sutun', gunler, bugun, deger, eks = null, hedef = null, yazE = String }) {
  const l = gunler.map(deger), s = l.flatMap((d) => (d == null ? [] : typeof d === 'object' ? [d.alt, d.ust] : [d])).filter(Number.isFinite);
  if (!s.length) return '';
  const a = eks?.alt ?? 0, u = eks?.ust ?? Math.max(...s, hedef ?? -Infinity), y = (v) => kis(((v - a) / (u - a || 1)) * 100, 0, 100), sayili = tur !== 'sutun';
  return `<span class="sgm sgm-${tur}${sayili ? ' sayili' : ''}" aria-hidden="true">${sayili ? `<span class="sgm-olcek"><q>${yazE(u)}</q><q>${yazE(a)}</q></span>` : ''}<span class="sgm-alan">${tur === 'nokta' ? cizgiHtml(gunParcalari(l, (d) => 100 - y(d))) : ''}${hedef != null ? `<s style="bottom:${y(hedef).toFixed(1)}%"></s>` : ''}${l.map((d, i) => {
    const c = gunler[i] === bugun ? ' class="son"' : '';
    if (d == null || (typeof d === 'number' && !Number.isFinite(d))) return `<i${c}></i>`;
    const [x0, x1] = typeof d === 'object' ? [y(d.alt), y(d.ust)] : [0, y(d)];
    return `<i${c}>${tur === 'nokta' ? `<b style="bottom:${x1.toFixed(1)}%"></b>` : `<u style="bottom:${x0.toFixed(1)}%;height:${Math.max(6, x1 - x0).toFixed(1)}%"></u>`}</i>`;
  }).join('')}</span><span class="sgm-ad">${gunler.map((t) => `<em${t === bugun ? ' class="son"' : ''}>${gunKisa(t).charAt(0)}</em>`).join('')}</span></span>`;
}
