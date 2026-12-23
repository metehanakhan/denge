// Saat bağlantısının gerçek durumu: tür tür ne geliyor, nereden, gelmiyorsa neden ve sıradaki iş. Saf (durum içeri, sonuç dışarı).
// Kural: gelen adımı telefonun kendi sayacı yazıyorsa "saatin bağlı" denmez; beklenen uyku gelmiyorsa "tamam" denmez.
import { gunFarki, anahtar } from './store.js';
import { sonDegerler } from './saatMarka.js';
import { HC_OKU, turAcik } from './saglikbag.js';

// Kaç gün gecikince "durdu" sayılır (uyku ve adım her gün gelmeli; tartı, tansiyon ve kondisyon seyrek ölçülür)
const TAZE = { adim: 2, uyku: 2, kalp: 2, mesafe: 2, aktifKalori: 2, kat: 3, nabiz: 3, hrv: 3, spo2: 3, solunum: 3 };
// Ekrandaki sıra
export const SIRA = ['adim', 'uyku', 'kalp', 'nabiz', 'spo2', 'hrv', 'egzersiz', 'mesafe', 'aktifKalori', 'kat', 'solunum', 'vo2', 'kilo', 'yag', 'tansiyon'];
const AD = Object.fromEntries(HC_OKU.map((x) => [x.id, x.ad]));

/** Tür tür: [{ id, ad, hal, deger?, ne?, gece?, t?, kaynakAd?, beklenen }]
 *  hal: 'geliyor' | 'telefon' (adımı telefon sayıyor) | 'durdu' | 'gelmedi' | 'izin' | 'hata' | 'kapali' */
export function turHalleri(s, m = null, bugun = anahtar()) {
  const d = sonDegerler(s), yolTel = s.saatKur?.yol === 'telefon', izin = Array.isArray(s.hc?.izin) && s.hc.izin.length ? new Set(s.hc.izin) : null;
  return SIRA.map((id) => {
    const x = HC_OKU.find((y) => y.id === id), v = d[id], beklenen = !yolTel && (m?.gelir || ['adim']).includes(id), ortak = { id, ad: AD[id], beklenen, ...(v || {}) };
    if (s.hc?.bagli && !turAcik(s, 'oku', id)) return { ...ortak, hal: 'kapali' };
    if (v) {
      const gec = gunFarki(v.t, bugun);
      if (id === 'adim' && v.yer === 'tel') return { ...ortak, hal: 'telefon' };
      if (gec <= (TAZE[id] ?? 45)) return { ...ortak, hal: 'geliyor' };
    }
    if (s.hc?.bagli && (s.hc.tani?.[id]?.izinYok || (izin && ![].concat(x.tur).every((t) => izin.has(t))))) return { ...ortak, hal: 'izin' };
    if (s.hc?.tani?.[id]?.hata) return { ...ortak, hal: 'hata', hata: s.hc.tani[id].hata };
    return { ...ortak, hal: v ? 'durdu' : 'gelmedi' };
  });
}

/** Bütün resim: { tur, baslik, alt, is, liste, gelen, eksik }
 *  tur: 'telefon' (kişi telefonu seçti) | 'saatYok' (saat bekleniyor, gelen yalnız telefon) | 'bos' | 'eksik' | 'tam'
 *  is: sıradaki tek iş: 'izin' | 'rehber' | 'esitle' | null */
export function saatDurum(s, m = null, bugun = anahtar()) {
  const liste = turHalleri(s, m, bugun), gelen = liste.filter((x) => x.hal === 'geliyor'), tel = liste.find((x) => x.hal === 'telefon');
  const eksik = liste.filter((x) => x.beklenen && !['geliyor', 'telefon', 'kapali'].includes(x.hal)), izinsiz = liste.filter((x) => x.hal === 'izin');
  const son = { liste, gelen, eksik, izinsiz };
  const adlar = (l) => { const a = l.map((x) => x.ad.toLocaleLowerCase('tr')); return a.length > 1 ? `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}` : a[0] || ''; };
  const ilk = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
  const olcum = gelen.filter((x) => !['kilo', 'yag', 'tansiyon'].includes(x.id)); // tartı ve tansiyon aleti saat değildir
  if (s.saatKur?.yol === 'telefon' && !olcum.some((x) => x.id !== 'adim')) return { ...son, tur: 'telefon', baslik: tel || gelen.some((x) => x.id === 'adim') ? 'Adımını telefonun sayıyor' : 'Telefonun sayacı bekleniyor', alt: 'Uyku ve nabız için saat gerekir.', is: null };
  if (!olcum.length && tel) return { ...son, tur: 'saatYok', baslik: 'Saatinden veri gelmiyor', alt: 'Gelen adım telefonunun kendi sayacından.', is: izinsiz.some((x) => x.beklenen) ? 'izin' : 'rehber' };
  if (!olcum.length) return { ...son, tur: 'bos', baslik: liste.some((x) => x.hal === 'durdu') ? 'Saatinden veri gelmiyor' : 'İlk veri bekleniyor', alt: liste.some((x) => x.hal === 'durdu') ? 'Saatinin uygulamasını açıp eşitle.' : 'Saatin eşitlenince burada görünür.', is: izinsiz.some((x) => x.beklenen) ? 'izin' : 'rehber' };
  if (eksik.length) return { ...son, tur: 'eksik', baslik: `${ilk(adlar(eksik))} gelmiyor`, alt: eksik.some((x) => x.hal === 'izin') ? 'Kiloa’ya izin vermen yeterli.' : tel ? 'Gelen adım da telefonunun kendi sayacından.' : m?.uygulama ? `${m.uygulama} bunu paylaşmıyor olabilir.` : 'Saatinin uygulaması bunu paylaşmıyor olabilir.', is: eksik.some((x) => x.hal === 'izin') ? 'izin' : 'rehber' };
  return { ...son, tur: 'tam', baslik: 'Saatinin verisi geliyor', alt: '', is: izinsiz.length ? 'izin' : null };
}
