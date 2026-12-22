// "Elle gir" merkezi: her veri kendi renginde bir kutu, içinde son değeri; dokununca o verinin kendi giriş ekranı açılır
// (js/elleGiris.js, js/elleSaglik.js). Saatini ya da Apple Sağlık'ı bağlayamayan buradan girer (js/saatEkran.js, js/iphoneSaglik.js).
import { store, anahtar, gunOku } from './store.js';
import { vucutYagi, sonOlcumler, kayitModu } from './calc.js';
import { sayfaAc, ikon, sayi, ondalik, ondalikSabit, tarihYaz } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { stil } from './elleGiris.js';

const yag = (s) => { const y = vucutYagi(s.profil, sonOlcumler().son); return y >= 3 && y <= 65 ? `%${ondalik(y)}, tahmini` : 'Ölçünü gir'; };
const G = () => import('./elleGiris.js'), S = () => import('./elleSaglik.js');
// Tek liste: kimlik → açan işlev. Başka ekranlar da bununla açar: elleAc('uyku')
export const ELLE = {
  adim: { ad: 'Adım', simge: 'adim', ton: ['#6EEAA8', '#20A866'], ac: (t, o) => G().then((m) => m.adimAc(t, o)) },
  uyku: { ad: 'Uyku', simge: 'uyku', ton: ['#B8B4FF', '#5B55D6'], ac: (t, o) => G().then((m) => m.uykuAc(t, o)) },
  kilo: { ad: 'Kilo', simge: 'kilo', ton: ['#FFD36E', '#F2A20C'], ac: (t, o) => G().then((m) => m.kiloAc(t, null, o)) },
  su: { ad: 'Su', simge: 'su', ton: ['#7CC4FF', '#2F7FEA'], ac: (t, o) => G().then((m) => m.suAc(t, o)) },
  hareket: { ad: 'Hareket', simge: 'spor', ton: ['#B6EE7E', '#56B82A'], ac: (t, o) => G().then((m) => m.hareketAc(t, null, o)) },
  nabiz: { ad: 'Dinlenme nabzı', simge: 'nabizAralik', ton: ['#FF9A9A', '#E8453F'], ac: (t, o) => S().then((m) => m.nabizAc(t, o)) },
  tansiyon: { ad: 'Tansiyon', simge: 'tansiyonAlet', ton: ['#C9A8FF', '#7B55F0'], ac: (t, o) => S().then((m) => m.tansiyonAc(t, o)) },
  yag: { ad: 'Vücut yağı', simge: 'vucutYag', ton: ['#FFB25E', '#F07A12'], ac: (t, o) => S().then((m) => m.yagAc(t, o)) },
};
export const elleAc = (tur, tarih = anahtar(), secim = {}) => ELLE[tur]?.ac(tarih, secim);

// Kutudaki satır: bugün girildiyse değer ve tik, yoksa son değer ve günü
// Vücut yağı ölçülerden hesaplanır (js/elleSaglik.js); kutudaki sayı Ölçüm ekranıyla aynı işlevden
export function elleOzeti(s = store.get(), t = anahtar()) {
  const g = gunOku(t) || {}, v = s.saglikVeri || {}, son = (l) => (l || []).filter((x) => x.t <= t).at(-1);
  const satir = (x, yaz) => (x ? { d: `${yaz(x)}${x.t === t ? '' : `, ${tarihYaz(x.t, true)}`}`, bugun: x.t === t } : { d: 'Ekle', bugun: false });
  const dk = (g.hareket || []).reduce((a, x) => a + (x.dk || 0), 0);
  return {
    adim: g.adim ? { d: `${sayi(g.adim)} adım`, bugun: true } : { d: 'Ekle' },
    uyku: satir(son(v.uyku), (x) => { const m = Math.round(x.saat * 60); return `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ''}`; }),
    kilo: satir(son(s.tarti), (x) => `${ondalikSabit(x.kg)} kg`),
    su: g.su ? { d: `${ondalik(g.su / 1000)} L`, bugun: true } : { d: 'Ekle' },
    hareket: dk ? { d: `${dk} dk`, bugun: true } : { d: 'Ekle' },
    nabiz: satir(son(v.nabiz), (x) => `${x.deger} atım`),
    tansiyon: satir(son(v.tansiyon), (x) => `${x.buyuk}/${x.kucuk}`),
    yag: { d: yag(s) },
  };
}
export async function elleGirAc({ turler = Object.keys(ELLE), baslik = 'Elle gir', saat = false } = {}) {
  await stil();
  const { sayfa, kapat } = sayfaAc({ baslik, sinif: 'as eg as-hc', icerik: '<div class="eg-merkez" data-eg-merkez></div>' });
  const kok = sayfa.querySelector('[data-eg-merkez]');
  const ciz = () => {
    const o = elleOzeti();
    kok.innerHTML = turler.filter((id) => id !== 'yag' || !kayitModu()).map((id) => { const x = ELLE[id]; return `<button type="button" class="eg-kutu" data-elle="${id}" style="--t1:${x.ton[0]};--t2:${x.ton[1]}"><span class="eg-kutu-ust">${simgeKutusu(x.simge, 36)}${o[id].bugun ? `<span class="tik">${ikon('tamam', 'k')}</span>` : ''}</span><span><b>${x.ad}</b><span class="d">${o[id].d}</span></span></button>`; }).join('')
      + (saat ? `<button type="button" class="eg-tumu genis" data-eg-saat>${ikon('saat', 'k')} Saatini bağla</button>` : '');
  };
  ciz();
  sayfa.addEventListener('click', (e) => {
    const b = e.target.closest('[data-elle]');
    if (b) { elleAc(b.dataset.elle, anahtar(), { sonra: () => { if (kok.isConnected) ciz(); } }); return; }
    if (e.target.closest('[data-eg-saat]')) { kapat(); setTimeout(() => import('./saatEkran.js').then((m) => m.saatBaglaAc()), 260); }
  });
}
