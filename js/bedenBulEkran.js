// Mezurasız "Bedenimi bul" akışı (docs/tasarim/BEDEN_BUL.md): 3 adımlı alt sayfa. (1) kalıp, (2) vücut şekli,
// (3) her giysi türünde markalarda beden. Boy, kilo, yaş ve cinsiyet profilden gelir, yeniden sorulmaz.
// Tahmin js/bedenTahmin.js'te (ANSUR II); öneri motoru değişmedi: bedenEkran.oner, tahminle dolan ölçüleri kullanır.
// Beden asistanından ve Ölçüm > Bedenim kartından tembel yüklenir (bedenEkran.bedenimiBulAc).
// Siluetler bu dosyada çizildi (yandan karın, önden gövde ve kalça); başka bir sitenin çizimi kullanılmadı.
import { store } from './store.js';
import { sayfaAc, ikon, esc, ondalik, ondalikSabit, titret, bildir } from './ui.js';
import { KALIPLAR, TURLER, OLCU_AD } from './beden.js';
import { SEKILLER, BILMIYORUM, sekilSorulari, TAHMIN_OLCULERI } from './bedenTahmin.js';
import { kisaAd } from './bedenTakvimEkran.js';
import { oner, tumTablolar, favoriler, cins, bedenAyari, olculerTahminli, profilTahmini, bulKaydet, bulKaldir, olcuFarki } from './bedenEkran.js';

export const ADIM_SAYISI = 3;
const buyukHarf = (x) => x.replace(/^./, (c) => c.toLocaleUpperCase('tr'));

// ---------- Siluetler (saf; satır içi SVG) ----------
// Ortak: gövde soluk dolgu + ince çizgi; sorulan yer mezura yayıyla işaretli (seçili seçenekte vurgulu).
const svg = (govde, yay, etiket, kutu = '0 0 44 58') => `<svg class="bb-siluet" viewBox="${kutu}" aria-hidden="true" data-siluet="${etiket}"><path class="bb-govde" d="${govde}"/><path class="bb-yay" d="${yay}"/></svg>`;
const n = (x) => Math.round(x * 10) / 10;
// Yandan karın: sırt hafif kavisli, ön çizgide göğüs ve karın; karın kontrol noktası seçeneğe göre öne çıkar
export const KARIN_CX = { duz: 26, orta: 30.5, siskin: 35.5 };
export function karinSiluet(id) {
  const cx = KARIN_CX[id] ?? KARIN_CX.orta;
  const tepe = n((50 + 6 * cx) / 8); // ön eğrinin en dış noktası (t = 0,5; y ≈ 32,5)
  const govde = `M15 2L21 2C22 6 27 8 27 14C27 18 26 20 26 22C${cx} 26 ${cx} 38 24 46C23 49 24 52 24 56L13 56C11 50 12 44 12 38C11 28 12 16 14 8C15 5 15 3 15 2Z`;
  return svg(govde, `M12 33Q${n((12 + tepe) / 2)} 37.5 ${tepe} 32.5`, `karin-${id}`);
}
// Önden gövde: yarı genişlikler [omuz, göğüs, bel, kalça] (cm değil, çizim birimi)
export const ON_OLCU = {
  gogus: { dar: [11, 9.5, 9, 10.5], orta: [14, 13, 11.5, 12.5], genis: [17.5, 17, 15, 15] },
  kalca: { dar: [12, 10.5, 9, 11], orta: [12.5, 11.5, 10, 14.5], genis: [13, 12, 11, 18.5] },
};
function onGovde([S, C, W, H]) {
  const r = (d) => n(22 + d), l = (d) => n(22 - d);
  return `M${l(3)} 2L${r(3)} 2C${r(3)} 5 ${r(S - 4)} 6 ${r(S)} 9C${r(S + 0.8)} 11 ${r(C)} 14 ${r(C)} 18C${r(C)} 25 ${r(W)} 28 ${r(W)} 34`
    + `C${r(W)} 39 ${r(H)} 42 ${r(H)} 47C${r(H)} 51 ${r(H - 1.5)} 53 ${r(H - 1.5)} 56L${l(H - 1.5)} 56C${l(H - 1.5)} 53 ${l(H)} 51 ${l(H)} 47`
    + `C${l(H)} 42 ${l(W)} 39 ${l(W)} 34C${l(W)} 28 ${l(C)} 25 ${l(C)} 18C${l(C)} 14 ${l(S + 0.8)} 11 ${l(S)} 9C${l(S - 4)} 6 ${l(3)} 5 ${l(3)} 2Z`;
}
export function onSiluet(soru, id) {
  const o = (ON_OLCU[soru] || ON_OLCU.gogus)[id] || ON_OLCU[soru].orta;
  const [, C, , H] = o;
  const yay = soru === 'kalca' ? `M${n(22 - H + 0.4)} 46Q22 51.5 ${n(22 + H - 0.4)} 46` : `M${n(22 - C + 0.3)} 20Q22 25 ${n(22 + C - 0.3)} 20`;
  return svg(onGovde(o), yay, `${soru}-${id}`);
}
export const siluet = (soru, id) => (soru === 'karin' ? karinSiluet(id) : onSiluet(soru, id));
// Kalıp: aynı gövde (kesik çizgi) üstünde dar, normal ve rahat tişört
const TISORT = 'M8.6 3.5 4 6l1.9 3.6 2.1-1V20.5h8V8.6l2.1 1L20 6l-4.6-2.5c-.6 1.3-1.9 2.1-3.4 2.1s-2.8-.8-3.4-2.1Z';
export const KALIP_EN = { dar: 0.86, normal: 1, rahat: 1.18 };
export function kalipSiluet(id) {
  const sx = KALIP_EN[id] ?? 1;
  return `<svg class="bb-siluet bb-kalip-siluet" viewBox="0 0 48 48" aria-hidden="true" data-siluet="kalip-${id}">
    <path class="bb-beden" d="M20.5 8.5C19 9.5 18.5 11 18.5 13V44H29.5V13C29.5 11 29 9.5 27.5 8.5"/>
    <path class="bb-tisort" transform="translate(24 1) scale(${n(2 * sx)} 2) translate(-12 0)" d="${TISORT}"/></svg>`;
}

// ---------- Durum ----------
// d: { adim: 1..3, kalip, karin, gogus | kalca } ('bilmiyorum' = orta)
export function bulBaslangic(s = store.get()) {
  const a = bedenAyari(s);
  const d = { adim: 1, kalip: a.kalip || 'normal' };
  for (const soru of sekilSorulari(cins(s))) d[soru] = a.bul?.[soru] || BILMIYORUM;
  return d;
}
export const bulSekli = (s, d) => Object.fromEntries(sekilSorulari(cins(s)).map((soru) => [soru, d[soru] || BILMIYORUM]));
// Seçimleri kaydetmeden önce sonucu göstermek için: aynı durum, bul ve kalıp seçimle değişmiş
const varsayim = (s, d) => ({ ...s, beden: { ...(s.beden || {}), kalip: d.kalip, bul: bulSekli(s, d) } });

// Her giysi türünde en çok 3 marka: önce favoriler (sırasıyla), sonra öbür markalar (ada göre), en son genel tablolar
export function bulSonuclari(s, d) {
  const s2 = varsayim(s, d);
  const c = cins(s2);
  const favs = favoriler(s2);
  const tablolar = tumTablolar(s2).filter((t) => t.cins === c);
  const sira = (t) => (favs.includes(t.marka) ? favs.indexOf(t.marka) : t.standart ? 1e4 : 1e3);
  return TURLER.map((tur) => {
    const l = tablolar.filter((t) => t.tur === tur.id).sort((a, b) => sira(a) - sira(b) || a.marka.localeCompare(b.marka, 'tr'));
    return { tur, hucreler: l.slice(0, 3).map((t) => { const r = oner(t, s2); return { t, r, f: olcuFarki(t, s2, r) }; }) };
  });
}

// ---------- Adım parçaları (saf; testlenir) ----------
const ilerleme = (adim) => `<div class="bb-ilerleme" role="progressbar" aria-valuemin="1" aria-valuemax="${ADIM_SAYISI}" aria-valuenow="${adim}" aria-label="Adım ${adim} / ${ADIM_SAYISI}">${Array.from({ length: ADIM_SAYISI }, (_, i) => `<span class="${i < adim ? 'dolu' : ''}"></span>`).join('')}</div>`;
const KALIP_ALT = { dar: 'Vücuda oturan', normal: 'Ne dar ne bol', rahat: 'Bol, rahat' };
const SORU = {
  karin: { baslik: 'Karnın', yon: 'yandan' },
  gogus: { baslik: 'Göğsün', yon: 'önden' },
  kalca: { baslik: 'Kalçan', yon: 'önden' },
};

export function kalipAdimi(d) {
  return `<h3 class="bb-baslik">Kıyafetlerin nasıl otursun?</h3>
    <div class="bb-secenekler" role="radiogroup" aria-label="Kalıp tercihi">${KALIPLAR.map((k) => `<button type="button" class="bb-secenek" role="radio" aria-checked="${k.id === d.kalip}" data-bb-kalip="${k.id}">${kalipSiluet(k.id)}<b>${k.ad}</b><small>${KALIP_ALT[k.id] || ''}</small></button>`).join('')}</div>`;
}
export function sekilAdimi(s, d) {
  const sorular = sekilSorulari(cins(s)).map((soru) => {
    const sec = d[soru] || BILMIYORUM;
    return `<section class="bb-soru" data-bb-soru="${soru}"><p class="bb-soru-ad"><b>${SORU[soru].baslik}</b> <span>${SORU[soru].yon}</span></p>
      <div class="bb-secenekler" role="radiogroup" aria-label="${SORU[soru].baslik}">${SEKILLER[soru].map((x) => `<button type="button" class="bb-secenek" role="radio" aria-checked="${x.id === sec}" data-bb-sekil="${soru}" data-deger="${x.id}">${siluet(soru, x.id)}<b>${x.ad}</b></button>`).join('')}</div>
      <button type="button" class="cip bb-bilmiyorum" aria-pressed="${sec === BILMIYORUM}" data-bb-sekil="${soru}" data-deger="${BILMIYORUM}">Bilmiyorum</button></section>`;
  }).join('');
  return `<h3 class="bb-baslik">Vücudun nasıl?</h3>
    <p class="ikincil kucuk bb-not">Aynı boy ve kilodaki insanlara göre. Emin değilsen “Bilmiyorum” de.</p>${sorular}`;
}
// Profil satırı: "Boy 180 cm · Kilo 85,0 kg · 35 yaş, profilinden" (ara nokta yalnız görsel ayraç; kilo bir ondalık)
const AYRAC = '<span class="oo-ayrac" aria-hidden="true">·</span>';
export const profilSatiri = (p) => [`Boy ${esc(ondalik(p.boy))} cm`, `Kilo ${esc(ondalikSabit(p.kilo))} kg`, `${esc(p.yas)} yaş, profilinden`].map((x) => `<span>${x}</span>`).join(` ${AYRAC} `);
export const TAHMIN_UYARI = 'Bunlar tahmin; mezurayla ölçersen kesinleşir.';
// Bütün ölçüler mezurayla girilmişse tahmin kullanılmaz; sonuç yine gösterilir
export const OLCULU_NOT = 'Ölçülerinin hepsi mezurayla girilmiş; tahmine gerek kalmadı.';
// Mezurayla girilen ölçüye göre beden, boy ve kilodan çıkan standarttan küçükse (bedenEkran.olcuFarki) tek cümle
export const FARK_NOT = 'Mezuran, boy ve kilona göre standart bedenden küçük diyor; ölçünle olanı al.';
const hucreHtml = ({ t, r, f }) => {
  const yok = r.durum === 'yok' || r.durum === 'olcuYok';
  // Hücrede kısa ad ("4XL (58)" → "4XL"); tam ad aria-label'da
  const ek = r.durum === 'arada' && !r.arada?.yok ? `ya da ${kisaAd(r.arada.kucuk === r.beden ? r.arada.buyuk : r.arada.kucuk)}` : r.uzunluk ? `boy ${r.uzunluk}` : '';
  return `<span class="bb-hucre${yok ? ' yok' : ''}" role="cell"><small class="bb-marka">${esc(t.standart ? 'Genel' : t.marka)}</small><b data-birimsiz="beden harfi" aria-label="${esc(yok ? 'Yok' : r.beden)}">${esc(yok ? 'Yok' : kisaAd(r.beden))}</b>${ek ? `<small class="bb-ek">${esc(ek)}</small>` : ''}${f ? `<small class="bb-ek bb-standart" data-bb-standart>standart ${esc(f.standart)}${f.ustu ? '+' : ''}</small>` : ''}</span>`;
};
export function sonucAdimi(s, d) {
  const p = s.profil || {};
  const s2 = varsayim(s, d);
  const tahmin = profilTahmini(s2);
  if (tahmin?.durum === 'hamile') return '<h3 class="bb-baslik">Şimdilik mezurayla</h3><p class="ikincil" data-bb-hamile>Hamilelikte vücut ölçüleri hızla değişir; tahmin yapmıyorum. Mezurayla ölçmek en doğrusu.</p>';
  if (tahmin?.durum !== 'tamam') return '<h3 class="bb-baslik">Profilin eksik</h3><p class="ikincil" data-bb-eksik>Tahmin için profilinde boy, kilo ve yaş olmalı.</p>';
  const satirlar = bulSonuclari(s, d).filter((x) => x.hucreler.length);
  const { olcu, tahmini } = olculerTahminli(s2);
  const farkVar = satirlar.some((x) => x.hucreler.some((h) => h.f));
  const yalnizFark = farkVar && !tahmini.length; // bütün ölçüler mezurayla: tek not, fark notu
  const olculer = TAHMIN_OLCULERI.map((m) => `<div class="bb-olcu${tahmini.includes(m) ? ' tahmini' : ''}"><dt>${esc(buyukHarf(OLCU_AD[m]))}</dt><dd>${tahmini.includes(m) ? '≈' : ''}${ondalik(olcu[m])} cm</dd></div>`).join('');
  return `<h3 class="bb-baslik">Bedenin</h3>
    <p class="bb-profil" data-bb-profil>${profilSatiri(p)}</p>
    <p class="kucuk bb-not${yalnizFark ? ' bb-fark' : ''}" data-bb-uyari${yalnizFark ? ' data-bb-fark' : ''}>${ikon(yalnizFark ? 'mezura' : 'bilgi', 'k')}<span>${tahmini.length ? TAHMIN_UYARI : farkVar ? FARK_NOT : OLCULU_NOT}${tahmini.length && tahmin.aralikDisi ? ' Profilin, tahminin dayandığı verinin dışında; güven düşük.' : ''}</span></p>
    ${farkVar && tahmini.length ? `<p class="kucuk bb-not bb-fark" data-bb-fark>${ikon('mezura', 'k')}<span>${FARK_NOT}</span></p>` : ''}
    ${satirlar.length ? `<div class="kart duz bb-tablo" role="table" aria-label="Giysi türlerinde bedenin">${satirlar.map((x) => `<div class="bb-satir" role="row" data-bb-tur="${x.tur.id}"><span class="bb-tur" role="rowheader">${esc(x.tur.kisa)}</span>${x.hucreler.map(hucreHtml).join('')}</div>`).join('')}</div>`
      : '<div class="bos-durum" data-bb-tablo-yok>Bu bölümde henüz hazır beden tablosu yok. Tahmini ölçülerinle ürünün tablosuna bakabilir ya da kendi tablonu ekleyebilirsin.</div>'}
    <p class="bolum-baslik">Ölçülerin${tahmini.length ? ' <span class="kucuk ikincil">≈ tahmini</span>' : ''}</p>
    <dl class="bb-olculer">${olculer}</dl>`;
}
export function bulAdimHtml(s, d) {
  const a = bedenAyari(s);
  const govde = d.adim === 1 ? kalipAdimi(d) : d.adim === 2 ? sekilAdimi(s, d) : sonucAdimi(s, d);
  const sonAdim = d.adim === ADIM_SAYISI;
  const kaydedilir = sonAdim && profilTahmini(varsayim(s, d))?.durum === 'tamam';
  const ileri = sonAdim ? (kaydedilir ? `<button type="button" class="dugme" data-bb-kaydet>${ikon('tamam', 'k')} Kaydet</button>` : '')
    : `<button type="button" class="dugme" data-bb-ileri>${d.adim === 2 ? 'Bedenimi göster' : 'Devam'}</button>`;
  return `${ilerleme(d.adim)}
    <div class="bb-adim" data-bb-adim="${d.adim}">${govde}</div>
    <div class="bb-eylem">${d.adim > 1 ? '<button type="button" class="dugme ikincil-d" data-bb-geri>Geri</button>' : ''}${ileri}</div>
    ${sonAdim && a.bul ? '<button type="button" class="metin-dugme bb-kaldir" data-bb-kaldir>Tahmini kaldır</button>' : ''}`;
}

// ---------- Alt sayfa ----------
export function bedenBulAc({ sonra } = {}) {
  const d = bulBaslangic();
  const { sayfa, kapat } = sayfaAc({ baslik: 'Bedenimi bul', sinif: 'bb-sayfa', icerik: '<div class="yigin" data-bb></div>' });
  const kok = sayfa.querySelector('[data-bb]');
  const ciz = (basaDon = false) => {
    kok.innerHTML = bulAdimHtml(store.get(), d);
    if (basaDon) sayfa.querySelector('.sayfa-govde')?.scrollTo(0, 0);
  };
  kok.addEventListener('click', (e) => {
    const x = (sec) => e.target.closest(sec);
    if (x('[data-bb-kalip]')) { d.kalip = x('[data-bb-kalip]').dataset.bbKalip; titret(8); ciz(); return; }
    if (x('[data-bb-sekil]')) { const b = x('[data-bb-sekil]'); d[b.dataset.bbSekil] = b.dataset.deger; titret(8); ciz(); return; }
    if (x('[data-bb-ileri]')) { d.adim = Math.min(ADIM_SAYISI, d.adim + 1); ciz(true); return; }
    if (x('[data-bb-geri]')) { d.adim = Math.max(1, d.adim - 1); ciz(true); return; }
    if (x('[data-bb-kaydet]')) {
      bulKaydet({ kalip: d.kalip, sekil: bulSekli(store.get(), d) });
      titret(15); bildir('Bedenlerin kaydedildi'); kapat(); sonra?.(); return;
    }
    if (x('[data-bb-kaldir]')) { bulKaldir(); bildir('Tahmin kaldırıldı'); kapat(); sonra?.(); }
  });
  ciz();
}
