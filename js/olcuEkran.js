// Saatten gün gün gelen ölçülerin ekranı (24 Aralık): nabız, dinlenme nabzı, oksijen, HRV, solunum, mesafe, hareket kalorisi,
// kat, kondisyon, vücut yağı. Hepsi aynı düzen: seçili günün değeri, 7 ya da 30 günlük grafik, dönemin özeti, ne anlama
// geldiği, kaynağı. Tanı koymaz; sınır yalnız yerleşik eşiği olan yerde yazılır (oksijen: js/hcVeri.js spo2Dusuk ile aynı).
import { store, anahtar, gunFarki } from './store.js';
import { sil, geriKoy, nabizBandi } from './saglik.js';
import { sayfaAc, ikon, esc, sayi, ondalik, tarihYaz, bildir } from './ui.js';
import { gunGrafik, grafikSec, sonGunler, eksen, saatGrafik, seriGez, saatYaz } from './saglikGrafik.js';
import { seriOku } from './hcVeri.js';
import { simgeGlif } from './simgeler.js';
import { nabizGunKartlari, olcuKartlari, hareketAnlari, uykuAnlari, tempoSiniri, zirve } from './olcuEk.js';
import { stil } from './saatEkran.js';

const y1 = (x) => ondalik(x);
/** Günün nabız ölçümleri [[dakika, atım]]; yoksa null */
export const kalpSerisi = (s, t) => { const l = seriOku(s.hcGunluk?.kalpSeri?.[t]?.s); return l.length > 1 ? l : null; };
const oturumlar = (s, bugun = anahtar()) => Object.keys(s.gunler || {}).filter((t) => t <= bugun && s.gunler[t].hareket?.length).sort().flatMap((t) => s.gunler[t].hareket.map((x) => ({ t, x })));
function hareketGunleri(s) { // gün gün toplam dakika
  const m = new Map();
  for (const { t, x } of oturumlar(s)) m.set(t, { t, deger: (m.get(t)?.deger || 0) + (x.dk || 0), kaynak: x.kaynak, kaynakAd: x.kaynakAd });
  return [...m.values()].filter((x) => x.deger > 0);
}
// eks: sabit ölçek [alt, üst, adım] (değer dışına çıkarsa genişler); enAz: ölçeğin en dar hâli, küçük oynama iniş çıkış gibi görünmesin; kisisel: kişinin
// kendi olağan aralığı yazıyla söylenir. Toplamlar (adım, yol, kalori, kat, dakika) hep sıfırdan başlayan sütundur.
// al(s): [{ t, deger } ya da { t, min, max, ort }]; elle: elle giriş türü
export const OLCU = {
  kalp: { ad: 'Nabız', renk: 'nabiz', birim: 'atım', al: (s) => s.hcGunluk?.kalp, tur: 'aralik', eks: [40, 160, 40], yaz: (x) => (x.min ? `${x.min}–${x.max}` : `${x.ort}`), ozet: (l) => [['Ortalama', `${sayi(ort(l, 'ort'))}`], ...(l.some((x) => x.min) ? [['En düşük', `${Math.min(...l.filter((x) => x.min).map((x) => x.min))}`], ['En yüksek', `${Math.max(...l.filter((x) => x.max).map((x) => x.max))}`]] : [])], ne: 'Gün içindeki en düşük ve en yüksek nabzın. Yürürken ve merdivende yükselmesi olağandır.' },
  nabiz: { ad: 'Dinlenme nabzı', renk: 'nabiz', birim: 'atım', al: (s) => s.saglikVeri?.nabiz, tur: 'nokta', enAz: 20, kisisel: true, yaz: (x) => sayi(x.deger), ne: 'Düzenli yürüdükçe ve kilo verdikçe genelde yavaşça düşer.', elle: 'nabiz', nasil: 'saglik-nabiz', liste: 'nabiz' },
  spo2: { ad: 'Kandaki oksijen', renk: 'oksijen', birim: '%', on: true, al: (s) => s.hcGosterge?.spo2, tur: 'nokta', eks: [90, 100, 5], yaz: (x) => y1(x.deger), ne: 'Gecenin ortalaması. %95 ve üstü olağandır; birkaç gece üst üste %92’nin altındaysa bir doktora danış.' },
  hrv: { ad: 'Kalp hızı değişkenliği', renk: 'nabiz', birim: 'ms', al: (s) => s.hcGosterge?.hrv, tur: 'nokta', enAz: 30, kisisel: true, yaz: (x) => sayi(x.deger), ne: 'Kişiden kişiye çok değişir. Yalnız kendi ortalamanla karşılaştır; yorgun ve uykusuz günde düşebilir.' },
  solunum: { ad: 'Solunum', renk: 'oksijen', birim: 'nefes/dk', al: (s) => s.hcGunluk?.solunum, tur: 'nokta', enAz: 8, yaz: (x) => y1(x.deger), ne: 'Uykudaki solunum sayın. Kendi ortalamana yakın kalması beklenir.' },
  hareket: { ad: 'Hareket', renk: 'spor', birim: 'dk', al: hareketGunleri, tur: 'sutun', yaz: (x) => sayi(x.deger), ne: 'Saatinden gelen ve senin yazdığın hareketler. Yanlış olanı aç, düzelt ya da sil.', topla: 'dk', elle: 'hareket', oturum: true },
  mesafe: { ad: 'Mesafe', renk: 'yol', birim: 'km', al: (s) => s.hcGunluk?.mesafe?.map((x) => ({ ...x, deger: x.deger / 1000 })), tur: 'sutun', yaz: (x) => y1(x.deger), ne: 'Gün boyunca aldığın yol.', topla: 'km' },
  aktifKalori: { ad: 'Hareket kalorisi', renk: 'alev', birim: 'kcal', al: (s) => s.hcGunluk?.aktifKalori, tur: 'sutun', yaz: (x) => sayi(x.deger), ne: 'Saatinin tahmini. Günlük kalori hedefine eklenmez, çünkü saatler çoğu zaman fazla yazar.' },
  kat: { ad: 'Çıkılan kat', renk: 'kat', birim: 'kat', al: (s) => s.hcGunluk?.kat, tur: 'sutun', yaz: (x) => sayi(x.deger), ne: 'Merdivenle çıktığın kat.', topla: 'kat' },
  vo2: { ad: 'Kondisyon', renk: 'kondisyon', birim: 'VO₂ max', al: (s) => s.hcGunluk?.vo2, tur: 'nokta', enAz: 10, yaz: (x) => y1(x.deger), ne: 'Saatinin tahmini. Düzenli tempolu yürüyüşle haftalar içinde yavaşça yükselir.' },
  yag: { ad: 'Vücut yağı, tartıdan', renk: 'yag', birim: '%', on: true, al: (s) => s.saglikVeri?.yagTarti?.map((x) => ({ ...x, deger: x.yuzde })), tur: 'nokta', enAz: 10, yaz: (x) => y1(x.deger), ne: 'Akıllı tartın bunu zayıf akımla tahmin eder; su ve saat sonucu oynatır. Mezurayla bulunan yüzdeden farklı bir yöntemdir, ikisini karşılaştırma.' },
};
/** Saf: ölçünün ölçeği, olağan aralığı ve gün değeri; kutu (js/saglikPano.js) ve iç ekran aynısını kullanır */
export function olcuOlcek(id, l, tl) {
  const o = OLCU[id], m = new Map(l.map((x) => [x.t, x])), d = tl.map((t) => m.get(t)).filter(Boolean), nb = o.kisisel && l.length ? nabizBandi(l) : null, bant = nb?.kisisel ? [nb.alt, nb.ust] : null;
  const hep = d.flatMap((x) => (o.tur === 'aralik' ? (x.min ? [x.min, x.max] : [x.ort]) : [x.deger]));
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
  let donem = 7, t = null, an = null; // donem 1: günün içi (yalnız nabız, ölçümü varsa); an: imlecin durduğu ölçüm
  const gunLer = (s) => Object.keys(s.hcGunluk?.kalpSeri || {}).filter((g) => g <= bugun && kalpSerisi(s, g)).sort();
  if (id === 'kalp') { const g = gunLer(store.get()); if (g.length && gunFarki(g.at(-1), bugun) <= 1) { donem = 1; t = g.at(-1); } }
  const { sayfa } = sayfaAc({ baslik: o.ad, sinif: `tam-boy saglik-sayfa ol as as-${o.renk}`, icerik: '<div class="yigin" data-ol></div>' });
  const kok = sayfa.querySelector('[data-ol]');
  const kaynak1 = (s, x) => (o.oturum ? '' : `<p class="ol-kaynak">${esc(kaynagi(s, id, x))}, ${gunSoz(x.t, bugun).toLocaleLowerCase('tr')}</p>`);
  let seri = {};
  const ciz = () => {
    seri = {};
    const s = store.get(), l = (o.al(s) || []).filter((x) => x.t <= bugun);
    const eylem = o.elle ? `<div class="uy-eylem${o.nasil ? '' : ' tek'}">${o.nasil ? `<button type="button" class="dugme ikincil-d" data-hikaye="${o.nasil}">Nasıl ölçülür?</button>` : ''}<button type="button" class="dugme" data-saglik-ekle>${ikon('arti', 'k')} Ekle</button></div>` : '';
    if (!l.length) { kok.innerHTML = `<section class="ol-bas bos"><h3>${o.ad.includes(', tartıdan') ? 'Tartının ölçtüğü yağ' : esc(o.ad)} burada görünecek</h3><p>${o.elle ? 'Elle girebilir ya da saatinden alabilirsin.' : `${o.ad.includes(', tartıdan') ? 'Akıllı tartın' : 'Saatin'} gönderdiğinde kendiliğinden gelir.`}</p></section>${eylem}`; return; }
    const donemler = `<div class="uy-donem" role="group" aria-label="Dönem">${[...(id === 'kalp' && gunLer(s).length ? [[1, 'Gün']] : []), [7, '7 gün'], [30, '30 gün']].map(([n, ad]) => `<button type="button" data-ol-donem="${n}" aria-pressed="${n === donem}">${ad}</button>`).join('')}</div>`;
    if (donem === 1) { // gün içi: gerçek ölçümler, imleç son ölçümde
      const g = gunLer(s); if (!g.includes(t)) t = g.at(-1);
      const l1 = kalpSerisi(s, t), q = l1.find((x) => x[0] === an) || l1.at(-1), e = olcuOlcek('kalp', l, [t]).eks || { alt: 40, ust: 160, cizgi: [40, 80, 120, 160] }, v = l1.map((x) => x[1]), i = g.indexOf(t), dn = (s.saglikVeri?.nabiz || []).find((x) => x.t === t);
      const z = s.hcGunluk.kalpSeri[t].z || null, gk = l.find((x) => x.t === t), en = gk?.min ? [Math.min(gk.min, ...v), z ? z[1] : Math.max(gk.max, ...v), gk.ort] : [Math.min(...v), Math.max(...v), Math.round(v.reduce((a, x) => a + x, 0) / v.length)];
      const ek = nabizGunKartlari(s, l1, t, en[2]), tl7 = sonGunler(bugun, 7), o7 = olcuOlcek('kalp', l, tl7);
      an = q[0]; seri = { l: l1, eks: e };
      kok.innerHTML = `<section class="ol-bas"><div class="uy-gez"><button type="button" class="ikon-dugme" data-ol-gez="-1" aria-label="Önceki gün" ${i ? '' : 'disabled'}>${ikon('sol', 'k')}</button><b>${gunSoz(t, bugun)}</b><button type="button" class="ikon-dugme" data-ol-gez="1" aria-label="Sonraki gün" ${i < g.length - 1 ? '' : 'disabled'}>${ikon('sag', 'k')}</button></div>
          <p class="ol-an" data-ol-an>${saatYaz(q[0])}</p><p class="ol-deger" data-g-deger>${q[1]}<small>atım</small></p>${donemler}${saatGrafik({ l: l1, eks: e, secili: q[0], ad: 'Günün nabzı', sinir: tempoSiniri(s, t), zirve: zirve(l1, [], z), serit: [...uykuAnlari(s, t).map(([bas, son]) => ({ bas, son, tur: 'uyku', simge: simgeGlif('uyku', 13) })), ...hareketAnlari(s, t).map((x) => ({ ...x, tur: 'spor', simge: simgeGlif(x.tip === 'yuruyus' ? 'adim' : 'spor', 13) }))] })}</section>
        <div class="ol-ozet"><div><span>Aralık</span><b>${en[0]}–${en[1]}</b></div><div><span>Ortalama</span><b>${en[2]}</b></div>${dn ? `<div><span>Dinlenme</span><b>${dn.deger}</b></div>` : ''}</div>
        ${ek.mebran}${ek.tempo}${l.length > 1 ? `<section class="uy-kutu"><div class="uy-bas"><h3>Son 7 gün</h3></div>${gunGrafik({ tur: 'aralik', gunler: tl7, bugun, deger: o7.deger, eks: o7.eks, yaz: (g) => olcuDegeri('kalp', l.find((x) => x.t === g)), secili: t, ad: 'Son 7 günün nabız aralığı', yukseklik: 120 })}</section>` : ''}${gk ? kaynak1(s, gk) : ''}`;
      return;
    }
    // Son kayıt 7 günden eskiyse 30 güne geçilir: boş grafik açılmasın
    if (t == null) { t = l.at(-1).t; if (gunFarki(t, bugun) > 6) donem = 30; }
    const x = l.find((y) => y.t === t) || l.at(-1), tl = sonGunler(bugun, donem), m = new Map(l.map((y) => [y.t, y])), d = tl.map((g) => m.get(g)).filter(Boolean);
    const { eks: e, bant, deger } = olcuOlcek(id, l, tl);
    const ozet = !d.length ? [] : o.ozet ? o.ozet(d) : [['Ortalama', `${o.on ? '%' : ''}${o.birim === 'km' || o.on || ['solunum', 'vo2'].includes(id) ? y1(ort(d)) : sayi(ort(d))}${o.topla ? ` ${o.topla}` : ''}`], ...(o.topla ? [['Toplam', `${o.birim === 'km' ? y1(d.reduce((a, y) => a + y.deger, 0)) : sayi(d.reduce((a, y) => a + y.deger, 0))} ${o.topla}`]] : d.length > 1 ? [['En düşük', olcuDegeri(id, d.reduce((a, y) => (y.deger < a.deger ? y : a)))], ['En yüksek', olcuDegeri(id, d.reduce((a, y) => (y.deger > a.deger ? y : a)))]] : [])];
    kok.innerHTML = `<section class="ol-bas"><p class="ol-gun">${gunSoz(x.t, bugun)}</p><p class="ol-deger" data-g-deger>${esc(olcuDegeri(id, x))}${o.on ? '' : `<small>${o.birim}</small>`}</p>
        ${donemler}
        ${d.length ? gunGrafik({ tur: o.tur, gunler: tl, bugun, deger, eks: e, yazE: (v) => `${o.on ? '%' : ''}${ondalik(v)}`, yaz: (g) => `${olcuDegeri(id, m.get(g))} ${o.on ? '' : o.birim}`, secili: x.t, ad: `${o.ad}, son ${donem} gün`, yukseklik: 190 }) : `<p class="uy-alt">Son ${donem} günde kayıt yok.</p>`}</section>
      ${ozet.length ? `<div class="ol-ozet">${ozet.map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>` : ''}
      ${o.kisisel && bant ? `<p class="ol-bant">Olağan aralığın ${sayi(bant[0])}–${sayi(bant[1])} ${o.birim}</p>` : ''}
      ${olcuKartlari(s, id, o, l, bugun)}
      <p class="ol-ne">${esc(o.ne)}</p>${kaynak1(s, x)}
      ${eylem}
      ${o.oturum ? `<div class="sg-gecmis tekli"><h3 class="pl-baslik">Son hareketlerin</h3><div class="liste">${oturumlar(s, bugun).slice(-8).reverse().map((y) => `<button type="button" class="liste-ogesi" data-ol-oturum="${esc(y.x.id || '')}" data-gun-t="${y.t}"><span class="esnek"><b>${esc((y.x.ad || 'Hareket').replace(/ \(.*/, ''))}, ${sayi(y.x.dk)} dk</b><span>${gunSoz(y.t, bugun)}, ${esc(y.x.kaynakAd || (y.x.kaynak === 'hc' ? 'saatinden' : 'elle girdin'))}</span></span>${ikon('kalem', 'k')}</button>`).join('')}</div></div>` : ''}
      ${o.liste ? `<div class="sg-gecmis"><h3 class="pl-baslik">Kayıtların</h3><div class="liste">${(s.saglikVeri[o.liste] || []).map((y, i) => [y, i]).reverse().slice(0, 4).map(([y, i]) => `<div class="liste-ogesi"><span class="esnek"><b>${esc(olcuDegeri(id, y))} ${o.on ? '' : o.birim}</b><span>${gunSoz(y.t, bugun)}, ${esc(kaynagi(s, id, y))}</span></span><button class="ikon-dugme" data-sil="${i}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div></div>` : ''}`;
  };
  ciz();
  grafikSec(kok, (g) => { if (donem === 1 && !kalpSerisi(store.get(), g)) donem = 7; t = g; an = null; ciz(); });
  seriGez(kok, () => seri, (q) => { an = q[0]; kok.querySelector('[data-ol-an]').textContent = saatYaz(q[0]); kok.querySelector('[data-g-deger]').firstChild.data = q[1]; });
  sayfa.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ol-donem]'), x = e.target.closest('[data-sil]');
    const h = e.target.closest('[data-ol-oturum]');
    if (h) { const k = store.get().gunler[h.dataset.gunT]?.hareket.find((y) => String(y.id || '') === h.dataset.olOturum); if (k) import('./elleGiris.js').then((m) => m.hareketAc(h.dataset.gunT, k, { sonra: () => { if (kok.isConnected) { t = null; ciz(); } } })); return; }
    const gz = e.target.closest('[data-ol-gez]'); if (gz) { const g = gunLer(store.get()); t = g[g.indexOf(t) + +gz.dataset.olGez] || t; an = null; ciz(); return; }
    if (b) { donem = +b.dataset.olDonem; an = null; ciz(); } else if (x) { const eski = sil(o.liste, +x.dataset.sil); t = null; ciz(); bildir('Kayıt silindi', { geriAl: () => { geriKoy(o.liste, eski); if (kok.isConnected) { t = null; ciz(); } } }); } else if (e.target.closest('[data-saglik-ekle]')) import('./elleGir.js').then((m) => m.elleAc(o.elle, undefined, { sonra: () => { if (kok.isConnected) { t = null; ciz(); } } }));
  });
  return { sayfa };
}
