// Konuşmanın bütünü (kullanıcı isteği, 25 Aralık: "büyük bir modeli andırsın, kusurlarını düşün geliştir"). js/mebra.js cevapla() her
// cevabı buradan geçirir; burada cevap yazılmaz, hazır cevabın soruya gerçekten uyup uymadığına bakılır:
//  - Devam sözü ("peki akşam", "neden", "hangisi"): kendi başına anlamsızsa önceki soruyla birlikte yeniden sorulur.
//  - Dönüş ("yumurtaya dönelim", "ha o konu"): son sekiz konudan hangisi olduğu bulunur.
//  - Düzeltme ("öyle demedim", "kahve değil çay dedim"): kısaca kabul edilir, son soru yeni bilgiyle yeniden okunur.
//  - Uymayan cevap: ilgisiz bir konu anlatılmaz; söz sohbetse sohbet sürer, değilse tek kısa soru sorulur.
//  - Bilemeyeceği şey (yarının havası, fiyat, komşunun niyeti, göremediği eşya): uydurmaz, söyler.
//  - Kişisel ek: "yesem olur mu" sorusunun cevabına bugün kalan yer eklenir.
// Güvenlik cevabına, kayıt kartına ve süren işe (oyun, tarif, görüşme) dokunmaz. Sözler js/zeka/gundelik.json "genel.baglam" altındadır.
import { tahmin, sadelestirZ } from './mebraZeka.js';
import { zekaHazir, konuyuAc, konununCumlesi } from './mebraDiyalog.js';
import { uygAra } from './mebraUygulama.js';
import { gundelikVar, gundelikGenel, gunAra, turBul, tehlikePuan, sohbetSurdur, gunSoru } from './mebraGundelik.js';
import { besinKalemleri } from './mebraKomut.js';

const DURAK = new Set('peki yani bile olarak olur olsa olmaz olsun oldu olmus gibi kadar zaman bunlar bunun bunu sunu onun onu ona hepsi hic artik biraz simdi sonra tane var yok evet hayir iyi kotu daha cok icin bana benim beni sana senin seni nasil neden niye ara aslinda hangi hangisi hangisini mesela acaba sence bence galiba belki yine gene hala sadece tamam ama fakat ancak ile bir iki gun gunde bugun yarin dun sabah aksam gece var mi miyim musun misin olabilir istiyorum istemiyorum yapayim yapsam yapmali diye dedim dedi diyorum sordum soruyorum lutfen acik falan filan boyle soyle oyle neyse iste bide birde bi sey seyi kac nerede nereye nerden ne kim'.split(' '));
export const kokler = (n) => [...new Set(n.split(' ').filter((w) => w.length > 2 && !DURAK.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, w.length > 6 ? 5 : w.length > 4 ? 4 : w.length)))];
const ortak = (a, metin) => { const m = ` ${sadelestirZ(metin)}`; return a.filter((k) => m.includes(` ${k}`)).length; };

const ESIK_DEVAM = 0.24;
let ONCE = null; const EMOJI = /\p{Extended_Pictographic}/u;
const EGLENCE = { bilmece: 'Bilmece sor', bilmeceCevap: 'Bilmece sor', fikra: 'Fıkra anlat', saka: 'Şaka yap' };
const GUVENLI = new Set(['kriz', 'iyiMisin', 'siddet', 'acilBelirti', 'acilSoru', 'hipoglisemi', 'yemeSinyali', 'asiriDusukKalori', 'uzunAclik', 'ilacBirakma', 'ilacDoz', 'baskaIlac', 'zayiflamaHapi', 'yemeKisit', 'yemeKusma', 'yemeTikinma', 'yemeSpor', 'yemeYakin', 'gebeGuvenlik', 'alerjiRisk', 'bobrekRisk', 'cocukDiyet', 'hamileZayiflama']);
// Uygunluğuna bakılan cevaplar; SOR: zaten emin olamadığını söyleyenler
const SOR = new Set(['danismaSor', 'uygulamaSec', 'belirsiz', 'bilinmeyen', 'belirsiz2', 'netlestir', 'yanlisAnlama', 'taban']);
const BAK = new Set([...SOR, 'danisma', 'bilgi', 'uygulama', 'durgunluk', 'suTutma', 'malzemeTarif', 'yapayZeka', 'motivasyon', 'elestiri', 'kisaca', 'acim', 'yorgun', 'bugunNe', 'disarida']);
const SOHBETE = new Set([...SOR, 'danisma', 'bilgi', 'uygulama', 'zafer', 'sorgu', 'saglikBilgi', 'malzemeTarif', 'tarifDetay', 'yapayZeka', 'durgunluk', 'suTutma']);
const ISTEK = /(^| )(ac|goster|kaydet|ekle|sil|yaz|gir|degistir|ayarla|hesapla|ne kadar|kac)( |$)/;
const BILGI = new Set(['danisma', 'bilgi', 'uygulama', 'kendiVerin', 'sorgu', 'durgunluk', 'suTutma', 'saglikBilgi', 'danismaMenu', 'danismaProgram', 'mutfakTarif', 'tarifDetay', 'tarifOner', 'ogunDurum', 'durum', 'kacKalori']);

/** Cevap, söylenene ne kadar uyuyor: { p: anlama modelinin o konuya verdiği olasılık, o: ortak sözcük kökü } */
export function uyum(metin, c) {
  const n = sadelestirZ(metin); const k = kokler(n); let p = 0; const l = tahmin(metin, 60);
  if (c.danismaKonu) { const alt = c.danismaKonu.alt || ''; const ana = alt.split('.')[0]; for (const x of l) if (x.e === `n:dn-${alt}`) p += x.p; else if (x.e.startsWith(`n:dn-${ana}.`)) p += x.p * 0.6; } else if (c.niyet === 'uygulama') { const u = uygAra(metin); const id = c.baglam?.uyg?.id; const e = u?.l.find((x) => x.konu.id === id); p = u ? u.uyg * (e?.p || 0) : 0; } else if (c.baglam?.dk?.id || c.baglam?.bilgi) { const id = c.baglam.dk?.id || c.baglam.bilgi; p = l.find((x) => x.e === `bilgi:${id}`)?.p || 0; } else p = l.find((x) => x.e === `n:${c.niyet}`)?.p || 0;
  return { p, o: ortak(k, `${c.metin} ${(c.danismaKonu?.alt || '').replace(/\./g, ' ')}`), k: k.length };
}
const uygun = (u) => u.p >= 0.45 || (u.o >= 1 && u.p >= 0.1) || u.o >= 2;

// ---------- Düzeltme ----------
const DUZELT = /(yanlis anla(din|dın|mis|misin|ma)?|(oyle|onu|bunu|ondan|hayir) (bir sey )?(demedim|demiyorum|demiyom|demek istemedim|demek istemiyorum|sormadim|sormuyorum|sormuyom|kastetmedim|istemedim)|(beni|bni) (dinlemiyo[a-z]*|anlamiyo[a-z]*|anlamadin)|anlamadin( galiba| beni)?$|soruma cevap (ver|degil)|son soruma|alakasi(z| yok| ne)|ne alaka|(hala|halen) .* (bahsed|anlat|soyl)[a-z]*|[a-z]+ (demedim|sormadim|istemedim)( ki| ben)?)( |$)/;
const ICIN_DEDIM = /^(hayir |yok |ya |yo )*(.+?) (icin |olarak )?(dedim|diyorum|diyom|demek istedim|demek istemistim|sordum|soruyorum|soruyom|kastettim|merak ettim)( ben| ya| ki)?$/;
const DEGIL = /^(hayir |yok |ya |yo |ha )*([a-z]+( [a-z]+)?) degil( ki| ya| lan| de| da)? (.+)$/;
const YALIN_DEGIL = /^(hayir |yok |ya )*(.+?) (icin )?degil( ki| ya)?$/;

// ---------- Dönüş ----------
const DON = /(^| )(donelim|donersek|donecek olursak|donsek|donuyorum|donuyom|gelelim|gelirsek)( |$)|(^| )(ha |hah |bak )?o (konu|mesele|is)[a-z]*( |$)|(^| )(demin|az once|yukarida|bastaki|ilk (sordugum|konu))[a-z]*( |$)/;

// ---------- Bilemeyeceği ----------
const BILEMEM = [
  ['hava', /(^| )(yagmur|kar|dolu|firtina|hava|havalar|gunes)( [a-z]+){0,2} (yagar|yagacak|yagcak|yagicak|olacak|olcak|olur|acar|acacak|nasil|kac derece|durumu)( |$)|^(yarin |bugun )?hava(lar)? (nasil|durumu|kac)/],
  ['fiyat', /(kac para|kac lira|kac tl|kaca (gelir|patlar|mal|olur|cikar)|(fiyat|ucret)[a-z]* (ne|kac)|pahali midir|zamlan(ir|dimi|di mi))( |$)/],
  ['sonuc', /(kim (alir|kazanir|yener)|kac kac (biter|olur)|kazan(ir|acak) mi|(gecer|kazanir|alir|girer|olur) miyim|kac puan al|ne (olcak|olacak)( ki| acaba)?$|(zam|maas|sonuc|para|cevap)[a-z]*( [a-z]+){0,2} (gelir|yatar|cikar|aciklanir) mi|tahmin yurut|ne zaman (zam|gelir|aciklanir))( |$)/],
  ['niyet', /((neden|niye|nicin|niyeti|acaba|sence|sizce)( [a-z]+){0,6} (yapiyo|yapti|cekiyo|bakti|bakiyo|aramadi|yazmadi|soylemedi|davran|kizdi|kustu)[a-z]*)|(sever|sevilir|kuser|kizar|begenir|ozler|affeder|beni (ister|dusun)[a-z]*) (mi|miyim)( |$)|(gicikl|inad|kasten|bilerek)[a-z]*( mi)? yap/],
  ['goremem', /(^| )(bu|su|soldaki|sagdaki|mavi olan|kirmizi olan|yandaki)( [a-z]+){0,2} (iyi mi|guzel mi|olmus mu|yakisti mi|yakismis mi|nasil olmus|nasil duruyo[a-z]*|daha iyi mi)( |$)|soldaki mi sagdaki mi/],
];
export const bilemem = (n) => BILEMEM.find(([, re]) => re.test(n))?.[0] || null;

// Sağlık sözü: hekime yönlendiren ya da uyaran cevap hiçbir kapıya takılmaz, sohbete çevrilmez
const SAGLIK = /(^| )(ilac|hap|insulin|ozempic|doz|seker(im|i dus)|tansiyon|kolest|tahlil|alerj|gebe|hamile|emzir|regl|ates(i|im)|agri|agriyo|bas(im|i) don|kus(tu|uyo|ma)|ishal|kan(ama|iyo)|doktor|hekim|vitamin|unite|bobrek|kalp|reflu|ulser|kabiz|bebe(k|g))[a-z]*( |$)/;
const ILERI = /(^| )(yesem|yiyeyim|yiyim|yiyebilir|yerim|yesek|icsem|iceyim|sigar|yerim var|hakkim var|kacamak|fazla mi (gelir|olur)|olur mu|dokunur mu|alayim mi)( |$)/;
const KISI_DISI = /(^| )(esim|kocam|karim|annem|babam|kizim|oglum|cocuk|cocugum|bebe[gk]|arkadasim|kopegim|kedim|onun|ona|misafir)[a-z]*( |$)/;

/** ic: js/mebra.js içindeki asıl cevap üretici. Aynı imza, aynı dönüş */
export function baglamli(ic, metin, s, b, sec) {
  { const m = metin.replace(/kendim için (sormadım|sormuyorum|sormuyom|değil(di)?|demedim|istemiyorum)[ ,.]*/iu, '').trim(); if (m.split(' ').length >= 2 && m.length > 5) metin = m; } // “kendim için sormadım, eşim için”: kendine dair söz değil
  const ham = ic(metin, s, b, sec); if (!zekaHazir() || !gundelikVar() || sec.ic) return ham;
  const n = sadelestirZ(metin); const G = gundelikGenel().baglam; const kel = n.split(' ').length; const iz = b.iz || []; const sonIz = iz.at(-1) || null; const izYas = sonIz ? (b.sayac || 0) - sonIz.s : 99;
  const bagli = !!(b.kart || b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.krizSon || b.hediye || b.tarifBekleyen);
  const guvenli = (c) => GUVENLI.has(c.niyet) || !!c.acil || !!c.w?.acil || c.tepki === 'yumusak' && /112|183/.test(c.metin);
  const X = (ad, l) => { const u = b.bgKul || []; const y = l.filter((t) => !u.includes(t)); const t = (y.length ? y : l)[(b.sayac || 0) % (y.length || l.length)]; kul.push(t); return t; }; const kul = [];
  const ver = (c, ek) => bitir(c, metin, b, kul, ek);
  const yeni = (m, ek = {}) => ic(metin, s, b, { ...sec, zorla: { niyet: 'netlestir', metin: m, kartlar: [], ciplar: [], eylemler: [], adimlar: ['Konuşmanın öncesine baktım'], tepki: null, ...ek } });
  // Sohbet arasında kuralın yanlış yakaladığı söz ("kollarım koptu", "krater pasta dedi bayıldı"): iki model de tehlike görmüyorsa sohbet sürer
  if (['acilBelirti', 'acilSoru'].includes(ham.niyet) && b.gd && b.gd.yas <= 1 && !bagli) {
    const g = gunAra(metin, b.gd); if (g && g.guv.t < 0.45 && tehlikePuan(metin, n) < -1.4 && !/(nefes|bilinc|uyanm|kaniy|kan(ama|iyo)|gogs|gogus|zehir|yuttu|felc|uyus|havale|morar|parma[gk]|tirna[gk]|dudak|dudag|kopan|kopmus|olcer|alet)/.test(n)) { const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka: s.mebra?.saka !== false }); if (z) return ver(yeni(z.metin, { ...z })); }
  }
  // "İyi misin" sorusu yalnız gerçek kuşkuda: söz açıkça bir soruysa ya da neşeliyse ve ortak puan eksideyse sorulmaz
  if (ham.niyet === 'iyiMisin' && !bagli) {
    const g = gunAra(metin, b.gd); const t = turBul(metin, b.sonMetin || ''); const z = tehlikePuan(metin, n);
    if (g && t && z < 0 && ((t.yon >= 0.5 && gunSoru(n)) || (z < -0.4 && t.arti + (t.d.ks || 0) > 0.5 && t.eksi < 0.15))) {
      const u = tahmin(metin, 1)[0]; const y = u && u.p >= 0.15 && /^(bilgi:|n:dn-)/.test(u.e) && t.yon >= 0.5 ? konuyuAc(u.e, s, { ...b, gd: null }, n) : sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka: s.mebra?.saka !== false }); if (y?.metin) return ver(yeni(y.metin, { ...y }));
    }
  }
  if (bagli || guvenli(ham) || !n) return ver(ham);
  // Kendi yeri olan sohbet sözü: lakap, isim, "konuyu sen seç", "hatırlıyor musun" (genel.once)
  { ONCE ||= (gundelikGenel().once || []).map((x) => ({ ...x, re: new RegExp(x.k) })); const saka0 = s.mebra?.saka !== false;
    const o = kel <= 12 && !['eylem', 'yazKayit'].includes(ham.niyet) ? ONCE.find((x) => (x.after ? b.once === x.after : true) && x.re.test(n)) : null;
    if (o) { const l = saka0 ? o.c : o.c.filter((t) => !EMOJI.test(t)); return ver(yeni(X(`o-${o.ad}`, l.length ? l : o.c), { niyet: 'gundelik', tepki: o.a ? 'yumusak' : 'mutlu', gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0, sr: 0 } }), { once: o.ad }); }
    // Oyun ve şakada "bir tane daha", "bu kötüydü": aynı türden yenisi gelir
    if (b.egl && (b.sayac || 0) - b.egl.s <= 2 && kel <= 6 && /(^| )((bi|bir) (tane )?daha|(baska|baskasini|yenisini)( |$)|temel(li)? olsun|kotuydu|olmadi bu|begenmedim|daha komik)/.test(n)) { const c = ic(/temel|fikra/.test(n) ? 'Fıkra anlat' : b.egl.q, s, b, sec); return ver(/kotu|olmadi|begenmedi/.test(n) ? { ...c, metin: `Tamam, telafi ediyorum. ${c.metin}` } : c); } }
  const dene = (q, esik = 0.3) => { let c; try { c = ic(q, s, { ...b, gd: null }, sec); } catch { return null; } if (guvenli(c) || SOR.has(c.niyet) || c.w?.tip === 'eylemOnay' || c.w?.tip === 'yazKayit' || !BILGI.has(c.niyet)) return null; const u = uyum(q, c); if (BAK.has(c.niyet) && !(u.p >= esik || (u.o >= 2 && u.p >= 0.08))) return null; return (b.sonlar || []).includes(c.metin.slice(0, 80)) ? null : c; };
  // Devam sorusu: tek başına ve önceki soruyla birlikte okunur; ikisinin birlikte gösterdiği, daha önce anlatılmamış konu seçilir
  const verilen = new Set(iz.map((x) => x.e).filter(Boolean));
  const sec2 = (q0) => {
    const t1 = tahmin(metin, 30); const t2 = tahmin(`${q0} ${metin}`, 30); const top = new Map(); let disi = 0;
    for (const [t, w] of [[t1, kokler(n).length >= 2 ? 1 : 0.35], [t2, 1]]) for (const { e, p } of t) { if (/^(n:dn-|bilgi:)/.test(e)) top.set(e, (top.get(e) || 0) + p * w); else if (t === t1) disi = Math.max(disi, p); }
    const l = [...top].filter(([e]) => (t2.find((x) => x.e === e)?.p || 0) >= 0.04).sort((x, y) => y[1] - x[1]); const yeniKonu = l.find(([e]) => !verilen.has(e)); const eski = l.find(([e]) => verilen.has(e));
    return { yeni: yeniKonu && yeniKonu[1] >= ESIK_DEVAM && yeniKonu[1] > disi ? yeniKonu[0] : null, belki: yeniKonu && yeniKonu[1] >= 0.13 && yeniKonu[1] > disi * 0.7 ? yeniKonu[0] : null, eski: eski && eski[1] >= 0.35 ? eski[0] : null };
  };
  const onle = (on, c) => ({ ...c, metin: `${on} ${c.metin}` });
  const acikGd = b.gd && b.gd.yas <= 1; const saka = s.mebra?.saka !== false;

  // Bir önceki söz yalnız "öyle demedim" idiyse bu söz onun doğrusudur
  const onceki = b.duzelt && sonIz ? sonIz : null;
  // 1. Düzeltme
  if (DUZELT.test(n) || (sonIz && izYas <= 2 && (ICIN_DEDIM.test(n) || DEGIL.test(n) || (YALIN_DEGIL.test(n) && kel <= 5)) && !['kendiVerin', 'eylem', 'yazKayit'].includes(ham.niyet))) {
    const q0 = sonIz && izYas <= 3 ? sonIz.q : null; let kalan = null; let at = null;
    const d = n.match(DEGIL); const i = n.match(ICIN_DEDIM);
    if (d) { at = d[2]; kalan = d[5].replace(/ (dedim|diyorum|diyom|sordum|soruyorum|soruyom)( ben| ya| ki)?$/, ''); } else if (i && !/(oyle|onu|bunu)$/.test(i[2])) kalan = i[2]; else kalan = n.replace(DUZELT, ' ').replace(/(^| )(hayir|yok|ya|yo|ben|sen|galiba|hala|kusura bakma|lan|aloo+)( |$)/g, ' ').trim();
    const kk = kokler(kalan || '');
    if (kk.length && q0) {
      const atK = at ? kokler(at) : []; const eski = sadelestirZ(q0).split(' ').filter((w) => !atK.some((x) => w.startsWith(x))).join(' ');
      const c = (kk.length >= 3 && dene(kalan, 0.4)) || dene(`${eski} ${kalan}`) || dene(`${kalan} ${eski}`) || (kk.length >= 2 && dene(kalan, 0.35)); if (c) return ver(onle(X('duzeldi', G.duzeldi), c), { q: `${eski} ${kalan}` });
    } else if (kk.length >= 2) { const c = dene(kalan, 0.4); if (c) return ver(onle(X('duzeldi', G.duzeldi), c), { q: kalan }); }
    if (kk.length && acikGd && !q0) { const z = sohbetSurdur({ b, metin: kalan, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(onle(X('duzeldi', G.duzeldi), yeni(z.metin, { ...z, metin: z.metin }))); }
    if (DUZELT.test(n) || !kk.length) return ver(yeni(q0 && !acikGd ? X('duzelt', G.duzelt).replace('{q}', sonIz.g) : X('duzeltSohbet', G.duzeltSohbet), { niyet: 'yanlisAnlama', tepki: 'yumusak', ...(acikGd ? { gd: { ...b.gd, yas: 0 } } : {}) }), { duzelt: true });
    if (q0 && kk.length) return ver(yeni(X('netles', G.netlesKonu).replace('{q}', kalan)), { q: `${q0} ${kalan}` });
  }
  if (onceki && kel <= 12) { const c = (kokler(n).length >= 3 && dene(metin, 0.4)) || dene(`${onceki.q} ${metin}`) || null; if (c) return ver(onle(X('duzeldi', G.duzeldi), c), { q: metin }); }

  // 2. Dönüş
  if (DON.test(n) && iz.length > 1) {
    const kalan = n.replace(DON, ' ').trim(); const k = kokler(kalan); const l = iz.slice(0, -1).reverse(); let en = null; for (const x of l) { const o = k.filter((y) => x.k.some((z) => z.startsWith(y) || y.startsWith(z))).length; if (o && (!en || o > en.o)) en = { x, o }; }
    const x = en?.x || (/(^| )(ha |hah |bak )?o (konu|mesele|is)|demin|az once|bastaki|ilk/.test(n) ? l[0] : null);
    if (x) { const ek = k.filter((y) => !x.k.some((z) => z.startsWith(y) || y.startsWith(z))); const c = ek.length || gunSoru(kalan) ? dene(`${x.q} ${kalan}`, 0.25) : null; if (c) return ver(onle(X('donus', G.donus), c), { q: `${x.q} ${kalan}` }); if (!gunSoru(kalan)) return ver(yeni(X('donusSor', G.donusSor).replace('{q}', x.g), { ciplar: [] }), { q: x.q }); }
  }

  // 3. Bilemeyeceği şey
  const bl = SAGLIK.test(n) ? null : bilemem(n); if (bl && !['kendiVerin', 'eylem', 'yazKayit', 'sorgu'].includes(ham.niyet) && !(BILGI.has(ham.niyet) && uygun(uyum(metin, ham)) && uyum(metin, ham).p > 0.5)) return ver(yeni(X(`bl-${bl}`, G[bl]), { niyet: 'bilemem', tepki: 'mutlu', gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0 } }));

  // 4. Sohbet sözüne verilmiş ekran, kayıt ya da bilgi cevabı: söz sohbetse sohbet sürer
  const gs = gunAra(metin, acikGd ? b.gd : null); const tr = turBul(metin, b.sonMetin || '');
  if (gs && tr && SOHBETE.has(ham.niyet) && !SAGLIK.test(n) && !(ham.niyet === 'uygulama' && (uygAra(metin)?.uyg || 0) > 0.97 && uygAra(metin).l[0].p >= 0.8) && gs.guv.t < 0.3 && gs.ham >= (SOR.has(ham.niyet) ? 0.5 : 0.62) && tr.yon < 0.35 && !ISTEK.test(n) && (kel > 1 || iz.length || acikGd) && !((tahmin(metin, 1)[0]?.p || 0) >= 0.6 && /^(bilgi:|n:dn-)/.test(tahmin(metin, 1)[0].e))) {
    const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(yeni(z.metin, { ...z }));
  }
  // Anlama modeli bir konudan emin ama cevap başka yerden geldiyse o konu anlatılır
  { const t = tahmin(metin, 1)[0]; if (t && /^(bilgi:|n:dn-)/.test(t.e) && !SAGLIK.test(n) && gs?.ham < 0.6 && ((['kendiVerin', ...SOR].includes(ham.niyet) && t.p >= 0.5) || (ham.niyet === 'uygulama' && t.p >= 0.8 && (uygAra(metin)?.uyg || 0) < 0.8))) { const y = konuyuAc(t.e, s, { ...b, gd: null }, n); if (y?.metin) return ver(kisisel(ic, yeni(y.metin, { ...y, adimlar: ['Sorunu anladım', 'Bilgilerime baktım'] }), n, metin, s, b, sec), { e: t.e }); } }

  // 5. Cevap söylenene uyuyor mu
  const ayni = (b.sonlar || []).includes(ham.metin.slice(0, 80)) && !['yazKayit', 'eylem', 'gulme', 'selam'].includes(ham.niyet);
  if (!SAGLIK.test(n) && (sonIz || acikGd || iz.length) && (BAK.has(ham.niyet) || ayni)) {
    const u = uyum(metin, ham); const ayniKonu = sonIz && izYas <= 2 && ham.danismaKonu && sonIz.konu === ham.danismaKonu.alt?.split('.')[0];
    if (ayni || SOR.has(ham.niyet) || !(uygun(u) || ayniKonu)) {
      const c = sonIz && izYas <= 2 && kel <= 9 && !acikGd ? dene(`${sonIz.q} ${metin}`) : null; if (c) return ver(kisisel(ic, c, n, metin, s, b, sec), { q: `${sonIz.q} ${metin}` });
      if (sonIz && izYas <= 2 && !acikGd && kel <= 12) { const d = sec2(sonIz.q); const e = d.yeni; const y = e ? konuyuAc(e, s, { ...b, gd: null }, n) : null;
        if (y?.metin && !(b.sonlar || []).includes(y.metin.slice(0, 80))) return ver(kisisel(ic, yeni(y.metin, { ...y, adimlar: ['Az önceki konuya döndüm', 'Sorduğun kısmı buldum'] }), n, metin, s, b, sec), { q: `${sonIz.q} ${metin}`, e });
        if (d.eski?.startsWith('bilgi:')) { const c2 = konununCumlesi(d.eski.slice(6), n); if (c2?.metin && !(b.sonlar || []).some((x) => x.includes(c2.metin.slice(0, 40)))) return ver(yeni(c2.metin, { ...c2 }), { q: `${sonIz.q} ${metin}`, e: d.eski }); }
        if (!d.eski && d.belki) { const z = konuyuAc(d.belki, s, { ...b, gd: null }, n); if (z?.metin && !(b.sonlar || []).includes(z.metin.slice(0, 80))) return ver(onle(X('belki', G.belki), yeni(z.metin, { ...z })), { q: `${sonIz.q} ${metin}`, e: d.belki }); }
        if (d.eski && gunSoru(n)) return ver(yeni(X('bukadar', G.bukadar)), { q: sonIz.q }); }
      const a = gunAra(metin, b.gd); const soh = a ? a.ham + 0.5 * a.guv.acik + 0.5 * a.guv.masum : 0;
      if (acikGd || soh > 0.55) { const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(yeni(z.metin, { ...z })); }
      if (ayni || !SOR.has(ham.niyet) || !(ham.ciplar || []).length || u.p < 0.12) { const kn = sonIz && izYas <= 2 ? sonIz.g : null; if (b.sordum) return ver(yeni(X('bilmem', G.bilmem), { niyet: 'bilemem' })); return ver(yeni((kn ? X('netles', G.netlesOnce) : X('netles', G.netles)).replace('{q}', kn || ''), { ciplar: (ham.ciplar || []).slice(0, SOR.has(ham.niyet) && u.p > 0.05 ? 2 : 0) }), { q: kn ? `${sonIz.q} ${metin}` : metin }); }
    }
  }
  return ver(kisisel(ic, ham, n, metin, s, b, sec));
}

/** "Pizza yesem olur mu": genel cevabın sonuna bugün kalan yer ve o yiyeceğin payı */
function kisisel(ic, c, n, metin, s, b, sec) {
  if (!['danisma', 'bilgi'].includes(c.niyet) || !ILERI.test(n) || KISI_DISI.test(n) || /(yerin var|yerin kald|kcal kald|bugün kalan)/.test(c.metin)) return c;
  let k = null; try { k = ic('Kaç kalorim kaldı?', s, {}, { ...sec }).metin.match(/([\d.]+)\s*kcal\s*(yerin var|kald)/); } catch { return c; } if (!k) return c;
  const kalan = +k[1].replace(/\./g, ''); let x = null; try { const l = besinKalemleri(metin).filter((y) => y.k > 20); if (l.length === 1) x = l[0]; } catch { /* besin bulunamadı */ }
  const ad = x?.ad.replace(/ \(.*\)$/, '').toLocaleLowerCase('tr'); const ek = !x ? `Bugün ${k[1]} kcal yerin var, porsiyonu ona göre seç.` : x.k <= kalan ? `Bugün ${k[1]} kcal yerin var; bir porsiyon ${ad} yaklaşık ${x.k} kcal, sığar.` : `Bugün ${k[1]} kcal yerin var; bir porsiyon ${ad} yaklaşık ${x.k} kcal, küçük bir parça daha rahat sığar.`;
  return { ...c, metin: `${c.metin} ${ek}` };
}

/** Sonraki mesaj için iz: hangi soru soruldu, hangi konu cevaplandı, son cevaplar */
function bitir(c, metin, b, kul, ek = {}) {
  if (!c.baglam) return c; const sayac = b.sayac || 0; let iz = b.iz || []; const sn = iz.at(-1); const surer = !ek.q && sn && sayac - sn.s <= 1 && metin.split(' ').length <= 6 && c.danismaKonu && sn.konu === c.danismaKonu.alt?.split('.')[0]; const q = String(ek.q || (surer ? `${sn.q} ${metin}` : metin)).slice(-140);
  if (BILGI.has(c.niyet) || (ek.q && c.niyet === 'netlestir')) iz = [...iz.filter((x) => x.q !== q), { q, g: metin.trim().slice(0, 60), e: ek.e || (c.danismaKonu?.alt ? `n:dn-${c.danismaKonu.alt}` : c.niyet === 'bilgi' && c.baglam.dk?.id ? `bilgi:${c.baglam.dk.id}` : null), k: kokler(sadelestirZ(`${q} ${(c.danismaKonu?.alt || '').replace(/\./g, ' ')}`)).slice(0, 12), konu: c.danismaKonu?.alt?.split('.')[0] || null, s: sayac }].slice(-8);
  return { ...c, baglam: { ...c.baglam, iz, sonlar: [...(b.sonlar || []), c.metin.slice(0, 80)].slice(-4), bgKul: [...(b.bgKul || []), ...kul].slice(-12), duzelt: !!ek.duzelt, sordum: c.niyet === 'netlestir', once: ek.once || null, egl: EGLENCE[c.niyet] ? { q: EGLENCE[c.niyet], s: sayac } : b.egl || null } };
}
