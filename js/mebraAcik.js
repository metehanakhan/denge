// Konuşma dilindeki isteği açık komuta çevirir ("beyaz ekrana dön" → "açık temaya geç"); komutu yine js/mebraKomut.js ve
// js/mebraEylem.js tanır, onay kartı aynıdır. Yalnız anlamı tek olan kalıplar yazılır; eşleşmezse metin değişmez.
import { sadelestirZ } from './mebraZeka.js';
import { sayilariCevir } from './mebraKomut.js';

const SAAT = (h, d) => `${String(h).padStart(2, '0')}:${String(d || 0).padStart(2, '0')}`;
const EKRAN = [[/(ayarlar|ayar ekran|araclar)/, 'ayarları aç'], [/(kilo|tarti|ilerleme)[a-z]* ?(grafi|egri|sayfa|ekran)[a-z]*|grafik ekran/, 'ilerleme ekranını aç'], [/(ogun|yemek) (ekran|sayfa)[a-z]*/, 'öğünler ekranını aç']];
const GIT = /(goturur mu|gotur|bakcam|bakicam|bakacagim|bakayim|acar mi|gidelim|gecelim|git( |$)|nerdeydi|bulamadim|bulamiyorum|bulamiyom|acsana|aciver)/;
const HATIRLAT = /(hatirlat|bildirim|alarm|durt|haber ver|uyar( |$|sin|ir))/;

export function acikYaz(metin, b = {}) {
  const n0 = sadelestirZ(metin); if (!n0 || n0.length > 160 || b.gorusme || b.rutin || b.akis) return metin;
  const n = sayilariCevir(n0); let m;
  // Görünüm
  if (/(beyaz|aydinlik|acik|gunduz) ?(ekran|tema|mod|gorunum|renk)[a-z]*/.test(n) && /(don|gec|yap|al|ac|olsun|istiyorum)/.test(n)) return 'açık temaya geç';
  if (/(siyah|karanlik|gece|koyu) ?(ekran|tema|mod|gorunum)[a-z]*/.test(n) && /(don|gec|yap|al|ac|olsun|istiyorum)( |$)/.test(n) && !/(kapat|cik|istemiyorum)/.test(n)) return 'koyu temaya geç';
  if (/(goz(um|umu|ler)[a-z]* (aliyo|yoruyo|yakiyo)[a-z]*|cok parlak)/.test(n) && /(ekran|gece|karanlik|isik)/.test(n) && !/(damla|doktor|agri)/.test(n)) return 'koyu temaya geç';
  // Ekran açma
  if (GIT.test(n)) { const e = EKRAN.find(([re]) => re.test(n)); if (e && n.split(' ').length <= 9) return e[1]; }
  if (/ilerleme(mi|m)? (gor|bak|goster)/.test(n)) return 'ilerleme ekranını aç';
  // Su hedefi: "günlük su hedefim 2 litreydi 2 buçuğa çek"
  if (/su hedef[a-z]*/.test(n)) {
    const l = [...n.matchAll(/(\d+(?:\.\d+)?)(?: (bucu[a-z]*|yarim))?/g)].map((x) => +x[1] + (x[2] ? 0.5 : 0)); const v = l.at(-1);
    if (l.length > 1 && v > 0.5 && /(cek|cikar|yap|olsun|indir|degistir|ayarla)/.test(n)) return `su hedefimi ${v >= 500 ? `${v} ml` : /bardak/.test(n) ? `${v} bardak` : `${v} litre`} yap`;
  }
  // Dünün suyu: "dün suya hiç dokunmamışım gibi görünüyo ama 7 bardak içmiştim"
  if ((m = n.match(/^(dun|evvelsi gun).*(?:^| )su[a-z]* .*(?:^| )(\d+(?:\.\d+)?) (bardak|litre|sise)[a-z]* (icmistim|ictim)/)) && !/(cay|kahve|ayran|kola)/.test(n)) return `${m[1] === 'dun' ? 'dün' : 'evvelsi gün'} ${m[2]} ${m[3]} su içtim`;
  // Hatırlatma: "her gün 7 buçukta tartıl diye dürt beni"
  if (HATIRLAT.test(n) && !/(kapat|sustur|istemi|kapali|nasil|neden|gelmiyor|hangi|neler)/.test(n) && (m = n.match(/(?:^| )(\d{1,2})(?:[.: ](\d{2}))?(?: (bucu[a-z]*))?(?:(?:da|de|ta|te|a|e|ya|ye)?)( |$)/)) && !/(kontrol|ilac|hap|randevu|toplanti|dogum gunu)/.test(n)) {
    const d = m[3] ? 30 : +m[2] || 0; const ne = /(tartil|tarti|kilo)/.test(n) ? 'tartı' : /ogle/.test(n) ? 'öğle' : /(aksam (yeme|kayd)|aksami yaz)/.test(n) ? 'akşam' : null;
    if (ne && +m[1] <= 23 && d < 60) return `${ne} hatırlatmasını ${SAAT(+m[1], d)}'a kur`;
  }
  if (!/(^| )plan(im|da|daki)/.test(n) && (HATIRLAT.test(`${n} `) || /(ic de(sin)?|su ic desin)/.test(n))) { if (/(saatte bir|saat basi|arada bir|ara ara).*(^| )su|(^| )su ic/.test(n) && /(hatirlat|desin|durt|uyar|haber)/.test(n) && !/kapat/.test(n)) return 'su hatırlatmasını aç'; }
  // Favori: "bugünkü kahvaltıyı sık kullanılanlara at"
  if (/sik (kullan|ye)[a-z]*( listesi[a-z]*)?/.test(n) && /(at|ekle|koy|al|kaydet)( |$)/.test(n)) { const o = /kahvalti/.test(n) ? 'kahvaltıyı' : /ogle/.test(n) ? 'öğle yemeğini' : /aksam/.test(n) ? 'akşam yemeğini' : null; return o ? `bugünkü ${o} favorilere ekle` : metin.replace(/s[ıi]k (kullan|ye)\S*/iu, 'favorilere'); }
  // Uyku: "yatağa 23.40'ta girdim ama 1'e kadar döndüm, 7.15'te alarm çaldı"
  if (/(yatag|yatti|uyku|uyu|dondum durdum)/.test(n) && (m = n.match(/(\d{1,2}(?:\.\d{1,2})?) ?(?:da|de|ta|te)? ?(?:alarm|saat) (?:caldi|calinca|caliyor)/))) {
    const bas = n.match(/(\d{1,2}(?:\.\d{1,2})?) ?(?:a|e|ya|ye)? kadar (?:don|uyuya|bak|otur)/) || n.match(/(\d{1,2}(?:\.\d{1,2})?) ?(?:da|de|ta|te)? ?(?:girdim|yattim|uyudum)/); if (bas) return `gece ${bas[1]} de uyudum ${m[1]} de kalktım`;
  }
  return metin;
}
