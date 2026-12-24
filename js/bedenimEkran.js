// "Bedenim": beden işlerinin tek yeri (24 Aralık 2026). Ölçüm > Beden sekmesinde ve artı menüsünden açılan sayfada aynı içerik:
// giyinik manken ve tek büyük beden, ne kadar emin olduğumuz, markalarda bedenin (farkın nedeniyle), kilo verince beden, ve
// ürüne bak, Mağazadayım, Bedenimi bul, Asistana sor girişleri. Hesap js/bedenHesap.js, veri js/bedenEkran.js bedenim().
import { store } from './store.js';
import { ikon, esc, ondalik, sayfaAc, titret } from './ui.js';
import { simgeGlif, simgeKutusu } from './simgeler.js';
import { kayitModu } from './calc.js';
import { TAKMA_AD, KALIPLAR, OLCU_AD, OLCU_IYELIK, turler, turBirincil, yonelmeEki } from './beden.js';
import { bedenAdi, DERECE_METNI } from './bedenHesap.js';
import { bedenim, bedenAyari, cins, kalipSec, markaMonogram, giyimOlculeriHtml } from './bedenEkran.js';
import { turYolu, resim } from './bedenGorsel.js';

const KISA = 6; // ilk bakışta gösterilen marka
const TUR_AD = { ust: 'Üst giyimde', gomlek: 'Gömlekte', dis: 'Dış giyimde', pantolon: 'Pantolonda', jean: 'Jeanda', takim: 'Takımda', elbise: 'Elbisede' };

// ---------- Parçalar (saf; testlenir) ----------
export const turCipleri = (s, tur, attr = 'data-bd-tur') => `<div class="cip-sira bdn-turler" role="tablist" aria-label="Giysi türü">${turler(cins(s)).map((t) => `<button type="button" class="cip" role="tab" ${attr}="${t.id}" aria-selected="${t.id === tur}" aria-pressed="${t.id === tur}">${t.kisa}</button>`).join('')}</div>`;

// Komşu bedenler arasında yerin: üç harf, seninki dolu, olası ikinci beden çerçeveli
export function merdiven(genel) {
  const l = genel.dagilim.filter((x) => !/^yok-/.test(x.ad)).map((x) => ({ ...x, sira: bedenAdi(x.ad).sira })).sort((a, b) => a.sira - b.sira);
  const i = l.findIndex((x) => x.ad === genel.beden);
  if (i < 0 || l.length < 2) return '';
  const bas = Math.max(0, Math.min(i - 1, l.length - 3));
  return `<div class="bdn-merdiven" aria-hidden="true">${l.slice(bas, bas + 3).map((x) => `<span class="${x.ad === genel.beden ? 'sec' : x.ad === genel.ikinci && genel.derece === 'arada' ? 'olur' : ''}">${esc(x.ad)}</span>`).join('')}</div>`;
}
export function eminSozu(genel) {
  if (genel.derece === 'arada' && genel.ikinci) return `${esc(genel.ikinci)} de olabilir`;
  return genel.derece === 'zayif' ? DERECE_METNI.zayif : '';
}
const dayanakSozu = (b) => {
  const x = b.satirlar.find((m) => m.r.olcu && !m.yok)?.r || b.satirlar[0]?.r;
  if (!x?.olcu) return '';
  const v = b.vucut.olcu[x.olcu] ?? x.deger;
  const ta = b.vucut.tasinan?.[x.olcu];
  if (ta) return `${OLCU_IYELIK[x.olcu]} şimdi yaklaşık ${Math.round(v)} cm: ölçtüğünden beri ${ondalik(Math.abs(Math.round(ta.kilo)))} kilo ${ta.kilo < 0 ? 'verdin' : 'aldın'}`;
  return b.vucut.tahmini.includes(x.olcu) ? `Boy ve kilona göre ${OLCU_IYELIK[x.olcu].toLocaleLowerCase('tr')} yaklaşık ${Math.round(v)} cm` : `${OLCU_IYELIK[x.olcu]} ${ondalik(v)} cm, senin ölçün`;
};
// Sahne: manken ve büyük söz. secenek.kalip: gösterilen kalıp
export function sahneHtml(s, tur, b, { kalip = 'normal', ek = '' } = {}) {
  const g = b.genel;
  const ad = g?.beden;
  const soz = !g ? '<p class="bdn-ne">Önce bir ölçü</p>'
    : ad ? `<p class="bdn-tur">${TUR_AD[tur]}</p><p class="bdn-soz${uzunAd(ad) ? ' uzun' : ''}"><b data-birimsiz="beden harfi">${esc(ad)}</b>${g.numara ? `<span>${esc(g.numara)} beden</span>` : ''}</p>
        ${eminSozu(g) ? `<p class="bdn-emin">${eminSozu(g)}</p>` : ''}${merdiven(g)}<p class="bdn-dayanak">${dayanakSozu(b)}</p>`
      : `<p class="bdn-tur">${TUR_AD[tur]}</p><p class="bdn-ne">${g.yok === 'kucuk' ? 'Çoğu markanın en küçüğünden küçüksün' : 'Çoğu markanın en büyüğünden büyüksün'}</p><p class="bdn-dayanak">${dayanakSozu(b)}</p>`;
  return `<div class="bdn-sahne" data-bd-sahne="${tur}">
    <div class="bdn-manken${['pantolon', 'jean'].includes(tur) ? ' alt' : ''}">${resim(turYolu(s, tur, kalip))}</div>
    <div class="bdn-yazi">${soz}${ek}</div></div>`;
}
// W harfi geniştir: W42 üç harf ama dört harf kadar yer tutar
export const uzunAd = (ad) => ad.length > 3 || /^W/.test(ad);
const kalipCubugu = (kalip) => `<div class="bolumlu bdn-kalip" role="group" aria-label="Kalıp tercihi">${KALIPLAR.map((k) => `<button type="button" class="cip" data-bd-kalip="${k.id}" aria-pressed="${k.id === kalip}">${k.ad}</button>`).join('')}</div>`;

// Marka satırı: ad, farkın nedeni, sağda beden
export function markaSatiri(m) {
  const d = m.yok ? '<b class="yok">Yok</b>' : `<b data-birimsiz="beden harfi">${esc(m.beden)}</b>${m.ikinci ? `<small>ya da ${esc(m.ikinci)}</small>` : m.uzunluk ? `<small>boy ${esc(m.uzunluk)}</small>` : ''}`;
  return `<button type="button" class="bdn-marka${m.yok ? ' yok' : ''}" data-bd-marka="${esc(m.marka)}"><span class="bm-mono" aria-hidden="true" data-harf="${esc(markaMonogram(m.marka))}"></span>
    <span class="bdn-marka-ad"><b>${esc(m.marka)}</b>${m.neden || m.yaklasik ? `<span>${[m.neden, m.yaklasik ? 'yaklaşık' : ''].filter(Boolean).map(esc).join(', ')}</span>` : ''}</span><span class="bdn-beden">${d}</span></button>`;
}
// Marka seçici ("Bu ürüne bak" ve "Bedenimi bul" ortak): eşit ölçülü iki sütun, öndekiler üç satır, gerisi "Tüm markalar"da
// arama kutusuyla. satirlar: [{ marka, sag }] öne çıkma sırasıyla; sag = hücrenin sağında yazan beden (yoksa boş).
export const ONDE = 6;
const seciciHucre = (x, secili, oznitelik) => `<button type="button" class="msc-hucre" ${oznitelik}="${esc(x.marka)}" aria-pressed="${x.marka === secili}"><span>${esc(x.marka)}</span>${x.sag ? `<b data-birimsiz="beden harfi">${esc(x.sag)}</b>` : x.marka === secili ? ikon('tamam', 'k') : ''}</button>`;
export function markaSecici(satirlar, { secili = null, oznitelik, hepsiOznitelik } = {}) {
  let l = satirlar.slice(0, ONDE);
  const s = satirlar.find((x) => x.marka === secili);
  if (s && !l.includes(s)) l = [...l.slice(0, ONDE - 1), s];
  return `<section class="msc"><div class="msc-bas"><h3>Marka</h3>${satirlar.length > ONDE ? `<button type="button" class="metin-dugme" ${hepsiOznitelik}>Tüm markalar <i>${satirlar.length}</i></button>` : ''}</div>
    <div class="msc-izgara">${l.map((x) => seciciHucre(x, secili, oznitelik)).join('')}</div></section>`;
}
// "Tüm markalar" sayfası: üstte arama, altta A'dan Z'ye liste. Geri tuşu listeyi kapatır, seçim önceki ekrana döner.
export const tumMarkalarHtml = (satirlar, secili) => `<div class="msc msc-tum" data-msc><label class="msc-ara">${ikon('ara', 'k')}<input type="search" class="girdi" data-msc-ara placeholder="Marka ara" autocomplete="off" enterkeyhint="search" aria-label="Marka ara"></label>
    <div class="msc-izgara">${[...satirlar].sort((a, b) => a.marka.localeCompare(b.marka, 'tr')).map((x) => seciciHucre(x, secili, 'data-msc-sec')).join('')}</div>
    <div class="msc-yok" data-msc-yok hidden><b>Bu marka henüz yok</b><p>Ürünün ölçüsünü yazarsan yine bedenini bulurum.</p></div></div>`;
export function tumMarkalarAc(satirlar, { secili = null, sec }) {
  const { sayfa, kapat } = sayfaAc({ baslik: 'Tüm markalar', sinif: 'tam-boy beden-sayfa msc-sayfa as as-beden', icerik: tumMarkalarHtml(satirlar, secili) });
  sayfa.addEventListener('input', (e) => {
    if (!e.target.matches('[data-msc-ara]')) return;
    let n = 0;
    for (const d of sayfa.querySelectorAll('.msc-hucre')) { d.hidden = !markaUyar(d.dataset.mscSec, e.target.value); n += d.hidden ? 0 : 1; }
    sayfa.querySelector('[data-msc-yok]').hidden = n > 0;
  });
  sayfa.addEventListener('click', (e) => { const x = e.target.closest('[data-msc-sec]'); if (x) { titret(6); kapat(); sec(x.dataset.mscSec); } });
}
// Arama: büyük küçük harf, Türkçe harf, boşluk ve okunduğu gibi yazım ("lakost", "piyer kardin") fark etmez (saf)
const sade = (x) => String(x || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f'’.&\s-]/g, '').replace(/ı/g, 'i').replace(/ph/g, 'f').replace(/ck|c|q/g, 'k').replace(/w/g, 'v').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');
const fark1 = (a, b) => { // en çok bir harf farkı (ekle, sil, değiştir)
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
};
export function markaUyar(marka, aranan) {
  const q = sade(aranan);
  if (!q) return true;
  const adlar = [marka, ...(TAKMA_AD[marka] || [])].map(sade);
  if (adlar.some((a) => a.includes(q))) return true;
  return q.length >= 4 && adlar.some((a) => { for (let n = q.length - 1; n <= q.length + 1; n++) if (fark1(q, a.slice(0, n))) return true; return false; });
}
export function markaListesi(b, { sayi = KISA } = {}) {
  // İlk bakışta bedeni olan markalar; olmayanlar bütün listede
  const uyan = b.satirlar.filter((m) => !m.yok), l = [...uyan, ...b.satirlar.filter((m) => m.yok)];
  return l.slice(0, sayi).map(markaSatiri).join('');
}
// Tek adım: sonucu en çok kesinleştirecek şey
function kesinHtml(s, b) {
  if (kayitModu(s.profil)) return '';
  const giris = (attr, simge, baslik, alt) => `<button type="button" class="bdn-kesin" ${attr}>${simgeGlif(simge, 34)}<span><b>${baslik}</b><small>${alt}</small></span>${ikon('sag', 'k')}</button>`;
  if (!bedenAyari(s).bul && turBirincil(b.genel.tur, cins(s)).some((m) => b.vucut.tahmini.includes(m) && !(m === 'pantolonBel' && !b.vucut.tahmini.includes('karin')))) return giris('data-bedenimi-bul', 'aski', 'Bedenimi bul', 'Giydiğin bir bedeni söyle, netleşsin');
  if (b.kesin) return giris(`data-bd-olc="${b.kesin.olcu}"`, 'olcu', `${OLCU_AD_BELIRT[b.kesin.olcu] || OLCU_AD[b.kesin.olcu]} ölç`, b.vucut.tasinan?.[b.kesin.olcu] ? 'Kilon değişti, eski ölçün kaldı' : 'Bedenin en çok bununla kesinleşir');
  return '';
}
const OLCU_AD_BELIRT = { gogus: 'Göğsünü', bel: 'Belini', pantolonBel: 'Pantolon belini', kalca: 'Kalçanı', boyun: 'Boynunu' };
function sonrakiHtml(s, b) {
  const p = s.profil || {}, n = b.sonraki;
  if (!n || !(p.hedefKilo > 0) || n.kilo < p.hedefKilo || p.kilo <= p.hedefKilo) return '';
  return `<button type="button" class="bdn-sonraki" data-bd-takvim>${simgeKutusu('kilo', 40)}<span><b>${n.kilo} kiloda ${esc(yonelmeEki(n.beden))} inersin</b><small>${n.fark} kilo kaldı</small></span>${ikon('sag', 'k')}</button>`;
}
const KUTULAR = [
  ['data-bd-urun', 'canta', 'Bu ürüne bak', 'Markayı seç, bedenini söyleyeyim', '#FF9A76', '#F2553A'],
  ['data-bd-magaza', 'ortak', 'Mağazadayım', 'Kabine girerken bedenlerin', '#6EEAA8', '#20A866'],
  ['data-bedenimi-bul', 'aski', 'Bedenimi bul', 'Kalıp, şekil, giydiğin beden', '#CDB0FF', '#8A5CF0'],
  ['data-bd-sor', 'yardim', 'Asistana sor', 'Aklına takılanı yaz', '#7CC4FF', '#2F7FEA'],
];
const kutular = (s) => `<div class="pl-kutular bdn-kutular">${KUTULAR.filter(([a]) => a !== 'data-bedenimi-bul' || !kayitModu(s.profil)).map(([a, g, ad, alt, r1, r2]) => `<button type="button" class="pl-kutu-d rk" style="--r1:${r1};--r2:${r2}" ${a}>${simgeGlif(g, 32)}<b>${ad}</b><span>${alt}</span></button>`).join('')}</div>`;

export function bedenimHtml(s, { tur = 'ust', sekme = false } = {}) {
  const a = bedenAyari(s), kalip = a.kalipTur[tur] || a.kalip || 'normal';
  const b = bedenim(tur, s);
  const uyan = b.satirlar.filter((m) => !m.yok).length;
  return `<section class="${sekme ? 'gok ' : ''}bdn" ${sekme ? 'data-gok="olcum" ' : ''}data-beden-kart>
      ${turCipleri(s, tur)}
      ${sahneHtml(s, tur, b, { kalip })}
      ${b.genel ? kalipCubugu(kalip) : ''}
    </section>
    ${b.genel ? kesinHtml(s, b) : `<button type="button" class="dugme tam" data-bd-olc="${ilkOlcu(s, tur)}">${OLCU_AD_BELIRT[ilkOlcu(s, tur)]} ölç</button>`}
    ${b.satirlar.length ? `<section class="kart duz bdn-markalar" data-bd-markalar><div class="kart-bas"><h2>Markalarda bedenin</h2></div>
      ${markaListesi(b)}
      <button type="button" class="dugme ikincil-d tam" data-beden-ac="${tur}">${b.satirlar.length} markanın hepsi</button></section>` : ''}
    ${uyan ? sonrakiHtml(s, b) : ''}
    ${kutular(s)}
    ${sekme ? '' : giyimOlculeriHtml(s)}`;
}
const ilkOlcu = (s, tur) => (['pantolon', 'jean'].includes(tur) ? (cins(s) === 'k' ? 'kalca' : 'pantolonBel') : 'gogus');

// ---------- Bağlama ----------
// el: içeriğin kabı. Sekme ve sayfa aynı işleyiciyi kullanır; ölçü ya da ayar değişince yeniden çizer.
export function bedenimBagla(el, { tur = 'ust', sekme = false } = {}) {
  const d = { tur, sekme };
  const B = () => import('./bedenEkran.js');
  const ciz = () => {
    const kay = el.querySelector('.bdn-turler')?.scrollLeft || 0;
    el.innerHTML = bedenimHtml(store.get(), d);
    const c = el.querySelector('.bdn-turler'), sec = c?.querySelector('[aria-pressed="true"]');
    if (!c || !sec) return;
    c.scrollLeft = kay;
    // Seçili tür görünür kalsın (yalnız satır kayar, sayfa oynamaz)
    const g = () => { const sol = sec.offsetLeft - c.offsetLeft; if (sol < c.scrollLeft + 14 || sol + sec.offsetWidth > c.scrollLeft + c.clientWidth - 14) c.scrollLeft = sol - (c.clientWidth - sec.offsetWidth) / 2; };
    if (c.clientWidth) g(); else globalThis.requestAnimationFrame?.(g);
  };
  el.addEventListener('click', (e) => {
    const x = (sec) => e.target.closest(sec);
    const dur = () => e.stopPropagation(); // sekmede vucut.js'in kendi tıklamasına gitmesin
    if (x('[data-bd-tur]')) { dur(); d.tur = x('[data-bd-tur]').dataset.bdTur; titret(6); ciz(); return; }
    if (x('[data-bd-kalip]')) { dur(); kalipSec(d.tur, x('[data-bd-kalip]').dataset.bdKalip); titret(6); ciz(); return; }
    if (x('[data-bd-marka]')) { dur(); const marka = x('[data-bd-marka]').dataset.bdMarka; B().then((m) => m.bedenAsistaniAc({ tur: d.tur, marka })); return; }
    if (x('[data-beden-ac]')) { dur(); B().then((m) => m.bedenAsistaniAc({ tur: d.tur })); return; }
    if (x('[data-bedenimi-bul]')) { dur(); B().then((m) => m.bedenimiBulAc({ tur: d.tur })); return; }
    if (x('[data-bd-urun]')) { dur(); B().then((m) => m.urunBakAc(d.tur)); return; }
    if (x('[data-bd-magaza]')) { dur(); B().then((m) => m.magazaAc()); return; }
    if (x('[data-bd-sor]')) { dur(); B().then((m) => m.bedenSohbetiAc()); return; }
    if (x('[data-bd-takvim]')) { dur(); B().then((m) => m.bedenTakvimiAc({ tur: d.tur })); return; }
    if (x('[data-bd-olc]')) { dur(); const id = x('[data-bd-olc]').dataset.bdOlc; import('./views/vucut.js').then((m) => m.bolgeAc(id)); return; }
    B().then((m) => m.olcuTikla(e.target));
  });
  const birak = store.dinle(() => { if (el.isConnected) ciz(); else birak(); });
  ciz();
}
// Bütün beden kısayolları buraya açılır (artı menüsü, İlerleme, Daha, Mebran)
export function bedenimAc({ tur = 'ust' } = {}) {
  const { sayfa } = sayfaAc({ baslik: 'Bedenim', sinif: 'tam-boy bdn-sayfa as as-beden', icerik: '<div class="yigin" data-bedenim></div>' });
  bedenimBagla(sayfa.querySelector('[data-bedenim]'), { tur });
}
