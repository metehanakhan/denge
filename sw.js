// Denge servis çalışanı: uygulama kabuğunu önbelleğe alır, internet olmadan açılmasını sağlar.
// Yeni sürüm yayınlarken SURUM'u artır.
// Manken şeritleri (img/manken/*.webp, ~250 KB) önceden indirilmez: yalnızca gereken 2 varyant, ilk görüntülemede
// aşağıdaki fetch işleyicisiyle önbelleğe girer (çevrimdışıyken de açılır).
const SURUM = 'denge-v1.12.2';
const DOSYALAR = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/paylas.js',
  './js/guvenliAlan.js',
  './js/cetvel.js',
  './js/adimEkran.js',
  './js/hizliEkle.js',
  './fonts/onest-latin.woff2',
  './fonts/onest-latin-ext.woff2',
  './fonts/unbounded-600-latin.woff2',
  './fonts/unbounded-600-latin-ext.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/favicon-32.png',
  './icons/apple-touch-icon.png',
  './icons/f6/icon.svg',
  './icons/f6/favicon-32.png',
  './icons/f6/android-yuvarlak.png',
  './icons/mevcut/icon.svg',
  './icons/mevcut/favicon-32.png',
  './icons/mevcut/android-yuvarlak.png',
  './icons/t6/icon.svg',
  './icons/t6/favicon-32.png',
  './icons/t6/android-yuvarlak.png',
  './js/app.js',
  './js/store.js',
  './js/calc.js',
  './js/enerji.js',
  './js/content.js',
  './js/foods.js',
  './js/ui.js',
  './js/charts.js',
  './js/ortak.js',
  './js/oneri.js',
  './js/program.js',
  './js/menuler.js',
  './js/elolcu.js',
  './js/rozet.js',
  './js/tur.js',
  './js/surum.js',
  './js/bildirim.js',
  './js/saglikbag.js',
  './js/hcVeri.js',
  './js/hcEkran.js',
  './js/hikaye.js',
  './js/hikayeler.js',
  './js/hikayeCizim.js',
  './js/yonlendir.js',
  './js/ayristir.js',
  './js/sablon.js',
  './js/tarif.js',
  './js/tarifEkran.js',
  './js/antrenman.js',
  './js/antrenmanEkran.js',
  './js/hareketCizim.js',
  './js/saglik.js',
  './js/saglikEkran.js',
  './js/foto.js',
  './js/manken.js',
  './img/manken/manken.json',
  './js/tarifler.js',
  './js/takas.js',
  './js/koc.js',
  './js/kocEkran.js',
  './js/mod.js',
  './js/modEkran.js',
  './js/beden.js',
  './js/beden-tablolari.js',
  './js/bedenEkran.js',
  './js/rapor.js',
  './js/raporEkran.js',
  './js/haftalikEkran.js',
  './js/fotoEkran.js',
  './privacypolicy.html',
  './js/sayfalar.js',
  './js/yemekSec.js',
  './js/views/bugun.js',
  './js/views/ogunler.js',
  './js/views/vucut.js',
  './js/views/ilerleme.js',
  './js/views/daha.js',
  './js/views/kurulum.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((anahtarlar) => Promise.all(anahtarlar.filter((k) => k.startsWith('denge-') && k !== SURUM).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Open Food Facts vb. doğrudan ağa
  // Önce önbellek, arka planda güncelle (stale-while-revalidate).
  e.respondWith(
    caches.open(SURUM).then(async (c) => {
      const onbellek = await c.match(e.request, { ignoreSearch: true });
      const ag = fetch(e.request).then((r) => {
        if (r.ok) c.put(e.request, r.clone());
        return r;
      }).catch(() => onbellek || (e.request.mode === 'navigate' ? c.match('./index.html') : undefined));
      return onbellek || ag;
    }),
  );
});
