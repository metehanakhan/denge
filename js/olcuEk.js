// Ölçü ekranlarının alt kartları (24 Aralık, kullanıcı: "kendi dokunuşunu da ekle, sayfanın altı boş kaldı"): Mebran'ın tek cümlesi,
// günün temposu, son günlerin aralığı, başlangıçtan bu yana gidiş, uykuyla kıyas. Hepsi kişinin kendi kayıtlarından; yeterli kayıt
// yoksa kart çıkmaz. Teşhis ve yorum yok, yalnız "ne kadar" ve "neye göre". Saf: durum içeri, HTML dışarı.
import { gunFarki, gunEkle } from './store.js';
import { kayitModu } from './calc.js';
import { esc, sayi, ondalik, tarihYaz } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';
import { simgeGlif } from './simgeler.js';
import { saatYaz, seriParcalari, gidisCizgi } from './saglikGrafik.js';

const ort = (l) => l.reduce((a, x) => a + x, 0) / (l.length || 1);
const dkOku = (x) => { const [a, b] = x.split(':').map(Number); return a * 60 + b; };
const sureYaz = (d) => { const s = Math.floor(d / 60), k = Math.round(d % 60); return s ? `${s} sa${k ? ` ${k} dk` : ''}` : `${k} dk`; };
const kart = (baslik, govde) => `<section class="uy-kutu"><div class="uy-bas"><h3>${baslik}</h3></div>${govde}</section>`;
/** Mebran kartı: yüz, tek başlık, kıyas çubukları, tek satır. satirlar: [ad, yazı, oran 0–1, sönük mü] */
export const mebranKart = ({ baslik, satirlar = [], oneri = '', simge = 'kalp' }) => `<section class="uy-mebran"><div class="um-bas"><span class="mbr-kure" aria-hidden="true"><i></i><i></i></span><p><span>${esc(ASISTAN_ADI)}</span><b>${esc(baslik)}</b></p></div>
  ${satirlar.length ? `<div class="um-ol sade">${satirlar.map(([ad, y, o, sonuk]) => `<div${sonuk ? ' class="o"' : ''}><span>${esc(ad)}</span><b>${esc(y)}</b><i><u style="width:${(Math.max(0, Math.min(1, o)) * 100).toFixed(1)}%"></u></i></div>`).join('')}</div>` : ''}${oneri ? `<div class="um-oneri">${simgeGlif(simge, 22)}<span>${esc(oneri)}</span></div>` : ''}</section>`;

// ---------- Nabız: günün içi ----------
/** Saf: günün hareketleri saatiyle [{ bas, son, ad, tip }] (dakika); saati olmayan kayıt grafikte gösterilmez */
export const hareketAnlari = (s, t) => (s.gunler?.[t]?.hareket || []).filter((x) => /^\d\d:\d\d$/.test(x.saat || '') && x.dk > 0).map((x) => ({ bas: dkOku(x.saat), son: Math.min(1440, dkOku(x.saat) + x.dk), ad: String(x.ad || 'Hareket').replace(/ \(.*/, ''), tip: x.tip }));
/** Saf: günün uyku aralıkları (dakika): o sabah biten gece ve varsa akşam başlayan */
export function uykuAnlari(s, t) {
  const l = s.saglikVeri?.uyku || [], u = l.find((x) => x.t === t && x.yatis && x.kalkis), y = l.find((x) => x.t === gunEkle(t, 1) && x.yatis && x.kalkis), o = [];
  if (u) { const a = dkOku(u.yatis), b = dkOku(u.kalkis); o.push([a < b ? a : 0, b]); }
  if (y && dkOku(y.yatis) >= 1080) o.push([dkOku(y.yatis), 1440]);
  return o;
}
/** Saf: tempo sınırları. Orta ve yüksek, yaşa göre en yüksek nabzın (220 − yaş) %50 ve %70'i (cdc.gov, heart.org); sakin, dinlenme nabzının 15 üstüne kadar */
export function tempoSiniri(s, t) {
  const yas = s.profil?.yas > 0 ? s.profil.yas : 35, en = 220 - yas, d = (s.saglikVeri?.nabiz || []).filter((x) => x.t <= t && gunFarki(x.t, t) <= 14).map((x) => x.deger), orta = Math.round(en * .5), sakin = Math.min(orta - 8, Math.round((d.length ? ort(d) : 60) + 15));
  return [sakin, orta, Math.round(en * .7)];
}
export const TEMPO = [['s', 'Sakin'], ['h', 'Hafif'], ['o', 'Orta'], ['y', 'Yüksek']];
/** Saf: her temponun dakikası [s, h, o, y]; ölçümler arası süre önceki ölçümün temposuna yazılır, ölçümsüz aralık sayılmaz */
export function tempo(l, sinir) {
  const o = [0, 0, 0, 0], yer = (v) => sinir.filter((x) => v >= x).length;
  for (const p of seriParcalari(l)) p.forEach((x, i) => { o[yer(x[1])] += i < p.length - 1 ? p[i + 1][0] - x[0] : 5; });
  return o;
}
/** Saf: günün zirvesi { an, v, hareket? }; ham: günün en yüksek tek ölçümü (kalpSeri z), yoksa çizginin tepesi */
export function zirve(l, hareket, ham = null) { const z = ham || l.reduce((a, x) => (x[1] > a[1] ? x : a)), h = hareket.find((x) => z[0] >= x.bas - 10 && z[0] <= x.son + 10); return { an: z[0], v: z[1], ...(h ? { hareket: h } : {}) }; }
const HAREKET_SOZ = { yuruyus: 'yürüyüşünde', kosu: 'koşunda', bisiklet: 'bisiklette', yuzme: 'yüzerken' };
export function nabizGunKartlari(s, l, t, gunOrt) {
  const z = zirve(l, hareketAnlari(s, t), s.hcGunluk?.kalpSeri?.[t]?.z), once = (s.hcGunluk?.kalp || []).filter((x) => x.t < t && gunFarki(x.t, t) <= 7 && x.ort > 0).map((x) => x.ort), o = once.length >= 3 ? Math.round(ort(once)) : null, f = o == null ? 0 : gunOrt - o;
  const mebran = mebranKart({ baslik: `En yüksek ${z.v}, ${saatYaz(z.an)}${z.hareket ? ` ${HAREKET_SOZ[z.hareket.tip] || 'antrenmanında'}` : ''}`,
    satirlar: o == null ? [] : [['Günün ortalaması', `${gunOrt} atım`, gunOrt / 120], ['Önceki günlerin', `${o} atım`, o / 120, true]],
    oneri: o == null ? '' : Math.abs(f) < 3 ? 'Ortalaman önceki günlerle aynı düzeyde' : `Ortalaman önceki günlerden ${Math.abs(f)} atım ${f > 0 ? 'yüksek' : 'düşük'}`, simge: 'kalp' });
  const d = tempo(l, tempoSiniri(s, t)), top = d.reduce((a, x) => a + x, 0);
  const tempoH = top >= 180 && !kayitModu(s.profil) ? kart('Günün temposu', `<dl class="uy-evreler tempo">${TEMPO.map(([k, ad], i) => `<div class="tp-${k}"><dt>${ad}</dt><dd><b>${sureYaz(d[i])}</b></dd><i aria-hidden="true"><u style="width:${((d[i] / top) * 100).toFixed(1)}%"></u></i></div>`).join('')}</dl>`) : '';
  return { mebran, tempo: tempoH };
}

// ---------- Gün gün ölçüler ----------
// esik: bundan küçük fark "aynı düzeyde"; yon: farkın sözü
const KIYAS = { nabiz: { esik: 1, yon: ['düşük', 'yüksek'] }, kalp: { esik: 2, yon: ['düşük', 'yüksek'] }, hrv: { esik: 2, yon: ['düşük', 'yüksek'] }, spo2: { esik: .4, yon: ['düşük', 'yüksek'] }, solunum: { esik: .5, yon: ['düşük', 'yüksek'] }, vo2: { esik: .4, yon: ['düşük', 'yüksek'] }, yag: { esik: .3, yon: ['düşük', 'yüksek'] } };
const deger = (x) => x.deger ?? x.ort;
/** Saf: son yedi gün ile önceki yedi günün günlük ortalaması { bu, gecen, fark } ; iki haftada da en az üç kayıt gerekir */
export function haftaKiyas(l, bugun) {
  const h = (a, b) => l.filter((x) => { const f = gunFarki(x.t, bugun); return f >= a && f <= b; }).map(deger).filter(Number.isFinite), bu = h(0, 6), g = h(7, 13);
  return bu.length >= 3 && g.length >= 3 ? { bu: ort(bu), gecen: ort(g), fark: ort(bu) - ort(g) } : null;
}
/** Saf: ilk yedi kaydın ortalamasından son yedi günün ortalamasına { ilk, son, fark, bas, hafta: [[gün sırası, ortalama]] }; en az üç hafta gerekir */
export function gidis(l, bugun) {
  const d = l.filter((x) => Number.isFinite(deger(x)) && gunFarki(x.t, bugun) < 365); if (!d.length || gunFarki(d[0].t, bugun) < 21) return null;
  const m = new Map(); for (const x of d) { const w = Math.floor(gunFarki(x.t, bugun) / 7); (m.get(w) || m.set(w, []).get(w)).push(deger(x)); }
  const h = [...m].sort((a, b) => b[0] - a[0]).map(([w, v]) => [w, ort(v)]); if (h.length < 3 || h.at(-1)[0] > 0) return null;
  return { ilk: h[0][1], son: h.at(-1)[1], fark: h.at(-1)[1] - h[0][1], bas: d[0].t, hafta: h };
}
/** Saf: yedi saat ve üstü uyunan geceler ile kısa gecelerin sabahındaki değer; her ikisinden en az sekiz gün gerekir */
export function uykuKiyas(l, uyku, bugun) {
  const m = new Map((uyku || []).map((x) => [x.t, x.saat])), d = l.filter((x) => m.get(x.t) > 0 && gunFarki(x.t, bugun) < 60 && Number.isFinite(deger(x))), a = d.filter((x) => m.get(x.t) >= 7).map(deger), b = d.filter((x) => m.get(x.t) < 7).map(deger);
  return a.length >= 8 && b.length >= 8 ? { uzun: ort(a), kisa: ort(b) } : null;
}
const ONERI = { nabiz: ['Yorgun ya da uykusuz günlerde birkaç atım oynaması olağan', 'uyku'], hrv: ['Günden güne oynar, haftalık ortalamaya bak', 'nabizAralik'], vo2: ['Tempolu yürüyüş bu değeri haftalar içinde artırır', 'spor'] };
export function olcuKartlari(s, id, o, l, bugun) {
  // Fark, ekranda yazan (yuvarlanmış) iki sayının farkıdır
  const y1 = ['km'].includes(o.birim) || o.on || ['solunum', 'vo2'].includes(id), yuv = (v) => (y1 ? Math.round(v * 10) / 10 : Math.round(v)), k0 = haftaKiyas(l, bugun), k = k0 && { bu: yuv(k0.bu), gecen: yuv(k0.gecen), fark: yuv(yuv(k0.bu) - yuv(k0.gecen)) }, yaz = (v) => `${o.on ? '%' : ''}${y1 ? ondalik(v) : sayi(Math.round(v))}${o.on ? '' : ` ${o.birim === 'VO₂ max' ? '' : o.birim}`.trimEnd()}`, c = [];
  if (k) {
    const q = KIYAS[id] || { esik: Math.max(k.gecen * .05, .1), yon: ['az', 'fazla'] }, ust = Math.max(k.bu, k.gecen) * 1.12, f = Math.abs(k.fark), fy = o.on ? `${ondalik(f)} puan` : yaz(f), toplam = !KIYAS[id];
    c.push(mebranKart({ baslik: f < q.esik ? 'Bu hafta geçen haftayla aynı düzeyde' : `Bu hafta geçen haftadan ${toplam ? 'günde ' : ''}${fy} ${q.yon[k.fark > 0 ? 1 : 0]}`, satirlar: [[toplam ? 'Bu hafta, günde' : 'Bu hafta', yaz(k.bu), k.bu / ust], [toplam ? 'Geçen hafta, günde' : 'Geçen hafta', yaz(k.gecen), k.gecen / ust, true]], oneri: ONERI[id]?.[0] || '', simge: ONERI[id]?.[1] }));
  }
  else c.push('<p class="ek-bekle">Haftalık kıyas, iki haftalık kayıtla burada çıkar.</p>');
  const g = KIYAS[id] && id !== 'spo2' && id !== 'kalp' ? gidis(l, bugun) : null;
  if (g) { g.ilk = yuv(g.ilk); g.son = yuv(g.son); g.fark = yuv(g.son - g.ilk); }
  if (g) c.push(kart('Başlangıçtan bu yana', `<div class="ek-gidis"><p><b>${Math.abs(g.fark) < KIYAS[id].esik ? 'Değişmedi' : `${g.fark > 0 ? '+' : '−'}${o.on ? `${ondalik(Math.abs(g.fark))} puan` : yaz(Math.abs(g.fark))}`}</b><span>${yaz(g.ilk)}, şimdi ${yaz(g.son)}</span></p>${gidisCizgi(g.hafta.map((x) => x[1]), g.hafta.map((x) => x[0]))}<div class="ek-tarih" aria-hidden="true"><span>${tarihYaz(g.bas, true)}</span><span>Bugün</span></div></div>`));
  const u = ['nabiz', 'hrv'].includes(id) ? uykuKiyas(l, s.saglikVeri?.uyku, bugun) : null;
  if (u && Math.abs(yuv(u.uzun) - yuv(u.kisa)) >= { nabiz: 3, hrv: 5 }[id]) { /* küçük fark anlamlıymış gibi gösterilmez */ const ust = Math.max(u.uzun, u.kisa) * 1.12; c.push(kart('Uykunla birlikte', `<div class="um-ol sade ek">${[['7 saat ve üstü uyku', u.uzun], ['Daha kısa uyku', u.kisa]].map(([ad, v], i) => `<div${i ? ' class="o"' : ''}><span>${ad}</span><b>${yaz(v)}</b><i><u style="width:${((v / ust) * 100).toFixed(1)}%"></u></i></div>`).join('')}</div>`)); }
  return c.join('');
}
