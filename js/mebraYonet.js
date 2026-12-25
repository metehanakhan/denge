// Sohbetten uygulamanın bütününü yönetme (docs/tasarim/ASISTAN_EGITIM.md §5): elle yapılan her işin komutu.
// İki tür iş var:
//   1. Kayıt ya da ayar değiştiren iş: onay kartı açar ("yonet" eylemi). Yazmadan önce aynı ekranın sınırları denetlenir;
//      "Geri al" değişen yolları birebir eski hâline koyar (js/mebraEylem.js ortak düzeneği).
//   2. Form, kamera, izin, paylaşım ya da geri alınamayan silme: doğru ekranı kendisi açar; son dokunuş ve uygulamanın
//      kendi onay penceresi kullanıcıda kalır.
import { store, anahtar, gun, gunOku, gunEkle, uid, saatEk, kalemleriEkle, sablonlar, sablonKaydet, sablonSil, VARSAYILAN_AD, GIYSI_ALANLARI, tarihten } from './store.js';
import { AKTIVITE, HIZLAR, HAREKETLER, hareketKcal, SAYAC, hizKilidi, hedefKiloAlt, ogunDagilimi, plan, kayitModu, gunlukSodyumSiniri, gunHedefi, proteinKademesi } from './calc.js';
import { sayilariCevir, ekAyir, gunBul, ogunBul, gunAdi, kalemEsle, besinKalemleri } from './mebraKomut.js';
import { sadelestirZ } from './mebraZeka.js';
import { ORUC_PLANLARI, HEDEFLER, hatirlatmaAyarlari, eylemTuruEkle } from './mebraEylem.js';
import * as KC from './koc.js';
import * as MD from './mod.js';
import * as PL from './plan.js';
import { takasBul, takasUygula, takasGec, takasMetni } from './takas.js';
import { giysiKaydet, giysiSil, referanslar, referansSil } from './giysiOlcu.js';
import { TAHLIL, FORM } from './saglik.js';
import { tarifBul, tarifler, tarifKalemi, planGunleri, haftaBasi, otomatikDoldur, alisverisListesi } from './tarifler.js';
import { MENULER, menuOlcekle } from './menuler.js';
import { TUM_BOLGELER } from './content.js';
import { KONTROL, kontrolYaz } from './mebraSaglik.js';
import { FOODS } from './foods.js';
import { favoriler, tumTablolar } from './bedenEkran.js';
import { gununGorevleri, gorevTamam } from './program.js';
import { antrenmanHaftasi, haftaPlani } from './antrenman.js';
import { sayi, ondalik, ondalikSabit } from './ui.js';

const OGUN = { kahvalti: 'Kahvaltı', ogle: 'Öğle yemeği', aksam: 'Akşam yemeği', ara: 'Ara öğün' };
const OGUN_YON = { kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' };
const GUN_AD = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
const GUN_SADE = ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi'];
const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const cm = (x) => `${ondalik(x)} cm`;
const buyuk = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const yalin = (x) => String(x).replace(/\s*\(.*?\)/g, '').trim();
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, niyet: 'eylem', ...ek });
const ret = (metin, ciplar = []) => C(metin, { niyet: 'komut', ciplar, adimlar: ['İsteğini okudum', 'Kayıtlarına baktım'] });
const iki = (x) => String(x).padStart(2, '0');
const AY = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];
const markalar = () => [...new Set(tumTablolar().map((t) => t.marka))];
let no = 0;
const eid = () => `y${Date.now().toString(36)}${(no++).toString(36)}`;
// Onay kartı. satir: [ad, önce, sonra]
const kart = (is, arg, baslik, satirlar, metin, { tehlike = false, not = null } = {}) => (satirlar.length === 1 && satirlar[0][1] && satirlar[0][1] === satirlar[0][2] ? ret(`${satirlar[0][0]}: ${satirlar[0][2]}. Zaten böyle; değiştirecek bir şey yok.`) : C(metin, {
  w: { tip: 'eylemOnay', eid: eid(), eylem: { tur: 'yonet', is, ...arg }, baslik, satirlar: satirlar.map(([ad, once, sonra]) => ({ ad, once: once || '', sonra })), not: not || (tehlike ? 'Onaydan sonra da “Geri al” ile eski hâline döner.' : null), tehlike, durum: 'bekliyor' },
  ciplar: ['Onayla', 'Vazgeç'], adimlar: ['İsteğini okudum', 'Kayıtlarına baktım', 'Onay kartını hazırladım'],
}));
// Ekran açan iş: düğme de çıkar, ekran kendiliğinden açılır
const ac = (is, metin, arg = {}) => C(metin, { niyet: 'komut', eylemler: [{ tip: 'yonetAc', is, ...arg, ad: arg.ad || EKRAN[is]?.ad || 'Ekranı aç', oto: true }], ciplar: ['Başka ne yapabilirsin?'], adimlar: ['İsteğini okudum', 'Doğru ekranı buldum'] });
const profilYol = (...a) => a.map((x) => ['profil', x]);
const gunYol = (t, x) => (s) => [s.gunler?.[t] ? ['gunler', t, x] : ['gunler', t]];
const P = (d) => d.profil;

// ---------- 1. Yazan işler: yol (geri alma), tam (denetim; null = yapılabilir), yap ----------
const IS = {
  hizliKalori: { yol: (e) => gunYol(e.t, 'ogun'), tam: (s, e) => (e.k > 0 && e.k < 10000 ? null : 'sinir'), yap: (e) => store.guncelle(() => { gun(e.t).ogun[e.ogun].push({ id: uid(), fid: null, ad: e.ad, g: 0, por: 'hızlı', mik: 1, k: e.k, p: 0, c: 0, f: 0, l: 0, s: 0, ...saatEk(e.t) }); }) },
  kopya: { yol: (e) => (s) => [...gunYol(e.t, 'ogun')(s), ['son']], tam: (s, e) => (s.gunler?.[e.kt]?.ogun?.[e.ko]?.length ? null : 'yok'), yap: (e) => kalemleriEkle(gunOku(e.kt).ogun[e.ko], e.t, e.ogun) },
  kalemler: { yol: (e) => (s) => [...gunYol(e.t, 'ogun')(s), ['son']], tam: (s, e) => (e.kalemler?.length ? null : 'yok'), yap: (e) => kalemleriEkle(e.kalemler, e.t, e.ogun) },
  gunMenusu: { yol: (e) => gunYol(e.t, 'ogun'), tam: (s, e) => (MENULER.some((m) => m.id === e.menu) ? null : 'yok'), yap: (e) => { const o = menuOlcekle(MENULER.find((m) => m.id === e.menu), gunHedefi(e.t, plan()), store.get().profil); store.guncelle(() => { const g = gun(e.t); for (const [og, v] of Object.entries(o.ogunler)) for (const x of v.liste) g.ogun[og].push({ id: uid(), fid: x.besin.id, ad: x.ad, g: Math.round(x.gram), por: x.porAd, mik: x.mik, k: x.k, p: x.p, c: x.c, f: x.f, l: x.l, s: x.s }); }); } },
  sablonKaydet: { yol: () => () => [['sablonlar']], tam: (s, e) => (s.gunler?.[e.t]?.ogun?.[e.ogun]?.length ? null : 'yok'), yap: (e) => sablonKaydet(e.t, e.ogun, e.ad) },
  sablonSil: { yol: () => () => [['sablonlar']], tam: (s, e) => ((s.sablonlar || []).some((x) => x.id === e.id) ? null : 'yok'), yap: (e) => sablonSil(e.id) },
  takas: { yol: (e) => (s) => [...gunYol(e.t, 'ogun')(s), ['takaslar']], tam: (s, e) => (kalem(s, e) && takasBul(kalem(s, e)) ? null : 'yok'), yap: (e) => takasUygula(e.t, e.ogun, e.id) },
  takasGec: { yol: (e) => gunYol(e.t, 'ogun'), tam: (s, e) => (kalem(s, e) ? null : 'yok'), yap: (e) => takasGec(e.t, e.ogun, e.id) },
  neden: { yol: (e) => gunYol(e.t, 'ogun'), tam: (s, e) => (kalem(s, e) ? null : 'yok'), yap: (e) => KC.nedenKaydet(e.t, 'ara', e.id, e.deger) },
  disarida: { yol: (e) => gunYol(e.t, 'disarida'), yap: (e) => store.guncelle(() => { if (e.ac) gun(e.t).disarida = true; else delete gun(e.t).disarida; }) },
  yemekKaydet: { yol: () => () => [['ozel']], tam: (s, e) => (e.besin?.ad && e.besin.k >= 0 && e.besin.k <= 900 ? null : 'sinir'), yap: (e) => store.guncelle((d) => { d.ozel = [e.besin, ...d.ozel.filter((x) => x.id !== e.besin.id)]; }) },
  yemekSil: { yol: () => () => [['ozel'], ['favori'], ['tarifler']], tam: (s, e) => (s.ozel.some((x) => x.id === e.id) || (e.tarif && (s.tarifler || []).some((x) => x.id === e.tarif)) ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.ozel = d.ozel.filter((x) => x.id !== e.id); d.favori = d.favori.filter((x) => x !== e.id); if (e.tarif) d.tarifler = (d.tarifler || []).filter((x) => x.id !== e.tarif); }) },
  gunTamam: { yol: (e) => gunYol(e.t, 'tamam'), yap: (e) => store.guncelle(() => { gun(e.t).tamam = !!e.ac; }) },
  dunTahmin: { yol: (e) => (s) => (s.gunler?.[e.t] ? [['gunler', e.t, 'ogun'], ['gunler', e.t, 'tahmini']] : [['gunler', e.t]]), tam: (s, e) => (e.k > 0 && e.k < 10000 ? null : 'sinir'), yap: (e) => store.guncelle(() => { const g = gun(e.t); g.tahmini = true; const pl = plan(); const p = Math.round(pl.protein * e.oran); const f = Math.round(pl.yag * e.oran); g.ogun.ara.push({ id: uid(), fid: null, ad: `Tahmini gün (${e.ad})`, g: 0, por: 'hızlı', mik: 1, k: e.k, p, c: Math.max(0, Math.round((e.k - p * 4 - f * 9) / 4)), f, l: 0, s: 0, tahmini: true }); }) },
  dunBos: { yol: (e) => gunYol(e.t, 'bosBirak'), yap: (e) => store.guncelle(() => { gun(e.t).bosBirak = true; }) },
  sayac: { yol: (e) => gunYol(e.t, 'sayac'), tam: (s, e) => (Math.abs(e.d) > 0 && Math.abs(e.d) <= 20 ? null : 'sinir'), yap: (e) => store.guncelle(() => { const g = gun(e.t); g.sayac ??= {}; if (e.ne === 'ekmek') { g.sayac.ekmek ??= {}; g.sayac.ekmek[e.turu] = Math.max(0, (g.sayac.ekmek[e.turu] || 0) + e.d); } else g.sayac[e.ne] = Math.max(0, (g.sayac[e.ne] || 0) + e.d); }) },
  olcuSil: { yol: () => () => [['olcum']], tam: (s, e) => ((s.olcum || []).some((o) => o.t === e.t && o[e.bolge] != null) ? null : 'yok'), yap: (e) => store.guncelle((d) => { const k = d.olcum.find((o) => o.t === e.t); delete k[e.bolge]; if (Object.keys(k).length <= 1) d.olcum = d.olcum.filter((o) => o !== k); }) },
  giysi: { yol: () => () => [['giysiOlcu']], tam: (s, e) => { const a = GIYSI_ALANLARI.find((x) => x.id === e.id); return a && e.cm >= a.aralik[0] && e.cm <= a.aralik[1] ? null : 'sinir'; }, yap: (e) => store.guncelle((d) => { giysiKaydet(d, e.id, e.cm, e.t); }) },
  giysiSil: { yol: () => () => [['giysiOlcu']], tam: (s, e) => (s.giysiOlcu?.[e.id]?.some((x) => x.t === e.t) ? null : 'yok'), yap: (e) => store.guncelle((d) => giysiSil(d, e.id, e.t)) },
  hareketDegis: { yol: (e) => gunYol(e.t, 'hareket'), tam: (s, e) => ((s.gunler?.[e.t]?.hareket || []).some((x) => x.id === e.id) ? (e.dk >= 1 && e.dk <= 600 ? null : 'sinir') : 'yok'), yap: (e) => store.guncelle(() => { const h = HAREKETLER.find((x) => x.id === e.tip); const g = gun(e.t); g.hareket = g.hareket.map((x) => (x.id === e.id ? { ...x, tip: h.id, ad: h.ad, dk: e.dk, kcal: hareketKcal(h.met, e.dk) } : x)); }) },
  adimHc: { yol: (e) => gunYol(e.t, 'adim'), tam: (s, e) => (s.gunler?.[e.t]?.adimHc != null ? null : 'yok'), yap: (e) => store.guncelle(() => { const g = gun(e.t); g.adim = g.adimHc; }) },
  antrenman: { yol: (e) => (s) => [...gunYol(e.t, 'hareket')(s), ['antrenman']], tam: (s, e) => (e.dk >= 1 && e.dk <= 240 ? null : 'sinir'), yap: (e) => { const h = HAREKETLER.find((x) => x.id === 'agirlik'); const pr = haftaPlani(e.hafta); store.guncelle((d) => { d.antrenman ??= { baslangic: null, gecmis: [] }; if (!d.antrenman.baslangic) d.antrenman.baslangic = e.t; d.antrenman.gecmis = [...(d.antrenman.gecmis || []), { t: e.t, hafta: e.hafta, sure: e.dk, hareketler: pr.hareketler.map((x) => ({ id: x.id, setler: Array(pr.set).fill(x.hedef) })) }]; gun(e.t).hareket.push({ id: uid(), tip: h.id, ad: 'Ev antrenmanı', dk: e.dk, kcal: hareketKcal(h.met, e.dk) }); }); } },
  kuvvetBasla: { yol: () => () => [['antrenman']], yap: () => store.guncelle((d) => { d.antrenman = { ...(d.antrenman || { gecmis: [] }), baslangic: anahtar() }; }) },
  saglik: { yol: (e) => () => [['saglikVeri', e.ne]], tam: (s, e) => (saglikTam(e) ? null : 'sinir'), yap: (e) => store.guncelle((d) => { d.saglikVeri ??= {}; const l = (d.saglikVeri[e.ne] ??= []); const v = l.find((x) => x.t === e.kayit.t && ['tahlil', 'form'].includes(e.ne)); if (v) Object.assign(v, e.kayit); else l.push(e.kayit); l.sort((a, b) => (a.t + (a.zaman || '')).localeCompare(b.t + (b.zaman || ''))); }) },
  saglikSil: { yol: (e) => () => [['saglikVeri', e.ne]], tam: (s, e) => (s.saglikVeri?.[e.ne]?.[e.i] ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.saglikVeri[e.ne].splice(e.i, 1); }) },
  kontrolSil: { yol: () => () => [['mebra', 'kontrol']], tam: (s, e) => (s.mebra?.kontrol?.[e.id] ? null : 'yok'), yap: (e) => store.guncelle((d) => { delete d.mebra.kontrol[e.id]; }) },
  profil: { yol: (e) => () => profilYol(...Object.keys(e.alan), ...(e.alan.saglik ? ['hiz'] : [])).concat(e.alan.saglik ? [['oruc']] : []), tam: (s, e) => profilTam(s, e.alan), yap: (e) => store.guncelle((d) => { const a = structuredClone(e.alan); if (a.saglik) { a.saglik = { ...(d.profil.saglik || {}), ...a.saglik }; if (a.saglik.insulin && d.profil.hiz >= 1) d.profil.hiz = 0.75; } Object.assign(d.profil, a); }) },
  harcama: { yol: () => () => [['profil', 'sonTdee'], ['platoGizli']], yap: () => KC.harcamayiYenidenHesapla() },
  hizGeri: { yol: () => () => profilYol('hiz', 'hizYavasla'), tam: (s) => (yavasladi(s.profil) ? null : 'yok'), yap: () => store.guncelle((d) => { const h = d.profil.hizYavasla; d.profil.hiz = h.once; h.yeni = h.once; }) },
  mod: { yol: () => () => profilYol('mod', 'modBaslangic', 'modBitis', 'bakimHafta', 'bakimKilo', 'toparlanma', 'geriErtele', 'kayipBaslangic', 'sonMola'), tam: (s) => (kayitModu(s.profil) ? 'kayit' : null), yap: (e) => ({ bakim: () => MD.bakimaGec(), mola: () => MD.molaBaslat(anahtar(), e.hafta), kayip: () => MD.kayibaDon(), toparlanma: () => MD.toparlanmaBaslat(), toparlanmaRed: () => MD.toparlanmaReddet() })[e.mod]() },
  ramazan: { yol: () => () => profilYol('ramazan'), tam: (s, e) => (e.deger.acik && kayitModu(s.profil) ? 'kayit' : null), yap: (e) => store.guncelle((d) => { d.profil.ramazan = { ...MD.ramazanAyar(d.profil), ...e.deger }; }) },
  orucPlan: { yol: () => () => [['oruc', 'plan']], tam: (s, e) => (kayitModu(s.profil) ? 'kayit' : ORUC_PLANLARI.includes(e.plan) ? null : 'sinir'), yap: (e) => store.guncelle((d) => { d.oruc.plan = e.plan; }) },
  programBasla: { yol: () => () => [['program']], yap: () => store.guncelle((d) => { d.program = { aktif: true, baslangic: anahtar(), isaret: {}, kutlanan: {} }; }) },
  programKart: { yol: () => () => [['program', 'aktif'], ['program', 'kapatan']], tam: (s) => (s.program ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.program.aktif = !!e.ac; if (e.ac) delete d.program.kapatan; else d.program.kapatan = 'kullanici'; }) },
  gorev: { yol: () => () => [['program', 'isaret']], tam: (s) => (s.program ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.program.isaret ??= {}; const l = new Set(d.program.isaret[e.t] || []); if (e.ac) l.add(e.id); else l.delete(e.id); d.program.isaret[e.t] = [...l]; }) },
  programKaydir: { yol: () => () => [['program', 'baslangic']], tam: (s, e) => (s.program?.baslangic && e.gun > 0 && e.gun < 400 ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.program.baslangic = gunEkle(d.program.baslangic, e.gun); }) },
  planSil: { yol: () => () => [['plan']], tam: planTam, yap: () => PL.planSil() },
  planSecenek: { yol: (e) => gunYol(e.t, 'ogun'), tam: (s, e) => (PL.ogunSecenekleri(e.grup, s).some((x) => x.id === e.id) ? null : 'yok'), yap: (e) => PL.secenekYaz(PL.ogunSecenekleri(e.grup).find((x) => x.id === e.id), e.grup, e.t) },
  planAdim: { yol: () => () => [['plan', 'gunluk']], tam: planTam, yap: (e) => PL.adimIsaretle(e.t, e.id, true) },
  planAdimKaldir: { yol: () => () => [['plan', 'gunluk']], tam: (s, e) => (PL.isaretli(e.t, e.id, s) ? null : 'yok'), yap: (e) => PL.adimIsaretle(e.t, e.id, false) },
  planAlis: { yol: () => () => [['plan', 'alisveris']], tam: planTam, yap: (e) => PL.alisverisIsaretle(e.id, e.ac) },
  planAlisSifir: { yol: () => () => [['plan', 'alisveris'], ['plan', 'alisverisHafta']], tam: planTam, yap: () => PL.alisverisSifirla() },
  planHatirlat: { yol: () => () => [['plan', 'hatirlatma']], tam: planTam, yap: (e) => { for (const id of e.idler) PL.hatirlatmaAyarla(id, e.ac); } },
  planYogunNot: { yol: () => () => [['plan', 'yogunMod']], tam: (s) => (s.plan?.yogunMod ? null : 'yok'), yap: (e) => (e.sikayet ? PL.yogunSikayet() : PL.yogunKontrolGoruldu(e.hafta)) },
  haftalikDoldur: { yol: () => () => [['haftalikPlan']], yap: () => { const s = store.get(); const e = s.haftalikPlan; const bugun = anahtar(); const bas = e?.gunler && planGunleri(e.bas).includes(bugun) ? e.bas : haftaBasi(bugun); const tohum = e?.bas === bas ? (e.tohum || 0) + 1 : 0; const hedef = plan().hedef; store.guncelle((d) => { d.haftalikPlan = { bas, tohum, hedef, gunler: otomatikDoldur(bas, hedef, tohum, gunlukSodyumSiniri(d.profil)), kayit: e?.bas === bas ? e.kayit || {} : {}, isaret: {} }; }); } },
  haftalikSil: { yol: () => () => [['haftalikPlan']], tam: (s) => (s.haftalikPlan ? null : 'yok'), yap: () => store.guncelle((d) => { delete d.haftalikPlan; }) },
  haftalikKaydet: { yol: (e) => (s) => [...gunYol(e.t, 'ogun')(s), ['haftalikPlan', 'kayit']], tam: (s, e) => (s.haftalikPlan?.gunler?.[e.t]?.[e.ogun]?.length ? null : 'yok'), yap: (e) => store.guncelle((d) => { gun(e.t).ogun[e.ogun].push(...d.haftalikPlan.gunler[e.t][e.ogun].map((x) => ({ id: uid(), ...tarifKalemi(x.t, x.m) }))); d.haftalikPlan.kayit = { ...(d.haftalikPlan.kayit || {}), [`${e.t}|${e.ogun}`]: true }; }) },
  haftalikDegis: { yol: () => () => [['haftalikPlan', 'gunler']], tam: (s, e) => (s.haftalikPlan?.gunler?.[e.t] && tarifBul(e.tarif) ? null : 'yok'), yap: (e) => store.guncelle((d) => { const g = d.haftalikPlan.gunler[e.t]; g[e.ogun] = e.ekle ? [...(g[e.ogun] || []), { t: e.tarif, m: 1 }] : [{ t: e.tarif, m: 1 }]; }) },
  haftalikIsaretSifir: { yol: () => () => [['haftalikPlan', 'isaret']], tam: (s) => (s.haftalikPlan ? null : 'yok'), yap: () => store.guncelle((d) => { d.haftalikPlan.isaret = {}; }) },
  haftalikIsaret: { yol: () => () => [['haftalikPlan', 'isaret']], tam: (s) => (s.haftalikPlan ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.haftalikPlan.isaret = { ...(d.haftalikPlan.isaret || {}), [e.fid]: e.ac }; }) },
  suHatirlat: { yol: () => () => [['hatirlatma']], tam: (s, e) => (e.su.aralik >= 1 && e.su.aralik <= 6 && e.su.bas < e.su.bit ? null : 'sinir'), yap: (e) => store.guncelle((d) => { d.hatirlatma = { ...hatirlatmaAyarlari(d), su: e.su }; }) },
  widgetKilo: { yol: () => () => [['widget']], yap: (e) => store.guncelle((d) => { d.widget = { ...(d.widget || {}), kiloGoster: e.ac }; }) },
  bulKaldir: { yol: () => () => [['beden', 'bul']], tam: (s) => (s.beden?.bul ? null : 'yok'), yap: () => store.guncelle((d) => { d.beden = { ...d.beden, bul: null }; }) },
  referansSil: { yol: () => () => [['beden', 'referans']], tam: (s, e) => (referanslar(s).some((r) => r.id === e.id) ? null : 'yok'), yap: (e) => store.guncelle((d) => referansSil(d, e.id)) },
  tabloSil: { yol: () => () => [['beden', 'ozel']], tam: (s, e) => (s.beden?.ozel?.some((x) => x.id === e.id) ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.beden = { ...d.beden, ozel: d.beden.ozel.filter((x) => x.id !== e.id) }; }) },
  eger: { yol: () => () => [['egerPlanlari']], tam: (s, e) => (e.plan?.eger && e.plan.o ? null : 'sinir'), yap: (e) => KC.egerKaydet(e.plan) },
  egerSil: { yol: () => () => [['egerPlanlari']], tam: (s, e) => ((s.egerPlanlari || []).some((x) => x.id === e.id) ? null : 'yok'), yap: (e) => KC.egerSil(e.id) },
  egerGizle: { yol: () => () => [['egerGizli']], tam: (s, e) => ((s.egerPlanlari || []).some((x) => x.id === e.id) ? null : 'yok'), yap: (e) => KC.egerGizle(anahtar(), e.id) },
  kontrolYaz: { yol: () => () => [['mebra', 'kontrol']], tam: (s, e) => (KONTROL[e.id] && e.t <= anahtar() ? null : 'sinir'), yap: (e) => store.guncelle((d) => { kontrolYaz(d, e.id, e.t); }) },
  markaFavori: { yol: () => (s) => (s.beden ? [['beden', 'favoriler']] : [['beden']]), tam: (s, e) => (markalar().includes(e.marka) ? null : 'yok'), yap: (e) => { const l = favoriler(); store.guncelle((d) => { d.beden = { ...(d.beden || {}), favoriler: e.ac ? [...l.filter((x) => x !== e.marka), e.marka] : l.filter((x) => x !== e.marka) }; }); } },
  planTahlil: { yol: () => () => [['saglikVeri', 'tahlil']], tam: (s) => (Object.keys(PL.tahlilEsle(s.plan?.klinik || [])).length ? null : 'yok'), yap: () => PL.tahlilAktar(store.get().plan.klinik) },
  deneyim: { yol: () => () => [...profilYol('deneyim', 'tanis'), ['program', 'aktif'], ['program', 'kapatan']], tam: (s, e) => (['var', 'yok'].includes(e.deger) ? null : 'sinir'), yap: (e) => store.guncelle((d) => { d.profil.tanis = { ...(d.profil.tanis || {}), deneyim: anahtar() }; d.profil.deneyim = e.deger; if (e.deger === 'var' && d.program?.aktif) { d.program.aktif = false; d.program.kapatan = 'deneyim'; } }) },
  ipucu: { yol: () => () => [['mebra', 'ipucuKapali']], yap: (e) => store.guncelle((d) => { d.mebra = { ...(d.mebra || {}), ipucuKapali: !e.ac }; }) },
  ozet: { yol: () => () => [['mebra', 'ozetKapali']], yap: (e) => store.guncelle((d) => { d.mebra = { ...(d.mebra || {}), ozetKapali: !e.ac }; }) },
  hcTur: { yol: (e) => () => [['hc', e.yon]], tam: (s) => (s.hc ? null : 'yok'), yap: (e) => store.guncelle((d) => { d.hc[e.yon] = { ...(d.hc[e.yon] || {}), [e.id]: e.ac }; }) },
};
const yavasladi = (p) => !!p.hizYavasla?.once && p.hizYavasla.once !== p.hiz; // js/kocEkran.js ile aynı alan
function planTam(s) { return s.plan ? null : 'yok'; }
const kalem = (s, e) => (s.gunler?.[e.t]?.ogun?.[e.ogun || 'ara'] || []).find((x) => x.id === e.id);
const TAHLIL_ARALIK = { aclikSeker: [30, 700], hba1c: [3, 20], ldl: [10, 500], hdl: [10, 200], trigliserit: [20, 3000], alt: [3, 2000] };
const FORM_ARALIK = { oturKalk: [0, 60], yuruyusDk: [4, 60], kat: [0, 60], beden: [26, 80], kemer: [1, 15] };
function saglikTam({ ne, kayit: k }) {
  if (ne === 'nabiz') return k.deger >= 30 && k.deger <= 220;
  const A = ne === 'tahlil' ? TAHLIL_ARALIK : ne === 'form' ? FORM_ARALIK : null; if (!A) return false;
  return Object.entries(k).every(([a, v]) => !A[a] || (v >= A[a][0] && v <= A[a][1]));
}
// Profil sınırları Profil formuyla aynı (js/views/daha.js profilAc); sohbetten gevşetilemez
function profilTam(s, a) {
  const p = s.profil; const kg = (x) => x >= 35 && x <= 350;
  if (a.hedefKilo != null) { if (kayitModu(p)) return 'kayit'; if (!kg(a.hedefKilo) || a.hedefKilo < Math.min(hedefKiloAlt(p.boy), p.kilo) - 1e-9) return 'sinir'; }
  if (a.baslangicKilo != null && !kg(a.baslangicKilo)) return 'sinir';
  if (a.hiz != null) { if (kayitModu(p)) return 'kayit'; if (!HIZLAR.some((h) => h.v === a.hiz) || hizKilidi(p, a.hiz)) return 'sinir'; }
  if (a.aktivite != null && !AKTIVITE.some((x) => x.v === a.aktivite)) return 'sinir';
  if (a.kontrolGunu != null && !(a.kontrolGunu >= 0 && a.kontrolGunu <= 6)) return 'sinir';
  if (a.ogunDagilim && (Object.values(a.ogunDagilim).reduce((x, y) => x + y, 0) !== 100 || Object.values(a.ogunDagilim).some((x) => x < 0))) return 'sinir';
  if (a.proteinElle != null && !(p.saglik?.bobrek && a.proteinElle >= 20 && a.proteinElle <= 250)) return 'sinir';
  if (a.saglik?.hamile && p.cinsiyet !== 'k') return 'sinir';
  return null;
}
eylemTuruEkle('yonet', {
  yollar: (s, e) => (IS[e.is] ? IS[e.is].yol(e)(s) : []),
  denetle: (s, e) => (IS[e.is] ? IS[e.is].tam?.(s, e) ?? null : 'bilinmeyen'),
  uygula: (e) => { IS[e.is].yap(e); },
});

// ---------- 2. Ekran açan işler ----------
const alt = (x) => async () => (await import('./mebraEylem.js')).altSayfaAc(x);
const git = async (rota, sonra) => { const { ortak } = await import('./ortak.js'); ortak.git(rota); if (sonra) { for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 80)); if (await sonra(document.querySelector('#icerik'))) return true; } } return true; };
const tikla = (rota, sec) => () => git(rota, (k) => { const b = k?.querySelector(sec); b?.click(); return !!b; });
const plana = (bolum) => async () => { window.dispatchEvent(new CustomEvent('kiloa:planAc', { detail: { bolum } })); };
const EKRAN = {
  barkod: { ad: 'Barkod okut', ac: async (e) => (await import('./yemekSec.js')).barkodAc({ tarih: anahtar(), ogun: e.ogun || (await import('./yemekSec.js')).ogunTahmin?.() || 'ara' }) },
  yemekAra: { ad: 'Yemek ara', ac: async (e) => { (await import('./yemekSec.js')).yemekEkleAc({ tarih: anahtar(), ogun: e.ogun || undefined }); if (!e.sorgu) return; for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 80)); const g = document.querySelector('.sayfa [data-ara], .sayfa input[type="search"]'); if (g) { g.value = e.sorgu; g.dispatchEvent(new Event('input', { bubbles: true })); return; } } } },
  hizliKalori: { ad: 'Hızlı kalori', ac: async (e) => (await import('./yemekSec.js')).hizliEkleAc({ tarih: anahtar(), ogun: e.ogun || undefined }) },
  yemekOlustur: { ad: 'Kendi yemeğini ekle', ac: async (e) => (await import('./yemekSec.js')).ozelYemekAc({ baslangic: { ad: e.yemek || '' } }) },
  yemekDuzenle: { ad: 'Yemeği düzenle', ac: async (e) => (await import('./yemekSec.js')).ozelYemekAc({ duzenle: store.get().ozel.find((x) => x.id === e.id) || null }) },
  yemeklerim: { ad: 'Yemeklerim', ac: alt('yemeklerim') },
  katalog: { ad: 'Yemek kataloğu', ac: async (e) => (await import('./yemekSec.js')).yemekEkleAc({ tarih: anahtar(), ogun: e.ogun || undefined }) },
  gun: { ad: 'O günü aç', ac: async (e) => { const { ortak } = await import('./ortak.js'); ortak.gun = e.t; ortak.git('ogunler'); ortak.yenile?.(); } },
  menuler: { ad: 'Hazır menüler', ac: async () => (await import('./views/ogunler.js')).menuListesiAc(anahtar()) },
  haftalik: { ad: 'Haftalık menü', ac: async () => (await import('./haftalikEkran.js')).haftalikMenuAc() },
  alisveris: { ad: 'Alışveriş listesi', ac: async () => (await import('./haftalikEkran.js')).alisverisAc() },
  kutuphane: { ad: 'Hafif tarifler', ac: async () => (await import('./haftalikEkran.js')).kutuphaneAc() },
  tarif: { ad: 'Tarif oluştur', ac: async () => (await import('./tarifEkran.js')).tarifAc() },
  tarifDuzenle: { ad: 'Tarifi düzenle', ac: async (e) => (await import('./tarifEkran.js')).tarifAc((store.get().tarifler || []).find((x) => x.id === e.id) || null) },
  tariflerim: { ad: 'Tariflerim', ac: async () => (await import('./tarifEkran.js')).tariflerimAc() },
  tarifDetay: { ad: 'Tarifi aç', ac: async (e) => (await import('./haftalikEkran.js')).tarifDetayAc(e.id, { tarih: anahtar(), ogun: e.ogun || null }) },
  olcuGunu: { ad: 'Ölçü günü', ac: async () => (await import('./views/vucut.js')).bolgeAc('boyun', { sirali: true }) },
  olcuAl: { ad: 'Ölçüyü al', ac: async (e) => (await import('./views/vucut.js')).bolgeAc(e.bolge) },
  giysiAl: { ad: 'Giysi ölçüsü', ac: async (e) => (await import('./bedenEkran.js')).giysiOlcuAc(e.id) },
  adimDetay: { ad: 'Adım ayrıntısı', ac: async () => (await import('./adimEkran.js')).adimDetayAc() },
  adimYaz: { ad: 'Adım yaz', ac: async () => (await import('./sayfalar.js')).adimAc() },
  antrenman: { ad: 'Antrenmanı başlat', ac: async () => (await import('./antrenmanEkran.js')).antrenmanAc() },
  hareketKartlari: { ad: 'Hareket kartları', ac: async () => (await import('./antrenmanEkran.js')).hareketKartlariAc((await import('./antrenman.js')).antrenmanHaftasi() || 1) },
  // Evde spor (js/sporEkran.js): düğmeler yalnız js/mebraSpor.js listeyi okuyabildiyse çıkar
  evdeSpor: { ad: 'Evde sporu aç', ac: async () => (await import('./sporEkran.js')).sporAc() },
  hazirAntrenman: { ad: 'Antrenmanı aç', ac: async (e) => (await import('./sporEkran.js')).hazirAntrenmanAc(e.id) },
  hareketDetay: { ad: 'Hareketi izle', ac: async (e) => { const h = (await import('./antrenmanKutuphane.js')).hareketBul(e.id); (await import('./antrenmanEkran.js')).hareketDetayAc({ hedef: h.tur === 'sure' ? 30 : 10, ...h }); } },
  saglik: { ad: 'Sağlık bölümü', ac: () => git('vucut?bolum=saglik') },
  beden: { ad: 'Beden bölümü', ac: () => git('vucut?bolum=beden') },
  saglikForm: { ad: 'Sağlık kaydı', ac: async (e) => (await import('./saglikEkran.js')).saglikAc(e.ne) },
  foto: { ad: 'Fotoğraf çek', ac: async (e) => (await import('./fotoEkran.js')).kameraAc({ aci: e.aci || 'on', sirali: !e.aci }) },
  fotoKarsilastir: { ad: 'Fotoğrafları karşılaştır', ac: async () => (await import('./fotoEkran.js')).karsilastirAc() },
  fotolar: { ad: 'İlerleme fotoğrafları', ac: async () => (await import('./fotoEkran.js')).karsilastirAc() },
  profil: { ad: 'Profil ve hedefler', ac: alt('profil') }, hesap: { ad: 'Hesaplamalar', ac: alt('hesap') }, modlar: { ad: 'Modlar', ac: alt('modlar') },
  program: { ad: 'Başlangıç programı', ac: alt('program') }, kartlar: { ad: 'Bilgi kartları', ac: alt('kartlar') },
  otuzGun: { ad: '30 günlük plan', ac: async () => (await import('./planEkran.js')).planAc() },
  planim: { ad: 'Planım', ac: plana('bugun') }, planOgun: { ad: 'Plan öğünleri', ac: plana('ogunler') }, planYogun: { ad: 'Yoğun mod', ac: plana('yogun-mod') },
  iceAktar: { ad: 'Plan içe aktar', ac: async () => (await import('./views/plan.js')).iceAktarAc() },
  hatirlatma: { ad: 'Hatırlatmalar', ac: async () => (await import('./views/daha.js')).hatirlatmaAc() },
  gorunum: { ad: 'Tema ve simge', ac: alt('gorunum') },
  widget: { ad: 'Ana ekran widget’ları', ac: async () => (await import('./widgetKopru.js')).widgetAyarAc() },
  bedenBul: { ad: 'Bedenimi bul', ac: async () => (await import('./bedenEkran.js')).bedenimiBulAc() },
  tablo: { ad: 'Beden tablosu ekle', ac: async (e) => (await import('./bedenEkran.js')).tabloEkleAc({ tur: 'ust', marka: e.marka || '' }) },
  bedenAsistani: { ad: 'Beden asistanı', ac: alt('beden') },
  referans: { ad: 'Referans kıyafet ekle', ac: async (e) => (await import('./bedenUrunEkran.js')).referansEkleAc({ grup: e.grup || 'ust' }) },
  urunBak: { ad: 'Bu ürüne bak', ac: async () => (await import('./bedenEkran.js')).urunBakAc('ust') },
  magaza: { ad: 'Mağazadayım', ac: async () => (await import('./bedenEkran.js')).magazaAc() },
  takvim: { ad: 'Beden takvimi', ac: async () => (await import('./bedenEkran.js')).bedenTakvimiAc({ tur: 'ust' }) },
  eger: { ad: 'Eğer–o zaman planlarım', ac: async () => (await import('./kocEkran.js')).egerPlanlariAc() },
  kartKapat: { ad: 'Bugün ekranı', ac: tikla('bugun', '[data-kural-kapat], [data-kontrol-kapat], [data-yedek-kapat], [data-program-bitti-kapat], [data-hafta-kapat], [data-donus-kapat], [data-doktor-kapat]') },
  bugun: { ad: 'Bugün', ac: () => git('bugun') },
  sekme: { ad: 'İlerleme', ac: async (e) => { (await import('./ilerlemeSekme.js')).sekmeYaz(e.sekme); return git('ilerleme'); } },
  donem: { ad: 'Grafik', ac: async (e) => { (await import('./ilerlemeSekme.js')).sekmeYaz(e.sekme || 'kilo'); return git('ilerleme', (k) => { const b = [...(k?.querySelectorAll(e.olcu ? '[data-olcu]' : '[data-g-donem]') || [])].find((x) => (e.olcu ? x.dataset.olcu === e.olcu : x.dataset.gDonem === String(e.donem))); b?.click(); return !!b; }); } },
  rozetler: { ad: 'Rozetler', ac: async () => (await import('./rozet.js')).rozetlerAc() },
  rapor: { ad: 'Doktor raporu', ac: alt('rapor') }, csv: { ad: 'Dışa aktar', ac: alt('csv') },
  haftaPaylas: { ad: 'Haftamı paylaş', ac: async () => { const m = await import('./ilerlemeSekme.js'); return m.haftaPaylasAc(m.haftaPaylasVerisi()); } },
  haftaOzeti: { ad: 'Haftanın özeti', ac: async () => (await import('./program.js')).haftaOzetiAc(anahtar(), { isaretle: false }) },
  ortak: { ad: 'Hesap verme ortağı', ac: alt('ortak') },
  yedek: { ad: 'Yedek al', ac: async () => (await import('./sayfalar.js')).yedekAl() }, geri: { ad: 'Yedekten geri yükle', ac: alt('geri') },
  kalici: { ad: 'İzinler', ac: async () => (await import('./izinEkran.js')).izinlerAc() }, sil: { ad: 'Tüm verileri sil', ac: alt('sil') },
  hc: { ad: 'Health Connect', ac: alt('hc') }, yardim: { ad: 'Yardım', ac: alt('yardim') }, hakkinda: { ad: 'Hakkında ve gizlilik', ac: alt('hakkinda') },
  sorun: { ad: 'Sorun bildir', ac: alt('sorun') }, guncelle: { ad: 'Güncellemeleri denetle', ac: async () => (await alt('guncelle')()) || alt('hakkinda')() },
  yukle: { ad: 'Ana ekrana ekle', ac: alt('yukle') }, ayarlar: { ad: 'Ayarlar', ac: () => git('daha') },
  uyelik: { ad: 'Hesabım', ac: tikla('daha', '[data-e="uyelik"]') }, // Araçlar'ın başındaki şerit: üyede Hesabım, hesapsızda Hesap aç
  yaptim: { ad: 'Tarifi aç', ac: async (e) => (await import('./haftalikEkran.js')).tarifDetayAc(e.id) },
  // Uygulama bilgisinin (js/mebraUygulama.js) açtığı öbür ekranlar
  bolum: { ad: 'Ekranı aç', ac: (e) => git(e.rota) },
  saatBagla: { ad: 'Saatini bağla', ac: async () => (await import('./saatEkran.js')).saatBaglaAc() },
  elleGir: { ad: 'Elle gir', ac: async () => (await import('./elleGir.js')).elleGirAc() },
  tartiYaz: { ad: 'Tartı ekle', ac: async () => (await import('./sayfalar.js')).tartiAc() },
  yagYaz: { ad: 'Vücut yağını yaz', ac: async () => (await import('./elleGir.js')).elleAc('yag') },
  hareketEkle: { ad: 'Hareket ekle', ac: async () => (await import('./sayfalar.js')).hareketAc() },
  suYaz: { ad: 'Suyu yaz', ac: async () => (await import('./sayfalar.js')).suAc(anahtar()) },
  suAyar: { ad: 'Su ayarları', ac: async () => (await import('./sayfalar.js')).suAyarAc() },
  artiMenu: { ad: 'Artı menüsünü aç', ac: async () => (await import('./hizliEkle.js')).hizliEkleAc() },
  disarida: { ad: 'Dışarıda yiyeceğim', ac: async () => (await import('./hizliEkle.js')).disaridaSec() },
  tercih: { ad: 'Beslenme tercihi', ac: async () => (await import('./menuEkran.js')).tercihSayfasiAc() },
  gunuTamamla: { ad: 'Günün özeti', ac: async () => (await import('./program.js')).gunuTamamlaAc(anahtar()) },
  kayitTakvimi: { ad: 'Kayıt takvimi', ac: async () => (await import('./kayitTakvim.js')).takvimAc() },
  planBolum: { ad: 'Planım', ac: (e) => plana(e.bolum)() },
  turkiye: { ad: 'Türkiye turunu aç', ac: async () => (await import('./turkiyeEkran.js')).turkiyeAc() },
  bahce: { ad: 'Bahçemi aç', ac: async () => (await import('./bahceEkran.js')).bahceAc() },
  sesli: { ad: 'Cevapları sesli oku', sohbet: true }, sesliKapat: { ad: 'Sesli okumayı kapat', sohbet: true }, sohbetAra: { ad: 'Sohbette ara', sohbet: true }, temizle: { ad: 'Sohbeti temizle', sohbet: true },
};
export const sohbetIci = (is) => !!EKRAN[is]?.sohbet;
export const yonetAc = (e) => EKRAN[e.is]?.ac?.(e);
export const YONET_ISLERI = { yazan: Object.keys(IS), ekran: Object.keys(EKRAN) };

// ---------- 3. Cümleden işe ----------
const F = {
  sil: /(^| )(sil|siler|silsene|silelim|kaldir[a-z]*|cikar[a-z]*|temizle|yok et|unut)( |$)/,
  ac: /(^| )(ac|acar|acsana|acalim|goster[a-z]*|getir|git|gidelim|gir|bak|bakayim|bakalim|gorebilir|gormek|gorelim|gorsun|gorunsun|hazirla[a-z]*|cikar|baslat|baslayalim|aciver|acabilir)( |$)/,
  kapat: /(^| )(kapat[a-z]*|gizle[a-z]*|gosterme|istemiyorum|kaldir[a-z]*|durdur|iptal|kapali olsun|sustur|birak)( |$)/,
  yaz: /(^| )(yaz[a-z]*|kaydet[a-z]*|ekle[a-z]*|gir|not et|not al|isle|say|ciktim?|olcul[a-z]*|yap)( |$)/,
  yap: /(^| )(yap[a-z]*|olsun|olacak|degistir[a-z]*|ayarla[a-z]*|cek|al|sec|indir|cikar|guncelle|gec|duzelt|koy|kur|ayir|dusur|artir|yukselt)( |$)/,
  soru: /(^| )(nedir|neden|niye|nasil|ne kadar|kac|ne ise|zararli|faydali|mi|mu|olur mu|gerekir|gerekiyor)( |$)/,
};
const sayiAl = (n, re) => { const m = n.match(re); return m ? +m[1] : null; };
const eslesen = (l, n, ad) => { const t = n.split(' ').filter((x) => x.length > 2); const p = l.map((x) => { const w = sadelestirZ(yalin(ad(x))).split(' ').filter((y) => y.length > 2); return { x, p: w.filter((y) => t.some((z) => z === y || (z.length > 3 && y.length > 3 && z.slice(0, Math.max(4, Math.min(z.length, y.length) - 3)) === y.slice(0, Math.max(4, Math.min(z.length, y.length) - 3))))).length / Math.max(1, w.length) }; }).filter((q) => q.p > 0).sort((a, b) => b.p - a.p); return p[0]?.x || null; };
const saatOku = (n) => { const m = n.match(/(?:^| )(\d{1,2})(?:[.: ](\d{2}))?(?= |$|[a-z])/); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? `${iki(m[1])}:${iki(m[2] || 0)}` : null; };
const tarihOku = (n, bugun) => { // "12 aralik", "8 subatta"
  const m = n.match(new RegExp(`(?:^| )(\\d{1,2}) (${AY.join('|')})[a-z]*(?: (20\\d{2}))?`)); if (!m) return null;
  const y = +bugun.slice(0, 4); const t = `${m[3] || y}-${iki(AY.indexOf(m[2]) + 1)}-${iki(m[1])}`; return { t, m: m[0], yil: !!m[3] };
};
const sonOgun = (l) => l.at(-1)?.id || null;
const TAHLIL_SOZ = [['hba1c', /(hba1c|hemoglobin a1c|a1c|uc aylik seker)/], ['aclikSeker', /aclik (kan )?seker[a-z]*/], ['ldl', /(ldl|kotu kolesterol)/], ['hdl', /(hdl|iyi kolesterol)/], ['trigliserit', /trigliserit?[a-z]*/], ['alt', /(^| )alt( |$|m)|karaciger enzim/]];
const HAREKET_SOZ = [['kosu', /(kosu|kostu)/], ['yuruyus', /(yuruyus|yurudu)/], ['bisiklet', /bisiklet/], ['yuzme', /yuz(me|du)/], ['agirlik', /(agirlik|fitness|spor salonu)/], ['yoga', /yoga/], ['pilates', /pilates/], ['dans', /dans/], ['merdiven', /merdiven/], ['tenis', /tenis/], ['futbol', /(futbol|hali saha|mac)/], ['basketbol', /basket/], ['ev', /(ev isi|temizlik)/], ['bahce', /bahce/]];
const SAGLIK_SOZ = [['insulin', /(insulin|seker (ilac|hap)[a-z]*|metformin)/, 'İnsülin ya da şeker ilacı'], ['diyabet', /(diyabet|seker hasta|tip ?[12]|insulin direnci)/, 'Diyabet ya da insülin direnci'], ['glp1', /(zayiflama igne|glp|ozempic|wegovy|mounjaro|saxenda)/, 'Zayıflama iğnesi'], ['tansiyon', /(tansiyon|hipertansiyon)/, 'Yüksek tansiyon'], ['bobrek', /bobre/, 'Böbrek hastalığı'], ['kalp', /kalp/, 'Kalp hastalığı'], ['hamile', /(hamile|gebe|emzir)/, 'Hamilelik ya da emzirme'], ['ilac', /(duzenli ilac|ilac kullan)/, 'Düzenli ilaç']];
const OLCU_SOZ = [['pantolonBel', /pantolon ?bel/], ['icBacak', /(ic bacak|bacak ic)/], ['gogus', /gog(us|s)/], ['kalca', /kalca/], ['boyun', /boy(un|n)/], ['karin', /(kar(in|n)|gobe)/], ['bel', /(^| )bel(im|imi|i|)( |$)/], ['omuz', /om(uz|z)/], ['kol', /(pazu|kol)/], ['uyluk', /uylu/], ['baldir', /baldir/]];
const GIYSI_SOZ = [['omuzGenisligi', /om(uz|z)[a-z]* genis/], ['kolBoyu', /kol(umun)? (boy|uzun)/], ['disBacak', /dis bacak/]];

// Komut mu, soru ya da anlatı mı? Türkçede buyruk cümlenin (ya da virgülle ayrılan parçanın) sonundadır.
const BUYRUK = /(^| )(ac|acar|acsana|aciver|goster|gosterir|gosterme|getir|git|bak|yaz|yazar|yazmasin|kaydet|kaydeder|ekle|ekler|sil|siler|silsene|silinmesin|kaldir|cikar|temizle|yap|yapar|degistir|ayarla|cek|al|alma|sec|indir|guncelle|gec|duzelt|koy|kur|ayir|baslat|baslasin|basla|bitir|bitsin|kapat|gizle|iptal( et)?|durdur|isaretle|isaretler|paylas|gonder|yolla|hazirla|yukle|aktar|esitle|yenile|hesapla|bul|ara|oku|sifirla|unut|tamamla|doldur|kopyala|olsun|olacak|gelsin|gorunsun|gorunmesin|sorma|say|gir|yedekle|listele|bagla|kes|tasi|birak|sakla|kullan|don|artir|azalt|dusur|yukselt|cikart|tanit|gezdir|dedi|de|dus|kaydir|uygula|et|bildir|tara|karsilastir|tanimla|ver|ayarlansin|okut|birlestir|gosterin|istemiyorum|istiyorum|[a-z]{2,}(alim|elim)|[a-z]{2,}(ayim|eyim))( (misin|musun|miyiz|lutfen|bana|artik|hemen|simdi|bakalim))?$/;
export function komutMu(ham) {
  const p = String(ham).split(/[,;:!.](?=\s|$)/).map((x) => sadelestirZ(x)).filter(Boolean);
  if (/\?\s*$/.test(ham) && !/(misin|musun|miyiz|acar mi|yapar mi)( |$)/.test(p.at(-1) || '')) return false;
  return p.some((x) => BUYRUK.test(x) && !/(^| )(ne|nasil|hangi|hangisi|kac|neden|niye|sikilik)( .*)?(ayim|eyim|alim|elim)$|(nda|nde|yolda|evde|iste)yim$/.test(x));
}
// Buyruk olmadan da istek sayılan söyleyişler: ölçü bildirimi, "hangi rozetleri kazandım", ekran adı
const SOYLEM = /( cm|santim|\d)$|(kazandim|mezuram yok|magazadayim[a-z ]*|yaptim|bitirdim|tamamladim|aldim|yedim|vazgectim|devam|surumu|gunu|ekrani|ayarlari|nerede yaziyor|gorunmuyor|gelmedi|gelmiyor|bugun ne var|icindekiler neler|katki maddeleri var|gecelim|yok say)$/;
export function yonetCevabi(ham, s, X = {}) {
  if (sadelestirZ(ham).split(/ (?:ve|sonra|bir de|ardindan) /).filter((x) => BUYRUK.test(x)).length > 1) return null; // iki ayrı istek: js/mebraKomut.js sırayla yapar, yapamadığını söyler
  const c = yonetAra(ham, s, X); if (!c) return null; if (c.devret && !/\?/.test(ham)) return c; const k = komutMu(ham) || (c.eylemler?.[0]?.is === 'urunBak');
  if (!k && !(SOYLEM.test(sadelestirZ(ham)) && sadelestirZ(ham).split(' ').length <= 9 && !/\?/.test(ham))) return null;
  if (sadelestirZ(ham).split(' ').length > 18 && !c.w) return null; return c;
}
function yonetAra(ham, s, X = {}) {
  const n0 = sadelestirZ(ham); const n = sayilariCevir(ekAyir(n0)); if (!n || n.length > 200) return null;
  const bugun = X.bugun || anahtar(); const p = s.profil || {}; const t = gunBul(n0, bugun) || bugun; const og = ogunBul(n0); const kel = n.split(' ').length; const g = s.gunler?.[t];
  const sil = F.sil.test(n); const acK = F.ac.test(n); const kap = F.kapat.test(n); const yap = F.yap.test(n); const yaz = F.yaz.test(n); const soru = F.soru.test(n) && !/(mi( |$)sin|musun|misin|acar mi|yapar mi)/.test(n);
  const ogunS = og[0]?.id; const kapa = kap && !/(kaldirim)/.test(n); let m;
  const kayit = kayitModu(p);
  // --- Geri alınamaz işler: uygulamanın kendi onayı
  if (/((butun|tum|her) ?(veri|kayit|sey)[a-z]*|uygulamayi) .*(sil|sifirla|temizle)/.test(n) && !/(bugun|dun|ogun|su |sohbet|bu gece|iz kal)/.test(n)) return ac('sil', 'Bu telefondaki bütün kayıtların silinir ve geri gelmez. Ayarlardaki silme penceresini açıyorum; orada önce yedek alabilir, sonra onaylarsın. Hesabın varsa oradaki kopya durur; onu Hesabım ekranından silersin.', {});
  if (/(yedek(ten|teki|imi)?|eski telefon)[a-z ]*(geri yukle|yukle|iceri al|geri al|iceri aktar)/.test(n)) return ac('geri', 'Yedekten geri yüklemede dosyayı sen seçersin; mevcut kayıtlar yedektekiyle değişir. Dosya penceresi açılmazsa “Yedekten geri yükle” satırına dokun.');
  if (/kalici depola|(verilerim|kayitlarim) silinmesin/.test(n)) return ac('kalici', 'İzinler ekranını açıyorum; Kalıcı depolama satırında Aç’a dokun.');
  // --- Sohbet
  if (/(sohbet|konusma)(te|de|mizde|larda|ler)?[a-z]* (ara|bul)( |$)|sohbette .*(ara|bul)( |$)/.test(n)) return ac('sohbetAra', 'Sohbette arama açık; aradığın kelimeyi yaz.');
  if (/(sohbet|konusma)[a-z]* (gecmisi[a-z]* )?(sil|temizle)/.test(n)) return ac('temizle', 'Sohbeti silmeden önce bir kez daha soracağım.');
  if (/(cevap|yanit|mesaj)[a-z]* (bana )?(sesli|yuksek sesle) (oku|okur|soyle)|sesli oku/.test(n)) return kapa || /okuma( |$)/.test(n) && !acK ? ac('sesliKapat', 'Cevapları artık sesli okumuyorum.') : ac('sesli', 'Cevapları bundan sonra sesli okuyorum.');
  if (/(ipucu|ipuclari|balon)/.test(n) && (kapa || acK) && !/(ver|soyle)( |$)/.test(n)) { const a = !kapa; return kart('ipucu', { ac: a }, 'İpucu balonu', [['İpucu balonu', p && s.mebra?.ipucuKapali ? 'Kapalı' : 'Açık', a ? 'Açık' : 'Kapalı']], `İpucu balonunu ${a ? 'açayım' : 'kapatayım'} mı?`); }
  if (/(karsilama|gunun) ozeti/.test(n) && kapa) return kart('ozet', { ac: false }, 'Günün özeti', [['Karşılamada günün özeti', 'Açık', 'Kapalı']], 'Karşılamadaki günün özetini kapatayım mı?');

  // --- Bağlantılar ve telefon
  if (/saat(im|imi|imin)?( |$)/.test(n) && /(kaydet|yaz|yap|sec|olarak|isaretle)( |$)/.test(n) && (m = [['huawei', /huawei/, 'Huawei'], ['samsung', /(samsung|galaxy)/, 'Samsung / Galaxy'], ['xiaomi', /(xiaomi|mi band|redmi)/, 'Xiaomi'], ['garmin', /garmin/, 'Garmin'], ['diger', /(apple|baska|diger|amazfit|fitbit)/, 'Başka bir saat'], ['yok', /saatim yok/, 'Saatim yok']].find(([, r]) => r.test(n)))) return kart('profil', { alan: { saat: m[0], tanis: { ...(p.tanis || {}), saat: bugun } } }, 'Akıllı saat', [['Saatin', p.saat || '', m[2]]], 'Saatini böyle kaydedeyim mi?', { not: m[0] === 'yok' ? null : 'Bağlamak için “Health Connect’i aç” de; bağlantı telefon uygulamasında çalışır.' });
  if (/(health connect|akilli saat|saat(im|imi|imin) (simdi )?(esitle|bagla|baglanti|kes|kaldir)|saat(ten|in|imden) (gelen|baglanti)|adimlar(im)? gelm|saatten .*veri)/.test(n) && !/(nabiz|yakti|kalori|bolge|uyku[a-z]* (az|derin))/.test(n)) {
    if (/(gelen (sayi|adim)|saatten gelen|telefonunki)/.test(n) && /adim/.test(n)) return adimHc();
    if ((m = [['uyku', /uyku/], ['adim', /adim/], ['kilo', /kilo/], ['su', /(^| )su/], ['nabiz', /nabiz/]].find(([, r]) => r.test(n))) && kap || /(alma|yazma(sin)?|okuma)( |$)/.test(n)) { if (s.hc?.bagli && m) { const yon = /yazma/.test(n) ? 'yaz' : 'oku'; return kart('hcTur', { yon, id: m[0], ac: false }, 'Health Connect', [[`${buyuk(m[0])} (${yon === 'yaz' ? 'yazma' : 'okuma'})`, 'Açık', 'Kapalı']], 'Bu veriyi kapatayım mı?'); } }
    return ac('hc', /(kes|kaldir)/.test(n) ? 'Bağlantıyı kesme düğmesi Health Connect sayfasında; açıyorum.' : /(esitle|yenile|gelm)/.test(n) ? 'Health Connect sayfasını açıyorum; “Şimdi eşitle” orada.' : 'Health Connect sayfasını açıyorum. Bağlantı yalnız telefon uygulamasında çalışır.');
  }
  if (/ana ekran[a-z]* .*(widget|su|kilo|kalori)|widget/.test(n)) { if (/kilo(m|mu)?/.test(n) && (kapa || acK || /gorun/.test(n))) { const a = !kapa; return kart('widgetKilo', { ac: a }, 'Widget', [['Kilo widget’ında kilom', s.widget?.kiloGoster ? 'Görünür' : 'Gizli', a ? 'Görünür' : 'Gizli']], `Widget’ta kilonu ${a ? 'göstereyim' : 'gizleyeyim'} mi?`); } return ac('widget', 'Widget sayfasını açıyorum. Widget eklemek yalnız telefon uygulamasında çalışır.'); }
  if (/(ana ekran(a|ima)? (ekle|kur|koy)|telefon(a|uma) (kur|yukle)|uygulamayi (yukle|kur)( |$))/.test(n)) return ac('yukle', 'Ana ekrana ekleme adımlarını açıyorum.');
  if (/(guncelleme|yeni surum)/.test(n) && !/(ne geldi|neler)/.test(n)) return ac('guncelle', 'Güncellemeyi denetliyorum. İndirme yalnız telefon uygulamasında çıkar.');
  if (/((sorun|hata|sikayet)[a-z]* (bildir|yaz|gonder|var)|gelistirici)/.test(n) && /(uygulama|gelistirici|bildir)/.test(n)) return ac('sorun', 'Sorun bildirme taslağını açıyorum; göndermeden önce sen bakarsın.');
  if (/bildirim[a-z]* (izin|izni|gelmi)|izin ver.*bildirim/.test(n)) return ac('hatirlatma', 'Hatırlatmalar sayfasını açıyorum; bildirim kapalıysa üstteki “Aç” ile açılır.');
  if (/(uygulama )?simge[a-z]*/.test(n) && (yap || acK || /sec/.test(n))) return ac('gorunum', 'Uygulama simgesini Görünüm sayfasından seçersin; açıyorum.');

  // --- Kayıt ve rapor ekranları
  if (/barkod/.test(n)) return ac('barkod', 'Kamerayı açıyorum; barkodu çerçeveye getir.', { ogun: ogunS });
  if (/(internet|open food|openfood)[a-z]*/.test(n) && /(ara|bul|bak)( |$)/.test(n)) { const q = ham.replace(/(internette[n]?|open food facts?[’'a-zçğıöşü]*|listede olmayan|paketli ürünü?|bul|ara|bak|lütfen|bu|şu)(?=\s|$)/gi, ' ').replace(/[.?!]/g, '').replace(/\s+/g, ' ').trim(); return ac('yemekAra', 'Yemek aramayı açıyorum. Listede çıkmazsa altındaki “internette ara” düğmesi ürünü Open Food Facts’te arar.', { sorgu: q.length > 2 ? q.slice(0, 40) : '', ogun: ogunS }); }
  if (/(icindekiler|katki madde|icerik bilgi)/.test(n) && !sil && (acK || /(neler|hangi)/.test(n))) { const q = besinKalemleri(ham)[0]; return ac('yemekAra', 'Ürünü seçince “İçindekiler ve katkılar” bölümü açılır; aramayı açıyorum.', { sorgu: q ? yalin(q.ad) : '' }); }
  if (/(yemek )?(katalog|kategori)[a-z]*/.test(n) || (/(market|paketli) urun/.test(n) && /(listele|goster)/.test(n))) return ac('katalog', 'Kategoriler ve süzgeçler yemek ekleme ekranında; açıyorum.', { ogun: ogunS });
  if (/rozet/.test(n)) return ac('rozetler', 'Rozetlerini açıyorum.');
  if (/(csv|excel|disa aktar)/.test(n)) return ac('csv', 'Dışa aktarma sayfasını açıyorum; dosyayı oradan kaydedersin.');
  if (/rapor/.test(n) && !/(hava|hafta|gun(luk)?( sonu)? rapor|saglik rapor|ilac|laboratuvar|tahlil|colyak)/.test(n)) return ac('rapor', 'Doktor raporunu açıyorum. Yazdır, PDF ve paylaş düğmeleri orada; kime gideceğini sen seçersin.');
  if (/(haftalik ozet|bu haftam|haftami|haftanin ozeti)/.test(n) && /(ortag|gonder|yolla)/.test(n)) return ac('haftaOzeti', 'Haftanın özetini açıyorum. Göndermeyi sen yaparsın; benden hiçbir şey çıkmaz.');
  if (/(haftami|haftalik ozet|hafta)[a-z]* .*(paylas|gorsel)/.test(n)) return ac('haftaPaylas', 'Haftanın görselini hazırlıyorum; nerede paylaşacağını sen seçersin.');
  if (/hesap verme|ortagimi? (kapat|ac|degistir|sil|kaldir)|ortagim [a-z]+ olsun/.test(n)) { const ad = ham.match(/ortağım[ıi]?\s+([A-ZÇĞİÖŞÜ][\wçğıöşü]{1,20})\s+(yap|olsun)/)?.[1]; const o = p.ortak || {}; if (ad || kapa || /(^| )ac( |$)/.test(n)) { const y = kapa ? { ...o, acik: false } : { acik: true, ad: ad || o.ad || '' }; return kart('profil', { alan: { ortak: y } }, 'Hesap verme ortağı', [['Ortak', o.acik ? o.ad || 'Açık' : 'Kapalı', y.acik ? y.ad || 'Açık' : 'Kapalı']], kapa ? 'Hesap verme ortağını kapatayım mı?' : `${y.ad ? `Hesap verme ortağını ${y.ad} yapayım mı?` : 'Hesap verme ortağını açayım mı?'} Özet yalnız sen gönderirsen gider.`); } return ac('ortak', 'Hesap verme ortağı sayfasını açıyorum.'); }
  if (/yedek/.test(n) && !kapa && /(al|yedekle|olustur)( |$)/.test(n)) return ac('yedek', 'Yedeğini hazırlıyorum.');
  if (/(terim|sozluk|yardim (ekran|sayfa))/.test(n) && (acK || kel < 4)) return ac('yardim', 'Yardım ve terimler sözlüğünü açıyorum.');
  if (/(hakkinda|gizlilik politika|surumunu)/.test(n) && acK) return ac('hakkinda', 'Hakkında ve gizlilik sayfasını açıyorum.');
  // Kartlar
  if (/(koc|yedek|kontrol|uyari|plan|hatirlatma|bu) ?(hatirlatma )?kart(ini|larini|i)/.test(n) && kapa && !/(gorev|takas|eger)/.test(n)) return ac('kartKapat', 'Bugün ekranına geçiyorum; açık kart varsa kapatırım.');

  // --- İlerleme ekranı
  if (/(grafi(k|g)|egri)[a-z]*/.test(n) && !/adim/.test(n) || /ilerleme[a-z]* .*(sekme|ozet|beslenme|kilo|vucut)/.test(n)) {
    const olcu = /olcu|bel|kalca|boyun|karin/.test(n) ? OLCU_SOZ.find(([, r]) => r.test(n))?.[0] : null;
    if (olcu) return ac('donem', 'Ölçü grafiğini açıyorum.', { sekme: 'vucut', olcu });
    const ay = sayiAl(n, /(\d+) ?ay/) || (/(^| )yil/.test(n) ? 12 : null); if (ay) return ac('donem', `Kilo grafiğini son ${ay} ay için açıyorum.`, { sekme: 'kilo', donem: ay <= 1 ? '1A' : ay <= 3 ? '3A' : ay <= 6 ? '6A' : '1Y' });
    const sk = /beslen/.test(n) ? 'beslenme' : /vucut/.test(n) ? 'vucut' : /ozet/.test(n) ? 'ozet' : 'kilo'; return ac('sekme', `İlerleme ekranını açıyorum.`, { sekme: sk });
  }

  // --- Sağlık
  if (/saglik (bolum|ekran|sayfa|kayit)[a-z]*/.test(n) && acK) return ac('saglik', 'Sağlık bölümünü açıyorum.');
  if (/kontroller(im|imden|den)?|tarihini listeden/.test(n) && sil) { const l = s.mebra?.kontrol || {}; const ad = { b12: /b12/, lipid: /(lipid|kolesterol)/, hba1c: /(hba1c|seker)/, tiroid: /(tiroid|tsh)/, dvit: /d vit/, goz: /goz/, dis: /dis( |$)/ }; const id = Object.keys(l).find((k) => n.includes(sadelestirZ(k))) || Object.keys(l).find((k) => ad[k]?.test(n)); return id ? kart('kontrolSil', { id }, 'Kontrol kaydı', [[id.toUpperCase(), l[id].t || 'Kayıtlı', 'Silinecek']], 'Bu kontrol kaydını sileyim mi?', { tehlike: true }) : ret('Bu kontrol kayıtlarında yok; silecek bir şey bulamadım.', ['Senin için kontroller']); }
  if (/nab(iz|zim)/.test(n) && !/tansiyon/.test(n) && (n.match(/\d{2,3}/g) || []).length < 2 && !soru && !sil) { const v = sayiAl(n, /(?:^| )(\d{2,3})(?= |$)/); if (v && !/(ustu|alti|tut|hedef|antrenor|maks|en yuksek)/.test(n)) return saglikYaz('nabiz', { t, deger: v }, [['Dinlenik nabız', '', `${v} atım/dk`]], `Dinlenik nabzını ${v} olarak kaydedeyim mi?`); if (yaz || acK) return ac('saglikForm', 'Nabız sayfasını açıyorum.', { ne: 'nabiz' }); }
  if (!sil && !/(hedef|yemek|yesem|nasil dus|dusur)/.test(n)) { const l = TAHLIL_SOZ.map(([k, r]) => { const y = n.match(new RegExp(`${r.source}[a-z]*(?: [a-z]+){0,3}? (\\d+(?:\\.\\d+)?)(?= |$)`)); return y ? [k, +y.at(-1)] : null; }).filter(Boolean); if (l.length && !soru && !/( |^)(var|yuksek mi|normal)( |$)/.test(n) && (yaz || /(cikt|kayd|tahlil)/.test(n))) return saglikYaz('tahlil', { t, ...Object.fromEntries(l) }, l.map(([k, v]) => [TAHLIL[k].ad, '', `${ondalik(v)} ${TAHLIL[k].birim}`]), 'Tahlil sonucunu kaydedeyim mi?'); }
  if (/(kan )?tahlil[a-z]*/.test(n) && acK && !/(plan|hangi|neler)/.test(n)) return ac('saglikForm', 'Kan tahlili sayfasını açıyorum.', { ne: 'tahlil' });
  { const f = []; if ((m = n.match(/(\d+) ?(kez|kere|defa)?[a-z ]*otur[a-z]* kalk/) || n.match(/otur[a-z]* kalk[a-z ]*?(\d+)/)) && !/^30 san/.test(m[0])) f.push(['oturKalk', +m[1]]); if (/30 saniye/.test(n) && (m = n.match(/(\d+) (kez|kere|defa)/))) f[0] = ['oturKalk', +m[1]]; if (/(1 km|kilometre)[a-z]*/.test(n) && (m = n.match(/(\d+(?:\.\d+)?) ?(dk|dakika)/)) && /form/.test(n)) f.push(['yuruyusDk', +m[1]]); if ((m = n.match(/kemer[a-z ]*?(\d+)/))) f.push(['kemer', +m[1]]); if ((m = n.match(/pantolon beden[a-z]* (\d{2})/)) && /form/.test(n)) f.push(['beden', +m[1]]); if (f.length && (yaz || /(kalktim|form)/.test(n)) && !soru) return saglikYaz('form', { t, ...Object.fromEntries(f) }, f.map(([k, v]) => [FORM.find((x) => x.id === k).ad, '', `${ondalik(v)} ${FORM.find((x) => x.id === k).birim}`]), 'Form testine kaydedeyim mi?'); }
  if (/form test/.test(n)) return ac('saglikForm', 'Form testini açıyorum.', { ne: 'form' });
  if (sil && (m = [['tansiyon', /tansiyon/], ['nabiz', /nab(iz|z)/], ['uyku', /uyku/], ['tahlil', /tahlil/], ['form', /form test/]].find(([, r]) => r.test(n))) && /(kay(it|d)|sonuc|olcum|son |dun|gece)/.test(n)) { const l = s.saglikVeri?.[m[0]] || []; const i = t !== bugun && l.some((x) => x.t === t) ? l.findLastIndex((x) => x.t === t) : l.length - 1; if (i < 0) return ret('Silinecek böyle bir sağlık kaydın yok.', ['Sağlık bölümünü aç']); const k = l[i]; return kart('saglikSil', { ne: m[0], i }, 'Sağlık kaydını sil', [[`${buyuk(gunAdi(k.t, bugun))} ${{ tansiyon: 'tansiyon', nabiz: 'nabız', uyku: 'uyku', tahlil: 'tahlil', form: 'form testi' }[m[0]]}`, k.buyuk ? `${k.buyuk}/${k.kucuk}` : k.deger ? `${k.deger}` : k.saat ? `${ondalik(k.saat)} saat` : 'Kayıtlı', 'Silinecek']], 'Bu kaydı sileyim mi?', { tehlike: true }); }
  if (/(horlama|horluyo|uyku apne|apne)/.test(n) && /(soru|evet|hayir|kapat|yaz)/.test(n)) { const a = kapa ? { apneKapandi: true } : { apne: /hayir|horlami/.test(n) ? 'hayir' : 'evet' }; return kart('profil', { alan: a }, 'Uyku sorusu', [['Horlama ve uyku apnesi sorusu', p.apne || 'Yanıtsız', kapa ? 'Kapalı' : buyuk(a.apne)]], kapa ? 'Horlama sorusunu kapatayım mı?' : 'Cevabını böyle yazayım mı? Horlama ve gündüz uykusu varsa bunu hekimine de söyle.'); }

  // --- Ölçü ve giysi
  { const gy = GIYSI_SOZ.find(([, r]) => r.test(n)); if (gy) { const a = GIYSI_ALANLARI.find((x) => x.id === gy[0]); const l = s.giysiOlcu?.[a.id] || []; if (sil) return l.length ? kart('giysiSil', { id: a.id, t: l.at(-1).t }, 'Giysi ölçüsünü sil', [[a.ad, cm(l.at(-1).deger), 'Silinecek']], `${a.ad} kaydını sileyim mi?`, { tehlike: true }) : ret(`Kayıtlı ${a.ad.toLocaleLowerCase('tr')} ölçün yok.`); const v = sayiAl(n, /(?:^| )(\d{2,3}(?:\.\d+)?)(?= |$)/); if (v) return v >= a.aralik[0] && v <= a.aralik[1] ? kart('giysi', { id: a.id, cm: v, t }, 'Giysi ölçüsü', [[a.ad, l.length ? cm(l.at(-1).deger) : '', cm(v)]], `${a.ad} ölçünü ${cm(v)} olarak kaydedeyim mi?`) : ret(`${a.ad} ${a.aralik[0]} ile ${a.aralik[1]} cm arasında olmalı; bir daha ölçer misin?`); return ac('giysiAl', `${a.ad} için ölçme sayfasını açıyorum.`, { id: a.id }); } }
  if (/(olcu gunu|butun olculer|tum olculer|olculerimi (sirayla|bastan))/.test(n) && !sil) return ac('olcuGunu', 'Ölçü gününü başlatıyorum; bölgeleri sırayla alırız.');
  if (sil && /(olcu|olcum)/.test(n)) { const bl = OLCU_SOZ.find(([, r]) => r.test(n)); if (bl) { const l = (s.olcum || []).filter((o) => o[bl[0]] != null); const k = t !== bugun ? l.find((o) => o.t === t) : l.at(-1); const ad = TUM_BOLGELER.find((x) => x.id === bl[0])?.ad || bl[0]; return k ? kart('olcuSil', { bolge: bl[0], t: k.t }, 'Ölçüyü sil', [[`${ad}, ${gunAdi(k.t, bugun)}`, cm(k[bl[0]]), 'Silinecek']], `${ad} ölçünü sileyim mi?`, { tehlike: true }) : ret(`${t !== bugun ? buyuk(gunAdi(t, bugun)) + ' ' : ''}${ad.toLocaleLowerCase('tr')} ölçüsü kayıtlı değil.`); } }
  if (/(nasil olculur|nereden al[a-z]*|olcmeyi goster|nereden olcul)/.test(n)) { const bl = OLCU_SOZ.find(([, r]) => r.test(n)); if (bl) return ac('olcuAl', 'Ölçme anlatımını açıyorum.', { bolge: bl[0] }); }

  // --- Hareket, adım, antrenman
  if (/adim/.test(n)) { if (/(^| )(saat|telefon)(ten|dan|un|in|daki|teki|unki|unkini|imden|umdan)[a-z]*( |$)/.test(n) && /(^| )(kullan|al|gelen|don)( |$)/.test(n)) return adimHc(); if (/(grafi|ayrinti|detay|hedefim nerede|nerede yaz)/.test(n)) return ac('adimDetay', 'Adım ayrıntını ve hedefini açıyorum.'); }
  if (/(antrenman|kuvvet)/.test(n)) {
    if (/program/.test(n) && /(basla|baslat|bugun)/.test(n)) return kart('kuvvetBasla', {}, 'Kuvvet programı', [['8 haftalık program', s.antrenman?.baslangic ? `Başlangıç ${gunAdi(s.antrenman.baslangic, bugun)}` : 'Başlamadı', 'Bugün 1. hafta']], '8 haftalık kuvvet programını bugün başlatayım mı?');
    if (/(bitirdim|yaptim|isaretle)/.test(n) && /(ev|kuvvet)/.test(n)) { const dk = sayiAl(n, /(\d+) ?(dk|dakika)/) || 20; const h = HAREKETLER.find((x) => x.id === 'agirlik'); const hf = antrenmanHaftasi(bugun, s) || 1; return kart('antrenman', { t, dk, hafta: hf }, 'Ev antrenmanı', [[buyuk(gunAdi(t, bugun)), '', `${hf}. hafta, ${dk} dk (${kcal(hareketKcal(h.met, dk, p.kilo))})`]], 'Ev antrenmanını yapıldı diye kaydedeyim mi?', { not: 'Setler programdaki hedefler kadar yazılır.' }); }
    if (!soru && /(baslat|baslayalim|yapalim|ac( |$)|hadi)/.test(n)) return ac('antrenman', 'Ev antrenmanını açıyorum. Göğüs ağrısı, nefes darlığı ya da baş dönmesi olursa dur.');
  }
  if (/(squat|sinav|plank|hareket)[a-z]* .*(kart|teknik|cizim)|haftanin hareket|(squat|plank|sinav|kopru) nasil yapil/.test(n)) return ac('hareketKartlari', 'Hareket kartlarını açıyorum; her birinin çizimi ve tekniği var.');
  { const hl = g?.hareket || []; const yurume = /(degil|duzelt|yanlis)/.test(n); const dk = sayiAl(n, /(\d+) ?(dk|dakika)/); const ls = HAREKET_SOZ.filter(([, r]) => r.test(n)); if (hl.length && ls.length && (yurume || (dk && /(yap|olsun|duzelt|degistir|olacak|cikar|indir)( |$)/.test(n) && !/(yaptim|yapalim|yapacag)/.test(n)))) { const eski = hl.find((x) => x.tip.startsWith(ls[0][0])) || (yurume && ls.length > 1 ? hl.at(-1) : null); if (eski) { const yeniTip = yurume && ls.length > 1 ? ls[1][0] : eski.tip; const yh = HAREKETLER.find((x) => x.id === yeniTip); const yd = dk || eski.dk; return kart('hareketDegis', { t, id: eski.id, tip: yh.id, dk: yd }, 'Hareketi düzelt', [[buyuk(gunAdi(t, bugun)), `${eski.ad}, ${eski.dk} dk`, `${yh.ad}, ${yd} dk (${kcal(hareketKcal(yh.met, yd, p.kilo))})`]], 'Hareketi böyle düzelteyim mi?'); } } }

  // --- Fotoğraf
  if (/(^| )kolaj(i|im|imi|lari)?( |$)/.test(n)) return ac('fotoKarsilastir', 'Karşılaştırma ekranını açıyorum; aylık kolaj ve paylaşma düğmesi orada.');
  if (/foto/.test(n) && !/(dugun|grup|okul|sinif|yuzum|instagram|paylasip)/.test(n)) {
    if (/(once|onceki|ilk|karsilastir|yan yana|kolaj)/.test(n)) return ac('fotoKarsilastir', /kolaj|paylas/.test(n) ? 'Karşılaştırma ekranını açıyorum; aylık kolaj ve paylaşma düğmesi orada.' : 'Önce ve sonra fotoğraflarını açıyorum.');
    if (/(yaptigim|yemeg|tarif|menemen)/.test(n)) { const tr = eslesen(tarifler(), n0.replace(/(fotograf|yaptigim|tarif|yemeg)[a-z]*/g, ' '), (x) => x.ad); return tr ? ac('yaptim', `${yalin(tr.ad)} tarifini açıyorum; fotoğraf eklemek, değiştirmek ya da kaldırmak için üstteki görselin düğmesine dokun.`, { id: tr.id }) : ac('kutuphane', 'Tarifi seçince üstteki görselden kendi fotoğrafını ekler ya da kaldırırsın; tarifleri açıyorum.'); }
    if (sil) return ac('fotolar', 'Fotoğrafı seçip silersin; silinen fotoğraf geri gelmez, bu yüzden son dokunuş sende. Ekranı açıyorum.');
    if (/(cek|kamera|ekle)/.test(n)) return ac('foto', 'Kamerayı açıyorum. Fotoğraf yalnız bu telefonda kalır.', { aci: /yan/.test(n) ? 'yan' : /arka/.test(n) ? 'arka' : null });
    return ac('fotolar', 'İlerleme fotoğraflarını açıyorum.');
  }
  if (/kamera/.test(n) && acK) return ac('foto', 'Kamerayı açıyorum.');

  // --- Profil ve hedef
  { const r = profilCumlesi(); if (r) return r; }
  // --- Modlar
  if (/(bakim mod|kilomu koru|bakima gec)/.test(n) && !soru) { if (kapa || /cik/.test(n)) return modKart('kayip', 'Kilo verme'); return modKart('bakim', 'Bakım (kilonu koruma)'); }
  if (/(diyet mola|hafta[a-z]* (diyet )?mola|mola(yi|dan) (bitir|cik)|diyete (bir )?(mola|ara ver))/.test(n) && !soru) { if (/(bitir|bit|iptal|don)/.test(n)) return modKart('kayip', 'Kilo verme'); const h = Math.min(2, sayiAl(n, /(\d+) hafta/) || 1); return modKart('mola', `Diyet molası, ${h} hafta`, { hafta: h }); }
  if (/(kilo verme mod|yeniden kilo ver|kilo vermeye (don|basla))/.test(n) && /(don|gec|basla|degistir)/.test(n)) return modKart('kayip', 'Kilo verme');
  if (/(mini toparlanma|toparlanma (onerisi|modu|donemi))/.test(n)) { if ((p.mod || 'kayip') !== 'bakim') return ret('Mini toparlanma yalnız bakım modunda kullanılır; şu an bakım modunda değilsin.', ['Bakım moduna geç']); return /(istemi|red|hayir|gerek yok)/.test(n) ? modKart('toparlanmaRed', 'Toparlanma önerisi 30 gün kapalı') : modKart('toparlanma', 'Bakım, 2 haftalık mini toparlanma'); }
  if (/(ramazan|iftar|sahur|imsak)/.test(n) && !soru) {
    const r = MD.ramazanAyar(p); const y = {}; const sa = saatOku(n.replace(/ramazan/g, ''));
    if (/iftar/.test(n) && /saat|\d/.test(n) && sa && yap) y.iftar = sa.replace(/^0?([1-9]):/, (_, h) => `${+h + 12}:`); else if (/(sahur|imsak)/.test(n) && sa && yap && !/yedim/.test(n)) y.sahur = sa;
    const tr = tarihOku(n, bugun); if (tr && /ramazan/.test(n) && /(basla|bit)/.test(n)) { let d = tr.t; if (!tr.yil && d < bugun) d = `${+d.slice(0, 4) + 1}${d.slice(4)}`; y[/bit/.test(n) ? 'bit' : 'bas'] = d; }
    if (/ramazan mod/.test(n)) y.acik = !kapa;
    if (Object.keys(y).length) { if (y.acik && kayit) return ret('Hamilelik ve emzirmede oruç düzeni önerilmez; Ramazan modunu açmıyorum. Kararını hekiminle ver.'); const AD = { acik: 'Ramazan modu', iftar: 'İftar', sahur: 'Sahur bitişi', bas: 'Başlangıç', bit: 'Bitiş' }; const yz = (k, v) => (k === 'acik' ? (v ? 'Açık' : 'Kapalı') : ['bas', 'bit'].includes(k) ? `${gunAdi(v, bugun)} ${v.slice(0, 4)}` : v); return kart('ramazan', { deger: y }, 'Ramazan', Object.keys(y).map((k) => [AD[k], yz(k, r[k]), yz(k, y[k])]), 'Ramazan ayarını böyle değiştireyim mi?', { not: y.acik && (p.saglik?.insulin || p.saglik?.diyabet) ? 'Diyabet ya da insülin kullanıyorsan oruç kararını hekiminle ver.' : null }); }
  }
  if (/oruc|\d saatlik plan/.test(n) && /plan|saatlik/.test(n) && !/(basla|ramazan)/.test(n) && (m = [...n.matchAll(/(?:^| )(\d{2})(?= |$)/g)].map((x) => +x[1])).length && (yap || /sec/.test(n)) && !soru) { const v = m.at(-1); if (kayit) return ret('Hamilelik ve emzirmede aralıklı oruç önerilmez; planı değiştirmiyorum.'); if (!ORUC_PLANLARI.includes(v)) return ret(`Oruç planı ${ORUC_PLANLARI.join(', ')} saat olabilir.`, ORUC_PLANLARI.slice(0, 3).map((x) => `Oruç planımı ${x} saat yap`)); return kart('orucPlan', { plan: v }, 'Oruç planı', [['Plan', `${s.oruc?.plan || 16} saat`, `${v} saat`]], `Oruç planını ${v} saat yapayım mı?`); }

  // --- Planım (kişisel plan)
  if (/(yogun mod|normal moda don)/.test(n)) { if (/(bitsin|bitir|cik|normal moda)/.test(n)) return { devret: 'Yoğun modu kapat' }; if (/(halsiz|sikayet|bas donme|iyi hissetmiyorum)/.test(n) && s.plan?.yogunMod) return kart('planYogunNot', { sikayet: true }, 'Yoğun mod', [['Kontrol', '', 'Şikâyetim var']], 'Şikâyetini not edeyim mi? Halsizlik, baş dönmesi sürerse yoğun modu kapat ve hekimine danış.'); if (/(kontrol|iyi)/.test(n) && s.plan?.yogunMod) return kart('planYogunNot', { hafta: sayiAl(n, /(\d+) hafta/) || 4 }, 'Yoğun mod', [['Kontrol', '', 'İyiyim, devam']], 'Kontrolü “iyiyim” diye işaretleyeyim mi?'); if (!kapa && !soru) return ac('planYogun', 'Yoğun mod riskleri olan bir seçenek; açma düğmesi, riskleri okuduktan sonra senin. Sayfayı açıyorum.'); }
  if (/(diyetisyen[a-z]* .*plan|plan (metn|dosya)[a-z]*).*(aktar|ekle|yukle)|plan[a-z]* ice aktar/.test(n)) return ac('iceAktar', 'Plan içe aktarmayı açıyorum; metni yapıştırır ya da dosyayı seçersin, kaydetmeden önce özetini görürsün.');
  if (/(^| )plan(im|imi|imdaki|daki|da|imda)?[a-z]*( |$)/.test(n) && s.plan && !soru && !sil && /(yedim|yaptim|tamamladim|bitirdim|isaretle)/.test(n) && !/(isaretini|haftalik|(^| )eger |menu)/.test(n)) {
    if (/yedim/.test(n) && !/(plana|plan disi)/.test(n)) { const gr = /ara ogun/.test(n) ? 'ara' : /(ikinci|2\.?|son) ?(ana )?ogun|aksam/.test(n) ? 'ana2' : /ogle/.test(n) ? 'ogle' : /(ilk|birinci|1\.?) (ana )?ogun|kahvalti|sabah/.test(n) ? 'ana1' : null; const l = gr ? PL.ogunSecenekleri(gr, s) : []; if (!l.length) return ac('planOgun', 'Plandaki öğün seçeneklerini açıyorum; yediğinin altındaki “Bunu yedim” düğmesine dokun.'); const sn = +(n.match(/(\d)(?:\.|inci|nci|uncu|ncu)? ?secene/)?.[1] || { birinci: 1, ikinci: 2, ucuncu: 3, dorduncu: 4 }[n0.match(/(birinci|ikinci|ucuncu|dorduncu) secene/)?.[1]] || 0); const x = sn ? l[sn - 1] : eslesen(l, n0.replace(/(plan|ogun|yedim|yaz|ara|ana)[a-z]*/g, ' '), (z) => z.ad) || (l.length === 1 ? l[0] : null); if (!x) return ret(`Bu öğün için ${l.length} seçenek var; hangisi?`, l.slice(0, 3).map((_, i) => `Planımdaki ${PL.GRUP_AD[gr].toLocaleLowerCase('tr')} ${i + 1}. seçeneği yedim`)); const k = PL.secenekKalemi(x); const hu = PL.uygulamaOgunu(gr, s); return kart('planSecenek', { t, grup: gr, id: x.id }, 'Plan öğünü', [[`${buyuk(gunAdi(t, bugun))}, ${OGUN[hu].toLocaleLowerCase('tr')}`, '', `${x.ad}, ${kcal(k.k)}`]], `Plandaki bu seçeneği ${OGUN_YON[hu]} yazayım mı?`); }
    if (/(siradaki|sonraki|su anki|simdiki) (adim|is)/.test(n)) { const l = PL.gunAdimlari(t, s).filter((x) => !PL.isaretli(t, x.id, s)); const dk = (X.saat ?? 12) * 60 + 59; const o = l.filter((x) => (PL.saatDk(x.saat) ?? 0) <= dk).at(-1) || l[0]; return o ? kart('planAdim', { t, id: o.id }, 'Plan adımı', [[`${o.saat || ''} ${o.baslik}`.trim(), 'Bekliyor', 'Yapıldı']], 'Bu adımı yapıldı diye işaretleyeyim mi?') : ret('Bugünkü plan adımlarının hepsi işaretli.'); }
  }
  if (/(^| )plan(im|imi|imdaki|daki|da|imda)?[a-z]*( |$)/.test(n) && !/(gece |atistirma|acikma|yemek plan|bu plan|ogun plan|haftalik|(^| )eger |gun(luk|e) plan|yarin|30 gun|kuvvet|oruc)/.test(n)) {
    if (/(^| )(sil|siler|silsene|kaldir|temizle|yok et)( |$)/.test(n) && !/(isaret|adim|hatirlat|alisveris)/.test(n)) return s.plan ? kart('planSil', {}, 'Planı sil', [['Planım', `${(s.plan.akis || []).length} adım`, 'Silinecek']], 'Planını sileyim mi? Öğün, tartı ve ölçü kayıtların kalır.', { tehlike: true }) : ret('Kayıtlı bir planın yok; silecek bir şey bulamadım.', ['Bana plan yap']);
    if (/alisveris/.test(n) || /(aldim|sifirla)/.test(n)) { const og2 = (s.plan?.alisveris || []).flatMap((x) => x.ogeler || []); if (!og2.length) return ret('Planında alışveriş listesi yok.', ['Alışveriş listemi göster']); if (/(sifirla|isaretini kaldir|isaretlerini)/.test(n)) return !og2.some((x) => x.alindi) ? ret('Plan alışverişinde işaretli öğe yok.') : kart('planAlisSifir', {}, 'Plan alışverişi', [['Alındı işaretleri', `${og2.filter((x) => x.alindi).length} öğe`, 'Sıfırlanacak']], 'Plan alışverişindeki bütün işaretleri kaldırayım mı?'); const o = eslesen(og2, n0.replace(/(plan|alisveris|aldim|isaret|liste)[a-z]*/g, ' '), (x) => x.metin.split(',')[0]); return o ? kart('planAlis', { id: o.id, ac: !/(almadim|kaldir)/.test(n) }, 'Plan alışverişi', [[o.metin, o.alindi ? 'Alındı' : 'Alınacak', /(almadim|kaldir)/.test(n) ? 'Alınacak' : 'Alındı']], `${o.metin.split(',')[0]} için işareti değiştireyim mi?`) : ret('Bu öğeyi plan alışverişinde bulamadım.'); }
    if (/hatirlat/.test(n)) { if (!s.plan) return ret('Hatırlatma için önce bir planın olmalı.', ['Bana plan yap']); const sz = n0.replace(/(plan|hatirlat|icin)[a-z]*/g, ' '); const adAl = (x) => x.baslik || x.ad; const o = eslesen(s.plan.akis, sz.replace(/(sabah|ogle|aksam|gece)[a-z]*/g, ' '), adAl) || eslesen(s.plan.akis, sz, adAl); const hep = !o || /hatirlatmalar/.test(n); const l = hep ? s.plan.akis.map((x) => x.id) : [o.id]; if (kapa && !l.some((x) => s.plan.hatirlatma?.[x])) return ret(hep ? 'Plan hatırlatmaların zaten kapalı.' : 'Bu adımın hatırlatması zaten kapalı.'); if (!kapa && l.every((x) => s.plan.hatirlatma?.[x])) return ret(hep ? 'Plan hatırlatmaların zaten açık.' : `“${o.baslik || o.ad}” için hatırlatma zaten açık.`); return kart('planHatirlat', { idler: l, ac: !kapa }, 'Plan hatırlatması', [[hep ? 'Bütün adımlar' : o.baslik || o.ad, '', kapa ? 'Kapalı' : 'Açık']], `${hep ? 'Plan hatırlatmalarını' : 'Bu adımın hatırlatmasını'} ${kapa ? 'kapatayım' : 'açayım'} mı?`); }
    if (/(isaretini kaldir|yapmadim|isareti kaldir)/.test(n)) { const l = (s.plan?.akis || []).filter((x) => PL.isaretli(t, x.id, s)); const o = l.length === 1 ? l[0] : eslesen(l, n0, (x) => x.baslik || x.ad); return o ? kart('planAdimKaldir', { t, id: o.id }, 'Plan adımı', [[o.baslik || o.ad, 'Yapıldı', 'Yapılmadı']], 'Bu adımın işaretini kaldırayım mı?') : ret('Bugün işaretli bir plan adımı bulamadım.', ['Planımda bugün ne var?']); }
    if (/(tahlil|kan deger)/.test(n) && /aktar|yaz/.test(n)) { const d = PL.tahlilEsle(s.plan?.klinik || []); if (Object.keys(d).length) return kart('planTahlil', {}, 'Tahlili aktar', Object.entries(d).map(([k, v]) => [TAHLIL[k].ad, '', `${ondalik(v)} ${TAHLIL[k].birim}`]), 'Plandaki bu tahlil değerlerini sağlık kayıtlarına yazayım mı?'); if (!s.plan) return ret('Tahlil değeri olan bir planın yok.', ['Bana plan yap']); return ac('planim', 'Plandaki tahlil değerlerini aktarma düğmesi Planım’ın sağlık bölümünde; açıyorum.'); }
  }
  if (/30 gun(luk)? plan/.test(n)) return ac('otuzGun', '30 günlük planı açıyorum.');

  // --- Program ve görev
  if (/(\d hafta(lik)? )?(baslangic )?program[a-z]*/.test(n) && !/(kuvvet|televizyon|tv|diyet program|spor program|yuruyus program|ac kal)/.test(n)) {
    if (/(kaldigim|kaldigi|devam|kaydir)/.test(n)) { const gd = Object.keys(s.gunler || {}).filter((x) => x < bugun && Object.values(s.gunler[x]?.ogun || {}).some((l) => l.length)).sort().at(-1); const bos = gd ? Math.round((new Date(`${bugun}T12:00`) - new Date(`${gd}T12:00`)) / 864e5) - 1 : 0; return bos > 0 && s.program?.baslangic ? kart('programKaydir', { gun: bos }, 'Programa devam', [['Aradaki boş gün', `${bos} gün`, 'Sayılmayacak']], `Programı ${bos} gün kaydırıp kaldığın günden sürdüreyim mi?`) : ret('Programda ara görünmüyor; zaten kaldığın yerdesin.', ['Bugünün görevi ne?']); }
    if (/(bastan|sifirdan|yeniden|tekrar)/.test(n) && /(basla|baslat)/.test(n)) return kart('programBasla', {}, 'Başlangıç programı', [['4 haftalık program', s.program?.baslangic ? `Başlangıç ${gunAdi(s.program.baslangic, bugun)}` : 'Başlamadı', 'Bugün 1. gün']], '4 haftalık programı baştan başlatayım mı? Görev işaretlerin sıfırlanır.', { tehlike: true });
    if (/kart/.test(n) && (kapa || acK || /geri/.test(n))) return gorevKarti(!kapa);
    if (acK || kel < 4) return ac('program', 'Başlangıç programını açıyorum.');
  }
  if (/gorev[a-z]*/.test(n)) { if (/kart/.test(n)) return gorevKarti(!kapa); if (/(yaptim|isaretle|tamam|bitti|yapmadim|kaldir)/.test(n) && !soru) { const l = s.program?.aktif ? (gununGorevleri(bugun)?.gorevler || []).map((x) => ({ id: x.id, metin: x.metin, tamam: gorevTamam(x, bugun) })) : []; if (!l.length) return ac('bugun', 'Bugünün görevi Bugün ekranında; açıyorum.'); const o = eslesen(l, n0.replace(/gorev[a-z]*|yaptim|isaretle|bugun[a-z]*|tamam[a-z]*/g, ' '), (x) => x.metin) || l.find((x) => !x.tamam) || l[0]; const a = !/(yapmadim|kaldir)/.test(n); return kart('gorev', { t: bugun, id: o.id, ac: a }, 'Bugünün görevi', [[o.metin, o.tamam ? 'Tamam' : 'Bekliyor', a ? 'Tamam' : 'Bekliyor']], a ? 'Bu görevi tamamlandı diye işaretleyeyim mi?' : 'Görevin işaretini kaldırayım mı?'); } }
  if (/(bilgi|hikaye|protein|su|lif) kart(lar)?(ini|i|larini)?/.test(n) && (acK || /oku/.test(n))) return ac('kartlar', 'Bilgi kartlarını açıyorum.');

  // --- Eğer–o zaman planı
  if (/(^| )eger /.test(n) || /(gece (acikma|atistirma)|eger) plan|bu plani? bugun (gosterme|gizle)/.test(n)) {
    const l = s.egerPlanlari || []; const bul = () => (l.length === 1 ? l[0] : eslesen(l, n0.replace(/eger|o zaman|plan[a-z]*/g, ' '), (x) => `${x.eger} ${x.o}`) || (l.length ? l.at(-1) : null));
    if (/(bugun|kart)/.test(n) && /(gizle|gosterme)/.test(n)) { const o = bul(); return o ? kart('egerGizle', { id: o.id }, 'Eğer planı', [[`Eğer ${o.eger}`, 'Bugün görünür', 'Bugün gizli']], 'Bu planı bugün gizleyeyim mi?') : ret('Kayıtlı bir eğer planın yok.'); }
    if (sil) { const o = bul(); return o ? kart('egerSil', { id: o.id }, 'Eğer planını sil', [[`Eğer ${o.eger}`, `o zaman ${o.o}`, 'Silinecek']], 'Bu planı sileyim mi?', { tehlike: true }) : ret('Silinecek bir eğer planın yok.', ['Eğer–o zaman planı ekle']); }
    const hm = ham.match(/eğer\s+(.+?),?\s+o\s+zaman\s+(.+?)(?:,?\s*(?:plan(?:ı)?\s*(?:olarak)?\s*(?:kaydet|ekle|yaz)|diye\s+(?:kaydet|ekle|yaz)|kaydet|ekle))?[.!]?$/i);
    if (hm && hm[2].length > 2) { const y = { eger: hm[1].trim(), o: hm[2].trim() }; return kart('eger', { plan: y }, 'Eğer planı', [[`Eğer ${y.eger}`, '', `o zaman ${y.o}`]], 'Bu planı kaydedeyim mi?'); }
    const sa = saatOku(n); if (sa && yap) { const o = bul(); if (o) return kart('eger', { plan: { ...o, saat: sa } }, 'Eğer planı', [[`Eğer ${o.eger}`, o.saat || 'Saat yok', sa]], `Bu planın saatini ${sa} yapayım mı?`); }
    if (/plan/.test(n)) return ac('eger', 'Eğer–o zaman planlarını açıyorum; “Eğer … o zaman …” diye yazarsan buradan da kaydederim.');
  }

  // --- Haftalık menü ve alışveriş
  if (/(haftalik menu|bu haftanin menu|menum(deki|u)?)/.test(n) && !/(ogun menu|hazir)/.test(n)) {
    const h = s.haftalikPlan;
    if (/(^| )(sil|siler|silsene|kaldir|temizle|yok et)( |$)/.test(n) && !/(bir|yerine)/.test(n)) return h ? kart('haftalikSil', {}, 'Haftalık menüyü sil', [['Haftalık menü', 'Kayıtlı', 'Silinecek']], 'Haftalık menünü sileyim mi? Kaydettiğin öğünler kalır.', { tehlike: true }) : ret('Haftalık menün yok; silecek bir şey bulamadım.', ['Haftalık menümü otomatik doldur']);
    if (/(doldur|yenile|bastan|baska yemek|olustur|hazirla)/.test(n)) return kart('haftalikDoldur', {}, 'Haftalık menü', [['7 günlük menü', h ? 'Şimdiki menü' : 'Boş', 'Yeniden doldurulacak']], `${h ? 'Menüyü yeniden doldurayım mı? Yaptığın değişiklikler gider.' : 'Yedi günlük menünü hedefine göre doldurayım mı?'}`);
    const o = ogunS || (/(kahvalti)/.test(n) ? 'kahvalti' : null);
    if (h && o && /(yedim|kaydet|yaz)/.test(n)) { const sl = h.gunler?.[bugun]?.[o]; if (!sl?.length) return ret('Menünde bugün o öğün boş.', ['Haftalık menüyü aç']); if (h.kayit?.[`${bugun}|${o}`]) return ret('Menündeki bu öğün bugün zaten kaydedilmiş.'); const kl = sl.map((x) => tarifKalemi(x.t, x.m)); return kart('haftalikKaydet', { t: bugun, ogun: o }, 'Menüden kaydet', kl.map((x) => [yalin(x.ad), '', kcal(x.k)]), `Menündeki ${OGUN[o].toLocaleLowerCase('tr')} bugüne yazılsın mı?`); }
    if (h && o && /(degistir|ekle|yap|olsun)/.test(n)) { const gi = GUN_SADE.findIndex((x) => new RegExp(`(^| )${x}( |$)`).test(n)); const gt = gi < 0 ? bugun : planGunleri(h.bas).find((x) => tarihten(x).getDay() === gi); const tr = eslesen(tarifler().filter((x) => !(h.gunler?.[gt]?.[o] || []).some((y) => y.t === x.id)), n0.replace(/(haftalik|menu|tarif|pazar|pazartesi|sali|carsamba|persembe|cuma|cumartesi|aksam|ogle|kahvalti|ekle|degistir|daha)[a-z]*/g, ' '), (x) => x.ad); if (tr && gt) return kart('haftalikDegis', { t: gt, ogun: o, tarif: tr.id, ekle: /(ekle|daha)/.test(n) }, 'Haftalık menü', [[`${buyuk(GUN_AD[tarihten(gt).getDay()])} ${OGUN[o].toLocaleLowerCase('tr')}`, (h.gunler?.[gt]?.[o] || []).map((x) => yalin(tarifBul(x.t)?.ad || '')).join(', '), yalin(tr.ad)]], 'Menüyü böyle değiştireyim mi?'); return ac('haftalik', 'Haftalık menüyü açıyorum; değiştireceğin öğüne dokun. Yemeğin adını yazarsan buradan da değiştiririm.'); }
    return ac('haftalik', h ? 'Haftalık menünü açıyorum.' : 'Haftalık menü sayfasını açıyorum; “Otomatik doldur” orada.');
  }
  if (/(alisveris|liste)/.test(n) && /(aldiklarim|isaret)[a-z]* (isaret[a-z]* )?(kaldir|sifirla|temizle)/.test(n)) {
    const k1 = Object.values(s.haftalikPlan?.isaret || {}).filter(Boolean).length; const k2 = (s.plan?.alisveris || []).flatMap((x) => x.ogeler || []).filter((x) => x.alindi).length;
    if (k1) return kart('haftalikIsaretSifir', {}, 'Alışveriş listesi', [['Alındı işaretleri', `${k1} öğe`, 'Kaldırılacak']], 'Listedeki bütün işaretleri kaldırayım mı?'); if (k2) return kart('planAlisSifir', {}, 'Plan alışverişi', [['Alındı işaretleri', `${k2} öğe`, 'Kaldırılacak']], 'Plan alışverişindeki bütün işaretleri kaldırayım mı?'); return ret('Alışveriş listende işaretli öğe yok.');
  }
  if (/(aldim|isaretle)( |$)/.test(n) && /(liste|market|alisveris|isaretle)/.test(n) && !/(gorev|favori|plan(da|im)|ic aldim)/.test(n) && besinKalemleri(ham).length < 2) {
    const q = n0.replace(/(alisveris|market|liste|haftalik|aldim|isaretle)[a-z]*/g, ' ');
    const hl = s.haftalikPlan?.gunler ? eslesen(alisverisListesi(s.haftalikPlan.gunler, planGunleri(s.haftalikPlan.bas)).flatMap((r) => r.kalemler), q, (x) => x.ad) : null; if (hl) return kart('haftalikIsaret', { fid: hl.fid, ac: true }, 'Alışveriş listesi', [[hl.ad, 'Alınacak', 'Alındı']], `${hl.ad} alındı diye işaretleyeyim mi?`);
    const pl2 = eslesen((s.plan?.alisveris || []).flatMap((x) => x.ogeler || []), q, (x) => x.metin.split(',')[0]); if (pl2) return kart('planAlis', { id: pl2.id, ac: true }, 'Plan alışverişi', [[pl2.metin, pl2.alindi ? 'Alındı' : 'Alınacak', 'Alındı']], `${pl2.metin.split(',')[0]} alındı diye işaretleyeyim mi?`);
    if ((s.haftalikPlan || s.plan?.alisveris?.length) && besinKalemleri(ham).length) return ret('Bunu alışveriş listende bulamadım.', ['Alışveriş listemi göster']);
  }
  if (/(alisveris|market) liste/.test(n)) {
    if (/(paylas|gonder|kopyala|whatsapp)/.test(n)) return s.haftalikPlan ? ac('alisveris', 'Alışveriş listesini açıyorum; “Paylaş” düğmesine dokununca kime gideceğini sen seçersin.') : ret('Haftalık menüden çıkan alışveriş listen yok. Önce menünü dolduralım mı?', ['Haftalık menümü otomatik doldur', 'Alışveriş listemi göster']);
    if (s.haftalikPlan && /(aldim|isaretle)/.test(n)) { const l = alisverisListesi(s.haftalikPlan.gunler, planGunleri(s.haftalikPlan.bas)).flatMap((r) => r.kalemler); const o = eslesen(l, n0.replace(/(alisveris|market|liste|haftalik)[a-z]*/g, ' '), (x) => x.ad); if (o) return kart('haftalikIsaret', { fid: o.fid, ac: !/(almadim|kaldir)/.test(n) }, 'Alışveriş listesi', [[o.ad, 'Alınacak', 'Alındı']], `${o.ad} alındı diye işaretleyeyim mi?`); }
    if (s.haftalikPlan && acK && /haftalik/.test(n)) return ac('alisveris', 'Haftalık alışveriş listesini açıyorum.');
  }
  if (/(^| )hazir( [a-z0-9]+){0,2} menu|menu(yle|den|lerinden)[a-z0-9 ]*(doldur|ekle)/.test(n)) {
    if (/(ekle|doldur|koy|yaz)/.test(n) && !ogunS) { const hedef = gunHedefi(bugun, plan(p)); const mn = MENULER[(X.sira || 0) % MENULER.length]; const o = menuOlcekle(mn, hedef, p); return kart('gunMenusu', { t, menu: mn.id }, mn.ad, Object.entries(o.ogunler).filter(([, v]) => v.liste.length).map(([k, v]) => [OGUN[k], v.liste.map((x) => yalin(x.ad)).join(', ').slice(0, 70), kcal(v.k)]), `“${mn.ad}” menüsünü bugüne ekleyeyim mi? Toplam ${kcal(o.toplam)}. Başka menü seçmek için listeyi açabilirim.`); }
    if (/(ekle|koy|yaz)/.test(n) && ogunS) { const hedef = gunHedefi(bugun, plan(p)); const mn = MENULER[(X.sira || 0) % MENULER.length]; const v = menuOlcekle(mn, hedef, p).ogunler[ogunS]; if (v?.liste.length) { const kl = v.liste.map((x) => ({ fid: x.besin.id, ad: x.ad, g: Math.round(x.gram), por: x.porAd, mik: x.mik, k: x.k, p: x.p, c: x.c, f: x.f, l: x.l, s: x.s })); return kart('kalemler', { t, ogun: ogunS, kalemler: kl }, `Hazır ${OGUN[ogunS].toLocaleLowerCase('tr')}`, kl.map((x) => [yalin(x.ad), '', kcal(x.k)]), `Bu hazır menüyü ${OGUN_YON[ogunS]} ekleyeyim mi? Toplam ${kcal(v.k)}.`); } }
    return ac('menuler', 'Hazır menüleri açıyorum.');
  }

  // --- Kendi tarifi, kendi yemeği
  if (/tarif/.test(n)) {
    const l = s.tarifler || []; const kendi = () => (l.length === 1 ? l[0] : eslesen(l, n0.replace(/(tarif|kayitli|kendi|benim)[a-z]*/g, ' '), (x) => x.ad));
    if (/(kendi tarif[a-z]*|yeni (?:(?:bir|1) )?tarif)/.test(n) && /(olustur|yap|ekle|yaz|gir)/.test(n) || /tarif olarak (kaydet|ekle)/.test(n)) return ac('tarif', 'Tarif oluşturmayı açıyorum: malzemeleri, yağı ve porsiyonu girince porsiyon kalorisini hesaplar.');
    if (/tarif(im|lerim|imi|imin|ime|lerimden)/.test(n) && sil) { const o = kendi(); return o ? kart('yemekSil', { id: `tarif-${o.id}`, tarif: o.id }, 'Tarifi sil', [[o.ad, 'Tariflerimde', 'Silinecek']], `“${o.ad}” tarifini sileyim mi? Eski öğün kayıtların kalır.`, { tehlike: true }) : ret(l.length ? 'Hangi tarifi sileyim? Adını yaz.' : 'Kendi tarifin yok; silecek bir şey bulamadım.', l.slice(0, 3).map((x) => `${x.ad} tarifimi sil`)); }
    if (/tarif(im|imi|imin|ime)/.test(n) && /(degistir|duzenle|ekle|yap|porsiyon)/.test(n)) { const o = kendi(); return o ? ac('tarifDuzenle', `“${o.ad}” tarifini düzenlemek için açıyorum.`, { id: o.id }) : ac('tariflerim', 'Tariflerini açıyorum.'); }
    if (/(hafif|fit)[a-z ]*tarif[a-z]*/.test(n) && acK && kel < 7) return ac('kutuphane', 'Hafif tarifleri açıyorum.');
  }
  if (/(kendi yeme(k|g)|yemeklerim|yeni (?:(?:bir|1) )?yemek (tanimla|olustur)|kendi ekledigim|ozel yemek)/.test(n) && t === bugun && !/(bugun|hafta|(^| )(ogle|aksam|sabah) yeme)/.test(n)) {
    const l = (s.ozel || []).filter((x) => !x.tarif); const bul = () => (l.length === 1 ? l[0] : eslesen(l, n0.replace(/(kendi|yemek|yemeg|ekledi|liste)[a-z]*/g, ' '), (x) => x.ad)); const kc = sayiAl(n, /(\d{1,4}) ?(kcal|kalori)/);
    if (sil) { const o = bul(); if (!o && kalemEsle(Object.values(g?.ogun || {}).flat().map((k) => ({ k })), n).length) return null; return o ? kart('yemekSil', { id: o.id }, 'Yemeğini sil', [[o.ad, 'Yemeklerimde', 'Silinecek']], `“${o.ad}” yemeğini sileyim mi? Eski öğün kayıtların kalır.`, { tehlike: true }) : ret(l.length ? 'Hangi yemeği sileyim? Adını yaz.' : 'Kendi eklediğin yemek yok; silecek bir şey bulamadım.', l.slice(0, 3).map((x) => `Yemeklerimden ${x.ad} sil`)); }
    const ka = /kalori/.test(n) && !kc ? sayiAl(n, /(?:^| )(\d{2,4})(?= |$)/) : kc;
    if (/ad(i|ini)( |$)/.test(n) && /(ekledigim|yemeklerimde)/.test(n)) { const o = bul(); const ya = ham.match(/adın[ıi]\s+(.+?)\s+(?:yap|olsun|olarak|koy)/i)?.[1]; if (o && ya && !/^değiştir/.test(ya)) return kart('yemekKaydet', { besin: { ...o, ad: buyuk(ya).slice(0, 60) } }, 'Yemeği düzelt', [['Adı', o.ad, buyuk(ya).slice(0, 60)]], 'Adını böyle değiştireyim mi?'); if (o) return ac('yemekDuzenle', `“${o.ad}” yemeğini düzenlemek için açıyorum. “Adını … yap” dersen buradan da değiştiririm.`, { id: o.id }); }
    if (/(ekledigim|yemeklerimde)/.test(n) && ka && yap) { const o = bul(); if (o) { const g1 = o.por?.[0]?.[1] || 100; const y = { ...o, k: Math.round((ka * 100) / g1) }; return kart('yemekKaydet', { besin: y }, 'Yemeği düzelt', [[`${o.ad}, ${o.por?.[0]?.[0] || '100 g'}`, kcal((o.k * g1) / 100), kcal(ka)]], 'Kalorisini böyle değiştireyim mi?'); } }
    if (kc && /(kaydet|tanimla|ekle|olustur)/.test(n)) { let ad = ham.match(/(?:tanımla|oluştur)\s*:?\s*([^,:\d]+)/i)?.[1] || ham.match(/^(.+?)(?:'?[yn]?[iıuü])?\s+(?:kendi yemeğim|yemeklerime)/i)?.[1] || ''; ad = ad.replace(/^(yeni|bir|yemek|kendi)\s+/gi, '').replace(/(sini|sını|sunu|sünü|nı|ni|yi|yı)$/i, (x) => (/^s/i.test(x) ? { 'sini': 'si', 'sını': 'sı', 'sunu': 'su', 'sünü': 'sü' }[x] || x : '')).trim(); const gr = sayiAl(n, /(\d{1,4}) ?(gram|gr|g)( |$)/) || 100; if (ad.length > 1) { const c = 100 / gr; const y = { id: `ozel-${uid()}`, ad: buyuk(ad).slice(0, 60), kat: null, k: Math.round(kc * c), p: 0, c: 0, f: 0, l: 0, s: 0, por: [['1 porsiyon', gr]] }; return kart('yemekKaydet', { besin: y }, 'Yemeklerime ekle', [[y.ad, '', `1 porsiyon (${gr} g), ${kcal(kc)}`]], `“${y.ad}” yemeğini yemeklerine kaydedeyim mi?`, { not: 'Protein ve öteki değerleri Yemeklerim’den ekleyebilirsin.' }); } }
    if (/(olustur|tanimla|kaydet|ekle)/.test(n)) return ac('yemekOlustur', 'Yeni yemek formunu açıyorum. “Ev granolası, 50 gram 210 kalori diye kendi yemeğim olarak kaydet” dersen buradan da yazarım.');
    return ac('yemeklerim', 'Yemeklerini açıyorum.');
  }

  // --- Öğünler: şablon, kopya, takas, hızlı kalori, gün
  if (/(sablon|her zamanki)/.test(n)) {
    const l = sablonlar(); const adi = n0.replace(/(sablon|sil|kaldir|ekle|yaz|bugun|dun)[a-z]*/g, ' ');
    if (sil) { const o = l.length === 1 ? l[0] : eslesen(l, adi, (x) => x.ad) || (ogunS && l.find((x) => x.ogun === ogunS)); return o ? kart('sablonSil', { id: o.id }, 'Şablonu sil', [[o.ad, `${o.kalemler.length} yiyecek`, 'Silinecek']], `“${o.ad}” şablonunu sileyim mi? Eski kayıtların kalır.`, { tehlike: true }) : ret(l.length ? 'Hangi şablonu sileyim?' : 'Kayıtlı şablonun yok; silecek bir şey bulamadım.', l.slice(0, 3).map((x) => `${x.ad} şablonunu sil`)); }
    if (/(sablon olarak|diye (sakla|kaydet)|sablon yap|sablona cevir|sakla)/.test(n)) { const o = ogunS || (og.length ? og[0].id : null) || ['aksam', 'ogle', 'kahvalti', 'ara'].find((x) => g?.ogun?.[x]?.length); const kl = g?.ogun?.[o] || []; return kl.length ? kart('sablonKaydet', { t, ogun: o, ad: VARSAYILAN_AD[o] }, 'Şablon kaydet', [[VARSAYILAN_AD[o], '', `${kl.map((x) => yalin(x.ad)).join(', ').slice(0, 80)} (${kcal(kl.reduce((a, x) => a + (x.k || 0), 0))})`]], `${buyuk(gunAdi(t, bugun))} ${OGUN[o].toLocaleLowerCase('tr')} şablon olarak kaydedilsin mi?`) : ret(`${buyuk(gunAdi(t, bugun))} ${o ? OGUN[o].toLocaleLowerCase('tr') : 'öğün'} boş; önce yemekleri yazalım.`); }
    if (t !== bugun && l.length && /(ekle|doldur|yaz)/.test(n)) { const o = (ogunS && l.find((x) => x.ogun === ogunS)) || eslesen(l, adi, (x) => x.ad) || l[0]; return kart('kalemler', { t, ogun: o.ogun, kalemler: o.kalemler }, `${buyuk(gunAdi(t, bugun))}, şablon`, o.kalemler.map((x) => [yalin(x.ad), '', kcal(x.k)]), `“${o.ad}” şablonunu ${gunAdi(t, bugun)} ${OGUN_YON[o.ogun]} ekleyeyim mi?`); }
    if (t !== bugun && !l.length) return ret('Kayıtlı şablonun yok. Bir öğünü yazıp “bunu şablon olarak kaydet” dersen saklarım.');
  }
  if (t !== bugun && og.length && /ne yedi[a-z]*/.test(n) && /(bugun|aynisi)/.test(n) && /(yaz|ekle|koy)/.test(n)) { const ko = og[0].id; const kl = g?.ogun?.[ko] || []; return kl.length ? kart('kopya', { kt: t, ko, t: bugun, ogun: ko }, 'Öğünü kopyala', kl.slice(0, 6).map((x) => [yalin(x.ad), '', kcal(x.k)]), `${buyuk(gunAdi(t, bugun))} ${OGUN[ko].toLocaleLowerCase('tr')} bugün ${OGUN_YON[ko]} kopyalansın mı?`) : ret(`${buyuk(gunAdi(t, bugun))} ${OGUN[ko].toLocaleLowerCase('tr')} kayıtlı değil; kopyalayacak bir şey yok.`); }
  if (/(kopyala|aynisini|bugune (ekle|yaz|al))/.test(n) && og.length && t !== bugun && !/(dunku|dun )/.test(`${n0} `)) { const ko = og[0].id; const ho = og.length > 1 ? sonOgun(og) : ko; const kl = g?.ogun?.[ko] || []; return kl.length ? kart('kopya', { kt: t, ko, t: bugun, ogun: ho }, 'Öğünü kopyala', kl.slice(0, 6).map((x) => [yalin(x.ad), '', kcal(x.k)]), `${buyuk(gunAdi(t, bugun))} ${OGUN[ko].toLocaleLowerCase('tr')} bugün ${OGUN_YON[ho]} kopyalansın mı?`) : ret(`${buyuk(gunAdi(t, bugun))} ${OGUN[ko].toLocaleLowerCase('tr')} kayıtlı değil; kopyalayacak bir şey yok.`); }
  if (/(takas.*(oneri|uygula|kapat|goster|gec)|daha hafif (?:bir|1) sey[a-z]*|hafif secenek|yerine oneri)/.test(n)) {
    const l = Object.entries(g?.ogun || {}).flatMap(([o, x]) => x.map((k) => ({ t, ogun: o, k }))).filter((x) => (!ogunS || x.ogun === ogunS) && takasBul(x.k)); const adli = kalemEsle(Object.entries(g?.ogun || {}).flatMap(([o1, x]) => x.map((k) => ({ t, ogun: o1, k }))), n0)[0]; if (adli && !kalemEsle(l, n0).length && !/oneri/.test(n)) return ret(`${yalin(adli.k.ad)} için hazır bir takas önerim yok; miktarını azaltmayı deneyebiliriz.`, [`${yalin(adli.k.ad)} yarım porsiyon yap`, 'Daha hafif ne yiyebilirim?']); const o = kalemEsle(l, n0)[0] || (l.length ? l.sort((a, b) => takasBul(b.k).kazanc - takasBul(a.k).kazanc)[0] : null);
    if (!o) return ret('Bugün yazdıkların için uygun bir takas önerim yok.', ['Daha hafif ne yiyebilirim?']);
    const tk = takasBul(o.k); if (/(gosterme|kapat|gec|istemi)/.test(n)) return kart('takasGec', { t, ogun: o.ogun, id: o.k.id }, 'Takas önerisi', [[yalin(o.k.ad), 'Öneri görünür', 'Gizli']], 'Bu yemek için takas önerisini gizleyeyim mi?');
    return kart('takas', { t, ogun: o.ogun, id: o.k.id }, 'Takas', [[OGUN[o.ogun], `${yalin(o.k.ad)}, ${kcal(o.k.k)}`, `${yalin(tk.yerine.ad)}, ${kcal(tk.deger.k)}`]], `${takasMetni(tk)}. Değiştireyim mi?`);
  }
  if (/(neden yedin|neden sorma|neden yedigim)/.test(n) || (/(yedim|atistir)/.test(n) && /(canim sikil|sikildigim|stres|aliskanlik|sosyal|gercekten ac)/.test(n) && /(not|yaz|kaydet|icin yedim)/.test(n)) || (/ac(lik|ligim)/.test(n) && /ara ogun/.test(n) && /\d/.test(n))) {
    const k = KC.nedenBekleyen(bugun) || (s.gunler?.[bugun]?.ogun?.ara || []).at(-1); if (!k) return ret('Bugün ara öğün yazılı değil; önce ne yediğini yazalım.');
    if (/(gec|sorma)( |$)/.test(n)) return kart('neden', { t: bugun, id: k.id, deger: { nedenGec: true } }, 'Neden yedin?', [[yalin(k.ad), 'Soruluyor', 'Geçildi']], 'Bu ara öğün için soruyu geçeyim mi?');
    const nd = [['sikilma', /sikil/], ['stres', /(stres|gergin|sinir)/], ['aliskanlik', /aliskan/], ['sosyal', /(sosyal|arkadas|ikram|davet)/], ['aclik', /(aclik|actim|acikt)/]].find(([, r]) => r.test(n))?.[0]; const ac10 = sayiAl(n, /(?:^| )(\d{1,2})(?= |$)/); const d = { ...(nd ? { neden: nd } : {}), ...(ac10 >= 1 && ac10 <= 10 ? { aclik: ac10, neden: nd || 'aclik' } : {}) };
    if (Object.keys(d).length) return kart('neden', { t: bugun, id: k.id, deger: d }, 'Ara öğün notu', [[yalin(k.ad), '', [d.neden && KC.nedenAd(d.neden), d.aclik && `açlık ${d.aclik}/10`].filter(Boolean).join(', ')]], 'Ara öğününe bu notu düşeyim mi?');
  }
  if (/disarida (yiy|yemek)|disari cik/.test(n) && /(ayir|kaydir|butce|iptal|kaldir|ona gore|cikmiyor)/.test(n)) { const a = !/(iptal|kaldir|cikmiyor)/.test(n); if (kayit) return null; return kart('disarida', { t: bugun, ac: a }, 'Dışarıda yemek', [['Akşama pay ayırma', g?.disarida ? 'Açık' : 'Kapalı', a ? 'Açık' : 'Kapalı']], a ? 'Bugünkü kalorinden akşama pay ayırayım mı? Öğün önerileri buna göre hafifler.' : 'Akşam için ayırdığım payı kaldırayım mı?'); }
  if (/(gunu|bugunu?|dunu?) (tamamla|kapat|bitir)|gunu? tamamla[a-z]*|bugunu yeniden ac/.test(n) && !/(ekran|sayfa|hatirlat)/.test(n)) { const a = !/(geri|yeniden ac|iptal)/.test(n); return kart('gunTamam', { t, ac: a }, 'Günü tamamla', [[buyuk(gunAdi(t, bugun)), g?.tamam ? 'Tamamlandı' : 'Açık', a ? 'Tamamlandı' : 'Açık']], a ? 'Günü tamamlandı diye işaretleyeyim mi? Sonra yemek eklemek istersen yeniden açarım.' : 'Günü yeniden açayım mı?'); }
  if (t === gunEkle(bugun, -1) && (/bos birak/.test(n) || /(yazmadim|girmedim)[a-z ]*sorma/.test(n))) return kart('dunBos', { t }, 'Dün', [['Dün', 'Soruluyor', 'Boş bırakıldı']], 'Dünü boş bırakayım mı? Bir daha sormam.');
  if (t === gunEkle(bugun, -1) && /(tahmin|kabaca)/.test(n) && /(gir|doldur|yaz)/.test(n)) { const pl = plan(p); const [oran, ad] = /agir|cok/.test(n) ? [1.3, 'ağır'] : /hafif|az/.test(n) ? [Math.min(1, Math.max(0.8, (p.cinsiyet === 'k' ? 1200 : 1500) / Math.max(1, pl.hedef))), 'hafif'] : [1, 'normal']; const k = Math.round((pl.hedef * oran) / 10) * 10; return kart('dunTahmin', { t, k, oran, ad }, 'Dün için tahmin', [[`Dün, ${ad} gün`, '', kcal(k)]], `Dün için tahmini ${kcal(k)} yazayım mı?`); }
  if ((m = n.match(/(?:^| )(\d{2,4}) ?(kcal|kalori[a-z]*)( |$)/)) && (yaz || /yaz gec/.test(n)) && !/(hedef|limit|acik|yaktim|yakildi|gunluk|liste|menu|kalorilik|porsiyon|kendi|cikar)/.test(n) && !soru && !(besinKalemleri(ham.replace(/düğün\w*|yemek|yedim/gi, ' ')).length)) { const k = +m[1]; const o = ogunS || (X.saat < 11 ? 'kahvalti' : X.saat < 16 ? 'ogle' : X.saat < 22 ? 'aksam' : 'ara'); const ad = /dugun/.test(n) ? 'Düğün yemeği' : /disarida/.test(n) ? 'Dışarıda yemek' : 'Hızlı kalori'; if (k >= 10) return kart('hizliKalori', { t, ogun: o, k, ad }, 'Hızlı kalori', [[`${buyuk(gunAdi(t, bugun))}, ${OGUN[o].toLocaleLowerCase('tr')}`, '', `${ad}, ${kcal(k)}`]], `${buyuk(OGUN_YON[o])} ${kcal(k)} yazayım mı?`); }
  if (/(gun(une|unu|u)?|ogunlerini) .*(git|ac|goster|gor)( |$)|(dunun|dunku) (ogunleri|kayitlari|gun)[a-z]* (ac|git|goster)/.test(n) && !/(kac|ne kadar|fark|karsilastir|toplam|ozet)/.test(n)) { const tr = tarihOku(n, bugun); let d = tr ? tr.t : t; if (tr && !tr.yil && d > bugun) d = `${+d.slice(0, 4) - 1}${d.slice(4)}`; if (d !== bugun && d < bugun) return ac('gun', `${buyuk(gunAdi(d, bugun))} gününü açıyorum.`, { t: d }); }

  // --- Sayaçlar
  if (/(ekmek|sebze|meyve|cay|seker)[a-z ]*(sayac|say( |$))|sayac/.test(n) && !soru) {
    const eks = /(azalt|eksilt|cikar|dus)/.test(n); const ad = sayiAl(n, /(?:^| )(\d{1,2})(?= |$)/) || 1; const d = eks ? -ad : ad; const sy = g?.sayac || {};
    if (/ekmek/.test(n)) { const tr = SAYAC.ekmekTurleri; const yt = [['tam-bugday-ekmek', /tam bugday/], ['cavdar-ekmek', /cavdar/], ['kepekli-ekmek', /kepek/], ['beyaz-ekmek', /beyaz/]].find(([, r]) => r.test(n))?.[0]; const cur = p.ekmekTur || tr[0].id; if (yt && /(tur|yap|olsun)/.test(n)) return kart('profil', { alan: { ekmekTur: yt } }, 'Ekmek sayacı', [['Ekmek türü', tr.find((x) => x.id === cur).ad, tr.find((x) => x.id === yt).ad]], 'Sayaçtaki ekmek türünü değiştireyim mi?'); const tt = yt || cur; const o = sy.ekmek?.[tt] || 0; if (eks && !o) return ret('Ekmek sayacı zaten sıfır.'); return kart('sayac', { t, ne: 'ekmek', turu: tt, d }, 'Ekmek sayacı', [[tr.find((x) => x.id === tt).ad, `${o} dilim`, `${Math.max(0, o + d)} dilim`]], `Ekmek sayacını ${Math.max(0, o + d)} dilim yapayım mı?`); }
    if (/(sebze|meyve)/.test(n)) { const o = sy.sebze || 0; if (eks && !o) return ret('Elle eklenmiş sebze ve meyve porsiyonu yok.'); return kart('sayac', { t, ne: 'sebze', d }, 'Sebze ve meyve', [['Elle sayılan porsiyon', `${o}`, `${Math.max(0, o + d)}`]], `Sebze ve meyveyi ${eks ? 'azaltayım' : `${ad} porsiyon artırayım`} mı?`); }
  }
  if (/ekmegim (tam bugday|cavdar|kepekli|beyaz)[a-z]* olsun/.test(n)) { const yt = { tam: 'tam-bugday-ekmek', cav: 'cavdar-ekmek', kep: 'kepekli-ekmek', bey: 'beyaz-ekmek' }[n.match(/ekmegim (...)/)[1]]; const tr = SAYAC.ekmekTurleri; return kart('profil', { alan: { ekmekTur: yt } }, 'Ekmek sayacı', [['Ekmek türü', tr.find((x) => x.id === (p.ekmekTur || tr[0].id)).ad, tr.find((x) => x.id === yt).ad]], 'Sayaçtaki ekmek türünü değiştireyim mi?'); }

  // --- Hatırlatma: su aralığı ve saatleri
  if (/(^| )su( ic[a-z]*)? hatirlat[a-z]*/.test(n) && /\d/.test(n)) { const h = hatirlatmaAyarlari(s).su || { acik: false, bas: '10:00', bit: '20:00', aralik: 2 }; const y = { ...h, acik: true }; if ((m = n.match(/(\d{1,2}) saat(te|lik)?( bir)?/))) y.aralik = +m[1]; const sa = saatOku(n.replace(/\d{1,2} saat(te|lik)?( bir)?/, ' ')); if (sa && /bit/.test(n)) y.bit = +sa.slice(0, 2) < 12 && /aksam|gece/.test(n) ? `${+sa.slice(0, 2) + 12}${sa.slice(2)}` : sa; else if (sa && /basla/.test(n)) y.bas = sa; if (y.aralik !== h.aralik || y.bit !== h.bit || y.bas !== h.bas) { if (y.aralik < 1 || y.aralik > 6 || y.bas >= y.bit) return ret('Su hatırlatması 1 ile 6 saatte bir olabilir ve bitişi başlangıçtan sonra olmalı.'); return kart('suHatirlat', { su: y }, 'Su hatırlatması', [['Sıklık', `${h.aralik} saatte bir`, `${y.aralik} saatte bir`], ['Saatler', `${h.bas}–${h.bit}`, `${y.bas}–${y.bit}`]], 'Su hatırlatmasını böyle ayarlayayım mı?', { not: 'Bildirimler telefon uygulamasında gelir.' }); } }

  // --- Beden ve kıyafet
  if (!kayit && /(bedenimi bul|bedenimi tahmin|mezuram yok)/.test(n)) return ac('bedenBul', 'Bedenini iki kısa soruyla bulalım; açıyorum.');
  if (/tahmin[a-z]*/.test(n) && sil && /(beden|olcu)/.test(n)) return s.beden?.bul ? kart('bulKaldir', {}, 'Beden tahmini', [['Boy ve kilodan tahmin', 'Kullanılıyor', 'Silinecek']], 'Beden tahminini kaldırayım mı? Yalnız mezura ölçülerin kullanılır.', { tehlike: true }) : ret('Kayıtlı beden tahminin yok.');
  if (/beden tablo|marka tablo|marka icin tablo/.test(n)) { const l = s.beden?.ozel || []; if (sil) { const o = l.length === 1 ? l[0] : eslesen(l, n0, (x) => x.marka); return o ? kart('tabloSil', { id: o.id }, 'Beden tablosunu sil', [[o.marka, 'Senin tablon', 'Silinecek']], `${o.marka} tablonu sileyim mi?`, { tehlike: true }) : ret('Kendi eklediğin beden tablosu yok.'); } return ac('tablo', 'Beden tablosu eklemeyi açıyorum.'); }
  if (/referans/.test(n) && !/(deger|aralig|agirlik|alim|kilo|tahlil)/.test(n)) { const l = referanslar(s); if (sil) { const o = l.length === 1 ? l[0] : eslesen(l, n0, (x) => x.ad); return o ? kart('referansSil', { id: o.id }, 'Referans kıyafeti sil', [[o.ad, 'Referanslarda', 'Silinecek']], `“${o.ad}” referansını sileyim mi?`, { tehlike: true }) : ret('Kayıtlı referans kıyafetin yok.', ['Referans kıyafet ekle']); } return ac('referans', 'Referans kıyafet eklemeyi açıyorum; çok sevdiğin bir parçanın düz ölçülerini gir.', { grup: /(pantolon|jean|sort)/.test(n) ? 'alt' : 'ust' }); }
  if (/bu urune bak|urunun .*(genislig|boy|en)[a-z]* \d+ ?(cm|santim).*(olur|uyar)/.test(n)) return ac('urunBak', '“Bu ürüne bak” ekranını açıyorum; ürünün ölçüsünü gir, bedenini karşılaştırayım.');
  if (/magazaday/.test(n) && (acK || kel < 3)) return ac('magaza', 'Mağazadayım ekranını açıyorum.');
  if (/beden takvim/.test(n)) return ac('takvim', 'Beden takvimini açıyorum.');
  // --- İlk tanışma soruları
  if (/(daha once kalori say|ilk kez kalori say|kalori saymadim)/.test(n) && /(program|ayarla|kaydet|not|isaretle)/.test(n)) { const v = /ilk kez|saymadim/.test(n) ? 'yok' : 'var'; return kart('deneyim', { deger: v }, 'Deneyim', [['Daha önce kalori saydın mı?', { var: 'Evet', yok: 'İlk kez' }[p.deneyim] || '', v === 'yok' ? 'İlk kez' : 'Evet']], 'Cevabını böyle kaydedeyim mi?', { not: v === 'var' && s.program?.aktif ? 'Rehberli program kapanır; doğrudan kalori hedefinle sürersin.' : null }); }
  if (/kurulum|profilimi bastan/.test(n)) return ac('profil', 'Profil sayfasını açıyorum; boy, kilo, hedef ve sağlık durumunu oradan baştan düzenlersin. İstersen tek tek bana da yazabilirsin.');
  // --- Marka favorisi
  if (/favori/.test(n) && (/marka/.test(n) || markalar().some((x) => n0.split(' ').some((w) => w.length > 3 && w.startsWith(sadelestirZ(x)))))) { const mk = markalar().filter((x) => new RegExp(`(^| )${sadelestirZ(x).replace(/[^a-z0-9 ]/g, '.')}[a-z]*( |$)`).test(n0)).sort((a, c) => c.length - a.length)[0]; if (mk && (sil || yaz || yap)) { const v = favoriler(s).includes(mk); return kart('markaFavori', { marka: mk, ac: !sil }, 'Favori marka', [[mk, v ? 'Favori' : 'Favori değil', sil ? 'Favori değil' : 'Favori']], sil ? `${mk} favorilerinden çıksın mı?` : `${mk} favori markalarına eklensin mi?`); } if (!mk && /marka/.test(n)) return ret('Bu markanın beden tablosu yok; önce tablosunu eklersen favorin olur.', ['Beden tablosu ekle']); }
  if (/favori(ler(im)?e|me|ye)/.test(n) && !sil && !/(akşam|aksam|ogle|kahvalti|ara ogun)/.test(n)) { const b = besinKalemleri(ham.replace(/favori\S*/gi, ''))[0]; if (b?.fid && (s.favori || []).includes(b.fid)) return ret(`${yalin(b.ad)} zaten favorilerinde.`); }
  if (/favori/.test(n) && sil) { const l = (s.favori || []).map((id) => FOODS.find((f) => f.id === id) || (s.ozel || []).find((f) => f.id === id)).filter(Boolean); if (!eslesen(l, n0.replace(/favori[a-z]*|cikar|kaldir|sil/g, ' '), (x) => x.ad)) return ret(l.length ? `Favorilerinde bu yok. Favorilerin: ${l.slice(0, 6).map((x) => yalin(x.ad).toLocaleLowerCase('tr')).join(', ')}.` : 'Favori yemeğin yok; çıkaracak bir şey bulamadım.'); }
  // --- Kontrollerim: "geçen ay B12 testimi yaptırdım, kontrollerime yaz"
  if (/(yaptirdim|baktirdim|olctur|verdim|kontroller(im|ime)) .*(yaz|kaydet|not|ekle)|kontrollerime .*(yaz|ekle)/.test(n) && !soru) { const ks = [['b12', /b12/], ['lipid', /(lipid|kolesterol)/], ['seker', /(hba1c|seker)/], ['tsh', /(tsh|tiroid)/], ['dVitamini', /(^| )d vit/], ['karaciger', /karaciger/], ['bobrek', /(bobrek|kreatinin)/], ['demir', /(demir|ferritin|kan sayim)/], ['urikAsit', /urik/], ['tansiyon', /tansiyon/], ['uykuApnesi', /apne/]].find(([, r]) => r.test(n))?.[0]; if (ks && KONTROL[ks]) { const td = tarihOku(n, bugun); let d = td ? (td.yil || td.t <= bugun ? td.t : `${+td.t.slice(0, 4) - 1}${td.t.slice(4)}`) : /gecen ay/.test(n) ? gunEkle(bugun, -30) : /gecen hafta/.test(n) ? gunEkle(bugun, -7) : (m = n.match(/(\d{1,2}) ay once/)) ? gunEkle(bugun, -30 * m[1]) : t; const o = s.mebra?.kontrol?.[ks]; return kart('kontrolYaz', { id: ks, t: d }, 'Kontrollerim', [[KONTROL[ks].ad, o ? `${gunAdi(o.t, bugun)} ${o.t.slice(0, 4)}` : '', `${gunAdi(d, bugun)} ${d.slice(0, 4)}`]], 'Bu kontrolü listene yazayım mı?', { not: td || d === bugun ? null : 'Tarih yaklaşık; kesin günü “12 kasımda yaptırdım, kontrollerime yaz” diye söyleyebilirsin.' }); } }
  // --- Kayıtta olmayanı düzeltme ve silme: boş yere tahmin yürütmek yerine söyle
  if (/(tarti|kilo)(mi|m|yi)? .*(bugune|bugun) (al|tasi|yaz)/.test(n) && t !== bugun) { const k = (s.tarti || []).find((x) => x.t === t); return k ? { devret: `Bugünkü tartımı ${ondalikSabit(k.kg)} yaz` } : ret(`${buyuk(gunAdi(t, bugun))} için tartı kaydı yok.`); }
  if (/(yuruyus|kosu|egzersiz|spor|hareket|antrenman|bisiklet|yuzme)[a-z]*/.test(n) && !g?.hareket?.length && (sil && /(kay(it|d)|bugunku|dunku|yuruyus)/.test(n) || /(degil|yerine) .*(duzelt|yap|olacak)/.test(n)) && !/(plan|hatirlat|program)/.test(n)) return ret(`${buyuk(gunAdi(t, bugun))} için hareket kaydı yok.`, ['30 dakika yürüdüm']);
  if ((m = n.match(/^(.+?) (\d+(?:\.\d+)?) (?:[a-z]+ )?degil (\d+(?:\.\d+)?) ?(tane|adet|porsiyon|dilim|bardak|kase|kasik|gram|gr)?/)) && besinKalemleri(ham).length) return { devret: `${m[1]} ${m[3]} ${m[4] || 'tane'} yap`, yoksa: ret(`${buyuk(gunAdi(t, bugun))} yazdıkların arasında bunu bulamadım. Önce ekleyelim mi?`) };
  if (/(tasi|aktar|kaydir|al)( |$)/.test(n) && og.length && t === bugun && besinKalemleri(ham).length === 1 && !kalemEsle(Object.entries(g?.ogun || {}).flatMap(([o, l]) => l.map((k) => ({ ogun: o, k }))), n).length && /tasi( |$)/.test(n)) return ret(`Bugün yazdıkların arasında ${yalin(besinKalemleri(ham)[0].ad).toLocaleLowerCase('tr')} yok.`);
  if ((m = n.match(/tansiyon[a-z]* (\d{1,3})(?: ?[yea]{1,2})? (\d{1,3})( |$)/)) && !soru) { let [a, c] = [+m[1], +m[2]]; if (a < 26 && c < 16) { a *= 10; c *= 10; } if (a >= 90 && a < 180 && c >= 50 && c < 110) return { devret: `Tansiyon ${a} ${c}, kaydet` }; }
  if (/sayac/.test(n) && /(azalt|eksilt|cikar|dus)/.test(n)) { const x = [['cay', /(^| )cay/, 'çay'], ['kahve', /kahve/, 'kahve'], ['seker', /seker/, 'küp şeker']].find(([, r]) => r.test(n)); if (x && !(g?.sayac?.[x[0]] > 0)) return ret(`${buyuk(x[2])} sayacı zaten sıfır.`); }
  return null;

  // ---------- yardımcılar ----------
  function saglikYaz(ne, k, satir, soruM) { if (!saglikTam({ ne, kayit: k })) return ret('Bu değer olağan ölçüm aralığının dışında; bir daha bakar mısın?'); return kart('saglik', { ne, kayit: k }, 'Sağlık kaydı', satir.map(([a, b, c]) => [`${a}${t === bugun ? '' : `, ${gunAdi(t, bugun)}`}`, b, c]), soruM); }
  function adimHc() { return g?.adimHc != null ? kart('adimHc', { t }, 'Adım', [[buyuk(gunAdi(t, bugun)), `${sayi(g.adim || 0)} adım`, `${sayi(g.adimHc)} adım (telefondan)`]], 'Telefonun ya da saatinin sayısını kullanayım mı?') : ret('Bugün saatten ya da Health Connect’ten gelen adım yok.', ['Health Connect’i aç', 'Bugünkü adımımı yaz']); }
  function gorevKarti(a) { return kart('programKart', { ac: a }, 'Görev kartı', [['Bugünün görevi kartı', s.program?.aktif ? 'Görünür' : 'Gizli', a ? 'Görünür' : 'Gizli']], `Görev kartını ${a ? 'göstereyim' : 'gizleyeyim'} mi?`); }
  function modKart(mod, ad, ek = {}) { if (kayit) return ret('Hamilelik ve emzirme döneminde kilo modu değişmez; uygulama bu sırada yalnız kayıt tutar.'); const AD = { kayip: 'Kilo verme', bakim: 'Bakım', mola: 'Diyet molası' }; if (mod === (p.mod || 'kayip') && mod !== 'mola') return ret(`Zaten ${AD[mod].toLocaleLowerCase('tr')} modundasın.`); return kart('mod', { mod, ...ek }, 'Mod', [['Mod', AD[p.mod || 'kayip'], ad]], 'Modu böyle değiştireyim mi?'); }
  function profilCumlesi() {
    const kg = sayiAl(n, /(?:^| )(\d{2,3}(?:\.\d+)?)(?= |$)/); const K = (alan, ad, once, sonra, soruM, ek) => { const h = profilTam(s, alan); return h === 'kayit' ? ret('Hamilelik ve emzirme döneminde kilo hedefi ve hız değişmez; uygulama yalnız kayıt tutar.') : h ? null : kart('profil', { alan }, 'Profil', [[ad, once, sonra]], soruM, ek); };
    if (/(ad(im|imi)|ism(im|imi)|bana)( |$)/.test(n0)) { const a = ham.match(/(?:[Aa]d[ıi]m[ıi]?|[İi]smimi?)\s+([A-ZÇĞİÖŞÜ][\wçğıöşü]{1,20})\s+(?:yap|olsun|olarak)/)?.[1] || ham.match(/[Bb]ana\s+([A-ZÇĞİÖŞÜ][\wçğıöşü]{1,20})\s+de(?=[\s,.!]|$)/i)?.[1]; if (a && !/^(yemek|bir|bunu|su)$/i.test(a)) return K({ ad: a }, 'Ad', p.ad || '', a, `Sana ${a} diyeyim mi?`); }
    if (/cinsiyet/.test(n) && (yap || /yanlis/.test(n))) { const c = /(kadin|kiz|bayan)/.test(n) ? 'k' : /(erkek|bay)/.test(n) ? 'e' : null; return c ? K({ cinsiyet: c, ...(c === 'e' ? { saglik: { hamile: false } } : {}) }, 'Cinsiyet', p.cinsiyet === 'k' ? 'Kadın' : 'Erkek', c === 'k' ? 'Kadın' : 'Erkek', 'Cinsiyeti düzelteyim mi? Kalori hedefin yeniden hesaplanır.') : ac('profil', 'Profil sayfasını açıyorum.'); }
    if (/(baslangic kilo|basladigim kilo|baslangic agirl)/.test(n) && kg) return K({ baslangicKilo: kg }, 'Başlangıç kilosu', p.baslangicKilo ? `${ondalikSabit(p.baslangicKilo)} kg` : '', `${ondalikSabit(kg)} kg`, `Başlangıç kilonu ${ondalikSabit(kg)} kg yapayım mı?`) || ret('Başlangıç kilosu 35 ile 350 kg arasında olmalı.');
    if (/(hedef(im|imi)? (kilo|agirl)[a-z]*|kilo hedef[a-z]*|hedefimi \d+)/.test(n) && !/(protein|(^| )su |adim|kalori|bel |lif)/.test(n) && kg && yap && !soru) { const r = K({ hedefKilo: kg }, 'Hedef kilo', p.hedefKilo ? `${ondalikSabit(p.hedefKilo)} kg` : '', `${ondalikSabit(kg)} kg`, `Hedef kilonu ${ondalikSabit(kg)} kg yapayım mı? Kalori hedefin buna göre yeniden hesaplanır.`); return r || ret(`Hedef kilon boyuna göre en az ${ondalikSabit(Math.min(hedefKiloAlt(p.boy), p.kilo))} kg olabilir; daha düşüğü sağlıklı aralığın altında kalıyor.`); }
    if (!/yogun mod/.test(n) && /(kilo verme hizi|otomatik yavaslat|(^| )hizi?m[a-z]*( |$)|daha (hizli|yavas) (vermek|vereyim)|hizimi)/.test(n) && !soru && !/(yuruyus|kosu|metabol|konus)/.test(n)) { if (/(otomatik|kendiliginden|yavaslatma)/.test(n)) return yavasladi(p) ? kart('hizGeri', {}, 'Kilo verme hızı', [['Hız', HIZLAR.find((x) => x.v === p.hiz)?.ad || '', HIZLAR.find((x) => x.v === p.hizYavasla.once)?.ad || '']], 'Otomatik yavaşlatmayı geri alayım mı? Hızlı kayıp uyarısı bunun için çıkmıştı; halsizlik varsa böyle kalması daha iyi.') : ret('Otomatik yavaşlatma yok; hızın senin seçtiğin gibi.'); const i = HIZLAR.findIndex((x) => x.v === p.hiz); const v = /(rahat|en yavas)/.test(n) ? 0.5 : /dengeli/.test(n) ? 0.75 : /(^| )hizli(ya)?( |$)/.test(n) && /(yap|al|sec)/.test(n) ? 1 : /(yavas|dusur|azalt)/.test(n) ? HIZLAR[Math.max(0, i - 1)]?.v : /(artir|yukselt|cabuk|hizlan)/.test(n) ? HIZLAR[Math.min(2, i + 1)]?.v : null; if (v == null) return ac('profil', 'Hız seçenekleri Profil sayfasında; açıyorum.'); if (v === p.hiz) return ret(`Hızın zaten ${HIZLAR[i].ad.toLocaleLowerCase('tr')}; ${/(yavas|dusur|azalt)/.test(n) ? 'daha yavaşı' : 'daha hızlısı'} yok.`); const kl = hizKilidi(p, v); if (kl) return ret(`Bu hızı seçemiyorum: ${kl.toLocaleLowerCase('tr')}.`); return K({ hiz: v }, 'Kilo verme hızı', HIZLAR.find((x) => x.v === p.hiz)?.ad || '', `${HIZLAR.find((x) => x.v === v).ad} (haftada kilonun %${ondalik(v)}’i)`, 'Hızını böyle değiştireyim mi? En az kalori sınırı aynı kalır.'); }
    if (/(aktivite|hareket (duzey|seviye)|masa basi calis|hareketlilik)/.test(n) && !soru) { const v = /(cok hareketli|cok aktif|bedensel|ayakta calis)/.test(n) ? 1.725 : /(orta)/.test(n) ? 1.55 : /(az hareketli|hafif|az aktif)/.test(n) ? 1.375 : /(hareketsiz|masa basi)/.test(n) ? 1.2 : null; return v ? K({ aktivite: v }, 'Hareket düzeyi', AKTIVITE.find((x) => x.v === p.aktivite)?.ad || '', AKTIVITE.find((x) => x.v === v).ad, 'Hareket düzeyini böyle değiştireyim mi? Günlük harcaman yeniden hesaplanır.') : ac('profil', 'Hareket düzeyi Profil sayfasında; açıyorum.'); }
    if (/(uyarlanabilir|kendiliginden ayarla|tartima gore)/.test(n) && !soru) { const a = !kapa; return K({ uyarlanabilir: a }, 'Uyarlanabilir hedef', p.uyarlanabilir ? 'Açık' : 'Kapalı', a ? 'Açık' : 'Kapalı', `Uyarlanabilir hedefi ${a ? 'açayım' : 'kapatayım'} mı?`); }
    if (/kontrol gun/.test(n)) { const i = GUN_SADE.findIndex((x) => new RegExp(`(^| )${x}[a-z]{0,2}( |$)`).test(n)); if (i >= 0) return K({ kontrolGunu: i }, 'Haftalık kontrol günü', buyuk(GUN_AD[p.kontrolGunu ?? 1]), buyuk(GUN_AD[i]), `Haftalık kontrol gününü ${GUN_AD[i]} yapayım mı?`); }
    if (/(ogun butce|pay(i|ini)|yuzde \d+)/.test(n) && og.length && /(yuzde|%)/.test(`${n} ${ham}`) && !soru) { const v = sayiAl(n, /(?:yuzde )(\d{1,2})/) ?? sayiAl(ham, /%\s?(\d{1,2})/); const o = sonOgun(og); const es = ogunDagilimi(p); if (v != null && v <= 80) { const diger = Object.keys(es).filter((x) => x !== o); const top = diger.reduce((a, x) => a + es[x], 0) || 1; const y = { [o]: v }; let kal = 100 - v; diger.forEach((x, i) => { y[x] = i === diger.length - 1 ? kal : Math.round(((100 - v) * es[x]) / top); kal -= y[x]; }); const h = profilTam(s, { ogunDagilim: y }); if (!h) return kart('profil', { alan: { ogunDagilim: y } }, 'Öğün bütçesi', ['kahvalti', 'ogle', 'aksam', 'ara'].map((x) => [OGUN[x], `%${es[x]}`, `%${y[x]}`]), `${OGUN[o]} payını yüzde ${v} yapayım mı? Ötekileri orantılı ayarladım; toplam 100.`); } }
    if (/(profil|uygulama|isaretle|kaydet)/.test(n) && /(var|im|yim|um|isaretle|kullaniyorum|emzir|hamile)/.test(n) && (m = SAGLIK_SOZ.find(([, r]) => r.test(n))) && !/(tahlil|olcum)/.test(n) && !/\d/.test(n.replace(/tip ?[12]/, ''))) { const a = !/(yok|degilim|bitti|kaldir|birakt)/.test(n); if (m[0] === 'hamile' && p.cinsiyet !== 'k') return ret('Bu seçenek profilde cinsiyet kadın seçiliyken açılıyor. Cinsiyet yanlışsa önce onu düzeltelim.', ['Cinsiyetimi kadın yap']); return kart('profil', { alan: { saglik: { [m[0]]: a } } }, 'Sağlık durumu', [[m[2], p.saglik?.[m[0]] ? 'İşaretli' : 'İşaretli değil', a ? 'İşaretli' : 'İşaretli değil']], a ? 'Profilinde işaretleyeyim mi? Öneriler ve sınırlar buna göre değişir.' : 'İşareti kaldırayım mı?', { not: m[0] === 'hamile' && a ? 'Uygulama kayıt moduna geçer: kilo verme hedefi ve oruç kapanır.' : 'Tedavin için hekiminin söylediği geçerlidir.' }); }
    if (/protein/.test(n) && /(doktor|hekim|diyetisyen|hedef)/.test(n) && !soru && (m = n.match(/(\d{2,3}) ?(gram|gr|g)?( |$)/)) && (yap || /(dedi|onerdi)/.test(n))) return p.saglik?.bobrek ? K({ proteinElle: +m[1] }, 'Protein hedefi', p.proteinElle ? `${p.proteinElle} g` : 'Kiloa önerisi', `${m[1]} g (hekim önerisi)`, 'Protein hedefini hekiminin söylediği gibi yapayım mı?') || ret('Protein hedefi 20 ile 250 gram arasında olabilir.') : ret('Protein miktarını elle girmek, profilde böbrek hastalığı işaretliyken açılır. Böyle bir durumun varsa “böbrek hastalığım var, profilime işaretle” yaz; yoksa hedefin kilona göre hesaplanır.', ['Protein hedefim ne?']);
    if (/(kademeli protein|protein hedef[a-z]* (hemen|tam)|tam hedefle)/.test(n)) return proteinKademesi({ ...p, proteinTam: false }).artacak || p.proteinTam ? K({ proteinTam: true }, 'Protein hedefi', p.proteinTam ? 'Tam' : 'Kademeli', 'Tam hedef', 'Kademeli artışı geçip tam protein hedefiyle başlatayım mı?') : ret('Protein hedefin zaten tam; kademeli artış sürmüyor.', ['Protein hedefim ne?']);
    if (/(neden(im|imi)|kilo verme neden)/.test(n) && /(degistir|yaz|kaydet|olsun|:)/.test(`${n} ${ham}`) && !/neden(im|imi)? (ne|neydi)/.test(n)) { const a = (ham.match(/[:,]\s*(.+)$/)?.[1] || '').replace(/^(yaz|kaydet)\s*/i, '').trim().slice(0, 160); return a ? K({ neden: a }, 'Nedenim', p.neden || '', a, 'Nedenini böyle kaydedeyim mi? Zorlandığın günlerde hatırlatırım.') : ret('Yeni nedenini “Nedenimi değiştir: çocuklarımla koşmak istiyorum” gibi yaz.'); }
    if (/hesaplama(lar)? (ekran|sayfa|ac)|(bki|bmr)[a-z]*.*(harcama|goster).*goster|hesaplamalari ac/.test(n)) return ac('hesap', 'Hesaplamaları açıyorum.');
    if (/harcama[a-z]* .*(yeniden|tekrar)? ?hesapla/.test(n)) return kart('harcama', {}, 'Günlük harcama', [['Tahmini harcama', kcal(plan(p).tdee || plan(p).hedef), 'Son tartı ve kayıtlarla']], 'Günlük harcamanı son kayıtlarınla yeniden hesaplayayım mı? Kalori tabanı ve en çok açık sınırı aynı kalır.');
    return null;
  }
}

// Ekrandaki işin alışılmış başka söylenişi → asistanın zaten bildiği söyleyiş. Yalnız cümlenin tamamı kalıba uyarsa.
const SOYLEYIS = [
  [/^(bu )?hafta(nin|lik|min) ozet(i|ini|imi)( bana)? (goster|ver|anlat|cikar)$/, 'Bu haftam nasıl geçti?'],
  [/^su hedef(im|imi|ini)[a-z ]*(uygulama hesapla[a-z]*|otomatig?[a-z]*)[a-z ]*$/, 'Su hedefimi otomatik yap'],
  [/^(yeniden |bastan )?(planimi|plani) (bastan|yeniden|sifirdan) (hazirla|kur|olustur|yap)[a-z]*$/, 'Planımı oluştur'],
  [/^(kalca|gogus|boyun|bacak) (olcu[a-z]* )?(nereden|nasil) (al(acagim|ayim|irim|inir)|olc[a-z]*)$/, (m) => `${{ kalca: 'Kalça', gogus: 'Göğüs', bacak: 'İç bacak', boyun: 'Boyun' }[m[1]]} ölçüsü nereden alınır`],
  [/^uygulamayi (bana )?(bastan |yeniden )?(tanit|gezdir)[a-z]*( bana)?( gezdir)?$/, 'Tanıtım turunu yeniden başlat'],
  [/^oru(ctan|cumdan) vazgec(tim|iyorum)$/, 'Orucu iptal et, kaydetme'],
  [/^(jean|kot|pantolon)[a-z]* esnemi[a-z]* (kumas[a-z]* )?(ayar[a-z]* )?(degistir|duzelt|ayarla)$/, 'Pantolon kumaşım esnemez olsun'],
  [/^kumas(i|im|imi) esnek (olarak )?(ayarla|yap|olsun)$/, 'Pantolon kumaşım esnek olsun'],
  [/^(cay|kahve) (\d+|bir|iki|uc) (bardak |fincan )?sayaca ekle$|^(\d+|bir|iki|uc|dort) (bardak |fincan )?(cay|kahve) (ictim )?sayaca ekle$/, (m) => `${(m[1] || m[6]) === 'cay' ? 'Çay' : 'Kahve'} sayacına ${m[2] || m[4]} ekle`],
  [/^(.+?)(y?i|y?u) favori(m|ler(im)?e)? (yap|al)$/, (m, h) => `${h.trim().split(/\s+/).slice(0, -2).join(' ')} favorilerime ekle`],
  [/^(.+?) (birlikte|beraber) (pisirelim|yapalim)$/, (m, h) => `${h.trim().split(/\s+/).slice(0, -2).join(' ')} tarifini adım adım anlat`],
];
export function soyleyis(ham) {
  const n = sadelestirZ(ham); for (const [re, y] of SOYLEYIS) { const m = n.match(re); if (m) return typeof y === 'function' ? y(m, String(ham).replace(/[.!?]+$/, '')) : y; } return ham;
}
