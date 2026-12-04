// Android simge kısayolları (Z1b): uygulama simgesine uzun basınca "Tartı gir", "Su ekle", "Yemek ekle", "Mağazadayım".
// @capawesome/capacitor-app-shortcuts ile dinamik kısayollar; yalnız APK'da, eklenti yoksa sessizce hiçbir şey yapmaz.
// Tıklama rota parametresine çevrilir (#/bugun?tarti=1 gibi); ilgili ekran parametreyi bir kez okuyup pencereyi açar
// (ortak.parametre). Web'deki manifest.webmanifest kısayolları da aynı rotaları kullanır.
//  - Uygulama açıkken: eklentinin "click" olayı.
//  - Uygulama kapalıyken (soğuk başlatma): eklenti olayı yaymaz; MainActivity kimliği saklar, AyarAc.kisayol() verir
//    (tools/android_hazirla.py).
// Simgeler js/simgeler.js glif setinden res/drawable-anydpi-v26/ks_*.xml olarak üretilir (android_hazirla.py).
import { eklenti } from './surum.js';

export const KISAYOLLAR = [
  { id: 'tarti', title: 'Tartı gir', androidIcon: 'ks_tarti', simge: 'kilo', rota: '#/bugun?tarti=1' },
  { id: 'su', title: 'Su ekle', androidIcon: 'ks_su', simge: 'su', rota: '#/bugun?su=1' },
  { id: 'yemek', title: 'Yemek ekle', androidIcon: 'ks_yemek', simge: 'ogun', rota: '#/ogunler?ekle=1' },
  { id: 'magaza', title: 'Mağazadayım', androidIcon: 'ks_magaza', simge: 'canta', rota: '#/vucut?magaza=1' },
];

export const kisayolRotasi = (id) => KISAYOLLAR.find((k) => k.id === id)?.rota || null;

// Kısayolun ekranına git; bilinmeyen kimlik yok sayılır
export function kisayolAc(id, konum = globalThis.location) {
  const rota = kisayolRotasi(id);
  if (!rota || !konum) return false;
  konum.hash = rota;
  return true;
}

// Kısayolları Android'e (yeniden) bildir. Simge değişince de çağrılır: alias kapanınca başlatıcı kısayolları kaldırabilir.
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
// Açılışta bir kez (js/app.js, yalnız APK)
export async function kisayolBaslat({ eklentiAl = eklenti, konum = globalThis.location } = {}) {
  const ks = eklentiAl('AppShortcuts');
  if (!ks) return false;
  await kisayollariKur({ eklentiAl });
  if (!dinlenen.has(ks)) {
    dinlenen.add(ks);
    try { await ks.addListener('click', (e) => kisayolAc(e?.shortcutId, konum)); } catch { dinlenen.delete(ks); }
  }
  const r = await Promise.resolve(eklentiAl('AyarAc')?.kisayol?.()).catch(() => null);
  if (r?.id) kisayolAc(r.id, konum);
  return true;
}
