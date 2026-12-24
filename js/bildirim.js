// Hatırlatıcılar: APK'da @capacitor/local-notifications ile; web'de Kiloa açıkken (js/webBildirim.js).
// Akıllı susturma: o gün tartı/öğün zaten girildiyse o günün bildirimi kurulmaz. Önümüzdeki 7 gün
// her açılışta ve veri değişince yeniden planlanır.
import { store, anahtar, gunEkle, gunFarki, tarihten, gunOku, ramazanMi } from './store.js';
import { modDurumu, ramazanSaatleri } from './mod.js';
import { suHedefi, sonrakiOlcuGunu, tamamlanmis, kayitGunu } from './calc.js';
import { gununGorevleri } from './program.js';
import { eklenti, yerel, iphoneWeb } from './surum.js';
import { pushOlur } from './webPush.js';
import { planHatirlatmalari } from './plan.js'; // 119/plan: Planım adımları (kod 9: kimlik 900–969)

export const HATIRLATMA_VARSAYILAN = {
  tarti: { acik: true, saat: '08:00' },
  ogle: { acik: true, saat: '12:30' },
  aksam: { acik: true, saat: '20:30' },
  haftalik: { acik: true, saat: '09:00' },
  olcu: { acik: true, saat: '10:00' },
  su: { acik: false, bas: '10:00', bit: '20:00', aralik: 2 },
};

// Y-15: ayar ekranında satır başına ad, saat ve anahtar; açıklama tek satır, en çok 40 karakter (tests/hatirlatma.test.mjs)
export const HATIRLATMALAR = [
  { id: 'tarti', kod: 1, ad: 'Sabah tartısı', acik: 'Tuvaletten sonra, kahvaltıdan önce' },
  { id: 'ogle', kod: 2, ad: 'Öğle kaydı', acik: 'Öğleyi yazdıysan gelmez' },
  { id: 'aksam', kod: 3, ad: 'Akşam kaydı', acik: 'Gün tamamlandıysa gelmez' },
  { id: 'haftalik', kod: 4, ad: 'Haftanın özeti', acik: 'Haftada bir, özet gününde' },
  { id: 'olcu', kod: 5, ad: 'Ölçü günü', acik: 'Yalnız ölçü günlerinde' },
  { id: 'su', kod: 6, ad: 'Su', acik: 'Hedefe ulaşınca susar' },
];

export function ayarlar(s = store.get()) {
  const h = s.hatirlatma || {};
  const o = {};
  for (const [k, v] of Object.entries(HATIRLATMA_VARSAYILAN)) o[k] = { ...v, ...(h[k] || {}) };
  return o;
}

// ---------- Akıllı hatırlatma (ANA_PLAN §5 madde 2; 1.20.2) ----------
// Öğle ve akşam saati, son 14 günde o öğünün ilk yazıldığı saatlerin ortancası + 30 dakikadır; makul aralığa kırpılır.
// Kaynak: öğün kalemindeki `saat` (store.js saatEk; yalnız o gün eklenen kalemde ve yalnız SAAT, dakika yok). Saat 12
// "12.00–12.59 arası" demek olduğundan aralığın ortası (12.30) alınır. Tartı kaydında saat yok (s.tarti: { t, kg }): öğrenilmez.
// Ramazan günleri sayılmaz (iftar saati olağan akşama karışmasın). Varsayılan kapalı: s.hatirlatmaAkilli === true ise işler.
export const OGRENME = { gun: 14, enAz: 5, ek: 30, aralik: { ogle: ['11:00', '15:30'], aksam: ['18:00', '22:30'] } };
const dakika = (x) => { const [h, m] = x.split(':').map(Number); return h * 60 + m; };
const saatMetni = (dk) => `${String(Math.floor(dk / 60)).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`;

export function ortanca(l) {
  const x = [...l].sort((a, b) => a - b), o = x.length >> 1;
  return x.length ? (x.length % 2 ? x[o] : (x[o - 1] + x[o]) / 2) : null;
}

// Döner: { ogle: { gun, saat }, aksam: { gun, saat } }; saat, yeterli gün yoksa null. Bugün sayılmaz (gün içinde saat oynamasın).
export function ogrenilenSaatler(s = store.get(), bugun = anahtar()) {
  const o = {};
  for (const [id, [en, boy]] of Object.entries(OGRENME.aralik)) {
    const l = [];
    for (let i = 1; i <= OGRENME.gun; i++) {
      const a = gunEkle(bugun, -i);
      if (ramazanMi(a)) continue;
      const saatler = (s.gunler?.[a]?.ogun?.[id] || []).map((x) => x.saat).filter((h) => Number.isInteger(h) && h >= 0 && h < 24);
      if (saatler.length) l.push(Math.min(...saatler) * 60 + 30);
    }
    const dk = l.length >= OGRENME.enAz ? Math.round((ortanca(l) + OGRENME.ek) / 5) * 5 : null;
    o[id] = { gun: l.length, saat: dk == null ? null : saatMetni(Math.min(dakika(boy), Math.max(dakika(en), dk))) };
  }
  return o;
}

// Saati kullanıcı mı seçti? Hatırlatmalar ekranı işaretler (elle); eski kayıtta varsayılandan farklı saat de onundur.
export const elleMi = (id, x) => x?.elle === true || (!!x?.saat && x.saat !== HATIRLATMA_VARSAYILAN[id].saat);

// Bildirimin gerçekten kurulacağı ayarlar: akıllı saat açıksa öğrenilen saat, kullanıcının seçtiği saat hep önce gelir.
export function etkinAyarlar(s = store.get(), bugun = anahtar()) {
  const ay = ayarlar(s);
  if (s.hatirlatmaAkilli !== true) return ay;
  for (const [id, x] of Object.entries(ogrenilenSaatler(s, bugun))) if (x.saat && !elleMi(id, ay[id])) ay[id] = { ...ay[id], saat: x.saat, ogrenildi: true };
  return ay;
}

// Ekranda gösterilen saat değiştirildiyse kullanıcının seçimidir (elle); değişmediyse kayıt aynı kalır (öğrenilen saat yazılmaz).
export const saatKaydi = (kayit, gosterilen, girilen) => (girilen === gosterilen ? { ...kayit } : { ...kayit, saat: girilen, elle: true });
// "Kayıtlarımdan öğren": kullanıcının seçimi kalkar, yedek saat varsayılana döner
export const ogrenmeyeDon = (id, kayit) => { const { elle, ...x } = kayit; return { ...x, saat: HATIRLATMA_VARSAYILAN[id].saat }; };

function saatli(a, saat) {
  const [h, m] = saat.split(':').map(Number);
  const d = tarihten(a);
  d.setHours(h, m, 0, 0);
  return d;
}

// Saf planlama: { id, baslik, metin, zaman: Date, rota }[]
export function bildirimPlani(simdi = new Date(), gunSayisi = 7, s = store.get()) {
  const bugun = anahtar(simdi);
  const ay = etkinAyarlar(s, bugun);
  const plan = [];
  const ekle = (kod, gunNo, slot, a, saat, baslik, metin, rota) => {
    const zaman = saatli(a, saat);
    if (zaman <= simdi) return;
    plan.push({ id: kod * 100 + gunNo * 10 + slot, baslik, metin, zaman, rota });
  };
  // Ölçü günü (Sıra 9 / P1-2): rutin görev ve Ölçüm ekranıyla aynı gün (calc.js sonrakiOlcuGunu, tek kaynak)
  const olcuGunu = sonrakiOlcuGunu(bugun, s);
  // Sıra 9 / P1-12: haftalık değerlendirme o günün görevlerinde "Haftanın özetine bak" varsa (program sürerken 7., 14., 21.,
  // 28. gün; sonra rutinin pazartesisi, bakımda pazartesi). Program kapalıysa pazartesi.
  const haftalikGun = (a) => { const gg = s.program?.aktif ? gununGorevleri(a) : null; return gg ? gg.gorevler.some((g) => g.kontrol === 'ozet') : tarihten(a).getDay() === 1; };
  // Sıra 9 / P1-12: dönüş hatırlatması. Son kayıt gününden sonra 3. ve 7. gün (hiç kayıt yoksa), akşam saatinde bir kez;
  // o gün olağan akşam bildirimi gelmez. Uygulama açılınca ve veri değişince yeniden planlanır (kayıt girilince kalkar).
  let sonKayit = null;
  for (let i = 0; i < 60 && !sonKayit; i++) { const d = gunEkle(bugun, -i); if (kayitGunu(d, s)) sonKayit = d; }
  const donusGunleri = sonKayit && ay.aksam.acik ? [3, 7].map((n) => ({ n, a: gunEkle(sonKayit, n) })).filter((x) => x.a >= bugun && gunFarki(bugun, x.a) <= gunSayisi) : [];
  for (const d of donusGunleri) ekle(8, d.n, 0, d.a, ay.aksam.saat, 'Kaldığın yerden devam', 'Bugün tek bir öğün yazman yeter; seri yeniden başlar.', 'bugun');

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
    // Sıra 9 / P1-12: üç ana öğün yazıldıysa gün kendiliğinden tamamlanmış sayılır (calc.js tamamlanmis): akşam bildirimi gelmez
    if (ay.aksam.acik && !g?.tamam && !tamamlanmis(a) && !donusGunleri.some((d) => d.a === a)) ekle(3, i, 0, a, rz ? rz.gunuTamamla : ay.aksam.saat, 'Günü tamamla', rz ? 'İftarı ve gece yediklerini yaz, “Günü tamamla”ya dokun. Sahuru yarın sabaha yazarsın.' : 'Akşam yemeğini yaz ve “Günü tamamla”ya dokun.', 'ogunler');
    if (ay.haftalik.acik && haftalikGun(a)) ekle(4, i, 0, a, rz ? rz.haftalik : ay.haftalik.saat, 'Haftalık değerlendirme', 'Geçen haftana bir bak: ne iyi gitti, neyi değiştireceksin?', 'bugun?ozet=1');
    if (ay.olcu.acik && a === olcuGunu) ekle(5, i, 0, a, rz ? rz.olcu : ay.olcu.saat, 'Ölçü günü', 'Mezurayı al: boyun, bel, karın, kalça. Beş dakika.', 'vucut?olcu=1');
    // Eğer–o zaman planları: saati olanlar o gün o saatte hatırlatılır (en fazla 10)
    (s.egerPlanlari || []).filter((p) => p.saat && !p.neden && (!p.gunler.length || p.gunler.includes(tarihten(a).getDay()))).slice(0, 10)
      .forEach((p, j) => ekle(7, i, j, a, p.saat, 'Planını hatırla', `Eğer ${p.eger}, o zaman ${p.o}`, 'bugun'));
    if (ay.su.acik && rz) {
      if (!(i === 0 && (g?.su || 0) >= suHedefi(s.profil, g))) rz.su.forEach((h, slot) => ekle(6, i, slot, a, h, 'Bir bardak su', 'İftardan sahura suyu bardak bardak yay; Kiloa’ya eklemeyi unutma.', 'bugun'));
    } else if (ay.su.acik) {
      const hedefTamam = i === 0 && (g?.su || 0) >= suHedefi(s.profil, g);
      if (!hedefTamam) {
        const [bh] = ay.su.bas.split(':').map(Number);
        const [eh] = ay.su.bit.split(':').map(Number);
        let slot = 0;
        for (let h = bh; h <= eh && slot < 9; h += Math.max(1, ay.su.aralik)) {
          ekle(6, i, slot++, a, `${String(h).padStart(2, '0')}:00`, 'Bir bardak su', 'Şimdi bir bardak iç; Kiloa’ya eklemeyi unutma.', 'bugun');
        }
      }
    }
  }
  // 119/plan: kullanıcının Planım'da hatırlatmasını açtığı rutin adımları (gün başına en çok 10)
  try { plan.push(...planHatirlatmalari(simdi, gunSayisi, s)); } catch {}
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

// İzin isteği tek yerden: js/izin.js (bir kez, nedeniyle; vermeyene yeniden sorulmaz). Verilince plan burada kurulur.
export async function bildirimAcildi() {
  if (LN()) await planla(); else (await import('./webBildirim.js')).webPlanla();
}

export async function kesinAlarmAyari() {
  await LN()?.changeExactNotificationSetting?.().catch(() => {});
}

// Eklenti (8.3) kesin alarm istenip izin yoksa kişiyi sormadan Android'in "Alarmlar ve hatırlatıcılar" sayfasına götürür.
// İzin yoksa bildirim birkaç dakika kayabilen türden planlanır; sayfa yalnız Hatırlatmalar'daki düğmeyle açılır.
const kesinMi = async (ln) => (await ln.checkExactNotificationSetting?.().catch(() => null))?.exact_alarm === 'granted';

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
  const kesin = await kesinMi(ln);
  await ln.schedule({
    notifications: plan.map((b) => ({
      id: b.id, title: b.baslik, body: b.metin, schedule: { at: b.zaman, allowWhileIdle: true }, isExactNotification: kesin,
      smallIcon: 'ic_stat_denge', iconColor: '#FF7A59', extra: { rota: b.rota },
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
// Web'de js/webBildirim.js; kapalıyken de gelmesi js/webPush.js pushOlur. iPhone'da push olamıyorsa Takvim (js/takvimHatirlat.js).
export const webBildirimVar = () => !yerel() && (!iphoneWeb() || pushOlur()) && typeof Notification !== 'undefined' && 'serviceWorker' in navigator;

/** Hatırlatma Mebran'dan açılınca: izin bir kez, nedeniyle istenir. Kapatan ya da daha önce hayır diyen pencere görmez. */
const acikSay = (x) => Object.values(x || {}).filter((v) => v === true || v?.acik).length;
export function hatirlatmaIzni(once, sonra) {
  if (!acikSay(sonra) || acikSay(sonra) < acikSay(once) || !(bildirimDestegi() || webBildirimVar())) return null;
  return import('./izin.js').then((I) => (pushOlur() ? I.izinAl('sunucu') : I.izinAl('bildirim', { neden: 'Hatırlatman saatinde gelsin diye.' }))).then((v) => { if (v) bildirimAcildi(); return v; }).catch(() => false);
}
/** Hatırlatmanın nasıl geldiği, tek cümle (Mebran'ın kartı ve rehberi) */
export const hatirlatmaNotu = () => (yerel() || pushOlur() ? 'Bildirim, ekran kapalıyken de gelir.' : iphoneWeb() ? 'Uygulama kapalıyken gelmesi için Hatırlatmalar’dan takvimine ekle.' : 'Web sürümünde, Kiloa açıkken haber verir.');

// Mebra tarif zamanlayıcısı: süre dolunca ekran kapalıysa haber verir. APK'da yerel bildirim (kimlik 2000–2499; hatırlatıcı
// planı 100–999'u yönetir, bunlara dokunmaz); web'de izin varsa sayfa arka plandayken Notification. Döner: iptal işlevi.
let zamanNo = 0;
export async function zamanlayiciBildirimi(saniye, metin) {
  const ln = LN();
  const baslik = 'Zamanlayıcı', bitis = Date.now() + saniye * 1000;
  if (iphoneWeb()) return () => {}; // sayfa arka planda donar: işe yaramayacak izin istenmez, sayaç ekranda sürer
  // İzin bir kez, nedeniyle istenir; vermeyenin sayacı ekranda çalışır ve bir daha sorulmaz
  if (!(await (await import('./izin.js')).izinAl('bildirim', { baslik: 'Süre dolunca haber vereyim mi?', neden: 'Ekran kapalıyken de duyarsın. Hatırlatmaların da bildirimle gelir.' }))) return () => {};
  if (ln) {
    const id = 2000 + (zamanNo++ % 500);
    try {
      await ln.schedule({ notifications: [{ id, title: baslik, body: metin, schedule: { at: new Date(Math.max(bitis, Date.now() + 1000)), allowWhileIdle: true }, isExactNotification: await kesinMi(ln), smallIcon: 'ic_stat_denge', iconColor: '#FF7A59' }] });
    } catch { return () => {}; }
    return () => { ln.cancel({ notifications: [{ id }] }).catch(() => {}); };
  }
  const z = setTimeout(async () => {
    if (!document.hidden) return;
    try {
      const r = await navigator.serviceWorker?.getRegistration?.();
      if (r?.showNotification) await r.showNotification(baslik, { body: metin, tag: 'mebra-zaman' });
      else new Notification(baslik, { body: metin, tag: 'mebra-zaman' });
    } catch { /* bildirim gösterilemedi: sessiz */ }
  }, Math.max(0, bitis - Date.now()));
  return () => clearTimeout(z);
}
