// Hazır menü afişleri: her menünün tek öğününü gösteren yatay sofra fotoğrafı (kullanıcının ürettirdiği resimler, 1040×650, 16:10).
// Yeni afiş: resmi img/menu/<menü kimliği>.webp olarak koy, buraya tek satır yaz: 'menü kimliği': 'afişteki öğün'.
// Afiş yalnız kendi öğününde görünür; öteki öğünlerin kartı tabak görünüşünde kalır, resim ile yazı hep aynı yemeği gösterir.
import { OGUNLER } from './store.js';
import { esc } from './ui.js';

export const AFIS = {
  'balikci': 'aksam',
  'menemen-zeytinyagli': 'kahvalti',
  'klasik-ev': 'aksam',
  'ege-sabahi': 'kahvalti',
  'deniz-esintisi': 'aksam',
  'ocak-basi': 'aksam',
  'guc-kasesi-gunu': 'ogle',
};
export const afisYolu = (id) => (AFIS[id] ? `img/menu/${id}.webp` : null);
export const afisImg = (id) => `<img class="menu-afis" src="${afisYolu(id)}" alt="" width="1040" height="650" loading="lazy" decoding="async">`;
/** Menü kartının ve menü sayfasının üstü: fotoğraf ve hangi öğün olduğu */
export const afisSahnesi = (m) => (AFIS[m.id] ? `<span class="afis-sahne">${afisImg(m.id)}<span class="afis-ogun">${esc(OGUNLER.find((o) => o.id === AFIS[m.id]).ad)}</span></span>` : '');
