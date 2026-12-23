// Bugün'ün sonundaki resimli geçişler: Türkiye turu, bahçe, ayın hikâyesi. Yazısız (ad ekran okuyucuda); tembel yüklenir.
import { store, anahtar } from './store.js';
import { AYLAR } from './ui.js';
import { bahceDurumu } from './bahce.js';
import { bitkiSvg, isikSaati, gokRengi } from './bahceCizim.js';
import { turDurumu, durak, YOLLAR } from './turkiyeRota.js';
import { sahne } from './turkiyeCizim.js';
import { aySahnesi } from './hikayemCizim.js';
import { varsayilanDonem } from './hikayem.js';

let son = { an: '', html: '' };
function ic() {
  const s = store.get(), b = anahtar(), t = turDurumu(s, b), d = bahceDurumu(s, b), isik = isikSaati(new Date().getHours());
  const k = t ? (t.sonraki ? t.sonraki.k : t.yol.d.at(-1)) : YOLLAR[0].d.at(-1), one = [...d.bitkiler].filter((x) => x.evre === 4).slice(-2), g = d.simdiki;
  const h = varsayilanDonem(s, b), an = [k, d.toplam, isik, h].join();
  if (an !== son.an) son = { an, html: `<button type="button" data-kesif="turkiye" aria-label="Türkiye turu">${sahne(durak(k), 'dikey')}</button>
    <button type="button" data-kesif="bahce" class="ks-bahce ks-${isik}" style="--gok:${gokRengi(isik)}" aria-label="Bahçem">${[one[0]?.tur || 'papatya', g?.tur || 'lale', one[1]?.tur || 'lavanta'].map((x) => bitkiSvg(x, 4)).join('')}</button>${h ? `<button type="button" data-kesif="hikaye" aria-label="${AYLAR[+h.slice(5) - 1]} hikâyen">${aySahnesi(+h.slice(5) - 1, { kesit: '60 260 300 380' })}</button>` : ''}` };
  return son.html;
}
export function doldur(yer) { yer.innerHTML = ic(); }
export function ac(x) {
  if (x === 'turkiye') import('./turkiyeEkran.js').then((m) => m.turkiyeAc());
  else if (x === 'bahce') import('./bahceEkran.js').then((m) => m.bahceAc());
  else if (x === 'hikaye') import('./hikayemEkran.js').then((m) => m.hikayemAc());
}
