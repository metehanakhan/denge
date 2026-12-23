// Bahçe: kullanıcının zaten yaptığı kayıtlardan büyüyen bahçe (yalnız hesap; ekran js/bahceEkran.js, testler tests/bahce.test.mjs).
// Kural (değişmez): bahçe solmaz, küçülmez, boş günü saymaz ve kimseyi suçlamaz. Kalorinin azlığı, kilo ya da hedefi tutturmak
// ödüllendirilmez: yalnız kaydın VARLIĞI sayılır (öğün yazıldı, su yazıldı, adım var, uyku var). Günde en çok dört bakım.
// Kayıt: s.bahce = { enCok } (bugüne dek ulaşılan en yüksek bakım; kayıt silinse de bahçe küçülmez), gorulen: gösterilen son bakım.
export const BAKIM = [
  { id: 'ogun', ad: 'Öğün', simge: 'ogun', var: (g) => Object.values(g?.ogun || {}).some((l) => l?.length) },
  { id: 'su', ad: 'Su', simge: 'su', var: (g) => (+g?.su || 0) > 0 },
  { id: 'adim', ad: 'Adım', simge: 'adim', var: (g) => (+g?.adim || 0) > 0 },
  { id: 'uyku', ad: 'Uyku', simge: 'saat', var: (g, u) => !!u },
];
export const BOY = 8; // bir bitkinin açması için gereken bakım
export const YATAK = 12; // bir bahçedeki bitki
export const EVRE = [0, 1, 3, 5, 8]; // bakım → evre: toprak, filiz, fidan, tomurcuk, açmış
export const BITKILER = {
  lale: 'Lale', papatya: 'Papatya', lavanta: 'Lavanta', aycicegi: 'Ayçiçeği', gelincik: 'Gelincik', gul: 'Gül', nergis: 'Nergis', sumbul: 'Sümbül',
  kiraz: 'Kiraz', limon: 'Limon', zeytin: 'Zeytin', nar: 'Nar', cam: 'Çam', ortanca: 'Ortanca',
};
// Bahçeler sırayla açılır, sonuncudan sonra başa döner. Dizim: ilk dördü önde, sonra orta, sonra arka sıra (ağaçlar arkada)
export const BAHCELER = [
  { ad: 'Lale bahçesi', d: ['lale', 'papatya', 'gelincik', 'nergis', 'lavanta', 'gul', 'sumbul', 'ortanca', 'aycicegi', 'kiraz', 'limon', 'aycicegi'] },
  { ad: 'Zeytin bahçesi', d: ['lavanta', 'papatya', 'nergis', 'gelincik', 'gul', 'lavanta', 'papatya', 'ortanca', 'zeytin', 'nar', 'zeytin', 'limon'] },
  { ad: 'Kiraz bahçesi', d: ['sumbul', 'lale', 'papatya', 'gul', 'ortanca', 'nergis', 'lale', 'sumbul', 'kiraz', 'cam', 'kiraz', 'nar'] },
  { ad: 'Dağ bahçesi', d: ['gelincik', 'lavanta', 'papatya', 'sumbul', 'nergis', 'ortanca', 'gelincik', 'lavanta', 'cam', 'kiraz', 'cam', 'zeytin'] },
];
const uykuGunleri = (s) => new Set((s.saglikVeri?.uyku || []).map((u) => u.t));
export function gunBakimi(s, t, uy = uykuGunleri(s)) { return BAKIM.filter((b) => b.var(s.gunler?.[t], uy.has(t))).map((b) => b.id); }
// Bütün geçmiş sayılır: bahçe ilk açıldığında önceki kayıtlarla büyümüş gelir.
export function bakimGunleri(s) {
  const uy = uykuGunleri(s), l = [];
  for (const t of [...new Set([...Object.keys(s.gunler || {}), ...uy])].sort()) { const n = gunBakimi(s, t, uy).length; if (n) l.push({ t, n }); }
  return l;
}
export const evre = (n) => EVRE.findLastIndex((e) => n >= e);
// `bakim` verilirse bahçenin o andaki hâli (açılışta büyümeyi göstermek için)
export function bahceDurumu(s, bugun, bakim = null) {
  const gunler = bakimGunleri(s), sayilan = gunler.reduce((a, g) => a + g.n, 0), toplam = bakim ?? Math.max(sayilan, +s.bahce?.enCok || 0);
  const tam = BOY * YATAK, sira = Math.floor(toplam / tam), kalan = toplam - sira * tam, tur = BAHCELER[sira % BAHCELER.length];
  // n. bitkinin açtığı gün: birikimli bakımın eşiği geçtiği gün
  const gunu = (esik) => { let a = toplam - sayilan; for (const g of gunler) { a += g.n; if (a >= esik) return g.t; } return null; };
  const bitkiler = tur.d.map((b, i) => { const n = Math.max(0, Math.min(BOY, kalan - i * BOY)); return { i, tur: b, ad: BITKILER[b], bakim: n, evre: evre(n), acti: n >= BOY ? gunu(sira * tam + (i + 1) * BOY) : null }; });
  const acan = bitkiler.filter((b) => b.evre === 4).length;
  return { toplam, sira, bahce: tur, bitkiler, acan, simdiki: bitkiler.find((b) => b.bakim < BOY) || null, bugun: gunBakimi(s, bugun), bitenler: Array.from({ length: sira }, (_, i) => BAHCELER[i % BAHCELER.length].ad), konuklar: konuklar(acan) };
}
// Bahçeye gelenler (açan çiçek sayısıyla)
export const KONUK = [{ id: 'kelebek', ad: 'Kelebek', n: 1 }, { id: 'ari', ad: 'Arı', n: 3 }, { id: 'kus', ad: 'Serçe', n: 5 }, { id: 'kirpi', ad: 'Kirpi', n: 7 }, { id: 'kedi', ad: 'Kedi', n: 10 }];
export const konuklar = (acan) => KONUK.filter((k) => acan >= k.n).map((k) => k.id);
export function enCokYaz(s) { const n = bakimGunleri(s).reduce((a, g) => a + g.n, 0); s.bahce ??= {}; if (n > (s.bahce.enCok || 0)) s.bahce.enCok = n; return s.bahce.enCok || 0; }
// Bugüne dek açan bitkiler, türe göre (bitkiler sayfası)
export function koleksiyon(d) {
  const say = Object.fromEntries(Object.keys(BITKILER).map((k) => [k, 0]));
  for (let i = 0; i < d.sira; i++) for (const b of BAHCELER[i % BAHCELER.length].d) say[b] += 1;
  for (const b of d.bitkiler) if (b.evre === 4) say[b.tur] += 1;
  return say;
}
