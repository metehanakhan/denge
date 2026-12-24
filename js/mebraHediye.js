// Başkası için beden bulma (kullanıcı isteği, 24 Aralık): "kız arkadaşıma elbise alacağım" → soru cevap → net beden.
// Kurallar:
//  - Beden kullanıcının profilinden değil, tarif edilen kişiden hesaplanır. O kişinin bilgisi yalnız sohbetin bağlamında durur;
//    profile, tartıya ya da ölçülere yazılmaz.
//  - Verilen bilgi yeniden sorulmaz; "bilmiyorum" diyene başka yol açılır; konu değişirse üstelenmez.
//  - Şaka açılışta ve kapanışta; kimsenin bedeni ya da kilosu üzerinden şaka yok.
//  - Hesap tek yerden: kisiBedeni(). Ortak beden motoru kişiyi dışarıdan alan yeni işlevini verince yalnız orası değişir.
import { bulunmaEki } from './beden.js';
import { bedenHesapla } from './bedenHesap.js';
import { markaTani } from './mebraMarka.js';

const C = (metin, ek = {}) => ({ metin, niyet: 'hediyeBeden', kartlar: [], ciplar: [], eylemler: [], adimlar: ['Verdiğin bilgilere baktım'], tepki: 'mutlu', ...ek });

// ---------- Hesap ----------
/** Ortak beden hesabı (js/bedenHesap.js) başkası için: hiçbir şey kaydetmez. giyer: kişinin üstte giydiği beden (varsa) */
export function kisiBedeni(kisi, tur, marka = null, kalip = 'normal', giyer = null) { // kisi.olcu: { gogus, bel, kalca } cm; söylenen ölçü tahminin önüne geçer
  const r = bedenHesapla({ cinsiyet: kisi.cins, boy: kisi.boy || undefined, kilo: kisi.kilo || undefined, yas: kisi.yas || undefined, olcu: kisi.olcu || undefined, giyilen: giyer ? [{ marka: 'LC Waikiki', tur: 'ust', beden: giyer, his: 'tam' }] : undefined, tur, marka: marka || undefined, kalip });
  return ['eksik', 'hamile'].includes(r.durum) || (!r.beden && r.durum !== 'yok') ? null : r;
}

// ---------- Sözden bilgi ----------
const KIM = [
  ['sevgili', 'k', /(kiz|bayan) arkadas[a-z]*|kizarkadas[a-z]*|(^| )karim[a-z]*|(^| )hanim(im|ima|imin|a)( |$)/, 'kız arkadaşın'], ['sevgili', 'e', /(erkek|oglan) arkadas[a-z]*|erkekarkadas[a-z]*|(^| )kocam[a-z]*/, 'erkek arkadaşın'],
  ['sevgili', null, /(^| )(sevgilim[a-z]*|esim[a-z]*|nisanlim[a-z]*|sozlum[a-z]*|manitam[a-z]*)( |$)/, 'sevdiğin'],
  ['aile', 'k', /(^| )(annem[a-z]*|anneme|ablam[a-z]*|teyzem[a-z]*|halam[a-z]*|yengem[a-z]*|anneannem[a-z]*|babaannem[a-z]*|kiz kardesim[a-z]*|kayinvalidem[a-z]*|gorumcem[a-z]*|baldizim[a-z]*|gelinim[a-z]*)( |$)/, null], ['aile', 'e', /(^| )(babam[a-z]*|abim[a-z]*|agabeyim[a-z]*|amcam[a-z]*|dayim[a-z]*|dedem[a-z]*|enistem[a-z]*|erkek kardesim[a-z]*|kayinpederim[a-z]*|kayinbiraderim[a-z]*|damadim[a-z]*)( |$)/, null],
  ['cocuk', 'k', /(^| )kizim[a-z]*( |$)/, 'kızın'], ['cocuk', 'e', /(^| )oglum[a-z]*( |$)/, 'oğlun'], ['cocuk', null, /(^| )(cocugum[a-z]*|yegenim[a-z]*|torunum[a-z]*)( |$)/, 'çocuk'],
  ['kanka', 'e', /erkek (kankam|kankim|dostum|arkadasim)[a-z]*/, 'kankan'], ['kanka', 'k', /kiz (kankam|kankim|dostum)[a-z]*/, 'kankan'], ['kanka', null, /(^| )(kankam[a-z]*|kankim[a-z]*|kankiyi|kankiye|dostum[a-z]*|arkadasim[a-z]*)( |$)/, 'kankan'],
  ['aile', null, /(^| )(kardesim[a-z]*|kuzenim[a-z]*)( |$)/, null], ['baska', null, /(^| )(patronum[a-z]*|mudurum[a-z]*|ogretmenim[a-z]*|hocam(a|in)|komsum[a-z]*|is arkadasim[a-z]*)( |$)/, null],
];
const URUN = [
  ['elbise', 'elbise', /(^| )(elbise|gece elbisesi|abiye)[a-z]*/, 'elbise'], ['etek', 'pantolon', /(^| )ete(k|g)[a-z]*/, 'etek'], ['jean', 'jean', /(^| )(jean|kot( pantolon)?|kotu|kotun)( |$)/, 'jean'], ['pantolon', 'pantolon', /(^| )(pantol[a-z]*|esofman alti|sort|sortu|tayt|tayti|esofman)( |$)/, 'pantolon'],
  ['gomlek', 'gomlek', /(^| )(gomle[a-z]*|bluz[a-z]*)/, 'gömlek'], ['mont', 'dis', /(^| )(mont[a-z]*|kaban[a-z]*|ceket[a-z]*|palto[a-z]*|yelek|trenckot|hirka[a-z]*)/, 'mont'], ['takim', 'takim', /(^| )(takim elbise[a-z]*|damatlik|smokin)/, 'takım elbise'],
  ['ayakkabi', 'ayakkabi', /(^| )(ayakkabi[a-z]*|spor ayakkabi|bot( |$)|cizme[a-z]*|terlik[a-z]*|sneaker[a-z]*|topuklu)/, 'ayakkabı'], ['sutyen', 'ic', /(^| )(sutyen[a-z]*|ic camasir[a-z]*|bralet|mayo|bikini)/, 'iç giyim'],
  ['tisort', 'ust', /(^| )(tisort[a-z]*|tshirt|t shirt|sweat[a-z]*|sweet|kaza(k|g)[a-z]*|polar|forma|pijama[a-z]*|ust giyim|badi|crop)/, 'tişört'],
];
const URUN_AD = { hirka: 'hırka', kazak: 'kazak', kaza: 'kazak', sweat: 'sweatshirt', forma: 'forma', pijama: 'pijama', ceket: 'ceket', kaban: 'kaban', palto: 'palto', yelek: 'yelek', bluz: 'bluz', sort: 'şort', tayt: 'tayt', esofman: 'eşofman', terlik: 'terlik', bot: 'bot', cizme: 'çizme', mayo: 'mayo' };
const BOY_SOZ = [[/alnim|anlim/, 0.955], [/goz(um|ume|lerim)/, 0.935], [/kula(gim|k)/, 0.92], [/burn(um|uma)/, 0.905], [/(agzim|dudag)/, 0.885], [/cene/, 0.865], [/boyn(um|uma)/, 0.84], [/omz|omuz/, 0.82], [/gogs|gogus/, 0.74], [/(benimle|benle|benim) ?(ayni|kadar|boyumda|gibi)|ayni boy|boylarimiz ayni/, 1], [/benden (biraz |azicik )?uzun/, 1.04], [/benden (bir|1) karis kisa/, null, -20], [/benden (biraz |azicik )?kisa/, 0.95]];
const BILMEM = /(bilmiyo[a-z]*|bilmem|bilemedim|emin degil[a-z]*|fikrim yok|hic fikrim|soramam|soramiyorum|surpriz)( |$)/; const FARK = /(fark etmez|farketmez|bilmiyo[a-z]*|bilmem|yok|herhangi|hepsi|sen sec|belli degil|bakmadim|karar vermedim)( |$)/;
const sayilar = (h) => [...String(h).replace(/(\d)\s*[,.]\s*(\d)/g, '$1.$2').matchAll(/\d+(?:\.\d+)?/g)].map((x) => ({ v: +x[0], i: x.index, son: String(h).slice(x.index + x[0].length, x.index + x[0].length + 14).toLowerCase() }));
export function kisiOku(ham, n, k = {}, s = null, soru = null) {
  const y = { ...k }; const once = JSON.stringify(y);
  if (!y.kim) for (const [grup, cins, re, ad] of KIM) { const m = n.match(re); if (m) { y.kim = grup; y.cins = y.cins ?? cins; y.kimAd = ad || null; y.kimSoz = m[0].trim(); break; } }
  if (!y.cins && (soru === 'cins' || /(^| )(kadin|erkek|kiz|bayan|bay)( |$)/.test(n)) && !/arkadas/.test(n)) { if (/(^| )(kadin|kiz|bayan|disi)/.test(n)) y.cins = 'k'; else if (/(^| )(erkek|bay|oglan|adam)/.test(n)) y.cins = 'e'; }
  if (!y.urun) for (const [id, tur, re, ad] of URUN) if (re.test(n)) { y.urun = id; y.tur = tur; const oz = Object.keys(URUN_AD).find((x) => new RegExp(`(^| )${x}`).test(n)); y.urunAd = oz && id !== 'takim' ? URUN_AD[oz] : ad; break; }
  let boyYeni = false;
  for (const x of sayilar(ham)) {
    const o = olcuAdi(ham, x); if (o) { y.olcu = { ...y.olcu, [o]: x.v }; continue; }
    if (/^\s*(beden|numara|no( |$))/.test(x.son) && x.v >= 30 && x.v <= 60) { y.simdi = String(x.v); continue; }
    if (/^\s*(yas)/.test(x.son)) { y.yas = x.v; continue; }
    if (/^\s*(kilo|kg)/.test(x.son) && x.v >= 12 && x.v <= 250) { y.kilo = x.v; continue; }
    if (x.v >= 1.2 && x.v <= 2.2) { y.boy = Math.round(x.v * 100); y.boyTahmin = false; continue; }
    if (x.v === 1 || x.v === 2) { const m = String(ham).slice(x.i).match(/^(1|2)\s+(\d{2})(?!\d)/); if (m) { y.boy = +(m[1] + m[2]); y.boyTahmin = false; y._atla = +m[2]; continue; } }
    if (y._atla === x.v) { delete y._atla; continue; }
    if (!boyYeni && x.v >= 80 && x.v <= 215 && (/^\s*(boy|cm|santim)/.test(x.son) || /boy[a-z]*\s*$/.test(String(ham).slice(0, x.i).toLowerCase()) || soru === 'boy' || (x.v >= 140 && !y.boy))) { y.boy = x.v; y.boyTahmin = false; boyYeni = true; continue; }
    if ((soru === 'beden' || soru === 'numara') && x.v >= 30 && x.v <= 60) { y.simdi = String(x.v); continue; }
    if (x.v >= 30 && x.v <= 200 && !y.kilo && (soru === 'kilo' || soru === 'boy' || y.boy)) y.kilo = x.v;
  }
  delete y._atla;
  if (!y.boy && s?.profil?.boy > 0 && !/(omzu dar|omzum)/.test(n)) for (const [re, o, f] of BOY_SOZ) if (re.test(n)) { y.boy = Math.round(f ? s.profil.boy + f : s.profil.boy * o); y.boyTahmin = true; break; }
  const hb = soru !== 'marka' && n.replace(/(^| )h( ve | )?m( |$)/g, ' ').match(/(^| )(xxs|xs|s|m|l|xl|xxl|2xl|3xl|small|medium|large)( beden| giyiyo[a-z]*| giyer| falan|$)/); if (!y.simdi && hb && (soru || /(beden|giy)/.test(n))) y.simdi = ({ small: 'S', medium: 'M', large: 'L' })[hb[2]] || hb[2].toUpperCase();
  if (!y.kalip) { if (/(^| )(bol|salas|genis|oversize|rahat)( |$)|bol sev/.test(n)) y.kalip = 'rahat'; else if (/(^| )(dar|oturan|otursun|slim|vucuda|uzerine otur[a-z]*|ustune otur[a-z]*)( |$)/.test(n)) y.kalip = 'dar'; else if (soru === 'kalip' && (FARK.test(n) || /normal/.test(n))) y.kalip = 'normal'; }
  if (!y.marka) { const m = markaTani(n, true); if (m?.marka) { y.marka = m.marka; delete y.tablosuz; } else if (m?.tablosuz) { y.marka = 'yok'; y.tablosuz = m.tablosuz; } else if (soru === 'marka') y.marka = 'yok'; }
  if (!y.kilo && !y.yapi && (soru === 'yapi' || soru === 'kilo')) { if (/(ince|zayif|narin|minyon)/.test(n)) y.yapi = 'ince'; else if (/(dolgun|iri|genis yapi|kilolu|balik ?etli|yapili)/.test(n)) y.yapi = 'dolgun'; else if (/(orta|normal)/.test(n)) y.yapi = 'orta'; }
  return { y, degisti: JSON.stringify(y) !== once };
}

// ---------- Sözler ----------
const ACILIS = {
  sevgili: ['Bedenini bilmiyorsun ha? Tamam, bu aramızda kalsın, ona söylemem 🤫', '“Sana büyük aldım” deme de ne dersen de 😅 Gel şu işi sağlama alalım.', 'Doğum günü mü, yoksa bir halt mı yedin? 👀 Neyse, bedenini bulalım, gerisi sende.'],
  sevgiliBey: 'Ooo romantik bey sahalara döndü 😎 Yanlış beden alıp koltukta yatma diye ben buradayım.', sevgiliHanim: 'Ooo sürpriz var, romantizm havada 😎 Yanlış beden alıp büyüyü bozma diye ben buradayım.',
  kanka: ['Kankana hediye mi? Kesin borcun var 😂 Hadi bedenini bulalım.', 'Kankalar arası hediye ciddi iştir. Yanlış beden alırsan ömür boyu dalga geçer 😅', 'Şimdi alıyorsun da o sana en son ne aldı? 👀 Neyse, bedenini bulalım.', 'Bedenini ezbere biliyorsan kanka değil, kardeşsiniz siz 😂 Bilmiyorsan ben buradayım.', 'Kankanın kilosunu soracaksın ha? Cesaretine hayranım, ben burada bekliyorum 🍿'],
  // Yalnız erkek kullanıcı erkek kankasına alırken; takılma alışverişin hâline, kişiye değil
  kankaBey: ['Bir erkek, bir erkeğe kendi isteğiyle kıyafet alıyor. Bu dostluk müzeye kaldırılır 🏛', 'Erkek erkeğe alışveriş ha? Ortalama süre dört dakika, denenen ürün sıfır 😅 Dur, bari bedeni ben bulayım.', '“L olur ona ya” diye bir ölçü birimi yok kanka 😂 Gel doğru düzgün bakalım.', 'İki erkek, bir {u}, sıfır fikir. Neyse ki ben varım 😎', 'Kankana kıyafet mi? Borcunu böyle kapatıyorsan söyle, bir beden büyük alalım, tam ödeşin 😄', 'Sen buna hediye diyorsun, o bunu üç yıl halı sahada giyecek ⚽ Gel tam oturanı bulalım.'],
  renk: 'Kankana {r} {u}? İlginç renklere saygı duymak üzere eğitildim 😅 Bedenini bulalım, gerisi onun sorunu.', kesim: 'Kankana {r} {u} ha? Kesime saygı duyuyorum, soru sormuyorum 😂',
  kankaHanim: ['“Bir bakıp çıkarız” dediniz, üç saat oldu 😂 Bedenini bulalım da en azından o kısa sürsün.', 'Kankana {u} ha? Umarım sonra ödünç almak için değildir 😏', 'Kız kıza karar: on yedi parça denendi, ilk bakılan alındı 😅 Gel ilkinde bulalım.', 'Kankana alıyorum deyip kendi bedenini yazarsan anlarım, haberin olsun 😏', '“Sana çok yakıştı” yalanına gerek kalmasın, doğru bedeni bulalım 💅'],
  // Aileye ve kime olduğu belli olmayana şaka yok: sıcak, kısa
  aile: ['{K} hediye, ne güzel düşünmüşsün 🎁 Tam oturanı birlikte bulalım.', '{K} bir şey almak çok ince bir hareket 😊 Bedenini şansa bırakmayalım.'],
  baska: ['Güzel bir jest 🎁 Bedenini birlikte bulalım.', 'Hediyeyi tam oturtmak için buradayım 😊'],
};
const YONEL = { anneannem: 'Anneannene', babaannem: 'Babaannene', annem: 'Annene', babam: 'Babana', ablam: 'Ablana', abim: 'Abine', agabeyim: 'Ağabeyine', teyzem: 'Teyzene', halam: 'Halana', amcam: 'Amcana', dayim: 'Dayına', dedem: 'Dedene', yengem: 'Yengene', enistem: 'Eniştene', kuzenim: 'Kuzenine', kardesim: 'Kardeşine', 'kiz kardesim': 'Kız kardeşine', 'erkek kardesim': 'Erkek kardeşine', kizim: 'Kızına', oglum: 'Oğluna', yegenim: 'Yeğenine', torunum: 'Torununa', cocugum: 'Çocuğuna' };
const yonel = (k) => { const w = k.kimSoz || ''; const x = Object.keys(YONEL).filter((q) => w.startsWith(q)).sort((a, b) => b.length - a.length)[0]; return x ? YONEL[x] : 'Ona'; };
const KAPANIS_SADE = ['Arada kalırsan değişim kartını almayı unutma.', 'Fişi ve değişim kartını sakla, içiniz rahat olsun.', 'Güle güle kullansın 🎁 Değişim kartını da iste.'];
const KAPANIS = ['Arada kalırsan değişim kartını almayı unutma 😉', 'Fişi sakla, sürpriz bozulmasın ama iade hakkı dursun 😄', 'Değişim kartını da iste, içimiz rahat etsin 😉', 'Paketi güzel yaptır, gerisi zaten tamam 🎁 Değişim kartı da cebinde dursun.'];
const sade = (m) => m.replace(/\s?[\u{1F300}-\u{1FAFF}]/gu, '');
const SORU = {
  urun: ['Ne alıyorsun?', ['Elbise', 'Tişört', 'Pantolon', 'Mont', 'Ayakkabı']], cins: ['Kadın bedeni mi bakalım, erkek mi?', ['Kadın', 'Erkek']],
  boy: ['Boyu kaç? Tam bilmiyorsan “çeneme geliyor” de, senin boyundan hesaplarım.', ['Çeneme geliyor', 'Omzuma geliyor', 'Benimle aynı', 'Bilmiyorum']], boyYalin: ['Boyu yaklaşık kaç?', ['1.60', '1.70', '1.80', 'Bilmiyorum']],
  kilo: ['Tahmini kilosu ne?', ['Bilmiyorum']], beden: ['Sorun değil. Genelde hangi bedeni giyiyor? Bir tişörtünün etiketine baksan yeter.', ['S', 'M', 'L', 'XL', 'Bilmiyorum']], yapi: ['O zaman şöyle yapalım: ince yapılı mı, orta mı, dolgun mu?', ['İnce yapılı', 'Orta', 'Dolgun']],
  kalip: ['Bol mu sever, üstüne oturanı mı?', ['Bol', 'Üstüne otursun', 'Fark etmez']], marka: ['Hangi markadan alacaksın?', ['Zara', 'H&M', 'LC Waikiki', 'Fark etmez']],
  numara: ['Ayakkabısı kaç numara? Boydan numara tutturulmaz; evdeki bir ayakkabısının tabanına bakman en garantisi.', ['37', '38', '42', 'Bilmiyorum']], ic: ['Şu an giydiği bedeni biliyor musun? Bunda tahmin tutmaz, çekmecedeki birinin etiketine bakmak en doğrusu.', ['Bilmiyorum']],
};
// "beli 70", "göğüs 90 cm", "70 cm bel": sayının hangi ölçü olduğu
const OLCU_SOZ = [['gogus', '(gogus|gogsu)[a-z]*', 60, 170], ['bel', 'bel(i|in|inin|ini|de)?', 45, 170], ['kalca', '(kalca|basen)[a-z]*', 60, 180]];
function olcuAdi(ham, x) {
  const d = (t) => t.toLocaleLowerCase('tr').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ı/g, 'i');
  const on = d(String(ham).slice(0, x.i)), son = d(String(ham).slice(x.i).replace(/^[\d.,]+/, ''));
  return OLCU_SOZ.find(([, re, lo, hi]) => x.v >= lo && x.v <= hi && (new RegExp(`(^|[^a-z])${re}( olcusu| cevresi)?[ :=]*$`).test(on) || new RegExp(`^ ?(cm|santim)? ?${re}([^a-z]|$)`).test(son) && !/(gogus|gogsu|bel|kalca|basen|boy|kilo)[a-z]*[ :=]*$/.test(on)))?.[0] || null;
}
// Söylenen ölçü bu ürüne yetiyor mu: üstte göğüs, altta bel ya da kalça
const olcuYeter = (k) => !!k.olcu && (['pantolon', 'jean'].includes(k.tur) ? !!(k.olcu.bel || k.olcu.kalca) : k.tur === 'elbise' ? !!(k.olcu.gogus || k.olcu.bel) : !!k.olcu.gogus);
// Sıradaki soru; null: hepsi tamam
function sirada(k, s) {
  const r = k.red || []; if (!k.urun) return 'urun'; if (k.tur === 'ayakkabi') return k.simdi ? null : r.includes('numara') ? null : 'numara'; if (k.tur === 'ic') return k.simdi || r.includes('ic') ? null : 'ic';
  if (!k.cins) return 'cins'; if (k.simdi) return k.marka ? null : 'marka'; if (olcuYeter(k)) return !k.kalip ? 'kalip' : k.marka ? null : 'marka';
  if (!k.boy && !r.includes('boy')) return s?.profil?.boy > 0 ? 'boy' : 'boyYalin'; if (k.kim === 'cocuk' && k.boy && k.boy < 158) return null;
  if (!k.kilo && k.boy && !r.includes('kilo')) return 'kilo'; if (!k.kilo || !k.boy) { if (!r.includes('beden')) return 'beden'; if (k.boy && !k.yapi) return 'yapi'; if (!k.boy) return null; }
  if (!k.kalip) return 'kalip'; return k.marka ? null : 'marka';
}
// Marka adındaki nokta ("U.S. Polo Assn.") cümle sonu sayılmaz
const ilkCumle = (m, marka) => { const x = marka ? m.split(marka).join('\u0001') : m; return x.split(/\. /)[0].replace(/\.$/, '').split('\u0001').join(marka || ''); };
const kimdir = (k) => k.kimAd || (k.cins === 'k' ? 'o' : 'o'); const YAPI = { ince: 19.5, orta: 22.5, dolgun: 27 };
const mt = (b) => `${Math.floor(b / 100)},${String(b % 100).padStart(2, '0')}`;
function sonuc(k, s, X, saka) {
  const y = (m) => (saka ? m : sade(m)); const saklik = ['sevgili', 'kanka'].includes(k.kim); const kp = y(saklik ? X.sec('hd-kapanis', KAPANIS) : X.sec('hd-kapanis2', KAPANIS_SADE)); const u = k.urunAd || 'ürün';
  const son = (beden, neden, ek = '') => C(`Bedeni ${beden}. ${neden}${ek ? ` ${ek}` : ''} ${kp}`, { hediye: { ...k, soru: null, bitti: 1, yas: 0 }, w: { tip: 'hediye', beden, satirlar: [['Ürün', u], k.boy ? ['Boy', `${mt(k.boy)} m${k.boyTahmin ? ' (tahmin)' : ''}`] : null, k.kilo ? ['Kilo', `${k.kilo} kg${k.yapi ? ' (tahmin)' : ''}`] : null, ...Object.entries(k.olcu || {}).map(([a, v]) => [{ gogus: 'Göğüs', bel: 'Bel', kalca: 'Kalça' }[a], `${String(v).replace('.', ',')} cm`]), k.marka && k.marka !== 'yok' ? ['Marka', k.marka] : null].filter(Boolean) }, ciplar: ['Başka birine de bak', 'Mağazadayım'] });
  if (k.tur === 'ayakkabi') return k.simdi ? son(k.simdi, `Şu an ${k.simdi} giyiyorsa aynı numarayı al. Kalıbı dar bir modelse yarım ya da bir numara büyüğünü iste.`) : C(`Numarayı bilmeden ayakkabı almak kumar olur, sayı uydurmak istemem. Evdeki ayakkabısının tabanına gizlice bak, bana yaz. ${y('Olmazsa hediye kartı da ayakkabı kadar güzel 😄')}`, { hediye: null });
  if (k.tur === 'ic') return k.simdi ? son(k.simdi, `Giydiği beden ${k.simdi} ise onu al, burada tahmine gerek yok.`) : C(`Bunda tahmin tutmaz, yanlış bedenle sürprizi bozmayalım. Çekmecedeki birinin etiketine bakabilirsen onu al; bakamazsan değişim kartlı bir şey seç.`, { hediye: null });
  if (k.kim === 'cocuk' && k.boy < 158) { const b = Math.min(164, Math.max(80, Math.ceil((k.boy + 2) / 6) * 6 + (Math.ceil((k.boy + 2) / 6) * 6 % 6))); const bb = [80, 86, 92, 98, 104, 110, 116, 122, 128, 134, 140, 146, 152, 158, 164].find((x) => x >= k.boy + 1) || b; return son(String(bb), `Çocuk bedeninde etikette boy yazar; ${k.boy} cm boya ${bb} biraz büyüme payı da bırakır.`); }
  const altMi = ['pantolon', 'jean'].includes(k.tur) && /^[XSML\d]*[SML]$/.test(k.simdi || ''); // tişört bedeninden pantolona ortak hesap geçer
  if (k.simdi && !altMi) { const m = k.marka && k.marka !== 'yok' ? `${k.marka} için de ` : ''; return son(k.simdi, `Zaten ${k.simdi} giyiyorsa ${m}${k.simdi} al.${k.kalip === 'rahat' || /^(mont|kaban)$/.test(k.urunAd || '') ? ' Bol sevdiğini ya da kalın giyeceğini düşünüyorsan bir büyüğü de olur.' : ''}`); }
  const ol = olcuYeter(k); if (!k.boy && !ol) return C(`Boyunu ve bedenini bilmeden beden söylersem uydurmuş olurum. Dolabındaki bir tişörtün etiketine bak ya da ortak bir arkadaşa sor, sonra bana yaz. ${y('')}`, { hediye: null });
  const kilo = k.kilo || (altMi || ol ? null : Math.round((YAPI[k.yapi || 'orta'] * k.boy * k.boy) / 10000)); const yas = k.yas || (/(annem|babam|teyze|hala|amca|dayi|dede|kayin)/.test(k.kimSoz || '') ? 55 : /(anneanne|babaanne)/.test(k.kimSoz || '') ? 70 : null);
  const marka = k.marka && k.marka !== 'yok' ? k.marka : null; const r = kisiBedeni({ cins: k.cins, boy: k.boy, kilo, yas, olcu: k.olcu }, k.tur, marka, k.kalip || 'normal', altMi ? k.simdi : null);
  if (r?.durum === 'yok' && r.secenekler?.length) return C(`${bulunmaEki(marka)} bu ölçüye uyan beden çıkmadı. ${r.secenekler.map((x) => `${bulunmaEki(x.marka)} ${x.beden}`).join(', ')} var; oralara da bakabilirsin.`, { hediye: { ...k, soru: null, bitti: 1, yas: 0 }, ciplar: r.secenekler.map((x) => `${bulunmaEki(x.marka)} bak`) });
  if (!r || r.durum === 'yok') return C('Elimdeki tablolarda bu ölçüye tam uyan beden çıkmadı, uydurmak da istemem. Şu an giydiği bir şeyin etiketine bakabilirsen oradan gidelim.', { hediye: { ...k, red: [...(k.red || []), 'kilo'], soru: 'beden' }, ciplar: SORU.beden[1] });
  const veri = ol ? 'verdiğin ölçü' : [k.boy ? `${mt(k.boy)} m boy` : null, altMi ? `üstte ${k.simdi} giymesi` : k.yapi ? 'söylediğin yapı' : k.kilo ? `${k.kilo} kilo` : 'ortalama bir yapı'].filter(Boolean).join(' ve ');
  const neden = `${k.tablosuz ? `${k.tablosuz} tablosu bende yok, markaların ortak sonucuna baktım. ` : r.yaklasik && marka ? `${marka} tablosu yaklaşık. ` : ''}${r.durum === 'tabloYok' && marka ? `${marka} tablosunda ${u} yok, öbür markaların ortak sonucuna baktım. ` : ''}Hesabım: ${veri}. ${ilkCumle(r.neden, marka)}.`;
  const ek = [r.ikinci && r.derece !== 'kesin' ? (k.kalip === 'rahat' || k.kalip === 'dar' ? `Olmazsa ikinci seçenek ${r.ikinci}.` : `${r.ikinci} ile arasında kalıyor; ilk tercih ${r.beden}.`) : '', !ol && (k.boyTahmin || k.yapi || altMi || !k.kilo) ? 'Bir kısmı tahmin olduğu için bir beden oynayabilir.' : ''].filter(Boolean).join(' ');
  return son(r.beden, neden, ek);
}

// ---------- Karar ----------
const TETIK = /(beden[a-z]*|(^| )(al(ayim|icam|acagim|iyorum|iyom|sam|mak|caz|acagiz|dim)|bakiyorum|ariyorum|hediye[a-z]*|uyar|olur|giyer|numara[a-z]*)( |$))/; const DISI = /(diyet|kalori|kilo ver|zayifla|yemek|tarif|ne pisir|cikolata|tatli|(^| )kek( |$)|hastane|ilac|bedenim|benim)/;
const BIRAK = /^(bosver|vazgectim|iptal|gerek yok|neyse|sonra bakariz|tamam gerek yok|birak|kalsin)( |$)/; const GULME = /^(a?(ha|he|hi|sj|js|jd|dj|kd|dk|ks|sk|hs|sh|ah|eh){2,}[a-z]*|[sdjkhfgl]{4,}|😂+)$/;
export const gulmeMi = (n) => GULME.test(n.replace(/ /g, '')) && !/^(hah|hahi)$/.test(n);
export function hediyeCevabi(metin, n, s, X) {
  const b = X.b || {}; const saka = X.saka; const y = (m) => (saka ? m : sade(m));
  const sor = (k, on = '') => { const q = sirada(k, s); if (!q) return sonuc(k, s, X, saka); const [m, c] = SORU[q]; return C(`${on}${m}`, { hediye: { ...k, soru: q, yas: 0 }, ciplar: c }); };
  // Beden söylendikten sonra: "peki pantolon", "Zara'da kaç olur", "bol olsun" aynı kişi için yeniden hesaplanır
  if (b.hediye?.bitti) {
    const { bitti, ...h } = b.hediye;
    if (n.split(' ').length <= 6 && !DISI.test(n) && !/(ekle|yaz|kaydet|kcal|adim|yedim|ictim)/.test(n)) {
      const { kim, cins, kimAd, kimSoz, ...x } = kisiOku(metin, n, { kim: h.kim, cins: h.cins, kimAd: h.kimAd, kimSoz: h.kimSoz }, s, null).y; const baskaKisi = KIM.find(([, , re]) => re.test(n)); if (Object.keys(x).length && !(baskaKisi && baskaKisi[0] !== kim)) { const k = { ...h, ...x }; if (x.urun && x.urun !== h.urun && !x.simdi) delete k.simdi; return sor(k); }
    }
  }
  if (b.hediye && !b.hediye.bitti) {
    const h = b.hediye; const kel = n.split(' ').length; if (BIRAK.test(n)) return C(y('Tamam, bıraktım. Aklına gelirse kaldığımız yerden bakarız 😊'), { hediye: null, ciplar: ['Bugün ne yapayım?'] });
    if (gulmeMi(n)) return sor(h, y('😂 Gülmen güzel de, işimiz ciddi. '));
    const { y: k, degisti } = kisiOku(metin, n, h, s, h.soru === 'boyYalin' ? 'boy' : h.soru); delete k.soru; delete k.yas0;
    if (degisti) { delete k.soru; return sor(k); }
    if (BILMEM.test(n) || /^(yok|hayir)$/.test(n)) { const q = h.soru === 'boyYalin' ? 'boy' : h.soru; if (['urun', 'cins'].includes(q)) return sor(h); return sor({ ...k, red: [...new Set([...(h.red || []), q])] }); }
    if (kel <= 2 && !h.tekrar && !/(nasil|ne |kac|neden)/.test(n)) return sor({ ...h, tekrar: 1 }, 'Onu tam yakalayamadım. ');
    return null; // konu değişti: üsteleme yok
  }
  if (/^baska birine( de)? bak/.test(n)) return sor({}, y('Listede daha kim var bakalım 😄 '));
  if (DISI.test(n) && !/beden/.test(n) || /(^| )(bedenim|benim bedenim)( |$)/.test(n) || n.split(' ').length > 30) return null;
  if (/hediye (fikri|fikir|onerisi|onerir|oner|olarak ne)|ne hediye (al|et)|hediye ne al/.test(n)) return C(y('Hediye seçmek zor zanaat, zevkini benden iyi bilirsin 😄 Kıyafet düşünürsen bedenini ben bulurum. Aklında ne var?'), { hediye: { kim: kisiOku(metin, n, {}, s, null).y.kim || 'baska', soru: 'urun', yas: 0 }, ciplar: SORU.urun[1] });
  const { y: k } = kisiOku(metin, n, {}, s, null); const hediyeMi = /hediye/.test(n); if (!((k.kim && (k.urun || /beden/.test(n)) && (TETIK.test(n) || k.boy || k.kilo || k.olcu)) || (hediyeMi && (k.urun || k.kim) && /(beden|al|hediye)/.test(n) && !/(ne al|ne alsam)/.test(n)))) return null;
  if (!k.kim) k.kim = 'baska'; if (/normal (kalip|kesim|olsun)/.test(n) && !k.kalip) k.kalip = 'normal';
  if (k.urun && (olcuYeter(k) || (k.boy && (k.kilo || k.simdi)))) { k.kalip ||= 'normal'; k.marka ||= 'yok'; } // hepsini tek mesajda verene hemen cevap
  const q = sirada(k, s); if (!q) return sonuc(k, s, X, saka);
  const l = [...(ACILIS[k.kim === 'cocuk' ? 'aile' : k.kim] || ACILIS.baska)]; const kul = s.profil?.cinsiyet === 'k' ? 'k' : 'e'; if (k.kim === 'kanka' && k.cins === kul) l.splice(0, l.length, ...(kul === 'e' ? [...ACILIS.kanka, ...ACILIS.kankaBey] : [...ACILIS.kankaHanim, ...ACILIS.kanka.slice(3)]));
  if (k.kim === 'sevgili') l.push(s.profil?.cinsiyet === 'k' ? ACILIS.sevgiliHanim : ACILIS.sevgiliBey); const rk = k.kim === 'kanka' && n.match(/(^| )(fosforlu( yesil| sari| pembe| turuncu)?|neon( yesil| sari| pembe)?|leopar|simli|pullu|zebra)( |$)/); const ks = k.kim === 'kanka' && !rk && n.match(/(^| )(skinny|slim fit|ispanyol paca|crop|dusuk bel)( |$)/); const TR = { yesil: 'yeşil', sari: 'sarı', ispanyol: 'İspanyol', paca: 'paça', dusuk: 'düşük' }; const rs = (m) => m[2].split(' ').map((x) => TR[x] || x).join(' ');
  const alis = /(^| )(al(ayim|icam|acagim|iyorum|iyom|sam|mak|caz|acagiz|dim)|bakiyorum|ariyorum|hediye[a-z]*|surpriz[a-z]*)( |$)/.test(n);
  const ac = !alis ? 'Bakalım.' : y((rk ? ACILIS.renk.replace('{r}', rs(rk)) : ks ? ACILIS.kesim.replace('{r}', rs(ks)) : X.sec(`hd-${k.kim}`, l)).replace('{u}', k.urunAd || 'hediye').replace('{K}', yonel(k)));
  if (k.kim === 'cocuk' && k.urun && !['ayakkabi', 'ic'].includes(k.tur) && !k.boy) return sor(k, `${ac} `);
  // İlk soru tek; bilen öbürlerini de aynı mesaja yazabilir
  const obur = ['ayakkabi', 'ic'].includes(k.tur) ? [] : [q !== 'urun' && !k.urun ? 'ne alacağını' : null, q === 'urun' && !k.boy ? 'boyunu' : null, !k.kilo && !k.simdi && q !== 'kilo' ? 'kilosunu' : null, !k.marka && q !== 'marka' ? 'markayı' : null].filter(Boolean);
  const r = sor(k, `${ac} `); if (obur.length) r.metin += ` ${obur.join(obur.length > 2 ? ', ' : ' ve ').replace(/, ([^,]*)$/, ' ve $1').replace(/^./, (c) => c.toLocaleUpperCase('tr'))} biliyorsan aynı mesaja yaz.`; return r;
}
