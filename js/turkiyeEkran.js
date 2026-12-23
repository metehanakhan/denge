// Adımlarınla Türkiye turu: ekranlar. Yol (harita), Bölgeler, bölge, varış, pasaport, yola çıkış. Hesap: turkiyeRota.js.
import { store, anahtar } from './store.js';
import { esc, ikon, sayi, ondalik, katmanEkle, azHareket, onayla } from './ui.js';
import { IL, BOLGELER } from './turkiyeIller.js';
import { YOLLAR, turDurumu, varislariIsle, yolaCik, degisti, gecilenIller, bitenYollar, durak, durakAdi, yolBul, varisSozu, yonelme, sayac } from './turkiyeRota.js';
import { sahne, altRenk } from './turkiyeCizim.js';
import { haritaSvg, yolPenceresi, bolgePenceresi, butunTurkiye } from './turkiyeHarita.js';

const PASAPORT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M13.600 7.300a3.700 3.700 0 1 0 0 6a3 3 0 1 1 0-6zM9 17.500h6"/></svg>';
let stil = null;
export const stilYukle = () => (stil ??= new Promise((ok) => {
  const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/turkiye.css' });
  l.onload = l.onerror = () => ok(); document.head.append(l); setTimeout(ok, 2500);
}));

// ---------- Tam ekran katman: geri tuşu, odak, Esc
const acikKatlar = [];
function kat({ ad, sinif = '', ic, sag = '', onKapat, baslik = ad }) {
  const once = document.activeElement, el = document.createElement('section');
  el.className = `tt-kat ${sinif}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', ad);
  el.innerHTML = `<header class="tt-bas"><button type="button" class="tt-dg" data-tt-geri aria-label="Geri">${ikon('sol')}</button><h2>${esc(baslik)}</h2>${sag || '<span></span>'}</header>${ic}`;
  const ustteki = acikKatlar.at(-1);
  ustteki?.el.setAttribute('inert', '');
  document.body.append(el); document.body.classList.add('kilitli');
  let bitti = false;
  const birak = katmanEkle((t) => kapat(t === true));
  function kapat(gecmisten = false) {
    if (bitti) return; bitti = true;
    birak(gecmisten === true); document.removeEventListener('keydown', tus, true);
    acikKatlar.splice(acikKatlar.indexOf(kayit), 1);
    el.classList.add('kapaniyor'); setTimeout(() => el.remove(), azHareket() ? 0 : 230);
    ustteki?.el.removeAttribute('inert');
    if (!acikKatlar.length && !document.querySelector('.sayfa-arka')) document.body.classList.remove('kilitli');
    onKapat?.(); once?.focus?.({ preventScroll: true });
  }
  const tus = (e) => {
    if (acikKatlar.at(-1) !== kayit || document.querySelector('.sayfa-arka.acik .onay-sayfa')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); }
    if (e.key === 'Tab') { const l = [...el.querySelectorAll('button:not(:disabled), [tabindex="0"]')].filter((x) => x.offsetParent); if (!l.length) return; const i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l.at(e.shiftKey ? -1 : 0).focus(); } }
  };
  document.addEventListener('keydown', tus, true);
  const kayit = { el, kapat }; acikKatlar.push(kayit);
  el.querySelector('[data-tt-geri]').addEventListener('click', () => kapat());
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('acik')));
  el.querySelector('[data-tt-geri]').focus({ preventScroll: true });
  return { el, kapat };
}
const rotaKarti = (y, { secili = null, biten = new Set() } = {}) => `<button type="button" class="tt-rota" data-rota="${y.id}"${secili != null ? ` aria-pressed="${secili === y.id}"` : ''}>${sahne(durak(y.kapak ?? y.d.at(-1)), 'dikey')}${biten.has(y.id) ? `<i class="bitti" role="img" aria-label="Bitti">${ikon('tamam')}</i>` : ''}<span>${esc(y.ad)}<small>${sayi(y.km)} km</small></span></button>`;
const kmYaz = (x) => (x >= 10 ? sayi(Math.floor(x)) : ondalik(Math.floor(x * 10) / 10));

// ---------- Giriş noktası
export async function turkiyeAc() {
  await stilYukle();
  if (!store.get().turkiye?.yollar?.length) return girisAc();
  isle();
  if (store.get().turkiye.bekleyen?.length) return varisAkisi({ sonra: yolAc });
  return yolAc();
}
const isle = () => { if (degisti(store.get())) store.sessiz((s) => varislariIsle(s, anahtar())); };
// Uygulama açılışında (app.js): yeni bir ile varıldıysa bir kez, başka pencere yokken
export async function varisKontrol() {
  const s = store.get();
  if (!s.turkiye?.yollar?.length || !degisti(s)) return false;
  await stilYukle(); isle();
  if (!store.get().turkiye.bekleyen?.length) return false;
  varisAkisi({ sonra: null });
  return true;
}

// ---------- Yola çıkış
function girisAc() {
  let secili = YOLLAR[0].id;
  const k = kat({ ad: 'Türkiye turu', sinif: 'tt-giris', ic: `<div class="tt-kaydir"><div class="tt-harita tt-turkiye">${haritaSvg({ pencere: butunTurkiye, en: innerWidth, gecilen: new Set([34, 14, 6, 50, 61, 35, 63, 65, 7]), adlar: '', sus: true, kal: 4, etiket: 'Türkiye haritası, 81 il' })}</div>
    <div class="tt-alt" style="margin-top:14px"><div><h1 class="karsilama">Adımlarınla Türkiye</h1><p style="margin-top:8px">Zaten yürüyorsun. Her adımın bu yolda ilerlesin.</p></div>
    <p class="tt-ara">Yolunu seç</p><div class="tt-rotalar" data-rotalar>${YOLLAR.map((y) => rotaKarti(y, { secili })).join('')}</div>
    <button type="button" class="tt-dugme" data-cik>Yola çık</button></div></div>` });
  k.el.addEventListener('click', async (e) => {
    const r = e.target.closest('[data-rota]');
    if (r) { secili = r.dataset.rota; for (const b of k.el.querySelectorAll('[data-rota]')) b.setAttribute('aria-pressed', String(b === r)); }
    if (e.target.closest('[data-cik]')) { store.sessiz((s) => { yolaCik(s, secili, anahtar()); }); varisAkisi({ sonra: yolAc, once: () => k.kapat() }); }
  });
}

// ---------- Yolun (harita)
function yolIc() {
  const s = store.get(), d = turDurumu(s, anahtar()), en = Math.min(innerWidth, 560), boy = Math.min(innerHeight * (innerHeight <= 700 ? 0.5 : 0.56), 480), iller = gecilenIller(s);
  const son = durakAdi(d.yol.d.at(-1), d.yol), hedef = d.sonraki ? durak(d.sonraki.k) : durak(d.yol.d.at(-1));
  const etiket = `${d.yol.ad} haritası. ${kmYaz(d.km)} kilometre yürüdün.${d.sonraki ? ` Sırada ${durakAdi(d.sonraki.k, d.yol)}.` : ''}`;
  return `<div class="tt-harita">${haritaSvg({ pencere: yolPenceresi(d.yol, en, boy), en, gecilen: iller, yol: d.yol, km: d.km, sonraki: d.sonraki?.k, etiket })}</div>
    <div class="tt-alt"><p class="tt-buyuk"><b>${kmYaz(d.km)}</b>km yürüdün</p>
    ${d.sonraki ? `<button type="button" class="tt-etap" data-etap style="--o:${Math.max(0, Math.min(1, d.oran)).toFixed(3)}" aria-label="${esc(`${yonelme(durakAdi(d.sonraki.k, d.yol))} ${sayi(d.kalan)} kilometre kaldı`)}">${sahne(hedef, 'kart')}<span class="tt-etap-ust"><b>${esc(yonelme(durakAdi(d.sonraki.k, d.yol)))} ${sayi(d.kalan)} km</b>${d.gun ? `<span>${sayi(d.gun)} gün</span>` : ''}</span><span class="tt-serit"><i></i><u style="left:0"></u><u style="left:100%"></u><em></em></span></button>`
    : `<div class="tt-etap" style="--o:1">${sahne(hedef, 'kart')}<span class="tt-etap-ust"><b>${esc(varisSozu(son))}</b><span>Yol bitti</span></span></div><button type="button" class="tt-dugme" data-yeni-yol>Yeni yol seç</button>`}
    <div class="tt-bugun">${d.bugunAdim ? `<span class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span><span class="esnek">Bugün ${ondalik(d.bugunKm)} km ilerledin</span><small>${sayi(d.bugunAdim)} adım</small>` : '<span class="esnek">Bugün henüz adımın yok</span><button type="button" class="dugme ikincil-d kucuk-d" data-adim-ekle>Adım yaz</button>'}</div>
    <button type="button" class="tt-kart" data-bolgeler><span><b>Bölgeler</b><span class="s">${iller.size}<small>/81 il</small></span></span>${haritaSvg({ pencere: butunTurkiye, en: 200, gecilen: iller, adlar: '', sus: false, kal: 3 })}</button></div>`;
}
function yolAc() {
  const k = kat({ ad: 'Türkiye turu', sinif: 'tt-yolun', sag: `<button type="button" class="tt-dg" data-pasaport aria-label="Pasaportum">${PASAPORT}</button>`, ic: `<div class="tt-kaydir" data-ic>${yolIc()}</div>`, onKapat: () => birak() });
  const yenile = () => { const y = k.el.querySelector('[data-ic]'), t = y.scrollTop; y.innerHTML = yolIc(); y.scrollTop = t; };
  let w = innerWidth; const boyut = () => { if (innerWidth !== w) { w = innerWidth; yenile(); } };
  const birakStore = store.dinle(() => { isle(); yenile(); if (store.get().turkiye?.bekleyen?.length && acikKatlar.at(-1)?.el === k.el) setTimeout(() => varisAkisi({ sonra: yenile }), 500); });
  addEventListener('resize', boyut); const birak = () => { birakStore(); removeEventListener('resize', boyut); };
  k.el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-pasaport]')) pasaportAc({ onYol: yenile });
    else if (e.target.closest('[data-yeni-yol]')) pasaportAc({ onYol: yenile, rotalara: true });
    else if (e.target.closest('[data-bolgeler]')) bolgelerAc();
    else if (e.target.closest('[data-etap]')) { const d = turDurumu(store.get(), anahtar()); durakAc(d.sonraki.k, d); }
    else if (e.target.closest('[data-adim-ekle]')) (await import('./sayfalar.js')).adimAc();
  });
  return k;
}
// Sıradaki durağın manzarası (henüz varılmadı)
function durakAc(k, d) {
  const x = durak(k), ad = durakAdi(k, d.yol);
  const kt = kat({ ad, baslik: '', sinif: 'tt-varis', ic: `${sahne(x)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(ad)}</h1><p class="bir">${esc(`${sayi(d.kalan)} km kaldı`)}</p><p class="iki">${esc(x.cumle || `Seni bekleyen: ${x.yer}`)}</p></div>` });
  kt.el.style.setProperty('--tt-alt-renk', altRenk(x));
}

// ---------- Varış ve damga
function varisAkisi({ sonra, once } = {}) {
  const T = store.get().turkiye, liste = [...(T.bekleyen || [])], k = liste.at(-1);
  if (!k) { sonra?.(); return; }
  const s = store.get(), yol = yolBul(T.yollar.at(-1).id), dr = yol.duraklar.find((q) => String(q.k) === k), x = durak(k), ad = durakAdi(dr?.k ?? k, yol), sy = sayac(s);
  const adim = Math.round(((dr?.km || 0) / Math.max(sy.km, 0.001)) * sy.adim), bas = !dr?.km;
  const kt = kat({ ad: varisSozu(ad), baslik: '', sinif: 'tt-varis', ic: `${sahne(x)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(varisSozu(ad))}</h1><p class="bir">${bas ? esc(`${yol.ad} burada başlıyor`) : esc(`${sayi(dr.km)} km'yi ${adimSozu(adim)} yürüdün`)}</p><p class="iki">${esc(x.cumle || x.yer)}</p><button type="button" class="tt-dugme" data-pasaporta>Pasaportunu aç</button></div>`, onKapat: () => { if (!gecti) sonra?.(); } });
  let gecti = false;
  kt.el.style.setProperty('--tt-alt-renk', altRenk(x));
  kt.el.querySelector('[data-pasaporta]').focus({ preventScroll: true });
  if (once) setTimeout(once, 260);
  kt.el.querySelector('[data-pasaporta]').addEventListener('click', () => { gecti = true; pasaportAc({ bekleyen: liste, onKapat: sonra || undefined }); setTimeout(() => kt.kapat(), 300); });
}
export const adimSozu = (a) => (a >= 1e6 ? `${ondalik(Math.round(a / 1e5) / 10)} milyon adımla` : a >= 1e4 ? `${sayi(Math.round(a / 1000))} bin adımla` : `${sayi(a)} adımla`);

// ---------- Pasaport
async function pasaportAc({ bekleyen = [], onKapat, onYol, rotalara = false } = {}) {
  const { defterKur } = await import('./turkiyePasaport.js');
  const s = store.get(), d = turDurumu(s, anahtar());
  let defter = null;
  const rotalar = () => { const st = store.get(), t = turDurumu(st, anahtar()), biten = bitenYollar(st); return `<p class="tt-ara">${t.bitti ? 'Sıradaki yolun' : 'Yollar'}</p><div class="tt-rotalar">${[...YOLLAR].filter((y) => y.id !== t.yol.id || t.bitti).sort((a, b) => biten.has(a.id) - biten.has(b.id)).map((y) => rotaKarti(y, { biten })).join('')}</div>`; };
  const k = kat({ ad: 'Pasaportum', sinif: 'tt-pasaport', ic: `<div class="tt-kaydir"><div class="tt-defter-yer" data-defter></div><div class="tt-alt" style="margin-top:14px" data-rotalar>${rotalar()}</div></div>`, onKapat: () => { defter?.kapat(); onKapat?.(); } });
  defter = defterKur(k.el.querySelector('[data-defter]'), { damgalar: { ...s.turkiye.damga }, bekleyen, ad: s.profil?.ad || '', toplamKm: d.toplamKm, vuruldu: (x) => store.sessiz((q) => { q.turkiye.bekleyen = (q.turkiye.bekleyen || []).filter((y) => y !== x); }) });
  if (rotalara) setTimeout(() => k.el.querySelector('[data-rotalar]').scrollIntoView({ block: 'end', behavior: azHareket() ? 'auto' : 'smooth' }), 350);
  k.el.addEventListener('click', async (e) => {
    const r = e.target.closest('[data-rota]');
    if (!r || defter.mesgul()) return;
    const t = turDurumu(store.get(), anahtar()), y = yolBul(r.dataset.rota);
    const tamam = await onayla(t.bitti ? `${y.ad}: ${sayi(y.km)} km, ${y.d.length} durak.` : `${t.yol.ad} yarım kalır. Damgaların durur.`, { baslik: t.bitti ? 'Yola çıkalım mı?' : `${y.ad} yoluna geç`, evet: 'Yola çık' });
    if (!tamam) return;
    store.sessiz((q) => { yolaCik(q, y.id, anahtar()); });
    const yeni = store.get().turkiye.bekleyen?.length;
    const ac = () => { onYol?.(); };
    k.kapat();
    if (yeni) setTimeout(() => varisAkisi({ sonra: ac }), 320); else ac();
  });
  return k;
}

// ---------- Bölgeler
function bolgelerAc() {
  const s = store.get(), g = gecilenIller(s);
  const k = kat({ ad: 'Bölgeler', ic: `<div class="tt-kaydir"><div class="tt-turkiye">${haritaSvg({ pencere: butunTurkiye, en: Math.min(innerWidth, 560), gecilen: g, adlar: '', kal: 4, etiket: `Türkiye haritası, ${g.size} ilden geçtin` })}</div>
    <div class="tt-alt" style="margin-top:20px"><p class="tt-buyuk"><b>${g.size}</b>ilden geçtin, 81 il var</p><div class="tt-bolgeler">${BOLGELER.map((b) => `<button type="button" class="tt-bolge b-${b.id}" data-bolge="${b.id}"><b>${esc(b.ad)}</b>${haritaSvg({ pencere: bolgePenceresi(b.iller, 30), en: 130, gecilen: g, iller: b.iller, adlar: '', sus: false, kal: 3 })}<span class="s">${b.iller.filter((p) => g.has(p)).length}<small>/${b.iller.length} il</small></span></button>`).join('')}</div></div></div>` });
  k.el.addEventListener('click', (e) => { const b = e.target.closest('[data-bolge]'); if (b) bolgeAc(b.dataset.bolge); });
}
function bolgeAc(id) {
  const b = BOLGELER.find((x) => x.id === id), g = gecilenIller(store.get()), p = bolgePenceresi(b.iller, 46), sig = Math.min(innerWidth, 560) - 16, boy = Math.max((sig * p[3]) / p[2], Math.min(250, innerHeight * 0.32)), en = Math.round((boy * p[2]) / p[3]); // enli bölge (Karadeniz) yana kayar
  const liste = [...b.iller].sort((x, y) => g.has(y) - g.has(x) || IL[x].ad.localeCompare(IL[y].ad, 'tr'));
  kat({ ad: b.ad, ic: `<div class="tt-kaydir"><div class="tt-bolge-harita" tabindex="0" role="group" aria-label="${esc(b.ad)} haritası"><div style="width:${en}px;height:${Math.round(boy)}px">${haritaSvg({ pencere: p, en, gecilen: g, iller: b.iller, adlar: 'hepsi', kal: 6, etiket: `${b.ad} haritası` })}</div></div>
    <div class="tt-alt" style="margin-top:20px"><p class="tt-buyuk"><b>${b.iller.filter((x) => g.has(x)).length}</b>/${b.iller.length} il</p><ul class="tt-iller tt-h b-${b.id}" style="height:auto">${liste.map((x) => `<li class="b-${b.id}${g.has(x) ? ' gecti' : ''}"><span class="no">${String(x).padStart(2, '0')}</span>${esc(IL[x].ad)}</li>`).join('')}</ul></div></div>` });
}

// ---------- Başka ekranlardaki giriş kutusu (adım sayfası)
export async function davetHtml() {
  await stilYukle();
  const s = store.get(), d = turDurumu(s, anahtar());
  if (!d) return `<button type="button" class="tt-davet" data-turkiye>${sahne(durak(50), 'kart')}<span><b>Adımlarınla Türkiye turu</b><small>Yürüdükçe 81 ili gez</small></span></button>`;
  const h = d.sonraki;
  return `<button type="button" class="tt-davet" data-turkiye>${sahne(durak(h ? h.k : d.yol.d.at(-1)), 'kart')}<span><b>${h ? esc(`${yonelme(durakAdi(h.k, d.yol))} ${sayi(d.kalan)} km`) : esc(varisSozu(durakAdi(d.yol.d.at(-1), d.yol)))}</b><small>Türkiye turu, ${d.gecilen.filter((x) => IL[x]).length}/81 il</small></span></button>`;
}
