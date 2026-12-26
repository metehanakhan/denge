// Konu ve yön tablosu (kullanıcı isteği, 26 Aralık: "önceki söze bağlı soruları daha iyi anlasın"). Devam sorusu iki parçaya ayrılır: konu önceki
// sözden gelir ("fıstık ezmesi", "yayla çorbası", "hatırlatma saati"), yön yeni sözden ("günde kaç kaşık", "kesildi", "yine aynı"). İkisinin buluştuğu
// hücrede hazır kısa cevap durur (js/zeka/konu.json: 355 konu). Yön, örnek söyleyişlere benzerlikle bulunur; emin değilse hiçbir şey söylenmez.
export const KONU_YOL = 'js/zeka/konu.json';
let V = null;
export const konuVar = () => !!V;

const kok = (w) => (w.length > 5 ? w.slice(0, 5) : w);
const BOS = new Set('peki ya yani e ee eee ama o bu su onu bunu onun bunun ben bana sen de da mi mu ki hocam kanka acaba bi bir'.split(' '));
/** Sözün izleri: kökler, ikililer, harf üçlüleri; -sız eki ayrı iz */
function izler(n) {
  const l = n.split(' ').filter(Boolean); const o = []; const an = l.filter((w) => !BOS.has(w)); for (const w of an) { o.push(`k:${kok(w)}`); if (w.length > 3) o.push(`b:${w.slice(0, 4)}`); if (/s[iu]z$/.test(w) && w.length > 4) o.push('siz'); }
  for (let i = 0; i + 1 < l.length; i++) o.push(`i:${l[i].slice(0, 4)}_${l[i + 1].slice(0, 4)}`);
  const h = ` ${an.join(' ')} `; for (let i = 0; i + 3 <= h.length; i++) o.push(`h:${h.slice(i, i + 3)}`);
  if (l.length <= 2) o.push('kisa'); return [...new Set(o)];
}
const AGIRLIK = { k: 2, b: 1.2, i: 1.4, h: 0.5, s: 2 };
export function konuKur(d) {
  const df = new Map(); const ORN = d.y.map(([y, m]) => ({ y, z: izler(m) })); for (const x of ORN) for (const t of x.z) df.set(t, (df.get(t) || 0) + 1);
  const idf = (t) => Math.log((ORN.length + 1) / ((df.get(t) || 0) + 1)) * (AGIRLIK[t[0]] || 0.5); const ters = new Map();
  ORN.forEach((x, i) => { let b = 0; for (const t of x.z) { const a = idf(t); b += a * a; } x.b = Math.sqrt(b); for (const t of x.z) (ters.get(t) || ters.set(t, []).get(t)).push(i); });
  const bas = new Map(); d.k.forEach((x, i) => { const tam = x.id.split('-'); for (const s of [...x.s, ...(tam.length <= 2 && x.t !== 'uygulama' && x.t !== 'durum' ? [`${tam.join(' ')} `] : [])]) { const k = s.slice(0, 2); (bas.get(k) || bas.set(k, []).get(k)).push([s, i]); } });
  V = { k: d.k, ORN, idf, ters, bas }; return V;
}
export async function konuYukle() {
  if (V) return V; if (globalThis.process?.versions?.node) { const { readFileSync } = await import('node:fs'); return konuKur(JSON.parse(readFileSync(new URL('./zeka/konu.json', import.meta.url), 'utf8'))); }
  const r = await fetch(KONU_YOL); if (!r.ok) throw new Error('konu bilgisi alınamadı'); return konuKur(await r.json());
}
/** Tek hücre: konunun o yöndeki cevabı */
export const konuHucre = (id, yon) => V?.k.find((x) => x.id === id)?.c[yon] || null;
/** Yön adayları: [[yön, puan 0-1]], en güçlüden */
export function yonBul(n, atla = -1) {
  if (!V) return []; const z = izler(n); let nb = 0; const p = new Map(); for (const t of z) { const a = V.idf(t); nb += a * a; for (const i of V.ters.get(t) || []) if (i !== atla) p.set(i, (p.get(i) || 0) + a * a); }
  nb = Math.sqrt(nb); const l = [...p].map(([i, s]) => [V.ORN[i].y, s / (nb * V.ORN[i].b)]).sort((a, b) => b[1] - a[1]).slice(0, 12); const y = new Map(); l.forEach(([ad, s]) => { const e = y.get(ad) || [0, 0]; e[0] = Math.max(e[0], s); e[1] += s * s; y.set(ad, e); });
  return [...y].map(([ad, [m, t]]) => [ad, m * 0.7 + Math.min(1, t) * 0.3]).sort((a, b) => b[1] - a[1]);
}
/** Sözde geçen konular; en uzun eşleşen önce, içinde kaldığı kısa adlar elenir */
export function konular(n) {
  if (!V) return []; const h = ` ${n} `; const l = []; for (let i = h.indexOf(' '); i >= 0 && i < h.length - 2; i = h.indexOf(' ', i + 1)) { const a = i + 1; for (const [s, k] of V.bas.get(h.slice(a, a + 2)) || []) if (h.startsWith(s, a)) l.push({ k, a, u: s.trim().length }); }
  l.sort((x, y) => y.u - x.u || x.a - y.a); const o = []; for (const x of l) { if (o.some((y) => y.k === x.k)) continue; if (o.some((y) => x.a >= y.a && x.a + x.u <= y.a + y.u && x.u < y.u)) continue; o.push(x); } return o.map((x) => ({ ...V.k[x.k], uz: x.u, yer: x.a }));
}

/** Açık söyleyişler: benzerliğe eklenen güven */
const ACIK = [
  ['miktar', /(^| )(gunde kac|kac (kasik|tane|adet|bardak|fincan|dilim|avuc|kase)|ne kadar (yesem|icsem|yemeliyim|icmeliyim|yiyebilirim|icebilirim|olmali|normal|kullanayim)|gunluk (ne kadar|miktar))/], ['hergun', /(^| )(her gun|hergun|her sabah|her aksam|surekli (olur|yen|ic))/],
  ['zarar', /(fazlasi|zarar[a-z]*|yan etki|abartirsam|cok (yersem|icersem)|dokunur mu)/], ['neden', /^(peki |ya )*(neden|niye|nicin|ne ise yarar|faydasi|yarari)|(ne ise yar|faydasi ne|neye iyi)/], ['zaman', /(ne zaman|kacta|hangi saat|ac karn|yatmadan|gece (yesem|icsem|olur)|sabah mi|aksam mi)/],
  ['gebe', /(hamile|gebe|emzir)/], ['cocuk', /(cocug|cocuk|bebe[gk]|(^| )(1[0-7]|[1-9]) (yas|aylik)|kizim|oglum|torun)/], ['seker', /(seker hasta|diyabet|insulin|sekerim (var|yuksek)|kan sekeri)/], ['yerine', /(yerine|baska ne (koy|olur|kullan)|alternatif)/],
  ['yanina', /(yanina|yaninda ne|neyle (yen|yes|gider|ic))/], ['tok', /(^| )(tok|doyur)/], ['sakla', /(dolapta|buzdolab|kac gun (dayan|dur|gid)|bozul|dondur(ul|sam|ayim|abil)|buzluk|saklan|saklar)/], ['icerik', /(icinde ne|hangi vitamin|neler var icinde|vitamini)/], ['secim', /(hangisini (al|sec)|hangi marka|etiket|market(te|ten)|nasil sec)/],
  ['nerede_besin', /(neyde|nelerde|hangi (yemek|besin|yiyecek|meyve|sebze)|neyle (tamamla|gider|al)|nereden al)/], ['azalt', /(neleri? (azalt|kes|yeme|uzak|birak)|nelerden uzak|ne yememeli)/], ['neyap', /^(peki |ya )*(ne yap|napa|napc|nasil gecer|ne iyi gelir|neyle gecer)|iyi gel/], ['sure', /(ne kadar sur|kac (dakika|dakka|dk|saat|gunde|haftada|derece)|gec pis|ne zaman gec|zamanimi al|uzun surer)/],
  ['belirti', /(nasil anla|belirti|nerden bil|nereden bil)/], ['doktor', /doktor|hastane|tahlil/], ['fark', /(farki|fark ne|hangisi)/], ['etsiz', /(etsiz|et (yemi|yeme|koyma)|vegan|vejet)/], ['birak', /(tamamen (birak|kes)|hic (yeme|icme)|birakayim mi|keseyim mi)/], ['dogru', /(dogru mu|emin misin|gercek mi|oyle diyor|diyolar|diyorlar|varmis)/],
  ['eksik', /(^| )[a-z]{3,}(m)? (yok|bitti|bulamadim|kalmamis|yoktu)( |$)|onsuz|olmadan|koymasam/], ['hafif', /(yagsiz|az yagli|kizartma(dan|sam|yayim)|daha hafif|hafifi)/], ['sutsuz', /(sutsuz|laktoz)/], ['sekersiz', /(sekersiz|balsiz|tatlandir)/], ['kurtar', /(ne katayim|ne ekleyeyim|ne katsam)/], ['kurtar', /(civik|kesildi|tutmadi|yandi|dibi|kurtar|toparla|tuzlu oldu|dagil(di|iyor)|sulu oldu|kabarmadi|cok (tuzlu|sulu|kati))/],
  ['puf', /(puf|dagilmasin|yapismasin|sumuk|kabarsin|citir olsun|gevrek|yumusak olsun)/], ['olcu', /(kac kisilik|kac (tane|adet|yaprak) (cik|yap|olur)|olcu)/], ['airfryer', /(airfry|fritoz|firinda (olur|yap)|firinlasam)/], ['hazir', /(hazir (al|yufka|hamur|corba)|hazirini|hazirindan|konserve)/],
  ['nerede', /(nerede|nerden|nereden|nerde|neresinde|hangi ekran|nereye (gir|yaz|tikla|bas))/], ['nasil', /^(peki |ya )*nasil|nasil (yap|ac|ekle|gir|kur)/], ['degistir', /(degistir|duzelt|duzelcek|geri al|silmek|silcem|sileyim|yanlis)/], ['kapat', /(kapat|sustur|gelmesin|istemiyorum|sadece .*(kalsin|gelsin)|gitsin|azalt)/], ['olmadi', /(olmadi|yine ayni|hala|calismiyo|gelmiyo|cikmiyo|yanmadi|pismedi|yapamadim|eskisi|acilmiyo|gozukmuyo|gorunmuyo)/],
  ['olurmu', /(var mi|oluyo mu|olur mu|gosteriyo mu|otomatik|kendi (degissin|yapsin)|destekliyo)/], ['sonra', /(ne olur|silinir mi|kaybolur|gider mi|degisir mi|sifirlan|bozulursa|yapmazsam)/], ['paylas', /(yolla|yollar|gonder|paylas|baskasi|esim(e|de)|annem de|whatsapp|disa aktar|yazdir)/], ['internet', /(internet|cevrimdisi|wifi)/], ['gizlilik', /(kim gor|goruyo|gorebili|gizli|nerede (dur|sakla)|calin)/],
  ['neyesem', /(ne (yesem|yiyeyim|yiyim|yesek|yicem|atistir|hazirla|goturey|alsam)|bul bi|bir sey bul|oner|yemek soyle|(ogle|aksam|sabah|kahvalti)[a-z]* (icin|de|yaz|da))/], ['neyapsam', /(napsam|napic|napac|ne yaps|napay|napic|napc|nasil ayarla|ne yapayim|ne yapmaliyim|nasil atlat)/], ['nesoylesem', /(ne (diyeyim|desem|soyle|diyim|cevap)|nasil soyle)/], ['icecek', /(ne icsem|ne iceyim|ne icilir|icecek)/], ['kisit', /(s[iu]z olsun|^[a-z]+s[iu]z( olsun)?$|olmasin|istemem|yapmasin ama|pisirmeden|pratik olsun|serin olsun|soguk olsun|kokmasin|klasik)/],
];
const ES = { neyap: ['neyapsam', 'azalt'], neyapsam: ['neyap'], neyesem: ['neyap'], hergun: ['miktar'], miktar: ['hergun', 'olcu'], nerede_besin: ['nerede', 'yerine'], eksik: ['yerine'], yerine: ['eksik', 'nerede'], puf: ['kurtar'], kurtar: ['puf'], nasil: ['nerede', 'puf'], degistir: ['nasil', 'nerede'], kapat: ['degistir'], olmadi: ['kurtar'], olurmu: ['nasil', 'hazir'], sonra: ['degistir'], hafif: ['airfryer', 'sekersiz'], airfryer: ['hafif'], birak: ['miktar', 'azalt'], secim: ['fark'], fark: ['secim'], sutsuz: ['eksik', 'yerine'], sekersiz: ['eksik'], etsiz: ['eksik'], kisit: ['neyesem'], neden: [], dogru: ['neden'], belirti: ['doktor'] };
/** Kişiye bağlı durum: gebelik, çocuk, şeker hastalığı önceki sözde söylendiyse cevabın yönü odur */
const DURUM = [['gebe', /(^| )(hamile(yim|yken)?|gebeyim|gebeligim|emziriyorum)( |$)/], ['cocuk', /(^| )(1[0-7]|[1-9]) yasindayim( |$)|(^| )(1[0-7]|[1-9]) yasim/], ['seker', /(seker hastasiyim|diyabetim|diyabetliyim|(^| )sekerim var|insulin direncim)/]];
const GENEL = /^(yiye|yeme|yesem|icey|icil|iceb|icme|zaman|olur|olsa|yapa|yapi|yapm|yapt|kulla|hangi|bugun|yarin|aksam|sabah|ogle|gunde|kadar|bardak|tane|bence|benim|sence|mesela|tamam|guzel|biraz|baska|nasil|neden|tekrar|gercek)/;
const DEVAMLI = /^(miktar|hergun|zarar|zaman|dogru|birak|secim|sure)$/;

/**
 * n: yeni söz, onceler: önceki sözler (eskiden yeniye, sade), g: { sohbet: cevap boş bir sohbet lafıysa true, uzgun }
 * Dönen: { metin, id, yon, puan, tur } ya da null
 */
export function konuCevabi(n, onceler, g = {}) {
  if (!V || !n || !onceler.length) return null; const kel = n.split(' ').length; if (kel > 9) return null; const buSoz = konular(n);
  const y = new Map(yonBul(n)); for (const [ad, re] of ACIK) if (re.test(n)) y.set(ad, (y.get(ad) || 0) + (ad === 'nerede' ? 0.75 : 0.45)); const hic = y.get('hicbiri') || 0; y.delete('hicbiri');
  const onu = []; [...onceler].reverse().slice(0, 3).forEach((o, i) => { for (const k of konular(o)) if (!onu.some((z) => z.id === k.id && z.t === k.t)) onu.push({ ...k, w: 1 - i * 0.1, kay: o }); });
  // "Ee ne zaman tartılayım": sözcüğü daha önceki bir sözden taşıyorsa konu odur, araya giren değil
  const govde = n.split(' ').filter((w) => w.length >= 6 && !GENEL.test(w)).map((w) => w.slice(0, 5)); for (const k of onu) if (!buSoz.some((z) => z.id === k.id) && govde.some((w) => !k.kay.includes(w) && onceler.some((o) => o !== k.kay && o.includes(w)))) k.w *= 0.3; if (!onu.length && !buSoz.length) return null;
  const tum = [n, ...onceler].join(' | '); const du = DURUM.find(([ad, re]) => re.test(onceler.slice(-3).join(' | ')) && !y.has('x'));
  // "Tahinim yok", "muzsuz": sözdeki malzeme konunun kendisi değil, eksiğidir; hücre o malzemeyi anmıyorsa malzemenin kendi karşılığı söylenir
  const yemekte = onu.find((k) => k.t === 'mutfak'); const eksikMi = /(^| )[a-z]{3,} (yok|bitti|bulamadim|kalmamis|bitmis|yoktu)( |$)|s[iu]z( |$)|(koysam|olmaz|kullansam|yerine|koymasam)/.test(n);
  if (yemekte && eksikMi && buSoz.length) { const mal = buSoz.find((k) => k.t !== 'durum' && k.t !== 'uygulama'); if (mal) { const h = yemekte.c.eksik || ''; const ad = (mal.s[0] || '').trim().slice(0, 4); const sd = sade(h); if (h && ad && sd.includes(ad)) return { metin: h, id: yemekte.id, yon: 'eksik', puan: 1, tur: 'mutfak' }; if (mal.c.yerine) return { metin: mal.c.yerine, id: mal.id, yon: 'yerine', puan: 0.8, tur: mal.t }; } }
  const aday = []; const koy = (k, w) => { for (const [ad, s] of y) { for (const [z, c] of [[ad, 1], ...(ES[ad] || []).map((x) => [x, 0.72])]) if (k.c[z]) aday.push({ k, yon: z, asil: ad, p: s * w * c }); } };
  for (const k of buSoz) koy(k, 0.95); for (const k of onu) koy(k, k.w * (buSoz.length && !buSoz.some((z) => z.id === k.id) ? 0.85 : 1));
  if (du) for (const k of [...buSoz, ...onu]) if (k.c[du[0]] && [...y].some(([ad, s]) => DEVAMLI.test(ad) && s >= 0.3)) aday.push({ k, yon: du[0], asil: du[0], p: 3 * (k.w || 1) });
  aday.sort((a, b) => b.p - a.p || (b.k.uz || 0) - (a.k.uz || 0)); let en = aday[0]; if (en && /tarif|yap(ic|c|t|sam|ay|iyo|mak)|pisir|pisi/.test(tum)) { const m = aday.find((x) => x.k.t === 'mutfak' && x.p >= en.p * 0.85); if (m) en = m; }
  const ust = [...y].sort((a, b) => b[1] - a[1])[0]; if (en && ust && ust[1] >= 0.6 && en.asil !== ust[0] && en.p < ust[1] * 0.7 && !(du && en.yon === du[0])) en = null;
  if (g.uzgun && en && en.k.t !== 'durum') return null;
  if (en && en.p >= (g.zayif && en.k.kay ? 0.27 : 0.42) && en.p > hic * 0.85) return { metin: en.k.c[en.yon], id: en.k.id, yon: en.yon, puan: en.p, tur: en.k.t, tek: !onu.some((z) => z.id === en.k.id && z.t === en.k.t) };
  if (g.sohbet && !g.uzgun) { const d = [...buSoz, ...onu].find((k) => k.t === 'durum' && k.c.devam); if (d) return { metin: d.c.devam, id: d.id, yon: 'devam', puan: 0.4, tur: 'durum' }; }
  return null;
}
const sade = (x) => x.toLocaleLowerCase('tr').replace(/[ışğüöçâîû]/g, (c) => 'isguocaiu'['ışğüöçâîû'.indexOf(c)]);
