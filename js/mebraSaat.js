// Saatten (Health Connect) ya da elle gelen uyku, nabız, adım ve egzersizi okuyup yorumlayan küçük katman.
// Kaynak yalnız kayıtlardır: saglikVeri.uyku / nabiz, gunler[t].adim / hareket (yazan: js/hcVeri.js).
// Kurallar: bu sabahın gecesi yoksa ya da önceki yedi günde dört geceden az kayıt varsa karşılaştırma yapılmaz;
// çok uyunan gecede takılır, az uyunan gecede yumuşak konuşur; üzüntü, hastalık ve ciddi kipte takılma yok (sakaVar);
// nabızdan teşhis çıkarılmaz, yalnız kişinin kendi ortalamasıyla yan yana konur.
import { sayi, ondalikSabit } from './ui.js';
import { adimHedefi, kayitModu } from './calc.js';
import { sakaVar } from './mebraEspri.js';

const EN_AZ_GECE = 4; const FARK = 0.75; // saat
const kaydir = (t, n) => { const d = new Date(`${t}T12:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ort = (l) => l.reduce((a, x) => a + x, 0) / l.length;
export const saatYaz = (x) => { const dk = Math.round(x * 60); const h = Math.floor(dk / 60); const m = dk % 60; return h && m ? `${h} saat ${m} dakika` : h ? `${h} saat` : `${m} dakika`; };
const yuvarla = (x) => Math.round(x * 12) / 12; // farkı beş dakikaya

/** Bu sabaha bağlanan gece ile önceki yedi günün ortalaması. tur: 'yok' | 'tek' | 'cok' | 'az' | 'normal' */
export function uykuDurumu(s, bugun) {
  const l = (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0 && x.saat < 18); const son = l.find((x) => x.t === bugun) || null;
  const o = l.filter((x) => x.t < bugun && x.t >= kaydir(bugun, -7)).map((x) => x.saat); const ortalama = o.length >= EN_AZ_GECE ? ort(o) : null;
  if (!son) return { tur: 'yok', ortalama, onceki: l.filter((x) => x.t < bugun).at(-1) || null };
  if (ortalama == null) return { tur: 'tek', son, saat: son.saat };
  const fark = son.saat - ortalama; return { tur: fark >= FARK && son.saat >= 7 ? 'cok' : fark <= -FARK || son.saat < 5.5 ? 'az' : 'normal', son, saat: son.saat, ortalama, fark };
}
const COK = ['Yakaladım seni uykucu 😄 Yastık bu gece seni bırakmak istememiş.', 'Uykucu seni 😂 Yorganla sözleşme mi imzaladınız?', 'Vay uykucu! Ayılar kış uykusu için senden ders almaya geliyor 😄', 'Uykucu tespit edildi 😂 Alarm vazgeçip kendisi uyumuş.', 'Maşallah uykucu, yastığın izi hâlâ yanağındadır 😄', 'Bu gece uykunun hakkını vermişsin uykucu, yatak seni özleyecek 😅', 'Uykucu şampiyon! Koyunlar sayılmaktan yorulmuş 😂', 'Ben hiç uyumam, sen ikimizin yerine de uyumuşsun uykucu 😄'];
const karma = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
const sec = (l, son, tohum) => { const y = l.filter((x) => !son.includes(karma(x))); const h = y.length ? y : l; return h[tohum % h.length]; };

/** Gecenin yorumu: { metin, im?, tur } ya da null. kisa: selamın yanına tek iki cümle */
export function uykuYorum(s, b = {}, n = '', bugun = '', { kisa = false } = {}) {
  const d = uykuDurumu(s, bugun); if (d.tur === 'yok') return null; const S = saatYaz(d.saat);
  if (d.tur === 'tek') return kisa ? null : { tur: 'tek', metin: `Bu gece ${S} uyumuşsun. Haftalık ortalamanla karşılaştırmam için en az ${EN_AZ_GECE} gece daha gerek; yetişkinlerin çoğuna 7 ile 9 saat iyi gelir.` };
  const O = saatYaz(yuvarla(d.ortalama)); const F = saatYaz(Math.abs(yuvarla(d.fark)) || 1 / 12);
  if (d.tur === 'cok') {
    const saka = sakaVar(s, b, n) && !hasta(s, bugun) ? sec(COK, b.esp || [], karma(bugun)) : null;
    const olgu = `${S} uyumuşsun, son günlerdeki ortalamandan ${F} fazla.`;
    return { tur: 'cok', metin: `${saka ? `${saka} ` : ''}${saka ? olgu : `Bu gece ${olgu}`}${kisa ? '' : ` ${d.saat > 10 ? 'Arada böyle geceler olur; her gün bu kadar uyuyup yine yorgun kalkıyorsan hekimine söyle.' : 'Dinlenmiş kalktıysan bugün yürüyüş için güzel bir gün.'}`}`, ...(saka ? { im: karma(saka) } : {}) };
  }
  if (d.tur === 'az') return { tur: 'az', metin: `Bu gece ${S} uyumuşsun${d.fark <= -FARK ? `, son günlerdeki ortalamandan ${F} az` : ''}. ${kayitModu(s.profil) ? 'Fırsat bulursan gün içinde biraz dinlen.' : `Bugün açlık ve tatlı isteği biraz artabilir, bu uykusuzluktandır.${kisa ? '' : ' Öğünlerine yumurta, yoğurt gibi bir protein koy, öğleden sonra kahveyi kes, akşam yarım saat erken yat.'}`}` };
  return kisa ? null : { tur: 'normal', metin: `Bu gece ${S} uyumuşsun, son günlerdeki ortalaman ${O}. ${d.saat >= 7 ? 'Düzenin yerinde, aynı saatte yatıp kalkmayı sürdür.' : 'Kendi düzenindesin ama 7 saatin altı; yatışını yarım saat öne almak iştahına da iyi gelir.'}` };
}
// Bugün ya da dün keyifsiz diye kaydedildiyse takılma yok
const hasta = (s, bugun) => [bugun, kaydir(bugun, -1)].some((t) => { const g = s.gunler?.[t]; return !!g?.hasta || (g?.ruh?.d && !['iyi', 'harika'].includes(g.ruh.d)); });

const UYKU_S = /(nasil|ne kadar|kac saat|iyi mi|yeterince|cok mu|az mi|fazla mi) uyu(dum|musum|mus muyum)|uyku(m|mu|yu|larimi)? (nasil|yeterli m|iyi m|az m|cok m|duzenim nasil|ne durumda|yorumla|degerlendir)|uyku(mu|mdan|m) (icin|hakkinda) ne d|(cok|az|iyi|fazla) uyu(dum|musum)( mu| muyum)?( bugun| dun gece| bu gece| yine)?( ya| galiba| sanirim| gene)?$|uyku (veri|kayd)[a-z]* .{0,12}(nasil|ne d|yorumla|goster)|^uykucu/;
const NABIZ_S = /nab(iz|z)[a-z]*/; const NABIZ_SOR = /(nasil|kac|normal|yuksek|dusuk|yorumla|ne durumda|ne diyo|iyi mi|artmis|azalmis)/;
const SAAT_S = /(akilli )?saat(im|imin|imden|imdeki|imde|ten|teki|in)? .{0,24}(veri|ne diyo|ne gordun|yorumla|gelen|olctu|ne kaydet)|(huawei|galaxy|garmin|mi band|bileklik)[a-z]* .{0,24}(veri|ne diyo|gordun|yorumla|gelen)|saat veri/;
const EGZ_S = /(antrenman|egzersiz|spor|yuruyus|kosu|bisiklet)[a-z]* .{0,16}(gordun mu|geldi mi|dustu mu|islendi mi|yorumla|nasildi)|(saatim|saat)(den|deki|de)? .{0,12}(antrenman|egzersiz|yuruyus|kosu)/;
const BASKA = /(^| )(kullan|say( |$)|sayma|ac( |$)|kapat|bagla|esitle|yarin|hedef|hatirlat|kaydet|ekle|yaz|sil|duzelt|gecen|son \d+|bu ay|en (az|cok|uzun|kisa)|neden|niye|kocam|esim|oglum|kizim|annem|babam|cocug)/;

function nabizCumle(s, bugun) {
  const l = (s.saglikVeri?.nabiz || []).filter((x) => x.deger > 0); const son = l.filter((x) => x.t <= bugun && x.t >= kaydir(bugun, -2)).at(-1); if (!son) return null;
  const o = l.filter((x) => x.t < son.t && x.t >= kaydir(son.t, -14)).map((x) => x.deger); const v = o.length >= EN_AZ_GECE ? Math.round(ort(o)) : null; const f = v == null ? 0 : son.deger - v;
  return { son, metin: `Dinlenme nabzın ${son.deger}${v == null ? '' : `, önceki günlerin ortalaması ${v}`}.`, ek: son.deger >= 100 || f >= 12 ? ' Uykusuzluk, stres, kahve ya da ateş nabzı yükseltebilir. Dinlenirken birkaç gün böyle kalırsa hekimine söyle; göğüs ağrısı, nefes darlığı ya da bayılma varsa 112’yi ara.' : v == null ? ' Birkaç günün kaydı birikince kendi ortalamanla karşılaştırırım.' : ' Günden güne birkaç atım oynaması olağan. Düzenli yürüyüşle bu sayı zamanla biraz iner.' };
}
function hareketCumle(s, bugun) {
  for (const n of [0, -1, -2]) { const t = kaydir(bugun, n); const h = (s.gunler?.[t]?.hareket || []).filter((x) => x.dk > 0).at(-1); if (h) return `${n === 0 ? 'Bugün' : n === -1 ? 'Dün' : 'Önceki gün'} ${sayi(h.dk)} dakika ${String(h.ad || 'egzersiz').toLocaleLowerCase('tr')} var${h.kcal > 0 && !kayitModu(s.profil) ? `, yaklaşık ${sayi(Math.round(h.kcal))} kcal` : ''}.`; }
  return null;
}
function adimCumle(s, bugun) { const x = s.gunler?.[bugun]?.adim; if (!(x > 0)) return null; let h = 0; try { h = adimHedefi(bugun, s).hedef; } catch { h = 0; } return `Bugün ${sayi(x)} adımdasın${h ? (x >= h ? ', hedefini geçtin' : `, hedefin ${sayi(h)}`) : ''}.`; }

/** Uyku, nabız, egzersiz ya da "saatim ne diyor" sorusu: { metin, niyet, ciplar, adimlar, im? } ya da null */
export function saatCevabi(n, s, b, bugun) {
  if (/\d/.test(n) || BASKA.test(n) || n.split(' ').length > 10) return null; const son = (metin, ek = {}) => ({ metin, niyet: 'saatVeri', adimlar: ['Kayıtlarına baktım', 'Kendi ortalamanla karşılaştırdım'], ciplar: ['Uyku düzenimi nasıl düzeltirim?', 'Bugün kaç adım attım?', 'Kaç kalorim kaldı?'], ...ek });
  const sv = SAAT_S.test(n) && !/(uyku|uyu|nab)/.test(n); if (sv || EGZ_S.test(n)) {
    const eg = hareketCumle(s, bugun); if (!sv) return eg ? son(`Evet, gördüm. ${eg} Eline sağlık; bugün bol su iç, ana öğününe protein koy.`) : son('Son üç günde egzersiz kaydı görmüyorum. Saatin yeni eşitlendiyse birkaç dakika sonra yine sor, istersen “40 dakika yürüdüm” yaz, kaydedeyim.');
    const u = uykuYorum(s, b, n, bugun, { kisa: true }) || (() => { const d = uykuDurumu(s, bugun); return d.son ? { metin: `Bu gece ${saatYaz(d.saat)} uyumuşsun.` } : null; })(); const nb = nabizCumle(s, bugun); const l = [u?.metin, adimCumle(s, bugun), eg, nb && nb.metin + (nb.son.deger >= 100 ? nb.ek : '')].filter(Boolean);
    return l.length ? son(l.join(' '), u?.im ? { im: u.im } : {}) : son('Saatinden henüz veri görmüyorum. Saat uygulaman Health Connect’e yazıyorsa Kiloa’da Health Connect bağlantısını aç; ilk eşitlemeden sonra uykunu, adımını ve nabzını okurum.', { ciplar: ['Health Connect nasıl bağlanır?', 'Bugün kaç adım attım?'] });
  }
  if (NABIZ_S.test(n) && NABIZ_SOR.test(n) && !/(dakikada|insan|yetiskin|normal nabiz|kac olmali|olmasi gereken)/.test(n)) { const c = nabizCumle(s, bugun); return c ? son(c.metin + c.ek) : null; }
  if (!UYKU_S.test(n)) return null; const u = uykuYorum(s, b, n, bugun); const hf = /hafta/.test(n) && uykuDurumu(s, bugun).ortalama; if (u) return son(`${hf && u.tur !== 'normal' ? `Haftalık ortalaman ${saatYaz(yuvarla(hf))}. ` : ''}${u.metin}`, u.im ? { im: u.im } : {});
  if (/^uykucu/.test(n)) return null; const d = uykuDurumu(s, bugun);
  return son(`Bu gece için uyku kaydı görmüyorum.${d.onceki ? ` Son kaydın ${saatYaz(d.onceki.saat)}${d.ortalama ? `, haftalık ortalaman ${saatYaz(yuvarla(d.ortalama))}` : ''}.` : ''} Saatin bağlıysa eşitlenince okurum, istersen “yedi saat uyudum” yaz, kaydedeyim.`);
}
/** Selamın yanına günde bir kez gecenin yorumu (yalnız belirgin çok ya da az uykuda, öğleden sonra 3'e kadar) */
export function uykuSelam(s, b, n, bugun, saat) { if (b?.uykuSoz === bugun || saat >= 15 || saat < 4) return null; return uykuYorum(s, b, n, bugun, { kisa: true }); }
