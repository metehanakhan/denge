// Eşitleme: telefondaki kayıtlar (js/store.js tek JSON) ile hesaptaki kopya (sunucu/supabase/uyelik.sql esitle).
// Telefondaki kayıt asıldır: internet ya da sunucu yoksa uygulama aynen çalışır, sonra buradan sürer.
//
// Üç yönlü birleştirme: "taban" en son eşitlenen hâldir. Bir yanda değişen o yandan alınır; iki yanda da değişen gün, öğün
// öğün birleşir. Yalnız aynı alan iki yanda farklı değiştiyse sonradan yazılan kalır. Silme ancak taban bu telefonun
// kaydının atasıysa (esit.no aynı) silme sayılır; yedekten dönüş, bozuk kayıt ya da yeni telefonda hiçbir şey silinmez.
//
// Bu dosya saf: ağ ve depo dışarıdan verilir (js/uyelik.js), testi tests/esitle.test.mjs.

// Hesaba hiç gitmeyenler: cihaza özel durumlar ve saatten ham gelenler (yeni telefonda Health Connect'ten yeniden okunur)
// oruc ve profil.ramazan da gitmez: dinî inancı belli edebilir (KVKK md. 6), telefonda kalır
export const CIHAZDA = new Set(['esit', 'oruc', 'demo', 'platform', 'sonYedek', 'sonYedekZaman', 'sonOtoYedek', 'sonOtoYedekZaman', 'otoYedekHata', 'yedekErtele',
  'izin', 'hc', 'hcGunluk', 'hcGosterge', 'telAdim', 'telOneri', 'saatKur', 'widget', 'ilerlemeSekme', 'simgeSayi']);
// Mebran'la konuşma telefonda kalır; tercih, rutin ve tanışma gider
export const MEBRAN_CIHAZDA = ['sohbet', 'anlasilmayan', 'sorular', 'sinyaller'];

const duz = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
// Anahtar sırasından bağımsız yazım (sunucu jsonb sırayı değiştirir); undefined atılır
export function sabit(v) {
  if (Array.isArray(v)) return `[${v.map((x) => sabit(x === undefined ? null : x)).join(',')}]`;
  if (duz(v)) return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${sabit(v[k])}`).join(',')}}`;
  return JSON.stringify(v) ?? 'null';
}
export const ayni = (a, b) => a === b || (a !== undefined && b !== undefined && sabit(a) === sabit(b));

// Durum ↔ kayıtlar: 'gun|2026-12-24' ve 'alan|profil'
export function kayitlara(s) {
  const k = new Map();
  for (const [ad, v] of Object.entries(s)) {
    if (CIHAZDA.has(ad) || v === undefined || v === null) continue;
    if (ad === 'gunler') { for (const [t, g] of Object.entries(v)) if (g) k.set(`gun|${t}`, g); }
    else if (ad === 'mebra') { const m = { ...v }; for (const x of MEBRAN_CIHAZDA) delete m[x]; k.set('alan|mebra', m); }
    else if (ad === 'profil') { const { ramazan: _, ...p } = v; k.set('alan|profil', p); }
    else k.set(`alan|${ad}`, v);
  }
  return k;
}
// Uygulamanın her zaman bekledikleri: hesaptan "silindi" gelse de kaldırılmaz
const TEMEL = new Set(['v', 'profil', 'tarti', 'olcum', 'ozel', 'favori', 'son', 'program', 'giysiOlcu', 'gorulenKart', 'gorulenKartTarih', 'ipucu']);
function yaz(s, anahtar, v) {
  const i = anahtar.indexOf('|'), ad = anahtar.slice(i + 1);
  if (anahtar.startsWith('gun|')) { if (v === undefined) delete s.gunler[ad]; else s.gunler[ad] = v; return; }
  if (CIHAZDA.has(ad) || (v === undefined && TEMEL.has(ad))) return;
  if (ad === 'mebra') { const kalan = Object.fromEntries(MEBRAN_CIHAZDA.filter((x) => s.mebra?.[x] !== undefined).map((x) => [x, s.mebra[x]])); s.mebra = { ...(v || {}), ...kalan }; return; }
  if (ad === 'profil') { const { ramazan: _, ...p } = v, r = s.profil?.ramazan; s.profil = r === undefined ? p : { ...p, ramazan: r }; return; }
  if (v === undefined) delete s[ad]; else s[ad] = v;
}

// Listenin öğesini tanıma: kimlik, yoksa gün (ve saat), yoksa kendisi; aynısından ikinci varsa sırası
function kimlikler(l) {
  const say = new Map();
  return l.map((x) => {
    const k = duz(x) ? (x.id != null ? `i${x.id}` : x.t != null ? `t${x.t}|${x.zaman ?? ''}` : sabit(x)) : sabit(x);
    const n = say.get(k) || 0; say.set(k, n + 1);
    return `${k}#${n}`;
  });
}
const butun = (l) => l.some((x) => typeof x === 'number' || Array.isArray(x)); // set sayıları, koordinat: parçalanmaz
function liste(b, l, r, yerelYeni, yol) {
  const m = (a) => { const k = kimlikler(a); return new Map(k.map((x, i) => [x, a[i]])); };
  const B = Array.isArray(b) ? m(b) : null, L = m(l), R = m(r);
  const [once, sonra] = yerelYeni ? [L, R] : [R, L], sonuc = [];
  for (const k of new Set([...once.keys(), ...sonra.keys()])) { const v = birlestir(B?.get(k), L.get(k), R.get(k), yerelYeni, yol); if (v !== undefined) sonuc.push(v); }
  if (sonuc.length && sonuc.every((x) => duz(x) && typeof x.t === 'string')) sonuc.sort((x, y) => x.t.localeCompare(y.t) || String(x.zaman ?? '').localeCompare(String(y.zaman ?? '')));
  return sonuc;
}
// Aynı kayıt günde bir kez: öğle yemeği bir telefonda akşama taşındıysa ya da iki kez geldiyse iki kez sayılmaz.
// Yeri, sonradan yazan yandaki yeridir; o yanda yoksa ilk bulunan.
function tekle(g, yeni) {
  if (!duz(g.ogun)) return g;
  const yer = new Map(), kimlik = (x) => (duz(x) && x.id != null ? x.id : null);
  for (const [o, l] of Object.entries(yeni.ogun || {})) if (Array.isArray(l)) for (const x of l) if (kimlik(x) !== null && !yer.has(x.id)) yer.set(x.id, o);
  for (const [o, l] of Object.entries(g.ogun)) if (Array.isArray(l)) for (const x of l) if (kimlik(x) !== null && !yer.has(x.id)) yer.set(x.id, o);
  const gorulen = new Set(), sec = (l, o) => l.filter((x) => { const k = kimlik(x); if (k === null) return true; if ((o && yer.get(k) !== o) || gorulen.has(k)) return false; gorulen.add(k); return true; });
  const ogun = Object.fromEntries(Object.entries(g.ogun).map(([o, l]) => [o, Array.isArray(l) ? sec(l, o) : l]));
  gorulen.clear();
  return { ...g, ogun, ...(Array.isArray(g.hareket) ? { hareket: sec(g.hareket) } : {}) };
}
/** b: taban (undefined = bilinmiyor), l: bu telefon, r: hesap. undefined = yok. */
export function birlestir(b, l, r, yerelYeni = false, yol = '') {
  if (ayni(l, r)) return l;
  if (b !== undefined) { if (ayni(l, b)) return r; if (ayni(r, b)) return l; }
  if (l === undefined) return r; // bir yan silmiş, öteki değiştirmiş (ya da yeni): değişen kalır
  if (r === undefined) return l;
  if (l === null || r === null) return b === undefined ? l ?? r : yerelYeni ? l : r;
  if (typeof l === 'number' && typeof r === 'number' && yol.startsWith('gun|')) {
    if (yol.endsWith('.su')) return typeof b === 'number' ? Math.max(0, l + r - b) : Math.max(l, r); // iki telefonda içilen su toplanır
    if (yol.endsWith('.adim')) return Math.max(l, r);
  }
  if (Array.isArray(l) && Array.isArray(r)) return butun(l) || butun(r) ? (yerelYeni ? l : r) : liste(b, l, r, yerelYeni, yol);
  if (duz(l) && duz(r)) {
    if (yol === 'alan|turkiye') { // gezinin yeri bölünmez: bir yan bütün kalır, damgalar ve gezilen yerler birleşir
      const say = (T) => Object.keys(T.damga || {}).length, ana = b === undefined && say(l) !== say(r) ? (say(l) > say(r) ? l : r) : yerelYeni ? l : r;
      return { ...ana, damga: birlestir(b?.damga, l.damga || {}, r.damga || {}, yerelYeni), gezi: birlestir(b?.gezi, l.gezi || {}, r.gezi || {}, yerelYeni) };
    }
    const s = {}, B = duz(b) ? b : undefined;
    for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = birlestir(B?.[k], l[k], r[k], yerelYeni, `${yol}.${k}`); if (v !== undefined) s[k] = v; }
    return /^gun\|[^.]+$/.test(yol) ? tekle(s, yerelYeni ? l : r) : s;
  }
  return yerelYeni ? l : r;
}

export const yeniNo = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (x) => x.toString(36).padStart(2, '0')).join('');
const PARCA = 300, PARCA_BAYT = 700000;
export const BOS = () => ({ no: null, son: 0, k: {}, kirli: {} });

/**
 * Bir tam eşitleme. cagir({ p_degisen, p_son }) sunucuyu çağırır; depo.oku()/yaz(t) tabanı saklar; store js/store.js.
 * Döner: { gelen, giden, gelenGun } (gelenGun: ilk alışta hesapta bulunan gün sayısı) ya da { durdu: 'demo' | 'surum' }. Ağ hatası yukarı fırlar, kayıtlar olduğu gibi kalır.
 */
export async function esitle({ cagir, depo, store, veriSurumu, simdi = Date.now }) {
  let gelenSay = 0, gidenSay = 0;
  const hesapGun = new Set();
  for (let tur = 0; tur < 60; tur++) {
    const s = store.get();
    if (s.demo) return { durdu: 'demo' };
    let T = (await depo.oku()) || BOS();
    // Kurulmamış ya da tabanın devamı olmayan kayıt: önce hesaptakini baştan al ve birleştir, hiçbir şey yollama
    const torun = !!T.no && s.esit?.no === T.no;
    if (!torun) T = { ...BOS(), ilk: true };
    const yerel = kayitlara(s), fark = [], yedekten = s.esit?.tercih === 'yerel' || !!T.yedekten; // yedekten dönüşte aynı alan için yedekteki kalır
    // Kurulumu bitmemiş telefonun kayıtları varsayılandır, yollanmaz; ilk alış bitmeden de hiçbir şey yollanmaz
    if (torun && !T.ilk && s.profil?.kurulum) {
      const kirli = {};
      for (const a of new Set([...yerel.keys(), ...Object.keys(T.k)])) {
        const v = yerel.get(a), t = T.k[a];
        if (v === undefined ? !t || t.v === undefined : t && ayni(v, t.v)) continue;
        kirli[a] = T.kirli?.[a] || simdi();
        fark.push(a);
      }
      if (sabit(kirli) !== sabit(T.kirli || {})) { T.kirli = kirli; await depo.yaz(T); }
    }
    const degisen = [], yollanan = new Map();
    let bayt = 0;
    for (const a of fark) {
      const [t, ad] = [a.slice(0, a.indexOf('|')), a.slice(a.indexOf('|') + 1)], v = yerel.get(a);
      const m = v === undefined ? null : JSON.stringify(v);
      if (degisen.length && (degisen.length >= PARCA || bayt + (m?.length || 0) > PARCA_BAYT)) break;
      bayt += m?.length || 0;
      const kopya = m === null ? undefined : JSON.parse(m); // istek yoldayken kullanıcı değiştirebilir
      yollanan.set(a, kopya);
      degisen.push({ t, a: ad, s: T.k[a]?.s || 0, z: T.kirli[a], ...(kopya === undefined ? { d: true } : { v: kopya }) });
    }
    const c = await cagir({ p_degisen: degisen, p_son: T.son });
    const surumGelen = c.gelen.find((x) => x.t === 'alan' && x.a === 'v');
    if (surumGelen && surumGelen.v > veriSurumu) return { durdu: 'surum' }; // hesaptaki kayıt daha yeni bir Kiloa'dan
    const k = { ...T.k }, kirli = { ...T.kirli }, no = yeniNo();
    for (const y of c.yazilan) { const a = `${y.t}|${y.a}`; k[a] = { v: yollanan.get(a), s: y.s }; delete kirli[a]; }
    if (torun && !c.gelen.length && !c.yazilan.length) {
      if (T.son !== c.son) await depo.yaz({ ...T, son: c.son });
      if (T.ilk) { await depo.yaz({ ...T, ilk: false, son: c.son }); continue; }
      if (degisen.length) throw new Error('eşitleme ilerlemedi');
      return { gelen: gelenSay, giden: gidenSay, gelenGun: hesapGun.size };
    }
    gidenSay += c.yazilan.length;
    if (T.ilk) for (const x of c.gelen) if (x.t === 'gun' && !x.d) hesapGun.add(x.a);
    const uygula = (d) => {
      const simdiki = kayitlara(d);
      let kilo = false;
      for (const x of c.gelen) {
        const a = `${x.t}|${x.a}`, r = x.d ? undefined : x.v, l = simdiki.get(a);
        // Kurulumu yapılmamış telefonun profili varsayılandır: hesaptaki olduğu gibi gelir
        const v = T.ilk && a === 'alan|profil' && !d.profil?.kurulum ? r : birlestir(T.k[a]?.v, l, r, T.ilk ? yedekten : (T.kirli?.[a] || 0) > x.z, a);
        if (!ayni(v, l)) { yaz(d, a, v === undefined ? undefined : structuredClone(v)); gelenSay++; if (a === 'alan|tarti') kilo = true; }
        k[a] = { v: r, s: x.s };
      }
      if (kilo && d.tarti?.length && d.profil) d.profil.kilo = d.tarti.at(-1).kg;
      d.esit = { no };
    };
    // Kayıt önce telefona, sonra taban: araya kapanma girerse numaralar tutmaz, bir dahaki sefere silmeden birleştirilir
    if (c.gelen.length) store.guncelle(uygula); else store.sessiz(uygula);
    const ilk = !!T.ilk && c.kaldi;
    await depo.yaz({ no, son: c.son, k, kirli, ...(ilk ? { ilk, yedekten } : {}) });
    if (!T.ilk && !c.kaldi && !c.gelen.length && c.yazilan.length === fark.length) return { gelen: gelenSay, giden: gidenSay, gelenGun: hesapGun.size };
  }
  throw new Error('eşitleme bitmedi');
}
