// Sürüm, depo ve platform bilgisi tek yerde.
// SURUM, sw.js'deki önbellek sürümüyle aynı tutulur (APK'nın versionName'i sw.js'den okunur).
export const SURUM = '1.20.5';

// GitHub deposu "kullanici/depo". GitHub Actions derlerken bunu çalıştığı deponun adıyla değiştirir;
// yerelde kendi deponu yazabilirsin. Güncelleme denetimi bu depo üzerinden yapılır.
export const DEPO = 'metehanakhan/denge';
export const depoAyarli = () => !DEPO.startsWith('KULLANICI_ADI');

// Capacitor ile paketlenmiş Android uygulaması mı?
export const yerel = () => !!window.Capacitor?.isNativePlatform?.();
export const eklenti = (ad) => (yerel() ? window.Capacitor?.Plugins?.[ad] || null : null);

// iPhone'da web sürümü mü? Orada bildirim, Health Connect ve APK yok; ayarlar kendi ekranlarını açar (js/iphone.js)
export const iphoneWeb = () => !yerel() && /iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent || '');
/** Web'de uygulama kapalıyken bildirim gelebilir mi: yanıtı js/webPush.js yüklenince verir (ilk yüklemede yeri yok) */
export const webPushOlur = { sor: () => false };

export function platform() {
  if (yerel()) return { id: 'apk', ad: 'Android uygulaması' };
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

// ---------- Yerel hata günlüğü (1.15.0 §2.8) ----------
// window.onerror ve reddedilen sözler (unhandledrejection) son HATA_SINIR kayıt olarak yalnız bu cihazda tutulur;
// "Sorun bildir" (js/sorunBildir.js) son 20 kaydı kullanıcının kendi göndereceği e-posta taslağına koyar. Uygulama hiçbir
// şey göndermez. İleti kişisel veri içermemesi için yazılırken kırpılır (hataKirp); tırnaksız düz metin (ör. "Mercimek
// çorbası bulunamadı") kırpılamaz, bu yüzden taslak kullanıcıya "göndermeden önce göz at" der. Kayıt en çok HATA_UZUNLUK.
// Yer: localStorage'da ayrı küçük JSON (HATA_ANAHTAR). Yedeğe girmez: yedek yalnız store.disaAktar() verisidir; günlük bu
// cihazın tanı bilgisidir, başka telefona taşınınca anlamsızlaşır. "Tüm verileri sil" günlüğü de siler (store.sifirla).
// İlk yükleme modül sınırı (30) nedeniyle ayrı dosya değil; dinleyici app.js'te en başta kurulur (hataDinle).
export const HATA_ANAHTAR = 'denge.hatalar';
export const HATA_SINIR = 50;
export const HATA_UZUNLUK = 200;

// Kırpma sırası: e-posta "[e-posta]"; şemalı adres yalnız dosya adına (js/html) ya da "[adres]"; data: adresi "[adres]";
// "?" sonrası sorgu her yerde atılır; yüzde kodlu dizi "[kodlu]". Hata yeri (dosya.js:satır:sütun) korunur; aradaki
// metinde çift, köşeli ve ters tırnak içi "…", tek tırnak içi "'…'" (yalnız V8'in "(reading 'kg')" kalıbındaki küçük
// harfle başlayan kısa ASCII özellik adı kalır; 'Deniz' gibi büyük harfli ad kişi adı olabilir), ad=değer çiftinde
// değer "…", boşluksuz uzun dizi "[uzun]", sayı dizileri (kilo, ölçü, tarih) "#".
const HATA_YERI = /[\w.-]+\.(?:m?js|html)(?::\d+){1,2}/g;
const araKirp = (t) => t
  .replace(/(["“«])[^"”»]*(["”»])/g, '$1…$2')
  .replace(/`[^`]*`/g, '`…`')
  .replace(/(reading )?'([^']*)'/g, (m, okuma, ic) => (okuma && /^[a-z_$][\w$]{0,23}$/.test(ic) ? m : `${okuma || ''}'…'`))
  .replace(/([\p{L}\w.-]+)=[^\s&;,)]*/gu, '$1=…')
  .replace(/[^\s"'`“”«»()[\]{},;]{31,}/g, '[uzun]')
  .replace(/\d+(?:[.,:/-]\d+)*/g, '#');
export function hataKirp(metin, sinir = HATA_UZUNLUK) {
  const t = String(metin ?? '').replace(/\s+/g, ' ').trim()
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[e-posta]')
    .replace(/\b[a-z][\w+.-]*:\/\/[^\s)'"]*\/([\w.-]+\.(?:m?js|html))(?=[:\s)'"?#]|$)[^\s)'":]*/gi, '$1') // adres: yalnız dosya adı
    .replace(/\b[a-z][\w+.-]*:\/\/[^\s)'"]+/gi, '[adres]')
    .replace(/\bdata:[^\s)'"]+/gi, '[adres]')
    .replace(/\?[^\s)'"]*?(?=:\d+:\d+|[\s)'"]|$)/g, (m) => (m.length > 1 ? '' : m)) // sorgu (tek "?" kalır)
    .replace(/[^\s"'`“”«»()]*%[0-9A-Fa-f]{2}[^\s"'`“”«»()]*/g, '[kodlu]');
  let s = '', i = 0;
  for (const m of t.matchAll(HATA_YERI)) { s += araKirp(t.slice(i, m.index)) + m[0]; i = m.index + m[0].length; }
  s = (s + araKirp(t.slice(i))).trim();
  return s.length > sinir ? s.slice(0, sinir - 1) + '…' : s;
}

export function hataKayitlari() {
  try {
    const l = JSON.parse(localStorage.getItem(HATA_ANAHTAR) || '[]');
    return Array.isArray(l) ? l.filter((x) => x && typeof x.m === 'string') : [];
  } catch { return []; }
}

// Kayıt: { t: 'YYYY-MM-DD', v: sürüm, m: kırpılmış ileti, n?: art arda tekrar sayısı }
export function hataKaydet(ileti, simdi = new Date()) {
  try {
    const m = hataKirp(ileti);
    if (!m) return null;
    const l = hataKayitlari();
    const t = `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, '0')}-${String(simdi.getDate()).padStart(2, '0')}`;
    const son = l.at(-1);
    if (son && son.m === m && son.v === SURUM) { son.n = (son.n || 1) + 1; son.t = t; } // döngüdeki hata günlüğü doldurmasın
    else l.push({ t, v: SURUM, m });
    const k = l.slice(-HATA_SINIR);
    localStorage.setItem(HATA_ANAHTAR, JSON.stringify(k));
    return k.at(-1);
  } catch { return null; }
}

const yerYazi = (yol, satir, sutun) => (yol ? ` @ ${String(yol).split(/[?#]/)[0].split(/[\\/]/).pop()}${satir ? `:${satir}:${sutun || 0}` : ''}` : '');
export function hataDinle(hedef = globalThis) {
  // Dinleyici kendisi hata atmaz (ör. String() edilemeyen sebep: Object.create(null))
  hedef.addEventListener?.('error', (e) => {
    try {
      if (!e?.message || e.message === 'Script error.') return; // başka kaynaktan, bilgisiz
      const ad = e.error?.name;
      hataKaydet(`${ad && !String(e.message).includes(ad) ? `${ad}: ` : ''}${e.message}${yerYazi(e.filename, e.lineno, e.colno)}`);
    } catch { /* yok say */ }
  });
  hedef.addEventListener?.('unhandledrejection', (e) => {
    try {
      const r = e?.reason;
      const yer = /([^\s()@]+\.(?:m?js|html)):(\d+):(\d+)/.exec(String(r?.stack || '').split('\n').slice(1).join(' '));
      hataKaydet(`Söz: ${r?.name ? `${r.name}: ` : ''}${r?.message ?? String(r)}${yer ? yerYazi(yer[1], yer[2], yer[3]) : ''}`);
    } catch { /* yok say */ }
  });
}
