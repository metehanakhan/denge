// Adımlarınla Türkiye turu: ekranlar. Yol (harita), Bölgeler, bölge, varış, pasaport, yola çıkış. Hesap: turkiyeRota.js.
import { store, anahtar } from './store.js';
import { esc, sayi, ondalik, ikon, azHareket, onayla } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { IL, BOLGELER } from './turkiyeIller.js';
import { YOLLAR, turDurumu, varislariIsle, yolaCik, degisti, gecilenIller, bitenYollar, durak, durakAdi, yolBul, varisSozu, yonelme, sayac } from './turkiyeRota.js';
import { sahne, sahneAdresi, altRenk, gokZemini } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { geziIsle, geziDegisti, sehirDurumu, yerdesin } from './turkiyeGeziHesap.js';
import { geziKutusu, sehirAc, cizimBekle } from './turkiyeGeziEkran.js';
import { haritaSvg, bolgePenceresi, butunTurkiye } from './turkiyeHarita.js';
import { gezintiKur } from './turkiyeGezinti.js';
import { hikayeAc, hikayeIsit } from './turkiyeHikaye.js';

const PASAPORT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M13.600 7.300a3.700 3.700 0 1 0 0 6a3 3 0 1 1 0-6zM9 17.500h6"/></svg>';
export const stilYukle = () => stilEkle('turkiye').then(() => stilEkle('turkiyeGezinti'));
// hafif: resim yerine gökyüzü rengi; resmi sonra resimci() koyar (pasaport açılırken 10 resmin 5 bin parçası kurulmasın)
const rotaKarti = (y, { secili = null, biten = new Set(), hafif = false } = {}) => `<button type="button" class="tt-rota" data-rota="${y.id}"${hafif ? ` data-resim="${y.kapak ?? y.d.at(-1)}"` : ''}${secili != null ? ` aria-pressed="${secili === y.id}"` : ''}>${hafif ? `<i class="tt-rota-resim" style="background:${gokZemini(durak(y.kapak ?? y.d.at(-1)))}"></i>` : sahne(durak(y.kapak ?? y.d.at(-1)), 'dikey')}${biten.has(y.id) ? `<i class="bitti" role="img" aria-label="Bitti">${ikon('tamam')}</i>` : ''}<span>${esc(y.ad)}<small>~${sayi(y.km)} km</small></span></button>`; // ~: iller arası kuş uçuşu, yaklaşık
const kmYaz = (x) => (x >= 10 ? sayi(Math.floor(x)) : ondalik(Math.floor(x * 10) / 10));

// ---------- Giriş noktası
export async function turkiyeAc() {
  await stilYukle();
  if (!store.get().turkiye?.yollar?.length) return girisAc();
  isle();
  const buIl = turDurumu(store.get(), anahtar()).onceki.k;
  await cizimBekle([buIl, ...(store.get().turkiye.bekleyenGezi || []).map((k) => GEZI_YER[k]?.il)]);
  if (bekleyenler().length) return varisAkisi({ sonra: yolAc });
  return yolAc();
}
const isle = () => { const s = store.get(); if (degisti(s) || geziDegisti(s)) store.sessiz((q) => { varislariIsle(q, anahtar()); geziIsle(q, anahtar()); }); };
// Gösterilmeyi bekleyen damgalar: önce iller, sonra illerin içindeki yerler
const bekleyenler = () => { const T = store.get().turkiye || {}; return [...(T.bekleyen || []), ...(T.bekleyenGezi || []).filter((k) => GEZI_YER[k])]; };
// Uygulama açılışında (app.js): yeni bir ile varıldıysa bir kez, başka pencere yokken (il içindeki yerler burada araya girmez, tur açılınca gösterilir)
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
const haritaDurumu = () => { const s = store.get(), d = turDurumu(s, anahtar()); if (globalThis.__durum) return globalThis.__durum(); return { gezgin: s.profil?.cinsiyet === 'k' ? 'k' : 'e', yol: d.yol, km: d.km, sonraki: d.sonraki, gecilen: gecilenIller(s), etiket: `${d.yol.ad} haritası. Bu yolda ${kmYaz(d.km)} kilometre yürüdün.${d.sonraki ? ` Sırada ${durakAdi(d.sonraki.k, d.yol)}.` : ''}` }; };
const kartResmi = (d) => `<img class="tt-sahne" alt="" decoding="sync" draggable="false" src="${sahneAdresi(d, 'kart')}">`;
function yolIc() {
  const s = store.get(), d = turDurumu(s, anahtar()), iller = gecilenIller(s);
  const son = durakAdi(d.yol.d.at(-1), d.yol), hedef = d.sonraki ? durak(d.sonraki.k) : durak(d.yol.d.at(-1));
  return `<p class="tt-buyuk"><b>${kmYaz(d.km)}</b>km bu yolda</p>
    ${d.sonraki ? `<button type="button" class="tt-etap" data-etap style="--o:${Math.max(0, Math.min(1, d.oran)).toFixed(3)}" aria-label="${esc(`${yonelme(durakAdi(d.sonraki.k, d.yol))} yaklaşık ${sayi(d.kalan)} kilometre kaldı`)}">${kartResmi(hedef)}<span class="tt-etap-ust"><b>${esc(yonelme(durakAdi(d.sonraki.k, d.yol)))} ~${sayi(d.kalan)} km</b>${d.gun ? `<span>${sayi(d.gun)} gün</span>` : ''}</span><span class="tt-serit"><i></i><u style="left:0"></u><u style="left:100%"></u><em></em></span></button>`
    : `<div class="tt-etap" style="--o:1">${kartResmi(hedef)}<span class="tt-etap-ust"><b>${esc(varisSozu(son))}</b><span>Yol bitti</span></span></div><button type="button" class="tt-dugme" data-yeni-yol>Yeni yol seç</button>`}
    ${GEZI_IL[d.onceki.k] ? geziKutusu(d.onceki.k) : ''}
    <div class="tt-bugun">${d.bugunAdim ? `<span class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span><span class="esnek">Bugün ${kmYaz(d.bugunKm)} km yürüdün</span><small>${sayi(d.bugunAdim)} adım</small>` : '<span class="esnek">Bugün henüz adımın yok</span><button type="button" class="dugme ikincil-d kucuk-d" data-adim-ekle>Adım yaz</button>'}</div>
    <button type="button" class="tt-kart" data-bolgeler><span><b>Bölgeler</b><span class="s">${iller.size}<small>/81 il</small></span></span>${haritaSvg({ pencere: butunTurkiye, en: 200, gecilen: iller, adlar: '', sus: false, kal: 3 })}</button>`;
}
function yolAc() {
  const k = kat({ ad: 'Türkiye turu', sinif: 'tt-yolun', sag: `<button type="button" class="tt-dg" data-pasaport aria-label="Pasaportum">${PASAPORT}</button>`, ic: `<div class="tt-kaydir"><div class="tt-harita" data-harita></div><div class="tt-alt" data-ic>${yolIc()}</div></div>`, onKapat: () => birak() });
  const harita = gezintiKur(k.el.querySelector('[data-harita]'), { durum: haritaDurumu, onResim: (il, kutu) => hikayeAc(il, { kutu, nereye: (x) => harita.resimKutusu(x) }), onBasla: hikayeIsit });
  globalThis.__harita = harita; // yalnız örnek dalı
  const yenile = () => { const ic = k.el.querySelector('[data-ic]'), eski = ic.querySelector('.tt-etap img'); ic.innerHTML = yolIc(); const yeni = ic.querySelector('.tt-etap img'); if (eski && yeni?.src === eski.src) yeni.replaceWith(eski); harita.guncelle(); };
  let w = innerWidth; const boyut = () => { if (innerWidth !== w) { w = innerWidth; yenile(); } };
  const birakStore = store.dinle(() => { isle(); yenile(); if (bekleyenler().length && ustteMi(k)) setTimeout(() => varisAkisi({ sonra: yenile }), 500); });
  cizimBekle([turDurumu(store.get(), anahtar()).onceki.k], 20000).then((tamam) => { if (tamam && k.el.isConnected) yenile(); });
  pasaportIsit();
  addEventListener('resize', boyut); const birak = () => { birakStore(); removeEventListener('resize', boyut); harita.kapat(); };
  k.el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-pasaport]')) pasaportAc({ onYol: yenile });
    else if (e.target.closest('[data-yeni-yol]')) pasaportAc({ onYol: yenile, rotalara: true });
    else if (e.target.closest('[data-bolgeler]')) bolgelerAc();
    else if (e.target.closest('[data-sehir]')) sehirAc(+e.target.closest('[data-sehir]').dataset.sehir);
    else if (e.target.closest('[data-etap]')) { const d = turDurumu(store.get(), anahtar()); durakAc(d.sonraki.k, d); }
    else if (e.target.closest('[data-adim-ekle]')) (await import('./sayfalar.js')).adimAc();
  });
  return k;
}
// Sıradaki durağın manzarası (henüz varılmadı)
function durakAc(k, d) {
  const x = durak(k), ad = durakAdi(k, d.yol);
  const kt = kat({ ad, baslik: '', sinif: 'tt-varis', ic: `${sahne(x)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(ad)}</h1><p class="bir">${esc(`Yaklaşık ${sayi(d.kalan)} km kaldı`)}</p><p class="iki">${esc(x.cumle || `Seni bekleyen: ${x.yer}`)}</p></div>` });
  kt.el.style.setProperty('--tt-alt-renk', altRenk(x));
}

// ---------- Varış ve damga
function varisAkisi({ sonra, once } = {}) {
  const T = store.get().turkiye, liste = bekleyenler(), k = T.bekleyen?.at(-1) ?? liste.at(-1);
  if (!k) { sonra?.(); return; }
  pasaportIsit();
  if (GEZI_YER[k]) return yerVarisi(k, liste, sonra);
  const s = store.get(), yol = yolBul(T.yollar.at(-1).id), dr = yol.duraklar.find((q) => String(q.k) === k), x = durak(k), ad = durakAdi(dr?.k ?? k, yol), sy = sayac(s);
  const adim = Math.round(((dr?.km || 0) / Math.max(sy.km, 0.001)) * sy.adim), bas = !dr?.km;
  const kt = kat({ ad: varisSozu(ad), baslik: '', sinif: 'tt-varis', ic: `${sahne(x)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(varisSozu(ad))}</h1><p class="bir">${bas ? esc(`${yol.ad} burada başlıyor`) : esc(`${sayi(dr.km)} km'yi ${adimSozu(adim)} yürüdün`)}</p><p class="iki">${esc(x.cumle || x.yer)}</p><button type="button" class="tt-dugme" data-pasaporta>Pasaportunu aç</button></div>`, onKapat: () => { if (!gecti) sonra?.(); } });
  let gecti = false;
  kt.el.style.setProperty('--tt-alt-renk', altRenk(x));
  kt.el.querySelector('[data-pasaporta]').focus({ preventScroll: true });
  if (once) setTimeout(once, 260);
  kt.el.querySelector('[data-pasaporta]').addEventListener('click', () => { gecti = true; pasaportAc({ bekleyen: liste, onKapat: sonra || undefined }); setTimeout(() => kt.kapat(), 300); });
}
// İlin içinde yeni bir yer: aynı manzara ekranı, damgası pasaportta ilin kendi sayfasına
function yerVarisi(k, liste, sonra) {
  const y = GEZI_YER[k], d = sehirDurumu(store.get(), y.il);
  const kt = kat({ ad: yerdesin(y.ad), baslik: '', sinif: 'tt-varis', ic: `${sahne(y)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(yerdesin(y.ad))}</h1><p class="bir">${esc(`${IL[y.il].ad}, ${d.acik}/${d.toplam} yer`)}</p>${y.cumle ? `<p class="iki">${esc(y.cumle)}</p>` : ''}<button type="button" class="tt-dugme" data-pasaporta>${liste.length > 1 ? `${liste.length} damgayı vur` : 'Pasaportunu aç'}</button></div>`, onKapat: () => { if (!gecti) sonra?.(); } });
  let gecti = false;
  kt.el.style.setProperty('--tt-alt-renk', altRenk(y));
  const b = kt.el.querySelector('[data-pasaporta]'); b.focus({ preventScroll: true });
  b.addEventListener('click', () => { gecti = true; pasaportAc({ bekleyen: liste, onKapat: sonra || undefined }); setTimeout(() => kt.kapat(), 300); });
}
export const adimSozu = (a) => (a >= 1e6 ? `${ondalik(Math.round(a / 1e5) / 10)} milyon adımla` : a >= 1e4 ? `${sayi(Math.round(a / 1000))} bin adımla` : `${sayi(a)} adımla`);

// ---------- Pasaport
// Defterin kodu ve dokusu tur açıkken boş anda hazırlanır: pasaport dokununca beklemeden açılır
const pasaportIsit = () => { const f = () => { import('./turkiyePasaport.js').then((m) => m.dokuHazirla()).catch(() => {}); import('./turkiyeSehirler.js').catch(() => {}); }; setTimeout(() => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : f()), 1200); };
async function pasaportAc({ bekleyen = [], onKapat, onYol, rotalara = false } = {}) {
  const [{ defterKur, dokuHazirla, ilSayfasi, SAYFALAR }, { seritKur, sehirlerAc, ilkleriHazirla, resimci }] = await Promise.all([import('./turkiyePasaport.js'), import('./turkiyeSehirler.js')]);
  const doku = await Promise.race([dokuHazirla(), new Promise((ok) => { setTimeout(ok, 900); })]);
  const s = store.get(), d = turDurumu(s, anahtar());
  let defter = null, serit = null, bekleyenSec = 0, ortNo = 0, hazirlikDur = () => {}, yolResim = null; const alttaki = [...document.querySelectorAll('.tt-kat:not(.kapaniyor)')].at(-1); const damgalar = { ...s.turkiye.gezi, ...s.turkiye.damga };
  const rotalar = () => { const st = store.get(), t = turDurumu(st, anahtar()), biten = bitenYollar(st); return `<p class="tt-ara">${t.bitti ? 'Sıradaki yolun' : 'Yollar'}</p><div class="tt-rotalar">${[...YOLLAR].filter((y) => y.id !== t.yol.id || t.bitti).sort((a, b) => biten.has(a.id) - biten.has(b.id)).map((y) => rotaKarti(y, { biten, hafif: true })).join('')}</div>`; };
  const k = kat({ ad: 'Pasaportum', sinif: 'tt-pasaport', ic: `<div class="tt-kaydir"><div class="tt-defter-yer" data-defter></div><div class="tt-alt" style="margin-top:8px"><div class="tt-bolum-bas"><p class="tt-ara">Şehirler</p><button type="button" data-tumu>Tümü</button></div><div class="tt-serit-yer" data-serit></div></div><div class="tt-alt" style="margin-top:22px" data-rotalar>${rotalar()}</div></div>`, sakin: 480, onKapat: () => { clearTimeout(bekleyenSec); clearTimeout(ortNo); clearTimeout(seritNo); hazirlikDur(); yolResim?.kapat(); alttaki?.classList.remove('tt-ortulu'); defter?.kapat(); serit?.kapat(); onKapat?.(); } });
  ortNo = setTimeout(() => alttaki?.classList.add('tt-ortulu'), 620); // açılış hareketi bitince alttaki harita çizimden çıkar
  const seritAc = () => { if (!k.el.isConnected || !defter) return; if (defter.mesgul() && !bekleyen.length) { seritNo = setTimeout(seritAc, 200); return; } const y = k.el.querySelector('[data-serit]'); serit = seritKur(y, { damgalar, sec, mesgul: () => defter.hareketli() }); hazirlikDur = ilkleriHazirla(() => defter.hareketli()); y.classList.add('geldi'); serit.goster(SAYFALAR[defter.sayfa()].il || null); yolResim = resimci(k.el.querySelector('.tt-kaydir'), 'dikey', () => defter.hareketli(), 500); yolResim.izle(k.el.querySelectorAll('[data-resim]')); };
  let seritNo = setTimeout(seritAc, azHareket() ? 0 : 340); // 81 kutu, defter açıldıktan sonra kurulur
  // Şehir seçilince: önce sayfa çizilir, defter görünür yere gelir, sonra sayfalar o şehre döner
  const sec = async (il, h = ilSayfasi(il), gec = 0) => { k.el.querySelector('.tt-kaydir').scrollTo({ top: 0, behavior: azHareket() || gec ? 'auto' : 'smooth' }); await defter.hazirla(h); clearTimeout(bekleyenSec); bekleyenSec = setTimeout(() => defter.git(h), azHareket() ? 0 : gec); };
  defter = defterKur(k.el.querySelector('[data-defter]'), { damgalar, bekleyen, doku: doku || undefined, ad: s.profil?.ad || '', toplamKm: d.toplamKm, degisti: (n) => serit?.goster(SAYFALAR[n].il || null), vuruldu: (x) => store.sessiz((q) => { q.turkiye.bekleyen = (q.turkiye.bekleyen || []).filter((y) => y !== x); if (q.turkiye.bekleyenGezi) q.turkiye.bekleyenGezi = q.turkiye.bekleyenGezi.filter((y) => y !== x); }) });
  if (rotalara) setTimeout(() => k.el.querySelector('[data-rotalar]').scrollIntoView({ block: 'end', behavior: azHareket() ? 'auto' : 'smooth' }), 350);
  k.el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-tumu]') && !defter.mesgul()) { sehirlerAc({ damgalar, simdi: SAYFALAR[defter.sayfa()].il, sec: (il, sayfa) => sec(il, sayfa, 260) }); return; }
    const r = e.target.closest('[data-rota]');
    if (!r || defter.mesgul()) return;
    const t = turDurumu(store.get(), anahtar()), y = yolBul(r.dataset.rota);
    const tamam = await onayla(t.bitti ? `${y.ad}: yaklaşık ${sayi(y.km)} km, ${y.d.length} durak.` : `${t.yol.ad} yarım kalır. Damgaların durur.`, { baslik: t.bitti ? 'Yola çıkalım mı?' : `${y.ad} yoluna geç`, evet: 'Yola çık' });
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
  const b = BOLGELER.find((x) => x.id === id), st = store.get(), g = gecilenIller(st), p = bolgePenceresi(b.iller, 46), sig = Math.min(innerWidth, 560) - 16, boy = Math.max((sig * p[3]) / p[2], Math.min(250, innerHeight * 0.32)), en = Math.round((boy * p[2]) / p[3]); // enli bölge (Karadeniz) yana kayar
  const liste = [...b.iller].sort((x, y) => g.has(y) - g.has(x) || IL[x].ad.localeCompare(IL[y].ad, 'tr'));
  const k = kat({ ad: b.ad, ic: `<div class="tt-kaydir"><div class="tt-bolge-harita" tabindex="0" role="group" aria-label="${esc(b.ad)} haritası"><div style="width:${en}px;height:${Math.round(boy)}px">${haritaSvg({ pencere: p, en, gecilen: g, iller: b.iller, adlar: 'hepsi', kal: 6, etiket: `${b.ad} haritası` })}</div></div>
    <div class="tt-alt" style="margin-top:20px"><p class="tt-buyuk"><b>${b.iller.filter((x) => g.has(x)).length}</b>/${b.iller.length} il</p><ul class="tt-iller tt-h b-${b.id}" style="height:auto">${liste.map((x) => { const ic = `<span class="no">${String(x).padStart(2, '0')}</span>`, d = g.has(x) && sehirDurumu(st, x); return `<li class="b-${b.id}${g.has(x) ? ' gecti' : ''}">${d ? `<button type="button" data-sehir="${x}" aria-label="${esc(`${IL[x].ad}, ${d.acik}/${d.toplam} yer`)}">${ic}<span>${esc(IL[x].ad)}<small>${d.acik}/${d.toplam} yer</small></span></button>` : ic + esc(IL[x].ad)}</li>`; }).join('')}</ul></div></div>` });
  k.el.addEventListener('click', (e) => { const x = e.target.closest('[data-sehir]'); if (x) sehirAc(+x.dataset.sehir); const y = !x && e.target.closest('.tt-bolge-harita [data-il]'); if (y) hikayeAc(y.dataset.il, { kutu: { left: e.clientX - 18, top: e.clientY - 18, width: 36, height: 36 } }); });
}

// ---------- Başka ekranlardaki giriş kutusu (adım sayfası)
export async function davetHtml() {
  await stilYukle();
  const s = store.get(), d = turDurumu(s, anahtar());
  if (!d) return `<button type="button" class="tt-davet" data-turkiye>${sahne(durak(50), 'kart')}<span><b>Adımlarınla Türkiye turu</b><small>Yürüdükçe 81 ili gez</small></span></button>`;
  const h = d.sonraki;
  return `<button type="button" class="tt-davet" data-turkiye>${sahne(durak(h ? h.k : d.yol.d.at(-1)), 'kart')}<span><b>${h ? esc(`${yonelme(durakAdi(h.k, d.yol))} ~${sayi(d.kalan)} km`) : esc(varisSozu(durakAdi(d.yol.d.at(-1), d.yol)))}</b><small>Türkiye turu, ${d.gecilen.filter((x) => IL[x]).length}/81 il</small></span></button>`;
}
