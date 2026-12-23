// Saatten gün gün gelen ölçülerin ekranı (24 Aralık): nabız, dinlenme nabzı, oksijen, HRV, solunum, mesafe, hareket kalorisi,
// kat, kondisyon, vücut yağı. Hepsi aynı düzen: seçili günün değeri, 7 ya da 30 günlük grafik, dönemin özeti, ne anlama
// geldiği, kaynağı. Tanı koymaz; sınır yalnız yerleşik eşiği olan yerde yazılır (oksijen: js/hcVeri.js spo2Dusuk ile aynı).
import { store, anahtar, gunFarki } from './store.js';
import { sil, geriKoy, nabizBandi } from './saglik.js';
import { sayfaAc, ikon, esc, sayi, ondalik, tarihYaz, bildir } from './ui.js';
import { gunGrafik, grafikSec, sonGunler, eksen, saatGrafik } from './saglikGrafik.js';
import { stil } from './saatEkran.js';

const y1 = (x) => ondalik(x);
const oturumlar = (s, bugun = anahtar()) => Object.keys(s.gunler || {}).filter((t) => t <= bugun && s.gunler[t].hareket?.length).sort().flatMap((t) => s.gunler[t].hareket.map((x) => ({ t, x })));
function hareketGunleri(s) { // gün gün toplam dakika
  const m = new Map();
  for (const { t, x } of oturumlar(s)) m.set(t, { t, deger: (m.get(t)?.deger || 0) + (x.dk || 0), kaynak: x.kaynak, kaynakAd: x.kaynakAd });
  return [...m.values()].filter((x) => x.deger > 0);
}
// eks: sabit ölçek [alt, üst, adım] (değer dışına çıkarsa genişler); enAz: ölçeğin en dar hâli, küçük oynama iniş çıkış gibi görünmesin; kisisel: kişinin
// kendi olağan aralığı bant olur. Toplamlar (adım, yol, kalori, kat, dakika) hep sıfırdan başlayan sütundur.
// al(s): [{ t, deger } ya da { t, min, max, ort }]; elle: elle giriş türü
export const OLCU = {
  kalp: { ad: 'Nabız', renk: 'nabiz', birim: 'atım', al: (s) => s.hcGunluk?.kalp, tur: 'aralik', eks: [40, 160, 40], yaz: (x) => (x.min ? `${x.min}–${x.max}` : `${x.ort}`), ozet: (l) => [['Ortalama', `${sayi(ort(l, 'ort'))}`], ...(l.some((x) => x.min) ? [['En düşük', `${Math.min(...l.filter((x) => x.min).map((x) => x.min))}`], ['En yüksek', `${Math.max(...l.filter((x) => x.max).map((x) => x.max))}`]] : [])], ne: 'Gün içindeki en düşük ve en yüksek nabzın. Yürürken ve merdivende yükselmesi olağandır.' },
  nabiz: { ad: 'Dinlenme nabzı', renk: 'nabiz', birim: 'atım', al: (s) => s.saglikVeri?.nabiz, tur: 'nokta', enAz: 40, kisisel: true, yaz: (x) => sayi(x.deger), ne: 'Dinlenirkenki nabzın. Düzenli yürüdükçe ve kilo verdikçe genelde yavaş yavaş düşer.', elle: 'nabiz', nasil: 'saglik-nabiz', liste: 'nabiz' },
  spo2: { ad: 'Kandaki oksijen', renk: 'oksijen', birim: '%', on: true, al: (s) => s.hcGosterge?.spo2, tur: 'nokta', eks: [90, 100, 5], yaz: (x) => y1(x.deger), bant: [95, 100], ne: 'Gecenin ortalaması. %95 ve üstü olağandır; birkaç gece üst üste %92’nin altındaysa bir doktora danış.' },
  hrv: { ad: 'Kalp hızı değişkenliği', renk: 'nabiz', birim: 'ms', al: (s) => s.hcGosterge?.hrv, tur: 'nokta', enAz: 60, kisisel: true, yaz: (x) => sayi(x.deger), ne: 'Kişiden kişiye çok değişir. Yalnız kendi ortalamanla karşılaştır; yorgun ve uykusuz günde düşebilir.' },
  solunum: { ad: 'Solunum', renk: 'oksijen', birim: 'nefes/dk', al: (s) => s.hcGunluk?.solunum, tur: 'nokta', enAz: 10, yaz: (x) => y1(x.deger), ne: 'Uykudaki solunum sayın. Kendi ortalamana yakın kalması beklenir.' },
  hareket: { ad: 'Hareket', renk: 'spor', birim: 'dk', al: hareketGunleri, tur: 'sutun', yaz: (x) => sayi(x.deger), ne: 'Saatinden gelen ve senin yazdığın hareketler. Yanlış olanı aç, düzelt ya da sil.', topla: 'dk', elle: 'hareket', oturum: true },
  mesafe: { ad: 'Mesafe', renk: 'yol', birim: 'km', al: (s) => s.hcGunluk?.mesafe?.map((x) => ({ ...x, deger: x.deger / 1000 })), tur: 'sutun', yaz: (x) => y1(x.deger), ne: 'Gün boyunca aldığın yol.', topla: 'km' },
  aktifKalori: { ad: 'Hareket kalorisi', renk: 'alev', birim: 'kcal', al: (s) => s.hcGunluk?.aktifKalori, tur: 'sutun', yaz: (x) => sayi(x.deger), ne: 'Saatinin tahmini. Günlük kalori hedefine eklenmez, çünkü saatler çoğu zaman fazla yazar.' },
  kat: { ad: 'Çıkılan kat', renk: 'kat', birim: 'kat', al: (s) => s.hcGunluk?.kat, tur: 'sutun', yaz: (x) => sayi(x.deger), ne: 'Merdivenle çıktığın kat.', topla: 'kat' },
  vo2: { ad: 'Kondisyon', renk: 'kondisyon', birim: 'VO₂ max', al: (s) => s.hcGunluk?.vo2, tur: 'nokta', enAz: 20, yaz: (x) => y1(x.deger), ne: 'Saatinin tahmini. Düzenli tempolu yürüyüşle haftalar içinde yavaşça yükselir.' },
  yag: { ad: 'Vücut yağı, tartıdan', renk: 'yag', birim: '%', on: true, al: (s) => s.saglikVeri?.yagTarti?.map((x) => ({ ...x, deger: x.yuzde })), tur: 'nokta', enAz: 20, yaz: (x) => y1(x.deger), ne: 'Akıllı tartın bunu zayıf akımla tahmin eder; su ve saat sonucu oynatır. Mezurayla bulunan yüzdeden farklı bir yöntemdir, ikisini karşılaştırma.' },
};
/** Saf: ölçünün ölçeği, bandı ve gün değeri; kutu (js/saglikPano.js) ve iç ekran aynısını kullanır */
export function olcuOlcek(id, l, tl) {
  const o = OLCU[id], m = new Map(l.map((x) => [x.t, x])), d = tl.map((t) => m.get(t)).filter(Boolean), nb = o.kisisel && l.length ? nabizBandi(l) : null, bant = nb?.kisisel ? [nb.alt, nb.ust] : o.bant || null;
  const hep = [...d.flatMap((x) => (o.tur === 'aralik' ? (x.min ? [x.min, x.max] : [x.ort]) : [x.deger])), ...(o.kisisel && bant ? bant : [])];
  const deger = (t) => { const x = m.get(t); return !x ? null : o.tur === 'aralik' ? (x.min ? { alt: x.min, ust: x.max, ort: x.ort } : { alt: x.ort - 1, ust: x.ort + 1 }) : x.deger; };
  if (!d.length) return { eks: null, bant, deger };
  let eks;
  if (o.tur === 'sutun') eks = eksen(hep, { alt: 0 });
  else if (o.eks) {
    let [a, u, k] = o.eks; while (Math.min(...hep) < a && a - k >= 0) a -= k; while (Math.max(...hep) > u && id !== 'spo2') u += k;
    eks = { alt: a, ust: u, adim: k, cizgi: Array.from({ length: Math.round((u - a) / k) + 1 }, (_, i) => a + i * k) };
  }
  else { // ortada kişinin değerleri, iki eşit aralıklı üç çizgi
    const a = Math.min(...hep), u = Math.max(...hep), y = Math.max(o.enAz, (u - a) * 1.25), k = [2, 5, 10, 20, 25, 30, 40, 50, 75, 100].find((x) => x >= y / 2) || Math.ceil(y / 2), alt = Math.max(0, Math.min(Math.floor(a / 5) * 5, Math.round(((a + u) / 2 - k) / 5) * 5));
    eks = { alt, ust: alt + 2 * k, adim: k, cizgi: [alt, alt + k, alt + 2 * k] };
    if (u > eks.ust) { eks.ust += k; eks.cizgi.push(eks.ust); }
  }
  return { eks, bant, deger };
}
const ort = (l, k = 'deger') => l.reduce((a, x) => a + x[k], 0) / (l.length || 1);
export const olcuDegeri = (id, x) => { const o = OLCU[id]; return `${o.on ? '%' : ''}${o.yaz(x)}`; };
const kaynagi = (s, id, x) => x?.kaynakAd || s.hcGunluk?.kaynak?.[id] || (x?.kaynak === 'hc' || !OLCU[id].elle ? 'Saatinden' : 'Elle girdin');
export const gunSoz = (t, bugun) => { const f = gunFarki(t, bugun); return f === 0 ? 'Bugün' : f === 1 ? 'Dün' : tarihYaz(t, true); };

export function olcuAc(id) {
  stil();
  const o = OLCU[id], bugun = anahtar();
  let donem = 7, t = null;
  const { sayfa } = sayfaAc({ baslik: o.ad, sinif: `tam-boy saglik-sayfa ol as as-${o.renk}`, icerik: '<div class="yigin" data-ol></div>' });
  const kok = sayfa.querySelector('[data-ol]');
  const kaynak1 = (s, x) => (o.oturum ? '' : `<p class="ol-kaynak">${esc(kaynagi(s, id, x))}, ${gunSoz(x.t, bugun).toLocaleLowerCase('tr')}</p>`);
  const ciz = () => {
    const s = store.get(), l = (o.al(s) || []).filter((x) => x.t <= bugun);
    const eylem = o.elle ? `<div class="uy-eylem${o.nasil ? '' : ' tek'}">${o.nasil ? `<button type="button" class="dugme ikincil-d" data-hikaye="${o.nasil}">Nasıl ölçülür?</button>` : ''}<button type="button" class="dugme" data-saglik-ekle>${ikon('arti', 'k')} Ekle</button></div>` : '';
    if (!l.length) { kok.innerHTML = `<section class="ol-bas bos"><h3>${esc(o.ad)} burada görünecek</h3><p>${o.elle ? 'Elle girebilir ya da saatinden alabilirsin.' : 'Saatin gönderdiğinde kendiliğinden gelir.'}</p></section>${eylem}`; return; }
    // Son kayıt 7 günden eskiyse 30 güne geçilir: boş grafik açılmasın
    if (t == null) { t = l.at(-1).t; if (gunFarki(t, bugun) > 6) donem = 30; }
    const x = l.find((y) => y.t === t) || l.at(-1), tl = sonGunler(bugun, donem), m = new Map(l.map((y) => [y.t, y])), d = tl.map((g) => m.get(g)).filter(Boolean);
    const { eks: e, bant, deger } = olcuOlcek(id, l, tl), saatlik = id === 'kalp' && x.t === s.hcGunluk?.kalpSaat?.t && s.hcGunluk.kalpSaat.l.length > 1 ? s.hcGunluk.kalpSaat.l : null;
    const ozet = !d.length ? [] : o.ozet ? o.ozet(d) : [['Ortalama', `${o.on ? '%' : ''}${o.birim === 'km' || o.on || ['solunum', 'vo2'].includes(id) ? y1(ort(d)) : sayi(ort(d))}${o.topla ? ` ${o.topla}` : ''}`], ...(o.topla ? [['Toplam', `${o.birim === 'km' ? y1(d.reduce((a, y) => a + y.deger, 0)) : sayi(d.reduce((a, y) => a + y.deger, 0))} ${o.topla}`]] : d.length > 1 ? [['En düşük', olcuDegeri(id, d.reduce((a, y) => (y.deger < a.deger ? y : a)))], ['En yüksek', olcuDegeri(id, d.reduce((a, y) => (y.deger > a.deger ? y : a)))]] : [])];
    kok.innerHTML = `<section class="ol-bas"><p class="ol-gun">${gunSoz(x.t, bugun)}</p><p class="ol-deger" data-g-deger>${esc(olcuDegeri(id, x))}${o.on ? '' : `<small>${o.birim}</small>`}</p>
        <div class="uy-donem" role="group" aria-label="Dönem">${[[7, '7 gün'], [30, '30 gün']].map(([n, ad]) => `<button type="button" data-ol-donem="${n}" aria-pressed="${n === donem}">${ad}</button>`).join('')}</div>
        ${d.length ? gunGrafik({ tur: o.tur, gunler: tl, bugun, deger, eks: e, yazE: (v) => `${o.on ? '%' : ''}${ondalik(v)}`, yaz: (g) => `${olcuDegeri(id, m.get(g))} ${o.on ? '' : o.birim}`, secili: x.t, ad: `${o.ad}, son ${donem} gün`, yukseklik: 190, bant }) : `<p class="uy-alt">Son ${donem} günde kayıt yok.</p>`}</section>
      ${saatlik ? `<section class="uy-kutu"><div class="uy-bas"><h3>Gün içinde</h3></div>${saatGrafik({ l: saatlik, eks: e, ad: 'Bugünün nabzı saat saat' })}</section>` : ''}
      ${ozet.length ? `<div class="ol-ozet">${ozet.map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      ${o.kisisel && bant ? `<p class="ol-bant"><i></i>Olağan aralığın ${sayi(bant[0])}–${sayi(bant[1])} ${o.birim}</p>` : ''}
      <p class="ol-ne">${esc(o.ne)}</p>${kaynak1(s, x)}
      ${eylem}
      ${o.oturum ? `<div class="sg-gecmis tekli"><h3 class="pl-baslik">Son hareketlerin</h3><div class="liste">${oturumlar(s, bugun).slice(-8).reverse().map((y) => `<button type="button" class="liste-ogesi" data-ol-oturum="${esc(y.x.id || '')}" data-gun-t="${y.t}"><span class="esnek"><b>${esc((y.x.ad || 'Hareket').replace(/ \(.*/, ''))}, ${sayi(y.x.dk)} dk</b><span>${gunSoz(y.t, bugun)}, ${esc(y.x.kaynakAd || (y.x.kaynak === 'hc' ? 'saatinden' : 'elle girdin'))}</span></span>${ikon('kalem', 'k')}</button>`).join('')}</div></div>` : ''}
      ${o.liste ? `<div class="sg-gecmis"><h3 class="pl-baslik">Kayıtların</h3><div class="liste">${(s.saglikVeri[o.liste] || []).map((y, i) => [y, i]).reverse().slice(0, 4).map(([y, i]) => `<div class="liste-ogesi"><span class="esnek"><b>${esc(olcuDegeri(id, y))} ${o.on ? '' : o.birim}</b><span>${gunSoz(y.t, bugun)}, ${esc(kaynagi(s, id, y))}</span></span><button class="ikon-dugme" data-sil="${i}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div></div>` : ''}`;
  };
  ciz();
  grafikSec(kok, (g) => { t = g; ciz(); });
  sayfa.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ol-donem]'), x = e.target.closest('[data-sil]');
    const h = e.target.closest('[data-ol-oturum]');
    if (h) { const k = store.get().gunler[h.dataset.gunT]?.hareket.find((y) => String(y.id || '') === h.dataset.olOturum); if (k) import('./elleGiris.js').then((m) => m.hareketAc(h.dataset.gunT, k, { sonra: () => { if (kok.isConnected) { t = null; ciz(); } } })); return; }
    if (b) { donem = +b.dataset.olDonem; ciz(); } else if (x) { const eski = sil(o.liste, +x.dataset.sil); t = null; ciz(); bildir('Kayıt silindi', { geriAl: () => { geriKoy(o.liste, eski); if (kok.isConnected) { t = null; ciz(); } } }); } else if (e.target.closest('[data-saglik-ekle]')) import('./elleGir.js').then((m) => m.elleAc(o.elle, undefined, { sonra: () => { if (kok.isConnected) { t = null; ciz(); } } }));
  });
  return { sayfa };
}
