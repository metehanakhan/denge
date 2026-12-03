// Y1 (docs/bilim/GEMINI_DEGERLENDIRME.md): APK'da otomatik dosya yedeği. Haftalık kontrol gününde ya da son
// otomatik yedekten 7 gün geçtiyse bütün veri Belgeler/Denge/denge-yedek-YYYY-AA-GG.json dosyasına yazılır; son 4
// dosya tutulur. Eklenti: @capacitor/filesystem (yalnız APK). Web'de sessizce atlanır; yerine 14 günde bir
// "yedeğini indir" hatırlatması Bugün'de görünür. Fotoğraflar dahil değil (dosya küçük kalsın; elle yedekte seçilir).
import { store, anahtar, gunFarki } from './store.js';

export const KLASOR = 'Denge';
export const TUT = 4;
export const DOSYA = /^denge-yedek-(\d{4}-\d\d-\d\d)\.json$/;
const BELGELER = 'DOCUMENTS';

// Filesystem eklentisi (yalnız Android APK'da). Testler sahte eklenti verebilir.
export function eklentiBul(w = globalThis.window) {
  const c = w?.Capacitor;
  if (!c?.isNativePlatform?.()) return null;
  return c.Plugins?.Filesystem || null;
}

// Bugün yedek zamanı mı? Haftalık kontrol günü (profil.kontrolGunu, varsayılan Pazartesi) ya da 7 gün geçti.
export function yedekZamaniMi(s = store.get(), bugun = anahtar()) {
  if (!s.profil?.kurulum && !s.tarti?.length) return false; // henüz veri yok
  const son = s.sonOtoYedek;
  if (!son) return true;
  if (son === bugun) return false;
  const [y, m, g] = bugun.split('-').map(Number);
  const kontrolGunu = new Date(y, m - 1, g).getDay() === (s.profil.kontrolGunu ?? 1);
  return kontrolGunu || gunFarki(son, bugun) >= 7;
}

// Yedeği yaz ve eskileri temizle. Döner: 'web' | 'gerek-yok' | 'tamam' | 'hata'
export async function otoYedek({ zorla = false, fs = eklentiBul(), bugun = anahtar() } = {}) {
  if (!fs) return 'web';
  const s = store.get();
  if (!zorla && !yedekZamaniMi(s, bugun)) return 'gerek-yok';
  const yaz = () => fs.writeFile({ path: `${KLASOR}/denge-yedek-${bugun}.json`, data: store.disaAktar(), directory: BELGELER, encoding: 'utf8', recursive: true });
  try {
    try { await yaz(); } catch (e) {
      // Eski Android'de (10 ve altı) depolama izni gerekebilir: bir kez iste, yeniden dene
      const izin = await fs.requestPermissions?.().catch(() => null);
      if (izin?.publicStorage && izin.publicStorage !== 'granted') throw e;
      await yaz();
    }
    await eskileriSil(fs);
    store.guncelle((x) => { x.sonOtoYedek = bugun; x.sonOtoYedekZaman = Date.now(); x.otoYedekHata = null; });
    return 'tamam';
  } catch (e) {
    store.guncelle((x) => { x.otoYedekHata = String(e?.message || e).slice(0, 120); });
    return 'hata';
  }
}

async function eskileriSil(fs) {
  let liste = [];
  try { liste = (await fs.readdir({ path: KLASOR, directory: BELGELER })).files || []; } catch { return; }
  const adlar = liste.map((f) => (typeof f === 'string' ? f : f.name)).filter((a) => DOSYA.test(a)).sort().reverse();
  for (const ad of adlar.slice(TUT)) {
    try { await fs.deleteFile({ path: `${KLASOR}/${ad}`, directory: BELGELER }); } catch { /* başka kurulumun dosyası olabilir */ }
  }
}
