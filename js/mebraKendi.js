// Mebran: "nabzım kaç", "bu hafta ortalama proteinim ne", "dün yağım kaçtı", "bu ay nasıl geçti" gibi kendi kaydını soran cümleler.
// Cevap yalnız kayıttan gelir; kayıt yoksa bunu söyler ve nereden girileceğini gösterir. Ekranın kendisini soran cümle
// ("nerede", "nasıl girerim", "ne işe yarar") buraya girmez, js/mebraUygulama.js'indir. Yorum ve tanı yok.
import { gunEkle } from './store.js';
import { gunToplam, plan, kayitModu, lifHedefi, gunlukSodyumSiniri, vucutYagi, sonOlcumler, suHedefi } from './calc.js';
import { sayi, ondalik, ondalikSabit } from './ui.js';
import { gunBul, gunAdi } from './mebraKomut.js';
import { saatYaz } from './mebraSaat.js';

const buyuk = (t) => t.charAt(0).toLocaleUpperCase('tr') + t.slice(1);
const ort = (l) => l.reduce((a, x) => a + x, 0) / (l.length || 1);
const C = (metin, ek = {}) => ({ metin, niyet: 'kendiVerin', kartlar: [], ciplar: [], eylemler: [], tepki: 'mutlu', adimlar: ['Kayıtlarına baktım'], ...ek });

// ---------- Soru mu, neyi soruyor ----------
const EKRAN = /(^| )(nerede[a-z]*|nerde[a-z]*|nereye|nereden|nerden|nasil (gir|ekle|sil|duzelt|yaz|olc|gor|bak|bagla|degis|kaydet|hesapla|ayarla|yap|dusur|artir|azalt|ac|kapat|indir|yuksel)[a-z]*|ne ise yara[a-z]*|nedir|ne demek|neden|niye|hangi (ekran|sekme|sayfa|menu)|ekran[a-z]*|sekme[a-z]*|kart[a-z]*|kutu[a-z]*|dugme[a-z]*|ayar[a-z]*|grafi[kg][a-z]*|bildirim[a-z]*|hatirlat[a-z]*|gorunmuyo[a-z]*|cikmiyo[a-z]*|gelmiyo[a-z]*|olmali[a-z]*|almaliyim|gerek[a-z]*|lazim|kac (olur|olsun)|hedef[a-z]*|normal[a-z]*|kurulumda|uygulama[a-z]*|kiloa[a-z]*)( |$)/;
const KAC = /(^| )(kac(ti|mis|di)?|kacta|ne kadar(di|mis)?|nasil(di|mis)?|ne durumda|neydi|ne oldu|ne|ortalama[a-z]*|son durum|iyi mi|az mi|cok mu|yuksek mi|dusuk mu|yeterli mi|degisti mi|dustu mu|artti mi)( |$)/;
const M = [ // [kimlik, iyelikli söz]
  ['yagOran', /(^| )(vucut yag(im|i)|yag (oranim|yuzdem|orani|yuzdesi))[a-z]*/], ['hrv', /kalp hizi degiskenligi[a-z]*|(^| )hrv[a-z]*/],
  ['nabiz', /(^| )(dinlenme )?(nabzim|nabiz|kalp atisim|kalp atim)[a-z]*/], ['spo2', /(^| )(kandaki oksijen|oksijen)(im|i|imiz)?[a-z]*/], ['solunum', /(^| )(solunumum|solunum sayim|nefes sayim)[a-z]*/], ['vo2', /(^| )(vo2|kondisyonum)[a-z]*/],
  ['kat', /(^| )(kac kat ciktim|ciktigim kat)/], ['mesafe', /(^| )(kac km (yurudum|yol)|yurudugum (mesafe|yol)|mesafem)/], ['tansiyon', /(^| )tansiyonum[a-z]*/],
  ['uyku', /(^| )(uykum|uyku (surem|ortalamam))[a-z]*|kac saat uyu(dum|musum|yorum)/],
  ['c', /(^| )(karbonhidrat|karb)(im|imi)?( |$)/], ['p', /(^| )protein(im|imi)?( |$)/], ['l', /(^| )lif(im|imi)?( |$)/], ['s', /(^| )(tuzum|sodyumum|tuz (aldim|almisim)|sodyum (aldim|almisim))/], ['f', /(^| )yag(im|imi)( |$)|(^| )yag (aldim|almisim)/],
];
const BOLGE = [['gogus', /(^| )(gogus|gogsum)[a-z]*/, 'göğüs'], ['kalca', /(^| )(kalcam|kalca|basenim)[a-z]*/, 'kalça'], ['boyun', /(^| )(boynum|boyun olcum|boyun)( |$)/, 'boyun'], ['karin', /(^| )(karnim|karin olcum|gobegim)( |$)/, 'karın'], ['bel', /(^| )(belim|bel olcum|bel cevrem|bel)( |$)/, 'bel'], ['omuz', /(^| )(omuz olcum|omuzum|omzum)( |$)/, 'omuz'], ['kol', /(^| )(kol olcum|pazum|kolum)( |$)/, 'pazu'], ['uyluk', /(^| )(uylugum|uyluk olcum|bacak olcum)( |$)/, 'uyluk'], ['baldir', /(^| )(baldirim|baldir olcum)( |$)/, 'baldır']];
const BESIN = { c: ['karbonhidrat', 'karbonhidrat', 'g'], p: ['protein', 'protein', 'g'], f: ['yağ', 'yağ', 'g'], l: ['lif', 'lif', 'g'], s: ['sodyum', 'sodyum', 'mg'] };
const AGRI = /(agri|aci|tutul|sanci|kirildi|sis(ti|iyo)|uyus|zonk)/;
const DONEM = /(gecen hafta|bu hafta|haftalik|hafta|gecen ay|bu ay|aylik|son \d+ (gun|hafta|ay)|bu yil|bugun|dun|gunum)/;
const GECTI = /(^| )(nasil (gecti|geciyo|geciyor|gitti|gidiyor|gidiyo|gecmis|gidiyorum|gittim|gecirdim)|nasildi|nasil bir (hafta|ay|gun)(di)?|ozet[a-z]*|ne yaptim)( |$)/;
const INCELDI = /(toplam|kac|ne kadar).*(cm|santim|olcu)?.*(inceldim|incelmisim|kuculdum|gitti olcu|inceldi)|(^| )(kac|toplam) (cm|santim) (verdim|gitti|kaybettim|eksildi)/;

function donem(n, bugun) {
  const hb = (t) => { const d = new Date(`${t}T12:00:00`).getDay(); return gunEkle(t, -((d + 6) % 7)); }; const ay = bugun.slice(0, 7);
  const m = n.match(/son (\d+|iki|uc|bir) (gun|hafta|ay)/); if (m) { const k = +m[1] || { bir: 1, iki: 2, uc: 3 }[m[1]]; return { bas: gunEkle(bugun, 1 - k * { gun: 1, hafta: 7, ay: 30 }[m[2]]), son: bugun, ad: `son ${k} ${{ gun: 'gün', hafta: 'hafta', ay: 'ay' }[m[2]]}` }; }
  if (/gecen hafta/.test(n)) { const b = hb(bugun); return { bas: gunEkle(b, -7), son: gunEkle(b, -1), ad: 'geçen hafta' }; }
  if (/(bu hafta|haftalik|haftam|(^| )hafta( |$))/.test(n)) return { bas: hb(bugun), son: bugun, ad: 'bu hafta' };
  if (/gecen ay/.test(n)) { const son = gunEkle(`${ay}-01`, -1); return { bas: `${son.slice(0, 7)}-01`, son, ad: 'geçen ay' }; }
  if (/(bu ay|aylik|(^| )ayim( |$))/.test(n)) return { bas: `${ay}-01`, son: bugun, ad: 'bu ay' };
  if (/(^| )ortalama[a-z]*/.test(n)) return { bas: gunEkle(bugun, -6), son: bugun, ad: 'son 7 gün' };
  return null;
}
const gunler = (d) => { const l = []; for (let t = d.bas; t <= d.son; t = gunEkle(t, 1)) l.push(t); return l; };
const yazili = (s, d) => gunler(d).map((t) => ({ t, x: gunToplam(t), g: s.gunler?.[t] })).filter((z) => z.x.kayit);

export const ekranSorusu = (n) => EKRAN.test(n);
/** Kendi kaydını soran cümle: { tur, … } ya da null. n: sadeleşmiş metin */
export function kendiSorusu(n) {
  const kel = n.split(' ').length; if (kel > 10 || EKRAN.test(n) || /(^| )(gonder|paylas|indir|yazdir|goster|cikti|rapor)[a-z]*( |$)|(^| )ozetle( |$)/.test(n)) return null;
  if (INCELDI.test(n) && !/(kilo|kg)/.test(n)) return { tur: 'inceldi' };
  if (GECTI.test(n) && DONEM.test(n) && kel <= 7 && !/(sinav|toplanti|mac|tatil|mulakat|dugun|is |okul|ders|randevu|bulusma|gorusme|sen|senin|gecen? sene)/.test(n)) return { tur: 'ozet' };
  if (!KAC.test(n) || AGRI.test(n) || (/\d/.test(n) && !/son \d+ (gun|hafta|ay)|vo2/.test(n))) return null;
  for (const [id, re] of M) if (re.test(n)) return (['c', 'p', 'l', 'f'].includes(id) && !/(im|imi)( |$)|(aldim|almisim|yedim|yemisim)/.test(n)) || (id === 'spo2' && !/oksijen(im|imi|im[a-z]*)( |$)/.test(n)) || (id === 'nabiz' && !/(nabzim|atisim|atim)/.test(n)) ? null : { tur: 'olcum', id };
  const iyelik = /(olcum|cevrem)( |$)/.test(n); for (const [id, re, ad] of BOLGE) if (re.test(n) && (iyelik || /(belim|gogsum|boynum|kalcam|basenim|karnim|gobegim|pazum|uylugum|baldirim)( |$)/.test(n)) && kel <= 7) return { tur: 'bolge', id, ad };
  return null;
}

// ---------- Cevap ----------
// Saatten gün gün gelen ölçüler (alanlar js/olcuEkran.js OLCU ile aynı): ad, "…n/değerin" hâli, birim, yüzde mi, gün toplamı mı
const OLCU = {
  nabiz: { ad: 'dinlenme nabzı', senin: 'dinlenme nabzın', birim: ' atım', al: (s) => s.saglikVeri?.nabiz },
  spo2: { ad: 'kandaki oksijen', senin: 'kandaki oksijen değerin', birim: '', on: '%', al: (s) => s.hcGosterge?.spo2 },
  hrv: { ad: 'kalp hızı değişkenliği', senin: 'kalp hızı değişkenliğin', birim: ' ms', al: (s) => s.hcGosterge?.hrv },
  solunum: { ad: 'solunum', senin: 'solunum sayın', birim: ' nefes/dk', al: (s) => s.hcGunluk?.solunum },
  vo2: { ad: 'kondisyon', senin: 'kondisyon değerin', birim: '', on: 'VO₂ max ', al: (s) => s.hcGunluk?.vo2 },
  kat: { ad: 'çıkılan kat', senin: 'çıktığın kat', birim: ' kat', topla: true, al: (s) => s.hcGunluk?.kat },
  mesafe: { ad: 'mesafe', senin: 'aldığın yol', birim: ' km', topla: true, al: (s) => s.hcGunluk?.mesafe?.map((x) => ({ ...x, deger: x.deger / 1000 })) },
};
const NEREDEN = {
  nabiz: 'Saatini bağlarsan kendiliğinden gelir; istersen Sağlık ekranındaki “Dinlenme nabzı” kutusundan elle yazabilirsin.', uyku: '“Gece 12’de yattım 7’de kalktım” diye bana yazabilir ya da Uyku ekranından girebilirsin.',
  tansiyon: '“Tansiyonum 12’ye 8” diye bana yazarsan kaydederim.', yagOran: 'Akıllı tartıdan gelir; mezurayla boyun, bel ve kalçanı girersen ben de hesaplarım.',
};
const SAATTEN = 'Bu değer yalnız saatinden gelir. Saatin ölçüyorsa Sağlık ekranından bağladığında burada görürüm.';
export function kendiCevabi(n, s, { bugun, ekran = () => [] }) {
  const q = kendiSorusu(n); if (!q) return null; const kayit = kayitModu(s.profil); const d = donem(n, bugun); const gun = !d ? gunBul(n, bugun) || (/(^| )bugun/.test(n) ? bugun : null) : null; const gAd = (t) => buyuk(gunAdi(t, bugun));
  if (q.tur === 'ozet') return ozet(n, s, bugun, d, gun, kayit);
  if (q.tur === 'inceldi') {
    if (kayit) return C('Bu dönemde ölçü değişimini izlemiyorum; bedenin şu an başka bir iş yapıyor. Sorun olursa doktorunla konuş.', { tepki: 'yumusak' });
    const { ilk, son, tarih } = sonOlcumler(); const l = BOLGE.map(([id, , ad]) => ({ ad, f: son[id] != null && ilk[id] != null ? Math.round((ilk[id] - son[id]) * 10) / 10 : 0 })).filter((x) => x.f > 0); const say = (s.olcum || []).length;
    if (say < 2) return C(say ? 'Tek ölçü kaydın var, karşılaştıracak ikinci bir ölçü gerekiyor. İki hafta arayla ölçersen farkı söylerim.' : 'Henüz ölçü kaydın yok. Mezurayla boynunu, belini, karnını ve kalçanı girersen farkı buradan izlerim.', { eylemler: [{ tip: 'olcu', ad: 'Ölçü gir' }] });
    if (!l.length) return C('İlk ölçünle son ölçün arasında incelen bir bölge görünmüyor. Ölçüler su ve saatle oynar, iki hafta sonra bir daha bakalım.', { eylemler: [{ tip: 'olcu', ad: 'Ölçü gir' }] });
    return C(`İlk ölçünden bu yana toplam ${ondalik(Math.round(l.reduce((a, x) => a + x.f, 0) * 10) / 10)} cm inceldin: ${l.sort((a, b) => b.f - a.f).map((x) => `${x.ad} ${ondalik(x.f)} cm`).join(', ')}. Son ölçün ${gunAdi(Object.values(tarih).sort().at(-1), bugun)}.`, { ciplar: ['Kilom nasıl gidiyor?', 'Nasıl ölçerim?'] });
  }
  if (q.tur === 'bolge') {
    const l = (s.olcum || []).filter((x) => x[q.id] != null && x[q.id] !== ''); if (!l.length) return C(`${buyuk(q.ad)} ölçün kayıtlı değil. Mezurayla ölçüp Ölçüler ekranından girersen buradan izlerim.`, { eylemler: [{ tip: 'olcu', ad: 'Ölçü gir' }] });
    const a = d ? l.filter((x) => x.t >= d.bas && x.t <= d.son) : l; const son = (a.length ? a : l).at(-1); const ilk = l[0]; const f = Math.round((son[q.id] - ilk[q.id]) * 10) / 10;
    return C(`${d && !a.length ? `${buyuk(d.ad)} ${q.ad} ölçüsü girmemişsin. ` : ''}Son ${q.ad} ölçün ${ondalik(son[q.id])} cm (${gunAdi(son.t, bugun)}).${!kayit && l.length > 1 ? f ? ` İlk ölçüne göre ${ondalik(Math.abs(f))} cm ${f < 0 ? 'azaldı' : 'arttı'}.` : ' İlk ölçünle aynı.' : ''}`, { ciplar: ['Toplam kaç cm inceldim?', 'Nasıl ölçerim?'] });
  }
  const id = q.id;
  if (BESIN[id]) {
    const [ad, , br] = BESIN[id]; const pl = plan(s.profil); const hedef = { c: pl.karb, p: pl.protein, f: pl.yag, l: lifHedefi(s.profil), s: gunlukSodyumSiniri(s.profil) }[id]; const son = (v) => `${sayi(Math.round(v))} ${br}`;
    const hy = hedef && !kayit ? (id === 's' ? `Günlük üst sınırın ${son(hedef)}` : id === 'l' ? `Günlük lif hedefin en az ${son(hedef)}` : `Günlük ${id === 'p' ? 'protein hedefin' : `${ad} payın`} ${son(hedef)}`) : '';
    if (d) { const y = yazili(s, d); if (!y.length) return C(`${buyuk(d.ad)} için yemek kaydın yok, bu yüzden ${ad} ortalaması çıkaramıyorum. Öğünlerini yazdıkça hesaplarım.`, { ciplar: ['Yemek ekleyeceğim'] }); return C(`${buyuk(d.ad)} günde ortalama ${son(ort(y.map((z) => z.x[id])))} ${ad} yazdın (${y.length} günün kaydı).${hy ? ` ${hy}.` : ''}`, { ciplar: ['Bugün proteinim ne durumda?', 'Bu hafta nasıl geçti?'] }); }
    const t = gun || bugun; const x = gunToplam(t); if (!x.kayit) return C(`${gAd(t)} yemek kaydın yok, ${ad} toplamını bu yüzden söyleyemiyorum. ${t === bugun ? 'Yediklerini yazdıkça toplarım.' : 'O günü sonradan doldurabilirsin.'}`, { ciplar: [t === bugun ? 'Dün ne yedim?' : 'Bugün ne yedim?'] });
    const kal = hedef - x[id]; return C(`${gAd(t)}${t === bugun ? ' şu ana kadar' : ''} ${son(x[id])} ${ad} yazdın.${hy ? ` ${hy}${t === bugun && id !== 's' && kal > 1 ? `; ${id === 'p' || id === 'l' ? `geriye ${son(kal)} kaldı` : `${son(kal)} yerin var`}` : ''}.` : ''}`, { ciplar: ['Kaç kalorim kaldı?', `Bu hafta ortalama ${id === 'c' ? 'karbonhidratım' : id === 'f' ? 'yağım' : id === 'l' ? 'lifim' : id === 's' ? 'tuzum' : 'proteinim'} kaç?`] });
  }
  if (id === 'tansiyon') { let l = s.saglikVeri?.tansiyon || []; if (!l.length) return C(`Tansiyon kaydın yok. ${NEREDEN.tansiyon}`, { eylemler: ekran('tansiyon') }); if (d) l = l.filter((x) => x.t >= d.bas && x.t <= d.son); if (gun) l = l.filter((x) => x.t === gun); const e = s.saglikVeri.tansiyon.at(-1); if (!l.length) return C(`${d ? buyuk(d.ad) : gAd(gun)} tansiyon kaydın yok. Son kaydın ${gunAdi(e.t, bugun)}: ${e.buyuk}/${e.kucuk}.`); const z = l.at(-1); return C(d ? `${buyuk(d.ad)} ${l.length} tansiyon kaydın var; ortalama ${Math.round(ort(l.map((x) => x.buyuk)))}/${Math.round(ort(l.map((x) => x.kucuk)))}, sonuncusu ${gunAdi(z.t, bugun)} ${z.buyuk}/${z.kucuk}. Değerleri yorumlamam, hekimine gösterebilirsin.` : `Son tansiyon kaydın ${z.buyuk}/${z.kucuk} (${gunAdi(z.t, bugun)}). Değeri yorumlamam, hekimine gösterebilirsin.`, { ciplar: ['Tansiyonu doğru nasıl ölçerim?'] }); }
  if (id === 'uyku') { const l0 = (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0); if (!l0.length) return C(`Uyku kaydın yok. ${NEREDEN.uyku}`, { eylemler: ekran('uyku') }); if (gun === bugun || !d && !gun && !/(^| )kac( |$)/.test(n)) return null; // "bugün nasıl uyudum": gecenin yorumu js/mebraSaat.js'in
    const l = d ? l0.filter((x) => x.t >= d.bas && x.t <= d.son) : gun ? l0.filter((x) => x.t === gun) : l0.slice(-1); const e = l0.at(-1); if (!l.length) return C(`${d ? buyuk(d.ad) : gAd(gun)} uyku kaydın yok. Son kaydın ${gunAdi(e.t, bugun)}: ${saatYaz(e.saat)}.`, { ciplar: ['Uyku nasıl eklenir?'] });
    const h = l0.filter((x) => x.t > gunEkle(bugun, -7)); return C(d ? `${buyuk(d.ad)} ${l.length} gecenin kaydı var; ortalama ${saatYaz(ort(l.map((x) => x.saat)))} uyumuşsun.` : `${e === l[0] && e.t === bugun ? 'Dün gece' : `${gAd(l[0].t)} kaydında`} ${saatYaz(l[0].saat)} uyumuşsun.${h.length > 2 ? ` Son 7 günün ortalaması ${saatYaz(ort(h.map((x) => x.saat)))}.` : ''}`, { ciplar: ['Daha iyi uyumak için ne yapayım?'] }); }
  if (id === 'yagOran') { const y = s.saglikVeri?.yagTarti?.at(-1); if (y) return C(`Akıllı tartının son vücut yağı tahmini %${ondalik(y.yuzde)} (${gunAdi(y.t, bugun)}). Su ve saat bu sayıyı oynatır, tek değere değil haftalara bak.`); const v = (() => { try { return vucutYagi(s.profil, sonOlcumler().son); } catch { return null; } })(); const v1 = typeof v === 'number' ? v : v?.yuzde; return v1 > 0 ? C(`Mezura ölçülerinle hesaplanan vücut yağın yaklaşık %${ondalik(Math.round(v1 * 10) / 10)}. Bu bir tahmindir, birkaç puan oynayabilir.`, { ciplar: ['Nasıl ölçerim?'] }) : C(`Vücut yağı kaydın yok. ${NEREDEN.yagOran}`, { eylemler: [{ tip: 'olcu', ad: 'Ölçü gir' }] }); }
  const o = OLCU[id]; const l0 = (o.al(s) || []).filter((x) => x.deger > 0).slice().sort((a, b) => a.t.localeCompare(b.t)); const de = (v) => `${o.on || ''}${ondalik(Math.round(v * 10) / 10)}${o.birim}`;
  if (!l0.length) return C(`${buyuk(o.ad)} kaydın yok. ${NEREDEN[id] || SAATTEN}`, { eylemler: ekran(id) });
  const l = d ? l0.filter((x) => x.t >= d.bas && x.t <= d.son) : gun ? l0.filter((x) => x.t === gun) : l0.slice(-1); const e = l0.at(-1);
  if (!l.length) return C(`${d ? buyuk(d.ad) : gAd(gun)} ${o.ad} kaydın yok. Son kaydın ${gunAdi(e.t, bugun)}: ${de(e.deger)}.`, { eylemler: ekran(id) });
  if (d) return C(o.topla ? `${buyuk(d.ad)} toplam ${de(l.reduce((a, x) => a + x.deger, 0))}; günde ortalama ${de(ort(l.map((x) => x.deger)))} (${l.length} gün).` : `${buyuk(d.ad)} ${o.ad} ortalaman ${de(ort(l.map((x) => x.deger)))} (${l.length} günün kaydı). Son değer ${de(l.at(-1).deger)}.`, { eylemler: ekran(id) });
  const h = l0.filter((x) => x.t > gunEkle(bugun, -30)); return C(`${gun ? gAd(gun) : 'Son'} ${o.senin} ${de(l[0].deger)}${gun ? '' : ` (${gunAdi(l[0].t, bugun)})`}.${h.length > 3 && !o.topla ? ` Son 30 gündeki ortalaman ${de(ort(h.map((x) => x.deger)))}.` : ''}`, { eylemler: ekran(id) });
}

function ozet(n, s, bugun, d, gun, kayit) {
  if (!d) { const t = gun || bugun; if (t === bugun) return null; const x = gunToplam(t); const g = s.gunler?.[t]; if (!x.kayit && !g?.adim && !g?.su) return C(`${buyuk(gunAdi(t, bugun))} için kaydın yok.`, { ciplar: ['Bu hafta nasıl geçti?'] }); const l = [x.kayit ? `${sayi(Math.round(x.k))} kcal ve ${sayi(Math.round(x.p))} g protein` : '', g?.su ? `${ondalik(Math.round(g.su / 100) / 10)} litre su` : '', g?.adim ? `${sayi(g.adim)} adım` : ''].filter(Boolean); return C(`${buyuk(gunAdi(t, bugun))} yazdıkların: ${l.join(', ')}.${g?.hareket?.length ? ` Hareket: ${g.hareket.map((h) => `${h.ad.toLocaleLowerCase('tr')} ${h.dk} dk`).join(', ')}.` : ''}`, { ciplar: ['Dün ne yedim?', 'Bu hafta nasıl geçti?'] }); }
  const y = yazili(s, d); const tum = gunler(d); const ad = tum.map((t) => s.gunler?.[t]?.adim || 0).filter(Boolean); const tr = (s.tarti || []).filter((x) => x.t <= d.son); const ilk = tr.filter((x) => x.t < d.bas).at(-1) || tr.find((x) => x.t >= d.bas); const son = tr.filter((x) => x.t >= d.bas).at(-1); const hr = tum.flatMap((t) => s.gunler?.[t]?.hareket || []); const uy = (s.saglikVeri?.uyku || []).filter((x) => x.t >= d.bas && x.t <= d.son && x.saat > 0);
  if (!y.length && !ad.length && !son && !uy.length) return C(`${buyuk(d.ad)} için kaydın yok, bu yüzden nasıl geçtiğini söyleyemiyorum. Bugün bir öğün yazarsan yeni sayfa açılır.`, { ciplar: ['Yemek ekleyeceğim'] });
  const l = [];
  if (y.length) l.push(`${y.length} gün öğün yazdın, günde ortalama ${sayi(Math.round(ort(y.map((z) => z.x.k))))} kcal ve ${sayi(Math.round(ort(y.map((z) => z.x.p))))} g protein`);
  if (!kayit && son && ilk && ilk.t !== son.t) { const f = Math.round((son.kg - ilk.kg) * 10) / 10; l.push(f < 0 ? `tartı ${ondalikSabit(-f)} kg azaldı` : f > 0 ? `tartı ${ondalikSabit(f)} kg arttı` : 'tartı aynı kaldı'); }
  if (ad.length) l.push(`adım ortalaman ${sayi(Math.round(ort(ad)))}`); if (hr.length) l.push(`${hr.length} hareket kaydın toplam ${sayi(hr.reduce((a, h) => a + (h.dk || 0), 0))} dakika`); if (uy.length) l.push(`uykun ortalama ${saatYaz(ort(uy.map((x) => x.saat)))}`);
  return C(`${buyuk(d.ad)}: ${l.join('; ')}.${d.son === bugun && tum.length < 4 ? ' Daha başındayız, devamı gelir.' : ''}`, { ciplar: ['Nerede zayıfım?', 'Kilom nasıl gidiyor?', 'Bu hafta ortalama proteinim kaç?'] });
}
