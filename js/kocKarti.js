// Koç ve sağlık kartları: tek bileşen, dört seviye (docs/tasarim/onay/UYARI_KARTLARI.md, koordinatör onaylı).
// bilgi (mavi) · dikkat (amber) · saglik (mercan, kompakt) · acil (yalnız burada kırmızı çerçeve ve kırmızı düğme).
// Bütün uyarı kutuları buradan çizilir; eski "oneri uyari" ve kırmızı "kural-kart guvenlik" kartları kalktı.
import { simgeKutusu } from './simgeler.js';

export const SEVIYELER = {
  bilgi: { etiket: 'Bilgi', r1: '#8FB3FF', r2: '#4C6FE0', renk: '#7FA3FF' },
  dikkat: { etiket: 'Koçundan', r1: '#FFC46B', r2: '#F08A12', renk: '#F4A63B' },
  saglik: { etiket: 'Sağlık notu', r1: '#FF9E8A', r2: '#E8503A', renk: '#FF8E7A' },
  acil: { etiket: 'Hemen dikkat', r1: '#FF8A8A', r2: '#E23B3B', renk: '#FF6B6B' },
};
// Seviyenin varsayılan simgesi (simgeler.js); karta özel simge verilebilir
const VARSAYILAN_SIMGE = { bilgi: 'takvimOnay', dikkat: 'hiz', saglik: 'sekerIlac', acil: 'kalpAcil' };

const kapatSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export const tikSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// Düğme: { ad, birincil, attr: 'data-…="…"', href }. href varsa bağlantı (ör. tel:112).
function dugme(d, seviye) {
  const sinif = d.birincil ? (seviye === 'acil' ? 'kk-d kk-acil-d' : 'kk-d kk-birincil') : 'kk-d kk-ikincil';
  return d.href
    ? `<a class="${sinif}" href="${d.href}" ${d.attr || ''}>${d.ad}</a>`
    : `<button type="button" class="${sinif}" ${d.attr || ''}>${d.ad}</button>`;
}

/**
 * Kart HTML'i.
 * seviye: 'bilgi' | 'dikkat' | 'saglik' | 'acil'
 * simge: simgeler.js adı (ışıltı seviyenin renginde); ust: küçük seviye etiketi (varsayılan seviyenin adı)
 * baslik, metin (HTML; anahtar sayılar <b>), gorsel (aralikSeridi / gunNoktalari HTML'i)
 * yaptik: { baslik, ayrinti, geri: 'data-…' } uygulamanın kendiliğinden yaptığı değişiklik
 * eylemler: en çok 2 düğme; not: 12 px soluk tek cümle; kapatilabilir: kapat düğmesinin öznitelik dizgesi
 * kompakt: görselsiz, 36 px simge (saglik seviyesinde varsayılan); veri: section'a eklenecek öznitelikler
 */
export function kocKarti({ seviye = 'bilgi', simge, ust, baslik, metin = '', gorsel = '', yaptik = null, eylemler = [], not = '', kapatilabilir = '', kompakt, veri = '', sinif = '' } = {}) {
  const sv = SEVIYELER[seviye] ? seviye : 'bilgi';
  const S = SEVIYELER[sv];
  const kmp = kompakt ?? sv === 'saglik';
  const eyl = eylemler.filter(Boolean).slice(0, 2);
  return `<section class="koc-kart kk-${sv}${kmp ? ' kk-kompakt' : ''}${sv === 'acil' ? ' guvenlik' : ''}${sinif ? ' ' + sinif : ''}" ${veri}${sv === 'acil' ? ' role="alert"' : ''}>
    <div class="kk-bas">${simgeKutusu(simge || VARSAYILAN_SIMGE[sv], kmp ? 36 : 40, { r1: S.r1, r2: S.r2 })}<div class="kk-baslik"><span class="kk-seviye">${ust || S.etiket}</span><h3>${baslik}</h3></div>${kapatilabilir ? `<button type="button" class="kk-x" ${kapatilabilir} aria-label="Kapat">${kapatSvg}</button>` : ''}</div>
    ${metin ? `<p class="kk-metin">${metin}</p>` : ''}
    ${gorsel}
    ${yaptik ? `<div class="kk-yaptik">${tikSvg}<div><b>${yaptik.baslik}</b>${yaptik.ayrinti ? `<span>${yaptik.ayrinti}</span>` : ''}</div>${yaptik.geri ? `<button type="button" class="kk-metin-d" ${yaptik.geri}>Geri al</button>` : ''}</div>` : ''}
    ${eyl.length ? `<div class="kk-alt${eyl.length === 1 ? ' tek' : ''}">${eyl.map((d) => dugme(d, sv)).join('')}</div>` : ''}
    ${not ? `<small class="kk-not">${not}</small>` : ''}
  </section>`;
}

const yuzdeYaz = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const sinirla = (v) => Math.max(0, Math.min(100, v));

/**
 * Aralık şeridi: doğrusal ölçek (koordinatör düzeltmesi: 0–2 doğrusal). Gri zemin, yeşil güvenli bant,
 * kullanıcının noktası seviye renginde; altında ölçek ve "sen %1,6".
 * deger, enAz, enCok, bant: [alt, üst], olcek: etiketlenecek değerler, sen: noktanın yazısı
 */
export function aralikSeridi({ deger, enAz = 0, enCok = 2, bant = [0.5, 1.0], olcek = [0, 0.5, 1.0], sen, yaz = (v) => '%' + (v === 0 ? '0' : v.toFixed(1).replace('.', ',')), etiket = '' }) {
  const kon = (v) => sinirla(((v - enAz) / (enCok - enAz)) * 100);
  const n = kon(deger);
  const senYazi = sen || `sen ${yaz(deger)}`;
  // Ölçek yazıları noktanın yazısıyla çakışmasın (≈ 14 % yakınlıktakiler gizlenir)
  const olcekler = olcek.filter((v) => Math.abs(kon(v) - n) > 14).map((v, i) => {
    const k = kon(v);
    return k <= 0 || (i === 0 && v === enAz) ? `<span style="left:0;transform:none">${yaz(v)}</span>` : `<span style="left:${k}%">${yaz(v)}</span>`;
  });
  const senStil = n > 86 ? 'left:auto;right:0;transform:none' : n < 8 ? 'left:0;transform:none' : `left:${n}%`;
  return `<div class="kk-aralik" role="img" aria-label="${etiket || `Güvenli aralık ${yaz(bant[0])} ile ${yaz(bant[1])} arası; ${senYazi}`}">
    <div class="kk-serit"><i class="kk-guvenli" style="left:${kon(bant[0])}%;width:${kon(bant[1]) - kon(bant[0])}%"></i><b class="kk-nokta" style="left:${n}%"></b></div>
    <div class="kk-olcek" aria-hidden="true">${olcekler.join('')}<span class="kk-sen" style="${senStil}">${senYazi}</span></div>
  </div>`;
}

/** Gün noktaları: [{ ad: 'Pzt', dolu: true }] (7 gün). Dolu = kayıt var (tik) ya da isaret 'nokta' ise yalnız işaretlenen gün. */
const NOKTA_TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 12.6 3.7 3.7 7.3-8"/></svg>';
export function gunNoktalari(gunler, etiket = '', { isaret = 'tik' } = {}) {
  return `<div class="kk-noktalar" role="img" aria-label="${etiket || gunler.map((g) => `${g.ad} ${g.dolu ? 'var' : 'yok'}`).join(', ')}">${gunler.map((g) => `<span class="${g.dolu ? 'd' : ''}"><i>${g.dolu ? (isaret === 'tik' ? NOKTA_TIK : '<b></b>') : ''}</i>${g.ad}</span>`).join('')}</div>`;
}

/** Gün çubukları: [{ ad, deger, bugun }] (7 gün). Yuvarlak uçlu ince çubuk, en yüksek günün değeri üstünde yazar; 0 = taban izi. */
export function gunCubuklari(gunler, { etiket = '', yaz = (v) => String(Math.round(v)) } = {}) {
  const enCok = Math.max(...gunler.map((g) => g.deger || 0), 1), tepe = gunler.findIndex((g) => g.deger === enCok);
  return `<div class="kk-cubuklar" role="img" aria-label="${etiket || gunler.map((g) => `${g.ad} ${yaz(g.deger || 0)}`).join(', ')}">${gunler.map((g, i) => `<span class="${[g.deger ? 'd' : '', i === tepe ? 'tepe' : '', g.bugun ? 'bugun' : ''].filter(Boolean).join(' ')}"><span class="kk-c-yol" style="--h:${g.deger ? Math.max(10, Math.round((g.deger / enCok) * 100)) : 0}%">${i === tepe && g.deger ? `<em>${yaz(g.deger)}</em>` : ''}<i></i></span>${g.ad}</span>`).join('')}</div>`;
}

// İnsülin / şeker düşürücü ilaç (Y2): plan özetinde ve Hesaplamalar'da kalıcı (kapatılamaz) kompakt sağlık notu
export const insulinKarti = () => kocKarti({
  seviye: 'saglik', simge: 'sekerIlac', baslik: 'Şeker ilacın için hedefin yumuşak',
  metin: 'Açığın en fazla <b>500 kcal</b>. Kilo verirken ilacının dozu değişebilir; başlamadan doktoruna söyle.',
  not: 'Titreme, terleme, baş dönmesi olursa şekerini ölç.', veri: 'data-insulin-kart',
});
// Başka sağlık durumları için doktor notları (plan özeti, profil): tek kompakt sağlık kartı
export const doktorKarti = (notlar) => (notlar.length ? kocKarti({
  seviye: 'saglik', simge: 'kalpAcil', baslik: 'Başlamadan önce doktoruna danış',
  metin: notlar.join('</p><p class="kk-metin">'),
}) : '');
