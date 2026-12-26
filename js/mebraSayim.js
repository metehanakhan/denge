// "Kaç ürün var", "tatlılarda ne var", "market ürünleri hariç", "hepsini say" (kullanıcı isteği, 26 Aralık). Hiçbir sayı elle yazılmaz: ürünler
// foods.js'ten, raflar katalogAgac.js'ten, tarifler ve menüler kendi listelerinden sayılır; yeni parti girince sayı kendiliğinden değişir.
// Çiğ malzeme rafta ve aramada görünmez; sayıya girer ama ayrıca söylenir, örnek ve sıralamada geçmez. Şakalar js/mebraEspri.js SAYIM.
import { FOODS, pismemis } from './foods.js';
import { UST, UST_BY, agacKur, sirala, markalar } from './katalogAgac.js';
import { yemekGorseli } from './yemekGorsel.js';
import { tarifListesi } from './mebraTarif.js';
import { MENULER } from './menuler.js';
import { sadelestirZ } from './mebraZeka.js';
import { sayi } from './ui.js';
import { yalin, EK, tutar } from './yalinAd.js';
import { sayimEspri } from './mebraEspri.js';

export const PARCA = 24;
const paketli = (b) => b.barkod !== undefined;
let AG = null, agBoy = 0, SAY = null;
export function agac() { if (!AG || agBoy !== FOODS.length) { AG = agacKur(FOODS); agBoy = FOODS.length; SAY = null; } return AG; }
/** Bütün sayılar; liste büyüyünce yeniden sayılır */
export function sayimlar() {
  agac(); if (SAY) return SAY; const m = FOODS.filter(paketli), y = FOODS.filter((b) => !paketli(b));
  const zincir = y.filter((b) => b.marka).length;
  return (SAY = { toplam: FOODS.length, market: m.length, yemek: y.length, zincir, cig: y.filter(pismemis).length, cigPaket: m.filter(pismemis).length, tahmini: m.filter((b) => b.th).length, etiket: m.filter((b) => !b.th).length, marka: new Set(m.map((b) => b.marka).filter(Boolean)).size, markalar: markalar(m).slice(0, 5),
    tarif: tarifListesi().length, menu: MENULER.length, resimYemek: new Set(y.map((b) => yemekGorseli(b.id)?.kucuk).filter(Boolean)).size, resimMarket: new Set(m.map((b) => b.gt).filter(Boolean)).size });
}
const RAFLAR = UST.filter((u) => !u.ikincil && !u.derleme);
/** Rafın kayıtları; tur: null hepsi, 'yemek' paketsiz, 'urun' paketli. Önce yemekler, sonra market ürünleri */
export function rafAl(ust, alt = null, tur = null) {
  const r = agac().raf.get(ust); if (!r) return []; const l = [...new Set(alt ? r.get(alt) || [] : [...r.values()].flat())]; const s = (x) => sirala(x, 'oneri');
  return [...(tur === 'urun' ? [] : s(l.filter((b) => !paketli(b)))), ...(tur === 'yemek' ? [] : s(l.filter(paketli)))];
}
export const raflar = (tur = null) => RAFLAR.map((u) => ({ id: u.id, ad: u.kisa || u.ad, n: rafAl(u.id, null, tur).length })).filter((x) => x.n);
export const altRaflar = (ust, tur = null) => (UST_BY.get(ust)?.alt || []).map(([id, ad]) => ({ id, ad, n: rafAl(ust, id, tur).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
export const rafAdi = (ust, alt) => (alt ? UST_BY.get(ust).alt.find(([a]) => a === alt)?.[1] : null) || UST_BY.get(ust)?.ad || '';

// ---------- Sözden raf: adlar ağacın kendisinden; aynı ad iki raftaysa kalabalık olan ----------
const tekil = (w) => w.replace(/(lar|ler)[iı]?$/, '');
const SABIT = { peynir: ['sarkuteri', 'peynir'], ekmek: ['ekmek', null], sut: ['sut', null], yogurt: ['sut', 'yogurt'], kahve: ['icecek', 'kahve'], cay: ['icecek', 'cay'], corba: ['ev', 'corba'], 'ev yemek': ['ev', null], 'fast food': ['fastfood', null], kuruyemis: ['atistirmalik', 'kuruyemis'], cips: ['atistirmalik', 'cips'], sos: ['diger', 'sos'], konserve: ['diger', 'konserve'], meyve: ['meyve', 'meyve'], sebze: ['meyve', 'sebze'], salata: ['salata', 'salata'], meze: ['salata', 'meze'], bowl: ['salata', 'bowl'], kebap: ['fastfood', 'kebap'], doner: ['fastfood', 'kebap'], balik: ['ev', 'balik'], tavuk: ['ev', 'tavuk'], pilav: ['ev', 'pilav'], makarna: ['ev', 'pilav'], borek: ['ev', 'borek'], pasta: ['tatli', 'pasta'], kurabiye: ['tatli', 'kurabiye'], 'hamur is': ['ev', 'borek'], 'sokak lezzet': ['fastfood', 'sokak'], 'kahvalti': ['kahvalti', null], 'atistirma': ['atistirmalik', null], 'maden suyu': ['icecek', 'su'], 'meyve suyu': ['icecek', 'meyve-suyu'] };
let SOZ = null;
function sozler() {
  if (SOZ) return SOZ; SOZ = new Map(); const koy = (w, v) => { const k = w.split(' ').map(tekil).join(' ').trim(); if (k.length >= 3 && k !== 'diger' && !SOZ.has(k)) SOZ.set(k, v); };
  for (const [k, v] of Object.entries(SABIT)) SOZ.set(k, v);
  for (const u of UST) for (const a of [u.ad, u.kisa]) for (const p of sadelestirZ(a || '').split(/ ve |,/)) koy(p.trim(), [u.id, null]);
  for (const u of RAFLAR) for (const [id, ad] of u.alt) if (id !== 'diger') { koy(sadelestirZ(ad), [u.id, id]); for (const p of ad.split(/ ve |, /)) koy(sadelestirZ(p).trim(), [u.id, id]); }
  return (SOZ = new Map([...SOZ].sort((a, b) => b[0].split(' ').length - a[0].split(' ').length || b[0].length - a[0].length)));
}
const uyar = (s, k) => s === k || tutar(s, k) || (s.startsWith(k) && /^(l[ae]r|l[iu]k)/.test(s.slice(k.length)) && s.length - k.length <= 9) || (k.endsWith('i') && EK.test(s.slice(k.length)) && s.startsWith(k));
/** { ust, alt, cogul, kalan } ya da null */
export function rafBul(n) {
  const w = n.split(' ');
  for (const [k, [ust, alt]] of sozler()) { const t = k.split(' '); for (let i = 0; i + t.length <= w.length; i++) if (t.every((q, j) => (j < t.length - 1 ? w[i + j] === q || uyar(w[i + j], q) : uyar(w[i + j], q)))) return { ust, alt, cogul: /l[ae]r/.test(w[i + t.length - 1].slice(t.at(-1).length)), kalan: [...w.slice(0, i), ...w.slice(i + t.length)].join(' ') }; }
  return null;
}

// ---------- Birlikte sayma ----------
const BIR = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9 }, ON = { on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 };
const ADLAR = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const sayiAdi = (x) => (x < 100 ? [ONLAR[Math.floor(x / 10)], x % 10 || x < 10 ? ADLAR[x % 10] : ''].filter(Boolean).join(' ') : sayi(x));
/** "bir iki üç", "1, 2, 3": yalnız ardışık sayılardan oluşan mesajın sayıları, değilse null */
export function sayilar(n) {
  const w = n.replace(/[.,;…-]+/g, ' ').replace(/(^| )(ve|sonra|tamam|hadi|basliyorum|peki)(?= |$)/g, ' ').trim().split(/\s+/); const l = []; if (!w[0]) return null;
  for (let i = 0; i < w.length; i++) { const s = w[i]; if (/^\d{1,5}$/.test(s)) l.push(+s); else if (s in ON) { if (w[i + 1] in BIR) l.push(ON[s] + BIR[w[++i]]); else l.push(ON[s]); } else if (s in BIR) l.push(BIR[s]); else return null; }
  return l.every((x, i) => !i || x === l[i - 1] + 1) ? l : null;
}

// ---------- Niyet ----------
const KAC = /(^| )(kac|toplam|sayisi|sayisini|adedi|ne kadar|say)( |$)/, VAR = /(^| )(var|varmis|vardir|mevcut|kayitli|yuklu|ekli|bulunuyor|barindiriyor[a-z]*|iceriyor[a-z]*|bil(iyorsun|iyon|iyosun|irsin|iyor)|tan(iyorsun|iyon|iyosun|irsin|iyor)|sayisi|sayisini|adedi)( |$)/;
const BASKA = /(kalori|kcal|gram|protein|karbonhidrat|(^| )(yag|yagi|yagim|yagli|lif|tuz|seker|sekeri|kilo|kilom|litre|lt|gr|dakika|saat|lira|tl|para|fiyat[a-z]*|adim[a-z]*|bardak|dilim|porsiyon|ogun|kisi|kisilik|evde|dolap[a-z]*|kaldi|kalmis|hakkim|yanina|yaninda|icinde|bugun|dun|yarin|hafta[a-z]*|gunde|aksam[a-z]*|ogle[a-z]*|sabah|benim|kaydim|favori[a-z]*|yazdigim|gunluk hedef|rozet[a-z]*|ders[a-z]*|yas[a-z]*|beden|yakar[a-z]*|yemeliyim|yiyebilir|yiyeyim|yesem|yerim|yedim|yemisim|yenir|icmeliyim|icebilir|icsem|ictim|icerim|icilir|yaptim|ekledim|yazdim|kaydettim|bitirdim|gordum|zararli|saglikli mi|faydali)( |$))/;
const URUN = /(^| )(urun[a-z]*|yemek|yemegin?|yemekler[a-z]*|yemegi|yiyecek[a-z]*|yiyeceg[a-z]*|besin[a-z]*|gida[a-z]*|kayit|cesit|cesidi|sey)( |$)/, UYG = /(^| )(uygulama[a-z]*|kiloa[a-z]*|katalog[a-z]*|liste(n|nde|de|mizde)|sende|sizde|sistem(de|inde)?|hafizan[a-z]*|veri ?taban[a-z]*)( |$)/;
const MARKET = /(^| )(market[a-z]*|paketli[a-z]*|markali[a-z]*|barkodlu[a-z]*)( |$)/, HARIC = /(^| )(haric|haricinde|disinda|disi|olmadan|olmasin|saymazsak|saymadan|saymasak|cikar[a-z]*|cikinca|cikarsak|degil)( |$)/, YALNIZ = /(^| )(sadece|yalniz|yalnizca|sirf)( |$)/;
const KATEG = /(^| )(kategori[a-z]*|raf|raflar[a-z]*|rafi|rafta|bolumler[a-z]*|turler[a-z]*)( |$)/, NELER = /(^| )(ne(ler)?( |$)(var|vardi|olur|bulunur)|neler|nelerdir|hangi(si|leri)?|goster[a-z]*|ne tur|ne cesit|ceside?leri|cesitleri( ne)?)( |$)/;
const TEKTEK = /(tek tek|teker teker|birer birer|sirayla|ezber[a-z]*|hepsini|tumunu|butun[a-z]*|adlarini|isimlerini|isim isim)/, SOYLE = /(^| )(say|sayar|sayabilir|sayabilirsin|sayarmisin|sayamaz|sayamazmi|sayamazsin|saysana|sayiver|sayalim|saymani|sayin|sirala[a-z]*|listele[a-z]*|dok|soyle|soyler|soylesene|yaz|ver)( |$)/, SAYFIIL = /(^| )(say|sayar|sayabilir|sayabilirsin|sayarmisin|sayamaz|sayamazmi|saysana|sayiver|sayalim|sirala[a-z]*|listele[a-z]*)( |$)/;
const DEVAM = /^((hadi |tamam |evet |ee? |peki )?(devam|devam et|devam etsene|devamini say|devami|surdur|sonrakiler|siradakiler|sonra|baska|daha|daha say|kaldigin yerden|kaldigin yerden devam|gerisi|gerisini say|kalanlar|sonraki \d+|kalanini say|evet))( lutfen| hadi| bakalim)?$/, DUR = /(^| )(yeter|dur|birak|sus|tamam yeter|bu kadar|kafi|sayma)( |$)/;
const ALIN = /(ayip|kirildim|alindim|gucendim|uzuldum|kirici|dalga (mi )?gec|kaba|saygisiz|terbiyesiz|ne bicim (konus|laf|soz)|hic hos degil|hos olmadi|gulmedim|komik degil|sevmedim bu|laf sokma|igneleme)/;
// Sayım sorusu yalnız bu sözlerden (ve raf adından) kurulur; "hangi balıklarda cıva çok", "menemene kaç yumurta" gibi başka söz geçen soru buraya ait değildir
const TANIDIK = /^(kac|tane|taneler|adet|toplam|toplamda|farkli|cesit|cesidi|cesidiniz|cesitleri|cesitlerin[a-z]*|cesitler|cins|cinsi|sayisi|sayisini|sayi|adedi|ne|neler|nelerdir|hangi|hangileri|var|vardi|varmis|vardir|mevcut|kayitli|kayit|yuklu|ekli|bulunuyor|barindiriyor[a-z]*|iceriyor[a-z]*|bil(iyorsun|iyon|iyosun|irsin|iyor|diklerin|digin)|tan(iyorsun|iyon|iyosun|irsin|iyor)|olarak|kategori[a-z]*|raf|raflar[a-z]*|rafi|rafin[a-z]*|rafta|bolum[a-z]*|tur|turu|turler[a-z]*|urun[a-z]*|yemek|yemek(ler)?[a-z]*|yemeg[a-z]*|yiyecek[a-z]*|yiyeceg[a-z]*|icecek[a-z]*|besin|besinler[a-z]*|gida|gidalar[a-z]*|malzeme[a-z]*|market[a-z]*|paketli[a-z]*|markali[a-z]*|barkodlu[a-z]*|haric|haricinde|disinda|disi|olmadan|olmasin|saymazsak|saymadan|saymasak|cikar[a-z]*|cikinca|sadece|yalniz|yalnizca|sirf|uygulama[a-z]*|kiloa[a-z]*|liste(n|nde|de|ndeki|mizde)?|sende|sendeki|sizde|katalog[a-z]*|sistem[a-z]*|hafizan[a-z]*|tarif[a-z]*|menu[a-z]*|hazir|resim[a-z]*|resm[a-z]*|fotograf[a-z]*|foto|gorsel[a-z]*|marka[a-z]*|goster[a-z]*|say|sayar|sayabilir|sayabilirsin|sayarmisin|sayamaz|sayamazmi|saysana|sayiver|sayalim|sirala[a-z]*|listele[a-z]*|soyle|soyler|soylesene|yaz|ver|dok|tek|teker|birer|hepsi|hepsini|hepsinin|tumu|tumunu|tum|butun[a-z]*|ezber[a-z]*|sirayla|sirasiyla|adlarini|isimlerini|adlari|isimleri|isim|ad|mi|mu|misin|musun|de|da|e|ve|ile|peki|ise|bu|bunlar[a-z]*|olan|icinde|icindeki|kadar|veri[a-z]*|deger[a-z]*|bilgi[a-z]*|dogru|dogrulanmis|guvenilir|gercek|kaynak[a-z]*|tahmini|saglam|hadi|bakalim|tamam|adli|gibi|her|sey|seyi|artik|ya|hangisi|besin degerleri)$/;
const yabanci = (n, raf) => (raf ? raf.kalan : n).split(' ').filter((w) => w && !TANIDIK.test(w)).length;
const DOGRU = /(dogru|dogrulan|guvenilir|gercek|kaynak|tahmini|saglam|emin mi)/;

const cumle = (...l) => l.filter(Boolean).join(' ');
// Örnekler: rafın vitrinindeki kayıtlar, sonra her alt raftan bir tane; çiğ malzeme örnek olmaz
export function rafOrnek(ust, alt, tur, k = 4) {
  const l = rafAl(ust, alt, tur).filter((b) => !pismemis(b)); const id = new Set(l.map((b) => b.id)); const v = (UST_BY.get(ust)?.temsil || []).filter((x) => id.has(x)).map((x) => l.find((b) => b.id === x));
  const alttan = alt ? [] : altRaflar(ust, tur).filter((a) => a.id !== 'diger').map((a) => rafAl(ust, a.id, tur).find((b) => !pismemis(b))).filter(Boolean); const c = []; const son = new Set();
  for (const b of [...v, ...alttan, ...l]) { const s = sadelestirZ(yalin(b.ad)).split(' ').at(-1); if (c.includes(b) || (son.has(s) && c.length < l.length && l.length > k * 2)) continue; son.add(s); c.push(b); if (c.length >= k) break; }
  return c;
}
/** Tek tek sayılacak adlar: çiğ yok, alfabe sırası; tur verilmemişse ve rafta yemek varsa market ürünleri katılmaz */
export function adListesi(ust, alt, tur) { let l = rafAl(ust, alt, tur).filter((x) => !pismemis(x)); if (!tur && l.some((x) => !paketli(x))) { l = l.filter((x) => !paketli(x)); tur = 'yemek'; } return { l: [...l].sort((a, b) => yalin(a.ad).localeCompare(yalin(b.ad), 'tr')), tur }; }
const birlestir = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);

/** Cevap: { metin, w, ciplar, say, tepki } ya da null. b.say: { tip, ust, alt, tur, i, s, N, son, esp, tatli, kez } */
export function sayimCevabi(n0, s, b = {}, { bugun = null, saat = 12 } = {}) {
  const n = n0.replace(/(^| )(acaba|ya|yaa|abi|hocam|kanka|canim|mebran|bana|lutfen|bi|sen|simdi|su an|simdiye kadar)(?= |$)/g, ' ').replace(/\s+/g, ' ').trim(); if (!n || n.split(' ').length > 16) return null;
  const S = sayimlar(); const sayac = b.sayac || 0; const c = b.say && sayac - b.say.s <= 4 ? b.say : null; const taze = c && sayac - c.s <= 1;
  const say = (x) => ({ esp: c?.esp || [], yumusak: c?.yumusak || false, kez: c?.kez || 0, N: S.toplam, ...x, s: sayac });
  const saka = (tur, ek = {}) => { if (c?.yumusak) return null; return sayimEspri(tur, { s, b, n, bugun, saat, son: c?.esp || [], N: ek.N || S.toplam, ...ek }); };
  const bitir = (metin, w, ciplar, durum, es = null, tepki = null) => { const d = say(durum); if (es) d.esp = [...d.esp, es.im].slice(-6); return { metin: cumle(metin, es?.metin), w, ciplar, say: d, tepki: tepki || (es ? 'goz' : null) }; };

  // Alınan kişiye şaka sürmez
  if (c && c.esp?.length && ALIN.test(n)) return bitir('Haklısın, şakanın dozunu kaçırdım, kusura bakma. Sayıları düz söylerim; hangi rafa bakalım?', null, ['Tatlılarda ne var?', 'Kaç yemek var?'], { tip: c.tip, ust: c.ust, alt: c.alt, tur: c.tur, yumusak: true }, null, 'yumusak');
  // Birlikte sayma: "bir iki üç"
  const l = sayilar(n);
  if (l && (l.length >= 3 && l[0] === 1 || (c?.oyun && taze && l[0] === c.oyun + 1) || (c && taze && l[0] === 1))) {
    const N = c?.N || S.market; const m = l.at(-1); if (m >= N) return bitir('', null, ['Hangi kategoriler var?'], { tip: 'oyun', N, oyun: m }, saka('kazandin', { N, m }) || { metin: `${sayi(m)}. Hepsini saydın.`, im: 0 });
    const okunan = l.slice(-3).map(sayiAdi); const e = saka('sayarken', { N, m, kalan: N - m, okunan }); return bitir(e ? '' : `${birlestir(okunan)}. Geriye ${sayi(N - m)} kaldı.`, null, ['Pes ettim', 'Tatlılarda ne var?'], { tip: 'oyun', N, oyun: m, tur: c?.tur }, e);
  }
  if (c?.oyun && taze && /(pes|yoruldum|sikildim|vazgec|birak|yeter|bitti|sen say|sen devam)/.test(n)) return bitir(`${sayi(c.oyun)}'e kadar geldin, fena değil. Gerisini ben tutarım; istersen raf raf gezelim.`, { tip: 'sayim', tur: null }, ['Tatlılarda ne var?', 'İçecekleri tek tek say'], { tip: 'ozet' });

  const raf = rafBul(n); const haric = MARKET.test(n) && HARIC.test(n) || (c && YALNIZ.test(n) && /(yemek|yiyecek)/.test(n)); const market = MARKET.test(n) && !haric; const tur = haric ? 'yemek' : market ? 'urun' : null;
  const engel = BASKA.test(n); const uzun = n.split(' ').length;

  // Sayarken devam ya da dur
  if (c?.tip === 'liste' && taze) {
    if (DUR.test(n)) return bitir(`Tamam, ${sayi(Math.min(c.i, c.n))} adda bıraktım. Kaldığım yeri biliyorum; “devam” dersen sürdürürüm.`, null, ['Devam', 'Hangi kategoriler var?'], { ...c });
    if (DEVAM.test(n)) return liste(c.ust, c.alt, c.tur, c.i);
  }
  // Tek tek say
  const saydir = !engel && ((TEKTEK.test(n) && SOYLE.test(n)) || SAYFIIL.test(n)) && (raf ? raf.cogul || TEKTEK.test(n) || UYG.test(n) || c : c || UYG.test(n) || URUN.test(n) || market) && yabanci(n, raf) <= (c || UYG.test(n) ? 1 : 0);
  if (saydir && !/(^| )(adim|kalori|gun|koyun|seri|rozet)/.test(n)) {
    if (raf) return liste(raf.ust, raf.alt, tur || (c?.tur ?? null), 0);
    if (c?.ust && !/(uygulama|butun urun|tum urun)/.test(n)) return liste(c.ust, c.alt, tur || c.tur, 0);
    const kez = (c?.kez || 0) + 1; const t2 = tur || c?.tur || null; const N = t2 === 'yemek' ? S.yemek : t2 === 'urun' ? S.market : S.toplam; const e = saka(kez > 1 ? 'israr' : 'hepsi', { N, kisi: true });
    return bitir(e ? '' : `Hepsi ${sayi(N)} ad; raf raf sayalım.`, { tip: 'sayim', tur: t2 }, raflar(t2).slice(0, 3).map((r) => `${UST_BY.get(r.id).ad} tek tek say`), { tip: 'ozet', tur: t2, kez, N }, e);
  }
  if (/(^| )menu/.test(n) && !KAC.test(n)) return null; // "Akdeniz menüsünde ne var": menünün kendisi (js/mebraMutfak.js)
  if (engel || yabanci(n, raf) > (UYG.test(n) ? 1 : 0)) return null;
  const marka = /(^| )(marka|markalar[a-z]*|markanin|markayi)( |$)/.test(n);
  const sor = KAC.test(n) && (VAR.test(n) || uzun <= 3 || UYG.test(n));
  // Market ürünleri: sayı, raf, marka, değerlerin kaynağı
  if (DOGRU.test(n) && (market && (URUN.test(n) || /(veri|deger|bilgi)/.test(n)) || (c?.tur === 'urun' && taze && uzun <= 5))) return bitir(kaynakSozu(S), { tip: 'sayim', tur: 'urun' }, ['Hangi kategoriler var?', 'Kaç yemek var?'], { tip: 'ozet', tur: 'urun', N: S.market });
  if (market && !raf && (sor || NELER.test(n) || (YALNIZ.test(n) && uzun <= 5) || marka || (c && uzun <= 4) || (UYG.test(n) && VAR.test(n)))) return marketOzet();
  if (marka && !raf && (sor || NELER.test(n)) && !/(beden|giyim|kiyafet|pantolon|ayakkabi)/.test(n) && (UYG.test(n) || c || KAC.test(n))) return marketOzet();
  // Tarif, menü, resim
  if (!raf && sor && /(^| )(tarif[a-z]*)( |$)/.test(n)) return bitir(`${sayi(S.tarif)} tarif biliyorum. Kaç kişilik olduğunu yazarsan malzemeyi de ona göre ayarlarım.`, null, ['Ne pişireyim?', '30 dakikalık tarif', 'Kaç yemek var?'], { tip: 'tarif', N: S.tarif });
  if (!raf && sor && /(^| )(menu|menun|menuler[a-z]*|menusu|menu cesidi)( |$)/.test(n) && !/restoran/.test(n)) return bitir(`${sayi(S.menu)} hazır menü var. Porsiyonları senin günlük hedefine göre ayarlanıyor.`, null, ['Bana menü öner', 'Kaç tarif var?'], { tip: 'menu', N: S.menu });
  if (sor && /(^| )(resim|resmi|resimli|resimler[a-z]*|fotograf[a-z]*|foto|gorsel[a-z]*)( |$)/.test(n) && !/(ilerleme|cek|yukle)/.test(n)) return bitir(`${sayi(S.resimYemek + S.resimMarket)} farklı resim var: ${sayi(S.resimYemek)} yemek ve içecek resmi, market ürünlerinde de ${sayi(S.resimMarket)} ürün türü resmi. Aynı türdeki market ürünleri resmi paylaşır.`, null, ['Kaç ürün var?', 'Kaç tarif var?'], { tip: 'resim', N: S.resimYemek + S.resimMarket });
  // Raf
  const devamSoz = c && taze && uzun <= 4; const rafSoru = raf && ((sor && (VAR.test(n) || raf.cogul || /cesi[td]|kategori|raf/.test(n))) || (NELER.test(n) && (raf.cogul || /cesi[td]/.test(n) || KATEG.test(n) || UYG.test(n) || c || /(^| )(ne|neler) var( |$)/.test(n))) || (raf.cogul && KATEG.test(n)) || (devamSoz && !raf.kalan.replace(/(^| )(peki|ya|e|de|da|ise|kac|ne|var|mi|haric|market|urunleri|urun|sadece|bunlardan)(?= |$)/g, '').trim()));
  if (rafSoru) return rafOzet(raf.ust, raf.alt, tur || (devamSoz && !sor && !NELER.test(n) ? c.tur : null) || null);
  if (raf) return null;
  // Hariç: tek başına da, önceki rafa bağlı da
  if (haric && (c || sor || NELER.test(n) || URUN.test(n))) return c?.ust && taze && !UYG.test(n) && uzun <= 5 ? rafOzet(c.ust, c.alt, 'yemek') : yemekOzet();
  if ((KATEG.test(n) && !/(^| )(menu|tarif)/.test(n) && (NELER.test(n) || sor || (UYG.test(n) && uzun <= 5))) || (devamSoz && /^(neler|ne var|neler var|kategorilerde ne var|bunlar neler)$/.test(n))) return ozet(c?.tur || null, true);
  if (sor && URUN.test(n) && !/(^| )(sey|kayit)( |$)/.test(n) || (sor && UYG.test(n) && URUN.test(n)) || (NELER.test(n) && UYG.test(n) && URUN.test(n) && VAR.test(n))) return /(^| )(yemek|yemekler[a-z]*|yemegin?|yiyecek[a-z]*|yiyeceg[a-z]*)( |$)/.test(n) && !/urun/.test(n) ? yemekOzet() : ozet(null);
  return null;

  function ozet(t, kategori = false) {
    if (!kategori && t === 'yemek') return yemekOzet(); if (!kategori && t === 'urun') return marketOzet(); const r = raflar(t); const N = t === 'yemek' ? S.yemek : t === 'urun' ? S.market : S.toplam;
    return bitir(kategori ? `${t === 'yemek' ? 'Market ürünleri hariç ' : t === 'urun' ? 'Market ürünlerinde ' : ''}${r.length} raf var. En kalabalıkları: ${birlestir([...r].sort((a, b) => b.n - a.n).slice(0, 3).map((x) => `${x.ad.toLocaleLowerCase('tr')} (${sayi(x.n)})`))}. Dokunduğun raf açılır.` : `${sayi(S.toplam)} kayıt var: ${sayi(S.market)} market ürünü, ${sayi(S.yemek)} yemek, içecek ve malzeme. Ayrıca ${sayi(S.tarif)} tarif ve ${sayi(S.menu)} hazır menü.`,
      { tip: 'sayim', tur: t }, [t === 'yemek' ? 'Kaç market ürünü var?' : 'Market ürünleri hariç', 'Tatlılarda ne var?', 'Hepsini say'], { tip: 'ozet', tur: t, N }, saka('sonda', { N }));
  }
  function yemekOzet() {
    return bitir(`Market ürünleri hariç ${sayi(S.yemek)} yemek, içecek ve malzeme var; ${sayi(S.zincir)} tanesi kafe zincirlerinden.${S.cig ? ` ${sayi(S.cig)} çiğ malzeme de bu sayının içinde: tarif hesabında kullanılır, aramada çıkmaz.` : ''}`, { tip: 'sayim', tur: 'yemek' }, ['Tatlılarda ne var?', 'Çorbaları tek tek say', 'Kaç market ürünü var?'], { tip: 'ozet', tur: 'yemek', N: S.yemek }, saka('sonda', { N: S.yemek }));
  }
  function marketOzet() {
    return bitir(`${sayi(S.market)} market ürünü var, ${sayi(S.marka)} markadan. En çok ${birlestir(S.markalar.slice(0, 3).map(([a, k]) => `${a} (${sayi(k)})`))}. ${kaynakSozu(S, true)}${S.cigPaket ? ` ${sayi(S.cigPaket)} çiğ pirinç, makarna ve bakliyat paketi aramada çıkmaz, barkodunu okutunca açılır.` : ''}`, { tip: 'sayim', tur: 'urun' }, ['İçeceklerde ne var?', 'Market ürünleri hariç', 'Hangi kategoriler var?'], { tip: 'ozet', tur: 'urun', N: S.market }, saka('sonda', { N: S.market }));
  }
  function rafOzet(ust, alt, t) {
    const hepsi = rafAl(ust, alt), l0 = t ? rafAl(ust, alt, t) : hepsi; const ad = rafAdi(ust, alt); const y = hepsi.filter((x) => !paketli(x)).length, m = hepsi.length - y;
    if (!l0.length) return bitir(`${ad} rafında ${t === 'yemek' ? `yalnız market ürünü var: ${sayi(m)} tane` : 'market ürünü yok'}.`, m || y ? { tip: 'sayim', ust, alt, tur: null } : null, ['Hangi kategoriler var?'], { tip: 'raf', ust, alt, tur: null, N: hepsi.length });
    const orn = rafOrnek(ust, alt, t).map((x) => yalin(x.ad)); return bitir(`${ad} rafında ${sayi(l0.length)} çeşit var${t === 'yemek' ? ', market ürünleri hariç' : t === 'urun' ? ', hepsi market ürünü' : y && m ? `: ${sayi(y)} market dışı, ${sayi(m)} market ürünü` : m ? ', hepsi market ürünü' : ''}. Örneğin ${birlestir(orn.map((a) => (/^[A-ZÇĞİÖŞÜ][^A-ZÇĞİÖŞÜ]*$/.test(a) ? a.toLocaleLowerCase('tr') : a)))}.`, { tip: 'sayim', ust, alt, tur: t }, ['Tek tek say', ...(!t && y && m ? ['Market ürünleri hariç'] : []), 'Hangi kategoriler var?'], { tip: 'raf', ust, alt, tur: t, N: l0.length });
  }
  function liste(ust, alt, t, i) {
    const { l: l1, tur: t2 } = adListesi(ust, alt, t); t = t2; if (!l1.length) return rafOzet(ust, alt, null);
    const ad = rafAdi(ust, alt); const son = Math.min(l1.length, i + PARCA); const m = t === 'yemek' && i === 0 ? rafAl(ust, alt, 'urun').length : 0; const bitti = son >= l1.length;
    const e = i === 0 ? null : bitti && l1.length > PARCA ? saka('bitti', { N: l1.length }) : null;
    return bitir(i >= l1.length ? `${ad} bitti, ${sayi(l1.length)} adın hepsini saydım.` : cumle(i === 0 ? `${ad}: ${sayi(l1.length)} ad${m ? ` (${sayi(m)} market ürününü katmadım)` : ''}.` : null, `${sayi(i + 1)} ile ${sayi(son)} arası burada.`, bitti ? 'Bu raf bitti.' : '“Devam” dersen kaldığım yerden sürdürürüm.'), i >= l1.length ? null : { tip: 'sayim', liste: true, ust, alt, tur: t, i, n: l1.length }, bitti ? ['Hangi kategoriler var?', 'Kaç ürün var?'] : [`Sonraki ${sayi(Math.min(PARCA, l1.length - son))}`, 'Bu kadar yeter'], bitti ? { tip: 'raf', ust, alt, tur: t, N: l1.length } : { tip: 'liste', ust, alt, tur: t, i: son, n: l1.length, N: l1.length }, e);
  }
}
/** Paketli değerlerin kaynağı: kayıttaki işaret ne diyorsa o; "hepsi doğrulandı" denmez */
export function kaynakSozu(S = sayimlar(), kisa = false) {
  return kisa ? `${sayi(S.etiket)} tanesinin değeri etiketinden, ${sayi(S.tahmini)} tanesininki tahmini.` : `${sayi(S.market)} market ürününün ${sayi(S.etiket)} tanesinde besin değeri ürünün etiketinden yazılı, ${sayi(S.tahmini)} tanesinde tahmini. Etiketler zamanla değişebilir; elindeki paketle uyuşmuyorsa paketin üstündekine güven.`;
}
