// Uyku ekranı (24 Aralık, baştan): gecenin kendisi (evreler ve gerçek saatler), Mebran'ın yorumu, son 7 ya da 30 gece ve
// yatış kalkış düzeni. Kayıt yokken de açılır; saatten gelmiyorsa nedenini ve yolunu söyler. Veri: js/hcVeri.js, js/saglik.js.
import { store, anahtar, gunEkle, gunFarki } from './store.js';
import { veri, sil, UYKU_BANDI, UYKU_KISA } from './saglik.js';
import { sayfaAc, ikon, esc, bildir, tarihYaz } from './ui.js';
import { gunGrafik, grafikSec, sonGunler, eksen, geceCizimi, evreSureleri } from './saglikGrafik.js';
import { uykuYorum } from './mebraSaat.js';
import { stil } from './saatEkran.js';

const dkYaz = (d) => { const s = Math.floor(d / 60), k = Math.round(d % 60); return s ? `${s} sa${k ? ` ${k} dk` : ''}` : `${k} dk`; };
export const sureYaz = (saat) => dkYaz(Math.round(saat * 60));
const buyukSure = (saat) => { const d = Math.round(saat * 60), s = Math.floor(d / 60), k = d % 60; return `${s}<small>sa</small>${k ? ` ${k}<small>dk</small>` : ''}`; };
const dkOku = (x) => { const [a, b] = x.split(':').map(Number); return a * 60 + b; };
const ort = (l) => l.reduce((a, x) => a + x, 0) / l.length;
const saatNokta = (d) => { const x = ((Math.round(d / 5) * 5) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}.${String(x % 60).padStart(2, '0')}`; };
export const geceAdi = (t, bugun = anahtar()) => { const f = gunFarki(t, bugun); return f === 0 ? 'Bu gece' : f === 1 ? 'Dün gece' : tarihYaz(t, true); };
/** Saf: geçerli geceler, eskiden yeniye */
export const geceler = (s, bugun = anahtar()) => (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0 && x.saat < 18 && x.t <= bugun);
/** Saf: dönem özeti { ort, gece, yatis, kalkis, oynama } (oynama: yatış saatinin ortalama sapması, dk) */
export function uykuOzeti(l) {
  if (!l.length) return null;
  const y = l.filter((x) => x.yatis && x.kalkis), yer = (x) => (dkOku(x) + 1440 - 720) % 1440; // öğlenden sayılır: 23.50 ile 00.10 yan yana
  const yl = y.map((x) => yer(x.yatis)), kl = y.map((x) => dkOku(x.kalkis)), yo = yl.length ? ort(yl) : null;
  return { ort: ort(l.map((x) => x.saat)), gece: l.length, ...(yl.length >= 3 ? { yatis: saatNokta(yo + 720), kalkis: saatNokta(ort(kl)), oynama: Math.round(ort(yl.map((x) => Math.abs(x - yo)))) } : {}) };
}

const evreHtml = (u) => {
  const l = evreSureleri(u);
  return l.length ? `<div class="uy-evreler">${l.map((x) => `<div class="uy-${x.k}"><span>${x.ad}</span><b>${dkYaz(x.dk)}</b>${x.oran != null ? `<em>%${x.oran}</em>` : '<em></em>'}</div>`).join('')}</div>` : '';
};
const kaynakYaz = (u) => (u.kaynak === 'hc' ? u.kaynakAd || 'Saatinden' : 'Elle girdin');
// Gece seçilir: eski ve yeni geceye oklarla, grafikten de
function geceHtml(l, i, bugun) {
  const u = l[i], kisa = u.saat < UYKU_BANDI.alt, durum = u.saat < UYKU_KISA.saat ? 'Kısa' : kisa ? 'Biraz kısa' : u.saat > UYKU_BANDI.ust ? 'Uzun' : 'Yeterli';
  return `<section class="uy-gece" aria-live="polite"><div class="uy-gez"><button type="button" class="ikon-dugme" data-uy-gez="-1" aria-label="Önceki gece" ${i ? '' : 'disabled'}>${ikon('sol', 'k')}</button><b>${geceAdi(u.t, bugun)}</b><button type="button" class="ikon-dugme" data-uy-gez="1" aria-label="Sonraki gece" ${i < l.length - 1 ? '' : 'disabled'}>${ikon('sag', 'k')}</button></div>
    <p class="uy-sure" data-g-deger>${buyukSure(u.saat)}</p><p class="uy-durum"><span class="${kisa ? 'az' : ''}">${durum}</span>${u.sekerleme ? `<span>+${u.sekerleme} dk şekerleme</span>` : ''}</p>
    ${geceCizimi(u)}${evreHtml(u)}
    <div class="uy-dip"><span>${esc(kaynakYaz(u))}</span><button type="button" data-uy-duzelt="${u.t}">Düzelt</button><button type="button" data-uy-sil="${u.t}">Sil</button></div></section>`;
}
function donemHtml(l, bugun, n, secili) {
  const tl = sonGunler(bugun, n), m = new Map(l.map((x) => [x.t, x])), d = tl.map((t) => m.get(t)).filter(Boolean), o = uykuOzeti(d);
  const e = eksen(d.map((x) => x.saat), { alt: 0, ust: 9 });
  e.ust = Math.max(10, Math.ceil(e.ust)); e.cizgi = [0, 5, 10].filter((x) => x <= e.ust);
  const duzen = d.filter((x) => x.yatis && x.kalkis), yer = (x) => (dkOku(x) + 1440 - 1080) % 1440; // 18.00'den sayılır
  const yb = duzen.map((x) => yer(x.yatis)), yk = duzen.map((x) => yer(x.yatis) + (((dkOku(x.kalkis) - dkOku(x.yatis) + 1440) % 1440) || 1440));
  const a = Math.floor(Math.min(...yb, 1e4) / 120) * 120, b = Math.ceil(Math.max(...yk, 0) / 120) * 120, adim = b - a > 840 ? 240 : 180;
  const ters = (v) => b + a - v, cz = []; for (let x = a; x <= b; x += adim) cz.push(ters(x));
  return `<section class="uy-kutu"><div class="uy-bas"><h3>${o ? `Ortalama ${sureYaz(o.ort)}` : 'Bu dönemde kayıt yok'}</h3><div class="uy-donem" role="group" aria-label="Dönem">${[[7, '7 gece'], [30, '30 gece']].map(([x, ad]) => `<button type="button" data-uy-donem="${x}" aria-pressed="${x === n}">${ad}</button>`).join('')}</div></div>
      ${o && o.gece < n ? `<p class="uy-alt">${o.gece} gecenin kaydı var.</p>` : ''}
      ${d.length ? gunGrafik({ gunler: tl, bugun, deger: (t) => m.get(t)?.saat ?? null, eks: e, yazE: (v) => (v ? `${v} sa` : ''), yaz: (t) => sureYaz(m.get(t).saat), hedef: { y: UYKU_BANDI.alt, ad: `${UYKU_BANDI.alt} sa` }, secili, ad: `Son ${n} gecenin uyku süresi`, yukseklik: 170 }) : ''}</section>
    ${duzen.length >= 2 ? `<section class="uy-kutu duzen"><div class="uy-bas"><h3>Yatış ve kalkış</h3></div>${o.yatis ? `<p class="uy-alt">Çoğunlukla ${o.yatis} ile ${o.kalkis} arası${o.oynama >= 45 ? `, yatışın ${dkYaz(o.oynama)} oynuyor` : ''}.</p>` : ''}
      ${gunGrafik({ tur: 'aralik', gunler: tl, bugun, deger: (t) => { const x = m.get(t); if (!x?.yatis || !x.kalkis) return null; const y = yer(x.yatis); return { alt: ters(y + (((dkOku(x.kalkis) - dkOku(x.yatis) + 1440) % 1440) || 1440)), ust: ters(y) }; }, eks: { alt: a, ust: b, cizgi: cz }, yazE: (v) => saatNokta(ters(v) + 1080), yaz: (t) => `${m.get(t).yatis.replace(':', '.')} ile ${m.get(t).kalkis.replace(':', '.')} arası`, secili, ad: 'Yatış ve kalkış saatlerin', yukseklik: 190 })}</section>` : ''}`;
}
const bosHtml = (s) => { const bagli = !!s.hc?.bagli; return `<section class="uy-gece bos"><svg viewBox="0 0 320 120" aria-hidden="true"><path d="M20 92h34V62h38v30h42V40h30v52h54V62h30v30h52" /></svg><h3>Uykun burada görünecek</h3>
    <p>${bagli ? 'Saatin uykunu henüz göndermedi.' : 'Saatini bağlarsan her sabah kendiliğinden gelir.'}</p>
    <button type="button" class="dugme tam" data-uy-saat>${bagli ? 'Uykum neden gelmiyor?' : 'Saatini bağla'}</button><button type="button" class="dugme tam hayalet" data-uy-ekle>Elle gir</button></section>`; };

export function uykuEkranAc() {
  stil();
  const bugun = anahtar();
  let donem = 7, t = geceler(store.get(), bugun).at(-1)?.t || null;
  const { sayfa, kapat } = sayfaAc({ baslik: 'Uyku', sinif: 'tam-boy saglik-sayfa uy as as-uyku', icerik: '<div class="yigin" data-uy></div>' });
  const kok = sayfa.querySelector('[data-uy]');
  const ciz = () => {
    const s = store.get(), l = geceler(s, bugun);
    if (!l.length) { kok.innerHTML = bosHtml(s); return; }
    let i = l.findIndex((x) => x.t === t);
    if (i < 0) { i = l.length - 1; t = l[i].t; }
    // Yorum yalnız son geceye: eskisi kendi haftasıyla karşılaştırılırdı ama "bugün dinlen" gibi öğüt eski güne uymaz
    const y = l[i].t === bugun ? uykuYorum(s, {}, '', bugun) : null, eskiHaber = !l.some((x) => x.t === bugun);
    kok.innerHTML = `${geceHtml(l, i, bugun)}
      ${y ? `<section class="uy-mebran"><b>Mebran</b><p>${esc(y.metin)}</p></section>` : ''}
      ${eskiHaber ? `<button type="button" class="uy-yok" ${s.hc?.bagli ? 'data-uy-saat' : 'data-uy-ekle'}><span><b>Bu gecenin kaydı yok</b><span>${s.hc?.bagli ? 'Saatinin uygulamasını açıp eşitle' : 'Yatış ve kalkış saatini yaz'}</span></span>${ikon('sag', 'k')}</button>` : ''}
      ${donemHtml(l, bugun, donem, t)}
      <div class="uy-eylem"><button type="button" class="dugme ikincil-d" data-hikaye="saglik-uyku">Nasıl yazılır?</button><button type="button" class="dugme" data-saglik-ekle data-uy-ekle>${ikon('arti', 'k')} Gece ekle</button></div>`;
  };
  ciz();
  const elle = (g) => import('./elleGir.js').then((m) => m.elleAc('uyku', g, { sonra: () => { if (kok.isConnected) { t = null; ciz(); } } }));
  grafikSec(kok, (g) => { t = g; ciz(); });
  sayfa.addEventListener('click', (e) => {
    const el = (x) => e.target.closest(x);
    let b;
    if ((b = el('[data-uy-gez]'))) { const l = geceler(store.get(), bugun), i = l.findIndex((x) => x.t === t) + +b.dataset.uyGez; if (l[i]) { t = l[i].t; ciz(); } }
    else if ((b = el('[data-uy-donem]'))) { donem = +b.dataset.uyDonem; ciz(); }
    else if ((b = el('[data-uy-duzelt]'))) elle(b.dataset.uyDuzelt);
    else if ((b = el('[data-uy-sil]'))) {
      const i = (veri().uyku || []).findIndex((x) => x.t === b.dataset.uySil), eski = structuredClone(veri().uyku[i]);
      sil('uyku', i); t = null; ciz();
      bildir('Gece silindi', { geriAl: () => { store.guncelle((s) => { delete s.hc?.silinen?.[`uyku-${eski.t}`]; s.saglikVeri.uyku = [...s.saglikVeri.uyku, eski].sort((x, y) => x.t.localeCompare(y.t)); }); if (kok.isConnected) { t = eski.t; ciz(); } } });
    } else if (el('[data-uy-ekle]')) elle(geceler(store.get(), bugun).some((x) => x.t === bugun) ? gunEkle(bugun, -1) : bugun);
    else if (el('[data-uy-saat]')) { kapat(); setTimeout(() => import('./saatEkran.js').then((m) => m.saatBaglaAc()), 260); }
  });
  return { sayfa };
}
