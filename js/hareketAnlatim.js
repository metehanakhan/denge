// Hareketlerin anlatımı: görüntünün hangi anında ne söyleneceği. Zamanlar saniye ve medya/hareket/ klipleriyle birebir
// (tools/hareket/ üretir). Teknik adımlar ve ağrı uyarıları antrenman.js HAREKETLER_K'da; burada yalnız tempo, nefes,
// çalışan kas ve sık hata var. Kaynaklar: docs/bilim/HAREKET_ANLATIM.md.
export const ANLATIM = {
  'otur-kalk': {
    sure: 4.75,
    // ad: büyük ipucu, metin: kısa açıklama, nefes: 'al' | 'ver' | ''
    fazlar: [
      { bas: 0, son: 2.35, ad: 'Yavaşça otur', metin: 'Kalçanı geriye it, sırtın düz kalsın', nefes: 'al' },
      { bas: 2.35, son: 3.0, ad: 'Hafifçe öne eğil', metin: 'Ağırlığın ayaklarına geçsin', nefes: '' },
      { bas: 3.0, son: 4.75, ad: 'İterek kalk', metin: 'Topuklarından güç al, karşıya bak', nefes: 'ver' },
    ],
    kas: [['Ön bacak', 1], ['Kalça', 1], ['Arka bacak', .5]],
    hatalar: [
      ['Kendini sandalyeye bırakmak', 'İnişi yavaş tut, iki saniyede otur'],
      ['Dizlerin içe düşmesi', 'Dizlerin ayak uçlarınla aynı yöne baksın'],
    ],
  },
};
export const anlatimVar = (id) => !!ANLATIM[id];
export const fazBul = (a, t) => { const i = a.fazlar.findIndex((f) => t < f.son); return i < 0 ? a.fazlar.length - 1 : i; };
