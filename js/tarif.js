// Tarif hesaplayıcı: malzemelerden tencerenin toplamı, porsiyon ve 100 g değeri.
// Türk ev yemeğinin kalorisini asıl belirleyen tencereye giren yağdır; sihirbaz bunu ayrıca sorar.
import { FOODS, TEKRAR } from './foods.js';
import { store, uid, anahtar } from './store.js';

const besinBy = new Map([...TEKRAR, ...FOODS].map((f) => [f.id, f])); // TEKRAR: listeden kalkan ama eski tarifte ve kayıtta duran kimlikler
const besin = (id) => besinBy.get(id) || store.get().ozel.find((x) => x.id === id) || null;

// Yağ, salça ve tereyağı adımı (zorunlu soru).
export const YAGLAR = [
  { id: 'zeytinyagi', ad: 'Zeytinyağı' },
  { id: 'ayicek-yagi', ad: 'Ayçiçek yağı' },
  { id: 'tereyagi', ad: 'Tereyağı' },
];
export const SALCALAR = [
  { id: 'domates-salcasi', ad: 'Domates salçası' },
  { id: 'biber-salcasi', ad: 'Biber salçası' },
];
// Tuz: 1 çay kaşığı ≈ 3 g (≈ 1.160 mg sodyum); 1 tatlı kaşığı ≈ 5 g.
export const TUZ_CK = 3;
export const ykGram = (id) => (besin(id)?.por.find(([a]) => /yemek kaşığı/.test(a)) || [0, 13.5])[1];

// Çiğ mi pişmiş mi? Pişince tahıl/baklagil ağırlaşır, et fire verir; yanlış satır kaloriyi 2–3 kat şaşırtır.
export const CIG_PISMIS = [
  { ad: 'pirinç', cig: 'pirinc-cig', pismis: 'pirinc-haslanmis', not: 'Pişince ağırlığı ~3 kat artar.' },
  { ad: 'bulgur', cig: 'bulgur-cig', pismis: 'bulgur-pilavi', not: 'Pişince ağırlığı ~2,5 kat artar.' },
  { ad: 'makarna', cig: 'makarna-cig', pismis: 'makarna-sade', not: 'Pişince ağırlığı ~2,3 kat artar.' },
  { ad: 'kuru fasulye', cig: 'kuru-fasulye-cig', pismis: 'kuru-fasulye-haslanmis', not: 'Haşlanınca ağırlığı ~2,5 kat artar.' },
  { ad: 'nohut', cig: 'nohut-cig', pismis: 'nohut-haslanmis', not: 'Haşlanınca ağırlığı ~2,2 kat artar.' },
  { ad: 'mercimek', cig: 'yesil-mercimek-cig', pismis: 'mercimek-haslanmis', not: 'Haşlanınca ağırlığı ~2,5 kat artar.' },
  { ad: 'kıyma', cig: 'dana-kiyma-cig', pismis: 'dana-kiyma', not: 'Pişince ~%25–30 fire verir.' },
  { ad: 'kuşbaşı', cig: 'dana-kusbasi-cig', pismis: 'dana-kusbasi', not: 'Pişince ~%25–30 fire verir.' },
  { ad: 'tavuk', cig: 'tavuk-gogsu-cig', pismis: 'tavuk-gogsu-haslama', not: 'Pişince ~%25 fire verir.' },
];
export const cigPismisGrubu = (fid) => CIG_PISMIS.find((g) => g.cig === fid || g.pismis === fid) || null;

// Malzeme: { fid, g, por?, mik? }  Tarif: { id, ad, malzemeler, yag: {id: yk}, porsiyon, pismisG }
export function tarifHesapla(t) {
  const top = { k: 0, p: 0, c: 0, f: 0, l: 0, s: 0 };
  let ciGram = 0;
  const ekle = (b, g) => {
    if (!b || !(g > 0)) return;
    const r = g / 100;
    top.k += b.k * r; top.p += b.p * r; top.c += b.c * r; top.f += b.f * r; top.l += (b.l || 0) * r; top.s += (b.s || 0) * r;
    ciGram += g;
  };
  for (const m of t.malzemeler || []) ekle(besin(m.fid), m.g);
  for (const [id, yk] of Object.entries(t.yag || {})) ekle(besin(id), yk * ykGram(id));
  if (t.tuz > 0) ekle(besin('tuz'), t.tuz * TUZ_CK);
  const porsiyon = Math.max(1, t.porsiyon || 1);
  const pismis = t.pismisG > 0 ? t.pismisG : null;
  const toplamG = pismis || ciGram;
  const bol = (x, n) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v / n]));
  const yuvarla = (x) => ({ k: Math.round(x.k), p: Math.round(x.p * 10) / 10, c: Math.round(x.c * 10) / 10, f: Math.round(x.f * 10) / 10, l: Math.round(x.l * 10) / 10, s: Math.round(x.s) });
  return {
    toplam: yuvarla(top),
    porsiyonDeger: yuvarla(bol(top, porsiyon)),
    yuzGram: toplamG ? yuvarla(bol(top, toplamG / 100)) : yuvarla(top),
    porsiyonG: Math.round(toplamG / porsiyon),
    toplamG: Math.round(toplamG),
    yaklasik: !pismis, // pişmiş ağırlık girilmediyse 100 g değeri çiğ ağırlığa göre (yaklaşık)
    yagKcal: Math.round(Object.entries(t.yag || {}).reduce((a, [id, yk]) => a + ((besin(id)?.k || 0) * yk * ykGram(id)) / 100, 0)),
  };
}

// Tarifi "Benim yemeğim" olarak saklanacak besin satırına çevirir.
export function tarifYemegi(t) {
  const h = tarifHesapla(t);
  return {
    id: 'tarif-' + t.id, ad: t.ad, kat: null, tarif: t.id,
    k: h.yuzGram.k, p: h.yuzGram.p, c: h.yuzGram.c, f: h.yuzGram.f, l: h.yuzGram.l, s: h.yuzGram.s,
    por: [['1 porsiyon', h.porsiyonG], ['100 g', 100]],
  };
}

export function tarifKaydet(t) {
  const tarif = { ...t, id: t.id || uid(), guncelleme: anahtar() };
  const yb = tarifYemegi(tarif);
  store.guncelle((s) => {
    s.tarifler = [tarif, ...(s.tarifler || []).filter((x) => x.id !== tarif.id)];
    s.ozel = [yb, ...s.ozel.filter((x) => x.id !== yb.id)];
  });
  return { tarif, yemek: yb };
}

export function tarifSil(id) {
  store.guncelle((s) => {
    s.tarifler = (s.tarifler || []).filter((x) => x.id !== id);
    s.ozel = s.ozel.filter((x) => x.id !== 'tarif-' + id);
    s.favori = s.favori.filter((x) => x !== 'tarif-' + id);
  });
}

// Malzeme değerleri değiştiyse (ör. yeni sürümde veritabanı düzeltildi) tarif yemeklerini yeniden hesapla.
export function tarifleriYenile() {
  const s = store.get();
  if (!s.tarifler?.length) return 0;
  let n = 0;
  const yeni = s.ozel.map((x) => {
    if (!x.tarif) return x;
    const t = s.tarifler.find((y) => y.id === x.tarif);
    if (!t) return x;
    const y = tarifYemegi(t);
    if (y.k !== x.k || y.p !== x.p || y.por[0][1] !== x.por[0][1]) { n++; return y; }
    return x;
  });
  if (n) store.sessiz((d) => { d.ozel = yeni; });
  return n;
}
