// Üzgün ya da kaygılı konuşma: sohbet boyunca hava hatırlanır (b.hz), konu dağılmaz, şaka yapılmaz, ekran ve besin bilgisi araya girmez.
// Güvenlik cevaplarına dokunmaz. Sözler js/zeka/gundelik.json "genel.baglam" hz-* altındadır; çağıran js/mebraBaglam.js.
import { gundelikGenel, SEVINC, gunSoru } from './mebraGundelik.js';

const YAKIN = 'ann?e|bab[ay]|ded[ei]|nine[a-z]|anneann|babaann|esim|karim|kocam|kardes|abi|abla|amca|dayi|teyze|halam|kizim|oglum|cocu[gk]|bebe[gk]|arkadas|kuzen|yenge|enist|nisanli|sevgili|kayinp|kayinv';
const HASTA = new RegExp(`(^| )(${YAKIN})[a-z]*( [a-z]+){0,4} (hastane|yogun bakim|ameliyat|serum|kanser|felc gecir|ambulans|yatir|kemoterapi|tedavi)|yogun bakim[a-z]* (al|yat|kald)|ameliyata al(in|di)|hastanede (yatiyor|bekli|kaliyo)`);
const YAS = new RegExp(`(^| )(vefat|cenaze|topraga ver|rahmetli)|(^| )(${YAKIN}|kedi|kopeg|onu)[a-z]*( [a-z]+){0,2} (kaybett|gomd)`); const OLDU = /(^|\s)(öldü|ölmüş|ölmüştü|öleli|ölümü)([\s.,!…]|$)/i;
const ISI = /(calis|staj|hemsire|gorev|nobet|dogum|film|dizi|roman|oyun|mac)/; // hastanede çalışan arkadaş, dizide ölen kişi
const AYRI = /(^| )(ayrildik|ayrildi benden|terk et(ti|mis)|birakti beni|bosaniyo[a-z]*|bosandik|aldat(ti|iyor|mis|ildim)|sevgilim(le|den) ayri[a-z]*|nisani attik)( |$)/;
const YALNIZ = /(^| )(yalniz(im|lik|ligim)?|kimsem|yapayalniz)( [a-z]+){0,2} (hissed|yok|kaldim|cok)|(^| )(cok |yapa)?yalnizim( |$)|kimse(yle)? (konusasim|yok|aramiyo|sormuyo)|arayan soran/;
const OLMADI = /(sinav[a-z]*|ders[a-z]*|mulakat[a-z]*|ehliyet[a-z]*|kpss|yks|tus|ales)( [a-z]+){0,2} (gecemedim|kaldim|olmadi|kotu gecti|berbat|yapamadim|kazanamadim)|(hicbi|hic bi)[a-z]*( [a-z]+){0,2} (beceremi|yapamiyo|basaramiyo)|isten (cikar|kov|at)(il)?[a-z]*|kovuldum/;
const GENEL = /(keyfim|moralim|hevesim|tadim) (hic )?(yok|bozuk|kacti|kacik|sifir)|hic keyfim|cok (uzgunum|kotuyum|mutsuzum|bunaldim|daraldim)|mutsuzum|icim (daraliyo|sikiliyo|kan agl|buruk)|agla(dim|yasim|yip dur|mak istiyo)|canim (cok |hic )?(sikkin|sikiliyo|yaniyo|aciyo|bisey istemiyo)|icim hic( bi| bir)? (sey|bisey) istemiyo/;
const IYILESTI = /(^| )(iyi haber|taburcu|hastaneden cikti|ameliyattan (iyi )?cikti|cikti ameliyattan|ameliyat[a-z]* (iyi|guzel) (gecti|gecmis)|uyandi (cok sukur|sonunda)|atlatti(k)?|durumu iyi|gectim( |$)|kabul edildim|baristik|duzeldi|keyfim yerinde|daha iyiyim|iyi geldi|rahatladim|guldurdun)|(ha){3,}|😂|🤣/u;
const TUR = [['yas', YAS], ['hasta', HASTA], ['ayrilik', AYRI], ['olmadi', OLMADI], ['yalniz', YALNIZ], ['genel', GENEL]];
/** Bu sözden sonra konuşmanın havası: { t: tür, s: kalan ağırlık, i: kaçıncı söz } ya da null */
export function huzunHavasi(n, metin, b, ton = 'n') {
  const e = b.hz || null; if (SEVINC.test(n) || IYILESTI.test(n) || IYILESTI.test(metin)) return null;
  let t = TUR.find(([, re]) => re.test(n))?.[0]; if (!t && OLDU.test(metin) && new RegExp(`(^| )(${YAKIN}|kedi|kopeg)`).test(n)) t = 'yas'; if ((['hasta', 'yas'].includes(t) && ISI.test(n)) || /(^| )(sandim|sanmistim|sandik|az kalsin|neyse ki|kurtuldum)( |$)/.test(n)) t = null; if (t) return { t: e && t === 'genel' ? e.t : t, s: 6, i: e ? e.i + 1 : 0, ilk: !e || e.t !== t };
  return e && e.s > 1 ? { t: e.t, s: e.s - 1, i: e.i + 1, ilk: false } : null;
}

// Üzgün konuşmanın içindeki sözün kendi karşılığı
const SOZ = [
  ['hz-dua', /(^| )(dua|dualar[a-z]*|insallah|hayirlisi|umarim|allah (buyuk|korusun|yardim))( |$)/],
  ['hz-bakim', /(yemek|bisey|bir sey|hicbir sey|lokma|kahvalti|agzima)( [a-z]+){0,2} (yiyemedim|yemedim|yiyemiyo[a-z]*|yiyesim|koymadim|gecmiyo[a-z]*|yemiyo[a-z]*)|istahim (yok|kacti|kesildi)/], ['hz-uyku', /(uyku|uyuyama|uyumadim|uyuyamadim|gozume uyku|uykusuz)[a-z]*/],
  ['hz-korku', /(korku|korkar|cekini|gerili|endise|kaygi|ya (olursa|bisey|bir sey|kotu))[a-z]*|(yarin|sabah|nasil)( [a-z]+){0,3} (gidic|gidec|gidece|yuzune|bakac|bakic|cikac|cikic|anlatic|anlatac|soylic|soylicem|soyleyec)[a-z]*/],
  ['hz-caresiz', /(ne|nasil) (yapac|yapic|yapca|edec|edic|olac|olca)[a-z]*|bilmiyo(rum|m)|bilemiyo|istemiyo(rum|m) artik|devam edemi|gucum (yok|kalmadi)|pes (ed|et)|birakasim|m[iu] acaba$/],
  ['hz-suc', /(benim|hep benim) (suc|yuzum)|keske|benim hatam|beceriksiz|basarisiz|yetemi|ise yaramaz/],
  ['hz-gecer', /(^| )(neyse|gecer|bosver|aman|idare ed)[a-z]*( |$)/],
  ['hz-sagol', /(^| )(sagol|sag ol|tesekkur|eyvallah|iyi ki varsin|dinledigin|dinledin)[a-z]*( |$)/],
  ['hz-bekle', /(bekli|haber|yarin konus|sonuc[a-z]* cik|doktor[a-z]* (yarin|sabah|aksam|dedi|soyle|gel)|kapida|koridor)[a-z]*/],
];
const EMOJI = /\p{Extended_Pictographic}/u; const OLUM = /(başın(ız)? sağ olsun|rahmet|uğurla|özlem|veda)/i;
const BILGILI = new Set(['danisma', 'bilgi', 'uygulama', 'uygulamaSec', 'belirsiz', 'bilinmeyen', 'netlestir', 'bilemem', 'motivasyon', 'moral', 'zafer', 'elestiri', 'bugunNe', 'kendiVerin', 'yanlisAnlama', 'tarifOner', 'malzemeTarif', 'ozet', 'danismaMenu', 'mutfakSecim', 'gundelik', 'yorgun', 'sagol', 'tesekkur', 'iltifat', 'masumDeyim', 'zararsizBelirti']);
const ACIK_IS = /(^| )(kac kalori|kalori|protein|kilom|adimim|su (ekle|ictim)|ne pisir|tarif|nerede|nereden|ekran|ayar|kaydet|grafik|hedefim|ogun|menu|saka|fikra|bilmece|oyun)/;

/** Üzgün konuşmada cevabı gözden geçirir: null dönerse eldeki cevap kalır. sec: tekrarsız seçici */
export function huzunCevabi(n, c, hz, sec, bakUygun) {
  if (!hz || !BILGILI.has(c.niyet) || c.acil || c.w?.acil || ACIK_IS.test(n)) return null; const G = gundelikGenel().baglam; const al = (ad) => (G[ad] ? sec(ad, G[ad]) : null);
  const g = c.niyet === 'gundelik' ? c.baglam?.gd : null; const oluCevap = OLUM.test(c.metin) && hz.t !== 'yas';
  if (hz.ilk && ['hasta', 'yas'].includes(hz.t)) return hz.t === 'yas' && g?.id === 'yas' ? null : al(`hz-${hz.t}0`);
  const pay = +(g?.ky?.match(/\d$/)?.[0] ?? 0); const yerinde = g && g.ton === '-' && !oluCevap && !EMOJI.test(c.metin) && /^(c|ak)/.test(g.ky || '') && pay >= (g.ky[0] === 'a' && hz.t === 'ayrilik' && g.id === 'ayrilik' ? 2 : 3);
  if (yerinde && !(hz.t === 'hasta' && !['anne-baba-hasta', 'cocuk-hasta', 'yas', 'sonuc-bekle'].includes(g.id))) return null;
  { const s = SOZ.find(([, re]) => re.test(n))?.[0]; if (s === 'hz-dua') return al(s); }
  if (!g && gunSoru(n) && bakUygun) return null; // açık ve yerinde bir soru
  if (hz.ilk && !oluCevap && g && !EMOJI.test(c.metin) && g.ton !== '+') return null;
  const s = SOZ.find(([, re]) => re.test(n))?.[0]; if (s && !(s === 'hz-bekle' && !['hasta', 'olmadi'].includes(hz.t))) return al(s);
  return al(`hz-${hz.t}`) || al('hz-genel');
}
/** Üzgün konuşmada şaka, oyun ve bilmece düğmesi gösterilmez */
export const huzunCip = (l) => (l || []).filter((x) => !/(şaka|bilmece|oyun|fıkra|türkiye turu|zafer|meydan)/i.test(typeof x === 'string' ? x : x.ad || x.metin || ''));
