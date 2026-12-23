import { simgeKutusu, simgeGlif, SIMGELER as SIMGE_SETI } from './simgeler.js';
// Denge — arayüz yardımcıları: ikonlar, biçimlendirme, alt sayfa (sheet), bildirim.

// Küçük ikonlar tek aile (22 Aralık, kullanıcı: "küçük ikonları da elden geçir"): 24×24, yuvarlak uç ve köşe, nesnelerde
// yumuşak dolgulu gövde (ik-y: çizgili gövde, ik-g: çizgisiz dolgu) ve dolu ayrıntı (ik-d); yön ve eylemler yalnız çizgi.
// Büyük "Dolu kutu" simgelerinin (simgeler.js) küçük boy kardeşi. Çizgi kalınlığı boya göre CSS'te. Hepsi kendi çizimimiz.
const yol = {
  bugun: '<path class="ik-y" d="M4.5 10.6 10.4 5a2.4 2.4 0 0 1 3.2 0l5.9 5.6V17a3.4 3.4 0 0 1-3.4 3.4H7.9A3.4 3.4 0 0 1 4.5 17z"/><path d="M9.8 20.4v-3.6a2.2 2.2 0 0 1 4.4 0v3.6"/>',
  ogun: '<path d="M5 3.5v4.7a2.7 2.7 0 0 0 5.4 0V3.5M7.7 3.5v17M18 20.5v-7.3"/><path class="ik-y" d="M18 3.5v9.7h-3.8V10c0-3 1.4-5.4 3.8-6.5z"/>',
  vucut: '<circle class="ik-y" cx="12" cy="4.9" r="2.4"/><path d="M5 9.7c4.6 1.3 9.4 1.3 14 0M12 10.7v4.6M8.8 20.7l3.2-5.4 3.2 5.4"/>',
  ilerleme: '<path class="ik-g" d="M8 14.2l3.7-4 3 2.7 4.8-5.9v10.5H8z"/><path d="M4 4v13a3 3 0 0 0 3 3h13M8 14.2l3.7-4 3 2.7L19.5 7"/>',
  daha: '<g class="ik-d"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></g>',
  arti: '<path d="M12 5.5v13M5.5 12h13"/>',
  takvim: '<rect class="ik-y" x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M3.5 10h17M8 3v3.6M16 3v3.6"/><rect class="ik-d" x="13" y="13" width="3.8" height="3.8" rx="1.2"/>',
  eksi: '<path d="M5.5 12h13"/>',
  kapat: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  kilit: '<rect class="ik-y" x="4.5" y="10.3" width="15" height="10.4" rx="3.6"/><path d="M8 10.3V7.5a4 4 0 0 1 8 0v2.8"/><circle class="ik-d" cx="12" cy="15.5" r="1.6"/>',
  ara: '<circle class="ik-y" cx="10.7" cy="10.7" r="6.7"/><path d="M15.6 15.6 20.5 20.5"/>',
  barkod: '<path d="M3.5 8V6.5a3 3 0 0 1 3-3H8M16 3.5h1.5a3 3 0 0 1 3 3V8M20.5 16v1.5a3 3 0 0 1-3 3H16M8 20.5H6.5a3 3 0 0 1-3-3V16M8 8.5v7M12 8.5v7M16 8.5v7"/>',
  damla: '<path class="ik-y" d="M12 3.3c3.7 4.3 6.3 7.5 6.3 10.9a6.3 6.3 0 0 1-12.6 0c0-3.4 2.6-6.6 6.3-10.9z"/><path d="M9 14.6a3 3 0 0 0 2.7 2.7"/>',
  terazi: '<rect class="ik-y" x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M8 10.2a5.6 5.6 0 0 1 8 0M12 11.2l1.4-2.3"/>',
  // Şerit metre (Ölçüm sekmesi): gövde, merkez ve çekilmiş şerit
  serit: '<rect class="ik-y" x="3" y="4" width="14" height="14" rx="5"/><circle cx="10" cy="11" r="2.4"/><path d="M17 14.8h4.5v4.2H12.5"/>',
  mezura: '<g transform="rotate(-45 12 12)"><rect class="ik-y" x="2.4" y="7.8" width="19.2" height="8.4" rx="2.6"/><path d="M7 7.8v3.2M10.3 7.8v2.2M13.7 7.8v3.2M17 7.8v2.2"/></g>',
  alev: '<path class="ik-y" d="M12 2.8c.8 3.5 6.2 5.6 6.2 11a6.2 6.2 0 0 1-12.4.2c0-2.7 1.5-4.7 3.1-5.9.1 1.7.7 2.9 1.8 3.5C10.6 8.1 11.2 5.2 12 2.8z"/><path class="ik-d" d="M12 18.6a2.5 2.5 0 0 1-2.5-2.5c0-1.3 1.2-2.2 2.5-3.7 1.3 1.5 2.5 2.4 2.5 3.7a2.5 2.5 0 0 1-2.5 2.5z"/>',
  adim: '<path class="ik-y" d="M7.3 3.6c1.9 0 2.8 2 2.6 4.5-.1 1.8-.7 3.1-1 4.2H5.5C5.1 11 4.7 9.7 4.8 7.9 5 5.4 5.9 3.6 7.3 3.6z"/><path class="ik-y" d="M16.7 7.3c-1.9 0-2.8 2-2.6 4.5.1 1.8.7 3.1 1 4.2h3.4c.4-1.3.8-2.6.7-4.4-.2-2.5-1.1-4.3-2.5-4.3z"/><path d="M6 15.6h2.6M15.4 19.3H18"/>',
  saat: '<circle class="ik-y" cx="12" cy="12" r="8.5"/><path d="M12 7.3V12l3 2"/>',
  yildiz: '<path class="ik-y" d="M10.9 4.3a1.2 1.2 0 0 1 2.2 0l1.9 4 4.3.6a1.2 1.2 0 0 1 .7 2.1l-3.2 3 .8 4.4a1.2 1.2 0 0 1-1.8 1.3L12 17.6l-3.8 2.1a1.2 1.2 0 0 1-1.8-1.3l.8-4.4-3.2-3a1.2 1.2 0 0 1 .7-2.1l4.3-.6z"/>',
  ay: '<path class="ik-y" d="M19.9 14.5A8.3 8.3 0 1 1 9.5 4.1a6.7 6.7 0 0 0 10.4 10.4z"/>',
  sil: '<path class="ik-y" d="M6 7.5l.8 10.8a2.5 2.5 0 0 0 2.5 2.3h5.4a2.5 2.5 0 0 0 2.5-2.3L18 7.5z"/><path d="M4 7.5h16M9 7.3V5.5A1.7 1.7 0 0 1 10.7 3.8h2.6A1.7 1.7 0 0 1 15 5.5v1.8"/>',
  kalem: '<path class="ik-y" d="M4.3 19.7l.9-4.3L15.6 5a2.4 2.4 0 0 1 3.4 3.4L8.6 18.8z"/><path d="M13.5 7.1l3.4 3.4"/>',
  sol: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  sag: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  bilgi: '<circle class="ik-y" cx="12" cy="12" r="8.7"/><path d="M12 11.3v4.9"/><circle class="ik-d" cx="12" cy="7.9" r="1.2"/>',
  indir: '<path d="M12 3.8v10.8M7.6 10.3l4.4 4.4 4.4-4.4M4 16.3v.9a3.3 3.3 0 0 0 3.3 3.3h9.4a3.3 3.3 0 0 0 3.3-3.3v-.9"/>',
  yukle: '<path d="M12 14.7V3.9M7.6 8.3 12 3.9l4.4 4.4M4 16.3v.9a3.3 3.3 0 0 0 3.3 3.3h9.4a3.3 3.3 0 0 0 3.3-3.3v-.9"/>',
  kopya: '<rect class="ik-y" x="8.5" y="8.5" width="12" height="12" rx="3.6"/><path d="M5.6 15.4a2.6 2.6 0 0 1-2.1-2.6V7A3.5 3.5 0 0 1 7 3.5h5.8a2.6 2.6 0 0 1 2.6 2.1"/>',
  oynat: '<path class="ik-y" d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.2-6.4a1 1 0 0 0 0-1.8L9.5 4.7A1 1 0 0 0 8 5.6z"/>',
  duraklat: '<rect class="ik-y" x="6" y="5" width="4.4" height="14" rx="1.6"/><rect class="ik-y" x="13.6" y="5" width="4.4" height="14" rx="1.6"/>',
  tamam: '<path d="m5.5 12.7 4.3 4.3 8.7-9.3"/>',
  ampul: '<path class="ik-y" d="M12 3.2a6.3 6.3 0 0 0-3.8 11.3c.7.6 1.1 1.3 1.1 2.1v.2h5.4v-.2c0-.8.4-1.5 1.1-2.1A6.3 6.3 0 0 0 12 3.2z"/><path d="M10.2 20.5h3.6"/>',
  ayar: '<path d="M4 8h6M16 8h4M4 16h3M13 16h7"/><circle class="ik-y" cx="13" cy="8" r="2.8"/><circle class="ik-y" cx="10" cy="16" r="2.8"/>',
  kalp: '<path class="ik-y" d="M12 20s-8.2-4.8-8.2-10.5A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.2 2.7C20.2 15.2 12 20 12 20z"/>',
  aski: '<path d="M9.9 6.2a2.2 2.2 0 1 1 3 2c-.6.3-.9.7-.9 1.3v.7"/><path class="ik-y" d="M12 10.2l8.3 5.5a1.7 1.7 0 0 1-.9 3.1H4.6a1.7 1.7 0 0 1-.9-3.1z"/>',
  kupa: '<path class="ik-y" d="M4.5 8.8h12v5.7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.2a2.7 2.7 0 0 1 0 5.4h-1.3M8.5 3.5v2M12.5 3.5v2"/>',
  kup: '<path class="ik-y" d="M12 3.6l7.5 4.1v8.6L12 20.4l-7.5-4.1V7.7z"/><path d="M4.7 7.9 12 12l7.3-4.1M12 12v8.2"/>',
  ekmek: '<path class="ik-y" d="M7.3 4.5h9.4a3.8 3.8 0 0 1 2.3 6.9V17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5.6a3.8 3.8 0 0 1 2.3-6.9z"/><path d="M9.3 10.2l1.6 2.4M13.3 10.2l1.6 2.4"/>',
  yaprak: '<path class="ik-y" d="M19.8 4.2c.6 8.6-2.9 14.3-9 14.6-3.6.2-6-2.2-5.9-5.5C5.1 7.6 10.6 4.4 19.8 4.2z"/><path d="M4 20.5c1.9-4.2 4.9-7.5 9-9.5"/>',
  nefes: '<path d="M3 8.5h10.3a2.8 2.8 0 1 0-2.7-3.6M3 12.5h15a3 3 0 1 1-2.9 3.8M3 16.5h7"/>',
  mikrofon: '<rect class="ik-y" x="8.8" y="3" width="6.4" height="11.5" rx="3.2"/><path d="M5.5 11.3a6.5 6.5 0 0 0 13 0M12 17.8v3"/>',
  kamera: '<path class="ik-y" d="M8.2 6.2l.7-1a2 2 0 0 1 1.7-.9h2.8a2 2 0 0 1 1.7.9l.7 1h1.7A3.5 3.5 0 0 1 21 9.7v6.8a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 16.5V9.7a3.5 3.5 0 0 1 3.5-3.5z"/><circle cx="12" cy="13" r="3.3"/>',
  kitap: '<path class="ik-y" d="M12 6.6C10 5.1 7.2 4.5 4.5 4.7a1 1 0 0 0-1 1v11.2a1 1 0 0 0 1 1c2.7-.1 5.5.3 7.5 1.7 2-1.4 4.8-1.8 7.5-1.7a1 1 0 0 0 1-1V5.7a1 1 0 0 0-1-1c-2.7-.2-5.5.4-7.5 1.9z"/><path d="M12 6.6v13"/>',
  yenile: '<path d="M19.9 12.5a7.9 7.9 0 1 1-1-4.3M19.7 3.9v4.5h-4.5"/>',
  liste: '<path d="M10 6h10M10 12h10M10 18h10"/><g class="ik-d"><circle cx="5" cy="6" r="1.7"/><circle cx="5" cy="12" r="1.7"/><circle cx="5" cy="18" r="1.7"/></g>',
  paylas: '<path d="M8.5 10.7l7-3.9M8.5 13.3l7 3.9"/><circle class="ik-y" cx="6" cy="12" r="2.8"/><circle class="ik-y" cx="18" cy="5.6" r="2.8"/><circle class="ik-y" cx="18" cy="18.4" r="2.8"/>',
  tema: '<circle cx="12" cy="12" r="8.5"/><path class="ik-d" d="M12 6.3a5.7 5.7 0 0 1 0 11.4z"/>',
  hesap: '<rect class="ik-y" x="5" y="3" width="14" height="18" rx="4"/><path d="M8.8 7.8h6.4"/><g class="ik-d"><circle cx="9.2" cy="12.5" r="1.2"/><circle cx="14.8" cy="12.5" r="1.2"/><circle cx="9.2" cy="16.7" r="1.2"/><circle cx="14.8" cy="16.7" r="1.2"/></g>',
  // Sıra 6 (Planım): kuvvet = dambıl, yürüyüş = yürüyen kişi (adım sayısının ayak izinden ayrı)
  kuvvet: '<rect class="ik-y" x="4.8" y="6.5" width="4" height="11" rx="2"/><rect class="ik-y" x="15.2" y="6.5" width="4" height="11" rx="2"/><path d="M8.8 12h6.4M2.2 10.3v3.4M21.8 10.3v3.4"/>',
  yuruyus: '<circle class="ik-y" cx="13.3" cy="4.7" r="2.2"/><path d="M10.2 20.7l2.2-6-2.3-2.7 1.5-3.7 2.9 2.9h3.3M9.6 12.3l-2.6 1.5-1 2.7M12.4 14.7l2.6 2.2.9 3.8"/>',
  // Beden asistanı sohbeti: konuşma balonu ve gönder oku
  sohbet: '<path class="ik-y" d="M12 4c-4.9 0-8.7 3.2-8.7 7.3 0 2.3 1.2 4.3 3.1 5.6l-.5 3.3 3.6-1.8c.8.2 1.6.2 2.5.2 4.9 0 8.7-3.2 8.7-7.3S16.9 4 12 4z"/><g class="ik-d"><circle cx="8.3" cy="11.3" r="1.1"/><circle cx="12" cy="11.3" r="1.1"/><circle cx="15.7" cy="11.3" r="1.1"/></g>',
  gonder: '<path d="M12 19V5.3M6 11.3l6-6 6 6"/>',
  // Süzgeçler (katalogEkran.js)
  basak: '<path d="M12 21v-9"/><path class="ik-y" d="M12 9.8C9.9 8.2 9.9 5 12 3c2.1 2 2.1 5.2 0 6.8z"/><path class="ik-y" d="M12 14.2c-2.8.3-5-1.6-5-4.6 2.8-.2 5 1.6 5 4.6zM12 14.2c2.8.3 5-1.6 5-4.6-2.8-.2-5 1.6-5 4.6zM12 19c-2.8.3-5-1.6-5-4.6 2.8-.2 5 1.6 5 4.6zM12 19c2.8.3 5-1.6 5-4.6-2.8-.2-5 1.6-5 4.6z"/>',
  tuz: '<path d="M8 9V7a4 4 0 0 1 8 0v2"/><path class="ik-y" d="M7 9h10l1 9a2.5 2.5 0 0 1-2.5 2.7h-7A2.5 2.5 0 0 1 6 18z"/><g class="ik-d"><circle cx="12" cy="5.3" r=".9"/><circle cx="10.5" cy="7" r=".9"/><circle cx="13.5" cy="7" r=".9"/></g>',
};

export function ikon(ad, cls = '') {
  return `<svg class="ikon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${yol[ad] || ''}</svg>`;
}

// "Anlat" düğmesi (22 Aralık): yalnız anlatılması gereken kartlarda; dokununca Mebran'ın topu karta gelir ve kişinin
// verisiyle anlatır (js/mebraAnlat.js; konular docs/tasarim/MEBRAN_ANLAT.md). Karta özel anlatımı olmayan konuda sohbet
// hazır soruyla açılır (js/mebranGiris.js KONULAR). konu: KONULAR anahtarı, baslik: kartın adı (ekran okuyucu).
export const ANLATIM = { trend: 'kilo', yolculuk: 'hedef-tarihi', harcama: 'harcama', 'uyku-tarti': 'uyku', 'enerji-dengesi': 'enerji-dengesi', tabak: 'tabak', cesitlilik: 'cesitlilik', 'su-hedefi': 'su', hafta: 'hafta' };
export const anlatDugmesi = (konu, baslik, sinif = '') => {
  const id = ANLATIM[konu], kure = '<span class="mbr-kure" aria-hidden="true"><i></i><i></i></span>', ek = sinif ? ' ' + sinif : '';
  return id ? `<button type="button" class="mb-anlat-d${ek}" data-anlat="${id}" aria-expanded="false" aria-label="${esc(baslik)}: Mebran anlatsın">${kure}</button>`
    : `<button type="button" class="mb-anlat-d${ek}" data-mebran-anlat="${esc(konu)}" aria-label="${esc(baslik)}: Mebran anlatsın">${kure}</button>`;
};
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Denetim 8 / A8: Onest'in tire glifi geniş (458/1000, iki yanında boşluk); iki harf arasındaki "-" daraltılmış span olur.
// Yalnız metin içeriğine uygulanır (öznitelik, aria-label ya da SVG <text> içine değil). Girdi düz metinse önce kaçırılır.
export const tire = (s, { kacir = true } = {}) => (kacir ? esc(s) : String(s ?? '')).replace(/(\p{L})-(?=\p{L})/gu, '$1<span class="tire">-</span>');

// Denetim 8 / A3: anahtar → arayüz etiketi. Ham anahtar ("yuksek") hiçbir yerde metne basılmaz.
export const GUVEN_AD = { yuksek: 'yüksek', orta: 'orta', dusuk: 'düşük' };
export const guvenAdi = (k) => GUVEN_AD[k] ?? '—';

// Denetim 8 / C39: yüzdeye iyelik eki, okunuşa göre ("yolun %1'i", "%2'si", "%40'ı", "%100'ü"). n yuvarlanır.
const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
function sonOkunus(n) {
  if (n === 0) return 'sıfır';
  if (n % 10) return BIRLER[n % 10];
  if (n % 100) return ONLAR[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  return n % 1e6 ? 'bin' : 'milyon';
}
export function iyelikEki(n) {
  const o = sonOkunus(Math.abs(Math.round(n)));
  const unlu = [...o].reverse().find((c) => 'aeıioöuü'.includes(c));
  const ek = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[unlu];
  return ('aeıioöuü'.includes(o.at(-1)) ? 's' : '') + ek;
}
export const yuzdeIyelik = (n) => `%${sayi(n)}'${iyelikEki(n)}`;

const nf0 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
const nf1s = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
export const sayi = (n) => nf0.format(Math.round(n || 0));
export const ondalik = (n) => nf1.format(n || 0);
export const ondalikSabit = (n) => nf1s.format(n || 0);
export const iki = (n) => nf2.format(n || 0);
export const isaretli = (n, f = ondalik) => (n > 0 ? '+' : n < 0 ? '−' : '±') + f(Math.abs(n));

// Türkçe virgüllü ondalık girişi okur ("95,5" → 95.5).
export function okuSayi(v) {
  if (v == null) return NaN;
  return parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
}

export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const AYLAR_K = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export function tarihYaz(a, kisa = false) {
  const [y, m, g] = a.split('-').map(Number);
  return kisa ? `${g} ${AYLAR_K[m - 1]}` : `${g} ${AYLAR[m - 1]} ${y}`;
}
// Tek kısaltma seti (koordinatör denetimi 3 Aralık): Pzt Sal Çar Per Cum Cmt Paz; iki harfli kısaltma yok
export const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
// Denetim 8 / C5: Bugün başlığının tarih satırı "‹ Cumartesi, 5 Aralık ›" (dar ekranda "‹ Cmt, 5 Ara ›");
// bugünse › soluk ve devre dışı (yetim "<" yok)
export function tarihSatiri(g, bugunA) {
  const gd = new Date(g + 'T12:00:00');
  const bas = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
  const uzun = bas(`${gd.toLocaleDateString('tr-TR', { weekday: 'long' })}, ${gd.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`);
  const kisa = bas(`${gunKisa(g)}, ${gd.getDate()} ${AYLAR_K[gd.getMonth()]}`);
  return `<div class="bb-tarih"><button class="ikon-dugme bb-ok" data-gun="-1" aria-label="Önceki gün">${ikon('sol', 'k')}</button><button class="tarih-yazi" data-gun-sec aria-label="Tarih seç: ${esc(uzun)}"><span class="tarih-uzun">${esc(uzun)}</span><span class="tarih-kisa" aria-hidden="true">${esc(kisa)}</span></button><button class="ikon-dugme bb-ok" data-gun="1" aria-label="Sonraki gün"${g < bugunA ? '' : ' disabled'}>${ikon('sag', 'k')}</button></div>`;
}
export function gunKisa(a) {
  const [y, m, g] = a.split('-').map(Number);
  return GUN_KISA[new Date(y, m - 1, g).getDay()];
}
export function gunAdi(a) {
  const [y, m, g] = a.split('-').map(Number);
  return GUNLER[new Date(y, m - 1, g).getDay()];
}
export function tarihNesne(d) {
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
}

// ---------- Saat girişi (Denetim 8 / C47) ----------
// Saatler her cihazda 24 saatlik "08:00" yazılır; tarayıcının yerel saat seçicisi (ör. "08:00 AM") kullanılmaz.
// saatDuzelt: "8" → "08:00", "830" → "08:30", "0830" / "8:30" / "8.30" → "08:30"; boşsa ''; geçersizse null.
// K3: ":" (ya da ".") varsa iki yanı tam olmalı ("12:3", "21:5" yarım: geçersiz, gece 02:15'e dönmez); rakam ve ayraç
// dışında bir şey (AM/PM, harf) varsa geçersiz ("8:30 PM" 08:30 olmaz).
const iki0 = (n) => String(n).padStart(2, '0');
// Sıra 2 / E1: saat girişinin TEK kuralı. Yazıp alandan çıkınca da, yapıştırınca da yalnız bu işlev karar verir.
//   Yalnız rakam: 1–2 rakam saat ("7" → 07:00, "21" → 21:00); 3 rakam S:DD ("830" → 08:30, "123" → 01:23);
//   4 rakam SS:DD ("0830" → 08:30, "2130" → 21:30). ":" ya da "." varsa iki yanı ("8:30" → 08:30; dakika iki rakam).
//   Geçersiz (null): "21:5", "2400", "99", "8:30 PM", 5+ rakam, harf. Boş: ''. Kayıt biçimi "SS:DD" (bildirim.js).
export function saatDuzelt(v) {
  const m = String(v ?? '').trim();
  if (!m) return '';
  if (/[^\d:.]/.test(m)) return null;
  let s, d;
  if (/[:.]/.test(m)) {
    const a = m.match(/^(\d{1,2})[:.](\d{2})$/);
    if (!a) return null;
    [s, d] = [+a[1], +a[2]];
  } else {
    if (m.length > 4) return null;
    [s, d] = m.length <= 2 ? [+m, 0] : m.length === 3 ? [+m[0], +m.slice(1)] : [+m.slice(0, 2), +m.slice(2)];
  }
  return s <= 23 && d <= 59 ? `${iki0(s)}:${iki0(d)}` : null;
}
// Yazarken: yalnız dört rakam (belirsizlik yok) "SS:DD" olur; üç rakam ("830") alandan çıkınca saatDuzelt'le karar
// verilir ("83:0" gibi yanlış bölme yok). ":" kullanıcı yazdıysa ya da imleç ortadaysa değer olduğu gibi kalır.
export function saatYaziyor(deger, imlec) {
  if (imlec !== deger.length || !/^\d{4}$/.test(deger)) return null;
  return `${deger.slice(0, 2)}:${deger.slice(2)}`;
}
export const SAAT_IPUCU = '24 saat, ör. 08:30';
export const SAAT_HATA = 'Saat 08:30 gibi yazılır';
let saatNo = 0;
// Girdi: sayısal klavye, 5 karakter, ekran okuyucuya "24 saat, ör. 08:30" ipucu (aria-describedby).
// Geçersizse (saatIsaretle) aynı ipucu görünür olur: "Saat 08:30 gibi yazılır", girdi aria-invalid ve amber kenar (kırmızı değil).
export const saatGirdi = ({ deger = '', attr = '', etiket = '', sinif = '' } = {}) => {
  const ip = `saat-ipucu-${++saatNo}`;
  return `<input class="girdi saat-24${sinif ? ' ' + sinif : ''}" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="ss:dd" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" value="${esc(saatDuzelt(deger) || '')}" data-saat-24 aria-describedby="${ip}"${attr ? ' ' + attr : ''}${etiket ? ` aria-label="${esc(etiket)}"` : ''}><span class="sr-only saat-ipucu" id="${ip}">${SAAT_IPUCU}</span>`;
};
// Geçersiz işareti: aria-invalid ve görünür ipucu; geçerli olunca ikisi de kalkar
export function saatIsaretle(g, gecersiz) {
  if (!g) return;
  const ip = g.getAttribute('aria-describedby') && g.ownerDocument.getElementById(g.getAttribute('aria-describedby'));
  if (gecersiz) g.setAttribute('aria-invalid', 'true'); else g.removeAttribute('aria-invalid');
  if (ip) { ip.textContent = gecersiz ? SAAT_HATA : SAAT_IPUCU; ip.classList.toggle('sr-only', !gecersiz); ip.classList.toggle('goster', !!gecersiz); }
}
// Kaydederken okuma: geçersiz ya da boşsa yedek
export const saatOku = (el, yedek = '') => saatDuzelt(el?.value) || yedek;
// Kaydetmeden önce: kök içindeki ilk geçersiz saat girişi (işaretlenir ve odaklanır); hepsi geçerliyse null
export function saatGecersiz(kok) {
  const g = [...(kok?.querySelectorAll('[data-saat-24]') || [])].find((x) => saatDuzelt(x.value) === null);
  if (g) { saatIsaretle(g, true); g.focus(); }
  return g || null;
}
if (typeof document !== 'undefined') {
  document.addEventListener('input', (e) => {
    const g = e.target?.closest?.('[data-saat-24]');
    if (!g) return;
    if (!e.inputType?.startsWith('delete')) {
      const y = saatYaziyor(g.value, g.selectionStart);
      if (y != null && y !== g.value) g.value = y;
    }
    // Düzeltirken işaret, değer geçerli olur olmaz kalkar (yazarken yeni işaret konmaz; karar alandan çıkınca)
    if (g.hasAttribute('aria-invalid') && saatDuzelt(g.value) !== null) saatIsaretle(g, false);
  }, true);
  // Yapıştırma: aynı kural (saatDuzelt). Geçerliyse düzeltilmiş hâli; değilse yapıştırılan yazı görünür kalır ve
  // işaretlenir (ör. "8:30 PM": sessizce yutulmaz, maxlength'e kırpılıp yanlışlıkla geçerli de olmaz)
  document.addEventListener('paste', (e) => {
    const g = e.target?.closest?.('[data-saat-24]');
    if (!g) return;
    e.preventDefault();
    const ham = String(e.clipboardData?.getData('text') ?? '').trim();
    const d = saatDuzelt(ham);
    g.value = d ?? (saatYaziyor(ham, ham.length) ?? ham).slice(0, 16); // geçersiz de yazılmış gibi görünür ("2400" → "24:00")
    saatIsaretle(g, d === null);
    if (d) g.dispatchEvent(new Event('change', { bubbles: true }));
  }, true);
  // Alandan çıkınca: geçerliyse "SS:DD"; geçersizse değer kalır, işaret ve ipucu görünür (sessiz geri dönüş yok)
  document.addEventListener('focusout', (e) => {
    const g = e.target?.closest?.('[data-saat-24]');
    if (!g) return;
    const d = saatDuzelt(g.value);
    if (d === null) { saatIsaretle(g, true); return; }
    if (d !== g.value) g.value = d;
    saatIsaretle(g, false);
  });
}

// Türkçe arama için harf sadeleştirme.
export function sade(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c]))
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

// ---------- Alt sayfa (bottom sheet / tablet: ortada pencere) ----------
let acikSayfalar = [];
// Açılış sırası: geri tuşu alt sayfa ile katman (anlatım, tur) arasında en son açılanı kapatır (çapraz inceleme)
const acilisSirasi = new WeakMap();
let acilisSayac = 0;
let yoksay = 0; // kendi history.back() çağrılarımızın tetiklediği popstate'ler
// Uygulama içi onay (yerel confirm() yerine; SIRADA 3): alt sayfa, Promise<boolean>. Kapatmak = vazgeç.
export function onayla(metin, { baslik = 'Emin misin?', evet = 'Evet', hayir = 'Vazgeç', tehlike = false } = {}) {
  return new Promise((coz) => {
    let sonuc = false;
    const { sayfa, kapat } = sayfaAc({
      baslik, sinif: `onay-sayfa as${tehlike ? ' as-tehlike' : ' as-plan'}`,
      icerik: `<p>${esc(metin)}</p>
        <div class="onay-dugmeler"><button class="dugme ikincil-d" data-onay="0">${esc(hayir)}</button><button class="dugme ${tehlike ? 'tehlike' : ''}" data-onay="1">${esc(evet)}</button></div>`,
      onKapat: () => coz(sonuc),
    });
    sayfa.addEventListener('click', (e) => {
      const d = e.target.closest('[data-onay]');
      if (!d) return;
      sonuc = d.dataset.onay === '1';
      kapat();
    });
  });
}

export function sayfaAc({ baslik, icerik, sinif = '', onAc, onKapat }) {
  const kok = document.createElement('div');
  kok.className = 'sayfa-arka';
  kok.innerHTML = `
    <section class="sayfa ${sinif}" role="dialog" aria-modal="true" aria-label="${esc(baslik)}">
      <div class="sayfa-tutamak" aria-hidden="true"></div>
      <header class="sayfa-bas">
        <h2>${esc(baslik)}</h2>
        <button class="ikon-dugme sayfa-kapat" data-kapat aria-label="Kapat">${ikon('kapat', 'k')}</button>
      </header>
      <div class="sayfa-govde">${icerik}</div>
    </section>`;
  document.body.appendChild(kok);
  document.body.classList.add('kilitli');
  const sayfa = kok.querySelector('.sayfa');
  const kapat = (tarayicidan = false) => {
    if (!kok.isConnected || kok.classList.contains('kapaniyor')) return;
    kok.classList.add('kapaniyor');
    acikSayfalar = acikSayfalar.filter((x) => x !== kapat);
    if (!acikSayfalar.length) document.body.classList.remove('kilitli');
    setTimeout(() => kok.remove(), 220);
    onKapat?.();
    if (!tarayicidan) { yoksay++; history.back(); }
  };
  acikSayfalar.push(kapat);
  acilisSirasi.set(kapat, ++acilisSayac);
  // Android geri tuşu sayfayı kapatsın.
  history.pushState({ sayfa: true }, '');
  kok.addEventListener('click', (e) => {
    if (e.target === kok || e.target.closest('[data-kapat]')) kapat();
  });
  const kapatDis = () => kapat();
  // Tutamaktan ya da başlıktan aşağı sürükleyerek kapat (120/hareket: parmağı birebir izler, yaylı döner; js/hareket.js)
  import('./hareket.js').then((m) => m.sayfaSurukle(kok, sayfa, kapatDis)).catch(() => {});
  requestAnimationFrame(() => kok.classList.add('acik'));
  onAc?.(sayfa, kapatDis);
  return { sayfa, kapat: kapatDis };
}
// Kapanan sayfanın geçmiş adımı (history.back) eşzamansızdır: hemen ardından yazılan rota onunla birlikte geri alınır. Rota yazmadan önce beklenir.
export async function gecmisOtursun() { for (let i = 0; i < 40 && yoksay > 0; i++) await new Promise((r) => setTimeout(r, 15)); }
let sonKapanis = -1e9;
const katmanlar = []; // tanıtım turu gibi alt sayfa dışı katmanlar: kapat(tarayicidan) işlevleri
window.addEventListener('popstate', () => {
  if (yoksay > 0) { yoksay--; return; }
  const a = acikSayfalar[acikSayfalar.length - 1], k = katmanlar[katmanlar.length - 1];
  const son = a && k ? ((acilisSirasi.get(k) || 0) > (acilisSirasi.get(a) || 0) ? k : a) : a || k;
  if (son) { son(true); sonKapanis = performance.now(); } // Android geri tuşu: tarih zaten geri gitti
});
// Geri tuşunun bir katmanı (alt sayfa, tur) kapatıp kapatmadığı; app.js ana ekrandan çıkış için okur.
export const acikKatmanVar = () => acikSayfalar.length > 0 || katmanlar.length > 0 || performance.now() - sonKapanis < 120;
// Alt sayfa dışı bir katmanı geri tuşuna bağlar; dönen işlev katman kendiliğinden kapanınca çağrılır.
export function katmanEkle(kapat) {
  history.pushState({ katman: true }, '');
  katmanlar.push(kapat);
  acilisSirasi.set(kapat, ++acilisSayac);
  return (tarayicidan = false) => {
    const i = katmanlar.indexOf(kapat);
    if (i < 0) return;
    katmanlar.splice(i, 1);
    if (!tarayicidan) { yoksay++; history.back(); }
  };
}
export function tumSayfalariKapat(tarayicidan = false) {
  [...acikSayfalar].reverse().forEach((k) => k(tarayicidan));
}

let bildirimZaman;
export function bildir(metin, { geriAl, eylem } = {}) {
  let el = document.querySelector('.bildirim');
  if (!el) {
    el = document.createElement('div');
    el.className = 'bildirim';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  // eylem: { ad, calistir } (ör. "Neden?" → hikâye); geriAl ile birlikte kullanılmaz
  el.innerHTML = `<span>${esc(metin)}</span>${geriAl ? '<button class="metin-dugme">Geri al</button>' : eylem ? `<button class="metin-dugme">${esc(eylem.ad)}</button>` : ''}`;
  if (geriAl) el.querySelector('button').onclick = () => { geriAl(); el.classList.remove('gorunur'); };
  else if (eylem) el.querySelector('button').onclick = () => { el.classList.remove('gorunur'); eylem.calistir(); };
  el.classList.add('gorunur');
  clearTimeout(bildirimZaman);
  bildirimZaman = setTimeout(() => el.classList.remove('gorunur'), geriAl || eylem ? 5000 : 2600);
}

export function titret(ms = 10) {
  try { navigator.vibrate?.(ms); } catch {}
}

// Halka göstergesi (kalori, su, oruç).
export function halka({ oran, boyut = 160, kalinlik = 14, renk = 'var(--vurgu)', iz = 'var(--orta)', icerik = '', asim = false }) {
  const r = (boyut - kalinlik) / 2;
  const cevre = 2 * Math.PI * r;
  const o = Math.max(0, Math.min(1, oran || 0));
  const rk = asim ? 'var(--uyari)' : renk; // aşım yargısız: kırmızı değil amber
  return `<div class="halka" style="width:${boyut}px;height:${boyut}px">
    <svg viewBox="0 0 ${boyut} ${boyut}" aria-hidden="true">
      <circle cx="${boyut / 2}" cy="${boyut / 2}" r="${r}" fill="none" stroke="${iz}" stroke-width="${kalinlik}"/>
      <circle class="halka-dolu" cx="${boyut / 2}" cy="${boyut / 2}" r="${r}" fill="none" stroke="${rk}" stroke-width="${kalinlik}"
        stroke-linecap="round" stroke-dasharray="${cevre}" stroke-dashoffset="${cevre * (1 - o)}" transform="rotate(-90 ${boyut / 2} ${boyut / 2})"/>
    </svg>
    <div class="halka-ic">${icerik}</div>
  </div>`;
}

// ---------- İlerleme çubuğu (Prompt R; eski adı "mezura" korunur, çağıran ekranlar değişmesin) ----------
// Yuvarlak çubuk: konu renginde dolgu (Gece degrade, Gün düz), hedef işareti, altında birimli hedef yazısı.
// Dolgu hedefin %8 ötesine kadar uzar; aşım nötr (kırmızı yok). once: önceki değerden ilerleme; acilis: soldan dolma.
// konu: kalori | protein | su | adim | kilo | karb | yag
// Denetim 8 / C13: çubukta çentik yok (lejantsız anlamı belirsizdi); dolu çubuk = hedef. asim: hedef aşılınca turuncu
// (yalnız "aşma" kötü olan çubuklarda; protein gibi alt sınırlarda verilmez).
export function mezura({ deger = 0, hedef, yazi = true, birim = 'kcal', once = null, acilis = false, hedefYazi = null, etiketAd = null, konu = 'kalori', asim = false }) {
  if (!(hedef > 0)) return '';
  const yuzde = (v) => +((Math.max(0, Math.min(v || 0, hedef)) / hedef) * 100).toFixed(2);
  const d = yuzde(deger);
  const onceY = once != null && once < (deger || 0) ? yuzde(once) : null;
  const sinif = ['mezura', 'konu-' + konu, acilis ? 'acilis' : '', onceY != null ? 'ilerle' : '', asim && deger > hedef ? 'asim' : ''].filter(Boolean).join(' ');
  const ad = (etiketAd ?? `${sayi(deger || 0)} / ${sayi(hedef)} ${birim}`) + (asim && deger > hedef ? ', hedefin üstünde' : '');
  return `<div class="${sinif}" role="img" aria-label="${esc(ad)}"><div class="cg-iz"><span class="cg-dolu" style="width:${d}%${onceY != null ? `;--cg-once:${onceY}%` : ''}"></span></div>${yazi ? `<span class="cg-yazi">${hedefYazi ?? `hedef ${sayi(hedef)} ${birim.split(' ')[0]}`}</span>` : ''}</div>`;
}
// Küçük halka (adım, su kutuları): oran 0–1; renk CSS ile (.kh-iz, .kh-dolu). yazi: ortadaki değer (C6: "%88")
export function halkaSvg(oran, { r = 26, k = 6, sinif = '', yazi = '' } = {}) {
  const c = 2 * Math.PI * r, o = Math.max(0, Math.min(1, oran || 0)), b = (r + k) * 2;
  return `<svg class="kutu-halka ${sinif}" width="${b}" height="${b}" viewBox="0 0 ${b} ${b}" aria-hidden="true"><circle cx="${b / 2}" cy="${b / 2}" r="${r}" class="kh-iz" stroke-width="${k}" fill="none"/>
    <circle cx="${b / 2}" cy="${b / 2}" r="${r}" class="kh-dolu" stroke-width="${k}" fill="none" stroke-linecap="round" stroke-dasharray="${(c * o).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${b / 2} ${b / 2})"/>${yazi ? `<text class="kh-yazi"${yazi.length > 4 ? ' data-uzun' : ''} x="${b / 2}" y="${b / 2}" text-anchor="middle" dominant-baseline="central">${esc(yazi)}</text>` : ''}</svg>`;
}

// Bir öğün eklenince: şerit önceki değerden ilerlesin ve her 100 kcal çentiğinde hafif titreşim (en fazla 5).
export function mezuraTitresim(once, sonra, adim = 100) {
  const n = Math.min(5, Math.max(0, Math.floor(sonra / adim) - Math.floor(once / adim)));
  if (!n || matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
  try { navigator.vibrate?.(Array.from({ length: n * 2 - 1 }, (_, i) => (i % 2 ? 90 : 12))); } catch { /* titreşim yok */ }
  return n;
}

export function cubuk(oran, renk = 'var(--vurgu)') {
  const o = Math.max(0, Math.min(1, oran || 0));
  const asim = oran > 1.0001;
  return `<div class="cubuk${asim ? ' asim' : ''}"><span style="width:${o * 100}%;background:${asim ? 'var(--uyari)' : renk}"></span></div>`;
}

// ---------- Telefonun yazı boyutu ayarı ----------
// Android'de bu ayar uygulamadaki HER yazıyı çarpar: rem, px ve vw ile yazılmış olması fark etmez (23 Aralık 2026: S22'de
// "min(2rem, 7.9vw)" sınırı bu yüzden tutmuyor, adım sayısı kutusundan taşıyordu). Kat burada ölçülür, css'te --yb olur; kutusuna
// sığması gereken yazının üst sınırı --yb'ye bölünür (css/app.css :root). Tuvaldeki yazı ayardan etkilenmez, ölçü ona göredir.
export function yaziBoyuUygula() {
  const c = document.body && document.createElement('canvas').getContext?.('2d');
  if (!c) return 1;
  const e = document.createElement('span'); e.textContent = '0000000000'; e.setAttribute('aria-hidden', 'true');
  e.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;white-space:pre;font:400 30px monospace;letter-spacing:0';
  document.body.append(e); c.font = '400 30px monospace';
  const o = e.getBoundingClientRect().width / c.measureText(e.textContent).width; e.remove();
  const yb = o > 1.02 && o < 6 ? Math.round(o * 100) / 100 : 1;
  if (+(document.documentElement.style.getPropertyValue('--yb') || 1) !== yb) document.documentElement.style.setProperty('--yb', yb);
  return yb;
}

// ---------- Tema: Koyu / Açık / Sistem ----------
export const TEMALAR = [{ id: 'koyu', ad: 'Koyu' }, { id: 'acik', ad: 'Açık' }, { id: 'sistem', ad: 'Sistem' }];
export function etkinTema(tercih) {
  if (tercih === 'sistem') return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'acik' : 'koyu';
  return tercih === 'acik' ? 'acik' : 'koyu';
}
export function temaUygula(tercih) {
  const t = etkinTema(tercih);
  document.documentElement.dataset.tema = t;
  import('./guvenliAlan.js').then((m) => m.sistemCubuklari(t)).catch(() => {});
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'acik' ? '#EFF3F1' : '#0E1322');
  return t;
}

// ---------- Ekran okuyucu: .alan içindeki <label> kendi alanına bağlanır ----------
let etiketNo = 0;
export function etiketleriBagla(kok = document) {
  for (const a of kok.querySelectorAll?.('.alan') || []) {
    const l = a.querySelector(':scope > label:not([for])');
    const g = a.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea');
    if (!l || !g || g.closest('label')) continue;
    if (!g.id) g.id = `alan-${++etiketNo}`;
    l.htmlFor = g.id;
  }
}
let devamiBekliyor = false;
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
  new MutationObserver((kayitlar) => {
    for (const k of kayitlar) for (const n of k.addedNodes) if (n.nodeType === 1) etiketleriBagla(n.matches?.('.alan') ? n.parentElement : n);
    if (!devamiBekliyor && document.querySelector('.devami:not(.acik)')) { devamiBekliyor = true; requestAnimationFrame(() => { devamiBekliyor = false; devamiDuzenle(); }); }
  }).observe(document.body, { childList: true, subtree: true });
}
// "Devamı" düğmesi yalnızca metin gerçekten iki satırı aşıyorsa görünür.
export function devamiDuzenle(kok = document) {
  for (const p of kok.querySelectorAll('.devami:not(.acik)')) {
    const d = p.nextElementSibling;
    if (d?.matches('[data-devami]') && p.clientHeight) d.hidden = p.scrollHeight <= p.clientHeight + 1;
  }
}

// ---------- Hareket: dokunma titreşimi, dolan halka/çubuk, sayarak gelen büyük sayılar ----------
export const azHareket = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const BASILIR = '.dugme, .ikon-dugme, .cip, .secenek, .gorev-isaret, .bardak, .sm-kutu, .menu-ogesi, .menu-kart, .hizli-cip, button.liste-ogesi, [data-tur-ileri]';
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest?.(BASILIR);
    if (h && !h.disabled && !azHareket()) titret(6);
  }, { passive: true });
}

// ---------- Kolaylık turu: − / + düğmesi basılı tutulunca tekrarlar (data-tekrarla) ----------
// 1 kg değiştirmek 10 dokunuş istiyordu. Tekrar, düğmenin kendi tıklamasıdır: ekranların kodu değişmez.
if (typeof document !== 'undefined') {
  let bekle = 0, tekrar = 0, basilan = null, tekrarladi = false;
  const birak = () => { clearTimeout(bekle); clearInterval(tekrar); basilan = null; };
  document.addEventListener('pointerdown', (e) => {
    const d = e.target.closest?.('[data-tekrarla]');
    birak(); tekrarladi = false;
    if (!d || d.disabled || (e.button || 0) !== 0) return;
    basilan = d;
    bekle = setTimeout(() => { tekrar = setInterval(() => { if (!basilan?.isConnected) { birak(); return; } tekrarladi = true; basilan.dispatchEvent(new CustomEvent('click', { bubbles: true, cancelable: true })); }, 80); }, 420);
  }, { passive: true });
  for (const o of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(o, birak, true);
  // Bırakınca tarayıcının gönderdiği son tıklama fazladan bir adım atmasın
  window.addEventListener('click', (e) => { if (tekrarladi && e.isTrusted && e.target.closest?.('[data-tekrarla]')) { tekrarladi = false; e.stopPropagation(); e.preventDefault(); } }, true);
}

// Kolaylık turu: form hatası alanın hemen altında yazılır (kaybolan bildirim klavyenin altında kalabiliyordu); yazınca kalkar.
let hataNo = 0;
export function alanHatasi(girdi, metin) {
  const yer = girdi.closest('.adimlayici') || girdi.closest('.girdi-birim') || girdi; // satırın altı; satırın içi değil
  let p = yer.parentElement.querySelector(':scope > .alan-hata');
  if (!p) { p = document.createElement('p'); p.className = 'alan-hata'; p.id = `alan-hata-${++hataNo}`; p.setAttribute('role', 'alert'); yer.after(p); }
  p.textContent = metin;
  girdi.setAttribute('aria-invalid', 'true');
  girdi.setAttribute('aria-describedby', p.id);
  const kaldir = () => { p.remove(); girdi.removeAttribute('aria-invalid'); girdi.removeAttribute('aria-describedby'); };
  girdi.addEventListener('input', kaldir, { once: true });
  girdi.focus();
  return kaldir;
}

// "1.562" / "114,8" / "%34,4" → sayı ve biçim
function sayiCoz(metin) {
  const m = /^([^\d−-]*)([−-]?)([\d.]+(?:,\d+)?)(.*)$/s.exec(metin);
  if (!m) return null;
  const ham = m[3];
  const ondalikHane = ham.includes(',') ? ham.split(',')[1].length : 0;
  const v = parseFloat(ham.replace(/\./g, '').replace(',', '.'));
  if (!Number.isFinite(v) || v === 0) return null;
  const nf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: ondalikHane, maximumFractionDigits: ondalikHane });
  return { v, yaz: (x) => m[1] + m[2] + nf.format(x) + m[4] };
}

// Ekran ilk açıldığında (her yeniden çizimde değil) göstergeleri canlandırır.
export function canlandir(kok) {
  if (azHareket() || !kok) return;
  const halkalar = [...kok.querySelectorAll('.halka-dolu')];
  const cubuklar = [...kok.querySelectorAll('.cubuk > span')];
  for (const h of halkalar) { h.dataset.hedef = h.getAttribute('stroke-dashoffset'); h.style.transition = 'none'; h.style.strokeDashoffset = h.getAttribute('stroke-dasharray'); }
  for (const c of cubuklar) { c.dataset.hedef = c.style.width; c.style.transition = 'none'; c.style.width = '0%'; }
  // Büyük sayılar: yalnızca ilk metin düğümü sayılır, birim (span) olduğu gibi kalır
  const sayilar = [];
  for (const el of kok.querySelectorAll('.buyuk-sayi, [data-say]')) {
    const dugum = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    const c = dugum && sayiCoz(dugum.textContent.trim());
    if (c) { sayilar.push({ dugum, ...c, son: dugum.textContent }); dugum.textContent = c.yaz(0); }
  }
  void kok.offsetWidth;
  requestAnimationFrame(() => {
    for (const h of halkalar) { h.style.transition = ''; h.style.strokeDashoffset = h.dataset.hedef; }
    for (const c of cubuklar) { c.style.transition = ''; c.style.width = c.dataset.hedef; }
  });
  if (!sayilar.length) return;
  const t0 = performance.now(), sure = 640;
  const adim = (t) => {
    const o = Math.min(1, (t - t0) / sure);
    const e = 1 - (1 - o) ** 3;
    for (const x of sayilar) { if (!x.dugum.isConnected) continue; x.dugum.textContent = o >= 1 ? x.son : x.yaz(x.v * e); }
    if (o < 1) requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}

// ---------- Boş durum: konu simgesi + tek cümle + tek düğme ----------
// R9b: konu simgesi dolu kutu (js/simgeler.js); eski çizim adları konuya eşlenir
const BOS_SIMGE = { mezura: 'olcu', manken: 'olcu', terazi: 'kilo', tabak: 'ogun' };
export function bosDurum({ cizim = 'mezura', metin, eylem = '', dugme = '' }) {
  return `<div class="bos-cizimli">${simgeKutusu(BOS_SIMGE[cizim] || cizim, 64)}
    <p>${esc(metin)}</p>${dugme && eylem ? `<button class="dugme ikincil-d kucuk-d" ${eylem}>${esc(dugme)}</button>` : ''}</div>`;
}

// ---------- İç sayfa dili (22 Aralık, kullanıcı: "daha şık, zarif, sade; uzun açıklamadan kaçın") ----------
// Sayfada tek kısa satır kalır; gerekçe, kaynak ve yasal metin "Ayrıntı"da durur, silinmez. css: "İç sayfa dili".
export const ayrinti = (ic, ad = 'Ayrıntı') => `<details class="ic-ayrinti"><summary><span class="esnek">${ad}</span>${ikon('sag', 'k')}</summary><div>${ic}</div></details>`;
// Başlıklı liste kartı: ad (isteğe bağlı) üstte küçük, not altta tek satır
export const icGrup = (ad, satirlar, not = '') => `<section class="ic-grup">${ad ? `<p class="bolum-baslik">${ad}</p>` : ''}<div class="liste">${satirlar}</div>${not ? `<p class="ic-not">${not}</p>` : ''}</section>`;

// Alındıkça dolan alışveriş çantası (Planım > Alışveriş ve haftalık menünün listesi)
export const sepetCizimi = (o) => `<svg class="pl-sepet" viewBox="0 0 120 128" aria-hidden="true"><defs><clipPath id="pl-sepet-k"><path d="M14 40h92l-7 72a14 14 0 0 1-14 12H35a14 14 0 0 1-14-12z"/></clipPath></defs>
  <path class="kulp" d="M40 52V30a20 20 0 0 1 40 0v22"/><g clip-path="url(#pl-sepet-k)"><rect class="ic" x="0" y="36" width="120" height="92"/><path class="dolu" style="transform:translateY(${((1 - o) * 88).toFixed(1)}px)" d="M-10 42c20-8 34 6 56 0s34-8 56 0 20 4 28 0v110H-10z"/></g></svg>`;
// Veri kutusu (22 Aralık, Ufuk): konunun renginde kutu, hedefe varıldığı kadar alttan dolar. simge renk de verir
export const renkStili = (ad) => `--r1:${(SIMGE_SETI[ad] || SIMGE_SETI.takvimOnay).r1};--r2:${(SIMGE_SETI[ad] || SIMGE_SETI.takvimOnay).r2}`;
// --n: değerin harf sayısı; büyük rakam dar kutuda ve büyük yazıda buna göre küçülür (css .veri-kutu > b)
export function veriKutu({ simge, glif = simge, ad, deger, birim = '', alt = '', oran = null, sinif = '', etiket = 'div', veri = '' }) {
  const o = oran == null ? 0 : Math.round(Math.max(0, Math.min(1, oran || 0)) * 100);
  return `<${etiket} class="veri-kutu rk${sinif ? ' ' + sinif : ''}" style="${renkStili(simge)}" ${veri}>${o ? `<i class="pg-dolu" style="--o:${o}%" aria-hidden="true"></i>` : ''}<span class="vk-ad">${simgeGlif(glif, 22)}${ad}</span><b style="--n:${(String(deger).length + (birim ? 0.5 * (birim.length + 1) : 0)).toFixed(1)}">${deger}${birim ? `<small> ${birim}</small>` : ''}</b>${alt ? `<span class="vk-alt">${alt}</span>` : ''}</${etiket}>`;
}

// ---------- "Devamı": uzun açıklama iki satıra iner, dokununca açılır ----------
export function devami(metin, sinif = 'ikincil') {
  return `<p class="${sinif} devami">${esc(metin)}</p><button type="button" class="metin-dugme devami-d" data-devami>Devamı</button>`;
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const d = e.target.closest?.('[data-devami]');
    if (!d) return;
    const p = d.previousElementSibling;
    const acik = p.classList.toggle('acik');
    d.textContent = acik ? 'Daha az' : 'Devamı';
  });
}

// ---------- Uygulama simgesi: F6 (varsayılan), Mevcut, T6 (icons/simgeler.json ile aynı) ----------
export const SIMGELER = [
  { id: 'f6', ad: 'Mercan', aciklama: 'Mercan dalgalı şerit, siyah zemin' },
  { id: 'mevcut', ad: 'Mezura', aciklama: 'Yuvarlak mezura, lacivert zemin' },
  { id: 't6', ad: 'Petrol', aciklama: 'Dalgalı şerit, petrol mavisi zemin' },
];
export const simgeId = (id) => (SIMGELER.some((x) => x.id === id) ? id : 'f6');
export const simgeYolu = (id, dosya = 'icon.svg') => `icons/${simgeId(id)}/${dosya}`;
// Uygulama içi logolar ([data-logo]) ve sekme ikonu (favicon) seçilen simgeyi kullanır.
// Kurulu PWA'nın ana ekran simgesi sonradan değişmez; APK'da ana ekran simgesi AppIcon eklentisiyle değişir.
export function simgeUygula(id) {
  const svg = simgeYolu(id), png = simgeYolu(id, 'favicon-32.png');
  for (const l of document.querySelectorAll('link[rel="icon"]')) {
    const yeni = l.type === 'image/svg+xml' ? svg : png;
    if (!l.getAttribute('href').endsWith(yeni)) l.setAttribute('href', yeni);
  }
  for (const img of document.querySelectorAll('img[data-logo]')) if (!img.getAttribute('src').endsWith(svg)) img.setAttribute('src', svg);
}

// ---------- Türkçe tarih seçimi (R6, OLCUM.md): tarayıcının tarih kutusu kullanılmaz ----------
const ikiHane = (n) => String(n).padStart(2, '0');
const gunAnahtari = (d) => `${d.getFullYear()}-${ikiHane(d.getMonth() + 1)}-${ikiHane(d.getDate())}`;
const anahtarEkle = (a, n) => { const [y, m, g] = a.split('-').map(Number); return gunAnahtari(new Date(y, m - 1, g + n)); };

// "Bugün, 3 Aralık" · "Dün, 2 Aralık" · "28 Kasım" · başka yılsa "28 Kasım 2025"
export function tarihEtiket(a, bugun = gunAnahtari(new Date())) {
  const [y, m, g] = a.split('-').map(Number);
  const tam = `${g} ${AYLAR[m - 1]}`;
  if (a === bugun) return `Bugün, ${tam}`;
  if (a === anahtarEkle(bugun, -1)) return `Dün, ${tam}`;
  return y === +bugun.slice(0, 4) ? tam : `${tam} ${y}`;
}

// Ay ızgaralı takvim alt sayfası. Seçilen günü (YYYY-AA-GG) ya da vazgeçilirse null döndürür.
export function takvimAc({ deger, max = null, min = null, baslik = 'Tarih seç' } = {}) {
  const bugun = gunAnahtari(new Date());
  let secili = deger || bugun;
  let [yil, ay] = secili.split('-').map(Number);
  return new Promise((coz) => {
    let sonuc = null;
    const { sayfa, kapat } = sayfaAc({
      baslik, sinif: 'takvim-sayfa as as-plan',
      icerik: `<div class="tk-bas"><button type="button" class="ikon-dugme" data-tk-ay="-1" aria-label="Önceki ay">${ikon('sol')}</button><b data-tk-baslik aria-live="polite"></b><button type="button" class="ikon-dugme" data-tk-ay="1" aria-label="Sonraki ay">${ikon('sag')}</button></div>
        <div class="tk-gunler" aria-hidden="true">${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((x) => `<span>${x}</span>`).join('')}</div>
        <div class="tk-izgara" role="grid" data-tk-izgara></div>
        <button type="button" class="pl-hap tk-bugun" data-tk-bugun ${max && bugun > max ? 'disabled' : ''}>Bugün</button>`,
      onKapat: () => coz(sonuc),
    });
    const ciz = () => {
      sayfa.querySelector('[data-tk-baslik]').textContent = `${AYLAR[ay - 1]} ${yil}`;
      const ilk = new Date(yil, ay - 1, 1);
      const bosluk = (ilk.getDay() + 6) % 7; // Pazartesi başlar
      const gunSay = new Date(yil, ay, 0).getDate();
      let h = '<span></span>'.repeat(bosluk);
      for (let g = 1; g <= gunSay; g++) {
        const a = `${yil}-${ikiHane(ay)}-${ikiHane(g)}`;
        const kapali = (max && a > max) || (min && a < min);
        h += `<button type="button" class="tk-gun${a === bugun ? ' bugun' : ''}" data-tk-gun="${a}" ${a === secili ? 'aria-pressed="true"' : ''} ${kapali ? 'disabled' : ''} aria-label="${tarihYaz(a)}">${g}</button>`;
      }
      sayfa.querySelector('[data-tk-izgara]').innerHTML = h;
      const sonraki = new Date(yil, ay, 1);
      sayfa.querySelector('[data-tk-ay="1"]').disabled = !!max && gunAnahtari(sonraki) > max;
    };
    ciz();
    sayfa.addEventListener('click', (e) => {
      const a = e.target.closest('[data-tk-ay]');
      if (a && !a.disabled) { ay += +a.dataset.tkAy; if (ay < 1) { ay = 12; yil--; } if (ay > 12) { ay = 1; yil++; } ciz(); return; }
      const g = e.target.closest('[data-tk-gun]') || (e.target.closest('[data-tk-bugun]') ? { dataset: { tkGun: bugun } } : null);
      if (g && !g.disabled) { sonuc = g.dataset.tkGun; titret(); kapat(); }
    });
  });
}

// Form alanı: gizli girdi (data-* aynı kalır, .value okunur) + Türkçe tarih çipi. Seçilince girdiye 'input' ve 'change' gönderir.
export function tarihAlani({ deger, max = '', min = '', veri = 'data-t', etiket = 'Tarih' }) {
  return `<input type="hidden" ${veri} value="${deger}"><button type="button" class="tarih-cip" data-tarih-cip data-max="${max}" data-min="${min}" aria-label="${esc(etiket)}: ${tarihYaz(deger)}">${ikon('takvim', 'k')}<span>${tarihEtiket(deger)}</span></button>`;
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', async (e) => {
    const c = e.target.closest?.('[data-tarih-cip]');
    if (!c) return;
    const g = c.previousElementSibling;
    if (!g || g.type !== 'hidden') return;
    const t = await takvimAc({ deger: g.value, max: c.dataset.max || null, min: c.dataset.min || null });
    if (!t) return;
    g.value = t;
    c.querySelector('span').textContent = tarihEtiket(t);
    c.setAttribute('aria-label', c.getAttribute('aria-label').replace(/:.*$/, `: ${tarihYaz(t)}`));
    g.dispatchEvent(new Event('input', { bubbles: true }));
    g.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
