// Türkiye turunun gezilen haritası: parmakla her yöne kayar, iki parmakla (ya da çift dokunuşla, düğmeyle, klavyeyle) yakınlaşır.
// Akıcılık: hareket sırasında hiçbir şey yeniden çizilmez, katmanlar ekran kartında kayar. Altta bütün ülkenin sade zemini durur (kenardan
// boşluk görünmez); üstte ayrıntılı iki zemin vardır: hareket durunca arkadaki yeni yakınlığa göre hazırlanır ve öndekinin üstüne yumuşakça gelir.
// Durak resimleri düğmedir: boyları sabit kalır, dokununca onResim(plaka, kutu) çağrılır. Renkler css/turkiyeGezinti.css ve css/turkiye.css.
import { ikon, azHareket, titret } from './ui.js';
import { durak } from './turkiyeRota.js';
import { sahne } from './turkiyeCizim.js';
import { haritaSvg, yolPenceresi, kmYeri, zeminIc, zeminAyarla, SEN } from './turkiyeHarita.js';
import { HARITA, IL } from './turkiyeIller.js';
import { gezginKur, gezginHazirla, yuruyus } from './turkiyeGezgin.js';

const iller = Object.values(IL);
const PAY = 0.5, U_EN_YAKIN = 1.5, ESIK = 7, CIFT = 260, KAL = 5, SOL = 200, SUZUL = 290;
// Küçük yuvarlak resimler bir kez üretilir ve küçük bir resme (bitmap) çevrilir; harita dururken, boş anlarda sırayla. Önce ekrandakiler, sonra kalanlar
const adres = new Map(), bekleyen = new Map(), kuyruk = [];
let acan = false, hareketli = () => false;
const svgAdresi = (k) => `data:image/svg+xml,${encodeURIComponent(sahne(durak(k), 'yuvarlak').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" '))}`;
const bosta = (f, en = 400) => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: en }) : setTimeout(f, 30));
async function resimAc() {
  const bas = performance.now();
  for (;;) {
    if (hareketli()) { setTimeout(resimAc, 120); return; }
    const k = kuyruk.shift(); if (k == null) { acan = false; return; }
    if (!adres.has(k)) {
      let a = svgAdresi(k);
      // WebP, PNG'den dört kat çabuk paketlenir (WebP yazamayan tarayıcı kendiliğinden PNG verir)
      try { const im = new Image(); im.src = a; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 144; c.getContext('2d').drawImage(im, 0, 0, 144, 144); const b = await new Promise((ok) => { c.toBlob(ok, 'image/webp', 0.92); }); if (b) a = URL.createObjectURL(b); } catch { /* çevrilemezse çizimin kendisi kullanılır */ }
      adres.set(k, a);
    }
    for (const img of bekleyen.get(k) || []) { img.onload = () => img.classList.add('geldi'); img.src = adres.get(k); }
    bekleyen.delete(k);
    if (performance.now() - bas > 10) { bosta(resimAc, 120); return; } // hızlı telefonda bir boşlukta birkaç resim, yavaşta birer birer
  }
}
const sirala = (k, basa) => { if (adres.has(k)) return; const i = kuyruk.indexOf(k); if (i >= 0) { if (!basa) return; kuyruk.splice(i, 1); } if (basa) kuyruk.splice(basa === true ? 0 : basa, 0, k); else kuyruk.push(k); if (!acan) { acan = true; bosta(resimAc, 80); } };
function resimIste(img, k) { if (adres.has(k)) { img.className = 'geldi hemen'; img.src = adres.get(k); return; } if (!bekleyen.has(k)) bekleyen.set(k, []); bekleyen.get(k).push(img); sirala(k, true); }
// Dokunulan nokta hangi ilde: haritanın parçaları dokunma dinlemez, yalnız dokununca bakılır
let tuval = null; const yollar = new Map();
export function ilBul(x, y) {
  tuval ??= document.createElement('canvas').getContext('2d');
  for (const i of iller) { if (Math.abs(i.ax - x) > i.en * 2 || Math.abs(i.ay - y) > i.en * 3) continue; if (!yollar.has(i.plaka)) yollar.set(i.plaka, new Path2D(i.d)); if (tuval.isPointInPath(yollar.get(i.plaka), x, y)) return i.plaka; }
  return null;
}
const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
const YERIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.500"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/></svg>';

/**
 * @param {HTMLElement} kutu haritanın kabı (boyu css'te)
 * @param {{ durum: () => { yol: object, km: number, sonraki: object|null, gecilen: Set<number>, etiket: string }, onResim: (k: number|string, kutu: {left:number,top:number,width:number,height:number}|null) => void, onBasla?: (k: string) => void }} o
 * onBasla: parmak resme değince (resmin büyüğü önceden hazırlansın)
 */
export function gezintiKur(kutu, { durum, onResim, onBasla }) {
  kutu.classList.add('tt-gezinti');
  kutu.innerHTML = `<div class="tt-g-alan" tabindex="0" role="group" data-alan><div class="tt-g-dunya"></div>${'<div class="tt-g-zemin"><svg class="tt-h" aria-hidden="true"><g></g><g></g></svg><svg class="tt-h tt-g-ad" aria-hidden="true"></svg></div>'.repeat(2)}<div class="tt-g-pinler" data-pinler></div></div>
    <div class="tt-g-dugmeler"><button type="button" data-yerim aria-label="Bulunduğun yere dön" disabled>${YERIM}</button><span><button type="button" data-yakin aria-label="Yakınlaştır">${ikon('arti')}</button><button type="button" data-uzak aria-label="Uzaklaştır">${ikon('eksi')}</button></span></div>`;
  const alan = kutu.querySelector('[data-alan]'), dunya = kutu.querySelector('.tt-g-dunya'), pinler = kutu.querySelector('[data-pinler]'), yerim = kutu.querySelector('[data-yerim]'), yakin = kutu.querySelector('[data-yakin]'), uzak = kutu.querySelector('[data-uzak]');
  const zemin = [...kutu.querySelectorAll('.tt-g-zemin')].map((el) => ({ el, kara: el.firstChild.firstChild, ust: el.firstChild.lastChild, ad: el.lastChild, v: null })); // v: çizildiği görünüm
  let on = null, gecilenler = '', pv = null, soluyor = 0, adGizli = false, kirli = false, evi = null, cizNo = 0, kurulan = 0, pinYolu = '';
  let yazi = 1, W = 0, H = 0, v = null, d = null, kare = 0, bekci = 0, anim = 0, bitti = false;
  hareketli = () => !bitti && (!!anim || !!yuruyen || parmak.size > 0);
  const pin = new Map(), sen = { el: Object.assign(document.createElement('i'), { className: 'tt-g-sen', innerHTML: `<svg class="tt-h" viewBox="-24 -24 48 48" aria-hidden="true"><g class="tt-sen">${SEN}</g></svg>` }) }; pinler.append(sen.el);
  // Gezgin (js/turkiyeGezgin.js): dururken sakince bekler, yeni gidilen yolu yürüyerek alır. Yürürken yol onun arkasından küçük bir tuvale boyanır
  let gezgin = null, gezginCins = '', yuruyen = null, bekleyis = 0, izYaz = null, izKutu = null, tutulan = null; // tutulan: yürüyüş başlayana kadar haritada gösterilen eski km. izKutu: yürünen yolun üstüne resim konmaz (varınca resimler yer değiştirmesin)
  const gosterilenKm = () => (yuruyen?.km0 ?? tutulan ?? d.km);
  function gezginAyarla() {
    if (!d.gezgin || d.gezgin === gezginCins) return; gezginCins = d.gezgin; const g = gezginKur(d.gezgin, { sakin: azHareket() });
    g.hazir.then(() => { if (bitti || gezginCins !== d.gezgin) return; gezgin = g; sen.el.replaceChildren(g.el); sen.el.classList.add('kisi'); beklet(); }).catch(() => { gezginCins = ''; }); // resim gelmezse eski işaret kalır
  }
  function beklet() { // birkaç nefeslik bekleme; sonra durur ki ekran boşuna çalışmasın
    cancelAnimationFrame(bekleyis); if (!gezgin || azHareket()) return; const t0 = performance.now();
    const f = (t) => { if (bitti || yuruyen) return; const son = t - t0 > 3600 * 4; gezgin.bekle(son ? t0 : t, t0); if (!son) bekleyis = requestAnimationFrame(f); }; bekleyis = requestAnimationFrame(f);
  }
  const senYaz = () => { sen.el.style.transform = `translate3d(${((sen.q.x - pv.x) / pv.u + W / 2).toFixed(2)}px,${((sen.q.y - pv.y) / pv.u + H / 2).toFixed(2)}px,0)`; };
  // Baştaki görünüm: yakınlık yolun boyuna göre, ortada bulunulan yer (alt kenar yumuşakça bittiği için biraz yukarıda)
  const yolYeri = () => { const u = yolPenceresi(d.yol, W, H)[2] / W, [x, y] = kmYeri(d.yol, d.km); return { x, y: y + 14 * u, u }; };
  const uEnUzak = () => Math.max((HARITA.w + 120) / W, (HARITA.h + 60) / H, yolYeri().u); // bütün Türkiye
  // Ülke ekrandan taşmasın: yakınken kıyıların biraz dışına çıkılır, bütün Türkiye görününce harita ortada durur
  const sinirda = (q) => {
    const son = uEnUzak(), u = sinirla(q.u, U_EN_YAKIN, son), k = 1 - u / son, y = yolYeri(), m = sinirla((son - u) / Math.max(1e-6, son - y.u), 0, 1); // m: yolun görünümü (kıyı yolu) her zaman sınırın içinde
    const px = Math.max(0, HARITA.w / 2 + 60 - W * u * (0.5 - 0.44 * k), Math.abs(y.x - HARITA.w / 2) * m), py = Math.max(0, HARITA.h / 2 + 40 - H * u * (0.5 - 0.62 * k), Math.abs(y.y - HARITA.h / 2) * m);
    return { u, x: sinirla(q.x, HARITA.w / 2 - px, HARITA.w / 2 + px), y: sinirla(q.y, HARITA.h / 2 - py, HARITA.h / 2 + py) };
  };
  // Durulan yerde her zaman bir il olsun: denize kaçan görünüm en yakın ilin çevresine çekilir (parmak kalkınca, yumuşakça)
  const duzelt = (z) => {
    const q = sinirda(z); let en = q, m = Infinity;
    for (const i of iller) { const a = Math.max(W * q.u * 0.3, i.en * 0.5), b = Math.max(H * q.u * 0.24, i.en * 0.4), x = sinirla(q.x, i.ax - a, i.ax + a), y = sinirla(q.y, i.ay - b, i.ay + b), t = Math.hypot(x - q.x, y - q.y); if (t < m) { m = t; en = { u: q.u, x, y }; if (!t) break; } }
    return en;
  };
  // Parmak sınırı geçince harita lastik gibi direnir, birden durmaz
  const lastik = (z) => {
    const en = uEnUzak(), u = z.u < U_EN_YAKIN ? U_EN_YAKIN * (z.u / U_EN_YAKIN) ** 0.3 : z.u > en ? en * (z.u / en) ** 0.3 : z.u, q = sinirda({ ...z, u });
    const f = (a, b, boy) => { const e = b - a, l = boy * u * 0.4; return a + (Math.sign(e) * l * Math.abs(e)) / (Math.abs(e) + l * 1.6); };
    return { u, x: f(q.x, z.x, W), y: f(q.y, z.y, H) };
  };

  const ev = () => (evi ??= duzelt(yolYeri())); // açılış görünümü ve "yerine dön"

  // ---------- Çizim
  const cevir = (el, c, u) => { el.style.transform = `translate3d(${((c.x - v.x) / v.u).toFixed(2)}px,${((c.y - v.y) / v.u).toFixed(2)}px,0) scale(${(u / v.u).toFixed(5)})`; };
  const DU = 3.2, ORTA = { x: HARITA.w / 2, y: HARITA.h / 2 };
  function dunyaKur() { // değişmeyen parçalar: yalnız yeni bir ile varılınca
    const a = iller.filter((i) => d.gecilen.has(i.plaka)), k = iller.filter((i) => !d.gecilen.has(i.plaka)), id = a.map((i) => i.plaka).join();
    if (id === gecilenler && dunya.firstChild) return false;
    gecilenler = id; const en = HARITA.w / DU, boy = HARITA.h / DU;
    dunya.style.cssText = `width:${en}px;height:${boy}px;left:${(W - en) / 2}px;top:${(H - boy) / 2}px`;
    dunya.innerHTML = `<svg class="tt-h" viewBox="0 0 ${HARITA.w} ${HARITA.h}" aria-hidden="true"><g stroke-width="1.5">${iller.map((i) => `<path class="yuz${d.gecilen.has(i.plaka) ? ' gecti' : ''} b-${i.b}" d="${i.d}"/>`).join('')}</g></svg>`;
    for (const z of zemin) { z.kara.innerHTML = zeminIc(k, a, 3, KAL); z.v = null; z.el.style.opacity = 0; }
    return true;
  }
  const adlariGoster = (e) => { if (adGizli === !e) return; adGizli = !e; if (on) on.ad.style.opacity = e ? 1 : 0; pinler.classList.toggle('seyrek', !e && v.u > on.v.u * 1.35); };
  function ciz({ hemen = false } = {}) {
    clearTimeout(bekci); bekci = 0;
    if ((soluyor || kurulan) && !hemen) { bekci = setTimeout(ciz, 90); return; }
    const no = ++cizNo; kurulan = 0;
    if (dunyaKur()) on = null;
    kirli = false;
    const en = W * (1 + 2 * PAY), boy = H * (1 + 2 * PAY), l = [], u = v.u, bas = !on || hemen, z = zemin.find((q) => q !== on);
    const gorunen = [v.x - (W * u) / 2, v.y - (H * u) / 2, W * u, H * u], vb = [v.x - (en * u) / 2, v.y - (boy * u) / 2, en * u, boy * u];
    const { ust, adlar } = haritaSvg({ bolum: true, pencere: vb, en, gecilen: d.gecilen, yol: d.yol, km: gosterilenKm(), sonraki: d.sonraki?.k, gorunen, yerlesim: l, yazi, sen: gezginCins ? [-27, -92, 54, 104] : undefined, engel: [...(izKutu?.yol === d.yol.id && Math.abs(izKutu.u - u) < 0.3 ? izKutu.l : []), [gorunen[0] + gorunen[2] - 60 * u, gorunen[1] + gorunen[3] - 168 * u, 60 * u, 168 * u]] });
    z.v = { ...v }; const st = z.el.style;
    st.transition = 'none'; st.opacity = bas ? 1 : 0; st.zIndex = 2; st.width = `${en}px`; st.height = `${boy}px`; st.left = `${(W - en) / 2}px`; st.top = `${(H - boy) / 2}px`;
    for (const e of z.el.children) e.setAttribute('viewBox', vb.map((x) => x.toFixed(1)).join(' '));
    zeminAyarla(z.kara, u, KAL); z.ust.innerHTML = ust;
    if (bas) { yerlestir(z, adlar, l, true); return; }
    // İş iki kareye bölünür; bu arada yeniden yakınlaşıldıysa bu çizim bırakılır
    kurulan = no; requestAnimationFrame(() => requestAnimationFrame(() => { if (bitti || kurulan !== no) return; kurulan = 0; if (anim || Math.abs(v.u - u) > 1e-6) { kirli = true; clearTimeout(bekci); bekci = setTimeout(durunca, 170); return; } yerlestir(z, adlar, l, false); }));
  }
  function yerlestir(z, adlar, l, bas) {
    const st = z.el.style; z.ad.innerHTML = adlar; z.ad.style.opacity = 1;
    const eski = on; on = z; adGizli = false; pinler.classList.remove('seyrek');
    for (const q of zemin) q.el.classList.toggle('on', q === on);
    pinleriKur(l, bas); pv = null; uygula();
    clearTimeout(soluyor); soluyor = 0;
    if (!eski) return;
    eski.el.style.zIndex = 1;
    if (bas) { eski.el.style.transition = 'none'; eski.el.style.opacity = 0; return; }
    // Yeni zemin eskinin üstüne gelir; ikisi birlikte kaydığı için parmak beklemez
    soluyor = setTimeout(() => { soluyor = 0; if (!bitti) { eski.el.style.transition = 'none'; eski.el.style.opacity = 0; } }, SOL + 60);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!bitti && on === z) { st.transition = `opacity ${SOL}ms linear`; st.opacity = 1; } }));
  }
  // Resimler: aynı durağın düğmesi durur, yeri değişince yumuşakça kayar; yeni gelen belirir, giden söner
  function pinleriKur(l, bas) {
    // Klavye sırası: yolun durakları sırasıyla, sonra ötekiler. Duranlar yerinden oynatılmaz, yeni gelen aralarına girer
    if (pinYolu !== d.yol.id) { pinYolu = d.yol.id; for (const p of pin.values()) p.el.remove(); pin.clear(); }
    const yolda = d.yol.d.map(String), siradaki = (id) => { const i = yolda.indexOf(id); if (i < 0) return null; const g = [...pinler.querySelectorAll('.tt-pin')]; return g.find((e) => { const j = yolda.indexOf(e.dataset.durak); return j < 0 || j > i; }) || null; };
    const kalan = new Set([...pin.values()].filter((p) => p.q).map((p) => p.id));
    // Ekranın epey dışındaki iller düğme olmaz: harita durunca yanaşanlar eklenir (az öğe, daha akıcı kayış)
    l = l.filter((q) => !q.diger || (Math.abs(q.x - v.x) < W * v.u * 0.8 && Math.abs(q.y - v.y) < H * v.u * 0.8));
    const yeniResim = [], gorunur = (q) => Math.abs(q.x - v.x) < W * v.u * 0.55 && Math.abs(q.y - v.y) < H * v.u * 0.55;
    for (const q of l) {
      const id = String(q.k); kalan.delete(id);
      let p = pin.get(id); const yeni = !p?.q;
      if (!p) {
        const el = document.createElement('button'); el.type = 'button'; el.dataset.durak = id;
        el.innerHTML = `${q.diger ? '' : '<i class="bag"></i>'}<i class="ic"><span><img alt="" decoding="async" draggable="false"></span><em></em></i>`;
        p = { el, id }; pin.set(id, p); yeniResim.push(q);
      }
      p.q = q; if (p.el.parentNode !== pinler) pinler.insertBefore(p.el, siradaki(id));
      const ad = `tt-pin${q.gecti ? ' gecti' : ''}${q.diger ? ' diger' : ''}${q.kucuk ? ' kucuk' : ''}${q.ustte ? ' ustte' : ''}`; if (p.el.className !== ad) p.el.className = ad;
      const im = [q.ad, q.gecti, q.r.toFixed(1), q.dx.toFixed(1), q.dy.toFixed(1)].join();
      if (p.im !== im) {
        if (q.gecti && !p.el.querySelector('b')) p.el.lastChild.insertAdjacentHTML('beforeend', `<b>${ikon('tamam')}</b>`);
        if (!yeni && !bas && p.r && p.r !== q.r && !azHareket() && gorunur(q)) p.el.lastChild.firstChild.animate([{ transform: `scale(${(p.r / q.r).toFixed(3)})` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, .85, .25, 1)' }); // yakınlaşınca resim büyür, birden değişmez
        p.im = im; p.r = q.r; const em = p.el.querySelector('em'); em.textContent = q.ad; em.dataset.ad = q.ad; p.el.setAttribute('aria-label', `${q.ad}, ${q.gecti ? 'geldin' : 'henüz gelmedin'}, resmi aç`);
        const s = p.el.style;
        s.setProperty('--r', `${q.r.toFixed(1)}px`); s.setProperty('--yer', `translate(${q.dx.toFixed(1)}px,${q.dy.toFixed(1)}px)`); s.setProperty('--bag', `rotate(${Math.atan2(q.dy, q.dx).toFixed(3)}rad) scaleX(${Math.hypot(q.dx, q.dy).toFixed(1)})`);
      }
      if (yeni && !bas && !azHareket() && gorunur(q)) p.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SOL, easing: 'ease-out' });
    }
    // Önce yolun resimleri, sonra ekranın ortasına yakın olanlar hazırlanır (son istenen öne geçer)
    const uz = (q) => (q.diger ? 1e6 : 0) + Math.hypot(q.x - v.x, q.y - v.y);
    for (const q of yeniResim.sort((a, b) => uz(b) - uz(a))) resimIste(pin.get(String(q.k)).el.querySelector('img'), q.k);
    for (const id of kalan) { const p = pin.get(id); pinYaz(p); p.q0 = p.q; p.q = null; p.im = ''; if (bas || azHareket() || !gorunur(p.q0 || {})) p.el.remove(); else p.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SOL * 0.7, fill: 'forwards' }).finished.then((a) => { a.cancel(); if (!p.q) p.el.remove(); }).catch(() => {}); }
    if (!yuruyen?.t0) { const [x, y] = kmYeri(d.yol, gosterilenKm()); sen.q = { x, y }; }
  }
  const pinYaz = (p) => { p.el.style.transform = `translate3d(${((p.q.x - v.x) / v.u + W / 2).toFixed(2)}px,${((p.q.y - v.y) / v.u + H / 2).toFixed(2)}px,0)`; };
  function uygula() {
    kare = 0;
    if (bitti || !on) return;
    cevir(dunya, ORTA, DU); for (const z of zemin) if (z.v && (z === on || soluyor)) cevir(z.el, z.v, z.v.u);
    // Yalnız kayarken resimler tek parça taşınır; yakınlık değişirken boyları sabit kalsın diye tek tek
    if (!pv || Math.abs(pv.u - v.u) > 1e-9) { pv = { ...v }; pinler.style.transform = ''; for (const p of pin.values()) if (p.q) pinYaz(p); senYaz(); izYaz?.(); }
    else pinler.style.transform = `translate3d(${((pv.x - v.x) / v.u).toFixed(2)}px,${((pv.y - v.y) / v.u).toFixed(2)}px,0)`;
    if (Math.abs(Math.log(v.u / on.v.u)) > 0.1) adlariGoster(false);
    const e = ev(), uzakta = Math.hypot(e.x - v.x, e.y - v.y) / v.u > 26 || Math.abs(Math.log(e.u / v.u)) > 0.12;
    if (yerim.disabled === uzakta) yerim.disabled = !uzakta;
    const a = v.u <= U_EN_YAKIN * 1.01, b = v.u >= uEnUzak() * 0.99; if (yakin.disabled !== a) yakin.disabled = a; if (uzak.disabled !== b) uzak.disabled = b;
  }
  const ayni = () => on && !kirli && on.v.x === v.x && on.v.y === v.y && on.v.u === v.u;
  // Hareket durunca (parmak basılı beklerken de) ayrıntı gelir
  const durunca = () => { if (bitti || anim || yuruyen?.takip) return; if (ayni()) adlariGoster(true); else ciz(); };
  function git(q) { v = q; if (!kare) kare = requestAnimationFrame(uygula); clearTimeout(bekci); bekci = setTimeout(durunca, 170); }
  const dur = () => { cancelAnimationFrame(anim); anim = 0; };
  // Tek canlandırma: her karede v'yi yazar, bitince ayrıntı gelir
  let varis = null; // süren geçişin sonu: artıya art arda basınca oradan devam eder
  const simdi = () => (anim && varis) || v;
  function oynat(f) { dur(); varis = null; const t0 = performance.now(), adim = (t) => { const [q, son] = f(Math.max(0, t - t0)); anim = son ? 0 : requestAnimationFrame(adim); v = q; uygula(); if (son) { bekci = setTimeout(durunca, 0); } }; clearTimeout(bekci); anim = requestAnimationFrame(adim); }
  function uc(hedef, sure = 420) { // yumuşak geçiş; hareket azaltıldıysa doğrudan
    const a = { ...v }, b = duzelt(hedef);
    if (azHareket()) { dur(); v = b; ciz({ hemen: true }); return; }
    oynat((t) => { const k = Math.min(1, t / sure), e = 1 - (1 - k) ** 3, u = a.u * (b.u / a.u) ** e, m = Math.abs(b.u - a.u) < 1e-6 ? e : (u - a.u) / (b.u - a.u); return [k < 1 ? { u, x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m } : b, k >= 1]; }); varis = b;
  }
  /** Son görülen yerden (kmBas) bugünkü yere yürüyüş. Harita gezgini izler; parmak değince izlemeyi bırakır, gezgin yoluna devam eder */
  async function yuru(kmBas) {
    try { return await yolaKoyul(kmBas); } finally { if (tutulan != null) { tutulan = null; if (!yuruyen && !bitti) { kirli = true; if (!anim && !parmak.size) ciz(); } } }
  }
  async function yolaKoyul(kmBas) {
    if (!d?.gezgin || azHareket() || yuruyen || d.km - kmBas < 0.5) return false;
    try { await gezginHazirla(d.gezgin); if (!gezgin) { gezginAyarla(); await new Promise((r) => setTimeout(r, 60)); } await gezgin.yurumeyeHazir(); } catch { return false; }
    if (bitti || parmak.size) return false;
    const N = 160, km = (o) => kmBas + (d.km - kmBas) * o, l = Array.from({ length: N + 1 }, (_, i) => kmYeri(d.yol, km(i / N)));
    const xs = l.map((q) => q[0]), ys = l.map((q) => q[1]), kutuEn = Math.max(...xs) - Math.min(...xs), kutuBoy = Math.max(...ys) - Math.min(...ys);
    const u = sinirla(Math.max(kutuEn / (W - 150), kutuBoy / (H - 210)), U_EN_YAKIN, yolYeri().u), plan = yuruyus(l.map(([x, y]) => [x / u, y / u]));
    const orta0 = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 - 26 * u }, kam = (x, y) => ({ u, x: orta0.x + (x - orta0.x) * 0.55, y: orta0.y + (y - 26 * u - orta0.y) * 0.55 });
    const bas = [plan.basi[0] * u, plan.basi[1] * u];
    izKutu = { yol: d.yol.id, u, l: l.filter((_, i) => i % 8 === 0 && i / N >= plan.bas).map(([x, y]) => [x - 20 * u, y - 88 * u, 40 * u, 96 * u]) }; yuruyen = { km0: km(plan.bas), takip: true, t0: 0 };
    sen.q = { x: bas[0], y: bas[1] }; cancelAnimationFrame(bekleyis);
    // Önce harita yürüyüşün yerine süzülür ve ayrıntısı çizilir, sonra gezgin yola çıkar
    const a = { ...v }, b = kam(...bas), t1 = performance.now(), gel = Math.hypot(a.x - b.x, a.y - b.y) / u + Math.abs(Math.log(a.u / u)) * 200 > 6 ? 620 : 0;
    await new Promise((ok) => { const f = (t) => { if (bitti) return ok(); const k = gel ? Math.min(1, (t - t1) / gel) : 1, e = k * k * (3 - 2 * k), uu = a.u * (b.u / a.u) ** e, m = Math.abs(b.u - a.u) < 1e-6 ? e : (uu - a.u) / (b.u - a.u); v = { u: uu, x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m }; uygula(); gezgin.bekle(t, t1); if (k < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
    if (bitti) return false;
    ciz(); await new Promise((ok) => { const t = performance.now(), f = (q) => { gezgin.bekle(q, t1); if (bitti || q - t > 1500 || (on?.v.u === v.u && on.v.x === v.x && !kurulan && !soluyor)) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    if (bitti) return false;
    const PAYI = 14, x0 = Math.min(...xs) / u - PAYI, y0 = Math.min(...ys) / u - PAYI, c = document.createElement('canvas'), kat = Math.min(2, devicePixelRatio || 1), cw = kutuEn / u + 2 * PAYI, cb = kutuBoy / u + 2 * PAYI;
    c.className = 'tt-g-iz'; c.width = Math.ceil(cw * kat); c.height = Math.ceil(cb * kat); c.style.cssText = `width:${cw}px;height:${cb}px`; const ct = c.getContext('2d'); ct.scale(kat, kat); ct.translate(-x0, -y0); ct.lineCap = ct.lineJoin = 'round';
    const yer0 = () => { c.style.transform = `translate3d(${(x0 - pv.x / u + W / 2).toFixed(2)}px,${(y0 - pv.y / u + H / 2).toFixed(2)}px,0) scale(${(u / pv.u).toFixed(4)})`; }; yer0(); pinler.prepend(c);
    let son = [plan.basi], kamera = { ...b }, onceki = 0; const boya = (renk, kal, q) => { ct.strokeStyle = renk; ct.lineWidth = kal; ct.beginPath(); q.forEach(([x, y], i) => (i ? ct.lineTo(x, y) : ct.moveTo(x, y))); ct.stroke(); };
    izYaz = yer0; const t0 = performance.now() + 260; yuruyen.t0 = t0;
    await new Promise((ok) => {
      const f = (t) => {
        if (bitti || !yuruyen) return ok(); const q = plan.an(t - t0); sen.q = { x: q.x * u, y: q.y * u };
        if (t < t0) gezgin.bekle(t, t1); else gezgin.yurut(q, t);
        const p = son.at(-1); if (Math.hypot(q.x - p[0], q.y - p[1]) > 0.7 || q.bitti) { son.push([q.x, q.y]); if (son.length > 9) son.shift(); boya('#0F7A48', 9, son.slice(-3)); boya('#fff', 5, son); }
        const e = 1 - Math.exp(-Math.min(60, onceki ? t - onceki : 0) / 320), h = kam(sen.q.x, sen.q.y); onceki = t; kamera = { u, x: kamera.x + (h.x - kamera.x) * e, y: kamera.y + (h.y - kamera.y) * e };
        if (yuruyen.takip) { v = kamera; uygula(); } senYaz(); // parmak haritayı aldıysa yalnız gezgin ilerler
        if (q.bitti) ok(); else requestAnimationFrame(f);
      }; requestAnimationFrame(f);
    });
    if (bitti || !yuruyen) return false;
    const t2 = performance.now(); await new Promise((ok) => { const f = (t) => { if (bitti) return ok(); if (gezgin.selamla(t, t2)) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
    if (bitti) return false;
    yuruyen = null; tutulan = null; kirli = true; if (!parmak.size && !anim) ciz(); setTimeout(() => { c.remove(); izYaz = null; }, SOL + 500); beklet(); return true;
  }
  // Süzülme: varılacak yer baştan bellidir (sınırın içinde), harita oraya yavaşlayarak gider ve bir saniyeden önce tam orada durur;
  // sonda sıçrama olmaz, yeni yerin adları ve resimleri beklemeden gelir
  function suzul(hx, hy) {
    const a = { ...v }, b = duzelt({ u: a.u, x: a.x - hx * SUZUL * a.u, y: a.y - hy * SUZUL * a.u }), yol = Math.hypot(b.x - a.x, b.y - a.y) / a.u;
    if (Math.abs(b.u - a.u) > 1e-6 || yol < 1) { uc(b, 280); return; }
    const sure = Math.min(930, 440 + yol * 1.6), kuvvet = sure / SUZUL; // ilk hız parmağın hızıdır; kısa savurma daha çabuk biter
    oynat((t) => { const son = t >= sure, k = son ? 0 : (1 - t / sure) ** kuvvet; return [son ? b : { u: b.u, x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k }, son]; });
  }
  // Ekrandaki (sx, sy) noktasının altındaki yer yerinde kalsın
  const yakinlas = (q, u, sx = W / 2, sy = H / 2, ex = sx, ey = sy, esnek = 1) => { const uu = sinirla(u, U_EN_YAKIN / esnek, uEnUzak() * esnek), mx = q.x + (sx - W / 2) * q.u, my = q.y + (sy - H / 2) * q.u; return { u: uu, x: mx - (ex - W / 2) * uu, y: my - (ey - H / 2) * uu }; };

  // ---------- Parmak
  const parmak = new Map();
  let isit = 0, bas = null, ham = null, alanYeri = null, surukle = false, iz = [], yut = false, sonDokunus = 0, dokunus = 0;
  const yer = (e) => { const r = parmak.size && alanYeri ? alanYeri : (alanYeri = alan.getBoundingClientRect()); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const orta = () => { const l = [...parmak.values()]; return l.length > 1 ? { x: (l[0].x + l[1].x) / 2, y: (l[0].y + l[1].y) / 2, m: Math.max(24, Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y)) } : { ...l[0], m: 0 }; };
  const yenidenBas = () => { bas = { ...orta(), v: { ...(ham || v) } }; iz = []; };
  alan.addEventListener('contextmenu', (e) => e.preventDefault());
  alan.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button) return;
    if (parmak.size >= 2) return;
    const o = e.target.closest('[data-durak]'); clearTimeout(isit); if (o && !parmak.size) isit = setTimeout(() => { if (!surukle && !bitti) onBasla?.(o.dataset.durak); }, 50); // sürükleme başlamadıysa büyük resim hazırlanır
    if (yuruyen) yuruyen.takip = false;
    const oynuyordu = !!anim; dur(); if (!parmak.size) ham = null; parmak.set(e.pointerId, yer(e));
    if (parmak.size === 1) { surukle = oynuyordu; yut = oynuyordu; }
    else { surukle = true; for (const id of parmak.keys()) try { alan.setPointerCapture(id); } catch { /* parmak kalkmış */ } }
    yenidenBas();
  });
  alan.addEventListener('pointermove', (e) => {
    if (!parmak.has(e.pointerId)) return;
    parmak.set(e.pointerId, yer(e)); const o = orta();
    if (!surukle) { if (Math.hypot(o.x - bas.x, o.y - bas.y) < ESIK) return; surukle = true; bas.x = o.x; bas.y = o.y; try { alan.setPointerCapture(e.pointerId); } catch { /* parmak kalkmış */ } }
    yut = true; if (e.pointerType === 'mouse') alan.classList.add('suruluyor'); // imleç devralınır: dokunmada sınıf değişmez, biçimler yeniden hesaplanmaz
    ham = yakinlas(bas.v, o.m && bas.m ? (bas.v.u * bas.m) / o.m : bas.v.u, bas.x, bas.y, o.x, o.y, 2.5); git(lastik(ham));
    iz.push({ t: e.timeStamp, x: o.x, y: o.y }); if (iz.length > 8) iz.shift();
  });
  const birak = (e) => {
    if (!parmak.delete(e.pointerId)) return;
    if (parmak.size) { yenidenBas(); return; }
    alan.classList.remove('suruluyor');
    if (!surukle) return;
    setTimeout(() => { if (!parmak.size) yut = false; }, 80); // yalnız bu kaydırmanın ardından gelen dokunuş yutulur
    const l = iz.filter((q) => e.timeStamp - q.t < 90), a = l[0], b = l.at(-1);
    let hx = 0, hy = 0; if (a && b && b.t - a.t > 12) { hx = (b.x - a.x) / (b.t - a.t); hy = (b.y - a.y) / (b.t - a.t); }
    if (Math.hypot(hx, hy) >= 0.12 && !azHareket()) { suzul(hx, hy); return; }
    const c = duzelt(v); if (Math.hypot(c.x - v.x, c.y - v.y) / v.u > 0.5 || Math.abs(c.u - v.u) > 1e-4) uc(c, 300); else ciz();
  };
  alan.addEventListener('pointerup', birak); alan.addEventListener('pointercancel', birak);
  // Dokunma: resim hemen açılır; ilin üstüne dokununca çift dokunuş (yakınlaşma) beklenir
  alan.addEventListener('click', (e) => {
    if (yut) { yut = false; e.preventDefault(); e.stopPropagation(); return; }
    const p = e.target.closest('[data-durak]');
    if (p) { titret(6); onResim(p.dataset.durak, p.querySelector('span').getBoundingClientRect()); return; }
    if (!e.detail) return;
    const q = yer(e), t = performance.now();
    if (t - sonDokunus < CIFT + 40) { clearTimeout(dokunus); sonDokunus = 0; uc(yakinlas(v, v.u / 1.9, q.x, q.y), 300); return; }
    sonDokunus = t; const il = ilBul(v.x + (q.x - W / 2) * v.u, v.y + (q.y - H / 2) * v.u);
    if (il) dokunus = setTimeout(() => { if (!bitti) onResim(il, { left: e.clientX - 18, top: e.clientY - 18, width: 36, height: 36 }); }, CIFT);
  });
  alan.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); dur(); const q = yer(e); git(duzelt(yakinlas(v, v.u * Math.exp(sinirla(e.deltaY, -60, 60) * 0.009), q.x, q.y))); }, { passive: false });
  alan.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (k) { e.preventDefault(); uc({ u: v.u, x: v.x + k[0] * W * 0.3 * v.u, y: v.y + k[1] * H * 0.3 * v.u }, 220); }
    else if (e.key === '+' || e.key === '=') uc(yakinlas(v, v.u / 1.6), 240); else if (e.key === '-') uc(yakinlas(v, v.u * 1.6), 240); else if (e.key === '0') uc(ev());
  });
  // Klavyeyle ekran dışındaki resme gelince harita oraya kayar
  pinler.addEventListener('focusin', (e) => { const p = pin.get(e.target.closest('[data-durak]')?.dataset.durak); if (!p || parmak.size || !e.target.matches(':focus-visible')) return; const x = (p.q.x - v.x) / v.u + W / 2 + p.q.dx, y = (p.q.y - v.y) / v.u + H / 2 + p.q.dy; if (x < 24 || y < 24 || x > W - 24 || y > H - 60) uc({ u: v.u, x: p.q.x, y: p.q.y }, 260); });
  kutu.addEventListener('click', (e) => {
    if (e.target.closest('[data-yerim]')) { titret(6); uc(ev()); alan.focus({ preventScroll: true }); }
    else if (e.target.closest('[data-yakin]')) uc(yakinlas(simdi(), simdi().u / 1.7), 320); else if (e.target.closest('[data-uzak]')) uc(yakinlas(simdi(), simdi().u * 1.7), 320);
  });

  function olc() { yazi = sinirla(parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1, 1, 1.5); const r = alan.getBoundingClientRect(); if (!r.width || !r.height) return false; const degisti = Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1; W = r.width; H = r.height; return degisti; }
  /** Yeni adım, yeni yol ya da yeni boy: yol değiştiyse baştaki görünüme döner, yoksa bakılan yer korunur */
  function guncelle(eskiKm = null) {
    if (eskiKm != null) tutulan = eskiKm; // ardından yuru(eskiKm) çağrılacak
    const once = d?.yol.id, basta = !v || yerim.disabled; d = durum(); gezginAyarla(); evi = null; kirli = true; alan.setAttribute('aria-label', `${d.etiket} Oklarla gez, artı ve eksiyle yakınlaş.`);
    olc(); if (!W) return;
    if (on && once === d.yol.id && (parmak.size || anim)) { bekci ||= setTimeout(durunca, 400); return; } // hareket sürerken harita elden alınmaz, durunca yenilenir
    dur(); if (basta || once !== d.yol.id) v = ev(); v = duzelt(v); ciz({ hemen: !on || once !== d.yol.id });
  }
  const goz = new ResizeObserver(() => { if (olc() && d) { evi = null; v = !v || yerim.disabled ? ev() : v; v = duzelt(v); gecilenler = '-'; ciz({ hemen: true }); } });
  goz.observe(alan); guncelle(); for (const i of iller) sirala(i.plaka, false);
  return { guncelle, yuru, yerineDon: () => uc(ev()), gorunum: () => ({ ...v, W, H }), resimKutusu: (k) => { const p = pin.get(String(k)); return p?.q ? p.el.querySelector('span').getBoundingClientRect() : null; }, kapat: () => { bitti = true; goz.disconnect(); dur(); cancelAnimationFrame(kare); clearTimeout(bekci); clearTimeout(dokunus); clearTimeout(soluyor); } };
}
