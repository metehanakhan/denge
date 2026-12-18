// Mebra topu (docs/tasarim/MEBRA.md §Top): ekranda TEK bir sabit top; konumu translate(x, y) scale(s) ile değişir
// (köşe, açılış turu, gezinti, sohbette karşılama ve başlık). Ölçüler, eğriler ve süreler prototipten
// (.claude/taslak/kiloa-top/top.html). app.js açılışta yükler; sohbet ekranı (mebraEkran.js) tembel gelir.
// Hareket azaltılmışsa top durağandır: tur, süzülme, oyunlar ve göz kırpma yok; uçuşlar anında.
import { store, anahtar } from './store.js';
import { azHareket, titret } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';
import { suHedefi } from './calc.js';
import { agirliklar, hareketSec, zamanDilimi, ruhHali, gunDurumu, aralik, UZUN_BAS, SURUKLE_ESIK, OYUN_PENCERE, SERSEM, sersemMi, sinirla, hizBul, yayYolu, anlik, olayBul, tepkiIfadesi } from './mebraHareket.js';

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
// durum: 'gizli' | 'tur' | 'kose' | 'gezinti' | 'kahraman' | 'baslik' | 'ucus' | 'surukle' | 'donus' (118: parmakta / yayla köşeye)
export const T = { mesgul: false, bakisKilit: false, sohbet: false, gorunur: false, turBitti: false };
// 119/apk-hareket: durumun değiştiği an tutulur (bekçi geçici bir durumda takılmayı buradan anlar). Köşeye girince
// konum bir kez daha denetlenir: uçuş sürerken ekran döndüyse ya da klavye açıldıysa hedef köşe eskimiş olabilir.
let durumDeger = 'gizli', durumZaman = 0;
const simdi = () => globalThis.performance?.now?.() ?? Date.now();
Object.defineProperty(T, 'durum', {
  enumerable: true,
  get: () => durumDeger,
  set: (d) => { if (d === durumDeger) return; durumDeger = d; durumZaman = simdi(); if (d === 'kose' && top) zamanla(() => bekci('kose'), 60); },
});
// 119/apk-hareket: hareket zincirlerinin kuşağı. kes() kuşağı artırır; eski zincir bir sonraki adımında durur (dur(n)),
// eski uçuşun bitişi topu artık yerleştirmez. Böylece sohbet açılınca yarıda kalan gezinti topu geri çekemez.
let nesil = 0;
const KESIK = Symbol('kesik');
const dur = (n) => { if (n !== nesil) throw KESIK; };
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
// 119/apk-hareket: animasyonun bitişi olaya (finished) ve zaman aşımına (süre + 1,5 sn) bağlı. Android WebView arka
// plandayken kare üretmez; bazı durumlarda finished hiç gelmez ve top yarı yolda kalırdı. Zaman aşımında animasyon
// sonuna atlatılır. Sonuç: 'bitti' | 'iptal' | 'zaman'.
export const BITIS_PAYI = 1500;
export function bitis(a, pay = BITIS_PAYI) {
  if (!a?.finished) return Promise.resolve('bitti');
  let son = NaN;
  try { son = Number(a.effect?.getComputedTiming?.().endTime); } catch { son = NaN; }
  let z = 0;
  const yarislar = [a.finished.then(() => 'bitti', () => 'iptal')];
  if (Number.isFinite(son)) yarislar.push(new Promise((r) => { z = zamanla(() => r('zaman'), son + pay); }));
  return Promise.race(yarislar).then((s) => {
    clearTimeout(z);
    if (s === 'zaman') { try { a.finish(); } catch { try { a.cancel(); } catch { /* yok */ } } }
    return s;
  });
}
function ucus(kf, son, ms) {
  if (azalt() || !top) { yerlestir(son.x, son.y, son.s); return Promise.resolve(true); }
  const n = nesil;
  const a = top.animate(kf, { duration: ms, fill: 'forwards' });
  // Kesilmiş (kes()) bir uçuş topu yerleştirmez: top artık başka bir zincirin (sohbet, bekçi)
  return bitis(a).then(() => { if (n !== nesil) return false; yerlestir(son.x, son.y, son.s); a.cancel(); return true; });
}
export function git(hedefler, ms, easing = EGRI.ucus) {
  const son = hedefler.at(-1);
  const kf = [{ transform: `translate(${konum.x}px, ${konum.y}px) scale(${konum.s})` }, ...hedefler.map((h) => ({ transform: `translate(${h.x}px, ${h.y}px) scale(${h.s})`, ...(h.o != null ? { offset: h.o } : {}), easing: h.e || easing }))];
  return ucus(kf, son, ms).then(() => {});
}
// 118/hareket uçuşu: git gibi, ama her durağın eğrisi o durağa VARIŞ parçasına uygulanır (yay eğrisi gerçekten oturur)
function uc(hedefler, ms, easing = EGRI.ucus) {
  const son = hedefler.at(-1);
  const kf = [{ transform: `translate(${konum.x}px, ${konum.y}px) scale(${konum.s})`, easing: hedefler[0].e || easing },
    ...hedefler.map((h, i) => ({ transform: `translate(${h.x}px, ${h.y}px) scale(${h.s})`, ...(h.o != null ? { offset: h.o } : {}), easing: hedefler[i + 1]?.e || easing }))];
  return ucus(kf, son, ms).then(() => {});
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
const bitti = (a) => bitis(a);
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
// 119/apk-hareket: sohbet, top gezinirken (1.18'den beri Bugün şeridi ve "sor" düğmeleri de açar) ya da yayla köşeye
// dönerken açılırsa eski zincir kesilir; top bulunduğu yerde durur, sohbetin uçuşu oradan başlar. Önceden eski zincir
// sohbetin uçuşundan sonra topu köşeye (saklanmada ekran dışına) geri çekiyordu.
export const GECICI = ['gezinti', 'donus', 'surukle'];
export const sohbetKatmani = (acik) => {
  if (acik && GECICI.includes(T.durum)) { kes(); T.durum = 'ucus'; }
  T.sohbet = acik; top?.classList.toggle('sohbette', acik); dugmeGuncelle();
};

// ---------- Oyunlar (boştayken 2–5 sn'de bir; aynısı art arda gelmez) ----------
// 119: bireysel translate özelliği Android System WebView 104'ten önce yok; orada gözler transform ile oynar (bakış
// kayması animasyon boyunca durur, bitince CSS geçişiyle geri gelir)
const TRANSLATE_VAR = !!globalThis.CSS?.supports?.('translate', '1px 1px');
export const gozKare = (x, y) => (TRANSLATE_VAR ? { translate: `${x}% ${y}%` } : { transform: `translate(${x}%, ${y}%)` });
function gozDonsun() {
  gozler?.animate([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => gozKare(Math.cos((i * Math.PI) / 4) * 10, Math.sin((i * Math.PI) / 4) * 10)), { duration: 700, iterations: 2 });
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
    const k = T.bakisKilit, n = nesil; T.bakisKilit = true;
    bak(-7, 1); await bekle(520); bak(7, -2); await bekle(520); bak(0, -6); await bekle(300); kirp(); await bekle(300); bak(0, 0);
    if (n === nesil) T.bakisKilit = k;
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
    await bitti(oyun.animate([{ transform: 'none' }, { transform: 'rotate(-18deg) translateY(-6px)', offset: 0.25 }, { transform: 'rotate(14deg) translateY(-8px)', offset: 0.5 }, { transform: 'rotate(-10deg) translateY(-4px)', offset: 0.75 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' }));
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
    const n = gezintiBasla();
    const k = kose();
    const duraklar = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < duraklar && !iptal(); i++) {
      const h = { x: rast(20, k.x), y: rast(110, Math.max(120, k.y - 80)), s: rast(0.9, 1.25) };
      bak(Math.sign(h.x - konum.x) * 6, Math.sign(h.y - konum.y) * 4);
      await git([{ x: (konum.x + h.x) / 2 + rast(-60, 60), y: Math.min(konum.y, h.y) - rast(30, 80), s: h.s * 0.9, o: 0.5 }, h], rast(700, 1000)); dur(n);
      if (iptal()) break;
      if (Math.random() < 0.6) await bitti(ANTIK[['don', 'salla', 'zipla', 'kucul', 'gozKirp'][Math.floor(Math.random() * 5)]]());
      else { bak(-6, 0); await bekle(380); bak(6, 0); await bekle(380); bak(0, 0); }
      dur(n);
    }
    await gezintiDon(n);
  },

  // ---------- 118/hareket: yeni boşta hareketler ----------
  // Ekranın kenarına saklanır, yarısı görünecek kadar çıkıp bakar (bazen bir kez daha saklanır), köşesine döner
  saklan: async () => {
    if (T.durum !== 'kose') return;
    const n = gezintiBasla();
    const W = genislik(), k = kose(), sag = Math.random() < 0.6, yon = sag ? 1 : -1;
    let y = rast(140, Math.max(150, k.y - 140));
    const gizli = sag ? W + 8 : -BOY - 8, ucta = sag ? W - BOY * 0.55 : -BOY * 0.45;
    bak(yon * 6, 0);
    await uc([{ x: (konum.x + gizli) / 2, y: Math.min(konum.y, y) - 40, s: 0.95, o: 0.5 }, { x: gizli, y, s: 1 }], 820); dur(n);
    if (!iptal()) {
      await bekle(rast(350, 700)); dur(n);
      // 119: eğik duruş (fill: forwards) zincir yarıda kesilse de kalkar; top eğik kalmaz
      const egik = oyun.animate([{ transform: 'none' }, { transform: `rotate(${-yon * 14}deg)` }], { duration: 320, fill: 'forwards', easing: 'ease-out' });
      try {
        bak(-yon * 7, 0);
        await uc([{ x: ucta, y, s: 1, e: EGRI.yay }], 460); dur(n);
        kirp(); await bekle(700); dur(n);
        if (Math.random() < 0.5 && !iptal()) {
          await uc([{ x: gizli, y, s: 1 }], 260); dur(n); await bekle(420); dur(n);
          y += rast(-40, 40);
          yerlestir(gizli, y, 1);
          await uc([{ x: ucta, y, s: 1, e: EGRI.yay }], 420); dur(n); kirp(); await bekle(600); dur(n);
        }
        oyun.animate([{ transform: `rotate(${-yon * 14}deg)` }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' });
      } finally { egik.cancel(); }
    }
    await gezintiDon(n);
  },
  // Bugün'deki kartların üst kenarına sırayla seker; yere her inişte yassılır
  kartSek: async () => {
    if (T.durum !== 'kose') return;
    const H = innerHeight, W = genislik();
    const kartlar = [...document.querySelectorAll('#icerik .kart')].map((x) => x.getBoundingClientRect()).filter((r) => r.height > 40 && r.width > 120 && r.top > 90 && r.top < H - 220);
    if (!kartlar.length) { await bitti(ANTIK.zipzip()); return; }
    const n = gezintiBasla();
    const sira = kartlar.sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.5 ? 2 : 3);
    for (const r of sira) {
      if (iptal()) break;
      const h = { x: Math.max(8, Math.min(W - BOY - 8, r.left + r.width * rast(0.15, 0.85) - BOY / 2)), y: r.top - BOY + 4, s: 1 };
      bak(Math.sign(h.x - konum.x) * 6, -3);
      await uc([{ x: (konum.x + h.x) / 2, y: Math.min(konum.y, h.y) - rast(50, 90), s: 0.96, o: 0.5, e: 'cubic-bezier(.2,.6,.4,1)' }, { ...h, e: 'cubic-bezier(.6,0,.9,.5)' }], rast(520, 680)); dur(n);
      golge.animate([{ transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 300 });
      await bitti(oyun.animate([{ transform: 'translateY(2px) scale(1.16,.84)' }, { transform: 'translateY(-3px) scale(.96,1.04)', offset: 0.5 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' })); dur(n);
      await bekle(rast(80, 260)); dur(n);
    }
    await gezintiDon(n);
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
    const k = T.bakisKilit, n = nesil; T.bakisKilit = true;
    const yon = konum.x + BOY / 2 > genislik() / 2 ? -1 : 1;
    ifade('merak', 1750); bak(yon * 6, -4);
    await bitti(oyun.animate([{ transform: 'none' }, { transform: `translate(${yon * 8}px,-6px) rotate(${yon * 12}deg) scale(1.08)`, offset: 0.3, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: `translate(${yon * 9}px,-7px) rotate(${yon * 16}deg) scale(1.1)`, offset: 0.7 }, { transform: 'none' }], { duration: 1700 }));
    kirp(); bak(0, 0); if (n === nesil) T.bakisKilit = k;
  },
  // Etrafa bakınma: gözler sırayla dört yana, gövde bakışa doğru hafifçe eğilir
  bakin: async () => {
    const k = T.bakisKilit, n = nesil; T.bakisKilit = true;
    const yonler = [[-7, 0], [7, 0], [0, -6], [4, 5]].sort(() => Math.random() - 0.5);
    const adim = 430, D = adim * yonler.length + 300;
    const a = oyun.animate([{ transform: 'none' }, ...yonler.map(([x, y], i) => ({ transform: `rotate(${x * 1.4}deg) translateY(${y * 0.4}px)`, offset: ((i + 0.6) * adim) / D })), { transform: 'none' }], { duration: D, easing: 'ease-in-out' });
    for (const [x, y] of yonler) { bak(x, y); await bekle(adim); }
    kirp(); bak(0, 0);
    await bitti(a);
    if (n === nesil) T.bakisKilit = k;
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
    const k = T.bakisKilit, n = nesil; T.bakisKilit = true; bak(0, 0);
    const g = gozler.querySelectorAll('.mb-goz')[Math.random() < 0.5 ? 0 : 1];
    await bitti(g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.4 }, { transform: 'scaleY(.1)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 420 }));
    oyun.animate([{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: 0.5 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
    await bitti(gozler.animate([gozKare(0, 0), { ...gozKare(-14, -4), offset: 0.2 }, { ...gozKare(0, -16), offset: 0.45 }, { ...gozKare(14, -4), offset: 0.7 }, gozKare(0, 0)], { duration: 1000, easing: 'ease-in-out' }));
    if (n === nesil) T.bakisKilit = k;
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
function gezintiBasla() { T.durum = 'gezinti'; T.bakisKilit = true; suzmeDur(); ipucuGizle(); dugmeGuncelle(); return nesil; }
// Köşeye dönüş. Zincir kesildiyse (sohbet açıldı, bekçi kurtardı) top artık başka bir akışındır: dönüş yapılmaz.
async function gezintiDon(n = nesil) {
  dur(n);
  bak(3, 4);
  const k = kose();
  await git([{ x: k.x, y: k.y - 20, s: 0.92, o: 0.8 }, { ...k, e: EGRI.yay }], 800); dur(n);
  koseyeOtur(); // uçuş sürerken ekran döndüyse hedef eskimiştir
  bak(0, 0); T.bakisKilit = false;
  if (T.durum === 'gezinti') { T.durum = 'kose'; suzul(); dugmeGuncelle(); }
}
// Köşe değiştiyse (dönüş, klavye, menü) topu yeni köşeye yerleştirir
function koseyeOtur() {
  if (!top) return false;
  const k = kose();
  if (Math.abs(konum.x - k.x) <= 1 && Math.abs(konum.y - k.y) <= 1 && konum.s === 1) return false;
  yerlestir(k.x, k.y, 1);
  return true;
}
// Aynı anda tek hareket zinciri: oynayan bitmeden boşta yeni hareket başlamaz
let aktif = null;
// 119: tek animasyon dönen hareketin bitişi zaman aşımıyla güvencede (bitis); zincirlerin (async) üst sınırı 20 sn:
// bir zincir takılsa da boşta döngü durmaz (bekçi topu ayrıca köşeye döndürür).
export const ZINCIR_SINIR = 20000;
function oynat(fn) {
  if (azalt() || !top) return Promise.resolve();
  let a;
  try { a = fn(); } catch { a = null; }
  const zincir = (a?.finished ? bitis(a) : Promise.resolve(a)).catch(() => {});
  let z = 0;
  const p = Promise.race([zincir, new Promise((r) => { z = zamanla(r, ZINCIR_SINIR); })]).then(() => clearTimeout(z));
  aktif = p;
  p.then(() => { if (aktif === p) aktif = null; });
  return p;
}
export function antik(ad) {
  if (!ANTIK[ad]) return Promise.resolve();
  return oynat(ANTIK[ad]);
}
export const oynuyor = () => !!aktif;

// ---------- 118/hareket: dokunma tepkileri (boşta havuzunda değil) ----------
const TEPKI = {
  // Uzun basış: gıdıklanır, kıkırdar (gülen gözler, yanaklar, hızlı küçük sallantı)
  gidikla: () => {
    ifade('gulen', 1300); titret(8);
    golge.animate([1, 0.85, 1, 0.85, 1, 0.9, 1].map((s) => ({ transform: `scale(${s})` })), { duration: 1100 });
    return oyun.animate(Array.from({ length: 11 }, (_, i) => ({ transform: i === 0 || i === 10 ? 'none' : `translateY(${i % 2 ? -4 : 0}px) rotate(${(i % 2 ? 1 : -1) * (10 - i)}deg) scale(${i % 2 ? '.97,1.03' : '1.05,.95'})` })), { duration: 1100, easing: 'ease-in-out' });
  },
  // Hızlı ardışık dokunuş: başı döner (gözler iki tur döner, gövde sönümlenerek sallanır)
  sersem: () => {
    ifade('sersem', 1500);
    gozler.animate(Array.from({ length: 17 }, (_, i) => gozKare((Math.cos((i * Math.PI) / 4) * 12).toFixed(1), (Math.sin((i * Math.PI) / 4) * 12).toFixed(1))), { duration: 1400 });
    return oyun.animate([0, 12, -10, 8, -6, 4, -2, 0].map((d) => ({ transform: `rotate(${d}deg) translateX(${(d / 3).toFixed(1)}px)` })), { duration: 1400, easing: 'ease-in-out' });
  },
  // Oyun anındaki tek dokunuş: "dıt" diye yassılır
  boop: () => { kirp(); return oyun.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86)', offset: 0.3 }, { transform: 'scale(.95,1.05)', offset: 0.65 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }); },
  // Uygulama olayları (store değişikliğinin farkı; mebraHareket.olayBul)
  // Su eklendi: gözler kapanır, bir yudum alıp hafifçe şişer
  yudum: () => {
    ifade('yudum', 1050);
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(-2px) scale(.96,1.04)', offset: 0.2 }, { transform: 'translateY(-1px) scale(1.1,1.08)', offset: 0.55, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'scale(1.08,1.06)', offset: 0.7 }, { transform: 'translateY(1px) scale(.98,1.02)', offset: 0.88 }, { transform: 'none' }], { duration: 1000 });
  },
  // Öğün eklendi: başını eğip iki kez "tadına bakar", sonra memnun sallanır
  tat: () => {
    ifade('gulen', 1300);
    return oyun.animate([{ transform: 'none' }, { transform: 'rotate(-10deg)', offset: 0.15 }, { transform: 'rotate(-10deg) scale(1.06,.92)', offset: 0.25 }, { transform: 'rotate(-10deg)', offset: 0.35 }, { transform: 'rotate(-10deg) scale(1.06,.92)', offset: 0.45 }, { transform: 'rotate(8deg) translateY(-3px)', offset: 0.65 }, { transform: 'rotate(-4deg)', offset: 0.82 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' });
  },
  // Tartı kaydı: küçük onay sekmesi ve iki baş sallama
  onay: () => {
    ifade('gulen', 900);
    golge.animate([{ transform: 'scale(1)' }, { transform: 'scale(.7)', offset: 0.3 }, { transform: 'scale(1)', offset: 0.55 }, { transform: 'scale(1)' }], { duration: 850 });
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(-12px) scale(.96,1.04)', offset: 0.3, easing: 'cubic-bezier(.4,0,.8,.6)' }, { transform: 'translateY(0) scale(1.1,.9)', offset: 0.5 }, { transform: 'translateY(3px) scale(1.04,.96)', offset: 0.65 }, { transform: 'none', offset: 0.78 }, { transform: 'translateY(3px) scale(1.04,.96)', offset: 0.9 }, { transform: 'none' }], { duration: 850 });
  },
  // Hedef tamamlandı (su hedefi): kısa sevinç — dönerek yükselir, hale parlar
  sevinc: () => {
    ifade('gulen', 1400); titret(12);
    hale?.animate([{ transform: 'scale(1)', opacity: 0.75 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.45 }, { transform: 'scale(1)', opacity: 0.75 }], { duration: 1200 });
    golge.animate([{ transform: 'scale(1)' }, { transform: 'scale(.4)', opacity: 0.35, offset: 0.45 }, { transform: 'scale(1)' }], { duration: 1200 });
    return oyun.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.14,.86)', offset: 0.12 }, { transform: 'translateY(-34px) rotate(200deg) scale(1.1)', offset: 0.45, easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: 'translateY(0) rotate(360deg) scale(1.12,.88)', offset: 0.78 }, { transform: 'translateY(-5px) rotate(360deg)', offset: 0.9 }, { transform: 'rotate(360deg)' }], { duration: 1200, easing: 'cubic-bezier(.2,.6,.4,1)' });
  },
};
const OLAY_TEPKI = { su: 'yudum', ogun: 'tat', tarti: 'onay', hedef: 'sevinc' };

// Başlıktaki top (sohbet): cevap bitince ifade (mebraHareket.tepkiIfadesi) ve varsa cevabın hareketi (mebraEkran RUH).
// Ciddi konularda ('yumusak') gövde kıpırdamaz: yalnız yumuşak bakış ve yavaş göz kırpma. Anlaşılmayan soruda şaşkın
// (baş hafif yana), teşekkür ve iltifatta utangaç (gözler aşağı, yanaklar).
export function tepkiGoster(tepki, { ciddi = false, niyet = '', hareket = '' } = {}) {
  if (azalt() || !top) return Promise.resolve();
  const y = tepkiIfadesi(tepki, { ciddi, niyet });
  if (y) ifade(y, y === 'yumusak' ? 2400 : 1700);
  if (y === 'yumusak') {
    gozler?.querySelectorAll('.mb-goz').forEach((g) => g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.15)', offset: 0.45 }, { transform: 'scaleY(.15)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 760, delay: 400, easing: 'ease-in-out' }));
    return Promise.resolve();
  }
  if (hareket && ANTIK[hareket]) return antik(hareket);
  if (y === 'sasirdi') return oynat(() => oyun.animate([{ transform: 'none' }, { transform: 'rotate(-12deg) translateY(-3px) scale(1.04)', offset: 0.3, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'rotate(-12deg) translateY(-3px) scale(1.04)', offset: 0.7 }, { transform: 'none' }], { duration: 1200 }));
  if (y === 'utangac') return oynat(() => oyun.animate([{ transform: 'none' }, { transform: 'rotate(8deg) scale(.94)', offset: 0.3 }, { transform: 'rotate(-4deg) scale(.96)', offset: 0.6 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' }));
  // 120/hareket: cevap geldi, başka hareket yok: küçük bir sevinç sıçraması (yassılır, sekip toparlanır)
  return oynat(SICRA);
}
export const SICRA = () => oyun.animate([{ transform: 'none' }, { transform: 'translateY(2px) scale(1.1,.9)', offset: 0.16 }, { transform: 'translateY(-11px) scale(.95,1.06)', offset: 0.46, easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: 'translateY(0) scale(1.07,.93)', offset: 0.74 }, { transform: 'translateY(-2px)', offset: 0.88 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,.6,.4,1)' });

// Uygulama olayları: store.dinle ile her değişiklikte bugünün su, öğün ve tartı anlık görüntüsü alınır; farkı tepkiye
// döner (yeni yayın eklenmedi, veri yalnız okunur). Sohbet açıkken ana sayfa topu tepki vermez. Top bir alt sayfanın
// arkasında gizliyse (kilitli) ya da geziniyorsa en çok 4 sn beklenir. Aynı anda tek zincir: oynayan boşta hareket en
// çok 1,6 sn beklenir, bitmezse kesilir.
let onceki = null, olayBekleyen = 0;
function anlikAl() {
  const s = store.get(), b = anahtar();
  let h = 0;
  try { h = s.profil ? suHedefi(s.profil, s.gunler?.[b]) : 0; } catch { h = 0; }
  return anlik(s, b, h);
}
function olaylariDinle() {
  onceki = anlikAl();
  store.dinle(() => {
    const simdi = anlikAl(), olay = olayBul(onceki, simdi);
    onceki = simdi;
    if (olay) olayTepki(olay);
  });
}
function olayTepki(olay, deneme = 0) {
  if (azalt() || !top || T.sohbet) return;
  clearTimeout(olayBekleyen);
  const hazir = T.gorunur && T.durum === 'kose' && !document.hidden && !document.body.classList.contains('kilitli') && !basis;
  if (!hazir) { if (deneme < 8) olayBekleyen = setTimeout(() => olayTepki(olay, deneme + 1), 500); return; }
  olayBekleyen = setTimeout(async () => {
    if (aktif) await Promise.race([aktif, new Promise((r) => setTimeout(r, 1600))]);
    if (T.sohbet || T.durum !== 'kose') return;
    // Uzun boşta hareket (uyuklama, dans…) kullanıcının kaydına yol verir: yerinde kesilir
    if (aktif) oyunDurdur();
    suzmeDur(); await oynat(TEPKI[OLAY_TEPKI[olay]]);
    if (T.durum === 'kose') suzul();
  }, 220);
}
// Kullanıcının dokunuşu önceliklidir: oynayan boşta hareket yerinde kesilir
function oyunDurdur() { [oyun, golge, gozler, kap, hale].forEach((e) => e?.getAnimations?.().forEach((a) => a.cancel())); ifade(null); }

// ---------- 119/apk-hareket: kesme, kurtarma ve bekçi ("top asla kaybolmaz") ----------
// Topun ekranda göründüğü yer (uçuş ortasında konum değişkeni henüz güncellenmemiştir)
function gorselKonum() {
  try {
    const t = getComputedStyle(top).transform;
    if (!t || t === 'none' || typeof DOMMatrixReadOnly !== 'function') return null;
    const m = new DOMMatrixReadOnly(t);
    return { x: m.m41, y: m.m42, s: Math.hypot(m.a, m.b) || 1 };
  } catch { return null; }
}
// Bütün zincirleri keser: kuşak artar, top ekranda durduğu yerde sabitlenir, animasyonları ve sürükleme biter
export function kes() {
  nesil++;
  if (!top) return;
  const g = gorselKonum();
  top.getAnimations?.().forEach((a) => a.cancel());
  oyunDurdur(); suzmeDur();
  if (g && Number.isFinite(g.x) && Number.isFinite(g.y)) yerlestir(g.x, g.y, g.s);
  if (basis) { clearTimeout(basis.zaman); basis = null; }
  if (surukKare) { cancelAnimationFrame(surukKare); surukKare = 0; }
  top.classList.remove('tutuldu');
  aktif = null;
}
// Topu köşesine geri koyar (geçici bir durumda takıldıysa, sohbet ekranı yok olduysa, hareket azaltma açıldıysa)
export function kurtar() {
  if (!top) return;
  kes();
  turKes = true;
  if (!document.querySelector?.('.mb-sohbet')) { if (T.sohbet) sohbetKatmani(false); T.mesgul = false; }
  T.turBitti = true; T.bakisKilit = false;
  top.classList.remove('rehberde');
  bak(0, 0); yuz('bos');
  const k = kose();
  yerlestir(k.x, k.y, 1);
  T.durum = 'kose';
  suzul(); dugmeGuncelle();
}
// Geçici durumların üst sınırı (ms): en uzun gezinti ~5 sn, yay dönüşü ≤ 1,8 sn, açılış turu ~10 sn
export const DURUM_SINIR = { gezinti: 12000, donus: 5000, tur: 20000, ucus: 6000 };
// Bekçi: topun var olduğunu, takılmadığını, köşedeyken görünür alanda ve opak olduğunu denetler; gerekirse düzeltir.
// Döner: ne yaptığı ('yok' | 'bekle' | 'kurtar' | 'birak' | 'yerlestir' | 'tamam').
let sohbetsizSayac = 0;
export function bekci() {
  if (!top) return 'yok';
  // 1) DOM'da mı: bir çizim body'yi boşalttıysa top, düğme ve balon geri eklenir
  for (const e of [top, ipucu, dugme]) if (e && !e.isConnected) document.body.append(e);
  if (document.hidden) return 'bekle';
  const gecen = simdi() - durumZaman;
  // 2) Sohbet açık görünüyor ama sohbet ekranı yok (kapanış yarıda kaldı): iki denetim üst üste ise kurtar
  if (T.sohbet || T.durum === 'kahraman' || T.durum === 'baslik' || T.durum === 'ucus') {
    if (document.querySelector?.('.mb-sohbet')) { sohbetsizSayac = 0; return 'bekle'; }
    if (T.sohbet && ++sohbetsizSayac < 2) return 'bekle';
    sohbetsizSayac = 0; kurtar(); return 'kurtar';
  }
  // 3) Sürükleme: parmak olayı uzun süredir gelmiyorsa bırakılmış say
  if (T.durum === 'surukle') {
    if (!basis) { kurtar(); return 'kurtar'; }
    if (simdi() - basis.son > SURUKLE_SESSIZ) { suruklemeyiBirak(); return 'birak'; }
    return 'tamam';
  }
  // 4) Geçici bir durumda takıldı (uçuşun bitişi gelmedi): köşeye
  if (DURUM_SINIR[T.durum] && gecen > DURUM_SINIR[T.durum]) { kurtar(); return 'kurtar'; }
  // 120/hareket: rehberli tur (js/mebraTur.js) sürerken top turundur; turun katmanı yoksa (yarıda kaldı) köşeye
  // (tur katmanı ekran değişip hedef bulunana dek henüz yoktur: 8 sn beklenir)
  if (T.durum === 'rehber') { if (document.querySelector?.('.mbt-kok') || gecen < 8000) return 'tamam'; kurtar(); return 'kurtar'; }
  if (T.durum !== 'kose') return 'tamam';
  // 5) Köşede: konum güncel köşe mi, topun kendi konum animasyonu kalmış mı, iç katmanlar saydam mı
  let is = 'tamam';
  const kalan = top.getAnimations?.() || [];
  if (kalan.length) { kalan.forEach((a) => a.cancel()); is = 'yerlestir'; }
  if (koseyeOtur()) is = 'yerlestir';
  if (!aktif && kap) {
    // Bitmiş ama "fill" ile son karede asılı kalmış iç animasyonlar (ışınlanmada saydamlık gibi) temizlenir
    for (const e of [kap, oyun]) e?.getAnimations?.().forEach((a) => { if (a.playState === 'finished' || a.playState === 'paused') { a.cancel(); is = 'yerlestir'; } });
    if (kap.style.opacity || kap.style.transform) { kap.style.opacity = ''; kap.style.transform = ''; is = 'yerlestir'; }
  }
  dugmeGuncelle();
  return is;
}
// Olaylardan gelen denetim: kısa gecikmeyle tek sefer (ardışık resize / visualViewport olayları birleşir)
let bekciZaman = 0;
function bekciZamanla(ms = 120) { clearTimeout(bekciZaman); bekciZaman = zamanla(() => bekci(), ms); }

// Dokunuş: tek dokunuş sohbeti açar (click; klavye de). Uzun basış (≥ 450 ms) gıdıklanma; kayan basış sürükleme,
// bırakınca yaylı fizikle köşeye döner. Gıdıklanma ya da sürüklemeden sonraki 1,5 sn "oyun anı": dokunuşlar sohbet
// açmaz, top yassılır; üç hızlı dokunuşta başı döner. Hareket azaltılmışsa yalnız tek dokunuş vardır.
let basis = null, yut = false, oyunSonu = 0, dokunuslar = [], surukKare = 0;
// 119: sürüklerken parmak kalkma olayı hiç gelmeyebilir (uygulama arka plana gitti, sistem hareketi dokunuşu aldı).
// Yakalama kaybolunca, ekran gizlenince ya da 8 sn hiç hareket olmayınca bırakılmış sayılır; top köşeye döner.
export const SURUKLE_SESSIZ = 8000;
function suruklemeyiBirak() { if (basis) dokunBit({ pointerId: basis.id, type: 'pointercancel' }); }
function dokunBasla(e) {
  yut = false;
  if (azalt() || T.durum !== 'kose' || T.sohbet || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
  const t = performance.now();
  basis = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - konum.x, dy: e.clientY - konum.y, iz: [{ x: e.clientX, y: e.clientY, t }], tur: 'bekle', son: t };
  try { dugme.setPointerCapture(e.pointerId); } catch { /* desteklenmiyor */ }
  basis.zaman = setTimeout(() => {
    if (basis?.tur !== 'bekle') return;
    basis.tur = 'uzun'; oyunSonu = performance.now() + OYUN_PENCERE + 1100;
    oyunDurdur(); oynat(TEPKI.gidikla);
  }, UZUN_BAS);
}
function dokunKay(e) {
  if (!basis || e.pointerId !== basis.id) return;
  basis.son = performance.now();
  basis.iz.push({ x: e.clientX, y: e.clientY, t: basis.son });
  if (basis.iz.length > 12) basis.iz.shift();
  if (basis.tur !== 'surukle' && Math.hypot(e.clientX - basis.x0, e.clientY - basis.y0) >= SURUKLE_ESIK) {
    clearTimeout(basis.zaman); basis.tur = 'surukle';
    oyunDurdur(); suzmeDur(); ipucuGizle();
    T.durum = 'surukle'; T.bakisKilit = true; top.classList.add('tutuldu'); ifade('sasirdi', 60000);
  }
  if (basis.tur === 'surukle' && !surukKare) surukKare = requestAnimationFrame(() => {
    surukKare = 0;
    if (!basis) return;
    const p = basis.iz.at(-1), v = hizBul(basis.iz);
    const { x, y } = sinirla(p.x - basis.dx, p.y - basis.dy, genislik(), innerHeight, BOY);
    bak(Math.max(-7, Math.min(7, v.x / 120)), Math.max(-6, Math.min(6, v.y / 120)));
    yerlestir(x, y, 1.1);
  });
}
function dokunBit(e) {
  if (!basis || e.pointerId !== basis.id) return;
  const b = basis; basis = null; clearTimeout(b.zaman);
  const t = performance.now();
  if (b.tur === 'surukle') { yut = true; oyunSonu = t + OYUN_PENCERE; birak(b); return; }
  if (b.tur === 'uzun') { yut = true; return; }
  if (e.type === 'pointercancel') return;
  if (t < oyunSonu) {
    yut = true; oyunSonu = t + OYUN_PENCERE;
    dokunuslar = [...dokunuslar.filter((x) => t - x <= SERSEM.ms), t];
    if (sersemMi(dokunuslar, t)) { dokunuslar = []; oyunSonu = t + OYUN_PENCERE + 1400; oyunDurdur(); oynat(TEPKI.sersem); }
    else if (!aktif) oynat(TEPKI.boop);
  } else dokunuslar = [t];
}
// Bırakınca: parmağın hızıyla yaylı dönüş (js/mebraHareket.js yayYolu; küçük adımlı yay, kareler tek animasyon)
async function birak(b) {
  const hedef = kose(), ns = nesil;
  T.durum = 'donus'; dugmeGuncelle(); top.classList.remove('tutuldu');
  ifade('gulen', 900);
  const { kareler, ms } = yayYolu({ x: konum.x, y: konum.y }, hizBul(b.iz), hedef);
  const n = Math.max(1, kareler.length - 1);
  const a = top.animate(kareler.map((p, i) => ({ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${(1 + 0.1 * (1 - i / n) ** 2).toFixed(3)})` })), { duration: Math.max(ms, 200), fill: 'forwards' });
  await bitti(a);
  if (ns !== nesil) return; // sohbet açıldı ya da bekçi kurtardı: top artık onların
  // Yay sürerken ekran döndüyse ya da klavye açıldıysa hedef eskimiştir: güncel köşe
  const k = kose();
  yerlestir(k.x, k.y, 1); a.cancel();
  bak(0, 0); kirp(); T.bakisKilit = false;
  if (T.durum === 'donus') { T.durum = 'kose'; suzul(); }
  dugmeGuncelle();
}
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
  // 119: bekçi 3 sn'de bir (yalnız durum okur; köşedeyken bir kez köşe ölçülür)
  const bekciDongu = () => zamanla(() => { try { bekci(); } catch { /* bekçi hiçbir koşulda döngüyü durdurmaz */ } bekciDongu(); }, 3000);
  kirpDongu(); antikDongu(); bekciDongu();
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
  // Klavyeyle (Enter/Boşluk) gelen click'in detail'i 0'dır: her zaman açar. Uzun basış, sürükleme ve oyun anı dokunuşu açmaz.
  dugme.addEventListener('click', (e) => { const y = yut; yut = false; if (y && e.detail !== 0) return; sohbetiAc(); });
  dugme.addEventListener('pointerdown', dokunBasla);
  dugme.addEventListener('pointermove', dokunKay);
  dugme.addEventListener('pointerup', dokunBit);
  dugme.addEventListener('pointercancel', dokunBit);
  dugme.addEventListener('contextmenu', (e) => e.preventDefault());
  dugme.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !T.mesgul && T.durum === 'kose' && !aktif) antik('salla'); });
  ipucu.addEventListener('click', () => { const q = ipucuSoru; ipucuGizle(); sohbetiAc({ soru: q }); });
  addEventListener('pointermove', izle, { passive: true });
  addEventListener('pointerdown', (e) => { if (T.durum === 'tur') turKes = true; izle(e); }, { passive: true });
  let kayZaman = 0;
  addEventListener('scroll', () => {
    if (T.durum === 'tur') turKes = true;
    if (T.sohbet || T.durum === 'surukle' || T.durum === 'rehber') return;
    top.classList.add('kayiyor'); ipucuGizle();
    clearTimeout(kayZaman); kayZaman = setTimeout(() => top.classList.remove('kayiyor'), 320);
  }, { passive: true });
  addEventListener('resize', () => { if (T.durum === 'kose') { const k = kose(); yerlestir(k.x, k.y, 1); dugmeGuncelle(); } bekciZamanla(); });
  // 119/apk-hareket: Android'de görünür alan klavye, dönüş ve sistem çubuklarıyla değişir; uygulamaya dönüşte (WebView
  // görünürlük, sayfa önbelleği, Capacitor 'resume') top denetlenir. Ekran gizliyken CSS animasyonları durur.
  globalThis.visualViewport?.addEventListener?.('resize', () => bekciZamanla(), { passive: true });
  addEventListener('orientationchange', () => bekciZamanla(300));
  addEventListener('pageshow', () => bekciZamanla(60));
  document.addEventListener('resume', () => bekciZamanla(60));
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('sekme-gizli', document.hidden);
    if (document.hidden) { suzmeDur(); suruklemeyiBirak(); return; }
    if (T.durum === 'kose' || T.durum === 'kahraman') suzul();
    bekciZamanla(60);
  });
  dugme.addEventListener('lostpointercapture', (e) => { if (basis && e.pointerId === basis.id) suruklemeyiBirak(); });
  addEventListener('blur', () => { if (basis?.tur === 'surukle') suruklemeyiBirak(); });
  // Telefonun "animasyonları kaldır" ayarı (ya da pil tasarrufu) uygulama açıkken değişirse: yarım hareketler biter,
  // top köşesinde durağan kalır; ayar kapanınca süzülme geri gelir.
  const hm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  hm?.addEventListener?.('change', () => { if (azalt()) kurtar(); else if (T.durum === 'kose') suzul(); });
  donguler();
  olaylariDinle();
}
// Düğme yalnız köşedeyken ve sohbet kapalıyken dokunulur; köşenin üstünde durur
function dugmeGuncelle() {
  if (!dugme) return;
  const k = kose();
  dugme.style.transform = `translate(${k.x}px, ${k.y}px)`;
  dugme.hidden = !(T.gorunur && (T.durum === 'kose' || T.durum === 'surukle') && !T.sohbet);
  // 119: :has() olmayan eski WebView için (css: body.mb-top-var #icerik) sayfa sonu boşluğu
  // 120/hareket: boşluk topun o ekranda olmasına bağlı (gezinti, dönüş, sohbet sırasında değişmez). 119'da düğme her
  // gizlenip açıldığında #icerik'in alt boşluğu değişiyor, bütün sayfa yeniden yerleşiyordu (bırakışta 116 ms'lik kare)
  document.body?.classList?.toggle('mb-top-var', !!T.gorunur);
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
  bekciZamanla(); // her çizimde: top DOM'da, köşede ve görünür mü
}

// Açılış turu: top ortada belirir, etrafa bakar, Bugün'deki kartları her açılışta başka bir sırayla ve yayla
// gezer (bazen küçük bir gösteri), sonra köşeye yayla oturur. Dokunma ya da kaydırma turu keser (top köşeye gider).
async function acilisTuru() {
  // 119: bekçi turu kurtarırsa (bitiş gelmedi, ekran gizlendi) zincir sessizce biter; top zaten köşededir
  try { await turZinciri(nesil); } catch (e) { if (e !== KESIK) throw e; }
}
async function turZinciri(n) {
  T.durum = 'tur'; T.mesgul = true; T.bakisKilit = true; turKes = false; dugmeGuncelle();
  const W = document.documentElement.clientWidth, H = innerHeight;
  const kartlar = [...document.querySelectorAll('#icerik .kart')].map((k) => ({ k, r: k.getBoundingClientRect() }))
    .filter(({ r }) => r.height > 40 && r.top > 40 && r.bottom < H - 60).slice(0, 6);
  yerlestir(W / 2 - BOY / 2, H * 0.4, 0); yuz('bos');
  await bekle(250); dur(n);
  await git([{ x: W / 2 - BOY / 2, y: H * 0.4, s: 1.9, e: EGRI.buyu }], 620); dur(n);
  if (!turKes) { bak(-6, 0); await bekle(380); bak(6, 0); await bekle(380); bak(0, -5); kirp(); await bekle(300); dur(n); }
  const sira = kartlar.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4);
  for (const i of sira) {
    if (turKes) break;
    const { k, r } = kartlar[i];
    const h = { x: Math.max(8, Math.min(W - BOY - 8, r.left + r.width * rast(0.2, 0.8) - BOY / 2)), y: r.top + r.height / 2 - BOY / 2 + rast(-12, 12), s: 1 + Math.random() * 0.25 };
    bak(Math.sign(h.x - konum.x) * 5, Math.sign(h.y - konum.y) * 4);
    const ara = { x: (konum.x + h.x) / 2 + rast(-50, 50), y: Math.min(konum.y, h.y) - 30 - Math.random() * 40, s: h.s * 0.92, o: 0.5 };
    await git(Math.random() < 0.5 ? [ara, h] : [h], rast(480, 700)); dur(n);
    k.classList.add('mb-ziyaret'); setTimeout(() => k.classList.remove('mb-ziyaret'), 900);
    if (turKes) break;
    if (Math.random() < 0.35) await antik(['don', 'salla', 'zipla'][Math.floor(Math.random() * 3)]);
    else await bekle(100);
    dur(n);
  }
  bak(3, 4);
  const k = kose();
  await git([{ x: k.x, y: k.y - 18, s: 0.9, o: 0.8 }, { ...k, e: EGRI.yay }], turKes ? 520 : 760); dur(n);
  koseyeOtur(); // tur sürerken görünür alan değiştiyse (WebView açılışında sistem çubukları) güncel köşe
  bak(0, 0); kirp();
  T.bakisKilit = false; T.mesgul = false; T.turBitti = true;
  if (T.durum === 'tur') T.durum = 'kose';
  dugmeGuncelle(); suzul();
  setTimeout(ipucuGoster, sure(250));
}
// 120/hareket: rehberli tur tetiği (Mebran sohbetindeki "Bana göster" ve diğer ekranlar): modül tembel gelir
globalThis.addEventListener?.('kiloa:mebranTur', (e) => { import('./mebraTur.js').then((m) => m.turBaslat(e?.detail || {})).catch(() => {}); });
// Sohbet ekranı için iç parçalar
export const ogeler = () => ({ top, kap, ic, oyun, gozler, golge, dugme, ipucu });
