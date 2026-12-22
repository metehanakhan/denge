// Mebra topunun hareket beyni (118/hareket): DOM'suz saf işlevler. Çizim js/mebraTop.js'te (Web Animations API,
// yalnız transform ve opacity). Burada: hareket havuzu ve ağırlıkları, saate ve güne göre ruh hâli, ağırlıklı rastgele
// seçim (aynısı art arda gelmez), uygulama olaylarının farkı (su, öğün, tartı, hedef), dokunuş türü ve sürükleyip
// bırakınca köşeye yaylı dönüş. Veriyi yalnız okur, yazmaz.

// Ağırlık basamakları: sık, normal, az, nadir ("sürpriz" hareketler en seyrek)
export const SIK = 3, NORMAL = 2, AZ = 1, NADIR = 0.5;
// Etiketler: enerjik (sabah ve neşeli günde artar, gece azalır), sakin (gece artar), merak (kayıt yokken artar),
// nese (neşeli günde artar), uyku (uykulu saatlerde artar), surpriz (nadir), kose (yalnız köşedeyken: ekranda yer
// değiştirir ya da çok yer kaplar), gece (yalnız 23–06 arası).
// t: hareketin türü; aynı türden iki hareket art arda gelmez (iki zıplama, iki salınım peş peşe tekdüze görünür).
export const HAREKETLER = {
  nefes: { a: SIK, e: ['sakin'], t: 'nefes' }, // derin nefes
  dalga: { a: NORMAL, e: ['sakin'], t: 'salinim' }, // suda yüzer gibi
  sarkac: { a: NORMAL, e: ['sakin'], t: 'salinim' }, // ipte sallanıp durulur
  huzur: { a: NORMAL, e: ['sakin', 'nese'], t: 'nefes' }, // gözlerini kapatıp salınır
  parmakUcu: { a: NORMAL, e: ['merak'], t: 'bakis' }, // yükselip ileriye bakar
  isilti: { a: AZ, e: ['nese'], t: 'isik' }, // gülümser, üç ışıltı
  halka: { a: NORMAL, e: [], t: 'isik' }, // tek halka yayılır
  don: { a: NORMAL, e: ['enerjik'], t: 'donus' }, // yüzü çevresinde döner, ışığı yerinde
  zipla: { a: NORMAL, e: ['enerjik'], t: 'yukari' }, // yumuşak tek sekme
  sekiz: { a: NORMAL, e: ['kose'], t: 'salinim' }, // geniş bir sekiz çizer (kullanıcı isteğiyle belirgin)
  yuvarlan: { a: NORMAL, e: ['enerjik', 'kose'], t: 'donus' }, // yüzü tam tur dönerek yuvarlanıp gelir (kullanıcı isteği)
  selam: { a: AZ, e: ['nese'], t: 'yukari' },
  gozKirp: { a: NORMAL, e: ['sakin', 'nese'], t: 'bakis' },
  merak: { a: NORMAL, e: ['merak'], t: 'bakis' }, // öne eğilip merakla bakar
  bakin: { a: NORMAL, e: ['merak', 'sakin'], t: 'bakis' }, // etrafa ağır ağır bakınır
  yaprak: { a: AZ, e: ['sakin', 'kose'], t: 'yukari' }, // yaprak gibi süzülerek iner
  nabiz: { a: AZ, e: ['sakin', 'nese'], t: 'nefes' }, // kalp atışı
  uyukla: { a: SIK, e: ['gece', 'sakin', 'uyku'], t: 'uyku' }, // göz kapakları iner, başı düşer
  esne: { a: AZ, e: ['sakin', 'uyku'], t: 'uyku' },
  gezin: { a: NADIR, e: ['kose', 'merak'], t: 'gezi' }, // ekranda bir yere süzülüp döner
  saklan: { a: NADIR, e: ['kose', 'merak', 'surpriz'], t: 'gezi' }, // ekran kenarından bakar
  hapsir: { a: NADIR, e: ['surpriz'], t: 'surpriz' },
};
export const HAREKET_ADLARI = Object.keys(HAREKETLER);

// ---------- Saat ve gün → ruh hâli ----------
export function zamanDilimi(saat) {
  if (saat >= 23 || saat < 6) return 'gece';
  if (saat < 11) return 'sabah';
  if (saat < 18) return 'oglen';
  return 'aksam';
}
export const KAYITSIZ_GUN = 2; // bu kadar gündür öğün yazılmadıysa top meraklı bakar
const gunNo = (a) => { const [y, m, g] = a.split('-').map(Number); return Date.UTC(y, m - 1, g) / 86400000; };
const kalemSay = (g) => Object.values(g?.ogun || {}).reduce((t, l) => t + (Array.isArray(l) ? l.length : 0), 0);
// Günün durumu (yalnız okur): bugün kayıt var mı, su hedefi tamam mı, kaç gündür öğün yazılmadı
export function gunDurumu(s, bugun, suHedefMl = 0) {
  const g = s?.gunler?.[bugun];
  const kalem = kalemSay(g);
  const tarti = s?.tarti || [];
  const kayitVar = kalem > 0 || tarti.some((x) => x.t === bugun);
  let son = null;
  for (const [a, x] of Object.entries(s?.gunler || {})) if (a <= bugun && (!son || a > son) && kalemSay(x) > 0) son = a;
  return { kayitVar, kalem, su: g?.su || 0, suTamam: suHedefMl > 0 && (g?.su || 0) >= suHedefMl, kayitsizGun: son ? gunNo(bugun) - gunNo(son) : Infinity };
}
// ruh: 'uykulu' (gece) | 'neseli' (su hedefi tamam ve kayıt var) | 'merakli' (uzun süredir öğün yok) | 'normal'
export function ruhHali(saat, gun = {}) {
  const zaman = zamanDilimi(saat);
  let ruh = 'normal';
  if (zaman === 'gece') ruh = 'uykulu';
  else if (gun.suTamam && gun.kayitVar) ruh = 'neseli';
  else if ((gun.kayitsizGun ?? 0) >= KAYITSIZ_GUN) ruh = 'merakli';
  return { zaman, ruh };
}
// Boşta oyun aralığı (ms): sakin ve değişken. Top sürekli kıpırdamaz; iki hareket arasında okumaya yer kalır.
export function aralik(zaman) {
  if (zaman === 'sabah') return [4000, 10000];
  if (zaman === 'gece') return [8000, 18000];
  if (zaman === 'aksam') return [6000, 14000];
  return [5000, 12000];
}

// ---------- Ağırlıklı rastgele seçim ----------
export function agirliklar({ zaman = 'oglen', ruh = 'normal', kose = true } = {}) {
  const m = new Map();
  for (const [ad, h] of Object.entries(HAREKETLER)) {
    const e = (x) => h.e.includes(x);
    if (!kose && e('kose')) continue;
    if (e('gece') && zaman !== 'gece') continue;
    let w = h.a;
    if (zaman === 'sabah') { if (e('enerjik')) w *= 2; if (e('uyku')) w *= 0.6; }
    if (zaman === 'aksam') { if (e('enerjik')) w *= 0.7; if (e('sakin')) w *= 1.3; }
    if (zaman === 'gece') { if (e('enerjik')) w *= 0.15; if (e('sakin')) w *= 2.5; if (e('surpriz')) w *= 0.3; if (ad === 'gezin') w *= 0.3; }
    if (zaman !== 'gece' && e('uyku') && !e('gece')) w *= 0.5;
    if (ruh === 'uykulu' && e('uyku')) w *= 2;
    if (ruh === 'neseli') { if (e('nese')) w *= 2; if (e('enerjik')) w *= 1.4; }
    if (ruh === 'merakli' && e('merak')) w *= 3;
    m.set(ad, w);
  }
  return m;
}
// Ağırlıklı rastgele. son: en yeni hareket başta olacak şekilde son oynayanlar (ya da tek ad). Listedekiler ve en son
// oynayanla aynı türden olanlar havuzdan çıkar; böylece aynı ya da birbirine benzeyen iki hareket art arda görülmez.
export const TEKRAR_UZAK = 6;
export function hareketSec(agirlik, son = '', rnd = Math.random) {
  const sonlar = (Array.isArray(son) ? son : [son]).filter(Boolean);
  const hepsi = [...agirlik].filter(([, w]) => w > 0), tur = HAREKETLER[sonlar[0]]?.t;
  let l = hepsi.filter(([ad]) => !sonlar.includes(ad) && (!tur || HAREKETLER[ad]?.t !== tur));
  if (!l.length) l = hepsi.filter(([ad]) => ad !== sonlar[0]);
  if (!l.length) return sonlar[0] || '';
  const toplam = l.reduce((t, [, w]) => t + w, 0);
  let r = rnd() * toplam;
  for (const [ad, w] of l) { r -= w; if (r < 0) return ad; }
  return l.at(-1)[0];
}
// Tohumlu rastgele (testler için; mulberry32)
export function tohumlu(tohum = 1) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Uygulama olayları: iki anlık görüntünün farkı ----------
export function anlik(s, bugun, suHedefMl = 0) {
  const g = s?.gunler?.[bugun];
  const tarti = s?.tarti || [];
  const t = tarti.at(-1);
  return { gun: bugun, su: g?.su || 0, kalem: kalemSay(g), tartiN: tarti.length, tarti: t ? `${t.t}:${t.kg}` : '', suTamam: suHedefMl > 0 && (g?.su || 0) >= suHedefMl };
}
// 'hedef' (su hedefi bu değişiklikle tamamlandı) | 'tarti' | 'ogun' | 'su' | null. Gün değiştiyse ya da toplu bir
// değişiklikse (yedekten geri yükleme, sıfırlama) tepki yok.
export function olayBul(once, simdi) {
  if (!once || !simdi || once.gun !== simdi.gun) return null;
  const dTarti = simdi.tartiN - once.tartiN, dKalem = simdi.kalem - once.kalem, dSu = simdi.su - once.su;
  if (dTarti < 0 || dTarti > 1 || dKalem < 0 || dKalem > 12 || dSu > 1500) return null;
  if (simdi.suTamam && !once.suTamam && dSu > 0) return 'hedef';
  if (simdi.tarti && simdi.tarti !== once.tarti) return 'tarti';
  if (dKalem > 0) return 'ogun';
  if (dSu > 0) return 'su';
  return null;
}

// ---------- Başlıktaki top (sohbette): cevabın tepki alanı ve niyetinden yüz ifadesi ----------
// Yalnız var olan tepki değerleri (mutlu, goz, kutlama, selam, yumusak) ve niyet adları okunur; cevaplara dokunulmaz.
const TEPKI_YUZ = { mutlu: 'gulen', goz: 'gulen', kutlama: 'gulen', yumusak: 'yumusak' };
const UTANGAC = new Set(['tesekkur', 'iltifat', 'sevgi']);
const SASKIN = new Set(['bilinmeyen', 'belirsiz']);
export function tepkiIfadesi(tepki, { ciddi = false, niyet = '' } = {}) {
  if (ciddi || tepki === 'yumusak') return 'yumusak';
  if (UTANGAC.has(niyet)) return 'utangac';
  if (SASKIN.has(niyet)) return 'sasirdi';
  return TEPKI_YUZ[tepki] || null;
}

// ---------- Dokunuş ----------
export const UZUN_BAS = 450; // ms: gıdıklanma
export const SURUKLE_ESIK = 8; // px: bu kadar kayan basış sürüklemedir
export const OYUN_PENCERE = 1500; // ms: gıdıklanma ya da sürüklemeden sonra dokunuşlar oyun sayılır (sohbet açmaz)
export const SERSEM = { n: 3, ms: 1200 }; // 1,2 sn içinde 3 dokunuş: başı döner
export function dokunusTuru(ms, yol) {
  if (yol >= SURUKLE_ESIK) return 'surukle';
  if (ms >= UZUN_BAS) return 'uzun';
  return 'dokun';
}
export const sersemMi = (zamanlar, simdi) => zamanlar.filter((t) => simdi - t <= SERSEM.ms).length >= SERSEM.n;

// ---------- Sürükleme ve yaylı dönüş ----------
export function sinirla(x, y, W, H, boy = 56, pay = 4) {
  return { x: Math.min(W - boy - pay, Math.max(pay, x)), y: Math.min(H - boy - pay, Math.max(pay, y)) };
}
// Parmağın son ~100 ms'lik izinden hız (px/sn), en çok 2500
export function hizBul(iz) {
  if (!iz || iz.length < 2) return { x: 0, y: 0 };
  const son = iz.at(-1);
  const ilk = iz.find((p) => son.t - p.t <= 100) || iz[0];
  const dt = (son.t - ilk.t) / 1000;
  if (dt <= 0) return { x: 0, y: 0 };
  let vx = (son.x - ilk.x) / dt, vy = (son.y - ilk.y) / dt;
  const v = Math.hypot(vx, vy), en = 2500;
  if (v > en) { vx *= en / v; vy *= en / v; }
  return { x: vx, y: vy };
}
// Kritik altı sönümlü yay (oran ≈ 0,6: bir kez hafif geçip oturur); küçük adım (dt = 1/240 sn), 60 karede bir örnek.
export const YAY = { k: 170, c: 16, dt: 1 / 240, kare: 1 / 60, enCok: 1.6, esik: 0.35 };
export function yayYolu(bas, hiz, hedef, o = YAY) {
  let x = bas.x, y = bas.y, vx = hiz?.x || 0, vy = hiz?.y || 0, t = 0, ornek = 0;
  const kareler = [{ x, y }];
  while (t < o.enCok) {
    const ax = -o.k * (x - hedef.x) - o.c * vx, ay = -o.k * (y - hedef.y) - o.c * vy;
    vx += ax * o.dt; vy += ay * o.dt; // yarı örtük Euler: önce hız, sonra konum
    x += vx * o.dt; y += vy * o.dt;
    t += o.dt; ornek += o.dt;
    if (ornek >= o.kare - 1e-9) { ornek = 0; kareler.push({ x, y }); }
    if (Math.hypot(x - hedef.x, y - hedef.y) < o.esik && Math.hypot(vx, vy) < o.esik * 20) break;
  }
  kareler.push({ x: hedef.x, y: hedef.y });
  return { kareler, ms: Math.round((kareler.length - 1) * o.kare * 1000) };
}
