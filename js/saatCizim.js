// Saat çizimi: Ayarlar'daki saat kartı ve "Saatini bağla" akışı. Kadranda yalnız gerçek kayıt yazar (bugünün adımı, son
// gecenin uykusu); kayıt yoksa halkalar boştur, sayı uydurulmaz. Saf: durum içeri, SVG dışarı.
import { sayi, esc } from './ui.js';

const yay = (r, oran) => { const c = 2 * Math.PI * r; return `stroke-dasharray="${(c * Math.max(0, Math.min(1, oran))).toFixed(1)} ${c.toFixed(1)}"`; };
const saDk = (saat) => { const dk = Math.round(saat * 60); return `${Math.floor(dk / 60)}s ${String(dk % 60).padStart(2, '0')}`; };

/** Kadranın verisi: { adim, hedef, uyku (saat) } */
export function kadranVerisi(s, bugun, hedef) {
  const g = s.gunler?.[bugun], u = (s.saglikVeri?.uyku || []).at(-1);
  return { adim: g?.adim || 0, hedef, uyku: u && (u.t === bugun) && u.saat > 0 ? u.saat : 0 };
}

let no = 0;
/** v: { adim, hedef, uyku } ya da null (bağlı değil). telefon: saat yerine telefon gövdesi (adımı telefon sayıyor) */
export function saatCiz(v = null, { boy = 150, telefon = false, sinif = '' } = {}) {
  const id = `sc${++no}`;
  const dolu = !!v && (v.adim > 0 || v.uyku > 0);
  const etiket = dolu ? [v.adim ? `Bugün ${sayi(v.adim)} adım` : '', v.uyku ? `uyku ${saDk(v.uyku).replace('s ', ' saat ')} dakika` : ''].filter(Boolean).join(', ') : '';
  const kadran = `
    <g fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(-90 60 80)">
      <circle cx="60" cy="80" r="39" class="sc-iz"/>${v?.adim ? `<circle cx="60" cy="80" r="39" stroke="url(#${id}a)" ${yay(39, v.adim / (v.hedef || 8000))}/>` : ''}
      <circle cx="60" cy="80" r="28" class="sc-iz"/>${v?.uyku ? `<circle cx="60" cy="80" r="28" stroke="#FFC857" ${yay(28, v.uyku / 8)}/>` : ''}
    </g>
    ${v?.adim ? `<text x="60" y="${v.uyku ? 79 : 85}" class="sc-sayi" font-size="${v.adim > 9999 ? 12 : 14}">${esc(sayi(v.adim))}</text>` : ''}
    ${v?.uyku ? `<text x="60" y="${v.adim ? 93 : 85}" class="sc-uyku" font-size="${v.adim ? 10.5 : 14}">${saDk(v.uyku)}</text>` : ''}
    ${!dolu ? '<path d="M50 80h5l3-7 5 14 3-7h4" fill="none" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : ''}`;
  return `<svg class="saat-ciz ${sinif}" width="${Math.round(boy * 0.75)}" height="${boy}" viewBox="0 0 120 160" ${etiket ? `role="img" aria-label="${esc(etiket)}"` : 'aria-hidden="true"'}>
    <defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8CF5BE"/><stop offset="1" stop-color="#22B573"/></linearGradient>
      <linearGradient id="${id}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DDE4EE"/><stop offset=".5" stop-color="#8894A8"/><stop offset="1" stop-color="#C3CCDA"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1B2434"/><stop offset=".5" stop-color="#3A475E"/><stop offset="1" stop-color="#1B2434"/></linearGradient></defs>
    ${telefon ? `<rect x="14" y="3" width="92" height="154" rx="20" fill="url(#${id}k)"/><rect x="18" y="7" width="84" height="146" rx="16.5" fill="#0A0F1A"/><rect x="48" y="13" width="24" height="5" rx="2.5" fill="#222C3E"/><g transform="translate(9.6 12.8) scale(.84)">${kadran}</g>`
    : `<path d="M36 34 40 2h40l4 32zM36 126l4 32h40l4-32z" fill="url(#${id}s)"/><rect x="112" y="68" width="5" height="22" rx="2.5" fill="#8894A8"/>
      <circle cx="60" cy="80" r="54" fill="url(#${id}k)"/><circle cx="60" cy="80" r="49.5" fill="#0A0F1A"/>${kadran}`}
  </svg>`;
}
