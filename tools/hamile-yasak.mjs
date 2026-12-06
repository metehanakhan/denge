// Sıra 0 (P0-1, güvenlik): hamilelik ya da emzirme seçili kullanıcıya görünmemesi gereken kalıplar. Hem tarayıcı
// taraması (tools/hamile-tarama.mjs) hem birim testi (tests/sira0.test.mjs) buradan okur.

// Yasak kalıplar. Her biri { ad, re, haric? }: haric, aynı satırda geçerse eşleşmeyi yok sayar (ör. tema adı "Açık").
export const YASAK = [
  { ad: 'açık', re: /\baçı(k|ğ)(ı|ın|la|ta|tan)?\b/i, haric: /^(Açık|Koyu|Sistem)$|tema|açık kaynak|açık\/koyu|^Açık[,:]|Açık:|kalıcı|açık mı|hatırlatma açık|Ramazan modu açık|açık kalır|açık gelir|izin/i },
  { ad: 'kcal kaldı', re: /kcal kaldı|^kaldı$|kalan (kalori|bütçe)|bütçenden|kalori kaldı|Kalan [\d.]+ kcal/i },
  { ad: 'aşma', re: /\baş(ma|madın|tın|ıl|ılıyor|ım|arsan|mamaya|mamayı)\b|hedefin üstünde|hedefi aş/i },
  { ad: 'kilo hedefi', re: /hedef kilo|hedefe (yolculuk|~|yaklaş|var)|hedef [\d,]+ ?kg|ilk durak|hedefine (ulaş|var)|hedefteki sen|yolun tamamlandı|yolun\b/i },
  { ad: 'kayıp tahmini', re: /haftada\s*[~≈]?\s*[\d,.]+\s*kg|kg yağ demek|tahmini varış|varırsın|varış tarihi|haftalık kayıp|kilo verirsin|kg verirsin|kilo verdirir/i },
  { ad: 'hız', re: /\bhız(ın|ı|ını|lı kayıp|la gitmek| sınırlı)?\b|\btempo(yla)?\b|ne hızla|hızlı kilo|beklenenden (hızlı|yavaş)/i, haric: /hızlı ekle|tempolu yürü|hızlı enerji|kalp hızı/i },
  { ad: 'bütçe', re: /\bbütçe(n|ni|nin|si|sine)?\b/i },
  { ad: 'kcal hedefi', re: /hedef[^.\n]{0,24}kcal|kcal[^.\n]{0,12}\bhedef|2\. haftada|2\. haftadan|Hedefte \(|gün hedefte|kalori hedef/i },
  // Sıra 0b (H1, H2, H4): hamilelikte ve emzirmede aralıklı oruç önerilmez; bel ve yağ oranı ölçütleri geçerli değil.
  // haric: kayıt modunun kendi gerekçe cümleleri ("… önerilmez", "… geçerli değil"); Hakkında'daki kaynak satırı
  // (Hodgdon, Ashwell: hedef değil, atıf); Health Connect'te akıllı tartının kendi okuması "Vücut yağı (tartı)" (veri izni
  // ve ölçüm kaydı; hedef ya da yorum yok).
  { ad: 'oruç', re: /\boru(ç|c[uaeı])|\b16:8\b/i, haric: /önerilmez/i },
  { ad: 'yağ oranı', re: /yağ oran|vücut yağı/i, haric: /geçerli değil|Hodgdon|Vücut yağı \(tartı\)/i },
  { ad: 'bel / boy', re: /bel\s*\/\s*(boy|kalça)|bel hedefi/i, haric: /geçerli değil|Ashwell/i },
];
// Kayıt modunda (hamilelik / emzirme) hiçbir yerden açılmayan hikâyeler taranmaz: kilo verme görevlerinin "Nasıl?" adımları,
// gizlenen kartların (?) açıklamaları, kapalı koç kartlarının "Neden?" hikâyeleri ve listeden çıkarılan bilgi kartları.
const KAYIT_GOREVLERI = new Set(['tarti', 'yaz', 'tamam', 'su', 'ozet', 'doktor']);
const ULASILMAZ = new Set(['sozluk-yolculuk', 'sozluk-denge', 'neden-plato', 'neden-yagsiz', 'erken-iyi', 'erken-dusuk', 'neden-mola', 'neden-bekci', 'kontrol',
  'hafta-sonu', 'plato', 'kucuk', 'kotu-gun',
  // Sıra 0b (H1, H2, H4): oruç kartı, Vücut kompozisyonu kartı ve "Hesaptaki yağ oranı" satırı kayıt modunda yok; bilgi
  // kartı "olcu", sözlükte vücut yağı ve bel / boy daha.js KAYIT_DISI_KARTLAR ile Bilgi kartları ve Yardım'dan süzülür
  'olcu', 'zaman-kisitli', 'yag-orani', 'sozluk-vucutyagi', 'sozluk-belboy']);
export const ulasilir = (id) => !ULASILMAZ.has(id) && !(id.startsWith('gorev-') && !KAYIT_GOREVLERI.has(id.slice(6)));

export function tara(metin) {
  const bulgu = [];
  for (const satir of metin.split(/\n+/).map((x) => x.trim()).filter(Boolean)) {
    for (const y of YASAK) if (y.re.test(satir) && !(y.haric && y.haric.test(satir))) bulgu.push({ ad: y.ad, satir: satir.slice(0, 160) });
  }
  return bulgu;
}
