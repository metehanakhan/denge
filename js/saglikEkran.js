// Ölçüm > Sağlık: tansiyon, dinlenme nabzı, uyku, kan tahlili, aylık form testi. Her birinde giriş, geçmiş ve trend.
import { store, anahtar } from './store.js';
import { veri, tansiyonSinif, tansiyonUyari, nabizSinif, TAHLIL, tahlilDegerlendir, uykuSaati, kisaUyku, FORM, formZamani, kaydet, sil, apneDurumu } from './saglik.js';
import { sayfaAc, ikon, esc, sayi, ondalik, okuSayi, bildir, tarihYaz, tarihAlani, gunKisa, saatGirdi, saatOku, saatGecersiz, ayrinti } from './ui.js';
import { bolgeCizgi, tansiyonGrafigi, tansiyonSinifi, hedefKutulari, miniBolge, grafikYerlestir, grafikBagla, sayiYaz, RENK, lejant, degerlerBag, gunEtiketi, grafikBasi, durumYaziRengi } from './charts.js';
import { adimGunleri, adimHedefi } from './calc.js';
import { gunEkle } from './store.js';
import { spo2Dusuk } from './hcVeri.js';
import { kocKarti, aralikSeridi } from './kocKarti.js';
import { simgeKutusu, simgeGlif } from './simgeler.js';
import { renkStili } from './ui.js';

// Rozet tek satır, 11 px (İnceleme 1, madde 2): ROZET_SIGAR karakterden uzun adda kısa ad ("3. evre"), tam ad title'da
// ve satırın alt metninde (rozetTam) görünür
export const ROZET_SIGAR = 14;
export const rozetMetni = (s) => (s.kisa && s.ad.length > ROZET_SIGAR ? s.kisa : s.ad);
const rozet = (s) => (s ? `<span class="rozet tek ${s.renk === 'iyi' ? '' : s.renk}"${rozetMetni(s) !== s.ad ? ` title="${esc(s.ad)}" aria-label="${esc(s.ad)}"` : ''}>${esc(rozetMetni(s))}</span>` : '');
const rozetTam = (s) => (s && rozetMetni(s) !== s.ad ? `, ${esc(s.ad)}` : '');
const grafikCiz = (sayfa, fn, sec = '[data-g]') => grafikYerlestir(sayfa.querySelector(sec), fn);

// ---------- Bölge grafik dili: bantlar (GRAFIK.md §7) ----------
// Dinlenik nabız: kişinin son 30 kaydının 25.–75. yüzdelik aralığı. İnceleme 1, madde 5: en az 14 farklı gün veri
// (yoksa 60–80) ve bant en az ±3 atım/dk (genişlik ≥ 6; dar çıkarsa aralığın ortasından 6'ya açılır). "62–64" gibi dar
// bantta noktaların çoğu dışarıda kalıp renk sürekli değişiyordu.
export const NABIZ_BANT = { enAzGun: 14, enAzGenislik: 6 };
export function nabizBandi(l = veri().nabiz || []) {
  const kayit = l.slice(-30);
  if (new Set(kayit.map((x) => x.t)).size < NABIZ_BANT.enAzGun) return { alt: 60, ust: 80, kisisel: false };
  const son = kayit.map((x) => x.deger).sort((a, b) => a - b);
  const q = (o) => son[Math.min(son.length - 1, Math.max(0, Math.round(o * (son.length - 1))))];
  let alt = q(0.25), ust = q(0.75);
  if (ust - alt < NABIZ_BANT.enAzGenislik) {
    alt = Math.floor((alt + ust) / 2 - NABIZ_BANT.enAzGenislik / 2);
    ust = alt + NABIZ_BANT.enAzGenislik;
  }
  return { alt, ust, kisisel: true };
}
const tansiyonBolge = (b, k) => (b >= 140 || k >= 90 ? 'saglik' : b >= 130 || k >= 85 ? 'ust' : 'aralik');
const IYI_SVG = (r) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r}" opacity=".2"/><path d="M3 6.5l2.2 2.2L9.5 4" stroke="${r}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const UYARI_SVG = (r) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r}" opacity=".2"/><path d="M6 3.2v3.6M6 8.8v.1" stroke="${r}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
// Küçük durum kartı: ad, değer + birim, durum (simge + metin, durum renginde), mini bölge çizgisi. Kartın zemini her
// durumda nötr; durum yalnız bu satırla anlatılır (İnceleme 2, madde 11). acil: tehlikeli değer (tansiyon ≥ 180/110,
// acil koç kartıyla aynı eşik) → kırmızı zemin + beyaz yazı rozet; kırmızı yalnız burada (UYARI_KARTLARI kuralı).
// Denetim 8 / C27: değer yokken durum satırı bir ipucudur ("Sabah, kalkmadan"); yeşil tik "tamamlandı" sanılıyordu,
// yerine soluk saat simgesi. Boş değer "Ekle" der.
function durumKarti({ e, ad, deger, birim, durum, b, mini, acil = false }) {
  const r = RENK[b] || RENK.aralik;
  const satir = acil ? `<div class="g-k-durum"><span class="rozet tek g-k-acil">${durum}</span></div>`
    : deger == null ? `<div class="g-k-durum g-k-ipucu">${ikon('saat', 'k')}${durum}</div>`
    : `<div class="g-k-durum" style="color:${durumYaziRengi(b)}">${b === 'aralik' ? IYI_SVG(r) : UYARI_SVG(r)}${durum}</div>`;
  return `<button class="g-kucuk" data-saglik-ac="${e}"><div class="g-k-ad">${ad}</div>
    <div class="g-k-deger">${deger != null ? `${deger}<small>${birim}</small>` : '<span class="sk-bos">Ekle</span>'}</div>
    ${durum ? satir : ''}${mini || ''}</button>`;
}
// Uyku süresi: önce dakikaya yuvarlanır, 60 dakika saate taşınır (7,999 sa → "8", "7 sa 60" değil). Birim ayrı:
// dakika varsa "7 sa 30" + "dk", tam saatte "8" + "sa".
const toplamDk = (h) => Math.round(h * 60);
export const saatYaz = (h) => { const t = toplamDk(h), sa = Math.floor(t / 60), dk = t % 60; return dk ? `${sa} sa ${dk}` : `${sa}`; };
export const saatBirim = (h) => (toplamDk(h) % 60 ? 'dk' : 'sa');

const KALITE = ['', 'Çok huzursuz', 'Huzursuz', 'Orta', 'İyi', 'Çok iyi'];
// Health Connect'ten gelen kaydın kaynak rozeti (ör. Huawei Health)
const kaynak = (x) => (x?.kaynak === 'hc' ? ` <span class="rozet notr hc" title="Health Connect">${esc(x.kaynakAd || 'HC')}</span>` : '');
const uykuAlt = (x) => (x.kalite ? KALITE[x.kalite] : x.derin != null ? `derin %${x.derin}, REM %${x.rem}` : 'saatten');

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

export function saglikKarti() {
  const s = store.get();
  const v = veri(s);
  const tn = v.tansiyon?.at(-1), nb = v.nabiz?.at(-1), uy = v.uyku?.at(-1), th = v.tahlil?.at(-1), fz = formZamani(s);
  const uyari = tansiyonUyari(s);
  const spo2 = spo2Dusuk(s);
  const yt = v.yagTarti?.at(-1);
  const thDurum = tahlilOzeti(th, s.profil.cinsiyet);
  const satir = (e, ik, ad, alt, sag = '') => `<button class="liste-ogesi" data-saglik-ac="${e}">${ikon(ik)}<span class="esnek"><b>${ad}</b><span>${alt}</span></span>${sag}${ikon('sag', 'k')}</button>`;
  return `
    <section class="kart" data-tur="saglik">
      <div class="kart-bas">${simgeKutusu('kalp', 32)}<h2>Sağlık</h2></div>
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
      ${uyari ? (uyari.acil ? kocKarti({ seviye: 'acil', baslik: `Tansiyonun ${uyari.buyuk}/${uyari.kucuk}`, sinif: 'saglik-ici',
        metin: '5 dakika dinlenip yeniden ölç. Yine bu düzeydeyse ya da baş ağrısı, göğüs ağrısı, görme bozukluğu varsa <b>hemen bir sağlık kuruluşuna başvur.</b>',
        eylemler: [{ ad: 'Yeniden ölç', attr: 'data-saglik-ac="tansiyon"' }, { ad: "112'yi ara", birincil: true, href: 'tel:112' }] })
        : kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Tansiyonun için doktora görün', metin: esc(uyari.metin), sinif: 'saglik-ici', not: 'Bu bir tanı değil.' })) : ''}
      ${spo2 ? kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Gece oksijen değerin birkaç gecedir düşük', sinif: 'saglik-ici',
        metin: `Saatin son ${spo2.length} gece ortalama <b>%${spo2.map((x) => String(x.deger).replace('.', ',')).join(', %')}</b> ölçtü. Horlama ya da gündüz uykululuk da varsa bir doktora danış.`, not: 'Bu bir tanı değil.' }) : ''}
      ${(() => {
        const nl = (v.nabiz || []).slice(-14), nbB = nabizBandi(v.nabiz || []);
        const nbB_ = nb ? (nb.deger > nbB.ust ? 'ust' : nb.deger < nbB.alt ? 'alt' : 'aralik') : 'aralik';
        const tl = (v.tansiyon || []).slice(-14);
        const tB = tn ? tansiyonBolge(tn.buyuk, tn.kucuk) : 'aralik';
        const ul = (v.uyku || []).slice(-14);
        const uB = uy ? (uy.saat < 7 ? 'alt' : uy.saat > 9 ? 'ust' : 'aralik') : 'aralik';
        const bugun = anahtar(), ah = adimHedefi(bugun, s), adG = adimGunleri(bugun, 14, s), al = adG.map((x) => x.adim || 0), ab = al.at(-1) || 0;
        // Ö TUR 1 (bulgu 7): yalnız verisi olan kutular; boş olanlar tek "ekle" satırına iner (saglikSecAc)
        const kutular = [
          nb && durumKarti({ e: 'nabiz', ad: 'Dinlenik nabız', deger: nb ? sayi(nb.deger) : null, birim: 'atım/dk', durum: nb ? { aralik: 'Normal', ust: 'Olağandan yüksek', alt: 'Olağandan düşük' }[nbB_] : 'Sabah, kalkmadan', b: nb ? nbB_ : 'aralik',
            mini: nl.length >= 2 ? miniBolge(nl.map((x) => x.deger), { tarihler: nl.map((x) => x.t), bant: [nbB.alt, nbB.ust], renk: '#FF8E7A', genislik: 128, yukseklik: 40 }) : '' }),
          tn && durumKarti({ e: 'tansiyon', ad: 'Tansiyon', deger: tn ? `${tn.buyuk}/${tn.kucuk}` : null, birim: 'mmHg', b: tB, acil: !!tn && tansiyonSinif(tn.buyuk, tn.kucuk).seviye >= TANSIYON_ACIL_SEVIYE,
            durum: tn ? (tansiyonSinif(tn.buyuk, tn.kucuk).seviye >= TANSIYON_ACIL_SEVIYE ? 'Çok yüksek' : { aralik: 'Normal', ust: 'Sınırda', saglik: 'Yüksek' }[tB]) : 'Haftada bir, sabah',
            mini: tl.length >= 2 ? miniBolge(tl.map((x) => x.buyuk), { tarihler: tl.map((x) => x.t), bant: [100, 130], renk: '#FF7A90', genislik: 128, yukseklik: 40 }) : '' }),
          uy && durumKarti({ e: 'uyku', ad: 'Uyku', deger: uy ? saatYaz(uy.saat) : null, birim: uy ? saatBirim(uy.saat) : 'sa', durum: uy ? { aralik: 'Yeterli', alt: 'Kısa', ust: 'Uzun' }[uB] : 'Yatış ve kalkış', b: uB,
            mini: ul.length >= 2 ? miniBolge(ul.map((x) => x.saat), { tarihler: ul.map((x) => x.t), bant: [7, 9], renk: '#7FA3FF', genislik: 128, yukseklik: 40 }) : '' }),
          al.some(Boolean) && durumKarti({ e: 'adim', ad: 'Adım', deger: sayi(ab), birim: 'adım', durum: ab >= ah.hedef ? 'Hedefte' : 'Hedefin altında', b: ab >= ah.hedef ? 'aralik' : 'ust',
            mini: al.filter(Boolean).length >= 2 ? miniBolge(al.filter(Boolean), { tarihler: adG.filter((x) => x.adim).map((x) => x.t), bant: [ah.hedef, Math.max(ah.hedef * 1.3, ...al)], renk: '#2DB872', genislik: 128, yukseklik: 40 }) : '' }),
        ].filter(Boolean);
        const eksik = [!nb && 'nabız', !tn && 'tansiyon', !uy && 'uyku'].filter(Boolean);
        const eksikAd = eksik.join(', ').replace(/, ([^,]*)$/, ' ve $1').replace(/^./, (c) => c.toLocaleUpperCase('tr'));
        return `${kutular.length ? `<div class="g-durumlar${kutular.length % 2 ? ' tek' : ''}">${kutular.join('')}</div>` : ''}
          ${eksik.length ? `<div class="liste"><button class="liste-ogesi sg-ekle-satir" data-saglik-sec>${ikon('arti')}<span class="esnek"><b>${eksikAd} ekle</b><span>Elle ya da saatinden</span></span>${ikon('sag', 'k')}</button></div>` : ''}`;
      })()}
      <div class="liste">
        ${yt ? satir('yag', 'terazi', 'Vücut yağı (tartı)', `%${ondalik(yt.yuzde)}, ${tarihYaz(yt.t, true)}${yt.kaynakAd ? `, ${esc(yt.kaynakAd)}` : ''}`) : ''}
        ${satir('tahlil', 'damla', 'Kan tahlili', th ? `${tarihYaz(th.t, true)}, ${thDurum}` : 'Başlangıç kontrolü önerilir')}
        ${satir('form', 'yuruyus', 'Form testi (aylık)', fz.ilk ? 'İlk testini yap: 5 dakika sürer' : fz.gun ? `${fz.gun} gün sonra` : 'Bu ayın testi zamanı', !fz.ilk && !fz.gun ? '<span class="rozet">Zamanı</span>' : '')}
      </div>
    </section>`;
}

// Ö TUR 1: boş sağlık ölçülerinin tek giriş satırı → hangisini ekleyeceğini seçtiren kısa alt sayfa
export function saglikSecAc() {
  const v = veri();
  const secenek = [
    ['nabiz', 'kalp', 'Dinlenik nabız', 'Sabah, kalkmadan', !v.nabiz?.length],
    ['tansiyon', 'tansiyon', 'Tansiyon', 'Haftada bir, sabah', !v.tansiyon?.length],
    ['uyku', 'oruc', 'Uyku', 'Yatış ve kalkış saati', !v.uyku?.length],
  ].filter((x) => x[4]);
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Sağlık verisi ekle', sinif: 'as as-nabiz',
    icerik: `<div class="mk-izgara">${secenek.map(([e, ik, ad, alt]) => `<button type="button" class="mk-kutu rk" style="${renkStili(e === 'uyku' ? 'hesap' : ik)}" data-sec="${e}">${simgeGlif(ik, 40)}<b>${ad}</b><span>${alt}</span></button>`).join('')}</div>
      <button class="dugme hayalet tam" data-hc>${ikon('saat', 'k')} Saatini bağla (Health Connect)</button>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-hc]')) { kapat(); setTimeout(() => import('./hcEkran.js').then((m) => m.hcAc()), 260); return; }
    const b = e.target.closest('[data-sec]');
    if (!b) return;
    kapat();
    setTimeout(() => saglikAc(b.dataset.sec), 260);
  });
}

export function saglikAc(tur) {
  if (tur === 'adim') { import('./adimEkran.js').then((m) => m.adimDetayAc()); return; }
  ({ tansiyon: tansiyonAc, nabiz: nabizAc, uyku: uykuAc, tahlil: tahlilAc, form: formAc, yag: yagAc })[tur]?.();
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
// Gece şeridi: 20:00'den 12:00'ye; uyunan saatler aydınlık
const geceCizimi = (yatis, kalkis) => {
  const yer = (x) => { const [sa, dk] = x.split(':').map(Number); return (((sa * 60 + dk - 1200 + 1440) % 1440) / 960) * 100; };
  if (!yatis || !kalkis) return '';
  const a = Math.min(100, yer(yatis)), b = Math.min(100, yer(kalkis));
  return b > a ? `<div class="sg-gece" aria-hidden="true">${simgeGlif('oruc', 24)}<span><i style="left:${a.toFixed(1)}%;width:${(b - a).toFixed(1)}%"></i></span><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg></div>` : '';
};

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
    if (x && tur) { sil(tur, +x.dataset.sil); yenile(); }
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
const AD = { aralik: 'Normal', ust: 'Sınırda', saglik: 'Yüksek' };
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

const tansiyonSatiri = (x) => `<span class="esnek"><b>${x.buyuk}/${x.kucuk}${x.nabiz ? `, ${x.nabiz}` : ''}${kaynak(x)}</b><span>${tarihYaz(x.t)}${x.zaman ? `, ${x.zaman}` : ''}${rozetTam(tansiyonSinif(x.buyuk, x.kucuk))}</span></span>${rozet(tansiyonSinif(x.buyuk, x.kucuk))}`;
// Tansiyon durumu (üst kart): son ölçüm ve sınıfı. Yazı rengi sınıfa göre (Normal yeşil, Sınırda amber, 140/90 üstü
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
    ekle: (yenile) => ekleSayfasi({
      baslik: 'Tansiyon ekle', yenile,
      icerik: `<div class="form-izgara" style="grid-template-columns:repeat(2,1fr)">
        <div class="alan"><label for="tn-b">Büyük</label><div class="girdi-birim"><input id="tn-b" class="girdi" inputmode="numeric" data-b placeholder="ör. 120"><span>mmHg</span></div></div>
        <div class="alan"><label for="tn-k">Küçük</label><div class="girdi-birim"><input id="tn-k" class="girdi" inputmode="numeric" data-k placeholder="ör. 80"><span>mmHg</span></div></div>
        <div class="alan tam"><label for="tn-n">Nabız (isteğe bağlı)</label><div class="girdi-birim"><input id="tn-n" class="girdi" inputmode="numeric" data-n placeholder="ör. 72"><span>atım/dk</span></div></div>
        <div class="alan tam"><label>Tarih</label>${tarihAlani({ deger: anahtar(), max: anahtar() })}</div>
      </div>`,
      kaydet: (sayfa) => {
        const b = parseInt(sayfa.querySelector('[data-b]').value, 10), k = parseInt(sayfa.querySelector('[data-k]').value, 10), n = parseInt(sayfa.querySelector('[data-n]').value, 10);
        if (!(b >= 70 && b <= 260 && k >= 40 && k <= 160 && b > k)) { bildir('Büyük ve küçük değeri kontrol et (ör. 128 / 82)'); return null; }
        kaydet('tansiyon', { t: sayfa.querySelector('[data-t]').value || anahtar(), zaman: new Date().toTimeString().slice(0, 5), buyuk: b, kucuk: k, nabiz: n >= 30 && n <= 220 ? n : null });
        const u = tansiyonUyari();
        return u ? (u.acil ? 'Tansiyon çok yüksek: Ölçüm > Sağlık kartındaki uyarıyı oku' : 'İki ölçümde de 140/90 üstü: doktora görünmeni öneririz') : `${b}/${k} kaydedildi, ${tansiyonSinif(b, k).ad}`;
      },
    }),
  });
}

function nabizAc() {
  saglikSayfasi({
    baslik: 'Dinlenme nabzı', tur: 'nabiz',
    icerik: () => {
      const l = veri().nabiz || [];
      if (!l.length) return `${bosDurum('Henüz nabız kaydın yok. Sabah, kalkmadan ölçülür.', 'kalp')}${eylemSatiri('nabiz', true)}${gostergeler()}`;
      const b = nabizBandi(l), son = l.slice(-30), sn = l.at(-1);
      const nB = sn.deger > b.ust ? 'ust' : sn.deger < b.alt ? 'alt' : 'aralik';
      return `${durumBasi({ baslik: 'Dinlenik nabız', donem: `son ${son.length} ölçüm`, deger: String(sn.deger), birim: 'atım/dk', aciklama: tarihYaz(sn.t, true),
        durum: { aralik: 'Normal', ust: 'Olağandan yüksek', alt: 'Olağandan düşük' }[nB], durumRenk: nB, aralik: `${b.kisisel ? 'senin aralığın' : 'olağan'} ${b.alt}–${b.ust} atım/dk` }, `<span class="sg-kalp" aria-hidden="true">${simgeGlif('kalp', 150)}</span>`)}
        <div class="grafik-kutu" data-g></div>
        ${l.length >= 2 ? `${lejant([{ tur: 'bant', renk: RENK.aralik, ad: b.kisisel ? `Senin olağan aralığın ${b.alt}–${b.ust}` : 'Olağan aralık 60–80' }, { renk: RENK.aralik, ad: 'Aralıkta' }, { renk: RENK.ust, ad: 'Üstünde' }, { renk: RENK.alt, ad: 'Altında' }])}${degerlerBag()}` : ''}
        ${eylemSatiri('nabiz', false)}
        ${gostergeler()}
        ${gecmisListesi('nabiz', (x) => `<span class="esnek"><b>${x.deger} atım/dk${kaynak(x)}</b><span>${tarihYaz(x.t)}</span></span>${rozet(nabizSinif(x.deger))}`)}`;
    },
    ciz: (sayfa) => {
      const l = veri().nabiz || [];
      if (l.length) {
        const b = nabizBandi(l), son = l.slice(-30);
        grafikCiz(sayfa, (w) => bolgeCizgi({ noktalar: son.map((x) => ({ t: x.t, y: x.deger })), bant: { alt: b.alt, ust: b.ust }, tur: 'egri', r: 3, birim: 'atım/dk', basamak: 0, genislik: w, yukseklik: 170, bitis: anahtar(), sonEtiket: 'Bugün', bos: 'Trend için 2 ölçüm gerekir.', etiket: `Dinlenik nabız, son ${son.length} ölçüm; son ${l.at(-1).deger} atım/dk` }));
      }
      // SpO2 (saatten): %95–100 aralık
      const sp = (store.get().hcGosterge?.spo2 || []).slice(-30);
      if (sp.length >= 2) grafikCiz(sayfa, (w) => bolgeCizgi({ noktalar: sp.map((x) => ({ t: x.t, y: x.deger })), bant: { alt: 95, ust: 100 }, tur: 'egri', r: 3, birim: '%', basamak: 1, genislik: w, yukseklik: 150, bitis: anahtar(), sonEtiket: 'Bugün', deger: (v) => `%${sayiYaz(v, 1)}`, yEtiket: (v) => `%${v}`, etiket: `Gece oksijen doygunluğu, son ${sp.length} gece`, durumAdlari: { aralik: 'Olağan', alt: '%95 altı', ust: 'Olağan' } }), '[data-spo2-g]');
    },
    ekle: (yenile) => ekleSayfasi({
      baslik: 'Nabız ekle', yenile,
      icerik: '<div class="girdi-birim"><input class="girdi buyuk" inputmode="numeric" data-n placeholder="72" aria-label="Dinlenme nabzı"><span>atım/dk</span></div>',
      kaydet: (sayfa) => {
        const n = parseInt(sayfa.querySelector('[data-n]').value, 10);
        if (!(n >= 30 && n <= 200)) { bildir('Nabzı kontrol et'); return null; }
        kaydet('nabiz', { t: anahtar(), deger: n });
        return `${n} atım/dk kaydedildi`;
      },
    }),
  });
}

// Saatten gelen göstergeler (yalnızca bilgi): kalp hızı değişkenliği ve gece oksijen doygunluğu
function gostergeler() {
  const g = store.get().hcGosterge || {};
  const son = (l) => l?.at(-1);
  const hrv = son(g.hrv), spo2 = son(g.spo2);
  if (!hrv && !spo2) return '';
  return `<div><h3 class="pl-baslik">Saatten gelen göstergeler</h3><div class="liste sg-saat">
    ${hrv ? `<div class="liste-ogesi"><span class="esnek"><b>Kalp hızı değişkenliği</b><span>${tarihYaz(hrv.t)}, yüksek olması genelde iyi dinlenmeyi gösterir</span></span><span class="sag-deger">${hrv.deger}<small>ms</small></span></div>` : ''}
    ${spo2 ? `<div class="liste-ogesi"><span class="esnek"><b>Gece oksijen doygunluğu</b><span>${tarihYaz(spo2.t)}, %95 ve üstü olağan</span></span><span class="sag-deger">%${ondalik(spo2.deger)}</span></div>` : ''}
  </div>${(g.spo2 || []).length >= 2 ? '<div class="g-kart" data-spo2><div class="g-bas"><h2 class="g-ad">Gece oksijen doygunluğu</h2><span class="g-donem">%95–100 olağan</span></div><div class="g-cizim" data-spo2-g></div></div>' : ''}<p class="ikincil kucuk">Yalnızca bilgi için; tanı aracı değildir.</p></div>`;
}

// Akıllı tartının vücut yağı yüzdesi: mezura (Navy) yüzdesinden ayrı seri, iki yöntem karıştırılmaz
function yagAc() {
  const l = veri().yagTarti || [];
  const sn = l.at(-1);
  const { sayfa } = sayfaAc({
    baslik: 'Vücut yağı (tartı)', sinif: 'saglik-sayfa as as-yag',
    icerik: `
      ${sn ? durumBasi({ baslik: 'Son tartı', deger: `%${ondalik(sn.yuzde)}`, aciklama: tarihYaz(sn.t, true) }) : ''}
      <p class="ikincil">Kendi eğilimine bak.</p>
      ${l.length >= 2 ? '<div class="grafik-kutu" data-g></div>' : ''}
      ${ayrinti('<p>Akıllı tartın bunu ayaklarından geçen zayıf akımla tahmin eder; su ve saat sonucu oynatır. Mezurayla bulunan yüzdeden farklı bir yöntemdir, ikisini karşılaştırma. Her sabah aynı saatte, aç karnına tartıl.</p>', 'Nasıl ölçülür?')}
      ${l.length > 1 ? `<div class="sg-gecmis sg-g-yag"><div class="liste">${[...l].reverse().slice(1, 30).map((x) => `<div class="liste-ogesi"><span class="esnek"><b>%${ondalik(x.yuzde)}${kaynak(x)}</b><span>${tarihYaz(x.t)}</span></span></div>`).join('')}</div></div>` : ''}`,
  });
  if (l.length >= 2) grafikCiz(sayfa, (w) => bolgeCizgi({ noktalar: l.map((x) => ({ t: x.t, y: x.yuzde })), renk: 'var(--g-bant)', tur: 'egri', r: 3, birim: '%', basamak: 1, genislik: w, yukseklik: 150, deger: (v) => `%${sayiYaz(v, 1)}`, etiket: `Tartının vücut yağı yüzdesi, ${l.length} ölçüm` }));
}

function uykuAc() {
  saglikSayfasi({
    baslik: 'Uyku', tur: 'uyku',
    icerik: () => {
      const l = veri().uyku || [];
      if (!l.length) return `${bosDurum('Henüz uyku kaydın yok. Yatış ve kalkış saatini yazman yeter.', 'oruc')}${eylemSatiri('uyku', true, { ilk: 'İlk gecemi ekle', nasil: 'Nasıl yazılır?' })}`;
      const bugun = anahtar(), m = new Map(l.map((x) => [x.t, x.saat]));
      const tl = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6));
      const sonU = l.at(-1), yedi = tl.map((t) => m.get(t)).filter((v) => v != null), uOrt = yedi.length ? yedi.reduce((a, b) => a + b, 0) / yedi.length : null;
      const uB = sonU.saat < 7 ? 'alt' : sonU.saat > 9 ? 'ust' : 'aralik';
      // İ-08: seyrek kayıtta (son 7 gecenin 4'ünden azı) boş kutu dizisi yerine son 30 günün noktaları ve 7–9 saat bandı
      const seyrek = yedi.length < 4;
      const otuz = l.filter((x) => x.t >= gunEkle(bugun, -29) && x.t <= bugun);
      const n = seyrek ? otuz.length : 7, o = seyrek ? (otuz.length ? otuz.reduce((t, x) => t + x.saat, 0) / otuz.length : null) : uOrt;
      return `${durumBasi({ baslik: 'Uyku', donem: seyrek ? 'son 30 gün' : 'son 7 gece', deger: saatYaz(sonU.saat), birim: saatBirim(sonU.saat), aciklama: `${tarihYaz(sonU.t, true)}${sonU.yatis ? `, ${sonU.yatis}–${sonU.kalkis}` : ''}`,
        durum: { aralik: 'Yeterli', alt: 'Kısa', ust: 'Uzun' }[uB], durumRenk: uB, aralik: o != null ? `${n} gece ort. ${saatYaz(o)} ${saatBirim(o)}` : '' }, geceCizimi(sonU.yatis, sonU.kalkis))}
        <div class="grafik-kutu" data-g></div>
        ${seyrek ? lejant([{ tur: 'bant', renk: RENK.aralik, ad: 'Yeterli 7–9 saat' }, { renk: RENK.aralik, ad: 'Aralıkta' }, { renk: RENK.alt, ad: 'Kısa' }])
          : lejant([{ tur: 'kutu', ad: 'Kutu boyu 9 saat' }, { tur: 'cizgi', renk: 'var(--g-etiket-guclu)', ad: 'Hedef 7 saat' }])}${degerlerBag()}
        ${eylemSatiri('uyku', false, { nasil: 'Nasıl yazılır?' })}
        ${gecmisListesi('uyku', (x) => `<span class="esnek"><b>${ondalik(x.saat)} saat${kaynak(x)}</b><span>${tarihYaz(x.t)}, ${x.yatis}–${x.kalkis}, ${uykuAlt(x)}</span></span>${x.saat < 6 ? '<span class="rozet uyari">Kısa</span>' : ''}`)}`;
    },
    ciz: (sayfa) => {
      const l = veri().uyku || [];
      if (!l.length) return;
      const bugun = anahtar(), m = new Map(l.map((x) => [x.t, x.saat]));
      const tl = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6));
      const seyrek = tl.filter((t) => m.has(t)).length < 4;
      const otuz = l.filter((x) => x.t >= gunEkle(bugun, -29) && x.t <= bugun);
      if (seyrek) {
        grafikCiz(sayfa, (w) => bolgeCizgi({ noktalar: otuz.map((x) => ({ t: x.t, y: x.saat })), bant: { alt: 7, ust: 9 }, tur: 'dogrusal', r: 3.4, birim: 'saat', basamak: 1, genislik: w, yukseklik: 170,
          baslangic: gunEkle(bugun, -29), bitis: bugun, sonEtiket: 'Bugün', bos: 'Trend için 2 gece gerekir.', deger: (v) => `${saatYaz(v)} ${saatBirim(v)}`,
          durumAdlari: { aralik: 'Yeterli', alt: 'Kısa', ust: 'Uzun' }, etiket: `Son 30 günün uykusu, ${otuz.length} gece; yeterli aralık 7–9 saat` }));
      } else {
        grafikCiz(sayfa, (w) => hedefKutulari({ degerler: tl.map((t) => m.get(t) ?? NaN), hedef: 7, kutu: 9, etiketler: tl.map((t, i) => (i === 6 ? 'Bugün' : gunKisa(t))), bugun: m.has(bugun) ? 6 : null, birim: 'saat', basamak: 1, genislik: w, yukseklik: 170, tarihler: tl, etiket: 'Son 7 gecenin uykusu; hedef 7 saat', deger: (v) => `${saatYaz(v)} ${saatBirim(v)}` }));
      }
    },
    ekle: (yenile) => {
      let kalite = 3;
      // Bu gecenin kaydı saatten geldiyse form onunla dolu açılır: saat yatışı yanlış algıladıysa düzeltip kaydedersin
      const bugunHc = (veri().uyku || []).find((x) => x.t === anahtar() && x.kaynak === 'hc');
      ekleSayfasi({
        baslik: 'Uyku ekle', yenile,
        icerik: `
          ${bugunHc ? `<div class="oneri">${ikon('saat')}<div><b>Bu gece saatinden geldi${bugunHc.kaynakAd ? ` (${esc(bugunHc.kaynakAd)})` : ''}</b><p>${bugunHc.yatis}–${bugunHc.kalkis}, ${ondalik(bugunHc.saat)} saat. Yanlışsa düzeltip kaydet.</p></div></div>` : ''}
          <div class="form-izgara">
            <div class="alan"><label>Yatış</label>${saatGirdi({ deger: bugunHc?.yatis || '23:30', attr: 'data-y', etiket: 'Yatış saati' })}</div>
            <div class="alan"><label>Kalkış</label>${saatGirdi({ deger: bugunHc?.kalkis || '07:00', attr: 'data-k', etiket: 'Kalkış saati' })}</div>
          </div>
          <div class="alan"><span class="etiket">Kalite</span><div class="cip-sira sar">${[1, 2, 3, 4, 5].map((n) => `<button class="cip" data-q="${n}" aria-pressed="${n === kalite}">${n}, ${KALITE[n]}</button>`).join('')}</div></div>
          <p class="ikincil" data-sure></p>`,
        bagla: (sayfa) => {
          const sureYaz = () => { sayfa.querySelector('[data-sure]').textContent = `${ondalik(uykuSaati(saatOku(sayfa.querySelector('[data-y]'), '23:30'), saatOku(sayfa.querySelector('[data-k]'), '07:00')))} saat uyku`; };
          sureYaz();
          sayfa.addEventListener('input', sureYaz);
          sayfa.addEventListener('click', (e) => {
            const q = e.target.closest('[data-q]');
            if (q) { kalite = +q.dataset.q; sayfa.querySelectorAll('[data-q]').forEach((x) => x.setAttribute('aria-pressed', x === q)); }
          });
        },
        kaydet: (sayfa) => {
          if (saatGecersiz(sayfa)) return null; // Sıra 2 / E1
          const yatis = saatOku(sayfa.querySelector('[data-y]')), kalkis = saatOku(sayfa.querySelector('[data-k]'));
          if (!yatis || !kalkis) { bildir('Saatleri gir'); return null; }
          const saat = uykuSaati(yatis, kalkis);
          store.guncelle((s) => { s.saglikVeri ??= {}; s.saglikVeri.uyku = (s.saglikVeri.uyku || []).filter((x) => x.t !== anahtar()); });
          kaydet('uyku', { t: anahtar(), yatis, kalkis, saat, kalite });
          return kisaUyku() ? 'Üç gecedir 6 saatin altında uyuyorsun; bu gece erken yatmayı dene' : `${ondalik(saat)} saat kaydedildi`;
        },
      });
    },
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
        durum: takip ? 'Takipte' : 'İyi', durumRenk: takip ? 'ust' : 'aralik', aciklama: tarihYaz(th.t, true) }, `<div class="sg-tupler" aria-hidden="true">${girilen.map((k) => `<i class="${tahlilSinifi(k, th[k], p.cinsiyet)?.renk || ''}"></i>`).join('')}</div>`)}
        ${tahlilTablosu(p.cinsiyet)}
        ${eylemSatiri('tahlil', false, { nasil: 'Nasıl yaptırılır?' })}`;
    },
    ekle: (yenile) => ekleSayfasi({
      baslik: 'Tahlil ekle', yenile,
      icerik: `
        <div class="alan"><label>Tahlil tarihi</label>${tarihAlani({ deger: anahtar(), max: anahtar(), etiket: 'Tahlil tarihi' })}</div>
        ${Object.entries(TAHLIL).map(([k, t]) => `
          <div class="tahlil-satir"><label for="th-${k}"><b>${t.ad}</b></label>
            <div class="girdi-birim"><input id="th-${k}" class="girdi" inputmode="decimal" data-th="${k}" aria-label="${esc(t.ad)}, ${t.birim}"><span>${t.birim}</span></div><div data-deg="${k}"></div></div>`).join('')}`,
      bagla: (sayfa) => sayfa.addEventListener('input', (e) => {
        const k = e.target.dataset.th;
        if (k) sayfa.querySelector(`[data-deg="${k}"]`).innerHTML = tahlilSeridi(k, okuSayi(e.target.value), p.cinsiyet);
      }),
      kaydet: (sayfa) => {
        const kayit = { t: sayfa.querySelector('[data-t]').value || anahtar() };
        let n = 0;
        sayfa.querySelectorAll('[data-th]').forEach((x) => { const v = okuSayi(x.value); if (v > 0) { kayit[x.dataset.th] = v; n++; } });
        if (!n) { bildir('En az bir değer gir'); return null; }
        kaydet('tahlil', kayit);
        return 'Tahlil kaydedildi';
      },
    }),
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
