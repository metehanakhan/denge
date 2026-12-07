// Mebra topu (docs/tasarim/MEBRA.md §Top): ekranda TEK bir sabit top; konumu translate(x, y) scale(s) ile değişir
// (köşe, açılış turu, gezinti, sohbette karşılama ve başlık). Ölçüler, eğriler ve süreler prototipten
// (.claude/taslak/kiloa-top/top.html). app.js açılışta yükler; sohbet ekranı (mebraEkran.js) tembel gelir.
// Hareket azaltılmışsa top durağandır: tur, süzülme, oyunlar ve göz kırpma yok; uçuşlar anında.
import { store, anahtar } from './store.js';
import { azHareket } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';

export const BOY = 56; // topun çapı (px)
export const SURE = { ipucu: 6500, kirpAlt: 2800, kirpUst: 7000, antikAlt: 2000, antikUst: 5000 };
export const EGRI = {
  yay: 'cubic-bezier(.3,1.6,.5,1)', // köşeye oturma
  buyu: 'cubic-bezier(.2,1.5,.4,1)', // turda ortada büyüme
  ucus: 'cubic-bezier(.6,0,.2,1)', // genel uçuş
  kahraman: 'cubic-bezier(.5,0,.15,1.15)', // sohbette karşılamaya
  perde: 'cubic-bezier(.7,0,.2,1)', // sohbet açılış dairesi
  perdeKapa: 'cubic-bezier(.6,0,.3,1)',
};
const IPUCU_GUN = 3, IPUCU_ARA_DK = 60;

let top = null, kap, ic, oyun, gozler, golge, dugme, ipucu;
let konum = { x: 0, y: 0, s: 1 };
// durum: 'gizli' | 'tur' | 'kose' | 'gezinti' | 'kahraman' | 'baslik' | 'ucus'
export const T = { durum: 'gizli', mesgul: false, bakisKilit: false, sohbet: false, gorunur: false, turBitti: false };
const azalt = () => azHareket();
const sure = (ms) => (azalt() ? 1 : ms);
export const bekle = (ms) => new Promise((r) => setTimeout(r, sure(ms)));
const rast = (a, b) => a + Math.random() * (b - a);

// Köşe: sağ altta, alt menünün 14 px üstünde (geniş ekranda menü yok: sağ alt 24 px)
export function kose() {
  const W = document.documentElement.clientWidth, H = innerHeight;
  const menu = document.querySelector('.alt-menu');
  const r = menu && getComputedStyle(menu).display !== 'none' ? menu.getBoundingClientRect() : null;
  if (!r || !r.height) return { x: W - BOY - 24, y: H - BOY - 24, s: 1 };
  return { x: Math.min(W - BOY - 18, r.right - BOY - 6), y: r.top - BOY - 14, s: 1 };
}
export const konumu = () => ({ ...konum });
export function yerlestir(x, y, s) { konum = { x, y, s }; if (top) top.style.transform = `translate(${x}px, ${y}px) scale(${s})`; }
// Uçuş: ara duraklı anahtar kareler (o: ara durağın yeri, e: o parçanın eğrisi)
export function git(hedefler, ms, easing = EGRI.ucus) {
  const son = hedefler.at(-1);
  if (azalt()) { yerlestir(son.x, son.y, son.s); return Promise.resolve(); }
  const kf = [{ transform: `translate(${konum.x}px, ${konum.y}px) scale(${konum.s})` }, ...hedefler.map((h) => ({ transform: `translate(${h.x}px, ${h.y}px) scale(${h.s})`, ...(h.o != null ? { offset: h.o } : {}), easing: h.e || easing }))];
  const a = top.animate(kf, { duration: ms, fill: 'forwards' });
  return a.finished.then(() => { yerlestir(son.x, son.y, son.s); a.cancel(); }, () => { yerlestir(son.x, son.y, son.s); });
}
// Topun yüz ifadesi: 'bos' | 'dusunuyor' | 'yaziyor' | 'mutlu'
export function yuz(d) { if (top) top.dataset.durum = d; }
export function bak(gx, gy) { gozler?.style.setProperty('--gx', `${gx}px`); gozler?.style.setProperty('--gy', `${gy}px`); }
export function kirp() {
  if (!gozler || azalt()) return;
  gozler.querySelectorAll('.mb-goz').forEach((g) => g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.5 }, { transform: 'scaleY(1)' }], { duration: 170, easing: 'ease-in-out' }));
}
let suzme = null;
export function suzul() {
  suzme?.cancel();
  if (azalt() || !ic) return;
  suzme = ic.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 3400, iterations: Infinity, easing: 'ease-in-out' });
}
export const suzmeDur = () => suzme?.cancel();
// Basılma: yassılıp toparlanır (sohbet açılırken)
export function bas() {
  if (azalt()) return;
  ic.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14,.86)', offset: 0.35 }, { transform: 'scale(.94,1.06)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
}
export const sohbetKatmani = (acik) => { T.sohbet = acik; top?.classList.toggle('sohbette', acik); dugmeGuncelle(); };

// ---------- Oyunlar (boştayken 2–5 sn'de bir; aynısı art arda gelmez) ----------
function gozDonsun() {
  gozler?.animate([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ translate: `${Math.cos((i * Math.PI) / 4) * 10}% ${Math.sin((i * Math.PI) / 4) * 10}%` })), { duration: 700, iterations: 2 });
}
const ANTIK = {
  don: () => { gozDonsun(); return oyun.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-24deg)', offset: 0.18, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'rotate(372deg)', offset: 0.82 }, { transform: 'rotate(360deg)' }], { duration: 1200 }); },
  zipla: () => {
    golge.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.45)', opacity: 0.35, offset: 0.45 }, { transform: 'scale(1)', opacity: 1, offset: 0.8 }, { transform: 'scale(1)', opacity: 1 }], { duration: 880 });
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.14,.84)', offset: 0.16 }, { transform: 'translateY(-30px) scale(.92,1.1)', offset: 0.46, easing: 'cubic-bezier(.4,0,.7,1)' }, { transform: 'translateY(0) scale(1.12,.86)', offset: 0.78 }, { transform: 'translateY(-4px) scale(.98,1.02)', offset: 0.9 }, { transform: 'none' }], { duration: 880, easing: 'cubic-bezier(.3,.6,.4,1)' });
  },
  takla: () => {
    golge.animate([{ transform: 'scale(1)' }, { transform: 'scale(.4)', opacity: 0.3, offset: 0.5 }, { transform: 'scale(1)' }], { duration: 1100 });
    setTimeout(gozDonsun, 700);
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.12,.86)', offset: 0.12 }, { transform: 'translateY(-38px) rotate(180deg)', offset: 0.5, easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: 'translateY(0) rotate(360deg) scale(1.14,.86)', offset: 0.84 }, { transform: 'rotate(360deg)' }], { duration: 1100, easing: 'cubic-bezier(.2,.6,.4,1)' });
  },
  yuvarlan: () => oyun.animate([{ transform: 'none' }, { transform: 'translateX(-70px) rotate(-260deg)', offset: 0.42, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'translateX(-74px) rotate(-268deg)', offset: 0.5 }, { transform: 'translateX(-70px) rotate(-260deg)', offset: 0.58, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'translateX(4px) rotate(8deg)', offset: 0.92 }, { transform: 'none' }], { duration: 2100 }),
  salla: () => oyun.animate([0, -16, 13, -10, 7, -3, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 950, easing: 'ease-in-out' }),
  bak: async () => {
    const k = T.bakisKilit; T.bakisKilit = true;
    bak(-7, 1); await bekle(520); bak(7, -2); await bekle(520); bak(0, -6); await bekle(300); kirp(); await bekle(300); bak(0, 0);
    T.bakisKilit = k;
  },
  sekiz: () => oyun.animate(Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return { transform: `translate(${Math.sin(t) * 26}px, ${Math.sin(t * 2) * 9}px) rotate(${Math.cos(t) * 14}deg)` }; }), { duration: 2000, easing: 'ease-in-out' }),
  zipzip: () => {
    golge.animate([1, 0.6, 1, 0.7, 1, 0.8, 1].map((s) => ({ transform: `scale(${s})` })), { duration: 1100 });
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(-16px) scale(.95,1.05)', offset: 0.14 }, { transform: 'translateY(0) scale(1.1,.9)', offset: 0.28 }, { transform: 'translateY(-11px)', offset: 0.44 }, { transform: 'translateY(0) scale(1.08,.92)', offset: 0.58 }, { transform: 'translateY(-6px)', offset: 0.72 }, { transform: 'translateY(0) scale(1.04,.96)', offset: 0.86 }, { transform: 'none' }], { duration: 1100 });
  },
  kucul: () => oyun.animate([{ transform: 'none' }, { transform: 'scale(.45) rotate(-60deg)', offset: 0.35, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'scale(1.25) rotate(20deg)', offset: 0.68, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'scale(.95)', offset: 0.84 }, { transform: 'none' }], { duration: 1000 }),
  selam: async () => {
    const once = top.dataset.durum;
    yuz('mutlu');
    await oyun.animate([{ transform: 'none' }, { transform: 'rotate(-18deg) translateY(-6px)', offset: 0.25 }, { transform: 'rotate(14deg) translateY(-8px)', offset: 0.5 }, { transform: 'rotate(-10deg) translateY(-4px)', offset: 0.75 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' }).finished.catch(() => {});
    if (top.dataset.durum === 'mutlu') yuz(once === 'mutlu' ? 'bos' : once);
  },
  gozKirp: () => {
    const g = gozler.querySelectorAll('.mb-goz')[Math.random() < 0.5 ? 0 : 1];
    oyun.animate([{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: 0.3 }, { transform: 'none' }], { duration: 600 });
    return g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.3 }, { transform: 'scaleY(.1)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 600 });
  },
  // Köşeden kalkıp ekranda 1–2 yere uçar, orada oynar ya da etrafa bakar, sonra köşeye döner
  gezin: async () => {
    if (T.durum !== 'kose') return;
    T.durum = 'gezinti'; T.bakisKilit = true; suzmeDur(); ipucuGizle(); dugmeGuncelle();
    const k = kose();
    const duraklar = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < duraklar && !iptal(); i++) {
      const h = { x: rast(20, k.x), y: rast(110, Math.max(120, k.y - 80)), s: rast(0.9, 1.25) };
      bak(Math.sign(h.x - konum.x) * 6, Math.sign(h.y - konum.y) * 4);
      await git([{ x: (konum.x + h.x) / 2 + rast(-60, 60), y: Math.min(konum.y, h.y) - rast(30, 80), s: h.s * 0.9, o: 0.5 }, h], rast(700, 1000));
      if (iptal()) break;
      if (Math.random() < 0.6) await antik(['don', 'salla', 'zipla', 'kucul', 'gozKirp'][Math.floor(Math.random() * 5)]);
      else { bak(-6, 0); await bekle(380); bak(6, 0); await bekle(380); bak(0, 0); }
    }
    bak(3, 4);
    const k2 = kose();
    await git([{ x: k2.x, y: k2.y - 20, s: 0.92, o: 0.8 }, { ...k2, e: EGRI.yay }], 800);
    bak(0, 0); T.bakisKilit = false;
    if (T.durum === 'gezinti') { T.durum = 'kose'; suzul(); dugmeGuncelle(); }
  },
};
export const ANTIKLER = Object.keys(ANTIK);
// Gezinti, sohbet açılırken ya da ekran gizlenince yarıda kesilir
const iptal = () => T.sohbet || document.hidden || !T.gorunur;
export function antik(ad) {
  if (azalt() || !top || !ANTIK[ad]) return Promise.resolve();
  const a = ANTIK[ad]();
  return Promise.resolve(a?.finished || a).catch(() => {});
}
let sonAntik = '';
function rastgeleAntik() {
  const havuz = ANTIKLER.filter((a) => a !== sonAntik && (T.durum === 'kose' || (a !== 'yuvarlan' && a !== 'gezin')));
  const agir = havuz.flatMap((a) => (a === 'gezin' ? [a, a] : [a]));
  sonAntik = agir[Math.floor(Math.random() * agir.length)];
  return sonAntik;
}
const bostaMi = () => top && !T.mesgul && top.dataset.durum === 'bos' && (T.durum === 'kose' || T.durum === 'kahraman') && !document.hidden
  && (T.sohbet || (T.gorunur && !document.body.classList.contains('kilitli') && !top.classList.contains('kayiyor')));
function donguler() {
  const kirpDongu = () => setTimeout(() => { if (bostaMi()) { kirp(); if (Math.random() < 0.3) setTimeout(kirp, 220); } kirpDongu(); }, rast(SURE.kirpAlt, SURE.kirpUst));
  const antikDongu = () => setTimeout(async () => { if (bostaMi() && !azalt()) await antik(rastgeleAntik()); antikDongu(); }, rast(SURE.antikAlt, SURE.antikUst));
  kirpDongu(); antikDongu();
}

// ---------- Gözler dokunuşu ve imleci izler ----------
function izle(e) {
  if (T.bakisKilit || azalt() || !top || T.durum === 'gizli') return;
  const r = top.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const dx = e.clientX - cx, dy = e.clientY - cy, u = Math.hypot(dx, dy) || 1, m = Math.min(1, u / 160) * (r.width * 0.085);
  bak((dx / u) * m, (dy / u) * m);
}

// ---------- İpucu baloncuğu: gerçek veriden cümleler, 6,5 sn'de bir döner; listenin sonunda kaybolur ----------
let ipucuListe = [], ipucuNo = 0, ipucuZaman = 0, ipucuSoru = '';
function ipucuIzinli() {
  const k = store.get().mebra?.ipucu;
  const bugun = anahtar();
  if (store.get().mebra?.ipucuKapali) return false;
  if (!k || k.gun !== bugun) return true;
  return k.n < IPUCU_GUN && Date.now() - (k.son || 0) > IPUCU_ARA_DK * 60000;
}
export async function ipucuGoster() {
  if (!ipucu || T.durum !== 'kose' || T.sohbet || !T.gorunur || document.body.classList.contains('kilitli') || !ipucuIzinli()) return;
  const M = await import('./mebra.js');
  if (T.durum !== 'kose' || T.sohbet) return;
  ipucuListe = M.ipuclari(store.get());
  if (!ipucuListe.length) return;
  const bugun = anahtar();
  store.sessiz((s) => { const k = s.mebra?.ipucu; s.mebra = { ...(s.mebra || {}), ipucu: { gun: bugun, n: (k?.gun === bugun ? k.n : 0) + 1, son: Date.now() } }; });
  // 1.17 kutlama anı: balonda bir kez söylenir (s.mebra.kutlanan), top kutlama hareketi yapar (hareket azaltılmışsa yok)
  const kutlama = ipucuListe.find((x) => x.konu === 'kutlama');
  if (kutlama) { store.sessiz((s) => M.kayitUygula(s, kutlama.kayit)); setTimeout(() => { if (T.durum === 'kose' && !T.sohbet) antik('takla'); }, 500); }
  ipucuNo = 0;
  ipucuYaz();
  ipucuKonum();
  ipucu.hidden = false;
  requestAnimationFrame(() => ipucu.classList.add('gor'));
  clearInterval(ipucuZaman);
  ipucuZaman = setInterval(() => {
    if (T.durum !== 'kose' || T.sohbet) { ipucuGizle(); return; }
    ipucu.classList.remove('gor');
    setTimeout(() => {
      ipucuNo++;
      if (ipucuNo >= ipucuListe.length) { ipucuGizle(); return; }
      ipucuYaz(); ipucuKonum(); ipucu.classList.add('gor');
    }, 400);
  }, SURE.ipucu);
}
function ipucuYaz() { const x = ipucuListe[ipucuNo]; ipucu.textContent = x.metin; ipucuSoru = x.soru; ipucu.setAttribute('aria-label', `${x.metin}. Sormak için dokun`); }
function ipucuKonum() { const k = kose(); ipucu.style.right = `${document.documentElement.clientWidth - k.x + 10}px`; ipucu.style.top = `${k.y + BOY / 2}px`; }
export function ipucuGizle() {
  clearInterval(ipucuZaman);
  if (!ipucu) return;
  ipucu.classList.remove('gor');
  setTimeout(() => { if (!ipucu.classList.contains('gor')) ipucu.hidden = true; }, 300);
}
export const ipucuAcik = () => !!ipucu && !ipucu.hidden && ipucu.classList.contains('gor');

// ---------- Kurulum ----------
const html = `<div class="mb-top-kap"><div class="mb-top-ic"><div class="mb-golge"></div><div class="mb-oyun"><div class="mb-hale"></div><div class="mb-halka"></div><div class="mb-kure"><div class="mb-plazma mb-p1"></div><div class="mb-plazma mb-p2"></div><div class="mb-parlama"></div><div class="mb-gozler"><i class="mb-goz"></i><i class="mb-goz"></i></div></div></div></div></div>`;
function olustur() {
  top = document.createElement('div');
  top.className = 'mb-top';
  top.dataset.durum = 'bos';
  top.setAttribute('aria-hidden', 'true');
  top.innerHTML = html;
  kap = top.firstElementChild; ic = kap.firstElementChild; oyun = ic.querySelector('.mb-oyun'); gozler = top.querySelector('.mb-gozler'); golge = top.querySelector('.mb-golge');
  dugme = document.createElement('button');
  dugme.type = 'button';
  dugme.className = 'mb-top-dugme';
  dugme.setAttribute('aria-label', `${ASISTAN_ADI}: asistanı aç`);
  ipucu = document.createElement('button');
  ipucu.type = 'button';
  ipucu.className = 'mb-ipucu';
  ipucu.hidden = true;
  document.body.append(top, ipucu, dugme);
  dugme.addEventListener('click', () => sohbetiAc());
  dugme.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !T.mesgul && T.durum === 'kose') antik('salla'); });
  ipucu.addEventListener('click', () => { const q = ipucuSoru; ipucuGizle(); sohbetiAc({ soru: q }); });
  addEventListener('pointermove', izle, { passive: true });
  addEventListener('pointerdown', (e) => { if (T.durum === 'tur') turKes = true; izle(e); }, { passive: true });
  let kayZaman = 0;
  addEventListener('scroll', () => {
    if (T.durum === 'tur') turKes = true;
    if (T.sohbet) return;
    top.classList.add('kayiyor'); ipucuGizle();
    clearTimeout(kayZaman); kayZaman = setTimeout(() => top.classList.remove('kayiyor'), 320);
  }, { passive: true });
  addEventListener('resize', () => { if (T.durum === 'kose') { const k = kose(); yerlestir(k.x, k.y, 1); dugmeGuncelle(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) suzmeDur(); else if (T.durum === 'kose' || T.durum === 'kahraman') suzul(); });
  donguler();
}
// Düğme yalnız köşedeyken ve sohbet kapalıyken dokunulur; köşenin üstünde durur
function dugmeGuncelle() {
  if (!dugme) return;
  const k = kose();
  dugme.style.transform = `translate(${k.x}px, ${k.y}px)`;
  dugme.hidden = !(T.gorunur && T.durum === 'kose' && !T.sohbet);
}
export { dugmeGuncelle };

export function sohbetiAc(secenek = {}) {
  if (T.mesgul || T.sohbet) return Promise.resolve();
  ipucuGizle();
  return import('./mebraEkran.js').then((m) => m.mebraAc(secenek));
}

// app.js her çizimde çağırır: kurulum bitmişse görünür. İlk görünüşte (Bugün ekranında) açılış turu.
let turKes = false;
export function mebraTopuKur(gorunur, { rota = '' } = {}) {
  if (!top) olustur();
  const once = T.gorunur;
  T.gorunur = !!gorunur;
  top.classList.toggle('gizli', !gorunur && !T.sohbet);
  if (gorunur && !once && T.durum === 'gizli') {
    if (!T.turBitti && rota === 'bugun' && !azalt()) requestAnimationFrame(() => requestAnimationFrame(acilisTuru));
    else { const k = kose(); yerlestir(k.x, k.y, 1); T.durum = 'kose'; T.turBitti = true; suzul(); setTimeout(ipucuGoster, 600); }
  }
  if (!gorunur && T.durum === 'kose') ipucuGizle();
  dugmeGuncelle();
}

// Açılış turu: top ortada belirir, etrafa bakar, Bugün'deki kartları her açılışta başka bir sırayla ve yayla
// gezer (bazen küçük bir gösteri), sonra köşeye yayla oturur. Dokunma ya da kaydırma turu keser (top köşeye gider).
async function acilisTuru() {
  T.durum = 'tur'; T.mesgul = true; T.bakisKilit = true; turKes = false; dugmeGuncelle();
  const W = document.documentElement.clientWidth, H = innerHeight;
  const kartlar = [...document.querySelectorAll('#icerik .kart')].map((k) => ({ k, r: k.getBoundingClientRect() }))
    .filter(({ r }) => r.height > 40 && r.top > 40 && r.bottom < H - 60).slice(0, 6);
  yerlestir(W / 2 - BOY / 2, H * 0.4, 0); yuz('bos');
  await bekle(250);
  await git([{ x: W / 2 - BOY / 2, y: H * 0.4, s: 1.9, e: EGRI.buyu }], 620);
  if (!turKes) { bak(-6, 0); await bekle(380); bak(6, 0); await bekle(380); bak(0, -5); kirp(); await bekle(300); }
  const sira = kartlar.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4);
  for (const i of sira) {
    if (turKes) break;
    const { k, r } = kartlar[i];
    const h = { x: Math.max(8, Math.min(W - BOY - 8, r.left + r.width * rast(0.2, 0.8) - BOY / 2)), y: r.top + r.height / 2 - BOY / 2 + rast(-12, 12), s: 1 + Math.random() * 0.25 };
    bak(Math.sign(h.x - konum.x) * 5, Math.sign(h.y - konum.y) * 4);
    const ara = { x: (konum.x + h.x) / 2 + rast(-50, 50), y: Math.min(konum.y, h.y) - 30 - Math.random() * 40, s: h.s * 0.92, o: 0.5 };
    await git(Math.random() < 0.5 ? [ara, h] : [h], rast(480, 700));
    k.classList.add('mb-ziyaret'); setTimeout(() => k.classList.remove('mb-ziyaret'), 900);
    if (turKes) break;
    if (Math.random() < 0.35) await antik(['don', 'salla', 'zipla'][Math.floor(Math.random() * 3)]);
    else await bekle(100);
  }
  bak(3, 4);
  const k = kose();
  await git([{ x: k.x, y: k.y - 18, s: 0.9, o: 0.8 }, { ...k, e: EGRI.yay }], turKes ? 520 : 760);
  bak(0, 0); kirp();
  T.bakisKilit = false; T.mesgul = false; T.turBitti = true;
  if (T.durum === 'tur') T.durum = 'kose';
  dugmeGuncelle(); suzul();
  setTimeout(ipucuGoster, sure(250));
}
// Sohbet ekranı için iç parçalar
export const ogeler = () => ({ top, kap, ic, oyun, gozler, golge, dugme, ipucu });
