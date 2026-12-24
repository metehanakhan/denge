// Z6-F4 "Bu ürüne bak" ekranları (ANA_PLAN §3.4): 2 sayı ana sekmesi, metin yapıştır sekmesi, sonuç, kalıp kartı ve
// referans kıyafet ekleme. Hesaplar js/bedenUrun.js'te (saf). Beden asistanından (bedenEkran.js) tembel yüklenir.
// "Ekran görüntüsü" sekmesi bu fazda yok (ML Kit için yeni Capacitor eklentisi gerekir, Z1c); boş ya da "yakında"
// sekmesi de konmaz.
// 24 Aralık 2026: önce öneri. Tür ve marka seçilir seçilmez bedenin yazar (bilinen ya da tahmin edilen ölçünle); sayı girmek ve
// tablo yapıştırmak "Ürünün kendi ölçüsüyle bak" altında, isteyene.
// baglam(): { vucut, tahmini, kalip, esnek } işlevi beden asistanından gelir (vücut ölçüleri, türün kalıp ve kumaş tercihi);
// tür başına kalıp ve kumaş buradan okunur.
import { store } from './store.js';
import { sayfaAc, ikon, esc, ondalik, bildir, titret } from './ui.js';
import { kocKarti } from './kocKarti.js';
import { KALIPLAR } from './beden.js';
import {
  UB_TURLER, ubGrup, IKI_ALAN, ikiSayiSonuc, metinSonuc, REF_ALANLAR, referanslar, referansEkle, payListesi, paySozu, uyum, bedenKartlari, enYakinSozu, tabloEksigi,
} from './bedenUrun.js';
import { bedenim, favoriler } from './bedenEkran.js';
import { turCipleri, markaSatiri, eminSozu, uzunAd, markaSecici, tumMarkalarAc } from './bedenimEkran.js';
import { turYolu, esyaYolu, kalipYolu, resim } from './bedenGorsel.js';
import { PANTOLON_KALIPLARI, kalipBul, kalipRozetleri, METIN } from './pantolonKalip.js';

const OLCU_BASLIK = { gogus: 'Göğüs', bel: 'Bel', kalca: 'Kalça', boy: 'Boy', icBacak: 'İç bacak', disBacak: 'Dış bacak', uyluk: 'Uyluk', paca: 'Paça', onAg: 'Ön ağ', omuz: 'Omuz', kol: 'Kol', boyun: 'Yaka' };
const buyukHarf = (s) => s.replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const kalipAd = (id) => (KALIPLAR.find((k) => k.id === id)?.ad || 'Normal').toLocaleLowerCase('tr');

// ---------- Sonuç parçaları (saf; testlenir) ----------
// Satır: "Göğüs +1 cm (tam olur)". Etiket metinle de yazılır; simge yalnız yardımcı (renk tek başına değil).
// Satırın altında fark göstergesi: ortada "tam" bölgesi, iğne ürünün senin kıyafetinden (ya da ölçünden) farkı. Bölge
// sınırları bedenEslestir.farkEtiketi'nin eşikleriyle aynı (±1,5 tam, ±4 "biraz"); ölçek ±8 cm, dışı uçta kalır. Yalnız gösterim.
const GOSTERGE = { tam: 1.5, biraz: 4, uc: 8 };
const UZUN = ['boy', 'icBacak', 'kol', 'onAg', 'disBacak'];
function farkGostergesi(x) {
  const yuzde = (d) => Math.round(((Math.max(-GOSTERGE.uc, Math.min(GOSTERGE.uc, d)) + GOSTERGE.uc) / (2 * GOSTERGE.uc)) * 1000) / 10;
  const [eksi, arti] = UZUN.includes(x.olcu) ? ['kısa', 'uzun'] : ['dar', 'bol'];
  const ton = Math.abs(x.fark) <= GOSTERGE.tam ? 'tam' : Math.abs(x.fark) <= GOSTERGE.biraz ? 'biraz' : 'cok';
  const bant = (a) => `left:${yuzde(-a)}%;width:${Math.round((yuzde(a) - yuzde(-a)) * 10) / 10}%`;
  return `<span class="ub-gosterge ${ton}" aria-hidden="true"><span class="ub-g-yol"><i class="ub-g-biraz" style="${bant(GOSTERGE.biraz)}"></i><i class="ub-g-tam" style="${bant(GOSTERGE.tam)}"></i><b class="ub-g-igne" style="left:${yuzde(x.fark)}%"></b></span><span class="ub-g-uc"><span>${eksi}</span><span>${arti}</span></span></span>`;
}
// tekSayi: boşluğu üstteki kutuda yazan ölçüler; satırda ikinci bir sayı olmaz, çubuk yalnız yerini gösterir
export function satirlarHtml(satirlar, tekSayi = []) {
  return `<ul class="ub-satirlar">${satirlar.map((x) => {
    const tam = x.etiket === 'tam olur';
    return `<li class="ub-satir ${tam ? 'tam' : 'fark'}" data-ub-satir="${x.olcu}">${ikon(tam ? 'tamam' : 'bilgi', 'k')}<span class="ub-satir-yazi"><span><b>${esc(buyukHarf(x.ad))}${tekSayi.includes(x.olcu) ? '' : ` ${esc(x.sayi)} cm`}</b> <span class="ub-etiket">(${esc(x.etiket)})</span></span>${farkGostergesi(x)}</span></li>`;
  }).join('')}</ul>`;
}
// Neyle karşılaştırıldı (tek ikincil satır, ≤ 60 karakter)
export function kaynakSatiri(ref, grup) {
  if (!ref) return '';
  if (ref.kaynak === 'referans') return `${esc(ref.ad)} ile karşılaştırdım`;
  // "Bedenimi bul" tahmini: satırın başında küçük "Tahmini" rozeti (metin ≤ 60 karakter kalır)
  return `${ref.tahmini ? '<span class="rozet bb-tahmini" data-tahmini-rozet>Tahmini ölçü</span> ' : ''}${buyukHarf(kalipAd(ref.kalip))} kalıpta ${grup === 'ust' ? 'göğüste' : 'belde'} ${ondalik(ref.pay)} cm boşluk iyi durur`;
}
const kalipSatiri = (id) => {
  const k = id && kalipBul(id);
  return k ? `<button type="button" class="beden-takvim-satir ub-kalip-satir" data-ub-kalip="${k.id}">${ikon('aski', 'k')}<span class="bts-yazi">Paçasına göre kalıbı: <b>${esc(k.ad)}</b></span>${ikon('sag', 'k bts-ok')}</button>` : '';
};
// 2 sayı sonucu (sonuc = bedenUrun.ikiSayiSonuc çıktısı)
export function ikiSonucHtml(sonuc, { s = null, vucut = {} } = {}) {
  if (!sonuc || sonuc.durum === 'bekliyor' || sonuc.durum === 'hata') {
    return `<p class="ikincil kucuk ub-bekle">${sonuc?.durum === 'hata' ? 'Sayıları düzeltince sonucu gösteririm.' : 'İki sayıyı yazınca sonucu burada gösteririm.'}</p>`;
  }
  if (sonuc.durum === 'referansYok') return referansYokHtml(sonuc.grup) + kalipSatiri(sonuc.kalip);
  const eksik = sonuc.eksik.length ? `<p class="kucuk ikincil" data-ub-eksik>${buyukHarf(sonuc.eksik.map((k) => OLCU_BASLIK[k].toLocaleLowerCase('tr')).join(' ve '))} için sevdiğin bir ${sonuc.grup === 'ust' ? 'tişörtü' : 'pantolonu'} ekle.</p>` : '';
  const u = uyum(Object.fromEntries(sonuc.satirlar.map((x) => [x.olcu, x.fark])), sonuc.grup);
  const pay = payListesi(sonuc.urun, vucut, sonuc.grup), tam = sonuc.ozet?.baslik || '';
  // Büyük yazı zaten "Biraz bol" diyorsa altında tekrar edilmez
  const baslik = u && tam.startsWith(`${u.cevap}; `) ? buyukHarf(tam.slice(u.cevap.length + 2)) : tam;
  return `<article class="uo-sonuc" data-ub-durum="tamam" data-uyum="${u?.hukum || 'tam'}">
    ${hukumHtml(s, u, u?.cevap || '', baslik, 'Sana uyar mı?')}
    ${payHtml(pay)}
    ${satirlarHtml(sonuc.satirlar, pay.map((x) => x.olcu))}
    <p class="kucuk ikincil" data-ub-kaynak>${kaynakSatiri(sonuc.ref, sonuc.grup)}</p>
    ${eksik}
    ${kalipSatiri(sonuc.kalip)}
  </article>`;
}
// Hükme göre giyilmiş görsel: dar kalıp, normal ya da bol
const UYUM_KALIP = { dar: 'dar', tam: 'normal', bol: 'rahat' };
const hukumHtml = (s, u, buyuk, baslik, ust) => `<div class="uo-hukum">${s ? `<span class="uo-giyen">${resim(kalipYolu(s, UYUM_KALIP[u?.hukum] || 'normal'))}</span>` : ''}<div><p class="uo-soru">${ust}</p><p class="uo-cevap${buyuk.length > 6 ? ' uzun' : ''}" data-birimsiz="beden harfi">${esc(buyuk)}</p><h3 class="ub-ozet">${esc(baslik || '')}</h3></div></div>`;
const payHtml = (l) => (l.length ? `<ul class="uo-pay">${l.map((x) => `<li><b>${ondalik(Math.abs(x.cm))} cm</b><span>${x.yer} ${x.cm > 0 ? 'boşluk' : x.cm < 0 ? 'eksik' : 'boşluk'}</span></li>`).join('')}</ul>` : '');
function referansYokHtml(grup) {
  return kocKarti({ seviye: 'bilgi', simge: 'olcu', ust: 'Ölçü', baslik: 'Karşılaştıracak ölçü yok', kompakt: true, veri: 'data-ub-referans-yok',
    metin: grup === 'ust' ? 'Göğsünü ölç ya da sevdiğin bir tişörtü ekle.' : 'Pantolon belini ölç ya da sevdiğin bir pantolonu ekle.',
    eylemler: [{ ad: 'Kıyafet ekle', birincil: true, attr: 'data-ub-ref-ekle' }, { ad: grup === 'ust' ? 'Göğsünü ölç' : 'Pantolon belini ölç', attr: `data-olcu-al="${grup === 'ust' ? 'gogus' : 'pantolonBel'}"` }] });
}

// Metin yapıştır: soru, uyarılar ve ayrıştırılan tablo önizlemesi (sonuc = bedenUrun.metinSonuc çıktısı)
const UYARI_METNI = {
  kayik: 'Bazı hücreler eksik okundu; tabloyu kontrol et.',
  asiri: 'Anlamsız büyük ya da sıfır değerli satırları atladım.',
  kesildi: 'Metin çok uzundu; yalnız baş kısmını okudum.',
};
export function onizlemeHtml(sonuc) {
  if (!sonuc || sonuc.durum === 'bos') return '';
  const uyarilar = (sonuc.uyarilar || []).map((u) => `<p class="kucuk uyari-metin" data-ub-uyari="${u}">${UYARI_METNI[u]}</p>`).join('');
  if (sonuc.durum === 'tabloYok') return `${uyarilar}<p class="kucuk ikincil" data-ub-tablo-yok>Bu metinde ölçü tablosu bulamadım. ${esc(tabloEksigi(sonuc.tablo?.ham || sonuc.ham || ''))}</p>`;
  const t = sonuc.tablo;
  const sutun = t.sutunlar.filter((c) => c.olcu);
  const soru = sonuc.soru ? (() => {
    const deger = t.bedenler.map((b) => b.olcu[sonuc.soru]?.[1]).filter((x) => x != null);
    const orta = deger.length ? Math.round(deger.reduce((a, b) => a + b, 0) / deger.length) : null;
    return `<div class="ub-soru" data-ub-soru="${sonuc.soru}"><p>${esc(OLCU_BASLIK[sonuc.soru])} değerleri ${orta ?? ''} civarında. Bu en (düz ölçü) mü?</p>
      <div class="cip-sira"><button type="button" class="cip" data-ub-yarim="1">Evet, en</button><button type="button" class="cip" data-ub-yarim="0">Hayır, çevre</button></div></div>`;
  })() : '';
  const hucre = (v) => (v ? (v[0] === v[1] ? ondalik(v[0]) : `${ondalik(v[0])}–${ondalik(v[1])}`) : '—');
  return `${soru}${uyarilar}
    <details class="uo-tablo"><summary>Okuduğum tablo ${ikon('sag', 'k')}</summary><div class="tablo-kap"><table class="beden-tablo ub-onizleme"><caption class="gizli-metin">Okunan tablo</caption><thead><tr><th>Beden</th>${sutun.map((c) => `<th>${esc(OLCU_BASLIK[c.olcu] || c.olcu)}${c.yarim && c.olcu !== 'paca' ? ' eni' : ''} <span class="kucuk">(cm)</span></th>`).join('')}</tr></thead><tbody>
    ${t.bedenler.map((b) => `<tr class="${b.beden === sonuc.en ? 'ub-en' : ''}"><th scope="row">${esc(b.beden)}${b.beden === sonuc.en ? ' <span class="rozet guven-yuksek">En yakın</span>' : ''}</th>${sutun.map((c) => `<td>${hucre(b.olcu[c.olcu])}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div></details>`;
}
export function metinSonucHtml(sonuc, { s = null, vucut = {} } = {}) {
  if (!sonuc || sonuc.durum === 'bos') return '<p class="ikincil kucuk ub-bekle">Tabloyu yapıştırınca en yakın bedeni burada gösteririm.</p>';
  if (sonuc.durum === 'tabloYok') return '';
  if (sonuc.durum === 'referansYok') return referansYokHtml(sonuc.grup);
  if (sonuc.durum === 'ortakYok') return '<p class="kucuk ikincil" data-ub-ortak-yok>Tablodaki ölçüler seçtiğin kıyafetin ölçüleriyle örtüşmüyor; başka bir kıyafet seç.</p>';
  const kartlar = bedenKartlari(sonuc, vucut), u = kartlar.find((x) => x.en), baslik = enYakinSozu(kartlar) || sonuc.ozet?.baslik;
  return `<article class="uo-sonuc" data-ub-durum="tamam" data-uyum="${u?.hukum || 'tam'}">
    ${hukumHtml(s, u, sonuc.en, baslik, 'Sana en yakın beden')}
    <p class="kucuk ikincil" data-ub-kaynak>${kaynakSatiri(sonuc.ref, sonuc.grup)}</p>
    ${kalipSatiri(sonuc.kalip)}
  </article>
  <ul class="uo-bedenler" aria-label="Tablodaki bedenler">${kartlar.map((x) => `<li class="uo-beden${x.en ? ' sec' : ''}" data-uyum="${x.hukum}"><b class="uo-harf" data-birimsiz="beden harfi">${esc(x.beden)}</b><span><strong>${esc(x.soz)}</strong>${x.pay.length ? `<small>${x.pay.map(paySozu).map(esc).join(', ')}</small>` : ''}</span>${x.en ? ikon('tamam', 'k') : ''}</li>`).join('')}</ul>`;
}

// ---------- "Bu ürüne bak" alt sayfası ----------
// durum: { sekme, grup, a, b, paca, enMi, metin, yarim, ref } (ref: kıyafet kimliği ya da 'vucut'; null = ilk kıyafet)
function secilenReferans(s, d) {
  const l = referanslar(s, d.grup);
  if (d.ref === 'vucut') return null;
  return l.find((r) => r.id === d.ref) || l[0] || null;
}
export function ubSonuc(s, d, baglam) {
  const b = baglam(d.grup);
  const ortak = { tur: d.grup, referans: secilenReferans(s, d), vucut: b.vucut, tahmini: b.tahmini || [], kalip: b.kalip, esnek: b.esnek };
  return d.sekme === 'metin' ? metinSonuc({ ...ortak, metin: d.metin, yarimDuzelt: d.yarim }) : ikiSonucUret(d, ortak);
}
const ikiSonucUret = (d, ortak) => ikiSayiSonuc({ ...ortak, a: d.a, b: d.b, paca: d.paca, enMi: d.enMi });

// ---------- Hızlı öneri: tür + marka → beden (saf) ----------
const secimSatirlari = (l) => l.map((x) => ({ marka: x.marka, sag: x.yok ? 'Yok' : x.beden }));
export function hizliHtml(s, d) {
  const b = bedenim(d.tip, s);
  const l = b.satirlar, m = l.find((x) => x.marka === d.marka) || null;
  const g = b.genel;
  const sonuc = m ? (m.yok
    ? `<p class="bdn-tur">${esc(m.marka)}</p><p class="bdn-ne">Bedenin yok</p><p class="bdn-dayanak">${esc(m.neden)}</p>`
    : `<p class="bdn-tur">${esc(m.marka)}</p><p class="bdn-soz${uzunAd(m.beden) ? ' uzun' : ''}"><b data-birimsiz="beden harfi">${esc(m.beden)}</b></p><p class="bdn-emin">${m.ikinci ? `${esc(m.ikinci)} de olabilir` : 'Büyük olasılıkla'}</p>${m.neden || m.yaklasik ? `<p class="bdn-dayanak">${[m.neden, m.yaklasik ? 'Tablosu yaklaşık' : ''].filter(Boolean).map(esc).join('. ')}</p>` : ''}`)
    : g?.beden ? `<p class="bdn-tur">Markaların çoğunda</p><p class="bdn-soz${uzunAd(g.beden) ? ' uzun' : ''}"><b data-birimsiz="beden harfi">${esc(g.beden)}</b></p><p class="bdn-emin">${eminSozu(g)}</p>` : '<p class="bdn-ne">Önce bir ölçü</p><p class="bdn-dayanak">Bedenim sayfasından ölçünü al.</p>';
  const uyan = m?.yok ? l.filter((x) => !x.yok && x !== m).slice(0, 3) : [];
  return `${turCipleri(s, d.tip, 'data-ub-tip')}
    <div class="ub-sahne" data-ub-hizli="${esc(m?.marka || '')}" aria-live="polite">${['ust', 'jean'].includes(d.tip) ? resim(esyaYolu(d.tip)) : resim(turYolu(s, d.tip))}<div class="bdn-yazi">${sonuc}</div></div>
    ${l.length ? markaSecici(secimSatirlari(l), { secili: m?.marka, oznitelik: 'data-ub-marka', hepsiOznitelik: 'data-ub-hepsi' }) : ''}
    ${uyan.length ? `<section class="kart duz bdn-markalar"><div class="kart-bas"><h2>Sana uyan markalar</h2></div>${uyan.map(markaSatiri).join('')}</section>` : ''}`;
}
function sekmelerHtml(d) {
  const sekme = (id, ad) => `<button type="button" class="cip" role="tab" id="ub-sekme-${id}" aria-controls="ub-panel" data-ub-sekme="${id}" aria-selected="${d.sekme === id}" aria-pressed="${d.sekme === id}">${ad}</button>`;
  return `<div class="bolumlu ub-sekmeler" role="tablist" aria-label="Ölçüyü nasıl gireceksin">${sekme('iki', 'Ölçü yaz')}${sekme('metin', 'Tablo yapıştır')}</div>`;
}
function refCipleri(s, d) {
  const l = referanslar(s, d.grup);
  const sec = secilenReferans(s, d);
  return `<div class="beden-secim"><span class="ikincil kucuk">Neyle karşılaştırayım?</span>
    <div class="cip-sira sarili" data-ub-refler>${l.map((r) => `<button type="button" class="cip" data-ub-ref="${esc(r.id)}" aria-pressed="${sec?.id === r.id}">${esc(r.ad)}</button>`).join('')}
      <button type="button" class="cip" data-ub-ref="vucut" aria-pressed="${!sec}">Vücut ölçülerim</button>
      <button type="button" class="cip ub-ref-ekle" data-ub-ref-ekle>${ikon('arti', 'k')} Kıyafet ekle</button></div></div>`;
}
// Ürün görselinin üstünde ölçülecek yerler: görselin kendi birimiyle (esya-ust 372×455, esya-pantolon 248×641) uçlar.
// Yazılan kutunun çizgisi parlar; sayı yazılınca çizginin yanında görünür.
const CIZIM = {
  ust: { kutu: [372, 455], cizgi: { gogus: [64, 206, 308, 206], boy: [232, 24, 232, 450] } },
  pantolon: { kutu: [248, 641], cizgi: { bel: [16, 13, 226, 13], icBacak: [122, 166, 176, 634], paca: [172, 634, 244, 634] } },
};
export function urunCizimi(grup, odak = null) {
  const { kutu: [w, h], cizgi } = CIZIM[grup];
  const uc = 11 * (grup === 'ust' ? 1 : .8);
  const g = Object.entries(cizgi).map(([ad, [x1, y1, x2, y2]]) => {
    const b = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / b * uc, ny = (x2 - x1) / b * uc;
    return `<g class="uo-cizgi${ad === odak ? ' act' : ''}" data-uo-cizgi="${ad}"><path class="uo-zemin" d="M${x1} ${y1}L${x2} ${y2}"/><path d="M${x1} ${y1}L${x2} ${y2}M${x1 - nx} ${y1 - ny}L${x1 + nx} ${y1 + ny}M${x2 - nx} ${y2 - ny}L${x2 + nx} ${y2 + ny}"/></g>`;
  }).join('');
  return `<div class="uo-cizim ${grup}" style="aspect-ratio:${w}/${h}" aria-hidden="true">${resim(esyaYolu(grup === 'ust' ? 'ust' : 'jean'))}<svg viewBox="0 0 ${w} ${h}">${g}</svg></div>`;
}
// Kıyafet ekle: aynı görselde dört ölçü, numaralar formdaki alan sırasıyla aynı. n: numaranın yeri
const OLCU_YERI = {
  ust: { gogus: [64, 206, 308, 206, 186, 206], boy: [250, 40, 250, 450, 250, 340], omuz: [60, 82, 312, 82, 186, 82], kol: [332, 92, 362, 196, 347, 144] },
  pantolon: { bel: [16, 13, 226, 13, 121, 13], icBacak: [122, 166, 176, 634, 149, 400], uyluk: [4, 186, 118, 186, 61, 186], paca: [4, 634, 76, 634, 40, 634] },
};
export function olcuCizimi(grup, odak = null) {
  const g = OLCU_YERI[grup] ? grup : 'ust', { kutu: [w, h] } = CIZIM[g];
  const r = g === 'ust' ? 23 : 25, uc = g === 'ust' ? 11 : 12;
  const cizgi = REF_ALANLAR[g].map((a, i) => {
    const [x1, y1, x2, y2, nx, ny] = OLCU_YERI[g][a.id];
    const b = Math.hypot(x2 - x1, y2 - y1), ux = -(y2 - y1) / b * uc, uy = (x2 - x1) / b * uc;
    return `<g class="uo-cizgi${a.id === odak ? ' act' : ''}" data-uo-cizgi="${a.id}"><path class="uo-zemin" d="M${x1} ${y1}L${x2} ${y2}"/><path d="M${x1} ${y1}L${x2} ${y2}M${x1 - ux} ${y1 - uy}L${x1 + ux} ${y1 + uy}M${x2 - ux} ${y2 - uy}L${x2 + ux} ${y2 + uy}"/><circle cx="${nx}" cy="${ny}" r="${r}"/><text x="${nx}" y="${ny + r * 0.36}" text-anchor="middle">${i + 1}</text></g>`;
  }).join('');
  const etiket = g === 'ust' ? 'Tişörtte 1 göğüs eni, 2 boy, 3 omuz, 4 kol boyu' : 'Pantolonda 1 bel eni, 2 iç bacak, 3 uyluk eni, 4 paça eni';
  return `<div class="uo-cizim ub-ref-cizim ${g}" style="aspect-ratio:${w}/${h}" role="img" aria-label="${etiket}">${resim(esyaYolu(g === 'ust' ? 'ust' : 'jean'))}<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${cizgi}</svg></div>`;
}
const EN_AD = { ust: 'Göğüs', pantolon: 'Bel' };
function ikiPanel(d) {
  const [[k1, ad1], [k2, ad2]] = IKI_ALAN[d.grup];
  const alan = (k, ad, v, attr, ek = '') => `<div class="alan"><label for="ub-${k}">${ad}${ek}</label><div class="girdi-birim"><input id="ub-${k}" class="girdi" inputmode="decimal" autocomplete="off" ${attr} data-uo-alan="${k}" value="${esc(v)}" aria-describedby="ub-hata-${k}"><span>cm</span></div><small class="ub-hata" id="ub-hata-${k}" data-ub-hata="${k}"></small></div>`;
  return `<div class="uo-sahne">${urunCizimi(d.grup, d.odak || k1)}<div class="uo-alanlar">${alan(k1, ad1, d.a, 'data-ub-a')}${alan(k2, ad2, d.b, 'data-ub-b')}${d.grup === 'pantolon' ? alan('paca', 'Paça eni', d.paca, 'data-ub-paca', ' <i>(şart değil)</i>') : ''}</div></div>
    <div class="uo-en"><p>${EN_AD[d.grup]} sayısı nasıl ölçülmüş?</p><div class="bolumlu" role="group" aria-label="${EN_AD[d.grup]} en mi çevre mi" data-ub-en-cipleri><button type="button" class="cip" data-ub-en="1">Düz serili en</button><button type="button" class="cip" data-ub-en="0">Tam tur çevre</button></div>
      <p class="kucuk ikincil" data-ub-en-not hidden></p></div>`;
}
function metinPanel(d) {
  return `<div class="uo-yapistir"><p>Ürün sayfasındaki ölçü tablosunu kopyala, buraya bırak.</p>
    <textarea class="girdi ub-metin" rows="${d.metin ? 4 : 5}" data-ub-metin aria-label="Ölçü tablosu metni" placeholder="Beden  Göğüs  Boy&#10;S  50  70&#10;M  53  72">${esc(d.metin)}</textarea>
    <button type="button" class="dugme ikincil-d tam" data-uo-pano>${ikon('kopya', 'k')} Panodan yapıştır</button></div>
    <div class="yigin ub-onizleme-kap" data-ub-onizleme></div>`;
}
// "Bu ürüne bak": önce öneri, altında ürünün kendi ölçüsüne giden satır (saf)
export function urunBakHtml(s, d) {
  return `<div class="yigin" data-ub-ust>${d.tip ? hizliHtml(s, d) : ''}</div>
    <button type="button" class="kart duz ub-ince" data-ub-ince><span><b>Ürünün kendi ölçüsüyle bak</b><small>Ölçüsünü yaz ya da tablosunu yapıştır</small></span>${ikon('sag', 'k')}</button>`;
}
// Ürünün kendi ölçüsü ekranı (saf: durum → HTML). Sonuç kısmı ayrıca yerleşir (girişte odak kaybolmasın).
export function urunOlcuHtml(s, d) {
  const sec = secilenReferans(s, d);
  return `<div class="bolumlu ub-turler" role="group" aria-label="Ne alıyorsun?" data-ub-turler>${UB_TURLER.map((t) => `<button type="button" class="cip" data-ub-tur="${t.id}" aria-pressed="${t.id === d.grup}">${t.ad}</button>`).join('')}</div>
    ${sekmelerHtml(d)}
    <div class="yigin" id="ub-panel" role="tabpanel" aria-labelledby="ub-sekme-${d.sekme}">${d.sekme === 'metin' ? metinPanel(d) : ikiPanel(d)}</div>
    <div data-ub-sonuc aria-live="polite"></div>
    <details class="uo-kiyas" data-uo-kiyas ${d.kiyas ? 'open' : ''}><summary><span><b>Neyle karşılaştırıyorum</b><small>${sec ? esc(sec.ad) : 'Vücut ölçülerin'}</small></span>${ikon('sag', 'k')}</summary>${refCipleri(s, d)}</details>`;
}

export function urunBakAc({ tur = 'ust', marka = null, baglam }) {
  const s0 = store.get(), ilkMarka = (tip) => { const l = bedenim(tip, s0).satirlar; return (favoriler(s0).map((f) => l.find((x) => x.marka === f)).find(Boolean) || l[0])?.marka || null; };
  const d = { tip: tur, marka: marka || ilkMarka(tur) };
  const { sayfa } = sayfaAc({ baslik: 'Bu ürüne bak', sinif: 'tam-boy beden-sayfa ub-sayfa as as-urun', icerik: `<div class="yigin" data-ub>${urunBakHtml(s0, d)}</div>` });
  const kok = sayfa.querySelector('[data-ub]');
  const ustCiz = () => { const kay = kok.querySelector('.bdn-turler')?.scrollLeft || 0; kok.querySelector('[data-ub-ust]').innerHTML = hizliHtml(store.get(), d); kok.querySelector('.bdn-turler').scrollLeft = kay; };
  kok.addEventListener('click', (e) => {
    const x = (sec) => e.target.closest(sec);
    if (x('[data-ub-tip]')) {
      d.tip = x('[data-ub-tip]').dataset.ubTip; titret(6);
      if (!bedenim(d.tip).satirlar.some((m) => m.marka === d.marka)) d.marka = ilkMarka(d.tip);
      ustCiz(); return;
    }
    if (x('[data-ub-marka]')) { d.marka = x('[data-ub-marka]').dataset.ubMarka; titret(6); ustCiz(); return; }
    if (x('[data-bd-marka]')) { d.marka = x('[data-bd-marka]').dataset.bdMarka; titret(6); ustCiz(); return; }
    if (x('[data-ub-hepsi]')) { tumMarkalarAc(secimSatirlari(bedenim(d.tip).satirlar), { secili: d.marka, sec: (m) => { d.marka = m; ustCiz(); } }); return; }
    if (x('[data-ub-ince]')) urunOlcuAc({ grup: ubGrup(d.tip), baglam });
  });
  const dinle = store.dinle(() => { if (!sayfa.isConnected) dinle(); else ustCiz(); });
}

// Ürünün kendi ölçüsü: iki sayı ya da yapıştırılan tablo, altında "Sana uyar mı?" cevabı
export function urunOlcuAc({ grup = 'ust', baglam }) {
  const d = { sekme: 'iki', grup: ubGrup(grup), a: '', b: '', paca: '', enMi: null, metin: '', yarim: {}, ref: null, odak: null, kiyas: false };
  const { sayfa } = sayfaAc({ baslik: 'Ürünün ölçüsü', sinif: 'tam-boy beden-sayfa ub-sayfa uo-sayfa as as-urun', icerik: '<div class="yigin" data-ub></div>' });
  const kok = sayfa.querySelector('[data-ub]');
  // Yalnız sonuç, hata yazıları ve en/çevre çipleri güncellenir (girdiler yeniden çizilmez)
  // Sonuç kartı ilk kez belirince (bekliyor → tamam) bir kez yumuşakça gelir; yazarken her tuşta yeniden oynamaz
  let onceki = null;
  const sonucYaz = (html, durum) => {
    const el = kok.querySelector('[data-ub-sonuc]');
    el.innerHTML = html;
    if (durum === 'tamam' && onceki !== 'tamam') el.firstElementChild?.classList.add('ub-giris-anim');
    onceki = durum;
  };
  const guncelle = () => {
    const s = store.get();
    const r = ubSonuc(s, d, baglam), ek = { s, vucut: baglam(d.grup).vucut };
    if (d.sekme === 'metin') {
      kok.querySelector('[data-ub-onizleme]').innerHTML = onizlemeHtml(r);
      sonucYaz(metinSonucHtml(r, ek), r.durum);
    } else {
      for (const el of kok.querySelectorAll('[data-ub-hata]')) el.textContent = r.hatalar?.[el.dataset.ubHata] || '';
      for (const el of kok.querySelectorAll('[data-uo-alan]')) el.toggleAttribute('aria-invalid', !!r.hatalar?.[el.dataset.uoAlan]);
      // Sayı yazılmadan ve seçim yapılmadan hiçbir çip seçili görünmez
      const belli = d.enMi != null || !!String(d.a).trim();
      for (const c of kok.querySelectorAll('[data-ub-en]')) c.setAttribute('aria-pressed', String(belli && (c.dataset.ubEn === '1') === !!r.en));
      const not = kok.querySelector('[data-ub-en-not]');
      not.hidden = !r.enVarsayildi;
      not.textContent = r.enVarsayildi ? `${String(d.a).trim()} cm tam tur için küçük, düz serili en saydım.` : '';
      sonucYaz(ikiSonucHtml(r, ek), r.durum);
    }
  };
  const ciz = () => { kok.innerHTML = urunOlcuHtml(store.get(), d); onceki = null; guncelle(); };
  const sifirla = () => Object.assign(d, { a: '', b: '', paca: '', enMi: null, metin: '', yarim: {}, ref: null, odak: null });
  const metinYaz = (m) => { d.metin = m; d.yarim = {}; };
  // Dokunulan kutunun çizgisi parlar
  const parlat = (k) => {
    if (d.odak === k) return;
    d.odak = k;
    for (const g of kok.querySelectorAll('[data-uo-cizgi]')) g.classList.toggle('act', g.dataset.uoCizgi === k);
  };
  kok.addEventListener('focusin', (e) => { if (e.target.dataset?.uoAlan) parlat(e.target.dataset.uoAlan); });
  kok.addEventListener('toggle', (e) => { if (e.target.matches?.('[data-uo-kiyas]')) d.kiyas = e.target.open; }, true);
  kok.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.uoAlan) parlat(el.dataset.uoAlan);
    if (el.matches('[data-ub-a]')) d.a = el.value;
    else if (el.matches('[data-ub-b]')) d.b = el.value;
    else if (el.matches('[data-ub-paca]')) d.paca = el.value;
    else if (el.matches('[data-ub-metin]')) metinYaz(el.value);
    else return;
    guncelle();
  });
  kok.addEventListener('click', async (e) => {
    const x = (sec) => e.target.closest(sec);
    if (x('[data-ub-sekme]')) { d.sekme = x('[data-ub-sekme]').dataset.ubSekme; titret(6); ciz(); return; }
    if (x('[data-ub-tur]')) { const g = x('[data-ub-tur]').dataset.ubTur; if (g !== d.grup) { d.grup = g; sifirla(); titret(6); ciz(); } return; }
    if (x('[data-ub-en]')) { d.enMi = x('[data-ub-en]').dataset.ubEn === '1'; guncelle(); return; }
    if (x('[data-ub-yarim]')) { const soru = x('[data-ub-soru]').dataset.ubSoru; d.yarim = { ...d.yarim, [soru]: x('[data-ub-yarim]').dataset.ubYarim === '1' }; guncelle(); return; }
    if (x('[data-uo-pano]')) {
      let m = '';
      try { m = await navigator.clipboard.readText(); } catch { m = null; }
      if (!sayfa.isConnected) return;
      if (m?.trim()) { metinYaz(m); ciz(); } else { kok.querySelector('[data-ub-metin]').focus(); bildir(m == null ? 'Kutuya basılı tut, Yapıştır de' : 'Panoda yazı yok'); }
      return;
    }
    if (x('[data-ub-ref]')) { d.ref = x('[data-ub-ref]').dataset.ubRef; d.kiyas = true; ciz(); return; }
    if (x('[data-ub-ref-ekle]')) { referansEkleAc({ grup: d.grup }); return; }
    if (x('[data-ub-kalip]')) { kalipKartiAc(x('[data-ub-kalip]').dataset.ubKalip, baglam('pantolon').vucut); return; }
    if (x('[data-olcu-al]')) { const id = x('[data-olcu-al]').dataset.olcuAl; import('./views/vucut.js').then((m) => m.bolgeAc(id)); }
  });
  // Kıyafet eklenince ya da ölçü girilince yeniden çiz (yeni kıyafet seçili olur)
  let sonSayi = referanslar(store.get(), d.grup).length;
  const dinle = store.dinle(() => {
    if (!sayfa.isConnected) { dinle(); return; }
    const l = referanslar(store.get(), d.grup);
    if (l.length > sonSayi) d.ref = l.at(-1).id;
    sonSayi = l.length;
    ciz();
  });
  ciz();
}

// ---------- Kalıp kartı (F7 verisi; paçadan tahmin edilen kalıp) ----------
// F7'nin görselli kart bileşeni uygulamada henüz yok; burada kalıbın profil tablosu (4 sütun), "Kime iyi gelir",
// "Şuna dikkat" ve vücut ölçüne göre "Sana uygun" rozeti (pantolonKalip.kalipRozetleri, jean) gösterilir.
const kotYolu = (id, s = store.get()) => `img/giyim/kot-${s?.profil?.cinsiyet === 'k' ? 'k' : 'e'}-${id}.webp`;
export function kalipKartiHtml(id, vucut = {}) {
  const k = kalipBul(id);
  if (!k) return '';
  const r = kalipRozetleri(vucut, 'jean');
  const kart = r.kartlar.find((x) => x.id === id);
  return `<div class="yigin ub-kalip" data-ub-kalip-kart="${k.id}">
    ${kart?.rozet ? `<p class="ub-kalip-rozet"><span class="rozet guven-yuksek">${ikon('tamam', 'k')} ${esc(METIN[kart.rozet])}</span></p>` : ''}
    <div class="ub-kalip-sahne"><img src="${kotYolu(k.id)}" alt="" width="480" height="645" decoding="async"><div><dl>${[['bel', 'Bel'], ['uyluk', 'Uyluk'], ['diz', 'Diz'], ['paca', 'Paça']].map(([p, ad]) => `<div><dt>${ad}</dt><dd>${esc(k.profil[p])}</dd></div>`).join('')}</dl><p class="ub-kalip-paca">Paça eni <b>${ondalik(k.paca[0])}–${ondalik(k.paca[1])} cm</b></p></div></div>
    <section><p class="bolum-baslik">Kime iyi gelir</p><p>${esc(k.kime)}</p></section>
    ${k.dikkat ? `<section><p class="bolum-baslik">Şuna dikkat</p><p>${esc(k.dikkat)}</p></section>` : ''}
    ${r.olcuYok ? `<p class="kucuk ikincil">${esc(METIN.olcuYok)}</p>` : ''}
    <section class="ub-kaliplar"><p class="bolum-baslik">Bütün kalıplar</p><div class="ub-kalip-serit" role="group" aria-label="Bütün kalıplar">${PANTOLON_KALIPLARI.map((x) => `<button type="button" data-ub-kalip-sec="${x.id}" aria-pressed="${x.id === k.id}"><img src="${kotYolu(x.id)}" alt="" width="480" height="645" loading="lazy" decoding="async"><span>${esc(x.ad.split(' / ')[0])}</span></button>`).join('')}</div></section>
  </div>`;
}
export function kalipKartiAc(id, vucut) {
  const k = kalipBul(id);
  if (!k) return;
  const { sayfa } = sayfaAc({ baslik: `${k.ad} kalıbı`, sinif: 'ub-kalip-sayfa as as-beden', icerik: `<div data-ub-kalip-govde>${kalipKartiHtml(id, vucut)}</div>` });
  const govde = sayfa.querySelector('[data-ub-kalip-govde]');
  const ortala = () => { const s = govde.querySelector('.ub-kalip-serit'), b = s?.querySelector('[aria-pressed="true"]'); if (b) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; };
  ortala();
  govde.addEventListener('click', (e) => {
    const x = kalipBul(e.target.closest('[data-ub-kalip-sec]')?.dataset.ubKalipSec);
    if (!x) return;
    const y = govde.querySelector('.ub-kalip-serit').scrollLeft;
    govde.innerHTML = kalipKartiHtml(x.id, vucut);
    govde.querySelector('.ub-kalip-serit').scrollLeft = y;
    const bas = sayfa.querySelector('h2');
    if (bas) bas.textContent = `${x.ad} kalıbı`;
    govde.querySelector(`[data-ub-kalip-sec="${x.id}"]`)?.focus({ preventScroll: true });
  });
}

// ---------- Referans kıyafet ekle (4 sayı + ad) ----------
export function refAlanlarHtml(grup, hatalar = {}, l = REF_ALANLAR[grup]) {
  return l.map((a) => `<div class="alan" data-ref-kutu="${a.id}"><label for="ref-${a.id}"><span class="ub-no" aria-hidden="true">${REF_ALANLAR[grup].indexOf(a) + 1}</span>${esc(a.ad)}${a.sart ? '' : ' <i>(isteğe bağlı)</i>'}</label>
    <div class="girdi-birim"><input id="ref-${a.id}" class="girdi" inputmode="decimal" autocomplete="off" data-ref-alan="${a.id}" aria-describedby="ref-hata-${a.id}"${hatalar[a.id] ? ' aria-invalid="true"' : ''}><span>cm</span></div>
    <small class="ub-hata" id="ref-hata-${a.id}" data-ref-hata="${a.id}">${esc(hatalar[a.id] || '')}</small></div>`).join('');
}
const REF_ORNEK = { ust: 'ör. Lacivert tişört', pantolon: 'ör. Siyah jean' };
export function refSahneHtml(grup, odak = REF_ALANLAR[grup][0].id) {
  const l = REF_ALANLAR[grup], a = l.find((x) => x.id === odak) || l[0];
  return `<div class="uo-sahne ub-ref-sahne">${olcuCizimi(grup, odak)}<div class="uo-alanlar">${refAlanlarHtml(grup, {}, l.filter((x) => x.sart))}</div>
    <p class="ub-ref-tarif" data-ref-tarif aria-live="polite">${esc(a.not)}</p>
    <div class="uo-alanlar iki">${refAlanlarHtml(grup, {}, l.filter((x) => !x.sart))}</div></div>`;
}
export function referansEkleHtml(grup) {
  return `<div class="bolumlu ub-turler" role="group" aria-label="Kıyafet türü" data-ref-turler>${UB_TURLER.map((t) => `<button type="button" class="cip" data-ref-tur="${t.id}" aria-pressed="${t.id === grup}">${t.ad}</button>`).join('')}</div>
    <p class="ub-ipucu" data-ref-ipucu>En iyi oturan kıyafetini düz bir yere ser, düğmesini kapat, ölç.</p>
    <div data-ref-sahne>${refSahneHtml(grup)}</div>
    <div class="alan"><label for="ref-ad">Adı</label><input id="ref-ad" class="girdi" data-ref-ad maxlength="40" autocomplete="off" placeholder="${REF_ORNEK[grup]}" aria-describedby="ref-hata-ad"><small class="ub-hata" id="ref-hata-ad" data-ref-hata="ad"></small></div>
    <button type="button" class="dugme tam" data-ref-kaydet>Kaydet</button>`;
}
export function referansEkleAc({ grup = 'ust' } = {}) {
  let g = ubGrup(grup);
  const { sayfa, kapat } = sayfaAc({ baslik: 'Kıyafet ekle', sinif: 'ub-ref-sayfa as as-beden', icerik: `<div class="yigin" data-ref-govde>${referansEkleHtml(g)}</div>` });
  const govde = sayfa.querySelector('[data-ref-govde]');
  // Yazılan kutunun çizgisi giyside parlar, altında nereden nereye ölçüleceği yazar
  const parlat = (id) => {
    const a = REF_ALANLAR[g].find((x) => x.id === id);
    if (!a) return;
    for (const c of govde.querySelectorAll('[data-uo-cizgi]')) c.classList.toggle('act', c.dataset.uoCizgi === id);
    govde.querySelector('[data-ref-tarif]').textContent = a.not;
  };
  govde.addEventListener('focusin', (e) => parlat(e.target.dataset?.refAlan));
  govde.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ref-tur]');
    if (t) {
      g = t.dataset.refTur;
      for (const c of govde.querySelectorAll('[data-ref-tur]')) c.setAttribute('aria-pressed', String(c.dataset.refTur === g));
      govde.querySelector('[data-ref-sahne]').innerHTML = refSahneHtml(g);
      govde.querySelector('[data-ref-ad]').placeholder = REF_ORNEK[g];
      return;
    }
    if (!e.target.closest('[data-ref-kaydet]')) return;
    const degerler = Object.fromEntries([...govde.querySelectorAll('[data-ref-alan]')].map((el) => [el.dataset.refAlan, el.value]));
    let r = null;
    store.guncelle((s) => { r = referansEkle(s, { ad: govde.querySelector('[data-ref-ad]').value, tur: g, degerler }); });
    for (const el of govde.querySelectorAll('[data-ref-hata]')) el.textContent = r.hatalar?.[el.dataset.refHata] || '';
    for (const el of govde.querySelectorAll('[data-ref-alan]')) el.toggleAttribute('aria-invalid', !!r.hatalar?.[el.dataset.refAlan]);
    if (!r.tamam) { bildir(r.hata); return; }
    titret(10);
    bildir(`${r.kayit.ad} kaydedildi`);
    kapat();
  });
}
