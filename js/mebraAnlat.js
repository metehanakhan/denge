// Mebran anlatsın (docs/tasarim/MEBRAN_ANLAT.md). Karttaki küçük yüze dokununca Mebran'ın topu köşesinden kalkıp her
// seferinde başka bir biçimde (js/mebraGelis.js: yedi geliş, üç dönüş) kartın kenarına gelir, karta bakar ve yanındaki balonda o kartı kişinin kendi verisiyle anlatır. "Devamını sor"
// sohbeti hazır soruyla açar. "Tamam", balonun dışına dokunma, geri tuşu, Esc, ekran değişimi ya da kartın kayıp uzaklaşması
// topu köşesine döndürür. Kendiliğinden konuşmaz: yalnız kullanıcının dokunuşuyla çağrılır.
// Balon hep açılır; top yalnız serbestse uçar. Hareket azaltılmışsa, top o ekranda yoksa ya da sohbet / alt sayfa açıksa
// top yerinde kalır, balonun yanında Mebran'ın küçük durağan yüzü durur.
// Bu dosya hafiftir (ekranlar düğmeyi buradan alır); metinler, gelişler (js/mebraGelis.js) ve top (js/mebraTop.js) ilk
// dokunuşta tembel gelir.
import { azHareket, katmanEkle, esc } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';

// Konu kimlikleri ve başlıkları (düğmenin erişilebilir adı)
export const BASLIK = {
  'kalan-kalori': 'Kalan kalori', protein: 'Protein', su: 'Su', adim: 'Adım', kilo: 'Kilo trendi', 'haftalik-ortalama': 'Haftalık ortalama',
  'hedef-tarihi': 'Tahmini varış', 'enerji-dengesi': 'Enerji dengesi', harcama: 'Gerçek harcama', tabak: 'Tabağın dengesi', cesitlilik: 'Besin çeşitliliği',
  bel: 'Bel ölçüsü', seri: 'Seri', rozet: 'Rozetler', uyku: 'Uyku', tansiyon: 'Tansiyon', hafta: 'Haftan',
};
export const anlatVar = (id) => Object.hasOwn(BASLIK, id);
const YUZ = '<span class="mbr-kure" aria-hidden="true"><i></i><i></i></span>'; // mebranGiris.kure ile aynı durağan yüz
// Karta konan düğme: görünen yüz 24 px, dokunma alanı 44 px. Bilinmeyen konuda boş döner.
export function anlatDugmesi(id) {
  if (!anlatVar(id)) return '';
  return `<button type="button" class="mb-anlat-d" data-anlat="${id}" aria-expanded="false" aria-label="${esc(`${ASISTAN_ADI} anlatsın: ${BASLIK[id]}`)}">${YUZ}</button>`;
}

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const kare = () => new Promise((r) => { requestAnimationFrame(() => r()); setTimeout(r, 60); }); // arka planda kare gelmez
const KENAR = 16, ARA = 10, YUZ_BOY = 46, YUZ_ARA = 12, BALON_EN = 340;
export const UZAK = 56; // px: kart bu kadar kayınca anlatım biter
export const YOL_MS = [500, 700];
let moduller = null;
const yukle = () => (moduller ||= Promise.all([import('./mebraAnlatKonu.js'), import('./mebraTop.js'), import('./store.js'), import('./ortak.js'), import('./mebraGelis.js')])
  .then(([K, T, S, O, G]) => ({ K, T, S, O, G })).catch((e) => { moduller = null; throw e; }));

let acik = null; // { id, kok, kart, dugme, T, topla, kusak, … }: aynı anda tek anlatım
export const anlatAcik = () => !!acik;

// ---------- Yer ----------
function kaydiran(el) {
  for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
    const o = getComputedStyle(e).overflowY;
    if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 1) return e;
  }
  return null;
}
// Balonun durabileceği alan: üstte yapışkan başlıklar, altta menü; alt sayfada sayfanın kendi alanı
function alan(kap) {
  const W = document.documentElement.clientWidth, H = innerHeight;
  if (kap) { const r = kap.getBoundingClientRect(); return { W, ust: Math.max(8, r.top + 8), alt: Math.min(H, r.bottom) - 8 }; }
  let ust = 12;
  for (const e of document.querySelectorAll('.ust-bar, .ilerleme-sekmeler, .olcum-bolumler')) {
    const r = e.getBoundingClientRect();
    if (r.height && r.top < 140 && getComputedStyle(e).position === 'sticky') ust = Math.max(ust, r.bottom + 6);
  }
  const m = document.querySelector('.alt-menu'), mr = m && getComputedStyle(m).display !== 'none' ? m.getBoundingClientRect() : null;
  return { W, ust, alt: (mr?.height ? mr.top : H) - 10 };
}
// Saf yerleşim (testler): kartın altı, sığmazsa üstü. kay: kartı ve balonu birlikte göstermek için gereken en küçük kaydırma
export function yerSec({ ust, alt, kartUst, kartAlt, boy, enAz = -Infinity, enCok = Infinity }) {
  const pay = boy + ARA;
  const dene = (a, b) => { // kaydırma [a, b] aralığında olmalı; sıfıra en yakını
    const lo = Math.max(a, enAz), hi = Math.min(b, enCok);
    return lo <= hi ? Math.min(hi, Math.max(lo, 0)) : null;
  };
  const altta = dene(kartAlt + pay - alt, kartUst - ust), ustte = dene(kartAlt - alt, kartUst - pay - ust);
  if (altta != null && (ustte == null || Math.abs(altta) <= Math.abs(ustte))) return { yon: 'alt', kay: altta, y: kartAlt - altta + ARA };
  if (ustte != null) return { yon: 'ust', kay: ustte, y: kartUst - ustte - pay };
  // Balonla birlikte sığmıyor: başı görünür, balon ekranın altında son bölümüne biner
  const kay = Math.min(enCok, Math.max(enAz, kartUst - ust));
  return { yon: 'alt', kay, y: Math.max(ust, Math.min(alt - boy, kartAlt - kay + ARA)), sigmadi: true };
}
async function kaymaBitsin(oku, hedef, ms = 900) {
  const t0 = performance.now();
  let son = oku(), ayni = 0;
  // Yumuşak kaydırma geç başlayabilir: hedefe varınca ya da 200 ms'den sonra durunca biter
  while (performance.now() - t0 < ms && Math.abs(son - hedef) > 0.6 && (ayni < 4 || performance.now() - t0 < 200)) { await kare(); const y = oku(); if (Math.abs(y - son) < 0.5) ayni++; else { ayni = 0; son = y; } }
}

// ---------- Topun yolu: tek yumuşak yay (kareler örneklenir, hız sıçramaz) ----------
export function yayKareleri(a, b, n = 26) {
  const uzak = Math.hypot(b.x - a.x, b.y - a.y), kalk = Math.min(70, 18 + uzak * 0.1);
  const c = { x: a.x + (b.x - a.x) * (b.y < a.y ? 0.35 : 0.6), y: Math.max(6, Math.min(a.y, b.y) - kalk) };
  return Array.from({ length: n }, (_, i) => {
    const u = (i + 1) / n, w = 1 - (1 - u) ** 1.45, t = i === n - 1 ? 1 : w * w * (3 - 2 * w);
    const q = (k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k];
    return { x: q('x'), y: q('y'), s: a.s + (b.s - a.s) * t, o: u, e: 'linear' };
  });
}
export const yolSuresi = (a, b) => Math.round(Math.min(YOL_MS[1], Math.max(YOL_MS[0], 420 + Math.hypot(b.x - a.x, b.y - a.y) * 0.45)));
// Planı çizer; biçim bulunamazsa (olmaması gerekir) tek yumuşak yay
const oyna = (T, plan, b) => { if (plan) return T.gel(plan); const a = T.konumu(); return T.git(yayKareleri(a, b), yolSuresi(a, b), 'linear'); };
const ortam = (T, b, ek) => ({ a: T.konumu(), b, W: document.documentElement.clientWidth, H: innerHeight, ...ek });
const topBende = (o) => o.topla && o.T.T.durum === 'anlat' && o.T.kusak() === o.kusak;
function topAl(o) {
  const { T } = o;
  T.kes(); // boşta hareket, açılış turu ya da önceki dönüş olduğu yerde kesilir; top oradan kalkar
  o.kusak = T.kusak();
  T.T.mesgul = false; T.T.turBitti = true; T.T.durum = 'anlat'; T.T.bakisKilit = true;
  T.ogeler().top.classList.remove('kayiyor');
  T.yuz('bos'); T.dugmeGuncelle();
}
async function eveDon(o) {
  const { T } = o;
  if (!topBende(o)) return; // sohbet açıldı ya da bekçi kurtardı: top artık onların
  T.kes(); o.kusak = T.kusak(); // geliş yarıdaysa olduğu yerde kesilir; dönüş oradan başlar
  T.bak(4, 4);
  const ev = T.kose(), o2 = ortam(T, ev);
  await oyna(T, o.G.donusKur(o2, yayKareleri(o2.a, ev)), ev);
  if (!topBende(o)) return;
  const k = T.kose(); T.yerlestir(k.x, k.y, 1); // yolda ekran döndüyse güncel köşe
  T.T.durum = 'kose'; T.T.bakisKilit = false;
  T.bak(0, 0); T.kirp(); T.suzul(); T.dugmeGuncelle();
}

// ---------- Balon ----------
function kur(id, cumleler, yuzlu) {
  const kok = document.createElement('div');
  kok.className = `mb-anlat${yuzlu ? ' yuzlu' : ''}`;
  kok.setAttribute('role', 'group');
  kok.setAttribute('aria-label', `${ASISTAN_ADI}: ${BASLIK[id]}`);
  kok.innerHTML = `<span class="mb-anlat-yer" aria-hidden="true">${yuzlu ? YUZ : ''}</span>
    <div class="mb-anlat-balon"><p class="mb-anlat-metin" aria-live="polite"></p>
      <div class="mb-anlat-alt"><button type="button" class="mb-anlat-sor" data-anlat-sor>Devamını sor</button><button type="button" class="mb-anlat-tamam" data-anlat-tamam>Tamam</button></div></div>`;
  yaz(kok, cumleler);
  return kok;
}
function yaz(kok, cumleler) {
  kok.querySelector('.mb-anlat-metin').replaceChildren(...cumleler.flatMap((c, i) => {
    const s = document.createElement('span'); s.textContent = c; s.style.setProperty('--i', i);
    return i ? [' ', s] : [s];
  }));
}
const kartBul = (o) => {
  if (o.kart.isConnected) return o.kart;
  // Ekran yeniden çizildi (kayıt, eşitleme): aynı konunun yeni düğmesi ve kartı
  const d = [...document.querySelectorAll(`[data-anlat="${o.id}"]`)].find((x) => x.getClientRects().length);
  if (!d) return null;
  d.setAttribute('aria-expanded', 'true');
  o.dugme = d;
  return (o.kart = kartOf(d));
};
const kartOf = (d) => d.closest('.kutu, .kart, .g-durum-kart, section, details') || d.parentElement;
const kutu = (e) => e.getBoundingClientRect();
// Kartın anlatılan sayısı (kart isterse [data-anlat-sayi] ile kendisi söyler)
const sayisi = (kart) => kart.querySelector('[data-anlat-sayi]') || kart.querySelector('.tbk-etiketler, .g-ana, .sh-soz, .kutu-deger, .istatistik, .kilo-ana, .hr-ust');
// Kartı ve balonu yerleştirir. kaydir: gerekirse önce sayfa kayar. Döner: topun duracağı yer
async function yerlestir(o, kaydir) {
  const { kok } = o, a = alan(o.kap), en = Math.min(BALON_EN + YUZ_BOY + YUZ_ARA, a.W - KENAR * 2);
  kok.style.width = `${en}px`;
  const boy = Math.ceil(kok.getBoundingClientRect().height);
  let r = kutu(o.kart);
  const ky = () => (o.kap ? o.kap.scrollTop : scrollY);
  const son = o.kap ? o.kap.scrollHeight - o.kap.clientHeight : document.documentElement.scrollHeight - innerHeight;
  const y0 = ky();
  // Kayma bittikten sonra yer değişmez; piksel yuvarlaması kararı bozmasın diye alan 2 px geniş
  const pay2 = () => (kaydir ? 0 : 2);
  const yer = (k) => yerSec({ ust: a.ust - pay2(), alt: a.alt + pay2(), kartUst: k.top, kartAlt: k.bottom, boy, ...(kaydir ? { enAz: -y0, enCok: Math.max(0, son - y0) } : { enAz: 0, enCok: 0 }) });
  // Uzun kart balonla birlikte sığmazsa kartın sayısı ölçü alınır: balon sayının altına ya da üstüne gelir
  const sec = () => { const k = yer(r); if (!k.sigmadi) return k; const n = sayisi(o.kart); return n ? yer(kutu(n)) : k; };
  let y = sec();
  if (kaydir && Math.abs(y.kay) >= 1) {
    (o.kap || globalThis).scrollTo({ top: y0 + y.kay, behavior: azHareket() ? 'auto' : 'smooth' });
    await kaymaBitsin(ky, y0 + y.kay);
    if (acik !== o) return null;
    r = kutu(o.kart); kaydir = false; y = sec();
  }
  const x = Math.round(Math.min(a.W - KENAR - en, Math.max(KENAR, r.left)));
  const ky2 = Math.round(Math.max(8, Math.min(y.y, innerHeight - boy - 8)));
  kok.style.left = `${x}px`; kok.style.top = `${ky2}px`;
  kok.dataset.yon = y.yon;
  o.capa = r.top;
  const s = YUZ_BOY / 56, pay = (56 - YUZ_BOY) / 2; // top 56 px; ölçek merkezden
  return { x: x - pay, y: (y.yon === 'alt' ? ky2 + 2 : ky2 + boy - YUZ_BOY - 2) - pay, s };
}
const karta = (o, yer) => { // topun karta bakışı
  const r = o.kart.getBoundingClientRect(), dx = r.left + r.width / 2 - (yer.x + 28), dy = r.top + r.height / 2 - (yer.y + 28), u = Math.hypot(dx, dy) || 1;
  o.T.bak((dx / u) * 5, (dy / u) * 5);
};

/**
 * Konuyu kartın yanında anlatır. Yalnız kullanıcının dokunuşuyla çağrılır.
 * @param {string} konuKimligi BASLIK / KONULAR anahtarı
 * @param {Element} kartOgesi anlatılan kart (ya da içindeki [data-anlat] düğmesi)
 * @returns {Promise<boolean>} balon açıldı mı
 */
export async function mebranAnlat(konuKimligi, kartOgesi) {
  if (!anlatVar(konuKimligi) || !kartOgesi?.isConnected) return false;
  const dugme = kartOgesi.matches('[data-anlat]') ? kartOgesi : kartOgesi.querySelector(`[data-anlat="${konuKimligi}"]`);
  const kart = kartOgesi === dugme ? kartOf(dugme) : kartOgesi;
  // Arka arkaya basış: önceki balon kalkar; top köşeye dönmeden bulunduğu yerden yeni karta uçar
  const onceki = acik;
  const o = acik = { id: konuKimligi, kart, dugme, kap: null, kok: null, T: null, topla: false };
  if (onceki) kapatIc(onceki, { don: false });
  let m;
  try { m = await yukle(); } catch { if (acik === o) acik = null; if (onceki?.topla) eveDon(onceki); return false; }
  if (acik !== o) return false;
  const { K, T, S, O, G } = m, konu = K.KONULAR[konuKimligi];
  o.T = T; o.G = G;
  const bugun = S.anahtar(), rota = location.hash.slice(2).split('?')[0] || 'bugun';
  const gun = ['bugun', 'ogunler'].includes(rota) ? O.ortak.gun : bugun; // bu iki ekran seçili günü gösterir
  o.soru = konu.soru(S.store.get(), bugun, gun);
  o.kilitli = document.body.classList.contains('kilitli');
  const kosede = T.T.gorunur && !T.T.sohbet && !o.kilitli && !!T.ogeler().top && !['gizli', 'surukle', 'rehber', 'ucus'].includes(T.T.durum);
  o.topla = kosede && !azHareket();
  if (onceki?.topla && !o.topla) eveDon(onceki);
  o.kap = kaydiran(kart);
  o.cumleler = konu.metin(S.store.get(), bugun, gun);
  o.kok = kur(konuKimligi, o.cumleler, !o.topla);
  if (o.kilitli || T.T.sohbet) o.kok.classList.add('ustte');
  document.body.append(o.kok);
  dugme?.setAttribute('aria-expanded', 'true');
  dinle(o);
  if (o.topla) topAl(o);
  const yer = await yerlestir(o, true);
  if (acik !== o) return false;
  if (o.topla) {
    T.suzmeDur();
    const k = T.konumu(); T.bak(Math.sign(yer.x - k.x) * 5, Math.sign(yer.y - k.y) * 4);
    const dort = (e) => { if (!e) return null; const { left: l, top: t, right: r, bottom: b } = kutu(e); return { l, t, r, b }; };
    const plan = G.gelisKur(ortam(T, yer, { kart: dort(o.kart), sayi: dort(sayisi(o.kart)), yon: o.kok.dataset.yon }));
    const yol = oyna(T, plan, yer);
    await Promise.race([yol, bekle((plan?.ms ?? yolSuresi(k, yer)) * (plan?.balon ?? G.BALON_AN))]); // balon top konarken açılır, bilgi gecikmez
    if (acik !== o) return false;
    goster(o);
    await yol;
    if (acik !== o) return true;
    if (topBende(o)) { karta(o, yer); T.kirp(); T.ifade('gulen', 1100); T.suzul(); } else o.topla = false;
  } else goster(o);
  return true;
}
function goster(o) {
  o.kok.classList.add('gor');
  yaz(o.kok, o.cumleler); // canlı bölge görünürken yazılır: ekran okuyucu duyurur
  o.acildi = true;
}

// ---------- Kapanış ----------
function dinle(o) {
  const k = o.kok, son = {};
  o.birak = new AbortController();
  const s = { signal: o.birak.signal };
  k.querySelector('[data-anlat-tamam]').addEventListener('click', () => kapat({ odak: true }), s);
  k.querySelector('[data-anlat-sor]').addEventListener('click', () => devam(o), s);
  // Dışarı dokunuş: parmak kaymadan kalktıysa (kaydırma kapatmaz, uzaklaşınca kapanır). Alttaki düğme çalışmaya devam eder.
  addEventListener('pointerdown', (e) => { son.x = e.clientX; son.y = e.clientY; }, { ...s, capture: true, passive: true });
  addEventListener('pointerup', (e) => {
    if (acik !== o || k.contains(e.target) || e.target.closest?.('[data-anlat]') || son.x == null || Math.hypot(e.clientX - son.x, e.clientY - son.y) > 10) return;
    kapat();
  }, { ...s, capture: true, passive: true });
  document.addEventListener('keydown', (e) => tus(e, o), { ...s, capture: true });
  addEventListener('hashchange', () => kapat({ tarayicidan: true }), s);
  addEventListener('scroll', () => denetle(o), { ...s, capture: true, passive: true });
  addEventListener('resize', () => { if (o.acildi) yenidenYerlestir(o); else kapat(); }, s);
  o.saat = setInterval(() => denetle(o), 300); // çizim kartı değiştirdiyse, üstüne alt sayfa ya da sohbet açıldıysa
  o.hash = location.hash;
  o.katman = katmanEkle((tarayicidan) => kapat({ tarayicidan, odak: true }));
}
function denetle(o) {
  if (acik !== o) return;
  if (!o.kilitli && (document.body.classList.contains('kilitli') || document.querySelector('.mbt-kok, .tur-kok'))) { kapat(); return; }
  if (!o.kok.classList.contains('ustte') && o.T.T.sohbet) { kapat(); return; }
  if (!kartBul(o)) { kapat(); return; }
  if (o.acildi && Math.abs(o.kart.getBoundingClientRect().top - o.capa) > UZAK) kapat();
}
async function yenidenYerlestir(o) {
  if (acik !== o || !kartBul(o)) { kapat(); return; }
  const yer = await yerlestir(o, false);
  if (yer && topBende(o)) { o.T.kes(); o.kusak = o.T.kusak(); o.T.yerlestir(yer.x, yer.y, yer.s); o.T.suzul(); }
}
function tus(e, o) {
  if (acik !== o) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat({ odak: true }); return; }
  if (e.key !== 'Tab' || !o.acildi) return;
  // Balon sayfanın sonunda durur ama klavyede düğmenin hemen ardındadır
  const l = [...o.kok.querySelectorAll('button')], i = l.indexOf(document.activeElement);
  if (document.activeElement === o.dugme && !e.shiftKey) { e.preventDefault(); l[0].focus({ preventScroll: true }); }
  else if (i === 0 && e.shiftKey) { e.preventDefault(); o.dugme?.focus({ preventScroll: true }); }
  else if (i === l.length - 1 && !e.shiftKey) o.dugme?.focus({ preventScroll: true }); // tarayıcı buradan sonrakine geçer
}
function devam(o) {
  const { T, soru } = o;
  kapat({ don: false });
  // Kart bir alt sayfadaysa önce sayfa kapanır (sohbet onun altında kalırdı). Sohbet topu bulunduğu yerden alır
  // (mebraTop GECICI: 'anlat'); açılamazsa top köşesine döner
  const sayfalar = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) [data-kapat]')];
  sayfalar.forEach((x) => x.click());
  bekle(sayfalar.length ? 240 : 0).then(() => import('./mebraEkran.js')).then((m) => m.mebraAc({ soru })).catch(() => {}).then(() => { if (!T.T.sohbet) eveDon(o); });
}
const kapat = (s = {}) => { const o = acik; if (!o) return; acik = null; kapatIc(o, s); };
export const anlatKapat = () => kapat();
function kapatIc(o, { don = true, tarayicidan = false, odak = false } = {}) {
  o.birak?.abort(); clearInterval(o.saat);
  o.dugme?.setAttribute('aria-expanded', 'false');
  if (o.katman) {
    if (tarayicidan) o.katman(true);
    // Dokunuş bir bağlantıysa ekran değişmiştir: o zaman geri gidilmez (yoksa yeni ekran geri alınırdı)
    else setTimeout(() => o.katman(location.hash !== o.hash), 60);
  }
  const k = o.kok;
  if (k) {
    const icerde = k.contains(document.activeElement);
    k.inert = true; k.classList.remove('gor'); k.classList.add('gidiyor');
    setTimeout(() => k.remove(), azHareket() ? 0 : 200);
    if (odak || icerde) o.dugme?.isConnected && o.dugme.focus({ preventScroll: true });
  }
  if (don) eveDon(o);
}

// ---------- Belge düzeyinde tek dinleyici (app.js açılışta bir kez çağırır) ----------
let kuruldu = false;
export function anlatKur() {
  if (kuruldu) return;
  kuruldu = true;
  document.addEventListener('pointerdown', (e) => { if (e.target.closest?.('[data-anlat]')) yukle().catch(() => {}); }, { passive: true }); // parmak kalkmadan hazırlan
  // Yakalama evresi: kartın kendi dokunuşu (ayrıntı açma, sekme) çalışmaz
  document.addEventListener('click', (e) => {
    const d = e.target.closest?.('[data-anlat]');
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    mebranAnlat(d.dataset.anlat, d);
  }, true);
}
