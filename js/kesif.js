// Bugün'deki "Keşfet" alanları: Türkiye turu, Bahçem, ayın hikâyesi (23 Aralık 2026, kullanıcı: "resim gibi kalmış, kendine ait
// açılan alan gibi olması lazım"). Her alanın adı, canlı bilgisi ve açma işareti var. Resimler sabit kopya değil: turun sıradaki
// durağı, bahçenin o anki hâli ve ayın sahnesi kendi çizim dosyalarından gelir. Tembel yüklenir.
import { store, anahtar } from './store.js';
import { AYLAR, esc, sayi } from './ui.js';
import { bahceDurumu, YATAK } from './bahce.js';
import { bahceSvg, isikSaati } from './bahceCizim.js';
import { resimAdresi } from './bahceKatman.js';
import { durak, yonelme } from './turkiyeRota.js';
import { turDurumu, gecilenIller, degisti, isle, adimYaz } from './turkiyeTur.js';
import { GEZI_YER } from './turkiyeGeziYer.js';
import { sahne } from './turkiyeCizim.js';
import { aySahnesi } from './hikayemCizim.js';
import { varsayilanDonem, ozetle } from './hikayem.js';

// Bahçe ve ay sahnesi ayrıntılıdır: Bugün kaydırılırken yeniden boyanmasın diye tek resim olarak konur
const resimli = (sinif, anahtar, uret) => `<img class="${sinif}" alt="" decoding="async" src="${resimAdresi(anahtar, uret)}">`;
const AC = '<span class="ks-ac" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const yazi = (ad, canli) => `<span class="ks-yazi"><b>${esc(ad)}</b>${canli ? `<span>${esc(canli)}</span>` : ''}</span>`;

/** Turun canlı özeti (artı menüsü de kullanır): { k: sahnenin durağı, yazi, oran: sıradaki durağa yol 0–1, il: gezilen il } */
export function turOzeti(s = store.get(), b = anahtar()) {
  if (s.turkiye && degisti(s, b)) { store.sessiz((q) => { isle(q, b); }); s = store.get(); } // yeni adımlar yola yazılır; ekran açmaz
  const t = turDurumu(s, b), il = gecilenIller(s).size;
  if (!t) return { k: 50, yazi: 'Yürüdükçe 81 ili gez', oran: null, il: 0 };
  // Yeni damganın haberi iki gün durur, sonra yerini sıradaki ile bırakır
  const haber = t.haber && `${GEZI_YER[t.haber.k]?.ad || durak(t.haber.k)?.ad} damgalandı`;
  if (!t.hedef) return { k: t.il, yazi: haber || '81 ili de gezdin', oran: 1, il };
  return { k: t.hedef, yazi: haber || `${yonelme(durak(t.hedef).ad)} ~${adimYaz(t.kalanAdim)} adım`, oran: t.oran, il };
}
export function bahceOzeti(d) {
  const n = d.sira * YATAK + d.acan; // Bahçem ekranındaki "bitkin büyüdü" sayısıyla aynı: biten bahçeler de sayılır
  if (n) return `${sayi(n)} bitki`;
  return d.simdiki ? `${d.simdiki.ad} ${d.simdiki.evre ? 'büyüyor' : 'ekili'}` : 'Bahçen tamam';
}
let son = { an: '', html: '' };
function ic() {
  const s = store.get(), b = anahtar(), t = turOzeti(s, b), d = bahceDurumu(s, b), isik = isikSaati(new Date().getHours());
  const h = varsayilanDonem(s, b), gun = h ? ozetle(s, h, b).kayit : 0, an = [t.k, t.yazi, t.il, (t.oran ?? -1).toFixed?.(2), d.toplam, isik, h, gun].join();
  if (an === son.an) return son.html;
  const ay = h ? AYLAR[+h.slice(5) - 1] : '';
  son = { an, html: `<button type="button" class="ks ks-tur" data-kesif="turkiye">${sahne(durak(t.k), 'kart')}${yazi('Türkiye turu', t.oran == null ? '' : t.yazi)}${AC}
      <span class="ks-dip">${t.oran == null ? '<span class="ks-hap">Yola çık</span>' : `<span class="ks-yol" aria-hidden="true"><i style="width:${Math.round(Math.max(0.03, Math.min(1, t.oran)) * 100)}%"></i></span>`}</span></button>
    <button type="button" class="ks" data-kesif="bahce">${resimli('bh-sahne', `kesif|${d.toplam}|${isik}`, () => bahceSvg({ bitkiler: d.bitkiler, konuklar: d.konuklar, isik, kesit: '0 148 380 436' }))}${yazi('Bahçem', bahceOzeti(d))}${AC}</button>
    ${h ? `<button type="button" class="ks" data-kesif="hikaye">${resimli('hy-sahne', `kesif-ay|${h.slice(5)}`, () => aySahnesi(+h.slice(5) - 1, { kesit: '30 250 320 368' }))}${yazi(`${ay} hikâyen`, `${gun} gün`)}${AC}</button>` : ''}` };
  return son.html;
}
export function doldur(yer) { yer.innerHTML = ic(); }
export function ac(x) {
  if (x === 'turkiye') import('./turkiyeEkran.js').then((m) => m.turkiyeAc());
  else if (x === 'bahce') import('./bahceEkran.js').then((m) => m.bahceAc());
  else if (x === 'hikaye') import('./hikayemEkran.js').then((m) => m.hikayemAc());
}
// Artı menüsündeki Türkiye turu kutusu (js/hizliEkle.js): sahne ve canlı bilgi
export function turKutusu(kutu) {
  const t = turOzeti();
  kutu.querySelector('.hz-sahne').innerHTML = sahne(durak(t.k), 'kart');
  kutu.querySelector('.hz-yazi span').textContent = t.yazi;
}
