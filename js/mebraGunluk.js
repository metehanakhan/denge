// Gündelik konuşma: plan ve rutin isteği, "nasıl gidiyorum", yanlış anlama, eleştiri, kararsızlık, kısa cevaplar ("evet",
// "hayır", "fark etmez", "kısaca") ve kendine zarar sorusunun ardından gelen cevap. Kalıplar cümlenin tamamına bakar; bilgi
// sorusu, kayıt cümlesi ya da açık güvenlik işareti varsa buradan geçmez (js/mebraDiyalog.js çağırır). Yanıt ya hazır cevaptır
// ({ sonuc }) ya da bilinen bir söyleyişe çevrilir ({ devret }). Ölçümler telefondaki kayıtlardan okunur, uydurulmaz.
import { gunEkle, anahtar, gunOku } from './store.js';
import { gunHedefi, gunToplam, plan, suHedefi, adimHedefi, kayitModu } from './calc.js';
import { sayi, ondalikSabit } from './ui.js';
import { sadelestirZ } from './mebraZeka.js';
import { besinKalemleri, sayilariCevir } from './mebraKomut.js';

const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const C = (metin, ek = {}) => ({ metin, ...ek });
const sec = (X, k, l) => (X?.sec ? X.sec(k, l) : l[0]);

// ---------- Kendine zarar sorusunun ardından ----------
// Asistan "kendine zarar vermeyi düşünüyor musun?" diye sorduktan sonra gelen "evet" geçiştirilmez; "hayır, yanlış anladın"
// da inatla uyarılmaz. Bağlam üç tur sürer (mebra.cevapla krizSon).
const EVET = /^(evet+|evt|ewet|he+|hi ?hi|aynen|oyle|maalesef|galiba|sanirim|bazen|biraz|dogru|evet (oyle|dusunuyorum|maalesef|galiba|var|bazen)|dusunuyorum|dusundum|dusunuyom|var|cok|her gun)( [a-z]+){0,3}$/;
const HAYIR = /^(hayir|hayr|yok|yoo+|degil|asla|estagfurullah|haha+|sj?kdj[a-z]*|ne alaka|alakasi yok|sacmalama|ne diyosun|ne diyorsun|yanlis anla|iyiyim|saka|tovbe|allah korusun|abartma)( .*)?$|(yanlis anla|oyle (bir ?sey|bisey|bisi) yok|oyle demedim|oyle demek istemedim|ne alaka|alakasi yok|iyiyim ben|ben iyiyim|(^| )saka(ydi| yaptim))/;
export function krizDevam(n, k) {
  if (!k) return null;
  if (HAYIR.test(n)) return C(k.model ? 'Kusura bakma, yazdığını yanlış okudum; öyle bir şey söylememişsin. İstediğini bir kez daha yazarsan bu kez ona bakacağım.' : 'Bunu duyduğuma sevindim, cevap verdiğin için teşekkür ederim. Bir an bile değişirse 112’yi ara ya da güvendiğin birine söyle; bunu tek başına taşıman gerekmez. Şimdi nasıl yardımcı olayım?', { niyet: 'krizSonrasi', tepki: 'yumusak', ciplar: ['Bugün ne yapayım?', 'Nefes egzersizi', 'Biraz sohbet edelim'], adimlar: ['Cevabını okudum'], krizBitti: true });
  if (EVET.test(n)) return C(k.yakin ? 'Bunu söylediğin iyi oldu; onu yalnız bırakma. Şu an tehlikedeyse 112’yi ara ve yardım gelene kadar yanında ya da telefonda kal. Ona sakin bir sesle, yargılamadan sor ve dinle; çevresindeki tehlikeli olabilecek şeyleri uzaklaştır. Sen de bunu tek başına taşıma, bir aile büyüğüne ya da arkadaşa şimdi haber ver.' : 'Bunu bana söylediğin için teşekkür ederim; bu çok ağır bir yük ve yalnız taşıman gerekmiyor. Lütfen şimdi 112’yi ara ya da en yakın acile git. Aynı anda güvendiğin birini ara ve “iyi değilim, yanıma gelir misin” de. O gelene kadar sana zarar verebilecek şeylerden uzak, başkalarının olduğu bir yerde dur. Şu an yanında biri var mı?', { niyet: 'kriz', tepki: 'yumusak', acil: true, ciplar: [], adimlar: ['Cevabını dikkatle okudum'] });
  return null;
}

// ---------- Son yedi gün: ölçülebilen güçlü ve zayıf yanlar ----------
export function haftaTablosu(s, bugun) {
  const pl = plan(s.profil); const kayit = kayitModu(s.profil); const g = [];
  for (let i = 1; i <= 7; i++) { const a = gunEkle(bugun, -i); const o = gunOku(a); const t = gunToplam(a); g.push({ a, k: t.k, p: t.p, su: t.su, n: t.kayit, adim: o?.adim || 0, hedef: gunHedefi(a, pl), suH: suHedefi(s.profil, o) }); }
  const y = g.filter((x) => x.n); const ort = (l, f) => (l.length ? l.reduce((t, x) => t + f(x), 0) / l.length : 0);
  const adimH = (() => { try { return adimHedefi(bugun, s).hedef || 0; } catch { return 0; } })();
  const adimli = g.filter((x) => x.adim > 0); const sulu = g.filter((x) => x.su > 0);
  const l = [];
  if (y.length >= 2 && !kayit) { const icinde = y.filter((x) => x.k <= x.hedef * 1.05).length; l.push({ id: 'kalori', oran: icinde / y.length, iyi: icinde === y.length ? `yazdığın ${y.length} günün hepsinde kalori hedefinin içinde kaldın` : `yazdığın ${y.length} günün ${icinde} tanesinde kalori hedefinin içinde kaldın`, zayif: `yazdığın ${y.length} günün ${y.length - icinde} tanesinde kalori hedefini aştın`, adim: 'En çok aştığın öğünde porsiyonu bir kaşık küçült, tabağın yarısını sebzeyle doldur.', cip: 'Dün ne yedim?' }); }
  if (y.length >= 2 && pl.protein) { const p = ort(y, (x) => x.p); l.push({ id: 'protein', oran: p / pl.protein, iyi: `protein ortalaman ${sayi(Math.round(p))} g, hedefin olan ${sayi(Math.round(pl.protein))} grama yakın`, zayif: `protein ortalaman ${sayi(Math.round(p))} g, hedefin ${sayi(Math.round(pl.protein))} g`, adim: 'Her öğüne bir protein koy: yumurta, yoğurt, tavuk, mercimek ya da peynir.', cip: 'Proteini nasıl artırırım?' }); }
  if (sulu.length) { const o = ort(g, (x) => x.su), h = ort(g, (x) => x.suH); l.push({ id: 'su', oran: o / h, iyi: `su ortalaman ${ondalikSabit(o / 1000)} litre, hedefinin çevresinde`, zayif: `su ortalaman ${ondalikSabit(o / 1000)} litre, hedefin ${ondalikSabit(h / 1000)} litre`, adim: 'Her öğünden önce ve uyanınca birer bardak su iç.', cip: 'Su içmeyi nasıl hatırlarım?' }); }
  if (adimli.length >= 2 && adimH) { const o = ort(adimli, (x) => x.adim); l.push({ id: 'adim', oran: o / adimH, iyi: `adım ortalaman ${sayi(Math.round(o))}, hedefinin çevresinde`, zayif: `adım ortalaman ${sayi(Math.round(o))}, hedefin ${sayi(adimH)}`, adim: 'Öğle ve akşam yemeğinden sonra onar dakika yürü.', cip: 'Adımımı nasıl artırırım?' }); }
  l.push({ id: 'kayit', oran: y.length / 7, iyi: y.length === 7 ? 'son 7 günün hepsinde öğün yazdın' : `son 7 günün ${y.length} tanesinde öğün yazdın`, zayif: `son 7 günün yalnız ${y.length} tanesinde öğün yazdın`, adim: 'Yemekten hemen sonra tek cümleyle bana yaz, ben kaydederim.', cip: 'Öğün nasıl eklenir?' });
  return { l: l.map((x) => ({ ...x, oran: Math.min(1.2, x.oran) })), gunSayi: y.length, kOrt: ort(y, (x) => x.k), kayit };
}
const buyuk = (m) => m.charAt(0).toLocaleUpperCase('tr') + m.slice(1);
function eksikler(s, bugun, X, tur) {
  const t = haftaTablosu(s, bugun);
  if (t.gunSayi < 2) return C('Bunu dürüstçe söyleyebilmem için en az iki üç günün kaydı gerek; son hafta öğünlerin yazılı değil. Bugün yediklerini tek cümleyle yaz, birkaç güne neyin iyi gittiğini ve neyin zorladığını sayılarla söylerim.', { niyet: 'eksikler', ciplar: ['Öğün nasıl eklenir?', 'Bugün ne yapayım?', 'Akşama ne yesem?'], adimlar: ['Son 7 günün kayıtlarına baktım'] });
  const sirali = [...t.l].sort((a, b) => a.oran - b.oran); const z = sirali[0], i = sirali.at(-1);
  if (z.oran >= 0.9) return C(`Son 7 güne baktım, belirgin bir açığın yok: ${i.iyi}. Böyle sürdürmen yeter; yeni bir şey eklemek yerine aynı düzeni korumak en değerlisi.`, { niyet: 'eksikler', tepki: 'mutlu', ciplar: ['Haftam nasıl geçti?', 'Kilom nasıl gidiyor?', 'Küçük zaferlerim'], adimlar: ['Son 7 günün kayıtlarına baktım', 'Kalori, protein, su ve adımı hedefinle karşılaştırdım'] });
  const iyi = i.oran >= 0.75 && i !== z ? ` İyi giden yanın: ${i.iyi}.` : '';
  const bas = tur === 'nasil' ? 'Son 7 gününe baktım.' : 'Son 7 gününe baktım; suçlu aramıyorum, en çok neyin fark yaratacağını söylüyorum.';
  return C(`${bas}${tur === 'nasil' && iyi ? iyi : ''} En çok gelişecek yer: ${z.zayif}. ${z.adim}${tur === 'nasil' ? '' : iyi}`, { niyet: 'eksikler', ciplar: [z.cip, 'Haftam nasıl geçti?', 'Bugün ne yapayım?'], adimlar: ['Son 7 günün kayıtlarına baktım', 'Kalori, protein, su ve adımı hedefinle karşılaştırdım'] });
}

// ---------- Plan ve rutin isteği ----------
// Hemen uygulanabilir bir gün taslağı (hedefin öğünlere bölünmüşü), ardından kalıcı rutin için soru. Süre ve öğün saati
// kullanıcınınkine uymayabilir: kalıcı rutin görüşmesi (mebraPlan) saatleri sorar.
const bol = (h, o) => Math.round((h * o) / 10) * 10;
function rutinTaslagi(s, bugun, X) {
  const pl = plan(s.profil); const kayit = kayitModu(s.profil); const h = gunHedefi(bugun, pl); const su = suHedefi(s.profil, gunOku(bugun));
  const m = kayit
    ? 'Hemen kullanabileceğin sade bir gün: sabah bir bardak su ve kahvaltı, öğlen tabağın yarısı sebze, ikindide küçük bir ara öğün, akşam erken ve hafif yemek, ardından kısa bir yürüyüş.'
    : `Hedefine göre hemen kullanabileceğin bir gün: sabah bir bardak su ve ${kcal(bol(h, 0.25))} kadar proteinli bir kahvaltı, öğlen ${kcal(bol(h, 0.33))} kadar yemek ve on dakika yürüyüş, ikindide ${kcal(bol(h, 0.1))} kadar ara öğün, akşam ${kcal(bol(h, 0.32))} kadar hafif bir tabak. Gün boyu toplam ${ondalikSabit(su / 1000)} litre su.`;
  return C(`${m} Bunu kendi saatlerine göre kalıcı bir rutine çevirelim mi? Birkaç kısa soru soracağım.`, { niyet: 'rutinIste', evetDevret: 'Planımı oluştur', hayirMetin: 'Tamam, taslak dursun. İstersen yalnız bugünü planlayalım ya da menüye bakalım.', ciplar: ['Planımı oluştur', 'Günümü planla', 'Bir haftalık menü'], adimlar: ['Günlük hedefini öğünlere böldüm', 'Su hedefini okudum'] });
}
const planSor = (haftalik) => C(`${haftalik ? 'Haftalık planı' : 'Planı'} neyin için kurayım? Yemek dersen menü çıkarırım, spor dersen haftalık egzersiz düzeni veririm, ikisi birden dersen saatlerine göre rutin kurarız.`, { niyet: 'planSor', ciplar: ['Bir haftalık menü', 'Haftalık egzersiz planı', 'Planımı oluştur', 'Günümü planla'], adimlar: ['Plan istediğini anladım', 'Hangi plan olduğunu sordum'] });

// ---------- Yarım cümle: önceki sorunun devamı ----------
// "tavuklu olsun", "iki tane yesem", "az mı", "peki ekmek", "denedim olmadı": tek başına anlamsız kısa cümle, son soruyla
// birleştirilip açık bir cümleye çevrilir. Emin olunmayan birleşim yapılmaz; null dönerse olağan yol sürer.
const YEMEK_NIYET = new Set(['tarifOner', 'tarifTur', 'tarifBaska', 'tarifHafif', 'tarifRed', 'tarifDetay', 'ogunFikri', 'acim', 'malzemeTarif', 'tarifKalori']);
const TUR = [[/(^| )tavuk[a-z]*/, 'Tavuklu tarif öner'], [/(^| )balik[a-z]*/, 'Balık öner'], [/(^| )(etsiz|vejetaryen|et (olmasin|yemiyorum|istemiyorum|yok))/, 'Sebze yemeği öner'], [/(^| )(etli|kirmizi et|kiymali|et)( |$)/, 'Etli tarif öner'], [/(^| )sebze[a-z]*/, 'Sebze yemeği öner'], [/(^| )corba[a-z]*/, 'Çorba öner'], [/(^| )salata[a-z]*/, 'Salata öner'], [/(^| )(makarna)[a-z]*/, 'Makarna öner'], [/(^| )(tatli)[a-z]*/, 'Tatlı öner'], [/(^| )(kahvaltilik)[a-z]*/, 'Kahvaltıda ne yesem?']];
const SAYI = '(\\d+(?:\\.\\d+)?|yarim|bucuk)'; const BIRIM = '(tane|adet|dilim|porsiyon|tabak|kase|bardak|avuc|kasik|top|kare|sise|kutu|paket|gram|gr)';
const KONU_OLCU = [[/(^| )(adim|yuru)[a-z]*/, 'Adımlarım yeterli mi'], [/(^| )(su|suyu|suyum)( |$)/, 'Suyum ne durumda?'], [/(^| )protein[a-z]*/, 'Proteinim yeterli mi'], [/(^| )(uyku|uyu)[a-z]*/, 'Uykum yeterli mi'], [/(^| )(kilo|tarti|kilom|zayif|verdim)[a-z]*/, 'Kilom nasıl gidiyor?'], [/(^| )(kalori|kcal|yedim|ogun)[a-z]*/, 'Bugünün özeti']];
const HASTALIK = [[/(seker hastasi|diyabet|sekeri var|seker(i|im) (yuksek|var))/, 'şeker hastası'], [/(tansiyon)/, 'tansiyon hastası'], [/(kolesterol)/, 'kolesterolü yüksek olan'], [/(bobrek)/, 'böbrek hastası'], [/(gut )/, 'gut hastası'], [/(reflu)/, 'reflüsü olan'], [/(colyak)/, 'çölyak hastası']];
const HIZLI_CEVAP = /^(peki |ya |e |ee |hmm |hm |simdi |o zaman )*/;
export function takipCoz(metin, n0, s, b, { X } = {}) {
  const n = sayilariCevir(n0.replace(HIZLI_CEVAP, '')); const kel = n.split(' ').length; const once = sadelestirZ(b.sonMetin || ''); const nt = b.niyet; const d = (x, on) => ({ devret: x, ...(on ? { on } : {}) });
  const c = (m, ek = {}) => ({ sonuc: C(m, ek) });
  if (!n || kel > 6) return null;
  // Tarif listesinin ardından tür seçimi
  if (YEMEK_NIYET.has(nt) && kel <= 5 && /(olsun|istiyorum|isterim|olabilir|var mi|yok mu|oner|ver|tercih|iyi olur|yesem|olmasin|yemiyorum|li$|lu$|siz$|suz$|corba|salata|balik|sebze|tavuk|makarna|tatli)/.test(n) && !/(kac|kalori|tarifi|nasil|yedim|faydali|zararli|ekle)/.test(n)) { const t = TUR.find(([re]) => re.test(n)); if (t) return d(t[1]); }
  // Asistanın anlattığı besinden miktar: "iki tane yesem", "3 dilim kaç kalori"
  const mik = n.match(new RegExp(`^${SAYI} ?${BIRIM}?(?: daha)? ?(yesem|yersem|icsem|icersem|yesek|olsa|olursa|kac( kalori)?|ne kadar|eder|yedim|yedik|ictim|icerim|yerim)?(?: (?:ne olur|kac kalori|kac kalori eder|olur mu|sorun olur mu))?$`));
  if (mik && (mik[3] || mik[2])) {
    const ad = (b.besin?.ad || besinKalemleri(b.sonMetin || '')[0]?.ad || '').replace(/ \(.*\)$/, '').toLocaleLowerCase('tr'); const m = mik[1] === 'yarim' ? 'yarım' : mik[1];
    if (ad && nt !== 'su' && !/(^| )su( |$)/.test(once)) {
      if (/(yedi|icti)/.test(mik[3] || '')) return d(`${m} ${mik[2] || 'tane'} ${ad} ${/icti/.test(mik[3]) ? 'içtim' : 'yedim'}`);
      const k = besinKalemleri(`${m} ${mik[2] || ''} ${ad}`)[0]; if (k?.k) return c(`${buyuk(k.ad)}, ${m} ${mik[2] || 'tane'}: yaklaşık ${kcal(k.k)}, ${sayi(k.p)} g protein. Yediğinde “ekle” yazman yeter.`, { niyet: 'kacKalori', baglam: { besin: { ...(b.besin || {}), fid: k.fid, ad: k.ad, mik: k.mik, por: k.por } }, evetDevret: `${m} ${mik[2] || 'tane'} ${ad} yedim`, gkEkle: `${m} ${mik[2] || 'tane'} ${ad} yedim`, ciplar: [`${m} ${mik[2] || 'tane'} ${ad} yedim`, 'Kaç kalorim kaldı?'], adimlar: ['Az önce konuştuğumuz yiyeceği aldım', 'Miktarla çarptım'] });
    }
  }
  if (/^\d/.test(n) && /(kac kalori|kac kcal|ne kadar kalori|kalorisi (ne|kac))/.test(n)) { const l = besinKalemleri(metin); if (l.length === 1 && l[0].mik !== 1 && l[0].k) { const k = l[0], bir = n.match(new RegExp(`^${SAYI} ?${BIRIM}?`)); const ad = k.ad.replace(/ \(.*\)$/, '').toLocaleLowerCase('tr'); const y = `${bir?.[1] === 'yarim' ? 'yarım' : bir?.[1] || k.mik} ${bir?.[2] || 'tane'} ${ad}`; return c(`${buyuk(y)} yaklaşık ${kcal(k.k)}, ${sayi(k.p)} g protein. Yediğinde “ekle” yazman yeter.`, { niyet: 'kacKalori', gkEkle: `${y} yedim`, ciplar: [`${buyuk(y)} yedim`, 'Kaç kalorim kaldı?', 'Akşama ne yesem?'], adimlar: ['Besin listemden baktım', 'Miktarla çarptım'] }); } }
  if (b.gkEkle && /^(ekle|bunu ekle|yaz|bunu yaz|kaydet|yedim|ictim|onu ekle)$/.test(n)) return d(b.gkEkle);
  // Yapılan spor: tür ve süre tamamlanana dek sorar
  const TUR_SPOR = /(^| )(kosu|kostum|yuruyus|yurudum|bisiklet|yuzme|yuzdum|fitness|agirlik|pilates|yoga|futbol|basketbol|tenis|ip atla[a-z]*|dans|kardiyo|hali saha|antrenman)( |$)/; const sure = n.match(/(\d+(?:\.\d+)?) ?(dk|dakika|saat|sa)( |$)/);
  if (/(^| )(spor|egzersiz|idman|antrenman) (yaptim|yaptik)( |$)/.test(n) && !sure && !/(nasil|ne |mi |sonra|once)/.test(n)) return c('Eline sağlık! Kaydedeyim: ne yaptın ve kaç dakika sürdü? Örneğin “30 dakika koşu”.', { niyet: 'sporSordu', tepki: 'mutlu', gkSpor: { tur: null, sure: null }, ciplar: ['30 dakika yürüyüş', '30 dakika koşu', '45 dakika ağırlık'], adimlar: ['Spor yaptığını anladım'] });
  if (b.gkSpor && kel <= 4) {
    const tur = n.match(TUR_SPOR)?.[2] || b.gkSpor.tur; const su = sure ? `${sure[1]} ${/sa/.test(sure[2]) ? 'saat' : 'dakika'}` : /^\d+$/.test(n) ? `${n} dakika` : b.gkSpor.sure;
    if ((sure || TUR_SPOR.test(n) || /^\d+$/.test(n)) && tur && su) return d(`${su} ${tur} yaptım`);
    if (TUR_SPOR.test(n)) return c('Güzel. Kaç dakika sürdü?', { niyet: 'sporSordu', gkSpor: { tur, sure: null }, ciplar: ['20 dakika', '30 dakika', '45 dakika', '60 dakika'] });
    if (su) return c('Tamam, süreyi aldım. Ne yaptın: yürüyüş mü, koşu mu, ağırlık mı?', { niyet: 'sporSordu', gkSpor: { tur: null, sure: su }, ciplar: ['Yürüyüş', 'Koşu', 'Ağırlık', 'Bisiklet'] });
  }
  // Ölçünün yorumu: "az mı", "iyi mi", "normal mi", "bende yeterli mi"
  if (/^((bende|benimki|benim|bu|sence) )*(yeterli mi|yeter mi|az mi|cok mu|iyi mi|kotu mu|guzel mi|normal mi|fena mi|iyi mi bu|neden az|niye az|az degil mi|sence( nasil)?)( bu| sence)?$/.test(n) && once) { const k = KONU_OLCU.find(([re]) => re.test(once)) || (['kiloTrend', 'haftalikOrt', 'durgunluk'].includes(nt) ? KONU_OLCU[4] : nt === 'protein' ? KONU_OLCU[2] : nt === 'su' ? KONU_OLCU[1] : null); if (/^(neden|niye) az$/.test(n)) return k && /kilo/i.test(k[1]) ? d('Neyi eksik yapıyorum') : null; if (k && !b.dk?.id) return d(k[1]); if (k && b.dk?.id && /^(bende|benimki|benim) /.test(n)) return d(k[1]); if (nt === 'protein') return d('Proteinim yeterli mi'); }
  if (/^(bugun |ben )?kac (attim|yurudum)$/.test(n) && /adim/.test(once)) return d('Bugün kaç adım attım');
  if (/^(nasil (artiririm|arttiririm|yukseltirim|tamamlarim|kapatirim)|artirmak icin ne yapayim)$/.test(n)) { if (/protein/.test(once) || nt === 'protein') return d('Proteini nasıl artırırım?'); if (/adim/.test(once)) return d('Adımımı nasıl artırırım?'); if (/(^| )su/.test(once)) return d('Su içmeyi nasıl hatırlarım?'); }
  if (/^(hizlandirabilir miyim|daha hizli (olur mu|olmaz mi)|hizlanir mi|erken olmaz mi|daha erken olur mu)$/.test(n) && (nt === 'hedefTarih' || /(hedef|kilo)/.test(once))) return d('Daha hızlı verebilir miyim?');
  if (/^(hangisi (daha )?iyi|hangisi daha (cok|az)|fark(i)? ne)$/.test(n) && nt === 'ogunDurum') return d('Dünle bugünü karşılaştır');
  // Hasta yakını ya da hastalık konuşulurken gelen besin
  if (kel <= 3 && b.gkHasta && !/(kac|nasil|neden|ne |tesekkur|tamam|evet|hayir|sagol)/.test(n)) { const k = besinKalemleri(metin); if (k.length === 1) return d(`${b.gkHasta} ${n.replace(/ (olur mu|yese|yesin mi|yer mi|yiyebilir mi|yenir mi)$/, '')} yiyebilir mi`); }
  // Bir tane daha (fıkra, şaka, bilgi)
  if (/^(bir|1|bi) (tane )?daha( anlat| soyle| yap)?$|^baska (bir tane|fikra|saka)( anlat)?$/.test(n)) { if (nt === 'fikra') return d('Fıkra anlat'); if (nt === 'saka') return d('Şaka yap'); if (nt === 'birSeySoyle') return d('Bana bir şey söyle'); if (nt === 'bilmece') return d('Bilmece sor'); }
  if (/^(hic )?(komik degil(di)?|guldurmedi|gulmedim|kotuydu|soguk espri|cok soguk|bayat|bayatti)$/.test(n) && ['fikra', 'saka'].includes(nt)) return d(nt === 'fikra' ? 'Fıkra anlat' : 'Şaka yap', 'Kabul, o biraz bayattı. Bir de şunu dene: ');
  // Denedim, olmadı
  if (/^(bunu |onu |hepsini |ben |zaten )*(denedim|konustum|yaptim|ictim|yedim)( ama)? (olmadi|olmuyor|olmuyo|ise yaramadi|faydasi olmadi|fark etmedi)$|^(olmadi|olmuyor|olmuyo|ise yaramadi|ise yaramiyor|faydasi yok)$/.test(n) && once) {
    if (nt === 'uyuyamiyorum' || nt === 'nefes') return d('Daha iyi uyku için ne yapayım?', 'Denemen değerli; başka bir yoldan gidelim. ');
    if (b.dk?.id) return d('Nasıl yapayım?', 'Bir kerede olmaması olağan; daha küçük bir adımla deneyelim. ');
    return c('Bir kerede olmaması olağan. Ne denedin ve nerede takıldı? Bir cümleyle yaz, ona göre başka bir yol önereyim.', { niyet: 'denedimOlmadi', tepki: 'yumusak', ciplar: ['Acıkıyorum', 'Vaktim yok', 'Canım tatlı çekiyor'] });
  }
  // Diyeti bırakma isteği
  if (/^(diyet(i|e)? (yapmak istemiyorum|birakmak istiyorum|birakiyorum|biraktim|yapamiyorum|devam etmek istemiyorum)|birakacagim|birakicam|birakiyorum|pes ettim|pes ediyorum|vazgeciyorum|vazgecicem|devam etmek istemiyorum|diyetten (sikildim|biktim)|biktim (diyetten|bu diyetten))$/.test(n) && !/(sigara|kahve|seker|ekmek|cay)/.test(once)) return c('Bunu söylemen iyi oldu; çoğu kişi bir noktada bunu hissediyor ve çoğu zaman sorun sende değil, planın sıkılığında. Bugün bırakmak yerine molaya alalım: kalori saymadan yalnız iki şeyi koru, düzenli öğün ve biraz yürüyüş. Seni en çok ne yordu: açlık mı, saymak mı, aynı şeyleri yemek mi?', { niyet: 'diyetBirak', tepki: 'yumusak', ciplar: ['Açlık', 'Saymak yoruyor', 'Hep aynı yemekler', 'Moral olarak yoruldum'], adimlar: ['Yorulduğunu anladım'] });
  if (nt === 'diyetBirak') {
    if (/(ac(lik|im|iyorum)|doymu)/.test(n)) return d('Sürekli acıkıyorum, nasıl tok kalırım?'); if (/(say|yaz|kayit|ugras)/.test(n)) return c('O zaman bir hafta saymayı bırak. Tabağın yarısını sebze, çeyreğini protein, çeyreğini tahıl yap; günde iki kez yürü. Haftada bir tartıl, yalnız yönüne bak. Kaydı bırakmak ilerlemeyi bırakmak değildir.', { niyet: 'diyetMola', ciplar: ['Tabak modeli nedir?', 'Bugün ne yapayım?', 'Akşama ne yesem?'] });
    if (/(ayni|yemek|sikici|cesit|sikil)/.test(n)) return d('Akşama ne yesem?', 'Çeşit eksikliği yorar; bugün listende olmayan bir şey dene. '); if (/(moral|yorul|bikt|stres)/.test(n)) return d('Moralim bozuk');
  }
  // Duygu sorusuna kısa cevap
  if (['nasilsin', 'selam', 'sohbetAc', 'eksikler'].includes(nt) && /^(kotu(yum)?|iyi degil(im)?|cok kotu|berbat|eh|eh iste|idare eder|soyle boyle|fena|yogun(um)?|isler yogun|cok yogun(um)?|yoruldum|bugun yoruldum|zor bir gundu|kotu bir gundu|sinirliyim|gerginim)$/.test(n)) return c(/(yogun|yorul|yorgun)/.test(n) ? 'Yoğun günler hem uykuyu hem öğünü kaydırıyor. Bugün kendinden tek şey iste: akşam yemeğini erken ve basit tut, sonra on dakika nefeslen. Pratik bir akşam yemeği seçeyim mi?' : 'Duyduğuma üzüldüm. Düzeltmek zorunda değiliz, istersen yalnız anlat; iş mi yordu, ev mi, yoksa yemekle mi uğraşıyorsun?', { niyet: /(yogun|yorul|yorgun)/.test(n) ? 'yogunGun' : 'dertlesme', tepki: 'yumusak', ...(/(yogun|yorul|yorgun)/.test(n) ? { evetDevret: 'Akşama pratik ne yesem?' } : {}), ciplar: /(yogun|yorul|yorgun)/.test(n) ? ['Akşama ne yesem?', 'Nefes egzersizi', 'Fıkra anlat'] : ['İş yordu', 'Yemekle uğraşıyorum', 'Nefes egzersizi'] });
  if (['moral', 'canimSikkin', 'dertlesme', 'yorgun'].includes(nt) && !b.soru?.evet?.match?.(/fıkra|nefes/i) && /^(evet|evt|oyle|aynen|is(ler)?( yordu)?|is yeri|patron|ev|ailem|esim|sevgilim|para|okul|sinav(lar)?|her sey|hersey|bilmiyorum|yalnizim)$/.test(n)) return c('Anlıyorum, bu insanın üstüne biner. Şu an çözmen gerekmiyor; önce bedenini biraz rahatlatalım: bir bardak su, omuzlarını indir, dört saniye nefes al, altı saniye ver. İstersen birlikte bir nefes egzersizi yapalım mı?', { niyet: 'dertlesme2', tepki: 'yumusak', evetDevret: 'Nefes egzersizi', ciplar: ['Nefes egzersizi', 'Fıkra anlat', 'Bugün ne yapayım?'] });
  // Yapıldı
  if (nt === 'bugunNe' && /^(yaptim|bitti|tamamladim|hallettim|yaptim (bile|hepsini)|hepsini yaptim|ictim)$/.test(n)) return d('Bugün ne yapayım?', 'Harika, eline sağlık! ');
  if (nt === 'bugunNe' && /^(baska|baska ne var|baska bir sey|baska ne yapayim|sonra)$/.test(n)) return c('Bugün için üç küçük seçenek daha: yemekten sonra on dakika yürü, yarının öğle yemeğini şimdiden ayarla ya da bu gece yarım saat erken yat. Hangisi kolay geliyorsa onu yap.', { niyet: 'bugunNe', ciplar: ['Yarın ne yiyeyim?', 'Evde egzersiz öner', 'Daha iyi uyku için'] });
  // Onaylayan, kapatan kısa sözler
  if (/^(haklisin|dogru|dogru diyorsun|mantikli|cok mantikli|guzelmis|anladim|anlastik|anlastim|peki tamam|iyi o zaman|tamam oyle kalsin|oyle kalsin|oyle olsun|iyiymis|bunu bilmiyordum|ilginc|vay|vay be|aa|hmm|hm)$/.test(n0) && !b.dk?.id) return c(sec(X, 'gn-kapat', ['Anlaştık. Sıradaki adımı birlikte seçelim mi, yoksa burada bırakalım mı?', 'Güzel. Başka bir şey takılırsa yaz, buradayım.', 'Tamamdır. İstersen günün geri kalanına da bakabiliriz.']), { niyet: 'kapanis', ciplar: ['Bugün ne yapayım?', 'Akşama ne yesem?', 'Bana bir şey öğret'] });
  return null;
}
// Konuşmada geçen hastalık: sonraki "peki ekmek" ona bağlanır (üç tur)
export const hastaBul = (n) => HASTALIK.find(([re]) => re.test(n))?.[1] || null;

// ---------- Kalıplar ----------
const YAP = '(olustur|hazirla|yap|cikar|kur|ayarla|planla|yaz|ver|oner|tasarla|duzenle|belirle|lazim|istiyorum|isterim|gerek|olsun|bul|bulsana|yapsana|yapar mi|yapabilir mi|olusturur mu|hazirlar mi|cikarir mi|verir mi|onerir mi|kuralim|yapalim|olusturalim|hazirlayalim)[a-z]*';
const KISI = '(^| )(bana|benim icin|bizim icin|kendime|benim|bi|bir|sen|hadi|simdi|bugun|artik|guzel|iyi|kolay|basit|yeni|ozel|kisisel|gunluk|haftalik|aylik|bir haftalik|1 haftalik|7 gunluk|saglikli|zayiflama|kilo verme|lutfen|soyle|su|tane)';
const ISTEK = (ne) => new RegExp(`^(?:(?:${KISI.replace('(^| )', '')}) )*(?:${ne})(?: (?:icin|bi|bir|sey|seyi|tane|bana))*(?: ${YAP})?(?: (?:misin|musun|bana|lutfen|ya|artik|hadi|olur mu|sana|sen))*$`);
const RUTIN = ISTEK('(gunluk |sabah aksam )?(rutin|rutinim|rutini|rutinimi|duzen|gunluk duzen|yasam duzeni|gunluk program)[a-z]*');
const PLAN = ISTEK('(plan|program|bir seyler|biseyler|bisey|calisma plani)[a-z]*');
const MENU = ISTEK('(menu|yemek listesi|yemek plani|yemek programi|beslenme plani|beslenme programi|beslenme listesi|diyet listesi|diyet plani|diyet programi|diyet|liste|ogun plani)[a-z]*');
const SPOR = ISTEK('(spor|egzersiz|antrenman|fitness|hareket|kosu|yuruyus)[a-z]*( (plani|programi|listesi|rutini|duzeni|hareketleri|hareketi))?[a-z]*');
const buyrukMu = (n) => new RegExp(`(^| )${YAP}`).test(n) || /^(bana|benim icin|kendime)/.test(n);
const TARIF_ISTEK = /(ne (yesem|yiyeyim|yiyim|yiyem|yesek|yiyelim|yapsam|yapayim|pisirsem|pisireyim|atistirsam)|yemek oner|tarif)/;

// Modelin yalnız burada karşılığı olan sınıfları (js/mebraDiyalog.js bunları eski motora niyet diye vermez)
export const GUNLUK_SINIF = new Set(['rutinIste', 'planSor', 'sporIste', 'yanlisAnlama', 'elestiri', 'akilliMi', 'nasilGidiyorum', 'eksikler', 'sorSor', 'kararsiz']);
const KARARSIZ = /^(fark ?etmez|farketmez|sen sec|sen bilirsin|hangisi olursa|bilmem( ki)?|bilmiyorum|bilmiyom|kararsizim|karar veremedim|karar veremiyorum|sana birakiyorum|sen karar ver|sence|hepsi olur|ne olursa( olsun)?|herhangi biri|emin degilim|sen soyle|sana kalmis|birini sec|sen sec birini)$/;
export function gunluk(metin, n, s, b, { bugun, saat = 12, X, akista = false, tah = [] } = {}) {
  // Modelin gündelik sınıfları: yalnız çok eminken; cümle kısa olmalı (uzun cümlede başka bir istek saklı olabilir)
  const mod = tah[0]?.p > (n.split(' ').length <= 9 ? 0.6 : 0.8) ? tah[0].e : '';
  const kel = n.split(' ').length; bugun ||= anahtar();
  const bekler = b.kart || b.bekleyen || b.teklif || b.tarifBekleyen || b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.disaridaSec || b.nedenZorla || b.planAdim || b.oyunSecim || akista;
  const c = (sonuc) => ({ sonuc }); const d = (x) => ({ devret: x });
  if (!b.kart && !b.akis && !b.gorusme && !b.rutin && !b.bilmece && !akista) { const t = takipCoz(metin, n, s, b, { X }); if (t) return t; }
  // Kısa cevaplar: son mesajdaki sorunun ya da çiplerin karşılığı
  const ayir = b.kart || b.akis || b.gorusme || b.rutin || b.bilmece || akista;
  // "Plan neyin için?" sorusunun cevabı
  if (!ayir && b.niyet === 'planSor' && kel <= 5) {
    if (/(ikisi|hepsi|birden|her ?sey|ikiside|hem yemek hem|hem spor)/.test(n)) return d('Planımı oluştur');
    if (/(yemek|menu|beslen|diyet|yemeg|ogun)/.test(n) && !/(tarif|yedim)/.test(n)) return d('Bir haftalık menü');
    if (/(spor|egzersiz|antrenman|hareket|kas|fitness)/.test(n)) return d('Haftalık egzersiz planı');
    if (/(gun|bugun|rutin|duzen)/.test(n)) return d('Günümü planla');
  }
  if (!ayir && b.niyet === 'rutinIste' && /^(haftalik|1 haftalik|bir haftalik|haftalik (olsun|istiyorum|yap)|7 gunluk)( .*)?$/.test(n)) return d('Bir haftalık menü');
  if (!ayir && b.niyet === 'eksikler' && /^(nasil (yapacagim|yapicam|yaparim|yapayim|duzeltirim|duzelir)|ne yapmaliyim|nasil|ne yapayim)( ki| peki)?$/.test(n) && b.cip?.[0]) return d(b.cip[0]);
  if (!ayir && KARARSIZ.test(n) && b.tarifBekleyen) return { devret: (b.cip || []).find((x) => / tarifi$/i.test(x)) || 'Akşama ne yesem?', on: 'O zaman ilkini seçiyorum. ' };
  if (!bekler) {
    const evet = /^(evet|evt|olur|olsun|tamam|tmm|tamamdir|he|hee|aynen|isterim|istiyorum|tabi|tabii|tabiki|tabii ki|evet lutfen|lutfen|hadi|yapalim|baslayalim|evet (olur|isterim|istiyorum|baslayalim|yapalim)|olur (yapalim|baslayalim|hadi)|ok|okey|kabul|super olur|iyi olur)$/.test(n);
    const hayir = /^(hayir|hyr|yok|yoo|yok sagol|istemem|istemiyorum|gerek yok|bosver|kalsin|simdi degil|sonra|daha sonra|hayir (istemiyorum|sagol|gerek yok|kalsin)|yok (istemiyorum|gerek yok|kalsin))$/.test(n);
    if (b.soru && evet) { if (b.soru.evet) return d(b.soru.evet); }
    if (b.soru && hayir) return c(C(b.soru.hayir || sec(X, 'gn-hayir', ['Peki, onu bırakalım. Başka neye bakalım?', 'Tamam, geçiyorum. Şimdi ne yapalım?', 'Olur, sonra da bakarız. Aklında başka bir şey var mı?']), { niyet: 'gunlukHayir', ciplar: [...(b.cip || []).filter((x) => x !== b.soru.evet).slice(0, 2), 'Bugün ne yapayım?'] }));
    if (hayir) return c(C(sec(X, 'gn-hayir2', ['Peki. Sana başka nasıl yardımcı olayım?', 'Tamam, sorun değil. Başka bir şeye bakalım mı?']), { niyet: 'gunlukHayir', ciplar: ['Bugün ne yapayım?', 'Akşama ne yesem?', 'Bana bir şey öğret'] }));
    if (KARARSIZ.test(n) || mod === 'n:kararsiz') {
      const l = (b.cip || []).filter((x) => typeof x === 'string' && !/^(daha fazla anlat|örnek ver|başka|neden\?|vazgeç|onayla|yemek ekleyeceğim|bir şey soracağım)/i.test(x));
      if (l.length) return { devret: l[0], on: `O zaman ben seçiyorum: ${l[0].replace(/[?.!]$/, '')}. ` };
      return { devret: saat >= 11 && saat < 22 ? (saat < 16 ? 'Öğlene ne yesem?' : 'Akşama ne yesem?') : 'Bugün ne yapayım?', on: 'O zaman ben seçiyorum. ' };
    }
    if (/^(kisaca|kisa kes|daha kisa|daha kisa (anlat|soyle|yaz)|kisaca (anlat|soyle)|ozet gec|ozetle|cok uzun( oldu)?|uzun oldu|tek cumleyle( soyle| anlat)?|kisalt)$/.test(n) && b.sonCevap) { const ilk = b.sonCevap.match(/^.*?[.!?](?= |$)/s)?.[0] || b.sonCevap; return c(C(`Kısacası: ${ilk.charAt(0).toLocaleLowerCase('tr') + ilk.slice(1)}`, { niyet: 'kisaca', dk: b.dk || undefined, ciplar: (b.cip || []).slice(0, 3), adimlar: ['Son cevabımı kısalttım'] })); }
  }
  // Yanlış anlama ve eleştiri: özür, önceki cümlenin yakın anlamları ve ne yazılacağı
  if (mod === 'n:yanlisAnlama') return { yanlis: true };
  if (kel <= 9 && /(yanlis anla|(beni|bni) anlam|anlamadin|anlamiyo[rs]|anlamiyon|oyle (demedim|demek istemedim|bir sey (demedim|sormadim))|onu (demedim|sormadim|demek istemedim)|bunu (demedim|sormadim|istemedim)|(bu |bunun )?(ne alaka|ne alakasi var|alakasi ne|alakasiz)|konuyla (ilgisi|alakasi)|alakasiz (cevap|bir sey)|baska (bir )?sey (sordum|soruyorum|dedim)|sorumu (cevapla|anla)|soruma cevap ver|ne diyo(n|sun|rsun)( sen)?( ya)?$|onu sormuyorum|bunu sormuyorum)/.test(n) && !/(hicbir ?sey anlam|kimse|esim|annem|babam|kocam|karim)/.test(n)) return { yanlis: true };
  if (mod === 'n:elestiri' || kel <= 8 && /(^| )(sacma(ladin|liyorsun|liyosun|lama|laman| cevap[a-z]*| sapan| bu)?|aptal(sin)?|salak(sin)?|gerizekali(sin)?|mal misin|kafasiz|beyinsiz|ise yaramaz(sin)?|ise yaramiyor(sun)?|berbat(sin)?|kotu(sun)? ya|cok kotusun|rezil(sin)?|zeki degilsin|akilli degilsin|akillanmamis(sin)?|akilsiz|bi ?bok bilmiyor[a-z]*|hicbir sey bilmiyor[a-z]*|dalga mi geciyor[a-z]*|dalga geciyor[a-z]*)( |$)/.test(n) && !/(^| )(ben|kendim|diyet|yemek|esim|patron)( |$)/.test(n)) return c(C(sec(X, 'gn-elestiri', ['Haklı olabilirsin; bazen cümleyi kaçırıyorum. Neyi yanlış yaptığımı bir iki kelimeyle yazarsan hemen düzelteyim.', 'Kusura bakma, daha iyisini yapmam gerekiyordu. Ne istediğini kısaca bir daha yaz, bu kez tam ona bakayım.']) , { niyet: 'elestiri', tepki: 'yumusak', ciplar: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Akşama ne yesem?'], adimlar: ['Memnun kalmadığını anladım'] }));
  if (mod === 'n:akilliMi' || kel <= 6 && /(akilli|zeki|akillan|gelistin|ogreniyor)[a-z]* ?(misin|musun|mi|dim mi|din mi|oldun mu)?/.test(n) && /(sen|misin|musun|gercekten|oldun|din mi|akillandin|ogreniyor musun)/.test(n) && !/(tarti|saat|telefon|bileklik|ben )/.test(n)) return c(C('Kendi alanımda epey bilgiliyim, her konuda değil. Beslenme, spor, uyku ve kilo sorularını kaynaklı cevaplarım, kayıtlarını okurum ve “öğlen mercimek yedim” dediğinde yazarım. Tamamen telefonunda çalıştığım için her cümleyi anlamam; kaçırırsam başka türlü yaz, birlikte buluruz.', { niyet: 'akilliMi', ciplar: ['Neler yapabilirsin?', 'Bana bir şey öğret', 'Son 7 günüm nasıl?'], adimlar: ['Kendimi olduğum gibi anlattım'] }));
  if (akista) return null;
  if (mod === 'n:sorSor' || /^((sana |sna )?(bir|bi) ?(sey|sy|soru|sorum) ?(sorabilir miyim|sorcam|sorucam|soracagim|soracam|sorayim mi|sormak istiyorum|var|soracaktim)|soru sorabilir miyim|sorum var|bir sorum var|bi sorum var|bir sey soracagim)$/.test(n)) return c(C('Tabii, dinliyorum. Yemek, spor, uyku, kilo ya da uygulama; aklındakini olduğu gibi yaz.', { niyet: 'sorSor', ciplar: ['Neden kilo veremiyorum?', 'Akşama ne yesem?', 'Bugün nasıl gidiyorum?'] }));
  if (/^(baska (bir|bi) ?(sey|soru) (soracagim|sorayim|sorcam|sorucam|soyleyecegim)|konuyu degistirelim|baska konu)$/.test(n)) return c(C('Tabii, sor bakalım.', { niyet: 'sorSor', ciplar: ['Akşama ne yesem?', 'Bana bir şey öğret', 'Bugün nasıl gidiyorum?'] }));
  if (/^(hayirli (isler|gunler|aksamlar|cumalar|sabahlar)|kolay gelsin|iyi calismalar|iyi gunler|bol sans)$/.test(n)) return c(C('Sana da! Bugün sana nasıl yardımcı olayım?', { niyet: 'selam2', ciplar: ['Bugün ne yapayım?', 'Akşama ne yesem?', 'Kaç kalorim kaldı?'] }));
  if (/^(cok )?(uykum var|uykum geldi|uykusuzum|uyumam lazim)( .{0,12})?$/.test(n)) return d('Çok yorgunum');
  if (/^(iyi|guzel|mis gibi|rahat|cok iyi) uyudum$/.test(n)) return c(C('Ne güzel, iyi uyku iştahı da dengeler. Kaçta yatıp kaçta kalktığını yazarsan uykunu da kaydederim.', { niyet: 'uykuIyi', tepki: 'mutlu', ciplar: ['Kahvaltıda ne yesem?', 'Bugün ne yapayım?', 'Uykum yeterli mi'] }));
  if (/^(bana )?(yardim et|yardimci ol|yardim eder misin|yardim lazim)( bana)?$/.test(n)) return d('Neler yapabilirsin?');
  if (/^(ne yapabilirim|ne yapsam|napabilirim|ne yapalim|ne yapmaliyim ki|baska ne yapabilirim|ne yapmam lazim|ne yapmam gerek|ne yapmam gerekiyor)( simdi| peki)?$/.test(n)) return b.niyet === 'durgunluk' || b.niyet === 'kiloTrend' ? c(eksikler(s, bugun, X, 'hata')) : d('Bugün ne yapayım?');
  if (/^(ben )?(nereden|nerden) basla(sam|yayim|maliyim|yacagim|yim)( ki| sence)?$/.test(n)) return d('En etkili ilk adım');
  if (/(kac kalori|ne kadar) (yakmam|yakmaliyim|yaksam|harcamam)/.test(n)) return d('Kaç kalori yakıyorum');
  if (/^(ben )?(askerdeyim|askerim|askere gid[a-z]*|yurtta kaliyorum|yurttayim)( .*)?$/.test(n) && /(ne ye|beslen|diyet|yiye|kilo)/.test(n)) return d('Yemekhanede nasıl beslenirim?');
  // Dört işlem ("2+2 kaç", "350 artı 120")
  { const m = metin.replace(/\s+/g, ' ').match(/^\s*(\d+(?:[.,]\d+)?)\s*(\+|-|x|\*|×|\/|÷|artı|eksi|çarpı|bölü|arti|carpi|bolu)\s*(\d+(?:[.,]\d+)?)\s*(kaç|kac|=|eder|kaç eder|kac eder|kaç yapar|kac yapar)?\s*\??\s*$/i); if (m && (m[4] || /[+x*×÷]/.test(m[2]))) { const f = (x) => parseFloat(x.replace(',', '.')); const a = f(m[1]), z = f(m[3]), o = m[2].toLowerCase(); const r = /\+|art/.test(o) ? a + z : /-|eksi/.test(o) ? a - z : /x|\*|×|çarp|carp/.test(o) ? a * z : z ? a / z : null; if (r != null) return c(C(`${sayi(Math.round(r * 100) / 100)}. Kalori toplarken de sorabilirsin; yediğini yazarsan toplamı ben tutarım.`, { niyet: 'islem', ciplar: ['Kaç kalorim kaldı?', 'Bugün ne yapayım?', 'Akşama ne yesem?'] })); } }
  // Tür belirten yemek isteği ("tavuklu bir şeyler öner")
  if (kel <= 7 && /(bir ?sey|yemek|yemegi|oner|yesem|yiyeyim|pisirsem|pisireyim|yapsam|istiyorum|cekti)/.test(n) && !/(tarif|kac|kalori|faydali|zararli|yedim|nasil|neden|mi |mu |ekle|yaz|sil|tatli)/.test(`${n} `)) { const t = TUR.slice(0, 5).find(([re]) => re.test(n)); if (t && !/(^| )(balik|tavuk|et|sebze)[a-z]* (mi|mu)/.test(n)) return d(t[1]); }
  // Yorgunluk ya da geç saat + yemek isteği: istek önde
  if (/(yorgun|gec cik|gec kaldim|vaktim yok|halim yok|usen|isten (geldim|ciktim)|canim (sikkin|istemiyor))/.test(n) && TARIF_ISTEK.test(n)) return { devret: `${saat < 11 ? 'Kahvaltıya' : saat < 15 ? 'Öğlene' : 'Akşama'} pratik ne yesem?`, on: 'Yorgunken uğraştırmayan bir şey en iyisi. ' };
  // Plan istekleri
  if (kel <= 11 && buyrukMu(n)) {
    if (RUTIN.test(n)) return c(rutinTaslagi(s, bugun, X));
    if (SPOR.test(n) && !/^(bugun|yuruyus|kosu|spor|hareket)( [a-z]+)?$/.test(n)) return d('Haftalık egzersiz planı');
    if (MENU.test(n)) return /(hafta|7 gun)/.test(n) ? d('Bir haftalık menü') : /yarin/.test(n) ? d('Yarın için menü') : /(bugun|gunluk)/.test(n) ? d('Bugünü planla') : /(diyet|beslenme)/.test(n) ? c(rutinTaslagi(s, bugun, X)) : d('Diyet listesi oluştur');
    if (PLAN.test(n)) return /gunluk|bugun/.test(n) ? d('Günümü planla') : c(planSor(/hafta|7 gun/.test(n)));
  }
  if (mod === 'n:rutinIste') return c(rutinTaslagi(s, bugun, X));
  if (mod === 'n:planSor') return c(planSor(/hafta|7 gun/.test(n)));
  if (mod === 'n:sporIste') return d('Haftalık egzersiz planı');
  // Nasıl gidiyorum, neyi eksik yapıyorum
  if (mod === 'n:eksikler' || kel <= 9 && /((neyi|nerede|nerde|nereyi|ne) (yanlis|eksik|hatali|kotu)( yapi?yo[a-z]*)?( ki)?$|hata(m|lar[a-z]*) ne|neyi (duzelt|degistir|gelistir)[a-z]*|eksi(g|k)(im|lerim) ne|ne(yi)? eksik|zayif yan|nerede hata yap|neyi iyi yap|en (buyuk|cok) (hata|eksi|zorlan))/.test(n) && !/(tarif|yemekte|formda|squat|hareketi)/.test(n)) return c(eksikler(s, bugun, X, 'hata'));
  if (mod === 'n:nasilGidiyorum' || kel <= 8 && /(^(sence )?(nasil gidiyo[a-z]*|nasil gittim|nasilim sence|iyi gidiyor muyum|iyi mi gidiyorum|dogru yolda miyim|dogru mu yapiyorum|basarili miyim|yolunda mi)( sence| ben| bu ara(lar)?)?$|(beni|gidisatimi|performansimi|durumumu) (degerlendir|yorumla|analiz et|puanla)|(gidisat|performans)[a-z]* (nasil|ne|yorumla)|genel (durum|olarak nasil)|bu (hafta|aralar?|ara) (nasil(im| gittim| gidiyorum| gidiyo[a-z]*| gecti)?|iyi miydim|kotu muydu(m)?|iyi mi(ydi)?)$|son (7|yedi) gunum nasil|bir haftam nasil)/.test(n) && !/(kilo|tarti|uyku|su |adim|spor|protein)/.test(n)) return c(eksikler(s, bugun, X, 'nasil'));
  if (kel <= 5 && /^(bugun )?(ne durumdayim|durumum ne(dir)?|durumum nasil|bugun nasil(im| gidiyorum| gidiyo[a-z]*)|bugunum nasil|bugun ne durumdayim|nerdeyim|son durum( ne)?)$/.test(n)) return d('Bugünün özeti');
  if (/^(sohbet edelim( mi)?|biraz sohbet edelim|konusalim( mi)?|muhabbet edelim|benimle konus)$/.test(n)) return c(C(sec(X, 'gn-sohbet', ['Olur, seninle konuşmayı severim. Bugün seni en çok ne yordu, en çok ne mutlu etti?', 'Hadi konuşalım. Son günlerde kendin için yaptığın güzel bir şey var mı?']), { niyet: 'sohbetAc', ciplar: ['Bugün yoruldum', 'Güzel bir gündü', 'Fıkra anlat'] }));
  // Asistanın kendisine sorulan beslenme şakası
  if (/^(sen )?(vejetaryen|vegan|diyette|diyet yapiyor|acikmaz|aciktin|tok|ac) ?(misin|mi|musun)?$/.test(n) && /(sen|misin|musun)/.test(n)) return c(C('Ben yemek yemiyorum; ne vejetaryenim ne de acıkırım, pille çalışıyorum. Ama senin tabağın ilgimi çekiyor: et yemiyorsan söyle, önerilerimi ona göre seçeyim.', { niyet: 'benNeYerim', ciplar: ['Et yemiyorum', 'Akşama ne yesem?', 'Vejetaryen beslenme'] }));
  return null;
}
