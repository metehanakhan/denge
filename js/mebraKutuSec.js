// Hangi cevapta hangi etkileşimli kutu çıkar (22 Aralık; çizim: js/mebraKutu.js, belge: docs/tasarim/MEBRA.md §23). DOM yok.
// Cevabın kendi kartı varsa ona dokunulmaz; acil, kriz, yeme sinyali ve sağlık cevabına kutu eklenmez.
import { hareketAra } from './mebraSpor.js';
import { FOODS, kayitBul } from './foods.js';
import { store, anahtar, gunEkle, gunOku } from './store.js';
import { kayitModu } from './calc.js';
import { sadelestirZ } from './mebraZeka.js';
import { kaynakBilgisi } from './mebraMutfak.js';
import { ogutSirasi, onerilenler, seritTuru, adlaBul } from './mebraOgut.js';
import { besinKalemleri } from './mebraKomut.js';
import { icerikBul, tercihUyar } from './alerjen.js';

const YASAK = new Set(['kriz', 'yemeSinyali', 'hipoglisemi', 'acilBelirti', 'acilSoru', 'saglik', 'saglikBilgi']);
const porKcal = (b) => (b.k * (b.por?.[0]?.[1] || 100)) / 100;
/** Aynı türde, porsiyonu en az beşte bir daha az kalorili en çok üç ürün. Kalori yargısı istenmeyen durumda (gebelik) boş döner. */
export function hafifBenzer(b, adet = 3) {
  if (kayitModu(store.get().profil)) return []; const k0 = porKcal(b); if (!(k0 > 40)) return [];
  const pg = b.por?.[0]?.[1] || 100; const ayni = b.gt ? (x) => x.gt === b.gt : (x) => !x.marka && x.kat === b.kat && x.ad.split(' ').at(0) === b.ad.split(' ').at(0);
  const l = FOODS.filter((x) => x.id !== b.id && ayni(x) && x.k > 5 && !x.th && porKcal(x) <= k0 * 0.8 && (x.por?.[0]?.[1] || 100) >= pg * 0.4 && x.k <= b.k * 1.02);
  const marka = new Set(), sec = []; for (const x of l.sort((p, q) => q.k * 0 + porKcal(p) - porKcal(q))) { const m = x.marka || x.id; if (marka.has(m)) continue; marka.add(m); sec.push(x.id); if (sec.length === adet) break; } return sec;
}
/** Besin kutusunun verisi. ada: öne çıkacak değer (p, c, f, sk, l, s); g: miktar. */
export function besinKutusu(b, { g = null, ada = null } = {}) {
  const k = kaynakBilgisi(b); const m = k.metin.replace(/^Kaynak: /, '').replace(/\..*$/, '').replace(/^Türkiye'de satılan (\d+) ürünün etiketinden$/, '$1 ürünün etiketi'); return { tip: 'besin', id: b.id, g: Math.round(g || b.por?.[0]?.[1] || 100), ...(ada && ada !== 'k' ? { ada } : {}), ...(k.tahmini ? { tahmini: true } : { kaynak: m.length > 46 ? '' : m.replace(/^./, (h) => h.toLocaleUpperCase('tr')) }), hafif: hafifBenzer(b) };
}
// ---------- Kayıttan gelen seriler: kayıt azsa null döner ve kutu çizilmez ----------
const ort = (l) => l.reduce((a, x) => a + x, 0) / l.length; const ymd = (a, b) => { const [x, y] = [a, b].map((z) => new Date(`${z}T12:00:00`)); return Math.round((y - x) / 864e5); };
/** Son dört haftanın tartı ortalamaları (js/mebraDanisma.js'teki dört haftalık farkla aynı pencereler). */
export function haftaKilo(s, bugun) {
  const AD = ['Bu hafta', 'Geçen hafta', '2 hafta önce', '3 hafta önce']; const l = [3, 2, 1, 0].map((h) => { const v = (s.tarti || []).filter((x) => x.kg > 0 && x.t > gunEkle(bugun, -7 * (h + 1)) && x.t <= gunEkle(bugun, -7 * h)).map((x) => x.kg); return v.length ? { ad: AD[h], v: ort(v), n: v.length } : null; });
  return l.every(Boolean) && l[3].n >= 2 ? l : null;
}
/** Uyku (son yedi gece) ya da dinlenme nabzı (son yedi kayıt) ve kişinin önceki günlerdeki ortalaman; js/mebraSaat.js ile aynı sayı. */
export function geceler(s, ne, bugun) {
  if (ne === 'uyku') { const v = new Map((s.saglikVeri?.uyku || []).filter((x) => x.saat > 0 && x.saat < 18).map((x) => [x.t, x.saat])); const o = [...v].filter(([t]) => t < bugun && t >= gunEkle(bugun, -7)).map(([, x]) => x); if (o.length < 4) return null; return { l: [-6, -5, -4, -3, -2, -1, 0].map((n) => { const t = gunEkle(bugun, n); return { t, v: v.get(t) || 0 }; }), ort: Math.round(ort(o) * 12) / 12 }; } // yazıdaki gibi beş dakikaya yuvarlı
  const l = (s.saglikVeri?.nabiz || []).filter((x) => x.deger > 0 && x.t <= bugun).sort((a, b) => (a.t < b.t ? -1 : 1)); const son = l.at(-1); if (!son || ymd(son.t, bugun) > 2) return null; const o = l.filter((x) => x.t < son.t && x.t >= gunEkle(son.t, -14)).map((x) => x.deger); return o.length < 4 ? null : { l: l.slice(-7).map((x) => ({ t: x.t, v: x.deger })), ort: Math.round(ort(o)) };
}
const uyanlar = (l) => l.filter((y) => { try { return tercihUyar(icerikBul([{ fid: y.id, ad: y.ad }])); } catch { return true; } }); // alerji ve diyet tercihi: resimle önerilmez
const kisaYazi = (m) => { const l = m.split('\n').filter(Boolean); return l.length > 2 ? `${l[0].replace(/:$/, '.')} ${l.at(-1)}` : m; }; // liste kutuda; ekranda baş ve son cümle kalır, tam metin ekran okuyucuda
const HAREKET_GUN = /^(Pazartesi|Salı|Çarşamba|Perşembe|Cuma|Cumartesi|Pazar): (.+)$/;
function programKutusu(m) {
  const gunler = m.split('\n').map((x) => x.match(HAREKET_GUN)).filter(Boolean).map(([, g, y]) => { const k = y.match(/^(\d+ dakika ısınma), sonra (.+?); (\d+ tur)(?:, (.+))?$/); return k ? { g, bas: `${k[1]}, ${k[3]}${k[4] ? `, ${k[4]}` : ''}`, h: k[2].split(', ') } : { g, bas: y.replace(/^./, (c) => c.toLocaleUpperCase('tr')), h: [] }; });
  return gunler.length ? { tip: 'program', gunler, yazi: kisaYazi(m) } : null;
}
function marketKutusu(m) {
  const gruplar = m.split('\n').slice(1, -1).map((x) => x.match(/^([^:]{3,30}): (.+)$/)).filter(Boolean).map(([, grup, l]) => ({ grup, kalemler: l.split(/, (?![^(]*\))/).map((y) => { const z = y.match(/^(.*?) \(([^)]*)\)$/); return { ad: (z ? z[1] : y).replace(/^./, (c) => c.toLocaleUpperCase('tr')), miktar: z ? z[2] : '' }; }) }));
  return gruplar.length >= 2 ? { tip: 'alisveris', gruplar, yazi: kisaYazi(m) } : null;
}
function listeKutusu(dn, m) {
  const l = (dn.l || []).map((x) => { const k = besinKalemleri(x)[0]; const ad = adlaBul(x)?.ad; return k?.fid && k.g ? { id: k.fid, ad: ad || k.ad, g: k.g, ol: x.replace(/\s*\([^)]*\)/g, '').match(/^((?:\d+|yarım|bir) ?(?:gram|g|ml|kâse|kase|avuç|dilim|bardak|kare|adet|tane|porsiyon|kutu|top|kaşık)?)/i)?.[1] || '' } : null; }).filter(Boolean);
  return l.length >= 3 ? { tip: 'yiyecek', l, yazi: kisaYazi(m) } : null;
}
const KORU = /(doktor|hekim|eczac|112|alerji|gebe|hamile|emzir|böbrek|diyabet|insülin|ilaç|araç kullan|baş dönme|bayıl)/i;
// Kutu varken ekranda cevabın ilk cümlesi, uyarıları ve sorusu kalır; gerisi kutunun "Ayrıntısı" satırında durur
function bol(k, m) {
  const c = m.replace(/([.!?…]”?)\s+(?=[“"A-ZÇĞİÖŞÜ0-9])/g, '$1\u0000').split('\u0000'); if (c.length < 3 || m.length < 170) return k; const kal = c.map((x, i) => i === 0 || (i === 1 && c[0].length < 45) || KORU.test(x) || (i === c.length - 1 && /\?$/.test(x))); if (kal.every(Boolean)) return k;
  return { ...k, yazi: c.filter((_, i) => kal[i]).join(' '), ayrinti: c.filter((_, i) => !kal[i]).join(' ') };
}
/** Danışma cevabı: önce ye / azalt / geç, sonra yiyecekler, sonra kendi kaydının grafiği. Konu ve alt soru modelden gelir, söyleyişten değil. */
function danismaKutusu(sonuc, s) {
  const k = sonuc.danismaKonu?.alt || sonuc.dn?.gorK?.at(-1); if (!k) return null; const konu = k.split('.')[0]; const m = sonuc.metin;
  const g = ogutSirasi(k, m); if (g) { const l = g.map((x) => ({ ...x, l: x.tur === 'ye' ? uyanlar(x.l) : x.l })).filter((x) => x.l.length); if (l.length) return bol({ tip: 'ogut', gruplar: l }, m); }
  const t = seritTuru(k); if (t) { const l = uyanlar(onerilenler(m)); const y = l.slice(0, 8); if (y.length >= 3) return bol(t === 'sec' ? { tip: 'yiyecek', l: y } : { tip: 'ogut', gruplar: [{ tur: '', l: y }] }, m); }
  if ((sonuc.dn?.gorK || []).filter((x) => x.startsWith(`${konu}.`)).length > 1 || !/\d/.test(m)) return null; // grafik konu başına bir kez, yalnız cevap kişinin kendi sayısını söylüyorsa
  if (/\d kg/.test(m) && ['veremiyorum', 'durma', 'hizli', 'tarti', 'gerialma', 'kalori', 'olcu'].includes(konu) && !kayitModu(s.profil) && haftaKilo(s, anahtar())) return { tip: 'kiloHafta' };
  if (konu === 'su' && /ortalaman|hedefin/i.test(m)) return { tip: 'hafta', ne: 'su' };
  if (konu === 'adim' && /ortalaman|hedefin/i.test(m)) return { tip: 'hafta', ne: 'adim' };
  if (konu === 'protein' && /ortalaman/i.test(m) && !s.profil?.saglik?.bobrek) return { tip: 'hafta', ne: 'p' };
  if (['kalori', 'veremiyorum', 'durma', 'gece', 'aclik'].includes(konu) && /ortalama(n|s)/i.test(m) && !kayitModu(s.profil)) return { tip: 'hafta', ne: 'k' };
  if (konu === 'uyku' && geceler(s, 'uyku', anahtar()) && /^uyku\.(genel|kacsaat|istah|duzen|yorgun)$/.test(k)) return { tip: 'seri', ne: 'uyku' };
  return null;
}
function gorselKutu(sonuc, s) {
  const m = sonuc.metin || '', dn = sonuc.dn; switch (sonuc.niyet) {
    case 'danisma': return danismaKutusu(sonuc, s);
    case 'danismaMenu': return dn?.gunler?.length && m.includes('\n') ? { tip: 'plan', gunler: dn.gunler.map((g) => ({ ad: g.ad, o: g.o.map((o) => ({ ogun: o.ogun, p: o.p.map(({ k, ad, kcal }) => ({ ...(k ? { k } : {}), ad, kcal })) })) })), yazi: kisaYazi(m), ...(dn.gunler.length > 1 ? { gun: Math.max(0, dn.gunler.findIndex((g) => g.ad === sonuc.dnSon)) } : {}) } : null;
    case 'danismaProgram': return dn?.tip === 'program' ? programKutusu(m) : null;
    case 'danismaListe': return dn?.tip === 'market' ? marketKutusu(m) : dn?.tip === 'kalem' ? listeKutusu(dn, m) : null;
    case 'kendiVerin': { const ne = /dinlenme nabz/.test(m) && !/kaydın yok/.test(m) ? 'nabiz' : /(gece|gecenin|uyku).*(uyumuşsun|ortalama)/.test(m) ? 'uyku' : null; return ne && !/(geçen (ay|hafta)|bu ay)/i.test(m) && geceler(s, ne, anahtar()) ? { tip: 'seri', ne } : null; }
    case 'saatVeri': { const ne = /^Dinlenme nabzın/.test(m) ? 'nabiz' : /uyumuşsun|uyku kaydı/.test(m) ? 'uyku' : null; return ne && geceler(s, ne, anahtar()) ? { tip: 'seri', ne } : null; }
    // Spor (js/mebraSpor.js): ağrı sorusu yazı kalır; hareketin adımları kutuda numaralı durduğu için ekrandaki yazıdan düşer
    case 'sporHareket': { const id = sonuc.eylemler?.[0]?.id; const h = hareketAra(sadelestirZ(m.split(/ şöyle yapılır| şu bölgeleri/)[0])); const nasil = h?.teknik?.join(' '); return id && h?.id === id && m.includes(nasil) ? { tip: 'spor', hareket: id, yazi: m.replace(nasil, '').replace(/ {2,}/g, ' ').trim() } : null; }
    case 'sporAntrenman': { const id = sonuc.eylemler?.[0]?.id; return id ? { tip: 'spor', antrenman: id } : null; }
    case 'durum': { const l = m.split('\n').map((x) => x.match(/^([^:]{2,24}): (.+)$/)).filter(Boolean).map(([, a, b]) => [a, b]); return l.length >= 3 ? { tip: 'ozet', baslik: 'Geçen aya göre', satirlar: l, yazi: m.split('\n').filter((x) => !/^[^:]{2,24}: /.test(x)).join(' ') } : null; }
    default: return null;
  }
}
const ADIM = /(^| )adim/, SU = /(^| )(su|suyu|suyum)( |$)/, PROTEIN = /protein/;
/** Hazır cevaba uygun kutuyu takar; yoksa cevabı olduğu gibi döner. */
export function kutuTak(sonuc, metin, s) {
  if (!sonuc || YASAK.has(sonuc.niyet) || sonuc.acil || sonuc.w?.acil || sonuc.gorusme || sonuc.rutin || sonuc.akis) return sonuc; const n = sadelestirZ(metin); const w = sonuc.w;
  if (w?.tip === 'ozet' && w.baslik === 'Haftanın özeti') return { ...sonuc, w: { ...w, hafta: true, ne: 'k' } }; // satırlar durur, üstüne yedi sütun gelir
  if (w?.tip === 'karsilastir') { const bul = (z) => z.id || FOODS.find((f) => f.ad === z.ad)?.id || FOODS.find((f) => f.ad.replace(/\s*\(.*?\)/g, '') === z.ad)?.id || null; return { ...sonuc, w: { ...w, a: { ...w.a, id: bul(w.a) }, b: { ...w.b, id: bul(w.b) } } }; }
  if (!w || (sonuc.niyet === 'danismaMenu' && w.tip === 'tarif')) { const y = gorselKutu(sonuc, s); if (y) return { ...sonuc, w: { ...y, gorsel: true } }; }
  if (w) return sonuc;
  // Eski yolun küçük bilgi kartı ("Öğün ekle" düğmeli) yeni kutuya döner
  const id = sonuc.baglam?.besin; const bk = (sonuc.kartlar || []).some((k) => k.tip === 'bilgi');
  if (id && bk && ['kacKalori', 'urun'].includes(sonuc.niyet)) { const b = (s.ozel || []).find((x) => x.id === id) || kayitBul(id); if (b) return { ...sonuc, kartlar: [], eylemler: [], w: besinKutusu(b) }; }
  if (sonuc.niyet === 'sorgu' && ADIM.test(n)) return { ...sonuc, w: { tip: 'hafta', ne: 'adim', ...(/bugun/.test(n) ? { gun: 6 } : {}) } };
  if (sonuc.niyet === 'sorgu' && SU.test(n) && /(hafta|son|ortalama)/.test(n)) return { ...sonuc, w: { tip: 'hafta', ne: 'su' } };
  if (s.profil?.saglik?.bobrek && PROTEIN.test(n)) return sonuc;
  if (sonuc.niyet === 'protein') return { ...sonuc, w: { tip: 'hafta', ne: 'p', gun: 6 } };
  if (sonuc.niyet === 'eksikler') return { ...sonuc, w: { tip: 'hafta', ne: /protein/.test(sonuc.metin) && !s.profil?.saglik?.bobrek ? 'p' : 'k' } };
  if (sonuc.niyet === 'ogunDurum') { const t = /(^| )dun( |$)/.test(n) ? gunEkle(anahtar(), -1) : /(bugun|ne yedim)/.test(n) ? anahtar() : null; if (t && Object.values(gunOku(t)?.ogun || {}).some((l) => l?.length)) return { ...sonuc, w: { tip: 'gunOgun', t } }; }
  return sonuc;
}
