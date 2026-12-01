// Görünümler arasında paylaşılan küçük durum: seçili gün, yeniden çizme, yönlendirme.
import { anahtar } from './store.js';

export const ortak = {
  gun: anahtar(),
  yenile: () => {},
  git(rota) {
    location.hash = '#/' + rota;
  },
  // Rota parametresi (#/ogunler?ekle=1) bir kez okunur, sonra temizlenir.
  parametre(ad) {
    const [yol, sorgu] = location.hash.slice(2).split('?');
    if (!sorgu) return null;
    const p = new URLSearchParams(sorgu);
    const v = p.get(ad);
    if (v != null) {
      p.delete(ad);
      const kalan = p.toString();
      history.replaceState(history.state, '', '#/' + yol + (kalan ? '?' + kalan : ''));
    }
    return v;
  },
};

// Grafiği kapsayıcısının gerçek genişliğinde çizer.
export function grafikDoldur(kok, secici, ciz) {
  const el = kok.querySelector(secici);
  if (!el) return;
  const genislik = Math.round(el.clientWidth || 600);
  el.innerHTML = ciz(genislik);
}
