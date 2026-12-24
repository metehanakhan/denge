// Mebran ve Türkiye turu: turun sonunu soran ve "turda neredeyim" (24 Aralık). Kurallar:
//  - 81 ili bitirmeyene sonda ne olduğu söylenmez (ödül, madalya, kutlama, final, Dünya sözü yok); şakayla geçiştirilir.
//  - "Şu kadar adım daha at, oraya varırsın" gibi adım sayılı görev cümlesi kurulmaz; yalnız nerede olduğu söylenir.
//  - Bitiren sorarsa madalya, kutlama, poster ve yeni tur anlatılır.
import { tur, turDurumu, bitisSayisi, gecilenIller } from './turkiyeTur.js';
import { IL } from './turkiyeIller.js';
import { yonelme, varisSozu } from './turkiyeRota.js';

const C = (metin, ek = {}) => ({ metin, niyet: 'uygulama', kartlar: [], ciplar: [], eylemler: [], adimlar: ['Turuna baktım'], tepki: 'mutlu', ...ek });
const AC = [{ tip: 'yonetAc', is: 'turkiye', ad: 'Türkiye turunu aç', kaynak: 'uygulama' }];
const TUR = /(^| )(tur|turu|turun|turda|turdan|turum|turumu|turumun|turkiyeyi|turkiye|81 il[a-z]*|seksen bir il[a-z]*|pasaport[a-z]*|haritayi|haritanin|butun iller[a-z]*|tum iller[a-z]*)( |$)/;
const SON = /(bitir[a-z]*|bitince|biterse|bittiginde|bitti mi|tamamla[a-z]*|(^| )son(u|unda|un)( |$)|odul[a-z]*|madalya[a-z]*|kupa[a-z]*|hediye[a-z]*|kutlama[a-z]*|final[a-z]*|surpriz[a-z]*|dunya turu|ne kazan[a-z]*|poster[a-z]*)/;
// Konu tur ise ("sonunda ne var") kısa soru da sayılır; yemek, program ve oruç turu değildir
export const TUR_SON_RE = (n, b = {}) => SON.test(n) && !/(gunu|kitap|oruc|antrenman|program|menu|tarif|tanitim|ay hikaye|ileti|yaristan)/.test(n)
  && (TUR.test(n) || (n.split(' ').length <= 6 && /^(tur-|turkiye)/.test(String(b.uyg?.id || b.uyg || '')))) && !/(sifirla|sil )/.test(n);
export const TUR_HAL_RE = /(^| )(turda|turkiye turunda|turumda|haritada|turum) (su an |simdi |ben )*(neredeyim|nerdeyim|hangi ildeyim|hangi sehirdeyim|ne durumda(yim)?|nasil gidiyor|kac il (gezdim|gectim)|kacinci ildeyim)|(^| )(turda |turkiye turunda )?kac il (gezdim|gectim|bitirdim)( |$)/;

const GIZ = [
  'Onu 81 ili yürüyenler biliyor. Ben söylersem gezginin bana küser 😄',
  'Dilimin ucunda ama söylemem 🤐 81 ili gezen öğreniyor, kural böyle.',
  'Bunu bana değil, son ile sor 😄 Yol boyunca ipucu da yok, baştan söyleyeyim.',
  'Gezginle anlaştık, ağzımı açmıyorum 😅 Sen yolun tadını çıkar, sonu kendini gösterir.',
];
const GIZ_SADE = 'Yolun sonunda ne olduğunu yalnız 81 ili yürüyenler biliyor; söylersem tadı kaçar.';
export function turSonu(s, X, saka) {
  if (bitisSayisi(tur(s)) > 0) {
    return C(`81 ili sen zaten gezdin, sana anlatabilirim${saka ? ' 😄' : ''} Madalyan rozetlerinde ve pasaportunun altındaki “Madalyan” yazısında; oradan kutlamayı yeniden izlersin. “Paylaş”ta iki afişten birini seçersin, gezdiğin yerlerle dolu olan ya da sade olan; Instagram’a gönderir ya da kaydedersin. “Yeni tura başla” ile illeri baştan gezersin; madalyan kalır.`, { eylemler: AC, ciplar: ['Türkiye turu: nerede?'] });
  }
  return C(saka ? X.sec('tur-giz', GIZ) : GIZ_SADE, { eylemler: AC, ciplar: ['Turda neredeyim?', 'Pasaportum nerede?'] });
}
export function turHalim(s, bugun) {
  const d = turDurumu(s, bugun);
  if (!d) return C('Türkiye turuna daha başlamadın. Başlangıç ilini seç, gerisini zaten attığın adımlar halleder.', { eylemler: AC, ciplar: ['Türkiye turu nedir?'] });
  const n = gecilenIller(s).size, il = IL[d.il].ad;
  if (d.bitti) return C('81 ili de gezdin. İstersen yeni tura istediğin ilden başlayabilirsin.', { eylemler: AC });
  return C(`${d.oran > 0.02 && d.hedef ? `${il} geride, gezginin ${yonelme(IL[d.hedef].ad)} doğru yürüyor` : `Şu an ${varisSozu(il)}`}. Şimdiye kadar ${n} ile damga vurdun.${d.ayrim.length > 1 && !d.secildi ? ' Yönünü de seçebilirsin.' : ''}`, { eylemler: AC, ciplar: ['Pasaportum nerede?', 'Sonunda ne var?'] });
}
