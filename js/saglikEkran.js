// Ölçüm > Sağlık: tansiyon, dinlenme nabzı, uyku, kan tahlili, aylık form testi. Her birinde giriş, geçmiş ve trend.
import { store, anahtar } from './store.js';
import { veri, tansiyonSinif, tansiyonUyari, TAHLIL, tahlilDegerlendir, FORM, kaydet, sil, geriKoy, apneDurumu } from './saglik.js';
import { sayfaAc, ikon, esc, sayi, ondalik, okuSayi, bildir, tarihYaz, tarihAlani } from './ui.js';
import { tansiyonGrafigi, tansiyonSinifi, grafikYerlestir, grafikBagla, RENK, degerlerBag, grafikBasi, durumYaziRengi } from './charts.js';
import { gunEkle } from './store.js';
import { spo2Dusuk } from './hcVeri.js';
import { kocKarti, aralikSeridi } from './kocKarti.js';
import { simgeGlif } from './simgeler.js';
import { renkStili } from './ui.js';
import { panoHtml } from './saglikPano.js';
import { uykuEkranAc } from './uykuEkran.js';
import { OLCU, olcuAc } from './olcuEkran.js';
import { stil } from './saatEkran.js';

// Rozet tek satır, 11 px (İnceleme 1, madde 2): ROZET_SIGAR karakterden uzun adda kısa ad ("3. evre"), tam ad title'da
// ve satırın alt metninde (rozetTam) görünür
export const ROZET_SIGAR = 14;
export const rozetMetni = (s) => (s.kisa && s.ad.length > ROZET_SIGAR ? s.kisa : s.ad);
const rozet = (s) => (s ? `<span class="rozet tek ${s.renk === 'iyi' ? '' : s.renk}"${rozetMetni(s) !== s.ad ? ` title="${esc(s.ad)}" aria-label="${esc(s.ad)}"` : ''}>${esc(rozetMetni(s))}</span>` : '');
const rozetTam = (s) => (s && rozetMetni(s) !== s.ad ? `, ${esc(s.ad)}` : '');

const tansiyonBolge = (b, k) => (b >= 140 || k >= 90 ? 'saglik' : b >= 130 || k >= 85 ? 'ust' : 'aralik');
const IYI_SVG = (r) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r}" opacity=".2"/><path d="M3 6.5l2.2 2.2L9.5 4" stroke="${r}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const UYARI_SVG = (r) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r}" opacity=".2"/><path d="M6 3.2v3.6M6 8.8v.1" stroke="${r}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
// Tansiyon kutusunun durum satırı: simge ve metin durum renginde. acil: tehlikeli değer (≥ 180/110, acil koç kartıyla aynı
// eşik) → kırmızı zemin, beyaz yazı rozet; kırmızı yalnız burada (UYARI_KARTLARI kuralı).
function tansiyonDurumu(tn) {
  if (tansiyonSinif(tn.buyuk, tn.kucuk).seviye >= TANSIYON_ACIL_SEVIYE) return '<div class="g-k-durum"><span class="rozet tek g-k-acil">Çok yüksek</span></div>';
  const b = tansiyonBolge(tn.buyuk, tn.kucuk), r = RENK[b];
  return `<div class="g-k-durum" style="color:${durumYaziRengi(b)}">${b === 'aralik' ? IYI_SVG(r) : UYARI_SVG(r)}${{ aralik: 'Normal', ust: 'Yüksek normal', saglik: 'Yüksek' }[b]}</div>`;
}
// Uyku süresi: önce dakikaya yuvarlanır, 60 dakika saate taşınır (7,999 sa → "8", "7 sa 60" değil). Birim ayrı:
// dakika varsa "7 sa 30" + "dk", tam saatte "8" + "sa".
const toplamDk = (h) => Math.round(h * 60);
export const saatYaz = (h) => { const t = toplamDk(h), sa = Math.floor(t / 60), dk = t % 60; return dk ? `${sa} sa ${dk}` : `${sa}`; };
export const saatBirim = (h) => (toplamDk(h) % 60 ? 'dk' : 'sa');

// Health Connect'ten gelen kaydın kaynak rozeti (ör. Huawei Health)
const kaynak = (x) => (x?.kaynak === 'hc' ? ` <span class="rozet notr hc" title="Health Connect">${esc(x.kaynakAd || 'HC')}</span>` : '');

// Denetim 8 / C29: kan tahlili satırı rozetsiz; durumu yazıyla söyler ("2 değer yüksek", "1 değer düşük", "değerler iyi")
export function tahlilOzeti(th, cinsiyet = 'e') {
  if (!th) return '';
  let yuksek = 0, dusuk = 0;
  for (const k of Object.keys(TAHLIL)) {
    const c = th[k] != null ? tahlilSinifi(k, th[k], cinsiyet) : null;
    if (!c || c.renk === 'iyi') continue;
    if (/düşük/i.test(c.ad) && !/yüksek/i.test(c.ad)) dusuk++; else yuksek++;
  }
  if (!yuksek && !dusuk) return 'değerler iyi';
  return [yuksek ? `${yuksek} değer yüksek` : '', dusuk ? `${dusuk} değer düşük` : ''].filter(Boolean).join(', ');
}

const tuplerHtml = (th, cinsiyet) => `<div class="sg-tupler" aria-hidden="true">${Object.keys(TAHLIL).filter((k) => th[k] != null).map((k) => `<i class="${tahlilSinifi(k, th[k], cinsiyet)?.renk || ''}"></i>`).join('')}</div>`;
export function saglikKarti() {
  const s = store.get();
  const v = veri(s);
  const th = v.tahlil?.at(-1);
  const uyari = tansiyonUyari(s);
  const spo2 = spo2Dusuk(s);
  const thDurum = tahlilOzeti(th, s.profil.cinsiyet);
  return `
    <section class="sp" data-tur="saglik">
      ${uyari ? (uyari.acil ? kocKarti({ seviye: 'acil', baslik: `Tansiyonun ${uyari.buyuk}/${uyari.kucuk}`, sinif: 'saglik-ici',
        metin: '5 dakika dinlenip yeniden ölç. Yine bu düzeydeyse ya da baş ağrısı, göğüs ağrısı, görme bozukluğu varsa <b>hemen bir sağlık kuruluşuna başvur.</b>',
        eylemler: [{ ad: 'Yeniden ölç', attr: 'data-saglik-ac="tansiyon"' }, { ad: "112'yi ara", birincil: true, href: 'tel:112' }] })
        : kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Tansiyonun için doktora görün', metin: esc(uyari.metin), sinif: 'saglik-ici', not: 'Bu bir tanı değil.' })) : ''}
      ${spo2 ? kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Gece oksijen değerin birkaç gecedir düşük', sinif: 'saglik-ici',
        metin: `Saatin son ${spo2.length} gece ortalama <b>%${spo2.map((x) => String(x.deger).replace('.', ',')).join(', %')}</b> ölçtü. Horlama ya da gündüz uykululuk da varsa bir doktora danış.`, not: 'Bu bir tanı değil.' }) : ''}
      ${panoHtml(s, { tansiyonDurumu, tahlilAlt: thDurum, tansiyonCizim, tahlilCizim: th ? tuplerHtml(th, s.profil.cinsiyet) : '' })}
      ${(() => {
        const ad = apneDurumu(s);
        // K8: kapatılınca (×, profil.apne = 'gec') bir daha sorulmaz
        // Ö TUR 1 (bulgu 8): başlık ve alt not kalktı; soru tek cümle, iki düğme ve kapat
        if (ad === 'soru') return `<div class="oneri apne-soru" style="margin-bottom:var(--b-2)">${ikon('ay')}<div class="esnek"><div class="satir arasi" style="align-items:flex-start;gap:var(--b-2);flex-wrap:nowrap"><b>Uyurken horluyor musun ya da gündüz çok uykulu musun?</b><button type="button" class="ipucu-x" data-apne="gec" aria-label="Soruyu kapat">${ikon('kapat', 'k')}</button></div>
          <div class="satir" style="gap:var(--b-2);margin-top:var(--b-2)"><button class="dugme ikincil-d kucuk-d" data-apne="evet">Evet</button><button class="dugme ikincil-d kucuk-d" data-apne="hayir">Hayır</button></div></div></div>`;
        if (ad === 'doktor') return kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Uykun için doktoruna danış', sinif: 'saglik-ici',
          metin: 'Horlama ya da gündüz uykululuğu, boyun ölçün ve kilonla birlikte uyku apnesine işaret edebilir. Aile hekimine söyle; gerekirse uyku testi ister.',
          eylemler: [{ ad: 'Anladım', attr: 'data-apne="kapat"' }], not: 'Bu bir tanı değil. Kilo vermek de çoğu zaman belirgin rahatlama sağlar.' });
        return '';
      })()}
    </section>`;
}

// Boş sağlık ölçülerinin tek giriş satırı: eksik olanların (hepsi doluysa üçünün) kutuları ve saat bağlama
export function saglikSecAc() {
  const v = veri(), l = [['nabiz', 'nabiz'], ['tansiyon', 'tansiyon'], ['uyku', 'uyku']];
  const eksik = l.filter(([, a]) => !v[a]?.length);
  return import('./elleGir.js').then((m) => m.elleGirAc({ turler: (eksik.length ? eksik : l).map(([t]) => t), baslik: 'Sağlık verisi ekle', saat: true }));
}

// Giriş ekranları ayrı dosyalarda (js/elleGir.js); kayıttan sonra bu sayfa yeniden çizilir
const elleAc = (tur, sonra) => import('./elleGir.js').then((m) => m.elleAc(tur, undefined, { sonra }));

export function saglikAc(tur) {
  stil();
  if (tur === 'adim') { import('./adimEkran.js').then((m) => m.adimDetayAc()); return; }
  if (tur === 'uyku') { uykuEkranAc(); return; }
  if (OLCU[tur]) { olcuAc(tur); return; }
  ({ tansiyon: tansiyonAc, tahlil: tahlilAc, form: formAc })[tur]?.();
}

// ---------- Y-06 (1.15.0): alt sayfa düzeni ----------
// Üstte durum (büyük değer + tek kelime bant), altında grafik. Yönerge "Nasıl ölçülür?" kart penceresinde (hikâye
// saglik-<tür>, js/hikayeler.js); giriş formu "Ekle" ile açılan ikinci alt sayfada. Veri yokken kısa boş durum.
// Veri yokken düğmeler alt alta: önce "İlk ölçümünü ekle" (birincil), altında "Nasıl ölçülür?"
const eylemSatiri = (tur, bos, { ilk = 'İlk ölçümünü ekle', nasil = 'Nasıl ölçülür?' } = {}) => {
  const n = `<button type="button" class="dugme ikincil-d" data-hikaye="saglik-${tur}">${nasil}</button>`;
  const e = `<button type="button" class="dugme" data-saglik-ekle>${bos ? ilk : `${ikon('arti', 'k')} Ekle`}</button>`;
  return `<div class="sg-eylem${bos ? ' bos' : ''}">${bos ? e + n : n + e}</div>`;
};
const bosDurum = (metin, simge) => `<div class="sg-bos rk">${simgeGlif(simge, 148)}<p>${metin}</p></div>`;
// Baş kutu: büyük değer ve durum, altında ölçünün kendi çizimi (sayının nerede durduğu)
const durumBasi = (o, gorsel = '') => `<div class="g-kart g-sayfa-bas sg-hero rk">${grafikBasi(o)}${gorsel}</div>`;
const yuzdeYer = (v, a, b) => `${(Math.max(0, Math.min(1, (v - a) / (b - a))) * 100).toFixed(1)}%`;
// Ölçek çubuğu: bölge renkleri ve değerin yeri. sinir: [normalin sonu, sınırın sonu]
const olcekCubugu = (v, a, b, [s1, s2]) => `<span class="sg-olcek"><i class="b1" style="width:${yuzdeYer(s1, a, b)}"></i><i class="b2" style="left:${yuzdeYer(s1, a, b)};width:calc(${yuzdeYer(s2, a, b)} - ${yuzdeYer(s1, a, b)})"></i><i class="b3" style="left:${yuzdeYer(s2, a, b)}"></i><b style="left:${yuzdeYer(v, a, b)}"></b></span>`;
const tansiyonCizim = (b, k) => `<div class="sg-olcekler" aria-hidden="true">${olcekCubugu(b, 90, 180, [130, 140])}${olcekCubugu(k, 50, 120, [85, 90])}</div>`;
// Sayfa iskeleti: icerik() her kayıtta ve silmede yeniden çizilir (ciz grafikleri yerleştirir); ekle(yenile) "Ekle"nin
// açtığı alt sayfa
function saglikSayfasi({ baslik, icerik, ciz = () => {}, ekle, tur }) {
  const { sayfa, kapat } = sayfaAc({ baslik, sinif: `tam-boy saglik-sayfa as as-${tur}`, icerik: '' });
  const govde = sayfa.querySelector('.sayfa-govde');
  const yenile = () => { govde.innerHTML = icerik(); ciz(sayfa); grafikBagla(sayfa); };
  yenile();
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-saglik-ekle]')) { ekle(yenile); return; }
    const x = e.target.closest('[data-sil]');
    if (x && tur) { const eski = sil(tur, +x.dataset.sil); yenile(); bildir('Kayıt silindi', { geriAl: () => { geriKoy(tur, eski); if (govde.isConnected) yenile(); } }); return; }
    const d = e.target.closest('[data-duzelt]');
    if (d) ekle(yenile, +d.dataset.duzelt);
  });
  return { sayfa, kapat, yenile };
}
// "Ekle" alt sayfası: form + Kaydet. kaydet(sayfa) bildirim metni dönerse kayıt tamam: kapanır, ana sayfa yenilenir.
function ekleSayfasi({ baslik, icerik, kaydet, yenile, bagla }) {
  const { sayfa, kapat } = sayfaAc({ baslik, sinif: 'saglik-ekle', icerik: `${icerik}<button class="dugme tam" data-kaydet>Kaydet</button>` });
  bagla?.(sayfa);
  sayfa.querySelector('[data-kaydet]').onclick = () => {
    const mesaj = kaydet(sayfa);
    if (mesaj == null) return;
    kapat();
    yenile();
    bildir(mesaj);
  };
  return sayfa;
}

// Geçmiş: son 3 kayıt açık, kalanı "Daha eski" altında (alt sayfa ≤ 150 kelime, K8a)
export const GECMIS_ACIK = 3;
export function gecmisListesi(tur, satirFn) {
  const l = veri()[tur] || [];
  if (!l.length) return '';
  const satirlar = [...l].map((x, i) => [x, i]).reverse().slice(0, 30).map(([x, i]) => `
    <div class="liste-ogesi">${satirFn(x)}<button class="ikon-dugme" data-sil="${i}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`);
  return `<div class="sg-gecmis sg-g-${tur}"><h3 class="pl-baslik">Geçmiş</h3><div class="liste">${satirlar.slice(0, GECMIS_ACIK).join('')}</div>
    ${satirlar.length > GECMIS_ACIK ? `<details class="sg-tumu"><summary>Daha eski (${satirlar.length - GECMIS_ACIK})</summary><div class="liste">${satirlar.slice(GECMIS_ACIK).join('')}</div></details>` : ''}</div>`;
}

// Tansiyon kartı (Apple Sağlık düzeni): başta dönemin büyük ve küçük aralığı, grafik, altta kategori özeti
const TANSIYON_DONEM = { '1H': 7, '1A': 30, '3A': 90 };
let tansiyonDonem = '1A';
const AD = { aralik: 'Normal', ust: 'Yüksek normal', saglik: 'Yüksek' };
function tansiyonGrafikKart(sayfa, l) {
  const yer = sayfa.querySelector('[data-g]');
  const kart = document.createElement('div');
  kart.className = 'g-kart g-tn-kart';
  yer.replaceWith(kart);
  const ciz = () => {
    const bit = anahtar(), bas = gunEkle(bit, -TANSIYON_DONEM[tansiyonDonem] + 1);
    const o = l.filter((x) => x.t >= bas && x.t <= bit);
    const ara = (k) => (o.length ? (Math.min(...o.map((x) => x[k])) === Math.max(...o.map((x) => x[k])) ? `${o[0][k]}` : `${Math.min(...o.map((x) => x[k]))}–${Math.max(...o.map((x) => x[k]))}`) : '—');
    // Gün sınıfı: o günün en yüksek sınıfı; özet satırları gün sayar (Apple: "Normal · 4 gün")
    const gun = new Map();
    for (const x of o) { const c = tansiyonSinifi(x.buyuk, x.kucuk), e = gun.get(x.t); if (!e || ['aralik', 'ust', 'saglik'].indexOf(c) > ['aralik', 'ust', 'saglik'].indexOf(e)) gun.set(x.t, c); }
    const say = { aralik: 0, ust: 0, saglik: 0 };
    for (const c of gun.values()) say[c]++;
    kart.innerHTML = `
      <div class="g-haplar g-tn-donem" role="group" aria-label="Dönem">${Object.keys(TANSIYON_DONEM).map((d) => `<button type="button" class="g-hap" data-tn-donem="${d}" aria-pressed="${d === tansiyonDonem}">${d}</button>`).join('')}</div>
      <div class="g-tn-bas" data-g-deger>
        <div><span class="g-tn-et"><i class="g-tn-daire"></i>Büyük</span><b>${ara('buyuk')}</b></div>
        <div><span class="g-tn-et"><i class="g-tn-elmas"></i>Küçük</span><b>${ara('kucuk')}</b><small>mmHg</small></div>
      </div>
      <div class="g-aciklama" data-g-alt>${tarihYaz(bas, true)} – ${tarihYaz(bit, true)}, ${o.length} ölçüm</div>
      <div class="g-cizim" data-tn-g></div>
      ${gun.size ? `<div class="g-tn-ozet">${['aralik', 'ust', 'saglik'].filter((c) => say[c]).map((c) => `<div class="g-dag-satir"><i style="background:${RENK[c]}"></i><span class="g-dag-ad">${AD[c]}</span><span class="g-dag-aralik">${{ aralik: '130/85 altı', ust: '130–139 / 85–89', saglik: '140/90 ve üstü' }[c]}</span><b>${say[c]} gün</b></div>`).join('')}</div>` : ''}
      ${o.length ? degerlerBag() : ''}`;
    grafikYerlestir(kart.querySelector('[data-tn-g]'), (w) => tansiyonGrafigi({ olcumler: l, bas, bit, genislik: w, yukseklik: 220, sonEtiket: 'Bugün', etiket: `Tansiyon, ${tarihYaz(bas, true)}–${tarihYaz(bit, true)}: büyük ${ara('buyuk')}, küçük ${ara('kucuk')} mmHg, ${o.length} ölçüm` }));
    grafikBagla(kart);
  };
  kart.addEventListener('click', (e) => { const d = e.target.closest('[data-tn-donem]'); if (d) { tansiyonDonem = d.dataset.tnDonem; ciz(); } });
  ciz();
}

const tansiyonSatiri = (x) => `<span class="esnek"><b>${x.buyuk}/${x.kucuk}${kaynak(x)}</b><span>${tarihYaz(x.t, true)}${x.zaman ? `, ${x.zaman.replace(':', '.')}` : ''}${x.nabiz ? `, nabız ${x.nabiz}` : ''}${rozetTam(tansiyonSinif(x.buyuk, x.kucuk))}</span></span>${rozet(tansiyonSinif(x.buyuk, x.kucuk))}`;
// Tansiyon durumu (üst kart): son ölçüm ve sınıfı. Yazı rengi sınıfa göre (Normal yeşil, Yüksek normal amber, 140/90 üstü
// mercan; Gün temasında koyu tonlar). Kırmızı yalnız acil düzeyde (≥ 180/110, seviye 5; Ölçüm'deki acil kartla aynı eşik).
export const TANSIYON_ACIL_SEVIYE = 5;
export function tansiyonBasi(sn) {
  const sf = tansiyonSinif(sn.buyuk, sn.kucuk), acil = sf.seviye >= TANSIYON_ACIL_SEVIYE;
  return durumBasi({ baslik: 'Son ölçüm', deger: `${sn.buyuk}/${sn.kucuk}`, birim: 'mmHg', aciklama: `${tarihYaz(sn.t, true)}${sn.zaman ? `, ${sn.zaman}` : ''}`,
    durum: acil ? null : esc(sf.ad), durumRenk: tansiyonBolge(sn.buyuk, sn.kucuk), sag: acil ? '<span class="rozet tek g-k-acil">Çok yüksek</span>' : '' }, tansiyonCizim(sn.buyuk, sn.kucuk));
}
function tansiyonAc() {
  saglikSayfasi({
    baslik: 'Tansiyon', tur: 'tansiyon',
    icerik: () => {
      const l = veri().tansiyon || [];
      if (!l.length) return `${bosDurum('Henüz tansiyon kaydın yok. Haftada bir, sabah ölçmen yeter.', 'tansiyon')}${eylemSatiri('tansiyon', true)}`;
      return `${tansiyonBasi(l.at(-1))}
        <div class="grafik-kutu" data-g></div>
        ${eylemSatiri('tansiyon', false)}
        ${gecmisListesi('tansiyon', tansiyonSatiri)}`;
    },
    ciz: (sayfa) => { const l = veri().tansiyon || []; if (l.length) tansiyonGrafikKart(sayfa, l); },
    ekle: (yenile) => elleAc('tansiyon', yenile),
  });
}

// ---------- Kan tahlili ----------
// Y-07: değer girilince satırın altında aralık şeridi (aralikSeridi): yeşil bant hedef aralık, imleç değerde. Bant
// saglik.js TAHLIL'deki hedeften ve tahlilDegerlendir'in eşiklerinden (aralık uydurulmaz); enAz / enCok yalnız çizim
// ölçeğidir. Tek yönlü hedefte ("< 100") bant ölçeğin başından başlar. Renk tek başına anlam taşımaz: imlecin yazısı
// değer + birim + sınıf adı.
export function tahlilBandi(k, cinsiyet = 'e') {
  const kadin = cinsiyet === 'k';
  return {
    aclikSeker: { bant: [70, 99], enAz: 50, enCok: 160, olcek: [70, 100] },
    hba1c: { bant: [4, 5.7], enAz: 4, enCok: 8, olcek: [5.7, 6.5] },
    ldl: { bant: [0, 100], enAz: 0, enCok: 220, olcek: [100, 160] },
    hdl: { bant: [kadin ? 50 : 40, 100], enAz: 0, enCok: 100, olcek: [kadin ? 50 : 40] },
    trigliserit: { bant: [0, 150], enAz: 0, enCok: 300, olcek: [150, 200] },
    alt: { bant: [0, kadin ? 32 : 40], enAz: 0, enCok: 100, olcek: [kadin ? 32 : 40] },
  }[k] || null;
}
// Yuvarlama çelişkisi olmasın (K3): sınıf ekranda görünen değere göre verilir. Ondalıklı (HbA1c) 1 basamak, diğerleri
// tam sayı; HDL 39,5 → "40 mg/dL, Normal" (ekranda 40 görünüp "Düşük" demez), açlık şekeri 99,6 → "100, Prediyabet".
export const tahlilGorunen = (k, v) => (v == null || !(v > 0) ? v : TAHLIL[k]?.ondalik ? Math.round(v * 10) / 10 : Math.round(v));
export const tahlilSinifi = (k, v, cinsiyet = 'e') => (v == null ? null : tahlilDegerlendir(k, tahlilGorunen(k, v), cinsiyet));
// Şerit rengi sınıftan (th-iyi / th-uyari / th-guvenlik); tonlar CSS'te, Gün temasında AA (≥ 4,5:1) koyu tonlar.
export function tahlilSeridi(k, ham, cinsiyet = 'e') {
  const deger = tahlilGorunen(k, ham);
  const t = TAHLIL[k], b = tahlilBandi(k, cinsiyet), d = tahlilSinifi(k, deger, cinsiyet);
  if (!t || !b || !d || !(deger > 0)) return '';
  const yaz = (v) => `${t.ondalik ? ondalik(v) : sayi(v)} ${t.birim}`;
  return `<div class="th-serit th-${['uyari', 'guvenlik'].includes(d.renk) ? d.renk : 'iyi'}">${aralikSeridi({ deger, enAz: b.enAz, enCok: Math.max(b.enCok, deger * 1.1), bant: b.bant, olcek: b.olcek, yaz,
    sen: `${yaz(deger)}, ${d.ad}`, etiket: `${t.ad}: hedef ${t.aralik} ${t.birim}; ${yaz(deger)}, ${d.ad}` })}</div>`;
}

function tahlilAc() {
  const p = store.get().profil;
  saglikSayfasi({
    baslik: 'Kan tahlili', tur: 'tahlil',
    icerik: () => {
      const l = veri().tahlil || [];
      if (!l.length) return `${bosDurum('Henüz tahlil kaydın yok. Başlangıçta bir kontrol önerilir.', 'rapor')}${eylemSatiri('tahlil', true, { ilk: 'İlk tahlilimi ekle', nasil: 'Nasıl yaptırılır?' })}`;
      const th = l.at(-1), girilen = Object.keys(TAHLIL).filter((k) => th[k] != null);
      const takip = girilen.filter((k) => tahlilSinifi(k, th[k], p.cinsiyet)?.renk !== 'iyi').length;
      return `${durumBasi({ baslik: 'Son tahlil', deger: `${girilen.length - takip}/${girilen.length}`, birim: 'değer hedefte',
        durum: takip ? 'Takipte' : 'İyi', durumRenk: takip ? 'ust' : 'aralik', aciklama: tarihYaz(th.t, true) }, tuplerHtml(th, p.cinsiyet))}
        ${tahlilTablosu(p.cinsiyet)}
        ${eylemSatiri('tahlil', false, { nasil: 'Nasıl yaptırılır?' })}
        <div class="sg-gecmis tekli"><h3 class="pl-baslik">Tahlillerin</h3><div class="liste">${l.map((x, i) => [x, i]).reverse().slice(0, 8).map(([x, i]) => `<div class="liste-ogesi"><span class="esnek"><b>${tarihYaz(x.t)}</b><span>${Object.keys(TAHLIL).filter((k) => x[k] != null).length} değer</span></span><button type="button" class="ikon-dugme" data-duzelt="${i}" aria-label="Düzelt">${ikon('kalem', 'k')}</button><button type="button" class="ikon-dugme" data-sil="${i}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div></div>`;
    },
    ekle: (yenile, no = null) => { const eski = no == null ? null : veri().tahlil?.[no]; return ekleSayfasi({
      baslik: eski ? 'Tahlili düzelt' : 'Tahlil ekle', yenile,
      icerik: `
        <div class="alan"><label>Tahlil tarihi</label>${tarihAlani({ deger: eski?.t || anahtar(), max: anahtar(), etiket: 'Tahlil tarihi' })}</div>
        ${Object.entries(TAHLIL).map(([k, t]) => `
          <div class="tahlil-satir"><label for="th-${k}"><b>${t.ad}</b></label>
            <div class="girdi-birim"><input id="th-${k}" class="girdi" inputmode="decimal" data-th="${k}" aria-label="${esc(t.ad)}, ${t.birim}" value="${eski?.[k] != null ? ondalik(eski[k]) : ''}"><span>${t.birim}</span></div><div data-deg="${k}">${eski?.[k] != null ? tahlilSeridi(k, eski[k], p.cinsiyet) : ''}</div></div>`).join('')}`,
      bagla: (sayfa) => sayfa.addEventListener('input', (e) => {
        const k = e.target.dataset.th;
        if (k) sayfa.querySelector(`[data-deg="${k}"]`).innerHTML = tahlilSeridi(k, okuSayi(e.target.value), p.cinsiyet);
      }),
      kaydet: (sayfa) => {
        const kayit = { t: sayfa.querySelector('[data-t]').value || anahtar() };
        let n = 0;
        sayfa.querySelectorAll('[data-th]').forEach((x) => { const v = okuSayi(x.value); if (v > 0) { kayit[x.dataset.th] = v; n++; } });
        if (!n) { bildir('En az bir değer gir'); return null; }
        if (eski) sil('tahlil', no);
        kaydet('tahlil', kayit);
        return eski ? 'Tahlil düzeltildi' : 'Tahlil kaydedildi';
      },
    }); },
  });
}

function tahlilTablosu(cinsiyet) {
  const l = veri().tahlil || [];
  const son = l.slice(-4);
  const yaz = (tt, v) => (tt.ondalik ? ondalik(v) : sayi(v));
  // Her değer kendi kutusunda: son sonuç büyük, hedef bandındaki yeri, altında önceki tahliller
  return `<div class="tahlil-kutular">${Object.entries(TAHLIL).map(([k, tt]) => {
    const dolu = son.filter((x) => x[k] != null), x = dolu.at(-1), d = x ? tahlilSinifi(k, x[k], cinsiyet) : null, b = tahlilBandi(k, cinsiyet);
    const enCok = x && b ? Math.max(b.enCok, x[k] * 1.1) : 1;
    return `<div class="tahlil-kutu rk ${d?.renk || 'yok'}"><span class="tk-ad">${tt.ad}</span><b>${x ? yaz(tt, x[k]) : '—'}<small> ${tt.birim}</small></b>
      ${d && b ? `<span class="sg-olcek tk-olcek" role="img" aria-label="${esc(d.ad)}, hedef ${esc(tt.aralik)}"><i class="b1" style="left:${yuzdeYer(b.bant[0], b.enAz, enCok)};width:calc(${yuzdeYer(b.bant[1], b.enAz, enCok)} - ${yuzdeYer(b.bant[0], b.enAz, enCok)})"></i><b style="left:${yuzdeYer(x[k], b.enAz, enCok)}"></b></span>` : ''}
      ${dolu.length > 1 ? `<span class="tk-once">${dolu.slice(0, -1).reverse().map((y) => `<span>${yaz(tt, y[k])} <small>${tarihYaz(y.t, true)}</small></span>`).join('')}</span>` : ''}</div>`;
  }).join('')}</div>`;
}

// Y-08 (1.15.0): her test tek satır: solda küçük simge, tek satır ad, geçmiş değer çipi ("geçen 9 kez"), sağda giriş.
// Testlerin nasıl yapılacağı "Nasıl?" kart penceresinde (hikâye saglik-form); FORM[].nasil metinleri oraya taşındı.
export const FORM_SATIR = {
  oturKalk: { simge: 'ayakta', ad: 'Otur ve kalk' },
  yuruyusDk: { simge: 'adim', ad: '1 km yürüyüş' },
  kat: { simge: 'spor', ad: 'Merdiven, kat' },
  beden: { simge: 'aski', ad: 'Pantolon bedeni' },
  kemer: { simge: 'olcu', ad: 'Kemer deliği' },
};
function formAc() {
  const { sayfa, kapat } = sayfaAc({ baslik: 'Form testi', sinif: 'tam-boy saglik-sayfa as as-form', icerik: '' });
  const govde = sayfa.querySelector('.sayfa-govde');
  const ciz = () => {
    const l = veri().form || [];
    const onceki = l.at(-1) || {};
    govde.innerHTML = `
      <div class="sg-ust"><span class="ikincil">${l.length ? `Son test ${tarihYaz(l.at(-1).t, true)}` : 'Ayda bir, 5 dakika'}</span><button type="button" class="dugme ikincil-d kucuk-d" data-hikaye="saglik-form">Nasıl?</button></div>
      <div class="form-testler">${FORM.map((f) => {
        const r = FORM_SATIR[f.id] || { simge: 'adim', ad: f.ad };
        const gecen = onceki[f.id] != null ? `geçen ${f.ondalik ? ondalik(onceki[f.id]) : sayi(onceki[f.id])} ${f.birim}` : '';
        return `<div class="form-satir rk" style="${renkStili(r.simge)}"><span class="fs-simge" aria-hidden="true">${simgeGlif(r.simge, 32)}</span>
          <label for="fm-${f.id}" class="fs-ad"><b>${r.ad}</b>${gecen ? `<span class="rozet notr tek fs-cip">${gecen}</span>` : ''}</label>
          <div class="girdi-birim"><input id="fm-${f.id}" class="girdi" inputmode="decimal" data-fm="${f.id}" aria-label="${esc(f.ad)}, ${f.birim}"><span>${f.birim}</span></div></div>`;
      }).join('')}</div>
      <div class="alan"><label>Not (isteğe bağlı)</label><textarea class="girdi" rows="2" maxlength="200" data-not placeholder="Ör. eski kot pantolonum oldu"></textarea></div>
      <button class="dugme tam" data-kaydet>Kaydet</button>
      ${gecmisListesi('form', (x) => `<span class="esnek"><b>${tarihYaz(x.t)}</b><span>${FORM.filter((f) => x[f.id] != null).map((f) => `${(FORM_SATIR[f.id] || f).ad}: ${ondalik(x[f.id])} ${f.birim}`).join(', ')}${x.not ? `, “${esc(x.not)}”` : ''}</span></span>`)}`;
  };
  ciz();
  sayfa.addEventListener('click', (e) => {
    const x = e.target.closest('[data-sil]');
    if (x) { sil('form', +x.dataset.sil); ciz(); return; }
    if (!e.target.closest('[data-kaydet]')) return;
    const kayit = { t: anahtar() };
    let n = 0;
    sayfa.querySelectorAll('[data-fm]').forEach((g) => { const v = okuSayi(g.value); if (v > 0) { kayit[g.dataset.fm] = v; n++; } });
    const not = sayfa.querySelector('[data-not]').value.trim();
    if (not) kayit.not = not;
    if (!n && !not) { bildir('En az bir değer gir'); return; }
    kaydet('form', kayit);
    kapat(); bildir('Form testi kaydedildi; İlerleme\'de ilk testinle karşılaştırılır');
  });
}
