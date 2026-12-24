// "Bedenimi bul" akışı (24 Aralık 2026 yenilemesi; docs/tasarim/BEDEN_BUL.md). Her adımda tek soru, her soruda büyük manken:
// giydiğin üst, giydiğin pantolon, kıyafetin nasıl otursun, karnın, (erkek) göğsün ya da (kadın) kalçan → bedenin.
// Mezurayla zaten bilinen ölçünün sorusu sorulmaz; boy, kilo, yaş ve cinsiyet profilden gelir. Cevaplar beden.bul'a yazılır;
// hesap js/bedenHesap.js (bedenEkran.bedenim), bütün ekranlar aynı sonucu gösterir. Görseller img/giyim.
import { store, anahtar } from './store.js';
import { sayfaAc, ikon, esc, titret, bildir } from './ui.js';
import { KALIPLAR, turler, bulunmaEki } from './beden.js';
import { SEKILLER, BILMIYORUM, sekilSorulari } from './bedenTahmin.js';
import { MARKA_SIRASI } from './bedenHesap.js';
import { tumTablolar, favoriler, cins, bedenAyari, bedenim, olculer, profilTahmini, bulKaydet, bulKaldir } from './bedenEkran.js';
import { sahneHtml, markaSatiri, markaSecici, tumMarkalarAc } from './bedenimEkran.js';
import { kalipYolu, sekilYolu, resim } from './bedenGorsel.js';

const HIS = [['dar', 'Dar'], ['tam', 'Tam'], ['bol', 'Bol']];
const KALIP_ALT = { dar: 'Vücuda oturan', normal: 'Ne dar ne bol', rahat: 'Bol, rahat' };
const SORU = {
  karin: { baslik: 'Karnın hangisine benziyor?', olcu: 'karin' },
  gogus: { baslik: 'Göğsün hangisine benziyor?', olcu: 'gogus' },
  kalca: { baslik: 'Kalçan hangisine benziyor?', olcu: 'kalca' },
};
const GIYILEN = {
  ust: { baslik: 'Şu an hangi beden giyiyorsun?', alt: 'Sana iyi olan bir tişörtünün markasını ve bedenini seç.' },
  pantolon: { baslik: 'Hangi beden pantolon giyiyorsun?', alt: 'Sana iyi olan bir pantolonunun markasını ve bedenini seç.' },
};

// ---------- Durum ----------
// Sorulacak adımlar: mezurayla bilinen ölçünün giydiği ve şekli sorulmaz (karın pantolon belini de söyler)
export function bulAdimlari(s = store.get()) {
  const { olcu } = olculer(s);
  const k = cins(s) === 'k';
  const altBilinir = k ? olcu.kalca != null && (olcu.bel != null || olcu.pantolonBel != null) : olcu.pantolonBel != null || olcu.karin != null;
  return [
    ...(olcu.gogus == null ? ['giyilen-ust'] : []),
    ...(altBilinir ? [] : ['giyilen-pantolon']),
    'kalip',
    ...sekilSorulari(cins(s)).filter((q) => (q === 'karin' ? olcu.karin == null && !altBilinir : olcu[SORU[q].olcu] == null)),
    'sonuc',
  ];
}
// d: { adim, kalip, karin, gogus | kalca ('bilmiyorum' = orta), giyilen: { ust, pantolon: { marka, beden, his } | null }, tur }
export function bulBaslangic(s = store.get(), { tur = 'ust' } = {}) {
  const a = bedenAyari(s);
  const g = (x) => (a.bul?.giyilen || []).find((y) => y.tur === x) || null;
  const d = { adim: 0, kalip: a.kalip || 'normal', tur, giyilen: { ust: g('ust'), pantolon: g('pantolon') } };
  for (const soru of sekilSorulari(cins(s))) d[soru] = a.bul?.[soru] || BILMIYORUM;
  return d;
}
export const bulSekli = (s, d) => Object.fromEntries(sekilSorulari(cins(s)).map((soru) => [soru, d[soru] || BILMIYORUM]));
// Yarım cevap (yalnız marka) sayılmaz. Kilo, o bedeni giydiği andaki kilo olarak saklanır: sonra kilo verince ölçü taşınır
export function bulGiyilen(s, d) {
  return ['ust', 'pantolon'].map((tur) => { const g = d.giyilen?.[tur]; return g?.marka && g.beden ? { marka: g.marka, tur, beden: g.beden, his: g.his || 'tam', kilo: g.kilo || s.profil?.kilo || null, tarih: g.tarih || anahtar() } : null; }).filter(Boolean);
}
const cevap = (s, d) => ({ ...bulSekli(s, d), giyilen: bulGiyilen(s, d) });
const varsayim = (s, d) => ({ ...s, beden: { ...(s.beden || {}), kalip: d.kalip, kalipTur: {}, bul: cevap(s, d) } });

// ---------- Adım parçaları (saf; testlenir) ----------
const ilerleme = (i, n) => `<div class="bb-ilerleme" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}" aria-label="Adım ${i + 1} / ${n}">${Array.from({ length: n }, (_, k) => `<span class="${k <= i ? 'dolu' : ''}"></span>`).join('')}</div>`;
// Üç görsel üst üste; yalnız seçili görünür (aynı kamera, kaymadan geçer)
const sahne = (sinif, l, sec) => `<div class="bb-sahne ${sinif}" aria-hidden="true">${l.map(([id, src]) => resim(src, id === sec ? 'gorun' : '')).join('')}</div>`;

export function kalipAdimi(s, d) {
  return `<h3 class="bb-baslik">Kıyafeti nasıl seversin?</h3>
    ${sahne('kalip', KALIPLAR.map((k) => [k.id, kalipYolu(s, k.id)]), d.kalip)}
    <div class="bb-secenekler" role="radiogroup" aria-label="Kalıp tercihi">${KALIPLAR.map((k) => `<button type="button" class="bb-secenek" role="radio" aria-checked="${k.id === d.kalip}" data-bb-kalip="${k.id}"><span class="bb-kirp">${resim(kalipYolu(s, k.id))}</span><b>${k.ad}</b><small>${KALIP_ALT[k.id]}</small></button>`).join('')}</div>`;
}
export function sekilAdimi(s, d, soru) {
  const sec = d[soru] || BILMIYORUM, gor = sec === BILMIYORUM ? 'orta' : sec;
  return `<section class="bb-adim" data-bb-soru="${soru}"><h3 class="bb-baslik">${SORU[soru].baslik}</h3>
    ${sahne(soru, SEKILLER[soru].map((x) => [x.id, sekilYolu(s, soru, x.id)]), gor)}
    <div class="bb-secenekler" role="radiogroup" aria-label="${SORU[soru].baslik}">${SEKILLER[soru].map((x) => `<button type="button" class="bb-secenek" role="radio" aria-checked="${x.id === sec}" data-bb-sekil="${soru}" data-deger="${x.id}"><span class="bb-kirp ${soru}">${resim(sekilYolu(s, soru, x.id))}</span><b>${x.ad}</b></button>`).join('')}</div>
    <button type="button" class="cip bb-bilmiyorum" aria-pressed="${sec === BILMIYORUM}" data-bb-sekil="${soru}" data-deger="${BILMIYORUM}">Bilmiyorum</button></section>`;
}
const giyilenTablolar = (s, tur) => tumTablolar(s).filter((t) => t.cins === cins(s) && t.tur === tur && !t.standart);
// Favoriler, sonra en çok giyilen markalar
function giyilenMarkalar(s, tur) {
  const favs = favoriler(s), sira = (m) => (favs.includes(m) ? favs.indexOf(m) - 50 : (MARKA_SIRASI.indexOf(m) + 1 || 99));
  return giyilenTablolar(s, tur).map((t) => t.marka).sort((a, b) => sira(a) - sira(b));
}
export function giyilenAdimi(s, d, tur) {
  const g = d.giyilen[tur] || {}, tablolar = giyilenTablolar(s, tur);
  const adlar = giyilenMarkalar(s, tur);
  const t = tablolar.find((x) => x.marka === g.marka);
  return `<section class="bb-giyilen" data-bb-giyilen="${tur}"><h3 class="bb-baslik">${GIYILEN[tur].baslik}</h3><p class="bb-alt">${GIYILEN[tur].alt}</p>
    ${markaSecici(adlar.map((marka) => ({ marka, sag: marka === g.marka ? g.beden : '' })), { secili: g.marka, oznitelik: 'data-bb-marka', hepsiOznitelik: 'data-bb-hepsi' })}
    ${t ? `<div class="bb-alan"><p>${esc(bulunmaEki(g.marka))} bedenin</p><div class="cip-sira sarili">${t.bedenler.map((b) => `<button type="button" class="cip" data-bb-beden="${esc(b.ad)}" aria-pressed="${b.ad === g.beden}">${esc(b.ad)}</button>`).join('')}</div></div>` : ''}
    ${t && g.beden ? `<div class="bb-alan"><p>Üstünde nasıl duruyor?</p><div class="bolumlu" role="group" aria-label="Üstünde nasıl duruyor?">${HIS.map(([id, ad]) => `<button type="button" class="cip" data-bb-his="${id}" aria-pressed="${id === (g.his || 'tam')}">${ad}</button>`).join('')}</div></div>` : ''}</section>`;
}
export function sonucAdimi(s, d) {
  const s2 = varsayim(s, d), durum = profilTahmini(s2)?.durum;
  if (durum === 'hamile') return '<h3 class="bb-baslik">Şimdilik mezurayla</h3><p class="ikincil" data-bb-hamile>Hamilelikte vücut ölçüleri hızla değişir; tahmin yapmıyorum. Mezurayla ölçmek en doğrusu.</p>';
  if (durum !== 'tamam') return '<h3 class="bb-baslik">Profilin eksik</h3><p class="ikincil" data-bb-eksik>Tahmin için profilinde boy, kilo ve yaş olmalı.</p>';
  const b = bedenim(d.tur, s2);
  const hepsi = turler(cins(s)).map((t) => ({ t, g: bedenim(t.id, s2).genel })).filter((x) => x.g);
  return `<div class="bb-sonuc">${sahneHtml(s2, d.tur, b, { kalip: d.kalip })}
    <div class="bb-turler" role="group" aria-label="Giysi türleri">${hepsi.map(({ t, g }) => `<button type="button" class="bb-tur-k" data-bb-tur="${t.id}" aria-pressed="${t.id === d.tur}"><span>${t.kisa}</span><b data-birimsiz="beden harfi">${esc(g.beden || 'Yok')}</b></button>`).join('')}</div>
    <section class="kart duz bdn-markalar"><div class="kart-bas"><h2>Markalarda</h2></div>${b.satirlar.filter((m) => !m.yok).slice(0, 4).map(markaSatiri).join('')}</section></div>`;
}
export function bulAdimHtml(s, d) {
  const l = bulAdimlari(s), n = l.length, i = Math.min(d.adim, n - 1), ad = l[i], son = ad === 'sonuc';
  const govde = son ? sonucAdimi(s, d) : ad === 'kalip' ? kalipAdimi(s, d) : ad.startsWith('giyilen-') ? giyilenAdimi(s, d, ad.slice(8)) : sekilAdimi(s, d, ad);
  const bos = ad.startsWith('giyilen-') && !d.giyilen[ad.slice(8)]?.beden;
  const kaydedilir = son && profilTahmini(varsayim(s, d))?.durum === 'tamam';
  const ileri = son ? (kaydedilir ? `<button type="button" class="dugme" data-bb-kaydet>${ikon('tamam', 'k')} Kaydet</button>` : '')
    : `<button type="button" class="dugme${bos ? ' ikincil-d' : ''}" data-bb-ileri>${bos ? 'Atla' : i === n - 2 ? 'Bedenimi göster' : 'Devam'}</button>`;
  return `${ilerleme(i, n)}
    <div class="bb-adim" data-bb-adim="${ad}">${govde}</div>
    <div class="bb-eylem yapiskan-alt">${i > 0 ? '<button type="button" class="dugme ikincil-d" data-bb-geri>Geri</button>' : ''}${ileri}</div>
    ${son && bedenAyari(s).bul ? '<button type="button" class="metin-dugme bb-kaldir" data-bb-kaldir>Cevaplarımı sil</button>' : ''}`;
}

// ---------- Alt sayfa ----------
export function bedenBulAc({ sonra, tur = 'ust' } = {}) {
  const d = bulBaslangic(store.get(), { tur });
  const { sayfa, kapat } = sayfaAc({ baslik: 'Bedenimi bul', sinif: 'tam-boy bb-sayfa as as-beden', icerik: '<div class="yigin" data-bb></div>' });
  const kok = sayfa.querySelector('[data-bb]');
  const ciz = (basaDon = false) => {
    kok.innerHTML = bulAdimHtml(store.get(), d);
    if (basaDon) sayfa.querySelector('.sayfa-govde')?.scrollTo(0, 0);
  };
  // Seçim yalnız işaretleri ve sahneyi değiştirir: görseller yeniden yüklenmez, geçiş akar
  const sec = (dugme, sira) => {
    for (const b of dugme.closest('.bb-adim, [data-bb-soru]').querySelectorAll('[role="radio"]')) b.setAttribute('aria-checked', String(b === dugme));
    kok.querySelectorAll('.bb-sahne img').forEach((g, i) => g.classList.toggle('gorun', i === sira));
    kok.querySelector('.bb-bilmiyorum')?.setAttribute('aria-pressed', String(!dugme.matches('[role="radio"]')));
  };
  kok.addEventListener('click', (e) => {
    const x = (s) => e.target.closest(s);
    const adim = bulAdimlari()[d.adim], gt = adim?.startsWith('giyilen-') ? adim.slice(8) : null;
    if (x('[data-bb-kalip]')) { const b = x('[data-bb-kalip]'); d.kalip = b.dataset.bbKalip; titret(8); sec(b, KALIPLAR.findIndex((k) => k.id === d.kalip)); return; }
    if (x('[data-bb-sekil]')) {
      const b = x('[data-bb-sekil]'), soru = b.dataset.bbSekil; d[soru] = b.dataset.deger; titret(8);
      sec(b, SEKILLER[soru].findIndex((k) => k.id === (d[soru] === BILMIYORUM ? 'orta' : d[soru]))); return;
    }
    if (x('[data-bb-hepsi]')) { tumMarkalarAc(giyilenMarkalar(store.get(), gt).map((marka) => ({ marka })), { secili: d.giyilen[gt]?.marka, sec: (m) => { if (d.giyilen[gt]?.marka !== m) d.giyilen[gt] = { marka: m }; ciz(); } }); return; }
    if (x('[data-bb-marka]')) { const m = x('[data-bb-marka]').dataset.bbMarka; d.giyilen[gt] = d.giyilen[gt]?.marka === m ? null : { marka: m }; titret(8); ciz(); return; }
    if (x('[data-bb-beden]')) { d.giyilen[gt] = { marka: d.giyilen[gt].marka, his: d.giyilen[gt].his || 'tam', beden: x('[data-bb-beden]').dataset.bbBeden }; titret(8); ciz(); return; }
    if (x('[data-bb-his]')) { d.giyilen[gt] = { ...d.giyilen[gt], his: x('[data-bb-his]').dataset.bbHis }; titret(8); ciz(); return; }
    if (x('[data-bb-tur]')) { d.tur = x('[data-bb-tur]').dataset.bbTur; titret(8); ciz(); return; }
    if (x('[data-bb-ileri]')) { d.adim += 1; ciz(true); return; }
    if (x('[data-bb-geri]')) { d.adim = Math.max(0, Math.min(d.adim, bulAdimlari().length - 1) - 1); ciz(true); return; }
    if (x('[data-bb-kaydet]')) {
      const s = store.get();
      bulKaydet({ kalip: d.kalip, sekil: bulSekli(s, d), giyilen: bulGiyilen(s, d) });
      titret(15); bildir('Bedenlerin kaydedildi'); kapat(); sonra?.(); return;
    }
    if (x('[data-bb-kaldir]')) { bulKaldir(); bildir('Cevapların silindi'); kapat(); sonra?.(); }
  });
  ciz();
}
