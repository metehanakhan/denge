// Sohbet ekranının canlılığı için SAF işlevler (118/ekran; docs/tasarim/MEBRA.md §3): düşünme işaretinin seçimi, akıllı
// çip sıralaması ve kullanılmayan çiplerin sayacı (s.mebra.cip), karşılamanın büyük öneri kartları, yazarken öneriler,
// sohbette arama, beğeni tepkileri, "Daha kısa" ve ses yetenekleri. DOM'a dokunmaz; js/mebraEkran.js çizer.
// Sayı uydurulmaz: kartlardaki her sayı gunOzeti()'nden (js/mebra.js) gelir.

// ---------- Düşünme işareti: art arda aynısı gelmez ----------
export function isaretSec(liste, son = '', rnd = Math.random) {
  const h = liste.length > 1 ? liste.filter((t) => t !== son) : liste;
  return h[Math.min(h.length - 1, Math.floor(rnd() * h.length))];
}

// ---------- Türkçe katlama: harf sayısı korunur (arama vurgusu özgün metindeki yeri bulur) ----------
const DUZ = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e' };
export function katla(s) {
  let o = '';
  for (const c of String(s ?? '')) {
    let l = c.toLocaleLowerCase('tr');
    if (l.length !== 1) l = c.toLowerCase().charAt(0);
    o += DUZ[l] || l;
  }
  return o;
}
// Bir metindeki eşleşmelerin [baş, son) aralıkları (örtüşmeden); en az 2 harf
export function eslesmeAraliklari(metin, sorgu) {
  const q = katla(String(sorgu || '').trim());
  if (q.length < 2) return [];
  const m = katla(metin);
  const l = [];
  for (let i = m.indexOf(q); i >= 0; i = m.indexOf(q, i + q.length)) l.push([i, i + q.length]);
  return l;
}
// Mesaj metinleri içinde arama: eşleşen mesajların sırası (eskiden yeniye)
export const aramaSonuclari = (metinler, sorgu) => metinler.map((m, i) => (eslesmeAraliklari(m, sorgu).length ? i : -1)).filter((i) => i >= 0);

// ---------- Çip konusu (saat, eksikler ve son konu bununla eşleşir) ----------
const KONULAR = [
  ['su', /(^| )(su|suyum|suyu|bardak)( |$)/],
  ['kahvalti', /kahvalti/],
  ['ogle', /ogle/],
  ['aksam', /(aksam|pisireyim|ne yesem|tarif|salata|corba)/],
  ['ozet', /(nasildi|nasil gecti|ozet|haftam)/],
  ['bugun', /bugun ne yapayim/],
  ['kalori', /(kalori|kcal)/],
  ['kilo', /(kilo|tarti)/],
  ['beden', /(beden|olcu)/],
  ['ruh', /(ruh hal|moral)/],
  ['ders', /(ders|ogret)/],
  ['dis', /(disarida|kebapci)/],
];
export function cipKonusu(metin) {
  const n = katla(metin).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  return KONULAR.find(([, r]) => r.test(n))?.[0] || null;
}
// Son cevabın konusu (çip sıralaması "son konu" için): önce niyet, yoksa mebra.js ALAN değerinden
const NIYET_KONU = { su: 'su', rehberSu: 'su', kalanKalori: 'kalori', disarida: 'dis', disaridaSecim: 'dis', ozet: 'ozet', ders: 'ders', dersDevam: 'ders' };
const ALAN_KONU = { bugun: 'bugun', yemek: 'aksam', gun: 'ozet', kilo: 'kilo', kavram: 'ders', beden: 'beden', olcu: 'beden' };
export const sonKonusu = (niyet, alan) => NIYET_KONU[niyet] || ALAN_KONU[alan] || null;

export const cipAnahtari = (metin) => katla(metin).replace(/[^a-z0-9 ]/g, '').trim().slice(0, 40);
export const CIP_SINIR = 40;

// Gün içinde beklenen su payı: 8'de %0, 22'de %100 (doğrusal); "su az" bundan belirgin geride kalmak
const suBeklenen = (saat) => Math.min(1, Math.max(0, (saat - 8) / 14));

/**
 * Çipleri saate, günün eksiklerine, son konuya ve kullanım sayacına göre sıralar (kararlı; asıl sıra hâlâ önemli).
 * @param {Array<string|{metin:string}>} cipler
 * @param {{saat:number, d?:object, sonKonu?:string|null, sayac?:object}} ctx d: gunOzeti (su, suH, yazilan, ogunler, kayit)
 */
export function cipSirala(cipler, { saat = 12, d = null, sonKonu = null, sayac = {} } = {}) {
  const l = [...(cipler || [])];
  if (l.length < 2 || l.some((c) => c && typeof c === 'object' && c.ek)) return l; // cevap bekleyen seçenekler (ruh hâli) sırasını korur
  const arti = (k) => {
    let p = 0;
    if (saat >= 5 && saat < 11) p += { kahvalti: 3, bugun: 2 }[k] || 0;
    else if (saat >= 11 && saat < 15) p += { ogle: 2.5, kalori: 1, aksam: 0.5 }[k] || 0;
    else if (saat >= 15 && saat < 22) p += { aksam: 3, ozet: saat >= 19 ? 2 : 0.5, kalori: 1 }[k] || 0;
    else p += { ozet: 3 }[k] || 0;
    if (d) {
      // Su beklenenden ne kadar gerideyse o kadar öne (en çok 4 puan)
      if (k === 'su' && d.suH > 0 && d.su < d.suH * (suBeklenen(saat) - 0.15)) p += Math.min(4, 2 + 4 * (suBeklenen(saat) - d.su / d.suH));
      if (!d.yazilan && saat >= 9 && (k === 'bugun' || k === 'kahvalti' || k === 'ogle')) p += 2.5;
      if (d.kayit && k === 'kalori') p -= 2; // kayıt modunda kalori konuşulmaz
    }
    if (sonKonu && k === sonKonu) p += 1.5;
    return p;
  };
  const puan = l.map((c, i) => {
    const metin = c?.metin ?? c;
    const sy = sayac[cipAnahtari(metin)];
    const ceza = sy ? Math.min(3, Math.max(0, (sy.g || 0) - 2 * (sy.t || 0) - 3) * 0.35) : 0;
    return { c, p: arti(cipKonusu(metin)) - ceza - i * 0.6, i };
  });
  return puan.sort((a, b) => b.p - a.p || a.i - b.i).map((x) => x.c);
}

/**
 * Çip sayacını günceller (yeni nesne). g: gösterim, t: dokunma, z: son gün. Yeni günde g yarıya iner (eski
 * görmezden gelmeler unutulur); en çok CIP_SINIR anahtar, en eski gün önce düşer.
 */
export function cipSayacGuncelle(sayac = {}, { goster = [], tikla = null, bugun = '' } = {}) {
  const s = { ...(sayac || {}) };
  const dokun = (metin, f) => {
    const k = cipAnahtari(metin);
    if (!k) return;
    const e = { g: 0, t: 0, ...(s[k] || {}) };
    if (e.z && e.z !== bugun) e.g = Math.floor(e.g / 2);
    e.z = bugun;
    f(e);
    s[k] = e;
  };
  for (const m of goster) dokun(m?.metin ?? m, (e) => { e.g += 1; });
  if (tikla) dokun(tikla, (e) => { e.t += 1; });
  const k = Object.keys(s);
  if (k.length > CIP_SINIR) k.sort((a, b) => String(s[a].z).localeCompare(String(s[b].z)) || s[a].t - s[b].t).slice(0, k.length - CIP_SINIR).forEach((x) => delete s[x]);
  return s;
}

// ---------- Yazarken öneriler: bütün niyetlerin örnek soruları (mebra.js ORNEKLER + ORNEK) ve 1.16–1.17 yetenekleri ----------
// (MEBRA.md §5; motor bu cümleleri anlar, tests/mebra-ekran.test.mjs denetler)
export const EK_ORNEK = ['Bugünün dersi', 'Sıradaki ders', 'Bugün nasıldı?', 'Haftam nasıl geçti?', 'Yarının menüsü', 'Alışveriş listesi',
  'Elimde tavuk ve yoğurt var', 'Ruh hâlimi kaydet', 'Hedef kıyafetim ne durumda?', 'Mağazadayım', 'Salata öner', 'Kahvaltıya ne yesem?', 'Alışkanlıklarım neler?'];
export function ornekHavuzu(...listeler) {
  const gor = new Set();
  const l = [];
  for (const x of listeler.flat()) {
    const k = cipAnahtari(x);
    if (x && k && !gor.has(k)) { gor.add(k); l.push(x); }
  }
  return l;
}
const sadeVarsayilan = (t) => katla(t).replace(/['’]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
export function yazarkenOneri(yazi, havuz, { sade = sadeVarsayilan, n = 3 } = {}) {
  const q = sade(yazi);
  if (q.length < 2) return [];
  const kel = q.split(' ');
  const son = kel.at(-1);
  const puan = (o) => {
    const t = sade(o);
    if (t === q) return 0; // aynısını önermeye gerek yok
    if (t.startsWith(q)) return 5;
    if (t.includes(q)) return 4;
    const w = t.split(' ');
    if (kel.every((k) => w.some((x) => x.startsWith(k)))) return 3;
    if (son.length >= 2 && w.some((x) => x.startsWith(son))) return 1;
    return 0;
  };
  return havuz.map((o, i) => ({ o, p: puan(o), i })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, n).map((x) => x.o);
}

// ---------- Beğeni tepkileri (tek cümle) ve "Nasıl daha iyi olurdu?" seçenekleri ----------
export const BEGENI_TEPKI = ['Sevindim!', 'Bunu duymak güzel.', 'Not ettim; böyle devam ederim.', 'İşine yaradıysa ne mutlu.', 'Teşekkürler, iyi geldi.'];
export const BEGENMEDI_TEPKI = 'Nasıl daha iyi olurdu?';
export const IYILESTIR = [
  { id: 'kisa', metin: 'Daha kısa anlat' },
  { id: 'baska', metin: 'Başka türlü söyle' },
  { id: 'yanlis', metin: 'Yanlış anladın' },
];
export function tepkiSec(son = '', rnd = Math.random) { return isaretSec(BEGENI_TEPKI, son, rnd); }

// "Daha kısa anlat": cevabın ilk cümlesi (çok kısaysa ilk iki); kısalmıyorsa null. Yeni söz ya da sayı eklenmez.
export function kisalt(metin) {
  const t = String(metin || '').trim();
  // Cümle sonu: nokta/soru/ünlemden sonra boşluk ve büyük harf ya da rakam ("1.042" bölünmez)
  const c = t.replace(/([.?!…])\s+(?=[A-ZÇĞİÖŞÜ0-9"“])/gu, '$1\u0000').split('\u0000') // lookbehind'sız (iOS 15)
    .map((x) => x.trim()).filter(Boolean);
  if (c.length < 2) return null;
  const k = c[0].length < 60 ? `${c[0]} ${c[1]}` : c[0];
  return k.length < t.length - 8 ? k : null;
}

// ---------- Karşılama: günün durumuna göre 3–4 büyük öneri kartı (her açılışta karışık) ----------
// d: gunOzeti; oneriler: karsilamaVerisi().oneriler (seri, kilo, beden gibi). Döner [{ id, tur, baslik, alt, soru, ... }]
export function karsilamaKartlari(d, { oneriler = [], rnd = Math.random, bicim = String } = {}) {
  const l = [];
  const ekle = (k, p) => { if (!l.some((x) => x.soru === k.soru)) l.push({ ...k, p }); };
  const saat = d?.saat ?? 12;
  const kalori = d && !d.kayit && !d.ogrenme;
  if (kalori && d.yazilan && d.kalan > 0) ekle({ id: 'kalan', tur: 'halka', baslik: 'Bugün kalan', deger: Math.round(d.kalan), birim: 'kcal', oran: Math.min(1, Math.max(0, d.t.k / d.hedef)), alt: 'Ne yesem diye sor', soru: 'Kaç kalorim kaldı?' }, 6);
  if (d && d.suH > 0 && d.su < d.suH) {
    const toplam = Math.min(12, Math.max(1, Math.ceil(d.suH / d.bardak)));
    ekle({ id: 'su', tur: 'bardak', baslik: 'Su', deger: d.suKalanBardak, birim: 'bardak kaldı', dolu: Math.min(toplam, Math.floor(d.su / d.bardak + 1e-6)), toplam, soru: 'Suyum ne durumda?' }, saat >= 9 ? 5 : 2);
  }
  const kahvaltiYok = d && !d.ogunler?.find((o) => o.id === 'kahvalti')?.n;
  if (saat >= 5 && saat < 11 && kahvaltiYok) ekle({ id: 'kahvalti', tur: 'ikon', ikon: 'kahve', baslik: 'Kahvaltıya ne yesem?', alt: 'Hafif ve doyurucu fikirler', soru: 'Kahvaltıya ne yesem?' }, 7);
  if (!d?.yazilan && saat >= 11) ekle({ id: 'bugun', tur: 'ikon', ikon: 'adim', baslik: 'Bugün ne yapayım?', alt: 'Tek bir sonraki adım', soru: 'Bugün ne yapayım?' }, 7);
  if (kalori && saat >= 15 && saat < 22 && d.kalan > 250) ekle({ id: 'aksam', tur: 'ikon', ikon: 'tencere', baslik: 'Akşama ne pişirsem?', alt: `${bicim(Math.round(d.kalan))} kcal içinde tarif`, soru: 'Akşama ne yesem?' }, 6);
  if (saat >= 19 && d?.yazilan) ekle({ id: 'ozet', tur: 'ikon', ikon: 'ozet', baslik: 'Bugün nasıldı?', alt: 'Günün kısa özeti', soru: 'Bugün nasıldı?' }, 5);
  for (const o of oneriler) ekle({ id: `o:${o.soru}`, tur: 'ikon', ikon: /zafer/i.test(o.baslik) ? 'yildiz' : /kilo/i.test(o.baslik) ? 'tarti' : /beden/i.test(o.baslik) ? 'aski' : 'soru', baslik: o.baslik, alt: o.alt, soru: o.soru }, 3);
  ekle({ id: 'ders', tur: 'ikon', ikon: 'kitap', baslik: 'Bugünün mini dersi', alt: 'Bir dakikada bir bilgi', soru: 'Bugünün dersi' }, 2.5);
  if (saat >= 11 && saat < 23) ekle({ id: 'dis', tur: 'ikon', ikon: 'catal', baslik: 'Dışarıda mısın?', alt: 'Mekâna göre hafif seçim', soru: 'Dışarıda ne yesem?' }, 2);
  // Öne çıkan: en önemli ikisinden biri; kalanlar önem sırasıyla seçilir, sonra karışır
  const sirali = l.sort((a, b) => b.p - a.p);
  const ust = sirali.slice(0, Math.min(2, sirali.length));
  const bas = ust[Math.floor(rnd() * ust.length)];
  const adet = sirali.length >= 6 ? 4 : 3;
  const kalan = sirali.filter((x) => x !== bas).slice(0, adet - 1);
  for (let i = kalan.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kalan[i], kalan[j]] = [kalan[j], kalan[i]]; }
  return [bas, ...kalan].filter(Boolean).map(({ p, ...k }) => k);
}

// ---------- Ses: mikrofon (ses.js) ve sesli okuma (speechSynthesis, yalnız cihazdaki Türkçe ses) ----------
export function sesDurumu({ kaynak = null, w = globalThis } = {}) {
  return { dinle: !!kaynak, oku: !!(w?.speechSynthesis && w?.SpeechSynthesisUtterance) };
}
// İnternet isteyen (localService: false) ses kullanılmaz; Türkçe yerel ses yoksa null
export const trSesi = (sesler = []) => [...(sesler || [])].find((v) => /^tr([-_]|$)/i.test(v?.lang || '') && v.localService !== false) || null;
// Düğmeler: yetenek yoksa görünmez (hidden), varsa görünür
export function sesDugmeleri({ mik = null, oku = null } = {}, { dinle = false, ses = null } = {}) {
  if (mik) mik.hidden = !dinle;
  if (oku) oku.hidden = !ses;
  return { mik: !!dinle, oku: !!ses };
}
export const sesliAcik = (s) => !!s?.mebra?.sesli;
export function tercihYaz(s, alan, deger) { s.mebra = { ...(s.mebra || {}), [alan]: deger }; return s; }
