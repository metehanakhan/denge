// Sohbetten uygulamayı yönetme, geniş komutlar (docs/tasarim/ASISTAN_EGITIM.md §4). mebraEylem.js'teki eski eylemlerin
// üstüne kalem düzeyinde düzeltme (sil, miktar, değiştir, taşı, kopyala), öğün ve gün temizleme, egzersiz, uyku, tansiyon,
// adım, çay/kahve sayacı, favori, alışveriş notu, boy/yaş, bir cümlede birden çok istek, düzeltme cümlesi ("yok üç
// bardaktı"), yazarak onay / vazgeç / geri al ve kayıtlardan okuyan sorgular ("dün akşam ne yedim").
// Kural: burada hiçbir şey yazılmaz. Her değişiklik onay kartıyla (w.tip 'eylemOnay') gelir, mebraEylem.eylemUygula ile
// uygulanır ve "Geri al" önceki hâli birebir koyar. Hedef kilo, kalori hedefi ve hız burada değişmez (ekrana götürülür).
import { store, anahtar, gun, gunEkle, gunFarki, uid, saatEk, tartiKaydet, kalemKopya, OGUNLER } from './store.js';
import { besinDeger, HAREKETLER, hareketKcal, adimKcal, kayitModu, suHedefi } from './calc.js';
import { ayristir } from './ayristir.js';
import { FOODS } from './foods.js';
import { sayi, ondalik, ondalikSabit } from './ui.js';
import * as EY from './mebraEylem.js';
import { sadelestirZ } from './mebraZeka.js';

const OGUN_AD = { kahvalti: 'kahvaltı', ogle: 'öğle', aksam: 'akşam', ara: 'ara öğün' };
const OGUN_BUYUK = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
const OGUN_YON = { kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' };
const OGUN_BUL = { kahvalti: 'kahvaltıda', ogle: 'öğlede', aksam: 'akşamda', ara: 'ara öğünde' };
const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
const GUN_SADE = ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi'];
const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: ['Kayıtlarına baktım'], tepki: null, ...ek });
const buyuk = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const yalin = (ad) => String(ad).replace(/\s*\(.*?\)/g, '').trim();
const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const mikYaz = (x) => (x === 0.5 ? 'yarım' : x === 0.25 ? 'çeyrek' : ondalik(Math.round(x * 100) / 100));
export const gunAdi = (t, bugun) => { const f = gunFarki(t, bugun); if (f === 0) return 'bugün'; if (f === 1) return 'dün'; if (f === 2) return 'evvelsi gün'; const [, a, g] = t.split('-'); return `${+g} ${AY[+a - 1]}`; };
const ogunSaati = (h) => (h >= 5 && h < 11 ? 'kahvalti' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 22 ? 'aksam' : 'ara');

// ---------- 1. Sayılar (sesli yazım dahil: "doksan iki buçuk", "yüz yedi virgül bir") ----------
const BIR = { sifir: 0, bir: 1, bi: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9 };
const ON = { on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 };
export function sayilariCevir(n) {
  const w = String(n).split(' ');
  const o = [];
  for (let i = 0; i < w.length;) {
    let j = i, top = 0, var_ = false, son = 0;
    while (j < w.length) {
      const x = w[j];
      if (x === 'bin' && (var_ || w[j + 1])) { top = (top || 1) * 1000; var_ = true; son = 1000; j++; continue; }
      if (x === 'yuz' && (var_ || (w[j + 1] in ON) || (w[j + 1] in BIR) || /^(kilo|kg|cm|santim|gram|gr|ml|virgul)/.test(w[j + 1] || ''))) { top += son && son < 10 ? son * 99 : 100; var_ = true; son = 100; j++; continue; }
      if (x in ON && (!var_ || son >= 100)) { top += ON[x]; var_ = true; son = 10; j++; continue; }
      if (x in BIR && (!var_ || son >= 10) && !(x === 'bi' && var_)) { top += BIR[x]; var_ = true; son = BIR[x] || 1; j++; if (!(w[j] === 'yuz' || w[j] === 'bin')) break; continue; }
      break;
    }
    if (!var_ && /^\d+(\.\d+)?$/.test(w[i])) { top = +w[i]; var_ = true; j = i + 1; if (w[j] === 'bin') { top *= 1000; j++; } }
    if (var_) {
      if (w[j] === 'bucuk') { top += 0.5; j++; } else if (w[j] === 'ceyrek') { top += 0.25; j++; } else if (w[j] === 'virgul' && (w[j + 1] in BIR || w[j + 1] in ON || /^\d+$/.test(w[j + 1] || ''))) {
        const v = w[j + 1] in BIR ? BIR[w[j + 1]] : w[j + 1] in ON ? ON[w[j + 1]] : +w[j + 1];
        top = +`${top}.${v}`; j += 2;
      }
      o.push(String(Math.round(top * 100) / 100)); i = j;
    } else { o.push(w[i] === 'yarim' ? '0.5' : w[i] === 'ceyrek' ? '0.25' : w[i]); i++; }
  }
  return o.join(' ');
}
// Ekli sayı kelimeleri: "birde yattım", "sekizde kalktım", "8e", "19a" → sayı + ek ayrılır
export function ekAyir(n) {
  return n.replace(/(^| )(\d+(?:\.\d+)?)(a|e|ya|ye|da|de|ta|te|dan|den|tan|ten|i|u|yi|yu|yim|yum|di|du|ydi|ydu|si|lik|luk)(?= |$)/g, '$1$2 $3')
    .replace(/(^| )(bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|bucuk|ceyrek)(a|e|ya|ye|da|de|ta|te|dan|den|tan|ten|ti|di|tu|du|ydi|ydu|lik)(?= |$)/g, '$1$2 $3')
    .replace(/(^| )bucug(a|u)(?= |$)/g, '$1bucuk $2').replace(/(^| )onbir/g, '$1on bir').replace(/(^| )oniki/g, '$1on iki');
}
const sayiN = (n) => sayilariCevir(ekAyir(n));

// ---------- 2. Gün ve öğün ----------
export function gunBul(n, bugun) {
  if (/(^| )(evvelsi|evvelki|onceki) gun/.test(n)) return gunEkle(bugun, -2);
  if (/(^| )(dun|dunku|dunki|dunden|dunun|dunkini|dunkunu)( |$)/.test(n)) return gunEkle(bugun, -1);
  const m = n.match(/(^| )(\d+|iki|uc|dort|bes) gun once/); if (m) { const k = +m[2] || BIR[m[2]]; if (k && k < 60) return gunEkle(bugun, -k); }
  const d = new Date(`${bugun}T12:00:00`).getDay();
  for (let i = 0; i < 7; i++) if (new RegExp(`(^| )${GUN_SADE[i]}( gunu| gunku| aksami| sabahi)?( |$)`).test(n) && !/(^| )her /.test(n)) return gunEkle(bugun, -(((d - i + 7) % 7) || 7));
  return null;
}
const OGUN_RE = [
  ['kahvalti', /(?:^| )(kahvalti[a-z]*|kahvaltida[a-z]*|sabah(?:ki|leyin|tan)?|sahur[a-z]*)(?= |$)/g],
  ['ogle', /(?:^| )(oglen[a-z]*|ogle[a-z]*|oyle yemeg[a-z]*)(?= |$)/g],
  ['aksam', /(?:^| )(aksam[a-z]*|iftar[a-z]*)(?= |$)/g],
  ['ara', /(?:^| )(ara ogun[a-z]*|ara ogn[a-z]*|araya|atistirma[a-z]*|ikindi[a-z]*|gece[a-z]*)(?= |$)/g],
];
export function ogunBul(n) {
  const l = [];
  for (const [id, re] of OGUN_RE) for (const m of n.matchAll(re)) l.push({ id, i: m.index, w: m[1] });
  return l.sort((a, b) => a.i - b.i).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i);
}
const YONELME = /(ya|ye|a|e|na|ne)$/; // "akşama", "öğleye", "ara öğüne"

// ---------- 3. Kayıttaki kalemi bulma ----------
const kok = (w) => w.replace(/(lerimi|larimi|lerini|larini|leri|lari|ler|lar)$/, '');
function kelimeUyar(t, w) { // t: kullanıcının kelimesi, w: besin adının kelimesi
  if (t === w) return true;
  if (w.length <= 2 || t.length <= 2) return false;
  const a = kok(t);
  if (a.startsWith(w) && a.length - w.length <= 5) return true;
  let i = 0; while (i < a.length && i < w.length && a[i] === w[i]) i++;
  if (w.length === 3) return i === 3 && a.length <= 7;
  // ünsüz yumuşaması ve yazım hatası: ekmeği/ekmek, yoğurdu/yoğurt, köfteyi/köfte
  return i >= Math.max(4, w.length - 1) || (i >= 3 && w.length <= 5 && i >= w.length - 1) || (i >= 4 && i >= Math.ceil(w.length * 0.7) && a.length - i <= 4);
}
const BOS = new Set(['sade', 'orta', 'ici', 've', 'ile', 'adet', 'light', 'izgara', 'firin', 'etli', 'etsiz', 'haslanmis', 'normal', 'tam', 'yagli', 'az', 'yemegi', 'yemek']);
const ESAD = { pilav: 'pirinc', pilavi: 'pirinc', pilavdan: 'pirinc', pilavin: 'pirinc' }; // "pilav" listede "Pirinç" diye yazılı olabilir
// l: [{t, ogun, k}] → en iyi eşleşenler; n içindeki kelimeler
export function kalemEsle(l, n) {
  const t = n.split(' ').filter((x) => x.length > 2);
  const p = l.map((x) => {
    const w = sadelestirZ(yalin(x.k.ad)).split(' ').filter(Boolean);
    const tum = sadelestirZ(x.k.ad).split(' ').filter(Boolean);
    let puan = 0; let ana = false;
    for (const y of tum) if (t.some((z) => kelimeUyar(z, y))) { puan += BOS.has(y) ? 1 : y.length + (w.includes(y) ? 2 : 0); if (!BOS.has(y)) ana = true; }
    return { ...x, puan: ana ? puan : 0 };
  }).filter((x) => x.puan > 0).sort((a, b) => b.puan - a.puan);
  return p.length ? p.filter((x) => x.puan === p[0].puan) : [];
}
const gunKalemleri = (s, t, ogun = null) => OGUNLER.filter((o) => !ogun || o.id === ogun).flatMap((o) => (s.gunler?.[t]?.ogun?.[o.id] || []).map((k) => ({ t, ogun: o.id, k })));
// Cümleye uyan kalem: söylenen gün/öğün; gün söylenmediyse bugün, yoksa dün
function kalemAra(s, n, { t, ogun, bugun }) {
  const dene = (g, o) => kalemEsle(gunKalemleri(s, g, o), n);
  const es = n.split(' ').map((w) => ESAD[w]).filter(Boolean).join(' ');
  if (t) { const r = dene(t, ogun); return r.length || !ogun ? r : dene(t, null); }
  let r = dene(bugun, ogun); if (r.length) return r;
  if (ogun) { r = dene(bugun, null); if (r.length) return r; }
  if (es) { r = kalemEsle(gunKalemleri(s, bugun, ogun), es); if (r.length) return r; }
  if (ogun) return [];
  return dene(gunEkle(bugun, -1), ogun);
}
const olcekle = (k, oran) => { const y = { ...k, g: Math.round(k.g * oran), mik: Math.round(k.mik * oran * 100) / 100 }; for (const a of ['k', 'p', 'c', 'f', 'l', 's']) if (k[a] != null) y[a] = a === 'k' || a === 's' ? Math.round(k[a] * oran) : Math.round(k[a] * oran * 10) / 10; return y; };
// "Bulgur yedim" pişmiş hâlidir; çiğ kayıt yalnız "çiğ" ya da "kuru" yazılınca
const CIG_PISMIS = { 'bulgur-cig': 'bulgur-pilavi', 'pirinc-cig': 'pirinc-haslanmis', 'makarna-cig': 'makarna-sade', 'yesil-mercimek-cig': 'mercimek-haslanmis', 'nohut-cig': 'nohut-haslanmis' };
const PISMIS = (x, m) => { const y = CIG_PISMIS[x.besin.id]; const f = y && !/(çiğ|cig|kuru)/i.test(m) && FOODS.find((b) => b.id === y); return f ? { ...x, besin: f, por: x.por.ad === 'gram' ? x.por : { ad: f.por[0][0], g: f.por[0][1] } } : x; };
export function besinKalemleri(metin) {
  return ayristir(metin).filter((x) => x.besin && !/(^|-)su$/.test(x.besin.id || '')).map((x) => PISMIS(x, metin)).map((x) => { const g = x.por.ad === 'gram' ? x.mik : x.por.g * x.mik; return { fid: x.besin.id, ad: x.besin.ad, g: Math.round(g), por: x.por.ad, mik: Math.round(x.mik * 100) / 100, ...besinDeger(x.besin, g) }; });
}
const kalemYaz = (k) => `${k.por === 'gram' ? `${sayi(k.mik)} g` : /^\d/.test(k.por) && k.mik === 1 ? k.por : `${mikYaz(k.mik)} × ${k.por}`}, ${kcal(k.k)}`.replace(/^(yarım|çeyrek) × 1 /, '$1 ').replace(/ × 1 /, ' ');

// ---------- 4. İşlemler: { op, … } listesi tek onay kartında ("toplu" eylemi) ----------
const saatli = (t) => saatEk(t);
const UYGULA = {
  kalemSil(d, o) { const g = gun(o.t); g.ogun[o.ogun] = g.ogun[o.ogun].filter((x) => x.id !== o.id); },
  kalemDegis(d, o) { const g = gun(o.t); g.ogun[o.ogun] = g.ogun[o.ogun].map((x) => (x.id === o.id ? { ...x, ...o.yeni, id: x.id } : x)); },
  kalemTasi(d, o) { const g = gun(o.t); const k = g.ogun[o.ogun].find((x) => x.id === o.id); if (!k) return; g.ogun[o.ogun] = g.ogun[o.ogun].filter((x) => x.id !== o.id); gun(o.t2).ogun[o.ogun2].push(k); },
  kalemEkle(d, o) { gun(o.t).ogun[o.ogun].push({ ...kalemKopya(o.kalem, o.t), ...saatli(o.t) }); if (o.kalem.fid) d.son = [o.kalem.fid, ...(d.son || []).filter((y) => y !== o.kalem.fid)].slice(0, 40); },
  ogunSil(d, o) { gun(o.t).ogun[o.ogun] = []; },
  gunSil(d, o) { const g = gun(o.t); g.ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; g.su = 0; g.hareket = []; g.sayac = {}; },
  su(d, o) { const g = gun(o.t); g.su = Math.max(0, (g.su || 0) + o.ml); },
  suSifirla(d, o) { gun(o.t).su = 0; },
  hareket(d, o) { gun(o.t).hareket.push({ id: uid(), ...o.kayit }); },
  hareketSil(d, o) { const g = gun(o.t); g.hareket = g.hareket.filter((x) => x.id !== o.id); },
  uyku(d, o) { d.saglikVeri ??= {}; d.saglikVeri.uyku = [...(d.saglikVeri.uyku || []).filter((x) => x.t !== o.kayit.t), o.kayit].sort((a, b) => a.t.localeCompare(b.t)); },
  tansiyon(d, o) { d.saglikVeri ??= {}; d.saglikVeri.tansiyon = [...(d.saglikVeri.tansiyon || []), o.kayit].sort((a, b) => a.t.localeCompare(b.t)); },
  adim(d, o) { gun(o.t).adim = o.adim; },
  sayac(d, o) { const g = gun(o.t); g.sayac = { ...(g.sayac || {}), [o.ad]: Math.max(0, (g.sayac?.[o.ad] || 0) + o.fark) }; },
  olcu(d, o) { let k = d.olcum.find((x) => x.t === o.t); if (!k) { k = { t: o.t }; d.olcum.push(k); d.olcum.sort((a, b) => a.t.localeCompare(b.t)); } k[o.bolge] = o.cm; },
  favori(d, o) { d.favori = o.ekle ? [...new Set([...(d.favori || []), o.fid])] : (d.favori || []).filter((x) => x !== o.fid); },
  profil(d, o) { d.profil[o.alan] = o.deger; },
  alinacak(d, o) { d.mebra = { ...(d.mebra || {}), alinacak: [...(d.mebra?.alinacak || []), ...o.liste.filter((x) => !(d.mebra?.alinacak || []).includes(x))].slice(-60) }; },
  alinacakSil(d) { d.mebra = { ...(d.mebra || {}), alinacak: [] }; },
  hatirlatma(d, o) { d.hatirlatma = structuredClone(o.yeni); },
};
const YOL = {
  su: (o) => [['gunler', o.t, 'su']], suSifirla: (o) => [['gunler', o.t, 'su']], hareket: (o) => [['gunler', o.t, 'hareket']], hareketSil: (o) => [['gunler', o.t, 'hareket']],
  uyku: () => [['saglikVeri', 'uyku']], tansiyon: () => [['saglikVeri', 'tansiyon']], adim: (o) => [['gunler', o.t, 'adim']], sayac: (o) => [['gunler', o.t, 'sayac']],
  tarti: () => [['tarti'], ['profil', 'kilo']], olcu: () => [['olcum']], favori: () => [['favori']], profil: (o) => [['profil', o.alan]],
  alinacak: () => [['mebra', 'alinacak']], alinacakSil: () => [['mebra', 'alinacak']], hatirlatma: () => [['hatirlatma']], gunSil: (o) => [['gunler', o.t]],
};
function topluYollar(s, e) {
  const l = [];
  for (const o of e.islemler) {
    let y = YOL[o.op] ? YOL[o.op](o) : [['gunler', o.t, 'ogun'], ...(o.t2 && o.t2 !== o.t ? [['gunler', o.t2, 'ogun']] : []), ...(o.op === 'kalemEkle' ? [['son']] : [])];
    y = y.map((x) => (x[0] === 'gunler' && !s.gunler?.[x[1]] ? ['gunler', x[1]] : x)); // gün yoksa bütünüyle geri alınır
    for (const x of y) if (!l.some((z) => z.join('/') === x.join('/'))) l.push(x);
  }
  return l;
}
const SAYI_ARALIK = { boy: [120, 230], yas: [18, 100] };
function topluDenetle(s, e) {
  if (!Array.isArray(e.islemler) || !e.islemler.length || e.islemler.length > 12) return 'bilinmeyen';
  for (const o of e.islemler) {
    if (o.id && ['kalemSil', 'kalemDegis', 'kalemTasi'].includes(o.op) && !(s.gunler?.[o.t]?.ogun?.[o.ogun] || []).some((x) => x.id === o.id)) return 'yok';
    if (o.op === 'tarti' && !(o.kg >= 30 && o.kg <= 350)) return 'sinir';
    if (o.op === 'olcu' && !(o.cm >= 25 && o.cm <= 200)) return 'sinir';
    if (o.op === 'su' && !(Math.abs(o.ml) > 0 && Math.abs(o.ml) <= 3000)) return 'sinir';
    if (o.op === 'adim' && !(o.adim >= 0 && o.adim <= 100000)) return 'sinir';
    if (o.op === 'hareket' && !(o.kayit?.dk > 0 && o.kayit.dk <= 600)) return 'sinir';
    if (o.op === 'uyku' && !(o.kayit?.saat > 0 && o.kayit.saat <= 20)) return 'sinir';
    if (o.op === 'tansiyon' && !(o.kayit?.buyuk >= 60 && o.kayit.buyuk <= 260 && o.kayit.kucuk >= 30 && o.kayit.kucuk < o.kayit.buyuk)) return 'sinir';
    if (o.op === 'profil') { const a = SAYI_ARALIK[o.alan]; if (o.alan !== 'ad' && (!a || !(o.deger >= a[0] && o.deger <= a[1]))) return 'sinir'; }
    if (!UYGULA[o.op] && o.op !== 'tarti') return 'bilinmeyen';
  }
  return null;
}
EY.eylemTuruEkle('toplu', {
  yollar: topluYollar, denetle: topluDenetle,
  uygula(e) { for (const o of e.islemler) { if (o.op === 'tarti') tartiKaydet(o.t, o.kg); else store.guncelle((d) => { UYGULA[o.op](d, o); }); } },
});

let no = 0;
// p: [{ op, ad, once, sonra, tehlike? }] → onay kartı
function kart(p, { metin = null, not = null, baslik = null, ciplar = [], tehlike = null } = {}) {
  const teh = tehlike ?? p.some((x) => x.tehlike);
  const b = baslik || (p.length > 1 ? `${p.length} değişiklik` : p[0].baslik || 'Kaydet');
  return C(metin || (p.length > 1 ? `${buyuk(p.map((x) => x.cumle).filter(Boolean).join('; '))}. Hepsini onaylıyor musun?` : `${buyuk(p[0].cumle)}. Onaylıyor musun?`), {
    w: { tip: 'eylemOnay', eid: `k${Date.now().toString(36)}${(no++).toString(36)}`, eylem: { tur: 'toplu', islemler: p.map((x) => x.op) }, baslik: b, satirlar: p.map(({ ad, once, sonra }) => ({ ad, once: once || '', sonra })), not: not || (teh ? 'Onaydan sonra da “Geri al” ile eski hâline döner.' : null), tehlike: teh, durum: 'bekliyor' },
    adimlar: ['İsteğini parçalara ayırdım', 'Kayıtlarına baktım', 'Onay kartını hazırladım'], ciplar: ciplar.length ? ciplar : ['Onayla', 'Vazgeç'],
  });
}
const sor = (metin, ciplar = [], ek = {}) => C(metin, { ciplar, adimlar: ['İsteğini okudum', 'Eksik bilgiyi buldum'], ...ek });

// ---------- 5. Tek istek ayrıştırma. Döner: { p: [işlem satırları] } | { c: cevap } | null ----------
const SIL = /(^| )(sil|siler|silelim|silsene|silin|silinsin|kaldir[a-z]*|cikar[a-z]*|cikart[a-z]*|yok et|sildir|siliver|at gitsin|iptal et)( |$)/;
const YEMEDIM = /(^| )(yemedim|icmedim|yememistim|icmemistim|yemekten vazgectim|yanlis (yazmisim|eklemisim|girmisim|yazdim|ekledim)|yanlislikla (yazdim|ekledim|yazmisim|eklemisim))( |$)/;
const MIKTAR = /(^| )(yap|olsun|olacak|olacakti|olmali|yarimdi|yarim|0\.5|yarisini|yarisi|duzelt|dusur|cikar|cikart|aslinda|yemistim|miydi|iki katina|di|du|ydi|ydu|tane|adet|fazla)( |$)/;
const TASI = /(^| )(tasi|tasir|tasiyalim|aktar|kaydir|gecir|al|alalim|alsana|at|koy)( |$)/;
const KOPYA = /(^| )(kopyala|kopyalar|aynisini|ayni|tekrar|tekrarla|bugune de|bugun de)( |$)/;
const EKLE = /(^| )(ekle|ekler|ekleyelim|eklesene|yaz|yazar|yazsana|yazalim|yazabilir|kaydet|kaydeder|gir|girer|isle|koy|not al|not et|say)( |$)/;
const YEDI = /(^| )(yedim|yedik|yedm|yemistim|yemisim|ictim|ictik|icdim|icmistim|atistirdim|citledim|goturdum|gomdum|tukettim|devirdim|hupledim|kemirdim|yuttum|attim|bitirdim|yicem|yiyecegim|tattim)( |$)/;
export const KOMUT_IPUCU = /(^| )(sil|siler|kaldir|cikar|ekle|ekler|yaz|yazar|kaydet|yemedim|icmedim|tasi|kopyala|degistir|duzelt|kapat|kur|sifirla|temizle|baslat|yanlis|geri al)( |$)/;
const SORU = /(^| )(mi|mu|kac|ne|nasil|neden|niye|hangi|hangisi|nerede|zaman|kadar|midir|mudur|miyim|muyum)( |$)/;
const HAREKET_DESEN = [
  ['yuruyus-yavas', /yavas yuru/], ['yuruyus-yokus', /(yokus|egimli)/], ['kondisyon-bisiklet', /(kondisyon bisiklet|sabit bisiklet|spinning)/], ['bisiklet', /(bisiklet|pedal)/], ['kosu', /(kosu|kostum|kosmus|kostuk|jog)/],
  ['eliptik', /eliptik/], ['yuzme', /(yuzdum|yuzme|havuz)/], ['agirlik', /(agirlik|fitness|salonda|spor salon|gym|calistim agir|halter|kuvvet)/], ['merdiven', /merdiven/], ['futbol', /(hali saha|futbol|mac yaptim|mac yaptik|top oyna)/],
  ['basketbol', /basket/], ['tenis', /(tenis|padel)/], ['yoga', /(yoga|esneme)/], ['pilates', /pilates/], ['dans', /(dans|zumba|halay)/], ['ev', /(ev isi|temizlik|supurdum|ev temizl)/], ['bahce', /(bahce|bostan)/], ['yuruyus', /(yuru[a-z]*|gezdim|dolastim|tur attim)/],
];
const BOLGE = [['pantolonBel', /pantolon bel[a-z]*/], ['icBacak', /ic bacak[a-z]*/], ['gogus', /(gogus|gogsum|gogsumu|gogsu|gogusum)/], ['kalca', /kalca[a-z]*/], ['boyun', /(boyun|boynum|boynumu)/], ['karin', /(karin|karnim|karnimi|gobek|gobegim|gobegimi)/], ['bel', /(bel|belim|belimi|beli)/], ['omuz', /(omuz|omzum|omzumu)/], ['kol', /(pazu|pazum|kolum|kolumu|kol)/], ['uyluk', /(uyluk|uylugum|bacagim|bacak|basen)/], ['baldir', /baldir[a-z]*/]];
const BOLGE_AD = { pantolonBel: 'Pantolon beli', icBacak: 'İç bacak', gogus: 'Göğüs', kalca: 'Kalça', boyun: 'Boyun', karin: 'Karın', bel: 'Bel', omuz: 'Omuz', kol: 'Kol', uyluk: 'Uyluk', baldir: 'Baldır' };
const SAYAC = [['kahve', /(^| )(kahve|turk kahvesi|nescafe|filtre|espresso|kahvem)[a-z]*( |$)/, 'Kahve'], ['cay', /(^| )(cay|cayi|caylar|bardak cay)( |$)/, 'Çay'], ['seker', /(^| )(kup seker|seker)( |$)/, 'Küp şeker']];
const saatYaz = (dk) => `${String(Math.floor(((dk + 1440) % 1440) / 60)).padStart(2, '0')}:${String((dk + 1440) % 60).padStart(2, '0')}`;
const sureYaz = (s) => `${Math.floor(s)} sa${Math.round((s % 1) * 60) ? ` ${Math.round((s % 1) * 60)} dk` : ''}`;
const ml = (x) => (Math.abs(x) >= 1000 ? `${ondalik(Math.round(x / 10) / 100)} L` : `${sayi(x)} ml`);

function saatOku(parca) { // "gece 1", "11 bucuk", "23.30", "8" → dakika (12 saatlik belirsizlik çözülmez)
  const m = parca.match(/(\d{1,2})(?:[ .:](\d{2}))?(?: ?(bucuk))?(?!\d)/); if (!m) return null;
  let h = +m[1]; let dk = m[2] ? +m[2] : m[3] ? 30 : 0; if (/^\d+\.5$/.test(parca.match(/\d+(\.\d+)?/)?.[0] || '')) dk = 30;
  return h > 23 || dk > 59 ? null : { h, dk };
}
function uykuCoz(n, bugun) {
  const t = /(evvelsi gece)/.test(n) ? gunEkle(bugun, -1) : bugun;
  const y = n.match(/(?:gece |aksam )?(\d{1,2}(?:[.:]\d{1,2})?)( bucuk)? ?(?:da|de|ta|te|gibi|sularinda)? ?(?:gibi )?(?:yat[a-z]*|uyu[a-z]*|dald[a-z]*|yastiga)/);
  const k = n.match(/(?:sabah |ogle[a-z]* )?(\d{1,2}(?:[.:]\d{1,2})?)( bucuk)? ?(?:da|de|ta|te|gibi|sularinda)? ?(?:gibi )?(?:kalk[a-z]*|uyan[a-z]*)/);
  const oku = (m) => { let [h, d] = m[1].replace(':', '.').split('.'); h = +h; d = d ? (d === '5' ? 30 : +d.padEnd(2, '0')) : m[2] ? 30 : 0; return { h, d }; };
  if (y && k) {
    const a = oku(y), b = oku(k); if (a.h > 23 || b.h > 23) return null;
    let bas = a.h * 60 + a.d; if (a.h >= 7 && a.h <= 11) bas += 720; if (a.h === 12) bas = a.d; // "11'de yattım" → 23:00, "12'de" → 00:00
    const son = b.h * 60 + b.d; const s = ((son - bas + 1440) % 1440) / 60;
    return s > 0 ? { t, yatis: saatYaz(bas), kalkis: saatYaz(son), saat: Math.round(s * 10) / 10 } : null;
  }
  const m = n.match(/(\d{1,2}(?:\.\d+)?)( bucuk)? ?saat[a-z]*(?: (\d{1,2}) ?(?:dakika|dk))?/);
  if (m && /(uyu|uyku|yattim|kestirdim)/.test(n)) { const s = +m[1] + (m[2] ? 0.5 : 0) + (m[3] ? +m[3] / 60 : 0); return { t, saat: Math.round(s * 10) / 10 }; }
  return null;
}
const tansiyonCoz = (n) => {
  const m = n.match(/(?:^| )(\d{1,3}(?:\.\d)?)(?: (?:ya|ye|a|e|ustu|bolu))? ?(\d{1,3}(?:\.\d)?)(?= |$)/); if (!m) return null;
  const d = (x) => (x < 30 ? Math.round(x * 10) : Math.round(x));
  const b = d(+m[1]), k = d(+m[2]); return b > k && b >= 60 && b <= 260 && k >= 30 && k <= 160 ? { buyuk: b, kucuk: k } : null;
};
function sureDk(n) {
  const s = n.match(/(\d+(?:\.\d+)?)( bucuk)? ?saat/); const d = n.match(/(\d+(?:\.\d+)?) ?(dakika|dk|dak)/);
  if (/(^| )(yarim|0\.5) saat/.test(n)) return 30 + (d ? +d[1] : 0);
  if (s || d) return Math.round((s ? (+s[1] + (s[2] ? 0.5 : 0)) * 60 : 0) + (d ? +d[1] : 0));
  if (/(^| )bir saat/.test(n)) return 60;
  return null;
}
const adetBul = (n) => { const m = n.match(/(?:^| )(\d+(?:\.\d+)?)(?= |$)/); return m ? +m[1] : null; };

function tekIstek(ham, n0, s, X) {
  const { bugun, saat, et } = X;
  const n = sayiN(n0);
  const t0 = gunBul(n0, bugun); const t = t0 || bugun;
  const og = ogunBul(n0); const o1 = og[0]?.id || null;
  const gA = gunAdi(t, bugun); const gB = buyuk(gA);
  const soru = SORU.test(n0.replace(/(^| )(ekler|yazar|siler|kaydeder|tasir|yapar|acar|kapatir|kurar|alir|cikarir|yapabilir|ekleyebilir|yazabilir|silebilir) (mi|mu)(sin|siniz)?( |$)/g, ' ').replace(/(^| )(misin|musun)( |$)/g, ' ').replace(/(^| )ne kadar varsa( |$)/, ' '));
  const etk = (...l) => l.includes(et?.e) && et.p > 0.3;

  // ---- Gün ya da öğün temizleme ----
  if (!soru && (SIL.test(n0) || /(^| )(temizle|sifirla|bosalt)[a-z]*( |$)/.test(n0))) {
    if (/(^| )su(yu|yumu|dan|mu|yun)?( |$)/.test(n0) && /(sifirla|temizle|tamamen|hepsini)/.test(n0)) return { p: [{ op: { op: 'suSifirla', t }, baslik: 'Suyu sıfırla', ad: `${gB} su`, once: ml(s.gunler?.[t]?.su || 0), sonra: '0 ml', tehlike: true, cumle: `${gA} yazdığın suyu sıfırlıyorum` }] };
    const tum = /(komple|tamamen|tumunu|hepsini|her seyi|butun|tum|ne varsa|bastan|sifirla|temizle|bosalt)/.test(n0);
    const kalem = kalemAra(s, n0.replace(/(^| )(kahvalti|ogle|aksam|ara ogun|sabah)[a-z]*/g, ' '), { t: t0, ogun: o1, bugun });
    if (!kalem.length) {
      if (o1 && (tum || /(kahvaltiyi|kahvaltimi|yemegi|yemegini|yemegimi|ogunu|ogunumu|ogleyi|aksami|kaydi|kaydini)/.test(n0))) {
        const l = s.gunler?.[t]?.ogun?.[o1] || []; if (!l.length) return { c: sor(`${gB} ${OGUN_AD[o1]} zaten boş; silinecek bir şey yok.`) };
        return { p: [{ op: { op: 'ogunSil', t, ogun: o1 }, baslik: `${OGUN_BUYUK[o1]} öğününü temizle`, ad: `${gB} ${OGUN_AD[o1]}`, once: `${l.length} kalem, ${kcal(l.reduce((a, x) => a + x.k, 0))}`, sonra: 'boş', tehlike: true, cumle: `${gA} ${OGUN_AD[o1]} öğünündeki ${l.length} kalemi siliyorum (${l.map((x) => yalin(x.ad).toLocaleLowerCase('tr')).join(', ')})` }] };
      }
      if (/(^| )(bugun|bugunu|gunu|gunun|dun|dunu|dunku|kayitlari|kayitlarini|yazdiklarimi|yediklerimi)[a-z]*( |$)/.test(n0) && (tum || /(bugunu|dunu|gunu|yediklerimi|kayitlari)/.test(n0)) && !/(tarti|kilo|olcu|hatirlat)/.test(n0)) {
        const l = gunKalemleri(s, t); const g = s.gunler?.[t] || {};
        if (!l.length && !g.su) return { c: sor(`${gB} için kayıt yok; silinecek bir şey bulamadım.`) };
        return { p: [{ op: { op: 'gunSil', t }, baslik: `${gB} kayıtlarını temizle`, ad: gB, once: `${l.length} kalem, ${ml(g.su || 0)} su`, sonra: 'boş', tehlike: true, cumle: `${gA} yazdığın öğünleri (${l.length} kalem), suyu (${ml(g.su || 0)}) ve hareketi siliyorum; adım, tartı ve ölçü kalır` }] };
      }
    }
  }

  // ---- "X değil Y", "X yerine Y", "X'i Y ile değiştir", "yemedim ya bulgurdu o" ----
  {
    let m = null; let a = null; let b = null;
    if ((m = ham.match(/^(.*?)\s+(?:değil(?:di)?|diil(?:di)?|degil(?:di)?|yerine)\s+(.+)$/iu)) && !/(hepsi|hepsini)/i.test(m[1])) { a = m[1]; b = m[2]; }
    else if ((m = ham.match(/^(.*?)\s+(\S+?)(?:la|le|yla|yle| ile)\s+(?:değiştir|degistir|değiş)/iu))) { a = m[1]; b = m[2]; }
    else if ((m = ham.match(/^(.*?)\s+(?:yemedim|içmedim|icmedim)\s*(?:ki|ya|yav|aslında|aslinda)?[,.]?\s+(.+)$/iu)) && besinKalemleri(m[2].replace(/(y?d[ıiuü]|t[ıiuü])(\s|$)/giu, ' ')).length) { a = m[1]; b = m[2]; }
    if (a && b && !soru) {
      const eski = kalemAra(s, sadelestirZ(a), { t: t0, ogun: o1, bugun });
      let bb = b.replace(/\b(normaldi|normal|tam yağlı(ydı)?)\b/giu, '').trim();
      let yeni = besinKalemleri(bb); if (!yeni.length) yeni = besinKalemleri(bb.replace(/(ydı|ydi|ydu|ydü|dı|di|du|dü|tı|ti|tu|tü)(?=\s|$)/giu, ''));
      if (!yeni.length && eski.length && /(normal|tam yag)/.test(sadelestirZ(b))) { const f = FOODS.find((f) => f.id === eski[0].k.fid?.replace(/-(light|yagsiz|yarim-yagli)$/, '-tam-yagli')); if (f && f.id !== eski[0].k.fid) yeni = [{ fid: f.id, ad: f.ad, por: eski[0].k.por, mik: eski[0].k.mik, g: eski[0].k.g, ...besinDeger(f, eski[0].k.g), oran: true }]; }
      // "light değildi o yoğurt normaldi": eski kalem cümlenin sonunda da geçebilir
      if (!eski.length && /light/.test(sadelestirZ(a))) { const e2 = kalemAra(s, n0, { t: t0, ogun: o1, bugun }); if (e2.length) { const f = FOODS.find((f) => f.id === e2[0].k.fid?.replace(/-light$/, '-tam-yagli')); if (f && f.id !== e2[0].k.fid) return { p: [degisSatiri(e2[0], { fid: f.id, ad: f.ad, por: e2[0].k.por, mik: e2[0].k.mik, g: e2[0].k.g, ...besinDeger(f, e2[0].k.g) }, bugun)] }; } }
      if (eski.length && yeni.length && yeni[0].fid !== eski[0].k.fid) {
        const miktarli = /(\d|yarim|bir|iki|uc|dort|dilim|kase|porsiyon|bardak|tabak)/.test(sadelestirZ(b));
        let y = yeni[0];
        if (!miktarli && !y.oran) { const f = FOODS.find((z) => z.id === y.fid); if (f && y.por === eski[0].k.por) y = { ...y, mik: eski[0].k.mik, g: Math.round((y.g / (y.mik || 1)) * eski[0].k.mik), ...besinDeger(f, (y.g / (y.mik || 1)) * eski[0].k.mik) }; }
        delete y.oran;
        return { p: [degisSatiri(eski[0], y, bugun)] };
      }
    }
  }

  const kalem = () => kalemAra(s, n0, { t: t0, ogun: o1, bugun });
  // ---- Kalem sil ----
  if (!soru && (SIL.test(n0) || YEMEDIM.test(n0) || etk('k-yemekSil')) && !/(hatirlat|bildirim|tarti|tartim|kilo |favori|alarm|sohbet|gecmis)/.test(n0)) {
    // Egzersiz silme
    if (/(yuruyus|egzersiz|spor|antrenman|kosu|yuzme|hareket)/.test(n0)) { const l = s.gunler?.[t]?.hareket || []; const h = l.at(-1); if (h) return { p: [{ op: { op: 'hareketSil', t, id: h.id }, baslik: 'Egzersizi sil', ad: `${gB} ${h.ad}`, once: `${h.dk} dk`, sonra: 'silinecek', tehlike: true, cumle: `${gA} ${h.ad.toLocaleLowerCase('tr')} kaydını siliyorum` }] }; }
    const l = kalem();
    if (l.length) {
      if (/(^| )(hepsini|butun|tum)( |$)/.test(n0) || l.length === 1) return { p: l.map((x) => silSatiri(x, bugun)) };
      return { c: sor(`${yalin(l[0].k.ad)} birden çok yerde yazılı. Hangisini sileyim?`, l.slice(0, 4).map((x) => `${buyuk(gunAdi(x.t, bugun))} ${OGUN_BUL[x.ogun]}ki ${yalin(x.k.ad).toLocaleLowerCase('tr')} silinsin`)) };
    }
    if (SIL.test(n0) && !og.length && /^(sil|siler misin|sunu sil|bunu sil|onu sil|kaldir|cikar)$/.test(n0)) return { c: neyiSileyim(s, bugun) };
    if ((SIL.test(n0) || YEMEDIM.test(n0)) && n0.split(' ').length <= 8 && (etk('k-yemekSil') || (/(^| )(sil|siler misin|siliver|silinsin)$/.test(n0) && besinKalemleri(ham).length))) { const b = besinKalemleri(ham)[0]; return { c: sor(`${gB} kayıtlarında ${b ? yalin(b.ad).toLocaleLowerCase('tr') : 'böyle bir yemek'} bulamadım. ${gunOzetCumlesi(s, t, bugun)}`, ['Dün ne yedim?', 'Bugün ne yedim?']) }; }
  }

  // ---- Tek kalemi taşı: "öğledeki yoğurdu akşama al", "onu akşama al" (bağlam) ----
  if (!soru && TASI.test(n0) && !KOPYA.test(n0)) {
    const hedef = [...og].reverse().find((x) => YONELME.test(x.w) && !/(deki|ki|dan|den)$/.test(x.w));
    if (hedef) {
      const kaynak = og.find((x) => x !== hedef)?.id || null;
      const nn = n0.replace(new RegExp(`(^| )${hedef.w}( |$)`), ' ');
      const l = kalemAra(s, nn, { t: t0, ogun: kaynak, bugun }).filter((x) => x.ogun !== hedef.id);
      if (l.length) { const x = l[0]; const t2 = /(^| )bugun/.test(n0) ? bugun : x.t; return { p: [{ op: { op: 'kalemTasi', t: x.t, ogun: x.ogun, id: x.k.id, t2, ogun2: hedef.id }, baslik: 'Öğünü değiştir', ad: yalin(x.k.ad), once: OGUN_BUYUK[x.ogun], sonra: OGUN_BUYUK[hedef.id], cumle: `${yalin(x.k.ad).toLocaleLowerCase('tr')} ${OGUN_AD[x.ogun]} öğününden ${OGUN_YON[hedef.id]} taşınıyor` }] }; }
    }
  }
  // ---- Tek kalemi kopyala: "dün öğlenki köfteyi bugün akşama kopyala ama yarım porsiyon" ----
  if (!soru && t0 && t0 !== bugun && (KOPYA.test(n0) || (EKLE.test(n0) && /(^| )bugun/.test(n0)))) {
    const hedef = [...og].reverse().find((x) => YONELME.test(x.w));
    const kaynak = og.find((x) => x !== hedef)?.id || null;
    const nn = hedef ? n0.replace(new RegExp(`(^| )${hedef.w}( |$)`), ' ') : n0;
    const l = kalemAra(s, nn, { t: t0, ogun: kaynak, bugun });
    if (l.length) { const x = l[0]; const oran = /(yarim|yarisi)/.test(n0) && x.k.mik !== 0.5 ? 0.5 / (x.k.mik || 1) : 1; const k = { ...olcekle(x.k, oran) }; delete k.id; const h = hedef?.id || x.ogun; return { p: [ekleSatiri(k, bugun, h, bugun)] }; }
  }
  // ---- Miktar: "muz yarımdı aslında", "bugünkü muzu 2 yap" ----
  if (!soru && (MIKTAR.test(n) || etk('k-yemekMiktar')) && !EKLE.test(n0) && !/(su |suyu|bardak su|boyum|yasim|hedef|kilom|tarti|belim|tema|hatirlat)/.test(n0)) {
    const l = kalem();
    if (l.length && (etk('k-yemekMiktar', 'k-duzelt', 'k-yemekDegistir') || /(^| )(yap|olsun|olacakti|duzelt|aslinda|yarimdi|0\.5|yarisini|yarisi|iki katina|fazla)( |$)/.test(n))) {
      const x = l[0]; let m = /(yarisini|yarisi)/.test(n0) ? 0.5 * x.k.mik : /iki kat/.test(n0) ? 2 * x.k.mik : adetBul(n.replace(/(\d+) gun once/, ' '));
      const gr = n.match(/(\d+) ?(gram|gr|g)( |$)/);
      if (gr) { const o = +gr[1] / x.k.g; if (o > 0 && o < 20) return { p: [degisSatiri(x, olcekle(x.k, o), bugun)] }; }
      if (m > 0 && m <= 30 && m !== x.k.mik) return { p: [degisSatiri(x, olcekle(x.k, m / x.k.mik), bugun)] };
      if (m === x.k.mik) return { c: sor(`${yalin(x.k.ad)} zaten ${mikYaz(m)} olarak yazılı.`) };
      return { c: sor(`${yalin(x.k.ad)} şu an ${kalemYaz(x.k)} olarak yazılı. Ne kadar olsun?`, ['Yarım olsun', '2 olsun', 'Vazgeç'], { komutBek: { tur: 'miktar', x: { t: x.t, ogun: x.ogun, id: x.k.id } } }) };
    }
  }

  // ---- Uyku ----
  if (/(uyudum|uyku|uyumus|yattim|kalktim|uyandim|uyumus)/.test(n0) && !soru) { const u = uykuCoz(n, bugun); if (u) return { p: [{ op: { op: 'uyku', kayit: u }, baslik: 'Uyku kaydı', ad: `${gunAdi(u.t, bugun) === 'bugün' ? 'Dün gece' : 'O gece'}`, once: '', sonra: `${sureYaz(u.saat)}${u.yatis ? ` (${u.yatis}–${u.kalkis})` : ''}`, cumle: `dün gece için ${sureYaz(u.saat)} uyku yazıyorum` }] }; if (etk('k-uyku')) return { c: sor('Uykunu yazayım: kaçta yatıp kaçta kalktın?', [], { komutBek: { tur: 'uyku' } }) }; }
  // ---- Tansiyon ----
  if (/(tansiyon|tansyon)/.test(n0) && !soru && !/(basim|gozum|bulanik|agri|catl|ilac|hap)/.test(n0)) { const x = tansiyonCoz(n); if (x) return { p: [{ op: { op: 'tansiyon', kayit: { t, zaman: `${String(saat).padStart(2, '0')}:00`, ...x } }, baslik: 'Tansiyon kaydı', ad: `${gB} tansiyon`, once: '', sonra: `${x.buyuk}/${x.kucuk} mmHg`, cumle: `${gA} tansiyonunu ${x.buyuk}/${x.kucuk} yazıyorum` }], yuksek: x.buyuk >= 180 || x.kucuk >= 110 }; if (etk('k-tansiyon')) return { c: sor('Tansiyonunu yazayım: büyük ve küçük kaç çıktı? Örneğin “12’ye 8”.', [], { komutBek: { tur: 'tansiyon' } }) }; }
  // ---- Adım ----
  if (/(^| )adim[a-z]*( |$)/.test(n0) && !soru && !/(hedef|adimi at|ilk adim|adim adim)/.test(n0)) { const m = n.match(/(\d{3,6}|\d{1,3}(?:\.\d{3}))(?= |$)/); if (m) { const a = +String(m[1]).replace('.', ''); return { p: [{ op: { op: 'adim', t, adim: a }, baslik: 'Adım kaydı', ad: `${gB} adım`, once: sayi(s.gunler?.[t]?.adim || 0), sonra: sayi(a), cumle: `${gA} adımını ${sayi(a)} yazıyorum` }] }; } }
  // ---- Çoklu ölçü: "bel 111 kalça 114 boyun 43" ----
  {
    const l = []; let r = ` ${n} `;
    for (const [b, re] of BOLGE) { const m = r.match(new RegExp(`(?: )${re.source}(?: (?:olcum|olcusu|cevresi|cevrem))? (\\d{2,3}(?:\\.\\d+)?)(?= )`)); if (m) { const v = +m[m.length - 1]; if (v >= 25 && v <= 200) { l.push([b, v]); r = r.replace(m[0], ' '); } } }
    if (!soru && l.length && (l.length > 1 || (EKLE.test(n0) || /(cm|santim|oldu|olmus|cikti)/.test(n0))) && !/(beden|giyer|marka|mekik)/.test(n0)) {
      const son = [...(s.olcum || [])].reverse();
      return { p: l.map(([b, v]) => { const once = son.find((x) => x[b] != null)?.[b]; return { op: { op: 'olcu', t, bolge: b, cm: v }, baslik: 'Ölçü kaydı', ad: BOLGE_AD[b], once: once ? `${ondalik(once)} cm` : '', sonra: `${ondalik(v)} cm`, cumle: `${BOLGE_AD[b].toLocaleLowerCase('tr')} ${ondalik(v)} cm` }; }) };
    }
  }
  // ---- Tartı ----
  if (!soru && !/(hedef|kalori|kcal|gram|boyum|adim|verdim|vermis|verdi|aldim|fazla|beden|dusmek|inmek|olmak|cocug|oglum|kizim|annem|babam)/.test(n0) && !og.some((x) => x.id !== 'kahvalti')) {
    const m = n.match(/(?:^| )(\d{2,3}(?:\.\d+)?) ?(kg|kilo|kilogram|kiloyum|kiloydum|gelmistim|geldim|gelmisim|cikti|ciktim)?(?= |$)/);
    const tk = /(^| )(tarti[a-z]*|kilom|kilomu|kiloyum|kiloydum|kilo|kg|gelmistim|geldim|gelmisim|tartildim)( |$)/.test(n0);
    if (m && +m[1] >= 30 && +m[1] <= 350 && tk && (m[2] || etk('k-tarti') || /(tarti|kilom)/.test(n0)) && (n.match(/\d+(\.\d+)?/g) || []).length === 1) {
      const once = (s.tarti || []).find((x) => x.t === t)?.kg; const son = (s.tarti || []).at(-1)?.kg;
      const v = Math.round(+m[1] * 10) / 10;
      return { p: [{ op: { op: 'tarti', t, kg: v }, baslik: 'Tartı kaydı', ad: `${gB} tartı`, once: once ? `${ondalikSabit(once)} kg` : '', sonra: `${ondalikSabit(v)} kg`, cumle: `${gA} tartısını ${ondalikSabit(v)} kg yazıyorum` }], not: son && Math.abs(son - v) > 6 ? `Son tartın ${ondalikSabit(son)} kg; aradaki fark büyük, doğru yazdığından emin ol.` : null };
    }
  }
  // ---- Egzersiz ----
  if (!soru && !/(kalori|yakar|yesem|sonra ne|oner|program|hatirlat|sinav|ne yiy|mezse|mazsa|icinde|yapsam|yapmali|lazim|gerek|mis( |$)|musun|isterse|bitince|onces?i? )/.test(n0)) {
    const h = HAREKET_DESEN.find(([, re]) => re.test(n0)); const dk = sureDk(n);
    if (dk && (h || /(spor|egzersiz|antrenman|idman)/.test(n0)) && !/(uyudum|uyku)/.test(n0)) { const x = HAREKETLER.find((z) => z.id === (h?.[0] || 'agirlik')); return { p: [{ op: { op: 'hareket', t, kayit: { tip: x.id, ad: x.ad, dk, kcal: hareketKcal(x.met, dk, s.profil.kilo) } }, baslik: 'Egzersiz kaydı', ad: `${gB} ${x.ad.toLocaleLowerCase('tr')}`, once: '', sonra: `${dk} dk, ${kcal(hareketKcal(x.met, dk, s.profil.kilo))}`, cumle: `${gA} ${dk} dakika ${x.ad.toLocaleLowerCase('tr')} yazıyorum` }] }; }
    if (!dk && etk('k-egzersiz') && et.p > 0.5 && (h || /(spor|egzersiz|antrenman)/.test(n0))) return { c: sor(`Güzel! Kaç dakika sürdü? Süreyi yaz, kaydedeyim.`, ['20 dakika', '30 dakika', '45 dakika'], { komutBek: { tur: 'egzersiz', ham } }) };
  }
  // ---- Çay, kahve, şeker sayacı ----
  if (!soru && /(sayac|(^| )say |sayaca|sayacina)/.test(`${n0} `)) {
    const x = SAYAC.find(([, re]) => re.test(n0)); const m = adetBul(n) || 1;
    if (x && m <= 30) { const eks = SIL.test(n0) || /(azalt|dus|fazla)/.test(n0); const o = s.gunler?.[t]?.sayac?.[x[0]] || 0; const y = Math.max(0, o + (eks ? -m : m)); return { p: [{ op: { op: 'sayac', t, ad: x[0], fark: eks ? -m : m }, baslik: `${x[2]} sayacı`, ad: `${gB} ${x[2].toLocaleLowerCase('tr')}`, once: sayi(o), sonra: sayi(y), cumle: `${gA} ${x[2].toLocaleLowerCase('tr')} sayacını ${sayi(y)} yapıyorum` }] }; }
  }
  // ---- Favori ----
  if (/favori/.test(n0) && !soru) {
    const cikar = SIL.test(n0); const yaz = /(favorilere|favorime|favorilerime|favoriye|favori yap|favori olsun|favorim olsun)/.test(n0);
    if (cikar || yaz) {
      const nn = n0.replace(/favori[a-z]*/g, ' ').replace(/(^| )(kahvalti|ogle|aksam)[a-z]*( yeme[a-z]*)?/g, ' ');
      if (cikar) { const l = (s.favori || []).map((id) => FOODS.find((f) => f.id === id) || (s.ozel || []).find((f) => f.id === id)).filter(Boolean).map((k) => ({ k })); const e = kalemEsle(l, nn); if (e.length) return { p: [{ op: { op: 'favori', fid: e[0].k.id, ekle: false }, baslik: 'Favorilerden çıkar', ad: yalin(e[0].k.ad), once: 'favori', sonra: 'değil', cumle: `${yalin(e[0].k.ad).toLocaleLowerCase('tr')} favorilerden çıkıyor` }] }; }
      else {
        let l = kalemAra(s, nn, { t: t0, ogun: null, bugun }).map((x) => x.k); if (l.length) l = l.slice(0, 1); if (!l.length && o1) l = s.gunler?.[t]?.ogun?.[o1] || []; if (!l.length) l = besinKalemleri(ham.replace(/favori\S*/gi, ''));
        if (l.length) return { p: l.slice(0, 6).map((k) => ({ op: { op: 'favori', fid: k.fid, ekle: true }, baslik: 'Favorilere ekle', ad: yalin(k.ad), once: '', sonra: 'favori', cumle: `${yalin(k.ad).toLocaleLowerCase('tr')} favorilere ekleniyor` })) };
        return { c: sor('Hangi yemeği favorilere ekleyeyim?') };
      }
    }
  }
  // ---- Alışveriş notu ----
  if (/(alisveris|alinacak)[a-z]*( liste[a-z]*)?/.test(n0) && /(temizle|bosalt|sifirla|hepsini sil|listemi sil|listesini sil)/.test(n0) && !soru) { const l = s.mebra?.alinacak || []; if (!l.length) return { c: sor('Alışveriş listende not yok.') }; return { p: [{ op: { op: 'alinacakSil' }, baslik: 'Alışveriş listesini temizle', ad: 'Liste', once: `${l.length} not`, sonra: 'boş', tehlike: true, cumle: `alışveriş listendeki ${l.length} notu siliyorum` }] }; }
  if (/(alisveris|market|alinacak)[a-z]*( liste[a-z]*)?/.test(n0) && EKLE.test(n0) && !soru) {
    const q = ham.replace(/(alışveriş|alisveris|market|alınacaklar?|alinacaklar?)\S*(\s+list\S*)?/giu, ' ').replace(/(^|\s)(ekle\S*|yaz\S*|koy|not al|lütfen|lutfen|bana|misin|mısın|bir de|bi de)(?=\s|$)/giu, ' , ');
    const l = q.split(/,| ve |\s{2,}/u).flatMap((x) => { const z = x.trim(); if (!z) return []; const b = ayristir(z).filter((y) => y.besin); return b.length > 1 ? b.map((y) => y.metin) : [z]; }).map((x) => x.replace(/^(da|de|bir|bi)\s+/i, '').trim()).filter((x) => x.length > 1).slice(0, 12);
    if (l.length) return { p: [{ op: { op: 'alinacak', liste: l.map(buyuk) }, baslik: 'Alışveriş listesine ekle', ad: `${l.length} kalem`, once: '', sonra: l.map(buyuk).join(', '), cumle: `alışveriş listene ${l.join(', ')} ekliyorum` }] };
  }
  // ---- Profil: boy, yaş ----
  { const m = n.replace(/(^| )([12]\.\d{2})(?= |$)/g, (_, a, x) => `${a}${Math.round(+x * 100)}`).match(/(?:^| )(boyum|boyumu|boy|yasim|yasimi|yas)( .*?)?(\d{2,3})(?= |$)/) || n.match(/(?:^| )(\d{2,3})( .*?)?(boyundayim|yasindayim)(?= |$)/);
    if (m && !soru && (EKLE.test(n0) || /(duzelt|degistir|yap|olsun|guncelle|yanlis)/.test(n0) || etk('k-profil'))) { const boy = /boy/.test(m[0]); const v = +(m[0].match(/\d+/)[0]); const a = SAYI_ARALIK[boy ? 'boy' : 'yas']; if (v >= a[0] && v <= a[1]) return { p: [{ op: { op: 'profil', alan: boy ? 'boy' : 'yas', deger: v }, baslik: 'Profil', ad: boy ? 'Boy' : 'Yaş', once: boy ? `${s.profil.boy} cm` : sayi(s.profil.yas), sonra: boy ? `${v} cm` : sayi(v), cumle: `${boy ? 'boyunu' : 'yaşını'} ${v}${boy ? ' cm' : ''} yapıyorum` }], not: 'Günlük hedefin bu bilgiyle yeniden hesaplanır.' }; return { c: sor(`Bu değer sınırların dışında; ${boy ? 'boy 120–230 cm' : 'yaş 18–100'} arasında olmalı.`) }; }
  }
  // ---- Su: "pet şişe bitirdim yarımlıktan 2 tane", "1 bardağı geri çek", "2 bardak içmiştim" ----
  {
    const sise = /(pet|sise)/.test(n0); const birim = n.match(/(\d+(?:\.\d+)?) ?(bardag?[a-z]*|litre[a-z]*|lt|ml|sise[a-z]*|cc)/);
    const suVar = /(^| )(su|suyu|suyum|sudan|suyumu|suyuma)( |$)/.test(n0) || sise;
    if (suVar && !soru && !/(sicak su|maden|meyve su|hedef|hatirlat|ayar|limon|sirke|gunde|gunler|orucu|dokmek|yemek)/.test(n0)) {
      const bardak = s.profil.bardak || 250; let v = null;
      if (birim) { const x = +birim[1]; v = /^bard/.test(birim[2]) ? x * bardak : /^(litre|lt)/.test(birim[2]) ? x * 1000 : /^sise/.test(birim[2]) ? x * 500 : x; }
      else if (sise && /(yarimlik|0\.5 ?lik|kucuk|0\.5)/.test(n)) v = 500 * (adetBul(n.replace(/0\.5/, ' ')) || 1); else if (sise) v = (/(buyuk|1\.5)/.test(n) ? 1500 : 500) * (adetBul(n.replace(/1\.5/, ' ')) || 1); else if (/(bardak|bardag)/.test(n0)) v = bardak;
      const eks = /(azalt|eksilt|cikar|dus|geri (al|cek)|fazla|yanlis|kaldir|sil)/.test(n0); const icti = /(ictim|icmistim|icmisim|bitirdim|devirdim|icdim|yuvarladim)/.test(n0) || EKLE.test(n0) || etk('k-su');
      if (v && v <= 3000 && (eks || icti)) { const o = s.gunler?.[t]?.su || 0; return { p: [{ op: { op: 'su', t, ml: eks ? -v : v }, baslik: eks ? 'Su azalt' : 'Su ekle', ad: `${gB} su`, once: ml(o), sonra: ml(Math.max(0, o + (eks ? -v : v))), cumle: `${gA} suyuna ${ml(v)} ${eks ? 'azaltıyorum' : 'ekliyorum'}`.replace('suyuna', eks ? 'suyundan' : 'suyuna') }] }; }
    }
  }
  return null;
}
function silSatiri(x, bugun) { return { op: { op: 'kalemSil', t: x.t, ogun: x.ogun, id: x.k.id }, baslik: 'Yemeği sil', ad: `${buyuk(gunAdi(x.t, bugun))} ${OGUN_AD[x.ogun]}`, once: `${yalin(x.k.ad)}, ${kalemYaz(x.k)}`, sonra: 'silinecek', cumle: `${gunAdi(x.t, bugun)} ${OGUN_BUL[x.ogun]}ki ${yalin(x.k.ad).toLocaleLowerCase('tr')} siliniyor` }; }
function degisSatiri(x, y, bugun) { const ayni = y.fid === x.k.fid || !y.fid; const adi = !ayni && yalin(y.ad) === yalin(x.k.ad) ? (z) => z : yalin; const yeni = { ...y }; delete yeni.id; return { op: { op: 'kalemDegis', t: x.t, ogun: x.ogun, id: x.k.id, yeni }, baslik: ayni ? 'Miktarı düzelt' : 'Yemeği değiştir', ad: `${buyuk(gunAdi(x.t, bugun))} ${OGUN_AD[x.ogun]}`, once: `${adi(x.k.ad)}, ${kalemYaz(x.k)}`, sonra: `${adi(yeni.ad || x.k.ad)}, ${kalemYaz({ ...x.k, ...yeni })}`, cumle: ayni ? `${gunAdi(x.t, bugun)} ${OGUN_BUL[x.ogun]}ki ${adi(x.k.ad).toLocaleLowerCase('tr')} miktarını ${mikYaz(yeni.mik ?? x.k.mik)} yapıyorum` : `${gunAdi(x.t, bugun)} ${OGUN_BUL[x.ogun]}ki ${adi(x.k.ad).toLocaleLowerCase('tr')} yerine ${adi(yeni.ad).toLocaleLowerCase('tr')} yazıyorum` }; }
function ekleSatiri(k, t, ogun, bugun) { return { op: { op: 'kalemEkle', t, ogun, kalem: k }, baslik: `${OGUN_BUYUK[ogun]} öğününe ekle`, ad: `${buyuk(gunAdi(t, bugun))} ${OGUN_AD[ogun]}`, once: '', sonra: `${yalin(k.ad)}, ${kalemYaz(k)}`, cumle: `${gunAdi(t, bugun)} ${OGUN_YON[ogun]} ${yalin(k.ad).toLocaleLowerCase('tr')} (${kalemYaz(k)}) ekliyorum` }; }
function neyiSileyim(s, bugun) {
  const l = gunKalemleri(s, bugun).slice(-3).map((x) => `${OGUN_BUL[x.ogun].replace(/^./, (c) => c.toLocaleUpperCase('tr'))}ki ${yalin(x.k.ad).toLocaleLowerCase('tr')} silinsin`);
  return sor('Neyi sileyim? Bugün son yazdıkların bunlar; başka bir şeyse adını yaz.', l);
}
const gunOzetCumlesi = (s, t, bugun) => { const l = gunKalemleri(s, t); return l.length ? `${buyuk(gunAdi(t, bugun))} yazılanlar: ${l.map((x) => yalin(x.k.ad).toLocaleLowerCase('tr')).join(', ')}.` : `${buyuk(gunAdi(t, bugun))} için yemek kaydı yok.`; };

// ---------- 6. Hatırlatmalar (birden çok; saat 24 saatlik düzene çevrilir) ----------
const HAT = [['su', /(^| )su(yu)?( |$)/, 'Su'], ['tarti', /(tarti|tartil|kilo)/, 'Sabah tartısı'], ['haftalik', /haftalik/, 'Haftalık değerlendirme'], ['olcu', /(olcu|olcum|mezura)/, 'Ölçü günü'], ['ogle', /ogle/, 'Öğle kaydı'], ['aksam', /(aksam|yemek)/, 'Akşam kaydı']];
function hatirlatmaCoz(n0, s, eskiYeni = null) {
  const n = sayiN(n0); const h = eskiYeni ? structuredClone(eskiYeni) : EY.hatirlatmaAyarlari(s); const on = EY.hatirlatmaAyarlari(s); const p = []; let not = null;
  const kapa = /(kapat|kapa|sustur|durdur|istemiyorum|kaldir|sil|iptal|kes)/; const kalsin = /(kalsin|haric|disinda|dokunma|acik kalsin)/;
  const parca = n.split(/ (?:bi de|bir de|ama|ve|ayrica) |,/);
  const kapatKume = (ids) => { for (const id of ids) if (h[id].acik) h[id] = { ...h[id], acik: false }; };
  for (const x of parca) {
    const ids = HAT.filter(([, re]) => re.test(x)).map(([i]) => i);
    if (kalsin.test(x) && ids.length) { for (const id of ids) h[id] = { ...h[id], acik: true }; continue; }
    if (/(hepsi|tum|butun|hatirlatmalari)/.test(x) && kapa.test(n) && !ids.length) { kapatKume(HAT.map(([i]) => i)); continue; }
    if (/(sabah|kahvalti)/.test(x) && !ids.length) { if (kapa.test(x) || kapa.test(n)) { not = 'Kahvaltı için ayrı hatırlatma yok; sabahki hatırlatma tartı içindir, onu kapatıyorum.'; h.tarti = { ...h.tarti, acik: false }; } else not = 'Kahvaltı için ayrı bir hatırlatma yok; sabah tartısı, öğle, akşam ve su hatırlatması var.'; continue; }
    if (!ids.length) continue;
    const id = ids.includes('ogle') ? 'ogle' : ids[0]; const m = x.match(/(?:^| )(\d{1,2})(?:[.: ](\d{2}))?(?= |$)/);
    if (kapa.test(x)) { h[id] = { ...h[id], acik: false }; continue; }
    if (m && id !== 'su') { let sa = +m[1]; if (sa < 12 && (id === 'aksam' || /(aksam|gece)/.test(x)) && sa >= 4) sa += 12; if (sa > 23) continue; const dk = m[2] === '5' ? '30' : m[2] || '00'; h[id] = { ...h[id], acik: true, saat: `${String(sa).padStart(2, '0')}:${dk}` }; continue; }
    if (m && id === 'su') { h.su = { ...h.su, acik: true, bas: `${m[1].padStart(2, '0')}:00` }; continue; }
    h[id] = { ...h[id], acik: true };
  }
  const yaz = (z) => (z.acik ? z.saat || `${z.bas}–${z.bit}` : 'kapalı');
  for (const [id, , ad] of HAT) if (yaz(h[id]) !== yaz(on[id])) p.push({ ad, once: yaz(on[id]), sonra: yaz(h[id]) });
  return { yeni: h, p, not };
}
function hatirlatmaCevap(n0, s, eski = null) {
  const r = hatirlatmaCoz(n0, s, eski);
  if (!r.p.length) return r.not ? sor(r.not, ['Hatırlatmaları aç']) : null;
  const w = kart([{ op: { op: 'hatirlatma', yeni: r.yeni }, ad: '', sonra: '', cumle: '' }], { baslik: 'Hatırlatmalar', metin: `${r.p.map((x) => `${x.ad} ${x.sonra === 'kapalı' ? 'kapanıyor' : `${x.sonra} oluyor`}`).join(', ')}. Onaylıyor musun?`, not: r.not });
  w.w.satirlar = r.p; w.hatYeni = r.yeni; return w;
}

// ---------- 7. Sorgular (yalnız okur) ----------
const haftaBasi = (a) => gunEkle(a, -((new Date(`${a}T12:00:00`).getDay() + 6) % 7));
function aralik(n, bugun) {
  if (/gecen hafta/.test(n)) { const b = haftaBasi(bugun); return { bas: gunEkle(b, -7), son: gunEkle(b, -1), ad: 'geçen hafta' }; }
  if (/(bu hafta|haftam|haftalik|hafta)/.test(n)) return { bas: haftaBasi(bugun), son: bugun, ad: 'bu hafta' };
  if (/(gecen ay)/.test(n)) { const [y, a] = bugun.split('-').map(Number); const p = a === 1 ? [y - 1, 12] : [y, a - 1]; const b = `${p[0]}-${String(p[1]).padStart(2, '0')}-01`; return { bas: b, son: gunEkle(`${bugun.slice(0, 7)}-01`, -1), ad: 'geçen ay' }; }
  if (/(bu ay|ayin)/.test(n)) return { bas: `${bugun.slice(0, 7)}-01`, son: bugun, ad: 'bu ay' };
  const m = n.match(/son (\d+) (gun|hafta|ay)/); if (m) return { bas: gunEkle(bugun, -(+m[1] * { gun: 1, hafta: 7, ay: 30 }[m[2]] - 1)), son: bugun, ad: `son ${m[1]} ${m[2] === 'gun' ? 'gün' : m[2]}` };
  return null;
}
const gunler = (b, s) => { const l = []; for (let t = b; t <= s; t = gunEkle(t, 1)) l.push(t); return l; };
const ort = (l) => l.reduce((a, x) => a + x, 0) / (l.length || 1);
const gunKcal = (s, t) => gunKalemleri(s, t).reduce((a, x) => a + (x.k.k || 0), 0);

export function sorgu(tur, n0, s, X) {
  const { bugun } = X; const n = sayilariCevir(n0); const kayit = kayitModu(s.profil);
  const A = aralik(n, bugun);
  switch (tur) {
    case 's-ogun': {
      const t = gunBul(n0, bugun) || bugun; const o = ogunBul(n0)[0]?.id; const g = buyuk(gunAdi(t, bugun));
      const l = gunKalemleri(s, t, o || null);
      if (!l.length) return C(`${g}${o ? ` ${OGUN_AD[o]} öğününde` : ''} yemek kaydın yok.`, { ciplar: [o ? `${g} ne yedim?` : 'Dün ne yedim?', 'Öğün ekle'] });
      if (o) return C(`${g} ${OGUN_AD[o]}: ${l.map((x) => `${yalin(x.k.ad).toLocaleLowerCase('tr')} (${kalemYaz(x.k)})`).join(', ')}. Toplam ${kcal(l.reduce((a, x) => a + x.k.k, 0))}.`, { ciplar: [`${g} ne yedim?`, 'Bunu bugüne kopyala'].slice(0, t === bugun ? 1 : 2), sonOgun: { t, ogun: o } });
      const par = OGUNLER.map((q) => ({ q, l: l.filter((x) => x.ogun === q.id) })).filter((x) => x.l.length).map((x) => `${OGUN_BUYUK[x.q.id]}: ${x.l.map((y) => yalin(y.k.ad).toLocaleLowerCase('tr')).join(', ')} (${kcal(x.l.reduce((a, y) => a + y.k.k, 0))})`);
      return C(`${g} yazdıkların. ${par.join('. ')}. Toplam ${kcal(gunKcal(s, t))}.`, { ciplar: ['Dün mü çok yedim bugün mü?', 'En çok ne yiyorum?'] });
    }
    case 's-sikYenen': {
      const a = A || { bas: gunEkle(bugun, -29), son: bugun, ad: 'son 30 günde' }; const m = new Map();
      for (const t of gunler(a.bas, a.son)) for (const x of gunKalemleri(s, t)) m.set(yalin(x.k.ad), (m.get(yalin(x.k.ad)) || 0) + 1);
      const l = [...m].sort((x, y) => y[1] - x[1]).slice(0, 5);
      return l.length ? C(`${buyuk(a.ad)} en sık yazdıkların: ${l.map(([k, v]) => `${k.toLocaleLowerCase('tr')} (${v} kez)`).join(', ')}.`, { ciplar: ['Alışkanlıklarım neler?', 'En son ne zaman balık yedim?'] }) : C('Bu dönemde yemek kaydın yok.');
    }
    case 's-sonYeme': {
      const GRUP = [[/balik/, /(balik|somon|levrek|cipura|hamsi|ton bal|uskumru|palamut|sardalya|alabalik|mezgit)/], [/tatli/, /(baklava|sutlac|kunefe|tatli|dondurma|kek|pasta|lokum|helva|cikolata|biskuvi|gofret|revani|kadayif)/], [/(^| )et(i)?( |$)/, /(biftek|kofte|kebap|dana|kuzu|bonfile|kavurma|sis|kiyma)/]];
      const gr = GRUP.find(([re]) => re.test(n0)); const q = n0.replace(/(^| )(en son|son|ne zaman|yedim|yemisim|yemistim|ictim|icmisim|yedigim|zaman|acaba|ya|ben)(?= |$)/g, ' ').trim();
      for (let i = 0; i < 400; i++) { const t = gunEkle(bugun, -i); const l = gunKalemleri(s, t); if (!s.gunler?.[t] && i > 120) break; const e = gr ? l.filter((x) => gr[1].test(sadelestirZ(x.k.ad))) : kalemEsle(l, q); if (e.length) return C(`En son ${gunAdi(t, bugun)} ${OGUN_AD[e[0].ogun]} öğününde: ${yalin(e[0].k.ad).toLocaleLowerCase('tr')} (${kalemYaz(e[0].k)}).`, { ciplar: [`${buyuk(gunAdi(t, bugun))} ne yedim?`, 'En çok ne yiyorum?'] }); }
      return C('Kayıtlarında bunu bulamadım. Yazmadıysan burada görünmez.', { ciplar: ['En çok ne yiyorum?'] });
    }
    case 's-gunKarsilastir': {
      const a = gunKcal(s, bugun), b = gunKcal(s, gunEkle(bugun, -1)); if (!a && !b) return C('İki gün için de yemek kaydı yok.');
      return C(`Dün ${kcal(b)}, bugün şu ana kadar ${kcal(a)} yazdın. ${a > b ? 'Bugün daha çok.' : 'Dün daha çok.'} Bugün henüz bitmedi${X.saat < 20 ? '; akşam öğünü de eklenecek' : ''}.`, { ciplar: ['Kaç kalorim kaldı?', 'Dün ne yedim?'] });
    }
    case 's-kiloFark': {
      if (kayit) return C('Bu dönemde kilo değişimini doktorun izler; ben yalnız kayıtlarını tutarım.');
      const a = A || { bas: `${bugun.slice(0, 7)}-01`, son: bugun, ad: 'bu ay' }; const l = (s.tarti || []).filter((x) => x.t <= a.son); const bas = l.filter((x) => x.t <= a.bas).at(-1) || l.find((x) => x.t >= a.bas); const son = l.at(-1);
      if (!bas || !son || bas.t === son.t) return C(`${buyuk(a.ad)} için karşılaştıracak iki tartı yok. Sabahları tartılırsan farkı söylerim.`, { eylemler: [{ tip: 'tarti', ad: 'Tartı yaz' }] });
      const f = Math.round((son.kg - bas.kg) * 10) / 10;
      return C(`${buyuk(a.ad)} ${f < 0 ? `${ondalikSabit(-f)} kg verdin` : f > 0 ? `${ondalikSabit(f)} kg arttın` : 'kilon aynı kaldı'}: ${gunAdi(bas.t, bugun)} ${ondalikSabit(bas.kg)} kg, ${gunAdi(son.t, bugun)} ${ondalikSabit(son.kg)} kg. Tek tartı günlük su oynamasını da içerir; asıl yönü trend gösterir.`, { ciplar: ['Kilom nasıl gidiyor?', 'Hedefime ne zaman ulaşırım?'] });
    }
    case 's-adim': {
      const t = !A && (gunBul(n0, bugun) || (/bugun/.test(n0) ? bugun : null)); if (t) return C(`${buyuk(gunAdi(t, bugun))} ${sayi(s.gunler?.[t]?.adim || 0)} adım görünüyor.`, { ciplar: ['Bu hafta ortalama kaç adım?'] });
      const a = A || { bas: gunEkle(bugun, -6), son: bugun, ad: 'son 7 gün' }; const l = gunler(a.bas, a.son).map((q) => s.gunler?.[q]?.adim || 0).filter(Boolean);
      return l.length ? C(`${buyuk(a.ad)} ortalaman ${sayi(Math.round(ort(l)))} adım (${l.length} günün kaydı). En yüksek günün ${sayi(Math.max(...l))} adım.`, { ciplar: ['Günde kaç adım atmalıyım?', 'Bugün kaç adım attım?'] }) : C('Bu dönemde adım kaydın yok.');
    }
    case 's-uyku': {
      const a = A || { bas: gunEkle(bugun, -29), son: bugun, ad: 'son 30 gün' }; const l = (s.saglikVeri?.uyku || []).filter((x) => x.t >= a.bas && x.t <= a.son && x.saat > 0);
      if (!l.length) { const son = (s.saglikVeri?.uyku || []).at(-1); return C(`${buyuk(a.ad)} uyku kaydın yok.${son ? ` Son kaydın ${gunAdi(son.t, bugun)}: ${sureYaz(son.saat)}.` : ''} “Gece 12’de yattım 7’de kalktım” diye yazarsan kaydederim.`, { ciplar: ['Uyku kiloyu etkiler mi?'] }); }
      return C(`${buyuk(a.ad)} ${l.length} gece kaydın var; ortalama ${sureYaz(Math.round(ort(l.map((x) => x.saat)) * 10) / 10)}. Son kayıt ${gunAdi(l.at(-1).t, bugun)}: ${sureYaz(l.at(-1).saat)}. Yetişkinler için önerilen en az 7 saat.`, { ciplar: ['Uyku kiloyu etkiler mi?', 'Daha iyi uyumak için ne yapayım?'] });
    }
    case 's-tansiyon': {
      const l = s.saglikVeri?.tansiyon || []; if (!l.length) return C('Henüz tansiyon kaydın yok. “Tansiyonum 12’ye 8” diye yazarsan kaydederim.', { eylemler: [{ tip: 'saglik', ad: 'Sağlık bölümünü aç' }] });
      const u = l.slice(-5); return C(`Son tansiyon kayıtların: ${u.map((x) => `${gunAdi(x.t, bugun)} ${x.buyuk}/${x.kucuk}`).join(', ')}. Değerleri yorumlamam; hekimine bu listeyi gösterebilirsin.`, { ciplar: ['Tansiyonu doğru nasıl ölçerim?', 'Tansiyon için nasıl beslenmeliyim?'], eylemler: [{ tip: 'saglik', ad: 'Sağlık bölümünü aç' }] });
    }
    case 's-sayac': {
      const x = SAYAC.find(([, re]) => re.test(n0)) || SAYAC[0]; const t = gunBul(n0, bugun) || bugun; const v = s.gunler?.[t]?.sayac?.[x[0]] || 0; const y = gunKalemleri(s, t).filter((q) => new RegExp(x[0] === 'cay' ? '(^| )cay' : x[0]).test(sadelestirZ(q.k.ad))).reduce((a, q) => a + (q.k.mik || 1), 0);
      const top = Math.max(v, y); return C(top ? `${buyuk(gunAdi(t, bugun))} ${sayi(top)} ${x[2].toLocaleLowerCase('tr')} yazılı.` : `${buyuk(gunAdi(t, bugun))} ${x[2].toLocaleLowerCase('tr')} kaydın yok. “1 ${x[2].toLocaleLowerCase('tr')} içtim” yazarsan sayarım.`, { ciplar: [`1 ${x[2].toLocaleLowerCase('tr')} içtim, say`, 'Günde en fazla ne kadar kafein?'] });
    }
    case 's-su': {
      if (!A) { const t = gunBul(n0, bugun); if (!t) return null; return C(`${buyuk(gunAdi(t, bugun))} ${ml(s.gunler?.[t]?.su || 0)} su yazdın; hedefin ${ml(suHedefi(s.profil, s.gunler?.[t]))}.`); }
      const l = gunler(A.bas, A.son).map((q) => s.gunler?.[q]?.su || 0).filter(Boolean); return l.length ? C(`${buyuk(A.ad)} toplam ${ml(l.reduce((a, x) => a + x, 0))} su içtin; bu yaklaşık ${sayi(Math.round(l.reduce((a, x) => a + x, 0) / (s.profil.bardak || 250)))} bardak, günde ortalama ${ml(Math.round(ort(l)))} (${l.length} gün).`, { ciplar: ['Suyum ne durumda?', 'Su neden önemli?'] }) : C('Bu dönemde su kaydın yok.');
    }
    case 's-egzersiz': {
      const a = A || { bas: haftaBasi(bugun), son: bugun, ad: 'bu hafta' }; const l = gunler(a.bas, a.son).flatMap((t) => (s.gunler?.[t]?.hareket || []).map((h) => ({ t, h }))); const dk = l.reduce((x, y) => x + (y.h.dk || 0), 0);
      return C(l.length ? `${buyuk(a.ad)} ${l.length} egzersiz, toplam ${sayi(dk)} dakika: ${l.slice(-4).map((x) => `${gunAdi(x.t, bugun)} ${x.h.ad.toLocaleLowerCase('tr')} ${x.h.dk} dk`).join(', ')}. DSÖ haftada en az 150 dakika orta tempolu hareket öneriyor.` : `${buyuk(a.ad)} egzersiz kaydın yok. “30 dakika yürüdüm” yazarsan eklerim.`, { ciplar: ['Haftada ne kadar hareket etmeliyim?', 'Evde egzersiz öner'] });
    }
    case 's-planGun': {
      const b = s.program?.baslangic; if (!b) return C('Henüz başlamış bir planın yok. Planım ekranından 30 günlük planı başlatabilirsin.', { eylemler: [EY.altSayfaEylemi('planim')] }); const g = gunFarki(b, bugun) + 1;
      return C(g > 30 ? `30 günlük planı tamamladın; bugün başlangıcından bu yana ${g}. gün.` : `30 günlük planında bugün ${g}. gün; ${30 - g} gün kaldı.`, { eylemler: [EY.altSayfaEylemi('planim')], ciplar: ['Bugün ne yapayım?'] });
    }
    case 's-olcu': {
      const b = BOLGE.find(([, re]) => new RegExp(`(^| )${re.source}( |$)`).test(n0))?.[0]; const l = (s.olcum || []).filter((x) => (b ? x[b] != null : true)); if (!l.length) return C(b ? `${BOLGE_AD[b]} ölçün kayıtlı değil.` : 'Henüz ölçü kaydın yok.', { eylemler: [{ tip: 'olcu', ad: 'Ölçü gir' }] });
      const son = l.at(-1), ilk = l[0]; if (!b) return C(`Son ölçün ${gunAdi(son.t, bugun)}: ${BOLGE.filter(([k]) => son[k] != null).map(([k]) => `${BOLGE_AD[k].toLocaleLowerCase('tr')} ${ondalik(son[k])} cm`).join(', ')}.`, { ciplar: ['Bedenim ne?'] });
      const f = Math.round((son[b] - ilk[b]) * 10) / 10; return C(`Son ${BOLGE_AD[b].toLocaleLowerCase('tr')} ölçün ${ondalik(son[b])} cm (${gunAdi(son.t, bugun)}).${!kayit && f && l.length > 1 ? ` İlk ölçüne göre ${f < 0 ? `${ondalik(-f)} cm azaldı` : `${ondalik(f)} cm arttı`}.` : ''}`, { ciplar: ['Bel ölçüsü neden önemli?', 'Nasıl ölçerim?'] });
    }
    default: return null;
  }
}
const SORGU_DESEN = [
  ['s-planGun', /(plan|program)[a-z]*.*kacinci|kacinci gun/], ['s-gunKarsilastir', /(dun|dunku)[a-z]*( mu| mi)?.*(bugun).*(cok|az|fazla)|(bugun).*(dun).*(cok|az|fazla)/],
  ['s-sikYenen', /(en cok|en sik|surekli|cogunlukla) (ne|neyi|neler|hangi)[a-z]* ?(ye|yi|ic|tuket)/], ['s-sonYeme', /(en son|son) (ne zaman|kac gun once) .*(ye|ic)|ne zaman .*(yedim|yemis|ictim) .*(son)|en son .*(yedim|yemis|ictim|icmis)[a-z]* ne zaman|ne zaman .*(yemisim|yemistim|yedim)( en son)?$/],
  ['s-ogun', /(^| )(ne|neler|nele|neyi) (yedim|yemisim|yemistim|yedm|yemişim|yedik|yazmisim|yazdim|yazmistim|girmisim|ictim|vardi)( |$)|(yediklerim|ogunlerim)[a-z]* (goster|neler|ne|listele)/],
  ['s-sayac', /(kac|ne kadar) (tane |bardak |fincan )?(kahve|cay|seker)[a-z]* .*(ic|ol|say|at|oldu)|kac (kahve|cay) (oldu|ictim|icmisim)|(kahve|cay) say[a-z]* (kac|ne)/],
  ['s-kiloFark', /(bu ay|gecen ay|bu hafta|gecen hafta|son \d+ (gun|hafta|ay)|ayda|haftada).*(kac|ne kadar) (kilo|kg).*(ver|al|gitti|dus)|kac kilo (vermisim|verdim|gitti)/],
  ['s-adim', /(ortalama|toplam|kac|ne kadar).*adim.*(at|yur|ort|hafta|$)|adim (ortalama|sayim)[a-z]*/], ['s-tansiyon', /tansiyon (gecmis|kayit|kaydi|listesi|degerler)|(son|gecen|eski) tansiyon|tansiyon[a-z]* (goster|gorebilir|kacti|neydi)/],
  ['s-uyku', /(uykum|uyku) (nasil|ortalama|suresi|kayd|durumu)|(kac|ortalama) (saat )?.*uyu(yor|mus|dum)/], ['s-su', /(hafta|dun|ay|gecen).*(su).*(ne kadar|kac|ort|toplam)|(ne kadar|kac).*su.*(dun|hafta|ay)( |$)/],
  ['s-egzersiz', /(kac|ne kadar|toplam).*(spor|egzersiz|yuruyus|antrenman).*(yap|yur|et)|(bu hafta|gecen hafta).*(spor|egzersiz) (yaptim mi|ne)/], ['s-olcu', /(son|en son|simdiki|su anki) (bel|kalca|gogus|kol|boyun|olcu)[a-z]*|(bel|kalca|gogus|kol|boyun|gobek)[a-z]* (olcum )?(kac|kacti|ne kadar)( |$|di|mis)/],
];
export function sorguTuru(n0, et) {
  if (et?.e?.startsWith('s-') && et.p > 0.55) return et.e;
  for (const [t, re] of SORGU_DESEN) if (re.test(n0)) return t;
  return et?.e?.startsWith('s-') && et.p > 0.35 ? et.e : null;
}

// ---------- 8. Kart sonrası konuşma: onayla, vazgeç, geri al, düzelt, "onu akşama al", "yanına da cacık" ----------
export const ONAYLA = /^(evet|onayla|onayliyorum|onay|tamam|tmm|ok|okey|olur|yap|kaydet|ekle|sil|evet sil|tamam sil|evet onayla|evet yaz|hadi yap|dogru|aynen|he|hee|evet kaydet|tamam kaydet|tamam yaz|yaz|uygula|evet uygula|evet lutfen|onayladim|evet dogru)( lutfen| hadi| artik)?$/;
export const VAZGEC = /(^| )(vazgec[a-z]*|bosver|bos ver|iptal|istemiyorum|gerek yok|kalsin|yapma|silme|ekleme|yazma|dur|hayir|olmaz|dokunma)( |$)/;
export const GERIAL = /(^| )(geri al[a-z]*|geri getir[a-z]*|eski haline|geri koy|geri gelsin|yaptigini geri)( |$)/;
const DUZELT = /^(yok|hayir|pardon|yanlis|yanlis oldu|aslinda|dur|ay|yo|ya|sey|duzelt|duzeltiyorum|oyle degil|o degil|degil)( |$)|(degil|degildi|diil)( |$)|(olacakti|olsun|olsa|miydi|idi)( |$)|^\d+(\.\d+)?( |$)/;
function kartCevap(ham, n0, s, b, X) {
  const k = b.kart; if (!k) return null;
  const { bugun } = X; const durum = k.durum || 'bekliyor'; const n = sayiN(n0);
  const uz = n0.split(' ').length;
  if (GERIAL.test(n0) && uz <= 7) {
    if (durum === 'uygulandi') return C('Geri aldım; kayıt eski hâlinde.', { islem: { dugme: 'geri', eid: k.eid }, kart: null });
    if (durum === 'bekliyor') return C('Henüz onaylamamıştın, bu yüzden hiçbir şey değişmedi. İşlemi iptal ettim.', { islem: { dugme: 'vazgec', eid: k.eid }, kart: null });
    return C('Geri alınacak yeni bir işlem kalmadı.', { kart: null });
  }
  if (k.hatYeni && durum === 'bekliyor' && HAT.some(([, re]) => re.test(n0)) && /(kalsin|haric|disinda|dokunma|degil|sadece)/.test(n0)) { const r = hatirlatmaCevap(n0, s, k.hatYeni); if (r) return { ...r, islem: { dugme: 'vazgec', eid: k.eid } }; }
  if (VAZGEC.test(n0) && uz <= 7 && !/\d/.test(n0.replace(/\d+ (dogru|dogruymus)/, '')) ) {
    if (durum === 'uygulandi') return C('Bunu onaylamıştın, kayıt yazıldı. İstersen geri alayım.', { ciplar: ['Geri al'], kart: k });
    return C('Tamam, vazgeçtim; hiçbir kayıt değişmedi.', { islem: { dugme: 'vazgec', eid: k.eid }, kart: null });
  }
  if (/(dogruymus|dogru)( |$)/.test(n0) && /(bosver|neyse|vazgec|kalsin)/.test(n0)) return C('Tamam, olduğu gibi kaldı; hiçbir şey değişmedi.', { islem: { dugme: 'vazgec', eid: k.eid }, kart: null });
  if (durum === 'bekliyor' && ONAYLA.test(n0)) return C(k.tip === 'yazKayit' ? 'Tamam, kaydettim.' : 'Tamam, yaptım. İstersen “geri al” yazman yeter.', { islem: { dugme: 'onayla', eid: k.eid }, kart: { ...k, durum: 'uygulandi' }, ciplar: k.tip === 'yazKayit' ? ['Kaç kalorim kaldı?'] : ['Geri al'] });
  // Soru: "kaç dilimdi o" → karttaki kalemi söyle, kart bekler
  if (/(kac|ne kadar) ?(dilim|tane|adet|gram|kalori|porsiyon)?[a-z]*( o| bu)?$/.test(n0) && k.satirlar?.length) return C(`${k.satirlar.map((x) => `${x.ad}: ${x.once || x.sonra}`).join('; ')}. ${durum === 'bekliyor' ? 'Onaylıyor musun?' : ''}`.trim(), { kart: k, ciplar: durum === 'bekliyor' ? ['Onayla', 'Vazgeç'] : [] });

  if (k.tip === 'yazKayit') {
    const og = ogunBul(n0).filter((x) => YONELME.test(x.w) || /(yemegi|ogun)/.test(n0));
    let kl = structuredClone(k.kalemler || []); let ogun = k.ogun; let degisti = false;
    const yeni = besinKalemleri(ham);
    if (og.length && uz <= 6) { ogun = og.at(-1).id; degisti = true; }
    if (/(yanina|bir de|bi de|ayrica|ustune|birde|ekle|vardi)/.test(n0) && yeni.length) { kl.push(...yeni); degisti = true; }
    else if (/(biri|bir tanesi|bi tanesi|1i).*(digeri|oburu|oteki|obur)/.test(n0) && kl.length) {
      const kokAd = yalin(kl.at(-1).ad).split(' ').at(-1).toLocaleLowerCase('tr'); const q = ham.split(/(?:diğeri|digeri|öbürü|oburu|öteki|oteki|obürü)/iu).map((z) => z.replace(/(biri|bir tanesi|bi tanesi|1i|,)/giu, ' ').trim());
      const y2 = q.map((z) => besinKalemleri(z.includes(kokAd) ? z : `${z} ${kokAd}`)[0]).filter(Boolean); if (y2.length > 1) { kl = [...kl.slice(0, -1), ...y2.map((z) => olcekle(z, 1 / (z.mik || 1)))]; degisti = true; }
    }
    else if (yeni.length > 1 && /(biri|bir tanesi|bi tanesi|digeri|oburu|oteki)/.test(n0)) { kl = [...kl.filter((x) => !yeni.some((y) => y.ad.split(' ').some((w) => x.ad.includes(w)))), ...yeni]; kl = yeni; degisti = true; }
    else if (/(sil|cikar|yoktu|kaldir)/.test(n0)) { const e = kalemEsle(kl.map((z) => ({ k: z })), n0); if (e.length) { kl = kl.filter((z) => z !== e[0].k); degisti = true; } }
    else if (!degisti) {
      const m = /(yarisi)/.test(n0) ? 0.5 : adetBul(n);
      if (m > 0 && m <= 30 && uz <= 7 && kl.length) { const e = kalemEsle(kl.map((z) => ({ k: z })), n0); const h = e.length ? e[0].k : kl.at(-1); if (yeni.length && !e.length) { kl[kl.length - 1] = yeni[0]; } else kl[kl.indexOf(h)] = olcekle(h, m / (h.mik || 1)); degisti = true; }
      else if (yeni.length && DUZELT.test(n0)) { kl[kl.length - 1] = yeni[0]; degisti = true; }
    }
    if (!degisti || !kl.length) return null;
    if (durum === 'uygulandi') return null;
    const top = kl.reduce((a, x) => a + x.k, 0);
    return C(`Düzelttim: ${buyuk(OGUN_YON[ogun])} ${kl.map((x) => `${yalin(x.ad).toLocaleLowerCase('tr')} (${kalemYaz(x)})`).join(', ')}. Toplam yaklaşık ${kcal(top)}. Doğruysa “Kaydet” düğmesine dokun.`, { w: { tip: 'yazKayit', kalemler: kl, su: k.su || 0, ogun }, islem: { dugme: 'vazgec', eid: k.eid }, ciplar: ['Kaydet', 'Vazgeç'] });
  }
  // Onay kartı düzeltmeleri
  const is = k.eylem?.islemler; const tek = is?.length === 1 ? is[0] : null; const eski = k.eylem?.tur;
  const m = adetBul(n); const uyg = durum === 'uygulandi';
  const yeniKart = (p, ek = {}) => ({ ...kart(p, ek), islem: { dugme: 'vazgec', eid: k.eid } });
  if (k.hatYeni) { const r = hatirlatmaCevap(n0, s, uyg ? null : k.hatYeni); if (r) return { ...r, islem: { dugme: 'vazgec', eid: k.eid } }; }
  if (eski === 'orucBasla' && !uyg && EY.ORUC_PLANLARI.includes(m)) return { eylem: { tur: 'orucBasla', plan: m } };
  if (m != null && uz <= 8 && (DUZELT.test(n0) || uz <= 3)) {
    const suE = tek?.op === 'su' ? tek : eski === 'suEkle' ? { t: k.eylem.tarih, ml: k.eylem.ml } : null;
    if (suE) { const bardak = s.profil.bardak || 250; const v = (/(litre|lt)/.test(n) ? m * 1000 : /(ml|cc)/.test(n) ? m : m * bardak) * Math.sign(suE.ml); const fark = uyg ? v - suE.ml : v; const o = s.gunler?.[suE.t]?.su || 0; if (!fark) return C('Zaten öyle yazılı.', { kart: k }); return yeniKart([{ op: { op: 'su', t: suE.t, ml: fark }, baslik: 'Suyu düzelt', ad: `${buyuk(gunAdi(suE.t, bugun))} su`, once: ml(o), sonra: ml(Math.max(0, o + fark)), cumle: `suyu ${ml(Math.abs(v))} olarak düzeltiyorum` }]); }
    const tE = tek?.op === 'tarti' ? tek : eski === 'tartiYaz' ? { t: k.eylem.tarih } : null;
    if (tE && m >= 30 && m <= 350) return yeniKart([{ op: { op: 'tarti', t: tE.t, kg: m }, baslik: 'Tartı kaydı', ad: `${buyuk(gunAdi(tE.t, bugun))} tartı`, once: '', sonra: `${ondalikSabit(m)} kg`, cumle: `${gunAdi(tE.t, bugun)} tartısını ${ondalikSabit(m)} kg yazıyorum; tek kayıt kalır` }]);
    if (tek?.op === 'adim') return yeniKart([{ op: { ...tek, adim: m }, baslik: 'Adım kaydı', ad: 'Adım', once: '', sonra: sayi(m), cumle: `adımı ${sayi(m)} yazıyorum` }]);
    if (tek?.op === 'olcu' || eski === 'olcuYaz') { const t = tek?.t || k.eylem.tarih, bo = tek?.bolge || k.eylem.bolge; if (m >= 25 && m <= 200) return yeniKart([{ op: { op: 'olcu', t, bolge: bo, cm: m }, baslik: 'Ölçü kaydı', ad: BOLGE_AD[bo], once: '', sonra: `${ondalik(m)} cm`, cumle: `${BOLGE_AD[bo].toLocaleLowerCase('tr')} ${ondalik(m)} cm` }]); }
    if (tek?.op === 'hareket' && !uyg) { const x = HAREKETLER.find((h) => h.id === tek.kayit.tip); const kc = hareketKcal(x.met, m, s.profil.kilo); return yeniKart([{ op: { ...tek, kayit: { ...tek.kayit, dk: m, kcal: kc } }, baslik: 'Egzersiz kaydı', ad: x.ad, once: '', sonra: `${m} dk, ${kcal(kc)}`, cumle: `${m} dakika ${x.ad.toLocaleLowerCase('tr')} yazıyorum` }]); }
    if (tek?.op === 'kalemDegis' && !uyg) { const z = (s.gunler?.[tek.t]?.ogun?.[tek.ogun] || []).find((q) => q.id === tek.id); if (z) return yeniKart([degisSatiri({ t: tek.t, ogun: tek.ogun, k: z }, olcekle({ ...z, ...tek.yeni }, m / (tek.yeni.mik ?? z.mik)), bugun)]); }
    if (tek?.op === 'profil') return yeniKart([{ op: { ...tek, deger: m }, baslik: 'Profil', ad: tek.alan === 'boy' ? 'Boy' : 'Yaş', once: '', sonra: sayi(m), cumle: `${tek.alan === 'boy' ? 'boyunu' : 'yaşını'} ${m} yapıyorum` }]);
  }
  // "onu akşama al": son eklenen kalem
  if (/(^| )(onu|bunu|sunu)( |$)/.test(n0) && ogunBul(n0).length && tek?.op === 'kalemEkle') { const o = ogunBul(n0).at(-1).id; if (!uyg) return yeniKart([ekleSatiri(tek.kalem, tek.t, o, bugun)]); }
  // "hepsini değil sadece nohut"
  if (is?.length > 1 && /(sadece|yalniz|yalnizca|bir tek)/.test(n0)) { const e = is.map((o, i) => ({ o, r: k.satirlar[i] })).filter((x) => kalemEsle([{ k: { ad: x.r.ad } }], n0).length); if (e.length) return yeniKart(e.map((x) => ({ op: x.o, baslik: k.baslik, ad: x.r.ad, once: x.r.once, sonra: x.r.sonra, cumle: `yalnız ${x.r.ad.toLocaleLowerCase('tr')}: ${x.r.sonra}` }))); }
  return null;
}
// Kart durumunu sohbet geçmişinden oku (Onayla'ya dokunuldu mu?)
export function kartDurumu(s, k) { if (!k?.eid) return k; const m = [...(s.mebra?.sohbet?.mesajlar || [])].reverse().find((x) => x.w?.eid === k.eid); return m?.w ? { ...k, durum: m.w.yazildi ? 'uygulandi' : m.w.durum || k.durum } : k; }

// ---------- 9. Ana giriş: komut ya da sorgu ise cevap; değilse null ----------
// X: { bugun, saat, et: model tahmini (ilk), b: bağlam, kayitCumlesi }
const BAG = / (?:bir de|bi de|birde|bide|ve|sonra|ardindan|ayrica|ustune|hem de) |,|;/;
const FIIL_BOL = /(\s(?:ekle|sil|yaz|kaydet|kur|kapat|çıkar|cikar|yap|al))\s+(?!(?:mısın|misin|musun|lütfen|lutfen|ama|o|onu|bunu|artık|artik|bana|hadi|yeter|tamam|dedim|ya|abi|peşin|pesin|bakalım|bakalim)(?:\s|$))(?=\S+\s+\S)/giu; // "… ekle tansiyon da 12 7"
const HAM_BAG = /\s+(?:bir de|bi de|birde|bide|ve|sonra|ardından|ardindan|ayrıca|ayrica|hem de)\s+|\s*[,;]\s+/iu;
export function komutCevabi(ham, s, X) {
  const n0 = sadelestirZ(ham); if (!n0) return null;
  const b = X.b || {}; const { bugun, et } = X;
  if (b.kart) { const r = kartCevap(ham, n0, s, { ...b, kart: kartDurumu(s, b.kart) }, X); if (r) return r; }
  else if (GERIAL.test(n0) && n0.split(' ').length <= 5) return sor('Bu konuşmada geri alınacak bir işlem yok. Neyi düzeltmek istediğini yazarsan yaparım.', ['Son eklediğimi sil', 'Bugün ne yedim?']);
  else if (/^(vazgec|vazgectim|iptal|iptal et|bosver)$/.test(n0) && !b.akis && !b.gorusme && !b.rutin) return C('Tamam. Bekleyen bir işlem yok; hiçbir şey değişmedi.', { ciplar: ['Bugün ne yapayım?'] });
  // Yarım kalan komut: eksik bilgi geldi mi?
  if (b.komutBek) {
    const q = b.komutBek; const n = sayiN(n0);
    if (q.tur === 'uyku') { const u = uykuCoz(/(uyu|yat|saat)/.test(n) ? n : `${n} saat uyudum`, bugun); if (u) return kart([{ op: { op: 'uyku', kayit: u }, baslik: 'Uyku kaydı', ad: 'Dün gece', once: '', sonra: sureYaz(u.saat), cumle: `dün gece için ${sureYaz(u.saat)} uyku yazıyorum` }]); }
    if (q.tur === 'tansiyon') { const x = tansiyonCoz(n); if (x) return tekrar(`tansiyon ${n0}`); }
    if (q.tur === 'egzersiz' && adetBul(n)) return tekrar(`${q.ham} ${/(saat|dakika|dk)/.test(n) ? n : `${adetBul(n)} dakika`}`);
    if (q.tur === 'miktar') { const z = (s.gunler?.[q.x.t]?.ogun?.[q.x.ogun] || []).find((y) => y.id === q.x.id); const m = adetBul(n); if (z && m > 0) return kart([degisSatiri({ ...q.x, k: z }, olcekle(z, m / z.mik), bugun)]); }
    if (q.tur === 'oruc') { const m = adetBul(n); if (EY.ORUC_PLANLARI.includes(m)) return { eylem: { tur: 'orucBasla', plan: m } }; }
    if (q.tur === 'yemekEkle') { const l = besinKalemleri(ham); if (l.length) return null; }
  }
  function tekrar(m) { const r = tekIstek(m, sadelestirZ(m), s, { ...X, et: null }); return r?.p ? kart(r.p) : r?.c || null; }

  if (/(hatirlat|bildirim|alarm)/.test(n0) && !/(nasil|neden|gelmiyor|nedir|sayfa|ekran|ayarlar)/.test(n0) && !SORU.test(n0)) { const r = hatirlatmaCevap(n0, s); if (r) return r; }
  if (/^(orucu|oruc|orucumu) (baslat|baslatalim|baslasin)|^oruca basla/.test(n0) && !/\d/.test(sayiN(n0)) && !kayitModu(s.profil) && !s.oruc?.baslangic) return sor('Kaç saatlik oruç başlatayım?', ['12 saatlik', '14 saatlik', '16 saatlik'], { komutBek: { tur: 'oruc' } });

  // Sorgu
  const st = !X.kayitMi && !/(^| )(yemeli|yemek lazim|yesem|yiyebilir|yiyeyim|icmeli|atmaliyim|olmali)( |$)/.test(n0) ? sorguTuru(n0, et) : null;
  if (st && !(st === 's-ogun' && !/(^| )(ne|neler|neyi|neleri|goster|listele|kac|yazdiklarim|yediklerim|ogunlerim)[a-z]*( |$)/.test(n0))) { const r = sorgu(st, n0, s, X); if (r) return { ...r, sorgu: st }; }
  if (/^(bunu|onu) bugune (kopyala|ekle|yaz)/.test(n0) && b.sonOgun) { const l = s.gunler?.[b.sonOgun.t]?.ogun?.[b.sonOgun.ogun] || []; if (l.length) return kart(l.map((k) => { const y = { ...k }; delete y.id; return ekleSatiri(y, bugun, b.sonOgun.ogun, bugun); })); }

  // Bir cümlede birden çok istek
  const hamB = ham.replace(FIIL_BOL, '$1 , ');
  if (BAG.test(n0) || /[,;]\s/.test(ham) || hamB !== ham) {
    const par = hamB.split(HAM_BAG).map((x) => x?.trim()).filter(Boolean);
    if (par.length > 1 && par.length <= 5) {
      const p = []; let not = null; let bos = 0; const fiil = par.map((x) => sadelestirZ(x)).reverse().find((x) => SIL.test(x) || EKLE.test(x)) || '';
      for (const q of par) {
        const nn = sadelestirZ(q); let r = tekIstek(q, nn, s, { ...X, et: X.tahmin?.(q) || null });
        if (!r && SIL.test(fiil) && !SIL.test(nn)) r = tekIstek(`${q} sil`, `${nn} sil`, s, X);
        if (r?.p) { p.push(...r.p); not = not || r.not; continue; }
        const bk = besinKalemleri(q);
        if (bk.length && (X.kayitCumlesi?.(q, nn) || EKLE.test(fiil) || EKLE.test(nn)) && !/(alisveris|market|favori)/.test(n0)) { const t = gunBul(nn, bugun) || gunBul(n0, bugun) || bugun; const o = ogunBul(nn)[0]?.id || ogunBul(n0)[0]?.id || ogunSaati(X.saat); p.push(...bk.map((k) => ({ ...ekleSatiri(k, t, o, bugun), yemek: true }))); continue; }
        bos++;
      }
      if (p.length > 1 && !bos && p.some((x) => !x.yemek)) return kart(p, { not });
    }
  }
  const r = tekIstek(ham, n0, s, X);
  if (r?.c) return r.c;
  if (r?.p) { const c = kart(r.p, { not: r.not }); if (r.yuksek) c.metin += ' Bu yüksek bir değer: beş dakika oturup dinlen, yeniden ölç. Yine yüksekse hekimini ara; baş ağrısı, görme bulanıklığı, göğüs ağrısı ya da uyuşma varsa beklemeden 112.'; return c; }
  // Yemek ekleme: "akşama 1 porsiyon makarna ekle", "bir avuç çekirdek çitledim" (bugün); kart eski yazarak kayıtla aynı
  if (!SORU.test(n0) && !(gunBul(n0, bugun) && gunBul(n0, bugun) !== bugun) && (YEDI.test(n0) || (EKLE.test(n0) && !/(alisveris|liste|favori|hatirlat|tarif|sayac|say )/.test(`${n0} `))) && !/(mezsem|mazsam|sem |sam |ince |unca |yarin)/.test(`${n0} `)) {
    let l = besinKalemleri(ham.replace(/(^|\s)(kahvaltı|kahvalti|öğle|ogle|öğlen|oglen|akşam|aksam|ara öğün|ara ogun)\S*/giu, ' ').replace(/(^|\s)(az önce|az once|demin|şimdi|simdi)(?=\s|$)/giu, ' '));
    const adetli = (k) => !(k.mik === 1) || new RegExp(`(\\d|bir|bi|iki|uc|dort|yarim|dilim|tabak|porsiyon|kase|bardak|avuc|gram)`).test(n0.split(sadelestirZ(yalin(k.ad)).split(' ')[0])[0]?.split(' ').slice(-4).join(' ') || '');
    if (l.length > 1) l = l.filter((k, i) => adetli(k) || !l.some((z, j) => j !== i && sadelestirZ(yalin(z.ad)).split(' ').at(-1) === sadelestirZ(yalin(k.ad)).split(' ').at(-1)));
    if (l.length) {
      const o = ogunBul(n0)[0]?.id || ogunSaati(X.saat); const su = /(^| )su( |$)/.test(n0) ? ayristir(ham).reduce((a, x) => a + (x.su || 0), 0) : 0;
      return C(`${buyuk(OGUN_YON[o])} ${l.map((k) => `${(/(sossuz|yağsız|light|çiğ)/i.test(k.ad) ? k.ad : yalin(k.ad)).toLocaleLowerCase('tr')} (${kalemYaz(k)})`).join(', ')} yazıyorum${l.length > 1 ? `, toplam yaklaşık ${kcal(l.reduce((a, k) => a + k.k, 0))}` : ''}. Doğruysa “Kaydet” düğmesine dokun ya da “kaydet” yaz.`, { w: { tip: 'yazKayit', kalemler: l, su, ogun: o }, tepki: 'mutlu', adimlar: ['Cümleni parçalara ayırdım', `${l.length} yiyeceği besin listesinde buldum`, `${OGUN_BUYUK[o]} öğününe uygun gördüm`], ciplar: ['Kaydet', 'Vazgeç'] });
    }
  }
  // Geçmiş güne yemek ("dün gece on birde bi tabak makarna yemiştim"): eski yazarak kayıt yalnız bugünü bilir
  const tg = gunBul(n0, bugun);
  if (tg && /(^| )(yedim|yemistim|yemisim|ictim|icmistim|ekle|yaz|yazmamisim|unuttum)( |$)/.test(n0) && !SORU.test(n0)) {
    const l = besinKalemleri(ham.replace(/(dün|dun|evvelsi)\s*(gece|akşam|aksam|sabah|gün|gun)?/giu, ' ').replace(/(gece|saat)?\s*(on\s*)?(bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|\d{1,2})['’]?(de|da|te|ta)\b/giu, ' '));
    if (l.length) { const o = ogunBul(n0)[0]?.id || 'ara'; return kart(l.map((k) => ekleSatiri(k, tg, o === 'ara' && /gece/.test(n0) ? 'ara' : o, bugun))); }
  }
  return null;
}
