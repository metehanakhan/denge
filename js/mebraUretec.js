// İsteğe göre hazırlayanlar: kısıtlı günlük ve haftalık menü, akşam sofrası, tarif ve atıştırmalık listesi, alışveriş temel
// listesi, spor ve adım programı, küçük hedef, su saatleri. "Et olmasın", "salıyı değiştir", "ikincisi nasıl yapılıyor",
// "yarısı olsun", "hafta sonu çalışıyorum" gibi devam cümleleri son hazırlanan şeyi (bağlamda b.dn) değiştirir.
// Yemekler ve kaloriler telefondaki tarif ve besin listesinden okunur, uydurulmaz. Gün toplamı hiçbir zaman güvenli
// tabanın (calc.js gunHedefi, mebraMenu MENU_TABAN) altına inmez. js/mebraGunluk.js çağırır; emin değilse null döner.
import { sadelestir } from './bedenSohbet.js';
import { gunEkle, gunOku, anahtar } from './store.js';
import { gunHedefi, gunToplam, plan, suHedefi, kayitModu, proteinOnerisiKapali } from './calc.js';
import { sayi, ondalikSabit } from './ui.js';
import { tarifListesi, tarifBilgi, tarifDetayi, tercihOku, KACIN_GRUP, kacinGruplari } from './mebraTarif.js';
import { tarifBul } from './tarifler.js';
import { MENU_TABAN } from './mebraMenu.js';
import { besinKalemleri, sayilariCevir } from './mebraKomut.js';

const kc = (x) => `${sayi(Math.round(x))} kcal`;
const C = (metin, ek = {}) => ({ sonuc: { metin, ...ek } });
const kucuk = (x) => x.charAt(0).toLocaleLowerCase('tr') + x.slice(1);
const buyuk = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
const yalin = (x) => String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const veli = (l) => (l.length < 2 ? l.join('') : l.some((x) => / ve /.test(x)) ? l.join(', ') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);

// ---------- Kısıtlar: ne olmasın, ne olsun, kaç kalori, kaç kişi ----------
const KOK = {
  balik: KACIN_GRUP.balik, et: [...KACIN_GRUP.kirmiziEt, 'iskembe', 'kelle', 'jambon'], tavuk: KACIN_GRUP.tavuk, laktoz: KACIN_GRUP.laktoz, gluten: [...KACIN_GRUP.gluten, 'kofte', 'mucver', 'krep', 'kek', 'kurabiye'], kuruyemis: [...KACIN_GRUP.kuruyemis, 'antep'], baklagil: KACIN_GRUP.baklagil,
  yumurta: ['yumurta', 'menemen', 'omlet', 'cilbir', 'krep', 'mucver', 'mayonez'], mercimek: ['mercimek', 'ezogelin'], nohut: ['nohut', 'humus', 'leblebi'], fasulye: ['fasulye'], mantar: ['mantar'], patlican: ['patlican', 'karniyarik', 'imam', 'musakka', 'hunkar'], ispanak: ['ispanak'], pirasa: ['pirasa'], kabak: ['kabak', 'mucver'],
  brokoli: ['brokoli'], lahana: ['lahana'], bamya: ['bamya'], bezelye: ['bezelye'], karnabahar: ['karnabahar'], domates: ['domates', 'menemen'], sogan: ['sogan'], peynir: ['peynir', '=lor', 'kasar', 'cokelek'], yogurt: ['yogur', 'cacik', 'ayran'], sut: ['=sut', 'sutlac', 'muhallebi'], pilav: ['pilav', 'pirinc'], makarna: ['makarna', 'eriste', 'manti'], ekmek: ['ekmek', 'ekmeg', 'lavas', 'tost'], bulgur: ['bulgur', 'kisir'], corba: ['corba'], salata: ['salata'], patates: ['patates'], muz: ['muz'], yulaf: ['yulaf'],
};
const SOZ = { balik: 'balik|baligi|hamsi|somon|deniz urunu', et: 'kirmizi et|et|eti|kiyma', tavuk: 'tavuk|tavugu', laktoz: 'laktoz|sut urunu|sut urunleri', gluten: 'gluten|glutenli', kuruyemis: 'kuruyemis|kuruyemise|findik|fistik|ceviz|badem|findiga|fistiga|cevize', baklagil: 'baklagil|bakliyat', yumurta: 'yumurta|yumurtaya', mercimek: 'mercimek|mercimegi', nohut: 'nohut', fasulye: 'fasulye|kuru fasulye', mantar: 'mantar', patlican: 'patlican', ispanak: 'ispanak', pirasa: 'pirasa', kabak: 'kabak', brokoli: 'brokoli', lahana: 'lahana', bamya: 'bamya', bezelye: 'bezelye', karnabahar: 'karnabahar', domates: 'domates', sogan: 'sogan', peynir: 'peynir', yogurt: 'yogurt', sut: 'sut|sute', pilav: 'pilav|pirinc', makarna: 'makarna', ekmek: 'ekmek|ekmegi', bulgur: 'bulgur', corba: 'corba', salata: 'salata', patates: 'patates', muz: 'muz', yulaf: 'yulaf' };
const OLMAZ = '(?: (?:de|da|falan|filan|yemegi|urunleri))*(?: (?:olmasin|olmadan|istemiyo[a-z]*|istemem|yemiyo[a-z]*|yemem|yiyemiyo[a-z]*|yiyemem|sevmiyo[a-z]*|sevmem|yok|cikar|koyma|haric|dokunuyo[a-z]*|yasa[k]|alerji[a-z]*|olmaz|bulamiyo[a-z]*|almiyo[a-z]*|yemeyen[a-z]*|icermesin|icermeyen))';
const HARIC_RE = Object.entries(SOZ).map(([k, w]) => [k, new RegExp(`(^| )(?:(?:${w})${OLMAZ}|(?:${w.split('|')[0]})(?:siz|suz)(?: |$))`)]);
const ISTE_RE = Object.entries(SOZ).map(([k, w]) => [k, new RegExp(`(^| )(?:${w})(?:li|lu|lisi|lusu)?(?: |$)`)]);
export function kisitOku(n) {
  const h = new Set(); const v = /(^| )(vejetaryen|vejeteryan|vejeteryen|vejateryen|etyemez)[a-z]*/.test(n), vg = /(^| )vegan[a-z]*/.test(n);
  for (const [k, re] of HARIC_RE) if (re.test(n)) h.add(k);
  if (/(^| )etsiz( |$)/.test(n) || v || vg) { h.add('et'); h.add('tavuk'); h.add('balik'); } else if (h.has('et') && !/(kirmizi et|kiyma)/.test(n)) h.add('tavuk');
  if (vg) { h.add('laktoz'); h.add('yumurta'); }
  if (/(colyak|glutensiz)/.test(n)) h.add('gluten');
  const iste = ISTE_RE.filter(([k, re]) => !h.has(k) && re.test(n)).map(([k]) => k);
  const m = n.match(/(\d{2,4}) ?(?:kcal|kalori[a-z]*)/); const kisi = +(n.match(/(\d+) kisi/)?.[1] || 0) || (/(sevgili|esim|kocam|karim|flort|arkadas)[a-z]* .*(gel|birlikte|ile|icin)|iki kisi/.test(n) ? 2 : 0);
  const adet = +(n.match(/(?:^| )(\d{1,2}) ?(?:tane |adet |farkli |cesit )?(?:tarif|yemek|fikir|secenek|atistirmalik|kahvalti|tatli|corba|salata|oneri|sey|besin|ornek|ara ogun)/)?.[1] || n.match(/(?:^| )(\d{1,2}) (?:tane|adet) ?(?:olsun|say|yaz|ver|oner|$)/)?.[1] || 0);
  return { haric: [...h], iste, ...(m ? { kcal: +m[1], en: !/(en az|ustu|uzeri)/.test(n) } : {}), kisi, adet: Math.min(adet, 12), hafif: /(^| )(hafif|az kalori|dusuk kalori|kalorisi (az|dusuk)|diyet)/.test(n), pratik: /(pratik|hizli|kolay|cabuk|ugras|usen|yorgun|basit|10 dk|15 dk|10 dakika|15 dakika|hemen)/.test(n), ucuz: /(ucuz|uygun fiyat|ekonomik|butce|param yok|para yok|ogrenciyim|ay sonu)/.test(n), tok: /(doyur|tok tut)/.test(n), protein: /protein/.test(n) };
}
const birles = (a, y) => ({ ...a, ...Object.fromEntries(Object.entries(y || {}).filter(([k, v]) => v && !(Array.isArray(v) && !v.length) && k !== 'haric')), haric: [...new Set([...(a?.haric || []), ...(y?.haric || [])])] });
const HARIC_AD = { balik: 'balık', et: 'et', tavuk: 'tavuk', laktoz: 'süt ürünü', gluten: 'gluten', kuruyemis: 'kuruyemiş', baklagil: 'baklagil', yumurta: 'yumurta', mercimek: 'mercimek', nohut: 'nohut', fasulye: 'fasulye', mantar: 'mantar', patlican: 'patlıcan', ispanak: 'ıspanak', pirasa: 'pırasa', sogan: 'soğan', yogurt: 'yoğurt', sut: 'süt', corba: 'çorba' };
export const haricMetni = (l) => { const x = l.filter((k) => !(k === 'tavuk' && l.includes('et') && !l.includes('balik'))); return veli((l.includes('et') && l.includes('balik') && l.includes('tavuk') ? ['et', 'tavuk', 'balık', ...x.filter((k) => !['et', 'tavuk', 'balik'].includes(k)).map((k) => HARIC_AD[k] || k)] : x.map((k) => HARIC_AD[k] || k))); };

// ---------- Yemek havuzu ----------
const UYMAZ = /(iskender|pide|k[ıi]zart|burger|döner|tantuni|kumpir|pizza|kokoreç|sosisli|simit|kelle|işkembe|kavurma|içli köfte|çiğ köfte|erişte|hamsi tava|balık ekmek|köfte ekmek|poğaça|açma|su böreği|mıhlama|pişi|sigara|sucuklu|kıymalı börek|patatesli börek|nugget|kek|kurabiye|fava|sokak|kaşarlı|karışık|kremalı|gözleme \((?:patates|peynirli\)|ıspanaklı\)))/i;
const AGIR_ID = new Set(['y:hunkar-begendi', 'y:karniyarik', 'y:musakka', 'y:manti', 'y:makarna-salcali', 'y:sezar-salata', 'y:firin-tavuk-patates', 'y:omlet-peynirli', 'y:sahanda-yumurta', 'y:krep', 'y:humus', 'y:pirinc-pilavi', 'y:lahmacun', 'y:mucver', 'y:gozleme-peynirli', 'y:gozleme-ispanakli']);
const sozOnbellek = new Map();
const sozler = (k) => { if (!sozOnbellek.has(k)) { const d = tarifDetayi(k); sozOnbellek.set(k, d ? [...new Set([d.ad, ...(d.malzemeler || []).map((m) => m.ad)].flatMap((x) => sadelestir(x).split(' ')).filter(Boolean))] : []); } return sozOnbellek.get(k); };
const tutar = (w, kok) => (kok.startsWith('=') ? w === kok.slice(1) : w.startsWith(kok));
const icinde = (l, g) => (KOK[g] || []).some((kok) => l.some((w) => tutar(w, kok)));
const uyar = (k, haric) => { const l = sozler(k); return !haric.some((g) => icinde(l, g)); };
const adUyar = (ad, haric) => { const l = sadelestir(ad).split(' '); return ![...haric, ...kacinGruplari()].some((g) => icinde(l, g)); }; // kayıtlı ve bu sohbette söylenen kaçınılanlar yan yemekte de geçerli
const PAHALI = /(somon|levrek|karides|dana|kuzu|kusba|biftek|bonfile|avokado|kinoa|badem|ceviz|hunkar|tas kebab|et sote|haslama et|kiyma|cilek)/;
const turBul = (b) => { const l = b.ad_n; const m = b.mal_n; const v = (ks, x) => ks.some((q) => x.some((w) => tutar(w, q))); return v(['corba', 'ezogelin', 'tarhana'], l) ? 'corba' : v(KOK.balik, l) ? 'balik' : v(KOK.tavuk, [...l, ...m]) ? 'tavuk' : v(KOK.baklagil, l) ? 'baklagil' : v([...KOK.et, 'kofte'], [...l, ...m]) ? 'et' : 'sebze'; };
let hepsi = null;
const tumu = () => { hepsi ||= tarifListesi().map((x) => tarifBilgi(x.k)).filter((b) => b && b.kcal && !UYMAZ.test(b.ad.toLocaleLowerCase('tr')) && !AGIR_ID.has(b.k)).map((b) => ({ ...b, tur: turBul(b), a: yalin(b.ad).toLocaleLowerCase('tr'), ucuz: !PAHALI.test(sozler(b.k).join(' ')), ise: !!tarifBul(b.k.slice(2))?.etiket?.includes('ise') })); return hepsi; };
const karistir = (l, r) => l.map((x) => [x, r()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
// ogun: kahvalti | ana | ara | corba | salata
function havuz(ogun, ks = {}, { rast = Math.random, haricK = [] } = {}) {
  const sevme = new Set(tercihOku().sevme); const haricSet = new Set(haricK);
  let l = tumu().filter((b) => !sevme.has(b.k) && uyar(b.k, ks.haric || [])).filter((b) => (ogun === 'kahvalti' ? b.kahvalti : ogun === 'ara' ? b.ara : ogun === 'corba' ? b.tur === 'corba' : ogun === 'salata' ? /(salata(?!l)|cacık|semizotu)/i.test(b.ad) && b.kcal <= 150 : !b.yan && !b.kahvalti && !b.ara && b.tur !== 'corba' && b.kcal >= 190 && b.p >= 7 && !/(pilavı|yulaf|patates salatası|fırın patates|kinoa salatası)$/i.test(yalin(b.ad))));
  const yumusat = (f, en = 3) => { const y = l.filter(f); if (y.length >= en) l = y; };
  if (ks.iste?.length && ogun !== 'corba') yumusat((b) => ks.iste.some((g) => g === 'corba' ? b.tur === 'corba' : icinde(['pilav', 'makarna', 'salata'].includes(g) ? b.ad_n : sozler(b.k), g)), 1);
  if (ks.hafif) yumusat((b) => b.kcal <= 330); if (ks.pratik) yumusat((b) => (b.sure || 99) <= 25); if (ks.ucuz) yumusat((b) => b.ucuz); if (ks.tasinir) yumusat((b) => b.ise); if (ks.protein) yumusat((b) => b.p >= (ogun === 'ara' ? 8 : 20));
  yumusat((b) => !haricSet.has(b.k), 1);
  const g = new Set(); return karistir(l, rast).filter((b) => (g.has(b.a) ? false : g.add(b.a)));
}
// Yanlar: besin listesindeki gerçek değerle
const YANLAR = { ekmek: ['1 dilim tam buğday ekmeği', '1 dilim tam buğday ekmeği'], yogurt: ['1 kase yoğurt', '1 kâse yoğurt'], elma: ['1 elma', '1 elma'], ayran: ['1 bardak ayran', '1 bardak ayran'], ceviz: ['1 avuç ceviz', '1 avuç ceviz'], mandalina: ['2 mandalina', '2 mandalina'], bulgur: ['4 kaşık bulgur pilavı', '4 kaşık bulgur pilavı'], patates: ['1 haşlanmış patates', '1 haşlanmış patates'] };
const yanBellek = new Map();
const yan = (id) => { if (!yanBellek.has(id)) { const k = besinKalemleri(YANLAR[id][0])[0]; yanBellek.set(id, k?.k ? { ad: YANLAR[id][1], kcal: Math.round(k.k) } : null); } return yanBellek.get(id); };
const yanlar = (l, haric) => l.map((id) => yan(id)).filter((x) => x && adUyar(x.ad, haric));

// ---------- Günün menüsü ----------
const T = (p) => p.reduce((t, x) => t + x.kcal, 0);
const parca = (b) => ({ k: b.k, ad: yalin(b.ad), kcal: Math.round(b.kcal) });
const yakin = (l, hedef) => l.slice(0, 7).sort((a, b) => Math.abs(a.kcal - hedef) - Math.abs(b.kcal - hedef))[0];
export function gunMenu({ hedef, ks = {}, ana = 3, ara = 1, rast = Math.random, haricK = [], turler = {} }) {
  const h = Math.max(MENU_TABAN, Math.round(hedef)); const hr = ks.haric || []; const o = { rast, haricK };
  const K = havuz('kahvalti', { ...ks, iste: [] }, o), A = havuz('ana', ks, o), S = havuz('salata', { haric: hr }, o), Z = havuz('corba', { haric: hr }, o), R = havuz('ara', { haric: hr, protein: false }, o);
  const say = (b) => (turler[b.tur] || 0) - (b.tur === 'baklagil' ? 1 : 0) - (b.tur === 'balik' && !turler.balik ? 0.5 : 0) + (b.tur === 'et' ? 0.5 : 0); const sirala = (l) => [...l].sort((x, y) => say(x) - say(y));
  const ogunler = []; const ekle = (ogun, p) => { const l = p.filter(Boolean); if (l.length) ogunler.push({ ogun, p: l }); };
  const k = yakin(K, h * 0.24) || null; const og = yakin(sirala(A), h * 0.24); const ak = yakin(sirala(A.filter((b) => b.a !== og?.a && b.tur !== og?.tur)), h * 0.22) || A.find((b) => b.a !== og?.a);
  const [ek, yg, el, , , md, bl] = ['ekmek', 'yogurt', 'elma', 'ayran', 'ceviz', 'mandalina', 'bulgur'].map((x) => yanlar([x], hr)[0]);
  if (ana >= 3) ekle('Kahvaltı', [k ? parca(k) : null, k && !/(ekmek|tost|yulaf|dürüm|börek|gözleme|klasik)/i.test(k.ad) ? ek : null].filter(Boolean).length ? [k ? parca(k) : null, k && !/(ekmek|tost|yulaf|dürüm|börek|gözleme|klasik)/i.test(k.ad) ? ek : null] : [yg, el]);
  ekle('Öğle', [parca(og), !/salata/i.test(og.ad) && S[0] ? parca(S[0]) : null]);
  if (ara) ekle('Ara öğün', [R[0] ? parca(R[0]) : el || md]);
  ekle('Akşam', [Z[0] ? parca(Z[0]) : null, parca(ak)]);
  const top = () => ogunler.reduce((t, x) => t + T(x.p), 0); const bul = (ad) => ogunler.find((x) => x.ogun === ad);
  const sulu = (b) => !/(pilav|bulgur|makarna|mantı|dolma|sarma|köftesi|dürüm|lahmacun)/i.test(b.ad);
  // Eksik kalan, sofraya yakışan yanlarla tamamlanır
  const dolgu = [['Akşam', yg], ['Öğle', sulu(og) ? bl : null], ['Akşam', sulu(ak) ? ek : null], ['Kahvaltı', ek], ['Öğle', yg], ara > 1 && R[1] ? ['Ara', parca(R[1])] : ['Ara', md || el], ['Akşam', S[1] ? parca(S[1]) : null], ['Öğle', ek], ['Ara', R[2] ? parca(R[2]) : el], ['Akşam', sulu(ak) ? bl : null]];
  if (ara > 1 && R[1]) { ogunler.splice(1, 0, { ogun: 'Kuşluk', p: [parca(R[1])] }); dolgu[5] = ['Ara', el]; }
  for (const [ad, x] of dolgu) { if (!x || top() >= h * 0.95) continue; const g = ad === 'Ara' ? bul('Ara öğün') || bul('Akşam') : bul(ad); if (!g || g.p.some((y) => y.ad === x.ad) || top() + x.kcal > h * 1.06) continue; g.p.push(x); }
  while (top() > h * 1.07) { const g = [...ogunler].sort((a, b) => T(b.p) - T(a.p)).find((x) => x.p.length > 1); if (!g) break; g.p.splice(g.p.indexOf([...g.p].sort((a, b) => a.kcal - b.kcal)[0]), 1); }
  return { ogunler, toplam: top() };
}
// Tek öğünlük sofra: ana yemek, sığarsa çorba ya da salata ve yoğurt
export function ogunSofrasi({ ogun = 'aksam', ust = 650, ks = {}, rast = Math.random, haricK = [] }) {
  const hr = ks.haric || []; const o = { rast, haricK };
  if (ogun === 'kahvalti' || ogun === 'ara') { const l = havuz(ogun, ks, o).filter((b) => b.kcal <= ust); const b = l[0] || havuz(ogun, ks, o).sort((x, y) => x.kcal - y.kcal)[0]; if (!b) return null; const p = [parca(b)]; const e = ogun === 'kahvalti' && !/(ekmek|tost|yulaf|dürüm|börek|gözleme|klasik)/i.test(b.ad) ? yanlar(['ekmek'], hr)[0] : null; if (e && T(p) + e.kcal <= ust) p.push(e); return p; }
  const A = havuz('ana', ks, o); const b = A.filter((x) => x.kcal <= ust * 0.8 && x.kcal >= Math.min(230, ust * 0.5))[0] || [...A].sort((x, y) => x.kcal - y.kcal)[0]; if (!b) return null; const p = [parca(b)];
  for (const x of [havuz('salata', { haric: hr }, o).filter((y) => !/salata/i.test(b.ad) || !/salata/i.test(y.ad))[0], havuz('corba', { haric: hr }, o)[0]].filter(Boolean).map(parca).concat(yanlar(['yogurt', 'ekmek'], hr))) if (T(p) + x.kcal <= ust && p.length < 4) p.push(x);
  return p;
}
const pMetni = (p) => veli(p.map((x) => kucuk(x.ad)));
const satir = (x) => `${x.ogun}: ${pMetni(x.p)} (${kc(T(x.p))})`;
const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const GUN_N = [/pazartesi/, /(^| )sali/, /carsamba/, /persembe/, /(^| )cuma(yi|nin|da|ya|ydi)?( |$)/, /cumartesi/, /(^| )pazar(i|in|da|a)?( |$)/];
const gunBul = (n) => GUN_N.findIndex((re) => re.test(n));
const OGUN_N = [['Kahvaltı', /(kahvalti|sabah)/], ['Öğle', /(ogle|oglen|ogleyin)/], ['Ara öğün', /(ara ogun|ikindi|atistirma)/], ['Akşam', /aksam/]];
const ogunBul = (n) => OGUN_N.find(([, re]) => re.test(n))?.[0] || null;
const OGUN_ID = { 'Kahvaltı': 'kahvalti', 'Öğle': 'ogle', 'Ara öğün': 'ara', 'Akşam': 'aksam' };
const kler = (d) => [...new Set((d.gunler || []).flatMap((g) => g.o.flatMap((x) => x.p.map((y) => y.k)).filter(Boolean)))];

function menuYaz(d, bas, X = {}) {
  const tek = d.gunler.length === 1; const g = d.gunler[0]; const kl = kler(d);
  const govde = tek ? g.o.map(satir).join('\n') : d.gunler.map((x) => `${x.ad}: ${x.o.length === 1 ? `${pMetni(x.o[0].p)} (${kc(T(x.o[0].p))})` : `${x.o.map((y) => (y.p[0] ? `${kucuk(y.ogun)} ${pMetni(y.p.slice(0, 2))}` : '')).filter(Boolean).join('; ')} (${kc(x.o.reduce((t, y) => t + T(y.p), 0))})`}`).join('\n');
  const son = X.son ?? (tek ? 'Sevmediğin öğünü söyle, yalnız onu değiştireyim.' : 'Beğenmediğin günü yaz, örneğin “salıyı değiştir”; kalanı aynı kalır.');
  return C(`${bas}\n${govde}\n${son}`, { niyet: 'danismaMenu', dn: d, menuK: kl, tarif: kl.find((k) => k) || null, ...(tek && !X.sade && kl.length ? { w: { tip: 'tarif', kler: kl.slice(0, 6), ekle: false } } : {}), ciplar: tek ? ['Akşamı değiştir', 'Alışveriş listesi', 'Başka menü yap'] : ['Alışveriş listesi', 'Salıyı değiştir', 'Bir haftalık menü'], adimlar: ['Günlük hedefine baktım', d.ks?.haric?.length ? 'İstemediklerini çıkardım' : 'Öğünlere uygun tarifleri seçtim', 'Kalorileri topladım'] });
}
const ksMetni = (ks) => (ks.haric?.length ? `İçinde ${haricMetni(ks.haric)} yok. ` : '');
function menuKur(s, ks, { gunler, ogunler = null, ara = 1, ana = 3, bas = '', rast = Math.random, haricK = [] }) {
  const a = anahtar(); const hedef = !ogunler && ks.kcal ? ks.kcal : gunHedefi(a, plan(s.profil)); const kul = [...haricK]; const turler = {}; const l = [];
  for (const ad of gunler) {
    let o;
    if (ogunler) o = ogunler.map((og) => ({ ogun: og, p: ogunSofrasi({ ogun: OGUN_ID[og], ust: ks.kcal || Math.round(hedef * (og === 'Kahvaltı' ? 0.28 : og === 'Ara öğün' ? 0.12 : 0.36)), ks: { ...ks, iste: gunler.length > 1 ? [] : ks.iste }, rast, haricK: kul }) })).filter((x) => x.p);
    else o = gunMenu({ hedef, ks, ana, ara, rast, haricK: kul, turler }).ogunler;
    for (const x of o) for (const y of x.p) if (y.k) { kul.push(y.k); const b = tumu().find((z) => z.k === y.k); if (b && (x.ogun === 'Akşam' || x.ogun === 'Öğle')) turler[b.tur] = (turler[b.tur] || 0) + 1; }
    l.push({ ad, o });
  }
  return { tip: 'menu', gunler: l, ks, ogunler, ana, ara, bas };
}

// ---------- Tarif listesi ----------
const tSatir = (b, i) => `${i + 1}. ${yalin(b.ad)}: ${kc(b.kcal)}${b.p ? `, ${sayi(Math.round(b.p))} g protein` : ''}${b.sure ? `, ${b.sure} dk` : ''}`;
function tarifListe(l, bas, ek = {}) {
  return C(`${bas}\n${l.map(tSatir).join('\n')}\n${ek.son || 'Tarifini istediğinin numarasını yaz.'}`, { niyet: 'danismaTarif', w: { tip: 'tarif', kler: l.map((b) => b.k), ekle: false }, tarif: l[0].k, gosterilen: l.map((b) => b.k), dn: { tip: 'tarifler', kler: l.map((b) => b.k), ks: ek.ks || {}, ogun: ek.ogun || 'ana' }, ciplar: [`${yalin(l[0].ad)} tarifi`, 'Başka öner', 'Hangisi daha hafif?'], adimlar: ['Tarif kitabıma baktım', 'İsteğine uymayanları çıkardım'] });
}
// Hazır küçük listeler: değer besin listesinden
const LISTE = {
  protein: ['1 haşlanmış yumurta', '1 kase yoğurt', '1 bardak kefir', '1 avuç leblebi', '1 bardak süt', '1 dilim beyaz peynir', '1 kase cacık', '1 avuç badem', '1 bardak ayran', '1 kase mercimek çorbası', '1 kase süzme yoğurt', '100 gram ton balığı', '100 gram lor'],
  kaynak: ['100 gram ızgara tavuk göğsü', '100 gram ton balığı', '1 porsiyon ızgara köfte', '1 porsiyon kuru fasulye', '1 porsiyon yeşil mercimek yemeği', '2 haşlanmış yumurta', '100 gram lor', '1 kase yoğurt', '1 avuç leblebi', '1 porsiyon nohut yemeği'],
  tatli: ['1 kase çilek', '2 kare bitter çikolata', '1 elma', '2 hurma', '1 muz', '3 kuru kayısı', '2 mandalina', '1 kase yoğurt', '1 top dondurma', '1 portakal', '1 dilim kavun'],
  ara: ['1 elma', '1 kase yoğurt', '1 avuç leblebi', '1 haşlanmış yumurta', '1 muz', '1 bardak kefir', '1 avuç badem', '2 mandalina', '1 dilim beyaz peynir', '1 bardak ayran', '3 kuru kayısı'],
};
const LISTE_NOT = { '1 elma': '1 elma, istersen fırında tarçınla', '1 kase yoğurt': '1 kâse yoğurt, üstüne tarçın', '1 kase cacık': '1 kâse cacık', '1 kase çilek': '1 kâse çilek', '1 kase süzme yoğurt': '1 kâse süzme yoğurt', '1 kase mercimek çorbası': '1 kâse mercimek çorbası' };
function kalemListesi(tur, adet, ks, X, haricAd = []) {
  const l = LISTE[tur].filter((x) => adUyar(x, ks.haric || []) && !haricAd.includes(x)).map((x) => ({ x, k: besinKalemleri(x)[0] })).filter((y) => y.k?.k && (tur !== 'tatli' || y.k.k <= 200) && (tur !== 'protein' || y.k.p >= 2.5)); if (tur === 'protein' || tur === 'kaynak') l.sort((a, b) => b.k.p / b.k.k - a.k.p / a.k.k);
  const s = l.slice(0, adet); if (!s.length) return null;
  const bas = { protein: `Protein ağırlıklı ${s.length} atıştırmalık, kalorisine göre proteini en yüksek olan başta:`, tatli: `Tatlı isteğini az kaloriyle karşılayan ${s.length} seçenek:`, ara: `Ara öğün için ${s.length} seçenek:`, kaynak: 'Sofrada en işe yarayan protein kaynakları, kalorisine göre en zengin olan başta:' }[tur];
  const son = { kaynak: 'Her ana öğüne bunlardan birini koyman günü çoğunlukla tamamlar.', protein: 'Öğleden sonra acıkıyorsan ilk üçünden biri akşama kadar tok tutar.', tatli: 'Yemeğin hemen ardından ve oturarak ye; aç karnına bir taneyle durmak daha zor olur.', ara: 'Protein ve lifi birleştirirsen, örneğin yoğurt ve meyve, daha uzun tok kalırsın.' }[tur];
  return C(`${bas}\n${s.map((y, i) => `${i + 1}. ${buyuk(LISTE_NOT[y.x] || y.x)}: ${kc(y.k.k)}${tur === 'tatli' ? '' : `, ${sayi(Math.round(y.k.p))} g protein`}`).join('\n')}\n${son}`, { niyet: 'danismaListe', dn: { tip: 'kalem', tur, l: s.map((y) => y.x), ks }, ciplar: ['Başka öner', tur === 'tatli' ? 'Tatlı isteğim neden oluyor?' : 'Kaç kalorim kaldı?', 'Akşama ne yesem?'], adimlar: ['Besin listeme baktım', 'Kalori ve proteini karşılaştırdım'] });
}
const AIRFRYER = [['Tavuk göğsü (küp)', '180 derecede 14-16 dakika, yarısında çevir; içinde pembelik kalmasın', 'tavuk'], ['Köfte', '180 derecede 10-12 dakika', 'et gluten'], ['Karnabahar', '1 tatlı kaşığı yağ ve kimyonla 180 derecede 12-15 dakika', 'karnabahar'], ['Elma dilim patates', '1 tatlı kaşığı yağla 190 derecede 18-20 dakika, arada salla', 'patates'], ['Baharatlı nohut', 'kurulanmış haşlanmış nohut, 190 derecede 12-15 dakika', 'nohut baklagil'], ['Somon', '180 derecede 10-12 dakika', 'balik'], ['Kabak ve biber', '180 derecede 10-12 dakika, yoğurtla', 'kabak']];
function airfryer(ks) {
  const l = AIRFRYER.filter(([, , g]) => !g.split(' ').some((x) => (ks.haric || []).includes(x))).slice(0, 4);
  return C(`Airfryer için ${l.length} hızlı seçenek, benim ilk tercihim ${kucuk(l[0][0])}:\n${l.map(([a, m], i) => `${i + 1}. ${a}: ${m}`).join('\n')}\nCihazların ısısı değişir; ilk denemede birkaç dakika erken bak. Yanına salata ve yoğurt koyarsan tam bir öğün olur.`, { niyet: 'danismaListe', dn: { tip: 'duz', l: l.map((x) => x[0]), ks }, ciplar: ['Salata öner', 'Akşama ne yesem?', 'Kaç kalorim kaldı?'], adimlar: ['Airfryer’a uygun yemekleri seçtim'] });
}
const DISARIDAN = [['Izgara tavuk şiş ve salata, lavaşı yarım', '1 porsiyon tavuk şiş', 'tavuk'], ['Izgara köfte ve salata, pilavsız', '1 porsiyon ızgara köfte', 'et gluten'], ['Mercimek çorbası ve çoban salata', '1 kase mercimek çorbası', 'mercimek baklagil'], ['Bol yeşillikli 1 lahmacun ve ayran', '1 lahmacun', 'et gluten'], ['Zeytinyağlı tabağı ve yoğurt', '1 porsiyon zeytinyağlı taze fasulye', 'fasulye']];
function disaridan(ks) {
  const l = DISARIDAN.filter(([, , g]) => !g.split(' ').some((x) => (ks.haric || []).includes(x))).slice(0, 3).map(([a, b]) => [a, besinKalemleri(b)[0]?.k]);
  return C(`Yorgun günde dışarıdan söylemek de planın parçası olabilir. Şu üçünden biri iyi gider:\n${l.map(([a, k], i) => `${i + 1}. ${a}${k ? `: ana yemeği yaklaşık ${kc(k)}` : ''}`).join('\n')}\nSosları ayrı iste, içeceği su ya da ayran yap. Benim seçimim ilki; ne söylediğini yazarsan kaydederim.`, { niyet: 'danismaListe', dn: { tip: 'duz', l: l.map((x) => x[0]), ks }, ciplar: ['Kaç kalorim kaldı?', 'Dürüm mü lahmacun mu?', 'Pratik yemek öner'], adimlar: ['Dışarıdan söylenebilecek hafif seçeneklere baktım'] });
}
const MARKET = [['Sebze ve meyve', ['domates', 'salatalık', 'yeşillik', 'soğan', 'kabak ya da brokoli', 'limon', 'elma ya da mandalina (7 adet)']], ['Protein', ['yumurta (10’lu)', 'tavuk göğsü (yarım kilo)', 'balık ya da ton balığı (2 öğünlük)', 'kırmızı mercimek', 'nohut ya da kuru fasulye']], ['Süt ürünleri', ['yoğurt (1 kilo)', 'beyaz peynir', 'süt ya da kefir']], ['Tahıl ve diğer', ['tam buğday ekmeği', 'bulgur', 'yulaf', 'zeytinyağı', 'ceviz ya da badem (küçük paket)']]];
function market(ks) {
  const l = MARKET.map(([g, x]) => [g, x.filter((y) => adUyar(y, ks.haric || []))]).filter(([, x]) => x.length);
  return C(`Bir kişilik, bir haftalık sağlıklı alışveriş listesi:\n${l.map(([g, x]) => `${g}: ${x.join(', ')}`).join('\n')}\nBunlarla kahvaltı, iki baklagil günü, iki tavuk ya da balık günü çıkar. Eve kaç kişi olduğunuzu yazarsan miktarı, menü istersen günleri ayarlarım.`, { niyet: 'danismaListe', dn: { tip: 'market', ks }, ciplar: ['Haftalık menü yap', 'Uygun fiyatlı protein', 'Akşama ne yesem?'], adimlar: ['Bir haftanın temel öğünlerini düşündüm', 'Market düzenine göre sıraladım'] });
}

// ---------- Spor ve adım programı ----------
const EV = [['sandalyeden kalk otur 10', 'duvarda şınav 8', 'köprü 10', 'dizde plank 10 saniye'], ['squat 12', 'dizde şınav 8', 'köprü 12', 'plank 20 saniye', 'öne adım (lunge) her bacak 8'], ['squat 15', 'şınav 10', 'tek bacak köprü her yan 10', 'plank 40 saniye', 'geriye lunge her bacak 12', 'dağcı 20 saniye']];
const SALON = [['bacak itme makinesi', 'göğüs itme makinesi', 'oturarak çekiş', 'dizde plank 10 saniye'], ['squat', 'göğüs itme', 'kürek çekiş', 'omuz itme', 'plank 20 saniye'], ['squat', 'deadlift', 'bench press', 'barfiks ya da çekiş', 'omuz itme', 'plank 40 saniye']];
const DAGIT = { 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
function gunSec(g, yok = []) { const uy = [0, 1, 2, 3, 4, 5, 6].filter((i) => !yok.includes(i)); const n = Math.min(g, uy.length); const t = DAGIT[n].filter((i) => !yok.includes(i)); for (const i of uy.map((x) => [x, Math.min(...t.map((y) => Math.abs(x - y)), 9)]).sort((a, b) => b[1] - a[1]).map((x) => x[0])) if (t.length < n && !t.includes(i)) t.push(i); return t.sort((a, b) => a - b).slice(0, n); }
function program(s, d, bas) {
  const sv = Math.max(0, Math.min(2, d.sv ?? 0)); const g = gunSec(d.gun, d.yok); const kuvvet = d.tur !== 'yuruyus' ? (d.gun <= 2 ? d.gun : Math.ceil(d.gun / 2)) : 0; const dk = [20, 30, 40][sv]; const l = (d.yer === 'salon' ? SALON : EV)[sv];
  const kgun = g.filter((_, i) => i % 2 === 0).slice(0, kuvvet); if (kgun.length < kuvvet) for (const i of g) if (!kgun.includes(i) && kgun.length < kuvvet) kgun.push(i);
  const tur = sv === 0 ? 2 : 3; const satirlar = g.map((i) => (kgun.includes(i) ? `${GUNLER[i]}: 5 dakika ısınma, sonra ${l.slice(0, sv === 2 ? 6 : 5).join(', ')}; ${tur} tur${d.gun <= 2 ? `, ardından ${dk - 10} dakika tempolu yürüyüş` : ''}` : `${GUNLER[i]}: ${dk} dakika tempolu yürüyüş; konuşabilecek ama şarkı söyleyemeyecek hızda`));
  const sg = s.profil?.saglik || {}; const uy = sg.kalp || sg.tansiyon || sg.insulin ? ' Sağlık bilgilerinde tedavi gören bir durum yazıyor; başlamadan önce hekimine bu programı göster.' : (s.profil?.yas || 0) >= 60 ? ' Başlamadan önce hekimine danış ve hareketleri bir yere tutunarak yap.' : ' Göğüs ağrısı, baş dönmesi ya da eklemde keskin ağrı olursa dur.';
  return C(`${bas || `Haftada ${d.gun} günlük ${sv === 0 ? 'başlangıç ' : ''}${d.tur === 'yuruyus' ? 'yürüyüş ' : ''}programın${d.tur !== 'yuruyus' && d.yer === 'ev' ? ', evde ve aletsiz' : ''}:`}\n${satirlar.join('\n')}\nİlk iki hafta böyle git, rahat gelince ${d.tur === 'yuruyus' ? 'beşer dakika' : 'birer tekrar'} ekle.${uy} Uymayan günü ya da zor gelen hareketi yaz, değiştireyim.`, { niyet: 'danismaProgram', dn: { ...d, tip: 'program', sv }, ciplar: ['Daha kolay olsun', 'Haftada 2 gün olsun', 'Yürüyüş olsun'], adimlar: ['Haftana göre günleri dağıttım', 'Seviyeni başlangıç aldım'] });
}
const adimOrt = (bugun) => { const l = []; for (let i = 1; i <= 7; i++) { const a = gunOku(gunEkle(bugun, -i))?.adim || 0; if (a > 0) l.push(a); } return l.length ? l.reduce((t, x) => t + x, 0) / l.length : 0; };
const yuvarla = (x, k) => Math.round(x / k) * k;
function adimProgrami(s, bugun, bas0, son0) {
  const bas = bas0 || yuvarla(adimOrt(bugun), 100) || 4000; const son = son0 && son0 > bas ? son0 : Math.min(10000, bas + 3000); const hafta = Math.max(2, Math.min(8, Math.ceil((son - bas) / 750))); const l = []; for (let i = 1; i <= hafta; i++) l.push(`${i}. hafta: günde ${sayi(i === hafta ? son : yuvarla(bas + ((son - bas) * i) / hafta, 100))} adım`);
  return C(`${sayi(bas)} adımdan ${sayi(son)} adıma ${hafta} haftada çıkalım:\n${l.join('\n')}\nHer hafta eklenen miktar günde 6-8 dakikalık yürüyüş demek; en kolayı öğle ya da akşam yemeğinden sonra yürümek. Bir hafta zor gelirse ilerleme, aynı sayıda bir hafta daha kal.`, { niyet: 'danismaProgram', dn: { tip: 'adim', bas, son }, ciplar: ['Bugün kaç adım attım', 'Daha yavaş çıkalım', 'Bana hedef koy'], adimlar: [bas0 ? 'Verdiğin sayıları aldım' : 'Son 7 günün adım ortalamasına baktım', 'Artışı haftalara böldüm'] });
}

// ---------- Küçük, ölçülebilir hedef ----------
function hedefler(s, bugun) {
  const pl = plan(s.profil); const l = []; const y = [], su = []; for (let i = 1; i <= 7; i++) { const a = gunEkle(bugun, -i); const t = gunToplam(a); if (t.kayit) y.push(t); if (t.su > 0) su.push(t.su); }
  const o = (x, f) => x.reduce((t, q) => t + f(q), 0) / x.length; const a = adimOrt(bugun);
  if (a) l.push({ id: 'adim', oran: a / 8000, simdi: a, art: 1000, birim: 'adım', yuv: 100, m: (h) => `günde ${sayi(h)} adım`, s: `son 7 günde ortalaman ${sayi(Math.round(a))}`, nasil: (f) => `günde yaklaşık ${Math.max(5, Math.round(f / 100))} dakika daha yürümek; öğle ya da akşam yemeğinden sonraya koy` });
  if (su.length >= 2) { const x = o(su, (q) => q); l.push({ id: 'su', oran: x / suHedefi(s.profil, gunOku(bugun)), simdi: x, art: 500, birim: 'ml', yuv: 50, m: (h) => `günde ${ondalikSabit(h / 1000)} litre su`, s: `ortalaman ${ondalikSabit(x / 1000)} litre`, nasil: (f) => `günde ${Math.max(1, Math.round(f / 250))} bardak fazladan; biri uyanınca, biri öğleden sonra` }); }
  if (y.length >= 2 && pl.protein && !proteinOnerisiKapali(s.profil)) { const x = o(y, (q) => q.p); l.push({ id: 'protein', oran: x / pl.protein, simdi: x, art: 20, birim: 'g', yuv: 5, m: (h) => `günde ${sayi(h)} gram protein`, s: `ortalaman ${sayi(Math.round(x))} gram`, nasil: (f) => `günde ${f > 12 ? 'bir kâse yoğurt ve bir yumurta' : 'bir yumurta ya da bir bardak kefir'} eklemek` }); }
  return l.sort((p, q) => p.oran - q.oran);
}
function hedefKoy(s, bugun, { id, oranCarp = 1, tam = null, on = '' } = {}) {
  const l = hedefler(s, bugun); const h = l.find((x) => x.id === id) || l.find((x) => x.oran < 0.95) || l[0];
  if (!h) return C('Gerçekçi bir hedef koymak için önce nerede olduğunu görmem gerek, ama son günlerin kaydı yok. O yüzden ilk hedefin şu olsun: bu hafta beş gün, yediklerini tek cümleyle bana yaz. Hafta sonunda sayılarına bakıp ikinci hedefi birlikte seçeriz. Bugünden başlayalım mı?', { niyet: 'danismaHedef', dn: { tip: 'hedef', id: 'kayit' }, ciplar: ['Kahvaltıda ne yedim yazayım', 'Bugün ne yapayım?'], adimlar: ['Son 7 günün kayıtlarına baktım'] });
  const he = tam || yuvarla(h.simdi + h.art * oranCarp, h.yuv); const f = he - h.simdi;
  return C(`${on || 'Tek bir hedef seçiyorum, çünkü biri oturmadan ikincisi zor tutar. '}Bu haftanın hedefi: ${h.m(he)}. ${buyuk(h.s)}${f > 0 ? `, yani ${h.nasil(f)}` : '; bunu koruman yeterli'}. Haftada 7 günün 5’inde tutturman sayılır, kusursuz olması gerekmez. Gözüne nasıl göründü: kolay mı, zor mu?`, { niyet: 'danismaHedef', dn: { tip: 'hedef', id: h.id, carp: oranCarp, tam }, ciplar: ['Kolay', 'Zor, yarısı olsun', 'Başka hedef'], adimlar: ['Son 7 günün ortalamalarına baktım', 'En çok gelişecek alanı seçtim', 'Küçük bir artış koydum'] });
}
function suDuzeni(s, bugun, ara = 2) {
  const h = suHedefi(s.profil, gunOku(bugun)); const n = Math.floor(14 / ara) + 1; const her = Math.max(1, Math.round(h / 250 / n)); const saatler = Array.from({ length: n }, (_, i) => 8 + i * ara).filter((x) => x <= 22);
  return C(`${ara} saatte bir düzen kurdum. Hedefin ${ondalikSabit(h / 1000)} litre, yani saatte ${her === 1 ? 'birer' : her === 2 ? 'ikişer' : `${her}’er`} bardak yeter:\n${saatler.map((x) => `${String(x).padStart(2, '0')}.00`).join(', ')}\nYatmadan önceki bardağı küçük tut ki uykun bölünmesin. Bunu telefonun da hatırlatsın mı?`, { niyet: 'danismaSu', evetDevret: ara === 2 ? 'Su hatırlatmasını aç' : `Su hatırlatması ${ara} saatte bir olsun`, dn: { tip: 'su', ara }, ciplar: ['Su hatırlatmasını aç', 'Saatte bir olsun', 'Suyum ne durumda?'], adimlar: ['Su hedefini okudum', 'Uyanık saatlere böldüm'] });
}

// ---------- İstek ----------
const ISTE = /(^| )(yap|hazirla|cikar|yaz|ver|oner|olustur|ayarla|kur|planla|sirala|listele|lazim|isti|soyle|sole|olsun|bul|dusun|koy|isterim|fikir|fikr|ne ye|ne yi|ne pis|ne al|ne sey|say( |$)|neler|bana |bi sey|bisey|bisi|acil)/;
const KAYIT = /(^| )(yedim|ictim|yedik|ictik|yurudum|kostum|kaydet|sildim|sil|ekle|ekledim|yazdim)( |$)/;
const EXACT_ESKI = /^(bir haftalik menu|haftalik menu(m)?|yarin icin menu|bugunu planla|gunumu planla|diyet listesi olustur|planimi olustur|haftalik egzersiz plani|alisveris listesi|alisveris listesini ac|baska menu)$/;
export function uretec(metin, n0, s, b, { bugun = anahtar(), saat = 12, rast = Math.random } = {}) {
  const n = sayilariCevir(n0); if (EXACT_ESKI.test(n0) || kayitModu(s.profil) || (b.yemeSay || 0) > 0) return null;
  const ks = kisitOku(n); const ist = ISTE.test(n); const kel = n.split(' ').length; const kayit = KAYIT.test(n); if (kel > 26) return null;
  if (ks.kcal && ks.kcal < 1200 && /(gunluk|gunde|haftalik|liste|diyet)/.test(n) && !/(ogun|aksam|ogle|kahvalti|ara )/.test(n)) return null; // güvenlik kapısı ilgilenir
  if (/(mide|bobrek|diyabet|seker hast|tansiyon|kolesterol|gut |reflu|hamile|gebe|emzir|bebe|cocu[gk](?!lar ?(da|de|icin de)? ?(da )?(yesin|yiyecek|sevsin))|oglum|kizim|kedi|kopek|insulin|kemoterapi|ameliyat)/.test(n)) return null;
  const menuSoz = /(^| )(menu[a-z]*|yemek (listesi|plani|programi)|beslenme (plani|listesi|programi)|diyet (listesi|plani|programi|yaz|hazirla|ver)|yemekleri[a-z]* (sirala|planla|ayarla|yaz|cikar)|ogun (plani|ayarla|duzeni)|\d ogun)/.test(n) || /kahvalti ogle aksam/.test(n) && ist || /(gunluk|gun boyu|butun gun) (ne yiyeyim|ne yesem|yemek)/.test(n);
  const eski = /(menum|hazir mi|kayitli|goster|ac( |$)|sil|nerede|nasil (yapilir|kurulur)|var mi)/.test(n);
  // Airfryer, ofise götürmelik, market, dışarıdan
  if (!kayit && /(airfry|air fry|hava fritoz|fritoz)/.test(n) && /(yap|pis|oner|soyle|tarif|ne |fikir|yemek)/.test(n) && !/(zararli|saglikli mi|kanser|almali|kac derece)/.test(n)) return airfryer(ks);
  if (!kayit && /(ofise|ise|okula|yola|yolluk|piknige|sefer tas|goturmelik|gotur|yanima|tasima|tasinabilir)/.test(n) && /(gotur|tasi|hazirla|yanima|yolluk|sefer)/.test(n) && /(yemek|ogle|oner|soyle|sole|ne |fikir|tarif)/.test(n)) { const l = havuz('ana', { ...ks, tasinir: true }, { rast, haricK: b.gosterilen || [] }).slice(0, 3); if (l.length) return tarifListe(l, 'Kapta rahat taşınan, soğuk da yenebilen üç öğle yemeği:', { ks: { ...ks, tasinir: true }, son: 'Akşamdan yapıp buzdolabına koy, sabah kapalı kapla çıkar; ofiste buzdolabı varsa oraya kaldır. Hangisinin tarifini açayım?' }); }
  if (!kayit && /(marketteyim|marketten|markette|markete (gid|geld))/.test(n) && /(ne al|ne alsam|liste|soyle|lazim)/.test(n) && !/(etiket|marka)/.test(n)) { const t = havuz('ana', { ...ks, pratik: true }, { rast })[0]; if (t) { const d = tarifDetayi(t.k); const l = d.malzemeler.map((m) => kucuk(m.ad)).filter((x) => !/(tuz|karabiber|^su$|zeytinyağı|pul biber|nane|kekik|kimyon)/i.test(x)); return C(`${yalin(t.ad)} yap; ${t.sure} dakikada hazır ve ${kc(t.kcal)}. Sepete şunları at: ${veli(l.slice(0, 8))}. Yanına yoğurt ve salatalık malzeme de al. Evdeysen tarifini açayım mı?`, { niyet: 'danismaListe', evetDevret: `${yalin(t.ad)} tarifi`, dn: { tip: 'tarifler', kler: [t.k], ks, ogun: 'ana' }, tarif: t.k, gosterilen: [t.k], ciplar: [`${yalin(t.ad)} tarifi`, 'Başka öner', 'Haftalık alışveriş listesi'], adimlar: ['Hızlı yapılan bir akşam yemeği seçtim', 'Malzemelerini çıkardım'] }); } }
  if (!kayit && /(alisver[a-z]*|market|pazar) ?(icin )?(notu|listesi|liste|list)|(alisver|market)[a-z]* .*(ne al|liste|neler)/.test(n) && ist && !/(ekle|sil|goster|notlarim|aldim)/.test(n) && !b.menuK) return market(ks);
  if (!kayit && /(disaridan|disardan|yemeksepeti|getir|trendyol|paket servis|eve siparis|siparis)/.test(n) && /(ne |soyle|sipari|oner)/.test(n) && !/(app|uygulama|kampanya)/.test(n)) return disaridan(ks);
  // Menü
  if (menuSoz && (ist || kel <= 6) && !eski && !kayit) {
    const m = n.match(/(\d) ?ogun/); const r = n.match(/(\d) ara/); const ana = m ? Math.max(2, Math.min(3, +m[1])) : 3; const ara = r ? Math.min(2, +r[1]) : /ara ogunsuz/.test(n) ? 0 : 1; const og = ogunBul(n);
    const hic = /hafta ?ici/.test(n) ? GUNLER.slice(0, 5) : /hafta ?sonu/.test(n) ? GUNLER.slice(5) : /(hafta|7 gun)/.test(n) ? GUNLER : null; const gs = +(n.match(/(\d) gun(luk)?/)?.[1] || 0); const gun = hic || (gs > 1 ? Array.from({ length: Math.min(7, gs) }, (_, i) => `${i + 1}. gün`) : [/bugun/.test(n) ? 'Bugün' : /yarin/.test(n) ? 'Yarın' : 'Gün']);
    const tekOgun = og && !m && !/kahvalti ogle aksam/.test(n) && (/yemekleri/.test(n) || /(yemegi|ogun|menu)/.test(n)) ? [og] : null;
    let tabanSoz = ''; const kc0 = ks.kcal; if (kc0 && !tekOgun) { const taban = Math.max(MENU_TABAN, s.profil?.cinsiyet === 'e' ? 1500 : 1200); if (kc0 < taban) { ks.kcal = taban; tabanSoz = ` ${kc(kc0)} senin için alt sınırın altında kaldığından ${kc(taban)} ile kurdum.`; } }
    const d = menuKur(kc0 && !tekOgun ? s : s, ks, { gunler: gun, ogunler: tekOgun, ana, ara, rast, haricK: (b.gosterilen || []).slice(-12) }); if (!d.gunler.some((x) => x.o.length)) return null;
    const top = d.gunler[0].o.reduce((t, x) => t + T(x.p), 0);
    if (tekOgun && gun.length === 1) return menuYaz(d, `${og === 'Akşam' ? 'Akşam' : og} için ${ks.kcal ? `${kc(ks.kcal)} sınırının altında ` : ''}bir sofra, toplam ${kc(top)}${ks.kisi > 1 ? `, kişi başı; malzemeyi ${ks.kisi} ile çarp` : ''}. ${ksMetni(ks)}`.trim());
    if (gun.length === 1) return menuYaz(d, `${gun[0] === 'Gün' ? 'Bir günlük menün' : `${gun[0]} için menün`}, toplam yaklaşık ${kc(top)}.${tabanSoz} ${ksMetni(ks)}`.trim());
    return menuYaz(d, `${hic === GUNLER ? 'Haftalık' : /ici/.test(n) ? 'Hafta içi' : `${gun.length} günlük`} ${tekOgun ? `${kucuk(og)} yemeği listen` : `menün, günlük hedefin olan ${kc(gunHedefi(bugun, plan(s.profil)))} çevresinde`}. ${ksMetni(ks)}`.trim());
  }
  if (kayit) return null;
  // "Mercimek var soğan var, ne yapayım"
  if (/( var | var$).*(ne yap|ne pis|ne cik|tarif|yemek)/.test(`${n} `) && (n.match(/ var( |$)/g) || []).length >= 1 && !/(vakt|zaman|misafir|toplanti|dugun|spor|agri|sorun|alerji|hastalig|tansiyon|kilo|sinav|ne var)/.test(n) && besinKalemleri(metin).length) return { devret: `Elimde ${metin.replace(/[?!.]/g, '').replace(/\s+var(?=\s|$)/gi, ',').replace(/(ne\s+(yap|piş|pis|çık|cik).*)$/i, '')} var ne yapabilirim` };
  if (/protein[a-z]* (kaynak|iceren|olan|bakimindan|zengin)[a-z ]*(ne|neler|listele|liste|hangi|say|$)|(ne|neler)(de|lerde)? protein (var|bulun)/.test(n) && !/(bitkisel|vegan|kac gram)/.test(n)) return kalemListesi('kaynak', 8, ks);
  // Küçük listeler
  const cok = ks.adet >= 2 || /(liste|listele|sirala|fikir|fikr|secenek|oneri|bir ?seyler|bisiler|biseyler|bisey|birsey|neler)/.test(n);
  if (cok && ist && /(tatli|seker)/.test(n) && !/(tarif|zararli|hastas)/.test(n)) return kalemListesi('tatli', ks.adet || 6, ks);
  if (cok && ist && /(atistirma|ara ogun|cerez)/.test(n)) return kalemListesi(ks.protein ? 'protein' : 'ara', ks.adet || 5, ks);
  if (cok && ist && ks.protein && ks.adet >= 2 && !/tarif|yemek/.test(n)) return kalemListesi('protein', ks.adet, ks);
  if (/(^| )kahvalti/.test(n) && ist && (cok || ks.haric.length) && !/(yapmasam|atla|sart)/.test(n)) { const l = havuz('kahvalti', ks, { rast, haricK: b.gosterilen || [] }).slice(0, ks.adet || 3); if (l.length) return tarifListe(l, `${ks.haric.length ? `İçinde ${haricMetni(ks.haric)} olmayan ` : ''}${l.length} kahvaltı fikri:`, { ks, ogun: 'kahvalti' }); }
  // Tarif listesi: sayı ya da kısıt varsa
  if (ist && /(tarif|yemek|yemegi|aksam|ogle|ne yesem|ne yap|ne pis|corba|salata|sey|seyler|bisey)/.test(n) && (ks.adet >= 2 || ks.haric.length || ks.ucuz || ks.kisi > 1 || ks.kcal && !/(kac|yak)/.test(n)) && !/(kac kalori|tarifi nasil|sigara|egzersiz|spor|hareket|hedef|yuruy|uyku)/.test(n)) {
    if (ks.kisi > 1 && /(aksam|yemek|yemegi|sofra)/.test(n)) { const p = ogunSofrasi({ ust: ks.hafif ? 550 : 700, ks, rast }); if (p) { const d = { tip: 'menu', gunler: [{ ad: 'Akşam', o: [{ ogun: 'Akşam', p }] }], ks, ogunler: ['Akşam'] }; const kl = kler(d); return C(`${ks.kisi} kişilik ${ks.hafif ? 'hafif ' : ''}bir akşam sofrası: ${pMetni(p)}. Kişi başı yaklaşık ${kc(T(p))}. Ana yemeği misafir gelmeden pişir, salatayı son anda sosla; sen de sofrada kalırsın. Tarifini açayım mı?`, { niyet: 'danismaMenu', dn: d, evetDevret: `${p[0].ad} tarifi`, menuK: kl, w: { tip: 'tarif', kler: kl, ekle: false }, tarif: kl[0], ciplar: [`${p[0].ad} tarifi`, 'Akşamı değiştir', 'Alışveriş listesi'], adimlar: ['Misafire uygun, hafif bir sofra seçtim'] }); } }
    const ogun = /kahvalti/.test(n) ? 'kahvalti' : /corba/.test(n) && !ks.haric.includes('corba') ? 'corba' : 'ana'; const adet = Math.max(2, ks.adet || 3); let l = havuz(ogun, ks, { rast, haricK: b.gosterilen || [] }); if (ks.kcal) l = l.filter((x) => x.kcal <= ks.kcal); l = l.slice(0, Math.min(adet, 6)); if (!l.length) return null;
    const ne = `${ks.haric.length ? `içinde ${haricMetni(ks.haric)} olmayan ` : ''}${ks.ucuz ? 'ucuz ve doyurucu ' : ''}${ks.pratik ? 'pratik ' : ''}${ks.hafif ? 'hafif ' : ''}${ks.iste.includes('tavuk') ? 'tavuklu ' : ks.iste.includes('balik') ? 'balıklı ' : ''}`;
    return tarifListe(l, `${buyuk(`${ne}${l.length} ${ogun === 'corba' ? 'çorba' : ogun === 'kahvalti' ? 'kahvaltı' : 'yemek'}`)}${ks.kcal ? `, hepsi ${kc(ks.kcal)} altında` : ''}:`, { ks, ogun, son: ks.ucuz ? 'Bakliyatı kuru alıp bir kerede çok haşlarsan porsiyonu daha da ucuzlar. Hangisinin tarifini açayım?' : 'Hangisinin tarifini açayım?' });
  }
  // Spor ve adım programı
  const pr = /(program|plan|rutin|duzen|liste|ver|yap|hazirla|oner|cikar|kur|ayarla|istiyo|lazim)/.test(n);
  { const m = [...n.matchAll(/(\d{1,2}(?:\.\d)?) ?bin[a-z]*|(\d{4,5})(?= ?(?:adim|den|dan|e |a |$))/g)].map((x) => (x[1] ? +x[1] * 1000 : +x[2])).filter((x) => x >= 1000 && x <= 20000); if (/adim/.test(n) && pr && (m.length >= 2 || /(program|plan|artir|cikar|yukselt)/.test(n)) && !/(kac adim (attim|attin)|hedefimi (degis|ayar)|yaz$|ekle)/.test(n) && (m.length >= 2 || /(program|plan)/.test(n))) return adimProgrami(s, bugun, m.length >= 2 ? Math.min(...m) : null, m.length ? Math.max(...m) : null); }
  if (pr && /(spor|egzersiz|antrenman|idman|fitness|yuruyus|kosu|hareket) ?(program|plan|rutin|duzen|listesi|yap|ver|hazirla|cikar)|(program|plan)[a-z]* .*(spor|egzersiz|antrenman|yuruyus)|(\d) gun .*(spor|egzersiz|antrenman|yuruyus|kosu)|\d gun .*(evde|aletsiz|alet yok).*program|program.*(aletsiz|alet yok)/.test(n) && !/(ne yemeli|once|sonra|kac kalori|kaldir|sil|bugun(ku)? |yapmadan|yapmasam|yapamiyo|yaptim|sart|istemiyo|vaktim|zamanim)/.test(n)) return program(s, programOku(n, { gun: +(n.match(/(\d) ?gun/)?.[1] || 3), yer: 'ev', sv: 0, tur: /(yuruyus|yuruy)/.test(n) && !/(spor|egzersiz|antrenman)/.test(n) ? 'yuruyus' : 'karma', yok: [] }));
  // Hedef
  if (/(^| )(bana |kendime )?(bir |bi |yeni |kucuk |gercekci |haftalik |bu haftaya )*(hedef)[a-z]* (koy|belirle|ver|sec|oner|bul|olustur|yaz|lazim|koyalim|belirleyelim|koyar misin|koysana)/.test(n) && !/(kilo|kalori|su |adim) ?hedef|hedefimi|hedef kilo|\d/.test(n)) return hedefKoy(s, bugun);
  if (/(^| )(su|suyu)( |$)/.test(n) && /(saat|duzen|program|plan|hatirlat|unut)/.test(n) && /(kur|yap|ver|olustur|hazirla|ayarla|program|duzen|saat saat)/.test(n) && !/(hatirlatma[a-z]* (ac|kapat|kur)|hatirlatmasin|aralikli)/.test(n)) { const m = n.match(/(\d) saat/); return suDuzeni(s, bugun, m ? Math.max(1, Math.min(4, +m[1])) : 2); }
  return null;
}
function programOku(n, d) {
  const y = { ...d, yok: [...(d.yok || [])] }; const g = n.match(/(\d) ?gun/); if (g && +g[1] >= 1 && +g[1] <= 7) y.gun = +g[1];
  if (/(salon|gym|spor salonu)/.test(n)) y.yer = 'salon'; if (/(^| )ev(de|imde)?( |$)/.test(n)) y.yer = 'ev';
  if (/(yuruyus|yuruy)/.test(n) && !/(istemiyo|olmasin|sevmiyo|kuvvet|agirlik)/.test(n) && n.split(' ').length <= 4) y.tur = 'yuruyus'; if (/(kuvvet|agirlik|kas)/.test(n)) y.tur = 'karma';
  if (/hafta ?sonu(m)? (calis|bos degil|olmaz|yok|olmasin|musait degil|yapamam)/.test(n)) y.yok = [...new Set([...y.yok, 5, 6])]; if (/hafta ?ici(m)? (calis|olmaz|yok|bos degil|vakt)/.test(n)) y.yok = [0, 1, 2, 3, 4];
  const gi = gunBul(n); if (gi >= 0 && /(olmaz|calis|yok|musait|yapamam|olmasin|dolu|bos degil)/.test(n)) y.yok = [...new Set([...y.yok, gi])];
  if (/(daha zor|zorlastir|cok kolay|kolay geldi|ileri|agir olsun|onu biliyo|bunlari yapiyo|yetmez|az geldi)/.test(n)) y.sv = (y.sv || 0) + 1; if (/(daha kolay|kolaylastir|zor geldi|cok zor|zor bu|yapamam|yapamiyorum|agir geldi|zorlaniyo|hafiflet|basit olsun)/.test(n)) y.sv = (y.sv || 0) - 1;
  return y;
}

// ---------- Devam: son hazırlanan şeyi değiştir ----------
const SIRA = [[/^(1|ilk|ilki|ilkini|birinci|birincisi|birinciyi|1 ?\.?|bir)( |$)/, 0], [/(^| )(2|ikinci|ikincisi|ikinciyi|ikincisini|ikincinin|iki)( |$)/, 1], [/(^| )(3|ucuncu|ucuncusu|ucuncuyu|ucuncunun)( |$)/, 2], [/(^| )(4|dorduncu|dorduncusu)( |$)/, 3], [/(^| )(son|sonuncu|sonuncusu)( |$)/, -1], [/(^| )(ilk|ilki|ilkini|ilkinin|birinci|birincisi)( |$)/, 0]];
const siraBul = (n) => { const x = SIRA.find(([re]) => re.test(n)); return x ? x[1] : null; };
const BASKA = /(^| )(baska|farkli|degistir|yenile|begenmedim|bunlar olmadi|bu olmadi|bu da olmadi|olmadi bu|bunu sevmedim|tekrar oner|yine oner|yeniden oner|bir daha oner|yeni oner|alternatif)[a-z]*( |$)/;
const NASIL = /(nasi[l]? yap|tarif|yapilis|nasil pis|nasil oluyo|nasi yap)/;
export function uretecTakip(metin, n0, s, b, { bugun = anahtar(), rast = Math.random } = {}) {
  const d = b.dn; if (!d?.tip || d.tip === 'konu') return null; const n = sayilariCevir(n0).replace(/^(peki |ya |tamam |hayir |yok |ama |e |ee |o zaman |hmm |bide |bi de |bir de |boyle )+/, ''); const kel = n.split(' ').length; if (kel > 10 || KAYIT.test(n) && !/(ekle|yaz)/.test(n)) return null;
  const ks = kisitOku(n); const yeniKs = birles(d.ks || {}, ks); const yemekli = ['menu', 'tarifler', 'kalem', 'duz', 'market', 'malzeme'].includes(d.tip);
  // Kısıt eklendi: et olmasın, yumurta yok, daha hafif olsun, daha pratik
  if (d.tip === 'menu') {
    const g = gunBul(n) >= 0 ? gunBul(n) : GUNLER.indexOf(b.dnSon), og = ogunBul(n); const degis = BASKA.test(n) || /(olsun|koy|istiyorum|yap|ver)( |$)/.test(n) && ks.iste.length || ks.haric.length || /(daha (hafif|az|pratik|ucuz|kolay)|sevmedim|sevmem|istemem|istemiyorum|olmasin|agir)/.test(n);
    if (/(kac kalori|toplam|kalorisi)/.test(n)) return C(d.gunler.length === 1 ? `Toplam ${kc(d.gunler[0].o.reduce((t, x) => t + T(x.p), 0))}: ${d.gunler[0].o.map((x) => `${kucuk(x.ogun)} ${kc(T(x.p))}`).join(', ')}.` : `Günlere göre: ${d.gunler.map((x) => `${kucuk(x.ad)} ${kc(x.o.reduce((t, y) => t + T(y.p), 0))}`).join(', ')}.`, { niyet: 'danismaMenu', dn: d, menuK: kler(d), ciplar: ['Alışveriş listesi', 'Akşamı değiştir', 'Kaç kalorim kaldı?'] });
    if (NASIL.test(n)) { const i = siraBul(n); const l = (g >= 0 ? d.gunler[g] || d.gunler[0] : d.gunler[0]).o; const x = og ? l.find((y) => y.ogun === og) : i != null ? l.at(i) : l.find((y) => y.ogun === 'Akşam') || l[0]; const p = x?.p.filter((y) => y.k).sort((a, c) => c.kcal - a.kcal)[0]; if (p) return { devret: `${p.ad} tarifi`, dn: d }; }
    if (degis) {
      const yeni = structuredClone(d); yeni.ks = ks.haric.length || ks.hafif || ks.pratik || ks.ucuz ? { ...yeniKs, iste: [] } : { ...(d.ks || {}), iste: [] };
      const kul = kler(d); const pl = plan(s.profil); const hedef = gunHedefi(bugun, pl); let ne = '';
      const kur = (gi, og2, iste) => { const t = yeni.gunler[gi].o.find((x) => x.ogun === og2); if (!t) return; const eskiK = T(t.p); t.p = ogunSofrasi({ ogun: OGUN_ID[og2] || 'aksam', ust: Math.max(eskiK * 1.05, og2 === 'Ara öğün' ? 200 : 420), ks: { ...yeni.ks, iste: iste || [] }, rast, haricK: kul }) || t.p; };
      if (g >= 0 && yeni.gunler.length > 1) { const gi = yeni.gunler.findIndex((x) => x.ad === GUNLER[g]); if (gi < 0) return C(`Bu listede ${kucuk(GUNLER[g])} yok; ${yeni.gunler.length} gün var. Yedi günlük yapayım mı?`, { niyet: 'danismaMenu', dn: d, evetDevret: 'haftalık yemek listesi yap', ciplar: ['Haftalık menü yap'] }); if (og) kur(gi, og, ks.iste); else if (yeni.gunler[gi].o.length === 1) kur(gi, yeni.gunler[gi].o[0].ogun, ks.iste); else if (ks.iste.length) kur(gi, 'Akşam', ks.iste); else yeni.gunler[gi].o = gunMenu({ hedef, ks: yeni.ks, ana: d.ana, ara: d.ara, rast, haricK: kul }).ogunler; ne = GUNLER[g]; }
      else if (og && yeni.gunler.length === 1) { kur(0, og, ks.iste); ne = og; }
      else if (ks.haric.length) { let say = 0; yeni.gunler.forEach((x, gi) => x.o.forEach((y) => { if (y.p.some((z) => (z.k ? !uyar(z.k, yeni.ks.haric) : !adUyar(z.ad, yeni.ks.haric)))) { say++; const ana = y.p.some((z) => z.k && !uyar(z.k, yeni.ks.haric) && z.kcal > 180); if (ana) kur(gi, y.ogun); else y.p = y.p.filter((z) => (z.k ? uyar(z.k, yeni.ks.haric) : adUyar(z.ad, yeni.ks.haric))); if (!y.p.length) kur(gi, y.ogun); } })); if (b.dnSon && !GUNLER.includes(b.dnSon) && yeni.gunler.length === 1) { kur(0, b.dnSon); } ne = say || b.dnSon ? 'haric' : 'zaten'; }
      else if (ks.iste.length && yeni.gunler.length === 1) { kur(0, b.dnSon || 'Akşam', ks.iste); ne = b.dnSon || 'Akşam'; }
      else return menuYaz(menuKur(s, yeni.ks, { gunler: d.gunler.map((x) => x.ad), ogunler: d.ogunler, ana: d.ana, ara: d.ara, rast, haricK: kul }), `Yeniden kurdum${ks.hafif ? ', daha hafif tuttum' : ''}.`);
      const bas = ne === 'haric' ? `${buyuk(haricMetni(ks.haric))} olmadan yeniden kurdum.` : ne === 'zaten' ? `Bu listede zaten ${haricMetni(ks.haric)} yok; aklımda tutuyorum.` : `${ne} öğününü değiştirdim, kalanı aynı.`.replace(/^(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar) öğününü/, '$1 gününü');
      const r = menuYaz(yeni, bas); r.sonuc.dnSon = GUNLER.includes(ne) ? ne : og || null; return r;
    }
    if (/^(alisveris listesi( cikar| yap)?|listesini cikar|malzemeler(i)?( ne)?|ne almam lazim)$/.test(n)) return { devret: 'Alışveriş listesi', dn: d };
    if (/^(tamam|guzel|super|oldu|bu guzel|begendim|tamamdir|harika|iyi)$/.test(n)) return C('Güzel, bu menü kalsın. Yediğin öğünü “öğlen şunu yedim” diye yazarsan kaydederim. Malzemelerin listesini de çıkarayım mı?', { niyet: 'danismaMenu', dn: d, menuK: kler(d), evetDevret: 'Alışveriş listesi', ciplar: ['Alışveriş listesi', 'Bugün ne yapayım?'] });
  }
  if (d.tip === 'tarifler') {
    const l = d.kler.map(tarifBilgi).filter(Boolean); const i = siraBul(n); if (!l.length) return null;
    if (NASIL.test(n) && (i != null || kel <= 4 && !/(corba|salata|sos)/.test(n.replace(NASIL, '')))) { const x = i == null && d.sec ? tarifBilgi(d.sec) : l.at(i ?? 0); if (x && (i != null || /^(nasi[l]? yap|tarif|bunun|bunu|onun|onu|nasil)/.test(n))) return { devret: `${yalin(x.ad)} tarifi`, dn: d }; }
    if (i != null && kel <= 4 && !/(kac|dakika|kisi|kilo|gun|saat|dilim|tane|porsiyon|bardak)/.test(n)) return { devret: `${yalin((l.at(i) || l[0]).ad)} tarifi`, dn: d };
    if (/(hangisi|hangisini|sen sec|en (hafif|az kalori|proteinli|kolay|hizli|ucuz|doyurucu))/.test(n)) { const f = /(protein|doyur|tok)/.test(n) ? [(x) => -x.p, (x) => `${sayi(Math.round(x.p))} g proteinle en tok tutanı`] : /(kolay|hizli|pratik|cabuk)/.test(n) ? [(x) => x.sure || 99, (x) => `${x.sure} dakikada biten en hızlısı`] : /(hafif|kalori)/.test(n) ? [(x) => x.kcal, (x) => `${kc(x.kcal)} ile en hafifi`] : [(x) => -x.p / x.kcal, (x) => `kalorisine göre en çok protein vereni, seni daha uzun tok tutar`]; const x = [...l].sort((p, q) => f[0](p) - f[0](q))[0]; return C(`Ben ${kucuk(yalin(x.ad))} derim: ${f[1](x)} (${kc(x.kcal)}${x.sure ? `, ${x.sure} dakika` : ''}). Tarifini açayım mı?`, { niyet: 'danismaTarif', dn: { ...d, sec: x.k }, evetDevret: `${yalin(x.ad)} tarifi`, tarif: x.k, ciplar: [`${yalin(x.ad)} tarifi`, 'Başka öner'], adimlar: ['Önerdiklerimi karşılaştırdım'] }); }
    if (BASKA.test(n) || ks.haric.length || (ks.hafif || ks.pratik || ks.ucuz || ks.tok || ks.protein) && kel <= 5 || ks.iste.length && /(olsun|istiyorum|isterim|var mi|yok mu)( |$)/.test(n) && kel <= 4) {
      const hr = [...new Set([...(b.gosterilen || []), ...d.kler])]; const y = havuz(d.ogun === 'aksam' || d.ogun === 'ogle' ? 'ana' : d.ogun || 'ana', yeniKs, { rast, haricK: hr }).slice(0, 3); if (y.length) return tarifListe(y, `${ks.haric.length ? `Tamam, ${haricMetni(ks.haric)} yok.` : ks.hafif ? 'Daha hafif olanlar:' : ks.pratik ? 'Daha pratik olanlar:' : 'Bunlardan farklı üç seçenek:'}`, { ks: yeniKs, ogun: d.ogun });
    }
    if (/^(tamam |evet )?(bu |bunu |ilki )?(guzel|iyi|olur|begendim|harika|super|mantikli|bunu yapayim|bunu yaparim|tamam)( oldu| bu)?$/.test(n)) { const x = d.sec ? tarifBilgi(d.sec) : l[0]; return C(`Güzel, ${kucuk(yalin(x.ad))} iyi seçim: ${kc(x.kcal)}${x.sure ? `, ${x.sure} dakika` : ''}. Tarifini açayım mı? Yediğinde “ekle” yazman kaydetmem için yeter.`, { niyet: 'danismaTarif', dn: { ...d, sec: x.k }, evetDevret: `${yalin(x.ad)} tarifi`, gkEkle: `1 porsiyon ${kucuk(yalin(x.ad))} yedim`, tarif: x.k, ciplar: [`${yalin(x.ad)} tarifi`, 'Başka öner'] }); }
    if (/^(kac kalori( bu(nlar)?)?|kalorisi( ne| kac)?( bunlarin)?|kalorileri( ne)?)$/.test(n)) return C(l.map((x) => `${yalin(x.ad)}: ${kc(x.kcal)}`).join('\n'), { niyet: 'danismaTarif', dn: d, ciplar: [`${yalin(l[0].ad)} tarifi`, 'Hangisi daha hafif?'] });
  }
  if (d.tip === 'kalem') {
    if (BASKA.test(n) || ks.haric.length) { const r = kalemListesi(d.tur, Math.max(3, Math.min(6, d.l.length)), yeniKs, {}, BASKA.test(n) && !ks.haric.length ? d.l : []); if (r) return r; return kalemListesi(d.tur, 4, yeniKs); }
    if (/^(listele|say|sirala|yaz|kisaca|sadece isim[a-z]*)( .{0,8})?$/.test(n)) return C(`Kısaca: ${d.l.map((x) => (LISTE_NOT[x] || x).replace(/^(100 gram|\d+ (porsiyon|avuç|dilim|bardak)|\d+) /, '').replace(/,.*$/, '')).join(', ')}. Hangisi evde var?`, { niyet: 'danismaListe', dn: d, ciplar: ['En ucuzu hangisi?', 'Akşama ne yesem?', 'Proteinim yeterli mi?'] });
    const i = siraBul(n); if (/(hangisi|en iyi|sen sec|en ucuz)/.test(n)) { const u = /ucuz/.test(n) ? d.l.find((x) => /(mercimek|yumurta|nohut|fasulye|yoğurt|leblebi|ayran|elma)/.test(x)) || d.l[0] : d.l[0]; const k = besinKalemleri(u)[0]; return C(`${buyuk(LISTE_NOT[u] || u)} derim: ${/ucuz/.test(n) ? 'hem en ucuzlardan hem' : 'hem doyurucu hem'} ${kc(k?.k || 0)}. Yediğinde “ekle” yaz, kaydedeyim.`, { niyet: 'danismaListe', dn: d, gkEkle: `${u} yedim`, ciplar: [`${buyuk(u)} yedim`, 'Başka öner'] }); }
    if (i != null && kel <= 3 && d.l.at(i)) { const k = besinKalemleri(d.l.at(i))[0]; return C(`${buyuk(d.l.at(i))}: ${kc(k?.k || 0)}, ${sayi(Math.round(k?.p || 0))} g protein. İyi seçim; yediğinde “ekle” yaz.`, { niyet: 'danismaListe', dn: d, gkEkle: `${d.l.at(i)} yedim`, ciplar: ['Ekle', 'Başka öner'] }); }
  }
  if (d.tip === 'market') { const k = +(n.match(/(\d+) kisi/)?.[1] || 0); if (k > 1) return C(`${k} kişi için aynı listeyi kullan; yumurta, yoğurt, tavuk, meyve ve ekmeği ${k} katına çıkar, zeytinyağı, bulgur, yulaf ve bakliyat aynı kalabilir. İstersen haftalık menüyü de kurayım, liste ondan çıksın.`, { niyet: 'danismaListe', dn: d, evetDevret: 'haftalık yemek listesi yap', ciplar: ['Haftalık menü yap'] }); if (ks.haric.length) return market(yeniKs); }
  if (d.tip === 'program' && d.sor && kel <= 6 && /(ev|salon|gun|yuru|farketmez|fark etmez|\d)/.test(n)) return program(s, { ...programOku(/^\d$/.test(n) ? `${n} gun` : n, d), sor: false });
  if (d.tip === 'program' && /^(tamam|olur|guzel|super|anlastik|iyi|tamamdir|harika|evet)$/.test(n)) return C(`Anlaştık. İlk gün ${GUNLER[gunSec(d.gun, d.yok)[0]].toLocaleLowerCase('tr')}; bitince “20 dakika egzersiz yaptım” yaz, kaydedeyim. Uymayan gün olursa söyle, kaydırırız.`, { niyet: 'danismaProgram', dn: d, ciplar: ['Hafta sonu çalışıyorum', 'Daha kolay olsun', 'Spor hatırlatması kur'] });
  if (d.tip === 'program') { const y = programOku(n, d); if (JSON.stringify({ ...y, yok: [...y.yok].sort() }) !== JSON.stringify({ ...d, yok: [...(d.yok || [])].sort() }) || BASKA.test(n)) { if (y.sv > 2) y.sv = 2; const bas = y.yok.length !== (d.yok || []).length ? 'Müsait olmadığın günleri çıkardım:' : y.sv > d.sv ? 'Bir basamak zorlaştırdım:' : y.sv < d.sv ? 'Kolaylaştırdım, önce rahat yap:' : y.gun !== d.gun ? `Haftada ${y.gun} güne indirdim, düzenli yapılan iki gün yarım kalan beş günden iyidir:`.replace(/^Haftada (\d) güne indirdim.*:$/, (m0, g1) => (+g1 < d.gun ? m0 : `Haftada ${g1} güne çıkardım:`)) : 'Programı yeniledim:'; return program(s, y, bas); } if (/(kac dakika|ne kadar surer|suresi)/.test(n)) return C('Isınmayla birlikte 25-30 dakika. Vaktin yoksa tek tur yap; on dakika bile sayılır.', { niyet: 'danismaProgram', dn: d, ciplar: ['Daha kolay olsun', 'Haftada 2 gün olsun'] }); }
  if (d.tip === 'adim') { if (/(yavas|zor|cok|fazla|yarisi)/.test(n)) return adimProgrami(s, bugun, d.bas, yuvarla(d.bas + (d.son - d.bas) / 2, 500)); const m = n.match(/(\d+(?:\.\d)?) ?bin/); if (m) return adimProgrami(s, bugun, d.bas, +m[1] * 1000); }
  if (d.tip === 'hedef') {
    const m = n.match(/(\d+(?:\.\d)?) ?bin/)?.[1] * 1000 || +n.match(/(?:^| )(\d{4,5})( |$)/)?.[1] || 0;
    if (m >= 1000 && m <= 20000) return hedefKoy(s, bugun, { id: 'adim', tam: m, on: 'Anlaştık. ' });
    if (/(cok fazla|zor|yarisi|az olsun|azalt|dusur|yapamam|cok bu|cok geldi|kucult|olmaz)/.test(n)) return hedefKoy(s, bugun, { id: d.id, oranCarp: (d.carp || 1) / 2, on: 'Olur, küçültelim; tutan küçük hedef, tutmayan büyük hedeften iyidir. ' });
    if (/(^| )(kolay|az bu|daha zor|artir|yetmez|cok az|daha fazla)( |$)/.test(n)) return hedefKoy(s, bugun, { id: d.id, oranCarp: (d.carp || 1) * 1.5, on: 'O zaman bir basamak yukarı. ' });
    if (BASKA.test(n)) { const l = hedefler(s, bugun); const i = l.findIndex((x) => x.id === d.id); if (l.length > 1) return hedefKoy(s, bugun, { id: l[(i + 1) % l.length].id, on: 'Olur, başka bir yerden gidelim. ' }); }
    if (/^(tamam|olur|evet|anlastik|kabul|guzel|uygun|iyi|tamamdir|oldu)$/.test(n)) return C('Anlaştık. İlk adım bugün: hedefin için günde sabit bir an seç, örneğin öğle yemeğinin hemen ardı. Bir hafta sonra “hedefim nasıl gitti” yaz, sayılara birlikte bakalım.', { niyet: 'danismaHedef', dn: d, ciplar: ['Bugün ne yapayım?', 'Son 7 günüm nasıl?'] });
  }
  if (d.tip === 'su') { const m = n.match(/(\d) saat/) || (/saatte (bir|1)|saat basi/.test(n) ? [0, 1] : null); if (m && +m[1] === d.ara) return { devret: d.ara === 2 ? 'Su hatırlatmasını aç' : `Su hatırlatması ${d.ara} saatte bir olsun` }; if (m) return suDuzeni(s, bugun, Math.max(1, Math.min(4, +m[1]))); }
  if (yemekli && d.tip === 'duz' && (BASKA.test(n) || ks.haric.length)) { const y = havuz('ana', { ...yeniKs, pratik: true }, { rast }).slice(0, 3); if (y.length) return tarifListe(y, ks.haric.length ? `Tamam, ${haricMetni(ks.haric)} yok:` : 'Başka üç pratik seçenek:', { ks: yeniKs }); }
  return null;
}
