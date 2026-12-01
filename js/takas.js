// Hafifletme önerileri ("takas"): yüksek kalorili bir kayıt için tek satır daha hafif seçenek.
// Kabul edilen takasın kazancı haftalık toplanır ("Bu hafta takaslarla 1.050 kcal kazandın").
import { TAKASLAR } from './content.js';
import { FOODS } from './foods.js';
import { besinDeger } from './calc.js';
import { store, gun, gunEkle, tarihten } from './store.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const kuralBy = new Map(TAKASLAR.flatMap((k) => k.kaynak.map((id) => [id, k])));
export const TAKAS_ESIK = 40; // kcal

export function takasBul(kalem) {
  if (!kalem?.fid || kalem.takasYok) return null;
  const kural = kuralBy.get(kalem.fid);
  const yerine = kural && besinBy.get(kural.yerine);
  if (!yerine) return null;
  const g = kural.olcu === 'ayni' ? kalem.g : yerine.por[0][1];
  if (!(g > 0)) return null;
  const deger = besinDeger(yerine, g);
  const kazanc = Math.round((kalem.k || 0) - deger.k);
  const lifFark = Math.round(((deger.l || 0) - (kalem.l || 0)) * 10) / 10;
  const uygun = kazanc >= TAKAS_ESIK || (kural.lif && lifFark >= 2 && kazanc >= 0);
  return uygun ? { kural, yerine, g, deger, kazanc, lifFark, porAd: kural.olcu === 'ayni' ? 'gram' : yerine.por[0][0] } : null;
}

// Öğündeki en kazançlı takas (tek satır gösterilir)
export function ogunTakasi(liste = []) {
  let en = null;
  for (const k of liste) {
    const t = takasBul(k);
    if (t && (!en || t.kazanc > en.kazanc)) en = { ...t, kalem: k };
  }
  return en;
}

export function takasMetni(t) {
  const ad = t.yerine.ad.replace(/ \(.*\)$/, '');
  return t.kazanc >= TAKAS_ESIK
    ? `${ad} seçsen ~${t.kazanc} kcal daha az (${t.kural.neden})`
    : `${ad}: ${t.kural.neden} (+${String(t.lifFark).replace('.', ',')} g lif)`;
}

export function takasUygula(tarih, ogun, kalemId) {
  let sonuc = null;
  store.guncelle((s) => {
    const liste = gun(tarih).ogun[ogun];
    const i = liste.findIndex((x) => x.id === kalemId);
    if (i < 0) return;
    const t = takasBul(liste[i]);
    if (!t) return;
    liste[i] = { id: liste[i].id, fid: t.yerine.id, ad: t.yerine.ad, g: Math.round(t.g), por: t.porAd, mik: t.porAd === 'gram' ? Math.round(t.g) : 1, ...t.deger };
    s.takaslar = [...(s.takaslar || []), { t: tarih, kcal: Math.max(0, t.kazanc), ad: t.yerine.ad }].slice(-120);
    sonuc = t;
  });
  return sonuc;
}

export function takasGec(tarih, ogun, kalemId) {
  store.guncelle(() => {
    const k = gun(tarih).ogun[ogun].find((x) => x.id === kalemId);
    if (k) k.takasYok = true;
  });
}

// Pazartesiden a gününe kadar takaslarla kazanılan kcal
export function haftalikTakas(a) {
  const bas = gunEkle(a, -((tarihten(a).getDay() + 6) % 7));
  const l = (store.get().takaslar || []).filter((x) => x.t >= bas && x.t <= a);
  return { kcal: l.reduce((t, x) => t + x.kcal, 0), adet: l.length };
}
