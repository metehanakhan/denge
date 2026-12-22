// Ev kuvvet programı (8 hafta, ekipmansız, 120 kg yeni başlayana uygun) ve yürüyüş hedefi.
// Kanıt: diyet sırasında direnç egzersizi yağsız kütle kaybını azaltır (sistematik derleme 2025, PMC12406911);
// ev tabanlı program bile kas fonksiyonunu korur (EXCEL pilot RKÇ, PMC12323239).
// Antrenman kalori hedefini değiştirmez; görev ve rozet sistemine bağlanır.
import { store, anahtar, gunEkle, gunFarki } from './store.js';
import { programAdimHedefi } from './calc.js';

// Hareket klipleri ve görselleri: medya/hareket/<cins>-<id>… (tools/hareket/; js/hareketOynat.js klipYolu).

export const HAREKETLER_K = {
  'duvar-sinav': { ad: 'Duvar şınavı', tur: 'tekrar', kas: 'Göğüs, omuz, kol',
    teknik: ['Duvara bir kol boyu uzaklıkta dur, elleri omuz hizasında duvara koy.', 'Vücudun baştan topuğa düz bir çizgi olsun; göğsünü duvara yaklaştır.', 'Dirseklerle duvarı it, nefes vererek geri dön.'],
    agri: { omuz: 'Omzunda ağrı varsa elleri biraz aşağı al, dirsekleri vücuduna yakın tut ve daha az eğil.' } },
  'tezgah-sinav': { ad: 'Tezgâh şınavı', tur: 'tekrar', kas: 'Göğüs, omuz, kol',
    teknik: ['Ellerini mutfak tezgâhına ya da sağlam bir masaya omuz genişliğinde koy.', 'Ayaklarını geri al; vücudun düz bir çizgi olsun, kalça sarkmasın.', 'Göğsünü tezgâha indir, iterek kalk.'],
    agri: { omuz: 'Zorlanırsan duvar şınavına dön; sorun yok.', bel: 'Belin çöküyorsa karnını sık ve ayaklarını biraz yaklaştır.' } },
  'otur-kalk': { ad: 'Sandalyeye otur ve kalk', tur: 'tekrar', kas: 'Bacak, kalça',
    teknik: ['Sağlam, duvara dayalı bir sandalyenin önünde, ayaklar kalça genişliğinde dur.', 'Kalçanı geriye iterek yavaşça otur; dizler ayak uçlarını geçmesin.', 'Topuklardan iterek kalk. İlk haftalarda kollarla destek alabilirsin.'],
    agri: { diz: 'Dizinde ağrı varsa sandalyeye yastık koyarak yüksekliği artır ve kollarla destek al; hareketi yarıda bırakmak da olur.' } },
  'kalca-kopru': { ad: 'Kalça köprüsü', tur: 'tekrar', kas: 'Kalça, arka bacak, bel',
    teknik: ['Sırt üstü yat, dizleri bük, ayakları kalça genişliğinde yere bas.', 'Karnını hafifçe sık, kalçanı omuz-diz hizasına kadar kaldır.', 'Tepede bir saniye bekle, yavaşça in.'],
    agri: { bel: 'Belinde ağrı varsa kalçayı daha az kaldır ve karnını sık; ağrı sürerse bu hareketi atla.' } },
  'tek-kol-cekis': { ad: 'Çanta ile tek kol çekiş', tur: 'tekrar', kas: 'Sırt, kol', ciftTaraf: true,
    teknik: ['Bir eli sandalyeye dayayıp öne eğil; sırtın düz olsun.', 'Diğer elle içine su şişeleri koyduğun çantayı (3–5 kg) tut.', 'Dirseği kalçana doğru çek, yavaşça indir. Her kolla ayrı yap.'],
    agri: { bel: 'Belinde ağrı varsa bir dizini sandalyeye koy ya da oturarak, havluyu kapı koluna dolayıp kendine çek.' } },
  'duvar-plank': { ad: 'Duvarda plank', tur: 'sure', kas: 'Karın, omuz',
    teknik: ['Ön kollarını duvara omuz hizasında koy, ayaklarını geri al.', 'Vücudun düz bir çizgi olsun; karnını sık, kalçanı sarkıtma.', 'Normal nefes alarak süre boyunca bekle.'],
    agri: { bel: 'Belinde ağrı varsa daha dik dur (ayakları yaklaştır) ve süreyi kısalt.', omuz: 'Omzunda ağrı varsa ellerini duvara koy, ön kolları değil.' } },
  'basamak': { ad: 'Basamak çıkma', tur: 'tekrar', kas: 'Bacak, kalça, kondisyon', ciftTaraf: true,
    teknik: ['Merdivenin ilk basamağının önünde dur; tırabzana tutun.', 'Bir ayakla basamağa çık, diğerini yanına getir, aynı sırayla in.', 'Her bacakla ayrı say; düzenli ve kontrollü yap.'],
    agri: { diz: 'Dizinde ağrı varsa daha alçak bir basamak kullan ya da yerinde dizlerini sırayla kaldırarak yürü.' } },
  'superman': { ad: 'Yüzüstü süperman', tur: 'tekrar', kas: 'Sırt, kalça',
    teknik: ['Yüzüstü yat, kollar öne uzanmış, alnın havlunun üstünde.', 'Sağ kol ve sol bacağı birlikte birkaç santim kaldır, 2 saniye tut.', 'İndir ve diğer çaprazla tekrarla.'],
    agri: { bel: 'Belinde ağrı varsa yalnızca kolları ya da yalnızca bacakları kaldır; ya da dört ayak üstünde kuş-köpek hareketi yap.' } },
};

// 8 haftalık ilerleme: [gün sayısı, set, {hareket: hedef}] (tekrar ya da saniye).
export const HAFTALAR_K = [
  [2, 2, { 'otur-kalk': 8, 'duvar-sinav': 8, 'kalca-kopru': 10, 'tek-kol-cekis': 8, 'basamak': 6, 'duvar-plank': 15, 'superman': 6 }],
  [2, 2, { 'otur-kalk': 10, 'duvar-sinav': 10, 'kalca-kopru': 12, 'tek-kol-cekis': 10, 'basamak': 8, 'duvar-plank': 20, 'superman': 8 }],
  [3, 3, { 'otur-kalk': 10, 'duvar-sinav': 10, 'kalca-kopru': 12, 'tek-kol-cekis': 10, 'basamak': 8, 'duvar-plank': 20, 'superman': 8 }],
  [3, 3, { 'otur-kalk': 12, 'duvar-sinav': 12, 'kalca-kopru': 15, 'tek-kol-cekis': 12, 'basamak': 10, 'duvar-plank': 25, 'superman': 10 }],
  [3, 3, { 'otur-kalk': 12, 'tezgah-sinav': 8, 'kalca-kopru': 15, 'tek-kol-cekis': 12, 'basamak': 10, 'duvar-plank': 30, 'superman': 10 }],
  [3, 3, { 'otur-kalk': 15, 'tezgah-sinav': 10, 'kalca-kopru': 15, 'tek-kol-cekis': 15, 'basamak': 12, 'duvar-plank': 35, 'superman': 12 }],
  [3, 3, { 'otur-kalk': 15, 'tezgah-sinav': 12, 'kalca-kopru': 20, 'tek-kol-cekis': 15, 'basamak': 12, 'duvar-plank': 40, 'superman': 12 }],
  [3, 3, { 'otur-kalk': 20, 'tezgah-sinav': 12, 'kalca-kopru': 20, 'tek-kol-cekis': 15, 'basamak': 15, 'duvar-plank': 45, 'superman': 12 }],
];
export const DINLENME = { set: 45, hareket: 60 };

// Sıra 2 / T3: programın gün sayısı seyri HAFTALAR_K'den (hikâye ve kartlar aynı kaynaktan okur).
// Ardışık aynı gün sayılı haftalar birleşir: [{ bas: 1, son: 2, gun: 2 }, { bas: 3, son: 8, gun: 3 }]
export function kuvvetSeyri() {
  const l = [];
  HAFTALAR_K.forEach(([gun], i) => { const son = l.at(-1); if (son && son.gun === gun) son.son = i + 1; else l.push({ bas: i + 1, son: i + 1, gun }); });
  return l;
}
// Rehberli programda kuvvet programı kaç gün sonra kendiliğinden açılır (14 → programın 15. günü, 3. hafta)
export const KUVVET_ACILIS = 14;
// Programın başlangıcı: elle başlatıldıysa o gün; değilse rehberli programın 3. haftası (15. gün).
// Sıra 0b (H3): hamilelikte ve emzirmede (kayıt modu, saglik.hamile) program kendiliğinden başlamaz; yalnız elle.
export function antrenmanBaslangici(s = store.get()) {
  if (s.antrenman?.baslangic) return s.antrenman.baslangic;
  if (s.profil?.saglik?.hamile) return null;
  if (s.program?.aktif && s.program?.baslangic) return gunEkle(s.program.baslangic, KUVVET_ACILIS);
  return null;
}

// a günü programın kaçıncı haftası (1–8; 8'den sonra 8'de kalır). Başlamadıysa 0.
export function antrenmanHaftasi(a = anahtar(), s = store.get()) {
  const bas = antrenmanBaslangici(s);
  if (!bas || a < bas) return 0;
  return Math.min(8, Math.floor(gunFarki(bas, a) / 7) + 1);
}

export function haftaPlani(hafta) {
  const [gun, set, hedefler] = HAFTALAR_K[Math.max(1, hafta) - 1];
  return { hafta, gun, set, hareketler: Object.entries(hedefler).map(([id, hedef]) => ({ id, hedef, ...HAREKETLER_K[id] })) };
}

// Bu program haftasında (başlangıçtan itibaren 7 günlük blok) yapılan antrenman sayısı.
export function haftaninAntrenmani(a = anahtar(), s = store.get()) {
  const bas = antrenmanBaslangici(s);
  if (!bas || a < bas) return 0;
  const blokBas = gunEkle(bas, Math.floor(gunFarki(bas, a) / 7) * 7);
  return (s.antrenman?.gecmis || []).filter((x) => x.t >= blokBas && x.t <= a).length;
}

// Hazır antrenmanlar (antrenmanKutuphane.js) ayrı listede: antrenman.ek [{ t, id, sure, kuvvet?, hareketler }]. Programın
// geçmişi ve haftalık sayısı değişmez; kuvvet türünde ve en az 15 dk ise o günün kuvvet görevi tamam sayılır.
export const EK_KUVVET_DK = 15;
export const antrenmanYapildi = (a, s = store.get()) => (s.antrenman?.gecmis || []).some((x) => x.t === a) || (s.antrenman?.ek || []).some((x) => x.t === a && x.kuvvet && x.sure >= EK_KUVVET_DK);
export function ekAntrenmanKaydet(kayit) {
  store.guncelle((s) => { s.antrenman ??= { baslangic: null, gecmis: [] }; s.antrenman.ek = [...(s.antrenman.ek || []), kayit]; });
}

export function antrenmanKaydet(kayit) {
  store.guncelle((s) => {
    s.antrenman ??= { baslangic: null, gecmis: [] };
    if (!s.antrenman.baslangic) s.antrenman.baslangic = antrenmanBaslangici(s) || kayit.t;
    s.antrenman.gecmis = [...(s.antrenman.gecmis || []), kayit];
  });
}

export function simdiBaslat() {
  store.guncelle((s) => { s.antrenman = { ...(s.antrenman || { gecmis: [] }), baslangic: anahtar() }; });
}

// ---------- Yürüyüş: ilk 7 günün ortalaması taban, her hafta +1.000 ----------
// Sıra 9 / P1-5: hesap calc.js'te (programAdimHedefi; üst sınır yaşa göre, adimUstSiniri). Eski ad uyum için durur.
export const yuruyusHedefi = (a = anahtar(), s = store.get()) => programAdimHedefi(a, s);
