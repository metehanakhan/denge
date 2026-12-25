// Yemek, tarif ve menü adları (kullanıcı isteği, 26 Aralık: "tariflere odaklansın, yeni tariflere alışsın, isimlere"): sözün içinde bir adın TAMAMI
// geçiyorsa ("acukanın tarifi", "boyozdan yesem kaç kalori", "tarama kaç kalori") soru doğrudan o kayda gider, ekran anlatımına ya da
// sohbete kaymaz. Ad, eski ad, halk ağzı ve değerler elle yazılmaz: foods.js, yemekAd.js, ayristir.js, menuler.js ne diyorsa o okunur.
import { FOODS, PISMEMIS } from './foods.js';
import { ESKI_AD } from './yemekAd.js';
import { HALK_AGZI } from './ayristir.js';
import { MENULER } from './menuler.js';
import { tarifListesi, tarifDetayi } from './mebraTarif.js';
import { sadelestirZ } from './mebraZeka.js';

// Çiğ kayıt yalnız tarif malzemesidir (kullanıcı isteği, 26 Aralık: "ürün aramada göstermememiz lazım"): adı sorulunca pişmişi söylenir
const PISMISI = { 'dana-kiyma-cig': 'dana-kiyma', 'dana-kusbasi-cig': 'dana-kusbasi', 'tavuk-gogsu-cig': 'tavuk-gogsu-izgara', 'tavuk-but-cig': 'tavuk-but-izgara', 'hindi-gogsu-cig': 'hindi-gogsu', 'hamsi-cig': 'hamsi-izgara', 'mezgit-cig': 'mezgit-tava', 'somon-cig': 'somon-izgara', 'karides-cig': 'karides', 'kuru-fasulye-cig': 'kuru-fasulye', 'nohut-cig': 'nohut-haslanmis', 'kirmizi-mercimek-cig': 'mercimek-corbasi', 'yesil-mercimek-cig': 'mercimek-haslanmis', 'barbunya-cig': 'barbunya', 'pirinc-cig': 'pirinc-haslanmis', 'bulgur-cig': 'bulgur-pilavi', 'makarna-cig': 'makarna-sade', 'makarna-tam-bugday-cig': 'makarna-tam-bugday', 'patates-cig': 'patates-haslanmis', 'patlican-cig': 'patlican-kozlenmis', 'pirasa-cig': 'zeytinyagli-pirasa', 'taze-fasulye-cig': 'zeytinyagli-taze-fasulye', 'bamya-cig': 'zeytinyagli-bamya', 'enginar-cig': 'zeytinyagli-enginar' };
const CIG = /(^| )(cig|cigken|pismemis|pismeden|haslanmamis|cigi|cigini)( |$)/;
/** Çiğ kaydın pişmişi; pişmişi listede yoksa kendisi */
export const pismisi = (f) => (f && PISMEMIS.has(f.id) && FOODS.find((x) => x.id === PISMISI[f.id])) || f;
const yalin = (x) => x.replace(/ \(.*?\)/g, '').trim();
const EK = /^(n?[iu]n|n?[iu]|s[iu](n[iu]?n?|yla)?|n?[dt]a(n|ki)?|n?[dt]e(n|ki)?|y?[iu]|y?[ae]|n[ae]|l[ae]r[a-z]{0,5}|y?l[ae]|l[iu]|c[iu]k|m|[iu]m[iu]?|m[iu])$/;
const tutar = (soz, ad) => { if (soz === ad) return true; for (const k of [ad, ad.replace(/k$/, 'g').replace(/c$/, 'c').replace(/p$/, 'b').replace(/t$/, 'd')]) if (soz.startsWith(k) && k.length >= 3 && EK.test(soz.slice(k.length))) return true; return false; };
/** Beş harften uzun sözcükte tek harf eksik, fazla, yanlış ya da yer değiştirmiş */
function yakin(a, b) { if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5 || a[0] !== b[0]) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); }

let DIZIN = null; let boy = 0;
function dizin() {
  if (DIZIN && boy === FOODS.length) return DIZIN; boy = FOODS.length; const l = []; const gor = new Set();
  const ekle = (ad, x, oncelik) => { const t = sadelestirZ(yalin(ad)).split(' ').filter(Boolean); const k = `${t.join(' ')}|${x.tip}`; if (!t.length || t.join('').length < 4 || gor.has(k)) return; gor.add(k); l.push({ t, oncelik, ...x }); };
  // Parantezli eski adın tamamı da bir addır: "Baklava (fıstıklı)", "Mocha (kremasız)"
  const ekleTam = (ad, x) => { if (/[(/]/.test(ad)) ekle(ad.replace(/[(),/]/g, ' ').replace(/\s+/g, ' '), x, 2); };
  const by = new Map(FOODS.map((f) => [f.id, f])); const tarif = tarifListesi(); const tk = new Set(tarif.map((x) => x.k)); const yemek = (f) => ({ tip: 'yemek', id: f.id, ad: yalin(f.ad), f, tarif: tk.has(`y:${f.id}`) ? `y:${f.id}` : null });
  for (const f of FOODS) if (!f.marka && !f.barkod) { ekle(f.ad, yemek(f), 3); ekleTam(f.ad, yemek(f)); }
  for (const [id, ad] of Object.entries(ESKI_AD)) if (by.has(id)) { const x = yemek(by.get(id)); for (const p of yalin(ad).split(' / ')) ekle(p, x, 2); ekleTam(ad, x); }
  for (const [soz, id] of Object.entries(HALK_AGZI)) if (typeof id === 'string' && by.has(id) && soz.length >= 5) ekle(soz, yemek(by.get(id)), 1);
  for (const x of tarif) ekle(x.ad, { tip: 'yemek', id: null, ad: yalin(x.ad), f: null, tarif: x.k }, 1);
  for (const m of MENULER) ekle(m.ad.replace(/[,/].*$/, ''), { tip: 'menu', id: m.id, ad: m.ad }, 2);
  return (DIZIN = l);
}

const KALORI = /(^| )(kac kalori|kalorisi|kalorili|kac kcal|ne kadar kalori|kalori[a-z]* (ne|kac))/; const DEGER = [['p', /(^| )protein/], ['c', /karbonhidrat/], ['f', /(^| )yag(i|dan)? (ne kadar|kac)|kac gram yag/], ['l', /(^| )lif/], ['s', /(^| )tuz(u|dan) (ne|kac|cok)/], ['sk', /(^| )seker(i|den) (ne|kac|cok)/]];
const TARIF = /(^| )(tarif[a-z]*|nasil (yapil|yapa|yapi|hazirla|pisir|pisiyo)[a-z]*|yapilisi|yapimi|malzemeleri|malzemesi|icinde ne(ler)? var|yapmak istiyorum|yapalim|yapacagim|yapicam|yapcam)( |$)/; const YERINE = /(^| )yerine( |$)/; const MENU = /(^| )(menu[a-z]*|sofra[a-z]*|gun[a-z]*|ne var|neler var|goster|ac|anlat|nedir|kac kalori)( |$)/;
const NEDIR = /(^| )(nedir|ne demek|neyin nesi|nasil bir (yemek|sey)|ne yemegi)( |$)/; const DOLGU = new Set('kac kalori kalorisi kalorili kcal ne kadar gram gr protein proteini karbonhidrat karbonhidrati yag yagi yagdan lif lifi tuz tuzu seker sekeri tarif tarifi tarifini tarifin nasil yapilir yapiliyor yapiliyo yapilyor yaparim yapabilirim yapacagim yapayim yapilisi yapimi yapilir mi mu malzemeleri malzemesi neler icinde var yapmak istiyorum yapalim yapicam yapcam yerine yesem yiyeyim yiyebilirim yiyim yemeliyim alirim alsam eder yapar peki ya bana bir bi 1 tane adet porsiyon dilim kase evde bizim o bu su iyi hafif saglikli mi olur acaba sence soyle soylesene ver versene verir misin lazim goster ac tabak cig cigken pismemis nedir demek nesi neyin sey yemek yemegi en az cok baska icin de da sende bul bulur hazirla hazirlanir pisirilir pisirilir pisiriyoruz pisirsem menu menusu menusunde menuyu gunu anlat hakkinda bilgi yaz kanka mebran hocam lutfen neyle yaklasik toplam ortalama icerir degeri besin degerleri aksama aksam ogle oglene yarin bugun'.split(' '));

/** Dolgu dışında kalan sözcükler */
export const icerikSoz = (n) => n.split(' ').filter((w) => !DOLGU.has(w) && !/^\d+$/.test(w));
/** Sözde adı eksiksiz geçen kayıt: { x, kalan: adın dışında kalan içerik sözcükleri }; en uzun ve en öncelikli ad */
export function adBul(n) {
  const w = n.split(' '); let en = null;
  for (const yaklas of [false, true]) {
    for (const x of dizin()) { const L = x.t.length; for (let i = 0; i + L <= w.length; i++) { let ok = true, p = 0; for (let j = 0; j < L && ok; j++) { const s = w[i + j]; if (s === x.t[j]) p += 3; else if (tutar(s, x.t[j])) p += 2; else if (yaklas && (yakin(s, x.t[j]) || (s.length > 6 && yakin(s.slice(0, x.t[j].length), x.t[j]) && EK.test(s.slice(x.t[j].length))))) p += 1; else ok = false; }
      if (!ok) continue; const kalan = [...w.slice(0, i), ...w.slice(i + L)].filter((k) => !DOLGU.has(k) && !/^\d+$/.test(k)); const pu = L * 10 + p + x.oncelik - kalan.length * 4; if (!en || pu > en.pu) en = { x, kalan, pu, yaklas }; } }
    if (en && !en.kalan.length) return en; }
  return en;
}

const porKcal = (f) => Math.round((f.k * (f.por?.[0]?.[1] || 100)) / 100);
// Hamur işinin yerine haşlanmış kinoa değil, daha hafif bir hamur işi; pilavın yerine pilav ya da makarna
const AILE = [/borek|pogaca|boyoz|simit|(^| )acma|katmer|gozleme|kruvasan|(^| )pide( |si|$)|lahmacun|pankek|krep|tost/, /pilav|makarna|spagetti|penne|eriste|kuskus|risotto|lazanya|gnocchi|manti|fettuccine|ravioli/, /^(?!.*(corba|salata)).*(sarma|dolma)/, /ezme|humus|tarama|haydari|acuka|mutebbel|topik|cacik|borani|tarator|kopoglu/];
const aile = (f) => AILE.findIndex((re) => re.test(sadelestirZ(f.ad)));
const DISI = new Set(['Yağ, Sos & Ek']); const ICECEK = new Set(['İçecekler', 'Kahve & Çay']);
/** Aynı kümeden (ad sonu, sonra kategori) porsiyonu daha hafif üç yemek; sayılar listeden */
function yerineSec(f) {
  const k0 = porKcal(f); const a = aile(f); const sonu = sadelestirZ(yalin(f.ad)).split(' ').at(-1).slice(0, 5); const ilk = sadelestirZ(yalin(f.ad)).split(' ')[0].slice(0, 5);
  const l = FOODS.filter((x) => x.id !== f.id && !x.marka && !x.barkod && !PISMEMIS.has(x.id) && (a >= 0 ? aile(x) === a : x.kat === f.kat) && !DISI.has(x.kat) && (ICECEK.has(x.kat) ? k0 > 15 && porKcal(x) <= k0 * 0.7 : porKcal(x) >= 60 && porKcal(x) <= Math.max(k0 * 0.85, 120))).map((x) => { const t = sadelestirZ(yalin(x.ad)).split(' '); return { x, p: (t.at(-1).startsWith(sonu) ? 2 : 0) + (t[0].startsWith(ilk) ? 1 : 0) + (x.p * 4) / Math.max(40, x.k) }; });
  const sec = []; const kok = new Set(); for (const { x } of l.sort((a, b) => b.p - a.p || porKcal(a.x) - porKcal(b.x))) { const kk = sadelestirZ(x.ad).split(' ')[0]; if (kok.has(kk)) continue; kok.add(kk); sec.push(x); if (sec.length === 3) break; } return sec;
}

/** Ad ve istek açıksa asıl soru: { q } tam soru, { m } hazır cevap, { tarif } tarif anahtarı, { menu } menü adı; değilse null */
export function adSorusu(n) {
  const kel = n.split(' ').length; if (kel < 2 || kel > 12) return null;
  const kal = KALORI.test(n), dg = DEGER.find(([, re]) => re.test(n)), tr = TARIF.test(n), ye = YERINE.test(n); if (!kal && !dg && !tr && !ye && !MENU.test(n)) return null;
  if (/(^| )(yedim|ictim|ekle|kaydet|yazdim|sil|hatirlat)( |$)/.test(n)) return null;
  const e = adBul(n); if (!e || e.kalan.length || (CIG.test(n) && !e.x.t.includes('cig') && !PISMEMIS.has(e.x.id))) return null; const { x } = e;
  if (x.tip === 'menu') return x.t.length < 2 && !/menu/.test(n) ? null : { menu: x.id, ad: x.ad };
  if (NEDIR.test(n) && x.f && x.tarif) { const d = tarifDetayi(x.tarif); const ml = (d?.malzemeler || d?.malzeme || []).map((z) => (typeof z === 'string' ? z : z.ad)).filter(Boolean).slice(0, 5); return ml.length < 2 ? null : { nedir: true, id: x.id, ad: x.ad, m: `${x.ad} şunlarla yapılır: ${ml.map((z) => yalin(z).toLocaleLowerCase('tr')).join(', ')}. ${x.f.por?.[0]?.[0] || '100 g'} ${porKcal(x.f)} kcal.`, cip: [`${x.ad} tarifi`] }; }
  if (ye && x.f) { const l = yerineSec(x.f); if (!l.length) return null; const p = x.f.por?.[0]?.[0] || '100 g'; return { yer: true, icecek: ICECEK.has(x.f.kat), m: `${x.ad} (${p}) ${porKcal(x.f)} kcal. Yerine benzer ama daha hafif şunlar olur: ${l.map((y) => `${yalin(y.ad).toLocaleLowerCase('tr')} (${y.por?.[0]?.[0] || '100 g'}, ${porKcal(y)} kcal)`).join(', ')}.`, id: x.id, cip: l.filter((y) => tarifListesi().some((z) => z.k === `y:${y.id}`)).slice(0, 2).map((y) => `${yalin(y.ad)} tarifi`) }; }
  if (tr && !kal && !dg) return x.tarif ? { tarif: x.tarif, ad: x.ad } : null;
  if ((kal || dg) && x.f) {
    const ps = pismisi(x.f); if (ps === x.f) return { id: x.id, ad: x.ad, oge: dg ? dg[0] : null };
    if (!CIG.test(n)) return { id: ps.id, ad: yalin(ps.ad), oge: dg ? dg[0] : null };
    const d = kal || !dg || !'pcfl'.includes(dg[0]) ? (f) => `${Math.round(f.k)} kcal` : (f) => `${String(Math.round(f[dg[0]] * 10) / 10).replace('.', ',')} g ${{ p: 'protein', c: 'karbonhidrat', f: 'yağ', l: 'lif' }[dg[0]]}`;
    return { id: x.id, ad: yalin(ps.ad), m: `Çiğ ${x.ad.toLocaleLowerCase('tr')} 100 gramda ${d(x.f)}. ${yalin(ps.ad)} ise 100 gramda ${d(ps)}. Pişince suyu değiştiği için ikisi farklı çıkar; tabağındakini yazarken pişmişini seç.`, cip: [`${yalin(ps.ad)} kaç kalori`] };
  }
  return null;
}

/** Söylenen yemeğin adı ("akşama yuvalama yedim" > Yuvalama); tek sözcüklü ad yalnız yemekten söz ediliyorsa sayılır, çünkü "tarama" barkod da olabilir */
export function yemekSozu(n) { const e = adBul(n); if (!e || e.yaklas || e.x.tip !== 'yemek') return null; if (e.x.t.length < 2 && !/(^| )(ye[a-z]{2,}|yiy[a-z]+|sev[a-z]+|canim|pisir[a-z]*|yaptim|yapti|tarif[a-z]*|kalori[a-z]*|ismarla[a-z]*|tatt[a-z]*|bayil[a-z]*)( |$)/.test(n)) return null; const f = pismisi(e.x.f); if (f !== e.x.f) return { ad: yalin(f.ad), t: e.x.t, kalan: e.kalan, f, tarif: null, por: f.por?.[0]?.[0] || '100 g', kcal: porKcal(f) }; return { ad: e.x.ad, t: e.x.t, kalan: e.kalan, f, tarif: e.x.tarif, por: f?.por?.[0]?.[0] || '100 g', kcal: f ? porKcal(f) : null }; }
