// Cümledeki sayılarla küçük hesaplar ve besin listesinden değer okuma (docs/tasarim/ASISTAN_EGITIM.md §4).
// "1.65 boy 78 kilo bmi", "bel çevrem 98 erkeğim tehlikeli mi", "70 kiloyum kaç gram protein", "mercimekte ne kadar protein var",
// ardından "pişmişinde mi bu", "pirinçten az mı". Yalnız okur ve hesaplar; hiçbir şey yazmaz.
// Sınırlar: DSÖ BKİ sınıfları ve bel çevresi eşikleri; protein aralığı uygulamanın kendi hesabındakiyle aynı mantıktadır.
import { FOODS } from './foods.js';
import { besinDeger, kayitModu } from './calc.js';
import { sadelestirZ } from './mebraZeka.js';
import { sayi, ondalik } from './ui.js';

const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const D = (metin, ek = {}) => ({ metin, adimlar: ['Yazdığın sayıları aldım', 'Hesabı telefonunda yaptım'], ...ek });

// ---------- Boy, kilo ve bel ----------
function boyKilo(n) {
  const boy = n.match(/(?:^| )(1\.[3-9]\d|1[3-9]\d|2[0-2]\d)(?= |$)/); if (!boy) return null;
  const b = +boy[1] < 3 ? +boy[1] : +boy[1] / 100; const k = [...n.replace(boy[0], ' ').matchAll(/(?:^| )(\d{2,3}(?:\.\d)?) ?(kilo[a-z]*|kg)?(?= |$)/g)].map((m) => ({ v: +m[1], b: !!m[2] })).filter((x) => x.v >= 30 && x.v <= 300);
  const kg = (k.find((x) => x.b) || (k.length === 1 ? k[0] : null))?.v; return kg ? { b, kg } : null;
}
const SINIF = [[18.5, 'zayıf'], [25, 'normal'], [30, 'fazla kilolu'], [35, 'obezite 1. derece'], [40, 'obezite 2. derece'], [999, 'obezite 3. derece']];
export function hesapSorusu(n, s) {
  if (/(cocu|bebe|oglum|kizim|hamile|gebe|yasinda (oglan|kiz))/.test(n)) return null;
  const x = boyKilo(n);
  if (x && /(bmi|bki|vucut kitle|kitle indeks|endeks|sinif|kilom (normal|fazla)|obez|ideal|normal mi|kac kilo olmali|fazlam)/.test(n)) {
    const v = x.kg / (x.b * x.b); const yuv = Math.round(v * 10) / 10; const sinif = SINIF.find(([e]) => yuv < e)[1]; const alt = Math.ceil(18.5 * x.b * x.b), ust = Math.floor(24.9 * x.b * x.b);
    const dusuk = v < 18.5;
    return D(`BKİ’n yaklaşık ${ondalik(yuv)}: ${x.kg.toString().replace('.', ',')} kilo, ${ondalik(Math.round(x.b * 100) / 100)} metre boyun karesine bölünür. DSÖ sınıfında bu “${sinif}”. Bu boy için normal aralık yaklaşık ${alt}–${ust} kilo. BKİ kas ile yağı ayırmaz; bel çevresiyle birlikte bakmak daha doğru olur.${dusuk ? ' Kilo vermeyi düşünme; istemeden zayıfladıysan hekime görün.' : ''}`, { ciplar: ['Bel çevresi neden önemli?', 'Vücut yağım kaç?', ...(dusuk ? ['Sağlıklı nasıl kilo alırım?'] : ['Haftada kaç kilo verilir?'])], w: { tip: 'bilgiKonu', alan: 'Hesap', kaynak: 'DSÖ BKİ sınıflandırması' } });
  }
  const bel = /(^| )(bel|belim|gobe[a-z]*)( |$)/.test(n) && n.match(/(?:^| )(\d{2,3})(?:\.\d)?(?: ?(?:cm|santim))?(?= |$)/);
  if (bel && +bel[1] >= 50 && +bel[1] <= 180 && /(tehlike|risk|normal|fazla|cok mu|kotu|iyi mi|sorun|yuksek|saglik)/.test(n)) {
    const c = +bel[1]; const e = /(erke[gk]|bey|adam)/.test(n) ? 'E' : /(kadin|bayan)/.test(n) ? 'K' : s.profil?.cinsiyet; const [a, b] = e === 'K' ? [80, 88] : [94, 102];
    const d = c >= b ? `ikinci eşiğin (${b} cm) üstünde; bu, şeker hastalığı ve kalp damar hastalığı riskinin belirgin arttığı aralıktır` : c >= a ? `birinci eşiğin (${a} cm) üstünde ama ikincisinin (${b} cm) altında; risk artmaya başlar` : `ilk eşiğin (${a} cm) altında; bu iyi`;
    return D(`${e === 'K' ? 'Kadınlarda' : 'Erkeklerde'} ${c} cm, ${d}. Tek ölçü hastalık demek değildir; tansiyon, kan şekeri ve kolesterole de bakılır. Bel birkaç santim azalınca bile risk düşer: düzenli yürüyüş, şekerli içeceği bırakmak ve yavaş kilo kaybı en çok işe yarayanlardır.`, { ciplar: ['Belimi nasıl ölçerim?', 'Göbek yağı nasıl gider?', 'Hangi kontrolleri yaptırmalıyım?'], w: { tip: 'bilgiKonu', alan: 'Hesap', kaynak: 'DSÖ bel çevresi eşikleri (Avrupa kökenliler için)' } });
  }
  const kg = n.match(/(?:^| )(\d{2,3})(?:\.\d)? ?(kilo[a-z]*|kg)( |$)/);
  if (kg && /protein/.test(n) && /(kac|ne kadar|gram|yeter|almali|lazim)/.test(n) && !/(1 kilo|besin|tavuk|yumurta)/.test(n) && +kg[1] >= 35 && +kg[1] <= 250 && !kayitModu(s.profil || {})) {
    const v = +kg[1]; const buyuk = v > 100;
    return D(`${v} kilo için genel aralık günde ${Math.round(v * 0.8)}–${Math.round(v * 1)} gram protein; kilo verirken ya da kuvvet çalışırken ${Math.round(v * 1.2)}–${Math.round(v * 1.6)} gram hedeflenir.${buyuk ? ' Kilo fazlaysa hesap bugünkü kiloyla değil, hedef kiloyla yapılır; yoksa sayı gereksiz büyür.' : ''} Bunu üç öğüne bölmek işini kolaylaştırır: bir yumurta 6, bir kâse yoğurt 7, 100 gram pişmiş tavuk 30 gram kadar verir. Böbrek hastalığın varsa miktarı hekimin belirler.`, { ciplar: ['Hangi besinde kaç gram protein', 'Proteini öğünlere yaymak', 'Fazla protein zararlı mı'], w: { tip: 'bilgiKonu', alan: 'Hesap', kaynak: 'EFSA protein referans değeri; spor beslenmesi derlemeleri' } });
  }
  return null;
}

// ---------- Besin listesinden değer ----------
const OGE = [['p', /protein[a-z]*/, 'protein', 'g'], ['l', /(^| )(lif|lifi|lifli|posa)( |$)/, 'lif', 'g'], ['c', /(karbonhidrat|karb)[a-z]*/, 'karbonhidrat', 'g'], ['f', /(^| )yag(i|li)?( |$)/, 'yağ', 'g'], ['s', /(sodyum|tuz)[a-z]*/, 'sodyum', 'mg'], ['k', /(kalori|kcal)[a-z]*/, 'kalori', 'kcal']];
const SORAR = /(kac|ne kadar|cok mu|az mi|daha (az|cok)|fazla mi|var mi)/;
const HAL = [[/(pismis|haslanmis|haslama|pilav|pisince|piserse)/, /(haşlan|haşlama|pilav|pişmiş)/i], [/(cig|kuru)( |hali|ken|$)/, /(çiğ|kuru)/i], [/(kizart|tava)/, /(kızart|tava)/i], [/(firin)/, /(fırın)/i], [/(izgara)/, /(ızgara)/i]];
const yalin = (a) => a.replace(/\s*\(.*?\)/g, '').trim();
const ilk = (f) => sadelestirZ(yalin(f.ad)).split(' ');
function adaylar(kelime) { // tek sözcüklü yalın besin: "mercimek" → haşlanmış ve çiğ hâlleri
  const k = kelime.replace(/(lerde|larda|lerin|larin|deki|daki|teki|taki|nin|nun|den|dan|ten|tan|de|da|te|ta|in|un|ler|lar|i|u|e|a)$/, '');
  if (k.length < 3) return [];
  const uy = (w) => w === kelime || w === k || (k.length > 3 && w.startsWith(k) && w.length - k.length <= 2) || (k.endsWith('g') && w === `${k.slice(0, -1)}k`) || (k.endsWith('b') && w === `${k.slice(0, -1)}p`);
  return FOODS.filter((f) => !f.marka && (() => { const w = ilk(f); return w.length <= 2 && uy(w.at(-1)) || (w.length === 1 && uy(w[0])) || (w.length <= 2 && uy(w[0]) && /(pilavi|haslanmis|izgara|ezmesi|ezmesi kuru|lapasi)( |$)/.test(sadelestirZ(f.ad))); })());
}
const PIS = (f) => (/(çiğ|kuru)/i.test(f.ad) ? 1 : 0);
function sec(l, n) { const kok1 = n.split(' ').find((w) => l.some((f) => ilk(f)[0] === w)); for (const [q, re] of HAL) if (q.test(n)) { const x = l.find((f) => re.test(f.ad)); if (x) return x; } return [...l].sort((a, b) => Number(ilk(b)[0] === kok1) - Number(ilk(a)[0] === kok1) || PIS(a) - PIS(b) || Number(/haşlan/i.test(b.ad)) - Number(/haşlan/i.test(a.ad)) || a.ad.length - b.ad.length)[0]; }
const yaz = (v, o) => `${o[0] === 'k' || o[0] === 's' ? sayi(Math.round(v)) : ondalik(Math.round(v * 10) / 10)} ${o[3]}`;
function deger(f, o) { const p = f.por?.[0]; const v = besinDeger(f, p ? p[1] : 100); return { yuz: f[o[0]] || 0, por: p, v: v[o[0]] || 0 }; }
function cevap(f, o, l) {
  const d = deger(f, o); const diger = l?.find((x) => PIS(x) !== PIS(f)); const ek = diger ? ` ${PIS(diger) ? 'Çiğ' : 'Pişmiş'} hâlinin 100 gramında ${yaz(diger[o[0]] || 0, o)} var; pişerken su çektiği için sayı değişir.` : '';
  return D(`${f.ad}: 100 gramında ${yaz(d.yuz, o)} ${o[0] === 'k' ? '' : o[2]}${d.por ? `, ${d.por[0]} (${sayi(d.por[1])} g) içinde ${yaz(d.v, o)}` : ''}.`.replace(' ,', ',').replace(' .', '.') + ek, { adimlar: ['Besin listesine baktım', `${f.ad} değerini okudum`], w: { tip: 'bilgiKonu', alan: 'Besin değeri', kaynak: 'Kiloa besin listesi (TürKomp, USDA)' }, hb: { f: f.id, o: o[0] }, ciplar: o[0] === 'p' ? ['Hangi besinde kaç gram protein', 'Kaç kalori o?'] : ['Bunu ekle', 'Kaç kalorim kaldı?'], baglam: { besin: f.id } });
}
export function besinSorusu(ham, n, s, b) {
  const kelime = n.split(' ').filter((w) => w.length > 2 && !/^(kac|ne|kadar|var|protein|gram|kalori|cok|daha|bir|pismis|haslanmis|cig|icinde|100|yani|peki|olarak|mi|mu)$/.test(w));
  const o0 = OGE.find(([, re]) => re.test(n));
  // Takip: "pişmiş olarak", "pirinçten az mı yani", "protein peki"
  const hb = b?.hb || (b?.besin && typeof b.besin === 'string' ? { f: b.besin, o: 'k' } : b?.besin?.id ? { f: b.besin.id, o: 'k' } : null); const f0 = hb && FOODS.find((f) => f.id === hb.f);
  if (f0 && n.split(' ').length <= 6) {
    const o = o0 || OGE.find((x) => x[0] === hb.o); const l = adaylar(ilk(f0)[0]);
    const kar = n.match(/(?:^| )([a-z]{3,})(ten|dan|den|tan|e gore|a gore) .*(az|cok|fazla|yuksek|dusuk)/) || n.match(/(?:^| )([a-z]{3,})(ten|dan|den|tan) (mi|mu)/);
    if (kar) { const l2 = adaylar(kar[1]); if (l2.length) { const g = l2.filter((x) => PIS(x) === PIS(f0)); const y = g.find((x) => /pilav/i.test(x.ad) === /pilav/i.test(f0.ad)) || sec(g.length ? g : l2, ''); const a = f0[o[0]] || 0, c = y[o[0]] || 0; const fark = Math.abs(a - c) / Math.max(a, c, 1); return D(`${fark < 0.07 ? 'Hemen hemen aynı' : a < c ? 'Evet, daha az'.replace('Evet, ', /az|dusuk/.test(n) ? 'Evet, ' : 'Hayır, ') : 'daha çok'.replace(/^/, /cok|fazla|yuksek/.test(n) ? 'Evet, ' : 'Hayır, ')}: 100 gramda ${f0.ad.toLocaleLowerCase('tr')} ${yaz(a, o)}, ${y.ad.toLocaleLowerCase('tr')} ${yaz(c, o)}${o[0] === 'k' ? '' : ` ${o[2]}`}. Asıl farkı porsiyon ve eklenen yağ yaratır.`, { adimlar: ['İki yiyeceği besin listesinde yan yana koydum'], w: { tip: 'bilgiKonu', alan: 'Besin değeri', kaynak: 'Kiloa besin listesi (TürKomp, USDA)' }, hb, ciplar: ['Kaç kalorim kaldı?', 'Bunu ekle'], baglam: { besin: f0.id } }); } }
    if (HAL.some(([q]) => q.test(n)) && l.length && kelime.every((w) => /^(pis|has|cig|kuru|kiz|fir|izg|tav|pil|bu|hal|ola)/.test(w))) { const x = sec(l, n); if (x) return cevap(x, o, l); }
  }
  // Doğrudan: "mercimekte ne kadar protein var"
  if (!o0 || !SORAR.test(n) || /(gunde|gunluk|almali|kalorim|yakar|yaktim|kaldi|vermeli|lazim|ihtiyac|en cok|hangi|yedim|aldim|yemisim|hedef)/.test(n) || o0[0] === 'k') return null;
  const w = kelime.filter((x) => !o0[1].test(` ${x} `) && !/^(yag|lif|tuz|sodyum|karb)/.test(x)); if (!w.length || w.length > 3) return null;
  for (const x of w) { const l = adaylar(x); if (l.length) return cevap(sec(l, n), o0, l); }
  return null;
}

// "yulaf sağlıklı mı" gibi, bankada konusu olmayan yiyecek: besin listesindeki değerlerle ölçülü bir yorum.
// Eşikler: AB beslenme beyanı tüzüğü (lif 3/6 g, protein enerjinin %20'si) ve İngiltere trafik ışığı etiketi (yağ 17,5 g, sodyum 600 mg / 100 g).
export function besinYorum(n) {
  if (!/(saglikli|zararli|faydali|yararli|iyi|kotu|kilo (yap|aldir)|sismanlat|yenir|yiyebilir|olur) ?(mi|mu|miyim|r mi)?( |$)/.test(n) || !/(^| )(mi|mu|miyim|muyum|midir|mudur)( |$)/.test(n)) return null;
  const w = n.split(' ').filter((x) => x.length > 2 && !/^(saglikli|zararli|faydali|yararli|kilo|yapar|aldirir|sismanlatir|yenir|yiyebilir|miyim|gunde|her|gun|cok|icin|diyette|aksam|sabah|gece|peki|acaba|bana|sence|olur)$/.test(x)); if (!w.length || w.length > 4) return null;
  let l = []; for (const x of w) { l = adaylar(x); if (!l.length) l = FOODS.filter((f) => !f.marka && ilk(f)[0] === x).slice(0, 6); if (l.length) break; } if (!l.length) return null;
  const f = sec(l, n); const p = f.por?.[0]; const v = besinDeger(f, p ? p[1] : 100); const e = f.k || 1; const art = [], dik = [];
  if (f.l >= 6) art.push('lifi yüksek'); else if (f.l >= 3) art.push('lif kaynağı'); if ((f.p * 4) / e >= 0.2) art.push('proteini yüksek'); if (f.k <= 60) art.push('kalorisi düşük');
  if (f.f > 17.5) dik.push('yağı yüksek'); if (f.s > 600) dik.push('tuzu yüksek'); if (f.k >= 400) dik.push('kalorisi yoğun');
  const ad = f.ad.toLocaleLowerCase('tr');
  return D(`Bunu tek yiyecek değil, ne kadar ve ne sıklıkta yediğin belirler. ${f.ad}, ${p ? `${p[0]} (${sayi(p[1])} g)` : '100 g'}: ${kcal(v.k)}, ${ondalik(v.p)} g protein, ${ondalik(v.l || 0)} g lif.${art.length ? ` Artısı: ${art.join(', ')}.` : ''}${dik.length ? ` Dikkat: ${dik.join(', ')}, porsiyonu ölç.` : ''} Yanına ${art.some((x) => /protein/.test(x)) ? 'sebze ya da tam tahıl' : 'yoğurt, yumurta ya da baklagil gibi bir protein'} koyarsan daha uzun tok tutar.`, { adimlar: ['Besin listesine baktım', `${f.ad} değerlerini eşiklerle karşılaştırdım`], w: { tip: 'bilgiKonu', alan: 'Besin değeri', kaynak: 'Kiloa besin listesi (TürKomp, USDA); etiket eşikleri: AB 1924/2006, İngiltere FSA' }, hb: { f: f.id, o: 'k' }, baglam: { besin: f.id }, ciplar: ['Bunu ekle', 'Kaç kalorim kaldı?', 'Bana bir şey öğret'], ad });
}

// "mercimek kaç kalori", "bulgur kaç kalori": tahıl ve baklagilde pişmiş hâl verilir, çiğ hâl de söylenir (en sık karışan yer)
export function kalemKalori(n) {
  const m = n.match(/^(?:peki )?(?:1 tabak |bir tabak )?(bulgur|pirinc|makarna|mercimek|nohut|barbunya|kinoa)( pilavi)? (?:kac (?:kalori|kcal)|kalorisi (?:ne|kac)[a-z ]*)$/); if (!m || m[2]) return null;
  const l = adaylar(m[1]); if (l.length < 2) return null; return cevap(sec(l, ''), OGE.find((o) => o[0] === 'k'), l);
}
