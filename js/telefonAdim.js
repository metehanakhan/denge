// Telefonun kendi adım sayacı (22 Aralık; yalnız APK, native/android/adim/TelefonAdimPlugin.java). Saati olmayanlar için.
// Android 14 ve üstünde adımı önce Health Connect sayar (kendi sayacı var, tek izin yeter); bu modül eski Android'de ya da
// Health Connect'ten adım gelmeyince devreye girer. Kurallar: elle girilen ve Health Connect'ten gelen gün değişmez,
// ikisi hiçbir zaman toplanmaz (çift sayım olmaz). Kayıt telefonda kalır; sayım açıldığı andan başlar.
import { store, anahtar, gun } from './store.js';
import { eklenti } from './surum.js';
import { sureli, hcBaslat, hcBaglan, hcDestek, HC_OKU, HC_YAZ, turAcik } from './saglikbag.js';

const T = () => eklenti('TelefonAdim');
export const telDestek = () => !!T();

/** Saf: saatler [{ bas (ms), adim }] → gunler[t].adim (kaynak 'tel') ve saatlik dağılım. Döner: değişen gün sayısı */
export function telBirlestir(s, saatler) {
  const gunluk = {};
  for (const x of saatler || []) {
    const d = new Date(x?.bas), n = Math.round(x?.adim);
    if (!(n > 0) || !Number.isFinite(d.getTime())) continue;
    const o = (gunluk[anahtar(d)] ??= { top: 0, saat: Array(24).fill(0) });
    o.top += n; o.saat[d.getHours()] += n;
  }
  let degisen = 0;
  for (const [t, o] of Object.entries(gunluk)) {
    const g = (s.gunler[t] ??= gun(t));
    if (g.adim && g.adimKaynak !== 'tel') continue; // elle ya da Health Connect
    if (g.adim !== o.top) degisen++;
    g.adim = o.top; g.adimKaynak = 'tel'; g.adimSaatlik = o.saat;
  }
  return degisen;
}

// Oturumda bir kez abonelik yenilenir (yeni telefona yedekten dönüş, Play Hizmetleri verisi silinmesi). İzin yoksa pencere açılmaz.
let yenilendi = false;
async function aboneYenile(h) {
  if (yenilendi) return;
  yenilendi = true;
  try { const d = await sureli(h.durum(), 5000, 'telefon adımı'); if (d?.destek && d.izin === 'granted') await sureli(h.baslat(), 10000, 'telefon adımı'); } catch { /* okuma yine denenir */ }
}
export async function telSenkron() {
  const h = T();
  if (!h || !store.get().telAdim?.acik) return 0;
  await aboneYenile(h);
  let saatler;
  try { ({ saatler } = await sureli(h.oku({ gun: 10 }), 15000, 'telefon adımı')); } catch (e) {
    const izin = e?.code === 'red' || /izin/i.test(e?.message || '');
    store.guncelle((s) => { if (s.telAdim?.acik) s.telAdim.hata = izin ? 'izin' : 'okunamadi'; });
    return 0;
  }
  let n = 0;
  store.guncelle((s) => {
    if (!s.telAdim?.acik) return;
    n = telBirlestir(s, saatler);
    s.telAdim.son = new Date().toISOString();
    delete s.telAdim.hata;
  });
  return n;
}

/** İzni ister ve sayımı başlatır: { ok, neden? } neden: apk | destek | red | hata */
export async function telBaslat() {
  const h = T();
  if (!h) return { ok: false, neden: 'apk' };
  let r;
  try { r = await h.baslat(); } catch { r = { ok: false, neden: 'hata' }; }
  if (!r?.ok) return { ok: false, neden: r?.neden || 'hata' };
  yenilendi = true;
  store.guncelle((s) => { s.telAdim = { acik: true, tarih: new Date().toISOString() }; });
  await telSenkron();
  hcBaslat();
  return { ok: true };
}
/** "Adımını telefonun saysın": Android 14 ve üstünde Health Connect'in kendi sayacı, eskide ya da o olmazsa bu modül.
 *  Seçili saat ve açık veriler silinmez: saatten adım gelen gün onunki geçer (js/saglikbag.js hcBirlestir), toplanmaz.
 *  Döner: { ok, yol: 'hc' | 'tel', neden?, kez?, oku? } */
export async function telefonSaysin({ sayac = false } = {}) {
  if (!hcDestek() && !telDestek()) return { ok: false, neden: 'apk', yol: 'tel' };
  const oldu = () => store.guncelle((s) => {
    const saatten = ['uyku', 'nabiz'].some((k) => s.saglikVeri?.[k]?.some((x) => x.kaynak === 'hc' && x.t >= anahtar(new Date(Date.now() - 3 * 864e5)))) || s.hcGunluk?.kalp?.length;
    s.saatKur = { ...(s.saatKur || {}), telBas: new Date().toISOString(), ...(saatten ? {} : { yol: 'telefon' }) };
    if (!s.profil.saat) s.profil.saat = 'yok';
  });
  if (!sayac && hcDestek() && await telSdk() >= 34) {
    const s0 = store.get(), acik = (y, l) => (s0.hc?.bagli ? l.filter((x) => turAcik(s0, y, x.id)).map((x) => x.id) : []), oku = [...new Set([...acik('oku', HC_OKU), 'adim'])];
    const r = await hcBaglan({ turler: { oku, yaz: acik('yaz', HC_YAZ) } });
    if (r.ok) oldu();
    if (r.ok || r.neden === 'red' || !telDestek()) return { ...r, yol: 'hc', oku };
  }
  const r = await telBaslat();
  if (r.ok) oldu();
  return { ...r, yol: 'tel' };
}
export function telKapat() {
  T()?.durdur?.().catch(() => {});
  store.guncelle((s) => { s.telAdim = { ...(s.telAdim || {}), acik: false }; if (s.saatKur) delete s.saatKur.telBas; });
}
/** Android sürümü (bilinmiyorsa 0) */
export async function telSdk() { return (await T()?.durum?.().catch(() => null))?.sdk || (await eklenti('AyarAc')?.bilgi?.().catch(() => null))?.sdk || 0; }
