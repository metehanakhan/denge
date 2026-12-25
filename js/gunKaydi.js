// Bütün günü tek cümleden kaydetme (kullanıcı isteği, 26 Aralık): "bugün kahvaltıda 2 yumurta yedim 2 dilim kepek ekmeği öğlen 1 fincan filtre
// kahve içtim gün içinde 3 litre su içtim öğlen yemeği tavuk pilav yedim 1.5 porsiyon akşam yemeği domates çorbası ... yaprak sarması yedim 3 adet".
// Söz parçalara ayrılır: öğün, miktar, yemek, "yedim/içtim" sınırı, su, hareket, uyku, adım. Miktar önde de arkada da olabilir. Burada hiçbir şey
// yazılmaz; sonuç tek onay kartına gider (js/mebraKart.js gunKart). Anlaşılmayan söz atılmaz, kartta "Bunu anlayamadım" diye gösterilir.
import { FOODS } from './foods.js';
import { norm, sayiOku, birimOku, porsiyonBul, ifadeBul, besinler } from './ayristir.js';
import { besinDeger } from './calc.js';
import { dizin, tutar, yakin, pismisi } from './mebraAdlar.js';
import { sayilariCevir } from './mebraKomut.js';

export const OGUN_SIRA = ['kahvalti', 'ogle', 'aksam', 'ara'];
const OGUNLER = [
  ['ara', /^(ara ogun(de|le|leri|lerde|um|umde)?|atistirmalik( olarak)?|ikindi(de|leyin|n)?|ikindi (vakti|cayi|cayinda)|kusluk(ta)?|gece(leyin|si)?|yatmadan( once)?|yatarken|aralarda|arada|ogleden sonra|ogleden sonrasi)( |$)/],
  ['gun', /^(gun ic(inde|i)|gun boyu(nca)?|butun gun|tum gun|gunluk|gun toplami?|gunde|toplamda)( |$)/],
  ['kahvalti', /^(kahvalti(da|de|ya|yi|m|mda|mi|sinda|lik)?( olarak| icin)?|sabah(leyin|tan|ki|lari)?( kahvaltisi(nda|na)?| kahvaltida| kalkinca| uyaninca| ac karnina)?|sahur(da)?|brunch(ta)?)( |$)/],
  ['ogle', /^((ogle|oglen|oglenleyin|oyle|oylen)( yeme[gk](i|inde|ine|imde|im|imi|e)?| arasi(nda)?| ogunu(nde)?)|ogle(n|ne|nde|nleyin|yin|de|ye|leri|nki)?|oglende|oyleyin|oylen)( |$)/],
  ['aksam', /^((aksam)( yeme[gk](i|inde|ine|imde|im|imi|e)?| ogunu(nde)?| ustu)|aksam(leyin|a|da|ki|lari|uzeri)?|iftar(da|a)?)( |$)/],
];
const FIIL = /^(ye(dim|dik|mistim|misim|mistik|yip|diydim|rken|dm)|yi(dim|yip)|yedi|ic(tim|tik|mistim|misim|ip|dim|dik|tm)|atistir(dim|dik|ip|mistim)|goturdum|gomdum|gomduk|mideye|indirdim|aldim|aldik|tukettim|yuttum|hupletttim|huplettim|yuvarladim|tikindim|kemirdim|bitirdim|yaptim|yaptik)$/;
const OLUMSUZ = /^(yemedim|yemedik|icmedim|icmedik|yemeden|icmeden|atladim|gectim|yapmadim|yoktu|yiyemedim|icemedim|almadim)$/;
const AYIR = new Set(['ve', 'ile', 'arti', 'ayrica', 'sonra', 'ardindan', 'sonrasinda', 'yaninda', 'yanina', 'yaninada', 'yanindada', 'ustune', 'uzerine', 'ustunede', 'birde', 'bide', 'hemde', 'derken']);
const DUR = new Set(('ben bugun bugunku simdi iste ya yani hani gibi falan filan felan da de ki bir bi var vardi oldu olarak icin en son cok az biraz azicik azcik birazcik guzel kucuk buyuk orta boy sadece yalniz sirf tam kadar civari yaklasik tahminen herhalde galiba sanirim evde disarida disarda ofiste iste isyerinde okulda '
  + 'annemin annemde arkadasla arkadaslarla esimle ailece restoranda lokantada kafede kahvecide yemek yemegi ogun ogunde ise o bu su sey bisey bisi birsey olsun hepsi hepsini kaydet kaydeder misin yaz ekle girer gir lutfen mebran kanka hocam selam merhaba bana sana kaydimi gunumu yediklerim yedigim ictigim ictiklerim sunlar soyle saat saatte once ilk baslarken doymadim doydum aciktim acikinca canim cekti cekince '
  + 'gelince geldim gelirken giderken donunce eve isten spordan tane tanesi yine gene hala artik ama fakat cunku diye beraber birlikte karisik ev yapimi yapimi taze sicak soguk sade istemeden dayanamayip dayanamadim itiraf edeyim allah ne verdiyse tatli niyetine niyetiyle tatlisiz icinde icine kahvaltiyi yemegimi aksami oglenki de ta olan mi').split(' '));
/** Birden çok anlamı olan genel ad: en çok yenen seçilir, kartta değiştirilebilir */
const GENEL = { pasta: 'cikolatali-pasta', kek: 'kek', kurabiye: null, dondurma: null, meyve: null, tatli: null, sandvic: null, pizza: null, hamburger: null, makarna: 'makarna-sade', corba: 'mercimek-corbasi', borek: 'su-boregi', salata: 'coban-salata' };
/** "Tavuk pilav" = tavuklu pilav: ilk sözün -lı eki düşmüş sayılır, ama "peynir ekmek" iki ayrı yiyecektir */
const LI_BAS = /^(pilav|borek|makarna|pide|gozleme|pogaca|corba|salata|sandvic|wrap|durum|tost|omlet|pizza|menemen|kek|pasta|kurabiye|dondurma|yumurta|sote|guvec|milkshake|lavas)/;
const EKMEK_ON = /^(kepek|yulaf|bugday|misir|cavdar)/;
const liAt = (t) => t.replace(/(li|lu)$/, '');

const YAZIM = ['yedim', 'ictim', 'dilim', 'porsiyon', 'bardak', 'tabak', 'fincan', 'kahvaltida', 'aksam', 'oglen', 'litre', 'yemegi', 'yarim'];
const bilinen = new Map();
/** Yalnız ölçü, öğün ve fiil sözlerinde yazım düzeltme ("dşlim", "yedın"); yemek adları kendi eşleşmesinde düzelir */
const duzeltSoz = (w) => { if (bilinen.has(w)) return bilinen.get(w); let r = w; if (w.length >= 4 && !YAZIM.includes(w) && !FIIL.test(w)) { const y = YAZIM.find((z) => yakin(w, z) || (w.length === 4 && z.length === 5 && w[0] === z[0] && yakin(`${w}x`, `${z}x`))); if (y && !ifadeBul([w], 0)) r = y; } if (bilinen.size > 4000) bilinen.clear(); bilinen.set(w, r); return r; };

let ILK = null, ilkBoy = 0;
function ilkDizin() { const d = dizin(); if (ILK && ilkBoy === d.length) return ILK; ilkBoy = d.length; ILK = new Map(); for (const x of d) { if (x.tip !== 'yemek' || !x.f) continue; const k = x.t[0].slice(0, 2); (ILK.get(k) || ILK.set(k, []).get(k)).push(x); } return ILK; }
/** w[i]'den başlayan en uzun ve en kesin yemek adı: { id, n, kesin } */
function yemekBul(w, i) {
  let en = null; const koy = (id, n, p) => { const pu = n * 10 + p; if (!en || pu > en.pu) en = { id, n, pu, kesin: p >= 2 }; };
  const y = ifadeBul(w, i); if (y && !y.id.includes('+') && !(y.n === 1 && w[i].length < 3)) koy(y.id, y.n, 6);
  for (const x of ilkDizin().get(w[i].slice(0, 2)) || []) {
    const L = x.t.length; if (i + L > w.length) continue; let p = 0, ok = true; const bas = x.t[L - 1];
    for (let j = 0; j < L && ok; j++) { const s = w[i + j], t = x.t[j]; if (s === t) p += 3; else if (t.length > 2 && tutar(s, t)) p += 2; else if (L > 1 && j < L - 1 && s.length >= 2 && liAt(t) === s && (LI_BAS.test(bas) || (/^ekme/.test(bas) && EKMEK_ON.test(s)))) p += 1.5; else if (s.length >= 5 && !FIIL.test(s) && yakin(s, t)) p += 1; else ok = false; }
    if (ok) koy(x.id, L, p / L);
  }
  // Arada kalan sıfat: "sarma yaprak" değil; "közlenmiş biber" gibi tanınmayan ilk söz çağıranda "tam karşılığı yok" olur
  return en;
}
const sonSoz = (f) => norm(f.ad.replace(/\(.*?\)/g, '')).split(' ').at(-1);
const adYalin = (f) => f.ad.replace(/ \(.*?\)/g, '');
/** Aynı ada giren öbür kayıtlar ("pasta": çikolatalı, meyveli, mozaik...) */
export function secenekler(id, n = 6) {
  const f = besinler.get(id); if (!f) return []; const s = sonSoz(f).slice(0, 5); const ilk = norm(f.ad).split(' ')[0];
  const l = FOODS.filter((x) => x.id !== id && !x.marka && !x.barkod && pismisi(x) === x && sonSoz(x).startsWith(s)).map((x) => ({ x, p: (norm(x.ad).split(' ')[0] === ilk ? 2 : 0) + (x.kat === f.kat ? 1 : 0) - x.ad.length / 60 })).sort((a, b) => b.p - a.p);
  return l.slice(0, n).map(({ x }) => x.id);
}
function genelSec(w) { if (!(w in GENEL)) return null; if (GENEL[w]) return GENEL[w]; const y = ifadeBul([w], 0); if (y) return y.id; const l = FOODS.filter((x) => !x.marka && sonSoz(x).startsWith(w)).sort((a, b) => a.ad.length - b.ad.length); return l[0]?.id || null; }

export function kalemYap(id, q, ogun) {
  const f = pismisi(besinler.get(id)); if (!f) return null; let b = q?.birim || null; const adet = q?.adet ?? 1;
  // Fincan ölçüsü olmayan kahvede kupa sayılır; "1 tabak çorba" kasedir
  if (b?.birim === 'fincan' && !f.por.some(([a]) => /fincan/i.test(a))) { const k = f.por.find(([a]) => /kupa|bardak/i.test(a)); if (k) return kur(f, k[0], k[1], adet, ogun); }
  if (b && ['yaprak', 'dis', 'kare', 'top', 'parca'].includes(b.birim) && !f.por.some(([a]) => norm(a).includes(b.birim))) b = { ...b, birim: 'adet' };
  // "3 adet" ama kayıt yalnız "1 porsiyon (6 adet)" diyorsa tek adedin gramı bulunur
  if (b?.birim === 'adet' || (!b && adet > 1)) { const tek = f.por.find(([a]) => /^1 (adet|tane)/i.test(a)); const cok = f.por.find(([a]) => /(\d+) (adet|tane)/i.test(a) && !/^1 (adet|tane)/i.test(a)); if (!tek && cok) { const k = +cok[0].match(/(\d+) (adet|tane)/i)[1]; if (k > 1) return kur(f, '1 adet', cok[1] / k, adet, ogun); } }
  const p = porsiyonBul(f, adet, b, b ? null : q?.metin); return kur(f, p.por.ad, p.por.g, p.mik, ogun);
}
function kur(f, por, porG, mik, ogun) { const g = porG * mik; return { ogun, fid: f.id, ad: f.ad, g: Math.round(g), por, porG, mik: Math.round(mik * 100) / 100, ...besinDeger(f, g) }; }
/** Kart düğmeleri: miktarı değiştir, başka kayda çevir */
export const miktarla = (k, mik) => ({ ...k, ...kur(besinler.get(k.fid) || { id: k.fid, ad: k.ad, k: 0 }, k.por, k.porG, mik, k.ogun) });
export const kayitla = (k, id) => { const f = besinler.get(id); if (!f) return k; const y = kalemYap(id, null, k.ogun); return { ...k, ...miktarla(y, f.por.some(([a]) => a === k.por) ? k.mik : y.mik), yakin: null }; };
/** Düğme adımı: gramda 10, küçük sayıda yarım */
export const adimla = (k, yon) => { const a = k.por === 'gram' ? 10 : k.mik < 2 || k.mik % 1 ? 0.5 : 1; return miktarla(k, Math.max(a === 10 ? 10 : 0.5, Math.round((k.mik + yon * (yon < 0 && k.mik === 2 ? 0.5 : a)) * 100) / 100)); };

const HAREKET = /(?:^| )((?:\d+(?:\.\d+)?|yarim|bir bucuk) ?(?:dakika|dk|dakka|saat|sa)(?: boyunca| kadar)? (?:tempolu |hafif |hizli )?(?:yuru|kos|yuz|bisiklet|spor|fitness|pilates|yoga|dans|agirlik|antrenman|futbol|basketbol|voleybol|tenis|ip atla|egzersiz|zumba|kosu)[a-z]*(?: (?:yaptim|bindim|surdum|yuruyusu|yuruyus|oynadim|bandinda|yurudum|kostum|calistim|cevirdim|attim))*)(?= |$)/;
const ADIM = /(?:^| )((\d+(?:\.\d+)?)( bin)? ?adim(?: (?:attim|yurudum|atmisim|yapmisim|yaptim))?)(?= |$)/;
const UYKU = /(?:^| )((?:dun gece |gece )?(\d+(?:\.\d+)?)( bucuk)? ?(?:saat|sa)(?: (\d+) ?(?:dakika|dk))? (?:uyudum|uyumusum|uyku|uyudm|uyuyabildim))(?= |$)/;

/** Cümlenin tamamı: { kalemler, su, hareket: [söz], adim, uyku, anlasilmayan, ogunler, fiil } */
export function gunCoz(metin) {
  const o = { kalemler: [], su: 0, hareket: [], adim: null, uyku: null, anlasilmayan: [], ogunler: [], atlanan: [] };
  let n = ` ${norm(String(metin).replace(/(\d)[.,](\d)/g, '$1.$2').replace(/½|1\/2/g, ' yarım ').replace(/(\d)\.(?=\s|$)/g, '$1 ; ').replace(/[.;:!?\n]+(?=\s|$)|\n/g, ' ayracsoz ').replace(/[,+&/]/g, ' ayracsoz ').replace(/['’]/g, ' '))} `.replace(/(\d)([a-z]{2,})/g, '$1 $2').replace(/([a-z]{3,})(\d)/g, '$1 $2');
  const al = (re, f) => { for (let i = 0; i < 4; i++) { const m = n.match(re); if (!m) return; f(m); n = `${n.slice(0, m.index)} ayracsoz ${n.slice(m.index + m[0].length)} `; } };
  const sc = (x) => sayilariCevir(x); n = ` ${n.trim()} `; { const c = n.replace(/(^| )(bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli)(?= (bucuk |bin |yuz )?(saat|dakika|dk|adim|bin adim|litre|lt))/g, (h) => h); n = ` ${c.trim().split(' ').length && /(saat|dakika|dk|adim|litre|lt)/.test(c) ? c.replace(/((?:(?:bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan|yuz|bin|bucuk|yarim) )+)(?=saat|sa |dakika|dk|adim|litre|lt)/g, (h) => `${sc(h.trim())} `) : c} `; }
  al(UYKU, (m) => { o.uyku = { soz: m[1].trim(), saat: +m[2] + (m[3] ? 0.5 : 0) + (m[4] ? +m[4] / 60 : 0) }; }); al(ADIM, (m) => { o.adim = Math.round(+m[2] * (m[3] ? 1000 : 1)); }); al(HAREKET, (m) => { o.hareket.push(m[1].trim()); });
  const w = n.trim().split(/\s+/).map(duzeltSoz); const ev = []; let i = 0; let fiil = 0;
  while (i < w.length) {
    const s = w[i]; const kalan = w.slice(i, i + 4).join(' ');
    if (s === 'ayracsoz' || (AYIR.has(s) && !(s === 'ile' && false))) { ev.push({ t: 'S', sert: s === 'ayracsoz' }); i++; continue; }
    const y = yemekBul(w, i); const og = OGUNLER.map(([id, re]) => ({ id, m: kalan.match(re) })).filter((x) => x.m).sort((a, b) => b.m[0].length - a.m[0].length)[0];
    if (og && !(y && y.n > og.m[0].trim().split(' ').length)) { ev.push({ t: 'O', id: og.id }); i += og.m[0].trim().split(' ').length; continue; }
    if (OLUMSUZ.test(s)) { ev.push({ t: 'N' }); i++; continue; } if (FIIL.test(s)) { ev.push({ t: 'V' }); fiil++; i++; continue; }
    if (s === 'bir' && /^(sey|seyler|kac|de|da|tek)$/.test(w[i + 1] || '')) { if (/^(de|da)$/.test(w[i + 1])) ev.push({ t: 'S' }); i += 2; continue; }
    if (s === 'saat' && /^\d/.test(w[i + 1] || '')) { i += /^(te|ta|de|da|gibi|bucuk)$/.test(w[i + 2] || '') ? 3 : 2; continue; }
    const q = sayiOku(w, i);
    if (q && !(y && y.n > q.n && y.kesin && !/^(bir|1)$/.test(s))) {
      i += q.n; let q2 = null; if (/^(bir|1)$/.test(s) && (q2 = sayiOku(w, i)) && /^(iki|2)$/.test(w[i])) { q.deger = 2; q.emin = false; i += q2.n; }
      if (/^(litre|lt|l)$/.test(w[i] || '')) { ev.push({ t: 'Q', adet: q.deger, birim: { birim: 'g', gram: 1000, n: 1, anahtar: 'litre' } }); i++; continue; }
      const br = birimOku(w, i); const y2 = br && yemekBul(w, i); if (br && !(y2 && y2.n > br.n && y2.kesin)) { ev.push({ t: 'Q', adet: q.deger, birim: br, metin: q.metin, emin: q.emin }); i += br.n; } else ev.push({ t: 'Q', adet: q.deger, birim: null, metin: q.metin, emin: q.emin }); continue;
    }
    if (/^(litre|lt)$/.test(s)) { ev.push({ t: 'Q', adet: 1, birim: { birim: 'g', gram: 1000, n: 1, anahtar: 'litre' } }); i++; continue; }
    const br = birimOku(w, i); if (br && !(y && y.n > br.n) && br.anahtar.length > 2) { ev.push({ t: 'Q', adet: 1, birim: br }); i += br.n; continue; }
    if (y && !(y.n === 1 && DUR.has(s) && !(s in GENEL))) { const g = y.n === 1 && GENEL[s]; ev.push({ t: 'F', id: g || y.id, soz: w.slice(i, i + y.n).join(' '), n: y.n, genel: y.n === 1 && s in GENEL, kesin: y.kesin }); i += y.n; continue; }
    if (s in GENEL) { const id = genelSec(s); if (id) { ev.push({ t: 'F', id, soz: s, n: 1, genel: true, kesin: true }); i++; continue; } }
    if (!DUR.has(s) && s.length > 2 && !/^\d/.test(s)) ev.push({ t: 'U', soz: s }); i++;
  }
  // Tanınmayan söz bir yemeğin hemen önündeyse o yemeğin niteliğidir ("beğendili tavuk sote"): en yakını alınır, tam karşılığı olmadığı söylenir
  for (let k = 0; k < ev.length; k++) if (ev[k].t === 'U') { let j = k; const l = []; while (ev[j]?.t === 'U') l.push(ev[j++].soz); if (ev[j]?.t === 'F' && l.length <= 2 && ev[j].id !== '__su') { ev[j].on = l.join(' '); ev.splice(k, j - k); } else k = j - 1; }
  // Yemek adının ardından gelen tanınmayan tek söz de adın parçası sayılmaz; anlaşılmayanlara yazılır
  { let t = []; for (const e of ev) { if (e.t === 'U') t.push(e.soz); else if (t.length) { o.anlasilmayan.push(t.join(' ')); t = []; } } if (t.length) o.anlasilmayan.push(t.join(' ')); }
  const l = ev.filter((e) => e.t !== 'U');
  // Yenmeyenler: "ekmek yemedim", "öğlen bir şey yemedim"
  for (let k = 0; k < l.length; k++) if (l[k].t === 'N') { let j = k - 1; while (j >= 0 && ['F', 'Q'].includes(l[j].t)) j--; if (l[j]?.t === 'O') o.atlanan.push(l[j].id); l.splice(j + 1, k - j); k = j + 1; }
  // Miktarın sahibi
  const F = (e) => e?.t === 'F'; const uyar = (e, q) => { if (!q.birim || !F(e)) return false; if (e.id === '__su') return ['litre', 'bardak', 'sise', 'su bardagi', 'ml', 'kupa'].includes(q.birim.anahtar); const f = besinler.get(e.id); return !!f?.por.some(([a]) => norm(a).includes(q.birim.birim)); };
  { // "yumurta 2 ekmek 1 çay 1": bir dilimde her yemeğin ardından miktarı geliyorsa hepsi arkadan bağlanır
    let bas = 0; const kes = (son) => { const d = l.slice(bas, son).filter((e) => e.t === 'F' || e.t === 'Q'); if (d.length >= 2 && d.length % 2 === 0 && d.every((e, j) => e.t === (j % 2 ? 'Q' : 'F'))) for (let j = 0; j < d.length; j += 2) { d[j].q = d[j + 1]; d[j + 1].bitti = true; } bas = son + 1; };
    for (let k = 0; k <= l.length; k++) if (k === l.length || l[k].t === 'O' || (l[k].t === 'S' && l[k].sert)) kes(k); }
  for (let k = 0; k < l.length; k++) { const q = l[k]; if (q.t !== 'Q' || q.bitti) continue; let g = k - 1; let fiilli = false; while (g >= 0 && l[g].t === 'V') { g--; fiilli = true; } const once = F(l[g]) && !l[g].q ? l[g] : null; const sonra = l[k + 1];
    if (F(sonra) && !sonra.q) { if (once && fiilli && uyar(once, q) && !uyar(sonra, q)) { once.q = q; q.bitti = true; } else { sonra.q = q; q.bitti = true; if (once && fiilli && !uyar(sonra, q)) sonra.belirsiz = true; } }
    else if (once) { once.q = q; q.bitti = true; } else if (sonra?.t === 'Q' && !q.birim && !sonra.birim) q.bitti = true; }
  for (const q of l) if (q.t === 'Q' && !q.bitti && q.birim) o.anlasilmayan.push(`${String(q.adet).replace('.', ',')} ${q.birim.anahtar}`);
  // Öğün: söz bir sonraki öğün sözüne dek geçerli; cümle yemekle başlayıp öğünle bitiyorsa ("tost yedim öğlen") öğün geriye bakar
  const ilkO = l.findIndex((e) => e.t === 'O'), ilkF = l.findIndex((e) => F(e)), sonOnemli = l.filter((e) => ['O', 'F'].includes(e.t)).at(-1); const geriye = ilkO > ilkF && ilkF >= 0 && sonOnemli?.t === 'O';
  let simdi = null; if (geriye) { let bekle = []; for (const e of l) { if (F(e)) bekle.push(e); else if (e.t === 'O') { for (const z of bekle) z.ogun = e.id; bekle = []; } } } else for (const e of l) { if (e.t === 'O') simdi = e.id; else if (F(e)) e.ogun = simdi; }
  const f0 = l.filter(F); { const ilk = f0.find((e) => e.ogun)?.ogun; for (const e of f0) if (!e.ogun) { e.ogun = ilk === 'ogle' ? 'kahvalti' : null; e.ogunsuz = true; } }
  o.ogunler = [...new Set(l.filter((e) => e.t === 'O').map((e) => e.id))]; o.fiil = fiil;
  for (const e of f0) {
    if (e.id === '__su') { const q = e.q; o.su += Math.round(!q ? 200 : q.birim?.birim === 'g' ? q.adet * q.birim.gram : q.adet * (q.birim?.gram || 200)); continue; }
    const k = kalemYap(e.id, e.q, e.ogun === 'gun' ? 'ara' : e.ogun); if (!k) continue;
    if (e.id === 'cay-sekerli' || !(k.mik > 0) || k.g > 5000) { if (k.g > 5000) { o.anlasilmayan.push(`${e.q?.adet || ''} ${e.soz}`.trim()); continue; } }
    o.kalemler.push({ ...k, soz: e.soz, ...(e.on ? { yakin: `${e.on} ${e.soz}` } : {}), ...(e.ogunsuz || e.ogun === 'gun' ? { ogunBelirsiz: true } : {}), ...(e.belirsiz || e.q?.emin === false ? { mikBelirsiz: true } : {}), ...(e.genel || e.on || !e.kesin ? { sec: secenekler(k.fid) } : {}) });
  }
  return o;
}
/** Tek öğünlük eski giriş mi, bütün gün mü? En az iki öğün, ya da yemekle birlikte su, hareket, uyku, adım */
export function gunSozu(metin, o = null) {
  const n = norm(metin); if (n.split(' ').length < 6) return null; const r = o || gunCoz(metin); const og = r.ogunler.filter((x) => x !== 'gun').length; const ek = (r.su ? 1 : 0) + r.hareket.length + (r.uyku ? 1 : 0) + (r.adim ? 1 : 0);
  if (/(^| )(ne|kac|nasil|neden|niye|mi|mu|misin|musun|olur|yesem|yiyeyim|yemeliyim|oner|onerir|yesek|yerim|yiyecegim|yicem|icecegim)( |$)/.test(n.replace(/allah ne verdiyse|(girer|kaydeder|yazar|ekler) misin/g, ''))) return null;
  if (!r.kalemler.length || (!r.fiil && og < 2)) return null; return (og >= 2 && r.kalemler.length >= 2) || (r.kalemler.length >= 1 && ek >= 1 && og + ek >= 2 && r.kalemler.length + ek >= 3) || (r.kalemler.length >= 5 && og >= 1 && ek >= 1) ? r : null;
}
