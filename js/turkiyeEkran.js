// Adımlarınla Türkiye turu: ekranlar. Yol (harita), varış, pasaport, Bölgeler, bölge. Hesap: turkiyeTur.js; il seçimi ve yol ayrımı: turkiyeSecim.js.
import { store, anahtar } from './store.js';
import { esc, sayi, ondalik, azHareket, onayla, bildir } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { IL, BOLGELER } from './turkiyeIller.js';
import { durak, varisSozu, yonelme, ayrilma } from './turkiyeRota.js';
import { sahne, sahneAdresi, altRenk } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { tur, isle, degisti, basla, yonSec, gec, geriAl, yenidenBasla, turDurumu, damgalar as damgaListesi, gecilenIller, sehirDurumu, gorulenKm, goruldu, yeniTabela, sifirlanabilir, damgaSifirla, bitisOzeti, adimYaz, kmAdim } from './turkiyeTur.js';
import { geziKutusu, sehirAc, cizimBekle } from './turkiyeGeziEkran.js';
import { haritaSvg, bolgePenceresi, butunTurkiye } from './turkiyeHarita.js';
import { gezintiKur } from './turkiyeGezinti.js';
import { gezginCinsi } from './turkiyeGezgin.js';
import { hikayeAc, hikayeIsit } from './turkiyeHikaye.js';
import { ilSecAc, ayrimAc } from './turkiyeSecim.js';
import { turSozu } from './turkiyeSoz.js';
import { hcBagli, hcDestek, hcSenkron } from './saglikbag.js';
import { telDestek, telSenkron } from './telefonAdim.js';

const PASAPORT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M13.600 7.300a3.700 3.700 0 1 0 0 6a3 3 0 1 1 0-6zM9 17.500h6"/></svg>';
export const stilYukle = () => stilEkle('turkiye').then(() => stilEkle('turkiyeGezinti'));
const kmYaz = (x) => (x >= 10 ? sayi(Math.floor(x)) : ondalik(Math.floor(x * 10) / 10));
const durum = () => turDurumu(store.get(), anahtar());
/** Yeni adımları yola yazar; yazacak bir şey yoksa kayda dokunmaz */
const islet = () => { const b = anahtar(); if (degisti(store.get(), b)) store.sessiz((s) => { isle(s, b); }); };

// ---------- Giriş noktası
export async function turkiyeAc() {
  await stilYukle(); islet();
  const T = tur(store.get()); if (!T) return basEkrani();
  await cizimBekle([T.yol.il]);
  return varisAc({ sonra: yolAc }) || yolAc();
}
// Uygulama açılışında (app.js): yeni bir ile varıldıysa bir kez, başka pencere yokken. Görülen varış bir daha açılmaz
export async function varisKontrol() {
  if (!store.get().turkiye) return false;
  islet(); if (!tur(store.get())?.varis) return false;
  await stilYukle(); varisAc({ sonra: null });
  return true;
}
const ilkSecim = () => ilSecAc({ mod: 'basla', onSec: (il) => { store.sessiz((s) => { basla(s, il, anahtar()); }); yolAc(); } });
// Tanıtım yalnız ilk açılışta çıkar (s.turTanitim: yarıda kapatanın kaldığı ekran, 4: gördü); 'Nasıl çalışır?' yeniden açar
const tanit = (o) => import('./turkiyeTanitim.js').then((m) => m.tanitimAc({ bagla: adimKaynagi() === 'baglanir' ? () => adimYolu('bagla') : null, ...o }));
function basEkrani() {
  const n = store.get().turTanitim || 0; if (n > 3) return ilkSecim();
  const yaz = (x) => store.sessiz((s) => { s.turTanitim = x; });
  return tanit({ sayfa: Math.max(0, Math.min(3, Math.floor(n) || 0)), kaldi: yaz, bitince: () => { yaz(4); ilkSecim(); } }).catch(() => ilkSecim());
}
// 81 il bitince yeni tur: tabelalar sıfırlanır, damgalar kalır
const yeniTur = (sonra) => ilSecAc({ mod: 'yeniden', onSec: (il) => { store.sessiz((s) => { yenidenBasla(s, il, anahtar()); }); sonra?.(); } });

// ---------- Yolun (harita)
const haritaDurumu = () => { const s = store.get(), d = durum(); return { yol: d.yol, km: d.km, sonraki: d.sonraki, gecilen: gecilenIller(s), gezgin: gezginCinsi(s), etiket: `Türkiye turu haritası. ${varisSozu(IL[d.il].ad)}.${d.hedef ? ` Sırada ${IL[d.hedef].ad} var.` : ''}` }; };
const kartResmi = (d) => `<img class="tt-sahne" alt="" decoding="sync" draggable="false" src="${sahneAdresi(d, 'kart')}">`;
const yerAdi = (k) => GEZI_YER[k]?.ad || durak(k)?.ad || '', yerIli = (k) => (IL[k] ? +k : GEZI_YER[k]?.il || 68);
function haberKutusu(h) {
  const il = yerIli(h.k), y = sehirDurumu(store.get(), il), alt = IL[h.k] ? y && `${y.acik}/${y.toplam} yer` : `${IL[il].ad}${y ? `, ${y.acik}/${y.toplam} yer` : ''}`;
  return `<button type="button" class="yk-damga" data-pasaport><svg viewBox="-75 -62 150 124" data-damga-ciz="${h.k}" aria-hidden="true"></svg><span><b>${esc(yerAdi(h.k))} damgalandı</b><small>${h.n > 1 ? `Bugün ${h.n} yeni damgan var` : esc(alt || '')}</small></span></button>`;
}
// Günün sözü ve adımın yolu: bağlıysa getirir, bağlanabiliyorsa var olan bağlama ekranına götürür, elle yazmak hep açık
const adimKaynagi = () => (hcBagli() || store.get().telAdim?.acik ? 'bagli' : hcDestek() || telDestek() ? 'baglanir' : '');
function sozKutusu(d) {
  const z = turSozu(d, { gunNo: Math.floor(Date.parse(`${anahtar()}T12:00:00Z`) / 864e5), kaynak: adimKaynagi() }); if (!z) return '';
  return `<div class="yk-soz${z.tur === 'yakin' ? ' yk-davet' : ''}"><p><b>${esc(z.bas)}</b><small>${esc(z.alt)}</small></p>${z.dugmeler.length ? `<div>${z.dugmeler.map(([e, y], i) => `<button type="button" class="${i ? 'ikinci' : ''}" data-adim-yol="${e}">${esc(y)}</button>`).join('')}</div>` : ''}</div>`;
}
async function adimYolu(e) {
  if (e === 'bagla') return (await import('./saatEkran.js')).saatBaglaAc();
  if (e === 'getir') { const n = await Promise.allSettled([hcSenkron(), telSenkron()]); if (!durum()?.bugunAdim) bildir(n.some((x) => x.status === 'rejected') ? 'Adımlar şu an okunamadı, elle yazabilirsin' : 'Bugün için yeni adım gelmedi'); return undefined; }
  return (await import('./sayfalar.js')).adimAc();
}
function yolIc() {
  const s = store.get(), d = durum(), iller = gecilenIller(s), hedef = d.hedef ? IL[d.hedef] : null, eski = d.geri ? IL[d.geri] : null;
  return `<p class="tt-buyuk"><b>${kmYaz(d.toplamKm)}</b>km${d.tur > 1 ? `, ${d.tur}. turun` : ' bu turda'}</p>
    ${d.haber ? haberKutusu(d.haber) : ''}
    ${eski ? `<div class="yk-geri"><span><b>${esc(`${yonelme(IL[d.il].ad)} geçtin`)}</b><small>${esc(`${eski.ad} yolun yarım duruyor`)}</small></span><button type="button" data-geri-al>Geri dön</button></div>` : ''}
    ${sozKutusu(d)}
    ${d.bitti ? `<div class="tt-etap" style="--o:1">${kartResmi(IL[d.il])}<span class="tt-etap-ust"><b>81 ili de gezdin</b><span>${esc(`${adimYaz(d.toplamAdim)} adım`)}</span></span></div><button type="button" class="tt-dugme" data-yeniden>Yeni tura başla</button>`
    : hedef ? `<button type="button" class="tt-etap" data-etap style="--o:${Math.max(0, Math.min(1, d.oran)).toFixed(3)}" aria-label="${esc(`${yonelme(hedef.ad)} yaklaşık ${adimYaz(d.kalanAdim)} adım kaldı`)}">${kartResmi(hedef)}<span class="tt-etap-ust"><b>${esc(yonelme(hedef.ad))} ~${adimYaz(d.kalanAdim)} adım</b>${d.gun ? `<span>${sayi(d.gun)} gün</span>` : ''}</span><span class="tt-serit"><i></i><u style="left:0"></u><u style="left:100%"></u><em></em></span></button>` : ''}
    ${d.ayrim.length && !d.secildi ? `<button type="button" class="yk-yon" data-ayrim><span class="yk-resimler" aria-hidden="true">${d.ayrim.map((p) => `<img alt="" src="${sahneAdresi(IL[p], 'yuvarlak')}">`).join('')}</span><span><b>Yolun nereye düşsün?</b><small>${esc(d.ayrim.map((p) => IL[p].ad).join(', '))}</small></span></button>` : ''}
    ${GEZI_IL[d.il] ? geziKutusu(d.il) : ''}
    ${d.bugunAdim ? `<div class="tt-bugun"><span class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span><span class="esnek">Bugün ${sayi(d.bugunAdim)} adım</span><small>${kmYaz(d.bugunKm)} km</small></div>` : ''}
    <button type="button" class="tt-kart" data-bolgeler><span><b>Bölgeler</b><span class="s">${iller.size}<small>/81 il</small></span></span>${haritaSvg({ pencere: butunTurkiye, en: 200, gecilen: iller, adlar: '', sus: false, kal: 3 })}</button>
    ${d.bitti ? '' : '<button type="button" class="yk-gecis" data-gec>Başka ilden devam et</button>'}
    <button type="button" class="yk-gecis" data-nasil>Nasıl çalışır?</button>`;
}
// Haber kutusundaki damga pasaporttakinin aynısıdır; çizimi pasaport koduyla birlikte iner
const damgayiCiz = (kok) => { const y = kok.querySelector('[data-damga-ciz]'); if (y) import('./turkiyePasaport.js').then((m) => { y.innerHTML = m.damgaCiz(y.dataset.damgaCiz, m.tarihYazisi(damgaListesi(store.get())[y.dataset.damgaCiz])); }).catch(() => {}); };
function yolAc() {
  const k = kat({ ad: 'Türkiye turu', sinif: 'tt-yolun', sag: `<button type="button" class="tt-dg" data-pasaport aria-label="Pasaportum">${PASAPORT}</button>`, ic: `<div class="tt-kaydir"><div class="tt-harita" data-harita></div><div class="tt-alt" data-ic>${yolIc()}</div></div>`, onKapat: () => birak() });
  // Gezgin son görülen yerden bugünkü yere yürür: ekran açılınca ve açıkken yeni adım gelince
  const nereden = () => { const d = durum(), km = d && gorulenKm(tur(store.get()), d); return km == null || d.km - km < 0.5 || azHareket() ? null : km; };
  const gorduYaz = () => store.sessiz((s) => { goruldu(s); }), tabelalar = () => (azHareket() ? [] : yeniTabela(tur(store.get())));
  let ilk = { km: nereden(), tabela: tabelalar() }; // ilk yürüyüş başlayana kadar harita son görülen hâliyle durur
  const harita = gezintiKur(k.el.querySelector('[data-harita]'), { durum: haritaDurumu, basKm: ilk.km, yeniTabela: ilk.tabela, onResim: (il, kutu) => hikayeAc(il, { kutu, nereye: (x) => harita.resimKutusu(x) }), onBasla: hikayeIsit });
  const yurut = (km, tabela) => { gorduYaz(); harita.yuru(km, tabela); };
  // Üstünde başka ekran varken (yol ayrımı) bekler ki yürüyüş görülsün
  const ilkYuru = () => { if (!k.el.isConnected) return; if (!ustteMi(k)) { setTimeout(ilkYuru, 400); return; } const km = nereden(), tabela = tabelalar(); ilk = null; yurut(km, tabela); };
  setTimeout(ilkYuru, 700);
  const yenile = () => {
    const ic = k.el.querySelector('[data-ic]'), eski = ic.querySelector('.tt-etap img'); ic.innerHTML = yolIc(); const yeni = ic.querySelector('.tt-etap img'); if (eski && yeni?.src === eski.src) yeni.replaceWith(eski);
    damgayiCiz(ic); const oynat = !ilk && ustteMi(k), km = oynat ? nereden() : null, tabela = oynat ? tabelalar() : []; harita.guncelle(km, tabela); if (km != null || tabela.length) yurut(km, tabela);
  };
  damgayiCiz(k.el);
  let w = innerWidth; const boyut = () => { if (innerWidth !== w) { w = innerWidth; yenile(); } };
  const birakStore = store.dinle(() => { islet(); if (!tur(store.get())) { k.kapat(); return; } yenile(); if (tur(store.get()).varis && ustteMi(k)) setTimeout(() => { if (k.el.isConnected && ustteMi(k)) varisAc({ sonra: yenile, ustunde: true }); }, 500); });
  cizimBekle([durum().il], 20000).then((tamam) => { if (tamam && k.el.isConnected) yenile(); });
  pasaportIsit();
  addEventListener('resize', boyut); const birak = () => { birakStore(); removeEventListener('resize', boyut); harita.kapat(); };
  const yolAyrimi = () => ayrimAc({ d: durum(), onSec: (il) => { store.sessiz((s) => { yonSec(s, il, anahtar()); }); yenile(); } });
  k.el.addEventListener('click', async (e) => {
    const b = (x) => e.target.closest(`[data-${x}]`);
    if (b('pasaport')) pasaportAc({ onKapat: yenile });
    else if (b('yeniden')) yeniTur(yenile);
    else if (b('geri-al')) { store.sessiz((s) => { geriAl(s, anahtar()); goruldu(s); }); yenile(); }
    else if (b('ayrim')) yolAyrimi();
    else if (b('gec')) ilSecAc({ mod: 'gec', onSec: (il) => { store.sessiz((s) => { gec(s, il, anahtar()); goruldu(s); }); k.el.querySelector('.tt-kaydir').scrollTop = 0; yenile(); } });
    else if (b('nasil')) tanit({ tekrar: true }).catch(() => {});
    else if (b('bolgeler')) bolgelerAc();
    else if (b('sehir')) sehirAc(+b('sehir').dataset.sehir);
    else if (b('etap')) durakAc(durum(), yolAyrimi);
    else if (b('adim-yol')) adimYolu(b('adim-yol').dataset.adimYol);
  });
  return Object.assign(k, { yenile });
}
// Sıradaki ilin manzarası (henüz varılmadı); yol ayrımı hâlâ açıksa yön buradan da değişir
function durakAc(d, yolAyrimi) {
  const x = IL[d.hedef];
  const kt = kat({ ad: x.ad, baslik: '', sinif: 'tt-varis', ic: `${sahne(x)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(x.ad)}</h1><p class="bir">~${adimYaz(d.kalanAdim)} adım sonra oradasın</p><p class="iki">${esc(x.cumle || `Seni bekleyen: ${x.yer}`)}</p>${d.ayrim.length ? '<button type="button" class="tt-dugme" data-yon-degis>Yönünü değiştir</button>' : ''}</div>` });
  kt.el.style.setProperty('--tt-alt-renk', altRenk(x));
  kt.el.querySelector('[data-yon-degis]')?.addEventListener('click', () => { kt.kapat(); yolAyrimi(); });
}

// ---------- Varış: yeni ile varınca bir kez. Uzun aradan sonra birkaç il birden geçildiyse yalnız sonuncusu açılır, ötekiler tek satırda anılır
const kutla = (sonra) => import('./turkiyeKutlama.js').then((m) => m.kutlamaAc({ bitince: () => sonra?.() })).catch(() => { sonra?.(); });
function varisAc({ sonra, ustunde = false } = {}) {
  const v = tur(store.get())?.varis; if (!v) return null;
  store.sessiz((s) => { if (tur(s)) s.turkiye.varis = null; });
  if (v.son) { kutla(ustunde ? sonra : yolAc); return true; } // 81 il bitti: varış ekranının yerine kutlama
  const s = store.get(), d = durum(), il = +v.k, x = IL[il], ara = [...new Set((v.ara || []).map(Number))].filter((p) => IL[p] && p !== il), secim = !v.son && d.il === il && d.ayrim.length > 0;
  const bir = v.son ? `${adimYaz(d.toplamAdim)} adımda bütün Türkiye` : v.once && IL[v.once] ? `${ayrilma(IL[v.once].ad)} ${adimYaz(kmAdim(s, v.adim))} adımda geldin` : x.yer;
  const iki = ara.length ? `Yolda ${ara.length > 3 ? `${ara.slice(-3).map((p) => IL[p].ad).join(', ')} ve ${ara.length - 3} ilin daha damgasını aldın` : `${ara.map((p) => IL[p].ad).join(', ').replace(/, ([^,]*)$/, ' ve $1')} ${ara.length > 1 ? 'damgalarını' : 'damgasını'} da aldın`}` : v.son ? 'Pasaportunun bütün illeri damgalı.' : x.cumle || x.yer;
  const kt = kat({ ad: v.son ? '81 ili de gezdin' : varisSozu(x.ad), baslik: '', sinif: 'tt-varis', ic: `${sahne(x)}<div class="tt-varis-yazi"><h1 class="karsilama">${v.son ? '81 ili de gezdin' : esc(varisSozu(x.ad))}</h1><p class="bir">${esc(bir)}</p><p class="iki">${esc(iki)}</p><button type="button" class="tt-dugme" data-ana>${v.son ? 'Yeni tura başla' : secim ? 'Yolunu seç' : 'Haritada gör'}</button><button type="button" class="yk-ikinci" data-pasaporta>Pasaportunu aç</button></div>`, onKapat: () => { if (!gecti) sonra?.(); } });
  let gecti = false; const pasaporta = () => { gecti = true; pasaportAc({ onKapat: sonra || undefined }); setTimeout(() => kt.kapat(), 300); };
  kt.el.style.setProperty('--tt-alt-renk', altRenk(x));
  kt.el.querySelector('[data-ana]').focus({ preventScroll: true });
  pasaportIsit();
  kt.el.addEventListener('click', (e) => {
    if (e.target.closest('[data-pasaporta]')) pasaporta();
    else if (e.target.closest('[data-ana]')) {
      gecti = true; kt.kapat(); const yol = ustunde ? null : yolAc(), yenile = yol ? yol.yenile : sonra; if (ustunde) sonra?.();
      if (v.son) { yeniTur(yenile); return; }
      if (secim) ayrimAc({ d: durum(), onSec: (p) => { store.sessiz((q) => { yonSec(q, p, anahtar()); }); yenile?.(); } });
    }
  });
  return kt;
}

// ---------- Pasaport
// Defterin kodu ve dokusu tur açıkken boş anda hazırlanır: pasaport dokununca beklemeden açılır
const pasaportIsit = () => { const f = () => { import('./turkiyePasaport.js').then((m) => m.dokuHazirla()).catch(() => {}); import('./turkiyeSehirler.js').catch(() => {}); }; setTimeout(() => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : f()), 1200); };
// Yeni damgalar (T.yeni, en çok beşi) defter açılınca sırayla basılır; basılan bir daha basılmaz
async function pasaportAc({ onKapat } = {}) {
  const [{ defterKur, dokuHazirla, ilSayfasi, SAYFALAR }, { seritKur, sehirlerAc, ilkleriHazirla }] = await Promise.all([import('./turkiyePasaport.js'), import('./turkiyeSehirler.js')]);
  const doku = await Promise.race([dokuHazirla(), new Promise((ok) => { setTimeout(ok, 900); })]);
  const s = store.get(), T = tur(s), damgalar = damgaListesi(s), bekleyen = T.yeni.filter((k) => damgalar[k]);
  let defter = null, serit = null, bekleyenSec = 0, ortNo = 0, hazirlikDur = () => {}; const alttaki = [...document.querySelectorAll('.tt-kat:not(.kapaniyor)')].at(-1);
  const k = kat({ ad: 'Pasaportum', sinif: 'tt-pasaport', ic: `<div class="tt-kaydir"><div class="tt-defter-yer" data-defter></div><div class="tt-alt" style="margin-top:8px"><div class="tt-bolum-bas"><p class="tt-ara">Şehirler</p><button type="button" data-tumu>Tümü</button></div><div class="tt-serit-yer" data-serit></div>${bitisOzeti(s) ? '<button type="button" class="yk-gecis" data-madalya>Madalyan</button>' : ''}${sifirlanabilir(s) ? '<button type="button" class="yk-gecis" data-sifirla>Damgaları sıfırla</button>' : ''}</div></div>`, sakin: 480, onKapat: () => { clearTimeout(bekleyenSec); clearTimeout(ortNo); clearTimeout(seritNo); hazirlikDur(); alttaki?.classList.remove('tt-ortulu'); defter?.kapat(); serit?.kapat(); onKapat?.(); } });
  ortNo = setTimeout(() => alttaki?.classList.add('tt-ortulu'), 620); // açılış hareketi bitince alttaki harita çizimden çıkar
  const seritAc = () => { if (!k.el.isConnected || !defter) return; if (defter.mesgul() && !bekleyen.length) { seritNo = setTimeout(seritAc, 200); return; } const y = k.el.querySelector('[data-serit]'); serit = seritKur(y, { damgalar, sec, mesgul: () => defter.hareketli() }); hazirlikDur = ilkleriHazirla(() => defter.hareketli()); y.classList.add('geldi'); serit.goster(SAYFALAR[defter.sayfa()].il || null); };
  let seritNo = setTimeout(seritAc, azHareket() ? 0 : 340); // 81 kutu, defter açıldıktan sonra kurulur
  // Şehir seçilince: önce sayfa çizilir, defter görünür yere gelir, sonra sayfalar o şehre döner
  const sec = async (il, h = ilSayfasi(il), gec = 0) => { k.el.querySelector('.tt-kaydir').scrollTo({ top: 0, behavior: azHareket() || gec ? 'auto' : 'smooth' }); await defter.hazirla(h); clearTimeout(bekleyenSec); bekleyenSec = setTimeout(() => defter.git(h), azHareket() ? 0 : gec); };
  defter = defterKur(k.el.querySelector('[data-defter]'), { damgalar, bekleyen, doku: doku || undefined, ad: s.profil?.ad || '', toplamKm: T.top[0], degisti: (n) => serit?.goster(SAYFALAR[n].il || null), vuruldu: (x) => store.sessiz((q) => { if (tur(q)) q.turkiye.yeni = q.turkiye.yeni.filter((y) => y !== String(x)); }) });
  k.el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-madalya]') && !defter.mesgul()) { import('./turkiyeKutlama.js').then((m) => m.madalyaAc()).catch(() => {}); return; }
    if (e.target.closest('[data-sifirla]') && !defter.mesgul()) { // yalnız 81 ili bitirende görünür
      if (!await onayla('Pasaportundaki bütün damgalar silinir. Süren turun, tabelaların ve adımların kalır.', { baslik: 'Damgaları sıfırlayalım mı?', evet: 'Damgaları sıfırla', tehlike: true })) return;
      store.sessiz((q) => { damgaSifirla(q); }); k.kapat(); setTimeout(() => pasaportAc({ onKapat }), 260); return;
    }
    if (e.target.closest('[data-tumu]') && !defter.mesgul()) { sehirlerAc({ damgalar, simdi: SAYFALAR[defter.sayfa()].il, sec: (il, sayfa) => sec(il, sayfa, 260) }); }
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
  await stilYukle(); islet();
  const d = durum();
  if (!d) return `<button type="button" class="tt-davet" data-turkiye>${sahne(durak(50), 'kart')}<span><b>Adımlarınla Türkiye turu</b><small>Yürüdükçe 81 ili gez</small></span></button>`;
  return `<button type="button" class="tt-davet" data-turkiye>${sahne(IL[d.hedef || d.il], 'kart')}<span><b>${d.hedef ? esc(`${yonelme(IL[d.hedef].ad)} ~${adimYaz(d.kalanAdim)} adım`) : '81 ili de gezdin'}</b><small>Türkiye turu, ${gecilenIller(store.get()).size}/81 il</small></span></button>`;
}
