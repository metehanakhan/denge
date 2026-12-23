// Mebran'ın Uyku ekranındaki köşesi: gecenin kendi verisine göre tek başlık ve tek öneri. Öneriler yaygın uyku hijyeni bilgisidir
// (nhs.uk/conditions/insomnia ve sleepeducation.org/healthy-sleep/healthy-sleep-habits, 23 Aralık 2026); cümleler bizim. Saatin
// ölçmediği neden kesinmiş gibi söylenmez, teşhis yok. Aynı durumda arka arkaya iki gece aynı öneri gelmez (gün sayısıyla döner).
import { gunFarki } from './store.js';
import { kayitModu } from './calc.js';
import { UYKU_BANDI, UYKU_KISA } from './saglik.js';
import { uykuDurumu } from './mebraSaat.js';

const dkOku = (x) => { const [a, b] = x.split(':').map(Number); return a * 60 + b; };
const saatNokta = (d) => { const x = ((Math.round(d / 15) * 15) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}.${String(x % 60).padStart(2, '0')}`; };
const dkYaz = (d) => { const s = Math.floor(d / 60), k = Math.round(d % 60); return s ? `${s} sa${k ? ` ${k} dk` : ''}` : `${k} dk`; };
export const UYANMA_COK = { kez: 4, dk: 30 };
const GEC = 45; // 00.45 ve sonrası geç yatış
const ONERI = {
  uyanma: [['konum', 'Yatak odanı serin, karanlık ve sessiz tut'], ['bardak', 'Öğleden sonra çay ve kahveyi bırak'], ['bugun', 'Akşam yemeğini hafif ve erken ye']],
  gec: [['telefon', 'Yatmadan yarım saat önce telefonu bırak'], ['ampul', 'Yatmadan bir saat önce ışıkları kıs'], ['uyku', 'Bu akşam yatışını yarım saat öne al']],
  duzensiz: [['takvimOnay', 'Her sabah aynı saatte kalk, hafta sonu da'], ['uyku', 'Uykun gelince yat, kalkış saatini değiştirme']],
  kisa: [['telefon', 'Yatmadan yarım saat önce telefonu bırak'], ['bardak', 'Öğleden sonra çay ve kahveyi bırak'], ['takvimOnay', 'Yarın geç kalkma, düzenin bozulmasın']],
  iyi: [['yildiz', 'Düzenin iyi, aynı saatlerde devam et'], ['spor', 'Dinlendin, bugün yürüyüş için iyi bir gün'], ['uyku', 'Kalkış saatini hafta sonu da koru']],
};
/** Saf: { baslik, durum, oneri, simge } ya da null. l: geceler (eskiden yeniye), o: önceki haftanın özeti (js/uykuEkran.js uykuOzeti) ya da null */
export function mebranGece(s, l, o, bugun) {
  const d = uykuDurumu(s, bugun), u = d.son; if (!u) return null;
  const eksik = Math.round((UYKU_BANDI.alt - u.saat) * 60), kez = String(u.evre?.c || '').split(' ').filter((x) => x[0] === 'u').length, ay = l.filter((x) => gunFarki(x.t, bugun) < 30);
  const baslik = d.tur === 'cok' ? 'Her zamankinden uzun uyudun' : d.tur === 'az' ? 'Bu gece az uyudun' : eksik > 0 ? `Hedefine ${dkYaz(eksik)} kaldı` : u.saat > UYKU_BANDI.ust ? 'Uzun bir geceydi' : 'Hedefine ulaştın';
  const son = (durum, simge, oneri) => ({ baslik, durum, simge, oneri });
  if (ay.length >= 20 && ay.filter((x) => x.saat < UYKU_KISA.saat).length >= ay.length * 0.7) return son('hekim', 'kalp', 'Bir aydır az uyuyorsun, bunu hekiminle konuşabilirsin');
  if (u.saat > 10) return son('uzun', 'kalp', 'Sık sık bu kadar uyuyup yorgun kalkıyorsan hekimine danış');
  if (eksik > 0 && kayitModu(s.profil)) return son('dinlen', 'uyku', 'Fırsat bulursan gün içinde biraz dinlen');
  const yatis = u.yatis ? (dkOku(u.yatis) + 720) % 1440 : null; // öğlenden sayılır
  const durum = kez >= UYANMA_COK.kez || u.evre?.u >= UYANMA_COK.dk ? 'uyanma' : yatis != null && yatis >= 720 + GEC && yatis < 720 + 480 ? 'gec' : o?.oynama >= 45 ? 'duzensiz' : eksik > 0 ? 'kisa' : 'iyi';
  const havuz = [...ONERI[durum]];
  if (durum === 'kisa' && o?.yatis) havuz.unshift(['uyku', `Bu akşam ${saatNokta(dkOku(o.yatis.replace('.', ':')) - Math.min(45, Math.max(15, eksik)))} gibi yatmayı dene`]);
  const [simge, oneri] = havuz[Math.abs(gunFarki('2026-01-01', u.t)) % havuz.length];
  return son(durum, simge, oneri);
}
