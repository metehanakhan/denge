// Bahçe ekranı: bahçe, bitkiye dokununca adı, bitkiler sayfası. Hesap bahce.js, çizim bahceCizim.js, görünüm css/bahce.css.
import { store, anahtar } from './store.js';
import { esc, sayi, ikon, azHareket, AYLAR, titret } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { BAKIM, BOY, BITKILER, BAHCELER, KONUK, YATAK, bahceDurumu, koleksiyon, enCokYaz } from './bahce.js';
import { bahceSvg, bitkiSvg, konukSvg, isikSaati, gokRengi } from './bahceCizim.js';

const gunAdi = (t) => { const [y, a, g] = t.split('-').map(Number); return `${g} ${AYLAR[a - 1]}${y === new Date().getFullYear() ? '' : ` ${y}`}`; };
const SOZ = { ogun: 'Öğün yaz', su: 'Su ekle', adim: 'Adım yaz', uyku: 'Uyku yaz' };

function altIc(d) {
  const b = d.simdiki, n = d.acan;
  const buyuk = !d.toplam ? '<h1 class="karsilama">Bahçen hazır</h1>' : d.sira || n ? `<p class="tt-buyuk"><b>${sayi(d.sira * YATAK + n)}</b>bitkin büyüdü</p>` : '<h1 class="karsilama">İlk filizin çıktı</h1>';
  return `${buyuk}
    ${b ? `<div class="bh-sirada"><span class="bh-kucuk">${bitkiSvg(b.tur, 4)}</span><span class="esnek"><b>${esc(b.ad)}</b><span class="bh-damla" role="img" aria-label="${b.bakim}/${BOY} bakım">${Array.from({ length: BOY }, (_, i) => `<i${i < b.bakim ? ' class="dolu"' : ''}></i>`).join('')}</span></span></div>` : ''}
    <div class="bh-bakim">${BAKIM.map((x) => { const yazili = d.bugun.includes(x.id); return `<button type="button" data-bakim="${x.id}" class="bh-b-${x.id}${yazili ? ' var' : ''}" aria-label="${SOZ[x.id]}${yazili ? ', bugün yazdın' : ''}"><span>${ikon(x.id === 'su' ? 'damla' : x.id === 'uyku' ? 'ay' : x.id)}${yazili ? `<i>${ikon('tamam')}</i>` : ''}</span>${x.ad}</button>`; }).join('')}</div>`;
}
const etiket = (d) => `${d.bahce.ad}. ${d.acan} bitki büyüdü.${d.simdiki ? ` ${d.simdiki.ad} büyüyor.` : ''}${d.konuklar.length ? ` Konuklar: ${KONUK.filter((k) => d.konuklar.includes(k.id)).map((k) => k.ad.toLocaleLowerCase('tr')).join(', ')}.` : ''}`;

export async function bahceAc() {
  await Promise.all([stilEkle('turkiye'), stilEkle('bahce')]);
  store.sessiz((s) => { enCokYaz(s); });
  const isik = isikSaati(new Date().getHours());
  const s0 = store.get(), son = bahceDurumu(s0, anahtar()), once = Math.min(s0.bahce.gorulen ?? 0, son.toplam);
  let d = once < son.toplam && !azHareket() ? bahceDurumu(s0, anahtar(), Math.max(once, son.sira * BOY * YATAK)) : son;
  const k = kat({ ad: 'Bahçem', baslik: '', sinif: `bh-kat bh-${isik}`, sag: `<button type="button" class="tt-dg" data-bitkiler aria-label="Bitkilerim">${CICEK}</button>`,
    ic: `<div class="bh-yer-kutu" data-sahne style="background:${gokRengi(isik)}"></div><div class="bh-alt" data-alt>${altIc(son)}</div>`, onKapat: () => { birak(); removeEventListener('resize', ciz0); } });
  const yer = k.el.querySelector('[data-sahne]');
  const ciz = (yeni = new Set()) => {
    const r = yer.getBoundingClientRect(), dar = r.height > r.width * (600 / 380);
    yer.innerHTML = `<div class="bh-resim" role="img" aria-label="${esc(etiket(d))}">${bahceSvg({ bitkiler: d.bitkiler, konuklar: d.konuklar, isik, buyuyenler: yeni, oran: dar ? 'meet' : 'slice' })}</div>`;
  };
  const ciz0 = () => ciz();
  // Yeni bakımlar: damlalar düşer, büyüyen bitkiler yerinde boy atar
  const buyut = () => {
    const y = bahceDurumu(store.get(), anahtar()), yeni = new Set(y.bitkiler.filter((b) => b.evre > (d.sira === y.sira ? d.bitkiler[b.i].evre : 0)).filter((b) => b.evre).map((b) => b.i));
    const dolan = y.toplam > d.toplam;
    d = y;
    const bitir = () => { ciz(yeni); k.el.querySelector('[data-alt]').innerHTML = altIc(d); if (yeni.size) titret(10); };
    if (!dolan || azHareket()) { bitir(); return; }
    yer.insertAdjacentHTML('beforeend', `<div class="bh-yagmur" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="left:${6 + ((i * 37) % 88)}%;--t:${(i % 5) * 0.08}s"></i>`).join('')}</div>`);
    setTimeout(bitir, 520);
  };
  const gor = () => store.sessiz((s) => { enCokYaz(s); s.bahce.gorulen = bahceDurumu(s, anahtar()).toplam; });
  ciz();
  if (d !== son) setTimeout(() => { if (k.el.isConnected) buyut(); }, 650);
  gor();
  const birak = store.dinle(() => { const y = bahceDurumu(store.get(), anahtar()); if (y.toplam === d.toplam && y.bugun.join() === d.bugun.join()) return; if (y.toplam > d.toplam) buyut(); else { d = y; ciz(); k.el.querySelector('[data-alt]').innerHTML = altIc(d); } queueMicrotask(gor); });
  addEventListener('resize', ciz0);
  k.el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-bitkiler]')) { bitkilerAc(d, isik); return; }
    const q = e.target.closest('[data-bakim]')?.dataset.bakim;
    if (q === 'ogun') (await import('./yemekSec.js')).yemekEkleAc({ tarih: anahtar() });
    else if (q === 'adim') (await import('./sayfalar.js')).adimAc();
    else if (q === 'uyku') (await import('./saglikEkran.js')).saglikAc('uyku');
    else if (q === 'su') (await import('./sayfalar.js')).suEkle(anahtar(), store.get().profil?.bardak || 250);
    if (q) return;
    yer.querySelector('.bh-balon')?.remove();
    const g = e.target.closest('[data-bitki]');
    if (!g || !ustteMi(k)) return;
    const b = d.bitkiler[+g.dataset.bitki], r = g.getBoundingClientRect(), o = yer.getBoundingClientRect(), x = Math.max(84, Math.min(o.width - 84, r.left + r.width / 2 - o.left));
    yer.insertAdjacentHTML('beforeend', `<div class="bh-balon" role="status" style="left:${x.toFixed(0)}px;top:${Math.max(70, r.top - o.top - 6).toFixed(0)}px"><b>${esc(b.ad)}</b>${b.acti ? `<span>${esc(gunAdi(b.acti))}</span>` : b.evre === 4 ? '' : `<span>${BOY - b.bakim} bakım sonra açar</span>`}</div>`);
  });
  return k;
}

// Bitkilerim: büyüyen her tür renkli, sırası gelmeyen gölge hâlinde; biten bahçeler ve konuklar
function bitkilerAc(d, isik) {
  const say = koleksiyon(d), l = Object.keys(BITKILER), biten = Array.from({ length: Math.min(d.sira, 8) }, (_, j) => BAHCELER[(d.sira - 1 - j) % BAHCELER.length]);
  kat({ ad: 'Bitkilerim', sinif: 'bh-bitkiler', ic: `<div class="tt-kaydir"><div class="tt-alt" style="margin-top:8px"><p class="tt-buyuk"><b>${l.filter((x) => say[x]).length}</b>/${l.length} tür</p>
    <ul class="bh-raf">${[...l].sort((a, b) => !!say[b] - !!say[a]).map((x) => `<li class="${say[x] ? '' : 'golge'}">${bitkiSvg(x, 4)}<b>${esc(BITKILER[x])}</b>${say[x] > 1 ? `<i>${say[x]}</i>` : ''}</li>`).join('')}</ul>
    <p class="tt-ara">Konuklar</p><ul class="bh-raf bh-konuk">${KONUK.map((x) => `<li class="${d.sira || d.konuklar.includes(x.id) ? '' : 'golge'}">${konukSvg(x.id)}<b>${esc(x.ad)}</b></li>`).join('')}</ul>
    ${biten.length ? `<p class="tt-ara">Biten bahçeler</p><div class="tt-rotalar">${biten.map((b) => `<div class="bh-biten">${bahceSvg({ bitkiler: b.d.map((tur, i) => ({ i, tur, evre: 4 })), konuklar: ['kelebek', 'kus', 'kedi'], isik, kesit: '20 130 340 430' })}<b>${esc(b.ad)}</b></div>`).join('')}</div>` : ''}</div></div>` });
}
const CICEK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.500" r="2.200"/><path d="M12 6.300c-1.600-3.600 1.600-3.600 0 0M14.100 7.800c3-2.600 4 .5 0 .7M13.300 10.300c3.500 1.500 1 3.700-1.300.4M10.700 10.300c-3.500 1.500-1 3.700 1.300.4M9.900 7.800c-3-2.600-4 .5 0 .7M12 13v8M12 18.500c-1-2.800-3.300-3.300-5-3.200.2 2.200 2 3.600 5 3.200zM12 17c.8-2.200 2.500-2.800 4.300-2.800 0 2-1.600 3.200-4.300 2.800z"/></svg>';
