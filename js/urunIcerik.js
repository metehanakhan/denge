// Ürün içerik bölümü (17 Aralık; kullanıcı: "Yalnız life odaklanmayalım, ürün içeriğini yazalım, millet bilinçlenir").
// Markalı paketli ürünün porsiyon sayfasında, düğmelerin altında: koç notu ("Bu üründe neye bakmalı?"), trafik ışığı (yağ,
// doymuş yağ, şeker, tuz; İngiltere FSA eşikleri, js/calc.js trafikIsigi), besin değerleri tablosu (100 g, porsiyon, paket),
// içindekiler (açılır; alerjenler kalın, "iz miktarda" ayrı satır), katkı maddeleri (çip; dokununca sözlükten açıklama),
// işlenme düzeyi (NOVA), rozetler (yalnız kaynakta varsa) ve kaynak satırı. Veri js/urunDetay.js'te (tools/paketli-uret.mjs
// üretir), yalnız telefonda; dışarı istek yok. Bu modül ve veri ilk yüklemede yok: porsiyon sayfası paketli ürün açınca yükler.
import { trafikIsigi } from './calc.js';
import { esc, ondalik, sayi } from './ui.js';

let detay = null;
export const detayYukle = () => (detay ? Promise.resolve(detay) : import('./urunDetay.js').then((m) => (detay = m)));
let katki = null;
export const katkiYukle = () => (katki ? Promise.resolve(katki) : import('./katkiSozlugu.js').then((m) => (katki = m.KATKI)).catch(() => (katki = {})));

const ICECEK_KAT = new Set(['İçecekler', 'Kahve & Çay']);
export const icecekMi = (b) => /\d\s*ml\b/i.test(b.por?.[0]?.[0] || '') || (ICECEK_KAT.has(b.kat) && !/\d\s*g\b/.test(b.por?.[0]?.[0] || ''));
const birimAd = (b) => (icecekMi(b) ? 'ml' : 'g');

// Porsiyon ve paket: ilk porsiyon; paket "paket / kutu / şişe" satırı (porsiyondan büyükse)
export function olculer(b) {
  const por = b.por?.[0] ? { ad: b.por[0][0], g: b.por[0][1] } : null;
  const p = b.por?.find(([l, g]) => /paket|kutu|şişe/i.test(l) && (!por || g > por.g));
  return { por, paket: p ? { ad: p[0], g: p[1] } : null };
}

// 100 g değerleri (doymuş yağ ve tuz içerik verisinden ve sodyumdan)
export function degerler(b, d = {}) {
  return { k: b.k, f: b.f, dy: d.dy ?? null, c: b.c, sk: b.sk ?? null, l: b.l, p: b.p, tuz: b.s != null ? (b.s * 2.5) / 1000 : null };
}
export function isiklar(b, d = {}) {
  const v = degerler(b, d);
  return trafikIsigi({ yag: v.f, doymus: v.dy, seker: v.sk, tuz: v.tuz }, { icecek: icecekMi(b), porsiyonG: olculer(b).por?.g || 0 });
}

// Koç notu: veriden kurallarla en çok iki cümle; tek porsiyon için de anlamlı. Suçlamaz, seçenek sunar.
// Günlük şeker üst sınırı 50 g (DSÖ 2015, serbest şeker %10), tuz 5 g (DSÖ 2012); kaynak js/calc.js sonunda.
const SEKER_SINIR = 50, TUZ_SINIR = 5;
export function kocNotu(b, d = {}) {
  const v = degerler(b, d);
  const { por, paket } = olculer(b);
  const n = [];
  const birim = birimAd(b);
  const ol = paket || por;
  const ad = paket || /paket|kutu|şişe/i.test(por?.ad || '') ? 'Bir paketi' : 'Bir porsiyonu';
  const porAd = /paket|kutu|şişe/i.test(por?.ad || '') ? 'Bir paketi' : 'Bir porsiyonu';
  const miktar = (x, g) => (x * g) / 100;
  if (v.sk != null && ol) {
    const s = miktar(v.sk, ol.g);
    if (s >= SEKER_SINIR * 0.9) n.push(`${ad} ${ondalik(s)} g şeker içeriyor, günlük şeker sınırına (50 g) yakın. Paylaşmak ya da birkaç seferde yemek iyi bir seçenek.`);
    else if (s >= SEKER_SINIR / 2) n.push(`${ad} günlük şeker sınırının yarısı kadar şeker içeriyor (${ondalik(s)} g). Yarısını ayırmak iyi bir seçenek.`);
    else if (por && miktar(v.sk, por.g) >= SEKER_SINIR / 4) n.push(`${porAd} günlük şeker sınırının dörtte biri kadar şeker içeriyor (${ondalik(miktar(v.sk, por.g))} g).`);
  }
  if (v.tuz != null && ol && miktar(v.tuz, ol.g) >= TUZ_SINIR / 2) n.push(`${ad} günlük tuz sınırının (5 g) yarısı kadar tuz içeriyor; günün diğer öğünlerini az tuzlu seçmek dengeler.`);
  if (n.length < 2 && por && miktar(v.p, por.g) >= 10) n.push(`${porAd} ${ondalik(miktar(v.p, por.g))} g protein veriyor; ara öğünde tok tutar.`);
  if (n.length < 2 && por && miktar(v.l, por.g) >= 3) n.push(`Bir porsiyonunda ${ondalik(miktar(v.l, por.g))} g lif var; günlük lif hedefine iyi katkı.`);
  if (n.length < 2 && d.nv === 4) n.push('Çok işlenmiş bir ürün; ara sıra tüketim için.');
  if (!n.length) n.push(icecekMi(b) && (v.k ?? 0) <= 5 ? 'Neredeyse kalorisiz; susuzluğa su da iyi gelir.' : `Değerleri dengeli; bir porsiyonu (${esc(por?.ad || `100 ${birim}`)}) ölçü almak yeterli.`);
  return n.slice(0, 2);
}

export const NOVA = {
  1: 'işlenmemiş ya da az işlenmiş',
  2: 'mutfak malzemesi (yağ, şeker, tuz gibi)',
  3: 'işlenmiş',
  4: 'çok işlenmiş; ara sıra tüketim için',
};
const ISIK_AD = { dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' };
const ISIK_SATIR = [['yag', 'Yağ'], ['doymus', 'Doymuş yağ'], ['seker', 'Şeker'], ['tuz', 'Tuz']];

// Alerjenleri içindekiler metninde kalın yazar (büyük/küçük harf duyarsız, Türkçe)
export function alerjenKalin(metin, alerjenler = []) {
  let h = esc(metin);
  const l = [...new Set(alerjenler.map((a) => a.trim()).filter((a) => a.length >= 3))].sort((a, b) => b.length - a.length);
  if (!l.length) return h;
  const re = new RegExp(`(${l.map((a) => esc(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'giu');
  return h.replace(re, '<b>$1</b>');
}
const evet = (v, a, b) => (v === true ? a : v === false ? b : null);

// Besin değerlerinin nereden geldiği (tools/besin-duzelt.py): i iki kaynak tutuyor, e market etiketi, g gönüllü girişi,
// t tahmini, s şüpheli. t ve s ürünün en üstünde de söylenir; kesin değer sanılmasın.
export const DOGRULAMA = {
  i: 'Değerler Türkçe etiketle karşılaştırıldı',
  e: '',
  g: 'Gönüllülerin girdiği değer, etiketle karşılaştırılmadı',
  t: 'Tahmini değer',
  s: 'Doğrulanamayan değer',
};
export const tahminiMi = (d = {}) => d.dg === 't' || d.dg === 's';
export function tahminNotu(d = {}) {
  if (!tahminiMi(d)) return '';
  const neden = d.dn ? `${d.dn.charAt(0).toLocaleLowerCase('tr')}${d.dn.slice(1)}. ` : '';
  return `<b>Bu değerler tahmini:</b> ${esc(neden)}Paketin üstündeki değeri esas al.`;
}

// Bölümün HTML'i. d: içerik verisi (yoksa {}), tarih: verinin tarihi
export function icerikHtml(b, d = {}, { tarih = '' } = {}) {
  const v = degerler(b, d);
  const { por, paket } = olculer(b);
  const birim = birimAd(b);
  const isik = isiklar(b, d);
  const notlar = kocNotu(b, d);
  const isikHtml = ISIK_SATIR.filter(([k]) => isik[k]).map(([k, ad]) => `<span class="ui-isik ${isik[k]}"><i aria-hidden="true"></i>${ad} <b>${ISIK_AD[isik[k]]}</b></span>`).join('');
  const sut = [[`100 ${birim}`, 100], ...(por ? [[por.ad.replace(/^1 /, ''), por.g]] : []), ...(paket ? [[paket.ad.replace(/^1 /, ''), paket.g]] : [])];
  // Küçük değer (tuz 0,03 g gibi) sıfır görünmesin: 1'in altında iki ondalık
  const yaz = (y) => (y > 0 && y < 1 ? (Math.round(y * 100) / 100).toLocaleString('tr-TR') : ondalik(y));
  const hucre = (x, g, n = 1) => (x == null ? '<td>?</td>' : `<td>${n ? yaz((x * g) / 100) : sayi((x * g) / 100)}</td>`);
  const satirlar = [['Enerji (kcal)', v.k, 0], ['Yağ', v.f], ['Doymuş yağ', v.dy, 1, true], ['Karbonhidrat', v.c], ['Şeker', v.sk, 1, true], [`Lif${b.lt || d.lt ? ' (yaklaşık)' : ''}`, v.l], ['Protein', v.p], [`Tuz${b.st ? ' (yaklaşık)' : ''}`, v.tuz]]
    .filter(([, x, , ic]) => x != null || !ic)
    .map(([ad, x, n = 1, ic]) => `<tr${ic ? ' class="ic"' : ''}><th scope="row">${ad}</th>${sut.map(([, g]) => hucre(x, g, n)).join('')}</tr>`).join('');
  const tablo = `<table class="ui-tablo"><thead><tr><th scope="col"><span class="sr-only">Değer</span></th>${sut.map(([a]) => `<th scope="col">${esc(a)}</th>`).join('')}</tr></thead><tbody>${satirlar}</tbody></table>`;
  const icindekiler = d.ic ? `<details class="ui-acilir"><summary>İçindekiler</summary><p>${alerjenKalin(d.ic, d.al || [])}</p>
      ${d.al?.length ? `<p><b>Alerjenler:</b> ${esc(d.al.join(', '))}</p>` : ''}${d.iz?.length ? `<p class="ui-iz">İz miktarda içerebilir: ${esc(d.iz.join(', '))}</p>` : ''}</details>`
    : d.al?.length || d.iz?.length ? `<p class="ui-satir">${d.al?.length ? `<b>Alerjenler:</b> ${esc(d.al.join(', '))}` : ''}${d.iz?.length ? `<span class="ui-iz">İz miktarda içerebilir: ${esc(d.iz.join(', '))}</span>` : ''}</p>` : '';
  const katkilar = d.ka?.length ? `<p class="ui-alt-baslik">Katkı maddeleri</p><div class="cip-sira sar">${d.ka.map((e) => `<button class="cip ui-katki" data-katki="${esc(e)}" aria-expanded="false">${esc(e)}${katki?.[e]?.ad ? ` <span>${esc(katki[e].ad)}</span>` : ''}</button>`).join('')}</div><div class="ui-katki-aciklama" data-katki-aciklama hidden></div>` : '';
  const rozet = [
    d.ns ? `<span class="ui-rozet ns ns-${d.ns}">Nutri-Score <b>${d.ns.toUpperCase()}</b></span>` : null,
    evet(d.pm, 'Palm yağı içerir', 'Palm yağı yok'), evet(d.tt, d.tl?.length ? `Tatlandırıcı: ${esc(d.tl.slice(0, 2).join(', '))}` : 'Tatlandırıcı içerir', null),
    evet(d.vg, 'Vegan', null), d.vg ? null : evet(d.vj, 'Vejetaryen', null), evet(d.gl, 'Glutensiz', null),
  ].filter(Boolean).map((x) => (x.startsWith('<') ? x : `<span class="ui-rozet">${x}</span>`)).join('');
  const kaynak = `${d.kn === 'market' ? 'Market etiketi' : 'Open Food Facts katkıcıları (ODbL)'}${tarih ? `, ${tarihYaz(tarih)}` : ''}${b.lt || d.lt ? '. Lif etikette yok, yaklaşık' : ''}${DOGRULAMA[d.dg ?? 'g'] ? `. ${DOGRULAMA[d.dg ?? 'g']}` : ''}${d.ur ? `. Üretici: ${esc(d.ur)}` : ''}${d.me ? `. Menşei: ${esc(d.me)}` : ''}`;
  return `<section class="urun-icerik" aria-label="Ürün içeriği">
    <h3>Bu üründe neye bakmalı?</h3>
    ${tahminiMi(d) ? `<p class="ui-not ui-tahmin">${tahminNotu(d)}</p>` : ''}
    ${d.dg === 's' ? '' : `<p class="ui-not">${notlar.join(' ')}</p>`}
    ${isikHtml ? `<div class="ui-isiklar" aria-label="100 ${birim} başına">${isikHtml}</div>` : ''}
    ${rozet ? `<div class="ui-rozetler">${rozet}</div>` : ''}
    ${d.nv ? `<p class="ui-satir"><b>İşlenme düzeyi ${d.nv}:</b> ${NOVA[d.nv]}</p>` : ''}
    <p class="ui-alt-baslik">Besin değerleri</p>${tablo}
    ${icindekiler}${katkilar}
    <p class="ui-kaynak">Kaynak: ${kaynak}</p>
  </section>`;
}
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function tarihYaz(t) { const [y, a, g] = String(t).split('-').map(Number); return y && a && g ? `${g} ${AY[a - 1]} ${y}` : esc(t); }

// Porsiyon sayfasına yerleştirir (yer: boş kutu). Katkı çipine dokununca sözlükten açıklama.
export async function icerikKur(yer, b) {
  const [m] = await Promise.all([detayYukle(), katkiYukle()]);
  if (!yer.isConnected) return;
  const d = m.DETAY[b.id] || {};
  yer.innerHTML = icerikHtml(b, d, { tarih: m.TARIH });
  // Üstteki kısa atıf: değer market etiketindense Open Food Facts yazılmaz (kayıt satırında kaynak yok, içerik verisi gelince düzelir)
  const atif = d.kn === 'market' && yer.closest?.('.sayfa')?.querySelector('[data-por-atif]');
  if (atif) atif.textContent = `Besin değeri: Türkiye market etiketi${b.foto && (d.gk === 'off' || !d.gk) ? '. Fotoğraf: Open Food Facts katkıcıları, CC BY-SA 3.0' : ''}`;
  yer.addEventListener('click', (e) => {
    const c = e.target.closest('[data-katki]');
    if (!c) return;
    const kutu = yer.querySelector('[data-katki-aciklama]');
    const acik = c.getAttribute('aria-expanded') === 'true';
    yer.querySelectorAll('[data-katki]').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    if (acik) { kutu.hidden = true; return; }
    c.setAttribute('aria-expanded', 'true');
    const k = katki?.[c.dataset.katki];
    kutu.innerHTML = k ? `<b>${esc(c.dataset.katki)}${k.ad ? `, ${esc(k.ad)}` : ''}</b>${k.islev ? `<span>${esc(k.islev)}</span>` : ''}${k.aciklama ? `<p>${esc(k.aciklama)}</p>` : ''}${k.kaynak ? `<small>Kaynak: ${esc(k.kaynak)}</small>` : ''}`
      : `<b>${esc(c.dataset.katki)}</b><p>Bu katkı maddesinin açıklaması henüz sözlükte yok.</p>`;
    kutu.hidden = false;
  });
}

// Haftalık içerik özeti (İlerleme > Beslenme kartı için; kart birleşimde koordinatörde): son 7 günde yenen markalı ürünlerde
// alınan katkı maddeleri ve çok işlenmiş (NOVA 4) ürün oranı. gunler: store gunler, bugun: 'YYYY-AA-GG'.
// Dönen: { urun: kayıt sayısı (içerik verisi olan), katkilar: [[E-kodu, kaç kez]] çoktan aza, nova: { bilinen, cok }, oran }
export async function haftalikIcerikOzeti(gunler, bugun) {
  const { DETAY } = await detayYukle();
  const d0 = new Date(`${bugun}T12:00:00`); d0.setDate(d0.getDate() - 6);
  const alt = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
  let urun = 0, bilinen = 0, cok = 0;
  const ka = new Map();
  for (const [t, g] of Object.entries(gunler || {})) {
    if (t < alt || t > bugun) continue;
    for (const l of Object.values(g?.ogun || {})) for (const x of l || []) {
      const d = x.fid && DETAY[x.fid];
      if (!d) continue;
      urun++;
      if (d.nv) { bilinen++; if (d.nv === 4) cok++; }
      for (const e of d.ka || []) ka.set(e, (ka.get(e) || 0) + 1);
    }
  }
  return { urun, katkilar: [...ka].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), nova: { bilinen, cok }, oran: bilinen ? cok / bilinen : null };
}

// ---------- Fotoğraf kaynağı (18 Aralık, kullanıcı: "Fotoğraf altına kaynak ismi yazılacak, en küçük puntoda, sağ altta") ----------
// Kaynak kodu → görünen ad (görsel penceresinin market görselleri dahil); bilinmeyen kod baş harfi büyük yazılır
const KAYNAK_AD = { off: 'Open Food Facts', 'off-benzer': 'Open Food Facts', migros: 'Migros', a101: 'A101', bim: 'BİM', sok: 'ŞOK', 'şok': 'ŞOK',
  carrefour: 'CarrefourSA', carrefoursa: 'CarrefourSA', getir: 'Getir', macro: 'Macrocenter', macrocenter: 'Macrocenter', hepsiburada: 'Hepsiburada',
  trendyol: 'Trendyol', marka: 'Üretici', uretici: 'Üretici', wikimedia: 'Wikimedia Commons', pexels: 'Pexels' };
// Market sayfası bağlantısı kısaltılmış saklanır (tools/paketli-uret.mjs): "/urun-p-123" → önek + yol
const KAYNAK_ONEK = { migros: 'https://www.migros.com.tr' };
export const kaynakAdi = (gk = 'off') => KAYNAK_AD[String(gk).toLocaleLowerCase('tr')] || String(gk).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
// Dönen: { kisa, tam, lisans, url }
export function urunGorselAtif(b, d = {}) {
  const gk = d.gk || 'off', ad = kaynakAdi(gk);
  const off = /^off/.test(gk);
  const lisans = d.gli || (off ? 'CC BY-SA 3.0' : '');
  const url = d.gs ? (d.gs.startsWith('/') && KAYNAK_ONEK[gk] ? KAYNAK_ONEK[gk] + d.gs : d.gs) : off && b.barkod ? `https://world.openfoodfacts.org/product/${b.barkod}` : '';
  const tam = off ? `Fotoğraf: Open Food Facts katkıcıları${d.gy ? ` (${d.gy})` : ''}${gk === 'off-benzer' ? ', aynı markanın benzer ürünü' : ''}`
    : `Fotoğraf: ${ad}${gk === 'marka' ? ' (üreticinin ürün görseli)' : ' ürün sayfası'}; tanıtım görseli, talep hâlinde kaldırılır`;
  return { kisa: ad, tam, lisans, url };
}
// Fotoğrafın sağ alt köşesindeki kaynak hapı ve dokununca açılan tam atıf (ortak işaretleme; js/besinAyrinti.js de kullanır)
export function kaynakHapi({ kisa, tam, lisans, url }) {
  return `<button type="button" class="foto-kaynak" data-foto-kaynak aria-expanded="false" aria-label="Fotoğraf kaynağı: ${esc(kisa)}" title="${esc(tam)}${lisans ? `, ${esc(lisans)}` : ''}">${esc(kisa)}</button>
    <div class="foto-atif" data-foto-atif hidden><p>${esc(tam)}${lisans ? `, ${esc(lisans)}` : ''}</p>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Kaynağı aç</a>` : ''}</div>`;
}
export function kaynakDinle(kok) {
  kok.addEventListener('click', (e) => {
    const h = e.target.closest('[data-foto-kaynak]');
    if (!h) return;
    const a = h.parentElement.querySelector('[data-foto-atif]');
    const acik = h.getAttribute('aria-expanded') !== 'true';
    h.setAttribute('aria-expanded', String(acik)); a.hidden = !acik;
  });
}
// Ürün fotoğrafının büyük hâli (porsiyon sayfasında küçük görsele dokununca): sağ altta kaynak
export async function buyukGorselAc(b, foto) {
  const [{ sayfaAc }, m] = await Promise.all([import('./ui.js'), detayYukle()]);
  const at = urunGorselAtif(b, m?.DETAY?.[b.id] || {});
  const { sayfa } = sayfaAc({ baslik: b.ad, sinif: 'buyuk-gorsel', icerik: `<figure class="bg-kapak"><img src="${esc(foto)}" alt="${esc(b.ad)}. ${esc(at.tam)}" decoding="async">${kaynakHapi(at)}</figure>` });
  kaynakDinle(sayfa);
  return sayfa;
}
