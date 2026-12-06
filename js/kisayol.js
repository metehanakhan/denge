// Android simge kısayolları (Z1b): uygulama simgesine uzun basınca "Tartı gir", "Su ekle", "Yemek ekle", "Mağazadayım".
// @capawesome/capacitor-app-shortcuts ile dinamik kısayollar; yalnız APK'da, eklenti yoksa sessizce hiçbir şey yapmaz.
// Tıklama rota parametresine çevrilir (#/bugun?tarti=1 gibi); ilgili ekran parametreyi bir kez okuyup pencereyi açar
// (ortak.parametre). Su, Bugün'de "250 ml su eklendi" bildirimi ve "Geri al" ile eklenir.
// Olay yolu tek: eklentinin "click" olayı. Uygulama kapalıyken de Capacitor 8 BridgeActivity.load() başlangıç intent'ini
// onNewIntent ile eklentiye iletir, eklenti olayı JS dinleyici eklenene dek saklar.
// Güvence (çapraz inceleme): aynı kısayol 3 sn içinde (su 10 sn) yeniden gelirse yok sayılır; açık bir alt sayfa ya da
// pencere varsa kısayol onu kapatmaz, yok sayılır (kaydedilmemiş girdi kaybolmasın; başka uygulama tetikleyebilir).
// Simgeler js/simgeler.js glif setinden res/drawable-anydpi-v26/ks_*.xml olarak üretilir (android_hazirla.py).
import { eklenti } from './surum.js';

export const KISAYOLLAR = [
  { id: 'tarti', title: 'Tartı gir', androidIcon: 'ks_tarti', simge: 'kilo', rota: '#/bugun?tarti=1' },
  { id: 'su', title: 'Su ekle', androidIcon: 'ks_su', simge: 'su', rota: '#/bugun?su=1' },
  { id: 'yemek', title: 'Yemek ekle', androidIcon: 'ks_yemek', simge: 'ogun', rota: '#/ogunler?ekle=1' },
  { id: 'magaza', title: 'Mağazadayım', androidIcon: 'ks_magaza', simge: 'canta', rota: '#/vucut?magaza=1' },
];
// Aynı kısayolun yeniden işlenmesi için en az bekleme (ms)
export const TEKRAR_SURESI = { su: 10000, varsayilan: 3000 };
export const ACIK_PENCERE_NOTU = 'Önce açık pencereyi kapat';

export const kisayolRotasi = (id) => KISAYOLLAR.find((k) => k.id === id)?.rota || null;

// Kısayolun ekranına git (denetimsiz); bilinmeyen kimlik yok sayılır
export function kisayolAc(id, konum = globalThis.location) {
  const rota = kisayolRotasi(id);
  if (!rota || !konum) return false;
  konum.hash = rota;
  return true;
}

// Tekilleştiren ve açık pencereyi koruyan işleyici. Döner: 'gitti' | 'tekrar' | 'acikPencere' | 'bilinmiyor'
export function kisayolIsleyici({ konum = globalThis.location, simdi = () => Date.now(), acikKatman = () => false, bildir = () => {} } = {}) {
  let son = null;
  return (id) => {
    if (!kisayolRotasi(id)) return 'bilinmiyor';
    const t = simdi();
    if (son && son.id === id && t - son.t < (TEKRAR_SURESI[id] ?? TEKRAR_SURESI.varsayilan)) return 'tekrar';
    son = { id, t };
    if (acikKatman()) { bildir(ACIK_PENCERE_NOTU); return 'acikPencere'; }
    kisayolAc(id, konum);
    return 'gitti';
  };
}

// Kısayolları Android'e (yeniden) bildir. Simge değişince de çağrılır (daha.js, kısa gecikmeyle).
export async function kisayollariKur({ eklentiAl = eklenti } = {}) {
  const ks = eklentiAl('AppShortcuts');
  if (!ks) return false;
  try {
    await ks.set({ shortcuts: KISAYOLLAR.map(({ id, title, androidIcon }) => ({ id, title, androidIcon })) });
    return true;
  } catch {
    return false;
  }
}

const dinlenen = new WeakSet();
// Bu açılışta bir kısayol geldi mi (1.15.0 §2.8): "Neler yeni" soğuk başlatmada kısayolla açıldıysa ertelenir
// (açılırsa kısayol "açık pencere" diye yok sayılırdı). js/surumNotlari.js nelerYeniKontrol okur.
let kisayolGeldiMi = false;
export const kisayolGeldi = () => kisayolGeldiMi;
// Açılışta bir kez (js/app.js, yalnız APK)
export async function kisayolBaslat({ eklentiAl = eklenti, konum = globalThis.location, simdi, acikKatman, bildir } = {}) {
  const ks = eklentiAl('AppShortcuts');
  if (!ks) return false;
  await kisayollariKur({ eklentiAl });
  if (dinlenen.has(ks)) return true;
  if (!acikKatman || !bildir) {
    const ui = await import('./ui.js');
    acikKatman ??= ui.acikKatmanVar;
    bildir ??= ui.bildir;
  }
  const isle = kisayolIsleyici({ konum, simdi, acikKatman, bildir });
  dinlenen.add(ks);
  try { await ks.addListener('click', (e) => { kisayolGeldiMi = true; isle(e?.shortcutId); }); } catch { dinlenen.delete(ks); }
  return true;
}
