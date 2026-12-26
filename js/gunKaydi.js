// Bütün günü tek cümleden kaydetme (kullanıcı isteği, 26 Aralık): "bugün kahvaltıda 2 yumurta yedim 2 dilim kepek ekmeği öğlen 1 fincan filtre
// kahve içtim gün içinde 3 litre su içtim öğlen yemeği tavuk pilav yedim 1.5 porsiyon akşam yemeği domates çorbası ... yaprak sarması yedim 3 adet".
// Söz parçalara ayrılır: öğün, miktar, yemek, "yedim/içtim" sınırı, su, hareket, uyku, adım. Miktar önde de arkada da olabilir. Burada hiçbir şey
// yazılmaz; sonuç tek onay kartına gider (js/mebraKart.js gunKart). Anlaşılmayan söz atılmaz, kartta "Bunu anlayamadım" diye gösterilir.
import { FOODS } from './foods.js';
import { norm, sayiOku, birimOku, porsiyonBul, ifadeBul, besinler } from './ayristir.js';
import { besinDeger } from './calc.js';
import { cesitler } from './yalinAd.js';
import { dizin, tutar, yakin, pismisi } from './mebraAdlar.js';
import { sayilariCevir, komutCevabi, KART_DUZELT } from './mebraKomut.js';
import { gunEkle } from './store.js';
import { sayi, ondalik } from './ui.js';
import { sadelestirZ } from './mebraZeka.js';

export const OGUN_SIRA = ['kahvalti', 'ogle', 'aksam', 'ara'];
const OGUNLER = [
  ['ara', /^(ara ogun(de|e|le|leri|lerde|um|umde)?|atistirmalik( olarak)?|ikindi (vakti|cayi|cayinda|cay|kahvesi|kahvesinde)|ikindi(de|leyin|n|ye|ni|yi)?|kusluk(ta)?|gece(leyin|si)?|aksama dogru|yatmadan( once)?|yatarken|aralarda|arada|ogleden sonra|ogleden sonrasi)( |$)/],
  ['ara', /^ara(?= (ayracsoz|\d|bir |iki |uc |yarim ))/],
  ['gun', /^(gun ic(inde|i)|gun boyu(nca)?|butun gun|tum gun|gunluk|gun toplami?|gunde|toplamda)( |$)/],
  ['kahvalti', /^(kahvalti(da|de|ya|yi|m|mda|mi|si|sini|sina|sinda|miz|lik)?( olarak| icin)?|sabah(leyin|tan|ki|lari|i|sa|in)?( kahvaltisi(nda|na)?| kahvaltida| kalkinca| uyaninca| ac karnina)?|sahur(da)?|brunch(ta)?)( |$)/],
  ['ogle', /^((ogle|oglen|oglenleyin|oyle|oylen)( yeme[gk](i|inde|ine|imde|im|imi|e)?| arasi(nda)?| ogunu(nde)?)|ogle(n|ne|nde|nleyin|yin|de|ye|yi|ni|leri|nki|nse)?|oglende|oyleyin|oylen)( |$)/],
  ['aksam', /^((aksam)( yeme[gk](i|inde|ine|imde|im|imi|e)?| ogunu(nde)?| ustu)|aksam(leyin|a|da|i|ki|lari|uzeri|sa)?|iftar(da|a)?)( |$)/],
];
const FIIL = /^(ye(dim|dik|mistim|misim|mistik|yip|diydim|rken|dm)|yi(dim|yip)|yedi|ic(tim|tik|mistim|misim|ip|dim|dik|tm)|atistir(dim|dik|ip|mistim)|goturdum|goturmustum|gomdum|gomduk|mideye|indirdim|aldim|aldik|tukettim|yuttum|hupletttim|huplettim|yuvarladim|tikindim|kemirdim|bitirdim|yaptim|yaptik)$/;
const OLUMSUZ = /^(yemedim|yemedik|icmedim|icmedik|yemeden|icmeden|atladim|gectim|yapmadim|yapmdim|yoktu|yiyemedim|icemedim|almadim|surmedim|dokunmadim|biraktim|birakmistim|istemedim|istemedi|yemem|yemeyiz|icmem|etmem|yemiyorum|icmiyorum|kalmamis|kalmamisti|kalmadi|yapmadik|yiyemem|hatirlamiyorum|hatirlamiyom|hatirlamadim|atladik|atlamisim|atlandi|yemeyecegim|yemeyecektim|yapamadim|yok)$/;
/** Yemek adı olamayacak çekimli söz: fiil, ulaç, ayrılma, bulunma ve vasıta hâli, akraba adı ("ısıttım", "camiden", "kalkınca", "torunlar") */
const EYLEM = /^([a-z]*[a-z]{2}(d[iu]|t[iu])(m|k|n|ler|lar|niz)?|[a-z]{2,}[dt][mk]|[a-z]{2,}m[iu]s(t[iu])?(m|k|ler|lar|iz|uz|im|um|sin|sun)?|[a-z]{2,}(iyor|uyor|yor)(um|uz|lar|du|dum|duk|mus|sun)?|[a-z]{2,}(arak|erek|[iu]nca|[iu]nce|ken|meden|madan|meye|maya|makt?an|mekt?en|digi|dugu|digim|dugum|acak|ecek|acagim|ecegim|ayim|eyim|alim|elim)|[a-z]{2,}(mez|maz|mem|mam)|etti|dedim|dedi|kopmus|gitti|bitti|kesildi|cektim|diyorum|yok|var)$/;
const HAL = /^[a-z]{3,}(dan|den|tan|ten|da|de|ta|te|ya|ye|yla|yle|la|le|ina|ine|una|une|inda|inde|unda|unde|imi|umu|[iu]m|n[iu]|siz|suz|[dt][ae]ki|[a-z]{2}[dt][iu]r|l[iu]y[iu][zm])$|^[a-z]{2}(dan|den)$/;
const KISI = /^(anne|baba|teyze|hala[a-z]|amca|dayi|yenge|hanim|esim|kizi|kizim|kizlar|kizimla|oglum|oglan|torun|kardes|arkadas|kanka|patron|kayin|cocuk|bebek|komsu|misafir|abla|abim|sevgili|nisanli|mudur|hoca|doktor|kaynana|dede|gelin|usta|musteri|insan|abi$|yolcu|beyim|anam|halam)[a-z]*$/;
const IL = /^(adana|ankara|antalya|antakya|antep|gaziantep|balikesir|bodrum|bolu|bursa|canakkale|cesme|denizli|diyarbakir|edirne|elazig|erzincan|erzurum|eskisehir|giresun|hatay|isparta|istanbul|izmir|kars|kastamonu|kayseri|kocaeli|konya|malatya|manisa|maras|mardin|mersin|mugla|nevsehir|ordu|rize|sakarya|samsun|siirt|sinop|sivas|tekirdag|tokat|trabzon|urfa|usak|van|yayla|koy|yozgat|zonguldak)(da|de|ta|te|dan|den|tan|ten|daki|deki|taki|teki|ya|ye|a|e|nin|in|un|li|lu)?$/;
/** Anlatı fiili ("hallettim", "koyduk", "gitmiştir"): yemek değildir, "anlayamadım" diye de gösterilmez; sınır sayılır */
const ANLATI = /^[a-z]{2,}(dim|dum|dik|duk|tim|tum|tik|tuk|mistim|mustum|mistik|mistir|mustur|misim|musum|mis|mus|yordum|[iu]yor|[iu]yorum|[iu]yordum|ydik|ydim|ydi|ydu|acti|yapti|yapmis|koydu|yakti|verdi|geldi|gitti|yedi|sonra)$/;
const AYIR = new Set(['ve', 'ile', 'arti', 'ayrica', 'ama', 'fakat', 'ancak', 'sonra', 'ardindan', 'sonrasinda', 'yaninda', 'yanina', 'yaninada', 'yanindada', 'ustune', 'uzerine', 'ustunede', 'birde', 'bide', 'hemde', 'derken']);
const DUR = new Set(('ben bugun bugunku simdi iste ya yani hani gibi falan filan felan da de ki bir bi var vardi oldu olarak icin en son cok az biraz azicik azcik birazcik guzel kucuk buyuk orta boy sadece yalniz sirf tam kadar civari yaklasik tahminen herhalde galiba sanirim evde disarida disarda ofiste iste isyerinde okulda '
  + 'annemin annemde arkadasla arkadaslarla esimle ailece restoranda lokantada kafede kahvecide yemek yemegi ogun ogunde ise o bu sey bisey bisi birsey olsun hepsi hepsini kaydet kaydeder misin yaz ekle girer gir lutfen mebran kanka hocam selam merhaba bana sana kaydimi gunumu yediklerim yedigim ictigim ictiklerim sunlar soyle saat saatte once ilk baslarken doymadim doydum aciktim acikinca canim cekti cekince '
  + 'gelince geldim gelirken giderken donunce eve isten spordan tane tanesi yine gene hala artik cunku diye beraber birlikte karisik ev yapimi yapimi taze sicak soguk sade daha pek bayagi epey hafif hafiften agir kase aceleyle hizlica hemen kendime kendim benim bizim annem anam babam esim komsu kardesim arkadas arkadaslar cocuklarla cocuk misafir misafire pazara markete firindan lokantada esnaf lokantasinda sirkette yerinde kafeteryada masada tabakta elimi canim agzima vakti toplam gune iyi kotu fena degil valla vallahi yalan yok neyse neyseki sukur iki yemekten kahvaltidan sonrasinda oncesinde kadar cikista cikinca baska hicbir hic dunden kalan kalanindan hesap serpme cift biri birisi gec kalkinca sahilde pisman yola yolda molada otelde mezelerden acik bufe erkenden telefon bak bende yemekhane yemekhanede kizlarla ondan bundan sundan tatildi haliyle sinirden yorgunluktan ayaktayim ayakustu beri koca kocaman dolapta varsa cikar cikart sil kaldir tasi koy yap olsun olmasin olacak duzelt degistir al kaydir sayilir bilmem bildigin bizimki colugu coluk onu bunu henuz cocuk babaannem gelen artik ilik soguk demli acik ekstra mangal bgn idare tok unutmusum yazmayi hcbir mahalle komsuda dugunde partide sinemada maclarda istemeden dayanamayip dayanamadim itiraf edeyim allah ne verdiyse tatli niyetine niyetiyle tatlisiz icinde icine kahvaltiyi yemegimi de ta olan mi '
  + 'gerisi gerisini gerisine sefer sefere seferlik muze muzede muzeyi ikram ikramlik durdum tatliya tatlidan istedim isterdim fazla bos kisa hafta sonu haftasi karsisinda karsisi yas yasindayim stres mola molasi basina evdeyim emekliyim usulu klasik gelen utanmadan pismanim pisman dogru buna gerekirse maalesef galiba keyifle tabii tabi degildi bandi boyu dilimi kendi bugunluk azar bitti kaldi dogum gunu gunum altin sinirsiz bayat butun onlar onlari hepimiz herkes hicbirsey kosarak ezanla kafama gore zaten derken gitti geri ote beri ortaya soyle ne hafifce acik kapali yeni eski bizde sizde kitlama banarak marketten tabagi tabagimi bardagi az azcik yalnizca baktim herneyse klasik oruc niyetli diyet diyette regl nobet vardiya tansiyon dizi film mac maci tv yurt yurtta kampus kampuste ofis metro otobus tren ucak degilim bile anca ancak malum dikkat berbat berbatti para nasil kimse duzgun otel tatildeyiz gecen gun sey seyler pazartesi sali carsamba persembe cuma cumartesi pazar kucucuk minicik kocaman harika super nefis lezzetli haber sinav vardiyasi gundur moral sifir isler muhabbet laf halbuki saglik eline ellerine vakit vaktim krizi detoks trafik abi hep ilk defa adi idman antrenman hak getire alisveris tika basa gida offf off mis oh telefon erken is icin sayilir spor karna karnina midem agriyo hafifti donus donuste kitir kahvede kahveciden lafi derdim menu arasi arasinda sicaktan soguktan reis ustat hocam sosyal ders toplanti toplantiya sevmem sevmiyorum severim idmandan antrenmandan market bakkal sutum sekerim kez top artsin sag havalar hava buz dolu standart yillar neticede hasta sofra kusura bakma nihayet mrb slm elim kolum sahada tuzlu tuzu yagmur gunes ates duraktan basket reisi her esasen turk kesin').split(' '));
/** Birden çok anlamı olan genel ad: en çok yenen seçilir, kartta değiştirilebilir */
const GENEL = { balik: 'levrek-izgara', yulaf: 'yulaf-ezmesi',  pasta: 'cikolatali-pasta', kek: 'kek', kurabiye: null, dondurma: null, meyve: null, tatli: null, sandvic: null, pizza: null, hamburger: null, makarna: 'makarna-sade', corba: 'mercimek-corbasi', borek: 'su-boregi', salata: 'coban-salata' };
/** "Tavuk pilav" = tavuklu pilav: ilk sözün -lı eki düşmüş sayılır, ama "peynir ekmek" iki ayrı yiyecektir */
/** Çeşidi çok olan adlar: yalın yazılınca kartta "türünü yazmadın" denir */
const TURLU = new Set('pogaca borek pide gozleme kurabiye sandvic pizza salata tatli pasta kek dondurma'.split(' '));
const LI_BAS = /^(pilav|borek|makarna|pide|gozleme|pogaca|corba|salata|sandvic|wrap|durum|tost|omlet|pizza|menemen|kek|pasta|kurabiye|dondurma|yumurta|sote|guvec|milkshake|lavas)/;
const EKMEK_ON = /^(kepek|yulaf|bugday|misir|cavdar)/;
const liAt = (t) => t.replace(/(li|lu)$/, '');

/** Bilinen sözler: ölçü, öğün, fiil, dolgu ve bütün yemek adlarının sözleri; yazım düzeltmesi yalnız bunlara döner */
let SOZLUK = null; const OLCULER = 'porsiyon dilim bardak bardagi fincan tabak kase adet tane kasik kasigi avuc kutu sise litre paket gram kupa kepce yarim ceyrek bucuk saat dakika adim'.split(' ');
const OGUN_SOZ = 'kahvalti kahvaltida sabah ogle oglen oglende aksam aksama ikindi gece yemegi yemeginde ustune yanina yaninda sadece'.split(' '); const FIIL_SOZ = 'yedim ictim uyudum yurudum yapmadim yemedim'.split(' ');
const SIK = 'ekmek yumurta peynir zeytin domates salatalik cay kahve ayran yogurt pilav makarna corba corbasi mercimek tavuk kofte salata salatasi pizza borek simit pogaca omlet menemen iskender lahmacun kebap doner durum dolma dolmasi sarma sarmasi yaprak ispanak ispanakli karniyarik balik somon ceviz badem muz elma sut kek findik fistik salgam sucuk karpuz kavun kurabiye biskuvi baklava cacik nohut fasulye bulgur tost gozleme kunefe izgara firin filtre mevsim sezar coban kola su suyu yulaf ezmesi izmir domates tarhana ezogelin'.split(' ');
const iskelet = (w) => w[0] + w.slice(1).replace(/[aeiou]/g, '').replace(/(.)\1/g, '$1');
function sozluk() { if (SOZLUK) return SOZLUK; const s = { oncelik: [...OLCULER, ...OGUN_SOZ, ...FIIL_SOZ, ...SIK], hepsi: new Set([...OLCULER, ...OGUN_SOZ, ...FIIL_SOZ, ...SIK, ...DUR]) }; for (const x of dizin()) if (x.f) for (const w of x.t) s.hepsi.add(w); s.isk = new Map(); for (const w of [...s.oncelik, ...s.hepsi]) if (w.length > 2 && !DUR.has(w) && !s.isk.has(iskelet(w))) s.isk.set(iskelet(w), w); return (SOZLUK = s); }
const EKSIZ = [/n[iu]n$/, /[iu]n$/, /yl[ae]$/, /l[ae]$/, /yd[iu]$/, /ym[iu]s$/, /n[dt][ae]n$/, /[dt][ae]n$/, /n[dt][ae]$/, /[dt][ae]$/, /y[iuae]$/, /[iu]$/, /n[iua]$/, /l[ae]r$/];
const harfAyni = (a, b) => a.length === b.length && [...a].sort().join('') === [...b].sort().join('');
const tanir = (w) => sozluk().hepsi.has(w) || !!ifadeBul([w], 0);
const bilinen = new Map();
/** Yazım düzeltme ("dşlim", "mercmek", "ayrn", "salta") ve ek çözme ("ekmekle", "dolmasından"): söz zaten biliniyorsa dokunulmaz */
const duzeltSoz = (w) => {
  if (bilinen.has(w)) return bilinen.get(w); if (bilinen.size > 4000) bilinen.clear(); const don = (r) => { bilinen.set(w, r); return r; };
  if (w.length < 3 || /\d/.test(w) || w === 'ayracsoz' || FIIL.test(w) || OLUMSUZ.test(w) || KISI.test(w) || DUR.has(w) || AYIR.has(w) || tanir(w) || sayiOku([w], 0) || OGUNLER.some(([, re]) => re.test(w))) return don(w);
  let v = w; if (!/l[iu]$/.test(w)) for (let k = 0; k < 2; k++) for (const re of EKSIZ) { const y = v.replace(re, ''); if (y !== v && y.length >= 3 && (tanir(y) || SIK.includes(y))) return don(y); } for (const re of EKSIZ) { const y = w.replace(re, ''); if (y !== w && y.length >= 4) for (const r2 of EKSIZ) { const z = y.replace(r2, ''); if (z !== y && z.length >= 3 && SIK.includes(z)) return don(z); } }
  const s = sozluk(); const anl = ANLATI.test(w); if (w.length >= 3) { const c = s.oncelik.find((x) => (!anl && x.length >= 4 && Math.abs(x.length - w.length) <= 1 && yakinKisa(w, x)) || (x.length - w.length >= 0 && x.length - w.length <= 2 && iskelet(x) === iskelet(w) && iskelet(x).length >= 3)); if (c) return don(c); }
  if (ANLATI.test(w) || /l[iu]$/.test(w)) return don(w); if (w.length >= 5) { const c0 = s.isk.get(iskelet(w)); const c = c0 && w.replace(/[^aeiou]/g, '').length / w.length < 0.33 ? c0 : null; if (c && iskelet(w).length >= 4 && Math.abs(c.length - w.length) <= 2) return don(c); for (const x of s.hepsi) if ((w.length >= 6 || harfAyni(w, x)) && x[0] === w[0] && !DUR.has(x) && yakin(w, x)) return don(x); }
  return don(w);
};
/** Dört harfli sözde de tek harf eksik, fazla, yanlış ya da yer değiştirmiş; ilk harf aynı */
function yakinKisa(a, b) { if (a[0] !== b[0] || Math.min(a.length, b.length) < 3) return false; if (Math.min(a.length, b.length) >= 5) return yakin(a, b); if (a.length === b.length) { if (a.length < 4) return false; const d = [...a].map((c, i) => (c === b[i] ? -1 : i)).filter((i) => i >= 0); return (d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]); } const [k, u] = a.length < b.length ? [a, b] : [b, a]; for (let i = 1; i < u.length; i++) if (u.slice(0, i) + u.slice(i + 1) === k) return u.length >= 4 && a.length < b.length; return false; }

let ILK = null, ilkBoy = 0;
function ilkDizin() { const d = dizin(); if (ILK && ilkBoy === d.length) return ILK; ilkBoy = d.length; ILK = new Map(); for (const x of d) { if (x.tip !== 'yemek' || !x.f) continue; const k = x.t[0].slice(0, 2); (ILK.get(k) || ILK.set(k, []).get(k)).push(x); } return ILK; }
/** w[i]'den başlayan en uzun ve en kesin yemek adı: { id, n, kesin } */
function yemekBul(w, i) {
  let en = null; const koy = (id, n, p) => { const pu = n * 10 + p; if (!en || pu > en.pu) en = { id, n, pu, kesin: p >= 2 }; };
  if (/^\d/.test(w[i])) return null;
  for (const [k, c] of cesitler()) { const s = k.split(' '); if (s.every((q, j) => w[i + j] && (w[i + j] === q || tutar(w[i + j], q)))) koy(c[0].id, s.length, 5); } // "kır pidesi": çeşidi kartta seçilir
  let y = ifadeBul(w, i); for (let b = (y?.n || 0) - 1; b > 0 && y?.id.includes('+'); b--) y = ifadeBul(w.slice(i, i + b), 0); // "döner ayran" ikilisi günde iki ayrı satırdır
  if (y && !y.id.includes('+') && !(y.n === 1 && w[i].length < 3)) koy(y.id, y.n, 6);
  for (const x of ilkDizin().get(w[i].slice(0, 2)) || []) {
    const L = x.t.length; if (i + L > w.length) continue; let p = 0, ok = true; const bas = x.t[L - 1];
    for (let j = 0; j < L && ok; j++) { const s = w[i + j], t = x.t[j]; if (s === t) p += 3; else if (t.length > 2 && tutar(s, t)) p += 2; else if (L > 1 && j < L - 1 && s.length >= 2 && liAt(t) === s && (LI_BAS.test(bas) || (/^ekme/.test(bas) && EKMEK_ON.test(s)))) p += 1.5; else if (s.length >= (L > 1 || harfAyni(s, t) ? 5 : 6) && !FIIL.test(s) && yakin(s, t)) p += 1; else ok = false; }
    if (ok) koy(x.id, L, p / L);
    else if (L === 3 && w[i] === x.t[0] && x.t[0].length > 3 && w[i + 1] && (w[i + 1] === x.t[1] || tutar(w[i + 1], x.t[1])) && /^(gogsu|parca|fileto|tava|yemegi)/.test(bas)) koy(x.id, 2, 1); // "ızgara hindi"
  }
  // Arada kalan sıfat: "sarma yaprak" değil; "közlenmiş biber" gibi tanınmayan ilk söz çağıranda "tam karşılığı yok" olur
  return en;
}
const sonSoz = (f) => norm(f.ad.replace(/\(.*?\)/g, '')).split(' ').at(-1);
const adYalin = (f) => f.ad.replace(/ \(.*?\)/g, '');
/** Aynı ada giren öbür kayıtlar ("pasta": çikolatalı, meyveli, mozaik...) */
export function secenekler(id, n = 6) {
  const f = besinler.get(id); if (!f) return []; const s = sonSoz(f).slice(0, 5); const ilk = norm(f.ad).split(' ')[0];
  const l = FOODS.filter((x) => x.id !== id && !x.marka && !x.barkod && pismisi(x) === x && sonSoz(x).startsWith(s)).map((x) => ({ x, p: (norm(x.ad).split(' ')[0] === ilk ? 2 : 0) + (x.kat === f.kat ? 1 : 0) - x.ad.length / 60 })).sort((a, b) => b.p - a.p);
  return l.slice(0, n).map(({ x }) => x.id);
}
function genelSec(w) { if (!(w in GENEL)) return null; if (GENEL[w]) return GENEL[w]; const y = ifadeBul([w], 0); if (y) return y.id; const l = FOODS.filter((x) => !x.marka && sonSoz(x).startsWith(w)).sort((a, b) => a.ad.length - b.ad.length); return l[0]?.id || null; }

export function kalemYap(id, q, ogun) {
  const f = pismisi(besinler.get(id)); if (!f) return null; let b = q?.birim || null; const adet = q?.adet ?? 1;
  // Kaydında fincan ölçüsü olmayan sıcak içecekte fincan, listedeki hazır kahvenin fincanı kadardır (kupadan büyük olamaz)
  if (b?.birim === 'fincan' && !f.por.some(([a]) => /fincan/i.test(a))) { const k = f.por.find(([a]) => /kupa|bardak/i.test(a)); const fg = besinler.get('hazir-kahve-2si1')?.por.find(([a]) => /fincan/i.test(a))?.[1]; if (k) return fg ? kur(f, '1 fincan', Math.min(fg, k[1]), adet, ogun) : kur(f, k[0], k[1], adet, ogun); }
  if (b && ['yaprak', 'dis', 'kare', 'top', 'parca'].includes(b.birim) && !f.por.some(([a]) => norm(a).includes(b.birim))) b = { ...b, birim: 'adet' };
  if (b?.birim === 'sis' && !f.por.some(([a]) => /^1 şiş/i.test(a))) { const c = f.por.find(([a]) => /\((\d+) şiş\)/i.test(a)); if (c) return kur(f, '1 şiş', c[1] / +c[0].match(/\((\d+) şiş\)/i)[1], adet, ogun); }
  // "3 adet" ama kayıt yalnız "1 porsiyon (6 adet)" diyorsa tek adedin gramı bulunur
  if (b?.birim === 'adet' || (!b && adet > 1)) { const tek = f.por.find(([a]) => /^1 (adet|tane)/i.test(a)); const cok = f.por.find(([a]) => /(\d+) (adet|tane)/i.test(a) && !/^1 (adet|tane)/i.test(a)); if (!tek && cok) { const k = +cok[0].match(/(\d+) (adet|tane)/i)[1]; if (k > 1) return kur(f, '1 adet', cok[1] / k, adet, ogun); } }
  const p = porsiyonBul(f, adet, b, b ? null : q?.metin); return kur(f, p.por.ad, p.por.g, p.mik, ogun);
}
function kur(f, por, porG, mik, ogun) { const g = porG * mik; return { ogun, fid: f.id, ad: f.ad, g: Math.round(g), por, porG, mik: Math.round(mik * 100) / 100, ...besinDeger(f, g) }; }
/** Kart düğmeleri: miktarı değiştir, başka kayda çevir */
export const miktarla = (k, mik) => ({ ...k, ...kur(besinler.get(k.fid) || { id: k.fid, ad: k.ad, k: 0 }, k.por, k.porG, mik, k.ogun) });
export const kayitla = (k, id) => { const f = besinler.get(id); if (!f) return k; const y = kalemYap(id, null, k.ogun); return { ...k, ...miktarla(y, f.por.some(([a]) => a === k.por) ? k.mik : y.mik), yakin: null }; };
/** Düğme adımı: gramda 10, küçük sayıda yarım */
export const adimla = (k, yon) => { const a = k.por === 'gram' ? 10 : k.mik < 2 || k.mik % 1 ? 0.5 : 1; return miktarla(k, Math.max(a === 10 ? 10 : 0.5, Math.round((k.mik + yon * (yon < 0 && k.mik === 2 ? 0.5 : a)) * 100) / 100)); };

const HAREKET = /(?:^| )((?:\d+(?:\.\d+)?|yarim|bir bucuk) ?(?:dakika|dk|dakka|saat|sa|km|kilometre)(?: boyunca| kadar)? (?:tempolu |hafif |hizli |doga |acik hava )?(?:yuru|spin|basket|kos|yuz|bisiklet|spor|fitness|pilates|yoga|dans|agirlik|antrenman|futbol|basketbol|voleybol|tenis|ip atla|egzersiz|zumba|kosu|hali saha|mac|top kos|kurek|esneme|esnedi|plank|hiit|crossfit|kardiyo|kondisyon|step|merdiven|tirman|voley|badminton|boks)[a-z]*(?: (?:yaptim|bindim|surdum|yuruyusu|yuruyus|oynadim|bandinda|yurudum|kostum|calistim|cevirdim|attim|top|kosturduk|yaptik|yuruduk))*)(?= |$)/;
const ADIM = /(?:^| )((\d+(?:\.\d+)?)( bin)? ?adim(?: (?:attim|yurudum|atmisim|yapmisim|yaptim))?)(?= |$)/;
const UYKU = /(?:^| )((?:dun gece |gece )?(\d+(?:\.\d+)?)( bucuk)? ?(?:saat|sa)(?: (\d+) ?(?:dakika|dk))?(?: (?!ayracsoz|sonra|once|calis|yuru|kos|spor)[a-z]+){0,2}? (?:uyudum|uyumus[a-z]*|uyuduk|uyku|uykum|uyudm|uyuyabildim))(?= |$)/;

/** Cümlenin tamamı: { kalemler, su, hareket: [söz], adim, uyku, anlasilmayan, ogunler, fiil } */
export function gunCoz(metin) {
  const o = { kalemler: [], su: 0, hareket: [], adim: null, uyku: null, anlasilmayan: [], ogunler: [], atlanan: [] };
  let n = ` ${norm(String(metin).replace(/(\d{1,3})\.(\d{3})(?!\d)/g, '$1$2').replace(/(yalan|şikayetim|sikayetim|sorun|sıkıntı|diyecek|gerek|zararı|haberim) yok(?= |$)/gi, ' ').replace(/yok( |$)/gi, 'yok ').replace(/(\d)[.,](\d)/g, '$1.$2').replace(/½|1\/2/g, ' yarım ').replace(/(\d)\.(?=\s|$)/g, '$1 ; ').replace(/[.;:!?\n]+(?=\s|$)|\n/g, ' ayracsoz ').replace(/[,+&/]/g, ' ayracsoz ').replace(/['’]/g, ' '))} `.replace(/(\d)([a-z]{2,})/g, '$1 $2').replace(/([a-z]{3,})(\d)/g, '$1 $2');
  n = n.replace(/(^| )uyku(?:m)?( ayracsoz)? (\d+(?:\.\d+)?|[a-z]+)( bucuk)? saat(?= )/g, '$1$3$4 saat uyku').replace(/(^| )adim( ayracsoz)? (\d{3,})(?= |$)/g, '$1$3 adim');
  n = n.replace(/(^| )((?:pilates|yoga|yuruyus|yuruyerek|yurudum|kostum|yuzdum|kosu|spor|fitness|bisiklet|yuzme)[a-z]*)((?: [a-z]+){0,3}) (\d+) (dakika|dk|saat)(?= |$)/g, (h, a, b, c, d, e) => `${a}${d} ${e} ${b.replace(/l[ae]$/, '')}`);
  // "Su: 2 litre", "su da 6 bardak", "suyla": miktar arkada; "çorbanın yanında": yeniden yeme değil
  n = n.replace(/(^| )suyla(?= )/g, '$1su').replace(/( [a-z]+)( )(?=su )/g, '$1$2').replace(/(^|(?: (?!bardak|litre|lt|sise|kupa|portakal|elma|visne|nar|limon|salgam|tursu|meyve|domates|havuc|et|tavuk|kemik|uzum|seftali|kayisi|greyfurt|ananas|karpuz|maden|erik|kiraz|cilek|\d)[a-z]+)) (?:su|suyu|suyum)((?: (?:da|de|olarak|az|toplam|ise|ayracsoz|bugun))*) (\d+(?:\.\d+)?|yarim|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)( bucuk)? (bardak|litre|lt|sise)(?= )/g, '$1 $3$4 $5 su ayracsoz').replace(/ [a-z]{2,}n[iu]n (?=(yaninda|ustune) )/g, ' ');
  n = n.replace(/ su(yu)?( [a-z]+)? (icmeyi|icmek) unut[a-z]+/g, ' ').replace(/ su zaten(?= )/g, ' su').replace(/ (kosdum|kostum|yurudum)( da| de)? (\d+(?:\.\d+)?) (km|kilometre)(?= )/g, ' $3 km $1').replace(/ (uyudum|uyumusum)( da| de)? ([a-z]+|\d+(?:\.\d+)?)( bucuk)? saat(?= )/g, ' $3$4 saat uyudum');
  { const KISALT = { kse: 'kase', brdk: 'bardak', brdak: 'bardak', bardk: 'bardak', tabk: 'tabak', tbk: 'tabak', tbak: 'tabak', dlm: 'dilim', dilm: 'dilim', kask: 'kasik', ksik: 'kasik', adt: 'adet', prsyn: 'porsiyon', porsyn: 'porsiyon', yarm: 'yarim', yrm: 'yarim', stle: 'sutle', yurdum: 'yurudum', yrdm: 'yurudum', sushi: 'susi', pancake: 'pankek', pankeyk: 'pankek' }; n = n.replace(/[a-z]+/g, (x) => (Object.hasOwn(KISALT, x) ? KISALT[x] : x)); }
  n = n.replace(/ on (bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz)(?= )/g, (h, a) => ` ${10 + sayiOku([a], 0).deger}`).replace(/ (yirmi|otuz) (bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz)(?= )/g, (h, a, b) => ` ${(a === 'yirmi' ? 20 : 30) + sayiOku([b], 0).deger}`).replace(/ (kac (tane|adet|dilim)|ne kadar) (derse|diye|sorma)[a-z]*/g, ' ').replace(/ sevmem yemedim(?= )/g, ' yemedim').replace(/ tatli krizi[a-z]*/g, ' ').replace(/ ekmek arasi degil(?= )/g, ' ').replace(/ ekmek arasi kofte(?= )/g, ' kofte ekmek').replace(/ mercimekli kofte/g, ' mercimek koftesi').replace(/ (ceyrek|yarim|bir) degil(?= )/g, ' ').replace(/ su (?:herhalde|toplam|toplamda|yaklasik|galiba|sanirim|belki|anca|ancak|rahat|en az)(?= )/g, ' su').replace(/ su(yu)? (az )?(icmedim|icmisim|ictim) (pek |fazla |sadece |anca |topu topu )?(?=(\d|bir |iki |uc |dort |bes |alti |yedi |sekiz ))/g, ' su ').replace(/ (yuruyerek|yurudum|kostum) (yarim|bir bucuk|bir) saat(?= )/g, ' $2 saat yurudum');
  n = n.replace(/ uyumadim(?: ayracsoz)? (\d+(?:\.\d+)?|bir|iki|uc|dort|bes|alti|yedi)( bucuk)? saat(?= )/g, ' $1$2 saat uyudum').replace(/ su icmeye cal[a-z]+/g, ' su').replace(/ adim sayac[a-z]* (\d{3,})/g, ' $1 adim').replace(/ yayla hava[a-z]*/g, ' ').replace(/ patates kizart(mis|ti|dim|dik|mislar)(?= )/g, ' patates kizartmasi').replace(/ suyum(?: da)?(?= (\d|bir |iki |uc |dort |bes |yarim ))/g, ' su');
  // "Su içtim ama topu topu 2 bardak", "su olarak 2 litreyi buldum": arada yemek yoksa miktar suyundur
  n = n.replace(/ topu topu(?= )/g, ' ').replace(/( [a-z]+| ayracsoz)? su(yu|yum)?((?: (?!bardak|litre|sise|su |ve |ile |yanin|ustun)[a-z]+){1,5}) (\d+(?:\.\d+)?|yarim|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)( bucuk)? (bardak|litre|lt|sise)(?:yi|i)?(?= )/g, (h, once, ek, ara, a, b, u) => (/^ (bardak|litre|lt|sise|kupa|portakal|elma|visne|nar|limon|salgam|tursu|meyve|domates|havuc|et|tavuk|kemik|uzum|seftali|kayisi|maden|limonlu|\d+)$/.test(once || '') || ara.trim().split(' ').some((x) => !DUR.has(x) && x !== 'ayracsoz' && !EYLEM.test(x) && (FIIL.test(x) ? false : tanir(x) || OGUNLER.some(([, re]) => re.test(x)))) ? h : `${once || ''} ${a}${b || ''} ${u} su ayracsoz`));
  n = n.replace(/ (haslanmis|haslama|kozlenmis|izgara|sahanda|taze|firinda|kizarmis) (\d+|bir|iki|uc|dort|bes|alti) (?=[a-z])/g, ' $2 $1 ').replace(/ sis ciger(?! sis)(?= )/g, ' sis ciger sis').replace(/ [a-z]+l[iu] olan[a-z]*/g, ' ').replace(/ adim(im|larim)( var)?(?= )/g, ' adim').replace(/ (basket|spin|futbol|voleybol|tenis)[a-z]* (antrenmani|dersi|maci) (\d+) (dakika|dk|saat)(?= )/g, ' $3 $4 $1');
  n = n.replace(/ seker(e|i|den) (dikkat|kes|birak|uzak)[a-z]*/g, ' ').replace(/ [a-z]+ (?:da |de )?(?:oyle|boyle) ic(iyorum|erim)(?= )/g, ' ').replace(/ (kahve|cay|yemek|sigara) molasi[a-z]*/g, ' ').replace(/ (\d+ |iki |uc |dort )?(cesit )?tatli[a-z]* gorunce/g, ' ').replace(/ pilav ustu(?! doner)(?= )/g, ' ').replace(/ kova (patlamis )?misir/g, ' kase patlamis misir').replace(/ (\d+) bin (\d{3})(?= adim)/g, (h, a, b) => ` ${+a * 1000 + +b}`);
  // "2 şekerli 3 çay", "çay 4 bardak iki şekerli": şeker çayın niteliğidir, ayrı yiyecek değil
  { const S = '(\\d+|bir|tek|iki|uc|dort|orta|az|cok|birer|ikiser|ucer)'; const C = '(cay|kahve|turk kahvesi|nescafe)(?:i|dan|la)?'; const seker = (x) => (/^(\d+|uc|dort|iki|cok|ikiser|ucer)$/.test(x) && x !== '1' ? 'cok sekerli' : /^(orta|az)$/.test(x) ? `${x} sekerli` : 'sekerli'); n = n.replace(new RegExp(` ${S} seker(?:li)? (\\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz)( bardak| fincan| kupa)? ${C}(?= )`, 'g'), (h, a, b, u, c) => ` ${b}${u || ''} ${seker(a)} ${c}`).replace(new RegExp(` ${C}((?: ayracsoz)?(?: (?:\\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz)(?: bardak| fincan| kupa| tane)?)?) (?:${S} |hepsi )?sekerli(?= (ayracsoz|yanin|ve|ile|bir|ictim|\\d)|$)`, 'g'), (h, c, m, a) => `${m} ${seker(a || 'tek')} ${c}`); }
  n = n.replace(/ (dun )?(aksam|gece|ogle|oglen|dun)(dan|den) (kalan|kalma|artan)(?= )/g, ' ');
  const al = (re, f) => { for (let i = 0; i < 4; i++) { const m = n.match(re); if (!m) return; f(m); n = `${n.slice(0, m.index)} ayracsoz ${n.slice(m.index + m[0].length)} `; } };
  const sc = (x) => sayilariCevir(x); n = ` ${n.trim()} `; { const c = n.replace(/(^| )(bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli)(?= (bucuk |bin |yuz )?(saat|dakika|dk|adim|bin adim|litre|lt))/g, (h) => h); n = ` ${c.trim().split(' ').length && /(saat|dakika|dk|adim|litre|lt)/.test(c) ? c.replace(/((?:(?:bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan|yuz|bin|bucuk|yarim) )+)(?=saat|sa |dakika|dk|adim|litre|lt)/g, (h) => `${sc(h.trim())} `) : c} `; }
  al(UYKU, (m) => { o.uyku = { soz: m[1].trim(), saat: +m[2] + (m[3] ? 0.5 : 0) + (m[4] ? +m[4] / 60 : 0) }; }); al(ADIM, (m) => { o.adim = Math.round(+m[2] * (m[3] ? 1000 : 1)); }); al(HAREKET, (m) => { o.hareket.push(m[1].trim()); });
  // Kartta gösterilen söz kullanıcının yazdığı hâliyle durur ("beğendili"), sadeleşmişiyle değil
  const yazi = new Map(); for (const x of String(metin).toLocaleLowerCase('tr').split(/[\s,;:!?()]+/)) { const y = norm(x); if (y) { yazi.set(y, x.replace(/[.]+$/, '')); const z = duzeltSoz(y); if (!yazi.has(z)) yazi.set(z, x); } } const asil = (x) => String(x).split(' ').map((y) => yazi.get(y) || y).join(' ');
  const w0 = n.trim().split(/\s+/); const w = w0.map(duzeltSoz); const ev = []; let i = 0; let fiil = 0;
  while (i < w.length) {
    const s = w[i]; const kalan = w.slice(i, i + 4).join(' ');
    if (s === 'ayracsoz' || (AYIR.has(s) && !(s === 'ile' && false))) { ev.push({ t: 'S', sert: s === 'ayracsoz', soz: s }); i++; continue; }
    const y = yemekBul(w, i); const og = OGUNLER.map(([id, re]) => ({ id, m: kalan.match(re) })).filter((x) => x.m).sort((a, b) => b.m[0].length - a.m[0].length)[0];
    if (og && !(y && y.n > og.m[0].trim().split(' ').length)) { const m = og.m[0].trim(); ev.push({ t: 'O', id: og.id }); i += m.split(' ').length; if (/ cayi$/.test(m) && /^(ic|2|3|\d|iki|uc|bir)/.test(w[i] || '')) ev.push({ t: 'F', id: 'cay-sekersiz', soz: 'cay', n: 1, kesin: true, son: i }); continue; }
    if (/^suyu(na|nu)?$/.test(w0[i]) && !(y && y.n > 1) && ev.at(-1)?.son === i && ['F', 'U'].includes(ev.at(-1).t)) { const p = ev.pop(); const nek = yemekBul([p.soz, 'nektari'], 0); ev.push(nek?.n === 2 ? { t: 'F', id: nek.id, soz: `${p.soz} suyu`, n: 2, kesin: true, son: i + 1 } : { t: 'U', soz: `${p.soz} suyu`, son: i + 1, hal: w0[i] !== 'suyu' }); i++; continue; }
    if (s === 'su' || s === 'suyu' || s === 'sular') { const q0 = ev.at(-1)?.t === 'Q' ? ev.at(-1) : null; const uzunAd = y && y.n > 1 && y.kesin; if (!uzunAd) { if ((q0 && !q0.bitti) || /^(ic|tuket)/.test(w[i + 1] || '') || s !== 'su' || sayiOku(w, i + 1)) ev.push({ t: 'F', id: '__su', soz: 'su', n: 1, kesin: true }); i++; continue; } }
    if (/^(dun|dunku)$/.test(s) && w[i + 1] !== 'kalan') { ev.push({ t: 'G', gun: -1 }); i++; continue; } if (/^bugun(ku)?$/.test(s)) { ev.push({ t: 'G', gun: 0 }); i++; continue; }
    if (s === 'kuru' && !(y && y.n > 1) && w[i + 1] && !/^(pilav|cacik|tursu|ayran|ayracsoz|yedim|ve|ile|ekmek)/.test(w[i + 1]) && !sayiOku(w, i + 1) && !OGUNLER.some(([, re]) => re.test(w[i + 1]))) { i++; continue; }
    if (s === 'kuru' && !(y && y.n > 1)) { ev.push({ t: 'F', id: 'kuru-fasulye', soz: 'kuru', n: 1, kesin: true }); i++; continue; }
    if (IL.test(w0[i]) && !(y && y.n > 1) && (w0[i].match(IL)[2] || /^(nin|nun|da|de|dan|den|ta|te|ya|ye|li)$/.test(w[i + 1] || '') || !y)) { i += /^(nin|nun|da|de|dan|den|ta|te|ya|ye|li)$/.test(w[i + 1] || '') ? 2 : 1; continue; }
    if (/^degil(di)?$/.test(s)) { const p = ev.at(-1); if (p && p.son === i && (p.t === 'F' || p.t === 'Q')) { ev.pop(); if (p.t === 'F' && ev.at(-1)?.t === 'Q') ev.pop(); } i++; continue; }
    if (s === 'unuttum' && ev.at(-1)?.t === 'O') { ev.push({ t: 'N' }); i++; continue; }
    if (/^birkac$/.test(s)) { const br = birimOku(w, i + 1); ev.push({ t: 'Q', adet: 3, birim: br, emin: false, son: i + 1 + (br?.n || 0) }); i += 1 + (br?.n || 0); continue; }
    if (OLUMSUZ.test(s)) { ev.push({ t: 'N', hic: /^(sey|bisey|bisi|birsey|hic|hicbir|daha|henuz)$/.test(w0[i - 1] || ''), yok: /^(yok|kalma|iste|vazgec)/.test(s) }); i++; continue; } if (FIIL.test(s)) { ev.push({ t: 'V' }); fiil++; i++; continue; }
    if (s === 'bir' && /^(sey|seyler|kac|de|da|tek)$/.test(w[i + 1] || '')) { if (/^(de|da)$/.test(w[i + 1])) ev.push({ t: 'S' }); i += 2; continue; }
    if (s === 'saat' && /^\d/.test(w[i + 1] || '')) { i += /^(te|ta|de|da|gibi|bucuk)$/.test(w[i + 2] || '') ? 3 : 2; continue; }
    const q = sayiOku(w, i);
    if (q && !(y && y.n > q.n && y.kesin && !/^(bir|1)$/.test(s))) {
      i += q.n; let q2 = null; if (/^(bir|1)$/.test(s) && (q2 = sayiOku(w, i)) && /^(iki|2)$/.test(w[i])) { q.deger = 2; q.emin = false; i += q2.n; }
      if (!q2 && /^(iki|uc|dort|bes|alti|yedi|sekiz)$/.test(s) && q.n === 1 && (q2 = sayiOku(w, i)) && q2.deger > q.deger && q2.deger - q.deger <= 2 && /^[a-z]/.test(w[i])) { q.deger = Math.round((q.deger + q2.deger) / 2); q.emin = false; q.metin = null; i += q2.n; }
      if (/^(litre|lt|l)$/.test(w[i] || '')) { ev.push({ t: 'Q', adet: q.deger, birim: { birim: 'g', gram: 1000, n: 1, anahtar: 'litre' } }); i++; continue; }
      const br = birimOku(w, i); const y2 = br && yemekBul(w, i); if (br && !(y2 && y2.n > br.n && y2.kesin)) { ev.push({ t: 'Q', adet: q.deger, birim: br, metin: q.metin, emin: q.emin, her: q.ulestir }); i += br.n; } else ev.push({ t: 'Q', adet: q.deger, birim: null, metin: q.metin, emin: q.emin, her: q.ulestir }); ev.at(-1).son = i; if (w[i] === 'daha') ev.at(-1).daha = true; continue;
    }
    if (/^(litre|lt)$/.test(s)) { ev.push({ t: 'Q', adet: 1, birim: { birim: 'g', gram: 1000, n: 1, anahtar: 'litre' } }); i++; continue; }
    const br = birimOku(w, i); if (br && !(y && y.n > br.n) && br.anahtar.length > 2) { ev.push({ t: 'Q', adet: 1, birim: br }); i += br.n; continue; }
    if (y && !(y.n === 1 && DUR.has(s) && !(s in GENEL))) { const g = y.n === 1 && GENEL[s]; ev.push({ t: 'F', id: g || y.id, soz: w.slice(i, i + y.n).join(' '), n: y.n, genel: (y.n === 1 && (s in GENEL || TURLU.has(s))) || cesitler().has(w.slice(i, i + y.n).join(' ')), kesin: y.kesin }); i += y.n; if (y.n > 1 && /^(corbasi|yemegi|tatlisi|salatasi)$/.test(w[i] || '') && !y.id.includes('+')) i++; Object.assign(ev.at(-1), { son: i, den: /[a-z]{3}[dt][ae]n$/.test(w0[i - 1]) && w0[i - 1] !== w[i - 1] }); continue; }
    if (s in GENEL) { const id = genelSec(s); if (id) { ev.push({ t: 'F', id, soz: s, n: 1, genel: true, kesin: true, son: i + 1 }); i++; continue; } }
    if (/^(izgara|haslama|kizartma|kavurma|tava|bugulama)$/.test(s) && ev.at(-1)?.t === 'F') { i++; continue; }
    if (!DUR.has(s) && s.length > 2 && !/^\d/.test(s)) { if (ANLATI.test(s) || EYLEM.test(s)) ev.push({ t: 'V', anlati: true }); else if (!KISI.test(s) && !/[a-z]{2}s[iu]z$/.test(s)) ev.push({ t: 'U', soz: s, hal: HAL.test(s), son: i + 1 }); } i++;
  }
  ev.splice(0, ev.length, ...ev.filter((e, k) => !(e.t === 'U' && e.hal && ev[k - 1]?.t !== 'Q')));
  const F = (e) => e?.t === 'F' && e.id !== '__su'; const LI = (e) => (e?.t === 'F' || e?.t === 'U') && /l[iu]$/.test(e.soz) && e.soz !== 'sucuklu' && (e.t === 'U' ? !e.soz.includes(' ') : !norm(besinler.get(e.id)?.ad || '').split(' ').includes(e.soz.split(' ').at(-1))); const uyar = (e, q) => { if (!q.birim || e?.t !== 'F') return false; if (e.id === '__su') return ['litre', 'bardak', 'sise', 'su bardagi', 'ml', 'kupa'].includes(q.birim.anahtar); const f = besinler.get(e.id); return !!f?.por.some(([a]) => norm(a).includes(q.birim.birim)); };
  // "Gözleme bir tane patatesli", "poğaça biri zeytinli biri patatesli": çeşit sonda söylenmiş
  for (let k = 1; k < ev.length; k++) { let son = k + 1; while (LI(ev[son])) son++; if (!LI(ev[k]) || ['F', 'U'].includes(ev[son]?.t) || ev[k].id === '__su') continue; if (ev[k].soz === 'yogurtlu') { Object.assign(ev[k], { t: 'F', id: 'yogurt-tam-yagli', soz: 'yogurt', kesin: true }); continue; } let j = k - 1; while (j >= 0 && (ev[j].t === 'Q' || ev[j].t === 'V' || ev[j].t === 'O' || LI(ev[j]))) j--; const a = ev[j]; if (!F(a)) continue; const kel0 = a.soz.split(' ').at(-1); const kel = [...TURLU].find((x) => kel0.startsWith(x)) || kel0; const y = TURLU.has(kel) && !/l[iu] /.test(a.soz) ? yemekBul([ev[k].soz, kel], 0) : null;
    if (y?.n === 2 && y.kesin) { if (a.cesit) { const q = ev.slice(j, k).find((e) => e.t === 'Q') || ev[j - 1]; if (q?.t === 'Q' && q.adet > 1 && !q.birim) q.adet /= 2; ev[k] = { ...ev[k], t: 'F', id: y.id, soz: `${ev[k].soz} ${kel}`, n: 2, kesin: true, genel: false, q: q?.t === 'Q' ? { t: 'Q', adet: q.adet, birim: q.birim } : null }; } else { Object.assign(a, { id: y.id, soz: `${ev[k].soz} ${kel}`, genel: false, kesin: true, cesit: true }); ev.splice(k, 1); k--; } } else { if (TURLU.has(kel) && ev[k].t === 'U') continue; ev.splice(k, 1); k--; } }
  // Miktar yemekten hemen sonra gelmiş, ardından tanınmayan söz var: "çay 3 bardak kıtlama"
  for (let k = 1; k < ev.length; k++) if (ev[k].t === 'Q' && F(ev[k - 1]) && !ev[k - 1].q && ev[k + 1]?.t === 'U' && ev[k - 2]?.t !== 'Q' && uyar(ev[k - 1], ev[k])) { ev[k - 1].q = ev[k]; ev[k].bitti = true; }
  // "Yoğurtlu makarna", "kabak çorbası": -lı sıfat ya da iyelikli tamlama tek yemektir, iki ayrı yemek değil
  for (let k = 0; k + 1 < ev.length; k++) { const a = ev[k], b = ev[k + 1]; if (a.t !== 'F' || b.t !== 'F' || a.n > 1 || a.id === '__su' || b.id === '__su') continue; const s = a.soz, z = b.soz; const sifat = /l[iu]$/.test(s) && !/^(sucuklu|brokoli)$/.test(s); const tamlama = b.n === 1 && /^(corbasi|salatasi|yemegi|boregi|kebabi|kavurmasi|puresi|koftesi|kavurma|oturtmasi|graten|dolmasi|sarmasi|tatlisi|kizartmasi|ekmegi|sotesi|guveci|pilavi|suyu|receli)$/.test(z); if (z === 'kavurma' && !sifat) { a.yak = `${s} kavurma`; ev.splice(k + 1, 1); } else if (sifat || tamlama) { b.on = `${a.on ? `${a.on} ` : ''}${s}`; ev.splice(k, 1); k--; } }
  for (let k = 1; k < ev.length; k++) if (ev[k].t === 'F' && ev[k].soz === 'patates' && ev[k - 1].t === 'F' && /burger|doner|durum|sosisli|nugget|tavuk/.test(ev[k - 1].id)) { ev[k].id = 'patates-kizartmasi'; }
  // Tanınmayan söz bir yemeğin hemen önündeyse o yemeğin niteliğidir ("beğendili tavuk sote"): en yakını alınır, tam karşılığı olmadığı söylenir
  for (let k = 0; k < ev.length; k++) if (ev[k].t === 'U') { let j = k; const l = []; while (ev[j]?.t === 'U') l.push(ev[j++].soz); if (ev[j]?.t === 'F' && l.length <= 2 && ev[j].id !== '__su') { ev[j].on = [l.join(' '), ev[j].on].filter(Boolean).join(' '); ev.splice(k, j - k); } else k = j - 1; }
  // Yemek adının ardından gelen tanınmayan tek söz de adın parçası sayılmaz; anlaşılmayanlara yazılır
  // "gılgıldak aşı 1 tabak": tanınmayan sözün ardındaki miktar da onunla gösterilir
  for (let k = 1; k < ev.length; k++) if (ev[k].t === 'Q' && !ev[k].bitti && ev[k - 1].t === 'U' && !['F', 'U'].includes(ev[k + 1]?.t)) { ev[k] = { t: 'U', soz: `${String(ev[k].adet).replace('.', ',')} ${ev[k].birim?.anahtar || 'tane'}` }; }
  { let t = []; for (const [k, e] of ev.entries()) { if (e.t === 'U') { const q = ev[k - 1]; if (!t.length && q?.t === 'Q' && q.birim && !q.bitti) { q.bitti = true; t.push(`${String(q.adet).replace('.', ',')} ${q.birim.anahtar}`); } t.push(e.soz); } else if (t.length) { o.anlasilmayan.push(t.join(' ')); t = []; } } if (t.length) o.anlasilmayan.push(t.join(' ')); }
  const l = ev.filter((e) => !['U', 'G'].includes(e.t)); { let g = 0; for (const e of ev) { if (e.t === 'G') g = e.gun; else if (e.t === 'F') e.gun = g; } o.gun = ev.some((e) => e.t === 'F') && ev.filter((e) => e.t === 'F').every((e) => e.gun === -1) ? -1 : 0; }
  // Yenmeyenler: "ekmek yemedim", "öğlen bir şey yemedim"
  for (let k = 0; k < l.length; k++) if (l[k].t === 'N') { let j = k - 1; let kac = 0; while (j >= 0 && !(kac && l[j + 1]?.id === '__su') && (['F', 'Q'].includes(l[j].t) || (l[k].yok && !kac && l[j].t === 'S' && !l[j].sert)) && !(l[k].yok && kac && l[j].t === 'F')) { if (l[j].t === 'F') kac++; j--; } if (l[j]?.t === 'O' && !kac) { o.atlanan.push(l[j].id); l[j].atla = true; }
    if (!kac && !l[k].hic && l[j]?.t !== 'O' && j === k - 1) { let g = j; let sert = 0; let an = false; while (g >= 0 && l[g].t !== 'F' && l[g].t !== 'O' && !(l[g].t === 'V' && !l[g].anlati)) { if (l[g].t === 'V') an = true; if (l[g].t === 'S' && l[g].sert) sert++; g--; } if (F(l[g]) && an && !l[g].q && l[g - 1]?.t !== 'Q' && sert < 3 && g < j) { l.splice(k, 1); l.splice(g, 1); k = g - 1; continue; } } // "baklava getirmiş, dokunmadım"
    l.splice(j + 1, k - j); k = j + 1; }
  // Miktarın sahibi
  const Y = (e) => e?.t === 'F';
  { // "yumurta 2 ekmek 1 çay 1": bir dilimde her yemeğin ardından miktarı geliyorsa hepsi arkadan bağlanır
    let bas = 0; const kes = (son) => { const d = l.slice(bas, son).filter((e) => e.t === 'F' || e.t === 'Q'); if (d.length >= 2 && d.length % 2 === 0 && d.every((e, j) => e.t === (j % 2 ? 'Q' : 'F'))) for (let j = 0; j < d.length; j += 2) { d[j].q = d[j + 1]; d[j + 1].bitti = true; } bas = son + 1; };
    for (let k = 0; k <= l.length; k++) if (k === l.length || l[k].t === 'O' || (l[k].t === 'S' && l[k].sert)) kes(k); }
  for (let k = 0; k < l.length; k++) { const q = l[k]; if (q.t !== 'Q' || q.bitti) continue; const p = l[k - 1]; if (F(p) && p.den && !p.q) { p.q = q; q.bitti = true; } else if (q.daha) { let g = k - 1; while (g >= 0 && l[g].t !== 'F' && l[g].t !== 'O') g--; const e = l[g]; const eq = F(e) && (e.q || l.slice(Math.max(0, g - 1), k).find((z) => z.t === 'Q' && z !== q)); if (eq && (eq.birim?.anahtar || null) === (q.birim?.anahtar || null) && !F(l[k + 1])) { eq.adet += q.adet; q.bitti = true; } } }
  for (let k = 0; k < l.length; k++) { const q = l[k]; if (q.t !== 'Q' || q.bitti) continue; let g = k - 1; let fiilli = false; while (g >= 0 && l[g].t === 'V') { g--; fiilli = true; } const once = Y(l[g]) && !l[g].q ? l[g] : null; const sonra = l[k + 1];
    const arka = once && F(once) && q.birim && uyar(once, q) && (l[k + 2]?.t === 'Q' || sonra?.soz === 'yogurt' || l[k - 2]?.arka); if (Y(sonra) && !sonra.q) { if (once && uyar(once, q) && (!uyar(sonra, q) || arka)) { once.q = q; q.bitti = true; q.arka = true; } else { sonra.q = q; q.bitti = true; if (once && fiilli && !uyar(sonra, q)) sonra.belirsiz = true; } }
    else if (once) { once.q = q; q.bitti = true; } else if (sonra?.t === 'Q' && !q.birim && !sonra.birim) q.bitti = true; }
  // "Tepsi kebabı yaptım akşam iki dilim yedim", "bir tabak görünce tutamadım 4 tane yedim": boşta kalan miktar az önce söylenen yemeğindir
  for (let k = 0; k < l.length; k++) { const q = l[k]; if (q.t !== 'Q' || q.bitti) continue; let g = k - 1; let gec = 0; while (g >= 0 && !Y(l[g])) { if (l[g].t === 'S' && l[g].sert) gec++; if (l[g].t === 'Q' && !l[g].bitti) gec = 9; g--; } const e = l[g]; const ye = l[k + 1]?.t === 'V' && !l[k + 1].anlati; if (Y(e) && q.daha && e.q && (e.q.birim?.anahtar || null) === (q.birim?.anahtar || null)) { e.q = { ...e.q, adet: e.q.adet + q.adet }; q.bitti = true; continue; } const tek = gec === 1 && l[k - 1]?.t === 'S' && l[k - 1].sert && (!l[k + 1] || ['S', 'O'].includes(l[k + 1].t)) && Y(l.slice(0, k - 1).filter((x) => x.t !== 'V' && x.t !== 'O').at(-1)); if (!Y(e) || gec > 1 || (gec && (e.q || !(ye || tek)))) continue; if (!e.q || ye || !l[k + 1] || l[k + 1].t === 'S') { e.q = q; q.bitti = true; if (gec) { const og = l.slice(g, k).filter((x) => x.t === 'O').at(-1); if (og) e.zorla = og.id; } } }
  for (const q of l) if (q.t === 'Q' && !q.bitti && q.birim) o.anlasilmayan.push(`${String(q.adet).replace('.', ',')} ${q.birim.anahtar}`);
  // "2'şer dilim peynir ve sucuk": üleştirme sayısı ardından gelen, miktarı yazılmamış yemeklere de geçer
  for (let k = 0; k < l.length; k++) if (F(l[k]) && l[k].q?.her) for (let j = k + 1; j < l.length && !(l[j].t === 'S' && l[j].sert) && !['V', 'O', 'Q'].includes(l[j].t); j++) if (F(l[j]) && !l[j].q) l[j].q = { ...l[k].q, her: false };
  // Öğün parça parça okunur: "sabah simit" ileriye, "tost yedim öğlen" geriye bağlanır. Öğün sözünden sonra yeni yemek başlamıyorsa öndekiler onundur
  { let simdi = null; let bekle = []; let p = []; const parcalar = []; for (const e of l) { if (e.t === 'S' && e.sert) { parcalar.push(p); p = []; } else p.push(e); } parcalar.push(p);
    for (const c of parcalar) { const o1 = c.findIndex((e) => e.t === 'O'); const f1 = c.findIndex(F); if (o1 < 0) { for (const e of c) if (F(e)) { e.ogun = simdi; if (!simdi) bekle.push(e); } continue; }
      const sonO = c.findLastIndex ? c.findLastIndex((e) => e.t === 'O') : c.map((e) => e.t).lastIndexOf('O'); const sonF = c.map((e) => F(e)).lastIndexOf(true); const ver = (z, id) => { for (const e of z) e.ogun = id; };
      let geri = false; if (f1 >= 0 && f1 < o1 && c[o1].id !== 'gun') { if (sonF < sonO && !c[sonO].atla) geri = 'hep'; else if (!c[o1].atla) { let j = o1 + 1; if (c[j]?.t === 'Q') j++; if (!(F(c[j]) && (c[j - 1].t !== 'Q' || c[j].q === c[j - 1]))) geri = 'ilk'; } }
      if (geri) { ver(bekle, c[o1].id); bekle = []; }
      if (geri === 'hep') { let z = []; for (const e of c) if (F(e)) z.push(e); else if (e.t === 'O') { ver(z, e.id); z = []; simdi = e.id; } continue; }
      for (const [j, e] of c.entries()) if (e.t === 'O') simdi = e.id; else if (F(e)) { e.ogun = geri && j < o1 ? c[o1].id : simdi; if (!e.ogun) bekle.push(e); } } for (const e of l) if (e.zorla) e.ogun = e.zorla; }
  // Aynı yemek aynı öğünde iki kez anılmışsa tek satırdır: "köfte koydum, köfteden 4 tane yedim"; "pide söyledi, 2 dilim kaşarlı pide"
  for (let a = 0; a < l.length; a++) if (F(l[a])) for (let b = a + 1; b < l.length; b++) { const x = l[a], y = l[b]; if (!F(y) || (x.ogun && x.ogun !== y.ogun) || (x.q && y.q)) continue; const kx = x.soz.split(' ').map((s) => s.slice(0, 4)), ky = y.soz.split(' ').map((s) => s.slice(0, 4)); const ara = l.slice(a + 1, b).some((e) => e.t === 'V' || e.t === 'S'); const ayni = x.id === y.id && !(x.on || y.on);
    if (ayni || (y.q && y.n < x.n && ky.every((s) => kx.includes(s)) && (ara || ky[0] === kx[0] || ky[0] === kx.at(-1)))) { x.q = x.q || y.q; x.ogun = x.ogun || y.ogun; l.splice(b, 1); b--; } else if (!x.q && x.n < y.n && x.n === 1 && kx.every((s) => ky.includes(s)) && l.slice(a + 1, b).some((e) => e.t === 'V')) { l.splice(a, 1); a--; break; }
    else if (x.q && !y.q && x.soz === 'corba' && /corbasi$/.test(y.soz) && y.n > 1) { y.q = x.q; l.splice(a, 1); a--; break; }
    else if (!x.q && y.q && y.soz === 'durum' && x.id.includes('durum')) { x.q = y.q; l.splice(b, 1); b--; }
    else if (!x.q && y.q && TURLU.has(x.soz) && y.n > 1 && kx.every((s) => ky.includes(s))) { l.splice(a, 1); a--; break; }
    else if (!(x.q && y.q) && x.soz === 'corba' && y.n === 1 && l.slice(a + 1, b).every((e) => e.t !== 'F')) { const z = yemekBul([y.soz, 'corbasi'], 0); if (z?.n === 2 && z.kesin) { Object.assign(x, { id: z.id, soz: `${y.soz} corbasi`, genel: false, q: y.q || x.q }); l.splice(b, 1); b--; } } }
  // "Sadece meyve: bir portakal": başlık olan genel ad ayrı yiyecek değildir
  for (let a = 0; a + 2 < l.length; a++) if (F(l[a]) && /^(meyve|tatli|salata|kahvalti)$/.test(l[a].soz) && !l[a].q && l[a + 1].t === 'S' && l[a + 1].sert && (F(l[a + 2]) || (l[a + 2].t === 'Q' && F(l[a + 3])))) { l.splice(a, 1); }
  const f0 = l.filter(Y); { const ilk = f0.find((e) => e.ogun)?.ogun; for (const e of f0) if (!e.ogun) { e.ogun = ilk === 'ogle' ? 'kahvalti' : ilk && ilk !== 'gun' ? ilk : null; e.ogunsuz = true; } }
  o.ogunler = [...new Set(l.filter((e) => e.t === 'O').map((e) => e.id))]; o.fiil = fiil;
  for (const e of f0) {
    if (e.id === '__su') { const q = e.q; o.su += Math.round(!q ? 200 : q.birim?.birim === 'g' ? q.adet * q.birim.gram : q.adet * (q.birim?.gram || 200)); continue; }
    const k = kalemYap(e.id, e.q, e.ogun === 'gun' ? 'ara' : e.ogun); if (!k) continue;
    if (e.id === 'cay-sekerli' || !(k.mik > 0) || k.g > 5000) { if (k.g > 5000) { o.anlasilmayan.push(`${e.q?.adet || ''} ${e.soz}`.trim()); continue; } }
    o.kalemler.push({ ...k, soz: asil(e.soz), ...(e.q ? { q: { adet: e.q.adet, birim: e.q.birim || null, metin: e.q.metin } } : {}), ...(e.genel ? { genel: true } : {}), ...(e.on || e.yak ? { yakin: asil(e.yak || `${e.on} ${e.soz}`) } : {}), ...(e.ogunsuz || e.ogun === 'gun' ? { ogunBelirsiz: true } : {}), ...(e.belirsiz || e.q?.emin === false ? { mikBelirsiz: true } : {}), ...(e.genel || e.on || e.yak || !e.kesin ? { sec: secenekler(k.fid) } : {}) });
  }
  o.anlasilmayan = o.anlasilmayan.map(asil); return o;
}
/** Tek öğünlük eski giriş mi, bütün gün mü? En az iki öğün, ya da yemekle birlikte su, hareket, uyku, adım */
/** Kayda çevrilmeyecek sözler: kusma, bayılma, ilaç, kendine zarar; bu cümle kendi cevabını alır */
const AGIR = /(^| )(kus(tum|tu|uyor[a-z]*|mak[a-z]*|acag[a-z]*)|bayil(dim|di|mis[a-z]*)|kanad[a-z]*|kanama[a-z]*|zehir[a-z]*|oldur[a-z]*|olmek|intihar[a-z]*|nefes[a-z]*|carpinti[a-z]*|agri[a-z]*|agrid[a-z]*|ilac[a-z]*|hap(im|lar[a-z]*|i)?|insulin[a-z]*|muhsil[a-z]*|laksatif|cikardim)( |$)/;
export function gunSozu(metin, o = null) {
  const n = norm(metin); if (n.split(' ').length < 6 || AGIR.test(n.replace(/imam bayildi/g, ''))) return null; const r = o || gunCoz(metin); const og = r.ogunler.filter((x) => x !== 'gun').length; const ek = (r.su ? 1 : 0) + r.hareket.length + (r.uyku ? 1 : 0) + (r.adim ? 1 : 0);
  if (/\?\s*$/.test(metin) || /(^| )(ne|kac|nasil|neden|niye|mi|mu|misin|musun|olur|yesem|yiyeyim|yemeliyim|oner|onerir|yesek|yerim|yiyecegim|yicem|icecegim)( |$)/.test(n.replace(/allah ne verdiyse|(girer|kaydeder|yazar|ekler) misin/g, '').split(' ').slice(-5).join(' '))) return null;
  if (!r.kalemler.length || (!r.fiil && og < 2)) return null; return (og >= 2 && r.kalemler.length >= 2) || (r.kalemler.length >= 1 && ek >= 1 && og + ek >= 2 && r.kalemler.length + ek >= 3) || (r.kalemler.length >= 5 && og >= 1 && ek >= 1) ? r : null;
}

// ---------- Onay kartı ----------
const litre = (ml) => (ml >= 1000 ? `${ondalik(Math.round(ml / 100) / 10)} litre` : `${sayi(ml)} ml`);
let no = 0;
/** Çözülen günden kart verisi; t: hangi gün */
export function gunKarti(o, s, bugun) {
  const t = o.gun === -1 ? gunEkle(bugun, -1) : bugun; const cek = (soz) => { try { const r = komutCevabi(soz, s, { b: {}, bugun, et: null, saat: 12 }); return r?.w?.eylem?.islemler?.[0] || null; } catch { return null; } };
  const hareket = o.hareket.map((h) => { const x = cek(/(dim|dum|tim|tum|dik|duk)( |$)/.test(h) ? h : `${h} yaptim`); return x?.op === 'hareket' ? { ...x.kayit, soz: h } : null; }).filter(Boolean); const u = o.uyku ? cek(`dun gece ${o.uyku.saat} saat uyudum`) : null;
  const ogunsuz = (k) => (k.ogun ? k : { ...k, ogun: 'ara', ogunBelirsiz: true }); const anlasilmayan = [...o.anlasilmayan, ...o.hareket.filter((h) => !hareket.some((x) => x.soz === h))];
  return { tip: 'gunKart', eid: `g${Date.now().toString(36)}${(no++).toString(36)}`, t, bugun, kalemler: o.kalemler.map(ogunsuz).sort((a, b) => OGUN_SIRA.indexOf(a.ogun) - OGUN_SIRA.indexOf(b.ogun)), su: Math.min(6000, o.su), hareket, adim: o.adim && o.adim <= 100000 ? o.adim : null, uyku: u?.op === 'uyku' ? u.kayit : null, anlasilmayan: anlasilmayan.slice(0, 8), durum: 'bekliyor' };
}
/** Kartın o anki hâlinden yazılacak işlemler; "Geri al" hepsini birden geri alır */
export function gunIslemleri(w) {
  const kopya = (k) => Object.fromEntries(Object.entries(k).filter(([a]) => ['fid', 'ad', 'g', 'por', 'mik', 'k', 'p', 'c', 'f', 'l', 's'].includes(a)));
  return [...w.kalemler.map((k) => ({ op: 'kalemEkle', t: w.t, ogun: k.ogun, kalem: kopya(k) })), ...(w.su ? [{ op: 'su', t: w.t, ml: w.su }] : []), ...(w.hareket || []).map(({ soz, ...k }) => ({ op: 'hareket', t: w.t, kayit: k })), ...(w.adim ? [{ op: 'adim', t: w.t, adim: w.adim }] : []), ...(w.uyku ? [{ op: 'uyku', kayit: w.uyku }] : [])];
}
export const gunKcal = (w) => w.kalemler.reduce((a, k) => a + k.k, 0);
const kisa = (x) => `${Math.round(x * 100) / 100}`.replace('.', ',');
/** "2 adet", "1,5 porsiyon", "150 g" */
export function miktarYaz(k) { if (k.por === 'gram') return `${sayi(k.mik)} g`; const m = k.por.match(/^(\d+) (.*)$/); return m ? `${kisa(k.mik * +m[1])} ${m[2].replace(/ \(.*\)$/, '')}` : k.mik === 1 ? k.por.toLocaleLowerCase('tr') : `${kisa(k.mik)} × ${k.por.toLocaleLowerCase('tr')}`; }
function ozet(w) { const og = OGUN_SIRA.filter((o) => w.kalemler.some((k) => k.ogun === o)); const l = [w.kalemler.length ? `${w.kalemler.length} yiyecek içecek` : null, w.su ? `${litre(w.su)} su` : null, w.adim ? `${sayi(w.adim)} adım` : null, w.hareket?.length ? 'hareketin' : null, w.uyku ? 'uykun' : null].filter(Boolean); return { og, l }; }
/** Bütün gün cevabı: { niyet, metin, w } */
export function gunCevabi(o, s, { bugun, eski = null, metin = null } = {}) {
  const w = o.tip === 'gunKart' ? o : gunKarti(o, s, bugun); const { og, l } = ozet(w); const gunu = w.t === w.bugun ? 'Gününü' : 'Dününü';
  const v = s.gunler?.[w.t]?.ogun; const bak = []; if (!eski && og.some((x) => v?.[x]?.length)) bak.push('Daha önce yazdıkların duruyor, bunlar üstüne eklenir.'); if (!eski && (w.anlasilmayan.length || w.kalemler.some((k) => k.yakin))) bak.push('Emin olamadığım yerleri kartta gösterdim.');
  const top = gunKcal(w); return { niyet: 'yazKayit', metin: [metin || `${gunu} öğünlere ayırdım: ${l.join(', ')}, toplam ${sayi(top)} kcal.`, ...bak, eski ? null : 'Doğruysa “Kaydet” düğmesine dokun; bir satırı düzeltmek için üstüne dokun.'].filter(Boolean).join(' '), w, kartlar: [], ciplar: [], eylemler: [], tepki: 'mutlu', adimlar: ['Cümleni öğünlere böldüm', 'Miktarları yemeklere bağladım', 'Toplamı hesapladım'] };
}
/** Kart açıkken yazılan düzeltme: "sarmayı çıkar", "çorba 2 kase", "pastayı ara öğüne al", "bir de ayran içtim", "su 2 litre" */
KART_DUZELT.gunKart = (ham, n0, k, s) => {
  const w = structuredClone(k.w); if (!w) return null; const n = sadelestirZ(ham); if (n.split(' ').length > 10 || /(^| )(kac|nasil|neden|nedir|ne|mi|mu|yiyeyim|yesem)( |$)/.test(n) || AGIR.test(n)) return null; const o = gunCoz(ham); if (o.anlasilmayan.length || gunSozu(ham, o)) return null; const son = (x) => norm(x.replace(/ \(.*\)/, '')).split(' ');
  const bul = (z) => { const i = w.kalemler.findIndex((x) => x.fid === z.fid); if (i >= 0) return i; const a = norm(z.soz || z.ad).split(' ').map((q) => q.slice(0, 5)); return w.kalemler.findIndex((x) => { const b = [...son(x.ad), ...norm(x.soz || '').split(' ')].map((q) => q.slice(0, 5)); return a.every((q) => b.includes(q)); }); };
  const don = (m) => (w.kalemler.length || w.su || w.adim || w.uyku || w.hareket?.length ? { ...gunCevabi({ ...w, eid: `g${Date.now().toString(36)}${(no++).toString(36)}` }, s, { bugun: w.bugun, eski: true, metin: m }), islem: { dugme: 'vazgec', eid: k.eid } } : null); const top = () => `Toplam ${sayi(gunKcal(w))} kcal.`;
  const kl = o.kalemler; const og = o.ogunler.filter((x) => x !== 'gun').at(-1);
  if (/(^| )(sil|cikar|cikart|kaldir|yemedim|icmedim|yoktu|olmasin)( |$)/.test(n)) { if (/(^| )su(yu)?( |$)/.test(n) && w.su) { w.su = 0; return don('Suyu çıkardım.'); } const z = kl.length ? kl : gunCoz(ham.replace(/yemedim|içmedim|icmedim|yoktu/giu, '')).kalemler; const l = z.map(bul).filter((i) => i >= 0); if (!l.length) return null; const ad = l.map((i) => adYalin(w.kalemler[i])); w.kalemler = w.kalemler.filter((_, i) => !l.includes(i)); return don(`${ad.join(', ')} çıktı. ${top()}`); }
  if (o.su && !kl.length) { w.su = /(^| )(daha|de|da|ekle)( |$)/.test(n) ? w.su + o.su : o.su; return don(`Suyu ${litre(w.su)} yaptım.`); }
  if (!kl.length) return null; const ek = /(^| )(bir de|bi de|birde|bide|ayrica|ekle|daha|unuttum|yaninda|yanina)( |$)/.test(n) || /(yedim|ictim)$/.test(n); const l = [];
  if (og && /(^| )(al|tasi|koy|yaz|olacak|olsun|kaydir)( |$)/.test(n) && kl.every((z) => bul(z) >= 0)) { for (const z of kl) { const x = w.kalemler[bul(z)]; x.ogun = og; delete x.ogunBelirsiz; l.push(adYalin(x)); } w.kalemler.sort((a, b) => OGUN_SIRA.indexOf(a.ogun) - OGUN_SIRA.indexOf(b.ogun)); return don(`${l.join(', ')} ${{ kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' }[og]} geçti.`); }
  for (const z of kl) { const i = bul(z); if (i >= 0 && !(ek && og && w.kalemler[i].ogun !== og)) { const x = w.kalemler[i]; const y = x.fid === z.fid || z.genel || !z.soz.includes(' ') ? kalemYap(x.fid, z.q || null, og || x.ogun) : { ...z, ogun: og || x.ogun, yakin: null }; w.kalemler[i] = { ...x, ...y }; l.push(`${adYalin(y)} ${miktarYaz(y)}`); } else if (ek || og) { w.kalemler.push({ ...z, ogun: z.ogun || og || w.kalemler.at(-1)?.ogun || 'ara' }); l.push(`${adYalin(z)} eklendi`); } }
  if (!l.length) return null; w.kalemler.sort((a, b) => OGUN_SIRA.indexOf(a.ogun) - OGUN_SIRA.indexOf(b.ogun)); return don(`Düzelttim: ${l.join(', ')}. ${top()}`);
};
