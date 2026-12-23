// Bahçe ekranı: bahçe, bitkiye dokununca adı ve evresi, bitkinin büyüme sayfası, bitkiler rafı. Hesap bahce.js, çizim bahceTur.js, katmanlar bahceKatman.js, görünüm css/bahce.css.
import { store, anahtar } from './store.js';
import { esc, sayi, ikon, azHareket, AYLAR, titret } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { BAKIM, BOY, BITKILER, BAHCELER, KONUK, YATAK, bahceDurumu, koleksiyon, enCokYaz } from './bahce.js';
import { isikSaati, gokRengi } from './bahceCizim.js';
import { evreAdi } from './bahceTur.js';
import { canliBahce, buyukBitki, bitkiTuvali, konukTuvali, bahceTuvali, mesgul, rafCalis, hazirResim, resim, resimleriDoldur } from './bahceKatman.js';

const gunAdi = (t) => { const [y, a, g] = t.split('-').map(Number); return `${g} ${AYLAR[a - 1]}${y === new Date().getFullYear() ? '' : ` ${y}`}`; };
const SOZ = { ogun: 'Öğün yaz', su: 'Su ekle', adim: 'Adım yaz', uyku: 'Uyku yaz' };

function altIc(d, ilk) {
  const b = d.simdiki, n = d.acan;
  const buyuk = !d.toplam ? '<h1 class="karsilama">Bahçen hazır</h1>' : d.sira || n ? `<p class="tt-buyuk"><b>${sayi(d.sira * YATAK + n)}</b>bitkin büyüdü</p>` : `<h1 class="karsilama">${esc(b.ad)} büyüyor</h1>`;
  return `${buyuk}
    ${b ? `<button type="button" class="bh-sirada" data-evreler="${b.tur}" aria-label="${esc(b.ad)}, ${esc(evreAdi(b.tur, b.bakim))}, ${b.bakim}/${BOY} bakım. Büyüme evreleri"><span class="bh-kucuk">${(ilk ? resim : hazirResim)('bitki', b.tur, b.bakim, 'gunduz', '1')}</span><span class="esnek"><span class="bh-adlar"><b>${esc(b.ad)}</b><em>${esc(evreAdi(b.tur, b.bakim))}</em></span><span class="bh-damla">${Array.from({ length: BOY }, (_, i) => `<i${i < b.bakim ? ' class="dolu"' : ''}></i>`).join('')}</span></span></button>` : ''}
    <div class="bh-bakim">${BAKIM.map((x) => { const yazili = d.bugun.includes(x.id); return `<button type="button" data-bakim="${x.id}" class="bh-b-${x.id}${yazili ? ' var' : ''}" aria-label="${SOZ[x.id]}${yazili ? ', bugün yazdın' : ''}"><span>${ikon(x.id === 'su' ? 'damla' : x.id === 'uyku' ? 'ay' : x.id)}${yazili ? `<i>${ikon('tamam')}</i>` : ''}</span>${x.ad}</button>`; }).join('')}</div>`;
}
const etiket = (d) => `${d.bahce.ad}. ${d.acan} bitki büyüdü.${d.simdiki ? ` ${d.simdiki.ad} büyüyor: ${evreAdi(d.simdiki.tur, d.simdiki.bakim)}.` : ''}${d.konuklar.length ? ` Konuklar: ${KONUK.filter((k) => d.konuklar.includes(k.id)).map((k) => k.ad.toLocaleLowerCase('tr')).join(', ')}.` : ''}`;

export async function bahceAc() {
  await Promise.all([stilEkle('turkiye'), stilEkle('bahce')]);
  const isik = isikSaati(new Date().getHours());
  const s0 = store.get(), son = bahceDurumu(s0, anahtar()), once = Math.min(s0.bahce?.gorulen ?? 0, son.toplam);
  let d = once < son.toplam && !azHareket() ? bahceDurumu(s0, anahtar(), Math.max(once, son.sira * BOY * YATAK)) : son;
  const k = kat({ ad: 'Bahçem', baslik: '', sinif: `bh-kat bh-${isik}`, sakin: 320, sag: `<button type="button" class="tt-dg" data-bitkiler aria-label="Bitkilerim">${CICEK}</button>`,
    ic: `<div class="bh-yer-kutu" data-sahne role="img" style="background:${gokRengi(isik)}"></div><div class="bh-alt" data-alt>${altIc(d, true)}</div>`, onKapat: () => { rafCalis(false); birak(); removeEventListener('resize', sigdir); } });
  const yer = k.el.querySelector('[data-sahne]'), alt = k.el.querySelector('[data-alt]'), can = canliBahce(yer, isik), sigdir = () => can.sigdir();
  const yaz = () => { alt.innerHTML = altIc(d); yer.setAttribute('aria-label', etiket(d)); can.konukla(d.konuklar); };
  yer.setAttribute('aria-label', etiket(d)); mesgul(1400); rafCalis(true); resimleriDoldur(alt, 200);
  // Yeni bakımlar: damlalar düşer, büyüyen bitki yerinde bir sonraki evresine uzar
  const buyut = () => {
    const y = bahceDurumu(store.get(), anahtar()), o = d; if (y.toplam === o.toplam) { d = y; yaz(); return; }
    d = y; mesgul(1400);
    const bitir = () => {
      if (!k.el.isConnected) return; yaz();
      if (o.sira !== y.sira) { can.kur(y.bitkiler); return; }
      const l = y.bitkiler.filter((b) => b.bakim > o.bitkiler[b.i].bakim), son2 = l.splice(-2);
      l.forEach((b) => can.koy(b.i, b.bakim)); son2.forEach((b) => can.buyut(b.i, b.bakim, 900 + 260 * (b.bakim - o.bitkiler[b.i].bakim)));
      if (son2.length) titret(10);
    };
    if (azHareket()) { bitir(); return; }
    yer.insertAdjacentHTML('beforeend', `<div class="bh-yagmur" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="left:${6 + ((i * 37) % 88)}%;--t:${(i % 5) * 0.08}s"></i>`).join('')}</div>`);
    setTimeout(() => yer.querySelector('.bh-yagmur')?.remove(), 1200); setTimeout(bitir, 520);
  };
  const gor = () => store.sessiz((s) => { enCokYaz(s); s.bahce.gorulen = bahceDurumu(s, anahtar()).toplam; });
  // Bitkiler, ekranın açılış hareketi bitince arkadan öne belirir
  setTimeout(() => can.kur(d.bitkiler, () => { can.konukla(d.konuklar); rafResimleri(d, isik); if (d !== son && d.toplam < son.toplam) setTimeout(() => { if (k.el.isConnected) buyut(); }, 350); }), azHareket() ? 0 : 240);
  setTimeout(gor, 900); // yazma, açılış hareketinin üstüne binmesin
  const birak = store.dinle(() => { const y = bahceDurumu(store.get(), anahtar()); if (y.toplam === d.toplam && y.bugun.join() === d.bugun.join()) return; if (y.toplam >= d.toplam) buyut(); else { d = y; can.kur(d.bitkiler); yaz(); } queueMicrotask(gor); });
  addEventListener('resize', sigdir);
  k.el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-bitkiler]')) { bitkilerAc(d, isik); return; }
    const ev = e.target.closest('[data-evreler]')?.dataset.evreler;
    if (ev) { bitkiAc(ev, ev === d.simdiki?.tur && !e.target.closest('.bh-balon') ? d.simdiki.bakim : +e.target.closest('[data-evreler]').dataset.b, isik); return; }
    const q = e.target.closest('[data-bakim]')?.dataset.bakim;
    if (q === 'ogun') (await import('./yemekSec.js')).yemekEkleAc({ tarih: anahtar() });
    else if (q === 'adim') (await import('./sayfalar.js')).adimAc();
    else if (q === 'uyku') (await import('./saglikEkran.js')).saglikAc('uyku');
    else if (q === 'su') (await import('./sayfalar.js')).suEkle(anahtar(), store.get().profil?.bardak || 250);
    if (q) return;
    yer.querySelector('.bh-balon')?.remove();
    const g = e.target.closest('[data-bitki]');
    if (!g || !ustteMi(k)) return;
    const b = d.bitkiler[+g.dataset.bitki], c = g.querySelector('.bh-bitki'), r = c.getBoundingClientRect(), o = yer.getBoundingClientRect(), kb = c.getBBox(), vb = c.viewBox.baseVal, ust = r.top + ((kb.y - vb.y) / vb.height) * r.height, x = Math.max(100, Math.min(o.width - 100, r.left + r.width / 2 - o.left));
    yer.insertAdjacentHTML('beforeend', `<button type="button" class="bh-balon" data-evreler="${b.tur}" data-b="${b.bakim}" style="left:${x.toFixed(0)}px;top:${Math.max(118, ust - o.top - 8).toFixed(0)}px"><b>${esc(b.ad)}</b><span>${b.acti ? esc(gunAdi(b.acti)) : esc(evreAdi(b.tur, b.bakim))}</span>${ikon('sag')}</button>`);
  });
  return k;
}

// Bir bitkinin büyümesi: büyük resim ilk evreden bugünkü hâline uzar; ulaşılan evreye dokununca oraya gider, ulaşılmayan gölgedir
export function bitkiAc(tur, bakim, isik = isikSaati(new Date().getHours())) {
  const ad = BITKILER[tur], k = kat({ ad, baslik: '', sinif: `bh-kat bh-evre-kat bh-${isik}`, sakin: 320, ic: `<div class="bh-vitrin" style="--gok:${gokRengi(isik)}"><svg class="bh-buyuk" viewBox="-78 -160 156 184" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"></svg></div>
    <div class="bh-alt"><div class="bh-evre-ad"><h1 class="karsilama">${esc(ad)}</h1><p data-evre-adi></p></div><div class="bh-evreler" role="group" aria-label="Büyüme evreleri">${Array.from({ length: BOY + 1 }, (_, b) => `<button type="button" data-b="${b}" aria-label="${esc(evreAdi(tur, b))}"${b > bakim ? ' disabled class="golge"' : ''}>${resim('bitki', tur, b, 'gunduz', b > bakim ? '' : '1')}</button>`).join('')}</div></div>` });
  const yazi = k.el.querySelector('[data-evre-adi]'); let an = -1;
  const isaretle = (b) => { if (b === an) return; an = b; yazi.textContent = evreAdi(tur, b); for (const x of k.el.querySelectorAll('.bh-evreler button')) x.setAttribute('aria-pressed', String(+x.dataset.b === b)); };
  const buyuk = buyukBitki(k.el.querySelector('.bh-buyuk'), tur, isik, (v) => isaretle(Math.floor(v + 0.02)));
  mesgul(1000); buyuk.ciz(azHareket() ? bakim : 0);
  if (!azHareket() && bakim) setTimeout(() => buyuk.git(bakim), 520);
  resimleriDoldur(k.el, 260);
  k.el.addEventListener('click', (e) => { const b = e.target.closest('.bh-evreler [data-b]'); if (b && !b.disabled) buyuk.git(+b.dataset.b); });
  return k;
}

const bitenler = (d) => Array.from({ length: Math.min(d.sira, 8) }, (_, j) => BAHCELER[(d.sira - 1 - j) % BAHCELER.length]);
const rafSirasi = (say) => Object.keys(BITKILER).sort((a, b) => !!say[b] - !!say[a]);
const rafResimleri = (d, isik) => { rafSirasi(koleksiyon(d)).forEach(bitkiTuvali); KONUK.forEach((x) => konukTuvali(x.id)); for (const b of bitenler(d)) bahceTuvali(b.ad, b.d, isik); };
// Bitkilerim: büyüyen her tür renkli, sırası gelmeyen gölge hâlinde; biten bahçeler ve konuklar
function bitkilerAc(d, isik) {
  const say = koleksiyon(d), l = Object.keys(BITKILER), biten = bitenler(d); mesgul(420);
  const k = kat({ ad: 'Bitkilerim', sinif: 'bh-bitkiler', sakin: 320, ic: `<div class="tt-kaydir"><div class="tt-alt" style="margin-top:8px"><p class="tt-buyuk"><b>${l.filter((x) => say[x]).length}</b>/${l.length} tür</p>
    <ul class="bh-raf">${rafSirasi(say).map((x) => { const ic = `<i data-t="b|${x}"></i><b>${esc(BITKILER[x])}</b>${say[x] > 1 ? `<i>${say[x]}</i>` : ''}`; return say[x] ? `<li><button type="button" data-tur="${x}">${ic}</button></li>` : `<li class="golge">${ic}</li>`; }).join('')}</ul>
    <p class="tt-ara">Konuklar</p><ul class="bh-raf bh-konuk">${KONUK.map((x) => `<li class="${d.sira || d.konuklar.includes(x.id) ? '' : 'golge'}"><i data-t="k|${x.id}"></i><b>${esc(x.ad)}</b></li>`).join('')}</ul>
    ${biten.length ? `<p class="tt-ara">Biten bahçeler</p><div class="tt-rotalar">${biten.map((b, n) => `<div class="bh-biten"><div style="background:${gokRengi(isik)}"><i data-t="g|${n}"></i></div><b>${esc(b.ad)}</b></div>`).join('')}</div>` : ''}</div></div>` });
  for (const e of k.el.querySelectorAll('[data-t]')) { const [t, x] = e.dataset.t.split('|'); e.replaceWith(t === 'b' ? bitkiTuvali(x) : t === 'k' ? konukTuvali(x) : bahceTuvali(biten[x].ad, biten[x].d, isik)); }
  k.el.addEventListener('click', (e) => { const t = e.target.closest('[data-tur]')?.dataset.tur; if (t) bitkiAc(t, BOY, isik); });
}
const CICEK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13v8.500M12 20.500c-.8-2.900-3-4-6-3.900.4 2.700 2.700 4.200 6 3.900z" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/><g fill="currentColor"><circle cx="12" cy="4.300" r="2.700"/><circle cx="15.800" cy="7" r="2.700"/><circle cx="14.300" cy="11.400" r="2.700"/><circle cx="9.700" cy="11.400" r="2.700"/><circle cx="8.200" cy="7" r="2.700"/></g><circle cx="12" cy="8.200" r="1.900" fill="#FFD35C"/></svg>';
