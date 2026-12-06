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

// Hafif tariflerin kapakları (G3): tarifler.js id → fotoğraf anahtarı (img/yemek/<anahtar>.webp). Aynı yemeğin
// fotoğrafı paylaşılır; tarif görünüşü fotoğraftan belirgin ayrılıyorsa temsili: true ("temsilî" etiketi).
export const TARIF_GORSELLERI = {
  'zeytinyagli-sarma-hafif': { foto: 'zeytinyagli-sarma' },
  'firin-sutlac-az-sekerli': { foto: 'sutlac' },
  'lavas-lahmacun': { foto: 'lahmacun', temsili: true }, // lavaşla yapılır, fotoğraf klasik lahmacun
};
export function tarifGorseli(id) {
  const t = TARIF_GORSELLERI[id];
  const y = t && YEMEK_GORSELLERI[t.foto];
  return y ? { ...y, temsili: !!(t.temsili || y.temsili), kapak: `img/yemek/${t.foto}.webp`, kucuk: `img/yemek/k/${t.foto}.webp` } : null;
}

// Fotoğrafı olmayan yemekte yer tutucu: tasarımlı tabak çizimi (KOC_PAKETI §5.2; uydurma görsel yok).
export const TABAK_CIZIMI = '<svg class="tabak-cizim" viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="34" class="tc-dis"/><circle cx="60" cy="50" r="23" class="tc-ic"/><path d="M12 24v52M8 24v10a4 4 0 0 0 8 0V24M108 24c-5 4-6 12-6 18h6v34" class="tc-catal"/></svg>';
