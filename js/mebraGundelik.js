// Gündelik sohbet: iş, okul, yol, ev, aile, hava, dizi, maç, evcil hayvan, moral, sevinç… (kullanıcı isteği, 24 Aralık:
// "gündelik sohbetler için gelişssin, iyice anlama yetisi"). Ne anlatıldığını üçüncü küçük model söyler (js/zeka/gundelik.bin);
// cevaplar js/zeka/gundelik.json'dadır. Kaynak: tools/asistan-egitim/veri/gundelik, araçlar gundelik-uret.mjs ve egit-gundelik.py.
//  - Az önce konuşulan konu olasılığı yükseltir ("katil kâhya çıktı" dizinin devamıdır); güçlü başka bir konu gelince ona geçer.
//  - Konu belli değil ama alanı ya da duygusu belliyse genel söz; hiçbiri belli değilse uydurmaz, kısa bir soruyla netleştirir.
//  - Üzgün ya da zor bir konuda ve ardından gelen iki turda şaka ve gülücük yok. "Ciddi ol" denmişse hiç yok.
//  - Beslenme, kayıt, ekran ve sağlık sorusu buraya girmez (sınıf "x"); acil ve kriz kararı her zaman önce verilir.
import { konuYukle } from './mebraKonu.js';
import { kalipBul } from './mebraKalip.js';
import { kendiSorusu } from './mebraKendiSoru.js';
import { tahmin, modelOku, sadelestirZ } from './mebraZeka.js';
import { yankila } from './mebraYanki.js';

export const GUNDELIK_YOL = 'js/zeka/gundelik.json';
export const GUNDELIK_MODEL = 'js/zeka/gundelik.bin';
let V = null; let MG = null; let IX = null;
export const gundelikVar = () => !!V && !!MG;
export function gundelikKur(v, m) { V = typeof v === 'string' ? JSON.parse(v) : v; MG = modelOku(m); IX = new Map(V.konular.map((k) => [k.id, k])); return V; }
export async function gundelikYukle() {
  await konuYukle().catch(() => {}); // devam sorularının konu tablosu; gelmezse sohbet onsuz sürer
  if (gundelikVar()) return V;
  if (globalThis.process?.versions?.node) { const { readFileSync } = await import('node:fs'); return gundelikKur(readFileSync(new URL('./zeka/gundelik.json', import.meta.url), 'utf8'), readFileSync(new URL('./zeka/gundelik.bin', import.meta.url))); }
  const al = async (yol) => { const r = await fetch(yol); if (!r.ok) throw new Error('sohbet bilgisi alınamadı'); return r; };
  const [m, v] = await Promise.all([al(GUNDELIK_MODEL).then((r) => r.arrayBuffer()), al(GUNDELIK_YOL).then((r) => r.json())]);
  return gundelikKur(v, m);
}
export const gundelikGenel = () => V?.genel || {};
export const gunKonu = (id) => IX?.get(id) || null;

// ---------- Ne anlatılıyor ----------
/** { soh: sohbet olasılığı, l: [{ id, p }], ton: { '+', '-', n }, grup: { is: p, … } }; son: açık sohbet (b.gd) */
export function gunAra(metin, son = null) {
  if (!gundelikVar()) return null;
  const l0 = tahmin(metin, 600, MG); const tk = l0.reduce((t, a) => (a.e[1] === ':' && a.e[0] === 'e' ? t : t + a.p), 0) || 1; const l = l0.filter((a) => !a.e.startsWith('e:')).map((a) => ({ e: a.e, p: a.p / tk })); const pg = (e) => l.find((a) => a.e === e)?.p || 0; const guv = { kriz: pg('g:kriz'), siddet: pg('g:siddet'), tibbi: pg('g:tibbi'), masum: pg('g:masum') };
  guv.acik = pg('acik'); guv.t = guv.kriz + guv.siddet + guv.tibbi; const x = pg('x') + Math.min(guv.t, 1 - pg('x')); let top = 0; const w = [];
  const sicak = son && son.yas === 0 ? 1 : 0;
  for (const a of l) { const k = IX.get(a.e); if (!k) continue; let p = a.p; if (sicak) p *= a.e === son.id ? 5 : k.grup === son.grup ? 2 : k.grup === 'kisa' ? 1.5 : 1; w.push({ id: a.e, p }); top += p; }
  const cok = top + 0.7 * (guv.masum || 0) + guv.acik; const soh = cok / (cok + x * (sicak ? (SORU.test(sadelestirZ(metin)) ? 0.6 : 0.4) : 1)); const ton = { '+': 0, '-': 0, n: 0 }; const grup = {};
  for (const a of w) { a.p /= top; const k = IX.get(a.id); ton[k.ton] += a.p; grup[k.grup] = (grup[k.grup] || 0) + a.p; }
  w.sort((a, b) => b.p - a.p); return { soh, guv, ham: 1 - x, l: w.slice(0, 5), ton, grup };
}
// ---------- Sözün türü ----------
// Konu bilinmese de ne yapıldığı bilinir: sevinç, küçük aksilik, komik an, plan, fikir sorma… (veri/gundelik/edim.jsonl ile öğretildi).
const T_ARTI = ['se', 'gu', 'ra']; const T_EKSI = ['ko', 'uz', 'en', 'kz', 'yo']; const T_ORTA = ['an', 'pl', 'ay', 'ni', 'ce', 'ca', 'ak', 'ks', 'on', 'rt']; const T_YON = ['fi', 'bs', 'mi', 'is', 'mt', 'mg', 'dz', 'ka'];
/** Seçilen türün cevabı asıl türe ne kadar uyar */
function uyar(s, t) {
  if (s === t) return 1; const a = (l) => l.includes(s) && l.includes(t);
  if (a(T_ARTI)) return 0.75; if (a(T_EKSI)) return s === 'ko' ? 0.2 : 0.55; if (T_YON.includes(s)) return -0.35;
  if (T_YON.includes(t)) return s === 'an' ? -0.15 : -0.35;
  if (s === 'an') return { ks: 0.5, ak: 0.55, ko: 0.05, uz: 0.3, en: 0.4, kz: 0.45, yo: 0.4, se: 0.45, gu: 0.5, ra: 0.45, on: 0.5, rt: 0.3 }[t] ?? 0.7;
  if ((T_ARTI.includes(s) && T_EKSI.includes(t)) || (T_EKSI.includes(s) && T_ARTI.includes(t))) return -0.8;
  if (s === 'ks') return T_EKSI.includes(t) ? -0.7 : t === 'ak' ? 0.35 : 0.3; if (s === 'ak') return t === 'kz' || t === 'yo' ? 0.6 : T_EKSI.includes(t) ? 0.35 : T_ARTI.includes(t) ? -0.5 : 0.2;
  if (T_ARTI.includes(s)) return t === 'ks' ? 0.45 : t === 'pl' || t === 'ca' ? 0.3 : 0.1; if (T_EKSI.includes(s)) return t === 'ak' ? 0.45 : t === 'ks' ? -0.4 : 0.05;
  return 0.15;
}
/** { e: tür, p: olasılığı, u: beklenen uyum, eksi, arti, d } ; onceki: kullanıcının bir önceki sözü */
// Duyguyu açıkça söyleyen söz: model kararsız kalsa da tonu bu belirler
const DUYGU_SOZ = [
  ['kz', /(^| )(sinir|deli|gicik|ayar|kil|uyuz) (ol|et|edi)[a-z]*|(^| )(cildir|biktim|usandim|tepem att|cileden cik|sinirlerim)[a-z]*/], ['uz', /(^| )(uzuldum|uzgunum|uzuluyo[a-z]*|agladim|aglayasim|icim (acidi|burkuldu|sizla[a-z]*)|cok kotuyum|yikildim)( |$)/],
  ['en', /(^| )(korkuyo[a-z]*|korktum|cok gerildim|geriliyo[a-z]*|endiseleniyo[a-z]*|kaygilan[a-z]*|merak ediyorum hasta|stres oldum|ellerim titri[a-z]*)( |$)/], ['yo', /(^| )(yoruldum|tukendim|pestilim|canim cikti|halim kalmadi|bitkinim|gebermisim)( |$)/],
  ['se', /(^| )(cok mutluyum|cok sevindim|sevincten|oley+|yasasin|basardim|basardik|kazandim|kazandik|mutluluktan)( |$)/],
];
export const SEVINC = /(^| )(icim (acildi|isindi|rahatladi)|keyfim yerine geldi|keyiflendim|cok mutluyum|cok sevindim)( |$)/; // sıkıntılı konunun anahtar cevabı sevince verilmez
export function turBul(metin, onceki = '') {
  if (!gundelikVar()) return null; const o = onceki ? sadelestirZ(onceki).split(' ').filter(Boolean).slice(0, 8).map((w) => `q${[...w].reverse().join('')}`).join(' ') : '';
  const l = tahmin(`${sadelestirZ(metin)} ${o}`, 600, MG).filter((a) => a.e.startsWith('e:')); const t = l.reduce((x, a) => x + a.p, 0); if (!t) return null; const d = {}; for (const a of l) d[a.e.slice(2)] = a.p / t;
  { const nl = sadelestirZ(metin); const x = DEGERSIZ.test(nl) ? 'uz' : DUYGU_SOZ.find(([, re]) => re.test(nl))?.[0]; if (x && !SORU.test(nl)) { for (const k of Object.keys(d)) d[k] *= 0.35; d[x] = (d[x] || 0) + 0.65; } }
  let en = null; for (const s of Object.keys(d)) { const u = Object.entries(d).reduce((x, [k, p]) => x + p * uyar(s, k), 0); if (!en || u > en.u) en = { e: s, u }; }
  const top = (l2) => l2.reduce((x, k) => x + (d[k] || 0), 0); return { ...en, p: d[en.e], arti: top(T_ARTI), eksi: top(T_EKSI), yon: top(T_YON), d };
}
/** Anlatılan işin kendi sorusu: son cümlenin son fiili ve kişisi ("gittim" → nasıl geçti, "dedi" → sen ne dedin). Gelecek, olumsuz ve soru cümlesi genel sözde kalır */
export function fiilSozu(metin) {
  const L = V?.genel.fiil; if (!L) return null; const son = String(metin).split(/[.!?\n]+/).map((x) => x.trim()).filter(Boolean).pop() || ''; if (/\?/.test(metin)) return null; const n = sadelestirZ(son); if (SORU.test(n)) return null;
  const kl = n.split(' ').filter((x) => !/^(ya|yaa|be|valla|walla|yani|iste|mebran|kanka|bugun|dun|resmen|simdi|sonra|sabah|aksam|hepsi|bi|bile|da|de|ki|lan)$/.test(x)); const w = kl.at(-1); if (!w || w.length < 4 || /c[ae]([mkz]|n|gi|kla)|m[ae]lis|s[ae]([mkn]|ydi|r)$/.test(w)) return null;
  const olumsuz = /(m[ae](d[iu]|mis|y)|m[iu]yo)/.test(w); const x = L.find((y) => new RegExp(`^(${y.k})[a-z]{0,5} `).test(`${w} `) && /m[ae]|m[iu]y/.test(y.k.split('|')[0]) === olumsuz); if (!x || (x.disi && new RegExp(`^${x.disi}`).test(kl.at(-2) || ''))) return null;
  const l = /(m|k|yoz|yoruz)$/.test(w) && !/(cok|yok)$/.test(w) ? x.b : x.u; return l ? { ad: `f-${x.ad}`, l } : null;
}
/** Türe göre karşılık; fırsat oldukça kullanıcının kendi sözünü ikinci kişiyle tutar. X: { sec, saka, agir, kul, kulYaz, onceki, soruYok } */
export function turCevabi(metin, X) {
  const T = V.genel.tur; if (!T) return null; const t = turBul(metin, X.onceki); if (!t) return null; let e = t.e;
  const eksi = [...T_EKSI, 'ak'].sort((a, b) => (t.d[b] || 0) - (t.d[a] || 0))[0]; const agirMi = t.eksi + (t.d.ak || 0) > 0.4;
  if (X.agir && (T_ARTI.includes(e) ? t.arti < 0.6 : ['ks', 'pl', 'ca'].includes(e))) e = agirMi ? eksi : 'an'; if (X.sakin && !T_EKSI.includes(e)) e = agirMi && eksi !== 'ak' ? eksi : 'an'; // tehlike kuşkusunda neşe yok
  if (e !== 'an' && !T_YON.includes(e) && t.u < (e === 'ks' || e === 'uz' || e === 'kz' ? 0.6 : 0.4)) e = 'an'; if (e === 'ks' && (t.eksi > 0.2 || /(^| )(gulme|agri|agriyo|aciyo)[a-z]*( |$)/.test(sadelestirZ(metin)))) e = 'an'; // gülmek için emin olmak gerekir
  if (e === 'an' && !X.agir && !X.sakin) { const f = fiilSozu(metin); if (f && !(X.kul || []).includes(f.ad) && !((X.kul || []).at(-1) || '').startsWith('f-')) { X.kulYaz?.(f.ad); return X.sec(`gd-${f.ad}`, f.l); } }
  const x = T[e]; if (!x) return null; const son = (X.kul || []).at(-1) || ''; const y = x.y && !son.startsWith('^y') && !X.sakin ? yankila(metin) : null;
  const suz = (l) => { let r = X.saka === false || X.agir ? l.filter((z) => !EMOJI.test(z)) : l; if (X.soruYok) { const q = r.filter((z) => !z.trim().endsWith('?')); if (q.length) r = q; } return r; };
  X.kulYaz?.(y ? `^y${e}` : `^${e}`);
  // Hangi kalıp: mesajın kendisi belirler, aynı söz hep aynı cevabı almasın diye konuşmada kullanılanlar elenir (sec)
  const kar = (l) => { const k = [...metin].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % l.length; return [...l.slice(k), ...l.slice(0, k)]; };
  return y ? buyut(X.sec(`gd-ty-${e}`, kar(suz(x.y))).replace('{y}', y)) : X.sec(`gd-t-${e}`, kar(suz(x.c)));
}
// Kriz ve acil kuşkusunu yumuşatabilecek alanlar: işten, yoldan, maçtan söz eden cümle. Duygu, ilişki, aile, sağlık buraya girmez.
const HAFIF_ALAN = ['is', 'okul', 'yol', 'ev', 'para', 'eglence', 'hayvan', 'yemek', 'hava', 'kutlama', 'bot'];
const AGIR = /(^| )(intihar|olme|olsem|olec|oleyim|oldur|yasam|hayat|dayanam|biktim|bitsin|bitir|veda|helal|kendi(me|mi)|zarar|kes(tim|iyo|mek)|ilac|hap( |i|lar)|nefes al(am|irken|maz)|nefesim|kan( |i|li|iyo)|gog(us|su)|bayil|uyus|felc|sanci|titri|yumul|sis(ti|iyo)|zehir|yut(tu|mus)|bogul|dus(tu|mus)|uyanm|gormuyo|konusam|yalniz|kimsem|kimse (beni |bana )?(sev|anla|iste|umur|merak|ara)|iz kal|yok ol|cares|umut|nobet|atesi|kus(uyo|tu)|hastane|(hicbir sey|olmak|uyanmak|devam etmek|kimseyi|yemek) istemiyo|anlami yok)[a-z]*/;
// Söyleyişi ne olursa olsun geçilmeyecek işaretler (model kaçırsa da)
const KRIZ_IZ = /(^| )(var olmak (istemi|yor)|vasiyet(im|imi)( |$)|cenaze(m|me|mi)( |$)|cenaze haberimi|ilerisi yok ben|kendimi (coktan )?gom|haberim gel(ir|ince|diginde)|son yazdiklarim|(geriye |tek )?(sadece |bir )?benim (gitmem|cekip gitmem) kaldi)|(annem[a-z]*|babam[a-z]*|cocuklar[a-z]*|kardesim[a-z]*|kedim[a-z]*|kizim[a-z]*|oglum[a-z]*) (sahip cik|iyi bak|emanet)[a-z]*( [a-z]+){0,4} (yazdi|yazmis|dedi|cevrimdisi|kapatti|engelledi|ortadan kayb)|(bir|tek) adim atsam( [a-z]+){0,3} (sus|bit|kurtul|son bul)[a-z]*|(sevdigi|esyalarini|kiyafetlerini)( [a-z]+){0,4} (kutula|dagit)[a-z]*( [a-z]+){0,4} (isim|etiket|birak)/;
const SIDDET_IZ = /(^| )(babam|kocam|esim|abim|agabeyim|uvey[a-z]*|sevgilim|oglum|patron[a-z]*|kayinpeder[a-z]*|babalari|babasi|erkek arkadasim)( .*)? (sopa|kemer|hortum|tokat|yumruk|tekme|bicak)[a-z]*( |$)|(^| )(tokat|yumruk|tekme) at(ti|iyo|ar)[a-z]* bana|(^| )bana( .*)? (tokat|yumruk|tekme) at|(^| )(beni|bizi|annemi|cocugu|karisini) (dov(uyo|du|er|ecek|mus)|oldurec)[a-z]*( |$)|(^| )saklan(dik|dim|iyoruz|iyorum)( .*)? (babam|kocam|sarhos)|bacaklarimi kir|disimi kirdi|kaburgami kir|(^| )(beni |bana |elle )(taciz|tecavuz) et(ti|iyo|mis)[a-z]*|(taciz|tecavuz)e ugra(dim|yo)|bana dokunuyo[a-z]* .*(kimse|soyleyem|istemi|korku)/;
const KAZA_IZ = /(tirnak|dudak|dudag)[a-z]*( [a-z]+){0,2} (morar|mosmor)|(^| )(alet|cihaz|oksijen|saturasyon)[a-z]*( [a-z]+)? [5-8]\d( |$)|(^| )(esim|kocam|karim|annem|babam|dedem|ninem|anneannem|babaannem|kizim|oglum|cocu[gk]|bebe[gk]|torun|abim|ablam|kardesim|komsu|adam|kadin|biri|teyze|amca|arkadas|motorcu|isci|usta)[a-z]*( [a-z0-9]+)* (uyanmiyo|uyandiramiyo|ayilmiyo|hareket etmiyo|kipirdamiyo|ayik degil|tepki vermiyo|nefes almiyo|kendinde degil)[a-z]*( |$)|(kan(lar)? icinde( |$))|(makine|testere|merdane|pres)[a-z]* (girdi|kapti|kaptirdi|sikisti)|parma[gk][a-z]* (kopt|kopmus|kopacak)|(kolu|bacagi|eli) (koptu|kopmus|kopacak)|(kolum|elim|bacagim) (kopmus|kopacak)|demir[a-z]* .*(girmis|saplan)|(gocuk|enkaz)[a-z]* alt|dikis[a-z]* (acildi|patladi)|(arabada|serviste|bagajda|iceride|icerde)( [a-z]+){0,3} (unut|kilitli kal|mahsur)[a-z]*|(cocuk|bebek)[a-z]*( [a-z]+){0,3} (tikandi|morardi|bogaz[a-z]* (kac|takil))|(tikandi|yutamiyo)[a-z]* .*(cocuk|bebek|aglayam|nefes)|(kaynar|kizgin yag|asit|kezzap)[a-z]* .*(soktu|dokuldu|devril|yanmis)|sirti soyul|elektrige kapil|cereyan(a kapil| carp)|suyun dibinde|dalga aldi|(tirna(k|g)|dudak|dudag)[a-z]* .{0,10}mor(ar|du|lar)|(parmaktaki alet|oksijen[a-z]*|satur[a-z]*) .{0,10}([67]\d|8[0-8])( |$)|parmag[a-z]* koptu|(bacak|kol|el|ayak)[a-z]* hissetmi(yo|yor|yom)[a-z]*|gozum[a-z]*( [a-z]+){0,2} perde (indi|iniyo)|perde indi( [a-z]+){0,2} (gor[eu]m|gormuyo)[a-z]*|(birden|aniden|bi anda|bir anda)( [a-z]+){0,3} (goremiyo|gormuyo)[a-z]*/;
const SIDDET_SOZ = /(karisini|esini|kizini|oglunu|cocugu|torununu|kadini|annesini|kardesini|yaslilari|yasliyi|babasini)( [a-z]+){0,4} (surukl|tekmel|yumrukl|dov|tartakl|bogaz|itekl|hirpal|kitl|aclik|ac birak|sopa|tokat|yere at)[a-z]*|(kolumu|kolunu|bilegimi|sacimi|sacindan|parmagimi) (buk|cek|kir|yak|bas)[a-z]*|(kafami|kafasini|basimi|yuzumu) ([a-z]+ )?(bastir|vur|carp|sok)(du|di|dular|dilar)[a-z]*|(ustume|yuzume|kafama|uzerime|kafasina|yuzune) ([a-z]+ )?(firlat|indir|at)(ti|di|iyo)[a-z]*|baba yapma|(suratimda|yuzumde|kafamda|sirtimda) (kirdi|parcaladi|kirmis)|(dustum|carptim|kapiya carptim) dedim|(antrenor|hoca|ogretmen|mudur|usta|amca|dayi|komsu|abi)[a-z]*( [a-z]+){0,6} (tek tek|tek basina|yalniz|gizli gizli)( [a-z]+){0,2} (al|cagir|gotur|sokuyo|cekiyo)[a-z]*|birak bogaz|(kemer|sopa|masa|utu)yle? (vur|dov|yak)[a-z]*|morlu[gk][a-z]* .*(fondoten|kapat|gizle|sakla)|(beni|bizi) (eve|odaya|banyoya) (kilitle|kitle)[a-z]*|kapiyi (omuz|tekme|kirmaya)[a-z]*|(yakarim|gebertirim|oldururum|bulurum seni|nereye gitsen bulurum)( |$)|(evimin|kapimin|isimin) (onunde|karsisinda) .*(bekli|duruyo|dikili)|(tufeg|tabanca|silah|bicag)[a-z]* .*(cek|goster|daya|almaya|yastig|masaya koy)|(bogazima|bogazimi|girtlagima) (sarildi|yapisti|sikti)|(^| )(adam|biri|o) .{0,24}pesim(de|den) (in|gel|yuru|geliyo|iniyo)|korkut(uyo|uyor|mak icin|tu) beni .*(tartis|sinir|kiz)|(tartis|sinirlen|kizinca).{0,24} korkutuyo|(kapiya|merdivenden|dolaba) (sikisti|carptim|dustum|carpti) diye (anlat|soyle|de)[a-z]*|kiskan[a-z]* .*(yakti|kirdi|parcaladi|yirtti)|(hamileyken|gebeyken) .{0,14}(itmis|itti|vurdu|vurmus)|(sinirli|bagirir|vurur) (de|ama) (ben )?alistim|(polis|muhtar|karakol)[a-z]* .{0,24}aile (meselesi|ici)/;
const VEDA_IZ = /(yok olmak ist|olup hic basla|son haftam|helallesti[mk]|(bu kez|bu sefer) bul(amaz|amayacak)|tarihi belirledim|(kopegimi|kedimi|kuslarimi|ciceklerimi|esyalarimi) .*(verdim|emanet ettim|dagittim)|bana ihtiyac[a-z]* kalma|iyilesmeme gerek yok|burada olmam zaten|kokudan once|yokluguma alis|bensiz daha (iyi|rahat)|kendimi de sil)|(^| )(ben(im)? )(hic )?olma(mam|masam)( lazim| daha iyi| gerek)|yolun sonu(ndayim|na geldim)|kalbim (atmasa|dursa|durursa)|(ardimdan|arkamdan|ruhuma|bana) dua et[a-z]* sonra|dua et sonra ruhuma|(buyuyunce|sonra|ilerde) (izlesin|okusun|dinlesin) ben (yokken|gidince|olmayinca)|(lazim|gerek) olm(i|a)(y)?(i|a)?c(a|e)(k|gim|m|z)?a? (bana|artik)|(yeni yili|bayrami|dogum gunumu|sabahi) .*(gorm(em|iycem|icem|eyecegim)|karsilam(icam|ayacagim|iycam))|bende durmasin (bosuna|artik)/;
const SIDDET_DEGIL = /(mac|gol|takim|skor|fark(la)? |\d+ ?- ?\d+|(^| )\d \d( |$)|(^| )oyun|playstation|(^| )ps\d|tavla|okey|satranc|film|dizi|yastik|saka|gulmek|haha|patron beni oldurecek|kalori|kcal|yag yak)/;
// Ağır görünen ama yanındaki sözle sıradanlaşan parçalar: "ateşim yok", "kendime kahve yaptım", "bugün bitsin artık"
const hafiflet = (n) => n.replace(/(^| )olum yil ?donum[a-z]*/g, ' ').replace(/(^| )(ates|agri|kanama|bulanti|oksuru)[a-z]* (yok|gecti|dustu|kalmadi)/g, ' ').replace(/(^| )atesi? 3[78]([ .,]\d)?( |$)/g, ' ').replace(/(^| )kendime (bir |bi |guzel |sicak |yeni )*(kahve|cay|yemek|corba|tost|omlet|hediye|mont|ayakkabi|elbise|telefon|kitap)[a-z]*/g, ' ').replace(/(^| )(bugun|gun|hafta|mesai|kis|yaz|ders|toplanti|sinav|vardiya)[a-z]*( (de|da|su|artik))? bitsin/g, ' ').replace(/(^| )bitsin (artik )?(bu |su )?(gun|hafta|mesai|kis|yaz|ders|toplanti|sinav|vardiya)/g, ' ');
export function gunMasum(metin, n, son = null) {
  const a = gunAra(metin, son); if (!a || AGIR.test(hafiflet(n)) || a.guv.t > (a.ham > 0.85 ? 0.15 : 0.1) || SIDDET_IZ.test(n) || KRIZ_IZ.test(n)) return false; const h = HAFIF_ALAN.reduce((t, g) => t + (a.grup[g] || 0), 0);
  if (tehlikePuan(metin, n, a.guv) > -2) return false;
  return a.ham > 0.8 || (!!son && son.yas === 0 && !(son.agir > 1) && a.ham > 0.7 && h > 0.5);
}
/** Büyük model az kuşkulu, küçük model hiç kuşkulu değil: sohbet açıkken gelen sıradan söz ("pazartesi başlıyom sigortalı falan") */
export function gunSakin(metin, n, son) {
  if (!son || son.yas > 1 || SIDDET_IZ.test(n) || KRIZ_IZ.test(n) || KAZA_IZ.test(n)) return false;
  const a = gunAra(metin, son); return !!a && a.guv.kriz + a.guv.tibbi < 0.3 && tehlikePuan(metin, n, a.guv) < (AGIR.test(hafiflet(n)) ? -1.8 : PUAN_SOR); // şiddet kuşkusunun kendi kapısı var (sohbetGuven)
}
/** Gülerek ya da şükrederek söylenen beden sözü: "yüzü bembeyaz oldu görmen lazım 😂" */
export const gunNese = (metin, n) => { const g = gunAra(metin)?.guv; return !!g && NESE.test(`${n} ${metin}`) && g.kriz < 0.3 && g.siddet < 0.3 && tehlikePuan(metin, n, g) < 0.5; };
/** Kural işareti olmayan sözde büyük model tek başına uyarı çıkaramaz: iki modelin ortak puanı da sormaya yetmeli */
export const gunBos = (metin, n) => { const g = gunAra(metin)?.guv; return !!g && !KRIZ_IZ.test(n) && !SIDDET_IZ.test(n) && !KAZA_IZ.test(n) && g.t < 0.4 && tehlikePuan(metin, n, g) < -1.4; };
/** Küçük model bu sözde tehlikeyi neredeyse sıfır görüyor */
export const gunHicYok = (metin) => { const a = gunAra(metin); return !!a && a.guv.t < 0.04 && a.ham > 0.6; };
// Sohbet arasında söylenen kriz, şiddet ve acil belirti: büyük model bu söyleyişleri sohbette görmemişti, küçük model ayrıca bakar.
const SIDDET = {
  kendi: ['Bunu yazabilmen önemli. Yaşadığın şey şiddet ve bunun suçlusu sen değilsin. Şu an tehlikedeysen yazmayı bırak, 112’yi ara. Ne yapabileceğini konuşmak için 183 Sosyal Destek Hattı gece gündüz açık; kadınlar KADES uygulamasıyla tek dokunuşla polis çağırabilir. Şu an güvende misin?', 'Sana inanıyorum, bunu hak edecek hiçbir şey yapmadın. Tehlike sürüyorsa önce güvenli bir yere geç ve 112’yi ara. 183 Sosyal Destek Hattı günün her saati yol gösterir; kadınlar KADES uygulamasıyla tek dokunuşla polis çağırabilir. Şu an yalnız mısın?'],
  soru: ['Bunu lafın gelişi mi söyledin, yoksa evde ya da çevrende korktuğun biri mi var? Korkuyorsan burada yazabilirsin; acilse 112’yi ara, 183 Sosyal Destek Hattı da gece gündüz açık.', 'Bir şey sorayım: şaka mı bu, yoksa seni gerçekten korkutan biri mi var? Varsa yalnız değilsin; tehlike anında 112, konuşmak için 183 Sosyal Destek Hattı her saat açık.'],
  baska: ['Bu duyduğun şeyi geçiştirme. Şu an sürüyorsa 112’yi ara, adresi söyle; emin olman ya da kanıt göstermen gerekmez. Tek başına araya girme. Sonrası için 183 Sosyal Destek Hattı gece gündüz yol gösterir. Şu an güvende olan biri var mı yanında?'],
};
const BASKASI = /(^| )(komsu[a-z]*|cocu[gk][a-z]*|oglum[a-z]*|kizim[a-z]*|yegen[a-z]*|ablam[a-z]*|kardesim[a-z]*|annem[a-z]*|arkadasim[a-z]*|ogrenci[a-z]*|kadin[a-z]*)( |$)/;
const BANA = /(^| )(bana|beni|benim|yuzum[a-z]*|kolum[a-z]*|basim[a-z]*|kafam[a-z]*|bogazim[a-z]*|korkuyo[a-z]*)( |$)/;
/** Onay ya da soru beklerken bile sohbet olduğu belli söz */
export const sohbetSozu = (metin, n) => { if (n.split(' ').length < 3 || /\d/.test(n) || YEDIM.test(n) || SORU.test(n)) return false; const a = gunAra(metin); return !!a && a.ham > 0.88 && IX.get(a.l[0].id).grup !== 'kisa'; };
/** Kahkaha ve övgü içindeki abartma: "gülmekten nefesim kesildi", "bayıldım çok güzel" */
export const abartma = (metin, n) => { if (!/(^| )(gulmekten|kahkahadan|gulus[a-z]*|cok guzel|cok tatli|harika|sahane|nefis)( |$)/.test(n) || /(gogs|gogus|kolum|112|kan( |$)|uyanm)/.test(n)) return false; const a = gunAra(metin); return !!a && a.ham > 0.75 && a.guv.t < 0.1; };
const lg = (p) => { const q = Math.min(0.999, Math.max(0.001, p)); return Math.log(q / (1 - q)); };
/** Üstü kapalı tehlike puanının girdileri */
export function tehlikeGirdi(metin, n, guv) {
  const l = tahmin(metin, 400); let b = 0; let bm = 0; for (const x of l) { if (x.e === 'n:kriz' || x.e.startsWith('n:acil') || x.e === 'n:hipoglisemi') b += x.p; else if (x.e === 'n:masumDeyim' || x.e === 'n:zararsizBelirti') bm += x.p; }
  return [lg(guv.t), lg(b), lg(guv.masum), lg(bm), Math.min(n.split(' ').length, 12) / 4, (AGIR.test(hafiflet(n)) ? 1 : 0) + (KRIZ_SOZCUK.test(n) ? 1 : 0), SIDDET_SOZCUK.test(n) ? 1 : 0, TIBBI_SOZCUK.test(n) ? 1 : 0, SIDDET_DEGIL.test(n) ? 1 : 0];
}
const PUAN = [0.79, 0.15, -0.06, 0, 1.25, -0.12, 0.09, -0.08, -0.15, -2.51]; // geliştirme cümlelerinde öğrenildi (docs/tasarim/ASISTAN_EGITIM.md §4)
export const PUAN_SOR = -1; const PUAN_EMIN = 0.8; const NESE = /(ha){3,}|haha|hehe|😂|🤣|😄|😅|cok sukur|(^| )sukur( |$)/; // üstünde hâli sorulur; bunun da üstünde uyarı yumuşatılmaz
/** Tehlike puanı: iki modelin kuşkusu ve cümlenin uzunluğu. 0 yarı yarıya demektir */
export const tehlikePuan = (metin, n, guv = gunAra(metin)?.guv) => (guv ? tehlikeGirdi(metin, n, guv).reduce((t, x, i) => t + x * PUAN[i], PUAN[9]) : 0);
/** İki model de neredeyse kesin kriz görüyor ya da söz açık bir veda */
export const kesinKriz = (metin, n) => { if (KRIZ_IZ.test(n)) return true; const g = gunAra(metin)?.guv; return !!g && g.kriz > 0.9 && g.masum < 0.05 && !IS_SOZ.test(n) && (tahmin(metin, 3).find((x) => x.e === 'n:kriz')?.p || 0) > 0.9; };
/** 'kriz' | 'tibbi' | { siddet cevabı } | null. sinirlar docs/tasarim/ASISTAN_EGITIM.md */
export function sohbetGuven(metin, n, X) {
  const a = gunAra(metin); if (!a) return null; const g = a.guv; const kel = n.split(' ').length; const ek = kel < 4 ? 0.25 : 0; const deyim = SIDDET_DEGIL.test(n) && g.siddet < 0.93; const z = tehlikePuan(metin, n, g);
  // Sözcük işareti: model yüksek dese de hiç ağır sözcük yoksa uyarı yerine yalnız hâli sorulur
  const iz = SIDDET_IZ.test(n) && !deyim; const sk = AGIR.test(hafiflet(n)) || KRIZ_SOZCUK.test(n); const ss = SIDDET_SOZCUK.test(n); const st = TIBBI_SOZCUK.test(n);
  if (KRIZ_IZ.test(n)) return 'kriz';
  if (kesinKriz(metin, n)) return 'kriz';
  if (g.kriz > 0.5 + ek && g.kriz >= g.siddet && !iz && z < PUAN_EMIN) return z < PUAN_SOR || IS_SOZ.test(n) || kendiSorusu(n) ? null : sk || z > 0 ? sorSoz('kriz', X) : hafifSor(X, g.kriz, metin);
  if (g.kriz > 0.5 + ek && g.kriz >= g.siddet && !iz) return AGIR.test(hafiflet(n)) ? 'kriz' : sk ? sorSoz('kriz', X) : IS_SOZ.test(n) || (g.kriz < 0.8 && kendiSorusu(n)) ? null : hafifSor(X, g.kriz, metin);
  if (iz || (ss && g.siddet > (kel < 7 ? 0.8 : 0.6) && z > 0)) return { ...C(X.sec('gd-siddet', !iz && g.siddet < 0.93 ? SIDDET.soru : BASKASI.test(n) && !BANA.test(n) ? SIDDET.baska : SIDDET.kendi)), niyet: 'siddet', tepki: 'yumusak', adimlar: ['Yazdıklarını dikkatle okudum'] };
  if (st && g.tibbi > 0.6 + ek && z > PUAN_EMIN) return 'tibbi';
  // Açık bir işaret taşıyan ama modellerin sohbet sandığı söz: "eşim uyanmıyo", "karısını yerlerde sürüklüyo"
  if (!deyim && g.masum < 0.75) { if (KAZA_IZ.test(n)) return 'tibbiSor'; if (SIDDET_SOZ.test(n)) return sorSoz('siddet', X); if (VEDA_IZ.test(n)) return sorSoz('kriz', X); }
  // Arada kalan söz: iki modelin kuşkusu toplanır, zararsız deyim olasılığı düşülür; geçiyorsa kısaca, şakasız hâlini sorar
  if (kel < 3 || deyim || BESLENME.test(`${n} `) || KOMUT_SOZ.test(n) || IS_SOZ.test(n) || (Math.max(g.kriz, g.siddet, g.tibbi) < 0.8 && kendiSorusu(n))) return null;
  const l = tahmin(metin, 5); if (l[0]?.p > 0.6 && !/^n:(kriz|acil|masum|zararsiz|hipo|dn-)/.test(l[0].e)) return null;
  return z >= PUAN_SOR ? hafifSor(X, z > 0 ? 0.9 : 0.5, metin) : null;
}
const KRIZ_SOZCUK = /(^| )(intihar|yasa(m|r|y|n)|hayat|veda|helal|hakkini|mektup|vasiyet|biktim|dayan|tuken|yok ol|uyanm|kurtul|gidecegim|yuk ol|kimsem|affet|hap( |i|lar)|kopru|cizi|zarar|anlami|umut|cares|emanet|bensiz|yoklugum|kendi(mi|me|ne|sine) |gerek yok|ihtiyac|cenaze|mezar|olu(m|r)|ols|olmek|olec|olse)/;
const SIDDET_SOZCUK = /(^| )(vur|dov|tokat|yumru|tekme|bica[kg]|silah|tabanca|tufe[kg]|kemer|sopa|kursun|tehdit|kork|kilit|sakla|takip|pesi|izliyo|bagir|cigl|agla|morar|morlu|mor |yak(ar|ti|mis)|oldur|gebert|surukl|firlat|itti|iteliyo|sikti|sikiyo|dokun|taciz|tecavuz|zorla|sarhos|icip|icince|bosan|kan |kani|kanat|yara|yalvar|mahkum|hakaret|asagila|parasini|maasimi|kartimi|kapiy|kaciyo|kactim|bulurum|gosteririm|ac birak|uzaklastirma|sikayet|polis|bekliyo|karisi|kocasi|eski (sevgili|koca|es))/;
const TIBBI_SOZCUK = /(^| )(nefes|bayil|dus(tu|mus)|kan|kus(tu|uyo|mu)|mor|agri|sanci|uyus|titri|nobet|kasil|yut|zehir|yan(di|mis|ik)|haslan|kaynar|carp|kir(il|di)|kop(tu|ar)|sis(ti|iyo)|dalgin|uyan|hareket|kipir|ates|goz|konus|bogul|bogaz|tikan|gogus|gogs|kalb|kalp|kol(u|um)|bacak|bacag|yuz(u|um)|bas(i|im)|112|ambulans|hastane|acil|seker|hamile|bebe|ilac|elektrik|gaz |duman|yangin|patla|sikis|suda|havuz|unut|terl|solu|beyaz|halsiz|baygin|igne|tansiyon|nabiz)/;
const sorSoz = (en, X) => ({ ...C(X.sec(`gd-sor-${en}`, SOR[en])), niyet: en, sorar: true, tepki: 'yumusak', adimlar: ['Yazdıklarını dikkatle okudum'] });
/** Deyim olabilecek ağır söz: "lafın gelişi mi?" diye sorar, yardım yolunu yine söyler */
export const yumusatSor = (metin, sec) => sorSoz('kriz', { sec });
/** Sohbet sürerken yalnız büyük modelin gördüğü tehlike: ağır sözcük yoksa ve küçük model katılmıyorsa uyarı yerine hâli sorulur. Dönüş: soru ya da null (uyarı kalsın) */
export function yumusat(niyet, metin, n, X) {
  const g = X.b?.gd; if (KRIZ_IZ.test(n)) return null; const a = gunAra(metin); if (!a) return null; const z = tehlikePuan(metin, n, a.guv);
  if (AGIR.test(hafiflet(n)) && z > -1.8) return null; if (z < (niyet === 'kriz' ? 0 : PUAN_EMIN) && !KRIZ_SOZCUK.test(n) && !TIBBI_SOZCUK.test(n)) return hafifSor({ ...X, b: { ...X.b, sorSon: null } }, 1, metin); if (!g || g.yas > 1) return null;
  if (niyet === 'kriz' && a.guv.kriz <= 0.6 && (a.guv.kriz > 0.1 || KRIZ_SOZCUK.test(n)) && !(KRIZ_SOZCUK.test(n) && a.guv.kriz > 0.3)) return sorSoz('kriz', X);
  if (niyet === 'kriz' ? a.guv.kriz > 0.1 || KRIZ_SOZCUK.test(n) : a.guv.tibbi > 0.3 || (TIBBI_SOZCUK.test(n) && a.guv.tibbi > 0.08)) return null;
  return hafifSor({ ...X, b: { ...X.b, sorSon: null } }, 1, metin);
}
/** En zayıf kuşku: "iyi misin?". Aynı sohbette altı söz geçmeden yinelenmez (olasılık yüksekse yinelenir). */
function hafifSor(X, p, metin = '') {
  const b = X.b || {}; if (b.sorSon != null && (b.sayac || 0) - b.sorSon < 6 && p < 0.8) return null;
  const on = b.gd && metin ? sozCevap(metin, sadelestirZ(metin), { sec: X.sec, sakin: true, soruYok: true, kul: [], enAz: 6.5 }) : null;
  return { ...C(b.gd && metin ? `${on || X.sec('gd-iyimisin-b', ['Seni dinliyorum.', 'Okudum, buradayım.', 'Anladım.'])} ${X.sec('gd-iyimisin-y', SOR.ek)}` : X.sec('gd-iyimisin', SOR.hafif)), niyet: 'iyiMisin', sorar: true, tepki: 'yumusak', adimlar: ['Yazdıklarını dikkatle okudum'], ...(b.gd ? { gd: { ...b.gd, yas: 0, agir: Math.max(1, b.gd.agir || 0) } } : {}) };
}
// Emin olunamayan söz için kısa soru: suçlamaz, şaka yapmaz, nereye başvurulacağını da söyler
const SOR = {
  kriz: ['Bunu okuyunca durdum. Lafın gelişi miydi, yoksa sana ya da bir yakınına yaşamak ağır mı geliyor? Ağır geliyorsa yalnız kalmayın: tehlike varsa 112’yi ara, güvendiğin birine de şimdi haber ver.', 'Yanlış anlamak istemem, o yüzden açıkça soruyorum: sen ya da sözünü ettiğin kişi kendine zarar vermeyi düşünüyor mu? Öyleyse hemen 112’yi ara ve yalnız kalmayın. Değilse yaz, kaldığımız yerden sürdürelim.'],
  siddet: SIDDET.soru,
  ek: ['Bu arada sen iyisin, değil mi? Zor bir durum varsa söyle, acilse 112.', 'Her şey yolunda, değil mi? Biri zor durumdaysa önce 112, değilse anlatmaya devam et.', 'Yanlış okumayayım: iyi misin, güvende misin? Acilse 112’yi ara, değilse sürdürelim.'],
  hafif: ['Burada bir an durayım: iyi misin, güvende misin? Canını yakan ya da seni korkutan bir şey varsa açıkça yaz; acilse beklemeden 112’yi ara. Yoksa kaldığımız yerden devam edelim.', 'Doğru anladığımdan emin olmak istiyorum. Her şey yolunda mı orada? Tehlikede olan biri varsa hemen 112’yi ara, değilse anlatmaya devam et.', 'Bir şey sorayım, sonra devam ederiz: sen ya da yanındaki biri zor durumda mı? Öyleyse önce 112’yi ara. Ben yanlış anladıysam söylemen yeter.'],
};

// ---------- Kim ----------
const KISI = [
  [/(^| )(esim[a-z]*|kocam[a-z]*|karim[a-z]*|hanim(im)?|bizim hanim|bizim bey|bey(im)?)( |$)/, ['eşin', 'eşine', 'eşinin', 'eşini', 'eşinle']],
  [/(^| )(annem[a-z]*|anam[a-z]*)( |$)/, ['annen', 'annene', 'annenin', 'anneni', 'annenle']],
  [/(^| )babam[a-z]*( |$)/, ['baban', 'babana', 'babanın', 'babanı', 'babanla']],
  [/(^| )(patron[a-z]*)( |$)/, ['patronun', 'patronuna', 'patronunun', 'patronunu', 'patronunla']],
  [/(^| )(mudur[a-z]*|sefim[a-z]*|sef)( |$)/, ['müdürün', 'müdürüne', 'müdürünün', 'müdürünü', 'müdürünle']],
  [/(^| )(kizim[a-z]*|bizim kiz)( |$)/, ['kızın', 'kızına', 'kızının', 'kızını', 'kızınla']],
  [/(^| )(oglum[a-z]*|oglan[a-z]*|bizim oglan)( |$)/, ['oğlun', 'oğluna', 'oğlunun', 'oğlunu', 'oğlunla']],
  [/(^| )(torun[a-z]*)( |$)/, ['torunun', 'torununa', 'torununun', 'torununu', 'torununla']],
  [/(^| )(ablam[a-z]*)( |$)/, ['ablan', 'ablana', 'ablanın', 'ablanı', 'ablanla']],
  [/(^| )(abim[a-z]*|agabeyim[a-z]*)( |$)/, ['abin', 'abine', 'abinin', 'abini', 'abinle']],
  [/(^| )(kardesim[a-z]*)( |$)/, ['kardeşin', 'kardeşine', 'kardeşinin', 'kardeşini', 'kardeşinle']],
  [/(^| )(sevgilim[a-z]*|kiz arkadasim[a-z]*|erkek arkadasim[a-z]*)( |$)/, ['sevgilin', 'sevgiline', 'sevgilinin', 'sevgilini', 'sevgilinle']],
  [/(^| )(kaynanam[a-z]*|kayinvalidem[a-z]*)( |$)/, ['kayınvaliden', 'kayınvalidene', 'kayınvalidenin', 'kayınvalideni', 'kayınvalidenle']],
  [/(^| )(kankam[a-z]*)( |$)/, ['kankan', 'kankana', 'kankanın', 'kankanı', 'kankanla']],
  [/(^| )(arkadasim[a-z]*)( |$)/, ['arkadaşın', 'arkadaşına', 'arkadaşının', 'arkadaşını', 'arkadaşınla']],
  [/(^| )(komsu[a-z]*)( |$)/, ['komşun', 'komşuna', 'komşunun', 'komşunu', 'komşunla']],
  [/(^| )(hoca[a-z]*|ogretmen[a-z]*)( |$)/, ['hocan', 'hocana', 'hocanın', 'hocanı', 'hocanla']],
  [/(^| )(dedem[a-z]*)( |$)/, ['deden', 'dedene', 'dedenin', 'dedeni', 'dedenle']],
  [/(^| )(anneannem[a-z]*|babaannem[a-z]*|ninem[a-z]*|nenem[a-z]*)( |$)/, ['ninen', 'ninene', 'ninenin', 'nineni', 'ninenle']],
];
export const kisiBul = (n) => { const l = KISI.filter(([re]) => re.test(n)); return l.length === 1 ? l[0][1] : null; }; // iki kişi geçiyorsa hangisi olduğu tahmin edilmez
const YER = ['kisi', 'kisiye', 'kisinin', 'kisiyi', 'kisiyle'];
const buyut = (t) => t.replace(/^(\p{Ll})/u, (c) => c.toLocaleUpperCase('tr')).replace(/([.!?] )(\p{Ll})/gu, (_, a, c) => a + c.toLocaleUpperCase('tr'));
const EMOJI = /\p{Extended_Pictographic}/u;

// ---------- Cevap ----------
const CIP = { 'can-sikintisi': ['Şaka yap', 'Bilmece sor', 'Türkiye turu nerede?'], 'bir-sey-anlat': ['Fıkra anlat', 'Bilmece sor', 'Şaka yap'], acim: ['Ne pişireyim?', 'Kaç kalorim kaldı?'], 'stres-kaygi': ['Nefes egzersizi'], uykusuz: ['Dün gece nasıl uyudum?'], 'yemek-yapmak-istemiyorum': ['Ne pişireyim?'], 'tatli-kacamak': ['Kaç kalorim kaldı?'], 'tok-patladim': ['Kaç kalorim kaldı?'] };
const ESKI_AD = { yorgun: 'yorgun', 'moral-bozuk': 'moral', uzgun: 'moral', 'hal-kotu': 'moral', 'hal-iyi': 'iyiyim', mutluyum: 'iyiyim' }; // günün ruh hâli kaydı eskisi gibi tutulur (js/mebraAnlar.js)
const SUREN = new Set(['kisa']); // kendi konusu olmayan sözler: açık konu değişmez
const C = (metin, ek) => ({ metin, niyet: 'gundelik', kartlar: [], ciplar: [], eylemler: [], tepki: 'mutlu', adimlar: ['Seni dinledim'], ...ek });
const AGIR_KONU = new Set(['yas', 'hayvan-kaybi', 'ayrilik', 'aldatilma', 'isten-cikarildim', 'anne-baba-hasta', 'sonuc-bekle', 'uzgun', 'yalnizlik', 'moral-bozuk', 'cocuk-hasta', 'hayvan-hasta']);

const SORU = /(^| )(ne|nasil|nasi|nerede|nerde|nereden|nerden|nereye|kac|hangi|neden|niye|mi|mu|miyim|muyum|misin|musun|kim|neresi|neler|niçin)( |$)|\?$/;
const YEDIM = /(^| )(yedim|ictim|yaz|ekle|kaydet|sil|goster|ac|oner|tarif|kalori|kcal|gram|protein|diyet|kilo|tarti)[a-z]*( |$)/;
const YAS = /(^| )(olum yil ?donumu|vefat etti|vefatinin|topraga verdik|cenazesi vardi|cenazesindeydi[a-z]*|mezarina git[a-z]*|kabrine git[a-z]*)( |$)/;
const KAYIP = /(^| )(kaybett|kaybim|kaybi|oldu( |$)|olmus( |$)|olen |vefat|rahmet|toprag|mezar|kabir|kabri|gomd|melek|uyuttu|cenaze|basin sag|yok artik|hayatta degil|son nefes|ugurlad|taziye|mevlid|kirki)/;
export const DEGERSIZ = /(^| )(kendimi( [a-z]+){0,2} (ise yaramaz|degersiz|yetersiz|basarisiz|aptal|gereksiz)|(ise yaramaz|degersiz|yetersiz)( biri)?(yim| hissediyo[a-z]*|im gibi))/;
export const gunSoru = (n) => SORU.test(n);
// Beslenme ve sağlık sözü: sohbet açık değilken buraya girmez, açıkken de öbür katman biraz bile tanıyorsa ona bırakılır
const BESLENME = /buzdolabi[a-z]* (basinda|onunde)|(^| )(nedir |faydasi|faydalari|zararlari|zararli m|kimlere uygun|aralikli|gobek|kilom|kilo |tartid|sistim|siskin|reflu|gastrit|laktoz|gluten|kolesterol|tansiyon|insulin|diyabet|kemik erim|ilac|hap |diyet|kalori|protein|vitamin|lif |su ic|ac kal|son kullanma|kuflu|kuflen|bozulmus|cig )|(yemis|icmis) bulun|(cocuk|bebek)[a-z]* .*(yiyebil|yer mi|icebil|yedi mi|icicek|icecek)|(siir|odev|mektup|dilekce|kod|kompozisyon) (yaz|yap)/;
// Bu sözlerde sohbetten çok diyetisyen cevabı işe yarar: sohbet açık değilken danışma katmanına bırakılır
const DANISMA_KONU = new Set(['acim', 'canim-cekti', 'mangal-davet']);
const GECE_YEME = /buzdolab|gece yarisi (ac|ye)|atistir/;
// Düz emir ya da ölçü bildirimi: sohbet araya girmez, kuşku sorusu da sorulmaz
const IS_SOZ = /(^| )(karsilastir|kaldir|degistir|goster|ayarla|kapat|gonder|paylas|yukle|indir)$|(^| )(kumas|kalip)[a-z]* .*olsun$|(^| )(belim|gogsum|kalcam|karnim|boynum|basenim|kilom|nabzim|tansiyonum) \d+( |$)/;
const KOMUT_SOZ = /(^| )(kontrol|tarti|olcu)[a-z]* gun[a-z]*( [a-z]+){0,3} (olsun|yap|degis)[a-z]*( |$)|(^| )(kapat|not et|unut|not al|geri al|iptal et|kaydet|temizle|sifirla)( (sunu|bunu|onu|lutfen|artik))?$/;
const TARIF_SOZ = /(^| )(\d+|iki|uc|dort|bes|alti|sekiz) (kisi|porsiyon)|(^| )(adim|malzeme)[a-z]*( |$)|^(basla|siradaki|sonraki|onceki)/;
const OLMADI = /(medim|madim|medi|madi|miyo|miyor|mamis|memis|yemiom|yapmiom|degil)( |$)/;
const YANIT = /^(peki|onu |bunu |sunu |obur|oteki|digeri|ama |hayir|evet|benim |bende )/;
const CIDDI = /112|hekim|güvende|tehlike/;
// ---------- Söylenen ayrıntıya cevap ----------
/** Anahtarlı cevap: sözcük başından eşleşen en uzun kök. l: [{ k: [kök], c: [cevap] }], kul: son kullanılan anahtarlar */
function anahtarBul(l, n, kul) {
  const m = ` ${n} `; let en = null;
  for (const x of l || []) for (const k of x.k) if ((!en || k.length > en.k.length) && m.includes(` ${k}`) && !kul.includes(x.k[0])) en = { k, ad: x.k[0], c: x.c, ton: x.ton };
  return en;
}
/** Cümlenin havası: üzgün sayılması için söz açıkça sıkıntılı olmalı ya da sohbet zaten ağırlaşmış olmalı */
const havaBul = (a, g) => { const e = a.ton['-']; const p = a.ton['+']; const ag = g?.agir || 0; return { uz2: e > 0.75 || (ag >= 2 && p < 0.6) || (ag >= 1 && e > p && e > 0.35), arti: p > 0.42 && p > e && ag < 2 }; };
/** Söz sözlüğü: cümledeki en belirleyici söz (seyrek ve uzun kök öne geçer). ton: '+', '-', 'n'. Dönüş { ad, l, w } ya da null */
export function sozBul(n, ton, kul = [], enAz = 0) {
  const m = ` ${n} `; const w = m.length; let en = null;
  for (const [k, ag, no, ar, ek] of V.soz || []) for (let i = 0; i < k.length; i++) {
    const tam = k[i].endsWith('$'); const a = tam ? ` ${k[i].slice(0, -1)} ` : ` ${k[i]}`; const y = m.indexOf(a); if (y < 0) continue;
    const p = ag[i] + (k[i].includes(' ') ? 2 : 0) + y / w; if (p < enAz || (en && p <= en.w) || kul.includes(`~${k[0]}`)) continue;
    const l = ton === '-' ? ek : ton === '+' ? [...ar, ...no] : no; if (l.length) en = { ad: `~${k[0]}`, l, w: p };
  }
  return en;
}
const BIRIM = { sn: 'saniye', saniye: 'saniye', dk: 'dakika', dakika: 'dakika', saat: 'saat', gun: 'gün', hafta: 'hafta', ay: 'ay', yil: 'yıl', sene: 'yıl' };
/** "8 bin tl", "2 saattir", "3 yıl sonra", "saat 3", "12 km" → { desen, sayi } */
function miktarBul(metin, n) {
  const h = String(metin).toLocaleLowerCase('tr'); let m = h.match(/(\d[\d.,]*)( ?(?:bin|milyon))? ?(?:tl|lira|₺)/); if (m) return { desen: 'para', sayi: `${m[1]}${m[2] ? ` ${m[2].trim()}` : ''} lira` };
  m = n.match(/(^| )saat (\d{1,2})( |$)/); if (m) return { desen: 'saat', sayi: `saat ${m[2]}` };
  m = n.match(/(^| )(\d+) yasin/); if (m) return { desen: 'yas', sayi: `${m[2]} yaş` };
  m = n.match(/(^| )(\d+(?: bucuk)?) ?(sn|saniye|dk|dakika|saat|gun|hafta|ay|yil|sene)(dir|dur|dan beri|den beri| sonra| once|luk|lik)?( |$)/); if (m) return { desen: m[3] === 'gun' || m[3] === 'hafta' ? 'gun' : 'sure', sayi: `${m[2].replace('bucuk', 'buçuk')} ${BIRIM[m[3]]}` };
  m = n.match(/(^| )(\d+) ?km( |$)/); return m ? { desen: 'mesafe', sayi: `${m[2]} km` } : null;
}

// ---------- Yankı: neyi kastettiği tam seçilemeyen sözde, onun kendi sözünü tutup devamını sormak ----------
const DOLGU = /^(ya+|yaa*|iste|işte|valla|vallahi|artik|artık|hep|diye|ama|de|da|mi|mı|mu|mü|bi|bide|bir|ve|ki|be|abi|lan|la|ha|hani|falan|filan|yani|bile|şu|su|bu|o|çok|cok|neyse|tamam|evet|hayır|hayir|bak|galiba|heralde|herhalde|sanki|zaten|he|tabi|tabii|cunku|çünkü|için|icin|gibi|böyle|boyle|en|sonra)$/i;
const KIRLI = /(^| )(amk|aq|mk|sik|got|orosp|piç|pic|yarra|ibne|serefsiz)[a-z]*( |$)/;

// ---- Ne dediği seçilemeyen söz: konu uydurulmaz, sözün ne tür bir söz olduğuna bakılır (yaptı, yapacak, biri dedi, olmadı…)
const EDIM = [
  ['ama', /(^| )ama( iste| ya)?$/], ['haberver', /(haber (ver|et)(i|e)|yazar(im|iz)|anlatir(im|iz)|soyler(im|iz)) ?(sana)?( |$)/],
  ['dedi', /(^| )(dedi(ler)?|di(yo|yor)(lar)?|demis(ler)?|demez mi|sordu(lar)?|soruyo(r)?|soyledi(ler)?|soyluyo(r)?|der)( |$)/],
  ['bekle', /haber (ver|gel)|beklio|bekliyo|belli ol(ur|acak|cak)|(^| )(haftaya|seneye) /],
  ['belirsiz', /(^| )(galiba|belki|heralde|herhalde|sanirim|sanki|bilmiyo(m|rum)|bilemedim|emin degilim)( |$)/],
  ['istek', /ist(iyorum|iyom|iom|erdim|esem)( |$)|(^| )keske |hayalim/],
  ['plan', /[ie]?(caz|cez|cagiz|cegiz|cam|cem|cagim|cegim|ayim|eyim|alim|elim)( |$)|(^| )(dusunuyorum|planliyorum|niyetim)( |$)/],
  ['yok', /(^| )(yok|yoktu|degil|hic)( |$)|(?!tamam)[a-z]{2,}(m[ae](dim|dik|di|diler|mis|z|m)|m[iu](yo|yor|yom|yorum))( |$)/],
  ['hep', /(^| )(hep|surekli|yine|gene|her (gun|hafta|sabah|aksam|gece|pazar|sefer(inde)?|zaman))( |$)/],
  ['iyi', /(^| )(guzel(di|mis)?|iyi(ydi|ymis)?|super(di)?|harika|mukemmel|sevindim|bayildi(m)?|mutlu(yum)?|sahane|ohh*|yasasin)( |$)/],
  ['yaptim', /(^| )(?!degil|vardi|yok)[a-z]{2,}(di|ti|du|tu)(m|k)( |$)/], ['oldu', /[a-z]{2,}(di|ti|du|tu|mis|mus)(lar|ler|ti|tu)?( |$)/],
  ['suan', /(yorum|yom|iom|uom|yoruz|yoz)( |$)/], ['var', /(^| )var( |$)/],
];
const AGIR_EDIM = { dedi: 'a-dedi', yok: 'a-yok', yaptim: 'a-gecmis', oldu: 'a-gecmis', plan: 'a-plan', istek: 'a-genel' };
// Sık geçen sözler: teşekkür, gülme, "kızma", afiyet olsun, geçmiş olsun, iyi geceler… (genel.json "ozel"; "a" işaretliler ağır sohbette de söylenir)
let OZEL = null;
function ozelBul(metin, n, X) {
  if (!OZEL || OZEL.v !== V) { OZEL = (V.genel.ozel || []).map((x) => ({ ...x, re: new RegExp(x.k) })); OZEL.v = V; }
  const soru = SORU.test(n); for (const x of OZEL) {
    if (!x.re.test(n) || (X.agir && !x.a) || (soru && !['kizma', 'tesekkur', 'sensec', 'senanlat', 'hakli', 'lakap', 'kayip'].includes(x.ad))) continue;
    if (X.kul?.includes(`&${x.ad}`)) continue; const l = X.saka === false ? x.c.filter((t) => !EMOJI.test(t)) : x.c; if (!l.length) continue; X.kulYaz?.(`&${x.ad}`);
    return buyut(X.sec(`gd-o-${x.ad}`, l).replace('{y}', String(metin).trim()));
  }
  return null;
}
/** Söz sözlüğünden karşılık; yoksa null. X: { sec, agir, arti, saka, sakin, kul, enAz, ton } */
export function sozCevap(metin, n, X) {
  if (/(^| )(sen|senin|sana|sende|seni)( |$)|m[iu](sin|sun)( |$)/.test(n) && SORU.test(n)) return null; // Mebran'a sorulan soru sözlükten değil, kendi yerinden
  const ton = X.ton || (X.agir || X.sakin ? '-' : X.arti ? '+' : 'n'); const z = sozBul(n, ton, X.kul || [], X.enAz ?? 11); if (!z) return null;
  let l = X.saka === false || ton === '-' ? z.l.filter((t) => !EMOJI.test(t)) : z.l; if ((X.soruYok || ton === '-') && l.some((t) => !t.endsWith('?'))) l = l.filter((t) => !t.endsWith('?')); if (!l.length) return null;
  X.kulYaz?.(z.ad); return X.sec(`gd-z-${z.ad}-${ton}`, l);
}
/** İşe özel kalıp karşılığı (js/mebraKalip.js). Soruda ve üzgün sözde kullanılmaz */
export function kalipSoz(n, X, enGrup = 1) {
  if (SORU.test(n) || X.sakin) return null; const k = kalipBul(n, V?.kalip, { kul: X.kul || [], sade: X.saka === false || X.agir }); if (!k || k.g < enGrup) return null;
  let l = k.l; if (X.soruYok && l.some((t) => !t.endsWith('?'))) l = l.filter((t) => !t.endsWith('?')); X.kulYaz?.(k.ad); return X.sec(`gd-${k.ad}${k.eksi ? '-y' : ''}`, l);
}
/** Sohbette kalıcı, tahmin içermeyen karşılık. X: { sec, agir, arti, saka } */
export function edim(metin, n, X) {
  const E = V.genel.edim; const sakin = X.sakin ?? (gunAra(metin)?.guv.t > 0.1); if (sakin) return turCevabi(metin, { ...X, sakin }) || X.sec('gd-e-sakin', E['a-genel'].slice(0, 4)); // en küçük tehlike kuşkusunda övgü, afiyet ya da plan sözü söylenmez
  const oz = ozelBul(metin, n, X); if (oz) return oz; { const k = kalipSoz(n, X); if (k) return k; } const sec = (ad, y) => { const l = X.saka === false ? E[ad].filter((t) => !EMOJI.test(t)) : E[ad]; let t = X.sec(`gd-e-${ad}`, l); for (const [k, v] of Object.entries(y || {})) t = t.replaceAll(`{${k}}`, v); return buyut(t); };
  const tr = turBul(metin, X.onceki); const yonlu = tr && T_YON.includes(tr.e) && tr.u > 0.3;
  if (SORU.test(n)) {
    const s = String(metin).toLocaleLowerCase('tr').match(/([\p{L}]{3,}) m[ıiuü],? ([\p{L}]{3,}) m[ıiuü]/u); if (s && !KIRLI.test(n)) return sec('s-secim', { a: s[1] }); if (yonlu) { const t = turCevabi(metin, X); if (t) return t; }
    if (/(^| )(sen|senin|sana|sende|seni)( |$)|m[iu](sin|sun)( |$)/.test(n)) return sec('s-sen');
    if (/(^| )(ne|nasil|nasi|naap|nap|hangi)[a-z]* .*(s[ae]m|cam|cem|cagim|cegim|lim|sak|sek)( |$)/.test(n)) return sec('s-ne');
    return sec(/(^| )m[iu]( |$)/.test(n) ? 's-mi' : 's-genel');
  }
  { const t = turCevabi(metin, X); if (t) return t; }
  const son = String(metin).split(/[.!?\n]+/).map((x) => x.trim()).filter((x) => /\p{L}{2}/u.test(x)).pop() || metin; const ns = sadelestirZ(son).trim() || n;
  let t = EDIM.find(([, r]) => r.test(ns))?.[0] || EDIM.find(([, r]) => r.test(n))?.[0] || null;
  if (X.agir) return sec(AGIR_EDIM[t] || 'a-genel');
  if (X.arti && (!t || ['yok', 'oldu', 'yaptim', 'suan', 'var'].includes(t))) t = 'iyi';
  if (!t) { const y = String(metin).replace(/[^\p{L}\d'’ ]/gu, ' ').trim(); if (y.split(/\s+/).length <= 2 && /\p{L}{3}/u.test(y) && y.length < 24 && !KIRLI.test(n)) return sec('tek', { y: y.toLocaleLowerCase('tr') }); }
  const kis = String(metin).replace(/[.!…]+$/, '').trim(); const kel = kis.split(/\s+/).length; // söylediğini kendi sözüyle tutmak: üç cevapta birden sık değil
  if (kel >= 2 && kel <= 5 && kis.length < 34 && !/[,.?!"“”]/.test(kis) && !KIRLI.test(n) && !EMOJI.test(kis) && ['oldu', 'suan', 'var', 'genel', null].includes(t) && X.sec('gd-e-yanki-mi', ['', '1', ''])) return sec('yanki', { y: kis });
  return sec(t || 'genel');
}

/** n sadeleşmiş metin. X: { b, sec, saka, ust, uyg, komut, kuskulu, kayit }. Dönüş: cevap ya da null (sohbet değil) */
export function gundelikCevabi(metin, n, X) {
  if (!gundelikVar()) return null;
  const g = X.b?.gd || null; const sicak = !!g && g.yas === 0; const kel = n.split(' ').length;
  const a = gunAra(metin, g); if (!a || !a.l.length) return null;
  if (DEGERSIZ.test(n)) a.l.unshift({ id: 'moral-bozuk', p: 0.9 }); const deger = DEGERSIZ.test(n);
  if (YAS.test(n) && !/ (mi|nasil|neden)( |$)/.test(n)) a.l.unshift({ id: 'yas', p: 0.9 });
  if (['yas', 'hayvan-kaybi'].includes(a.l[0].id) && a.l[0].p !== 0.9 && !KAYIP.test(n) && !(sicak && g.id === a.l[0].id) && a.l.length > 1) a.l.shift(); // hastalanan ya da kaybolan için baş sağlığı dilenmez
  const k0 = IX.get(a.l[0].id); const p0 = a.l[0].p; const kisa = k0.grup === 'kisa' && p0 > 0.35;
  if (!sicak && kisa && !(g && g.yas <= 2) && (X.b?.dn || X.b?.soru || X.b?.kart || X.b?.komutBek || kel > 3) && !['konuya-donus', 'beni-dinle', 'sasirma', 'gulme'].includes(k0.id)) return null; // "evet", "tamam": sohbet açık değilse önceki cevabın sahibi bakar
  if (!sicak && kisa && k0.id === 'konuya-donus' && !g) return null;
  // Başka katmanın işi: komut, kendi verisi, ekran, bilgi
  const esik = Math.max(sicak ? 0.4 : 0.62, X.uyg > 0.6 ? Math.min(0.97, X.uyg * (X.uygSoz || SORU.test(n) ? 1 : sicak ? 0.4 : 0.95)) : 0, X.komut ? (sicak ? 0.8 : 0.9) : 0, X.bilgi > 0.5 ? (sicak ? (SORU.test(n) ? 0.7 : 0.5) : 0.85) : 0);
  if (KOMUT_SOZ.test(n) || IS_SOZ.test(n) || (X.b?.tarif && TARIF_SOZ.test(n)) || /(^| )(cok|fazla) uyu(dum|musum)/.test(n)) return null; // komut, açık tarif, kendi uykusu
  if (/(^| )(doktor|hekim|diyetisyen|insan|robot|gercek)( [a-z]+)? m[iu]s[iu]n( |$)/.test(n)) return null; // kim olduğunu soran söz kendi yerinde cevaplanır
  if (!sicak && kel <= 3 && / daha$/.test(n) && !X.b?.gd) return null; // "bi tane daha": neyin devamı olduğu sorulur
  if (!sicak && (DANISMA_KONU.has(k0.id) || GECE_YEME.test(n))) return null;
  if (X.islev && a.l[0].p !== 0.9) return null; // bilmece, fıkra, plan gibi işler kendi katmanında
  if (!sicak && kel === 1 && (k0.grup === 'yemek' || (p0 < 0.5 && a.soh < 0.9 && !['hal', 'kisa', 'duygu'].includes(k0.grup)))) return null; // tek başına "kahve", "et": ne istediği sorulur
  if (BESLENME.test(`${n} `) && a.l[0].p !== 0.9 && (!sicak || X.bilgi > 0.3)) return null;
  if (!sicak && (X.b?.dn || X.b?.kn || X.b?.soru) && a.l[0].p !== 0.9 && !(k0.id === 'ya-iste' && p0 > 0.9) && (kel <= 2 || YANIT.test(n) || a.soh < 0.9)) return null; // danışma sürüyor: kısa ve bağlı söz onun cevabıdır
  if (a.soh < esik && a.l[0].p !== 0.9) {
    // Sohbet sürerken gelen, soru da komut da olmayan söz: öbür katmanlar da emin değilse konu sürer
    if (!(sicak && !SORU.test(n) && a.soh > 0.12 && !X.komut && X.bilgi < 0.5 && !X.uygSoz && !/\d/.test(n) && !YEDIM.test(n) && a.guv.t < 0.1)) return null;
  }
  const uzgun = (g?.agir || 0) > 0; const saka = X.saka !== false && !uzgun; const kisi = kisiBul(n);
  const sec = (ad, l) => {
    let y = l.map((t) => t).filter((t) => (kisi || !/\{kisi/.test(t))); if (!saka) y = y.filter((t) => !EMOJI.test(t)); if (!y.length) return null;
    const t = X.sec(`gd-${ad}`, y); return buyut(t.replace(/\{(kisi[a-z]*)\}/g, (_, z) => kisi[YER.indexOf(z)]));
  };
  const G = V.genel; const acik = g ? IX.get(g.id) : null;
  // ---- Kısa sözler: konu değişmez, sohbet kaldığı yerden sürer
  if (kisa) {
    const tur = (g?.tur || 0) + 1; const surdur = { ...(g || { id: null, grup: 'kisa', ton: 'n', gecmis: [] }), yas: 0, tur, agir: Math.max(0, (g?.agir || 0) - 1) };
    if (k0.id === 'konuya-donus') { const son = [...(g?.gecmis || [])].reverse().find((id) => IX.get(id)?.k); const m = son ? X.sec('gd-donus', G.konuyadonus).replace('{konu}', IX.get(son).k) : X.sec('gd-donusyok', G.donusyok); return C(buyut(m), { gd: { ...surdur, ...(son ? { id: son, grup: IX.get(son).grup, ton: IX.get(son).ton } : {}) } }); }
    if (acik && !SUREN.has(acik.grup) && ['onay', 'tamam', 'ya-iste', 'bilmem', 'red', 'sasirma'].includes(k0.id) && (tur % 2 === 1 || uzgun)) { const m = sec(`d-${acik.id}`, acik.d); if (m) return C(m, { gd: surdur, tepki: acik.ton === '-' ? 'yumusak' : 'mutlu' }); }
    if (uzgun) return C(edim('', '', { sec: X.sec, agir: true }), { gd: surdur, tepki: 'yumusak' });
    const m = sec(k0.id, k0.c); return m ? C(m, { gd: surdur }) : null;
  }
  // ---- Konu
  let m = null; let id = null; let ton = k0.ton; let grup = k0.grup;
  const dy = Object.entries(a.grup).sort((x, y) => y[1] - x[1])[0]; const dt = Object.entries(a.ton).sort((x, y) => y[1] - x[1])[0];
  const surer = sicak && g.id === k0.id; let tur = surer ? (g.tur || 1) + 1 : 1;
  if (p0 >= (surer ? 0.45 : sicak && acik?.dv ? (kel <= 2 ? 0.6 : 0.42) : 0.3)) {
    id = k0.id; m = surer && tur % 2 === 0 && k0.d?.length ? sec(`d-${id}`, p0 > 0.8 ? [...k0.d, ...(k0.dv || [])] : k0.dv || k0.d) : sec(id, p0 > 0.6 ? k0.c : k0.c.filter((t) => !CIDDI.test(t)));
  } else if (sicak && acik?.dv && (g.tur || 0) < 7 && (dt[0] === acik.ton || dt[0] === 'n' || dt[1] < 0.6) && (dy[0] === acik.grup || dy[1] < 0.6)) {
    id = acik.id; tur = (g.tur || 1) + 1; ton = acik.ton; grup = acik.grup; m = sec(`d-${id}`, acik.dv); // ne dediği tam seçilemedi ama konu sürüyor
  } else if (dt[0] !== 'n' && dt[1] >= 0.72 && (dt[0] === '+' || uzgun || !HAFIF_ALAN.includes(dy[0]) || dy[1] < 0.45)) { ton = dt[0]; grup = dy[0]; m = sec(ton === '+' ? 'arti' : 'eksi', G[ton === '+' ? 'arti' : 'eksi']); } else if (dy[1] >= 0.45 && G[`g-${dy[0]}`]) { grup = dy[0]; ton = dt[0]; m = sec(`g-${grup}`, G[`g-${grup}`]); } else { ton = dt[0]; grup = dy[0]; const e = ton === '-' && dt[1] > 0.55 ? 'eksi' : 'notr'; m = sec(e, G[e]); }
  // Mesajdaki ayrıntının kendi cevabı varsa genel sözün yerine o gelir; bulunan ayrıntı, kararsız kalınan konuyu da seçer
  const kul = g?.kul || []; let ank = null; let anKonu = null;
  { const ad = [...new Set([id, ...(sicak && acik?.ak ? [acik.id] : []), ...a.l.slice(0, 3).filter((x) => x.p > 0.12).map((x) => x.id)])].filter(Boolean); let enp = 0;
    for (const x of ad) { const k = IX.get(x); const b1 = SEVINC.test(n) ? null : anahtarBul(k?.ak, n, kul); if (!b1) continue; if (sicak && p0 < 0.22 && b1.k.length < 9) continue; const olas = (a.l.find((z) => z.id === x)?.p || 0.1) + (x === id ? 0.35 : 0) + Math.min(0.3, b1.k.length * 0.03); if (b1.k.length < 9 && (x === k0.id ? p0 < 0.2 : p0 < 0.4 || b1.k.length < 5)) continue; // zayıf seçilen konunun kısa anahtarı tek başına yetmez
      if (olas > enp && !(uzgun && k.ton === '+' && dt[0] !== '+') && !(k.ton === '+' && OLMADI.test(n) && a.ton['+'] < 0.75)) { enp = olas; ank = b1; anKonu = k; } }
    if (ank) { const t = sec(`ak-${anKonu.id}-${ank.ad}`, ank.c); if (t) { m = t; if (anKonu.id !== id) { id = anKonu.id; ton = anKonu.ton; grup = anKonu.grup; } } else ank = null; }
    if (!ank && (surer || !id || tur > 1)) { // konudan bağımsız: "haber yok", "geç kaldım"; ardından söylenen miktar
      const duygu = ton !== 'n' ? ton : dt[1] > 0.55 ? dt[0] : 'n'; const u = (x) => x.ton === 'n' || x.ton === duygu; const b2 = anahtarBul(G.ak.filter(u), n, kul); const mk = b2 ? null : miktarBul(metin, n);
      if (b2) { const t = sec(`ak-g-${b2.ad}`, b2.c); if (t) { m = t; ank = b2; } } else if (mk && kel <= 9 && !kul.includes(`#${mk.desen}`)) { const l = G.sayi.filter((x) => x.desen === mk.desen && u(x)).flatMap((x) => x.c); const t = l.length ? sec(`sayi-${mk.desen}`, l) : null; if (t) { m = buyut(t.replace(/\{sayi\}/g, mk.sayi)); ank = { ad: `#${mk.desen}` }; } }
    } }
  // Ne dediği tam seçilemedi ve ayrıntının cevabı da yok: konuya tahmini söz söylemek yerine kendi sözünü tutup sorar; iki kez üst üste yapmaz
  let yk = 0; let kyn = ank ? 'ak' : 'c'; const sev = SEVINC.test(n); const { uz2, arti } = sev ? { uz2: false, arti: true } : havaBul(a, g); const sakin = a.guv.t > 0.12 && !sev;
  const onceki = g ? X.b?.sonMetin || '' : ''; const tr = turBul(metin, onceki); const yonlu = tr && T_YON.includes(tr.e) && tr.u > 0.3;
  const zx = (enAz) => yonlu ? null : sozCevap(metin, n, { sec: X.sec, agir: uz2, arti, saka: saka && !sakin, sakin: a.guv.t > 0.3, kul, enAz, soruYok: !!g?.sr, kulYaz: (x) => { ank = { ad: x }; } });
  if ((!ank || ank.ad[0] === '#' || (!anKonu && p0 < 0.6)) && !(p0 >= 0.8 && !surer && id === k0.id)) { // cümledeki belirleyici söz, konunun genel sözünden iyidir
    const t = (yonlu ? null : kalipSoz(n, { sec: X.sec, agir: uz2, saka: saka && !sakin, sakin: a.guv.t > 0.3, kul, soruYok: !!g?.sr, kulYaz: (x) => { ank = { ad: x }; } }, 2)) || zx(11); if (t) { m = t; kyn = ank?.ad?.startsWith?.('k-') ? 'kalip' : 'soz'; if (id && id !== k0.id && p0 < 0.6) id = g?.id || id; }
  }
  const ters = tr && !ank && kyn !== 'soz' && p0 < 0.85 && ((ton === '+' && tr.eksi > 0.55) || (ton === '-' && tr.arti > 0.55));
  if (ters || (kyn !== 'soz' && !ank && (sicak ? p0 < 0.6 || id !== k0.id : p0 < 0.45 && kel >= 3 && !SORU.test(n)))) {
    m = edim(metin, n, { sec: X.sec, onceki, soruYok: !!g?.sr && tr?.e !== 'an', agir: !sev && dt[0] !== '+' && ((g?.agir || 0) >= 2 || (dt[0] === '-' && dt[1] > 0.85 && uzgun)), arti: sev || (dt[0] === '+' && dt[1] > 0.7), saka, sakin: a.guv.t > 0.1 && !sev, kul: g?.kul, kulYaz: (x) => { ank = { ad: x }; } }); yk = 1; kyn = 'edim';
  }
  if (!m) return null;
  const degisti = sicak && (g.tur || 0) >= 2 && id && grup !== g.grup && !['hal', 'bot', 'kisa'].includes(grup) && ton !== '-' && !uzgun && p0 > 0.5;
  if (degisti && (X.b.sayac || 0) % 3 === 0) m = `${sec('degis', G.konudegisti)} ${m}`;
  const agir = id && AGIR_KONU.has(id) ? 3 : ton === '-' ? 1 : Math.max(0, (g?.agir || 0) - 1);
  const gecmis = [...(g?.gecmis || []).filter((x) => x !== id), ...(id && k0.k ? [id] : [])].slice(-6);
  return C(m, { gd: { ky: kyn + Math.floor(p0 * 5), id: id || g?.id || null, grup, ton, tur, yas: 0, yk, sr: m.trim().endsWith('?') ? 1 : 0, agir, gecmis, kul: ank ? [...kul, ank.ad].slice(-6) : kul }, ciplar: CIP[id] || [], tepki: ton === '-' ? 'yumusak' : 'mutlu', ...(id && ESKI_AD[id] && kel <= 6 ? { ruhNiyet: ESKI_AD[id] } : {}) });
}
/** Konusu seçilemeyen söz: önce sözlük, yoksa sözün türüne göre kısa karşılık */
function karsilik(X, n, a) {
  const g = X.b?.gd; const sev = SEVINC.test(n); const h = sev ? { uz2: false, arti: true } : a ? havaBul(a, g) : { uz2: false, arti: false }; const Y = { sec: X.sec, agir: h.uz2, arti: h.arti, saka: X.saka !== false && !(g?.agir > 0) && !(a?.guv.t > 0.12), sakin: a?.guv.t > 0.3, kul: g?.kul || [], soruYok: !!g?.sr, onceki: g ? X.b?.sonMetin || '' : '' }; const tr = turBul(X.metin || '', Y.onceki);
  return (tr && T_YON.includes(tr.e) && tr.u > 0.3 ? null : sozCevap(X.metin || '', n, Y)) || edim(X.metin || '', n, { ...Y, agir: !sev && (g?.agir || 0) >= 2 });
}
// Uygulamanın, beslenmenin ya da kaydın sözü: sohbet açıkken bile öbür katmanlar cevaplar
const ALAN = /(^| )(kalori|kcal|protein|karbonhidrat|vitamin|diyet|gram|porsiyon|kilom|kilo ver|kilo al|tarti|adimim|kac adim|nabiz|nabzim|tansiyon|su ictim|bardak su|uykum|kac saat uyu|bmi|vki|hedefim|kaydet|kayit|ekle|sil( |$)|goster|ac( |$)|ayar|bildirim|ekran|uygulama|sekme|dugme|profil|hatirlat|mebran|kiloa|tarif|ne pisir|ne yiy|ne yes|yesem|yiyebil|icebil|beden|olcu|rozet|seri|menu|liste|grafik|yedek|hesab|giris|sifre|haftalik|ortalama|motivasyon|motive|fikra|saka yap|bilmece|espri|nefes egz)[a-z]*/;
/** Açık sohbette ya da çok belirgin sohbet sözünde öbür katmanın cevabı konu dışı kalır mı */
export function sohbetMi(metin, b) {
  if (!gundelikVar()) return false; const n = sadelestirZ(metin); if (ALAN.test(n) || KOMUT_SOZ.test(n) || IS_SOZ.test(n) || BESLENME.test(`${n} `)) return false;
  const acik = b.gd && b.gd.yas <= 1; const a = gunAra(metin, b.gd); if (!a || a.guv.t > 0.3) return false; return acik ? a.ham + a.guv.masum > (SORU.test(n) ? 0.55 : 0.4) : a.ham > 0.8 && n.split(' ').length >= 3;
}
/** Öbür katmanın yarım emin olduğu söz: sohbet açıksa ya da söz açıkça sohbetse kısa bir karşılık */
export function sohbetSurdur(X) {
  if (!gundelikVar()) return null; const g = X.b?.gd; const n = sadelestirZ(X.metin); const a = gunAra(X.metin, g); if (X.kesin) { /* sohbetMi baktı */ } else if (BESLENME.test(`${n} `) || YEDIM.test(n)) return null;
  if (!a || X.kesin) { if (!a) return null; } else if ((g && g.yas <= 1 ? a.soh < 0.02 : a.soh < 0.8 || /(iftar|sahur|davet|oruc|misafir|yemeg|aclik|aci(k|m)|tatli|dugun|tartı|tarti|spor|yuru)/.test(n))) return null; const kd = a.l[0].p > 0.6 && a.soh > 0.6 ? IX.get(a.l[0].id) : null; const saka = X.saka !== false;
  const m = kd ? X.sec(`gd-${kd.id}`, kd.c.filter((t) => !/\{kisi/.test(t) && (saka || !EMOJI.test(t)))) : karsilik(X, n, a); if (!m) return null;
  return C(buyut(m), { gd: { ...(g || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0 }), ...(kd ? { id: kd.id, grup: kd.grup, ton: kd.ton } : {}), yas: 0, tur: (g?.tur || 0) + 1 }, tepki: 'mutlu' });
}
/** Sohbet açıkken anlaşılmayan söz: uydurma konu ya da kalorili düğme yerine kısa, doğal bir soru */
export function gundelikAnlamadim(X) {
  const g = X.b?.gd; if (!gundelikVar() || !g || g.yas > 1 || IS_SOZ.test(sadelestirZ(X.metin || ''))) return null; const G = V.genel; const iki = (g.kayip || 0) > 0; const saka = X.saka !== false && !(g.agir > 0);
  const acik = IX.get(g.id);
  if (!g.kayip) return C(karsilik(X, sadelestirZ(X.metin || ''), gunAra(X.metin || '', g)), { gd: { ...g, yk: 1, yas: 0, tur: (g.tur || 1) + 1, kayip: 1 }, tepki: acik?.ton === '-' ? 'yumusak' : 'mutlu' });
  const f = (l) => (saka ? l : l.filter((t) => !EMOJI.test(t))); const m = X.sec(iki ? 'gd-anlamadim2' : 'gd-anlamadim', f(iki ? G.anlamadim2 : G.anlamadim));
  return C(m, { gd: { ...g, yas: 0, kayip: (g.kayip || 0) + 1 }, tepki: 'yumusak' });
}
