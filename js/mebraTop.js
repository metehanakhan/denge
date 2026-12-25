// Mebra topu (docs/tasarim/MEBRA.md §Top): ekranda TEK bir sabit top; konumu translate(x, y) scale(s) ile değişir
// (köşe, açılış turu, gezinti, sohbette karşılama ve başlık). Ölçüler, eğriler ve süreler prototipten
// (.claude/taslak/kiloa-top/top.html). app.js açılışta yükler; sohbet ekranı (mebraEkran.js) tembel gelir.
// Hareket azaltılmışsa top durağandır: tur, süzülme, oyunlar ve göz kırpma yok; uçuşlar anında.
import { store, anahtar } from './store.js';
import { azHareket, titret } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';
import { suHedefi } from './calc.js';
import { agirliklar, hareketSec, TEKRAR_UZAK, zamanDilimi, ruhHali, gunDurumu, aralik, UZUN_BAS, SURUKLE_ESIK, OYUN_PENCERE, SERSEM, sersemMi, sinirla, hizBul, yayYolu, anlik, olayBul, tepkiIfadesi } from './mebraHareket.js';

export const BOY = 56; // topun çapı (px)
export const SURE = { kirpAlt: 2800, kirpUst: 7000, antikAlt: 2000, antikUst: 5000 };
export const EGRI = {
  yay: 'cubic-bezier(.3,1.6,.5,1)', // köşeye oturma
  buyu: 'cubic-bezier(.2,1.5,.4,1)', // turda ortada büyüme
  ucus: 'cubic-bezier(.6,0,.2,1)', // genel uçuş
  kahraman: 'cubic-bezier(.5,0,.15,1.15)', // sohbette karşılamaya
  perde: 'cubic-bezier(.7,0,.2,1)', // sohbet açılış dairesi
  perdeKapa: 'cubic-bezier(.6,0,.3,1)',
};

let top = null, kap, ic, yatis, oyun, yuzYatis, yuzKat, gozler, golge, hale, dugme;
let konum = { x: 0, y: 0, s: 1 };
// durum: 'gizli' | 'tur' | 'kose' | 'gezinti' | 'kahraman' | 'baslik' | 'ucus' | 'surukle' | 'donus' (118: parmakta / yayla köşeye)
// | 'rehber' (rehberli tur) | 'anlat' (kartın yanında anlatıyor: js/mebraAnlat.js)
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
export const kusak = () => nesil; // js/mebraAnlat.js: top hâlâ onun mu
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
  if (!r || !r.height) return { x: W - BOY - 24, y: H - BOY - 24 - kayma, s: 1 };
  return { x: solda ? Math.max(6, r.left + 6) : Math.min(W - BOY - 18, r.right - BOY - 6), y: r.top - BOY - 14 - kayma, s: 1 };
}
// Köşe (yukarı doğru, px): altta düğme kalıyorsa top aynı kenarda boş yere kadar kayar, boşalınca köşeye döner
// (23 Aralık 2026: her yazı boyutunda; top dururken hiçbir düğmeyi kapatmaz). Büyük yazıda sayılardan da kaçar.
let kayma = 0, solda = false; // solda: sağ kenarda hiç boş yer yoksa (sıkışık düğme sütunu) sol kenar
export const KAYMA_UST = 520;
/** taban: kaymasız köşe; engeller: düğme ve sayı kutuları. Şimdiki yer hâlâ boşsa korunur (titremesin); yer yoksa `yok` */
export function kaymaBul(taban, engeller, simdiki = 0, yok = 0, ust = KAYMA_UST) {
  ust = Math.min(ust, taban.y - 64); // ekranın üstüne, başlığa çıkmaz
  const bos = (k, pay) => !topDegerMi({ ...taban, y: taban.y - k }, engeller, pay);
  if (bos(0, 8)) return 0; if (simdiki && simdiki <= ust && bos(simdiki, 4)) return simdiki;
  // Önce yakında, parıltısı da düğmeye değmeyen yer (8 px pay); yoksa sığan yer; dar yerde kıl payına razı
  for (const [pay, en] of [[8, 120], [2, ust], [-2, ust]]) for (let k = 0; k <= Math.min(en, ust); k += 4) if (bos(k, pay)) return k;
  return yok;
}
let yaziOlc = null, yaziOge = null;
// Yazı telefon ayarından büyütülmüş mü: aynı yazı sayfada ve (ayardan etkilenmeyen) tuvalde ölçülür
function buyukYazi() {
  if (yaziOlc && simdi() - yaziOlc.t < 4000) return yaziOlc.b;
  let b = false;
  // Ölçü yazısı topun içinde bir kez durur: her kaydırmadan sonra sayfaya öğe ekleyip silmek bütün sayfayı yeniden hesaplatırdı
  if (!yaziOge?.e.isConnected && top) {
    const c = document.createElement('canvas').getContext?.('2d');
    if (c) {
      const e = document.createElement('span'); e.textContent = '0000000000';
      e.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;font:400 1rem monospace;letter-spacing:0';
      top.append(e); c.font = '400 16px monospace'; yaziOge = { e, w: c.measureText(e.textContent).width };
    }
  }
  if (yaziOge) b = yaziOge.e.offsetWidth / yaziOge.w > 1.1; // offsetWidth: topun büyüyüp küçülmesinden etkilenmez
  yaziOlc = { t: simdi(), b }; return b;
}
// genis: satır boyu düğmeler ("Öğle yemeğine ekle") de sayılır; yarısı alt barın arkasındaysa sayılmaz, liste ekranında yer kalmazsa yalnız küçük düğmelere bakılır
function engelKutulari(genis, sayilar) {
  const alt = document.querySelector('.alt-menu')?.getBoundingClientRect?.().top || innerHeight;
  const l = [...document.querySelectorAll('#icerik :is(button, a[href], input, select, [role="button"], .ok-olc)')].map((e) => [e.getBoundingClientRect(), e.matches('.metin-dugme') ? 12 : 20]).filter(([r, en]) => r.width >= 20 && (r.width <= 220 || (genis && r.top + r.height / 2 < alt)) && r.height >= en && r.height <= 76).map(([r]) => r); // kart boyu düğmeler ve su çubuğunun ince bölmeleri sayılmaz; cümle içindeki bağlantı (satır boyu 20 px'ten az) sayılır
  return [...l, ...(sayilar ? yaziKutulari((t) => /\d/.test(t)) : [])].filter((r) => r.top < alt - 4 && r.bottom > 0); // alt barın kenarından ucu görünen düğme de sayılır
}
// Kayacaksa önce sayıları da açıkta bırakan yer aranır, yoksa yalnız düğmeler; önce sağ kenar, sonra sol
function kaymaHedefi(eski) {
  const yan = solda, taban = (sol) => { solda = sol; kayma = 0; const t = kose(); solda = yan; kayma = eski; return t; };
  const sag = taban(false);
  if (!buyukYazi() && kaymaBul(sag, engelKutulari(true, false), 0, null) === 0) return { k: 0, sol: false }; // köşede düğme yoksa yerinde durur
  for (const [genis, sayilar, ust] of [[true, true, 240], [false, true, 240], [true, false, 240], [false, false, 240], [true, false], [false, false]]) { const k = kaymaBul(sag, engelKutulari(genis, sayilar), yan ? 0 : eski, null, ust); if (k != null) return { k, sol: false }; }
  const k = kaymaBul(taban(true), engelKutulari(false, false), yan ? eski : 0, null);
  return k == null ? { k: 0, sol: false } : { k, sol: true };
}
let kaymaZaman = 0;
async function kaymaGuncelle() {
  if (T.durum !== 'kose' || !document.createTreeWalker) return;
  // Hareketin ortasında yer değişmez; biter bitmez yeniden bakılır (yoksa top bir sonraki kaydırmaya dek düğmenin üstünde kalırdı)
  if (aktif || basis || T.mesgul) { clearTimeout(kaymaZaman); kaymaZaman = zamanla(kaymaGuncelle, 350); return; }
  const { k: yeni, sol } = kaymaHedefi(kayma);
  if (yeni === kayma && sol === solda) return;
  const n = nesil; kayma = yeni; solda = sol; T.durum = 'donus'; suzmeDur(); dugmeGuncelle();
  await git([{ ...kose(), e: EGRI.ucus }], 320); if (n !== nesil || T.durum !== 'donus') return;
  koseyeOtur(); T.durum = 'kose'; suzul(); dugmeGuncelle();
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
  const kf = [{ transform: `translate(${konum.x}px, ${konum.y}px) scale(${konum.s})` }, ...hedefler.map((h) => ({ transform: `translate(${h.x}px, ${h.y}px) scale(${h.s})`, ...(h.op != null ? { opacity: h.op } : {}), ...(h.o != null ? { offset: h.o } : {}), easing: h.e || easing }))];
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
  suzme = ic.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${uykulu ? 2 : -4}px)` }, { transform: 'translateY(0)' }], { duration: uykulu ? 5600 : 4200, iterations: Infinity, easing: 'ease-in-out' });
}
export const suzmeDur = () => { if (suzme?.playState === 'running') yatir(yatis, [ic, yatis]); suzme?.cancel(); };
// Basılma: yassılıp toparlanır (sohbet açılırken)
export function bas() {
  if (azalt()) return;
  hareket(320, [{}, { y: 1, sx: 1.08, sy: 0.91, o: 0.35 }, { sx: 0.98, sy: 1.03, o: 0.7 }, {}]);
}
// 119/apk-hareket: sohbet, top gezinirken (1.18'den beri Bugün şeridi ve "sor" düğmeleri de açar) ya da yayla köşeye
// dönerken açılırsa eski zincir kesilir; top bulunduğu yerde durur, sohbetin uçuşu oradan başlar. Önceden eski zincir
// sohbetin uçuşundan sonra topu köşeye (saklanmada ekran dışına) geri çekiyordu.
export const GECICI = ['gezinti', 'donus', 'surukle', 'anlat'];
export const sohbetKatmani = (acik) => {
  if (acik && GECICI.includes(T.durum)) { kes(); T.durum = 'ucus'; }
  T.sohbet = acik; top?.classList.toggle('sohbette', acik); dugmeGuncelle();
};

// ---------- Oyunlar (boştayken, değişken aralıklarla; son altı hareketten biri yeniden gelmez) ----------
// 119: bireysel translate özelliği Android System WebView 104'ten önce yok; orada gözler transform ile oynar (bakış
// kayması animasyon boyunca durur, bitince CSS geçişiyle geri gelir)
const TRANSLATE_VAR = !!globalThis.CSS?.supports?.('translate', '1px 1px');
export const gozKare = (x, y) => (TRANSLATE_VAR ? { translate: `${x}% ${y}%` } : { transform: `translate(${x}%, ${y}%)` });
// ---------- Hareket kurucu ----------
// Işık, parlama ve gölge yönü sabittir: gövde yalnız kayar, yükselir ve esner; dönen ve kayan yüzdür (.mb-yuz). Gölge
// gövdenin x ve y'sinden hesaplanır, bu yüzden hep topun altında kalır (yükselince küçülüp solar). Her karede aynı
// dönüşüm listesi kullanılır; tarayıcı ara kareleri matrise çevirip bozmaz.
const Y0 = { x: 0, y: 0, sx: 1, sy: 1, r: 0, fx: 0, fy: 0, fs: 1, fo: 1 };
const f2 = (n) => Number(n).toFixed(2);
const YUMUSAK = 'cubic-bezier(.45,.05,.35,1)';
export function kareler(liste) {
  const l = liste.map((k) => ({ ...Y0, ...k }));
  const ek = (k) => ({ ...(k.o != null ? { offset: k.o } : {}), ...(k.e ? { easing: k.e } : {}) });
  return {
    govde: l.map((k) => ({ transform: `translate(${f2(k.x)}px, ${f2(k.y)}px) scale(${k.sx.toFixed(4)}, ${k.sy.toFixed(4)})`, ...ek(k) })),
    yuz: l.map((k) => ({ transform: `translate(${f2(k.fx)}%, ${f2(k.fy)}%) rotate(${f2(k.r)}deg) scale(${k.fs.toFixed(3)}, 1)`, opacity: k.fo, ...ek(k) })),
    golge: l.map((k) => { const h = Math.max(0, -k.y); return { transform: `translate(${f2(k.x)}px, 0px) scale(${(Math.max(0.45, 1 - h / 90) * (0.5 + k.sx / 2)).toFixed(3)}, 1)`, opacity: Number(Math.max(0.35, 1 - h / 75).toFixed(3)), ...ek(k) }; }),
  };
}
function hareket(ms, liste, easing = YUMUSAK) {
  const k = kareler(liste), s = { duration: ms, easing: 'linear' };
  const e = (l) => l.map((x) => ({ easing, ...x }));
  golge.animate(e(k.golge), s); yuzKat?.animate(e(k.yuz), s);
  return oyun.animate(e(k.govde), s);
}
// ---------- Karta geliş ve dönüş (planı js/mebraGelis.js kurar, js/mebraAnlat.js çağırır) ----------
// Yol topun kendisinde, sıçrama ve esneme gövdede, dönüş yüzde ve renk deseninde oynar. Desenin kendi CSS dönüşü sürer,
// tam tur onun üstüne eklenir (composite: add); eklenemeyen eski WebView'da yalnız yüz döner.
export function gel(plan) {
  if (azalt() || !top) { const k = (plan.perde?.at(-1).yol || plan.yol).at(-1); yerlestir(k.x, k.y, k.s); return Promise.resolve(); }
  if (plan.perde) return perdeli(plan.perde);
  if (plan.govde) hareket(plan.ms, plan.govde, 'linear');
  if (plan.desen && 'composite' in (globalThis.KeyframeEffect?.prototype || {})) top.querySelectorAll('.mb-plazma').forEach((e) => e.animate(plan.desen.map((r) => ({ transform: `rotate(${f2(r)}deg)` })), { duration: plan.ms, composite: 'add' }));
  return git(plan.yol, plan.ms, 'linear');
}
// Kartın arkasından: top yerinde dururken iç katman (kap) gider; topa konan kesim çizgisi böylece ekranda sabit kalır ve
// kartın kenarına oturur. Evre bitince top varılan yere konur. Kesilirse kes() ikisini birleştirir.
let perde = null; // { kenar, yon }
const perdeKaldir = () => { perde = null; if (top) top.style.clipPath = ''; };
async function perdeli(evreler) {
  const n = nesil;
  for (const e of evreler) {
    const k = { ...konum }, y = BOY / 2 + (e.kenar - k.y - BOY / 2) / k.s, UZ = 3000;
    perde = { kenar: e.kenar, yon: e.yon };
    top.style.clipPath = e.yon === 'alt' ? `inset(${f2(y)}px -${UZ}px -${UZ}px -${UZ}px)` : `inset(-${UZ}px -${UZ}px ${f2(BOY - y)}px -${UZ}px)`;
    if (e.govde) hareket(e.ms, e.govde, 'linear');
    const a = kap.animate([{ transform: 'translate(0px, 0px) scale(1)' }, ...e.yol.map((h) => ({ transform: `translate(${f2((h.x - k.x) / k.s)}px, ${f2((h.y - k.y) / k.s)}px) scale(${(h.s / k.s).toFixed(4)})`, offset: h.o }))], { duration: e.ms, fill: 'forwards' });
    await bitis(a);
    if (n !== nesil) return;
    const son = e.yol.at(-1);
    yerlestir(son.x, son.y, son.s); a.cancel();
  }
  perdeKaldir();
}
// Eğriyi örnekleyerek kurar; zarf hareketi sıfır hızla başlatıp bitirir (sıçrama yok)
const zarf = (t, k = 0.22) => { const u = Math.min(1, t / k, (1 - t) / k); return u * u * (3 - 2 * u); };
const TAM = Math.PI * 2;
function akis(ms, f, n = Math.max(24, Math.round(ms / 70))) {
  return hareket(ms, Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? {} : f(i / n, zarf(i / n)))), 'linear');
}
// Yer değiştiren hareketler ekranın içine doğru gider (top sağ kenardadır)
const iceri = () => (konum.x + BOY / 2 > genislik() / 2 ? -1 : 1);

const ANTIK = {
  // Kendi çevresinde döner: yüz kenardan kaybolur, öbür kenardan gelir; ışık yerinde kalır
  don: () => {
    const y = iceri();
    return hareket(1500, [{}, { r: y * -4, fx: y * -4, o: 0.14 }, { fx: y * 30, fs: 0.45, fo: 1, y: -3, o: 0.4, e: 'ease-in' }, { fx: y * 40, fs: 0.1, fo: 0, y: -4, o: 0.47, e: 'steps(1, end)' }, { fx: y * -40, fs: 0.1, fo: 0, y: -4, o: 0.53, e: 'ease-out' }, { fx: y * -28, fs: 0.5, fo: 1, y: -3, o: 0.6, e: 'cubic-bezier(.2,.7,.3,1)' }, { fx: y * 3, o: 0.88 }, {}]);
  },
  // Yumuşak tek sekme
  zipla: () => hareket(1050, [{}, { y: 1, sx: 1.06, sy: 0.93, o: 0.2, e: 'cubic-bezier(.2,.6,.35,1)' }, { y: -17, sx: 0.98, sy: 1.03, o: 0.48, e: 'cubic-bezier(.6,0,.8,.5)' }, { y: 0, sx: 1.05, sy: 0.95, o: 0.74 }, { y: -2, sx: 0.995, sy: 1.01, o: 0.87 }, {}]),
  // Sekiz çizer: belirgin, geniş bir sekiz. Merkezi ekranın içine kayar, böylece sağ kenardan taşmaz; yüz gidişe eğilir
  sekiz: () => { const y = iceri(); return akis(3000, (t, z) => { const a = t * TAM; return { x: y * (26 * z + Math.sin(a - Math.PI / 2) * 26 * z), y: Math.sin((a - Math.PI / 2) * 2) * 10 * z - 8 * z, r: y * Math.cos(a - Math.PI / 2) * 13 * z, fx: y * Math.cos(a - Math.PI / 2) * 6 * z }; }, 60); },
  // Yuvarlanır: yüzü tam bir tur dönerek ekranın içine gider, durup göz kırpar, geri yuvarlanır. Işık ve gölge dönmez
  yuvarlan: () => {
    const y = iceri(), yol = Math.min(104, y < 0 ? konum.x - 12 : genislik() - BOY - 12 - konum.x), g = 'cubic-bezier(.45,.05,.3,1)';
    setTimeout(() => { if (T.durum === 'kose') kirp(); }, 1330);
    return hareket(3000, [{ e: 'ease-out' }, { x: y * -3, r: y * -8, o: 0.07, e: g }, { x: y * yol, r: y * 372, o: 0.41, e: 'ease-in-out' }, { x: y * (yol - 3), r: y * 360, o: 0.48, e: 'linear' }, { x: y * (yol - 3), r: y * 360, o: 0.55, e: g }, { x: y * -3, r: y * -10, o: 0.92, e: 'ease-in-out' }, {}]);
  },
  selam: async () => {
    const once = top.dataset.durum;
    yuz('mutlu');
    await bitti(hareket(1300, [{}, { y: -5, r: -11, x: -1, o: 0.22 }, { y: -6, r: 10, x: 1, o: 0.48 }, { y: -4, r: -7, o: 0.72 }, {}]));
    if (top.dataset.durum === 'mutlu') yuz(once === 'mutlu' ? 'bos' : once);
  },
  gozKirp: () => {
    const sag = Math.random() < 0.5 ? 1 : 0, g = gozler.querySelectorAll('.mb-goz')[sag];
    hareket(900, [{}, { r: sag ? 7 : -7, y: -2, o: 0.35 }, { r: sag ? 7 : -7, y: -2, o: 0.6 }, {}]);
    return g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)', offset: 0.3 }, { transform: 'scaleY(.1)', offset: 0.55 }, { transform: 'scaleY(1)' }], { duration: 900, easing: 'ease-in-out' });
  },
  // Köşesinden kalkar, ekranda bir yere süzülür, orada küçük bir şey yapar, köşesine döner (seyrek)
  gezin: async () => {
    if (T.durum !== 'kose') return;
    const n = gezintiBasla(), W = genislik(), k = kose();
    const h = { x: rast(24, Math.max(30, W - BOY - 24)), y: rast(130, Math.max(140, k.y - 90)), s: 1 };
    bak(Math.sign(h.x - konum.x) * 6, Math.sign(h.y - konum.y) * 4);
    await git([{ x: (konum.x + h.x) / 2, y: Math.min(konum.y, h.y) - rast(20, 40), s: 1, o: 0.5, e: 'cubic-bezier(.4,0,.6,.9)' }, { ...h, e: 'cubic-bezier(.3,.2,.3,1)' }], rast(1300, 1700)); dur(n);
    if (!iptal()) { bak(0, 0); await bitti(ANTIK[['nefes', 'gozKirp', 'don', 'zipla'][Math.floor(Math.random() * 4)]]()); dur(n); await bekle(rast(200, 600)); dur(n); }
    await gezintiDon(n);
  },
  // Ekranın kenarına çekilir, yarım çıkıp bakar, köşesine döner (seyrek)
  saklan: async () => {
    if (T.durum !== 'kose') return;
    const n = gezintiBasla();
    const W = genislik(), k = kose(), sag = Math.random() < 0.6, yon = sag ? 1 : -1, y = rast(150, Math.max(160, k.y - 140));
    const gizli = sag ? W + 14 : -BOY - 14, ucta = sag ? W - BOY * 0.55 : -BOY * 0.45;
    bak(yon * 6, 0);
    await uc([{ x: (konum.x + gizli) / 2, y: Math.min(konum.y, y) - 24, s: 1, o: 0.5 }, { x: gizli, y, s: 1 }], 1100); dur(n);
    if (!iptal()) {
      await bekle(rast(500, 900)); dur(n);
      const egik = yuzKat?.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-yon * 12}deg)` }], { duration: 420, fill: 'forwards', easing: 'ease-out' });
      try {
        bak(-yon * 7, 0);
        await uc([{ x: ucta, y, s: 1, e: 'cubic-bezier(.2,.8,.3,1)' }], 620); dur(n);
        kirp(); await bekle(1100); dur(n);
        yuzKat?.animate([{ transform: `rotate(${-yon * 12}deg)` }, { transform: 'rotate(0deg)' }], { duration: 320, easing: 'ease-in-out' });
      } finally { egik?.cancel(); }
    }
    await gezintiDon(n);
  },
  // Ekranın ortasına doğru eğilip merakla bakar (bir gözü büyür)
  merak: async () => {
    const k = T.bakisKilit, n = nesil, y = iceri(); T.bakisKilit = true;
    ifade('merak', 2000); bak(y * 6, -4);
    await bitti(hareket(2100, [{}, { x: y * 5, y: -4, r: y * 9, sx: 1.03, sy: 1.03, o: 0.28 }, { x: y * 6, y: -5, r: y * 11, sx: 1.04, sy: 1.04, o: 0.7 }, {}]));
    kirp(); bak(0, 0); if (n === nesil) T.bakisKilit = k;
  },
  // Etrafa ağır ağır bakınır
  bakin: async () => {
    const k = T.bakisKilit, n = nesil; T.bakisKilit = true;
    const yonler = [[-6, 0], [6, -1], [0, -5]].sort(() => Math.random() - 0.5), adim = 780, D = adim * yonler.length + 500;
    const a = hareket(D, [{}, ...yonler.map(([x, y], i) => ({ x: x * 0.4, y: y * 0.3, r: x * 0.7, o: ((i + 0.6) * adim) / D })), {}]);
    for (const [x, y] of yonler) { bak(x, y); await bekle(adim); }
    kirp(); bak(0, 0); await bitti(a);
    if (n === nesil) T.bakisKilit = k;
  },
  // Uyuklama (yalnız gece): göz kapakları iner, başı öne düşer, uyanıp göz kırpar
  uyukla: async () => {
    ifade('uyku', 5600);
    await bitti(hareket(5600, [{}, { y: 2, sx: 1.03, sy: 0.97, fy: 4, o: 0.3 }, { y: 1, sx: 1.01, sy: 0.995, fy: 3, o: 0.55 }, { y: 3, sx: 1.035, sy: 0.965, fy: 8, r: -4, o: 0.84, e: 'cubic-bezier(.3,.9,.4,1)' }, { y: -2, sx: 0.99, sy: 1.02, fy: -2, o: 0.93 }, {}]));
    ifadeSil('uyku'); kirp();
  },
  esne: async () => {
    ifade('kisik', 2000);
    await bitti(hareket(2300, [{}, { y: -2, sx: 0.95, sy: 1.07, fy: -6, o: 0.42 }, { y: -2, sx: 0.95, sy: 1.08, fy: -7, r: 3, o: 0.62 }, { y: 1, sx: 1.03, sy: 0.97, o: 0.84 }, {}]));
    ifadeSil('kisik'); kirp();
  },
  // Yaprak gibi: usulca yükselir, iki yana salınarak iner
  yaprak: () => { const y = iceri(); return akis(3600, (t, z) => { const kalk = t < 0.28 ? Math.sin((t / 0.28) * Math.PI / 2) : Math.cos(((t - 0.28) / 0.72) * Math.PI / 2); const s = t < 0.28 ? 0 : Math.sin(((t - 0.28) / 0.72) * TAM * 1.5) * (1 - (t - 0.28) / 0.72); return { x: y * s * 11 * z, y: -26 * kalk, r: y * s * 12 * z, fx: y * s * 5 * z }; }); },
  // Kalp atışı: iki çift yumuşak vuruş, ışıma vuruşla parlar
  nabiz: () => {
    const l = [1, 1.055, 1.005, 1.035, 1, 1, 1.055, 1.005, 1.035, 1, 1], o = [0, 0.09, 0.18, 0.27, 0.42, 0.5, 0.59, 0.68, 0.77, 0.92, 1];
    hale?.animate(l.map((s, i) => ({ transform: `scale(${s})`, opacity: s > 1.02 ? 1 : 0.75, offset: o[i] })), { duration: 2100, easing: 'ease-in-out' });
    return hareket(2100, l.map((s, i) => ({ sx: s, sy: s, o: o[i] })), 'ease-in-out');
  },
  // Sürpriz: hapşırık (seyrek)
  hapsir: () => {
    ifade('kisik', 1080); setTimeout(() => { if (top?.dataset.ifade !== 'uyku') ifade('sasirdi', 600); }, 1080);
    return hareket(1900, [{}, { y: -2, sx: 0.98, sy: 1.04, r: -4, fy: -4, o: 0.2 }, { o: 0.3 }, { y: -4, sx: 0.96, sy: 1.06, r: -6, fy: -7, o: 0.5, e: 'cubic-bezier(.8,0,.9,.6)' }, { y: 3, sx: 1.07, sy: 0.93, r: 5, fy: 7, o: 0.58, e: 'cubic-bezier(.2,.8,.3,1)' }, { y: -1, o: 0.76 }, {}]);
  },
  // ---------- Yeni zarif hareketler ----------
  // Derin nefes: göğsü dolar, ışıması açılır, yavaşça bırakır
  nefes: () => {
    hale?.animate([{ transform: 'scale(.96)', opacity: 0.8 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.42 }, { transform: 'scale(.96)', opacity: 0.8 }], { duration: 4200, easing: 'ease-in-out' });
    return hareket(4200, [{}, { y: -3, sx: 1.045, sy: 1.045, fy: -3, o: 0.4, e: 'ease-in-out' }, { y: -3, sx: 1.047, sy: 1.047, fy: -3, o: 0.5, e: 'ease-in-out' }, { y: 1, sx: 1.005, sy: 0.985, fy: 1, o: 0.86, e: 'ease-in-out' }, {}]);
  },
  // Sarkaç: görünmez bir ipte sallanıp durulur
  sarkac: () => akis(3400, (t) => { const g = Math.sin(t * TAM * 2) * (1 - t) ** 1.2 * Math.min(1, t * 6); return { x: g * 9, y: -Math.abs(g) * 3, r: g * 11, fx: g * 3 }; }),
  // Suda yüzer gibi: hafif dalga
  dalga: () => akis(4000, (t, z) => ({ x: Math.sin(t * TAM) * 3 * z, y: (Math.sin(t * TAM * 2) * 3 - 2) * z, r: Math.cos(t * TAM * 2) * 6 * z })),
  // Mutlu gözlerle gülümser, çevresinde üç küçük ışıltı belirir
  isilti: () => {
    ifade('gulen', 1900);
    top.querySelectorAll?.('.mb-isilti i').forEach((e, i) => e.animate([{ transform: 'scale(0) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(0) rotate(30deg)', opacity: 0 }], { duration: 1000, delay: 180 + i * 260, easing: 'ease-in-out', fill: 'backwards' }));
    return hareket(1900, [{}, { y: -3, sx: 1.02, sy: 1.02, r: 4, o: 0.35 }, { y: -3, sx: 1.02, sy: 1.02, r: -3, o: 0.65 }, {}]);
  },
  // Suya düşen damla gibi: hafifçe basılır, çevresine tek bir halka yayılır
  halka: () => {
    top.querySelector?.('.mb-dalga')?.animate([{ transform: 'scale(.98)', opacity: 0 }, { opacity: 0.75, offset: 0.18 }, { transform: 'scale(1.42)', opacity: 0 }], { duration: 1500, delay: 260, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'backwards' });
    return hareket(1500, [{}, { y: 1, sx: 1.05, sy: 0.94, o: 0.22 }, { y: -4, sx: 0.985, sy: 1.02, o: 0.5 }, {}]);
  },
  // Huzur: gözlerini kapatıp hafifçe salınır
  huzur: async () => {
    ifade('yudum', 3000);
    await bitti(hareket(3400, [{}, { x: -2, y: -1, r: -5, sx: 1.015, sy: 1.015, o: 0.3, e: 'ease-in-out' }, { x: 2, y: -1, r: 5, sx: 1.015, sy: 1.015, o: 0.68, e: 'ease-in-out' }, {}]));
    ifadeSil('yudum'); kirp();
  },
  // Parmak ucunda yükselip ileriye bakar
  parmakUcu: async () => {
    const k = T.bakisKilit, n = nesil, y = iceri(); T.bakisKilit = true; bak(y * 5, -6);
    await bitti(hareket(2100, [{}, { sx: 1.03, sy: 0.96, o: 0.14 }, { y: -3, sx: 0.96, sy: 1.08, fy: -5, r: y * 3, o: 0.4 }, { y: -3, sx: 0.96, sy: 1.08, fy: -5, r: y * 4, o: 0.72 }, {}]));
    bak(0, 0); kirp(); if (n === nesil) T.bakisKilit = k;
  },
};
// Kutlama: boşta havuzunda değil, yalnız anlamı olan yerde (hedef, rozet, kutlama cevabı). Yüz bir kez takla atar.
const KUTLAMA = {
  // k: sıçramanın boyu; Mebran'ın açılışında alçak sıçrar, başlığın yazısını örtmez
  takla: (k = 1) => {
    ifade('gulen', 1500);
    return hareket(1500, [{}, { y: 2, sx: 1.08, sy: 0.91, o: 0.14, e: 'cubic-bezier(.2,.6,.4,1)' }, { y: -20 * k, fy: -30, fo: 1, sx: 0.98, sy: 1.03, o: 0.36, e: 'linear' }, { y: -27 * k, fy: -44, fo: 0, o: 0.45, e: 'steps(1, end)' }, { y: -27 * k, fy: 44, fo: 0, o: 0.5, e: 'linear' }, { y: -20 * k, fy: 24, fo: 1, o: 0.58, e: 'cubic-bezier(.5,0,.8,.6)' }, { y: 0, sx: 1.07, sy: 0.92, o: 0.78 }, { y: -3 * k, o: 0.89 }, {}]);
  },
};
export const ANTIKLER = Object.keys(ANTIK);
// Gezinti, sohbet açılırken ya da ekran gizlenince yarıda kesilir
const iptal = () => T.sohbet || document.hidden || !T.gorunur;
function gezintiBasla() { T.durum = 'gezinti'; T.bakisKilit = true; suzmeDur(); dugmeGuncelle(); return nesil; }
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
export function antik(ad, k) {
  const f = ANTIK[ad] || KUTLAMA[ad];
  return f ? oynat(k == null ? f : () => f(k)) : Promise.resolve();
}
export const oynuyor = () => !!aktif;

// ---------- 118/hareket: dokunma tepkileri (boşta havuzunda değil) ----------
const TEPKI = {
  // Uzun basış: gıdıklanır, kıkırdar
  gidikla: () => { ifade('gulen', 1300); titret(8); return akis(1200, (t, z) => ({ x: Math.sin(t * TAM * 4) * 2.2 * z, y: -Math.abs(Math.sin(t * TAM * 4)) * 2.5 * z, r: Math.sin(t * TAM * 4) * 7 * z, sx: 1 + Math.sin(t * TAM * 8) * 0.02 * z, sy: 1 - Math.sin(t * TAM * 8) * 0.02 * z }), 48); },
  // Hızlı ardışık dokunuş: başı döner
  sersem: () => {
    ifade('sersem', 1600);
    gozler.animate(Array.from({ length: 25 }, (_, i) => { const z = zarf(i / 24, 0.15); return gozKare((Math.cos((i * Math.PI) / 4) * 10 * z).toFixed(1), (Math.sin((i * Math.PI) / 4) * 10 * z).toFixed(1)); }), { duration: 1600 });
    return akis(1700, (t) => { const g = Math.sin(t * TAM * 2.5) * (1 - t) * Math.min(1, t * 8); return { x: g * 5, r: g * 13 }; });
  },
  // Oyun anındaki tek dokunuş: "dıt" diye basılır
  boop: () => { kirp(); return hareket(420, [{}, { y: 1, sx: 1.07, sy: 0.92, o: 0.32 }, { y: -1, sx: 0.98, sy: 1.02, o: 0.68 }, {}]); },
  // Uygulama olayları (store değişikliğinin farkı; mebraHareket.olayBul)
  // Su eklendi: gözlerini kapatıp bir yudum alır
  yudum: () => { ifade('yudum', 1300); return hareket(1450, [{}, { y: -2, fy: -5, sx: 0.985, sy: 1.02, o: 0.22 }, { y: -1, sx: 1.045, sy: 1.035, o: 0.55 }, { y: -1, sx: 1.04, sy: 1.03, o: 0.7 }, {}]); },
  // Öğün eklendi: iki kez "tadına bakar", memnun kalır
  tat: () => { ifade('gulen', 1500); return hareket(1500, [{}, { r: -6, fy: 3, sx: 1.03, sy: 0.97, o: 0.18 }, { r: -5, o: 0.32 }, { r: -6, fy: 3, sx: 1.03, sy: 0.97, o: 0.46 }, { r: 5, y: -2, o: 0.7 }, {}]); },
  // Tartı kaydı: küçük sekme ve onaylayan baş sallama
  onay: () => { ifade('gulen', 1100); return hareket(1200, [{}, { y: -8, sx: 0.985, sy: 1.02, o: 0.26 }, { y: 0, sx: 1.04, sy: 0.96, o: 0.46 }, { fy: 9, o: 0.6 }, { fy: 0, o: 0.72 }, { fy: 8, o: 0.85 }, {}]); },
  // Hedef tamamlandı (su hedefi): yükselir, ışıması açılır, ışıltı saçar
  sevinc: () => {
    ifade('gulen', 1700); titret(12);
    hale?.animate([{ transform: 'scale(.96)', opacity: 0.8 }, { transform: 'scale(1.04)', opacity: 1, offset: 0.45 }, { transform: 'scale(.96)', opacity: 0.8 }], { duration: 1600, easing: 'ease-in-out' });
    top.querySelectorAll?.('.mb-isilti i').forEach((e, i) => e.animate([{ transform: 'scale(0) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(0deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(0) rotate(30deg)', opacity: 0 }], { duration: 900, delay: 300 + i * 160, easing: 'ease-in-out', fill: 'backwards' }));
    return hareket(1600, [{}, { y: 2, sx: 1.07, sy: 0.92, o: 0.14, e: 'cubic-bezier(.2,.6,.35,1)' }, { y: -24, r: 7, sx: 0.98, sy: 1.03, o: 0.42, e: 'cubic-bezier(.55,0,.8,.5)' }, { y: 0, r: -5, sx: 1.05, sy: 0.95, o: 0.68 }, { y: -4, r: 3, o: 0.83 }, {}]);
  },
};
const OLAY_TEPKI = { su: 'yudum', ogun: 'tat', tarti: 'onay', hedef: 'sevinc' };

// Başlıktaki top (sohbet): cevap bitince ifade (mebraHareket.tepkiIfadesi) ve varsa cevabın hareketi (mebraEkran RUH).
// Ciddi konularda ('yumusak') gövde kıpırdamaz: yalnız yumuşak bakış ve yavaş göz kırpma. Anlaşılmayan soruda şaşkın
// (baş hafif yana), teşekkür ve iltifatta utangaç (gözler aşağı, yanaklar).
export function tepkiGoster(tepki, { ciddi = false, niyet = '', hareket: hareketAd = '' } = {}) {
  if (azalt() || !top) return Promise.resolve();
  const y = tepkiIfadesi(tepki, { ciddi, niyet });
  if (y) ifade(y, y === 'yumusak' ? 2400 : 1700);
  if (y === 'yumusak') {
    gozler?.querySelectorAll('.mb-goz').forEach((g) => g.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.15)', offset: 0.45 }, { transform: 'scaleY(.15)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 760, delay: 400, easing: 'ease-in-out' }));
    return Promise.resolve();
  }
  if (hareketAd && (ANTIK[hareketAd] || KUTLAMA[hareketAd])) return antik(hareketAd);
  if (y === 'sasirdi') return oynat(() => hareket(1400, [{}, { y: -3, r: -9, sx: 1.02, sy: 1.02, o: 0.28 }, { y: -3, r: -9, sx: 1.02, sy: 1.02, o: 0.68 }, {}]));
  if (y === 'utangac') return oynat(() => hareket(1300, [{}, { r: 7, fy: 3, sx: 0.975, sy: 0.975, o: 0.3 }, { r: -3, fy: 3, sx: 0.98, sy: 0.98, o: 0.65 }, {}]));
  // 120/hareket: cevap geldi, başka hareket yok: küçük bir sevinç sıçraması (yassılır, sekip toparlanır)
  return oynat(SICRA);
}
export const SICRA = () => hareket(620, [{}, { y: 1, sx: 1.05, sy: 0.94, o: 0.18 }, { y: -8, sx: 0.98, sy: 1.03, o: 0.48 }, { y: 0, sx: 1.04, sy: 0.96, o: 0.76 }, {}]);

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
// Kesilen hareket sıçramaz: o anki duruş dış katmana (.mb-yatis) alınır ve 220 ms'de yerine oturur.
const yatir = (kat, ogelerL) => {
  if (!kat?.animate || azalt() || typeof DOMMatrixReadOnly !== 'function') return;
  try {
    const m = ogelerL.reduce((x, e) => { const v = e && getComputedStyle(e).transform; return v && v !== 'none' ? x.multiply(new DOMMatrixReadOnly(v)) : x; }, new DOMMatrixReadOnly());
    if (Math.hypot(m.e, m.f) < 0.4 && Math.abs(m.a - 1) < 0.01 && Math.abs(m.b) < 0.01) return;
    kat.animate([{ transform: m.toString() }, { transform: 'matrix(1, 0, 0, 1, 0, 0)' }], { duration: 220, easing: 'cubic-bezier(.3,.6,.3,1)' });
  } catch { /* ölçülemezse doğrudan yerine gelir */ }
};
function oyunDurdur() {
  yatir(yatis, [yatis, oyun]); yatir(yuzYatis, [yuzYatis, yuzKat]);
  [oyun, yuzKat, golge, gozler, kap, hale, ...(top?.querySelectorAll?.('.mb-dalga, .mb-isilti i') || [])].forEach((e) => e?.getAnimations?.().forEach((a) => a.cancel())); ifade(null);
}

// ---------- 119/apk-hareket: kesme, kurtarma ve bekçi ("top asla kaybolmaz") ----------
// Topun ekranda göründüğü yer (uçuş ortasında konum değişkeni henüz güncellenmemiştir)
function gorselKonum() {
  try {
    const t = getComputedStyle(top).transform;
    if (!t || t === 'none' || typeof DOMMatrixReadOnly !== 'function') return null;
    const m = new DOMMatrixReadOnly(t), g = { x: m.m41, y: m.m42, s: Math.hypot(m.a, m.b) || 1, op: Number(getComputedStyle(top).opacity) };
    if (!perde) return g;
    // Kartın arkasından gelirken yer değiştiren iç katmandır; kenarın arkasında kalan pay kadar saydam sayılır
    const v = getComputedStyle(kap).transform, i = new DOMMatrixReadOnly(v === 'none' ? undefined : v), s = g.s * (Math.hypot(i.a, i.b) || 1), r = (BOY / 2) * s;
    const p = { x: g.x + g.s * i.m41, y: g.y + g.s * i.m42, s }, acik = ((p.y + BOY / 2 - perde.kenar) * (perde.yon === 'alt' ? 1 : -1) + r) / (2 * r);
    return { ...p, op: Math.min(1, Math.max(0, acik)) };
  } catch { return null; }
}
// Bütün zincirleri keser: kuşak artar, top ekranda durduğu yerde sabitlenir, animasyonları ve sürükleme biter
export function kes() {
  nesil++;
  if (!top) return;
  const g = gorselKonum();
  top.getAnimations?.().forEach((a) => a.cancel());
  oyunDurdur(); suzmeDur(); perdeKaldir();
  if (g && Number.isFinite(g.x) && Number.isFinite(g.y)) yerlestir(g.x, g.y, g.s);
  // Kaybolurken ya da kartın arkasındayken kesildiyse birden belirmez, yolda yumuşakça görünür
  if (g?.op < 0.97 && !azalt()) kap?.animate?.([{ opacity: g.op }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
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
  // 1) DOM'da mı: bir çizim body'yi boşalttıysa top ve düğme geri eklenir
  for (const e of [top, dugme]) if (e && !e.isConnected) document.body.append(e);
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
  // Kartın yanında anlatırken top oradadır; balonu yoksa (dönüş yarıda kaldı) köşeye
  if (T.durum === 'anlat') { if (document.querySelector?.('.mb-anlat:not(.gidiyor)') || gecen < 8000) return 'tamam'; kurtar(); return 'kurtar'; }
  if (T.durum !== 'kose') return 'tamam';
  // 5) Köşede: konum güncel köşe mi, topun kendi konum animasyonu kalmış mı, iç katmanlar saydam mı
  let is = 'tamam';
  const kalan = top.getAnimations?.() || [];
  if (kalan.length) { kalan.forEach((a) => a.cancel()); is = 'yerlestir'; }
  if (koseyeOtur()) is = 'yerlestir';
  if (!aktif && kap) {
    // Bitmiş ama "fill" ile son karede asılı kalmış iç animasyonlar (ışınlanmada saydamlık gibi) temizlenir
    for (const e of [kap, oyun, yuzKat]) e?.getAnimations?.().forEach((a) => { if (a.playState === 'finished' || a.playState === 'paused') { a.cancel(); is = 'yerlestir'; } });
    if (kap.style.opacity || kap.style.transform) { kap.style.opacity = ''; kap.style.transform = ''; is = 'yerlestir'; }
  }
  dugmeGuncelle();
  kaymaGuncelle();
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
    oyunDurdur(); suzmeDur();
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
let sonlar = []; // son oynayan hareketler: yakın zamanda görülen yeniden gelmez
function rastgeleAntik() {
  const { zaman, ruh } = ruhBul();
  const ad = hareketSec(agirliklar({ zaman, ruh, kose: T.durum === 'kose' }), sonlar);
  sonlar = [ad, ...sonlar].slice(0, TEKRAR_UZAK);
  return ad;
}
let sonDokunus = 0;
const bostaMi = () => top && !T.mesgul && !aktif && top.dataset.durum === 'bos' && !top.dataset.ifade && (T.durum === 'kose' || T.durum === 'kahraman') && !document.hidden
  && (T.sohbet || (T.gorunur && !document.body.classList.contains('kilitli') && !top.classList.contains('kayiyor')));
function donguler() {
  const kirpDongu = () => zamanla(() => { if (bostaMi()) { kirp(); if (Math.random() < 0.3) setTimeout(kirp, 220); } kirpDongu(); }, rast(SURE.kirpAlt, SURE.kirpUst));
  // Aralık sakin ve değişken (mebraHareket.aralik); kullanıcı az önce dokunduysa ya da kaydırdıysa o tur atlanır
  const antikDongu = () => { const [a, b] = aralik(ruhGuncelle()?.zaman); zamanla(async () => { if (bostaMi() && !azalt() && simdi() - sonDokunus > 2500) await antik(rastgeleAntik()); antikDongu(); }, rast(a, b)); };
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

// ---------- Kutlama anı ----------
// Kendiliğinden konuşan ipucu balonu kaldırıldı (kullanıcı isteği, 22 Aralık): bilgiyi Mebran yalnız dokununca anlatır
// (js/mebraAnlat.js). 1.17 kutlama anında (hedef, seri, rozet; js/mebraAnlar.js) top yine sessizce taklasını atar: her an
// bir kez, bir açılışta günde en çok bir; cümlesi sohbetin karşılamasında ve rozet penceresinde.
let kutlananGun = '';
export async function kutlamaHareketi() {
  const uygun = () => T.durum === 'kose' && !T.sohbet && T.gorunur && !azalt() && !document.body.classList.contains('kilitli');
  const bugun = anahtar();
  if (!top || !uygun() || kutlananGun === bugun) return false;
  const A = await import('./mebraAnlar.js').catch(() => null);
  if (!A || !uygun()) return false;
  const an = A.kutlamaBekleyen(store.get(), bugun, 't');
  if (!an) return false;
  kutlananGun = bugun;
  store.sessiz((s) => { A.anlarKayit(s, A.kutlamaKaydi(an, 't', bugun)); });
  await antik('takla');
  return true;
}

// ---------- Kurulum ----------
const html = `<div class="mb-top-kap"><div class="mb-top-ic"><div class="mb-golge"></div><div class="mb-yatis"><div class="mb-oyun"><div class="mb-hale"></div><div class="mb-dalga"></div><div class="mb-halka"></div><div class="mb-kure"><div class="mb-plazma mb-p1"></div><div class="mb-plazma mb-p2"></div><div class="mb-kabuk"></div><div class="mb-parlama"></div></div><div class="mb-yuz-yatis"><div class="mb-yuz"><div class="mb-gozler"><i class="mb-goz"></i><i class="mb-goz"></i></div><div class="mb-yanaklar"><i class="mb-yanak"></i><i class="mb-yanak"></i></div></div></div><div class="mb-isilti"><i></i><i></i><i></i></div></div></div></div></div>`;
function olustur() {
  top = document.createElement('div');
  top.className = 'mb-top';
  top.dataset.durum = 'bos';
  top.setAttribute('aria-hidden', 'true');
  top.innerHTML = html;
  kap = top.firstElementChild; ic = kap.firstElementChild; yatis = top.querySelector('.mb-yatis'); yuzYatis = top.querySelector('.mb-yuz-yatis'); yuzKat = top.querySelector('.mb-yuz'); oyun = ic.querySelector('.mb-oyun'); gozler = top.querySelector('.mb-gozler'); golge = top.querySelector('.mb-golge'); hale = top.querySelector('.mb-hale');
  dugme = document.createElement('button');
  dugme.type = 'button';
  dugme.className = 'mb-top-dugme';
  dugme.setAttribute('aria-label', `${ASISTAN_ADI}: asistanı aç`);
  document.body.append(top, dugme);
  // Klavyeyle (Enter/Boşluk) gelen click'in detail'i 0'dır: her zaman açar. Uzun basış, sürükleme ve oyun anı dokunuşu açmaz.
  dugme.addEventListener('click', (e) => { const y = yut; yut = false; if (y && e.detail !== 0) return; sohbetiAc(); });
  dugme.addEventListener('pointerdown', dokunBasla);
  dugme.addEventListener('pointermove', dokunKay);
  dugme.addEventListener('pointerup', dokunBit);
  dugme.addEventListener('pointercancel', dokunBit);
  dugme.addEventListener('contextmenu', (e) => e.preventDefault());
  dugme.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !T.mesgul && T.durum === 'kose' && !aktif) antik('gozKirp'); });
  addEventListener('pointermove', izle, { passive: true });
  addEventListener('pointerdown', (e) => { sonDokunus = simdi(); if (T.durum === 'tur') turKes = true; izle(e); }, { passive: true });
  let kayZaman = 0;
  addEventListener('scroll', () => {
    sonDokunus = simdi();
    if (T.durum === 'tur') turKes = true;
    if (T.sohbet || T.durum === 'surukle' || T.durum === 'rehber' || T.durum === 'anlat') return;
    top.classList.add('kayiyor');
    clearTimeout(kayZaman); kayZaman = setTimeout(() => { top.classList.remove('kayiyor'); bekciZamanla(); }, 320);
  }, { passive: true });
  addEventListener('resize', () => { if (T.durum === 'kose') { const k = kose(); yerlestir(k.x, k.y, 1); dugmeGuncelle(); } bekciZamanla(); });
  // 119/apk-hareket: Android'de görünür alan klavye, dönüş ve sistem çubuklarıyla değişir; uygulamaya dönüşte (WebView
  // görünürlük, sayfa önbelleği, Capacitor 'resume') top denetlenir. Ekran gizliyken CSS animasyonları durur.
  globalThis.visualViewport?.addEventListener?.('resize', () => bekciZamanla(), { passive: true });
  addEventListener('orientationchange', () => bekciZamanla(300));
  // Sonradan gelen kart sayfayı uzatırsa topun altına yeni bir düğme gelmiş olabilir
  const govde = document.querySelector('#icerik'); if (govde && globalThis.ResizeObserver) new ResizeObserver(() => bekciZamanla(320)).observe(govde);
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
  if ((T.mesgul && T.durum !== 'tur') || T.sohbet) return Promise.resolve();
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
    // Tur ilk karelerden sonra başlar; o ana dek top yersizdi ve sol üstte tarihin üstünde tam boy duruyordu (Safari'de açıkça görünüyor)
    const k = kose();
    if (!T.turBitti && rota === 'bugun' && !azalt()) { yerlestir(k.x, k.y, 0); requestAnimationFrame(() => requestAnimationFrame(acilisTuru)); }
    else { yerlestir(k.x, k.y, 1); T.durum = 'kose'; T.turBitti = true; suzul(); setTimeout(kutlamaHareketi, 1100); }
  }
  ruhGuncelle();
  dugmeGuncelle();
  bekciZamanla(); // her çizimde: top DOM'da, köşede ve görünür mü
}

// Turda durulacak yer: top yazının ve sayının üstünde durmaz (büyük yazıda kalori sayısını kapatıyordu).
// yazilar: ekrandaki yazıların kutuları; adaylar sırayla denenir, top + 4 px pay hiçbirine değmiyorsa seçilir.
const arala = (v, a, b) => Math.max(a, Math.min(b, v));
export const topDegerMi = (h, yazilar, pay = 4) => {
  const o = BOY / 2, y = o * h.s + pay, cx = h.x + o, cy = h.y + o;
  return yazilar.some((r) => Math.hypot(cx - arala(cx, r.left, r.right), cy - arala(cy, r.top, r.bottom)) < y);
};
export const bosYer = (adaylar, yazilar) => adaylar.find((h) => !topDegerMi(h, yazilar)) || null;
function yaziKutulari(uyar = () => true) {
  const l = [], w = document.createTreeWalker(document.querySelector('#icerik') || document.body, NodeFilter.SHOW_TEXT), a = document.createRange();
  while (w.nextNode()) {
    if (!w.currentNode.data.trim() || !uyar(w.currentNode.data)) continue;
    a.selectNodeContents(w.currentNode);
    for (const r of a.getClientRects()) if (r.width > 2 && r.bottom > 0 && r.top < innerHeight) l.push(r);
  }
  return l;
}
// Başlangıç: ortaya en yakın boş yer; sığmazsa top küçülür
function turBaslangici(W, H, yazilar) {
  for (const s of [1.9, 1.5, 1.2, 1]) {
    const l = [], o = BOY / 2, pay = o * s + 6;
    for (let y = pay + 40; y < H - 90 - pay; y += 14) for (let x = pay; x <= W - pay; x += 14) l.push({ x: x - o, y: y - o, s, u: Math.hypot(x - W / 2, y - o - H * 0.4) });
    const h = bosYer(l.sort((a, b) => a.u - b.u), yazilar); if (h) return h;
  }
  return null;
}

// Açılış turu: top ortaya yakın boş bir yerde belirir, etrafa bakar, Bugün'deki kartları her açılışta başka bir sırayla ve yayla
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
  const yazilar = yaziKutulari(), bas = turBaslangici(W, H, yazilar) || { ...kose(), s: 1 };
  yerlestir(bas.x, bas.y, 0); yuz('bos');
  await bekle(250); dur(n);
  await git([{ x: bas.x, y: bas.y, s: bas.s, e: EGRI.buyu }], 620); dur(n);
  if (!turKes) { bak(-6, 0); await bekle(380); bak(6, 0); await bekle(380); bak(0, -5); kirp(); await bekle(300); dur(n); }
  const sira = kartlar.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4);
  for (const i of sira) {
    if (turKes) break;
    const { k, r } = kartlar[i];
    const h = bosYer(Array.from({ length: 60 }, (_, j) => ({ x: arala(r.left + r.width * rast(0.08, 0.92) - BOY / 2, 8, W - BOY - 8), y: r.top + r.height * rast(0.1, 0.9) - BOY / 2, s: j < 30 ? 1 + Math.random() * 0.25 : 0.8 })), yazilar);
    if (!h) continue; // kartta yazısız yer yok: uğramaz
    bak(Math.sign(h.x - konum.x) * 5, Math.sign(h.y - konum.y) * 4);
    const ara = { x: (konum.x + h.x) / 2 + rast(-50, 50), y: Math.min(konum.y, h.y) - 30 - Math.random() * 40, s: h.s * 0.92, o: 0.5 };
    await git(Math.random() < 0.5 ? [ara, h] : [h], rast(480, 700)); dur(n);
    k.classList.add('mb-ziyaret'); setTimeout(() => k.classList.remove('mb-ziyaret'), 900);
    if (turKes) break;
    if (Math.random() < 0.35) await antik(['don', 'gozKirp', 'zipla'][Math.floor(Math.random() * 3)]);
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
  setTimeout(kutlamaHareketi, sure(750));
}
// 120/hareket: rehberli tur tetiği (Mebran sohbetindeki "Bana göster" ve diğer ekranlar): modül tembel gelir
globalThis.addEventListener?.('kiloa:mebranTur', (e) => { import('./mebraTur.js').then((m) => m.turBaslat(e?.detail || {})).catch(() => {}); });
// Sohbet ekranı için iç parçalar
export const ogeler = () => ({ top, kap, ic, oyun, gozler, golge, dugme });
