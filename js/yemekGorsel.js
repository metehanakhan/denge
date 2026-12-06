// Yemek fotoğrafları kaydı (bağımlılıksız; ilk yüklemede yemek seçici bunu okur, ayrıntı modülü tembel yüklenir).
// Kaynak ve lisans: docs/gorsel/KAYNAKLAR.md. Dosyalar tools/gorsel-hazirla.py ile üretilir.
// Fotoğraflı kayıtlar: img/yemek/<id>.webp. alt: Türkçe açıklama; foto: fotoğrafçı (Pexels); temsili: fotoğraf yemeği birebir göstermiyorsa.
export const YEMEK_GORSELLERI = {
  kisir: { alt: 'Beyaz tabakta kısır, tam üstten', foto: 'Melike' },
  mucver: { alt: 'Tabakta halka hâlinde mücver, ortada yoğurt kâsesi, tam üstten', foto: 'Gözde Z.' },
  'zeytinyagli-sarma': { alt: 'Desenli tabakta limonlu zeytinyağlı yaprak sarma, tam üstten', foto: 'Hilal Bülbül' },
  'zeytinyagli-taze-fasulye': { alt: 'Açık renk tabakta zeytinyağlı taze fasulye, tam üstten', foto: 'Kübra Doğu' },
  'tavuk-sote': { alt: 'Desenli tabakta biberli tavuk sote, tam üstten', foto: 'Collab Media' },
  'mercimek-corbasi': { alt: 'Yeşil tabakta kırmızı mercimek çorbası, tam üstten', foto: 'mehmetakifarts' },
  'domates-corbasi': { alt: 'Yeşil kâsede domates çorbası, tam üstten', foto: 'Özlem' },
  sutlac: { alt: 'Toprak kâsede fırın sütlaç, üstünde fındık, tam üstten', foto: 'Cafer Caner Şavli' },
  baklava: { alt: 'Beyaz tabakta iki dilim baklava, tam üstten', temsili: true, foto: 'Stefan Lakic' }, // fotoğraf cevizli, kayıt fıstıklı
  lahmacun: { alt: 'Yuvarlak tahtada dilimlenmiş lahmacun, limon ve maydanozla, tam üstten', foto: 'Husien Bisky' },
};

export const yemekGorseli = (id) => (YEMEK_GORSELLERI[id] ? { ...YEMEK_GORSELLERI[id], kapak: `img/yemek/${id}.webp`, kucuk: `img/yemek/k/${id}.webp` } : null);
// Ayrıntı sayfası olan kayıtlar: her tarifli kaydın görsel kaydı da var (fotoğraf yoksa ileride yer tutucu; test denetler).
export const AYRINTILI = new Set(Object.keys(YEMEK_GORSELLERI));
