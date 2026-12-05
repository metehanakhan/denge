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
    return { mod: 'bakim', gecis: adim / hafta, hafta, gecisHaftasi: adim, gecisBitti: adim >= hafta };
  }
  return { mod: 'kayip' };
}

// plan() içinden çağrılır: kilo verme açığına modun etkisi.
// Bakımda hedefe ulaşıldığı için açık zaten 0 hesaplanır; bu yüzden geçiş, hız ayarından hesaplanan açıktan kademeli kapanır.
export function modAcigi(acikKayip, md) {
  if (md.mod === 'mola') return 0;
  if (md.mod === 'bakim') return acikKayip * (1 - md.gecis);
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
    delete s.profil.modBitis;
  });
}
export function kayibaDon(a = anahtar()) {
  store.guncelle((s) => {
    Object.assign(s.profil, { mod: 'kayip', kayipBaslangic: a });
    delete s.profil.modBaslangic; delete s.profil.modBitis;
  });
}
export function molaBaslat(a = anahtar(), hafta = 1) {
  const bitis = gunEkle(a, Math.min(2, Math.max(1, hafta)) * 7 - 1);
  store.guncelle((s) => { Object.assign(s.profil, { mod: 'mola', modBaslangic: a, modBitis: bitis, sonMola: bitis }); });
  return bitis;
}

// ---------- Öneriler ----------
// Trend hedefe ulaştıysa bakım önerisi (kutlama)
export function bakimOnerisi(s = store.get(), trend = null) {
  const p = s.profil;
  if ((p.mod || 'kayip') !== 'kayip' || !p.hedefKilo || p.bakimErtele || kayitModu(p)) return false; // Sıra 0: kilo hedefi yok
  const t = trend ?? trendSon(s);
  return t <= p.hedefKilo;
}
// Bakımda trend başlangıçtan +2 kg yukarıdaysa erken uyarı
export function geriKazanim(s = store.get(), trend = null, a = anahtar()) {
  const p = s.profil;
  if (modDurumu(p, a).mod !== 'bakim' || p.bakimKilo == null || kayitModu(p)) return null;
  if (p.geriErtele && a < p.geriErtele) return null;
  const t = trend ?? trendSon(s);
  const fark = t - p.bakimKilo;
  return fark >= MOD.geriKazanimKg ? { fark } : null;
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
