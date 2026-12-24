// Y1 (docs/bilim/GEMINI_DEGERLENDIRME.md): APK'da otomatik dosya yedeği. Haftalık kontrol gününde ya da son
// otomatik yedekten 7 gün geçtiyse bütün veri Belgeler/Kiloa/kiloa-yedek-YYYY-AA-GG.json dosyasına yazılır; son 4
// dosya tutulur. Ad değişikliği (ISIM.md): eski Belgeler/Denge klasörüne dokunulmaz, dosyaları silinmez; listelemede
// iki klasör de görünür, son 4 kuralı yalnız yeni klasörde işler. Eklenti: @capacitor/filesystem (yalnız APK). Web'de sessizce atlanır; yerine 14 günde bir
// "yedeğini indir" hatırlatması Bugün'de görünür. Fotoğraflar dahil değil (dosya küçük kalsın; elle yedekte seçilir).
import { store, anahtar, gunFarki } from './store.js';

export const KLASOR = 'Kiloa';
export const ESKI_KLASOR = 'Denge';
export const TUT = 4;
export const DOSYA = /^(?:kiloa|denge)-yedek-(\d{4}-\d\d-\d\d)\.json$/;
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
  // Android 10 ve altında Belgeler'e yazmak depolama izni ister ve eklenti pencereyi kendisi açar. Kendiliğinden yedekte pencere
  // açılmaz (eskiden her açılışta nedensiz çıkıyordu); izin, kişi "Yedekle"ye ya da İzinler'de "Aç"a dokununca istenir.
  if (!zorla && fs.checkPermissions && (await fs.checkPermissions().catch(() => null))?.publicStorage !== 'granted') {
    if (s.otoYedekHata !== 'izin') store.sessiz((x) => { x.otoYedekHata = 'izin'; });
    return 'izin';
  }
  const yaz = () => fs.writeFile({ path: `${KLASOR}/kiloa-yedek-${bugun}.json`, data: store.disaAktar(), directory: BELGELER, encoding: 'utf8', recursive: true });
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

// İki klasördeki yedekler, en yeni önce: [{ klasor, ad, tarih }] (yeni Kiloa ve eski Denge)
export async function yedekDosyalari(fs = eklentiBul()) {
  if (!fs) return [];
  const sonuc = [];
  for (const klasor of [KLASOR, ESKI_KLASOR]) {
    let liste = [];
    try { liste = (await fs.readdir({ path: klasor, directory: BELGELER })).files || []; } catch { continue; }
    for (const f of liste) {
      const ad = typeof f === 'string' ? f : f.name;
      const m = DOSYA.exec(ad);
      if (m) sonuc.push({ klasor, ad, tarih: m[1] });
    }
  }
  return sonuc.sort((a, b) => (a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : a.klasor === KLASOR ? -1 : 1));
}
