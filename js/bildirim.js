// Hatırlatıcılar: APK'da @capacitor/local-notifications ile; web'de sessizce devre dışı.
// Akıllı susturma: o gün tartı/öğün zaten girildiyse o günün bildirimi kurulmaz. Önümüzdeki 7 gün
// her açılışta ve veri değişince yeniden planlanır.
import { store, anahtar, gunEkle, gunFarki, tarihten, gunOku, ramazanMi } from './store.js';
import { modDurumu, ramazanSaatleri } from './mod.js';
import { suHedefi, sonOlcumler } from './calc.js';
import { eklenti, yerel } from './surum.js';

export const HATIRLATMA_VARSAYILAN = {
  tarti: { acik: true, saat: '08:00' },
  ogle: { acik: true, saat: '12:30' },
  aksam: { acik: true, saat: '20:30' },
  haftalik: { acik: true, saat: '09:00' },
  olcu: { acik: true, saat: '10:00' },
  su: { acik: false, bas: '10:00', bit: '20:00', aralik: 2 },
};

export const HATIRLATMALAR = [
  { id: 'tarti', kod: 1, ad: 'Sabah tartısı', acik: 'Her gün, tuvaletten sonra ve kahvaltıdan önce.' },
  { id: 'ogle', kod: 2, ad: 'Öğle kaydı', acik: 'Öğle yemeğini yazmayı hatırlat. Öğle zaten yazıldıysa gelmez.' },
  { id: 'aksam', kod: 3, ad: 'Akşam kaydı ve günü tamamla', acik: 'Gün tamamlandıysa gelmez.' },
  { id: 'haftalik', kod: 4, ad: 'Haftalık değerlendirme', acik: 'Her pazartesi.' },
  { id: 'olcu', kod: 5, ad: 'Ölçü günü', acik: 'Son ölçünden iki hafta sonra.' },
  { id: 'su', kod: 6, ad: 'Su', acik: 'Gün içinde aralıklarla. Hedefe ulaşınca susar.' },
];

export function ayarlar(s = store.get()) {
  const h = s.hatirlatma || {};
  const o = {};
  for (const [k, v] of Object.entries(HATIRLATMA_VARSAYILAN)) o[k] = { ...v, ...(h[k] || {}) };
  return o;
}

function saatli(a, saat) {
  const [h, m] = saat.split(':').map(Number);
  const d = tarihten(a);
  d.setHours(h, m, 0, 0);
  return d;
}

// Saf planlama: { id, baslik, metin, zaman: Date, rota }[]
export function bildirimPlani(simdi = new Date(), gunSayisi = 7, s = store.get()) {
  const ay = ayarlar(s);
  const bugun = anahtar(simdi);
  const plan = [];
  const ekle = (kod, gunNo, slot, a, saat, baslik, metin, rota) => {
    const zaman = saatli(a, saat);
    if (zaman <= simdi) return;
    plan.push({ id: kod * 100 + gunNo * 10 + slot, baslik, metin, zaman, rota });
  };
  // Ölçü günü: son ölçüden (yoksa programın başından) 14 gün sonra; gecikmişse en yakın gün.
  const sonOlcu = Object.values(sonOlcumler().tarih).sort().pop() || s.program?.baslangic || s.profil.baslangicTarih || bugun;
  let olcuGunu = gunEkle(sonOlcu, 14);
  if (olcuGunu < bugun) olcuGunu = bugun;

  for (let i = 0; i < gunSayisi; i++) {
    const a = gunEkle(bugun, i);
    const g = gunOku(a);
    const tartildi = s.tarti.some((x) => x.t === a);
    // Ramazan günlerinde saatler iftar/sahura kayar; bakımda tartı haftada bir (pazartesi).
    const rz = ramazanMi(a) ? ramazanSaatleri() : null;
    const bakim = modDurumu(s.profil, a).mod === 'bakim';
    const tartiGunu = !bakim || tarihten(a).getDay() === 1;
    if (ay.tarti.acik && !tartildi && tartiGunu) ekle(1, i, 0, a, rz ? rz.tarti : ay.tarti.saat, 'Tartı zamanı', rz ? 'İftardan önce, her gün aynı saatte tartıl.' : bakim ? 'Haftalık bakım tartısı: tuvaletten sonra, kahvaltıdan önce.' : 'Tuvaletten sonra, kahvaltıdan önce tartıl. Bir dakika sürer.', 'bugun?tarti=1');
    if (!rz && ay.ogle.acik && !(g?.ogun?.ogle?.length)) ekle(2, i, 0, a, ay.ogle.saat, 'Öğle yemeğini yazdın mı?', 'Yemekten hemen sonra yazmak en kolayı.', 'ogunler?ekle=1');
    if (ay.aksam.acik && !g?.tamam) ekle(3, i, 0, a, rz ? rz.gunuTamamla : ay.aksam.saat, 'Günü tamamla', rz ? 'İftarı ve gece yediklerini yaz, “Günü tamamla”ya dokun. Sahuru yarın sabaha yazarsın.' : 'Akşam yemeğini yaz ve “Günü tamamla”ya dokun.', 'ogunler');
    if (ay.haftalik.acik && tarihten(a).getDay() === 1) ekle(4, i, 0, a, rz ? rz.haftalik : ay.haftalik.saat, 'Haftalık değerlendirme', 'Geçen haftana bir bak: ne iyi gitti, neyi değiştireceksin?', 'bugun?ozet=1');
    if (ay.olcu.acik && a === olcuGunu) ekle(5, i, 0, a, rz ? rz.olcu : ay.olcu.saat, 'Ölçü günü', 'Mezurayı al: boyun, bel, karın, kalça. Beş dakika.', 'vucut?olcu=1');
    // Eğer–o zaman planları: saati olanlar o gün o saatte hatırlatılır (en fazla 10)
    (s.egerPlanlari || []).filter((p) => p.saat && !p.neden && (!p.gunler.length || p.gunler.includes(tarihten(a).getDay()))).slice(0, 10)
      .forEach((p, j) => ekle(7, i, j, a, p.saat, 'Planını hatırla', `Eğer ${p.eger}, o zaman ${p.o}`, 'bugun'));
    if (ay.su.acik && rz) {
      if (!(i === 0 && (g?.su || 0) >= suHedefi(s.profil, g))) rz.su.forEach((h, slot) => ekle(6, i, slot, a, h, 'Bir bardak su', 'İftardan sahura suyu bardak bardak yay; Denge’ye eklemeyi unutma.', 'bugun'));
    } else if (ay.su.acik) {
      const hedefTamam = i === 0 && (g?.su || 0) >= suHedefi(s.profil, g);
      if (!hedefTamam) {
        const [bh] = ay.su.bas.split(':').map(Number);
        const [eh] = ay.su.bit.split(':').map(Number);
        let slot = 0;
        for (let h = bh; h <= eh && slot < 9; h += Math.max(1, ay.su.aralik)) {
          ekle(6, i, slot++, a, `${String(h).padStart(2, '0')}:00`, 'Bir bardak su', 'Şimdi bir bardak iç; Denge’ye eklemeyi unutma.', 'bugun');
        }
      }
    }
  }
  return plan;
}

// ---------- APK tarafı ----------
const LN = () => eklenti('LocalNotifications');
let zamanlayici = null;

export async function izinDurumu() {
  const ln = LN();
  if (!ln) return { destek: false };
  const p = await ln.checkPermissions().catch(() => ({ display: 'prompt' }));
  const kesin = await ln.checkExactNotificationSetting?.().catch(() => null);
  return { destek: true, izin: p.display, kesin: kesin?.exact_alarm || null };
}

export async function izinIste() {
  const ln = LN();
  if (!ln) return false;
  const p = await ln.requestPermissions().catch(() => ({ display: 'denied' }));
  return p.display === 'granted';
}

export async function kesinAlarmAyari() {
  await LN()?.changeExactNotificationSetting?.().catch(() => {});
}

export async function planla() {
  const ln = LN();
  if (!ln || !store.get().profil.kurulum) return;
  const izin = await ln.checkPermissions().catch(() => ({ display: 'denied' }));
  if (izin.display !== 'granted') return;
  const bekleyen = await ln.getPending().catch(() => ({ notifications: [] }));
  const bizim = bekleyen.notifications.filter((n) => n.id >= 100 && n.id < 1000).map((n) => ({ id: n.id }));
  if (bizim.length) await ln.cancel({ notifications: bizim }).catch(() => {});
  const plan = bildirimPlani();
  if (!plan.length) return;
  await ln.schedule({
    notifications: plan.map((b) => ({
      id: b.id, title: b.baslik, body: b.metin, schedule: { at: b.zaman, allowWhileIdle: true },
      smallIcon: 'ic_stat_denge', iconColor: '#F2C230', extra: { rota: b.rota },
    })),
  }).catch((e) => console.warn('Bildirim planlanamadı', e));
}

// Uygulama açılışında bir kez çağrılır.
export function bildirimleriBaslat() {
  const ln = LN();
  if (!ln) return;
  ln.addListener('localNotificationActionPerformed', (e) => {
    const rota = e?.notification?.extra?.rota;
    if (rota) location.hash = '#/' + rota;
  });
  const sonra = () => { clearTimeout(zamanlayici); zamanlayici = setTimeout(planla, 3000); };
  store.dinle(sonra);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sonra(); });
  sonra();
}

export const bildirimDestegi = () => yerel() && !!LN();
