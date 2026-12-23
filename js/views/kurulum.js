// Kurulum (Prompt R2, docs/tasarim/yeni/YENIDEN_TASARIM.md §2): ekranda tek soru, koç gibi konuşur.
// Seçimli sorularda seçim ilerletmez; seçili kart işaretlenir, "Devam" ile geçilir (Denetim 8 / D2). Sayılar cetvelle
// (js/cetvel.js) girilir. Devam düğmesi her ekranda aynı yerde: alt alan sabit, alt bağlantı satırı hep yer tutar (D1).
// Her adımda taslak saklanır: uygulama kapanırsa kaldığı yerden döner.
import { simgeKutusu } from '../simgeler.js';
import { store, anahtar, tartiKaydet } from '../store.js';
import { AKTIVITE, bki, bkiKilo, plan, hallYolu, proteinSonrakiKademeler, kayitModu, hedefKiloAlt, kiloVermeEngeli, YETISKIN_YAS } from '../calc.js';
import { KAYIT } from '../content.js';
import { insulinKarti, doktorKarti } from '../kocKarti.js';
import { esc, ondalik, sayi, ikon, bildir, onayla, gecmisOtursun, ondalikSabit, alanHatasi } from '../ui.js';
import { cetvel, cetvelBagla } from '../cetvel.js';
import { hizKartVerisi, hizNotlari } from '../hizKart.js';
import { SURUM } from '../surum.js';
import { gunCubuklari, hizGostergesi, karsilamaGorseli, mezuraHalka, mezuraSimge, planYolu } from '../karsilama.js';
import { kurulumOgrenmeYazisi } from '../program.js';

const SAGLIK_SIMGE = { diyabet: 'seker', insulin: 'seker', glp1: 'ilac', tansiyon: 'tansiyon', bobrek: 'bobrek', kalp: 'kalp', ilac: 'ilac', hamile: 'bebek' };
// satir: kurulum listesindeki tek satırlık ad (yoksa ad)
export const SAGLIK_SORULARI = [
  { id: 'diyabet', ad: 'Diyabet (şeker hastalığı) ya da insülin direnci', satir: 'Şeker hastalığı ya da insülin direnci' },
  { id: 'insulin', ad: 'İnsülin ya da şeker düşürücü ilaç kullanıyorum', satir: 'İnsülin ya da şeker ilacı' },
  // Diyetisyen denetimi P2-4: semaglutid, tirzepatid gibi iştah azaltan iğneler (şeker için de verilebilir)
  { id: 'glp1', ad: 'Zayıflama iğnesi kullanıyorum (GLP-1 ilacı)', satir: 'Zayıflama iğnesi (GLP-1 ilacı)' },
  { id: 'tansiyon', ad: 'Yüksek tansiyon' },
  { id: 'bobrek', ad: 'Böbrek hastalığı' },
  { id: 'kalp', ad: 'Kalp hastalığı' },
  { id: 'ilac', ad: 'Düzenli kullandığım bir ilaç var' },
  { id: 'hamile', ad: 'Hamileyim ya da emziriyorum', satir: 'Hamilelik ya da emzirme', kadin: true },
];

// Sağlık durumuna göre plan ekranında ve profil sayfasında gösterilen doktor notları.
export function doktorNotlari(p) {
  const s = p.saglik || {};
  const n = [];
  // Sıra 0: hamilelik / emzirmede (kayıt modu) kilo verme gerekçeli notlar yok; açık, hedef ve hız dili kullanılmaz
  if (kayitModu(p)) {
    n.push('Hamilelik ve emzirme döneminde kilo vermeye yönelik diyet önerilmez. Beslenmeni doktorun ya da diyetisyeninle planla; Kiloa bu dönemde yalnızca kayıt aracıdır.');
    if (s.diyabet || s.insulin) n.push('Şeker hastalığında ya da şeker ilacı kullanırken bu dönemin beslenmesi doktor takibiyle planlanır. Titreme, terleme, baş dönmesi olursa şekerini ölç.');
    if (s.tansiyon) n.push('Sodyum hedefin 1.500 mg olarak ayarlandı. Tansiyonunu doktorunla izle.');
    if (s.bobrek) n.push('Böbrek hastalığında protein ve su hedefi kişiye özeldir. Kiloa’nın önerdiği protein ve su miktarını doktorunla kontrol et.');
    if (s.kalp) n.push(KALP_NOTU);
    if (s.glp1) n.push('Zayıflama iğneleri hamilelikte ve emzirmede kullanılmaz. İlacı doktorunla hemen konuş.');
    if (s.ilac) n.push('Bazı ilaçlar iştahı, kiloyu ya da tansiyonu etkiler. Beslenme değişikliğini doktoruna söyle.');
    return n;
  }
  if (s.hamile) n.push('Hamilelik ve emzirme döneminde kalori açığı önerilmez. Bu dönemde beslenmeni doktorun ya da diyetisyeninle planla; Kiloa şimdilik yalnızca kayıt aracı olarak kullanılmalı.');
  if (s.diyabet && !s.insulin) n.push('Kalori azaltmak ve kilo vermek kan şekerini düşürür; şeker ilacı ya da insülin kullanıyorsan dozun değişmesi gerekebilir. Hipoglisemi riskine karşı başlamadan önce doktorunla konuş.');
  if (s.glp1) n.push(glp1Notu(p));
  if (s.tansiyon) n.push('Sodyum hedefin 1.500 mg olarak ayarlandı. Kilo verdikçe tansiyon düşebilir; ilacının dozunu doktorun ayarlamalı.');
  if (s.bobrek) n.push('Böbrek hastalığında protein ve su hedefi kişiye özeldir. Kiloa’nın önerdiği protein ve su miktarını doktorunla kontrol et.');
  if (s.kalp) n.push(KALP_NOTU);
  if (s.ilac) n.push('Bazı ilaçlar iştahı, kiloyu ya da tansiyonu etkiler. Beslenme değişikliğini doktoruna söyle.');
  // Diyetisyen denetimi P0-1/2: kilo verme önerilmeyen durumlar
  const engel = kiloVermeEngeli(p);
  if (engel === 'zayif') n.push(ZAYIF_NOTU);
  if (engel === 'yas') n.push(YAS_NOTU);
  if (bki(p.kilo, p.boy) >= 35) n.push('BKİ 35 ve üzerinde kilo vermenin sağlık yararı çok büyük; bu süreci bir hekim ya da diyetisyenle birlikte yürütmek başarıyı belirgin artırır.');
  return n;
}

// Diyetisyen denetimi P2-3 ve P2-4 (17 Aralık): kalp hastalığında sıvı ve tuz; zayıflama iğnesinde az yerken bile protein ve sıvı
export const KALP_NOTU = 'Yürüyüş ve egzersiz programına başlamadan önce doktorunun onayını al. Sodyum hedefin 1.500 mg; kalp yetersizliğinde sıvı sınırı da olabilir, su hedefini doktorunla kontrol et.';
export const glp1Notu = (p) => `Zayıflama iğnesi iştahı belirgin azaltır. Az yediğin günlerde önce proteini ye, suyu ihmal etme ve günde ${p.cinsiyet === 'k' ? '1.200' : '1.500'} kcal'in altına inme; haftada iki gün kuvvet çalışması kası korur. Bulantı, kabızlık ya da halsizlik olursa doktoruna söyle.`;

// Diyetisyen denetimi P0-1/2 (17 Aralık): BKİ 18,5 sınırında ya da altında ve 18 yaşın altında kalori açığı yok
export const ZAYIF_NOTU = 'Kilon boyuna göre sağlıklı aralığın alt sınırında. Kilo vermeni önermiyoruz; Kiloa dengeli beslenmeni ve kilonu korumanı izler. Yemekle ilgili zorlanıyorsan aile hekiminle konuş.';
export const YAS_NOTU = '18 yaşın altında büyüme sürer; kalori kısıtlaması önerilmez. Beslenmeni çocuk doktorun ya da bir diyetisyenle planla.';

// Profil sayfası (Daha) da kullanır
export function saglikSecimleri(t, onek = 'k') {
  return `<div class="secenekler">${SAGLIK_SORULARI.filter((q) => !q.kadin || t.cinsiyet === 'k').map((q) => `
    <button class="secenek kutu" data-saglik="${q.id}" aria-pressed="${!!t.saglik?.[q.id]}" id="${onek}-s-${q.id}"><span class="isaret"></span>${simgeKutusu(SAGLIK_SIMGE[q.id], 36)}<div><b>${q.ad}</b></div></button>`).join('')}</div>`;
}

// ---------- Akış ----------
export const GUN_TIPI = [
  { v: 1.2, ad: 'Masa başı', ornek: 'Gün çoğunlukla oturarak geçiyor', ikon: 'masa' },
  { v: 1.375, ad: 'Ayakta ve yürüyerek', ornek: 'Öğretmen, satış, gün içinde biraz yürüyüş', ikon: 'ayakta' },
  { v: 1.55, ad: 'Hareketli iş', ornek: 'Garson, kurye, sürekli ayakta', ikon: 'paket' },
  { v: 1.725, ad: 'Her gün spor', ornek: 'Antrenman ya da ağır bedensel iş', ikon: 'spor' },
];
// Ekran sırası (Y4, 1.15.0). 22 Aralık ilk açılış turu: karşılama soru değildir, numara almaz; 9 soru üç bölümde (BOLUMLER),
// ilerleme "n / 9". Hesaplama anı ve "Planın hazır" 9. sorunun (hız) devamıdır; numara almaz. Neden, akıllı saat, deneyim ve bildirim izni ilk günlerde Bugün'de sorulur (js/tanis.js).
// Sıra 0b (H5, güvenlik): sağlık sorusu hedef kilodan önce (kilonun hemen ardından); hamilelik ya da emzirme seçilirse
// hedef kilo ekranı hiç açılmaz. "Neden" sorusu kurulumda değil, ilk günlerde ve kayıt modunda hiç sorulmaz (program.js).
export const EKRANLAR = ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'saglik', 'hedef', 'gun', 'hiz', 'hesap', 'plan'];
export const NUMARALI = EKRANLAR.slice(EKRANLAR.indexOf('ad'), EKRANLAR.indexOf('hiz') + 1);
// Üç bölüm: ilerleme çubuğu üç parçadır, soru başlığının üstünde bölümün adı yazar
export const BOLUMLER = [
  { ad: 'Seni tanıyalım', ekranlar: ['ad', 'cinsiyet', 'yas', 'boy', 'kilo'] },
  { ad: 'Sağlığın', ekranlar: ['saglik'] },
  { ad: 'Planın', ekranlar: ['hedef', 'gun', 'hiz'] },
];
const bolumAdi = (e) => BOLUMLER.find((b) => b.ekranlar.includes(e))?.ad || '';
// Soru soran ekranlar (hoş geldin, hesaplama anı ve "Planın hazır" soru sormaz)
export const SORU_EKRANLARI = EKRANLAR.filter((e) => !['hosgeldin', 'hesap', 'plan'].includes(e));
// i. ekranın ilerleme bilgisi: { no, toplam, oran } (no null = numarasız ekran)
// Sıra 0 / 0b: hamilelik / emzirme seçiliyse (kayıt modu, t = taslak) hedef kilo ve hız ekranları atlanır; sayaç "n / 7"
export const KAYIT_ATLANAN = ['hedef', 'hiz'];
// Diyetisyen denetimi P0-1: kilo BKİ 18,5 sınırındaysa hız sorulmaz (açık yok; hedef ekranı nedenini söyler)
export const atlanir = (e, t) => (KAYIT_ATLANAN.includes(e) && kayitModu(t || {})) || (e === 'hiz' && kiloVermeEngeli(t || {}) === 'zayif');
export function ilerleme(i, t = null) {
  const N = NUMARALI.filter((e) => !atlanir(e, t));
  const s = N.indexOf(EKRANLAR[i]);
  return { no: s >= 0 ? s + 1 : null, toplam: N.length, oran: s >= 0 ? (s + 1) / N.length : 1 };
}
// Çubuğun parçaları: her bölümün genişliği soru sayısı kadar, dolu payı 0–1 (atlanan soru sayılmaz)
export function bolumDurumu(i, t = null) {
  const { no, toplam } = ilerleme(i, t);
  let onceki = 0;
  return BOLUMLER.map((b) => {
    const n = b.ekranlar.filter((e) => !atlanir(e, t)).length;
    const dolu = Math.max(0, Math.min(n, (no ?? toplam) - onceki));
    onceki += n;
    return { ad: b.ad, soru: n, oran: n ? dolu / n : 0 };
  }).filter((b) => b.soru);
}
// Sıra 10 (Denetim 8 Paket 2 teftişi, P2): numarasız ekranlarda (hesaplama anı, "Planın hazır") sayaç boş kalmaz; çubuk
// dolu, sayaç "9 / 9" (kayıt modunda "7 / 7")
export const sayacYazisi = (no, toplam) => `${no ?? toplam} / ${toplam}`;
const TASLAK = 'denge.kurulum';
const azHareket = () => matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let adim = 0;
let taslak = null;
let yon = 1;
let zaman = null;
let donuldu = false; // yarıda bırakılan kurulum bu açılışta kaldığı yerden sürüyor

function taslakKaydet() { try { localStorage.setItem(TASLAK, JSON.stringify({ adim, ekran: EKRANLAR[adim], t: taslak })); } catch { /* depo yok */ } }
// K3 (güvenlik): cinsiyet ve gün tipi açık bir seçim ister. Profilin varsayılanı ('e', 1.375) seçili gösterilmez;
// taslakta secildi bayrağı yoksa seçim yapılmamış sayılır. Eski taslakta bu ekranları geçmiş kullanıcı seçmiştir.
export const ACIK_SECIM = { cinsiyet: 'cinsiyet', gun: 'aktivite' };
export function secimBayraklari(t, ekranNo) {
  const b = { ...(t?.secildi || {}) };
  for (const [ekran, alan] of Object.entries(ACIK_SECIM)) if (!b[alan] && ekranNo > EKRANLAR.indexOf(ekran) && t?.[alan]) b[alan] = true;
  return b;
}
const secildi = (t, alan) => !!t.secildi?.[alan];
function taslakYukle() {
  try {
    const v = JSON.parse(localStorage.getItem(TASLAK) || 'null');
    if (v?.t) { adim = taslakAdimi(v); v.t.secildi = secimBayraklari(v.t, adim); donuldu = adim > EKRANLAR.indexOf('ad'); return v.t; }
  } catch { /* bozuk */ }
  return null;
}

// 1.14'ün 16 ekranlı sırası: o sürümden kalan taslakta yalnız sıra numarası (adim) vardır, ekran adı yoktur.
export const ESKI_EKRANLAR = ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'neden', 'gun', 'saat', 'deneyim', 'saglik', 'hiz', 'hesap', 'plan', 'izin'];
// Sağlık sorusu görülmeden hız ve sonrasına geçilmez (hamilelik, insülin ve böbrek sınırları sağlık seçimine bağlı).
export const saglikKapisi = (i, t) => (i > EKRANLAR.indexOf('saglik') && !t?.saglikSoruldu ? EKRANLAR.indexOf('saglik') : i);
// Saklanan taslaktan dönülecek ekran: yeni taslak ekran adıyla; eski taslağın numarası önce eski ekran adına çevrilir,
// kalkan ekranda (neden, saat, deneyim, izin) eski sırada ondan sonra gelen ilk mevcut ekrana gidilir. En çok hız ekranı.
export function taslakAdimi(v) {
  let ad = EKRANLAR.includes(v?.ekran) ? v.ekran : null;
  if (!ad) {
    const n = Math.max(0, Math.min(Number(v?.adim) || 0, ESKI_EKRANLAR.length - 1));
    ad = ESKI_EKRANLAR.slice(n).find((e) => EKRANLAR.includes(e)) || 'hiz';
  }
  return saglikKapisi(Math.min(EKRANLAR.indexOf(ad), EKRANLAR.indexOf('hiz')), v?.t);
}

// İlk günlerin soru kaydı: 1.14'ten kalan taslakta cevabı olan soru yeniden sorulmaz ('kurulum' = kurulumda
// cevaplandı, bir güne ait değil; o günün sorusu sayılmaz).
export function tanisBaslangici(t) {
  return Object.fromEntries([['deneyim', t.deneyim], ['neden', t.neden || t.nedenler?.length], ['saat', t.saat]].filter((x) => x[1]).map((x) => [x[0], 'kurulum']));
}

// Kurulumdaki plan: yeni kurulum kademeli proteinle başlar (calc.js proteinKademesi), kurulum günü 1. hafta
const kurulumPlani = (t) => plan({ ...t, uyarlanabilir: false, proteinKademe: true, baslangicTarih: anahtar() });

const svg = (ic, b = 28) => `<svg class="k-sekil" width="${b}" height="${b}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
const SEKIL = {
  tik: svg('<path d="M5 12l5 5 9-10"/>', 18),
};

// Hedef ekranı (D4): renkli BKİ bantının üstünde seçili kilonun ▼ işaretçisi (yüzde, cetvel aralığına göre)
export const hedefKonum = (kg, alt, ust_) => Math.round(Math.max(0, Math.min(100, ((kg - alt) / Math.max(1, ust_ - alt)) * 100)) * 10) / 10;
const ISARET = '<svg width="14" height="10" viewBox="0 0 14 10"><path d="M1 1h12L7 9z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';

const cubuk = (i, t) => bolumDurumu(i, t).map((b) => `<span style="flex-grow:${b.soru}"><i style="width:${Math.round(b.oran * 100)}%"></i></span>`).join('');
function ust(i, t = null) {
  if (EKRANLAR[i] === 'hosgeldin') return '<div class="k-ust k-ust-bos"></div>'; // karşılamada ilerleme yok
  const { no, toplam } = ilerleme(i, t);
  return `<div class="k-ust">
    ${EKRANLAR[i] !== 'hesap' ? `<button class="k-geri" data-geri aria-label="Geri">${ikon('sol')}</button>` : '<span class="k-geri bos"></span>'}
    <div class="k-ilerle" role="progressbar" aria-label="Kurulum" aria-valuemin="0" aria-valuemax="${toplam}" aria-valuenow="${no ?? toplam}">${cubuk(i, t)}</div>
    <span class="k-sayac">${sayacYazisi(no, toplam)}</span>
  </div>`;
}
// Alt alan (D1): ana düğme + alt bağlantı satırı. Bağlantı yoksa satır boş yer tutar; Devam her ekranda aynı yükseklikte.
export const altDugmeler = (dugme, bag = '') => `<div class="k-alt-dugmeler">${dugme}${bag || '<span class="k-alt-bag" aria-hidden="true"></span>'}</div>`;
const devam = (secili = true) => `<button class="dugme tam" data-ileri${secili ? '' : ' disabled'}>Devam</button>`;
// Mezura dalgası (uygulama simgesindeki mercan şerit): "Neler yeni" ekranının görseli. Azaltılmış harekette durur.
const DALGA_YOL = (() => {
  let d = 'M-240 60';
  for (let x = -240; x < 720; x += 240) d += ` Q${x + 60} 18 ${x + 120} 60 T${x + 240} 60`;
  return d;
})();
export const dalga = () => `<div class="k-dalga" aria-hidden="true"><svg viewBox="0 0 480 120" preserveAspectRatio="xMidYMid meet"><g class="k-dalga-kay">
  <path class="k-dalga-serit" d="${DALGA_YOL}"/><path class="k-dalga-centik" d="${DALGA_YOL}"/><path class="k-dalga-centik uzun" d="${DALGA_YOL}"/></g></svg></div>`;
// Her soruda aynı düzen: bölümün adı, soru, hemen altında neden sorulduğu (tek cümle)
const baslik = (metin, neden = '', ustYazi = bolumAdi(EKRANLAR[adim])) => `${ustYazi ? `<p class="k-ustyazi">${ustYazi}</p>` : ''}<h1 class="k-soru">${metin}</h1>${neden ? `<p class="k-neden">${neden}</p>` : ''}`;
const orta = (ic) => `<div class="k-orta">${ic}</div>`; // denetim, soru ile Devam arasında dikeyde ortada
const ilkAd = (t) => (t?.ad || '').trim().split(/\s+/)[0] || '';
const hedefFarki = (t) => {
  const k = Math.round((t.kilo - t.hedefKilo) * 10) / 10;
  return `${k > 0 ? `Bugünkünden <b>${ondalik(k)} kg</b> az` : 'Bugünkü kilon'}${t.hedefKilo <= bkiKilo(24.9, t.boy) ? ', boyuna göre sağlıklı aralıkta' : ''}`;
};
const kart = (veri, secili, ic, ek = '') => `<button class="k-kart" ${veri} aria-pressed="${!!secili}" ${ek}>${ic}</button>`;

// Hesaplama anı: boş bekleme cümlesi değil, az önce verilen cevaplardan çıkan üç sonuç
export function hesapSatirlari(t) {
  const pl = kurulumPlani(t);
  const harcama = `Günde yaklaşık ${sayi(Math.round(pl.tdee / 10) * 10)} kcal harcıyorsun`;
  if (kayitModu(t)) return [harcama, 'Sağlık durumunu dikkate aldık', 'Kayıt ekranın hazır'];
  const vermek = !kiloVermeEngeli(t) && pl.haftalikKg > 0.05;
  return [harcama, vermek ? `Güvenli hızın haftada yaklaşık ${ondalik(Math.round(pl.haftalikKg * 10) / 10)} kg` : 'Hedefin kilonu korumak', t.deneyim === 'var' ? 'Günlük hedefin hazır' : 'İlk haftan hazır, sadece yazacaksın'];
}
// Planın hazır: günün üç küçük hedefi yan yana
const gunlukUclu = (pl) => `<div class="k-uclu" role="group" aria-label="Günlük hedeflerin">${[['protein', 'Protein', pl.protein, 'g'], ['su', 'Su', ondalik(pl.su / 1000), 'L'], ['adim', 'Adım', sayi(5000), '']]
  .map(([ic, ad, v, birim]) => `<div>${simgeKutusu(ic, 28)}<b>${v}${birim ? `<span class="birim">${birim}</span>` : ''}</b><span>${ad}</span></div>`).join('')}</div>`;
const HESAP_BAG = '<button class="metin-dugme" data-kurulum-hesap>Nasıl hesapladık?</button>';

// Gün: seçince örnek gün yerinde değişir (çubuklar yumuşak geçer)
const gunYazisi = (v) => { const g = GUN_TIPI.find((x) => x.v === v); return g ? `<span>Örnek bir gün</span><b>${g.ornek}</b>` : '<span>Örnek bir gün</span><b>Sana en yakın olanı seç</b>'; };
function gunCiz(kok, v) {
  kok.querySelector('[data-gun-yazi]').innerHTML = gunYazisi(v);
  const c = kok.querySelector('[data-gun-cubuk]'), g = document.createElement('div');
  g.innerHTML = gunCubuklari(v);
  [...g.children].forEach((b, i) => c.children[i].style.setProperty('--h', b.style.getPropertyValue('--h')));
  c.classList.add('secili');
}
// Hız: gösterge, haftalık kilo, günlük kalori ve tahmini ay seçimle birlikte değişir
const secilenHiz = (l, t) => l.find((x) => !x.kilit && x.v === t.hiz);
const hizOrani = (l, t) => (secilenHiz(l, t)?.haftada || 0) / (t.kilo * 0.01);
function hizOzeti(l, t) {
  const x = secilenHiz(l, t);
  if (!x) return '<b class="hg-sayi">Hızını seç</b>';
  return `<b class="hg-sayi">${x.haftada != null ? `~${ondalik(x.haftada)}<small>kg/hafta</small>` : '<small>Hedefine göre</small>'}</b>
    <span class="hg-iki"><span><b>${sayi(x.kcal)}</b>kcal, günde</span>${x.varis ? `<span><b>${x.varis}</b>tahmini varış</span>` : ''}</span>`;
}
function hizCiz(kok, t) {
  const l = hizKartVerisi(t);
  kok.querySelector('[data-hiz-ozet]').innerHTML = hizOzeti(l, t);
  kok.querySelector('.hg-ac').style.strokeDashoffset = 100 - Math.round(Math.min(1, hizOrani(l, t)) * 100);
  for (const a of kok.querySelectorAll('[data-hiz-acik]')) a.hidden = +a.dataset.hizAcik !== t.hiz;
}
// İsim kartı: uzun ad küçülerek tek satıra sığar
const adBoyu = (ad) => `${Math.max(1, Math.min(2.25, 20 / Math.max(1, (ad || '').length))).toFixed(3)}rem`;

function govde(t) {
  const e = EKRANLAR[adim];
  if (e === 'hosgeldin') return `<div class="k-hos">
      <h1 class="karsilama k-soru">Hoş <span>geldin</span></h1>
      <p class="k-alt">Diyet listesi yok.<br>Her gün küçük bir adım var.</p>
      <p class="krs-gizli">${ikon('kilit', 'k')}<span>Hesap açılmaz, verilerin telefonunda kalır.</span></p>
    </div>
    ${altDugmeler('<button class="dugme tam" data-ileri>Başlayalım</button>', '<button class="metin-dugme k-yedek" data-yedek>Yedekten geri yükle</button><input type="file" accept="application/json,.json" data-yedek-dosya hidden>')}`;
  if (e === 'ad') return `${baslik('Sana nasıl seslenelim?', 'İsteğe bağlı; ana ekranda seni adınla selamlarız.')}
    <label class="k-adkart"><span class="k-adkart-selam" aria-hidden="true">Merhaba,</span><input id="k-ad" class="girdi karsilama" style="--ad-boy:${adBoyu(t.ad)}" value="${esc(t.ad || '')}" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" maxlength="30" placeholder="Adın" aria-label="Adın"></label>
    ${altDugmeler(devam(), '<button class="metin-dugme" data-atla>Atla</button>')}`;
  if (e === 'cinsiyet') return `${baslik('Cinsiyetin?', 'Vücudun dinlenirken harcadığı enerji buna göre değişir.', ilkAd(t) ? `Memnun olduk, ${esc(ilkAd(t))}` : undefined)}
    <div class="k-iki">${kart('data-cins="e"', secildi(t, 'cinsiyet') && t.cinsiyet === 'e', `<b>Erkek</b>${mezuraSimge('e')}`)}${kart('data-cins="k"', secildi(t, 'cinsiyet') && t.cinsiyet === 'k', `<b>Kadın</b>${mezuraSimge('k')}`)}</div>
    ${altDugmeler(devam(secildi(t, 'cinsiyet')))}`;
  if (e === 'yas') return `${baslik('Kaç yaşındasın?', 'Yaş ilerledikçe harcadığın enerji değişir.')}
    ${orta(cetvel({ id: 'k-yas', birim: 'yaş', min: YETISKIN_YAS, max: 100, adim: 1, deger: Math.max(YETISKIN_YAS, t.yas || 35), yon: 'cark', etiket: 'Yaş' }))}
    <p class="k-not">Kiloa 18 yaş ve üstü içindir; büyüme çağında kalori kısıtlaması önerilmez.</p>
    ${altDugmeler(devam())}`;
  if (e === 'boy') return `${baslik('Boyun kaç?', 'Sana uygun sağlıklı kilo aralığını boyundan buluruz.')}
    ${orta(cetvel({ id: 'k-boy', birim: 'cm', min: 120, max: 230, adim: 1, deger: t.boy || 175, yon: 'dikey', etiket: 'Boy' }))}
    ${altDugmeler(devam())}`;
  if (e === 'kilo') return `${baslik('Şu an kaç kilosun?', 'Burası başlangıç noktan. Tahmini yazabilirsin, ilk sabah tartısında düzeltiriz.')}
    ${orta(cetvel({ id: 'k-kilo', birim: 'kg', min: 35, max: 250, adim: 0.1, deger: t.kilo || 90, yon: 'yatay', etiket: 'Kilo' }))}
    <p class="k-not k-kilit">${ikon('kilit', 'k')}<span>Yalnızca bu telefonda kalır.</span></p>
    ${altDugmeler(devam())}`;
  if (e === 'hedef') {
    // Diyetisyen denetimi P0-1: kilo BKİ 18,5 sınırındaysa hedef = şimdiki kilo (korumak); cetvel yok
    if (kiloVermeEngeli(t) === 'zayif') {
      t.hedefKilo = t.kilo;
      return `${baslik('Hedefin kilonu korumak')}
    <div class="k-ipucu">${ikon('kalp', 'k')}<span>${ZAYIF_NOTU}</span></div>
    <p class="k-not">Boyuna göre sağlıklı aralık: ${sayi(bkiKilo(18.5, t.boy))}–${sayi(bkiKilo(24.9, t.boy))} kg.</p>
    ${altDugmeler(devam())}`;
    }
    // Hedef kilo BKİ 18,5'in altına inmez (yeme bozukluğu riskine karşı; ANA güvenlik sınırı)
    const alt = Math.max(35, hedefKiloAlt(t.boy)), ust_ = Math.floor(t.kilo);
    const ilk = Math.max(alt, Math.round(t.kilo * 0.9 * 10) / 10);
    if (!t.hedefKilo || t.hedefKilo >= t.kilo) t.hedefKilo = Math.round(Math.max(bkiKilo(24.9, t.boy), t.kilo * 0.8));
    if (t.hedefKilo < alt) t.hedefKilo = alt;
    const bant = (b) => Math.max(0, Math.min(100, ((bkiKilo(b, t.boy) - alt) / (ust_ - alt)) * 100));
    return `${baslik('Hedefin kaç kilo?', 'İstediğin zaman değiştirebilirsin; küçük bir hedefle başlamak da olur.')}
    ${cetvel({ id: 'k-hedef', birim: 'kg', min: alt, max: ust_, adim: 0.1, deger: t.hedefKilo, yon: 'yatay', etiket: 'Hedef kilo' })}
    <div class="k-bki-kap" aria-hidden="true"><span class="k-bki-isaret" data-bki-isaret style="left:${hedefKonum(t.hedefKilo, alt, ust_)}%">${ISARET}</span>
      <div class="k-bki"><i style="left:0;width:${bant(18.5)}%" class="d"></i><i style="left:${bant(18.5)}%;width:${bant(25) - bant(18.5)}%" class="s"></i><i style="left:${bant(25)}%;width:${bant(30) - bant(25)}%" class="f"></i><i style="left:${bant(30)}%;width:${100 - bant(30)}%" class="o"></i></div></div>
    <p class="k-hedef-fark" data-hedef-fark aria-live="polite">${hedefFarki(t)}</p>
    <p class="k-not">Yeşil bant boyuna göre sağlıklı aralık: ${sayi(bkiKilo(18.5, t.boy))}–${sayi(bkiKilo(24.9, t.boy))} kg.</p>
    <div class="k-cipler"><button class="cip" data-hedef-oneri="${ilk}">İlk durak: ${ondalik(ilk)} kg (%10)</button></div>
    ${altDugmeler(devam())}`;
  }
  if (e === 'gun') return `${baslik('Günün nasıl geçiyor?', 'Gün içinde ne kadar enerji harcadığını buradan tahmin ederiz.')}
    <div class="gn"><div class="gn-ust" aria-live="polite" data-gun-yazi>${gunYazisi(secildi(t, 'aktivite') ? t.aktivite : null)}</div>
      <div class="gn-cubuk${secildi(t, 'aktivite') ? ' secili' : ''}" data-gun-cubuk aria-hidden="true">${gunCubuklari(secildi(t, 'aktivite') ? t.aktivite : 'bos')}</div>
      <div class="gn-saat" aria-hidden="true"><span>Sabah</span><span>Öğle</span><span>Akşam</span><span>Gece</span></div></div>
    <div class="gn-sec">${GUN_TIPI.map((g) => kart(`data-akt="${g.v}"`, secildi(t, 'aktivite') && t.aktivite === g.v, `${simgeKutusu(g.ikon, 40)}<b>${g.ad}</b><span class="gizli-metin">${g.ornek}</span>`)).join('')}</div>
    ${altDugmeler(devam(secildi(t, 'aktivite')))}`;
  if (e === 'saglik') {
    // Hamilelik satırı kadında en üstte: küçük telefonda da kaydırmadan görünür. "Hiçbiri" listenin sonunda.
    const sorular = SAGLIK_SORULARI.filter((q) => !q.kadin || t.cinsiyet === 'k').sort((a, b) => !!b.kadin - !!a.kadin);
    const hicbiri = !sorular.some((q) => t.saglik?.[q.id]);
    return `${baslik('Bir sağlık durumun var mı?', 'Telefonundan çıkmaz; sadece hedefini güvenli ayarlamak için.')}
    <div class="k-saglik-liste">${sorular.map((q) => `<button class="k-saglik-satir" data-saglik="${q.id}" aria-pressed="${!!t.saglik?.[q.id]}">${simgeKutusu(SAGLIK_SIMGE[q.id], 32)}<span>${q.satir || q.ad}</span><i class="k-kutu" aria-hidden="true">${SEKIL.tik}</i></button>`).join('')}</div>
    <button class="k-kart k-hicbiri" data-saglik-yok aria-pressed="${hicbiri && t.saglikSoruldu ? 'true' : 'false'}"><b>Hiçbiri</b></button>
    ${altDugmeler(devam(!hicbiri || !!t.saglikSoruldu))}`;
  }
  if (e === 'hiz') {
    const l = hizKartVerisi(t); // Y-14: yatay kartlar (js/hizKart.js)
    return `${baslik('Ne hızla gitmek istersin?', 'En iyi hız, sürdürebildiğin hızdır. Sonradan değiştirebilirsin.')}
    <div class="hg" data-hiz-gosterge>${hizGostergesi(hizOrani(l, t))}<div class="hg-orta" aria-live="polite" data-hiz-ozet>${hizOzeti(l, t)}</div></div>
    <div class="hg-sec" role="group" aria-label="Hız">${l.map((x) => `<button type="button" class="hz-kart" data-hiz="${x.v}" aria-pressed="${!x.kilit && x.v === t.hiz}"${x.kilit ? ' disabled aria-disabled="true"' : ''}><b class="hz-ad">${x.ad}</b>${x.kilit ? `<span class="hz-kapali">${ikon('kilit', 'k')}Kapalı</span>` : x.v === 0.75 ? '<em class="hz-oneri">önerilen</em>' : ''}</button>`).join('')}</div>
    ${hizNotlari(l, t.hiz)}
    <p class="k-not" data-hiz-not${t.hiz >= 1 ? '' : ' hidden'}>Hızlı tempo ilk diyette zor olabilir: daha çok açlık ve yorgunluk.</p>
    ${altDugmeler(devam(l.some((h) => !h.kilit && h.v === t.hiz)))}`;
  }
  if (e === 'hesap') return `<div class="k-hesap">
      <div class="kh">${mezuraHalka()}<h1 class="k-soru">Planın hazırlanıyor</h1></div>
      <ul class="k-adimlar">${hesapSatirlari(t).map((x, i) => `<li data-hesap-satir="${i}"><span class="k-tik">${SEKIL.tik}</span>${x}</li>`).join('')}</ul></div>`;
  if (e === 'plan') {
    const pl = kurulumPlani(t);
    const notlar = doktorNotlari(t);
    // Sıra 0: hamilelik / emzirme. Hedef = harcama (açık yok), projeksiyon ve "söz" yok; plan cümlesi
    if (pl.kayit) return `<h1 class="k-soru karsilama">Planın hazır</h1>
    <div class="k-plan-hedef ogrenme kayit"><b><i class="k-yaklasik">≈</i>${sayi(pl.hedef)}<span class="birim">kcal</span></b><span>${KAYIT.harcama}</span></div>
    ${/* Sıra 9 / P1-10: doktor kartı yukarıda (sağlık sorusunda evet diyen ilk bunu görsün) */ ''}
    ${notlar.length ? `<div class="yigin doktor-kart" style="gap:var(--b-3)">${doktorKarti(notlar.map(esc))}</div>` : ''}
    <p class="k-not k-kayit-not">${KAYIT.cumle} ${KAYIT.ihtiyac} Kiloa yediğini, suyu ve tartını kaydeder; ne kadar yiyeceğini doktorunla belirle.</p>
    ${gunlukUclu(pl)}
    ${altDugmeler('<button class="dugme tam" data-ileri>Başlayalım</button>', HESAP_BAG)}`;
    const doktor = t.saglik?.insulin || notlar.length ? `<div class="yigin doktor-kart" style="gap:var(--b-3)">${t.saglik?.insulin ? insulinKarti() : ''}${doktorKarti(notlar.map(esc))}</div>` : '';
    const vermek = t.hedefKilo < t.kilo;
    // Denetim 8 / A4, D8: rehberli programda 1. hafta öğrenme haftası, "kaldı" yok. Sayı hareket payı olmadan plan().hedef
    // (kurulumPlani); Bugün ve Öğünler'deki "≈N" ile aynı kaynak.
    const hedef = t.deneyim === 'var' ? `<div class="k-plan-hedef"><b>${sayi(pl.hedef)}<span class="birim">kcal</span></b><span>günlük hedefin</span></div>`
      : `<div class="k-plan-hedef ogrenme"><b><i class="k-yaklasik">≈</i>${sayi(pl.hedef)}<span class="birim">kcal</span></b><span>${kurulumOgrenmeYazisi(pl)}</span></div>`;
    return `<h1 class="k-soru karsilama">Planın hazır</h1>
    ${planBasi(t, vermek ? `${ondalik(t.kilo)} kilodan ${ondalik(t.hedefKilo)} kiloya yolun bu.` : 'hedefin bugünkü kilonu korumak.')}
    ${/* Sıra 9 / P1-10: sağlık notu varsa hedef ve doktor kartı yoldan önce gelir */ ''}
    ${doktor ? `${hedef}${doktor}${planYoluHtml(t)}` : `${planYoluHtml(t)}${hedef}`}
    ${gunlukUclu(pl)}
    ${pl.proteinArtacak ? `<p class="k-not k-kademe">Protein ${proteinSonrakiKademeler(1).map((k) => `${k.hafta}.`).join(' ve ')} haftada biraz artacak.</p>` : ''}
    ${altDugmeler(`<button class="dugme tam" data-ileri>${kiloVermeEngeli(t) ? 'Başlayalım' : 'Hedefime söz veriyorum'}</button>`, HESAP_BAG)}`;
  }
  return '';
}

// Planın hazır: bugünden hedefe mezura yolu. Duraklar ve aylar plan motorundan (hallYolu); kesin söz değil, "tahmini".
export function yolDuraklari(t, bugun = new Date()) {
  if (!(t.hedefKilo < t.kilo)) return [];
  const o = hallYolu({ ...t, uyarlanabilir: false }, t.kilo, 1, { gun: 1825 });
  const ay = (g, uzun) => { const d = new Date(bugun); d.setDate(d.getDate() + g); return d.toLocaleDateString('tr-TR', { month: uzun ? 'long' : 'short', year: 'numeric' }); };
  const son = o.varis ?? o.yol.at(-1).g, fark = t.kilo - t.hedefKilo;
  const l = [{ oran: 0, dusus: 0, kg: ondalik(t.kilo), ay: 'bugün' }];
  // İlk durak hedef ekranındakiyle aynı (%10); hedef ona yakınsa ayrı durak yazılmaz
  const ilk = Math.round(t.kilo * 0.9 * 10) / 10, g = o.yol.find((n) => n.kg <= ilk)?.g;
  if (o.varis != null && g != null && (ilk - t.hedefKilo) / fark > 0.2 && g / son < 0.8) l.push({ oran: g / son, dusus: (t.kilo - ilk) / fark, kg: ondalik(ilk), ay: `ilk durak, ${ay(g)}` });
  l.push({ oran: 1, dusus: 1, kg: ondalik(t.hedefKilo), ay: o.varis != null ? `tahmini ${ay(o.varis, true)}` : 'hedefin' });
  return l;
}
const planBasi = (t, metin) => `<p class="k-plan-alt">${ilkAd(t) ? `<b>${esc(ilkAd(t))}</b>, ` : ''}${ilkAd(t) ? metin : metin[0].toLocaleUpperCase('tr') + metin.slice(1)}</p>`;
function planYoluHtml(t) {
  const l = yolDuraklari(t);
  return l.length ? `<figure class="k-yol">${planYolu(l)}<figcaption>Tarihler tahmini, kendi hızına göre değişir.</figcaption></figure>` : '';
}

export function render(kok) {
  const s = store.get();
  if (!taslak) taslak = taslakYukle() || { ...s.profil, saglik: { ...(s.profil.saglik || {}) }, nedenler: [], secildi: {} };
  const t = taslak;
  adim = saglikKapisi(adim, t);
  clearTimeout(zaman);
  if (atlanir(EKRANLAR[adim], t)) adim++; // taslaktan hız ekranında dönüldüyse (Sıra 0)
  // Alt düğmeler canlandırılan gövdenin dışında, akışın en altında (dönüşüm sabit konumu bozmasın)
  const donus = donuldu ? '<div class="k-donus" role="status"><span>Kaldığın yerden sürüyoruz</span><button class="metin-dugme" data-bastan>Baştan başla</button></div>' : '';
  const g = donus + govde(t);
  const i = g.indexOf('<div class="k-alt-dugmeler">');
  const [ic, alt] = i >= 0 ? [g.slice(0, i), g.slice(i)] : [g, ''];
  kok.innerHTML = `<div class="kurulum k-${EKRANLAR[adim]} ${azHareket() ? '' : yon > 0 ? 'k-gir-sag' : 'k-gir-sol'}">${EKRANLAR[adim] === 'hosgeldin' ? karsilamaGorseli() : ''}${ust(adim, t)}<div class="k-govde">${ic}</div>${alt}</div>`;
  cetvelBagla(kok, (id, v) => {
    if (id === 'k-yas') t.yas = v;
    if (id === 'k-boy') t.boy = v;
    if (id === 'k-kilo') t.kilo = v;
    if (id === 'k-hedef') {
      t.hedefKilo = v;
      const c = kok.querySelector('[data-cetvel]');
      const is = kok.querySelector('[data-bki-isaret]');
      if (is && c) is.style.left = `${hedefKonum(v, +c.dataset.min, +c.dataset.max)}%`;
      const f = kok.querySelector('[data-hedef-fark]');
      if (f) f.innerHTML = hedefFarki(t);
    }
    taslakKaydet();
  });
  if (EKRANLAR[adim] === 'hesap') hesapla(kok);
  // Klavye kendiliğinden açılmaz: ad isteğe bağlı, önce ekran görünsün. Klavyenin "ileri" tuşu Devam gibidir.
  kok.querySelector('#k-ad')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); kok.querySelector('[data-ileri]').click(); } });

  const ilerle = (gecikme = 0) => { clearTimeout(zaman); zaman = setTimeout(() => { if (adim < EKRANLAR.length - 1) { donuldu = false; adim++; if (atlanir(EKRANLAR[adim], t)) adim++; yon = 1; taslakKaydet(); render(kok); window.scrollTo(0, 0); } }, gecikme); };
  // Seçim ilerletmez (D2): ekran yeniden çizilmez; aria-pressed ve Devam yerinde güncellenir, odak seçili kartta kalır
  const yerinde = (secici, secili) => {
    for (const b of kok.querySelectorAll(secici)) b.setAttribute('aria-pressed', String(b === secili));
    const d = kok.querySelector('.k-alt-dugmeler [data-ileri]');
    if (d) d.disabled = false;
    taslakKaydet();
  };
  // Sıra 0b (H5): sağlık ekranında hamilelik seçilince ya da kaldırılınca sayaç ve çubuk yerinde güncellenir
  // (hedef kilo ve hız atlanır: "6 / 7" ↔ "6 / 9"); ekran yeniden çizilmez (D2)
  const sayacTazele = () => {
    const { no, toplam } = ilerleme(adim, t);
    const sy = kok.querySelector('.k-sayac'), cb = kok.querySelector('.k-ilerle');
    if (sy) sy.textContent = sayacYazisi(no, toplam);
    if (cb) { cb.setAttribute('aria-valuemax', toplam); cb.setAttribute('aria-valuenow', no ?? toplam); cb.innerHTML = cubuk(adim, t); }
  };

  // Sağlık sorusu açık bir cevap ister (bir durum ya da listenin sonundaki "Hiçbiri"). Liste ekrana sığmıyorsa (küçük telefon,
  // büyük yazı) düğme "Listenin devamı" olur ve sona kaydırır: kalan durumlar görülmeden "Hiçbiri" denmesin.
  const hicbiriAltta = () => { const h = kok.querySelector('[data-saglik-yok]'), d = kok.querySelector('.k-alt-dugmeler [data-ileri]'); return !!h && !!d && h.getBoundingClientRect().bottom > d.getBoundingClientRect().top + 1; };
  const saglikDevam = (acik) => {
    const d = kok.querySelector('.k-alt-dugmeler [data-ileri]');
    if (!d) return;
    const devami = !acik && hicbiriAltta();
    d.disabled = !acik && !devami;
    d.textContent = devami ? 'Listenin devamı' : 'Devam';
  };
  if (EKRANLAR[adim] === 'saglik') {
    const yer = kok.querySelector('.kurulum');
    const bak = () => { if (!yer.isConnected) { window.removeEventListener('scroll', bak); window.removeEventListener('resize', bak); return; } saglikDevam(!!t.saglikSoruldu); };
    window.addEventListener('scroll', bak, { passive: true });
    window.addEventListener('resize', bak);
    bak();
    document.fonts?.ready.then(bak);
  }

  kok.onclick = (e) => {
    const k = (sec_) => e.target.closest(sec_);
    if (k('[data-geri]')) { kurulumGeri(kok); return; }
    if (k('[data-bastan]')) { try { localStorage.removeItem(TASLAK); } catch { /* yok */ } taslak = null; adim = 0; yon = -1; donuldu = false; render(kok); window.scrollTo(0, 0); return; }
    if (k('[data-atla]')) { t.ad = ''; ilerle(); return; }
    const c = k('[data-cins]'); if (c) { t.cinsiyet = c.dataset.cins; if (t.cinsiyet !== 'k') t.saglik.hamile = false; t.secildi = { ...t.secildi, cinsiyet: true }; yerinde('[data-cins]', c); return; }
    const a = k('[data-akt]'); if (a) { t.aktivite = +a.dataset.akt; t.secildi = { ...t.secildi, aktivite: true }; yerinde('[data-akt]', a); gunCiz(kok, t.aktivite); return; }
    const h = k('[data-hiz]'); if (h) { if (h.disabled) return; t.hiz = +h.dataset.hiz; yerinde('[data-hiz]', h); hizCiz(kok, t); const n = kok.querySelector('[data-hiz-not]'); if (n) n.hidden = !(t.hiz >= 1); return; }
    const ho = k('[data-hedef-oneri]'); if (ho) { t.hedefKilo = +ho.dataset.hedefOneri; taslakKaydet(); render(kok); return; }
    const sy = k('[data-saglik-yok]');
    if (sy) { for (const q of SAGLIK_SORULARI) t.saglik[q.id] = false; t.saglikSoruldu = true; kok.querySelectorAll('[data-saglik]').forEach((b) => b.setAttribute('aria-pressed', 'false')); saglikDevam(true); sy.setAttribute('aria-pressed', 'true'); taslakKaydet(); sayacTazele(); return; }
    const sg = k('[data-saglik]');
    if (sg) { t.saglik[sg.dataset.saglik] = !t.saglik[sg.dataset.saglik]; t.saglikSoruldu = true; if (t.saglik.insulin && t.hiz >= 1) t.hiz = 0.75; sg.setAttribute('aria-pressed', t.saglik[sg.dataset.saglik]); t.saglikSoruldu = Object.values(t.saglik).some(Boolean); saglikDevam(t.saglikSoruldu); kok.querySelector('[data-saglik-yok]')?.setAttribute('aria-pressed', 'false'); taslakKaydet(); sayacTazele(); return; }
    if (k('[data-kurulum-hesap]')) { import('../hikaye.js').then((m) => m.hikayeAcId('kurulum-hesap', { baglam: { p: { ...t }, pl: kurulumPlani(t) } })); return; }
    if (k('[data-yedek]')) {
      const sec = () => kok.querySelector('[data-yedek-dosya]')?.click();
      // iPhone'da Safari'deki kayıtlar uygulamaya kendiliğinden geçmez: panodan yapıştırma da sunulur (js/iphone.js)
      if (navigator.standalone === true) import('../iphone.js').then((m) => m.kayitGetirAc(sec)); else sec();
      return;
    }
    if (k('[data-ileri]')) {
      if (EKRANLAR[adim] === 'saglik' && !t.saglikSoruldu) { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: azHareket() ? 'auto' : 'smooth' }); return; }
      const hata = topla(kok);
      if (hata) { if (hata !== ALANDA) bildir(hata); return; }
      // "Hedefime söz veriyorum": kurulum biter (bildirim izni ilk günlerde Bugün'de sorulur)
      if (EKRANLAR[adim] === 'plan') { bitir(); return; }
      ilerle();
    }
  };
  kok.oninput = (e) => {
    if (e.target.id === 'k-ad') { t.ad = e.target.value.trim().slice(0, 30); e.target.style.setProperty('--ad-boy', adBoyu(e.target.value)); }
    taslakKaydet();
  };
  kok.onchange = async (e) => {
    if (!e.target.matches('[data-yedek-dosya]')) return;
    const f = e.target.files[0];
    if (!f) return;
    try {
      const metin = await (await import('../sayfalar.js')).yedekDosyasiOku(await f.text());
      if (metin == null) return;
      if (!(await onayla('Yedekteki veriler bu telefona yüklenecek.', { baslik: 'Yedek geri yüklensin mi?', evet: 'Geri yükle' }))) return;
      const { yedektenGeriYukle } = await import('../sayfalar.js');
      await gecmisOtursun(); // onay sayfası kapanırken aşağıdaki rota kaybolmasın
      await yedektenGeriYukle(metin); // veriler ve yedekteki fotoğraflar (Daha > Yedek ile aynı yol)
      try { localStorage.removeItem(TASLAK); } catch { /* yok */ }
      taslak = null; adim = 0;
      location.hash = '#/bugun';
      bildir('Yedeğin geri yüklendi');
    } catch (err) { bildir('Yedek okunamadı: ' + err.message); } finally { e.target.value = ''; } // aynı dosya yeniden seçilebilsin
  };
  return null;
}

// Bir önceki soru. Telefonun geri tuşu da bunu çağırır (js/app.js). Döner: gidildi mi (karşılamada gidilecek yer yok).
export function kurulumGeri(kok) {
  if (!taslak || adim <= 0) return false;
  if (EKRANLAR[adim] === 'hesap') return true; // hesaplama anı kendiliğinden geçer
  const t = taslak;
  donuldu = false;
  adim = Math.max(0, adim - 1);
  if (EKRANLAR[adim] === 'hesap') adim--;
  if (atlanir(EKRANLAR[adim], t)) adim--;
  yon = -1;
  taslakKaydet();
  render(kok);
  window.scrollTo(0, 0);
  return true;
}

function hesapla(kok) {
  const satirlar = [...kok.querySelectorAll('[data-hesap-satir]')];
  const sure = azHareket() ? 0 : 650;
  satirlar.forEach((s, i) => setTimeout(() => s.classList.add('tamam'), sure * (i + 1) - (sure ? 250 : 0)));
  zaman = setTimeout(() => { adim++; yon = 1; taslakKaydet(); render(kok); }, sure ? sure * satirlar.length + 200 : 0);
}

// "Elle yaz" açıkken sınır dışı sayı sessizce geçilmez (cetvel eski değerde kalıyordu: 17 yazan 35 yaşla sürüyordu);
// neden, yazılan alanın altında söylenir.
const ALANDA = 'alanda';
const ELLE = {
  yas: ['k-yas', 'Kiloa 18 yaş ve üstü içindir.'],
  boy: ['k-boy', 'Boyunu santimetre olarak yaz, 120 ile 230 arasında.'],
  kilo: ['k-kilo', 'Kilonu 35 ile 250 kg arasında yaz.'],
  hedef: ['k-hedef', ''],
};
function elleHatasi(kok, e) {
  const g = ELLE[e] && kok.querySelector('#' + ELLE[e][0]);
  if (!g || g.closest('.ct-girdi')?.hidden) return false;
  const { min, max } = g.closest('[data-cetvel]').dataset;
  const v = parseFloat(String(g.value).replace(',', '.'));
  if (v >= +min && v <= +max) return false;
  alanHatasi(g, e === 'hedef' ? `Hedefini ${ondalik(+min)} ile ${ondalik(+max)} kg arasında yaz.` : ELLE[e][1]);
  return true;
}

function topla(kok) {
  const t = taslak;
  const e = EKRANLAR[adim];
  if (elleHatasi(kok, e)) return ALANDA;
  if (e === 'ad') t.ad = (kok.querySelector('#k-ad')?.value || '').trim().slice(0, 30);
  if (e === 'yas' && !(t.yas >= YETISKIN_YAS && t.yas <= 100)) return `Yaş ${YETISKIN_YAS} ile 100 arasında olmalı.`;
  if (e === 'boy' && !(t.boy >= 120 && t.boy <= 230)) return 'Boyunu seç (120–230 cm).';
  if (e === 'kilo' && !(t.kilo >= 35 && t.kilo <= 350)) return 'Kilonu seç.';
  if (e === 'hedef' && !(t.hedefKilo >= 35 && t.hedefKilo <= 350)) return 'Hedef kilonu seç.';
  if (e === 'hedef' && kiloVermeEngeli(t) !== 'zayif' && t.hedefKilo < hedefKiloAlt(t.boy)) return `Hedef kilo boyuna göre en az ${ondalik(hedefKiloAlt(t.boy))} kg olabilir.`;
  if (e === 'saglik') t.saglikSoruldu = true; // "Devam" = hiçbir durum seçilmedi
  if (EKRANLAR.indexOf(e) > EKRANLAR.indexOf('saglik') && !t.saglikSoruldu) return 'Önce sağlık durumunu seç.';
  if (['cinsiyet', 'gun', 'hiz'].includes(e)) {
    const alan = { cinsiyet: 'cinsiyet', gun: 'aktivite', hiz: 'hiz' }[e];
    if (!t[alan] || (ACIK_SECIM[e] && !secildi(t, alan))) return 'Bir seçenek seç.';
  }
  return null;
}

function bitir() {
  const t = taslak;
  document.querySelector('.hikaye:not(.kapaniyor) .hk-kapat')?.click();
  const { saglikSoruldu, secildi: _secildi, ...profil } = t;
  store.guncelle((s) => {
    s.profil = { ...s.profil, ...profil, kurulum: true };
    s.profil.baslangicKilo = t.kilo;
    // Sıra 0b (H5): hamilelikte hedef kilo sorulmadı; profilde varsayılan ya da eski bir hedef kalmasın (hedef = şimdiki kilo,
    // açık doğurmaz; kayıt modu bitince Profil'den belirlenir)
    if (kayitModu(t)) s.profil.hedefKilo = t.kilo;
    if (kiloVermeEngeli(t) === 'zayif') s.profil.hedefKilo = t.kilo; // Diyetisyen denetimi P0-1: korumak
    s.profil.baslangicTarih = anahtar();
    s.profil.kurulumZaman = Date.now();
    // Y4: ilk günlerin soruları (js/tanis.js) ve kademeli protein (calc.js proteinKademesi) yalnız bu kurulumdan sonra.
    // Eski profillerde bu alanlar yok: onlara soru sorulmaz, protein tam hedefle sürer.
    s.profil.tanis = tanisBaslangici(t);
    s.profil.proteinKademe = true;
    // 1.15.0 §2.8: kurulumu yeni bitiren bu sürümle tanışmış sayılır, "Neler yeni" kartları çıkmaz
    s.gorulenSurum = SURUM;
    // Rehberli programla başlanır; "Daha önce kalori saydın mı?" sorusuna "Evet" (taslakta ya da ilk günlerde) denirse
    // program kapanır; kapatan 'deneyim' olduğu için kalan sorular yine gelir (program.js gununGorevleri).
    const deneyimli = t.deneyim === 'var';
    s.program = { aktif: !deneyimli, kapatan: deneyimli ? 'deneyim' : null, baslangic: anahtar(), isaret: {}, kutlanan: {} };
  });
  tartiKaydet(anahtar(), t.kilo);
  try { localStorage.removeItem(TASLAK); } catch { /* yok */ }
  taslak = null;
  adim = 0;
  donuldu = false;
  location.hash = '#/bugun';
}

// Testler ve araçlar için: ekran sırası ve kaçıncı ekranda olunduğu
export const kurulumDurumu = () => ({ adim, ekran: EKRANLAR[adim] });
