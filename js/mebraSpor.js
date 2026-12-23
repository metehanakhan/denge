// Evdeki hareketleri ve hazır antrenmanları Mebran'a öğreten küçük katman. Ezber yok: adlar, süreler, teknik ve ağrı
// seçenekleri js/antrenmanKutuphane.js'ten okunur (listeye eklenen hareket kendiliğinden tanınır). Dosya yoksa susar.
import { sadelestirZ } from './mebraZeka.js';

let K = null;
export const sporKur = (m) => { K = m?.ANTRENMANLAR && m?.HAREKETLER_EK && m?.hareketBul ? m : null; adlar = null; };
let adlar = null;
export const sporHazir = import('./antrenmanKutuphane.js').then(sporKur).catch(() => {});
export const sporVar = () => !!K;

const kucuk = (x) => x.charAt(0).toLocaleLowerCase('tr') + x.slice(1);
const sirala = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}` : l[0] || '');
const kok = (x) => (x.length <= 3 ? x : x.slice(0, Math.max(3, x.length - (x.length > 5 ? 2 : 1))));
const sozler = (ad) => sadelestirZ(ad.replace(/[’']\p{L}+/gu, '')).split(/[^a-z0-9]+/).filter((x) => x.length > 1);
const liste = () => (adlar ||= [...new Set([...K.ANTRENMANLAR.flatMap((x) => [...x.isin, ...x.hareket, ...x.sogu].map(([id]) => id)), ...Object.keys(K.HAREKETLER_EK)])]
  .flatMap((id) => { const h = K.hareketBul(id); if (!h) return []; const k = sozler(h.ad); const a = h.ekip ? k.filter((y) => !y.startsWith(h.ekip.slice(0, 4))) : k; // aletin adı söylenmeyebilir: "topuk kaldırma"
    return [k, ...(a.length < k.length && a.length > 1 && a.every((y) => kok(y).length > 3) ? [a] : [])].map((y) => ({ h, k: y.map(kok) })); }).filter((x) => x.k.length));
/** Cümlede adı geçen hareket: bütün sözleri geçen en uzun ad */
export function hareketAra(n) {
  if (!K) return null; const w = n.split(/[^a-z0-9]+/);
  const l = liste().filter((x) => x.k.every((k) => w.some((y) => (k.length < 3 ? y === k : y.startsWith(k)))) && (x.k.length > 1 || x.k[0].length > 4)); l.sort((a, b) => b.k.length - a.k.length || b.k.join('').length - a.k.join('').length);
  return l[0]?.h || null;
}

const KAYIT = /(^| )(yaptim|yapmistim|yaptik|ettim|yaptiydim|calistim|ekle|kaydet|sil|duzelt|yaz|bitirdim|isaretle|hatirlat|kur)( |$)/;
const KIMIN = /(^| )(esim|kocam|karim|annem|babam|oglum|kizim|cocug[a-z]*|kardesim|arkadasim|komsum|dedem|ninem)( |$)/;
const HAREKET_SOR = /(nasil|goster|anlat|nedir|ne ise yarar|hangi kas|nere(yi|leri|sini)|neyi calistir|kac tekrar|kac saniye|teknik|hareketi|agri|aciyor|zorlan)/;
const SPOR = /(^| )(antrenman|antreman|spor|egzersiz|hareket|idman|esneme|germe|kondisyon|kardiyo|calistir|calismak)[a-z]*/;
const ISTE = /(oner|goster|ver( |$|ir|sene)|var( mi|$)|neler|hangi|ne yap|yapabil|yapayim|yapalim|yapmak ist|istiyorum|istiyom|lazim|olsun|ac( |$|ar)|baslat|bul( |$)|calisayim|calistirayim|calistirmak)/;
const DISI = /(kalori|yakar|yakti|erit|zayifla|kilo|once|sonra|zararli|sart mi|gerekli|neden|niye|salon|agri|aciyor|sakat|ameliyat|kac gun|haftada|haftalik|program|dun |gecen|yedim|yemek|beslen|protein|adim (say|hedef)|yuruyus|kosu|yuzme|bisiklet|hareketsiz|istemiyo|sevmiyo|usen|yapamiyo|vaktim yok|acil|otur(a|d|u)|koltuk|sandalye|masa|ofis|denge|isin(ma|dir)|menopoz|yasli|yasinda|yasim|sikis|basim|yag|kalinlas|kasi cikar|ac karnina|eklem|(^| )diz|guvenli|sertlik|tavuk|ilac|bagirsak|kolay gel|kolaylas|agirlik|sifir|kacin|olcum|adet|hamile|gebe|dogum|kalkmadan)/;
const HEPSI = /(hangi|ne|neler|nasil|yeni|hazir|butun|tum|kac)( [a-z]+){0,2} (antrenman|egzersiz|hareket)[a-z]*( [a-z]+)? ?(var|neler|eklendi|geldi)|(antrenman|hareket|egzersiz)(lar|ler)(i|in)? (neler|goster|listele|ac)|yeni (antrenman|hareket|egzersiz)|evde (spor|egzersiz|antrenman)( [a-z]+){0,2} (goster|ac|oner|yapmak ist|istiyo|yapayim|yapabil)|evde spor$|hazir antrenman/;
const BOLUM = [['Karın', /(^| )(karin|karnim|gobek|gobeg|bel cevre)/], ['Alt vücut', /(^| )(bacak|bacag|kalca|basen|popo)/], ['Üst vücut', /(^| )(kol(um|umu|lar|larim|larimi)?( |$)|sirt|gogus|gogs|omuz|omz|ust vucut|ust beden)/], ['Esneme', /(esne|germe|gerin)/], ['Kondisyon', /(kondisyon|kardiyo|nefesim acil|ter at)/], ['Tüm vücut', /(tum|butun) (vucut|beden)/]];
const SAYI = { bes: 5, on: 10, 'on bes': 15, yirmi: 20, otuz: 30, kirk: 40 };
const dakika = (n) => { const m = /(\d{1,3}) ?(dk|dakika)/.exec(n); if (m) return +m[1]; const y = /(on bes|bes|on|yirmi|otuz|kirk) (dk|dakika)/.exec(n); return y ? SAYI[y[1]] : /yarim saat/.test(n) ? 30 : /(kisa|hizli|az vaktim|vaktim az)/.test(n) ? 10 : null; };
const adimlar = ['Evdeki antrenman listesine baktım', 'Sana uyanı seçtim'];
const olcu = (h, hedef) => (h.tur === 'sure' ? `${hedef} saniye` : `${hedef} tekrar`);

function hareketCevap(h, n) {
  const agri = /(agri|aciyor|sizl|zorlan)/.test(n); const bolge = ['diz', 'bel', 'omuz'].find((b) => new RegExp(b === 'omuz' ? '(^| )(omuz|omz)' : `(^| )${b}`).test(n));
  const ek = h.ekip ? K.EKIPMAN[h.ekip] : null; const gec = K.ANTRENMANLAR.filter((x) => x.hareket.some(([id]) => id === h.id)); const x = gec[0];
  const nasil = h.teknik.join(' ');
  let metin;
  if (agri) metin = `${bolge && h.agri?.[bolge] ? h.agri[bolge] : `${h.ad} ağrı veriyorsa bugün bırak, ağrısız bir hareketle devam et.`} Keskin ağrı, şişlik ya da birkaç gün geçmeyen ağrı varsa hareketi bırak ve hekimine göster.`;
  else if (/(hangi kas|nere(yi|leri|sini)|neyi calistir|ne ise yarar)/.test(n)) metin = `${h.ad} şu bölgeleri çalıştırır: ${kucuk(h.kas)}. ${nasil}`;
  else metin = `${h.ad} şöyle yapılır. ${nasil}${h.ciftTaraf ? ' İki tarafla da ayrı ayrı yap.' : ''}${x ? ` Bir turda ${olcu(h, x.hareket.find(([id]) => id === h.id)[1])} iyi başlangıç.` : ''}`;
  if (ek && !agri) metin += ` ${ek.uyari}`;
  return { metin, niyet: 'sporHareket', adimlar: ['Hareketi listede buldum', 'Nasıl yapılacağına baktım'], ciplar: [...(agri ? [] : [`${h.ad} yaparken dizim ağrıyor`].filter(() => h.agri?.diz)), ...gec.slice(0, 2).map((y) => `${y.ad} antrenmanını göster`), 'Hangi antrenmanlar var?'].slice(0, 3),
    eylemler: [{ tip: 'yonetAc', is: 'hareketDetay', id: h.id, ad: 'Hareketi izle' }] };
}

/** Hareket ya da antrenman sorusu: { metin, niyet, ciplar, eylemler, adimlar } ya da null */
// kuskulu: model cümlede güvenlik sezdi. O zaman yalnız adı eksiksiz geçen kısa "nasıl yapılır" sorusu yanıtlanır
// ("kuş köpek nasıl yapılır" bilinmeyen sözler yüzünden acil sanılıyordu).
export function sporCevabi(n, s, { kuskulu = false } = {}) {
  if (!K || KAYIT.test(n) || KIMIN.test(n) || n.split(' ').length > 14) return null;
  if (kuskulu) { const h = /(nasil yapil|nasil yapar|nasil yapac|goster|hangi kas)/.test(n) && !/(agri|aciyor|sanci|bulan|kus(t|uy)|bayil|nefes)/.test(n) ? hareketAra(n) : null; return h && n.split(' ').length <= sozler(h.ad).length + 3 ? hareketCevap(h, n) : null; }
  const adAntrenman = /(antrenman|goster|ac( |$)|baslat)/.test(n) ? K.ANTRENMANLAR.filter((x) => sozler(x.ad).every((k) => n.split(' ').some((w) => w.startsWith(kok(k))))).sort((a, b) => b.ad.length - a.ad.length)[0] : null;
  const h = adAntrenman ? null : hareketAra(n); if (h && (HAREKET_SOR.test(n) || n.split(' ').length <= sozler(h.ad).length + 1)) return hareketCevap(h, n);
  if (DISI.test(n) || /hangi kas/.test(n)) return null;
  const lastik = /lasti[kg]/.test(n) && !/lastik(siz| yok)/.test(n); const step = /(^| )step/.test(n) && !/step(siz|im yok| yok)/.test(n); const dk = dakika(n); const bl = BOLUM.find(([, r]) => r.test(n))?.[0] || null;
  const hamile = !!s.profil?.saglik?.hamile; const eldeki = s.antrenman?.ekipman || []; const sorulan = SPOR.test(n) && ISTE.test(n);
  if (!adAntrenman && !(sorulan && (lastik || step || dk || bl)) && !((lastik || step) && ISTE.test(n)) && !HEPSI.test(n)) return null;
  const ekip = [...new Set([...eldeki, ...(lastik ? ['lastik'] : []), ...(step ? ['step'] : []), ...(adAntrenman?.ekip || [])])];
  let l = K.uygunAntrenmanlar(ekip, { hamile }); if (lastik) l = l.filter((x) => x.ekip?.includes('lastik')); if (step) l = l.filter((x) => x.ekip?.includes('step')); if (adAntrenman) l = l.filter((x) => x.id === adAntrenman.id).concat(l.filter((x) => x.id !== adAntrenman.id && x.bolum === adAntrenman.bolum));
  const on = hamile ? 'Hamilelikte ve emzirirken önce doktorunun onayını al. ' : '';
  const ac = { tip: 'yonetAc', is: 'evdeSpor', ad: 'Evde sporu aç' };
  if (!adAntrenman && !lastik && !step && !dk && !bl) {
    const hepsi = K.uygunAntrenmanlar(Object.keys(K.EKIPMAN), { hamile }); const b = [...new Set(hepsi.map((x) => x.bolum))];
    return { metin: `${on}Evde yapabileceğin ${hepsi.length} hazır antrenman var, ${Math.min(...hepsi.map((x) => x.dk))} ile ${Math.max(...hepsi.map((x) => x.dk))} dakika arası: ${sirala(b.map(kucuk))}. ${l.length} tanesi için hiçbir alet gerekmiyor, kalanlarında ${sirala(Object.values(K.EKIPMAN).map((e) => kucuk(e.ad)))} kullanılıyor. Bugün ne kadar vaktin var?`.replace(eldeki.length ? / \d+ tanesi[^.]*\./ : /$^/, ''),
      niyet: 'sporListe', adimlar, ciplar: ['10 dakikalık antrenman öner', 'Karın için antrenman öner', 'Esneme hareketleri göster'], eylemler: [ac] };
  }
  const bolumde = bl ? l.filter((x) => x.bolum === bl || (bl === 'Üst vücut' && x.bolum === 'Tüm vücut')) : l; const bolumYok = bl && !bolumde.length; if (!bolumYok) l = bolumde;
  if (dk) l = [...l].sort((a, b) => Math.abs(a.dk - dk) - Math.abs(b.dk - dk)); else if (bl === 'Üst vücut') l = [...l].sort((a, b) => (a.bolum === bl ? 0 : 1) - (b.bolum === bl ? 0 : 1));
  if (!l.length) return null;
  const [x, ...kalan] = l; const adlari = x.hareket.map(([id]) => kucuk(K.hareketBul(id).ad)); const uy = (x.ekip || []).map((e) => K.EKIPMAN[e].uyari);
  const not = bl === 'Karın' && /(gobek|gobeg)/.test(n) ? ' Karın hareketi kası güçlendirir; göbekteki yağ ise bütün vücutla birlikte azalır.' : '';
  const aletli = bl && !lastik && !step && !l.some((y) => y.bolum === bl) ? K.uygunAntrenmanlar(Object.keys(K.EKIPMAN), { hamile }).find((y) => y.bolum === bl) : null; // o bölgenin antrenmanı aletliyse söylenir
  return { metin: `${on}${x.ad} antrenmanı ${adAntrenman ? 'şöyle' : 'sana uyar'}: ${x.dk} dakika, ${x.tur} tur, düzeyi ${x.duzey.toLocaleLowerCase('tr')}. İçinde ${sirala(adlari)} var.${uy.length ? ` ${uy[0]}` : ''}${not}${aletli ? ` Evde ${sirala(aletli.ekip.map((e) => kucuk(K.EKIPMAN[e].ad)))} varsa ${aletli.ad} antrenmanı tam buna göre.` : ''} Göğüs ağrısı, nefes darlığı ya da baş dönmesi olursa dur.${kalan.length && !adAntrenman ? ` ${kalan.length > 1 ? 'Öbür seçenekler' : 'Öbür seçenek'}: ${kalan.slice(0, 2).map((y) => `${y.ad} (${y.dk} dk)`).join(', ')}.` : ''}`,
    niyet: 'sporAntrenman', adimlar, ciplar: [...(aletli ? [aletli] : []), ...kalan].slice(0, 2).map((y) => `${y.ad} antrenmanını göster`).concat('Hangi antrenmanlar var?'), eylemler: [{ tip: 'yonetAc', is: 'hazirAntrenman', id: x.id, ad: 'Antrenmanı aç' }] };
}
