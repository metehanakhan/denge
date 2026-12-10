// Mebra topu (docs/tasarim/MEBRA.md §Top): ekranda TEK bir sabit top; konumu translate(x, y) scale(s) ile değişir
// (köşe, açılış turu, gezinti, sohbette karşılama ve başlık). Ölçüler, eğriler ve süreler prototipten
// (.claude/taslak/kiloa-top/top.html). app.js açılışta yükler; sohbet ekranı (mebraEkran.js) tembel gelir.
// Hareket azaltılmışsa top durağandır: tur, süzülme, oyunlar ve göz kırpma yok; uçuşlar anında.
import { store, anahtar } from './store.js';
import { azHareket } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';
import { suHedefi } from './calc.js';
import { agirliklar, hareketSec, zamanDilimi, ruhHali, gunDurumu, aralik } from './mebraHareket.js';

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

let top = null, kap, ic, oyun, gozler, golge, hale, dugme, ipucu;
let konum = { x: 0, y: 0, s: 1 };
// durum: 'gizli' | 'tur' | 'kose' | 'gezinti' | 'kahraman' | 'baslik' | 'ucus'
export const T = { durum: 'gizli', mesgul: false, bakisKilit: false, sohbet: false, gorunur: false, turBitti: false };
const azalt = () => azHareket();
const sure = (ms) => (azalt() ? 1 : ms);
export const bekle = (ms) => new Promise((r) => setTimeout(r, sure(ms)));
const rast = (a, b) => a + Math.random() * (b - a);
const sec = (l) => l[Math.floor(Math.random() * l.length)];
const genislik = () => document.documentElement.clientWidth;
// Sonsuz döngülerin zamanlayıcısı: Node'da (testler) süreci açık tutmaz; tarayıcıda düz setTimeout
const zamanla = (fn, ms) => { const z = setTimeout(fn, ms); z?.unref?.(); return z; };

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
// 118/hareket uçuşu: git gibi, ama her durağın eğrisi o durağa VARIŞ parçasına uygulanır (yay eğrisi gerçekten oturur)
function uc(hedefler, ms, easing = EGRI.ucus) {
  const son = hedefler.at(-1);
  if (azalt()) { yerlestir(son.x, son.y, son.s); return Promise.resolve(); }
  const kf = [{ transform: `translate(${konum.x}px, ${konum.y}px) scale(${konum.s})`, easing: hedefler[0].e || easing },
    ...hedefler.map((h, i) => ({ transform: `translate(${h.x}px, ${h.y}px) scale(${h.s})`, ...(h.o != null ? { offset: h.o } : {}), easing: hedefler[i + 1]?.e || easing }))];
  const a = top.animate(kf, { duration: ms, fill: 'forwards' });
  return a.finished.then(() => { yerlestir(son.x, son.y, son.s); a.cancel(); }, () => { yerlestir(son.x, son.y, son.s); });
}
// Topun yüz ifadesi: 'bos' | 'dusunuyor' | 'yaziyor' | 'mutlu'
export function yuz(d) { if (top) top.dataset.durum = d; }
// 118/hareket: süreli ifade katmanı (data-ifade), yuz()'den bağımsız; süre bitince kendiliğinden kalkar.
// 'gulen' | 'sasirdi' | 'utangac' | 'yumusak' | 'uyku' | 'kisik' | 'merak' | 'sersem' | 'yudum'
let ifadeZaman = 0;
export function ifade(ad, ms = 1200) {
  if (!top) return;
  clearTimeout(ifadeZaman);
  if (!ad || azalt()) { delete top.dataset.ifade; return; }
  top.dataset.ifade = ad;
  ifadeZaman = setTimeout(() => { if (top.dataset.ifade === ad) delete top.dataset.ifade; }, ms);
}
const ifadeSil = (ad) => { if (top?.dataset.ifade === ad) ifade(null); };
const bitti = (a) => a.finished.catch(() => {});
export function bak(gx, gy) { gozler?.style.setProperty('--gx', `${gx}px`); gozler?.style.setProperty('--gy', `${gy}px`); }
export function kirp() {
  if (!gozler || azalt()) return;
  gozler.querySelectorAll('.mb-goz').forEach((g) => g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.5 }, { transform: 'scaleY(1)' }], { duration: 170, easing: 'ease-in-out' }));
}
let suzme = null;
export function suzul() {
  suzme?.cancel();
  if (azalt() || !ic) return;
  // 118/hareket: uykulu saatlerde ağır süzülme (aşağı doğru, daha yavaş nefes)
  const uykulu = top?.dataset.ruh === 'uykulu';
  suzme = ic.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${uykulu ? 3 : -5}px)` }, { transform: 'translateY(0)' }], { duration: uykulu ? 5200 : 3400, iterations: Infinity, easing: 'ease-in-out' });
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
    gezintiBasla();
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
    await gezintiDon();
  },

  // ---------- 118/hareket: yeni boşta hareketler ----------
  // Ekranın kenarına saklanır, yarısı görünecek kadar çıkıp bakar (bazen bir kez daha saklanır), köşesine döner
  saklan: async () => {
    if (T.durum !== 'kose') return;
    gezintiBasla();
    const W = genislik(), k = kose(), sag = Math.random() < 0.6, yon = sag ? 1 : -1;
    let y = rast(140, Math.max(150, k.y - 140));
    const gizli = sag ? W + 8 : -BOY - 8, ucta = sag ? W - BOY * 0.55 : -BOY * 0.45;
    bak(yon * 6, 0);
    await uc([{ x: (konum.x + gizli) / 2, y: Math.min(konum.y, y) - 40, s: 0.95, o: 0.5 }, { x: gizli, y, s: 1 }], 820);
    if (!iptal()) {
      await bekle(rast(350, 700));
      const egik = oyun.animate([{ transform: 'none' }, { transform: `rotate(${-yon * 14}deg)` }], { duration: 320, fill: 'forwards', easing: 'ease-out' });
      bak(-yon * 7, 0);
      await uc([{ x: ucta, y, s: 1, e: EGRI.yay }], 460);
      kirp(); await bekle(700);
      if (Math.random() < 0.5 && !iptal()) {
        await uc([{ x: gizli, y, s: 1 }], 260); await bekle(420);
        y += rast(-40, 40);
        yerlestir(gizli, y, 1);
        await uc([{ x: ucta, y, s: 1, e: EGRI.yay }], 420); kirp(); await bekle(600);
      }
      oyun.animate([{ transform: `rotate(${-yon * 14}deg)` }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' }); egik.cancel();
    }
    await gezintiDon();
  },
  // Bugün'deki kartların üst kenarına sırayla seker; yere her inişte yassılır
  kartSek: async () => {
    if (T.durum !== 'kose') return;
    const H = innerHeight, W = genislik();
    const kartlar = [...document.querySelectorAll('#icerik .kart')].map((x) => x.getBoundingClientRect()).filter((r) => r.height > 40 && r.width > 120 && r.top > 90 && r.top < H - 220);
    if (!kartlar.length) { await bitti(ANTIK.zipzip()); return; }
    gezintiBasla();
    const sira = kartlar.sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.5 ? 2 : 3);
    for (const r of sira) {
      if (iptal()) break;
      const h = { x: Math.max(8, Math.min(W - BOY - 8, r.left + r.width * rast(0.15, 0.85) - BOY / 2)), y: r.top - BOY + 4, s: 1 };
      bak(Math.sign(h.x - konum.x) * 6, -3);
      await uc([{ x: (konum.x + h.x) / 2, y: Math.min(konum.y, h.y) - rast(50, 90), s: 0.96, o: 0.5, e: 'cubic-bezier(.2,.6,.4,1)' }, { ...h, e: 'cubic-bezier(.6,0,.9,.5)' }], rast(520, 680));
      golge.animate([{ transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 300 });
      await bitti(oyun.animate([{ transform: 'translateY(2px) scale(1.16,.84)' }, { transform: 'translateY(-3px) scale(.96,1.04)', offset: 0.5 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }));
      await bekle(rast(80, 260));
    }
    await gezintiDon();
  },
  // Yerinde yassılıp uzar (squash & stretch)
  uzan: () => {
    golge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: 0.25 }, { transform: 'scale(.8)', offset: 0.55 }, { transform: 'scale(1)' }], { duration: 1100 });
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.2,.8)', offset: 0.25, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: 'translateY(-7px) scale(.84,1.2)', offset: 0.55, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'translateY(1px) scale(1.06,.94)', offset: 0.8 }, { transform: 'none' }], { duration: 1100 });
  },
  // Jöle gibi titreyerek sallanır
  jole: () => oyun.animate([[1, 1, 0], [1.14, 0.86, -6], [0.9, 1.1, 5], [1.07, 0.93, -3], [0.96, 1.04, 2], [1.02, 0.98, -1], [1, 1, 0]].map(([sx, sy, k]) => ({ transform: `scale(${sx},${sy}) skewX(${k}deg)` })), { duration: 950, easing: 'ease-out' }),
  // Ekranın ortasına doğru eğilip merakla bakar (bir gözü büyür)
  merak: async () => {
    const k = T.bakisKilit; T.bakisKilit = true;
    const yon = konum.x + BOY / 2 > genislik() / 2 ? -1 : 1;
    ifade('merak', 1750); bak(yon * 6, -4);
    await bitti(oyun.animate([{ transform: 'none' }, { transform: `translate(${yon * 8}px,-6px) rotate(${yon * 12}deg) scale(1.08)`, offset: 0.3, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: `translate(${yon * 9}px,-7px) rotate(${yon * 16}deg) scale(1.1)`, offset: 0.7 }, { transform: 'none' }], { duration: 1700 }));
    kirp(); bak(0, 0); T.bakisKilit = k;
  },
  // Etrafa bakınma: gözler sırayla dört yana, gövde bakışa doğru hafifçe eğilir
  bakin: async () => {
    const k = T.bakisKilit; T.bakisKilit = true;
    const yonler = [[-7, 0], [7, 0], [0, -6], [4, 5]].sort(() => Math.random() - 0.5);
    const adim = 430, D = adim * yonler.length + 300;
    const a = oyun.animate([{ transform: 'none' }, ...yonler.map(([x, y], i) => ({ transform: `rotate(${x * 1.4}deg) translateY(${y * 0.4}px)`, offset: ((i + 0.6) * adim) / D })), { transform: 'none' }], { duration: D, easing: 'ease-in-out' });
    for (const [x, y] of yonler) { bak(x, y); await bekle(adim); }
    kirp(); bak(0, 0);
    await bitti(a);
    T.bakisKilit = k;
  },
  // Uyuklama (yalnız gece): göz kapakları iner, yavaş nefes, ağır ağır çöker; sonunda göz kırpıp uyanır
  uyukla: async () => {
    ifade('uyku', 5200);
    golge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.3 }, { transform: 'scale(1.04)', offset: 0.55 }, { transform: 'scale(1.12)', offset: 0.8 }, { transform: 'scale(1)' }], { duration: 5000, easing: 'ease-in-out' });
    await bitti(oyun.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(1.05,.95)', offset: 0.3 }, { transform: 'translateY(3px) scale(.99,1.02)', offset: 0.55 }, { transform: 'translateY(6px) scale(1.06,.94) rotate(-4deg)', offset: 0.8 }, { transform: 'none' }], { duration: 5000, easing: 'ease-in-out' }));
    ifadeSil('uyku'); kirp();
  },
  // Esneme: gözler kısılır, uzar, iki yana kırıtır
  esne: async () => {
    ifade('kisik', 1800);
    await bitti(oyun.animate([{ transform: 'none' }, { transform: 'translateY(-4px) scale(.9,1.16)', offset: 0.45, easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'translateY(-4px) scale(.9,1.16) rotate(3deg)', offset: 0.6 }, { transform: 'translateY(-4px) scale(.9,1.16) rotate(-3deg)', offset: 0.7 }, { transform: 'translateY(2px) scale(1.06,.95)', offset: 0.88 }, { transform: 'none' }], { duration: 1700 }));
    ifadeSil('kisik'); kirp();
  },
  // Heyecanlı minik zıplama dizisi
  heyecan: () => {
    ifade('gulen', 1400);
    golge.animate([1, 0.7, 1, 0.68, 1, 0.72, 1, 0.75, 1].map((s) => ({ transform: `scale(${s})` })), { duration: 1300 });
    return oyun.animate([0, -11, 0, -13, 0, -10, 0, -12, 0].map((y, i) => ({ transform: y ? `translateY(${y}px) scale(.95,1.05)` : i && i < 8 ? 'scale(1.1,.9)' : 'none' })), { duration: 1300, easing: 'ease-in-out' });
  },
  // Sarmal: dışa açılıp dönerek yerine döner
  spiral: () => oyun.animate(Array.from({ length: 33 }, (_, i) => {
    const t = i / 32, r = Math.sin(t * Math.PI) * 24, a = t * Math.PI * 4;
    return { transform: `translate(${(Math.cos(a) * r).toFixed(1)}px, ${(Math.sin(a) * r * 0.7).toFixed(1)}px) rotate(${Math.round(t * 360)}deg) scale(${(1 - Math.sin(t * Math.PI) * 0.15).toFixed(3)})` };
  }), { duration: 1900, easing: 'ease-in-out' }),
  // Yaprak gibi: yükselir, sağa sola salınarak süzülüp iner
  yaprak: () => {
    golge.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.5)', opacity: 0.4, offset: 0.25 }, { transform: 'scale(1)', opacity: 1 }], { duration: 2800 });
    const l = [{ transform: 'none' }, { transform: 'translate(0,-56px) rotate(0)', offset: 0.22, easing: 'cubic-bezier(.2,.7,.3,1)' }];
    for (let i = 1; i <= 4; i++) { const s = i % 2 ? 1 : -1; l.push({ transform: `translate(${s * 18}px, ${-56 + i * 13}px) rotate(${s * 18}deg)`, offset: 0.22 + i * 0.17, easing: 'ease-in-out' }); }
    l.push({ transform: 'none' });
    return oyun.animate(l, { duration: 2800 });
  },
  // Kalp atışı: iki çift vuruş, ışık halesi vuruşla parlar
  nabiz: () => {
    const atis = [1, 1.13, 1, 1.08, 1, 1, 1.13, 1, 1.08, 1, 1].map((s, i) => ({ transform: `scale(${s})`, offset: [0, 0.08, 0.18, 0.26, 0.4, 0.5, 0.58, 0.68, 0.76, 0.9, 1][i] }));
    hale?.animate(atis.map((k) => ({ ...k, opacity: k.transform === 'scale(1)' ? 0.75 : 1 })), { duration: 1600 });
    return oyun.animate(atis, { duration: 1600, easing: 'ease-out' });
  },
  // Göz kırpıp gözlerini devirir
  gozDevir: async () => {
    const k = T.bakisKilit; T.bakisKilit = true; bak(0, 0);
    const g = gozler.querySelectorAll('.mb-goz')[Math.random() < 0.5 ? 0 : 1];
    await bitti(g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.4 }, { transform: 'scaleY(.1)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 420 }));
    oyun.animate([{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: 0.5 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
    await bitti(gozler.animate([{ translate: '0 0' }, { translate: '-14% -4%', offset: 0.2 }, { translate: '0 -16%', offset: 0.45 }, { translate: '14% -4%', offset: 0.7 }, { translate: '0 0' }], { duration: 1000, easing: 'ease-in-out' }));
    T.bakisKilit = k;
  },
  // Sürpriz: hapşırık (iki "hah…" ve bir "hapşu")
  hapsir: () => {
    ifade('kisik', 960);
    setTimeout(() => ifade('sasirdi', 600), 960);
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(-3px) scale(.95,1.07) rotate(-5deg)', offset: 0.22 }, { transform: 'none', offset: 0.32 }, { transform: 'translateY(-5px) scale(.92,1.1) rotate(-8deg)', offset: 0.55, easing: 'cubic-bezier(.6,0,1,.5)' }, { transform: 'translate(-5px, 3px) scale(1.18,.84) rotate(6deg)', offset: 0.64 }, { transform: 'translate(3px,0) rotate(-3deg)', offset: 0.74 }, { transform: 'translate(-2px,0) rotate(2deg)', offset: 0.84 }, { transform: 'none' }], { duration: 1500 });
  },
  // Sürpriz: dört vuruşluk küçük dans
  dans: () => {
    ifade('gulen', 1850);
    const l = [{ transform: 'none' }];
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1; l.push({ transform: `translate(${s * 10}px,-7px) rotate(${s * 13}deg)`, offset: (i * 2 + 1) / 9 }, { transform: 'translateY(1px) scale(1.08,.92)', offset: (i * 2 + 2) / 9 }); }
    l.push({ transform: 'none' });
    return oyun.animate(l, { duration: 1800, easing: 'ease-in-out' });
  },
  // Sürpriz: küçülüp kaybolur, biraz yanında belirir, yine kaybolup yerine döner
  isinlan: () => {
    const d = (konum.x + BOY / 2 > genislik() / 2 ? -1 : 1) * 34;
    return kap.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.1)', opacity: 0, offset: 0.22, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: `translateX(${d}px) scale(.1)`, opacity: 0, offset: 0.3 }, { transform: `translateX(${d}px) scale(1.15)`, opacity: 1, offset: 0.42, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: `translateX(${d}px) scale(1)`, opacity: 1, offset: 0.62, easing: 'cubic-bezier(.6,0,.9,.4)' }, { transform: `translateX(${d}px) scale(.1)`, opacity: 0, offset: 0.74 }, { transform: 'scale(.1)', opacity: 0, offset: 0.8, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'scale(1.12)', opacity: 1, offset: 0.92 }, { transform: 'none', opacity: 1 }], { duration: 1700 });
  },
};
export const ANTIKLER = Object.keys(ANTIK);
// Gezinti, sohbet açılırken ya da ekran gizlenince yarıda kesilir
const iptal = () => T.sohbet || document.hidden || !T.gorunur;
function gezintiBasla() { T.durum = 'gezinti'; T.bakisKilit = true; suzmeDur(); ipucuGizle(); dugmeGuncelle(); }
async function gezintiDon() {
  bak(3, 4);
  const k = kose();
  await git([{ x: k.x, y: k.y - 20, s: 0.92, o: 0.8 }, { ...k, e: EGRI.yay }], 800);
  bak(0, 0); T.bakisKilit = false;
  if (T.durum === 'gezinti') { T.durum = 'kose'; suzul(); dugmeGuncelle(); }
}
// Aynı anda tek hareket zinciri: oynayan bitmeden boşta yeni hareket başlamaz
let aktif = null;
function oynat(fn) {
  if (azalt() || !top) return Promise.resolve();
  let a;
  try { a = fn(); } catch { a = null; }
  const p = Promise.resolve(a?.finished || a).catch(() => {});
  aktif = p;
  p.then(() => { if (aktif === p) aktif = null; });
  return p;
}
export function antik(ad) {
  if (!ANTIK[ad]) return Promise.resolve();
  return oynat(ANTIK[ad]);
}
export const oynuyor = () => !!aktif;
// 118/hareket: saate ve güne göre ruh hâli (veriyi yalnız okur). Sabah enerjik, gece uykulu; su hedefi tamam ve kayıt
// varsa neşeli; günlerdir öğün yazılmadıysa meraklı. Köşedeyken yüzde de görünür (data-ruh).
export function ruhBul(simdi = new Date()) {
  try {
    const s = store.get(), b = anahtar(simdi);
    return ruhHali(simdi.getHours(), gunDurumu(s, b, s.profil ? suHedefi(s.profil, s.gunler?.[b]) : 0));
  } catch { return { zaman: zamanDilimi(simdi.getHours()), ruh: 'normal' }; }
}
function ruhGuncelle() {
  if (!top) return null;
  const r = ruhBul();
  const once = top.dataset.ruh;
  if (!azalt() && T.durum === 'kose' && r.ruh !== 'normal') top.dataset.ruh = r.ruh; else delete top.dataset.ruh;
  if (once !== top.dataset.ruh && T.durum === 'kose' && suzme?.playState === 'running') suzul();
  return r;
}
let sonAntik = '';
function rastgeleAntik() {
  const { zaman, ruh } = ruhBul();
  sonAntik = hareketSec(agirliklar({ zaman, ruh, kose: T.durum === 'kose' }), sonAntik);
  return sonAntik;
}
const bostaMi = () => top && !T.mesgul && !aktif && top.dataset.durum === 'bos' && !top.dataset.ifade && (T.durum === 'kose' || T.durum === 'kahraman') && !document.hidden
  && (T.sohbet || (T.gorunur && !document.body.classList.contains('kilitli') && !top.classList.contains('kayiyor')));
function donguler() {
  const kirpDongu = () => zamanla(() => { if (bostaMi()) { kirp(); if (Math.random() < 0.3) setTimeout(kirp, 220); } kirpDongu(); }, rast(SURE.kirpAlt, SURE.kirpUst));
  // Aralık 2–5 sn; sabah 2–4 (daha sık), gece 3,5–5
  const antikDongu = () => { const [a, b] = aralik(ruhGuncelle()?.zaman); zamanla(async () => { if (bostaMi() && !azalt()) await antik(rastgeleAntik()); antikDongu(); }, rast(a, b)); };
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
const html = `<div class="mb-top-kap"><div class="mb-top-ic"><div class="mb-golge"></div><div class="mb-oyun"><div class="mb-hale"></div><div class="mb-halka"></div><div class="mb-kure"><div class="mb-plazma mb-p1"></div><div class="mb-plazma mb-p2"></div><div class="mb-parlama"></div><div class="mb-gozler"><i class="mb-goz"></i><i class="mb-goz"></i></div><div class="mb-yanaklar"><i class="mb-yanak"></i><i class="mb-yanak"></i></div></div></div></div></div>`;
function olustur() {
  top = document.createElement('div');
  top.className = 'mb-top';
  top.dataset.durum = 'bos';
  top.setAttribute('aria-hidden', 'true');
  top.innerHTML = html;
  kap = top.firstElementChild; ic = kap.firstElementChild; oyun = ic.querySelector('.mb-oyun'); gozler = top.querySelector('.mb-gozler'); golge = top.querySelector('.mb-golge'); hale = top.querySelector('.mb-hale');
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
  ruhGuncelle();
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
