// Mebran plan koçu (dal 119/mebran-plan, docs/tasarim/MEBRA.md §17). Kullanıcının kişisel yaşam ve beslenme planı
// (s.plan, Planım sözleşmesi surum 1) üzerinden "diyetisyenle konuşuyormuş" gibi koçluk:
//   1. Plan okuma yardımcıları (saf): saatlik akış, şu anki ve sıradaki adım, yeme penceresi, antrenman, takviye, öğün
//      havuzu (günün kalanına göre sıralı), alışveriş eksikleri, aşama ve tahmini hafta, takip günleri, tahlil değerleri,
//      HOMA-IR, planın güvenlik sınırına göre durumu. js/plan.js'e bağlı değildir (birleşimden önce yok).
//   2. Niyetler: planNiyeti(v, baglam, s) plan sorularını tanır; plan yoksa aynı niyet nazikçe "planını ekleyelim ya da
//      birlikte oluşturalım" der ve Planım'ı açan düğmeyi verir (kiloa:planAc olayı arayüzde gönderilir).
//   3. Rutin kurma görüşmesi: tanışma (mebraDiyetisyen) düzeninde tek tek sorular; cevaplar s.mebra.rutin.cevaplar.
//      Bitince kayıt uygulanırken kiloa:planOlustur olayı gönderilir (Planım ekibi s.plan'ı üretir).
//   4. Yoğun mod teklifi (kullanıcı kararı 11 Aralık): ilk hızlı istekte güvenlik sınırı anlatılır; ısrarda koşullar
//      tutarsa onaylı "Yoğun mod" Planım'ın onay kartıyla sunulur. Taban (E 1500 / K 1200) hiçbir koşulda değişmez.
// Saf motor: store'a yazmaz. Veri değiştiren her şey onay kartıyla (mebraEylem: planAdim, planAlindi, planYedim,
// planYumusat, yogunKapat) ya da cevaptaki kayit ({ tip: 'rutin' }) ile arayüzde yazılır.
// Kriz ve yeme bozukluğu sinyali her zaman önce gelir (mebra.anla, bu modülden önce).
import { anahtar, gunEkle, gunFarki } from './store.js';
import { plan as kPlan, gunToplam, kayitModu, trend, bki } from './calc.js';
import { sadelestir } from './bedenSohbet.js';
import { sayi, ondalik } from './ui.js';
import { KACIN_AD } from './mebraTarif.js';
import { kacinmaAyristir, SINIR as DIYETISYEN_SINIR } from './mebraDiyetisyen.js';
import { saatAyristir } from './mebraEylem.js';
import { kategoriEkle } from './mebraSorular.js';

const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const listeYaz = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
const ilkKucuk = (x) => String(x).charAt(0).toLocaleLowerCase('tr') + String(x).slice(1);
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const tirnak = (x) => `“${x}”`;
let eidSay = 0;
const eid = () => `p${Date.now().toString(36)}${(eidSay++).toString(36)}`;
// Onay kartı (mebraEylem düzeni): yazma yalnız "Onayla" ile, ardından "Geri al"
const onayKarti = (eylem, { baslik, satirlar, not = null }) => ({ tip: 'eylemOnay', eid: eid(), eylem, baslik, satirlar, not, tehlike: false, durum: 'bekliyor' });

// ---------- 1. Saat ve gün ----------
export const dk = (x) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(x ?? '').trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
export const hm = (d) => { const x = ((Math.round(d) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
// Saatin bulunma eki okunuşa göre: 07:00 yedi → 07:00'de, 10:30 otuz → 10:30'da, 14:00 dört → 14:00'te
const BIRLER = ['da', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'];
const ONLAR = ['da', 'da', 'de', 'da', 'ta', 'de'];
export const saatDe = (x, ki = false) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(x ?? ''));
  if (!m) return String(x ?? '');
  const n = Number(m[2]) || Number(m[1]);
  const ek = n % 10 ? BIRLER[n % 10] : n ? ONLAR[Math.floor(n / 10)] : 'da';
  return `${x}'${ek}${ki ? 'ki' : ''}`;
};
// Yönelme eki: "07:30'a", "08:00'e", "06:00'ya" (okunuşun son sözcüğüne göre)
const BIRLER_E = ['a', 'e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e', 'a'];
const ONLAR_E = ['a', 'a', 'ye', 'a', 'a', 'ye'];
export const saatE = (x) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(x ?? ''));
  if (!m) return String(x ?? '');
  const n = Number(m[2]) || Number(m[1]);
  return `${x}'${n % 10 ? BIRLER_E[n % 10] : ONLAR_E[Math.floor(n / 10)] || 'a'}`;
};
export const sureYaz = (d) => { const h = Math.floor(d / 60), m = Math.round(d % 60); return h && m ? `${h} saat ${m} dakika` : h ? `${h} saat` : `${m} dakika`; };
export const GUN_KEY = ['paz', 'pzt', 'sal', 'car', 'per', 'cum', 'cmt'];
export const GUN_ADI = { pzt: 'Pazartesi', sal: 'Salı', car: 'Çarşamba', per: 'Perşembe', cum: 'Cuma', cmt: 'Cumartesi', paz: 'Pazar' };
const GUN_ADI_KUCUK = (k) => GUN_ADI[k].toLocaleLowerCase('tr');
const GUN_RE = [[/(^| )cumartesi/, 'cmt'], [/(^| )pazartesi/, 'pzt'], [/(^| )sali( |$|ya|yi|nin|da|ki)/, 'sal'], [/(^| )carsamba/, 'car'], [/(^| )persembe/, 'per'], [/(^| )cuma( |$|ya|yi|nin|da|ki)/, 'cum'], [/(^| )pazar( |$|a|i|in|da|ki)/, 'paz']];
// Metindeki gün ifadesi (anla saatsizdir): gün anahtarı, '+1' (yarın), '-1' (dün) ya da null (bugün)
export function gunIfadesi(n) {
  for (const [re, k] of GUN_RE) if (re.test(n)) return k;
  return /(^| )yarin/.test(n) ? '+1' : /(^| )dun( |$|ku)/.test(n) ? '-1' : null;
}
export function gunCoz(g, simdi) {
  if (g && GUN_ADI[g]) return g;
  return GUN_KEY[(simdi.getDay() + (g === '+1' ? 1 : g === '-1' ? 6 : 0)) % 7];
}
export function gunAnahtari(n, simdi) {
  for (const [re, k] of GUN_RE) if (re.test(n)) return k;
  const d = new Date(simdi);
  if (/(^| )yarin/.test(n)) d.setDate(d.getDate() + 1);
  else if (/(^| )dun( |$|ku)/.test(n)) d.setDate(d.getDate() - 1);
  return GUN_KEY[d.getDay()];
}
const simdiDk = (simdi) => simdi.getHours() * 60 + simdi.getMinutes();

// ---------- 2. Plan okuma (saf) ----------
export function planOku(s) {
  const p = s?.plan;
  return p && typeof p === 'object' && (Array.isArray(p.akis) || p.ogunHavuzu || p.hedefler) ? p : null;
}
export const akisSirali = (pl) => (pl?.akis || []).filter((x) => x && dk(x.saat) != null).sort((a, b) => dk(a.saat) - dk(b.saat));
export const gunlukOku = (pl, a) => pl?.gunluk?.[a] || {};
// Akış durumu: her adımda { bas, bit, tamam, durum: 'tamam'|'simdi'|'gecti'|'sirada' }; şu anki adım, sıradaki adım
export function akisDurumu(pl, simdi = new Date()) {
  const a = anahtar(simdi);
  const isaret = gunlukOku(pl, a);
  const m = simdiDk(simdi);
  const l = akisSirali(pl).map((x) => {
    const bas = dk(x.saat);
    const bit = dk(x.bitis) ?? bas + 30;
    return { ...x, bas, bit: bit < bas ? bit + 1440 : bit, tamam: !!isaret[x.id] };
  });
  let simdiki = null;
  for (const x of l) if (x.bas <= m && m < x.bit && !x.tamam) simdiki = x;
  const sonraki = l.find((x) => x.bas > m && x !== simdiki) || null;
  for (const x of l) x.durum = x.tamam ? 'tamam' : x === simdiki ? 'simdi' : x.bas > m ? 'sirada' : 'gecti';
  const bekleyen = l.filter((x) => x.durum === 'gecti');
  return { a, adimlar: l, simdi: simdiki, sonraki, bekleyen, tamam: l.filter((x) => x.tamam).length, toplam: l.length, ilk: l[0] || null };
}
// Kart için kesit: şu anki (ya da sıradaki) adımın bir öncesi ve üç sonrası
export function akisKesiti(d, n = 5) {
  const l = d.adimlar;
  if (!l.length) return [];
  const merkez = d.simdi || d.sonraki || l.at(-1);
  const i = Math.max(0, l.indexOf(merkez) - 1);
  return l.slice(i, i + n);
}
const kartSatiri = (x) => ({ id: x.id, saat: x.saat, bitis: x.bitis || null, baslik: x.baslik, tur: x.tur, durum: x.durum, aciklama: x.aciklama || '' });

// Yeme penceresi: { bas, bit, acik, kalanDk, sonra } (gece yarısını aşan pencere de olur)
export function pencereDurumu(pl, simdi = new Date()) {
  const p = pl?.hedefler?.pencere;
  const bas = dk(p?.bas), bit0 = dk(p?.bit);
  if (bas == null || bit0 == null) return null;
  const m = simdiDk(simdi);
  const bit = bit0 <= bas ? bit0 + 1440 : bit0;
  const mm = m < bas && bit > 1440 && m + 1440 < bit ? m + 1440 : m;
  const acik = mm >= bas && mm < bit;
  const sure = bit - bas;
  if (acik) return { bas: p.bas, bit: p.bit, acik, kalanDk: bit - mm, sure, durum: 'acik' };
  if (mm < bas) return { bas: p.bas, bit: p.bit, acik, kalanDk: bas - mm, sure, durum: 'once' };
  return { bas: p.bas, bit: p.bit, acik, kalanDk: bas + 1440 - mm, sure, durum: 'sonra' };
}

export const GRUP_AD = { ana1: '1. ana öğün', ara: 'Ara öğün', ana2: '2. ana öğün' };
const GRUP_IYELIK = { ana1: '1. ana öğününde', ara: 'ara öğününde', ana2: '2. ana öğününde' };
const OGUN_HEDEF = (h) => (h >= 5 && h < 11 ? 'kahvalti' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 23 ? 'aksam' : 'ara');
// Aşama haftası: "12–14. hafta", tek hafta "5. hafta", başlangıç (0. hafta) yazılmaz
export const haftaAraligi = (h) => (!h?.length || !h[1] ? null : h[0] === h[1] ? `${h[0]}. hafta` : `${h[0]}–${h[1]}. hafta`);
// Kartta gün kısaltması (adın ilk üç harfi Pazartesi ile Pazar'ı, Cuma ile Cumartesi'yi karıştırır)
export const GUN_KISA = { pzt: 'Pzt', sal: 'Sal', car: 'Çar', per: 'Per', cum: 'Cum', cmt: 'Cmt', paz: 'Paz' };
export const OGUN_AD = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
const OGUN_YON = { kahvalti: 'kahvaltıya', ogle: 'öğle yemeğine', aksam: 'akşam yemeğine', ara: 'ara öğüne' };
const grupAkisi = (pl, g) => akisSirali(pl).find((x) => x.ogunGrubu === g) || null;
export function grupOgunu(pl, g) {
  if (g === 'ara') return 'ara';
  const x = grupAkisi(pl, g);
  return x ? OGUN_HEDEF(Math.floor(dk(x.saat) / 60)) : g === 'ana1' ? 'ogle' : 'aksam';
}
// Metinden grup: açık sözcük ya da öğün adı (planın saatine en yakın grup); yoksa null
export function grupBul(n, pl) {
  if (/(ara ogun|atistirma|protein kopru|ara ogune|ara ogunde)/.test(n)) return 'ara';
  if (/(1 ogun|1 ana ogun|birinci (ana )?ogun|ilk (ana )?ogun|ana ogun 1|brunch)/.test(n)) return 'ana1';
  if (/(2 ogun|2 ana ogun|ikinci (ana )?ogun|son (ana )?ogun|ana ogun 2)/.test(n)) return 'ana2';
  const hedef = /(kahvalti|sabah)/.test(n) ? 8 * 60 : /(ogle|oglen)/.test(n) ? 13 * 60 : /(aksam|aksama|gece)/.test(n) ? 19 * 60 : null;
  if (hedef == null || !pl) return null;
  const l = ['ana1', 'ana2'].map((g) => [g, grupAkisi(pl, g)]).filter(([g, x]) => x || pl.ogunHavuzu?.[g]?.length);
  if (!l.length) return null;
  return l.sort((a, b) => Math.abs((dk(a[1]?.saat) ?? (a[0] === 'ana1' ? 600 : 1080)) - hedef) - Math.abs((dk(b[1]?.saat) ?? (b[0] === 'ana1' ? 600 : 1080)) - hedef))[0][0];
}
// Saate göre sıradaki öğün grubu (şu an süren ya da sıradaki öğün adımı)
export function saatGrubu(pl, simdi) {
  const m = simdiDk(simdi);
  const l = akisSirali(pl).filter((x) => x.ogunGrubu);
  const x = l.find((y) => (dk(y.bitis) ?? dk(y.saat) + 30) > m) || l[0];
  return x?.ogunGrubu || (m < 13 * 60 ? 'ana1' : m < 16 * 60 ? 'ara' : 'ana2');
}
// Günün kalanı: plan aralığının üst ucu (yoksa uygulama hedefi) eksi bugün yazılanlar
export function gununKalani(s, pl, a) {
  const t = gunToplam(a);
  const ust = pl?.hedefler?.kcal?.[1] ?? pl?.hedefler?.kcal?.[0] ?? null;
  const pAlt = pl?.hedefler?.protein?.[0] ?? null;
  return { yenen: t.k, yenenP: t.p, kcal: ust != null ? Math.round(ust - t.k) : null, protein: pAlt != null ? Math.max(0, Math.round(pAlt - t.p)) : null };
}
// Seçenekler: günün kalanına sığanlar önce (proteini yüksek olan önde), sonra kalanlar (kalorisi düşük olan önde)
export function ogunSecenekleri(pl, g, kalan = null) {
  const l = (pl?.ogunHavuzu?.[g] || []).filter((x) => x && x.makro);
  const sigar = (x) => kalan?.kcal == null || x.makro.kcal <= kalan.kcal + 50;
  return l.map((x) => ({ id: x.id, ad: x.ad, makro: { kcal: Math.round(x.makro.kcal || 0), p: Math.round(x.makro.p || 0), k: Math.round(x.makro.k || 0), y: Math.round(x.makro.y || 0) }, malzemeler: (x.malzemeler || []).map((z) => (z.gram ? `${z.metin} ${z.gram} g` : z.metin)).slice(0, 4), uyar: kalan?.kcal == null ? null : sigar(x) }))
    .sort((a, b) => (sigar(b) - sigar(a)) || (sigar(a) ? b.makro.p - a.makro.p : a.makro.kcal - b.makro.kcal));
}
export function secenekBulPlan(pl, g, id) { return (pl?.ogunHavuzu?.[g] || []).find((x) => x.id === id) || null; }

export const alisverisEksik = (pl) => (pl?.alisveris || []).map((g) => ({ grup: g.grup, ogeler: (g.ogeler || []).filter((x) => !x.alindi) })).filter((g) => g.ogeler.length);
const tumOgeler = (pl) => (pl?.alisveris || []).flatMap((g) => (g.ogeler || []).map((x) => ({ ...x, grup: g.grup })));

// Takviye: metindeki ad (ilk anlamlı sözcük, ör. "b12", "omega") ile eşleşen takviye
const takviyeKoku = (ad) => sadelestir(String(ad).replace(/\(.*?\)/g, '')).split(' ').filter((w) => w.length >= 2 && !/^(vitamin|vitamini|takviye)$/.test(w))[0] || sadelestir(ad);
export function takviyeBul(pl, n) {
  return (pl?.takviyeler || []).find((t) => { const k = takviyeKoku(t.ad); return k && new RegExp(`(^| )${k.replace(/[^a-z0-9]/g, '')}`).test(n); }) || null;
}
// Takviyenin akıştaki adımı (tür takviye, başlığında adı geçen); yoksa günlükte "takviye:<id>" anahtarı
export function takviyeAdimi(pl, t) {
  const k = takviyeKoku(t.ad);
  const x = akisSirali(pl).find((y) => y.tur === 'takviye' && sadelestir(y.baslik).includes(k));
  return x ? x.id : `takviye:${t.id}`;
}
// Akış adımı adı: "sabah yürüyüşünü yaptım", "antrenmanı bitirdim" (yalnız hareket, takviye, oruç, uyku, diğer)
const ADIM_TUR = new Set(['hareket', 'takviye', 'oruc', 'uyku', 'diger', 'su']); // su: yalnız "su molası" gibi dört harfli adla eşleşir; "su içtim" su niyetinde kalır
const ADIM_DOLGU = new Set(['sabah', 'aksam', 'ogle', 'gece', 'gunun', 'bugun', 'kisa', 'uzun']);
export function adimBul(pl, n, simdi) {
  const toks = n.split(' ');
  const es = (w) => toks.some((t) => t.length >= 4 && w.length >= 4 && (t.startsWith(w.slice(0, Math.max(4, w.length - 2))) || w.startsWith(t.slice(0, Math.max(4, t.length - 2)))));
  const m = simdiDk(simdi);
  const aday = akisSirali(pl).filter((x) => ADIM_TUR.has(x.tur)).map((x) => {
    const w = sadelestir(x.baslik).split(' ');
    const ana = w.filter((y) => !ADIM_DOLGU.has(y));
    const sifat = w.filter((y) => ADIM_DOLGU.has(y));
    if (!ana.some(es)) return null;
    return { x, p: ana.filter(es).length * 2 + sifat.filter((y) => toks.includes(y)).length * 3 - Math.abs(dk(x.saat) - m) / 1440 };
  }).filter(Boolean).sort((a, b) => b.p - a.p);
  return aday[0]?.x || null;
}

// Aşama: trend kilosuna göre geçilen aşama, sıradaki aşama, kalan kg ve tahmini hafta (son 3 haftanın trend eğiminden)
export function trendDurumu(s, a) {
  const tl = (s.tarti || []).filter((x) => x.t <= a && Number.isFinite(x.kg)).sort((x, y) => (x.t < y.t ? -1 : 1));
  if (!tl.length) return { kg: s.profil?.kilo ?? null, haftalik: null };
  const tr = trend(tl);
  const son = tr.at(-1);
  const bas = tr.find((x) => x.t >= gunEkle(son.t, -21)) || tr[0];
  const g = gunFarki(bas.t, son.t);
  return { kg: son.trend, haftalik: g >= 7 ? ((son.trend - bas.trend) / g) * 7 : null };
}
export function asamaDurumu(pl, kg, haftalik = null) {
  const l = (pl?.asamalar || []).filter((x) => Number.isFinite(Number(x.hedefKg))).map((x) => ({ ...x, hedefKg: Number(x.hedefKg) }));
  if (!l.length || kg == null) return null;
  const kayip = l[0].hedefKg >= l.at(-1).hedefKg;
  const gecti = (x) => (kayip ? kg <= x.hedefKg + 0.05 : kg >= x.hedefKg - 0.05);
  let mevcut = -1;
  l.forEach((x, i) => { if (gecti(x)) mevcut = i; });
  if (mevcut < 0) mevcut = 0;
  const sonrakiI = l.findIndex((x, i) => i > mevcut && !gecti(x));
  const sonraki = sonrakiI >= 0 ? l[sonrakiI] : null;
  const kalanKg = sonraki ? Math.abs(kg - sonraki.hedefKg) : 0;
  const hiz = haftalik != null ? (kayip ? -haftalik : haftalik) : null;
  const tahminiHafta = sonraki && hiz != null && hiz >= 0.05 ? Math.ceil(kalanKg / hiz) : null;
  const bas = l[0].hedefKg, son = l.at(-1).hedefKg;
  const oran = bas === son ? 1 : Math.min(1, Math.max(0, (bas - kg) / (bas - son)));
  return { asamalar: l, mevcutI: mevcut, sonrakiI, sonraki, kalanKg, tahminiHafta, oran, kayip, bitti: !sonraki };
}

// Takip günleri: tartı (haftada bir, gün ve saat) ve mezura (n haftada bir; son ölçüden sayılır)
function sonrakiGun(simdi, key, saat = null) {
  const hedef = GUN_KEY.indexOf(key);
  if (hedef < 0) return null;
  let fark = (hedef - simdi.getDay() + 7) % 7;
  if (fark === 0 && saat && dk(saat) != null && simdiDk(simdi) > dk(saat) + 120) fark = 7;
  return fark;
}
const farkYaz = (f) => (f === 0 ? 'bugün' : f === 1 ? 'yarın' : `${f} gün sonra`);
export function takipDurumu(pl, s, simdi = new Date()) {
  const tk = pl?.takip || {};
  const tarti = tk.tartiGun && GUN_ADI[tk.tartiGun] ? { gun: tk.tartiGun, saat: tk.tartiSaat || null, fark: sonrakiGun(simdi, tk.tartiGun, tk.tartiSaat) } : null;
  let mezura = null;
  if (tk.mezuraGun && GUN_ADI[tk.mezuraGun]) {
    const n = Math.max(1, Number(tk.mezuraHaftada) || 2);
    const son = (s.olcum || []).filter((o) => o.t <= anahtar(simdi) && ['bel', 'kalca', 'gogus', 'karin', 'pantolonBel'].some((b) => Number.isFinite(Number(o[b])) && o[b] !== '')).map((o) => o.t).sort().at(-1) || null;
    let fark = sonrakiGun(simdi, tk.mezuraGun);
    if (son) { while (gunFarki(son, gunEkle(anahtar(simdi), fark)) < n * 7 - 3) fark += 7; }
    mezura = { gun: tk.mezuraGun, haftada: n, son, fark, bolgeler: tk.mezuraBolgeler || [] };
  }
  return { tarti, mezura, sapma: tk.sapma || null };
}
const BOLGE_AD = { bel: 'bel', kalca: 'kalça', gogus: 'göğüs', karin: 'karın', pantolonBel: 'pantolon beli', boyun: 'boyun', kol: 'kol', bacak: 'bacak' };

// HOMA-IR (Matthews 1985): glukoz mg/dL × insülin µIU/mL / 405; glukoz mmol/L ise / 22,5
export const HOMA_BOLEN = 405;
export function homaIr(glukoz, insulin) {
  const g = Number(glukoz), i = Number(insulin);
  if (!(g > 0) || !(i > 0) || i > 300 || g > 600) return null;
  const mmol = g < 30;
  return { deger: Math.round(((g * i) / (mmol ? 22.5 : HOMA_BOLEN)) * 100) / 100, mmol, g, i };
}
export function klinikHoma(pl) {
  const k = pl?.klinik || [];
  const g = k.find((x) => /(glukoz|glikoz|seker)/.test(sadelestir(x.ad)) && !/hba1c/.test(sadelestir(x.ad)));
  const i = k.find((x) => /insulin/.test(sadelestir(x.ad)));
  return g && i ? homaIr(g.deger, i.deger) : null;
}

// Planın güvenlik sınırına göre durumu: alt kalori tabanın altında mı, açık uygulama sınırını aşıyor mu
export const ACIK_SINIR = 1000;
export const ACIK_ORAN = 0.3;
export function planGuvenlik(pl, p) {
  const alt = Number(pl?.hedefler?.kcal?.[0]);
  if (!Number.isFinite(alt) || !p?.kilo) return null;
  const k = kPlan(p);
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  const sinir = Math.round(Math.min(ACIK_SINIR, k.tdee * ACIK_ORAN));
  const acik = Math.round(k.tdee - alt);
  return { alt, taban, tdee: k.tdee, acik, sinir, tabanAlti: alt < taban, acikFazla: acik > sinir, uygHedef: k.hedef };
}
const guvenlikCumlesi = (g) => (!g || (!g.tabanAlti && !g.acikFazla) ? null
  : g.tabanAlti ? `Planındaki alt sınır (${kcal(g.alt)}) Kiloa'nın güvenlik tabanının (${kcal(g.taban)}) altında; uygulama senin için bu tabanın altına inmez. Bunu diyetisyeninle ya da hekiminle konuşmanı öneririm.`
    : `Planındaki alt sınır günde yaklaşık ${kcal(g.acik)} açık demek; Kiloa açığı en çok ${kcal(g.sinir)} ile sınırlı tutar ve hedefin ${kcal(g.uygHedef)} kalır. Bunu diyetisyeninle ya da hekiminle konuşmanı öneririm.`);

// ---------- 3. Niyetler ----------
const PLAN_NIYETLERI = ['planGenel', 'planSimdi', 'planAdimYap', 'planOgun', 'planYedim', 'planAntrenman', 'planTakviye', 'planAlisveris', 'planAlindiYap',
  'planAsama', 'planKural', 'planSapma', 'planPencere', 'planTakip', 'planKlinik', 'homaIr', 'planHedef', 'planEkle', 'hizliIstek', 'yogunMod', 'yogunKapat'];
export const RUTIN_NIYETLERI = ['rutinBasla', 'rutinCevap', 'rutinDurdur', 'rutinDevam', 'rutinOzet', 'rutinDegistir'];
export const planNiyetiMi = (x) => PLAN_NIYETLERI.includes(x) || RUTIN_NIYETLERI.includes(x);

const RUTIN_BASLA = /(planimi (olustur|kur|hazirla|yap)|plan(imi)? olustural[a-z]*|plan olustur|yeni plan (olustur|kur)|rutin(imi)? (kur|olustur|hazirla)[a-z]*|bana (bir )?rutin|bana gunluk program|gunumu (duzenle|planla|kur|organize et)[a-z]*|gunlerimi (duzenle|planla|kur)[a-z]*|hayatimi (duzenle|planla)[a-z]*|yasamimi duzenle[a-z]*|yasam planimi|rutin kural[a-z]*|rutin gorusme[a-z]*|programimi olustur|birlikte plan (yap|kur|olustur)[a-z]*|planimi birlikte)/;
const RUTIN_DEGIS = /(rutin(imi|i)? (degistir|guncelle|duzenle|yenile)[a-z]*|planimi degistir[a-z]*|saatlerimi degistir[a-z]*|rutinimi yeniden)/;
const RUTIN_OZET = /(rutinim ne( |$)|rutin ozet[a-z]*|rutinimi goster|rutin cevaplarim|rutinim nasil kuruldu|gunum nasil kurul[a-z]*)/;
const RUTIN_DEVAM = /(rutin(e|imize)? (kurmaya )?devam|rutine don[a-z]*|rutin sorularina devam|rutin gorusmesine devam)/;
const DURDUR = /(gorusmeyi (bitir|durdur|birak|kapat|sonra)[a-z]*|rutini (sonra|birak)[a-z]*|sonra devam|sonra konusalim|simdilik yeter|yeter bu kadar|bitirelim|daha sonra devam)/;
const GEC = /^(gec|gecelim|atla|atlayalim|pas|pas gec|bilmiyorum|bilmem|emin degilim|sonraki|sonraki soru|bunu gec|gec bunu|cevap vermeyeyim|soylemek istemiyorum)$/;
const SORU_SOZU = /(^| )(kac|ne zaman|nasil|neden|niye|nedir|ne demek|nerede|hangi|mi|mu|misin|musun)( |$)/;

const ADIM_FIIL = /(^| )(yaptim|yapildi|tamamladim|tamamlandi|bitirdim|bitti|hallettim|tamamdir|ictim|aldim|alindi)( |$)/;
const ISRAR = /(yine de|gene de|israr|ben yine|ama ben (istiyorum|yapmak)|riskini aliyorum|biliyorum ama|farkindayim|kabul ediyorum|olsun ben|daha hizlisini istiyorum|hala istiyorum)/;
const HIZLI_ISTEK = /(sert (bir )?diyet|acil(en)? (kurtul|kilo ver|zayifla)[a-z]*|hemen (kurtul|zayifla)[a-z]*|cok hizli (kilo|zayifla|vermek|ver)[a-z]*|agresif (acik|diyet|kilo)|hizlandirilmis (acik|diyet|plan)|acigi (artir|buyut)[a-z]*|acigimi (artir|buyut)[a-z]*|kilolarimdan (hemen|acil|hizla) kurtul[a-z]*)/;
export const HIZLI_SOZ = /(daha hizli|hizli kilo|hizli zayifla|hizli vermek|sok diyet|daha az yesem|sert diyet|acil kilo|acil zayifla|hizlandir)/;
const BILGI_SORU = /(nedir|ne demek|neden|niye|guvenli mi|zararli mi|tehlikeli mi|riskli mi)/;
const YOGUN_AC = /(yogun mod(u)? (ac|baslat|istiyorum|aktif)[a-z]*|yogun moda (gec|al)[a-z]*|yogun modu acalim|yogun mod istiyorum)/;
const YOGUN_KAPAT = /(yogun mod(u)? (kapat|bitir|durdur|iptal)[a-z]*|normal moda (don|gec)[a-z]*|yogun moddan cik[a-z]*)/;

const sayilar = (n) => (n.match(/\d+(?:\.\d+)?/g) || []).map(Number);
// Kart düğmeleri ve bağlam takibi önce; sonra açık plan sözcükleri; plan varken genel sorular (ör. "akşam ne yesem")
export function planNiyeti(v, baglam = {}, s = {}, { simdi = new Date() } = {}) { // simdi: yalnız adım eşleşmesinde yakın saat önceliği
  const n = v.n || '';
  const pl = planOku(s);
  const b = baglam.plan || null;
  const kisa = v.t?.length ?? n.split(' ').length;
  if (baglam.planAdim) return { niyet: 'planAdimYap', akisId: baglam.planAdim };
  if (baglam.planYedim) return { niyet: 'planYedim', ...baglam.planYedim };
  if (!n) return null;
  // Yoğun mod: kapatma, açma, ısrar (ilk hızlı istek "taban" ya da "hizliIstek" cevabından sonra)
  if (YOGUN_KAPAT.test(n)) return { niyet: 'yogunKapat' };
  if (/yogun mod/.test(n) && /(nedir|ne demek|risk|tehlike|zarar|guvenli mi|nasil bir sey)/.test(n)) return { niyet: 'bilgi', bilgi: { id: 'yogun-mod' } };
  if (YOGUN_AC.test(n)) return { niyet: 'yogunMod' };
  // Israr: önceki cevap hızlı isteğe güvenlik sınırını anlattıysa (taban ya da hizliIstek; planKanca konu 'hizli' koyar)
  if (b?.konu === 'hizli' && (HIZLI_ISTEK.test(n) || ISRAR.test(n) || HIZLI_SOZ.test(n)) && !BILGI_SORU.test(n)) return { niyet: 'yogunMod', israr: true };
  if (HIZLI_ISTEK.test(n) && !BILGI_SORU.test(n)) return { niyet: 'hizliIstek' };
  if (/homa/.test(n)) return { niyet: 'homaIr', sayi: sayilar(n.replace(/homa ir/g, '')) };
  if (/^plan(imi)? ekle$|(planimi ekle|plan ekle[a-z]*|plani(mi)? ice aktar[a-z]*|planimi yukle[a-z]*|hazir (bir )?planim var|diyetisyenimin plani|planimi yapistir[a-z]*)/.test(n)) return { niyet: 'planEkle' };
  // Bağlam takibi (son plan konusu, bir tur)
  if (b) {
    if (b.konu === 'ogun' && /(^| )(bunu|bunlari|onu|ilkini|birinciyi|ikincisini|ucuncusunu|sonuncuyu|sunu) (yedim|yiyecegim|yiyorum)/.test(n)) {
      const sira = /(ikinci)/.test(n) ? 1 : /(ucuncu)/.test(n) ? 2 : /(sonuncu)/.test(n) ? (b.sec?.length || 1) - 1 : 0;
      return { niyet: 'planYedim', grup: b.grup, id: b.sec?.[sira] || null };
    }
    if (b.konu === 'ogun' && kisa <= 5 && !/(yedim|ictim)/.test(n)) {
      const g = grupBul(n, pl);
      if (g && /(^peki|^ya |^ya$|da|de|icin|ne var|ne yiyeyim|ne yesem|secenek)/.test(n)) return { niyet: 'planOgun', grup: g };
      if (/^(baska|baskasi|baska secenek|diger(leri)?|daha)( var mi)?$/.test(n)) return { niyet: 'planOgun', grup: b.grup, kaydir: (b.kaydir || 0) + 3 };
    }
    if (b.konu === 'antrenman' && kisa <= 4 && (/(^| )(yarin|dun)/.test(n) || GUN_RE.some(([re]) => re.test(n)))) return { niyet: 'planAntrenman', gun: gunIfadesi(n) };
    if (['simdi', 'adim'].includes(b.konu) && /^(tamam |evet |peki )?(yaptim|yapildi|tamamladim|bitirdim|hallettim|tamamdir|bitti|yaptim bile|onu yaptim|bunu yaptim)$/.test(n)) return { niyet: 'planAdimYap', akisId: b.akisId || null };
    if (b.konu === 'takviye' && /^(tamam |evet )?(aldim|ictim|onu aldim|aldim bile)$/.test(n)) return { niyet: 'planAdimYap', takviye: b.takviye || null };
    if (b.konu === 'asama' && kisa <= 5 && /(sonraki|ondan sonra|sonra ne|bir sonraki)/.test(n)) return { niyet: 'planAsama' };
  }
  // Plan varken: "<adım> yaptım", "B12 aldım", "<alışveriş öğesi> aldım"
  if (pl && ADIM_FIIL.test(n) && !/ (mi|mu)( |$)/.test(n)) {
    const t = takviyeBul(pl, n);
    if (t && /(aldim|ictim|yuttum)/.test(n)) return { niyet: 'planAdimYap', takviye: t.id };
    if (/(aldim|alindi)/.test(n) && !/kilo/.test(n)) {
      const oge = alisverisEslesen(pl, n);
      if (oge) return { niyet: 'planAlindiYap', oge: oge.id };
    }
    if (/(yaptim|yapildi|tamamladim|bitirdim|hallettim)/.test(n)) { const x = adimBul(pl, n, simdi); if (x) return { niyet: 'planAdimYap', akisId: x.id }; }
  }
  // Açık plan sözcükleri (plan yoksa aynı niyet nazik "planını ekleyelim" cevabı verir)
  if (/(plan disi|plandan cik|plandan sap|plani(mi)? boz|rutin(imi)? boz|plana uy(ama|ma)d|rutine uy(ama|ma)d|sapma (yaptim|oldu)|planda olmayan|plan disina|planin disinda)/.test(n)) return { niyet: 'planSapma' };
  if (/(bugun(ku)? planim)/.test(n)) return pl ? { niyet: 'planSimdi' } : null;
  if (/(rutinimde|rutinime gore|rutinde siradaki|rutinim bugun|bugunku rutin|bugun rutinim|gunun rutini|siradaki adim|sonraki adim|siradaki adimim|planimda siradaki|planima gore (simdi|ne yap|bugun ne yap)|plandaki siradaki|bugun hangi adim|isaretledigim adim)/.test(n) || (pl && /^(peki )?(siradaki|sirada) ne( var)?$|^siradaki$/.test(n))) return { niyet: 'planSimdi' };
  if (/(ara ogun secenek|ogun secenek|ogun havuz|havuzumda|havuzdan|1 (ana )?ogun|birinci (ana )?ogun|ilk ana ogun|2 (ana )?ogun|ikinci (ana )?ogun|ana ogun (1|2)|protein kopru|planima gore ne (ye|yi)|plana gore ne (ye|yi)|planimdaki (ogun|ara ogun|yemek))/.test(n) && !/(yedim|ictim)/.test(n)) return { niyet: 'planOgun', grup: grupBul(n, pl) };
  if (/(antrenman(im|imi|in|im ne)|antrenman program|idman(im|imi)|spor program(im)?|egzersiz programim|bugun hangi (spor|egzersiz|antrenman)|(bugun|yarin) (spor|antrenman|idman) (var mi|ne|gunu)|antrenman gunu)/.test(n) && !/(ekle|kaydet|nasil eklen|evde|ev icin|ekipmansiz|aletsiz|yeni baslayan|baslangic icin|ornek|oner)/.test(n)) return { niyet: 'planAntrenman', gun: gunIfadesi(n) };
  if (/(takviye(lerim|leri(mi)?|mi|imi)?( |$)(saat|ne zaman|aldim mi|ictim mi|kacta)|takviye saat|takviyelerim|vitaminlerimi? (ne zaman|saat)|(b12|omega|d vitamini|magnezyum|demir hap|cinko|multivitamin)[a-z]* (aldim mi|ictim mi|ne zaman|saat kacta|kacta|almayi unuttum mu))/.test(n)) return { niyet: 'planTakviye', takviye: pl ? takviyeBul(pl, n)?.id || null : null };
  if (/(alisveris listem|alisveris listemde|alisveris listemi|alisverisimde|eksiklerim|neler eksik|alinacak listesi|eksik ne var|ne almam (lazim|gerek)|markette ne alayim|marketten ne alayim|alinacaklar)/.test(n) && pl) return { niyet: 'planAlisveris' }; // plan yoksa genel alışveriş listesi niyeti
  if (/(planimdaki alisveris|plandaki alisveris|plan(imin)? alisveris)/.test(n)) return { niyet: 'planAlisveris' };
  if (/(hangi asamada|asamam|asamalarim|hangi fazda|fazim|kilometre tas|ara hedefim|siradaki hedefim|bir sonraki hedefim|sonraki asama|asamaya kac)/.test(n)) return { niyet: 'planAsama' };
  if (/(kurallarim|plan(imin)? kurallari|planimdaki kural|uzak durmam gereken|uzak durulacak)/.test(n)) return { niyet: 'planKural' };
  if (/(siralama kurali|once sebze|sebze once|yag limitim|yag sinirim)/.test(n)) return pl ? { niyet: 'planKural', kural: n } : { niyet: 'bilgi', bilgi: { id: /yag/.test(n) ? 'eklenen-yag' : 'ogun-siralamasi' } };
  if (/(pencerem|pencereni|yeme pencere|beslenme pencere|pencere (acildi|kapandi|ne zaman)|ne zaman yiyebilirim|ne zaman yemeye basla|yemeye ne zaman basla|mutfak ne zaman (acil|kapan)|mutfagi ne zaman kapat|ne zaman yemeyi birak)/.test(n)) return { niyet: 'planPencere' };
  if (/(tarti gunum|tartilma gunum|tarti gunu ne zaman|ne zaman tartilacagim|mezura gunum|mezura gunu|olcu gunum|olcum gunum|mezura ne zaman|ne zaman olcu alacagim|tarti ve mezura|bu hafta tartilacak)/.test(n)) return { niyet: 'planTakip' };
  if (/(tahlil degerlerim|tahlillerim|kan degerlerim|tahlil sonuclarim|klinik degerlerim|check ?up sonuclarim|degerlerim ne|hdl ?(im)? kac|ferritinim kac|b12 degerim|tahlil(lerimi|i) ne zaman tekrar|ne zaman tekrar tahlil|kan tahlilimi ne zaman)/.test(n)) return { niyet: 'planKlinik' };
  if (/(gunluk hedeflerim|plan(imdaki)? hedefler|makro hedeflerim|hedef araliklarim|planima uyuyor muyum|plana uydum mu|bugun plana uydum|planima gore bugun)/.test(n)) return { niyet: 'planHedef' };
  if (/(planim ne|planimda ne|planimda neler|plan ozetim|planimi ozetle|planim nasil|planimi anlat|planim hakkinda|planimi oku)/.test(n) || (pl && /(planimi goster|planima bak)/.test(n))) return { niyet: 'planGenel' };
  if (!pl) return null;
  // Plan varken genel sorular kişiselleşir
  if (/(simdi ne yap|su an ne yap|ne yapmam lazim simdi|ne yapmam gerek simdi|simdi sirada)/.test(n)) return { niyet: 'planSimdi' };
  const hav = pl.ogunHavuzu && Object.values(pl.ogunHavuzu).some((l) => l?.length);
  if (hav && /(ne yiyeyim|ne yesem|ne yiyebilirim|ne yemeliyim|ne yemem lazim)/.test(n) && /(kahvalti|ogle|aksam|ara ogun|ogun|sabah|gece)/.test(n) && !/(pisir|tarif|disarida|restoran)/.test(n)) return { niyet: 'planOgun', grup: grupBul(n, pl) };
  if (/(bugun (spor|antrenman|egzersiz)|antrenman (ne|var mi))/.test(n) && !/(ekle|kaydet)/.test(n)) return { niyet: 'planAntrenman', gun: gunIfadesi(n) };
  if (pl.alisveris?.length && /(alisveris listesi|alisveris)/.test(n) && !/(menu|tarif)/.test(n)) return { niyet: 'planAlisveris' };
  const t = takviyeBul(pl, n);
  if (t && /(ne zaman|saat|aldim mi|ictim mi|kacta)/.test(n)) return { niyet: 'planTakviye', takviye: t.id };
  return null;
}
function alisverisEslesen(pl, n) {
  const toks = n.split(' ');
  return tumOgeler(pl).find((x) => {
    const w = sadelestir(String(x.metin).replace(/\(.*?\)/g, '')).split(' ').filter((y) => y.length >= 3);
    return w.length && w.every((y) => toks.some((t) => t.startsWith(y.slice(0, Math.max(3, y.length - 1))) || y.startsWith(t.slice(0, Math.max(3, t.length - 2)))));
  }) || null;
}

// ---------- 4. Cevaplar ----------
const PLAN_YOK = 'Henüz bir planın yok. İstersen birkaç kısa soruyla günlerini birlikte kuralım ya da elindeki planı ekleyelim; sonra bunu sana özel cevaplarım.';
const planAcEylemi = (bolum, ad) => ({ tip: 'planAc', bolum, ad });
// Plan yokken: "Planımı oluştur" nesne çip olarak hazır soru takiplerinin önünde kalır (mebraSorular.cipBirlestir)
function planYok(giris, ek = {}) {
  return C(`${giris ? `${giris} ` : ''}${PLAN_YOK}`, {
    eylemler: [planAcEylemi('ice-aktar', 'Planımı ekle')], ciplar: [{ metin: 'Planımı oluştur' }, 'Planımı ekle', 'Bugün ne yapayım?'], adimlar: ['Planına baktım', 'Kayıtlı bir plan bulamadım'], ...ek,
  });
}
const TUR_AD = { su: 'su', takviye: 'takviye', hareket: 'hareket', ogun: 'öğün', icecek: 'içecek', oruc: 'pencere', uyku: 'uyku', diger: 'rutin' };
function akisKarti(d, simdi, baslik = 'Rutinin') {
  return { tip: 'planAkis', baslik, saat: hm(simdiDk(simdi)), tamam: d.tamam, toplam: d.toplam, adimlar: akisKesiti(d).map(kartSatiri) };
}
const adimMetni = (x) => `${x.saat}${x.bitis ? `–${x.bitis}` : ''} ${ilkKucuk(x.baslik)}`;
const yemekCip = (pl, d) => { const x = d.adimlar.find((y) => y.ogunGrubu && y.durum !== 'tamam' && y.durum !== 'gecti') || d.adimlar.find((y) => y.ogunGrubu); return x ? `${GRUP_AD[x.ogunGrubu]}${x.ogunGrubu === 'ara' ? '' : 'de'} ne yiyeyim?` : 'Ara öğün seçeneklerim'; };

export const PLAN_CEVAP = {
  planGenel(s, a, X) {
    const pl = planOku(s);
    if (!pl) return planYok('Planına bakmak isterdim.');
    const kayit = kayitModu(s.profil);
    const d = akisDurumu(pl, X.simdi);
    const h = pl.hedefler || {};
    const l = [];
    if (d.toplam) l.push(`günde ${d.toplam} adımlık bir rutin`);
    if (!kayit && h.kcal?.length) l.push(`${sayi(h.kcal[0])}–${sayi(h.kcal[1] ?? h.kcal[0])} kcal aralığı`);
    if (h.protein?.length) l.push(`${h.protein[0]}–${h.protein[1] ?? h.protein[0]} g protein`);
    if (!kayit && h.pencere?.bas) l.push(`${h.pencere.bas}–${h.pencere.bit} yeme aralığı`);
    const sira = d.simdi || d.sonraki;
    const g = kayit ? null : guvenlikCumlesi(planGuvenlik(pl, s.profil));
    const m = `${pl.ad ? `${buyukBas(pl.ad)}: ` : 'Planın: '}${listeYaz(l) || 'kişisel rutinin'}. Bugün ${d.toplam} adımın ${d.tamam} tanesini işaretledin.${sira ? ` Sıradaki: ${adimMetni(sira)}.` : ''}${kayit ? ' Hamilelikte ve emzirirken yeme penceresi ve kalori kısıtı önerilmez; planını doktorunla gözden geçir.' : ''}${g ? ` ${g}` : ''}`;
    return C(m, { w: akisKarti(d, X.simdi), eylemler: [planAcEylemi('bugun', 'Planımı aç')], ciplar: ['Sıradaki adım ne?', yemekCip(pl, d), 'Planımdaki alışveriş listesi'],
      adimlar: ['Planını açtım', 'Bugünkü işaretlerine baktım', ...(g ? ['Güvenlik sınırını denetledim'] : [])], planBag: { konu: 'simdi', akisId: sira?.id || null } });
  },
  planSimdi(s, a, X) {
    const pl = planOku(s);
    if (!pl) return planYok('Sıradaki adımı söyleyebilmem için bir rutinin olmalı.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Bugün ne yapayım?'] });
    const d = akisDurumu(pl, X.simdi);
    if (!d.toplam) return C('Planında saatlik bir akış yok. Planım bölümünde akış eklersen sıradaki adımı söylerim.', { eylemler: [planAcEylemi('bugun', 'Planımı aç')], ciplar: ['Planım ne?', 'Bugün ne yapayım?', 'Planımı oluştur'] });
    const saat = hm(simdiDk(X.simdi));
    let m;
    if (d.tamam === d.toplam) m = X.sec('planHepsi', [`Bugünkü ${d.toplam} adımın hepsini işaretledin; çok güzel bir gün.`, `${d.toplam} adımın hepsi tamam. Rutinine bugün tam sahip çıktın.`]);
    else if (d.simdi) m = `Saat ${saat}. Şu an rutininde ${ilkKucuk(d.simdi.baslik)} var${d.simdi.aciklama ? `: ${ilkKucuk(d.simdi.aciklama).replace(/\.$/, '')}` : ''}.${d.sonraki ? ` Ardından ${adimMetni(d.sonraki)}.` : ''}`;
    else if (d.sonraki) m = `Saat ${saat}. Şu an bekleyen bir adım yok; sıradaki ${adimMetni(d.sonraki)}${d.sonraki.aciklama ? `: ${ilkKucuk(d.sonraki.aciklama).replace(/\.$/, '')}` : ''}.`;
    else m = `Bugünün rutini bitti. Yarın ${adimMetni(d.ilk)} ile başlıyoruz; iyi dinlen.`;
    if (d.tamam < d.toplam) m += ` Bugün ${d.toplam} adımın ${d.tamam} tanesi tamam.`;
    const kacan = d.bekleyen.filter((x) => !['oruc', 'uyku'].includes(x.tur));
    if (kacan.length && d.tamam < d.toplam && (d.simdi || d.sonraki)) m += kacan.length === 1 ? ` ${buyukBas(ilkKucuk(kacan[0].baslik))} işaretlenmemiş; yaptıysan söyle, yapamadıysan sorun değil, sıradakine odaklanalım.` : ` İşaretlenmemiş ${kacan.length} adım var; sorun değil, sıradakine odaklanalım.`;
    const odak = d.simdi || (d.sonraki && d.sonraki.bas - simdiDk(X.simdi) <= 20 ? d.sonraki : null) || kacan.at(-1) || null;
    return C(m, { w: akisKarti(d, X.simdi), ciplar: [...(odak && !odak.tamam ? ['Yaptım'] : []), yemekCip(pl, d), 'Pencerem açıldı mı?', 'Planım ne?'].slice(0, 4),
      adimlar: ['Rutinini açtım', `Saate baktım: ${saat}`, 'Bugünkü işaretleri saydım'], planBag: { konu: 'simdi', akisId: odak?.id || null } });
  },
  planAdimYap(s, a, X) {
    const pl = planOku(s);
    if (!pl) return planYok('Adımı işaretleyebilmem için bir rutinin olmalı.');
    const tarih = anahtar(X.simdi);
    const isaret = gunlukOku(pl, tarih);
    let akisId = a.akisId, ad = null;
    if (a.takviye) {
      const t = (pl.takviyeler || []).find((x) => x.id === a.takviye);
      if (t) { akisId = takviyeAdimi(pl, t); ad = t.ad; }
    }
    const d = akisDurumu(pl, X.simdi);
    if (!akisId) akisId = (d.simdi || d.bekleyen.at(-1) || d.sonraki)?.id || null;
    const x = d.adimlar.find((y) => y.id === akisId);
    if (!ad) ad = x?.baslik;
    if (!akisId || !ad) {
      const l = d.adimlar.filter((y) => !y.tamam && ADIM_TUR.has(y.tur)).slice(0, 3).map((y) => `${buyukBas(ilkKucuk(y.baslik))} yaptım`);
      return C('Hangi adımı yaptığını anlayamadım. Adımın adını yazar mısın?', { ciplar: l.length ? l : ['Sıradaki adım ne?'], adimlar: ['Rutinine baktım'] });
    }
    if (isaret[akisId]) return C(`${buyukBas(ilkKucuk(ad))} bugün zaten işaretli. Sıradakine geçebiliriz.`, { ciplar: ['Sıradaki adım ne?', 'Bugünkü rutinim', 'Planım ne?'], adimlar: ['Bugünkü işaretlere baktım'] });
    const e = { tur: 'planAdim', tarih, akisId, ad };
    return C(X.sec('planAdimSor', [`Harika. ${buyukBas(ilkKucuk(ad))} adımını bugün yapıldı olarak işaretleyeyim mi?`, `Eline sağlık. ${buyukBas(ilkKucuk(ad))} için bugünkü işareti koyayım mı?`]), {
      w: onayKarti(e, { baslik: 'Rutin adımı', satirlar: [{ ad: x ? `${x.saat} ${x.baslik}` : ad, once: 'Bekliyor', sonra: 'Yapıldı' }] }),
      ciplar: ['Sıradaki adım ne?', 'Bugünkü rutinim'], adimlar: ['Rutinindeki adımı buldum', 'Onayını bekliyorum'], planBag: { konu: 'adim', akisId },
    });
  },
  planOgun(s, a, X) {
    const pl = planOku(s);
    if (!pl || !pl.ogunHavuzu) return planYok('Öğün seçeneklerini planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Ne pişireyim?'] });
    const kayit = kayitModu(s.profil);
    const g = a.grup || saatGrubu(pl, X.simdi);
    const tarih = anahtar(X.simdi);
    const kalan = kayit ? null : gununKalani(s, pl, tarih);
    const tum = ogunSecenekleri(pl, g, kalan);
    if (!tum.length) return C(`Planının öğün havuzunda ${ilkKucuk(GRUP_AD[g])} için seçenek yok. İstersen tariflerimden öneri getireyim.`, { ciplar: ['Ne pişireyim?', 'Ara öğün fikri', 'Planım ne?'], adimlar: ['Öğün havuzuna baktım'] });
    const kay = (a.kaydir || 0) % tum.length;
    const l = [...tum.slice(kay), ...tum.slice(0, kay)];
    const ilk = l[0];
    const kural = (pl.kurallar || []).find((k) => /önce/i.test(k) && /sebze|salata|yeşillik/i.test(k));
    let m = `${GRUP_AD[g]} için havuzunda ${tum.length} seçenek var.`;
    if (kalan?.kcal != null) m += kalan.kcal > 0 ? ` Günün kalanına (${kcal(kalan.kcal)}${kalan.protein ? `, ${kalan.protein} g protein` : ''}) en uygun olanı ${ilkKucuk(ilk.ad)}: ${kcal(ilk.makro.kcal)}, ${ilk.makro.p} g protein.` : ` Bugünkü aralığının üst ucuna geldin; en hafifi ${ilkKucuk(ilk.ad)}: ${kcal(ilk.makro.kcal)}, ${ilk.makro.p} g protein.`;
    else m += ` İlki ${ilkKucuk(ilk.ad)}: ${ilk.makro.p} g protein.`;
    if (kural) m += ` Yerken ${ilkKucuk(kural).replace(/\.$/, '')}.`;
    m += ' Birini yediğinde “Bunu yedim” de, kayda ben yazayım.';
    const diger = ['ana1', 'ara', 'ana2'].filter((x) => x !== g && pl.ogunHavuzu[x]?.length);
    return C(m, {
      w: { tip: 'planOgun', grup: g, baslik: `${GRUP_AD[g]} seçenekleri`, kalan: kalan?.kcal ?? null, secenekler: l.slice(0, 4) },
      ciplar: [...diger.map((x) => (x === 'ara' ? 'Peki ara öğünde?' : `Peki ${GRUP_AD[x]}de?`)), ...(tum.length > 4 ? ['Başka seçenek var mı?'] : []), 'Sıralama kuralı neden?'].slice(0, 4),
      adimlar: ['Öğün havuzunu açtım', ...(kalan ? ['Bugün yazdıklarını topladım', 'Günün kalanına uyanları öne aldım'] : ['Seçenekleri sıraladım'])],
      planBag: { konu: 'ogun', grup: g, sec: l.slice(0, 4).map((x) => x.id), kaydir: kay },
    });
  },
  planYedim(s, a, X) {
    const pl = planOku(s);
    if (!pl) return planYok('Öğünü planından yazabilmem için bir planın olmalı.');
    const g = a.grup || 'ana1';
    const o = secenekBulPlan(pl, g, a.id);
    if (!o) return C('Hangi seçeneği yediğini bulamadım. Seçenek kartındaki “Bunu yedim” düğmesine dokunabilir ya da yediğini yazabilirsin.', { ciplar: [g === 'ara' ? 'Ara öğün seçeneklerim' : `${GRUP_AD[g]}de ne yiyeyim?`], eylemler: [{ tip: 'ogunEkle', ad: 'Öğün ekle' }], adimlar: ['Öğün havuzuna baktım'] });
    const hedef = grupOgunu(pl, g);
    const tarih = anahtar(X.simdi);
    const gram = (o.malzemeler || []).reduce((t, z) => t + (Number(z.gram) || 0), 0);
    const kalem = { fid: null, ad: o.ad, g: gram || 300, por: '1 porsiyon', mik: 1, k: Math.round(o.makro.kcal || 0), p: Math.round((o.makro.p || 0) * 10) / 10, c: Math.round((o.makro.k || 0) * 10) / 10, f: Math.round((o.makro.y || 0) * 10) / 10, l: 0, s: 0 };
    const ak = grupAkisi(pl, g);
    const isaretli = ak && gunlukOku(pl, tarih)[ak.id];
    const e = { tur: 'planYedim', tarih, hedef, kalem, akisId: ak && !isaretli ? ak.id : null };
    const satirlar = [{ ad: OGUN_AD[hedef], sonra: `${o.ad} (${kcal(kalem.k)})` }, ...(e.akisId ? [{ ad: `Rutin: ${ak.baslik}`, once: 'Bekliyor', sonra: 'Yapıldı' }] : [])];
    return C(`${buyukBas(ilkKucuk(o.ad))}: ${kcal(kalem.k)} ve ${Math.round(kalem.p)} g protein ${OGUN_YON[hedef]} yazılacak.${e.akisId ? ` Onaylarsan rutinindeki ${ilkKucuk(ak.baslik)} adımını da işaretlerim.` : ''}`, {
      w: onayKarti(e, { baslik: 'Öğüne yaz', satirlar }), ciplar: ['Kaç kalorim kaldı?', 'Sıradaki adım ne?', 'Günlük hedeflerim neler?'], adimlar: ['Seçeneği havuzda buldum', 'Makrolarını kayda hazırladım', 'Onayını bekliyorum'],
    });
  },
  planAntrenman(s, a, X) {
    const pl = planOku(s);
    if (!pl?.antrenman) return planYok('Antrenman gününü planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Kuvvet antrenmanı şart mı?'] });
    const key = gunCoz(a.gun, X.simdi);
    const bugunKey = GUN_KEY[X.simdi.getDay()];
    const yarinKey = GUN_KEY[(X.simdi.getDay() + 1) % 7];
    const gunSoz = key === bugunKey ? `Bugün (${GUN_ADI_KUCUK(key)})` : key === yarinKey ? `Yarın (${GUN_ADI_KUCUK(key)})` : buyukBas(GUN_ADI_KUCUK(key));
    const x = pl.antrenman[key];
    const ak = akisSirali(pl).find((y) => y.tur === 'hareket' && /(antrenman|idman|spor|egzersiz)/.test(sadelestir(y.baslik)));
    let m;
    if (!x) m = `${gunSoz} planında antrenman yok; dinlenme günü.`;
    else if (/dinlen/.test(sadelestir(`${x.tur} ${x.baslik}`))) m = `${gunSoz} aktif dinlenme günün: ${ilkKucuk(x.baslik)}${x.dakika ? `, ${x.dakika} dakika hafif hareket` : ''}. Dinlenme de antrenmanın parçası; kaslar o gün onarılır.`;
    else m = `${gunSoz} antrenmanın: ${ilkKucuk(x.baslik)}${x.dakika ? `, ${x.dakika} dakika` : ''}.${ak && key === bugunKey ? ` Rutininde saat ${saatDe(ak.saat)}.` : ''}${x.tur === 'direnc' ? ' Direnç günlerinde proteini ihmal etme; kasın korunmasına yardım eder.' : ''}`;
    if (kayitModu(s.profil)) m += ' Hamilelikte ve emzirirken hareket planını doktorunla birlikte gözden geçirmen en doğrusu.';
    const hafta = GUN_KEY.slice(1).concat('paz').map((k) => ({ k, ad: GUN_ADI[k], kisa: GUN_KISA[k], baslik: pl.antrenman[k]?.baslik || 'Dinlenme', dakika: pl.antrenman[k]?.dakika || null, secili: k === key }));
    return C(m, { w: { tip: 'planHafta', baslik: 'Antrenman haftan', gunler: hafta }, ciplar: [key === bugunKey ? 'Yarın antrenmanım ne?' : 'Bugün antrenmanım ne?', 'Kuvvet antrenmanı şart mı?', 'Sıradaki adım ne?'],
      adimlar: ['Antrenman programını açtım', `${GUN_ADI[key]} gününe baktım`], planBag: { konu: 'antrenman', gun: key } });
  },
  planTakviye(s, a, X) {
    const pl = planOku(s);
    if (!pl?.takviyeler?.length) return planYok('Takviye saatlerini planından hatırlatırım.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Takviye kullanmalı mıyım?'] });
    const tarih = anahtar(X.simdi);
    const isaret = gunlukOku(pl, tarih);
    const durum = (t) => !!isaret[takviyeAdimi(pl, t)];
    const t = a.takviye ? pl.takviyeler.find((x) => x.id === a.takviye) : null;
    let m;
    if (t) {
      const saatler = (t.saatler || []).join(' ve ');
      m = `${t.ad}${t.doz ? `, ${t.doz}` : ''}${saatler ? `, saat ${saatler}` : ''}.${t.not ? ` ${t.not.replace(/\.?$/, '.')}` : ''} ${durum(t) ? 'Bugün işaretlemişsin, aldın görünüyor.' : `Bugün henüz işaretlenmedi; aldıysan “${takviyeKoku(t.ad).toLocaleUpperCase('tr')} aldım” de, işaretleyeyim.`}`;
    } else {
      m = `Planındaki takviyeler: ${listeYaz(pl.takviyeler.map((x) => `${x.ad} ${(x.saatler || []).join(' ve ')}`.trim()))}. Bugün ${pl.takviyeler.filter(durum).length}/${pl.takviyeler.length} tanesi işaretli.`;
    }
    m += ' Takviye ve dozunu doktorun belirler; ben yalnız saatini hatırlatırım.';
    return C(m, { ciplar: [...(t && !durum(t) ? [`${takviyeKoku(t.ad).toLocaleUpperCase('tr')} aldım`] : []), 'Sıradaki adım ne?', 'B12 nelerde var?', 'Tahlil değerlerim'].slice(0, 4),
      adimlar: ['Takviye listeni açtım', 'Bugünkü işaretlere baktım'], planBag: { konu: 'takviye', takviye: t?.id || null } });
  },
  planAlisveris(s, a, X) {
    const pl = planOku(s);
    if (!pl?.alisveris?.length) return planYok('Alışveriş listeni planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Alışveriş listesi'] });
    const eksik = alisverisEksik(pl);
    const n = eksik.reduce((t, g) => t + g.ogeler.length, 0);
    const toplam = tumOgeler(pl).length;
    const m = n ? `Listende ${toplam} öğenin ${n} tanesi eksik: ${listeYaz(eksik.flatMap((g) => g.ogeler.map((x) => ilkKucuk(x.metin))).slice(0, 5))}${n > 5 ? ' ve diğerleri' : ''}. Aldıklarına kartta dokunarak işaretleyebilirsin; “yulafı aldım” demen de yeter.` : 'Listendeki her şey alınmış görünüyor. Haftaya liste yenilenince eksikleri yine söylerim.';
    return C(m, { w: { tip: 'planAlisveris', baslik: 'Alışveriş listen', eksik: n, toplam, gruplar: (pl.alisveris || []).map((g) => ({ grup: g.grup, ogeler: (g.ogeler || []).map((x) => ({ id: x.id, metin: x.metin, alindi: !!x.alindi })) })) },
      eylemler: [planAcEylemi('alisveris', 'Listeyi aç')], ciplar: ['Ara öğün seçeneklerim', 'Ucuz ve sağlıklı beslenme', 'Planım ne?'], adimlar: ['Alışveriş listeni açtım', `${n} eksik buldum`], planBag: { konu: 'alisveris' } });
  },
  planAlindiYap(s, a) {
    const pl = planOku(s);
    const x = tumOgeler(pl).find((y) => y.id === a.oge);
    if (!x) return C('Bu öğeyi listende bulamadım.', { ciplar: ['Planımdaki alışveriş listesi'] });
    if (x.alindi) return C(`${buyukBas(x.metin)} zaten alındı olarak işaretli.`, { ciplar: ['Planımdaki alışveriş listesi', 'Planım ne?'] });
    return C(`${buyukBas(x.metin)} listende alındı olarak işaretlensin mi?`, { w: onayKarti({ tur: 'planAlindi', oge: x.id, ad: x.metin }, { baslik: 'Alışveriş listesi', satirlar: [{ ad: x.metin, once: 'Eksik', sonra: 'Alındı' }] }),
      ciplar: ['Planımdaki alışveriş listesi', 'Planım ne?'], adimlar: ['Listende öğeyi buldum', 'Onayını bekliyorum'], planBag: { konu: 'alisveris' } });
  },
  planAsama(s, a, X) {
    const pl = planOku(s);
    if (kayitModu(s.profil)) return C('Hamilelikte ve emzirirken kilo aşamalarını konuşmuyoruz; bu dönemde kilonu doktorun izler. Rutinin ve öğünlerin için buradayım.', { ciplar: ['Bugünkü rutinim', 'Ara öğün seçeneklerim', 'Takviye saatlerim'], adimlar: ['Kayıt modunu gördüm'] });
    if (!pl?.asamalar?.length) return planYok('Aşamalarını planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Aşamalı hedef nedir?'] });
    const td = trendDurumu(s, anahtar(X.simdi));
    const d = asamaDurumu(pl, td.kg, td.haftalik);
    if (!d) return C('Aşamanı hesaplamak için bir tartı kaydı gerekiyor. Tartılınca nerede olduğunu söylerim.', { eylemler: [{ tip: 'tarti', ad: 'Tartı ekle' }], ciplar: ['Tartı günüm ne zaman?', 'Planım ne?', 'Ne zaman tartılmalıyım?'] });
    const kg = ondalik(Math.round(td.kg * 10) / 10);
    const mev = d.asamalar[d.mevcutI];
    let m = `Trend kilon ${kg} kg. `;
    if (d.bitti) m += `Planındaki son aşamaya, ${ilkKucuk(mev.ad)} noktasına ulaştın. Şimdi kazandığını korumak önemli; bakım kalorisini birlikte konuşabiliriz.`;
    else {
      const sn = d.sonraki;
      m += d.mevcutI === 0 && !(d.kayip ? td.kg <= d.asamalar[0].hedefKg : td.kg >= d.asamalar[0].hedefKg) ? `Başlangıç aşamasındasın; sıradaki durak ${ilkKucuk(sn.ad)}: ${ondalik(sn.hedefKg)} kg.` : `${buyukBas(ilkKucuk(mev.ad))} aşamasını geçtin; sıradaki durak ${ilkKucuk(sn.ad)}: ${ondalik(sn.hedefKg)} kg, ${ondalik(Math.round(d.kalanKg * 10) / 10)} kg kaldı.`;
      if (d.tahminiHafta) m += ` Son üç haftadaki trendinle oraya yaklaşık ${d.tahminiHafta} hafta var${haftaAraligi(sn.hafta) ? `; planındaki öngörü ${haftaAraligi(sn.hafta)}` : ''}.`;
      else m += ' Tahmin için birkaç haftalık düzenli tartı gerekiyor.';
      if (sn.eylem) m += ` O aşamada: ${ilkKucuk(sn.eylem).replace(/\.?$/, '.')}`;
    }
    return C(m, { w: { tip: 'planAsama', baslik: 'Aşamaların', kg: Math.round(td.kg * 10) / 10, oran: d.oran, mevcut: d.mevcutI, sonraki: d.sonrakiI, tahminiHafta: d.tahminiHafta, asamalar: d.asamalar.map((x) => ({ ad: x.ad, hedefKg: x.hedefKg, hafta: x.hafta || null })) },
      ciplar: ['Aşamalı hedef nedir?', 'Tartı günüm ne zaman?', 'Bakım kalorisi nedir?'], adimlar: ['Tartılarından trendi hesapladım', 'Aşamalarınla karşılaştırdım', ...(d.tahminiHafta ? ['Son üç haftanın eğiminden haftayı tahmin ettim'] : [])], planBag: { konu: 'asama' } });
  },
  planKural(s, a, X) {
    const pl = planOku(s);
    if (!pl?.kurallar?.length && !pl?.uzakDur?.length) return planYok('Kurallarını planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Sıralama kuralı neden?'] });
    const n = a.kural || a.v?.n || '';
    const sirala = (pl.kurallar || []).find((k) => /önce/i.test(k) && /sebze|salata|yeşillik/i.test(k));
    const yag = (pl.kurallar || []).find((k) => /yağ/i.test(k));
    if (/(sirala|once sebze|sebze once)/.test(n) && sirala) return C(`Planındaki kural: ${ilkKucuk(sirala).replace(/\.?$/, '.')} Nedeni şu: lifli sebze ve protein önce gelince mide daha yavaş boşalır ve karbonhidrat kana daha yavaş karışır; yemek sonrası şeker dalgalanması küçülür, tokluk uzar. Bu bir sihir değil, toplam kalori yine belirleyicidir; ama tokluğa yardım eden kolay bir alışkanlıktır.`, {
      w: { tip: 'bilgiKonu', alan: 'Planının kuralı', kaynak: 'Shukla AP ve ark., Diabetes Care 2015;38:e98 (yemek sırası ve kan şekeri)' }, ciplar: ['Eklenen yağ sınırı neden?', '1. öğünde ne yiyeyim?', 'Planımın kuralları'], adimlar: ['Planındaki kuralı buldum', 'Bilgi bankamdan gerekçesini ekledim'] });
    if (/yag/.test(n) && yag) return C(`Planındaki kural: ${ilkKucuk(yag).replace(/\.?$/, '.')} Yağ sağlıklıdır ama gramı kalorisi en yüksek besindir; bir yemek kaşığı zeytinyağı yaklaşık bir dilim ekmek kadar kalori taşır. Ölçerek eklemek, fark edilmeden biriken kaloriyi önler.`, {
      w: { tip: 'bilgiKonu', alan: 'Planının kuralı', kaynak: 'Türkiye Beslenme Rehberi (TÜBER) 2022; FAO 2003 (enerji katsayıları)' }, ciplar: ['Sıralama kuralı neden?', 'Zeytinyağı kilo aldırır mı?', 'Planımın kuralları'], adimlar: ['Planındaki kuralı buldum', 'Gerekçesini ekledim'] });
    const k = (pl.kurallar || []).map((x) => x.replace(/\.?$/, ''));
    const u = pl.uzakDur || [];
    const m = `${k.length ? `Planının kuralları: ${listeYaz(k.map(ilkKucuk))}.` : ''}${u.length ? ` Uzak durmayı seçtiklerin: ${listeYaz(u.map(ilkKucuk))}. Tümden kesmek zorlarsa azaltmak da bir yoldur; bir gün plan dışına çıkarsan suçluluk yok, sonraki öğünle devam ederiz.` : ''}`.trim();
    return C(m, { ciplar: ['Sıralama kuralı neden?', 'Eklenen yağ sınırı neden?', 'Plan dışı yedim'], adimlar: ['Planının kurallarını açtım'] });
  },
  planSapma(s, a, X) {
    const pl = planOku(s);
    const giris = X.sec('planSapma', ['Olur, bu yalnız bir öğün; planın bozulmadı.', 'Anlıyorum, böyle günler herkesin başına gelir; yol aynı yol.', 'Sorun değil; tek bir öğün haftanın tamamını belirlemez.']);
    const ortak = 'Aç kalmaya ya da sonraki öğünü atlamaya gerek yok; bu genelde sonra daha çok acıktırır.';
    if (!pl) return C(`${giris} ${ortak} Sıradaki öğününü her zamanki gibi, bol sebze ve proteinle ye; istersen kısa bir yürüyüş iyi gelir. Bir planın olursa sapmadan sonra nereden devam edeceğini de söylerim.`, {
      eylemler: [{ tip: 'ogunEkle', ad: 'Yediğini yaz' }], ciplar: ['5 dakikalık yürüyüş molası', 'Planımı oluştur', 'Bugün ne yapayım?'], adimlar: ['Mesajını okudum', 'Suçlamadan sonraki adımı seçtim'], tepki: 'yumusak' });
    const d = akisDurumu(pl, X.simdi);
    const sonrakiOgun = d.adimlar.find((x) => x.ogunGrubu && x.bas > simdiDk(X.simdi));
    const yuru = akisSirali(pl).find((x) => x.tur === 'hareket' && dk(x.saat) > simdiDk(X.simdi));
    let m = `${giris} ${ortak}`;
    m += sonrakiOgun ? ` Sıradaki öğünün saat ${saatDe(sonrakiOgun.saat)}: ${ilkKucuk(sonrakiOgun.baslik)}; onu planındaki gibi ye.` : ' Yarın rutinine ilk adımdan devam edelim.';
    m += yuru ? ` Saat ${saatDe(yuru.saat, true)} ${ilkKucuk(yuru.baslik)} bugün iyi gelir; istersen birkaç dakika uzatabilirsin.` : ' İstersen yemekten sonra 10–15 dakikalık hafif bir yürüyüş iyi gelir.';
    if (pl.takip?.sapma) m += ` Planındaki not: ${ilkKucuk(pl.takip.sapma).replace(/\.?$/, '.')}`;
    m += ' Yediğini yazmak istersen kaydet; yargı yok, yalnız görmek için.';
    return C(m, { eylemler: [{ tip: 'ogunEkle', ad: 'Yediğini yaz' }], ciplar: [...(sonrakiOgun ? [sonrakiOgun.ogunGrubu === 'ara' ? 'Ara öğün seçeneklerim' : `${GRUP_AD[sonrakiOgun.ogunGrubu]}de ne yiyeyim?`] : []), '5 dakikalık yürüyüş molası', 'Sıradaki adım ne?'],
      adimlar: ['Mesajını okudum', 'Rutininde sıradaki öğünü buldum', 'Suçlamadan sonraki adımı seçtim'], tepki: 'yumusak', planBag: { konu: 'simdi', akisId: sonrakiOgun?.id || null } });
  },
  planPencere(s, a, X) {
    const p = s.profil || {};
    if (kayitModu(p)) return C('Hamilelikte ve emzirirken aralıklı oruç ve yeme penceresi önerilmez; öğünlerini doktorunun önerdiği düzende sürdür. Düzenli öğünler ve su bu dönemde en önemlisi.', { ciplar: ['Ara öğün seçeneklerim', 'Bugünkü rutinim', 'Suyum ne durumda?'], adimlar: ['Kayıt modunu gördüm'], tepki: 'yumusak' });
    const pl = planOku(s);
    const d = pl ? pencereDurumu(pl, X.simdi) : null;
    if (!d) return pl ? C('Planında bir yeme penceresi yok; öğünlerini rutinindeki saatlere göre yiyebilirsin.', { ciplar: ['Sıradaki adım ne?', '16:8 aralıklı oruç nedir?', 'Planım ne?'], adimlar: ['Planındaki hedeflere baktım'] }) : planYok('Yeme pencereni planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', '16:8 aralıklı oruç nedir?'] });
    const ilac = p.saglik?.insulin || p.saglik?.diyabet;
    let m;
    if (d.durum === 'acik') m = `Yeme pencerem açık: ${d.bas}–${d.bit}. Kapanmasına ${sureYaz(d.kalanDk)} var.${d.kalanDk <= 90 ? ' Son öğününü bu süre içinde, acele etmeden ye.' : ''}`;
    else if (d.durum === 'once') m = `Pencere saat ${saatDe(d.bas)} açılıyor; ${sureYaz(d.kalanDk)} kaldı. O zamana kadar su, sade kahve ya da şekersiz çay içebilirsin. Çok acıkırsan ya da başın dönerse beklemek zorunda değilsin; bir şey ye.`;
    else m = `Bugünkü pencere saat ${saatDe(d.bit)} kapandı; yarın ${saatDe(d.bas)} açılıyor (${sureYaz(d.kalanDk)} sonra). Akşam su ve şekersiz bitki çayı serbest.`;
    m = m.replace(/^Yeme pencerem/, 'Yeme pencerin');
    if (ilac) m += ' Şeker ilacı kullanıyorsan uzun açlık şekerini düşürebilir; pencereyi doktorunla konuşmadan uygulama.';
    return C(m, { ciplar: ['Sıradaki adım ne?', d.acik ? yemekCip(pl, akisDurumu(pl, X.simdi)) : '16:8 aralıklı oruç nedir?', 'Planım ne?'], adimlar: ['Planındaki yeme pencereni açtım', `Saate baktım: ${hm(simdiDk(X.simdi))}`, 'Kalan süreyi hesapladım'] });
  },
  planTakip(s, a, X) {
    const pl = planOku(s);
    if (!pl?.takip) return planYok('Tartı ve mezura günlerini planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Ne zaman tartılmalıyım?'] });
    const d = takipDurumu(pl, s, X.simdi);
    const l = [];
    if (d.tarti) l.push(`Tartı günün ${GUN_ADI_KUCUK(d.tarti.gun)}${d.tarti.saat ? `, saat ${d.tarti.saat}` : ''}: tuvaletten sonra, aç karnına ve aynı kıyafetle. Sıradaki tartı ${farkYaz(d.tarti.fark)}.`);
    if (d.mezura) l.push(`Mezura ${d.mezura.haftada === 1 ? 'her hafta' : `${d.mezura.haftada} haftada bir`} ${GUN_ADI_KUCUK(d.mezura.gun)}${d.mezura.bolgeler.length ? ` (${listeYaz(d.mezura.bolgeler.map((b) => BOLGE_AD[b] || b))})` : ''}; sıradaki ölçü ${farkYaz(d.mezura.fark)}.`);
    if (!l.length) return C('Planında tartı ve mezura günü belirtilmemiş. Haftada bir, aynı sabah tartılmak trendi en iyi gösterir.', { ciplar: ['Ne zaman tartılmalıyım?', 'Haftalık tartı neden?', 'Planım ne?'] });
    const ey = [...(d.tarti?.fark === 0 ? [{ tip: 'tarti', ad: 'Tartıyı yaz' }] : []), ...(d.mezura?.fark === 0 ? [{ tip: 'olcuAl', bolge: 'bel', ad: 'Ölçü al' }] : [])];
    return C(`${l.join(' ')} Tek bir tartı değil, haftalar boyunca trend önemlidir.`, { eylemler: ey, ciplar: ['Haftalık tartı neden?', 'Hangi aşamadayım?', 'Mezura nasıl kullanılır?'], adimlar: ['Planındaki takip günlerini açtım', 'Son ölçünden sıradaki günü saydım'] });
  },
  planKlinik(s, a, X) {
    const pl = planOku(s);
    if (!pl?.klinik?.length) return planYok('Tahlil değerlerini planından okurum; yorumlamam, yalnız gösteririm.', { ciplar: ['Planımı ekle', 'Hangi tahlilleri yaptırmalıyım?', 'Kontrollerim'], eylemler: [planAcEylemi('ice-aktar', 'Planımı ekle'), { tip: 'saglik', ad: 'Sağlık bölümü' }] });
    const k = pl.klinik;
    const tarih = k.map((x) => x.tarih).filter(Boolean).sort().at(-1);
    const homa = klinikHoma(pl);
    const ara = (pl.asamalar || []).find((x) => /tahlil/i.test(x.eylem || ''));
    let m = `Planındaki tahlil değerlerin${tarih ? ` (${tarihYaz(tarih)})` : ''} kartta. Bu değerleri yorumlamam; ne anlama geldiklerini ve ne zaman tekrarlanacağını hekimin söyler.`;
    if (homa) m += ` Açlık glukozu ve insülinden HOMA-IR ${ondalik(homa.deger)} hesaplanıyor; eşik laboratuvara göre değişir, yorumunu hekimine bırak.`;
    if (ara) m += ` Planında ara tahlil ${ilkKucuk(ara.ad)} aşamasında görünüyor${haftaAraligi(ara.hafta) ? ` (${haftaAraligi(ara.hafta)})` : ''}.`;
    m += ' Bu bilgi tıbbi tavsiye değildir.';
    return C(m, { w: { tip: 'bilgiKonu', alan: 'Tahlil değerlerin', kaynak: 'Planından; yorum hekimindir', satirlar: [...k.slice(0, 8).map((x) => [x.ad, `${String(x.deger).replace('.', ',')}${x.birim ? ` ${x.birim}` : ''}`]), ...(homa ? [['HOMA-IR (hesap)', ondalik(homa.deger)]] : [])] },
      eylemler: [{ tip: 'saglik', ad: 'Sağlık bölümü' }], ciplar: ['HOMA-IR nasıl hesaplanır?', 'HDL nasıl yükselir?', 'Hangi tahlilleri yaptırmalıyım?'], adimlar: ['Planındaki tahlil değerlerini açtım', ...(homa ? ['HOMA-IR formülünü uyguladım'] : []), 'Yorum yapmadan gösterdim'], tepki: 'yumusak' });
  },
  homaIr(s, a, X) {
    const pl = planOku(s);
    let h = null;
    if (a.sayi?.length >= 2) h = homaIr(a.sayi[0], a.sayi[1]);
    const kaynakli = !h && pl ? klinikHoma(pl) : null;
    if (!h) h = kaynakli;
    const formul = 'HOMA-IR, açlık glukozu (mg/dL) ile açlık insülininin (µIU/mL) çarpımının 405\'e bölünmesiyle hesaplanır; glukoz mmol/L ise bölen 22,5 olur.';
    const sinir = 'İnsülin direncini tahmin etmeye yarayan bir göstergedir; tek başına tanı koymaz ve kesin bir eşik yoktur, laboratuvara ve topluluğa göre değişir. Yorumunu ve gerekirse ek testleri hekimin yapar; bu bilgi tıbbi tavsiye değildir.';
    if (!h) return C(`${formul} Açlık glukozunu ve açlık insülinini yazarsan hesaplarım, örneğin “HOMA-IR glukoz 95 insülin 12”. ${sinir}`, { w: { tip: 'bilgiKonu', alan: 'Hesaplar ve formüller', kaynak: 'Matthews DR ve ark., Diabetologia 1985;28:412; ADA Standards of Care 2025' },
      eylemler: [{ tip: 'saglik', ad: 'Sağlık bölümü' }], ciplar: ['İnsülin direnci nedir?', 'Tahlil değerlerim', 'HDL nasıl yükselir?'], adimlar: ['Formülü açtım', 'Hesap için iki değer gerekiyor'], tepki: 'yumusak' });
    const g = String(h.g).replace('.', ','), i = String(h.i).replace('.', ',');
    return C(`${formul} ${kaynakli ? 'Planındaki değerlerle' : 'Yazdığın değerlerle'}: ${g} × ${i} / ${h.mmol ? '22,5' : HOMA_BOLEN} = ${ondalik(h.deger)}. ${sinir}`, {
      w: { tip: 'bilgiKonu', alan: 'Hesaplar ve formüller', kaynak: 'Matthews DR ve ark., Diabetologia 1985;28:412; ADA Standards of Care 2025', satirlar: [['Açlık glukozu', `${g} ${h.mmol ? 'mmol/L' : 'mg/dL'}`], ['Açlık insülini', `${i} µIU/mL`], ['HOMA-IR', ondalik(h.deger)]] },
      eylemler: [{ tip: 'saglik', ad: 'Sağlık bölümü' }], ciplar: ['İnsülin direnci nedir?', 'Tahlil değerlerim', 'HDL nasıl yükselir?'], adimlar: [kaynakli ? 'Planındaki tahlil değerlerini okudum' : 'Yazdığın iki değeri okudum', 'HOMA-IR formülünü uyguladım', 'Yorum yapmadan sonucu yazdım'], tepki: 'yumusak' });
  },
  planHedef(s, a, X) {
    const pl = planOku(s);
    if (!pl?.hedefler) return planYok('Günlük aralıklarını planından okurum.', { ciplar: ['Planımı oluştur', 'Planımı ekle', 'Kaç kalorim kaldı?'] });
    const kayit = kayitModu(s.profil);
    const h = pl.hedefler;
    const t = gunToplam(anahtar(X.simdi));
    const ar = (x, b = '') => (x?.length ? `${sayi(x[0])}–${sayi(x[1] ?? x[0])}${b}` : null);
    const satir = [
      ...(!kayit && h.kcal ? [['Kalori', `${ar(h.kcal)} kcal`, `${sayi(Math.round(t.k))}`]] : []),
      ...(h.protein ? [['Protein', `${ar(h.protein)} g`, `${Math.round(t.p)} g`]] : []),
      ...(!kayit && h.karb ? [['Karbonhidrat', `${ar(h.karb)} g`, `${Math.round(t.c)} g`]] : []),
      ...(!kayit && h.yag ? [['Yağ', `${ar(h.yag)} g`, `${Math.round(t.f)} g`]] : []),
      ...(h.lif ? [['Lif', `${ar(h.lif)} g`, `${Math.round(t.l)} g`]] : []),
      ...(h.suL ? [['Su', `${String(h.suL[0]).replace('.', ',')}–${String(h.suL[1] ?? h.suL[0]).replace('.', ',')} L`, `${ondalik(Math.round(t.su / 100) / 10)} L`]] : []),
    ];
    const g = kayit ? null : guvenlikCumlesi(planGuvenlik(pl, s.profil));
    const pDurum = h.protein ? (t.p >= h.protein[0] ? 'Proteinde aralığın içindesin.' : `Proteinde aralığa ${Math.round(h.protein[0] - t.p)} g kaldı.`) : '';
    const m = `Planındaki günlük aralıklar ve bugün yazdıkların kartta.${!kayit && h.kcal ? ` Şimdiye dek ${kcal(t.k)} yazdın.` : ''} ${pDurum}${g ? ` ${g}` : ''}`.trim();
    return C(m, { w: { tip: 'bilgiKonu', alan: 'Planındaki aralıklar', kaynak: 'Planından; bugün yazdıkların', satirlar: satir.map(([x, y, z]) => [x, `${y} (bugün ${z})`]) },
      ciplar: [yemekCip(pl, akisDurumu(pl, X.simdi)), 'Protein nereden alırım?', 'Sıradaki adım ne?'], adimlar: ['Planındaki aralıkları açtım', 'Bugün yazdıklarını topladım', ...(g ? ['Güvenlik sınırını denetledim'] : [])] });
  },
  planEkle(s) {
    const pl = planOku(s);
    return C(pl ? 'Planın zaten ekli. Yeni bir planı Planım bölümünden içe aktarabilirsin; eskisinin yerine geçer.' : 'Elindeki planı Planım bölümüne ekleyebilirsin: dosyayı seçmen ya da metni yapıştırman yeterli. Eklediğinde rutinini, öğün seçeneklerini ve alışveriş listeni buradan da sorabilirsin.', {
      eylemler: [planAcEylemi('ice-aktar', 'Planımı ekle')], ciplar: ['Planımı oluştur', 'Planım ne?', 'Bugün ne yapayım?'], adimlar: ['Planım bölümünü hazırladım'] });
  },
  hizliIstek(s, a, X) {
    const p = s.profil || {};
    if (kayitModu(p)) return C('Hamilelikte ve emzirirken kilo vermeye çalışılmaz; bu dönemde beslenmeni doktorunla birlikte planlamak en doğrusu. Kiloa şimdilik yalnız kayıt tutar.', { ciplar: ['Bugünkü rutinim', 'Ara öğün seçeneklerim', 'Suyum ne durumda?'], tepki: 'yumusak' });
    const taban = p.cinsiyet === 'k' ? 1200 : 1500;
    const pl = kPlan(p);
    return C(`Daha hızlı ilerleme isteğini anlıyorum. Kiloa güvenli bir sınırla çalışır: günlük hedefin ${kcal(taban)}'in altına inmez, açık da günde en çok ${kcal(ACIK_SINIR)} ve harcamanın %${ACIK_ORAN * 100}'u ile sınırlıdır. Çok sert bir açık kas kaybını, yorgunluğu ve sonradan geri almayı artırır. Şu an hedefin ${kcal(pl.hedef)}; hızı güvenle artırmanın yolları da var: günlük adımı artırmak, haftada iki üç gün direnç çalışmak, proteini korumak, iyi uyumak ve sıvı kaloriyi kesmek.`, {
      ciplar: ['Direnç antrenmanı neden önemli?', 'Kas kaybını nasıl önlerim?', 'Neden 1500\'ün altına inmiyoruz?'], adimlar: ['Profilindeki hedefe baktım', 'Güvenlik sınırlarını hatırladım'] });
  },
  yogunMod(s, a, X) { return yogunModCevabi(s, a, X); },
  yogunKapat(s, a, X) {
    const pl = planOku(s);
    if (!yogunAcik(s, anahtar(X.simdi))) return C('Yoğun mod açık değil; normal moddasın.', { ciplar: ['Planım ne?', 'Günlük hedeflerim neler?'], adimlar: ['Planındaki modu denetledim'] });
    return C('Yoğun modu kapatıp normal moda dönelim mi? Hedefin uygulamanın normal sınırlarına göre hesaplanır.', { w: onayKarti({ tur: 'yogunKapat' }, { baslik: 'Yoğun mod', satirlar: [{ ad: 'Mod', once: 'Yoğun', sonra: 'Normal' }] }),
      ciplar: ['Günlük hedeflerim neler?', 'Planım ne?'], adimlar: ['Yoğun modu buldum', 'Onayını bekliyorum'] });
  },
};
const tarihYaz = (a) => { const [y, m, g] = String(a).split('-'); return `${Number(g)}.${m}.${y}`; };

// ---------- 5. Yoğun mod (kullanıcı kararı 11 Aralık) ----------
// Koşullar: yaş 18–65, hamile ya da emziren değil, BKİ ≥ 30, son 30 günde kriz ya da yeme sinyali yok. Sınırlar: taban
// asla değişmez; açık en çok 1250 kcal ve TDEE'nin %40'ı; 12 hafta; 4. ve 8. haftada kontrol. Teklif Planım'ın onay
// kartıyla açılır (kiloa:planAc, bolum 'yogun-mod'); burada hiçbir şey yazılmaz.
export const YOGUN = { acik: 1250, oran: 0.4, hafta: 12, kontrol: [4, 8], bki: 30, yas: [18, 65], guvenlikGun: 30, haftalikKayipOran: 0.015 };
export function yogunUygun(s, baglam = {}, simdi = new Date()) {
  const p = s.profil || {};
  if (kayitModu(p)) return { uygun: false, neden: 'kayit' };
  if (!(p.yas >= YOGUN.yas[0] && p.yas <= YOGUN.yas[1])) return { uygun: false, neden: 'yas' };
  const b = p.kilo && p.boy ? bki(p.kilo, p.boy) : null;
  if (!(b >= YOGUN.bki)) return { uygun: false, neden: 'bki', bki: b };
  const son = baglam.guvenlikGun;
  const gecmis = (s.mebra?.sohbet?.mesajlar || []).some((m) => ['kriz', 'yemeSinyali'].includes(m.niyet));
  const sinyal = (s.mebra?.sinyaller || []).some((x) => simdi.getTime() - x.t <= YOGUN.guvenlikGun * 86400000);
  if ((son && gunFarki(son, anahtar(simdi)) <= YOGUN.guvenlikGun) || gecmis || sinyal || s.mebra?.rutin?.yemeBozuklugu) return { uygun: false, neden: 'guvenlik' };
  return { uygun: true, bki: b };
}
export function yogunSinirlari(p) {
  const k = kPlan(p);
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  const acik = Math.round(Math.min(YOGUN.acik, k.tdee * YOGUN.oran));
  return { tdee: k.tdee, taban, acik, sinirKcal: Math.max(taban, Math.round((k.tdee - acik) / 10) * 10), normalHedef: k.hedef };
}
const GUVENLI_YOLLAR = 'Daha hızlı ilerlemenin güvenli yolları: günlük adımı artırmak, haftada iki üç gün direnç çalışmak, her öğünde protein, iyi uyku ve şekerli içecekleri bırakmak.';
function yogunModCevabi(s, a, X) {
  const p = s.profil || {};
  const pl = planOku(s);
  if (yogunAcik(s, anahtar(X.simdi))) {
    const hafta = pl.yogunMod.onayTarihi ? Math.floor(gunFarki(pl.yogunMod.onayTarihi, anahtar(X.simdi)) / 7) + 1 : null;
    return C(`Yoğun mod açık${hafta ? `; şu an ${hafta}. haftadasın` : ''}${pl.yogunMod.bitis ? ` ve ${tarihYaz(pl.yogunMod.bitis)} tarihinde biter` : ''}. ${YOGUN.kontrol.includes(hafta) ? 'Bu hafta kontrol haftan; hekiminle görüşmeyi unutma. ' : ''}Halsizlik ya da baş dönmesi olursa normal moda dönmeyi öneririm.`, {
      ciplar: ['Yoğun modu kapat', 'Yoğun mod nedir?', 'Günlük hedeflerim neler?'], adimlar: ['Planındaki yoğun modu açtım'] });
  }
  const u = yogunUygun(s, X.b || {}, X.simdi);
  if (!u.uygun) {
    const NEDEN = {
      kayit: 'Hamilelikte ve emzirirken kilo vermeye çalışılmaz; yoğun mod bu dönemde sunulmaz. Beslenmeni doktorunla planlamak en doğrusu.',
      yas: 'Yoğun mod yalnız 18 ile 65 yaş arasında sunuluyor; bu yaşların dışında hızlı kayıp kas ve kemik için daha zorlayıcıdır.',
      bki: `Yoğun mod yalnız beden kitle indeksi 30 ve üstünde sunuluyor; senin değerin ${u.bki ? ondalik(Math.round(u.bki * 10) / 10) : 'hesaplanamadı'}. Daha düşük kiloda sert açık kas kaybı payını artırır.`,
      guvenlik: 'Son konuşmalarımızda zor anlar paylaştın; bu yüzden şimdi daha sert bir düzen önermiyorum. Önce kendini iyi hissetmen önemli; istersen bir uzmanla da konuşabilirsin.',
    };
    return C(`${NEDEN[u.neden]}${u.neden === 'kayit' ? '' : ` ${GUVENLI_YOLLAR}`}`, { ciplar: u.neden === 'kayit' ? ['Bugünkü rutinim', 'Ara öğün seçeneklerim'] : ['Direnç antrenmanı neden önemli?', 'Kas kaybını nasıl önlerim?', 'Yoğun mod nedir?'], adimlar: ['Yoğun mod koşullarını denetledim'], tepki: 'yumusak' });
  }
  const y = yogunSinirlari(p);
  const g = pl ? planGuvenlik(pl, p) : null;
  const planNot = g && g.acik > y.acik ? ` Planındaki açık (${kcal(g.acik)}) yoğun modun sınırını da aşıyor; yoğun mod en çok ${kcal(y.acik)} ile uygulanır.` : '';
  const m = `${a.israr ? 'Kararlı olduğunu görüyorum. ' : ''}Bunu onaylı bir “Yoğun mod” olarak açabiliriz: açık en çok ${kcal(y.acik)} olur, günlük hedefin ${kcal(y.sinirKcal)}'in altına inmez ve taban (${kcal(y.taban)}) hiç değişmez. En çok ${YOGUN.hafta} hafta sürer; ${YOGUN.kontrol[0]}. ve ${YOGUN.kontrol[1]}. haftada kontrol yaparız.${planNot} Kas kaybı, safra kesesi taşı ve yorgunluk riskini artırabilir; başlamadan önce hekiminle konuşmanı öneririm. İstersen onay kartını açayım; kararı orada sen verirsin.`;
  return C(m, { w: { tip: 'bilgiKonu', alan: 'Yoğun mod', kaynak: 'NIH NHLBI 1998; Johansson K ve ark., Int J Obes 2014;38:279 (düşük kalorili diyette safra taşı riski)', satirlar: [['Açık en çok', kcal(y.acik)], ['Günlük alt sınır', kcal(y.sinirKcal)], ['Taban', `${kcal(y.taban)}, değişmez`], ['Süre', `En çok ${YOGUN.hafta} hafta`], ['Kontrol', `${YOGUN.kontrol[0]}. ve ${YOGUN.kontrol[1]}. hafta`]] },
    eylemler: [planAcEylemi('yogun-mod', 'Yoğun mod kartını aç')], ciplar: ['Yoğun mod nedir?', 'Kas kaybını nasıl önlerim?', 'Günlük hedeflerim neler?'], adimlar: ['Yaş, BKİ ve güvenlik koşullarını denetledim', 'Yoğun modun sınırlarını hesapladım', 'Kararı sana bırakıyorum'], tepki: 'yumusak' });
}
// Haftalık kontrolde yoğun mod: halsizlik sorusu ve 2 hafta üst üste vücut ağırlığının %1,5'inden hızlı kayıp denetimi
export function yogunHizliKayip(s, a) {
  const tl = (s.tarti || []).filter((x) => x.t <= a && Number.isFinite(x.kg)).sort((x, y) => (x.t < y.t ? -1 : 1));
  if (tl.length < 3) return false;
  const tr = trend(tl);
  const at = (t) => { let v = null; for (const x of tr) { if (x.t <= t) v = x.trend; else break; } return v; };
  const t0 = at(a), t1 = at(gunEkle(a, -7)), t2 = at(gunEkle(a, -14));
  if (t0 == null || t1 == null || t2 == null) return false;
  return (t1 - t0) / t1 > YOGUN.haftalikKayipOran && (t2 - t1) / t2 > YOGUN.haftalikKayipOran;
}
export const yogunAcik = (s, a) => { const y = planOku(s)?.yogunMod; return !!y && y.acik !== false && (!y.bitis || y.bitis >= a); };
export const YOGUN_SORU = { id: 'h-yogun', soru: 'Yoğun moddasın; bu hafta halsizlik ya da baş dönmesi oldu mu?', secenekler: [
  { d: 'yok', ad: 'Hayır, iyiyim', re: /(hayir|iyiyim|olmadi|yok|gayet iyi)/, y: 'Güzel; yine de suyunu ve proteinini ihmal etme.' },
  { d: 'halsiz', ad: 'Biraz halsizlik', re: /(halsiz|yorgun|bitkin|enerjim yok)/, y: 'Halsizlik vücudunun yavaşlaman gerektiğini söylüyor olabilir. Normal moda dönmeyi düşünmeni ve hekimine danışmanı öneririm.' },
  { d: 'bas', ad: 'Baş dönmesi oldu', re: /(bas don|basim don|bayil|sersem)/, y: 'Baş dönmesi önemli bir işaret. Yoğun modu kapatıp normal moda dönmeni ve hekimine danışmanı öneririm; şiddetliyse ya da bayılma olursa 112\'yi ara.' },
] };

// ---------- 6. Haftalık kontrolde plan uyumu ("Bu hafta en zor olan adım hangisiydi?") ve rutini yumuşatma ----------
const ZOR_ONCELIK = ['hareket', 'oruc', 'ogun', 'uyku', 'takviye', 'su', 'icecek', 'diger'];
export function planZorSorusu(pl) {
  const l = akisSirali(pl);
  if (!l.length) return null;
  const secilen = [];
  for (const tur of ZOR_ONCELIK) for (const x of l) if (x.tur === tur && secilen.length < 5 && !secilen.some((y) => sadelestir(y.baslik) === sadelestir(x.baslik))) secilen.push(x);
  return { id: 'h-plan', soru: 'Bu hafta rutininde en zor olan adım hangisiydi?', secenekler: [
    ...secilen.map((x) => ({ d: x.id, ad: buyukBas(ilkKucuk(x.baslik)), re: new RegExp(sadelestir(x.baslik).split(' ').filter((w) => w.length >= 4).map((w) => w.slice(0, 5)).join('|') || '^$'), y: null })),
    { d: 'yok', ad: 'Hepsi rahattı', re: /(rahat|hepsi|zorlanmadim|zor degil|yok)/, y: 'Harika; demek ki rutinin oturuyor.' },
  ] };
}
// Yumuşatma teklifi (onay kartı): pencere adımında pencere bir saat genişler, öbür adımlar yarım saat sonraya alınır
export function yumusatmaTeklifi(s, akisId) {
  const pl = planOku(s);
  const x = akisSirali(pl).find((y) => y.id === akisId);
  if (!x) return null;
  const kayit = kayitModu(s.profil);
  const pen = pl.hedefler?.pencere;
  if (!kayit && pen?.bit && (x.tur === 'oruc' || (x.tur === 'ogun' && dk(x.saat) >= dk(pen.bit) - 60))) {
    const yeni = { bas: pen.bas, bit: hm(dk(pen.bit) + 60) };
    return { metin: `Anlıyorum, ${ilkKucuk(x.baslik)} zorladı. Bu hafta yeme pencereni bir saat genişletelim mi: ${pen.bit} yerine ${yeni.bit}. Küçük bir esneme, rutinin sürmesi için mükemmellikten daha değerli.`,
      w: onayKarti({ tur: 'planYumusat', alan: 'pencere', eski: { ...pen }, yeni }, { baslik: 'Rutini yumuşat', satirlar: [{ ad: 'Yeme aralığı', once: `${pen.bas}–${pen.bit}`, sonra: `${yeni.bas}–${yeni.bit}` }] }) };
  }
  const yeni = hm(dk(x.saat) + 30);
  const bitis = x.bitis ? hm(dk(x.bitis) + 30) : null;
  return { metin: `Anlıyorum, ${ilkKucuk(x.baslik)} zorladı. Bu hafta onu yarım saat sonraya, ${saatE(yeni)} alalım mı? Küçük bir esneme, rutinin sürmesi için mükemmellikten daha değerli.`,
    w: onayKarti({ tur: 'planYumusat', alan: 'saat', akisId: x.id, eski: { saat: x.saat, bitis: x.bitis || null }, yeni: { saat: yeni, bitis } }, { baslik: 'Rutini yumuşat', satirlar: [{ ad: x.baslik, once: x.saat, sonra: yeni }] }) };
}

// ---------- 7. Rutin kurma görüşmesi (tanışma düzeninde; cevaplar s.mebra.rutin.cevaplar) ----------
const sec = (d, ad, re, y) => ({ d, ad, re, y });
// tanisma: tanışmada sorulduysa bu soru atlanır (değer tanışmadan alınır); saat: serbest saat cevabı ("7 buçuk")
export const RUTIN_SORULARI = [
  { id: 'kalkis', ad: 'Kalkış', saat: true, soru: 'Önce gününün iki ucunu konuşalım: hafta içi genelde saat kaçta kalkarsın?', secenekler: [
    sec('06:00', '06:00 ya da önce', /(^| )(5|6|06|bes|alti)( |$)|erken/, null), sec('07:00', '07:00 civarı', /(^| )(7|07|yedi)( |$)/, null), sec('08:00', '08:00 civarı', /(^| )(8|08|sekiz)( |$)/, null), sec('09:00', '09:00 ya da sonra', /(^| )(9|09|10|dokuz|on)( |$)|gec/, null)] },
  { id: 'yatis', ad: 'Yatış', saat: true, soru: 'Peki genelde saat kaçta yatarsın?', secenekler: [
    sec('22:00', '22:00 civarı', /(^| )(22|10)( |$)|erken/, null), sec('23:00', '23:00 civarı', /(^| )(23|11)( |$)/, null), sec('00:00', '00:00 civarı', /(^| )(00|24|12)( |$)|gece yarisi/, null), sec('01:00', 'Daha geç', /(gec|1|01|2|02)( |$)/, null)] },
  { id: 'is', ad: 'İş ve okul', soru: 'Hafta içi iş ya da okul düzenin nasıl?', secenekler: [
    sec('gunduz', 'Gündüz, hafta içi', /(gunduz|mesai|ofis|okul|9 5|dokuz bes)/, 'Anladım; öğünleri mesai saatlerine göre yerleştiririz.'),
    sec('vardiya', 'Vardiyalı', /(vardiya|nobet|gece calis)/, 'Vardiyalı çalışmak öğün saatlerini kaydırır; rutini vardiyana göre esnek kurarız.'),
    sec('ev', 'Evden çalışıyorum', /(evden|uzaktan|home)/, 'Evden çalışmak mutfağı yakın tutar; atıştırma saatlerini birlikte sabitleriz.'),
    sec('esnek', 'Esnek ya da çalışmıyorum', /(esnek|calismiyorum|emekli|ev hanimi|serbest)/, 'Esnek bir gün düzeni rutini kurmayı kolaylaştırır; saatleri senin ritmine göre koyarız.')] },
  { id: 'ogunSayi', ad: 'Öğün sayısı', tanisma: 'ogun', soru: 'Gün içinde kaç öğün sana iyi gelir?', secenekler: [
    sec('2', 'İki öğün', /(^| )(iki|2) ogun( |$)|^(iki|2)$/, 'Anladım, iki öğün; öğünler büyüyünce doyurucu ve proteinli olmaları önemli.'),
    sec('2+1', 'İki öğün ve bir ara öğün', /(iki|2).*(ara)/, 'İki ana öğün ve bir ara öğün; ara öğün akşam açlığını yumuşatır.'),
    sec('3', 'Üç öğün', /(^| )(uc|3) ogun( |$)|^(uc|3)$/, 'Üç öğün; klasik ve dengeli bir düzen.'),
    sec('3+1', 'Üç öğün ve bir ara öğün', /(uc|3).*(ara)/, 'Üç öğün ve bir ara öğün; acıkmadan güne yayılır.')] },
  { id: 'aclik', ad: 'Acıkma saati', soru: 'Gün içinde en çok hangi saatlerde acıkıyorsun?', secenekler: [
    sec('sabah', 'Sabah kalkınca', /(sabah|kalkinca|uyaninca)/, 'Sabah acıkıyorsan ilk öğünü erkene koymak iyi olur.'),
    sec('ogle', 'Öğlen', /(ogle|oglen)/, 'Öğlen acıkmak çok olağan; öğle öğününü doyurucu tutarız.'),
    sec('aksamustu', 'Akşamüstü', /(aksamustu|ikindi|ogleden sonra)/, 'Akşamüstü acıkmaya karşı proteinli bir ara öğün iyi bir köprü olur.'),
    sec('gece', 'Gece geç saatte', /(gece|gec saat|yatmadan)/, 'Gece acıkmak çoğunlukla gündüz az yemekten olur; gün içini güçlendiririz.')] },
  { id: 'kahvalti', ad: 'Kahvaltı', tanisma: 'kahvalti', soru: 'Kahvaltı yapar mısın?', secenekler: [
    sec('her', 'Her gün', /(her gun|her sabah|hep|evet|yaparim|mutlaka)/, 'Güzel, kahvaltıyı rutine koyuyorum.'),
    sec('bazen', 'Bazen', /(bazen|ara sira|hafta sonu|arada)/, 'Anladım; kahvaltıyı esnek bırakırız.'),
    sec('atla', 'Genelde atlarım', /(atla|yapmam|yapmiyorum|hic|vakit yok|hayir)/, 'Anladım; ilk öğünü daha geç ama proteinli kurarız.')] },
  { id: 'pencere', ad: 'Yeme aralığı', guvenlik: true, soru: 'Bazı planlarda yemekler gün içinde belli bir aralığa toplanır; örneğin 16:8 düzeninde 8 saatlik bir yeme aralığı olur. Bunu denemek ister misin? Zorunlu değil; kilo kaybında asıl belirleyici toplam kaloridir.', secenekler: [
    sec('16-8', '16:8 denemek isterim', /(16|dene|isterim|olur)/, 'Olur; aralığı kalkış saatine göre yerleştiririz. Çok acıkırsan ya da başın dönerse beklemek zorunda değilsin.'),
    sec('12-12', '12 saatlik aralık yeter', /(12|on iki)/, 'Güzel; 12 saatlik aralık çoğu insan için rahat ve sürdürülebilir.'),
    sec('yok', 'İstemiyorum', /(istemiyorum|hayir|gerek yok|yok)/, 'Tamam, yeme aralığı koymuyoruz; öğünleri düzenli saatlere yerleştiririz.'),
    sec('uygunDegil', 'Yemekle zorlu bir ilişkim oldu', /(yeme bozuk|zorlu|anoreksi|bulimi|tikinircasina)/, 'Paylaştığın için teşekkür ederim. O zaman yeme aralığı önermeyeceğim; düzenli öğünler senin için daha iyi olur. İstersen bir uzmanla da konuşabilirsin.')] },
  { id: 'mutfak', ad: 'Mutfak', soru: 'Yemeği kim pişiriyor, mutfakta ne kadar vaktin var?', secenekler: [
    sec('ben-vakit', 'Ben pişiririm, vaktim var', /(vaktim var|severim|ben pisiririm)/, 'Harika; çeşitli tarifler ekleyebiliriz.'),
    sec('ben-az', 'Ben pişiririm, vaktim az', /(vaktim az|vakit yok|zaman yok|pratik|hizli)/, 'Anladım; 15–20 dakikalık pratik seçenekler ve toplu pişirme işine yarar.'),
    sec('baskasi', 'Evde başkası pişirir', /(annem|esim|baskasi|ailem)/, 'Anladım; evde pişenin içinden porsiyonu ve tabağın düzenini kurarız.'),
    sec('hazir', 'Çoğunlukla hazır ya da dışarıdan', /(hazir|disaridan|paket|siparis)/, 'Anladım; hazır ve dışarıdaki seçimlerde en hafifleri öne alırız.')] },
  { id: 'disarida', ad: 'Dışarıda yemek', soru: 'Haftada kaç kez dışarıda yersin?', secenekler: [
    sec('nadiren', 'Neredeyse hiç', /(hic|nadiren|pek)/, 'Güzel; evde kontrol sende.'),
    sec('1-2', 'Haftada 1–2', /(1|2|bir|iki)/, 'Anladım; o günler için hafif seçimleri birlikte belirleriz.'),
    sec('3+', 'Haftada 3 ve üstü', /(3|4|5|uc|dort|bes|sik)/, 'Anladım; dışarıda en hafiften seçmeyi rutinin parçası yaparız.'),
    sec('hergun', 'Her gün, iş yemeği', /(her gun|is yemegi|yemekhane)/, 'Anladım; yemekhanede tabağı kurmanın yollarını konuşuruz.')] },
  { id: 'kacin', ad: 'Sevmediklerin', tanisma: 'sevmeme', coklu: true, soru: 'Sevmediğin ya da yemediğin yiyecekler var mı? Söylersen planına koymayız.', secenekler: [
    sec('yok', 'Hepsini yerim', /(^| )(yok|hic yok|hepsini|her seyi|secmem)( |$)/, 'Harika, seçenek çok olunca iş kolaylaşır.'),
    sec('g:balik', 'Balık', null, null), sec('g:sakatat', 'Sakatat', null, null), sec('patlican', 'Patlıcan', null, null), sec('mantar', 'Mantar', null, null)] },
  { id: 'butce', ad: 'Mutfak harcaması', soru: 'Mutfak alışverişinde harcama konusunda nasılsın?', secenekler: [
    sec('rahat', 'Rahatım', /(rahat|sorun yok)/, 'Anladım.'),
    sec('orta', 'Orta', /(orta|idare)/, 'Anladım; mevsim sebzesi ve baklagille dengeli kurarız.'),
    sec('dikkatli', 'Dikkat etmem gerekiyor', /(dikkat|ucuz|kisitli|sinirli|ekonomik)/, 'Anladım; yumurta, baklagil, yoğurt ve mevsim sebzesi hem uygun hem doyurucu.')] },
  { id: 'hareketGun', ad: 'Hareket günü', soru: 'Haftada kaç gün hareket etmek istersin?', secenekler: [
    sec('hic', 'Şimdilik hiç', /(hic|istemiyorum|sonra)/, 'Olur; önce beslenmeyi oturturuz, günlük yürüyüşü kendiliğinden eklersin.'),
    sec('1-2', '1–2 gün', /(1|2|bir|iki)/, 'Güzel bir başlangıç.'),
    sec('3-4', '3–4 gün', /(3|4|uc|dort)/, 'Çok iyi; dengeli bir hafta olur.'),
    sec('5+', '5 gün ve üstü', /(5|6|7|bes|alti|yedi|her gun)/, 'Harika; dinlenme gününü de rutine koyacağım.')] },
  { id: 'hareketTur', ad: 'Hareket türü', soru: 'Ne tür hareket sana uyar? Spor salonun varsa onu seç.', secenekler: [
    sec('yuruyus', 'Yürüyüş', /(yuruyus|yurumek)/, 'Yürüyüş en sürdürülebilir hareket.'),
    sec('ev', 'Evde egzersiz', /(evde|ev egzersiz)/, 'Evde egzersizle direnç çalışması da yaparız.'),
    sec('salon', 'Spor salonunda ağırlık', /(salon|agirlik|fitness|gym)/, 'Harika; direnç günlerini salona koyarız.'),
    sec('kardiyo', 'Bisiklet ya da koşu', /(bisiklet|kosu|yuzme|kardiyo)/, 'Güzel; haftaya bir iki direnç günü eklemek kası korur.')] },
  { id: 'hareketSaat', ad: 'Hareket saati', soru: 'Hareket için günün hangi saati sana uyar?', secenekler: [
    sec('sabah', 'Sabah', /(sabah|erken)/, 'Sabah hareketi günü canlı başlatır.'),
    sec('ogle', 'Öğle arası', /(ogle)/, 'Öğle arası kısa bir yürüyüş bile fark yaratır.'),
    sec('aksam', 'Akşam', /(aksam|isten sonra)/, 'Akşam hareketi günün stresini atar; yatmaya yakın ağır antrenmanı koymayız.'),
    sec('esnek', 'Fark etmez', /(fark etmez|farketmez|esnek|degisir)/, 'Olur; boş saatine yerleştiririz.')] },
  { id: 'su', ad: 'Su', tanisma: 'su', soru: 'Gün içinde ne kadar su içersin?', secenekler: [
    sec('az', '1–3 bardak', /(^| )(az|1|2|3|bir|iki|uc|unutuyorum)( |$)/, 'Anladım; rutine su molaları koyacağım.'),
    sec('orta', '4–7 bardak', /(^| )(4|5|6|7|dort|bes|alti|yedi|orta)( |$)/, 'Fena değil; biraz artırmak kolay.'),
    sec('cok', '8 bardak ve üstü', /(^| )(8|9|10|sekiz|dokuz|on|cok|bol)( |$)/, 'Çok iyi.'),
    sec('bilmiyor', 'Hiç saymadım', /(saymadim|bilmiyorum)/, 'Olur; bardakları saymak bunu kendiliğinden gösterir.')] },
  { id: 'kafein', ad: 'Kafein', soru: 'Günde kaç fincan çay ya da kahve içersin?', secenekler: [
    sec('1-2', '1–2 fincan', /(1|2|bir|iki|az)/, 'Anladım.'),
    sec('3-4', '3–4 fincan', /(3|4|uc|dort)/, 'Anladım; son fincanı öğleden sonra erken saate koymak uykuyu kolaylaştırır.'),
    sec('5+', '5 ve üstü', /(5|6|7|8|bes|alti|cok)/, 'Anladım; kafeini öğleden sonra azaltmak uykuna iyi gelir, son kahveyi rutinde erkene koyarım.'),
    sec('icmem', 'İçmem', /(icmem|icmiyorum)/, 'Tamam.')] },
  { id: 'uykuKalite', ad: 'Uyku', soru: 'Uykun seni dinlendiriyor mu?', secenekler: [
    sec('iyi', 'Evet, dinlenirim', /(evet|dinlenirim|iyi)/, 'Güzel; iyi uyku iştahı da dengeler.'),
    sec('orta', 'Bazen', /(bazen|idare|orta)/, 'Anladım; yatmadan önce ekranı bırakma adımını rutine koyarım.'),
    sec('dinlendirmiyor', 'Pek dinlendirmiyor', /(dinlendirmiyor|uyuyamiyorum|uykusuz|yorgun kalkiyorum)/, 'Anlıyorum; az ya da bölünen uyku iştahı artırır. Rutinde yatış saatini ve ekran kapanışını sabitleyeceğim.')] },
  { id: 'takviye', ad: 'Takviye', soru: 'Doktorunun önerdiği bir takviye ya da vitamin var mı? Varsa yalnız saatini hatırlatırım; doz önermem.', secenekler: [
    sec('yok', 'Yok', /(^| )(yok|hayir|kullanmiyorum)( |$)/, 'Tamam.'),
    sec('var', 'Var, hatırlat', /(var|kullaniyorum|b12|vitamin|demir|omega)/, 'Anladım; Planım\'da adını ve saatini yazarsan rutinine hatırlatma olarak koyarım.'),
    sec('bilmiyor', 'Emin değilim', /(emin degilim|bilmiyorum)/, 'Olur; doktorunla konuştuğunda eklersin.')] },
  { id: 'tartiGun', ad: 'Tartı günü', soru: 'Son soru: haftada bir hangi sabah tartılmak istersin? Mezurayı da iki haftada bir aynı sabah alırız.', secenekler: [
    sec('pzt', 'Pazartesi', /pazartesi/, 'Pazartesi sabahı; haftaya ölçüyle başlarsın.'), sec('car', 'Çarşamba', /carsamba/, 'Çarşamba sabahı; hafta sonu etkisi geçmiş olur.'),
    sec('cum', 'Cuma', /cuma/, 'Cuma sabahı; haftanın emeğini görürsün.'), sec('paz', 'Pazar', /pazar( |$)/, 'Pazar sabahı; sakin bir ölçü.')] },
];
const RSORU = Object.fromEntries(RUTIN_SORULARI.map((q) => [q.id, q]));
export const RUTIN_GRUPLARI = [
  { d: 'uyku', ad: 'Uyku saatleri', re: /(uyku|kalkis|yatis|saat)/, l: ['kalkis', 'yatis', 'uykuKalite'] },
  { d: 'ogun', ad: 'Öğünler', re: /(ogun|kahvalti|aclik|pencere|aralik)/, l: ['ogunSayi', 'aclik', 'kahvalti', 'pencere'] },
  { d: 'hareket', ad: 'Hareket', re: /(hareket|spor|antrenman|yuruyus)/, l: ['hareketGun', 'hareketTur', 'hareketSaat'] },
  { d: 'mutfak', ad: 'Mutfak ve alışveriş', re: /(mutfak|alisveris|disarida|harcama)/, l: ['mutfak', 'disarida', 'butce', 'kacin'] },
  { d: 'icecek', ad: 'Su ve kafein', re: /(su|kafein|kahve|cay)/, l: ['su', 'kafein'] },
  { d: 'takip', ad: 'Tartı günü ve takviye', re: /(tarti|mezura|takviye)/, l: ['tartiGun', 'takviye'] },
];
const DEGIS_SORU = { id: 'degis', ad: 'Değişecek bölüm', soru: 'Rutininin hangi bölümünü değiştirelim?', secenekler: RUTIN_GRUPLARI.map((g) => sec(g.d, g.ad, g.re, null)) };

// Yeme aralığı sorusu güvenlik nedeniyle sorulmaz: hamilelik/emzirme, şeker ilacı ya da diyabet, yeme bozukluğu öyküsü
export function pencereUygunDegil(s) {
  const p = s.profil || {};
  return kayitModu(p) || !!p.saglik?.insulin || !!p.saglik?.diyabet || !!s.mebra?.rutin?.yemeBozuklugu;
}
const TANISMA_OGUN = { iki: '2', 'uc-duzenli': '3', 'uc-degisken': '3' };
function tanismadan(id, t) {
  const c = t?.c || {};
  if (id === 'ogunSayi') return TANISMA_OGUN[c.ogun] ?? null;
  if (id === 'kahvalti') return ['her', 'bazen', 'atla'].includes(c.kahvalti) ? c.kahvalti : null;
  if (id === 'su') return ['az', 'orta', 'cok', 'bilmiyor'].includes(c.su) ? c.su : null;
  if (id === 'kacin') return c.sevmeme ? (t.kacin || []) : null;
  return null;
}
const rutinOku = (s) => s.mebra?.rutin || null;
const bosRutin = (simdi) => ({ cevaplar: {}, gec: [], notlar: {}, tamam: null, tarih: anahtar(simdi), yemeBozuklugu: false });
// Sorulacak sorular (sırayla): tanışmada cevaplananlar ve güvenlik nedeniyle sorulmayanlar çıkar
export function sorulacaklar(s, r) {
  const t = s.mebra?.tanisma;
  const c = r?.cevaplar || {};
  return RUTIN_SORULARI.filter((q) => {
    if (q.tanisma && tanismadan(q.id, t) != null) return false;
    if (q.guvenlik && pencereUygunDegil(s)) return false;
    if (['hareketTur', 'hareketSaat'].includes(q.id) && c.hareketGun === 'hic') return false;
    return true;
  });
}
const siradaki = (s, r) => sorulacaklar(s, r).find((q) => !(q.id in (r?.cevaplar || {})) && !(r?.gec || []).includes(q.id)) || null;
// Planım'a giden cevaplar: görüşmenin cevapları + tanışmadan alınanlar + güvenlik bayrakları
export function rutinCevaplari(s, r = rutinOku(s)) {
  const t = s.mebra?.tanisma;
  const c = { ...(r?.cevaplar || {}) };
  for (const q of RUTIN_SORULARI) if (q.tanisma && !(q.id in c)) { const x = tanismadan(q.id, t); if (x != null) c[q.id] = x; }
  if (pencereUygunDegil(s) && !('pencere' in c)) c.pencere = 'uygunDegil';
  if (c.hareketTur) c.salon = c.hareketTur === 'salon';
  if (c.tartiGun) { c.mezuraGun = c.tartiGun; c.mezuraHaftada = 2; }
  if (t?.c?.uyku) c.uykuSure = t.c.uyku;
  if (t?.c?.hareket) c.hareketDuzey = t.c.hareket;
  c.guvenlik = { kayitModu: kayitModu(s.profil), sekerIlaci: !!(s.profil?.saglik?.insulin || s.profil?.saglik?.diyabet), pencereOnerilmez: c.pencere === 'uygunDegil' };
  if (r?.notlar && Object.keys(r.notlar).length) c.notlar = { ...r.notlar };
  return c;
}
// "Günün böyle kurulacak" önizlemesi (ayrıntılı plan Planım'da üretilir): kalkış, öğünler, hareket, yatış
export function gunOnizleme(c, kayit = false) {
  const kalk = dk(c.kalkis) ?? 7 * 60;
  let yat = dk(c.yatis) ?? 23 * 60;
  if (yat < kalk) yat += 1440;
  const l = [{ saat: hm(kalk), baslik: 'Kalkış ve bir bardak su', tur: 'su' }];
  const ogun = String(c.ogunSayi || '3');
  const ara = /\+1/.test(ogun);
  const iki = ogun.startsWith('2');
  const pencere = !kayit && c.pencere === '16-8' ? 8 * 60 : !kayit && c.pencere === '12-12' ? 12 * 60 : null;
  let ogunler;
  if (pencere) {
    const bas = Math.max(kalk + (pencere === 480 ? 180 : 60), kalk + 60);
    const bit = Math.min(bas + pencere, yat - 180);
    ogunler = iki ? [[bas, '1. ana öğün'], [bit - 45, '2. ana öğün']] : [[bas, 'Kahvaltı'], [Math.round((bas + bit) / 2), 'Öğle yemeği'], [bit - 45, 'Akşam yemeği']];
    if (ara) ogunler.splice(1, 0, [Math.round((ogunler[0][0] + ogunler.at(-1)[0]) / 2) + (iki ? 0 : 90), 'Ara öğün']);
    ogunler.push([bit, 'Mutfak kapanışı']);
  } else {
    const ilk = c.kahvalti === 'atla' ? kalk + 180 : kalk + 60;
    const son = Math.min(19 * 60, yat - 180);
    ogunler = iki ? [[ilk, '1. ana öğün'], [son, '2. ana öğün']] : [[ilk, c.kahvalti === 'atla' ? 'İlk öğün' : 'Kahvaltı'], [13 * 60, 'Öğle yemeği'], [son, 'Akşam yemeği']];
    if (ara) ogunler.splice(iki ? 1 : 2, 0, [c.aclik === 'gece' ? son - 150 : 16 * 60, 'Ara öğün']);
  }
  for (const [x, b] of ogunler) l.push({ saat: hm(x), baslik: b, tur: b === 'Mutfak kapanışı' ? 'oruc' : 'ogun' });
  if (c.hareketGun && c.hareketGun !== 'hic') {
    const hs = c.hareketSaat === 'sabah' ? kalk + 30 : c.hareketSaat === 'ogle' ? 12 * 60 + 30 : c.hareketSaat === 'aksam' ? Math.min(18 * 60 + 30, yat - 210) : 18 * 60;
    const tur = { yuruyus: 'Yürüyüş', ev: 'Evde egzersiz', salon: 'Salonda antrenman', kardiyo: 'Bisiklet ya da koşu' }[c.hareketTur] || 'Hareket';
    l.push({ saat: hm(hs), baslik: `${tur} (haftada ${c.hareketGun.replace('+', ' ve üstü').replace('-', '–')} gün)`, tur: 'hareket' });
  }
  if (c.uykuKalite && c.uykuKalite !== 'iyi') l.push({ saat: hm(yat - 30), baslik: 'Ekran kapanışı', tur: 'diger' });
  l.push({ saat: hm(yat), baslik: 'Yatış', tur: 'uyku' });
  return l.sort((a, b) => ((dk(a.saat) - kalk + 1440) % 1440) - ((dk(b.saat) - kalk + 1440) % 1440));
}

const sadeAd = (x) => sadelestir(x);
export function rutinSecenekBul(q, n) {
  const l = q.secenekler;
  const i0 = l.findIndex((x) => sadeAd(x.ad) === n);
  if (i0 >= 0) return i0;
  if (/^[1-9]$/.test(n) && Number(n) <= l.length) return Number(n) - 1;
  if (q.saat) return null;
  const i = l.findIndex((x) => x.re && x.re.test(n));
  return i >= 0 ? i : null;
}
// Serbest saat: "7 buçuk", "6:45", "gece 12", "11 gibi"
function saatCevabi(q, n) {
  const x = saatAyristir(n.replace(/gece (12|on iki)/, '00').replace(/ gibi| civari| sularinda/g, ''));
  if (x?.saat) {
    let [h, m] = x.saat.split(':').map(Number);
    if (q.id === 'yatis' && h >= 1 && h <= 11 && !/sabah/.test(n)) h = h <= 3 ? h : h + 12;
    return `${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const i = q.secenekler.findIndex((y) => y.re && y.re.test(n));
  return i >= 0 ? q.secenekler[i].d : null;
}

// Görüşme niyeti (mebra.anla'dan, kriz ve yeme sinyalinden sonra). disari(): başka bir soru ya da eylem mi
export function rutinNiyeti(v, baglam = {}, s = {}, { ham = '', disari = () => false, niyet = null, puan = 0, esik = 3 } = {}) {
  const n = v.n || '';
  const g = baglam.rutin || null;
  if (baglam.gorusmeSec && g && !g.ara && baglam.gorusmeSec.id === g.id) return { niyet: 'rutinCevap', secim: baglam.gorusmeSec.i };
  if (!n) return null;
  if (RUTIN_DEGIS.test(n)) return { niyet: 'rutinDegistir' };
  if (RUTIN_BASLA.test(n)) return { niyet: 'rutinBasla', yeniden: /(yeniden|bastan|yeni plan)/.test(n) };
  if (/(^| )(bana plan yap|bana bir plan yap|plan hazirla|bana ozel plan|kisisel plan)( |$)/.test(n) && s.mebra?.tanisma?.bitti) return { niyet: 'rutinBasla' };
  if (RUTIN_OZET.test(n)) return { niyet: 'rutinOzet' };
  if (g && !g.ara && DURDUR.test(n)) return { niyet: 'rutinDurdur' };
  if (g && (RUTIN_DEVAM.test(n) || (g.ara && /(kaldigimiz yerden|devam edelim)/.test(n) && !baglam.gorusme))) return { niyet: 'rutinDevam' };
  const q0 = g ? (g.id === 'degis' ? DEGIS_SORU : RSORU[g.id]) : null;
  const dugme = (q) => q.secenekler.some((x) => sadeAd(x.ad) === n) || /^[1-9]$/.test(n);
  // Araya başka bir soru girdiyse bekleyen sorunun düğme yazısıyla gelen cevap görüşmeyi sürdürür
  if (g?.ara && !g.durdu && q0 && !/^[1-9]$/.test(n) && q0.secenekler.some((x) => sadeAd(x.ad) === n)) return { niyet: 'rutinCevap', secim: rutinSecenekBul(q0, n), donus: true };
  if (!g || g.ara || !q0) return null;
  if (GEC.test(n)) return { niyet: 'rutinCevap', gec: true };
  if (dugme(q0)) return { niyet: 'rutinCevap', secim: rutinSecenekBul(q0, n) };
  // Yazarak kayıt, uygulama eylemi, oyun, sağlık ya da plan sorusu araya girer (görüşme bekler)
  if (disari()) return null;
  if (q0.saat) { const x = saatCevabi(q0, n); if (x) return { niyet: 'rutinCevap', saat: x }; }
  const soruMu = /\?\s*$/.test(ham) || SORU_SOZU.test(n);
  if (q0.coklu && !soruMu && kacinmaAyristir(ham).length) return { niyet: 'rutinCevap', serbest: ham };
  if ((niyet && puan >= esik && (soruMu || puan >= esik + 3)) || (soruMu && (v.t?.length ?? 2) >= 2)) return null;
  const i = rutinSecenekBul(q0, n);
  if (i != null) return { niyet: 'rutinCevap', secim: i };
  return { niyet: 'rutinCevap', serbest: ham };
}

const rutinYama = (r, olustur = false) => ({ tip: 'rutin', yama: { rutin: r }, ...(olustur ? { olustur: true } : {}) });
function rutinSoruKarti(q, no, toplam) {
  return { tip: 'rutinSoru', id: q.id, baslik: 'Rutin kurma', no, toplam, soru: q.soru, secenekler: q.secenekler.map((x) => x.ad) };
}
function rutinSoruCevabi(s, X, q, giris, r, kuyruk = null, adim = null) {
  const l = kuyruk ? kuyruk.tum : sorulacaklar(s, r);
  const no = Math.max(1, l.findIndex((x) => x.id === q.id) + 1);
  return C(`${giris ? `${giris} ` : ''}${q.soru}`, {
    w: rutinSoruKarti(q, no, l.length), rutin: { id: q.id, ...(kuyruk ? { kuyruk: kuyruk.kalan, tum: kuyruk.tum.map((x) => x.id), degis: true } : {}) },
    ...(r ? { kayit: rutinYama(r) } : {}), adimlar: adim || [`Rutin kurmanın ${no}. sorusunu hazırladım`], ciplar: ['Geç', 'Sonra devam edelim'],
  });
}
const yansitma = (q, x, c) => {
  if (q.id === 'kalkis') return `Güzel, günün ${saatDe(c.kalkis)} başlıyor.`;
  if (q.id === 'yatis') {
    const k = dk(c.kalkis), y = dk(c.yatis);
    if (k == null || y == null) return 'Not aldım.';
    const sure = ((k - y + 1440) % 1440) / 60;
    return sure < 7 ? `Bu, yaklaşık ${ondalik(Math.round(sure * 10) / 10)} saat uyku eder; biraz az. Rutinde uyku saatini korumaya çalışacağım.` : `Yaklaşık ${ondalik(Math.round(sure * 10) / 10)} saat uyku; güzel.`;
  }
  return x?.y || 'Not aldım.';
};
function rutinBitir(s, X, r, yans) {
  const kayit = kayitModu(s.profil);
  const c = rutinCevaplari({ ...s, mebra: { ...(s.mebra || {}), rutin: r } }, r);
  const satirlar = gunOnizleme(c, kayit);
  const ogun = satirlar.filter((x) => x.tur === 'ogun').map((x) => `${saatDe(x.saat)} ${ilkKucuk(x.baslik)}`);
  const har = satirlar.find((x) => x.tur === 'hareket');
  const m = `${yans ? `${yans} ` : ''}Teşekkürler, günün aşağı yukarı şöyle kurulacak: ${[`${saatDe(c.kalkis || satirlar[0].saat)} kalkış`, ...ogun, ...(har ? [`${saatDe(har.saat)} hareket`] : [])].join(', ')} ve ${saatDe(c.yatis || satirlar.at(-1).saat)} yatış. Cevaplarını Planım'a gönderiyorum; ayrıntılı rutinin, öğün seçeneklerin ve alışveriş listen orada hazırlanacak. Bir bölümü değiştirmek istersen “Rutinimi değiştir” demen yeter.`;
  const r2 = { ...r, tamam: anahtar(X.simdi), cevaplar: { ...r.cevaplar } };
  return C(m, { w: { tip: 'rutinOzet', baslik: 'Günün böyle kurulacak', satirlar, not: kayit ? 'Hamilelikte ve emzirirken yeme aralığı ve kalori kısıtı önerilmez; planını doktorunla gözden geçir.' : DIYETISYEN_SINIR },
    kayit: rutinYama(r2, true), rutin: null, tepki: 'mutlu', eylemler: [planAcEylemi('bugun', 'Planımı aç')], ciplar: ['Sıradaki adım ne?', 'Rutinimi değiştir', 'Bugün ne yapayım?'],
    adimlar: ['Cevaplarını topladım', 'Tanışmadaki bilgileri ekledim', 'Günün iskeletini çıkardım', 'Planım\'a gönderdim'] });
}
export const RUTIN_CEVAP = {
  rutinBasla(s, a, X) {
    const r0 = rutinOku(s);
    const pl = planOku(s);
    if (r0?.tamam && !a.yeniden) {
      const c = rutinCevaplari(s, r0);
      return C(`Rutinini ${tarihYaz(r0.tamam)} tarihinde birlikte kurmuştuk; özet kartta. Baştan kurmak istersen “Rutinimi yeniden kur”, bir bölümü değiştirmek istersen “Rutinimi değiştir” de.`, {
        w: { tip: 'rutinOzet', baslik: 'Günün böyle kurulacak', satirlar: gunOnizleme(c, kayitModu(s.profil)) }, eylemler: [planAcEylemi('bugun', 'Planımı aç')], ciplar: ['Rutinimi değiştir', 'Rutinimi yeniden kur', 'Sıradaki adım ne?'], adimlar: ['Rutin cevaplarına baktım'] });
    }
    if (r0 && !r0.tamam && !a.yeniden && siradaki(s, r0) && (Object.keys(r0.cevaplar || {}).length || (r0.gec || []).length)) {
      return rutinSoruCevabi(s, X, siradaki(s, r0), 'Geçen sefer yarıda kalmıştık; kaldığımız yerden devam edelim.', null, null, ['Rutin cevaplarına baktım', 'Kaldığımız soruyu buldum']);
    }
    const r = bosRutin(X.simdi);
    const l = sorulacaklar(s, r);
    const tanis = s.mebra?.tanisma && RUTIN_SORULARI.length - l.length > 0;
    const giris = `${pl ? 'Zaten bir planın var; yeniden kurarsak Planım cevaplarına göre güncellenir. ' : ''}Günlerini birlikte kuralım. Bir diyetisyen görüşmesindeki gibi tek tek ${l.length} kısa soru soracağım${tanis ? '; tanışmada söylediklerini yeniden sormuyorum' : ''}. Düğmeyle seçebilir ya da kendi sözlerinle yazabilirsin; istemediğin soruyu “Geç” ile atlarız.`;
    return rutinSoruCevabi(s, X, l[0], giris, null, null, ['Rutin kurma görüşmesini başlattım', `${l.length} soruyu sıraladım`, ...(tanis ? ['Tanışmada sorulanları çıkardım'] : [])]);
  },
  rutinCevap(s, a, X) {
    if (a.donus) { const x = RUTIN_CEVAP.rutinCevap(s, { ...a, donus: false }, X); return { ...x, metin: `Rutinimize dönüyoruz. ${x.metin}` }; }
    const g = X.b.rutin;
    if (!g) return C('Şu an süren bir rutin görüşmemiz yok. İstersen günlerini birlikte kuralım.', { ciplar: ['Planımı oluştur', 'Bugün ne yapayım?', 'Planım ne?'] });
    if (g.id === 'degis') {
      const grp = a.secim != null ? RUTIN_GRUPLARI[a.secim] : null;
      if (!grp) return C('Tamam, şimdilik bir şey değiştirmiyoruz.', { rutin: null, ciplar: ['Rutinim nasıl kuruldu?', 'Sıradaki adım ne?'] });
      const tum = grp.l.map((id) => RSORU[id]).filter((q) => !(q.guvenlik && pencereUygunDegil(s)));
      return rutinSoruCevabi(s, X, tum[0], `${grp.ad} bölümünü yeniden soruyorum.`, null, { tum, kalan: tum.slice(1).map((q) => q.id) }, ['Değişecek bölümü seçtim', `${tum.length} soruyu hazırladım`]);
    }
    const q = RSORU[g.id];
    const r = { ...bosRutin(X.simdi), ...(rutinOku(s) || {}), tamam: null };
    r.cevaplar = { ...(r.cevaplar || {}) }; r.gec = [...(r.gec || [])]; r.notlar = { ...(r.notlar || {}) };
    let yans;
    if (a.gec) { r.gec = [...new Set([...r.gec, q.id])]; yans = X.sec('rutinGec', ['Tamam, bunu geçelim.', 'Sorun değil, geçiyoruz.', 'Olur, bunu atlayalım.']); }
    else if (q.coklu) {
      const l = a.secim != null ? (() => { const x = q.secenekler[a.secim]; return x.d === 'yok' ? [] : [{ k: x.d, ad: x.d.startsWith('g:') ? KACIN_AD[x.d] : ilkKucuk(x.ad) }]; })() : kacinmaAyristir(a.serbest);
      r.cevaplar.kacin = [...new Set([...(r.cevaplar.kacin || []), ...l.map((x) => x.k)])].slice(0, 12);
      yans = l.length ? `Not aldım: ${listeYaz(l.map((x) => x.ad))} planına girmeyecek.` : q.secenekler[0].y;
    } else if (a.saat) { r.cevaplar[q.id] = a.saat; yans = yansitma(q, null, r.cevaplar); }
    else if (a.secim != null) {
      const x = q.secenekler[a.secim];
      r.cevaplar[q.id] = x.d;
      // Yeme bozukluğu öyküsü (yeme aralığı sorusunun "Yemekle zorlu bir ilişkim oldu" cevabı): Planım yoğun mod koşulu okur
      if (q.id === 'pencere') r.yemeBozuklugu = x.d === 'uygunDegil';
      yans = yansitma(q, x, r.cevaplar);
    } else {
      const metin = String(a.serbest || '').trim().slice(0, 60);
      r.notlar[q.id] = metin;
      if (q.id === 'takviye') r.cevaplar.takviye = 'var';
      else r.gec = [...new Set([...r.gec, q.id])];
      yans = X.sec('rutinSerbest', [`Anlıyorum. “${metin}” diye not aldım.`, `Not aldım: “${metin}”. Planı kurarken bunu hesaba katacağız.`]);
    }
    if (g.kuyruk) {
      if (g.kuyruk.length) {
        const tum = (g.tum || []).map((id) => RSORU[id]).filter(Boolean);
        return rutinSoruCevabi(s, X, RSORU[g.kuyruk[0]], yans, r, { tum, kalan: g.kuyruk.slice(1) }, ['Cevabını not ettim', 'Sıradaki soruya geçtim']);
      }
      const o = rutinBitir(s, X, r, yans);
      return { ...o, metin: o.metin.replace('Teşekkürler, günün', 'Güncelledim; günün') };
    }
    const sonraki = siradaki(s, r);
    if (sonraki) return rutinSoruCevabi(s, X, sonraki, yans, r, null, ['Cevabını not ettim', `${sorulacaklar(s, r).indexOf(sonraki) + 1}. soruya geçtim`]);
    return rutinBitir(s, X, r, yans);
  },
  rutinDurdur(s, a, X) {
    return C(X.sec('rutinDurdur', ['Tamam, burada duralım. İstediğinde “Rutine devam edelim” demen yeter; kaldığımız yerden sürdürürüz.', 'Olur, ara verelim. Cevapların kayıtlı; döndüğünde kaldığımız sorudan devam ederiz.']), {
      rutin: { ...X.b.rutin, ara: true, durdu: true }, adimlar: ['Rutin görüşmesine ara verdim'], ciplar: ['Rutine devam edelim', 'Bugün ne yapayım?'] });
  },
  rutinDevam(s, a, X) {
    const g = X.b.rutin;
    if (g.kuyruk) {
      const tum = (g.tum || []).map((id) => RSORU[id]).filter(Boolean);
      return rutinSoruCevabi(s, X, RSORU[g.id], 'Kaldığımız yerden devam ediyoruz.', null, { tum, kalan: g.kuyruk }, ['Rutin görüşmesine döndüm']);
    }
    if (g.id === 'degis') return RUTIN_CEVAP.rutinDegistir(s, a, X);
    const q = siradaki(s, rutinOku(s)) || RSORU[g.id];
    return rutinSoruCevabi(s, X, q, X.sec('rutinDevam', ['Kaldığımız yerden devam ediyoruz.', 'Güzel, devam edelim.']), null, null, ['Rutin görüşmesine döndüm', 'Kaldığımız soruyu buldum']);
  },
  rutinOzet(s, a, X) {
    const r = rutinOku(s);
    if (!r?.tamam) return C(r ? 'Rutin görüşmemiz yarıda kalmıştı. İstersen kaldığımız yerden sürdürelim; birkaç soru kaldı.' : 'Henüz rutinini birlikte kurmadık. Birkaç kısa soruyla günlerini kurabiliriz.', { ciplar: ['Planımı oluştur', 'Planım ne?', 'Bugün ne yapayım?'], adimlar: ['Rutin cevaplarına baktım'] });
    const c = rutinCevaplari(s, r);
    return C(`Rutinini ${tarihYaz(r.tamam)} tarihinde birlikte kurduk; özet kartta. Bir bölümü değiştirmek istersen “Rutinimi değiştir” de.`, {
      w: { tip: 'rutinOzet', baslik: 'Günün böyle kurulacak', satirlar: gunOnizleme(c, kayitModu(s.profil)) }, eylemler: [planAcEylemi('bugun', 'Planımı aç')], ciplar: ['Rutinimi değiştir', 'Sıradaki adım ne?', 'Planım ne?'], adimlar: ['Rutin cevaplarını açtım', 'Günün iskeletini çıkardım'] });
  },
  rutinDegistir(s, a, X) {
    const r = rutinOku(s);
    if (!r?.tamam && !planOku(s)) return RUTIN_CEVAP.rutinBasla(s, { ...a, yeniden: false }, X);
    return C('Rutininin hangi bölümünü değiştirelim? Yalnız o bölümün sorularını yeniden soracağım.', { w: rutinSoruKarti(DEGIS_SORU, 0, 0), rutin: { id: 'degis' }, ciplar: ['Sonra devam edelim'], adimlar: ['Rutinin bölümlerini sıraladım'] });
  },
};
export const rutinNiyetiMi = (x) => RUTIN_NIYETLERI.includes(x);

// Kayıt (arayüz store.guncelle içinde; mebra.kayitUygula çağırır). Görüşme bitince Planım'a kiloa:planOlustur gider.
export function rutinKayit(s, k) {
  if (k?.tip !== 'rutin' || !k.yama) return false;
  s.mebra = { ...(s.mebra || {}), rutin: k.yama.rutin ?? null };
  if (k.olustur) {
    const cevaplar = rutinCevaplari(s, k.yama.rutin);
    const gonder = () => { try { globalThis.window?.dispatchEvent?.(new CustomEvent('kiloa:planOlustur', { detail: { cevaplar } })); } catch { /* olay gönderilemezse cevaplar s.mebra.rutin'de kalır */ } };
    if (typeof setTimeout === 'function') setTimeout(gonder, 0); else gonder();
  }
  return true;
}

// ---------- 8. Mebra'ya bağlantı tabloları ----------
export const PLAN_ALAN = Object.fromEntries([...PLAN_NIYETLERI.map((x) => [x, 'plan']), ...RUTIN_NIYETLERI.map((x) => [x, 'gorusme'])]);
export const PLAN_ORNEK = {
  planGenel: 'Planım ne?', planSimdi: 'Sıradaki adım ne?', planOgun: 'Ara öğün seçeneklerim', planAntrenman: 'Bugün antrenmanım ne?', planTakviye: 'Takviye saatlerim',
  planAlisveris: 'Planımdaki alışveriş listesi', planAsama: 'Hangi aşamadayım?', planKural: 'Planımın kuralları', planSapma: 'Plan dışı yedim', planPencere: 'Pencerem açıldı mı?',
  planTakip: 'Tartı günüm ne zaman?', planKlinik: 'Tahlil değerlerim', homaIr: 'HOMA-IR nasıl hesaplanır?', planHedef: 'Günlük hedeflerim neler?', planEkle: 'Planımı ekle',
  rutinBasla: 'Planımı oluştur', rutinDegistir: 'Rutinimi değiştir', rutinOzet: 'Rutinim nasıl kuruldu?', rutinDevam: 'Rutine devam edelim',
};
export const PLAN_CEVAPLARI = { ...PLAN_CEVAP, ...RUTIN_CEVAP };

// ---------- 9. Hazır sorular: "Planım" kategorisi ve ilgili kategorilere ekler ----------
const Q = (m, n, t, k = null) => ({ m, n, t, ...(k ? { k } : {}) });
kategoriEkle({ id: 'plan', ad: 'Planım', simge: 'plan', once: 'bugun', sorular: [
  Q('Rutinimde sıradaki ne?', 'planSimdi', ['Bugünkü rutinim', '1. öğünde ne yiyeyim?', 'Yeme pencerem açıldı mı?']),
  Q('Bugünkü rutinim', 'planSimdi', ['Rutinimde sıradaki ne?', 'Bugün hangi adımları yaptım?', 'Takviye saatlerim']),
  Q('Bugün hangi adımları yaptım?', 'planSimdi', ['Rutinimde sıradaki ne?', 'Günlük hedeflerim neler?', 'Plan dışı yedim']),
  Q('1. öğünde ne yiyeyim?', 'planOgun', ['Ara öğün seçeneklerim', '2. öğünde ne yiyeyim?', 'Sıralama kuralı neden?']),
  Q('Ara öğün seçeneklerim', 'planOgun', ['1. öğünde ne yiyeyim?', '2. öğünde ne yiyeyim?', 'Günlük hedeflerim neler?']),
  Q('2. öğünde ne yiyeyim?', 'planOgun', ['Ara öğün seçeneklerim', 'Yeme pencerem ne zaman kapanıyor?', 'Plan dışı yedim']),
  Q('Bugün antrenmanım ne?', 'planAntrenman', ['Yarın antrenmanım ne?', 'Rutinimde sıradaki ne?', 'Direnç antrenmanı neden önemli?']),
  Q('Yarın antrenmanım ne?', 'planAntrenman', ['Bugün antrenmanım ne?', 'Rutinimde sıradaki ne?', 'Takviye saatlerim']),
  Q('Takviye saatlerim', 'planTakviye', ['B12\'yi aldım mı?', 'Rutinimde sıradaki ne?', 'Tahlil değerlerim']),
  Q('B12\'yi aldım mı?', 'planTakviye', ['Takviye saatlerim', 'Bugünkü rutinim', 'Tahlil değerlerim']),
  Q('Planımdaki alışveriş listesi', 'planAlisveris', ['Ara öğün seçeneklerim', 'Planımın kuralları', 'Planım ne?']),
  Q('Hangi aşamadayım?', 'planAsama', ['Sıradaki ara hedefim ne?', 'Tartı günüm ne zaman?', 'Aşamalı hedef nedir?'], 'kilo'),
  Q('Sıradaki ara hedefim ne?', 'planAsama', ['Hangi aşamadayım?', 'Bakım kalorisi nedir?', 'Tartı günüm ne zaman?'], 'kilo'),
  Q('Planımın kuralları', 'planKural', ['Sıralama kuralı neden?', 'Eklenen yağ sınırı neden?', 'Plan dışı yedim']),
  Q('Sıralama kuralı neden?', 'bilgi', ['Planımın kuralları', 'Eklenen yağ sınırı neden?', '1. öğünde ne yiyeyim?']),
  Q('Plan dışı yedim', 'planSapma', ['Rutinimde sıradaki ne?', 'Ara öğün seçeneklerim', 'Sapmadan sonra ne yapmalıyım?']),
  Q('Yeme pencerem açıldı mı?', 'planPencere', ['Yeme pencerem ne zaman kapanıyor?', 'Rutinimde sıradaki ne?', '16:8 aralıklı oruç nedir?']),
  Q('Yeme pencerem ne zaman kapanıyor?', 'planPencere', ['Yeme pencerem açıldı mı?', '2. öğünde ne yiyeyim?', 'Bugünkü rutinim']),
  Q('Tartı günüm ne zaman?', 'planTakip', ['Mezura günüm ne zaman?', 'Haftalık tartı neden?', 'Bugünkü rutinim']),
  Q('Mezura günüm ne zaman?', 'planTakip', ['Tartı günüm ne zaman?', 'Planım ne?', 'Bugünkü rutinim']),
  Q('Tahlil değerlerim', 'planKlinik', ['HOMA-IR nasıl hesaplanır?', 'HDL nasıl yükselir?', 'Takviye saatlerim']),
  Q('HOMA-IR nasıl hesaplanır?', 'homaIr', ['Tahlil değerlerim', 'HDL nasıl yükselir?', 'Ferritin ile demir farkı ne?']),
  Q('Günlük hedeflerim neler?', 'planHedef', ['1. öğünde ne yiyeyim?', 'Bugünkü rutinim', 'Planım ne?']),
  Q('Planım ne?', 'planGenel', ['Bugünkü rutinim', 'Günlük hedeflerim neler?', 'Planımın kuralları']),
  Q('Planımı oluştur', 'rutinBasla', ['Planımı ekle', 'Rutinim nasıl kuruldu?', 'Rutinimi değiştir']),
  Q('Planımı ekle', 'planEkle', ['Planımı oluştur', 'Planım ne?', 'Bugünkü rutinim']),
  Q('Rutinimi değiştir', 'rutinDegistir', ['Rutinim nasıl kuruldu?', 'Planımı oluştur', 'Bugünkü rutinim']),
  Q('Rutinim nasıl kuruldu?', 'rutinOzet', ['Rutinimi değiştir', 'Planımı oluştur', 'Planım ne?']),
  Q('Yoğun mod nedir?', 'bilgi', ['Agresif açık nedir?', 'Hangi aşamadayım?', 'Kilo verirken kaç gram protein?'], 'kilo'),
] });
// Plan koçunun öğretici konuları (js/mebraPlanBilgi.js): her soru bilgi bankasındaki kendi konusuna gider
kategoriEkle({ id: 'planBilgi', ad: 'Plan bilgisi', simge: 'tarif', once: 'bilgi', sorular: [
  Q('16:8 aralıklı oruç nedir?', 'bilgi', ['Yeme pencerem açıldı mı?', 'Sabah aç yürüyüş işe yarar mı?', 'Kahve susuzluk yapar mı?'], 'kilo'),
  Q('HDL nasıl yükselir?', 'bilgi', ['Ferritin ile demir farkı ne?', 'Tahlil değerlerim', 'HOMA-IR nasıl hesaplanır?']),
  Q('Ferritin ile demir farkı ne?', 'bilgi', ['HDL nasıl yükselir?', 'Metilkobalamin nedir?', 'Tahlil değerlerim']),
  Q('Metilkobalamin nedir?', 'bilgi', ['Takviye saatlerim', 'Ferritin ile demir farkı ne?', 'B12\'yi aldım mı?']),
  Q('Kilo verirken kaç gram protein?', 'bilgi', ['Direnç antrenmanı neden önemli?', 'Ara öğün seçeneklerim', 'Agresif açık nedir?'], 'kilo'),
  Q('Günde kaç gram lif yemeliyim?', 'bilgi', ['Eklenen yağ sınırı neden?', '1. öğünde ne yiyeyim?', 'Sıralama kuralı neden?']),
  Q('Eklenen yağ sınırı neden?', 'bilgi', ['Günde kaç gram lif yemeliyim?', 'Planımın kuralları', 'Sıralama kuralı neden?']),
  Q('Haftalık tartı neden?', 'bilgi', ['Tartı günüm ne zaman?', 'Mezura günüm ne zaman?', 'Sapmadan sonra ne yapmalıyım?']),
  Q('Aşamalı hedef nedir?', 'bilgi', ['Hangi aşamadayım?', 'Bakım kalorisi nedir?', 'Haftalık tartı neden?'], 'kilo'),
  Q('Bakım kalorisi nedir?', 'bilgi', ['Aşamalı hedef nedir?', 'Sıradaki ara hedefim ne?', 'Agresif açık nedir?'], 'kilo'),
  Q('Sapmadan sonra ne yapmalıyım?', 'bilgi', ['Plan dışı yedim', 'Rutinimde sıradaki ne?', 'Haftalık tartı neden?']),
  Q('Kahve susuzluk yapar mı?', 'bilgi', ['Stres hormonu kilo aldırır mı?', 'Takviye saatlerim', 'Rutinimde sıradaki ne?']),
  Q('Stres hormonu kilo aldırır mı?', 'bilgi', ['Kahve susuzluk yapar mı?', 'Sabah aç yürüyüş işe yarar mı?', 'Bugünkü rutinim']),
  Q('Sabah aç yürüyüş işe yarar mı?', 'bilgi', ['Direnç antrenmanı neden önemli?', 'Bugün antrenmanım ne?', 'Stres hormonu kilo aldırır mı?']),
  Q('Direnç antrenmanı neden önemli?', 'bilgi', ['Bugün antrenmanım ne?', 'Sabah aç yürüyüş işe yarar mı?', 'Haftalık tartı neden?']),
  Q('Agresif açık nedir?', 'bilgi', ['Yoğun mod nedir?', 'Bakım kalorisi nedir?', 'Kilo verirken kaç gram protein?'], 'kilo'),
] });
