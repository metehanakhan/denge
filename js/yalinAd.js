// Yalın yemek adından kayda ("yoğurt", "süt", "makarna"). Yemek menüsü adları kısaltınca yalın soru paketli markaya, çiğ kayda ya da çikolatalıya
// gidiyordu (26 Aralık ad sınaması). Kalori sorusu, karşılaştırma ve gün girişi önce buraya bakar. Adlar ve değerler foods.js ve yemekAd.js'ten okunur.
import { FOODS, PISMEMIS, TEKRAR } from './foods.js';
import { ESKI_AD } from './yemekAd.js';
import { sadelestirZ } from './mebraZeka.js';

// Çiğ kayıt yalnız tarif malzemesidir (kullanıcı isteği, 26 Aralık: "ürün aramada göstermememiz lazım"): adı sorulunca pişmişi söylenir
const PISMISI = { 'dana-kiyma-cig': 'dana-kiyma', 'dana-kusbasi-cig': 'et-sote', 'tavuk-gogsu-cig': 'tavuk-gogsu-izgara', 'tavuk-but-cig': 'tavuk-but-izgara', 'hindi-gogsu-cig': 'hindi-gogsu', 'hamsi-cig': 'hamsi-izgara', 'mezgit-cig': 'mezgit-tava', 'somon-cig': 'somon-izgara', 'karides-cig': 'karides', 'kuru-fasulye-cig': 'kuru-fasulye', 'nohut-cig': 'nohut-haslanmis', 'kirmizi-mercimek-cig': 'mercimek-corbasi', 'yesil-mercimek-cig': 'mercimek-haslanmis', 'barbunya-cig': 'barbunya', 'pirinc-cig': 'pirinc-haslanmis', 'bulgur-cig': 'bulgur-pilavi', 'makarna-cig': 'makarna-sade', 'makarna-tam-bugday-cig': 'makarna-tam-bugday', 'patates-cig': 'patates-haslanmis', 'patlican-cig': 'patlican-kozlenmis', 'pirasa-cig': 'zeytinyagli-pirasa', 'taze-fasulye-cig': 'zeytinyagli-taze-fasulye', 'bamya-cig': 'zeytinyagli-bamya', 'enginar-cig': 'zeytinyagli-enginar' };
export const CIG = /(^| )(cig|cigken|pismemis|pismeden|haslanmamis|cigi|cigini)( |$)/;
/** Çiğ kaydın pişmişi; pişmişi listede yoksa kendisi */
export const pismisi = (f) => (f && PISMEMIS.has(f.id) && FOODS.find((x) => x.id === PISMISI[f.id])) || f;
export const yalin = (x) => x.replace(/ \(.*?\)/g, '').trim();
export const EK = /^(n?[iu]n|n?[iu]|s[iu](n[iu]?n?|yla)?|n?[dt]a(n|ki)?|n?[dt]e(n|ki)?|y?[iu]|y?[ae]|n[ae]|l[ae]r[a-z]{0,5}|y?l[ae]|l[iu]|c[iu]k|m|[iu]m[iu]?|m[iu])$/;
export const tutar = (soz, ad) => { if (soz === ad) return true; for (const k of [ad, ad.replace(/k$/, 'g').replace(/c$/, 'c').replace(/p$/, 'b').replace(/t$/, 'd')]) if (soz.startsWith(k) && k.length >= 3 && EK.test(soz.slice(k.length))) return true; return false; };
/** Yalın ad > kayıt ("yoğurt", "süt", "makarna"): önce yeni adı tıpatıp bu olan kayıt, yoksa eski adının parantezsiz hâli bu olan ilk kayıt.
 *  Çiğ kayıt ve paketli marka yalın soruda seçilmez. Soru, karşılaştırma ve gün girişi buradan geçer. */
// Aynı yalın adı taşıyan birkaç kayıttan hangisi: 1.20.5'te söylenen (ad sınaması, 26 Aralık)
const ONCE = { dondurma: 'dondurma-vanilyali', gozleme: 'gozleme-kiymali', makarna: 'makarna-salcali', muffin: 'muffin-sade', pogaca: 'pogaca-sade', puding: 'puding-vanilya', misir: 'misir-koçan-koz', waffle: 'waffle-sade', 'tavuk but': 'tavuk-but-derili', 'hindistan cevizi': 'hindistan-cevizi-taze', 'portakalli gazli icecek': 'gazli-portakal', cay: 'cay-sekerli', 'kuru fasulye': 'kuru-fasulye', 'taze fasulye': 'zeytinyagli-taze-fasulye', smoothie: 'smoothie-muz', cookie: 'cookie', 'tel kadayif': 'kadayif', 'sut': 'sut-tam-yagli', yogurt: 'yogurt-tam-yagli', kruvasan: 'kruvasan', 'makarna salatasi': 'makarna-salatasi-yogurtlu', peynir: 'beyaz-peynir', corba: 'mercimek-corbasi', salata: 'mevsim-salata', tavuk: 'tavuk-gogsu-izgara' };
/** Yeni fırın ürünlerinin halk ağzı adları > listedeki ad (sade) */
const TAKMA = { salgam: 'salgam suyu', 'ice latte': 'buzlu latte', 'iced latte': 'buzlu latte', 'soguk latte': 'buzlu latte', 'soguk kahve': 'buzlu latte', 'buzlu kahve': 'buzlu latte', 'ice americano': 'buzlu americano', 'iced americano': 'buzlu americano', 'soguk americano': 'buzlu americano', 'sicak cay': 'sekersiz cay', 'demli cay': 'sekersiz cay', 'acik cay': 'sekersiz cay', 'siyah cay': 'sekersiz cay', 'cay bardagi cay': 'sekersiz cay', 'dana sote': 'et sote', 'kusbasi sote': 'et sote', 'dana kusbasi sote': 'et sote', 'dana kusbasi': 'et sote', 'dana eti sote': 'et sote', 'kurt boregi': 'kut boregi', 'kut borek': 'kut boregi', 'kurt borek': 'kut boregi', 'sade borek': 'kut boregi', 'sekerli borek': 'kut boregi', 'pudra sekerli borek': 'kut boregi', 'bosnak borek': 'bosnak boregi', 'kiymali bosnak borek': 'bosnak boregi', 'kiymali bosnak boregi': 'bosnak boregi', 'gul borek': 'gul boregi', 'dereotlu pogaca': 'dereotlu peynirli pogaca', 'peynirli dereotlu pogaca': 'dereotlu peynirli pogaca', 'ay corek': 'ay coregi', 'zeytinli acmasi': 'zeytinli acma' };
/** Çeşidi sorulan adlar: "kır pidesi" tek kayıt değildir, "kıymalı pide" ile karışmaz */
const CESITLI = ['kir pidesi']; let CES = null, cesBoy = 0;
export function cesitler() { if (CES && cesBoy === FOODS.length) return CES; cesBoy = FOODS.length; CES = new Map(); for (const k of CESITLI) { const l = FOODS.filter((f) => !f.marka && !f.barkod && sadelestirZ(yalin(f.ad)).endsWith(` ${k}`)); if (l.length > 1) CES.set(k, l); } return CES; }
let YALIN = null, yalinBoy = 0;
export function yalinTablo() {
  if (YALIN && yalinBoy === FOODS.length) return YALIN; yalinBoy = FOODS.length; YALIN = new Map(); const l = FOODS.filter((f) => !f.marka && !f.barkod); const koy = (ad, f) => { const k = sadelestirZ(yalin(ad)); if (k.length >= 3 && !YALIN.has(k)) YALIN.set(k, pismisi(f)); };
  const pis = l.filter((f) => !PISMEMIS.has(f.id)), cig = l.filter((f) => PISMEMIS.has(f.id));
  // Halk ağzı: hedef adı listede varsa bağlanır, yoksa söylenmez
  for (const [a, h] of Object.entries(TAKMA)) { const f = l.find((x) => sadelestirZ(yalin(x.ad)) === h); if (f) YALIN.set(a, f); }
  for (const [k, id] of Object.entries(ONCE)) { const f = l.find((x) => x.id === id); if (f) YALIN.set(k, f); }
  for (const f of pis) koy(f.ad, f); for (const f of pis) for (const p of (ESKI_AD[f.id] ? yalin(ESKI_AD[f.id]).split(' / ') : [])) koy(p, f); for (const x of TEKRAR) { const f = l.find((y) => y.id === x.ayni); if (f) koy(x.ad, f); }
  for (const f of cig) { koy(f.ad, f); koy(ESKI_AD[f.id] || f.ad, f); }
  return YALIN;
}
/** Yalın adın kaydı: "yoğurt", "yoğurdun", "sütten" */
export function yalinBul(n) { const e = yalinTablo().get(n); if (e) return e; const w = n.split(' '); for (const [k, f] of yalinTablo()) { const t = k.split(' '); if (t.length === w.length && t.every((x, i) => tutar(w[i], x))) return f; } return null; }
