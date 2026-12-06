// Modlar (KOORDINASYON §13): kilo verme, bakım (kademeli geçiş), diyet molası ve Ramazan.
// Mod geçişleri yalnızca profil alanlarını değiştirir; öğün, tartı ve ölçü kayıtlarına dokunmaz.
import { store, anahtar, gunEkle, gunFarki, ramazanMi, gunOku } from './store.js';
import { trend, kayitModu } from './calc.js';

export const MOD = {
  bakimHafta: 3, // bakıma geçişte açık 2–4 haftada kademeli kapanır
  molaAralikHafta: 12, // diyet molası önerisi: 12 haftada bir
  geriKazanimKg: 2, // bakımda trend +2 kg olursa erken uyarı
  molaAclikHafta: 6, // en az 6 haftadır kilo veriyorsa, son 3 günde açlık 8+ bildirildiyse de mola önerilir
};
// Y7 (ANA_PLAN §3.3): bakımda trend, koruduğun kilonun 2,0 kg üstüne çıkınca "2 haftalık mini toparlanma" önerisi.
// Kabul: 14 gün hedef bakım kalorisinin 300 kcal altı (güvenlik sınırları plan()'da aynı), sonra kendiliğinden bakım ve
// 3 gün kısa bir dönüş satırı. Red: 30 gün sessizlik. Toparlanma bittikten sonra 14 gün kart çıkmaz (trend yeni hedefle
// otursun diye; aynı kart dönüş satırının hemen ardından yeniden çıkmasın).
export const TOPARLANMA = { gun: 14, kcal: 300, redGun: 30, sonraSessizGun: 14, donusGun: 3 };
export const MODLAR = [
  { id: 'kayip', ad: 'Kilo verme', metin: 'Hedefe göre günlük kalori açığı.' },
  { id: 'bakim', ad: 'Bakım', metin: 'Ulaştığın kiloyu koru. Kalori birkaç haftada kademeli olarak harcamana çıkar.' },
  { id: 'mola', ad: 'Diyet molası', metin: '1–2 hafta harcaman kadar ye; sonra kilo vermeye kendiliğinden dönersin.' },
];

// O günkü etkin mod. Biten mola kendiliğinden kilo vermeye döner (profili değiştirmeden).
export function modDurumu(p = store.get().profil, a = anahtar()) {
  const mod = p.mod || 'kayip';
  if (mod === 'mola') {
    if (p.modBitis && a > p.modBitis) return { mod: 'kayip', molaBitti: true };
    if (p.modBaslangic && a < p.modBaslangic) return { mod: 'kayip' };
    return { mod: 'mola', kalanGun: p.modBitis ? gunFarki(a, p.modBitis) + 1 : null };
  }
  if (mod === 'bakim') {
    const hafta = Math.min(4, Math.max(2, p.bakimHafta || MOD.bakimHafta));
    const gun = p.modBaslangic ? Math.max(0, gunFarki(p.modBaslangic, a)) : hafta * 7;
    const adim = Math.min(hafta, Math.floor(gun / 7) + 1);
    // Y7: mini toparlanma (p.toparlanma = { bas, bit }) yalnız bakımda geçerli; başka moda geçince kayıt silinir
    const tp = p.toparlanma;
    const toparlanma = tp && a >= tp.bas && a <= tp.bit ? { gun: gunFarki(tp.bas, a) + 1, kalanGun: gunFarki(a, tp.bit) + 1, bit: tp.bit } : null;
    const toparlanmaBitti = !!(tp && a > tp.bit && gunFarki(tp.bit, a) <= TOPARLANMA.donusGun);
    return { mod: 'bakim', gecis: adim / hafta, hafta, gecisHaftasi: adim, gecisBitti: adim >= hafta, toparlanma, toparlanmaBitti };
  }
  return { mod: 'kayip' };
}

// plan() içinden çağrılır: kilo verme açığına modun etkisi.
// Bakımda hedefe ulaşıldığı için açık zaten 0 hesaplanır; bu yüzden geçiş, hız ayarından hesaplanan açıktan kademeli kapanır.
// Y7: mini toparlanmada bakım hedefinden 300 kcal daha az (plan() açığı 1000 kcal ve TDEE %30 ile sınırlar, taban aynı).
export function modAcigi(acikKayip, md) {
  if (md.mod === 'mola') return 0;
  if (md.mod === 'bakim') return acikKayip * (1 - md.gecis) + (md.toparlanma ? TOPARLANMA.kcal : 0);
  return null; // kilo verme: normal hesap
}

// ---------- Geçişler ----------
const trendSon = (s) => {
  const tr = trend(s.tarti);
  return tr.length ? tr[tr.length - 1].trend : s.profil.kilo;
};
export function bakimaGec(a = anahtar(), { hafta = MOD.bakimHafta, kilo } = {}) {
  store.guncelle((s) => {
    Object.assign(s.profil, { mod: 'bakim', modBaslangic: a, bakimHafta: Math.min(4, Math.max(2, hafta)), bakimKilo: kilo ?? trendSon(s) });
    delete s.profil.modBitis; delete s.profil.toparlanma; delete s.profil.geriErtele; // yeni bakım dönemi
  });
}
export function kayibaDon(a = anahtar()) {
  store.guncelle((s) => {
    Object.assign(s.profil, { mod: 'kayip', kayipBaslangic: a });
    delete s.profil.modBaslangic; delete s.profil.modBitis; delete s.profil.toparlanma;
  });
}
export function molaBaslat(a = anahtar(), hafta = 1) {
  const bitis = gunEkle(a, Math.min(2, Math.max(1, hafta)) * 7 - 1);
  store.guncelle((s) => { Object.assign(s.profil, { mod: 'mola', modBaslangic: a, modBitis: bitis, sonMola: bitis }); delete s.profil.toparlanma; });
  return bitis;
}
// Y7: mini toparlanma (yalnız bakımda). Bugün 1. gün; 14. günün sonunda biter, 15. gün yeniden bakım. Dönüş: bitiş günü.
export function toparlanmaBaslat(a = anahtar()) {
  const bit = gunEkle(a, TOPARLANMA.gun - 1);
  store.guncelle((s) => {
    if ((s.profil.mod || 'kayip') !== 'bakim') return;
    s.profil.toparlanma = { bas: a, bit };
    delete s.profil.geriErtele;
  });
  return bit;
}
// Red: 30 gün kart yok (bugün dahil 30 gün; 31. gün yeniden değerlendirilir)
export const toparlanmaReddet = (a = anahtar()) => ertele('geriErtele', a, TOPARLANMA.redGun);

// ---------- Öneriler ----------
// Trend hedefe ulaştıysa bakım önerisi (kutlama)
export function bakimOnerisi(s = store.get(), trend = null) {
  const p = s.profil;
  if ((p.mod || 'kayip') !== 'kayip' || !p.hedefKilo || p.bakimErtele || kayitModu(p)) return false; // Sıra 0: kilo hedefi yok
  const t = trend ?? trendSon(s);
  return t <= p.hedefKilo;
}
// Y7: bakımda koruduğun kilo. Hedef kiloya ulaşıp bakıma geçince bakimKilo ≤ hedefKilo olur; hedefin altındayken uyarı
// çıkmasın diye ikisinin büyüğü (hedef kilo yoksa ya da hedefe ulaşmadan bakıma geçildiyse bakım başlangıcındaki trend).
export function bakimReferansi(p = store.get().profil) {
  const l = [p.bakimKilo, p.hedefKilo].filter((x) => Number.isFinite(x) && x > 0);
  return l.length ? Math.max(...l) : null;
}
// O güne kadarki tartılardan trend (sahte tarihli senaryolarda gelecekteki tartılar sayılmaz)
const trendTarihe = (s, a) => trend(s.tarti.filter((x) => x.t <= a)).at(-1)?.trend ?? null;
// Bakımda trend koruduğun kilonun 2,0 kg (MOD.geriKazanimKg) üstündeyse erken uyarı → mini toparlanma önerisi.
// Kayıt modunda (hamilelik, emzirme), toparlanma sürerken, bittikten sonraki 14 günde ve redden sonraki 30 günde null.
export function geriKazanim(s = store.get(), trendDeger = null, a = anahtar()) {
  const p = s.profil;
  const md = modDurumu(p, a);
  if (md.mod !== 'bakim' || kayitModu(p) || md.toparlanma) return null;
  const ref = bakimReferansi(p);
  if (ref == null) return null;
  if (p.toparlanma?.bit && a <= gunEkle(p.toparlanma.bit, TOPARLANMA.sonraSessizGun)) return null;
  if (p.geriErtele && a < p.geriErtele) return null;
  const t = trendDeger ?? trendTarihe(s, a);
  if (t == null) return null;
  const fark = Math.round((t - ref) * 100) / 100; // 1,9999… = 2,0
  return fark >= MOD.geriKazanimKg ? { fark, referans: ref, trend: t } : null;
}
// 12 haftalık kilo verme döneminden sonra ya da sürekli açlık bildirince isteğe bağlı diyet molası (MATADOR, Byrne 2018).
// Dönüş: false | { neden: 'sure' | 'aclik', hafta }
const aclikVar = (a) => [0, 1, 2].some((i) => Object.values(gunOku(gunEkle(a, -i))?.ogun || {}).some((l) => l.some((k) => k.aclik >= 8)));
export function molaOnerisi(s = store.get(), a = anahtar()) {
  const p = s.profil;
  if (modDurumu(p, a).mod !== 'kayip' || kayitModu(p)) return false; // Sıra 0: kayıt modunda diyet molası yok
  if (!(p.kilo - (p.hedefKilo || p.kilo) > 0.5)) return false;
  if (p.molaErtele && a < p.molaErtele) return false;
  const bas = [p.kayipBaslangic, p.sonMola, s.program?.baslangic, s.tarti[0]?.t].filter(Boolean).sort().pop();
  if (!bas) return false;
  const gun = gunFarki(bas, a);
  const hafta = Math.floor(gun / 7);
  if (gun >= MOD.molaAralikHafta * 7) return { neden: 'sure', hafta };
  if (gun >= MOD.molaAclikHafta * 7 && aclikVar(a)) return { neden: 'aclik', hafta };
  return false;
}
export function ertele(alan, a = anahtar(), gun = 14) {
  store.guncelle((s) => { s.profil[alan] = gunEkle(a, gun); });
}

// ---------- Ramazan ----------
// 2027 Ramazanı yaklaşık 8 Şubat – 9 Mart (Diyanet takvimine göre kullanıcı düzeltebilir). İstanbul için örnek saatler.
export const RAMAZAN_VARSAYILAN = { acik: false, bas: '2027-02-08', bit: '2027-03-09', sahur: '05:45', iftar: '18:30' };
export const ramazanAyar = (p = store.get().profil) => ({ ...RAMAZAN_VARSAYILAN, ...(p.ramazan || {}) });
export { ramazanMi };
const saatSayi = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h + (m || 0) / 60; };
export const RAMAZAN_DAGILIM = { kahvalti: 35, ogle: 0, aksam: 45, ara: 20 };

// Ramazanda içilmesi beklenen su oranı (iftar → gece yarısı %70, sahurda kalan %30). Oruç saatlerinde null (uyarı yok).
export function ramazanSuOrani(saat, r = ramazanAyar()) {
  const iftar = saatSayi(r.iftar);
  const sahur = saatSayi(r.sahur);
  if (saat >= iftar) return Math.min(0.7, (0.7 * (saat - iftar)) / Math.max(1, 24 - iftar));
  if (saat < sahur) return null; // gece yarısından sonra yeni gün başlar; sahura kadar uyarı yok
  return null;
}
// Ramazanda öğün tahmini
export function ramazanOgunu(saat, r = ramazanAyar()) {
  const iftar = saatSayi(r.iftar);
  const sahur = saatSayi(r.sahur);
  if (saat >= sahur - 3 && saat < sahur + 1) return 'kahvalti';
  if (saat >= iftar - 1 && saat < iftar + 2) return 'aksam';
  return 'ara';
}
// Ramazan günleri için bildirim saatleri
export function ramazanSaatleri(r = ramazanAyar()) {
  const iftar = saatSayi(r.iftar);
  const sahur = saatSayi(r.sahur);
  const yaz = (x) => { const h = Math.floor(((x % 24) + 24) % 24); const m = Math.round((x - Math.floor(x)) * 60); return `${String(h).padStart(2, '0')}:${String(m === 60 ? 0 : m).padStart(2, '0')}`; };
  const su = [];
  for (let h = Math.ceil(iftar + 1); h <= 23; h += 1.5) su.push(yaz(h));
  su.push(yaz(sahur - 0.75));
  return { tarti: yaz(iftar - 0.5), gunuTamamla: '23:30', haftalik: yaz(iftar + 2), olcu: yaz(iftar - 1), su };
}
