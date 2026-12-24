// 119/plan: "Planım", kişisel yaşam ve beslenme planı (çekirdek; DOM yok, testli: tests/plan.test.mjs).
// Plan s.plan'da küçük JSON olarak durur (localStorage, store.js). İki kaynak:
//   - içe aktarma: yapay zekâ sohbetlerinden gelen markdown plan (planCoz). Biçim örneği: tests/veri/ornek-plan.md
//   - oluşturma: profilden ve (varsa) asistanın rutin görüşmesindeki cevaplardan (planOlustur)
// Güvenlik sınırları gevşetilmez (calc.js plan() ile aynı): kalori tabanı E 1500 / K 1200, açık ≤ 1000 kcal ve
// ≤ TDEE'nin %30'u (şeker ilacında %20 ve 500 kcal). Hamilelik ve emzirmede (kayıt modu) ve yeme bozukluğu işaretinde
// aralıklı oruç, yeme penceresi ve kalori açığı gösterilmez (tools/hamile-yasak.mjs). Takviyeler yalnız hatırlatmadır.
// Bugün kartı (planBugunKarti) ve olay dinleyicileri de burada: Bugün ilk yüklemede açılır, ekranlar (js/views/plan.js)
// tembel yüklenir. Olaylar: window 'kiloa:planAc' { bolum? } ve 'kiloa:planOlustur' { cevaplar } (asistan ekibiyle sözleşme).
import { store, anahtar, gunEkle, tarihten, gunFarki, gun, uid, saatEk } from './store.js';
import { plan as kaloriPlani, hallYolu, kayitModu, besinDeger, suHedefi, trend, planRiski, bki, SAGLIK_SINIR, OGUN_DAGILIM, YOGUN_SINIR, yogunSinirlari, yogunHedef } from './calc.js';
import { FOODS } from './foods.js';

export const PLAN_SURUM = 1;
export const GRUPLAR = ['ana1', 'ogle', 'ara', 'ana2'];
export const GRUP_AD = { ana1: '1. ana öğün', ogle: 'Öğle', ara: 'Ara öğün', ana2: '2. ana öğün' };
export const TURLER = ['su', 'takviye', 'hareket', 'ogun', 'icecek', 'oruc', 'uyku', 'diger'];
export const GUNLER = ['pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz'];
export const GUN_AD = { pzt: 'Pazartesi', sal: 'Salı', car: 'Çarşamba', per: 'Perşembe', cum: 'Cuma', cmt: 'Cumartesi', paz: 'Pazar' };
// takip.tartiGun / mezuraGun uzun ad (ascii küçük): 'cuma', 'pazartesi'
export const GUN_UZUN = { pzt: 'pazartesi', sal: 'sali', car: 'carsamba', per: 'persembe', cum: 'cuma', cmt: 'cumartesi', paz: 'pazar' };
export const TAKVIYE_NOTU = 'Takviyeleri yalnız hatırlatırız. Dozunu ve süresini doktorunla konuştuğun gibi sürdür.';
export const KAYIT_NOTU = 'Hamilelikte ve emzirmede aralıklı oruç önerilmez; plandaki yeme penceresi ve oruç adımları gösterilmez. Öğün düzenini doktorunla belirle.';
export const BOZUKLUK_NOTU = 'Yeme penceresi ve oruç adımları gösterilmez. Yeme düzenini bir uzmanla konuşmanı öneririz.';

// ---------- Metin yardımcıları ----------
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e' };
export const kucult = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâîûé]/g, (h) => HARF[h]).replace(/i̇/g, 'i');
const bosluk = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const buyukBas = (s) => (s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s);
const iki = (n) => String(n).padStart(2, '0');
export const saatDk = (x) => { const m = /^(\d{1,2}):(\d{2})$/.exec(x || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
export const dkSaat = (d) => { const m = ((Math.round(d) % 1440) + 1440) % 1440; return `${iki(Math.floor(m / 60))}:${iki(m % 60)}`; };
const saatEkle = (s, dk) => dkSaat(saatDk(s) + dk);
const binlik = (n) => Math.round(n || 0).toLocaleString('tr-TR');
const kisalt = (s, n = 60) => { const t = bosluk(s); return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
const slug = (s, n = 14) => kucult(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, n).replace(/-$/, '') || 'x';

// Sayılar: "1.850" binlik, "3.5" / "3,5" ondalık, "101.8" ondalık, "7.000" binlik
export function sayilar(metin) {
  const l = [];
  for (const m of String(metin ?? '').matchAll(/\d+(?:[.,]\d+)*/g)) {
    const h = m[0];
    let v;
    if (/[.]/.test(h) && /,/.test(h)) v = +h.replace(/\./g, '').replace(',', '.');
    else {
      const p = h.split(/[.,]/);
      if (p.length > 1 && p[0].length <= 3 && p.slice(1).every((x) => x.length === 3)) v = +p.join('');
      else if (p.length === 2) v = +(p[0] + '.' + p[1]);
      else v = +p.join('');
    }
    if (Number.isFinite(v)) l.push(v);
  }
  return l;
}
const saatler = (metin) => [...String(metin ?? '').matchAll(/(^|[^\d.,])(\d{1,2}):(\d{2})(?!\d)/g)].filter((m) => +m[2] < 24 && +m[3] < 60).map((m) => `${iki(+m[2])}:${m[3]}`);
const tarihBul = (metin) => { const m = /(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(metin || ''); return m ? `${m[3]}-${iki(+m[2])}-${iki(+m[1])}` : null; };

// Markdown satırını düz metne: kaçışlar, kod işaretleri, kalın/italik, bağlantılar
export function duzMetin(s) {
  return bosluk(String(s ?? '')
    .replace(/\\([[\]~*_`#>|().!-])/g, '$1')
    .replace(/`+/g, '')
    .replace(/\*\*|__/g, '')
    .replace(/(^|[\s(])[*_](?=\S)([^*_]*?\S)[*_](?=[\s).,:;]|$)/g, '$1$2')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+([,.;:])/g, '$1'));
}

// Kullanıcı metnindeki sert sözcükler arayüzde yumuşar ("uzak durulacaklar" dili; KOORDINASYON §8)
export function yumusat(s) {
  return String(s ?? '')
    .replace(/yasakl[ıi] liste/gi, 'Uzak durulacaklar')
    .replace(/yasakl[ıi]lar/gi, 'uzak durulacaklar')
    .replace(/yasakl[ıi]/gi, 'uzak durulacak')
    .replace(/yasak/gi, 'uzak dur')
    .replace(/(^|[^\p{L}])ceza(?!\p{L})/giu, '$1telafi') // lookbehind'sız (iOS 15)
    .replace(/(^|[^\p{L}])başarısız(?!\p{L})/giu, '$1zor geçen');
}

// ---------- Gün adları ----------
const GUN_SOZ = { pazartesi: 'pzt', pzt: 'pzt', sali: 'sal', sal: 'sal', carsamba: 'car', car: 'car', persembe: 'per', per: 'per', cuma: 'cum', cum: 'cum', cumartesi: 'cmt', cmt: 'cmt', pazar: 'paz', paz: 'paz' };
export const gunAnahtari = (x) => GUN_SOZ[kucult(x).replace(/[^a-z]/g, '')] || null;
export function gunBul(metin) {
  const k = kucult(metin);
  if (/her gun|hergun|7 gun/.test(k)) return [...GUNLER];
  const l = [];
  if (/hafta ?ici/.test(k)) l.push('pzt', 'sal', 'car', 'per', 'cum');
  if (/hafta ?sonu/.test(k)) l.push('cmt', 'paz');
  const sozler = k.split(/[^a-z]+/).map((w) => (w.length >= 3 ? GUN_SOZ[w] : null));
  const bulunan = sozler.filter(Boolean);
  // "Pazartesi – Cuma" aralığı
  if (bulunan.length === 2 && /[a-z]\s*[–-]\s*[a-z]/.test(k) && !/[/,]| ve /.test(k)) {
    const a = GUNLER.indexOf(bulunan[0]), b = GUNLER.indexOf(bulunan[1]);
    if (b > a) return GUNLER.slice(a, b + 1);
  }
  for (const g of bulunan) if (!l.includes(g)) l.push(g);
  return l;
}
export const haftaGunu = (tarih) => GUNLER[(tarihten(tarih).getDay() + 6) % 7];

// ---------- Boş plan ----------
export function bosPlan(kaynak = 'ice-aktarma') {
  return {
    surum: PLAN_SURUM, kaynak, ad: 'Planım', olusturma: anahtar(),
    hedefler: { kcal: null, protein: null, yag: null, karb: null, lif: null, suL: null, pencere: null },
    akis: [], antrenman: {}, takviyeler: [], ogunHavuzu: { ana1: [], ogle: [], ara: [], ana2: [] },
    kurallar: [], uzakDur: [], alisveris: [], asamalar: [],
    takip: { tartiGun: null, tartiSaat: null, mezuraHaftada: null, mezuraGun: null, mezuraBolgeler: [], sapma: null },
    klinik: [], gunluk: {},
    // Ek alanlar (119/plan): notlar, ogunHedefleri { grup: { kcal:[a,b], p:[a,b] } }, hatirlatma { akisId: true },
    // alisverisHafta (son sıfırlamanın pazartesisi)
    notlar: [], ogunHedefleri: {}, hatirlatma: {}, alisverisHafta: null,
  };
}

// ---------- Ayrıştırıcı ----------
// Markdown'ı satır parçalarına böler: baslik, madde (girinti, numaralı, onay kutusu), tablo, alinti, metin
function parcala(md) {
  const satirlar = String(md ?? '').replace(/\r\n?/g, '\n').split('\n');
  const l = [];
  for (let i = 0; i < satirlar.length; i++) {
    const ham = satirlar[i].replace(/\t/g, '    ');
    const s = ham.trim();
    if (!s) continue;
    let m;
    if ((m = /^(#{1,6})\s+(.*)$/.exec(s))) { l.push({ tur: 'baslik', seviye: m[1].length, metin: m[2] }); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(s)) continue;
    if (s.startsWith('|')) {
      const tablo = [];
      while (i < satirlar.length && satirlar[i].trim().startsWith('|')) {
        const t = satirlar[i].trim();
        if (!/^\|?\s*:?-{2,}/.test(t)) tablo.push(t.replace(/^\||\|$/g, '').split('|').map((x) => x.trim()));
        i++;
      }
      i--;
      if (tablo.length) l.push({ tur: 'tablo', satirlar: tablo });
      continue;
    }
    if (s.startsWith('>')) { l.push({ tur: 'alinti', metin: s.replace(/^>+\s*/, '') }); continue; }
    if ((m = /^(\s*)([*+-]|\d+[.)])\s+(.*)$/.exec(ham))) {
      let metin = m[3];
      let kutu = null;
      const k = /^\\?\[\s*([ xX✓]?)\s*\\?\]\s*(.*)$/.exec(metin);
      if (k) { kutu = k[1].trim() ? 'dolu' : 'bos'; metin = k[2]; }
      l.push({ tur: 'madde', girinti: m[1].length, numarali: /\d/.test(m[2]), kutu, metin, ham: m[3] });
      continue;
    }
    l.push({ tur: 'metin', metin: s });
  }
  return l;
}

// Başlığı bölüm türüne çevirir. Sıra önemli: özel olan önce.
export function siniflandir(baslik) {
  const k = kucult(duzMetin(baslik)).replace(/^[a-z]?\s*[\d.]*\s*[.)-]?\s*(?=\S)/, (x) => (/^[a-z]\.\s/.test(x) ? '' : x));
  if (!k) return null;
  if (/takip kural|izleme kural|takip ve olcum|uygulama takip/.test(k)) return 'takip';
  if (/alisveris|market listesi|erzak/.test(k)) return 'alisveris';
  if (/kilometre|asamalar|asama|fazlar|evreler|kontrol periyot|ilerleme takvimi/.test(k)) return 'asama';
  if (/takviye|supplement|vitamin protokol/.test(k)) return 'takviye';
  if (/ara ogun|ara ogunler|protein kopru|atistirmalik secenek|snack/.test(k)) return 'ogun:ara';
  if (/(^|\W)(1\.|birinci|ilk) ?ana ogun|kahvalti|sabah ogunu|brunch/.test(k)) return 'ogun:ana1';
  if (/(^|\W)(2\.|ikinci|son) ?ana ogun|aksam yemeg|aksam ogunu/.test(k)) return 'ogun:ana2';
  if (/ogle yemeg|ogle ogunu|^ogle/.test(k)) return 'ogun:ogle';
  if (/kural|ilke|yasak|uzak dur|kacin/.test(k)) return 'kural';
  if (/yemek havuz|ogun havuz|tarif|menu|ogun secenek|yemek secenek|yemek listesi/.test(k)) return 'havuz';
  if (/akis|saatlik|gunluk rutin|rutin|zaman cizelge|gunluk program|gun akisi|gunun akisi/.test(k)) return 'akis';
  if (/antrenman|egzersiz|spor program|hareket program/.test(k)) return 'antrenman';
  if (/klinik|tahlil|check|kan deger|laboratuvar|biyokimya/.test(k)) return 'klinik';
  if (/antropometr|olcumler|olculer|vucut olcu|beden olcu/.test(k)) return 'olcu';
  if (/profil|demografik|kisisel bilgi|kimlik/.test(k)) return 'profil';
  if (/makro|kalori|sivi|hedefler|beslenme hedef|enerji/.test(k)) return 'hedef';
  return null;
}

// "**Anahtar:** değer" maddesi
function anahtarDeger(ham) {
  const m = /^\*\*([^*]+?)\*\*\s*:?\s*(.*)$/.exec(ham.trim()) || /^([^:]{2,48}):\s+(.*)$/.exec(duzMetin(ham));
  if (!m) return null;
  const anahtar = duzMetin(m[1]).replace(/:$/, '').trim();
  const deger = m[2].replace(/^:\s*/, '');
  return anahtar ? { anahtar, k: kucult(anahtar), deger, duz: duzMetin(deger) } : null;
}
// Değerin çekirdeği: açıklama parantezinden ve italik nottan önceki kısım
const cekirdek = (s) => { const t = String(s).split(/\s\(|\s\*[^*]/)[0]; return duzMetin(t); };
const aralik = (s) => { const n = sayilar(cekirdek(s)); return n.length ? [n[0], n.length > 1 && n[1] >= n[0] ? n[1] : n[0]] : null; };

function hedefOku(hedef, kv) {
  const k = kv.k;
  const a = aralik(kv.deger);
  if (/tdee|harcama|ihtiyac/.test(k)) { if (a) hedef.tdee = a; return; }
  if (/pencere|oruc|yeme saat|beslenme saat/.test(k)) {
    const s = saatler(kv.deger);
    if (s.length >= 2) hedef.pencere = { bas: s[0], bit: s[1] };
    return;
  }
  if (!a) return;
  if (/protein/.test(k)) hedef.protein = a;
  else if (/karbonhidrat|karb/.test(k)) hedef.karb = a;
  else if (/(^|\W)lif/.test(k)) hedef.lif = a;
  else if (/(^|\W)yag/.test(k)) hedef.yag = a;
  else if (/(^|\W)su(\W|$)|sivi/.test(k)) hedef.suL = /ml/.test(kucult(kv.deger)) || a[0] > 50 ? a.map((x) => Math.round(x / 100) / 10) : a;
  else if (/kalori|enerji|kcal/.test(k)) hedef.kcal = a;
}

const KLINIK_BIRIM = /^(mg\/dl|mu\/l|miu\/l|ng\/l|ng\/ml|pg\/ml|µg\/dl|ug\/dl|µg\/l|ug\/l|u\/l|iu\/l|mmol\/l|g\/dl|%|mmhg|nmol\/l|µiu\/ml|uiu\/ml)/i;
function klinikOku(kv, tarih) {
  const gruplar = [...String(kv.deger).matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const parcalar = kv.anahtar.split(/\s+\/\s+/);
  const kalan = duzMetin(String(kv.deger).replace(/`[^`]+`/g, ' ')).replace(/^[\s/]+|[\s/]+$/g, '');
  const tek = (ad, metin, not) => {
    const n = sayilar(metin.replace(/^~/, ''));
    const birimM = /[\d.,]+\s*([^\s\d(][^\s(]*)/.exec(metin);
    const birim = birimM && KLINIK_BIRIM.test(birimM[1]) ? birimM[1] : birimM && /^[a-zµ%/]+$/i.test(birimM[1]) ? birimM[1] : '';
    return { ad: kisalt(duzMetin(ad), 48), deger: n.length ? n[0] : null, birim, tarih, not: kisalt(yumusat(duzMetin(not || '').replace(/^\(|\)$/g, '').replace(/^[—–-]\s*/, '')), 90) };
  };
  if (parcalar.length > 1 && gruplar.length === parcalar.length) {
    const notlar = String(kv.deger).split(/`[^`]+`/).slice(1).map((x) => duzMetin(x).replace(/^[\s/]+|[\s/]+$/g, ''));
    return parcalar.map((p, i) => tek(p, gruplar[i], notlar[i]));
  }
  if (gruplar.length) return [tek(kv.anahtar, gruplar[0], kalan)];
  const d = kv.duz;
  if (sayilar(cekirdek(d)).length) { const [ana, ...not] = d.split(/\s(?=\()/); return [tek(kv.anahtar, ana, not.join(' '))]; }
  return [{ ad: kisalt(kv.anahtar, 48), deger: null, birim: '', tarih, not: kisalt(yumusat(d), 90) }];
}

// Ölçü anahtarı → bölge kimliği (js/content.js BOLGELER) ya da giysi ölçüsü (giysiOlcu)
function olcuAnahtari(k) {
  if (/omuz/.test(k)) return /uctan|genislik|sirt/.test(k) ? 'g:omuzGenisligi' : 'omuz';
  if (/pantolon/.test(k)) return 'pantolonBel';
  if (/ic bacak/.test(k)) return 'icBacak';
  if (/dis bacak/.test(k)) return 'g:disBacak';
  if (/kol boyu/.test(k)) return 'g:kolBoyu';
  if (/boyun/.test(k)) return 'boyun';
  if (/gogus/.test(k)) return 'gogus';
  if (/on ?kol/.test(k)) return 'onkol';
  if (/kol|pazu/.test(k)) return 'kol';
  if (/karin|gobek/.test(k)) return 'karin';
  if (/^bel|\bbel\b/.test(k)) return 'bel';
  if (/kalca|basen/.test(k)) return 'kalca';
  if (/ust bacak|uyluk/.test(k)) return 'uyluk';
  if (/baldir/.test(k)) return 'baldir';
  if (/bilek/.test(k)) return 'bilek';
  return null;
}
const BOLGE_SOZ = [['pantolon beli', 'pantolonBel'], ['karin', 'karin'], ['gobek', 'karin'], ['bel', 'bel'], ['kalca', 'kalca'], ['basen', 'kalca'], ['gogus', 'gogus'], ['boyun', 'boyun'], ['pazu', 'kol'], ['kol', 'kol'], ['uyluk', 'uyluk'], ['ust bacak', 'uyluk'], ['omuz', 'omuz']];
function bolgeler(metin) {
  let k = kucult(metin);
  const l = [];
  for (const [soz, id] of BOLGE_SOZ) if (new RegExp(`(^|[^a-z])${soz}([^a-z]|$)`).test(k)) { if (!l.includes(id)) l.push(id); k = k.replace(soz, ' '); }
  return l;
}

function akisTuru(baslik, aciklama) {
  const b = kucult(baslik), a = kucult(aciklama);
  const t = (k) => {
    if (/oruc|mutfak kapan|pencere kapan|yeme penceresi kapan/.test(k)) return 'oruc';
    if (/ara ogun|ana ogun|ogun|kahvalti|ogle yeme|aksam yeme|brunch|yemek/.test(k)) return 'ogun';
    if (/uyku|yatis|ekran kapan|uyu(\W|$)/.test(k)) return 'uyku';
    if (/antrenman|yuruyus|egzersiz|aktivasyon|spor|esneme|mobilite|kosu|bisiklet|hareket|yoga|pilates/.test(k)) return 'hareket';
    if (/kafein|kahve|(^|\W)cay/.test(k)) return 'icecek';
    if (/hidrasyon|(^|\W)su(\W|$)|sivi/.test(k)) return 'su';
    if (/takviye|vitamin|supplement|omega|magnezyum|b12/.test(k)) return 'takviye';
    return null;
  };
  return t(b) || t(a) || 'diger';
}
const ogunGrubuBul = (baslik) => {
  const k = kucult(baslik);
  if (/ara ogun|ara$|atistirma|protein kopru/.test(k)) return 'ara';
  if (/(^|\W)(1\.|birinci|ilk)|kahvalti|brunch|sabah/.test(k)) return 'ana1';
  if (/(^|\W)(2\.|ikinci|son)|aksam/.test(k)) return 'ana2';
  if (/ogle/.test(k)) return 'ogle';
  return null;
};

// Antrenman satırı: "Pazartesi / Çarşamba: 45 dk tüm vücut ağırlık antrenmanı" → günlere
function antrenmanTuru(metin) {
  const k = kucult(metin);
  if (/dinlen|off|izin gunu/.test(k)) return 'dinlenme';
  if (/agirlik|direnc|kuvvet|full body|tum vucut|dambil|squat|ev antrenman/.test(k)) return 'kuvvet';
  if (/yuruyus|bisiklet|kosu|yuzme|kardiyo|tempolu|eliptik/.test(k)) return 'yuruyus';
  return 'diger';
}
function antrenmanOku(metin, saat) {
  const i = metin.indexOf(':');
  if (i < 1) return null;
  const gunler = gunBul(metin.slice(0, i));
  if (!gunler.length) return null;
  const deger = metin.slice(i + 1).trim();
  const tur = antrenmanTuru(deger);
  const dk = /(\d+)(?:\s*[–-]\s*\d+)?\s*(dk|dakika)/i.exec(deger);
  let baslik = deger.split(/\s\+\s|;/)[0].replace(/\([^)]*\)/g, '').replace(/^\d+(\s*[–-]\s*\d+)?\s*(dk|dakika)\.?\s*/i, '').replace(/\s+veya\s+.*$/i, (x) => x).trim();
  baslik = buyukBas(kisalt(baslik || deger, 44));
  const adimM = /([\d.]+)\s*adim/.exec(kucult(deger));
  return { gunler, kayit: { baslik, tur, dakika: dk ? +dk[1] : null, saat: saat || null, aciklama: kisalt(deger, 140), ...(adimM ? { adim: sayilar(adimM[1])[0] } : {}) } };
}

function makroOku(metin) {
  const k = kucult(duzMetin(metin));
  const bul = (...re) => { for (const r of re) { const m = r.exec(k); if (m) return sayilar(m[1])[0]; } return null; };
  const kcal = bul(/~?\s*(\d[\d.,]*)\s*(?:–|-)?\s*(?:[\d.,]+\s*)?kcal/, /kalori\s*:?\s*~?(\d[\d.,]*)/);
  if (kcal == null) return null;
  return {
    kcal: Math.round(kcal),
    p: bul(/(\d[\d.,]*)\s*g?\s*protein/, /protein\s*:?\s*(\d[\d.,]*)/, /(?:^|\W)p\s*:?\s*(\d[\d.,]*)/),
    k: bul(/(\d[\d.,]*)\s*g?\s*(?:karbonhidrat|karb)/, /(?:karbonhidrat|karb)\s*:?\s*(\d[\d.,]*)/),
    y: bul(/(\d[\d.,]*)\s*g?\s*yag/, /yag\s*:?\s*(\d[\d.,]*)/),
  };
}
const gramBul = (s) => { const m = /(\d+(?:[.,]\d+)?)\s*(g|gr|gram)(?![a-zçğıöşü])/i.exec(s); return m ? Math.round(sayilar(m[1])[0]) : null; };
// "250 g süzme yoğurt" → "süzme yoğurt" (ad türetmek için)
const MIKTAR = /^(?:~?\s*[\d.,/½¼]+\s*(?:[–-]\s*[\d.,]+\s*)?)?(?:g|gr|gram|ml|kg|adet|ölçek|olcek|su bardağı|su bardagi|bardak|büyük bardak|yemek kaşığı|tatlı kaşığı|çay kaşığı|dilim|ince dilim|kase|porsiyon|avuç|kutu|tam|küçük|orta|büyük|boy)?\.?\s*/i;
const malzemeAdi = (s) => bosluk(duzMetin(s).replace(/\([^)]*\)/g, '').replace(MIKTAR, '').replace(MIKTAR, '').replace(/^(adet|boy|tam)\s+/i, ''));

function hedefBaslikOku(baslik) {
  const k = kucult(duzMetin(baslik));
  const kc = /(\d[\d.,]*)\s*(?:[–-]\s*(\d[\d.,]*))?\s*kcal/.exec(k);
  const p = /(\d[\d.,]*)\s*(?:[–-]\s*(\d[\d.,]*))?\s*g?\s*protein/.exec(k);
  const r = (m) => (m ? [sayilar(m[1])[0], m[2] ? sayilar(m[2])[0] : sayilar(m[1])[0]] : null);
  return kc || p ? { kcal: r(kc), p: r(p) } : null;
}

// Ana ayrıştırıcı. Tanımadığını atlar, hiç çökmez; biçim biraz farklıysa içerikten tahmin eder (saatli madde → akış,
// onay kutusu → alışveriş, "Makro:" → öğün seçeneği, doz sütunlu tablo → takviye, kilo sütunlu tablo → aşama).
// Dönen: s.plan şeklindeki plan + oneri { profil, olcu, giysi, tarih } (kaydedilmez; ayrı onayla profile yazılır) + uyarilar
export function planCoz(md) {
  const p = bosPlan('ice-aktarma');
  const oneri = { profil: {}, olcu: {}, giysi: {}, tarih: null };
  const hatalar = [];
  let parcalar = [];
  try { parcalar = parcala(md); } catch (e) { hatalar.push(String(e?.message || e)); }
  let h1 = null, h2 = null, h3 = null, bolum = null, klinikTarih = null, sonAkis = null, sonSecenek = null, alisGrup = null, ogunSayac = 0;
  const idler = new Set();
  const benzersiz = (id) => { let x = id, n = 2; while (idler.has(x)) x = `${id}-${n++}`; idler.add(x); return x; };
  const bolumKur = () => {
    const k2 = siniflandir(h2), k3 = siniflandir(h3);
    bolum = k2 === 'alisveris' ? 'alisveris' : k3 || k2;
    if (h2 == null && h3 == null) bolum = null;
    sonAkis = null; sonSecenek = null;
  };
  const grupBul = () => (bolum?.startsWith('ogun:') ? bolum.slice(5) : bolum === 'havuz' ? 'ana2' : null);
  const secenekEkle = (grup, ad, satirIci) => {
    const liste = p.ogunHavuzu[grup];
    const s = { id: benzersiz(`${grup}-${liste.length + 1}`), ad: kisalt(yumusat(ad), 64), malzemeler: [], makro: null };
    for (const m of satirIci || []) s.malzemeler.push({ metin: kisalt(m, 120), ...(gramBul(m) ? { gram: gramBul(m) } : {}) });
    liste.push(s);
    return s;
  };
  const akisEkle = (m) => {
    const d = duzMetin(m.ham);
    const r = /^(\d{1,2}:\d{2})(?:\s*[–-]\s*(\d{1,2}:\d{2}))?\s*(?:[—–:-]+|\s)\s*(.+)$/.exec(d);
    if (!r) return false;
    let govde = r[3].trim();
    let baslik = govde, aciklama = '';
    const iki = govde.indexOf(':');
    if (iki > 0 && iki < 70) { baslik = govde.slice(0, iki); aciklama = govde.slice(iki + 1); }
    baslik = kisalt(yumusat(baslik.trim()), 60);
    aciklama = bosluk(yumusat(aciklama));
    const saat = saatler(r[1])[0], bitis = r[2] ? saatler(r[2])[0] : null;
    if (!saat) return false;
    const tur = akisTuru(baslik, aciklama);
    const a = { id: benzersiz(`a${saat.replace(':', '')}-${slug(baslik, 10)}`), saat, ...(bitis ? { bitis } : {}), baslik, tur, aciklama: kisalt(aciklama, 220) };
    if (tur === 'ogun') {
      a.ogunGrubu = ogunGrubuBul(baslik) || null;
      const h = hedefBaslikOku(aciklama);
      if (h) a.makroHedef = h;
    }
    p.akis.push(a);
    sonAkis = a;
    return true;
  };

  for (const t of parcalar) {
    try {
      if (t.tur === 'baslik') {
        const metin = duzMetin(t.metin);
        if (t.seviye === 1) { h1 = h1 ?? metin; continue; }
        if (t.seviye === 2) { h2 = metin; h3 = null; } else { h3 = metin; }
        bolumKur();
        if (bolum === 'klinik' || bolum === 'olcu' || bolum === 'profil') { const tr = tarihBul(metin); if (tr) { if (bolum === 'klinik') klinikTarih = tr; else oneri.tarih = oneri.tarih || tr; } }
        if (h2 && !oneri.tarih && /profil|referans/.test(kucult(h2))) oneri.tarih = tarihBul(h2);
        if (bolum === 'alisveris') alisGrup = h3 && siniflandir(h3) !== 'alisveris' ? kisalt(yumusat(h3), 40) : null;
        const g = grupBul();
        if (g) { const hd = hedefBaslikOku(metin); if (hd) p.ogunHedefleri[g] = hd; }
        continue;
      }
      if (t.tur === 'alinti') {
        if (h2 && (bolum === 'akis' || bolum === 'hedef' || bolum === 'havuz' || bolum?.startsWith('ogun'))) {
          const n = duzMetin(t.metin).replace(/^not\s*:\s*/i, '');
          if (n) p.notlar.push(kisalt(yumusat(n), 220));
        }
        continue;
      }
      if (t.tur === 'tablo') {
        const [bas, ...satirlar] = t.satirlar;
        const b = bas.map((x) => kucult(duzMetin(x)));
        const sutun = (re, haric = []) => b.findIndex((x, i) => re.test(x) && !haric.includes(i));
        const takviyeTablosu = bolum === 'takviye' || (b.some((x) => /doz/.test(x)) && b.some((x) => /zaman|saat/.test(x)));
        const asamaTablosu = bolum === 'asama' || (b.some((x) => /kilo|kg/.test(x)) && b.some((x) => /asama|faz|hafta|sure/.test(x)));
        if (takviyeTablosu) {
          const ad = Math.max(0, sutun(/ad|takviye|urun|isim/));
          const doz = sutun(/doz|miktar/), zaman = sutun(/zaman|saat|ne zaman/), not = sutun(/not|kullanim|aciklama/);
          for (const r of satirlar) {
            let isim = duzMetin(r[ad] || '');
            if (!isim) continue;
            const oneriMi = /^ek oneri\s*:|^oneri\s*:/i.test(kucult(isim));
            isim = isim.replace(/^(ek\s+)?öneri\s*:\s*/i, '');
            const z = zaman >= 0 ? duzMetin(r[zaman] || '') : '';
            p.takviyeler.push({ id: benzersiz(`t-${slug(isim, 12)}`), ad: kisalt(isim, 60), doz: kisalt(doz >= 0 ? duzMetin(r[doz] || '') : '', 60), saatler: saatler(z), zaman: kisalt(z, 80), not: kisalt(yumusat(not >= 0 ? duzMetin(r[not] || '') : ''), 140), ...(oneriMi ? { oneri: true } : {}) });
          }
        } else if (asamaTablosu) {
          const ad = Math.max(0, sutun(/asama|faz|evre|kilometre|donem/));
          const kg = sutun(/kilo|kg|agirlik/, [ad]);
          const sure = sutun(/sure|hafta|tarih|zaman/, [ad, kg]);
          const eylem = sutun(/aksiyon|eylem|kontrol|not|yapilacak|aciklama/, [ad, kg, sure]);
          for (const r of satirlar) {
            const isim = duzMetin(r[ad] || '');
            const hedefKg = kg >= 0 ? sayilar(duzMetin(r[kg] || ''))[0] : null;
            if (!isim || !(hedefKg >= 30 && hedefKg <= 300)) continue;
            const h = sure >= 0 ? sayilar(duzMetin(r[sure] || '')) : [];
            p.asamalar.push({ ad: kisalt(yumusat(isim), 48), hedefKg, hafta: h.length ? [h[0], h[1] ?? h[0]] : null, eylem: kisalt(yumusat(eylem >= 0 ? duzMetin(r[eylem] || '') : ''), 140) });
          }
        }
        continue;
      }
      if (t.tur !== 'madde' && t.tur !== 'metin') continue;
      const ust = t.tur === 'madde' && t.girinti < 2;
      const ham = t.tur === 'madde' ? t.ham : t.metin;
      const duz = duzMetin(t.tur === 'madde' && t.kutu ? t.metin : ham);

      // Onay kutusu her yerde alışveriş maddesidir
      if (t.tur === 'madde' && t.kutu) {
        const ad = alisGrup || (h3 && bolum === 'alisveris' ? h3 : 'Liste');
        let g = p.alisveris.find((x) => x.grup === ad);
        if (!g) p.alisveris.push((g = { grup: ad, ogeler: [] }));
        const metin = kisalt(yumusat(duzMetin(t.metin)), 120);
        if (metin) g.ogeler.push({ id: benzersiz(`l-${slug(metin, 16)}`), metin, alindi: false });
        continue;
      }
      // Saatli madde (akış) her bölümde; alt maddeler son akış adımına
      if (t.tur === 'madde' && ust && (bolum === 'akis' || bolum === 'antrenman' || bolum == null) && akisEkle(t)) continue;
      if (t.tur === 'madde' && !ust && sonAkis && (bolum === 'akis' || bolum === 'antrenman' || bolum == null)) {
        const a = antrenmanOku(duz, sonAkis.saat);
        if (a) {
          for (const g of a.gunler) p.antrenman[g] = { ...a.kayit, akisId: sonAkis.id };
          sonAkis.antrenman = true;
          if (sonAkis.tur === 'diger') sonAkis.tur = 'hareket';
        } else sonAkis.aciklama = kisalt(bosluk(`${sonAkis.aciklama ? sonAkis.aciklama.replace(/[.:]?$/, '.') : ''} ${yumusat(duz)}`), 260);
        continue;
      }
      if (bolum === 'antrenman' && t.tur === 'madde') {
        const a = antrenmanOku(duz, null);
        if (a) for (const g of a.gunler) p.antrenman[g] = a.kayit;
        continue;
      }
      const g = grupBul();
      if (g && t.tur === 'madde') {
        const mk = /makro|kalori|kcal/.test(kucult(duz)) ? makroOku(duz) : null;
        if (mk && !ust && sonSecenek) { sonSecenek.makro = mk; continue; }
        if (mk && ust && sonSecenek && /^makro/i.test(duz)) { sonSecenek.makro = mk; continue; }
        if (ust) {
          // "**Seçenek 1: Başlık**" ya da "**Seçenek 1:** 250 g yoğurt + 15 g badem"
          const b = /^\*\*([^*]+)\*\*\s*(.*)$/.exec(ham.trim());
          let ad = '', satirIci = null;
          if (b && b[2].trim() && /:\s*$/.test(b[1])) satirIci = duzMetin(b[2]);
          else if (b) ad = duzMetin(b[1]).replace(/^seçenek\s*\d+\s*[:.)-]\s*/i, '').replace(/:$/, '');
          else { const d = duz.replace(/^seçenek\s*\d+\s*[:.)-]\s*/i, ''); if (/\d+\s*(g|ml|adet)|\+/.test(d)) satirIci = d; else ad = d; }
          let mk2 = null;
          if (satirIci) {
            const kc = /\(?~?\s*[\d.,]+\s*kcal[^)]*\)?/i.exec(satirIci);
            if (kc) { mk2 = makroOku(kc[0]); satirIci = bosluk(satirIci.replace(kc[0], '')); }
            const parca = satirIci.split(/\s\+\s|,\s(?=\d)/).map((x) => x.trim()).filter(Boolean);
            const adlar = parca.map(malzemeAdi).filter(Boolean).slice(0, 2);
            ad = adlar.length ? buyukBas(adlar.join(' ve ')) : `Seçenek ${p.ogunHavuzu[g].length + 1}`;
            sonSecenek = secenekEkle(g, ad, parca);
          } else sonSecenek = secenekEkle(g, ad || `Seçenek ${p.ogunHavuzu[g].length + 1}`);
          if (mk2) sonSecenek.makro = mk2;
          continue;
        }
        if (sonSecenek && duz) sonSecenek.malzemeler.push({ metin: kisalt(yumusat(duz), 120), ...(gramBul(duz) ? { gram: gramBul(duz) } : {}) });
        continue;
      }
      if (t.tur !== 'madde') continue;
      const kv = anahtarDeger(ham);
      switch (bolum) {
        case 'profil': {
          if (!kv) break;
          const k = kv.k, n = sayilar(cekirdek(kv.deger));
          if (/^(ad|isim|ad soyad|adi)/.test(k)) { const ad = duzMetin(kv.deger).split(/\s+/)[0]; if (ad && /^\p{L}+$/u.test(ad)) oneri.profil.ad = ad; }
          else if (/cinsiyet/.test(k)) { const d = kucult(kv.duz); if (/kadin|female|^k$/.test(d)) oneri.profil.cinsiyet = 'k'; else if (/erkek|male|^e$/.test(d)) oneri.profil.cinsiyet = 'e'; }
          else if (/yas|dogum/.test(k)) {
            const y = /(\d{1,3})\s*yas/.exec(kucult(kv.duz));
            const dt = tarihBul(kv.duz);
            let yas = y ? +y[1] : null;
            if (yas == null && dt) { const b = tarihten(anahtar()); const d = tarihten(dt); yas = b.getFullYear() - d.getFullYear() - (b < new Date(b.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0); }
            if (yas == null && n.length === 1) yas = n[0];
            if (yas >= 15 && yas <= 100) oneri.profil.yas = Math.round(yas);
          } else if (/^boy/.test(k) && n[0] >= 120 && n[0] <= 230) oneri.profil.boy = Math.round(n[0]);
          else if (/hedef (kilo|agirlik)/.test(k) && n[0] >= 30 && n[0] <= 300) oneri.profil.hedefKilo = n[0];
          else if (/(kilo|agirlik)/.test(k) && !/kayip|hedef|fark/.test(k) && n[0] >= 30 && n[0] <= 300) oneri.profil.kilo = n[0];
          break;
        }
        case 'olcu': {
          if (!kv) break;
          const id = olcuAnahtari(kv.k);
          const n = sayilar(cekirdek(kv.deger));
          if (!id || !n.length) break;
          let v = n[0];
          if (/sol\s*\/\s*sag/.test(kv.k) && n.length > 1) v = n[1];
          if (!(v >= 10 && v <= 250)) break;
          if (id.startsWith('g:')) oneri.giysi[id.slice(2)] = v; else oneri.olcu[id] = v;
          break;
        }
        case 'klinik': if (kv) p.klinik.push(...klinikOku(kv, klinikTarih)); break;
        case 'hedef': if (kv) hedefOku(p.hedefler, kv); break;
        case 'takviye': {
          if (!kv) break;
          p.takviyeler.push({ id: benzersiz(`t-${slug(kv.anahtar, 12)}`), ad: kisalt(kv.anahtar, 60), doz: kisalt(cekirdek(kv.deger).replace(/\d{1,2}:\d{2}.*$/, '').replace(/[,;]\s*$/, ''), 60), saatler: saatler(kv.deger), zaman: '', not: kisalt(yumusat(kv.duz), 140) });
          break;
        }
        case 'kural': case 'takip': {
          const k = kv?.k || kucult(duz);
          if (bolum === 'takip' && kv && /tarti/.test(k)) {
            const g0 = gunBul(kv.duz)[0];
            if (g0) p.takip.tartiGun = GUN_UZUN[g0];
            p.takip.tartiSaat = saatler(kv.deger)[0] || null;
            break;
          }
          if (bolum === 'takip' && kv && /mezura|olcu|cevre/.test(k)) {
            const d = kucult(kv.duz);
            const ar = /(\d+)\s*haftada (bir|1)/.exec(d);
            p.takip.mezuraHaftada = ar ? +ar[1] : /her hafta|haftada bir/.test(d) ? 1 : /ayda bir/.test(d) ? 4 : 2;
            const g0 = gunBul(kv.duz)[0];
            if (g0) p.takip.mezuraGun = GUN_UZUN[g0];
            const par = /\(([^)]+)\)/.exec(kv.duz);
            p.takip.mezuraBolgeler = bolgeler(par ? par[1] : kv.duz);
            break;
          }
          if (kv && /sapma|kacamak|plan disi|telafi/.test(k)) { p.takip.sapma = kisalt(yumusat(kv.duz), 220); break; }
          if (kv && /yasa[k]|uzak dur|kacin|sinirli liste|tuketilmeyecek/.test(k)) {
            for (const x of kv.duz.split(/,|;|\sve\s/)) { const y = buyukBas(bosluk(x.replace(/[.]$/, ''))); if (y && y.length < 60) p.uzakDur.push(y); }
            break;
          }
          if (duz) p.kurallar.push(kisalt(yumusat(kv ? `${kv.anahtar.replace(/\s*kuralı$/i, '')}: ${kv.duz}` : duz), 240));
          break;
        }
        case 'alisveris': {
          const ad = alisGrup || 'Liste';
          let gr = p.alisveris.find((x) => x.grup === ad);
          if (!gr) p.alisveris.push((gr = { grup: ad, ogeler: [] }));
          if (duz) gr.ogeler.push({ id: benzersiz(`l-${slug(duz, 16)}`), metin: kisalt(yumusat(duz), 120), alindi: false });
          break;
        }
        case 'asama': {
          // Madde biçimi: "Faz 1: 108 kg (Hafta 6-8) ..."
          const n = sayilar(duz);
          const kg = n.find((x) => x >= 30 && x <= 300);
          if (kv && kg) { const h = /hafta\s*(\d+)(?:\s*[–-]\s*(\d+))?/.exec(kucult(duz)); p.asamalar.push({ ad: kisalt(kv.anahtar, 48), hedefKg: kg, hafta: h ? [+h[1], +(h[2] ?? h[1])] : null, eylem: '' }); }
          break;
        }
        default: break;
      }
    } catch (e) { hatalar.push(String(e?.message || e)); }
  }

  // Son düzen
  p.ad = kisalt(yumusat(h1 || 'Planım').replace(/^#+\s*/, ''), 80);
  p.akis.sort((a, b) => saatDk(a.saat) - saatDk(b.saat));
  // Grubu belirsiz ana öğünler sırayla: ilk ana1, son ana2
  const ogunler = p.akis.filter((a) => a.tur === 'ogun');
  ogunler.forEach((a, i) => { if (!a.ogunGrubu) a.ogunGrubu = i === 0 ? 'ana1' : i === ogunler.length - 1 ? 'ana2' : 'ogle'; });
  // Takviye adı geçen akış adımı takviyedir değil: tür korunur. Öğün grubunun hedefi akıştan da gelir.
  for (const a of ogunler) if (a.makroHedef && !p.ogunHedefleri[a.ogunGrubu]) p.ogunHedefleri[a.ogunGrubu] = a.makroHedef;
  // Makrosu yazılmamış seçenek: grubun hedefinin ortası (tahmini)
  for (const g of GRUPLAR) for (const s of p.ogunHavuzu[g]) {
    if (s.makro) continue;
    const h = p.ogunHedefleri[g];
    if (h?.kcal) s.makro = { kcal: Math.round((h.kcal[0] + h.kcal[1]) / 2), p: h.p ? Math.round((h.p[0] + h.p[1]) / 2) : null, k: null, y: null, tahmini: true };
  }
  p.uzakDur = [...new Set(p.uzakDur)].slice(0, 20);
  p.alisveris = p.alisveris.filter((g) => g.ogeler.length);
  p.asamalar.sort((a, b) => b.hedefKg - a.hedefKg);
  if (!p.takip.mezuraGun && p.takip.mezuraHaftada && p.takip.tartiGun) p.takip.mezuraGun = p.takip.tartiGun;
  return { ...p, oneri, uyarilar: hatalar };
}

// Önizleme sayıları ("12 rutin adımı, 17 öğün seçeneği, 3 takviye bulundu")
export function planSayilari(pl) {
  if (!pl) return { rutin: 0, ogun: 0, takviye: 0, alisveris: 0, asama: 0, kural: 0, klinik: 0, antrenman: 0 };
  return {
    rutin: pl.akis?.length || 0,
    ogun: GRUPLAR.reduce((t, g) => t + (pl.ogunHavuzu?.[g]?.length || 0), 0),
    takviye: pl.takviyeler?.length || 0,
    alisveris: (pl.alisveris || []).reduce((t, g) => t + g.ogeler.length, 0),
    asama: pl.asamalar?.length || 0,
    kural: (pl.kurallar?.length || 0) + (pl.uzakDur?.length || 0),
    klinik: pl.klinik?.length || 0,
    antrenman: Object.keys(pl.antrenman || {}).length,
  };
}
export function onizlemeCumlesi(pl) {
  const n = planSayilari(pl);
  const p = [[n.rutin, 'rutin adımı'], [n.ogun, 'öğün seçeneği'], [n.takviye, 'takviye'], [n.alisveris, 'alışveriş maddesi'], [n.asama, 'aşama']].filter(([x]) => x > 0).map(([x, ad]) => `${x} ${ad}`);
  if (!p.length) return 'Planda tanıdığım bir bölüm bulamadım.';
  return `${p.length > 1 ? p.slice(0, -1).join(', ') + ' ve ' + p.at(-1) : p[0]} bulundu.`;
}
// Kaydedilecek plan: öneri ve uyarılar çıkar
export function kayitHali(pl) {
  const { oneri, uyarilar, ...k } = pl || {};
  return { ...bosPlan(k.kaynak || 'ice-aktarma'), ...k, gunluk: k.gunluk || {}, hatirlatma: k.hatirlatma || {} };
}

// ---------- Güvenlik ----------
export const yemeBozuklugu = (s = store.get(), cevaplar = null) => !!(s?.profil?.saglik?.yemeBozuklugu || s?.mebra?.rutin?.yemeBozuklugu || cevaplar?.yemeBozuklugu || s?.mebra?.rutin?.cevaplar?.yemeBozuklugu);
// Güvenli en düşük kalori: calc.js plan() ile aynı kurallar (taban, açık ≤ 1000 ve ≤ %30, şeker ilacında ≤ %20 ve 500)
export function guvenliEnAz(p = store.get().profil) {
  const pl = kaloriPlani(p);
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  let acikUst = Math.min(1000, pl.tdee * 0.3);
  if (p.saglik?.insulin) acikUst = Math.min(acikUst, pl.tdee * SAGLIK_SINIR.insulinAcikOran, SAGLIK_SINIR.insulinAcikUst);
  // Yuvarlama plan() ile aynı (şeker ilacında yukarı): uygulamanın en büyük açıktaki hedefi
  return { enAz: (p.saglik?.insulin ? Math.ceil : Math.round)(Math.max(taban, pl.tdee - acikUst) / 10) * 10, tdee: pl.tdee, taban };
}
// { kayit, bozukluk, pencereGizli, kcal (uygulanan aralık ya da null), enAz, uyarilar: [{ tur, metin }] }
export function guvenlikDurumu(pl = store.get().plan, s = store.get()) {
  const p = s.profil;
  const kayit = kayitModu(p), bozukluk = yemeBozuklugu(s);
  const u = [];
  const sonuc = { kayit, bozukluk, pencereGizli: false, kcal: null, enAz: null, uyarilar: u };
  if (!pl) return sonuc;
  const orucVar = !!pl.hedefler?.pencere || (pl.akis || []).some((a) => a.tur === 'oruc');
  if (kayit) { sonuc.pencereGizli = true; u.push({ tur: 'kayit', metin: KAYIT_NOTU }); return sonuc; }
  if (bozukluk && orucVar) { sonuc.pencereGizli = true; u.push({ tur: 'bozukluk', metin: BOZUKLUK_NOTU }); }
  const { enAz, tdee } = guvenliEnAz(p);
  sonuc.enAz = enAz;
  const k = pl.hedefler?.kcal;
  const yd = yogunDurumu(anahtar(), s);
  if (k && yd.acik) {
    const yEnAz = yogunSinirlari(p, tdee).enAz;
    sonuc.enAz = yEnAz;
    sonuc.yogun = true;
    sonuc.kcal = [Math.max(k[0], yEnAz), Math.max(k[1], yEnAz)];
    if (k[0] < yEnAz) u.push({ tur: 'kalori', metin: `Planındaki hedef yoğun mod sınırının da altında; uygulama en az ${binlik(yEnAz)} kcal ile ilerler.` });
  } else if (k) {
    sonuc.kcal = [Math.max(k[0], enAz), Math.max(k[1], enAz)];
    if (k[0] < enAz) u.push({ tur: 'kalori', metin: `Planındaki hedef güvenli sınırın altında; uygulama en az ${binlik(enAz)} kcal ile ilerler.` });
  }
  return sonuc;
}

// ---------- Yoğun mod (kullanıcı kararı, 11 Aralık) ----------
// Varsayılan sınırlar aynen kalır. Kullanıcı ısrar ederse içe aktarılan planın daha düşük kalorisi onaylı "Yoğun mod"
// olarak sunulur: 12 hafta, taban değişmez (E 1500 / K 1200), açık ≤ 1250 kcal ve ≤ TDEE %40 (calc.js YOGUN_SINIR).
// s.plan.yogunMod = { acik, onayTarihi, bitis, sinirKcal, kontrol: { 4: tarih, 8: tarih }, sikayet: tarih, kapanis }
// Son 30 günün işaretleri: s.mebra.sinyaller [{ tur: 'yemeSinyali' | 'kriz', t }] (asistan yazar) ve sohbet geçmişinde
// bu niyetli mesaj (tarihi yoksa sayılır; ihtiyatlı).
export const YOGUN_RISKLER = ['Halsizlik ve yorgunluk', 'Kas kaybı (protein ve kuvvet hareketi bunu azaltır)', 'Hızlı kayıpta safra kesesi taşı riski', 'Baş dönmesi, üşüme, saç dökülmesi'];
export function sonSinyal(s = store.get(), tarih = anahtar()) {
  const sinir = gunEkle(tarih, -30);
  const l = s.mebra?.sinyaller || [];
  if (l.some((x) => ['yemeSinyali', 'kriz'].includes(x?.tur) && (!x.t || String(x.t).slice(0, 10) >= sinir))) return true;
  const m = s.mebra?.sohbet?.mesajlar || [];
  return m.some((x) => ['yemeSinyali', 'kriz'].includes(x?.niyet) && (!x.t && !x.zaman ? true : String(x.t || new Date(x.zaman).toISOString()).slice(0, 10) >= sinir));
}
// Uygunluk: { uygun, nedenler: [metin] }; nedenler sakin dille
export function yogunUygunluk(s = store.get(), tarih = anahtar()) {
  const p = s.profil;
  const n = [];
  if (kayitModu(p)) n.push('Hamilelikte ve emzirmede yoğun mod açılmaz.');
  const yas = p.yas || 0;
  if (yas < YOGUN_SINIR.yasAlt || yas > YOGUN_SINIR.yasUst) n.push(`Yoğun mod ${YOGUN_SINIR.yasAlt}–${YOGUN_SINIR.yasUst} yaş için.`);
  if (!(p.kilo && p.boy && bki(p.kilo, p.boy) >= YOGUN_SINIR.bkiAlt)) n.push(`Yoğun mod beden kitle indeksi ${YOGUN_SINIR.bkiAlt} ve üstünde açılır.`);
  if (sonSinyal(s, tarih) || yemeBozuklugu(s)) n.push('Son günlerde yemekle ya da kendinle ilgili zor bir dönem yaşadığını gördüm; bu dönemde yoğun mod açılmaz.');
  if (p.saglik?.insulin) n.push('Şeker ilacı kullanırken yoğun mod açılmaz; hedefi doktorunla belirle.');
  return { uygun: !n.length, nedenler: n };
}
// Öneri: planın kalorisi normal sınırın altındaysa ve kişi uygunsa yoğun mod hedefi. { gerekli, uygun, nedenler, hedef, acik, protein }
export function yogunOneri(s = store.get(), tarih = anahtar()) {
  const pl = s.plan, p = s.profil;
  const k = pl?.hedefler?.kcal;
  const { enAz, tdee } = guvenliEnAz(p);
  const gerekli = !!(k && k[0] < enAz);
  const u = yogunUygunluk(s, tarih);
  const sin = yogunSinirlari(p, tdee);
  const hedef = k ? yogunHedef(k[0], p, tdee) : sin.enAz;
  const protein = Math.max(Math.round(YOGUN_SINIR.proteinGKg * (p.kilo || 0)), pl?.hedefler?.protein?.[0] || 0);
  return { gerekli, uygun: u.uygun, nedenler: u.nedenler, hedef, acik: Math.max(0, tdee - hedef), tdee, normalEnAz: enAz, protein, hafta: YOGUN_SINIR.hafta };
}
export function yogunAc(tarih = anahtar(), s = store.get()) {
  const o = yogunOneri(s, tarih);
  if (!o.uygun || !s.plan) return false;
  store.guncelle((d) => { d.plan.yogunMod = { acik: true, onayTarihi: tarih, bitis: gunEkle(tarih, YOGUN_SINIR.hafta * 7), sinirKcal: o.hedef, kontrol: {}, sikayet: null }; });
  return true;
}
export function yogunKapat(tarih = anahtar()) {
  store.guncelle((d) => { if (d.plan?.yogunMod) d.plan.yogunMod = { ...d.plan.yogunMod, acik: false, kapanis: tarih }; });
}
export function yogunSikayet(tarih = anahtar()) { store.guncelle((d) => { if (d.plan?.yogunMod) d.plan.yogunMod.sikayet = tarih; }); }
export function yogunKontrolGoruldu(hafta, tarih = anahtar()) { store.guncelle((d) => { if (d.plan?.yogunMod) (d.plan.yogunMod.kontrol ??= {})[hafta] = tarih; }); }
// Haftalık trend kaybı (kg): t-gun ile t arası, trend eğrisinden
const trendGunu = (tr, t) => { let v = null; for (const x of tr) { if (x.t <= t) v = x.trend; else break; } return v; };
export function hizliKayipVar(tarih = anahtar(), s = store.get()) {
  const tr = trend(s.tarti || []);
  if (tr.length < 3) return false;
  const a = trendGunu(tr, gunEkle(tarih, -14)), b = trendGunu(tr, gunEkle(tarih, -7)), c = trendGunu(tr, tarih);
  if (a == null || b == null || c == null || tr[0].t > gunEkle(tarih, -14)) return false;
  const sinir = YOGUN_SINIR.hizliKayipYuzde / 100;
  return (a - b) / a > sinir && (b - c) / b > sinir;
}
// { acik, hafta, kalanGun, kontrol: 4 | 8 | null, bitti, uyari: 'hizli' | 'sikayet' | 'kosul' | null, sinirKcal }
export function yogunDurumu(tarih = anahtar(), s = store.get()) {
  const y = s.plan?.yogunMod;
  const bos = { acik: false, hafta: 0, kalanGun: 0, kontrol: null, bitti: false, uyari: null, sinirKcal: null };
  if (!y?.acik || !y.onayTarihi) return bos;
  const gecen = gunFarki(y.onayTarihi, tarih);
  const bitti = tarih >= y.bitis;
  const u = yogunUygunluk(s, tarih);
  // Koşul bozulduysa (hamilelik, işaret) ya da süre bittiyse yoğun sınır uygulanmaz
  const etkin = u.uygun && !bitti;
  const hafta = Math.floor(gecen / 7) + 1;
  const kontrol = YOGUN_SINIR.kontrolHafta.find((h) => gecen >= (h - 1) * 7 && gecen < h * 7 + 7 && !y.kontrol?.[h]) ?? null;
  const uyari = !u.uygun ? 'kosul' : y.sikayet && gunFarki(y.sikayet, tarih) <= 14 ? 'sikayet' : hizliKayipVar(tarih, s) ? 'hizli' : null;
  return { acik: etkin, hafta, kalanGun: Math.max(0, gunFarki(tarih, y.bitis)), kontrol, bitti, uyari, sinirKcal: y.sinirKcal };
}
export const YOGUN_UYARI = {
  hizli: 'Son iki haftada kilon haftada vücut ağırlığının %1,5’inden hızlı düştü. Normal moda dönmeni öneririm; doktorunla bir kontrol iyi olur.',
  sikayet: 'Baş dönmesi ya da çok halsizlik, kalorinin fazla düştüğünü gösterebilir. Normal moda dönmeni öneririm; geçmezse doktoruna görün.',
  kosul: 'Yoğun modun koşulları artık tutmuyor; uygulama normal sınırlarla ilerler.',
  bitti: '12 hafta doldu. Normal moda dönebilir ya da yeniden onaylayabilirsin.',
};
const orucluMu = (a) => a.tur === 'oruc' || /oru[cç]|16:8|yeme penceresi/i.test(`${a.baslik} ${a.aciklama || ''}`);

// ---------- Plan yardımcıları ----------
export const planVar = (s = store.get()) => !!(s.plan && Array.isArray(s.plan.akis));
// tarihin akış adımları: gün kısıtı (gunler) ve güvenlik süzgeci (kayıt modu ve yeme bozukluğunda oruç adımı yok)
export function gunAdimlari(tarih = anahtar(), s = store.get()) {
  const pl = s.plan;
  if (!pl?.akis) return [];
  const g = haftaGunu(tarih);
  const gizle = guvenlikDurumu(pl, s).pencereGizli;
  return pl.akis.filter((a) => (!a.gunler?.length || a.gunler.includes(g)) && !(gizle && orucluMu(a)) && saatDk(a.saat) != null)
    .sort((a, b) => saatDk(a.saat) - saatDk(b.saat));
}
export const isaretli = (tarih, id, s = store.get()) => !!s.plan?.gunluk?.[tarih]?.[id];

// Şu anki adım: saati gelmiş son adım (bitişi ya da sonraki adımın saati gelmediyse). Bitmiş (işaretli) adım geçilir.
// Döner: { adim, sonraki, durum: 'simdi' | 'sirada' | 'bitti', index } ya da adım yoksa null.
export function simdikiAdim(tarih = anahtar(), saat = null, s = store.get()) {
  const l = gunAdimlari(tarih, s);
  if (!l.length) return null;
  const simdi = saat ?? (() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); })();
  const bitmemis = l.filter((a) => !isaretli(tarih, a.id, s));
  if (!bitmemis.length) return { adim: l.at(-1), sonraki: null, durum: 'bitti', index: l.length - 1 };
  // Saati geçmiş ama işaretlenmemiş adımlardan en yenisi "şimdi"; hiçbiri gelmediyse ilk bitmemiş "sırada"
  const gelen = bitmemis.filter((a) => saatDk(a.saat) <= simdi);
  const adim = gelen.at(-1) || bitmemis[0];
  const sonraki = bitmemis.find((a) => saatDk(a.saat) > saatDk(adim.saat)) || null;
  return { adim, sonraki, durum: gelen.length ? 'simdi' : 'sirada', index: l.indexOf(adim) };
}
export function gunlukIlerleme(tarih = anahtar(), s = store.get()) {
  const l = gunAdimlari(tarih, s);
  const biten = l.filter((a) => isaretli(tarih, a.id, s)).length;
  return { biten, toplam: l.length, oran: l.length ? biten / l.length : 0 };
}
export function adimIsaretle(tarih, id, deger = true) {
  store.guncelle((d) => {
    if (!d.plan) return;
    d.plan.gunluk ??= {};
    const g = (d.plan.gunluk[tarih] ??= {});
    if (deger) g[id] = true; else delete g[id];
    if (!Object.keys(g).length) delete d.plan.gunluk[tarih];
    // 60 günden eski işaretler atılır (küçük JSON)
    const sinir = gunEkle(anahtar(), -60);
    for (const t of Object.keys(d.plan.gunluk)) if (t < sinir) delete d.plan.gunluk[t];
  });
}

// Aşama: kilo trendine göre hangi aşamadasın. kiloTrend verilmezse son tartının trendi, o da yoksa profil kilosu.
// Döner: { index, asama, sonraki, oran (bu aşamanın içinde), toplamOran, kg } ya da null (aşama yok, kayıt modu)
export function asamaDurumu(kiloTrend = null, s = store.get()) {
  const l = (s.plan?.asamalar || []).filter((a) => a.hedefKg > 0).slice().sort((a, b) => b.hedefKg - a.hedefKg);
  if (l.length < 2 || kayitModu(s.profil)) return null;
  const tr = trend(s.tarti || []);
  const kg = kiloTrend ?? tr.at(-1)?.trend ?? s.profil?.kilo;
  if (!(kg > 0)) return null;
  const bas = l[0].hedefKg, son = l.at(-1).hedefKg;
  // Geçilen son aşama: hedefine ulaşılmış (kg ≤ hedefKg) en düşük aşama
  let i = 0;
  for (let j = 0; j < l.length; j++) if (kg <= l[j].hedefKg + 0.05) i = j;
  const asama = l[i], sonraki = l[i + 1] || null;
  const oran = sonraki ? Math.max(0, Math.min(1, (asama.hedefKg - kg) / (asama.hedefKg - sonraki.hedefKg))) : 1;
  const toplamOran = bas > son ? Math.max(0, Math.min(1, (bas - kg) / (bas - son))) : 0;
  return { index: i, asama, sonraki, oran, toplamOran, kg: Math.round(kg * 10) / 10, asamalar: l };
}
export function ogunSecenekleri(grup, s = store.get()) {
  return (s.plan?.ogunHavuzu?.[grup] || []).slice();
}
// Grubun uygulamadaki öğünü: akıştaki adımın saatine göre (05–11 kahvaltı, 11–16 öğle, 16–22 akşam), yoksa varsayılan
export function uygulamaOgunu(grup, s = store.get()) {
  if (grup === 'ara') return 'ara';
  const a = (s.plan?.akis || []).find((x) => x.tur === 'ogun' && x.ogunGrubu === grup);
  const dk = saatDk(a?.saat);
  if (dk != null) return dk < 11 * 60 ? 'kahvalti' : dk < 16 * 60 ? 'ogle' : 'aksam';
  return { ana1: 'kahvalti', ogle: 'ogle', ana2: 'aksam' }[grup] || 'ara';
}
// "Bunu yedim": seçenek, uygulamanın öğününe tek kalem olarak yazılır (makro plandan; mevcut kayıt yapısı)
export function secenekKalemi(secenek) {
  const m = secenek?.makro || {};
  const gram = (secenek?.malzemeler || []).reduce((t, x) => t + (x.gram || 0), 0);
  return { fid: null, planSecenek: secenek.id, ad: secenek.ad, g: gram || null, por: '1 porsiyon', mik: 1, k: Math.round(m.kcal || 0), p: m.p || 0, c: m.k || 0, f: m.y || 0, l: 0, s: 0 };
}
export function secenekYaz(secenek, grup, tarih = anahtar(), s = store.get()) {
  const ogun = uygulamaOgunu(grup, s);
  const id = uid();
  store.guncelle(() => { gun(tarih).ogun[ogun].push({ id, ...secenekKalemi(secenek), ...saatEk(tarih) }); });
  return { ogun, id };
}
export function kalemSil(tarih, ogun, id) {
  store.guncelle(() => { const g = gun(tarih); g.ogun[ogun] = g.ogun[ogun].filter((x) => x.id !== id); });
}

// Alışveriş: haftalık (pazartesi) sıfırlanır
export const haftaBasi = (tarih = anahtar()) => gunEkle(tarih, -((tarihten(tarih).getDay() + 6) % 7));
export function alisverisSifirla(tarih = anahtar()) {
  store.guncelle((d) => {
    if (!d.plan) return;
    for (const g of d.plan.alisveris || []) for (const o of g.ogeler) o.alindi = false;
    d.plan.alisverisHafta = haftaBasi(tarih);
  });
}
// Yeni haftaya girildiyse listeyi sıfırlar; sıfırladıysa true
export function alisverisHaftaKontrol(tarih = anahtar(), s = store.get()) {
  const pl = s.plan;
  if (!pl?.alisveris?.length) return false;
  const h = haftaBasi(tarih);
  if (!pl.alisverisHafta) { store.sessiz((d) => { d.plan.alisverisHafta = h; }); return false; }
  if (pl.alisverisHafta >= h) return false;
  alisverisSifirla(tarih);
  return true;
}
export function alisverisIsaretle(id, deger) {
  store.guncelle((d) => { for (const g of d.plan?.alisveris || []) for (const o of g.ogeler) if (o.id === id) o.alindi = !!deger; });
}

export function planKaydet(pl) {
  const k = kayitHali(pl);
  k.olusturma ||= anahtar();
  k.alisverisHafta = haftaBasi();
  store.guncelle((d) => { d.plan = k; });
  return k;
}
export function planSil() { store.guncelle((d) => { delete d.plan; }); }

// ---------- Profil ve ölçü önerisi (ayrı onayla) ----------
export function profilFarki(oneri, s = store.get()) {
  const p = s.profil;
  const l = [];
  const ad = { ad: 'Ad', cinsiyet: 'Cinsiyet', yas: 'Yaş', boy: 'Boy', kilo: 'Kilo', hedefKilo: 'Hedef kilo' };
  for (const k of Object.keys(ad)) {
    const v = oneri?.profil?.[k];
    if (v == null || v === '') continue;
    if (k === 'cinsiyet' && p.saglik?.hamile && v === 'e') continue;
    if (p[k] !== v) l.push({ alan: k, ad: ad[k], eski: p[k], yeni: v });
  }
  const olcu = Object.entries(oneri?.olcu || {});
  const giysi = Object.entries(oneri?.giysi || {});
  return { profil: l, olcu, giysi, bos: !l.length && !olcu.length && !giysi.length };
}
export function profilUygula(oneri, { olculer = true } = {}) {
  const tarih = oneri?.tarih && oneri.tarih <= anahtar() ? oneri.tarih : anahtar();
  store.guncelle((d) => {
    const pr = oneri?.profil || {};
    for (const k of ['ad', 'cinsiyet', 'yas', 'boy', 'hedefKilo']) if (pr[k] != null && pr[k] !== '') d.profil[k] = pr[k];
    if (pr.kilo) {
      const i = d.tarti.findIndex((x) => x.t === tarih);
      if (i >= 0) d.tarti[i].kg = pr.kilo; else d.tarti.push({ t: tarih, kg: pr.kilo });
      d.tarti.sort((a, b) => a.t.localeCompare(b.t));
      d.profil.kilo = d.tarti.at(-1).kg;
      d.profil.baslangicKilo ??= pr.kilo;
    }
    if (olculer && Object.keys(oneri?.olcu || {}).length) {
      let k = d.olcum.find((o) => o.t === tarih);
      if (!k) { k = { t: tarih }; d.olcum.push(k); d.olcum.sort((a, b) => a.t.localeCompare(b.t)); }
      Object.assign(k, oneri.olcu);
    }
    if (olculer) for (const [id, v] of Object.entries(oneri?.giysi || {})) {
      d.giysiOlcu ??= {};
      d.giysiOlcu[id] = [...(d.giysiOlcu[id] || []).filter((x) => x.t !== tarih), { t: tarih, deger: v }].sort((a, b) => (a.t < b.t ? -1 : 1));
    }
  });
}
// Tahlil değerlerinden uygulamanın kan tahliline (Sağlık > Kan tahlili; s.saglikVeri.tahlil) eşlenebilenler
const TAHLIL_ES = [[/hba1c|a1c/, 'hba1c'], [/aclik (glukoz|seker|kan sekeri)|glukoz|aclik seker/, 'aclikSeker'], [/(^|\W)ldl/, 'ldl'], [/(^|\W)hdl/, 'hdl'], [/trigliser/, 'trigliserit'], [/(^|\W)alt(\W|$)|sgpt/, 'alt']];
export function tahlilEsle(klinik = []) {
  const k = {};
  for (const x of klinik) {
    if (x.deger == null) continue;
    const ad = kucult(x.ad);
    const e = TAHLIL_ES.find(([re]) => re.test(ad));
    if (e && k[e[1]] == null) k[e[1]] = x.deger;
  }
  return k;
}
export function tahlilAktar(klinik, tarih = null) {
  const deg = tahlilEsle(klinik);
  if (!Object.keys(deg).length) return 0;
  const t = tarih || klinik.find((x) => x.tarih)?.tarih || anahtar();
  store.guncelle((d) => {
    d.saglikVeri ??= {};
    const l = (d.saglikVeri.tahlil ||= []);
    const i = l.findIndex((x) => x.t === t);
    if (i >= 0) Object.assign(l[i], deg); else l.push({ t, ...deg });
    l.sort((a, b) => a.t.localeCompare(b.t));
  });
  return Object.keys(deg).length;
}

// ---------- Plan oluşturma ----------
// Öğün havuzu uygulamanın kendi besin listesinden (js/foods.js). gram: tek porsiyon; grup bütçesine göre ölçeklenir.
// ucuz: bütçe dostu; dk: hazırlama süresi; disarida: dışarıda yerken.
const SABLON = {
  ana1: [
    { ad: 'Yumurta ve peynirli kahvaltı', k: [['haslanmis-yumurta', 100], ['beyaz-peynir-light', 40], ['domates', 100], ['salatalik', 100], ['tam-bugday-ekmek', 50], ['yesil-zeytin', 20]], ucuz: true, dk: 10 },
    { ad: 'Yulaflı yoğurt kasesi', k: [['suzme-yogurt-yagsiz', 200], ['yulaf-ezmesi', 40], ['elma', 150], ['ceviz', 10]], ucuz: true, dk: 5 },
    { ad: 'Sebzeli menemen ve lor', k: [['menemen', 250], ['lor-yagsiz', 60], ['tam-bugday-ekmek', 40]], ucuz: true, dk: 15 },
    { ad: 'Peynirli omlet ve salata', k: [['omlet-peynirli', 165], ['mevsim-salata-sossuz', 150], ['cavdar-ekmek', 40]], ucuz: true, dk: 10 },
    { ad: 'Hindi fümeli tost tabağı', k: [['hindi-fume', 60], ['kasar-light', 25], ['tam-bugday-ekmek', 60], ['domates', 100], ['salatalik', 100]], ucuz: false, dk: 5 },
    { ad: 'Lor peyniri ve yeşillik tabağı', k: [['lor-yagsiz', 120], ['haslanmis-yumurta', 50], ['domates', 100], ['cavdar-ekmek', 40], ['ceviz', 10]], ucuz: true, dk: 5 },
  ],
  ogle: [
    { ad: 'Izgara tavuklu salata ve ayran', k: [['tavuklu-salata', 350], ['tam-bugday-ekmek', 40], ['ayran', 200]], ucuz: false, dk: 15 },
    { ad: 'Mercimek çorbası, yoğurt ve salata', k: [['mercimek-corbasi', 300], ['yogurt-light', 150], ['mevsim-salata', 150], ['tam-bugday-ekmek', 40]], ucuz: true, dk: 30 },
    { ad: 'Nohut salatası ve yoğurt', k: [['nohut-salatasi', 250], ['yogurt-light', 150]], ucuz: true, dk: 10 },
    { ad: 'Ton balıklı salata', k: [['ton-balikli-salata', 300], ['tam-bugday-ekmek', 40]], ucuz: false, dk: 10 },
    { ad: 'Etli kuru fasulye, bulgur ve cacık', k: [['kuru-fasulye-etli', 250], ['bulgur-pilavi', 100], ['cacik', 150]], ucuz: true, dk: 45 },
    { ad: 'Dışarıda: tavuk şiş, çoban salata, ayran', k: [['tavuk-sis', 150], ['coban-salata', 150], ['ayran', 200]], ucuz: false, dk: 0, disarida: true },
  ],
  ana2: [
    { ad: 'Izgara tavuk, bulgur ve cacık', k: [['tavuk-gogsu-izgara', 150], ['bulgur-pilavi', 120], ['cacik', 150], ['mevsim-salata-sossuz', 150]], ucuz: true, dk: 30 },
    { ad: 'Fırın somon, sebze ve patates', k: [['somon-izgara', 150], ['firin-sebze', 200], ['patates-haslanmis', 120]], ucuz: false, dk: 35 },
    { ad: 'Yeşil mercimek yemeği ve yoğurt', k: [['yesil-mercimek-yemegi', 300], ['yogurt-light', 150], ['mevsim-salata-sossuz', 150]], ucuz: true, dk: 40 },
    { ad: 'Izgara köfte, piyaz ve ayran', k: [['izgara-kofte', 120], ['piyaz', 150], ['ayran', 200]], ucuz: false, dk: 30 },
    { ad: 'Fırında sebzeli tavuk ve yoğurt', k: [['firin-tavuk-sebzeli', 350], ['yogurt-light', 150]], ucuz: true, dk: 45 },
    { ad: 'Taze fasulye, haşlanmış tavuk ve yoğurt', k: [['zeytinyagli-taze-fasulye', 250], ['tavuk-gogsu-haslama', 100], ['yogurt-light', 150]], ucuz: true, dk: 35 },
    { ad: 'Izgara levrek ve roka salatası', k: [['levrek-izgara', 200], ['roka', 50], ['mevsim-salata', 150], ['tam-bugday-ekmek', 30]], ucuz: false, dk: 25 },
    { ad: 'Dışarıda: şiş, salata ve ayran', k: [['tavuk-sis', 200], ['coban-salata', 200], ['ayran', 200]], ucuz: false, dk: 0, disarida: true },
  ],
  ara: [
    { ad: 'Süzme yoğurt ve badem', k: [['suzme-yogurt-yagsiz', 150], ['badem', 15]], ucuz: true, dk: 2 },
    { ad: 'Elma ve ceviz', k: [['elma', 150], ['ceviz', 15]], ucuz: true, dk: 1 },
    { ad: 'Ayran ve leblebi', k: [['ayran', 200], ['leblebi', 30]], ucuz: true, dk: 1 },
    { ad: 'Lor peyniri ve salatalık', k: [['lor-yagsiz', 100], ['salatalik', 150]], ucuz: true, dk: 2 },
    { ad: 'Haşlanmış yumurta ve domates', k: [['haslanmis-yumurta', 100], ['domates', 150]], ucuz: true, dk: 10 },
    { ad: 'Kefir ve muz', k: [['kefir', 200], ['muz', 100]], ucuz: true, dk: 1 },
  ],
};
// Sevilmeyen sözcük → besin kimliği parçaları (ör. "balık" somonu da dışarıda bırakır)
const SEVME_ES = {
  balik: ['somon', 'levrek', 'cipura', 'ton-baligi', 'ton-balikli', 'hamsi', 'alabalik', 'uskumru', 'sardalya', 'palamut'],
  et: ['kofte', 'kiyma', 'biftek', 'kusbasi', 'kuzu', 'dana', 'kuru-fasulye-etli'],
  tavuk: ['tavuk'], hindi: ['hindi'], yumurta: ['yumurta', 'omlet', 'menemen'],
  sut: ['yogurt', 'peynir', 'lor', 'ayran', 'kefir', 'cacik', 'kasar', 'sut'], yogurt: ['yogurt', 'cacik', 'ayran'], peynir: ['peynir', 'lor', 'kasar'],
  baklagil: ['mercimek', 'nohut', 'fasulye', 'piyaz', 'leblebi'], kuruyemis: ['badem', 'ceviz', 'findik', 'leblebi'],
  gluten: ['ekmek', 'bulgur', 'yulaf'], ekmek: ['ekmek'],
};
const FOOD = new Map(FOODS.map((f) => [f.id, f]));
function sevmiyorMu(sablon, sevmedikleri) {
  if (!sevmedikleri?.length) return false;
  const metin = kucult(`${sablon.ad} ${sablon.k.map(([id]) => `${id} ${FOOD.get(id)?.ad || ''}`).join(' ')}`);
  return sevmedikleri.some((x) => {
    const t = kucult(String(x?.ad ?? x).replace(/^g:/, '')).replace(/[^a-z ]/g, '').trim();
    if (t.length < 2) return false;
    const es = SEVME_ES[t] || SEVME_ES[t.replace(/(lar|ler|i|u|a|e)$/, '')];
    if (es) return sablon.k.some(([id]) => es.some((e) => id.includes(e)));
    const kok = t.length > 5 ? t.slice(0, 5) : t;
    return new RegExp(`(^|[^a-z])${kok}`).test(metin);
  });
}
function secenekUret(grup, sablon, butce, i) {
  const ham = sablon.k.map(([id, g]) => ({ f: FOOD.get(id), g })).filter((x) => x.f);
  const top = ham.reduce((t, x) => t + (x.f.k * x.g) / 100, 0) || 1;
  const kat = butce ? Math.max(0.6, Math.min(1.6, butce / top)) : 1;
  const malzemeler = ham.map(({ f, g }) => {
    const gr = Math.max(5, Math.round((g * kat) / 5) * 5);
    return { metin: `${gr} ${f.kat === 'İçecekler' ? 'ml' : 'g'} ${f.ad.replace(/\s*\(.*?\)/g, '').toLocaleLowerCase('tr')}`, gram: gr, fid: f.id };
  });
  const d = malzemeler.reduce((t, m) => { const v = besinDeger(FOOD.get(m.fid), m.gram); return { kcal: t.kcal + v.k, p: t.p + v.p, k: t.k + v.c, y: t.y + v.f }; }, { kcal: 0, p: 0, k: 0, y: 0 });
  return { id: `${grup}-${i + 1}`, ad: sablon.ad, malzemeler, makro: { kcal: Math.round(d.kcal), p: Math.round(d.p), k: Math.round(d.k), y: Math.round(d.y) }, ...(sablon.disarida ? { disarida: true } : {}), dk: sablon.dk };
}

// Haftalık alışveriş listesi öğün havuzundan: her besin, grubunda seçenek başına düşen haftalık miktarla (7 gün)
const ALIS_GRUP = [['Protein kaynakları', ['Et, Tavuk & Balık']], ['Süt ürünleri ve yumurta', ['Süt Ürünleri', 'Kahvaltılık']], ['Tahıl ve baklagil', ['Ekmek & Tahıl', 'Baklagil']], ['Sebze ve meyve', ['Sebze', 'Meyve']], ['Kuruyemiş ve yağ', ['Kuruyemiş & Atıştırmalık', 'Yağ, Sos & Ek']], ['Hazır yemekler için', ['Ev Yemekleri', 'Çorbalar', 'İçecekler', 'Fast Food & Dışarıda']]];
export function alisverisTuret(havuz) {
  const miktar = new Map();
  for (const g of GRUPLAR) {
    const l = (havuz?.[g] || []).filter((x) => !x.disarida);
    for (const s of l) for (const m of s.malzemeler || []) {
      if (!m.fid || !FOOD.has(m.fid)) continue;
      miktar.set(m.fid, (miktar.get(m.fid) || 0) + ((m.gram || 0) * 7) / l.length);
    }
  }
  const gruplar = [];
  for (const [ad, katlar] of ALIS_GRUP) {
    const ogeler = [...miktar].filter(([id]) => katlar.includes(FOOD.get(id).kat)).sort((a, b) => b[1] - a[1]).map(([id, g]) => {
      const f = FOOD.get(id);
      const gr = Math.max(50, Math.round(g / 50) * 50);
      const ml = f.kat === 'İçecekler' || /ayran|kefir|süt/i.test(f.ad);
      const yazi = gr >= 1000 ? `${String(Math.round(gr / 100) / 10).replace('.', ',')} ${ml ? 'L' : 'kg'}` : `${gr} ${ml ? 'ml' : 'g'}`;
      return { id: `l-${id}`, metin: `${f.ad.replace(/\s*\(.*?\)/g, '')}, yaklaşık ${yazi}`, alindi: false };
    });
    if (ogeler.length) gruplar.push({ grup: ad, ogeler });
  }
  return gruplar;
}

// Asistanın rutin görüşmesi (s.mebra.rutin.cevaplar, 'kiloa:planOlustur' detail.cevaplar) gerçek biçimini planOlustur'un
// beklediği biçime çevirir. Eski biçim (kalkis, ogunSayisi, pencere '16:8', hareket {...} ...) olduğu gibi geçer; ikisi
// karışık da olabilir. Geçilen sorular hiç yer almaz. İki kez çevirmek sonucu değiştirmez.
//   kalkis/yatis "07:00"; is gunduz|vardiya|ev|esnek; ogunSayi 2|2+1|3|3+1 (2+1 = 2 ana + 1 ara); aclik sabah|ogle|
//   aksamustu|gece; kahvalti her|bazen|atla; pencere 16-8|12-12|yok|uygunDegil; mutfak ben-vakit|ben-az|baskasi|hazir;
//   disarida nadiren|1-2|3+|hergun; kacin []; butce rahat|orta|dikkatli; hareketGun hic|1-2|3-4|5+; hareketTur yuruyus|
//   ev|salon|kardiyo; hareketSaat sabah|ogle|aksam|esnek; su az|orta|cok|bilmiyor; kafein 1-2|3-4|5+|icmem; uykuKalite
//   iyi|orta|dinlendirmiyor; takviye yok|var|bilmiyor; tartiGun pzt|car|cum|paz; türetilen: salon, mezuraGun,
//   mezuraHaftada, uykuSure, hareketDuzey, guvenlik { kayitModu, sekerIlaci, pencereOnerilmez }, notlar.
export const TAKVIYE_YERI = 'Doktorunun önerdiği takviye';
export function rutinCevaplariniCevir(c = {}) {
  if (!c || typeof c !== 'object') return {};
  const o = { ...c };
  const sil = (...k) => k.forEach((x) => delete o[x]);
  // İş düzeni
  if (typeof c.is === 'string') {
    if (c.is === 'gunduz') o.isSaatleri = { bas: '09:00', bit: '18:00', gunler: ['pzt', 'sal', 'car', 'per', 'cum'], vardiya: false };
    else if (c.is === 'vardiya') o.isSaatleri = { vardiya: true };
    sil('is');
  }
  // Öğün sayısı: "2+1" iki ana öğün ve bir ara öğün
  if (c.ogunSayi != null) {
    const m = /^(\d)(\+1)?$/.exec(String(c.ogunSayi).trim());
    if (m) { o.ogunSayisi = +m[1] + (m[2] ? 1 : 0); o.araOgun = !!m[2]; }
    sil('ogunSayi');
  }
  if (typeof c.kahvalti === 'string') o.kahvalti = c.kahvalti !== 'atla';
  if (typeof c.pencere === 'string') o.pencere = /^16[-:]8$/.test(c.pencere) ? '16:8' : 'yok';
  // Mutfak
  if (typeof c.mutfak === 'string') {
    const M = { 'ben-vakit': ['ben', 45], 'ben-az': ['ben', 15], baskasi: ['baskasi', null], hazir: ['karisik', 10] }[c.mutfak];
    if (M) { o.pisiren = M[0]; o.mutfakDk = M[1]; }
    sil('mutfak');
  }
  if (typeof c.disarida === 'string') {
    o.disaridaSiklik = { nadiren: 'hic', '1-2': 'haftada1-2', '3+': 'cogu-gun', hergun: 'cogu-gun' }[c.disarida] || null;
    sil('disarida');
  }
  if (Array.isArray(c.kacin)) { o.sevmedikleri = [...new Set([...(Array.isArray(c.sevmedikleri) ? c.sevmedikleri : []), ...c.kacin])]; sil('kacin'); }
  if (c.butce === 'dikkatli') o.butce = 'dusuk';
  // Hareket
  if (c.hareketGun != null || c.hareketTur != null || c.hareketSaat != null || typeof c.salon === 'boolean') {
    const h = { ...(c.hareket && typeof c.hareket === 'object' ? c.hareket : {}) };
    if (c.hareketGun != null) h.gunSayisi = { hic: 0, '1-2': 2, '3-4': 3, '5+': 5 }[c.hareketGun] ?? h.gunSayisi;
    if (c.hareketTur != null) h.turler = { yuruyus: ['yuruyus'], ev: ['evde'], salon: ['agirlik'], kardiyo: ['bisiklet'] }[c.hareketTur] || h.turler || [];
    if (c.hareketTur === 'salon' || c.salon === true) h.salon = true;
    if (c.hareketSaat != null) {
      const k = typeof c.kalkis === 'string' && saatDk(c.kalkis) != null ? c.kalkis : '07:00';
      h.saat = { sabah: saatEkle(k, 45), ogle: '12:30', aksam: '18:30' }[c.hareketSaat] || h.saat || null;
    }
    o.hareket = h;
    sil('hareketGun', 'hareketTur', 'hareketSaat', 'salon', 'hareketDuzey');
  }
  if (typeof c.su === 'string') { o.suBardak = { az: 4, orta: 7, cok: 10 }[c.su] ?? null; sil('su'); }
  if (typeof c.kafein === 'string') o.kafein = { icmem: 'yok', yok: 'yok', '1-2': '1-2', '3-4': '3+', '5+': '3+', '3+': '3+' }[c.kafein] || null;
  if (typeof c.uykuKalite === 'string') { o.uyku = { iyi: 'iyi', orta: 'orta', dinlendirmiyor: 'kotu' }[c.uykuKalite] || null; sil('uykuKalite', 'uykuSure'); }
  // Takviye: "var" ise plana boş bir hatırlatma yeri ("doktorunun önerdiği takviyeyi ekle")
  if (typeof c.takviye === 'string') {
    if (c.takviye === 'var' && !(Array.isArray(c.takviyeler) && c.takviyeler.length)) o.takviyeler = [{ ad: TAKVIYE_YERI, saat: null, yer: true }];
    sil('takviye');
  }
  // Güvenlik: kayıt modu, şeker ilacı ya da "önerilmez" işaretinde ve "uygunDegil" cevabında yeme penceresi yok
  const g = c.guvenlik || {};
  if (g.pencereOnerilmez || g.kayitModu || g.sekerIlaci || c.pencere === 'uygunDegil') o.pencere = 'yok';
  sil('guvenlik');
  return o;
}

// Rutin görüşmesi cevaplarını güvenle okur (hepsi isteğe bağlı)
export function cevapNormalize(c = {}) {
  const s = (x) => (saatDk(typeof x === 'string' ? x.trim().replace('.', ':').replace(/^(\d):/, '0$1:') : '') != null ? x.trim().replace('.', ':').replace(/^(\d):/, '0$1:') : null);
  const n = (x, a, b) => (Number.isFinite(+x) && +x >= a && +x <= b ? +x : null);
  const h = c.hareket || {};
  const is = c.isSaatleri || {};
  return {
    kalkis: s(c.kalkis), yatis: s(c.yatis),
    isSaatleri: is.bas || is.bit || is.vardiya ? { bas: s(is.bas), bit: s(is.bit), gunler: (is.gunler || []).map(gunAnahtari).filter(Boolean), vardiya: !!is.vardiya } : null,
    ogunSayisi: [2, 3, 4].includes(+c.ogunSayisi) ? +c.ogunSayisi : null,
    ogunSaatleri: Array.isArray(c.ogunSaatleri) ? c.ogunSaatleri.map(s).filter(Boolean).sort((a, b) => saatDk(a) - saatDk(b)) : [],
    kahvalti: typeof c.kahvalti === 'boolean' ? c.kahvalti : null,
    araOgun: c.araOgun === true,
    aclik: ['sabah', 'ogle', 'aksamustu', 'gece'].includes(c.aclik) ? c.aclik : null,
    pencere: c.pencere === '16:8' ? '16:8' : 'yok',
    pisiren: ['ben', 'baskasi', 'karisik'].includes(c.pisiren) ? c.pisiren : null,
    mutfakDk: n(c.mutfakDk, 0, 240),
    disaridaSiklik: ['hic', 'haftada1-2', 'cogu-gun'].includes(c.disaridaSiklik) ? c.disaridaSiklik : null,
    sevmedikleri: Array.isArray(c.sevmedikleri) ? c.sevmedikleri.filter(Boolean) : [],
    butce: ['dusuk', 'orta', 'rahat'].includes(c.butce) ? c.butce : null,
    hareket: { gunSayisi: n(h.gunSayisi, 0, 7), saat: s(h.saat), turler: Array.isArray(h.turler) ? h.turler : [], salon: !!h.salon },
    suBardak: n(c.suBardak, 0, 30),
    kafein: ['yok', '1-2', '3+'].includes(c.kafein) ? c.kafein : null,
    uyku: ['iyi', 'orta', 'kotu'].includes(c.uyku) ? c.uyku : null,
    takviyeler: Array.isArray(c.takviyeler) ? c.takviyeler.filter((x) => x?.ad).map((x) => ({ ad: kisalt(String(x.ad), 60), saat: s(x.saat), yer: !!x.yer })) : [],
    notlar: Array.isArray(c.notlar) ? c.notlar.filter((x) => typeof x === 'string' && x.trim()).map((x) => kisalt(yumusat(x.trim()), 200)).slice(0, 10) : [],
    tartiGun: gunAnahtari(c.tartiGun || ''), mezuraGun: gunAnahtari(c.mezuraGun || ''),
    yemeBozuklugu: !!c.yemeBozuklugu,
  };
}
const HAREKET_GUNLERI = { 1: ['car'], 2: ['sal', 'per'], 3: ['pzt', 'car', 'cum'], 4: ['pzt', 'sal', 'per', 'cmt'], 5: ['pzt', 'sal', 'car', 'per', 'cmt'], 6: ['pzt', 'sal', 'car', 'per', 'cum', 'cmt'], 7: [...GUNLER] };

// Profilden (ve isteğe bağlı rutin cevaplarından) yeni başlayana uygun, sade bir plan. Kayıt modunda kalori açığı,
// oruç, aşama ve mezura yok; riskli sağlık durumunda hareket "doktorunla belirlediğin".
export function planOlustur(profil = store.get().profil, cevaplar = {}) {
  const c = cevapNormalize(rutinCevaplariniCevir(cevaplar || {}));
  const p = profil;
  const s = store.get();
  const kayit = kayitModu(p);
  const risk = planRiski(p);
  const bozukluk = c.yemeBozuklugu || yemeBozuklugu({ ...s, profil: p });
  const yasli = (p.yas || 0) >= 65;
  const pencere = c.pencere === '16:8' && !kayit && !bozukluk && !p.saglik?.insulin && !p.saglik?.diyabet && !yasli;
  const pl = kaloriPlani(p);
  const yeni = bosPlan('olusturulan');
  yeni.ad = 'Sana özel plan';
  const K = c.kalkis || '07:00';
  let Y = c.yatis || '23:00';
  if (((saatDk(Y) - saatDk(K) + 1440) % 1440) < 12 * 60) Y = saatEkle(K, 16 * 60); // uyanık kalma en az 12 saat
  const uyanikDk = (saatDk(Y) - saatDk(K) + 1440) % 1440;
  const rel = (x) => (saatDk(x) - saatDk(K) + 1440) % 1440; // kalkıştan sonraki dakika (gece yarısını aşan yatış için)
  const kalkistan = (dk) => saatEkle(K, dk);

  // Öğün saatleri
  let ogunSayisi = c.ogunSayisi || (c.ogunSaatleri.length >= 2 ? Math.min(4, c.ogunSaatleri.length) : 3);
  if (pencere && ogunSayisi > 3) ogunSayisi = 3;
  const kahvaltiVar = c.kahvalti ?? !pencere;
  let saatlerL;
  if (c.ogunSaatleri.length >= 2) saatlerL = c.ogunSaatleri.slice(0, 4);
  else if (pencere) {
    const bas = dkSaat(Math.max(saatDk(K) + 180, 10 * 60));
    const bit = saatEkle(bas, 8 * 60);
    saatlerL = ogunSayisi >= 3 ? [bas, saatEkle(bas, 4 * 60), saatEkle(bit, -60)] : [bas, saatEkle(bit, -60)];
    yeni.hedefler.pencere = { bas, bit };
  } else {
    const aksam = dkSaat(Math.min(saatDk(K) + uyanikDk - 180, 19 * 60 + 30));
    const ilk = kahvaltiVar ? kalkistan(60) : dkSaat(Math.max(saatDk(K) + 240, 12 * 60));
    if (ogunSayisi === 2) saatlerL = [kahvaltiVar ? kalkistan(60) : ilk, aksam];
    else if (ogunSayisi === 4) saatlerL = [ilk, '13:00', '16:30', aksam];
    else saatlerL = kahvaltiVar && !c.araOgun ? [ilk, '13:00', aksam] : [ilk, '16:00', aksam];
  }
  saatlerL = saatlerL.sort((a, b) => rel(a) - rel(b));
  const n = saatlerL.length;
  const gruplar = n === 2 ? ['ana1', 'ana2'] : n === 3 ? (kahvaltiVar && !pencere && !c.araOgun ? ['ana1', 'ogle', 'ana2'] : ['ana1', 'ara', 'ana2']) : ['ana1', 'ogle', 'ara', 'ana2'];
  const OGUN_BASLIK = { ana1: kahvaltiVar && rel(saatlerL[0]) <= 180 ? 'Kahvaltı' : 'İlk öğün', ogle: 'Öğle yemeği', ara: 'Ara öğün', ana2: 'Akşam yemeği' };

  // Öğün bütçeleri: uygulamanın öğün dağılımı (kahvaltı 25, öğle 30, akşam 30, ara 15) var olan gruplara oranlanır
  const AGIRLIK = { ana1: OGUN_DAGILIM.kahvalti, ogle: OGUN_DAGILIM.ogle, ana2: OGUN_DAGILIM.aksam, ara: OGUN_DAGILIM.ara };
  const agirlikTop = gruplar.reduce((t, g) => t + AGIRLIK[g], 0);
  const butce = Object.fromEntries(gruplar.map((g) => [g, Math.round((pl.hedef * AGIRLIK[g]) / agirlikTop)]));

  // Öğün havuzu: sevilmeyenler çıkar; bütçe ve mutfak süresi seçimi daraltır (en az 3 seçenek kalır)
  for (const g of gruplar) {
    let l = SABLON[g].filter((x) => !sevmiyorMu(x, c.sevmedikleri));
    if (c.disaridaSiklik === 'hic') l = l.filter((x) => !x.disarida);
    const daralt = (f) => { const d = l.filter(f); if (d.length >= 3) l = d; };
    if (c.butce === 'dusuk') daralt((x) => x.ucuz || x.disarida);
    if (c.mutfakDk != null && c.pisiren !== 'baskasi') daralt((x) => x.dk <= Math.max(10, c.mutfakDk));
    if (c.disaridaSiklik === 'cogu-gun') l.sort((a, b) => (b.disarida ? 1 : 0) - (a.disarida ? 1 : 0));
    yeni.ogunHavuzu[g] = l.map((x, i) => secenekUret(g, x, butce[g], i));
    yeni.ogunHedefleri[g] = { kcal: [Math.round(butce[g] * 0.9 / 10) * 10, Math.round(butce[g] * 1.1 / 10) * 10], p: null };
  }

  yeni.alisveris = alisverisTuret(yeni.ogunHavuzu);

  // Hedefler (calc.js plan(); güvenlik sınırları orada uygulanmış)
  const aralik2 = (a, b) => [Math.round(a), Math.round(b)];
  yeni.hedefler.kcal = aralik2(pl.hedef, pl.hedef + 100);
  yeni.hedefler.protein = aralik2(pl.protein, pl.protein + 15);
  yeni.hedefler.yag = aralik2(Math.max(30, pl.yag - 5), pl.yag + 5);
  yeni.hedefler.karb = aralik2(pl.karb, pl.karb + 20);
  yeni.hedefler.lif = aralik2(Math.max(25, pl.lif), Math.max(30, pl.lif + 5));
  const suL = Math.round(suHedefi(p) / 100) / 10;
  yeni.hedefler.suL = [suL, Math.round((suL + 0.5) * 10) / 10];

  // Hareket günleri
  const hg = c.hareket.gunSayisi ?? 3;
  const hGunler = hg ? HAREKET_GUNLERI[Math.min(7, hg)] : [];
  const turler = c.hareket.turler.map((x) => kucult(x));
  const kuvvetVar = c.hareket.salon || turler.includes('agirlik') || turler.includes('evde');
  const kardiyo = turler.includes('bisiklet') ? 'Bisiklet' : turler.includes('yuzme') ? 'Yüzme' : 'Tempolu yürüyüş';
  const isBit = c.isSaatleri?.bit && !c.isSaatleri.vardiya ? c.isSaatleri.bit : null;
  let hSaat = c.hareket.saat || (isBit && rel(saatEkle(isBit, 45)) < uyanikDk - 180 ? saatEkle(isBit, 45) : '18:00');
  // Hareket öğünle çakışmasın (öğünden en az 60 dk uzak)
  for (let i = 0; i < 4 && saatlerL.some((x) => Math.abs(rel(x) - rel(hSaat)) < 60); i++) hSaat = saatEkle(hSaat, -90);
  for (const [i, g] of GUNLER.entries()) {
    if (!hGunler.includes(g)) { yeni.antrenman[g] = { baslik: 'Dinlenme ve hafif yürüyüş', tur: 'dinlenme', dakika: 15, saat: null }; continue; }
    const kuvvetGunu = kuvvetVar && hGunler.indexOf(g) % 2 === 0;
    if (risk || kayit) yeni.antrenman[g] = { baslik: 'Doktorunla belirlediğin hareket', tur: kuvvetGunu ? 'kuvvet' : 'yuruyus', dakika: null, saat: hSaat, doktor: true };
    else if (kuvvetGunu) yeni.antrenman[g] = { baslik: c.hareket.salon ? 'Salonda tüm vücut kuvvet' : 'Evde kuvvet hareketleri', tur: 'kuvvet', dakika: 25, saat: hSaat };
    else yeni.antrenman[g] = { baslik: kardiyo, tur: 'yuruyus', dakika: i < 3 ? 25 : 30, saat: hSaat };
  }

  // Akış
  const ekle = (saat, baslik, tur, aciklama, ek = {}) => yeni.akis.push({ id: `o${saat.replace(':', '')}-${slug(baslik, 10)}`, saat, baslik, tur, aciklama, ...ek });
  ekle(K, 'Uyanış ve su', 'su', 'Güne bir bardak suyla başla.');
  const tartiG = c.tartiGun || 'pzt';
  ekle(kalkistan(10), 'Haftalık tartı', 'diger', 'Tuvaletten sonra, bir şey yiyip içmeden tartıl.', { gunler: [tartiG] });
  saatlerL.forEach((saat, i) => {
    const g = gruplar[i];
    const acik = g === 'ara' ? 'Havuzdan küçük bir ara öğün seç.' : 'Havuzdan bir seçenek seç; tabağın yarısı sebze olsun.';
    ekle(saat, OGUN_BASLIK[g], 'ogun', acik, { ogunGrubu: g });
  });
  const ilkOgun = saatlerL[0], sonOgun = saatlerL.at(-1);
  // Su molaları: öğünler arasına
  for (let i = 0; i < saatlerL.length - 1; i++) { const orta = dkSaat((saatDk(saatlerL[i]) + ((rel(saatlerL[i + 1]) - rel(saatlerL[i])) / 2)) ); if (rel(saatlerL[i + 1]) - rel(saatlerL[i]) >= 150) ekle(dkSaat(Math.round(saatDk(orta) / 15) * 15), 'Su molası', 'su', 'Bir iki bardak su iç; şişeni yanında tut.'); }
  if (c.kafein === '3+') ekle('14:30', 'Son kahve', 'icecek', 'Bundan sonra kafeinsiz içecek seç; uykun rahatlar.');
  else if (c.kafein === '1-2') ekle(kalkistan(90), 'Kahve ya da çay', 'icecek', 'Şekersiz iç; yanına bir bardak su.');
  if (hGunler.length) ekle(hSaat, 'Hareket zamanı', 'hareket', 'Günün hareketi aşağıda; yavaş başla, konuşabileceğin tempoda kal.', { gunler: hGunler, antrenman: true });
  ekle(saatEkle(sonOgun, 30), 'Yemek sonrası kısa yürüyüş', 'hareket', '10 dakika yavaş yürü; sindirime ve uykuya iyi gelir.');
  if (pencere) ekle(saatEkle(sonOgun, 45), 'Mutfak kapanışı', 'oruc', `Yarın ${ilkOgun}'e kadar yalnız su, maden suyu ve şekersiz bitki çayı.`);
  else ekle(dkSaat(Math.max(saatDk(sonOgun) + 60, saatDk(Y) - 150)), 'Mutfağı kapat', 'diger', 'Yatmadan iki üç saat önce yemeyi bitir; acıkırsan su ya da bitki çayı.');
  ekle(saatEkle(Y, -45), 'Ekranı kapat', 'uyku', 'Telefonu bırak, ışığı kıs; odayı serinlet.');
  ekle(Y, 'Uyku', 'uyku', `${Math.round(Math.min(9, Math.max(7, uyanikDk ? (1440 - uyanikDk) / 60 : 8)))} saat uyku kilo vermeyi kolaylaştırır.`);
  // Takviyeler (yalnız kullanıcının söyledikleri)
  c.takviyeler.forEach((t, i) => {
    const saat = t.saat || ilkOgun;
    const not = t.yer ? 'Doktorunun önerdiği takviyeyi ve saatini buraya ekle.' : 'Doktorunla konuştuğun gibi.';
    yeni.takviyeler.push({ id: `t-${i + 1}-${slug(t.ad, 10)}`, ad: t.ad, doz: '', saatler: [saat], zaman: '', not, ...(t.yer ? { yer: true } : {}) });
    ekle(saat, t.ad, 'takviye', t.yer ? 'Doktorunun önerdiği takviyeyi ekle; dozunu ve saatini doktorunla konuştuğun gibi.' : 'Doktorunla konuştuğun gibi al.');
  });
  // Benzersiz kimlik ve sıra
  const idler = new Set();
  for (const a of yeni.akis) { let id = a.id, k = 2; while (idler.has(id)) id = `${a.id}-${k++}`; a.id = id; idler.add(id); }
  yeni.akis.sort((a, b) => rel(a.saat) - rel(b.saat));

  // Kurallar
  yeni.kurallar = [
    'Tabak: yarısı sebze, çeyreği protein, çeyreği tahıl ya da baklagil.',
    'Her öğünde bir avuç protein: yumurta, yoğurt, tavuk, balık, baklagil.',
    'Yavaş ye: bir öğün en az 15 dakika sürsün.',
    'Yediğini yaz; tahmin bile işe yarar.',
    'Tartıya haftada bir bak; tek tartı bir şey söylemez.',
  ];
  if (c.aclik === 'gece' || c.aclik === 'aksamustu') yeni.kurallar.push('Akşamüstü ve gece acıkmasın diye öğle ve akşam yemeğinde protein ve lifi artır; acıkırsan yoğurt ya da süt.');
  if (c.notlar.length) yeni.notlar = c.notlar;
  if (c.uyku === 'kotu') yeni.kurallar.push('Uyku için kafeini öğleden sonra bırak, yatmadan önce ekranı kapat.');
  if (c.suBardak != null && c.suBardak < 6) yeni.kurallar.push('Suyu yavaş yavaş artır: her gün bir bardak fazla.');
  if (c.disaridaSiklik === 'cogu-gun') yeni.kurallar.push('Dışarıda: ızgara ve salata seç, ekmeği bir dilimle sınırla.');
  yeni.uzakDur = ['Şekerli içecekler ve meyve suyu', 'Paketli atıştırmalıklar', 'Gece geç saatte atıştırma', 'Kızartmalar'];
  if (kayit) yeni.uzakDur = ['Şekerli içecekler', 'Paketli atıştırmalıklar'];

  // Aşamalar (kilo verme modunda; kayıt modunda ve bakımda yok)
  const kalan = (p.kilo || 0) - (p.hedefKilo || p.kilo || 0);
  if (!kayit && kalan > 2) {
    // Haftalar tahmini varış tarihiyle aynı hesaptan (calc.hallYolu): kilo verdikçe hız yavaşlar, düz bölme fazla erken gösterirdi
    const yol = hallYolu(p, p.kilo, 1, { gun: 1825 });
    const haftasi = (kg) => { const x = yol.yol.find((q) => q.kg <= kg + 0.05); return x ? x.g / 7 : yol.varis != null ? yol.varis / 7 : null; };
    const adim = Math.min(4, Math.max(2, Math.round(kalan / 6)));
    const kgler = Array.from({ length: adim }, (_, i) => Math.round((p.kilo - (kalan * (i + 1)) / adim) * 10) / 10);
    const adlar = ['İlk alışkanlıklar', 'Düzen oturuyor', 'Hız kazanıyor', 'Son düzlük'];
    const eylemler = ['Her gün yaz, haftada bir tartıl.', 'Ölçülerini yeniden al.', 'Kalori ihtiyacın yeniden hesaplanır.', 'Korumaya geçişi planla.'];
    yeni.asamalar = [{ ad: 'Başlangıç', hedefKg: p.kilo, hafta: [0, 0], eylem: 'Ölçülerini al, planı başlat.' }];
    kgler.forEach((kg, i) => { const h = haftasi(kg); yeni.asamalar.push({ ad: i === adim - 1 ? 'Hedef' : adlar[i], hedefKg: kg, hafta: h == null ? null : [Math.max(1, Math.round(h * 0.9)), Math.max(1, Math.round(h * 1.15))], eylem: i === adim - 1 ? eylemler[3] : eylemler[i] }); });
  }

  // Takip
  yeni.takip = {
    tartiGun: GUN_UZUN[tartiG], tartiSaat: kalkistan(10),
    mezuraHaftada: kayit ? null : 2, mezuraGun: kayit ? null : GUN_UZUN[c.mezuraGun || tartiG],
    mezuraBolgeler: kayit ? [] : ['boyun', 'bel', 'karin', 'kalca'],
    sapma: 'Plan dışı bir öğün olursa ertesi gün aç kalma; bir sonraki öğünü sebze ve proteinle kur, 15 dakika fazladan yürü.',
  };
  if (kayit) { yeni.hedefler.pencere = null; yeni.akis = yeni.akis.filter((a) => !orucluMu(a)); }
  return yeni;
}

// ---------- Hatırlatmalar (js/bildirim.js; APK'da yerel bildirim, web'de yok) ----------
// s.plan.hatirlatma { akisId: true }. Gün başına en çok 10 (kimlik 900 + gün * 10 + sıra).
export function planHatirlatmalari(simdi = new Date(), gunSayisi = 7, s = store.get()) {
  const pl = s.plan;
  const acik = pl?.hatirlatma || {};
  if (!pl || !Object.values(acik).some(Boolean)) return [];
  const bugun = anahtar(simdi);
  const l = [];
  for (let i = 0; i < Math.min(gunSayisi, 7); i++) {
    const a = gunEkle(bugun, i);
    const adimlar = gunAdimlari(a, s).filter((x) => acik[x.id]).slice(0, 10);
    adimlar.forEach((x, slot) => {
      const d = tarihten(a);
      const dk = saatDk(x.saat);
      d.setHours(Math.floor(dk / 60), dk % 60, 0, 0);
      if (d <= simdi || isaretli(a, x.id, s)) return;
      l.push({ id: 900 + i * 10 + slot, baslik: kisalt(x.baslik, 40), metin: kisalt(x.tur === 'takviye' ? 'Doktorunla konuştuğun gibi.' : x.aciklama || 'Planındaki sıradaki adım.', 90), zaman: d, rota: 'bugun?plan=1' });
    });
  }
  return l;
}
export function hatirlatmaAyarla(id, deger) {
  store.guncelle((d) => { if (!d.plan) return; d.plan.hatirlatma ??= {}; if (deger) d.plan.hatirlatma[id] = true; else delete d.plan.hatirlatma[id]; });
}

// ---------- Bugün kartı (kısa: en çok 6 kelime) ----------
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (h) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[h]);
// Parantez içi atılır ("Mutfak Kapanışı (Oruç Başlangıcı)" yerine "Mutfak Kapanışı"); en çok 4 kelime
export const sadeBaslik = (b) => bosluk(String(b || '').replace(/\s*\([^)]*\)/g, '')) || bosluk(b);
const kisaBaslik = (b) => { const w = sadeBaslik(b).split(' '); return w.length <= 4 ? w.join(' ') : w.slice(0, 4).join(' ') + '…'; };
export const BUGUN_KARTI_KELIME = 6;
export function planBugunKarti(tarih = anahtar(), s = store.get()) {
  if (!planVar(s) || tarih !== anahtar()) return '';
  const sa = simdikiAdim(tarih, null, s);
  if (!sa) return '';
  const il = gunlukIlerleme(tarih, s);
  const c = 2 * Math.PI * 17, o = il.oran;
  const ust = sa.durum === 'bitti' ? 'Planım tamam' : sa.durum === 'simdi' ? 'Planım, şimdi' : 'Planım, sırada';
  const baslik = sa.durum === 'bitti' ? 'Bugün bitti' : kisaBaslik(sa.adim.baslik);
  const etiket = `${ust}: ${sa.adim.baslik}, ${sa.adim.saat}. ${il.biten}/${il.toplam} adım tamam. Planımı aç`;
  return `<section class="kart pl-bugun" data-planim-bugun aria-label="Planım">
    <button class="pl-bugun-ac" data-planim-ac aria-label="${esc(etiket)}">
      <svg class="pl-bugun-halka" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="17" class="pl-hk-iz"/><circle cx="22" cy="22" r="17" class="pl-hk-dolu" stroke-dasharray="${(c * o).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 22 22)"/></svg>
      <span class="pl-bugun-metin"><small>${ust}</small><b>${esc(baslik)}</b></span>
    </button>
    ${sa.durum === 'bitti' ? '' : `<button class="pl-bugun-tik" data-planim-tik="${esc(sa.adim.id)}" aria-label="${esc(sa.adim.baslik)}: yaptım"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`}
  </section>`;
}
const ekranlar = () => import('./views/plan.js');
// Bugün kartına dokunuş: ✓ adımı işaretler (geri alınabilir), kartın kendisi Planım'ı açar. İşlediyse true.
export function planBugunTiklama(e, tarih = anahtar()) {
  const tik = e?.target?.closest?.('[data-planim-tik]');
  if (tik) {
    const id = tik.dataset.planimTik;
    adimIsaretle(tarih, id, true);
    ekranlar().then((m) => m.isaretBildir?.(tarih, id));
    return true;
  }
  if (e?.target?.closest?.('[data-planim-ac]')) { ekranlar().then((m) => m.planimAc({ bolum: 'bugun' })); return true; }
  return false;
}

// ---------- Olaylar (asistan ekibiyle sözleşme) ----------
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function' && !window.__kiloaPlanDinliyor) {
  window.__kiloaPlanDinliyor = true;
  window.addEventListener('kiloa:planAc', (e) => { ekranlar().then((m) => m.planimAc({ bolum: e?.detail?.bolum || null })).catch(() => {}); });
  window.addEventListener('kiloa:planOlustur', (e) => { ekranlar().then((m) => m.olusturOnizle(rutinCevaplariniCevir(e?.detail?.cevaplar || store.get().mebra?.rutin?.cevaplar || {}))).catch(() => {}); });
  // Hatırlatma bildirimi rotası (#/bugun?plan=1): Planım açılır, parametre temizlenir
  const rotaKontrol = () => {
    if (typeof location === 'undefined' || !/[?&]plan=1/.test(location.hash || '')) return;
    try { history.replaceState(history.state, '', location.hash.replace(/[?&]plan=1/, '').replace(/#\/bugun&/, '#/bugun?')); } catch {}
    ekranlar().then((m) => m.planimAc({ bolum: 'bugun' })).catch(() => {});
  };
  window.addEventListener('hashchange', rotaKontrol);
  setTimeout(rotaKontrol, 600);
  // Bugün kartı: Bugün ekranının kendi tıklama işleyicisine dokunmadan (belge düzeyinde)
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', (e) => { if (e.target?.closest?.('[data-planim-bugun]')) planBugunTiklama(e); });
}
