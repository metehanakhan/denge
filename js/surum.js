// Sürüm, depo ve platform bilgisi tek yerde.
// SURUM, sw.js'deki önbellek sürümüyle aynı tutulur (APK'nın versionName'i sw.js'den okunur).
export const SURUM = '1.14.0';

// GitHub deposu "kullanici/depo". GitHub Actions derlerken bunu çalıştığı deponun adıyla değiştirir;
// yerelde kendi deponu yazabilirsin. Güncelleme denetimi bu depo üzerinden yapılır.
export const DEPO = 'metehanakhan/denge';
export const depoAyarli = () => !DEPO.startsWith('KULLANICI_ADI');

// Capacitor ile paketlenmiş Android uygulaması mı?
export const yerel = () => !!window.Capacitor?.isNativePlatform?.();
export const eklenti = (ad) => (yerel() ? window.Capacitor?.Plugins?.[ad] || null : null);

export function platform() {
  if (yerel()) return { id: 'apk', ad: 'APK (Android uygulaması)' };
  const kurulu = window.matchMedia?.('(display-mode: standalone)').matches;
  return kurulu ? { id: 'web', ad: 'Web (ana ekrana eklenmiş)' } : { id: 'web', ad: 'Web (tarayıcıda)' };
}

// "1.10.0" > "1.9.3" karşılaştırması
export function surumKarsilastir(a, b) {
  const x = String(a).replace(/^v/, '').split('.').map(Number);
  const y = String(b).replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return Math.sign(d);
  }
  return 0;
}

// GitHub Releases'teki son sürüm ve APK bağlantısı.
export async function sonSurum() {
  if (!depoAyarli()) throw new Error('depo');
  const r = await fetch(`https://api.github.com/repos/${DEPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('ag');
  const j = await r.json();
  const apk = (j.assets || []).find((a) => a.name.endsWith('.apk'));
  return { surum: j.tag_name.replace(/^v/, ''), not: j.body || '', apk: apk?.browser_download_url || null, sayfa: j.html_url };
}
