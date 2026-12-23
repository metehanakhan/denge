// Bugün: kahraman rakam + mezura (kalori, protein), su bardakları, öğün satırları, koç kartları, kilo, hareket.
import { simgeKutusu, simgeGlif } from '../simgeler.js';
import { store, anahtar, OGUNLER, gunOku, gunFarki } from '../store.js';
import { SAYAC, sayacDegeri, sebzeMeyve, adimHedefi, adimKaynagi, eskiEsitleme, esnekFark, kiloKoridoru } from '../calc.js';
import { plan, gunHedefi, gunToplam, ogunToplam, suHedefi, trend, haftalikHiz, adimKcal, seriDurumu } from '../calc.js';
import { kotuGun } from '../oneri.js';
import { kocKarti, gunNoktalari } from '../kocKarti.js';
import { YETERLILIK, tamamlanmis, kontrolSecimi, kontrolKarari } from '../calc.js';
import { planGunu } from '../calc.js'; // Sıra 6: Bugünün planı satırı
import { aksamAyrilan } from '../calc.js'; // Y6: "+" menüsünde dışarıda yemek seçilince göstergenin altında tek satır
import { ortak } from '../ortak.js';
import { ikon, esc, sayi, ondalik, iki, isaretli, mezura, mezuraTitresim, bildir, halkaSvg, sayfaAc, gunKisa, ondalikSabit, renkStili } from '../ui.js';
import { miniBolge, tartiNoktalari, kiloMetinleri, kiloCipi, grafikYerlestir } from '../charts.js';
import { kiloOzeti } from '../calc.js';
import { tartiAc, hareketAc, adimAc, suAc, suEkle, suAyarAc, yedekAl, yedekGecikmesi, YEDEK_ERTELE } from '../sayfalar.js';
import { hcDestek, adimBosNotu, hcAdimKullan } from '../saglikbag.js';
import { yemekEkleAc } from '../yemekSec.js';
import { gorevSatiri, gorevKuculBaslat, gorevTiklama, kutlamaKontrol, ogrenmeHaftasi, haftaOzetiAc, yazilanOgunSayisi, gostergeHedefi, sadeceKayit, soluHedefYazisi, programBitisSecenek, haftaBaslangicKarti, haftaGoruldu, haftaPlaniAc, donusTeklifi, programiKaydir } from '../program.js';
import { karsilamaKontrol, makroEtiket } from '../tur.js';
import { rozetKutla } from '../rozet.js';
import { sablonlar, kalemleriEkle, ozetle, sonOgunler, kisaOzet } from '../store.js';
import { gunEkle, gun as gunAl, uid } from '../store.js';
import { egerKarti, kocTiklama, kuralSec, saglikKontrolleri } from '../kocEkran.js';
import { kocSirasiSec } from '../koc.js';
import { modKarti, modTiklama, toparlanmaSatiri } from '../modEkran.js';
import { planBugunKarti } from '../plan.js'; // 119/plan: Planım kartı (tıklama js/plan.js'te, belge düzeyinde)

// 118/tema: asistanın adı ve "Mebran'a sor" dinleyicisi (js/mebranGiris.js) tembel yüklenir; ilk yük modül sınırı (≤ 30)
// aşılmasın diye statik içe aktarma yok. Ad gelmeden çizilirse yeri sonradan doldurulur (tek kelime, aynı satır: kayma yok).
let asistanAdi = '';
const asistanHazir = import('../asistanAd.js').then((m) => { asistanAdi = m.ASISTAN_ADI; }).catch(() => {});
import('../mebranGiris.js').catch(() => {});
// 118/tema: Bugün'ün asistan şeridi. Tek kısa cümle (en çok 3 kelime; Bugün ≤ 120 kelime bütçesi) ve tek hazır soru.
// Kalori dili ilk hafta ve kayıt modunda (hamilelik / emzirme) yok (sadeceKayit). Sorular asistanın tanıdığı kalıplardan.
export function mebranOnerisi({ saat, ogunSay, kalan, ogrenme, suEksikBardak }) {
  if (!ogunSay) return saat >= 5 && saat < 11 ? { cumle: 'Kahvaltını yazalım mı?', soru: 'Kahvaltıya ne yesem?' } : { cumle: 'Henüz kayıt yok.', soru: 'Bugün ne yapayım?' };
  if (!ogrenme && kalan < 0) return { cumle: 'Hedefin biraz üstündesin.', soru: 'Bugün çok yedim' };
  if (!ogrenme && kalan > 300 && saat >= 5 && saat < 22) return { cumle: `${sayi(kalan)} kcal'in var.`, soru: saat < 15 ? 'Öğleye ne yesem?' : 'Akşama ne yesem?' };
  if (suEksikBardak >= 3) return { cumle: 'Su içme vakti.', soru: 'Suyum ne durumda?' }; // kaç bardak: sorunun cevabında
  return { cumle: ogrenme ? 'Yazmaya devam et.' : 'Gün yolunda gidiyor.', soru: 'Bugün ne yapayım?' };
}
function mebranSeridi(o) {
  const ad = asistanAdi;
  return `<section class="mbr-serit" aria-label="Asistan önerisi">
    <button type="button" class="mbr-serit-kure" data-mebran-sor="" aria-label="${esc(ad ? `${ad}: sohbeti aç` : 'Asistan: sohbeti aç')}"><span class="mbr-kure" aria-hidden="true"><i></i><i></i></span></button>
    <p class="mbr-serit-metin"><b data-asistan-ad>${esc(ad)}</b><span>${esc(o.cumle)}</span></p>
    <button type="button" class="mbr-cip" data-mebran-sor="${esc(o.soru)}">${esc(o.soru)}</button>
  </section>`;
}

// Sıra 9 / P1-9: haftalık kontrolün harcaması orta güvende karışık (veri + formül) değer: adı ayrı
export const harcamaAdi = (ko, ad) => (ko?.guven === 'orta' ? 'Hesapta kullanılan harcama' : ad);
// Ö-01: hedefin güvenlik nedeniyle yükselmesi (seçim sunulmaz); suçlamayan tek cümle
export const KONTROL_NEDEN = {
  sinir: 'Önceki hedefin güvenli sınırın altında kalıyordu; yenisi hemen geçerli.',
  acik: 'Planında artık kalori açığı yok; yenisi hemen geçerli.',
  hiz: 'Kilon hızlı iniyor. Kasını korumak için yenisi hemen geçerli.',
  kisitlama: 'Son günlerde aldığın enerji çok düşük; yenisi hemen geçerli.',
};
// "Eski 1.980 → Yeni 1.920 kcal" ve fark; seçim beklerken hesabın hikâyesi bağlantı olarak durur (iki düğme seçime ayrıldı)
export function hedefGecisi({ eski, yeni, secilir }) {
  const fark = `${yeni > eski ? '+' : '−'}${sayi(Math.abs(yeni - eski))}`;
  return `<div class="kontrol-gecis" role="img" aria-label="Eski hedef ${sayi(eski)} kcal, yeni hedef ${sayi(yeni)} kcal, fark ${fark}">
      <span>Eski<b>${sayi(eski)}</b></span>${ikon('sag', 'k')}<span class="kg-yeni">Yeni<b>${sayi(yeni)}<small>kcal</small></b></span><em>${fark}</em></div>
    ${secilir ? '<button type="button" class="hikaye-bag" data-hikaye="kontrol">Nasıl hesaplandı?</button>' : ''}`;
}
// Sıra 16 / K8: Bugün'ün tek koç kartının kısa hâli. Metin, görsel ve düğmeler gizli; kart dokunulabilir (data-koc-ac),
// × kalır. Seçenekler kocKarti'ninkiyle aynı; tam hâl aynı seçeneklerle çizilir.
export function kisaKocKarti(o, id) {
  const ad = String(o.baslik || '').replace(/<[^>]+>/g, '');
  return { ...o, metin: '', gorsel: '', eylemler: [], not: '', yaptik: null, sinif: `${o.sinif || ''} kk-dokun koc-kisa`,
    veri: `${o.veri || ''} data-koc-ac="${id}" role="button" tabindex="0" aria-label="${esc(ad)}: ayrıntıyı aç"` };
}
const SAAT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 10v2l1 1"/></svg>';
const TEL_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';
// Adım kutusu (Prompt R3): sayı ve hedef, halka, kaynak ve son eşitleme saati, hareketten gelen kcal.
// Boş durum: saat seçili ama bağlı değilse "Saatini bağla" (A2 rehberi); değilse elle gir.
function adimKutusu(tarih = anahtar()) {
  const s = store.get();
  const g = s.gunler?.[tarih];
  const adim = g?.adim || 0;
  const { hedef } = adimHedefi(tarih);
  const kaynak = adimKaynagi(tarih);
  const kcal = adimKcal(adim, s.profil);
  // Adım kutusu yalnız yürüyüşün yaktığını yazar, hedeften söz etmez: hedefe eklenen pay göstergede tek yerde yazılır
  // (calc.js hareketEki; pay çoğu zaman egzersizden gelir, adımlar ancak hareket düzeyinin üstündeyse sayılır)
  const saatSecili = s.profil.saat && s.profil.saat !== 'yok';
  const bagli = !!s.hc?.bagli;
  let alt;
  // K8: elle girilen adımda kaynak satırı yok (yalnız saat / Health Connect kaynağı yazılır)
  // 118/adim: elle girilmiş günde Health Connect farklı sayıyorsa ikisi de görünür, tek dokunuşla onunkine geçilir
  const hcFarkli = adim && /^elle/i.test(kaynak || '') && g?.adimHc > 0 && g.adimHc !== adim;
  if (hcFarkli) alt = `<span class="kutu-not">Elle girdin,<wbr> Health&nbsp;Connect&nbsp;${sayi(g.adimHc)}</span><button class="kutu-eylem" data-adim-hc>Onu kullan</button>`;
  else if (adim) alt = `${/^elle/i.test(kaynak) ? '' : `<span class="kutu-not">${/^telefon/i.test(kaynak) ? TEL_SVG : SAAT_SVG}${esc(kaynak)}</span>`}${kcal && !/sonrası$/.test(kaynak) ? `<span class="kutu-not">yürüyüşten ${sayi(kcal)} kcal</span>` : ''}`;
  // Web'de Health Connect yok: "Saatini bağla" yerine "telefonda kendiliğinden gelir" notu ve elle giriş
  else if (saatSecili && !bagli && hcDestek()) alt = `<button class="kutu-eylem" data-hikaye="rehber-saat">${SAAT_SVG}Saatini bağla</button>`;
  else alt = `<span class="kutu-not">${adimBosNotu(s)}</span><button class="kutu-eylem" data-adim-gir>Elle gir</button>`;
  // 1202/ayar (Y8a): son eşitleme 24 saatten eskiyse "!"; dokununca "Adımlar gelmiyorsa" rehberi (Health Sync, pil)
  const eski = tarih === anahtar() && hcDestek() ? eskiEsitleme(s) : null;
  const uyari = eski ? `<button type="button" class="esit-uyari" data-hikaye="rehber-esitleme" aria-label="${esc(`Adım eşitlemesi gecikti, son eşitleme ${new Date(eski.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Ne yapabilirim?`)}">!</button>` : '';
  // 119/bugun: Su kutusuyla aynı iskelet: başlık ve sağda yüzde halkası, büyük değer, görsel şerit (son 7 günün adımı),
  // alt satır. Halka yüzdesi C6 kuralıyla aynı (adimYuzdesi).
  return `<section class="kutu kutu-adim" data-adim-kutu ${adim ? 'data-adim-detay role="button" tabindex="0" aria-label="Adım ayrıntısı"' : ''}>
    <div class="kutu-bas">${kutuSimgesi('adim')}<span>Adım</span>${uyari}${halkaSvg(adim / hedef, { r: 20, k: 4, yazi: adimYuzdesi(adim, hedef) })}</div>
    <div class="kutu-deger kutu-adim-deger">${adim ? sayi(adim) : '0'}<wbr><span class="birim">/ ${sayi(hedef)}</span><span class="gizli-metin"> adım</span></div>
    ${adimSeridi(tarih, hedef)}
    <div class="kutu-alt">${alt}</div>
  </section>`;
}
// Son 7 günün adımı (bugün en sağda, dolu renk): küçük çubuklar, hedef çizgisi kesikli. Ölçek en yüksek günle hedefin büyüğüne kadardır, en çok
// hedefin 1,25 katı (tek uzun gün ölçeği ezmesin). Kayıt yoksa ince taban izi kalır.
function adimSeridi(tarih, hedef) {
  const s = store.get();
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(tarih, i - 6));
  const tavan = Math.max(hedef, Math.min(hedef * 1.25, Math.max(...gunler.map((t) => s.gunler?.[t]?.adim || 0)))), yuzde = (x) => Math.round((x / tavan) * 100);
  const cubuk = gunler.map((t, i) => {
    const a = s.gunler?.[t]?.adim || 0;
    return `<i class="${i === 6 ? 'bugun' : ''}${a >= hedef ? ' tamam' : ''}" style="--h:${a ? Math.max(12, yuzde(Math.min(a, tavan))) : 0}%"></i>`;
  }).join('');
  const etiket = `Son 7 gün adım: ${gunler.map((t) => sayi(s.gunler?.[t]?.adim || 0)).join(', ')}`;
  return `<div class="adim-serit" style="--hedef:${yuzde(hedef)}%" role="img" aria-label="${esc(etiket)}">${cubuk}</div>`;
}

// Sıra 9 / P1-10: sağlık sorusunda "evet" diyen kullanıcıya kurulumdan sonra Bugün'de "Başlamadan önce doktoruna danış"
// kartı. Kurulum günü dahil ilk 3 gün, kapatılana kadar (gece kurup ertesi gün açan da görsün); kapatınca bir daha yok.
// Notlar kurulumun plan ekranıyla aynı kaynaktan (kurulum.js doktorNotlari); modül yalnız gerekince yüklenir (ilk yük artmaz).
export const DOKTOR_KART_GUN = 3;
export function doktorKartiGerekli(p, tarih = anahtar()) {
  if (tarih !== anahtar() || !p?.kurulum || p.doktorKartKapandi || !p.baslangicTarih) return false;
  const sg = p.saglik || {};
  if (!Object.values(sg).some(Boolean)) return false;
  const g = gunFarki(p.baslangicTarih, tarih);
  return g >= 0 && g < DOKTOR_KART_GUN;
}
const doktorKartiYeri = (p, tarih) => (doktorKartiGerekli(p, tarih) ? '<div data-doktor-kart-yeri></div>' : '');
export const doktorKartiHtml = (notlar, insulin) => kocKarti({ seviye: 'saglik', simge: 'kalpAcil', baslik: 'Başlamadan önce doktoruna danış',
  metin: [...(insulin ? ['Şeker ilacın için açığın en fazla <b>500 kcal</b>. Kilo verirken ilacının dozu değişebilir; başlamadan doktoruna söyle.'] : []), ...notlar].join('</p><p class="kk-metin">'),
  not: insulin ? 'Titreme, terleme, baş dönmesi olursa şekerini ölç.' : '', kapatilabilir: 'data-doktor-kapat', veri: 'data-doktor-kart' });
function doktorKartiDoldur(kok, p) {
  const yer = kok.querySelector?.('[data-doktor-kart-yeri]');
  if (!yer) return;
  import('./kurulum.js').then((m) => { if (yer.isConnected !== false) yer.outerHTML = doktorKartiHtml(m.doktorNotlari(p).map(esc), !!p.saglik?.insulin && !p.saglik?.hamile); }).catch(() => {});
}

// Denetim 8 / C6: halka adım ilerlemesini gösterir, içinde yüzde ("%88"); hedef aşılınca da gerçek oran ("%108")
export const adimYuzdesi = (adim, hedef) => `%${hedef > 0 ? Math.round((adim / hedef) * 100) : 0}`;

// Kutu başlığı simgesi (R9b; Denetim 8 / C2, K3): iki temada ortak simge kutusu (Protein ve Kilo kartlarıyla aynı kalıp)
const kutuSimgesi = (ad) => simgeKutusu(ad, 32);

// Kalori göstergesi (Denetim 8 / C1: iki temada da aynı bileşen; Gün'de beyaz kart, yay turuncu): 240° yay (sol alttan sağ alta), konu degradesi, hafif parlama, ucunda beyaz top.
// 119/bugun: yayın içinde 25 çentiklik kadran (her biri ölçeğin %4'ü, beşte bir uzun); dolu kısmın çentikleri yanar.
// Dolgu tam yay üstünde pathLength=1 ve stroke-dasharray ile çizilir, top yayın başından döndürülür: böylece değer
// değişince (öğün eklendi) dolgu ve top eski yerinden yenisine akar (yayAkit). Aşımda (kcal fazla) top --mezura halkalı.
export const YAY = { r: 118, cx: 150, cy: 150, bas: 150, aci: 240, centik: 25 };
let yayNo = 0;
function yayGosterge(oran, { asim = false } = {}) {
  const { r, cx, cy, bas, aci: tum, centik } = YAY, rad = (d) => (d * Math.PI) / 180;
  const nokta = (d, rr = r) => [cx + rr * Math.cos(rad(d)), cy + rr * Math.sin(rad(d))].map((v) => v.toFixed(1));
  const [x0, y0] = nokta(bas), [x1, y1] = nokta(bas + tum);
  const yol = `M${x0} ${y0} A${r} ${r} 0 1 1 ${x1} ${y1}`;
  const o = Math.max(0, Math.min(1, oran));
  const id = `yay${++yayNo}`;
  const centikler = Array.from({ length: centik }, (_, i) => {
    const d = bas + (tum * i) / (centik - 1), uzun = i % 6 === 0;
    const [a, b] = nokta(d, uzun ? 90 : 96), [c, e] = nokta(d, 102);
    return `<line class="yay-centik${uzun ? ' uzun' : ''}${i / (centik - 1) <= o && o > 0 ? ' dolu' : ''}" x1="${a}" y1="${b}" x2="${c}" y2="${e}"/>`;
  }).join('');
  return `<svg class="yay${asim ? ' asim' : ''}" viewBox="0 14 300 248" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#FF9A6B"/><stop offset="1" stop-color="#FF5E62"/></linearGradient>
    <filter id="${id}p" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g class="yay-kadran">${centikler}</g>
    <path class="yay-iz" d="${yol}" stroke-width="14" fill="none" stroke-linecap="round"/>
    ${o > 0 ? `<path class="yay-dolu" pathLength="1" d="${yol}" stroke-dasharray="${o.toFixed(4)} 2" stroke="url(#${id}g)" stroke-width="14" fill="none" stroke-linecap="round" filter="url(#${id}p)"/><g class="yay-top-g" style="--d:${(tum * o).toFixed(2)}deg"><circle class="yay-top" cx="${x0}" cy="${y0}" r="9"/></g>` : ''}</svg>`;
}

// 119/bugun: mikro animasyonlar. Bugün her kayıtta yeniden çizilir; değer aynı günde değiştiyse (ya da günün ilk
// açılışında 0'dan) rakam sayarak, yay ve halkalar eski yerinden akarak yeni değere gelir. Azaltılmış harekette
// (telefon ayarı; uygulamanın "Hareketler" satırı da bunu izler) hiçbiri çalışmaz, son hâl doğrudan görünür.
const azHareket = () => typeof matchMedia === 'function' && !!matchMedia('(prefers-reduced-motion: reduce)')?.matches;
let onceki = { t: null }; // son çizimdeki değerler (aynı gün)
const yumusak = (x) => 1 - (1 - x) ** 3;
function sayarakYaz(el, bas, son, bicim, sure = 650) {
  if (!el || bas === son || typeof requestAnimationFrame !== 'function') return;
  const t0 = performance.now();
  const adim = (t) => {
    const x = Math.min(1, (t - t0) / sure);
    if (!el.isConnected) return;
    el.textContent = bicim(Math.round(bas + (son - bas) * yumusak(x)));
    if (x < 1) requestAnimationFrame(adim);
  };
  el.textContent = bicim(bas);
  requestAnimationFrame(adim);
}
function akit(el, kareler, sure = 650) {
  if (!el?.animate) return;
  try { el.animate(kareler, { duration: sure, easing: 'cubic-bezier(.2, .8, .2, 1)' }); } catch { /* eski WebView */ }
}
// Oturumun ya da günün ilk çiziminde 0'dan; sonra yalnız değişen değer eski yerinden akar.
function bugunAnimasyon(kok, simdi) {
  const o = onceki.t === simdi.t ? onceki : { kcal: 0, oran: 0, adim: 0, su: 0 };
  onceki = simdi;
  if (azHareket()) return;
  sayarakYaz(kok.querySelector('.kg-orta b'), o.kcal, simdi.kcal, sayi);
  if (o.oran !== simdi.oran) {
    akit(kok.querySelector('.yay-dolu'), [{ strokeDasharray: `${o.oran} 2` }, { strokeDasharray: `${simdi.oran} 2` }]);
    akit(kok.querySelector('.yay-top-g'), [{ transform: `rotate(${YAY.aci * o.oran}deg)` }, { transform: `rotate(${YAY.aci * simdi.oran}deg)` }]);
  }
  for (const [sec, ad] of [['.kutu-adim .kh-dolu', 'adim'], ['.kutu-su .kh-dolu', 'su']]) {
    const el = kok.querySelector(sec);
    if (!el || o[ad] === simdi[ad]) continue;
    const c = 2 * Math.PI * (+el.getAttribute('r') || 0);
    akit(el, [{ strokeDasharray: `${(c * o[ad]).toFixed(1)} ${c.toFixed(1)}` }, { strokeDasharray: `${(c * simdi[ad]).toFixed(1)} ${c.toFixed(1)}` }]);
  }
}

// 119/bugun: kilo kartında ilk hafta "Trend 7 tartıdan sonra belirginleşir (3/7)" açıklama satırı yerine sağda ilerleme:
// "3/7 tartı" (10 günden kısa ise "4/10 gün") ve o kadar nokta. Tam cümle ekran okuyucu etiketinde (charts.js kiloMetinleri).
export function kiloIlerleme(not) {
  const m = /\((\d+)\/(\d+)\)/.exec(not || '');
  if (!m) return '';
  const n = +m[1], top = +m[2];
  return `<div class="kilo-sag kilo-hazir" role="img" aria-label="${esc(not)}"><span class="kh-sayi">${n}/${top}<span class="birim">${top === 7 ? 'tartı' : 'gün'}</span></span><span class="kh-noktalar">${Array.from({ length: top }, (_, i) => `<i${i < n ? ' class="dolu"' : ''}></i>`).join('')}</span></div>`;
}

// Mezura ilerleme animasyonu için son çizilen kalori (aynı gün)
let sonKalori = { t: null, k: 0 };

export function render(kok) {
  saglikKontrolleri(ortak.gun); // Y2: hızlı kayıp ve aşırı kısıtlama (hız yavaşlatma çizimden önce)
  const s = store.get();
  const p = s.profil;
  const tarih = ortak.gun;
  const bugunMu = tarih === anahtar();
  const pl = plan(p);
  const t = gunToplam(tarih);
  const g = gunOku(tarih);
  const hedef = gunHedefi(tarih, pl); // Denetim 8 / A4: tek kaynak (calc.js)
  const esnek = esnekFark(tarih, pl); // 1202/ayar (Y8b): esnek hafta sonunun bugünkü farkı (kapalıyken 0)
  const hareketPayi = hedef - pl.hedef - esnek;
  const kalan = hedef - t.k;
  const suHedef = suHedefi(p, g);
  const bardak = p.bardak || 250;

  // ---- Kalori kartı
  // 1. hafta (öğrenme haftası; Denetim 8 / A4 tek kural): merkezde "X kcal yedin", sol altta yazılan öğün sayısı, sağ altta
  // soluk "Hedef 2. haftada (≈N)". "Kaldı" dili, aşım rengi ve uyarısı yok.
  // Sıra 0: hamilelik / emzirmede (kayıt modu) gösterge her gün bu sade hâlde; sağ altta "Harcaman ≈N kcal" (soluHedefYazisi)
  const ogrenme = sadeceKayit(tarih);
  const yalnizOgrenme = ogrenmeHaftasi(tarih) && !pl.kayit;
  const ogunSay = yazilanOgunSayisi(g);
  const ogunYazi = ogunSay ? `${ogunSay} öğün` : 'Henüz öğün yok';
  // 119/bugun: Bugün'de ipucu satırı yok (öğrenme haftası notu ve sayaç ipucu kalktı; gösterge zaten "Hedef 2. haftada"
  // diyor, açıklama göstergeye dokununca asistanda)
  const asim = !ogrenme && t.k > hedef * 1.05;
  const makrolar = [['Protein', 'protein', t.p, pl.protein, 'var(--protein)'], ['Karbonhidrat', 'karbonhidrat', t.c, pl.karb, 'var(--karb)'], ['Yağ', 'yag', t.f, pl.yag, 'var(--yag)']];
  // Kimlik "Mezura": kahraman rakam + mezura; kart değil, satır akışı. Halka yok.
  const buyuk = ogrenme ? t.k : Math.abs(kalan);
  const buyukAd = ogrenme ? 'kcal yedin' : kalan >= 0 ? 'kcal kaldı' : 'kcal fazla';
  // Öğün eklenince 100 kcal çentiğinde hafif titreşim (değerin akışı bugunAnimasyon'da)
  if (bugunMu && sonKalori.t === tarih && sonKalori.k < t.k) mezuraTitresim(sonKalori.k, t.k);
  sonKalori = { t: tarih, k: t.k };
  // C9: makro adı renkli nokta ve düz yazı. 119/bugun: (?) yok, açıklama başlığa dokununca asistanda; karbonhidrat ve
  // yağ da proteinle aynı dilde ince çubuklu
  const makroSatir = ([ad, konu, v, h, renk]) => `<div class="pk-makro">${makroEtiket(ad, null, renk)}<b>${sayi(v)}<small> / ${h} g</small></b><span class="pk-cizgi ${konu}" style="--o:${Math.round(Math.max(0, Math.min(1, h > 0 ? v / h : 0)) * 100)}%"></span></div>`;
  // R4 + Denetim 8 / C1: iki temada tek bileşen, 240° yay göstergesi (Gece ışıltılı, Gün beyaz kart). Alt köşeler
  // Öğünler'deki gibi birimsiz ("992 yedin", "1.960 hedefin"; birim merkezde, C20 ile aynı kalıp; K8 bütçesi)
  const olcek = gostergeHedefi(tarih, pl); // 1. haftada ≈N ile aynı (K3)
  const oran = olcek > 0 ? Math.max(0, Math.min(1, t.k / olcek)) : 0;
  // 119/bugun: göstergenin ortası asistana açılır (kcal (?) yerine): ilk hafta "Öğrenme haftası ne?", kayıt modunda
  // "Kalori nedir?", sonra "Kaç kalorim kaldı?", aşımda destekleyici "Bugün çok yedim"
  const gostergeSorusu = ogrenme ? (pl.kayit ? 'Kalori nedir?' : 'Öğrenme haftası ne?') : kalan >= 0 ? 'Kaç kalorim kaldı?' : 'Bugün çok yedim';
  const kaloriKart = `
    <section class="bolum-kalori" data-tur="kalori">
      <div class="kalori-gosterge">
        <span class="isilti" style="background:#FF5E62;left:-60px;top:-40px"></span>
        <div class="kg-yay">${yayGosterge(oran, { asim: !ogrenme && kalan < 0 })}
          <button type="button" data-mebran-sor="${esc(gostergeSorusu)}" aria-label="${esc(`${sayi(buyuk)} ${buyukAd}. Asistana sor: ${gostergeSorusu}`)}" class="kg-orta"><b>${sayi(buyuk)}</b><span>${buyukAd}</span></button></div>
        ${ogrenme ? `<div class="kg-ikili ogrenme"><div><b>${ogunYazi}</b></div><div class="kg-soluk">${soluHedefYazisi(pl, p)}</div></div>`
          : `<div class="kg-ikili"><div><b>${sayi(t.k)}</b><span>yedin</span></div><div><b>${sayi(hedef)}</b><span>${hareketPayi ? `hedefin, ${hareketPayi > 0 ? '+' : ''}${sayi(hareketPayi)} hareket payı` : 'hedefin'}</span></div></div>`}
        ${(() => { const n = aksamAyrilan(tarih, pl); return n ? `<button class="kg-disarida" data-hikaye="disarida-aksam">${ikon('ogun', 'k')}<span>Akşama ${sayi(n)} kcal ayrıldı</span></button>` : ''; })()}
        ${toparlanmaSatiri(tarih)}
        ${esnek && !ogrenme ? `<p class="kg-disarida" data-esnek-satir>${ikon('takvim', 'k')}<span>Esnek hafta sonu: bugün ${sayi(Math.abs(esnek))} kcal ${esnek < 0 ? 'az' : 'fazla'}</span></p>` : ''}
        ${asim ? `<button type="button" class="kg-disarida kotu-gun" data-mebran-sor="Bugün çok yedim">${ikon('yaprak', 'k')}<span>${esc(kotuGun(t.k - hedef, p).baslik)}</span></button>` : ''}
        ${t.s > pl.sodyum ? `<button type="button" class="kg-disarida tuz-not" data-hikaye="neden-sicrama" aria-label="Sodyum bugün ${sayi(t.s)} / ${sayi(pl.sodyum)} mg; yarın tartı biraz su tutabilir. Neden?">${ikon('bilgi', 'k')}<span>Tuz yüksek, yarın tartı oynayabilir</span></button>` : ''}
      </div>
    </section>
    `;
  const proteinKart = `
    <section class="kart protein-kart">
      <div class="pk-bas"><h2><button type="button" class="kart-bas-dugme" data-mebran-sor="Protein nereden alırım?" aria-label="Protein. Asistana sor: Protein nereden alırım?">${simgeKutusu('protein', 32)}Protein</button></h2><span class="mini"><b>${sayi(t.p)}</b> / ${pl.protein} g</span></div>
      ${mezura({ deger: t.p, hedef: pl.protein, yazi: false, birim: 'g protein', konu: 'protein' })}
      ${pl.proteinArtacak ? `<p class="ikincil kucuk pk-kademe">Hedef ${pl.proteinArtacak}. haftadan sonra artacak</p>` : ''}
      <div class="pk-alt">${makroSatir(makrolar[1])}${makroSatir(makrolar[2])}</div>
    </section>`;

  // ---- Türkiye sayaçları: çay + şeker, ekmek dilimi, sebze-meyve porsiyonu
  const sy = sayacDegeri(g);
  const ekmekTur = SAYAC.ekmekTurleri.find((x) => x.id === p.ekmekTur) || SAYAC.ekmekTurleri[0];
  const sm = sebzeMeyve(tarih);
  const kutular = Array.from({ length: SAYAC.sebzeHedef }, (_, i) => {
    const dolu = sm.toplam >= i + 1 ? 'dolu' : sm.toplam >= i + 0.5 ? 'yarim' : '';
    const elle = i >= Math.floor(sm.otomatik) && i < Math.floor(sm.toplam) ? 'elle' : '';
    return `<button class="sm-kutu ${dolu} ${elle}" data-sebze="${i}" aria-label="${i + 1}. porsiyon"></button>`;
  }).join('');
  const adim = (ad, n, etiket, birim) => `<div class="sayac-dugme"><button class="ikon-dugme" data-sayac="${ad}:-1" aria-label="${etiket} eksilt">${ikon('eksi', 'k')}</button><b>${n}<span class="birim">${birim}</span></b><button class="ikon-dugme" data-sayac="${ad}:1" aria-label="${etiket} ekle">${ikon('arti', 'k')}</button></div>`;
  const sayacKart = `
    <section class="kart genis sayac-kart" data-tur="sayac">
      <div class="sayac-izgara">
        <div class="sayac-hucre"><span class="sayac-ad">${ikon('kupa')}Çay</span>${adim('cay', sy.cay, 'Bir çay', 'bardak')}</div>
        <div class="sayac-hucre"><span class="sayac-ad ${sy.seker ? 'uyari' : ''}">${ikon('kup')}Şeker</span>${adim('seker', sy.seker, 'Bir küp şeker', 'küp')}</div>
        <div class="sayac-hucre"><span class="sayac-ad">${ikon('ekmek')}Ekmek <button class="cip ekmek-tur" data-ekmek-tur aria-label="Ekmek türünü değiştir">${ekmekTur.ad}</button></span>${adim('ekmek', sy.ekmek, 'Bir dilim ekmek', 'dilim')}</div>
        <div class="sayac-hucre"><span class="sayac-ad">${ikon('yaprak')}Sebze ve meyve <small aria-label="${ondalik(sm.toplam)} / ${SAYAC.sebzeHedef} porsiyon">${ondalik(sm.toplam)}/${SAYAC.sebzeHedef}</small></span><div class="sm-kutular">${kutular}</div></div>
      </div>
    </section>`;

  // ---- Su
  const bardakSay = Math.ceil(suHedef / bardak);
  const bardaklar = Array.from({ length: Math.min(bardakSay, 20) }, (_, i) => {
    const dolu = Math.max(0, Math.min(1, (t.su - i * bardak) / bardak));
    return `<button class="bardak" style="--d:${dolu * 100}%" data-bardak="${i}" aria-label="${i + 1}. bardak"></button>`;
  }).join('');
  // 119/bugun: Adım kutusuyla aynı iskelet (başlık ve yüzde halkası, değer, şerit, alt satır). "Ayarla" yazısı yerine
  // alt satırda ayar simgesi (erişilebilir adı aynı)
  const suKart = `
    <section class="kutu kutu-su su-kart" style="--dol:${suHedef > 0 ? Math.round(Math.min(1, t.su / suHedef) * 100) : 0}%">
      <div class="kutu-bas">${kutuSimgesi('su')}<span>Su</span>${halkaSvg(suHedef > 0 ? t.su / suHedef : 0, { r: 20, k: 4, yazi: `%${suHedef > 0 ? Math.round((t.su / suHedef) * 100) : 0}` })}</div>
      <div class="kutu-deger">${ondalik(t.su / 1000)}<span class="birim">/ ${ondalik(suHedef / 1000)} L</span></div>
      <div class="bardaklar">${bardaklar}</div>
      <div class="kutu-alt"><button class="kutu-ayar" data-su-ayar aria-label="Su ayarları: bardak boyu ve günlük hedef">${ikon('kalem', 'k')}</button>
        <span class="su-dugmeler"><button class="kutu-eylem" data-su="-${bardak}" aria-label="Bir bardak geri al">${ikon('eksi', 'k')}</button><button class="kutu-eylem" data-su="${bardak}" aria-label="Bir bardak su ekle">${ikon('arti', 'k')}</button></span></div>
    </section>`;

  // ---- Öğünler
  const ogunKart = `
    <section class="bolum ogun-bolum">
      <div class="bolum-ust"><h2>Öğünler</h2><a class="ikon-dugme bas-git" href="#/ogunler" aria-label="Bütün öğünler">${ikon('sag', 'k')}</a></div>
      <div class="grup">${OGUNLER.map((o) => {
        const liste = g?.ogun?.[o.id] || [];
        const top = ogunToplam(liste);
        const tekrar = !liste.length && bugunMu ? sonOgunler(tarih, o.id, 3)[0] : null;
        return `<div class="liste-ogesi">
          ${tekrar ? `<span class="esnek ogun-bag"><b>${o.ad}</b><button class="tekrar-dugme" data-tekrar="${tekrar.tarih}" data-ogun="${o.id}" aria-label="${o.ad}: ${tekrar.gunOnce === 1 ? 'dünkü' : `${tekrar.gunOnce} gün önceki`} öğünü ekle, ${sayi(tekrar.k)} kcal">${ikon('kopya', 'k')}<span>${tekrar.gunOnce === 1 ? 'Dünkü' : `${tekrar.gunOnce} gün önceki`}: ${esc(kisaOzet(tekrar.kalemler))}</span></button></span>`
          : `<a class="esnek ogun-bag" href="#/ogunler"><b>${o.ad}</b>${liste.length ? '' : '<span>Yazılmadı</span>'}</a>`}
          ${liste.length ? `<span class="sag-deger">${sayi(top.k)}<span class="birim">kcal</span></span>` : ''}
          <button class="satir-eylem" data-yemek-ekle data-ogun="${o.id}" aria-label="${o.ad} ekle">${ikon('arti')}</button></div>`;
      }).join('')}</div>
    </section>`;

  // ---- Kilo (İnceleme 3, madde 3; ortak kural calc.js kiloOzeti): büyük sayı son tartı. İlk hafta (7'den az tartı ya da
  // 10 günden kısa): tartı noktaları yan yana, çizgi ve bant yok, "ilk tartıdan" farkı. Sonra: soluk noktalar + trend çizgisi,
  // y ekseni yalnız veriden (koridor kırpılır), sağ üstte haftalık değişim çipi. "İlk 2 haftada…" notu (?) trend içinde.
  const tr = trend();
  const son = tr[tr.length - 1];
  const kOz = kiloOzeti(s);
  const km = kiloMetinleri(kOz);
  const bugunTarti = s.tarti.find((x) => x.t === tarih);
  // Tartı paniği koruması (Sıra 9 / P1-3): sıçrama = max(son − önceki tartı, son − önceki trend) > 0,8 kg. Eskiden yalnız
  // trende bakıyordu; trend yavaş izlediği için dünkü tartı trendin altındayken +1 kg'lık sıçrama notu çıkmıyordu.
  // Son tartı bugün ya da dün olmalı (eski sıçrama günlerce durmasın). Kayıt modunda (hamilelik / emzirme) not yok: ani
  // artışı "su ve tuz" diye geçiştirmek uygun değil; kilo değişimini doktor izler.
  const sicrama = !pl.kayit && tr.length >= 2 && gunFarki(son.t, tarih) <= 1 ? Math.max(son.kg - tr[tr.length - 2].kg, son.kg - tr[tr.length - 2].trend) : 0;
  const panik = sicrama > 0.8 ? sicrama : 0;
  const kiloMini = () => {
    const l = kOz.noktalar, kor = kOz.koridor && new Map(kOz.koridor.map((k) => [k.t, [k.alt, k.ust]]));
    return miniBolge(l.map((x) => x.trend), { soluk: l.map((x) => x.kg), tarihler: l.map((x) => x.t), koridor: kor ? l.map((x) => kor.get(x.t)) : null, yAralik: kOz.yAralik, renk: 'var(--g-aralik)', bantRenk: 'var(--g-bant)', genislik: 190, yukseklik: 78, etiket: `Son 30 gün: ${km.etiket}` });
  };
  const kiloKart = `
    <section class="kart kilo-kart${kOz?.ilkHafta ? ' ilk-hafta' : ''}" data-tur="kilo-kutu">
      <div class="pk-bas"><h2><button type="button" class="kart-bas-dugme" data-mebran-sor="Kilom nasıl gidiyor?" aria-label="Kilo. Asistana sor: Kilom nasıl gidiyor?">${simgeKutusu('kilo', 32)}Kilo</button></h2><a class="ikon-dugme bas-git" href="#/ilerleme" aria-label="Kilo grafiği">${ikon('sag', 'k')}</a></div>
      ${kOz ? `
        <div class="kilo-ana">
          <div><div class="kutu-deger">${km.deger}<span class="birim">kg</span></div>
            <div class="kutu-not" data-kilo-alt>${km.alt}</div></div>
          ${kOz.ilkHafta ? kiloIlerleme(km.not) : `<div class="kilo-sag">${kiloCipi(km)}${kiloMini()}</div>`}
        </div>
        ${kOz.ilkHafta ? '<div class="kilo-noktalar" data-kilo-noktalar></div>' : ''}
        ${panik ? kocKarti({ seviye: 'bilgi', simge: 'kilo', ust: 'Tartı', baslik: `Tartı ${ondalik(panik)} kg sıçradı`, kompakt: true, sinif: 'ic-kart',
          metin: 'Bu büyük ihtimalle su ve tuz; bir günde bu kadar yağ alınmaz. Trend çizgine bak, tek güne değil.' }) : ''}` : '<p class="ikincil">İlk tartını gir.</p>'}
      <button class="kutu-eylem kilo-tarti" data-tarti${bugunTarti ? ` aria-label="Bugünkü tartı ${ondalikSabit(bugunTarti.kg)} kg, düzenle"` : ''}>${ikon('terazi', 'k')} ${bugunTarti ? 'Düzenle' : 'Tartı'}</button>
    </section>`;

  const sd = seriDurumu();
  const seriGun = sd.gun;
  // Seri bozulunca suçlamayan dönüş kartı (bir kez; kapatınca o boşluk için bir daha çıkmaz)
  // Sıra 9 / P1-8: 3 günden uzun yoklukta program sürerken "Kaldığın günden devam et" seçeneği (program.js donusTeklifi)
  const teklif = bugunMu && sd.donus ? donusTeklifi(sd.donus, tarih) : null;
  const donusKart = bugunMu && sd.donus && p.donusGoruldu !== sd.donus.sonKayit ? `
    <section class="kart donus-kart">
      <div class="kart-bas">${simgeKutusu('yaprak', 32)}<h2>Tekrar hoş geldin</h2><button class="ikon-dugme sag" data-donus-kapat="${sd.donus.sonKayit}" aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
      <p>Önceki ${sd.donus.oncekiSeri} günlük emeğin duruyor. Bugün tek bir şey yaz, seri yeniden başlar.</p>
      ${teklif ? `<p class="ikincil kucuk donus-teklif">Program sen yokken ${teklif.simdi}. güne geldi.</p>
      <button class="dugme ikincil-d tam donus-devam" data-donus-devam="${teklif.kaydir}">${teklif.devam}. günden devam et</button>` : ''}
    </section>` : '';
  // Y1: APK'da otomatik dosya yedeği tazeyse hatırlatma yok; web'de 14 günde bir
  const yedekGun = bugunMu ? yedekGecikmesi() : 0;
  const apk = !!window.Capacitor?.isNativePlatform?.();
  const otoTaze = !!s.sonOtoYedek && gunFarki(s.sonOtoYedek, anahtar()) < 8;
  // Sıra 10 (30 günlük yolculuk denetimi, P2): kart kapatılabilir (×); kapatılınca YEDEK_ERTELE gün çıkmaz. Paylaşım
  // penceresi kapatılınca (yedek alınmadı) kart kalıyor ve kapatılamıyordu.
  const ertelendi = !!s.yedekErtele && gunFarki(s.yedekErtele, anahtar()) < YEDEK_ERTELE;
  const yedekSec = !otoTaze && !ertelendi && yedekGun >= (apk ? 7 : 14) ? {
    seviye: 'dikkat', simge: 'yedekOnay', ust: 'Yedek', baslik: store.get().sonYedek ? `${yedekGun} gündür yedek almadın` : 'Verilerini yedekle',
    metin: "Tüm kayıtların yalnızca bu telefonda. Telefon değişirse ya da veriler temizlenirse kaybolur; bir dokunuşla Drive'a ya da WhatsApp'tan kendine gönder.",
    eylemler: [{ ad: 'Şimdi yedekle', birincil: true, attr: 'data-yedek' }], kapatilabilir: 'data-yedek-kapat', sinif: 'genis' } : null;

  // Unutulan gün: dün hiç kayıt yoksa sabah sor.
  const dun = gunEkle(tarih, -1);
  const dunVeri = gunOku(dun);
  // Sıra 9 / P1-8: uzun yokluktan dönüşte (seri 2+ boş günle bittiyse) "dünü hatırlıyor musun" sorulmaz; dönüş kartı konuşur
  const unutulan = bugunMu && !sd.donus && p.baslangicTarih && p.baslangicTarih <= dun && !gunToplam(dun).kayit && !dunVeri?.bosBirak;
  const unutulanKart = unutulan ? `
    <section class="kart genis unutulan-kart">
      <div class="kart-bas">${simgeKutusu('takvimOnay', 32)}<h2>Dünü hatırlıyor musun?</h2></div>
      <p class="ikincil">Tahmin bile boş günden iyidir.</p>
      <div class="mk-izgara" style="margin-top:var(--b-3)">
        ${sablonlar().length ? `<button type="button" class="mk-kutu rk" style="${renkStili('yildiz')}" data-dun="sablon">${simgeGlif('yildiz', 34)}<b>Şablonlardan doldur</b><span>${sablonlar().length} şablonun var</span></button>` : ''}
        <button type="button" class="mk-kutu rk" style="${renkStili('ogun')}" data-dun="yaz">${simgeGlif('ogun', 34)}<b>Hatırlıyorum, yazayım</b><span>Dünün öğünlerine git</span></button>
      </div>
      <p class="bolum-baslik" style="margin-top:var(--b-4)">Tahmini gir</p>
      <div class="ikili">
        ${(() => { const h = hafifOrani(pl, p); return h < 1 ? `<button class="dugme ikincil-d" data-dun="${h}">Hafif<small>${sayi(tahminiKcal(pl, h))}</small></button>` : ''; })()}
        <button class="dugme ikincil-d" data-dun="1">Normal<small>${sayi(tahminiKcal(pl, 1))}</small></button>
        <button class="dugme ikincil-d" data-dun="1.3">Ağır<small>${sayi(tahminiKcal(pl, 1.3))}</small></button>
      </div>
      <button class="metin-dugme soluk-d" style="margin-top:var(--b-2)" data-dun="bos">Boş bırak</button>
    </section>` : '';

  // Haftalık kontrol kartı (Prompt M): yeni kontrol görülmediyse; "Neden?" 4 kartlık hikâye açar
  const ko = pl.kontrol;
  // Ö-01: "eski → yeni" geçişi ve "Kabul et / Şimdilik kalsın" (kural calc.js kontrolSecenegi). Güvenlik nedeniyle yükselen
  // hedefte seçim yok, neden yazılır. Kart kapatılırsa ya da hiç dokunulmazsa yeni hedef geçerlidir (eski davranış).
  const kSec = ko && bugunMu && !ko.goruldu ? kontrolSecimi(pl, tarih) : null;
  // Kayıt azsa (Y3 yeterlilik kapısı) "Bu hafta hedefin aynı kaldı" + son 7 günün noktaları (UYARI_KARTLARI)
  const kontrolSec = ko && bugunMu && !ko.goruldu ? {
    seviye: 'bilgi', simge: 'takvimOnay', ust: 'Haftalık kontrol', veri: 'data-kontrol-kart', sinif: 'kontrol-kart', kapatilabilir: 'data-kontrol-kapat',
    baslik: kSec ? `Yeni hedefin ${sayi(kSec.yeni)} kcal` : ko.yetersiz ? 'Bu hafta hedefin aynı kaldı' : ko.onceki == null ? 'Harcaman artık ölçülüyor' : 'Hedefin aynı kaldı',
    // Sıra 9 / P1-9: orta güvende hedef ölçülen harcamayla formülün ortasından; bu karışık sayı İlerleme'deki "Gerçek harcaman"
    // ile karışmasın diye "hesapta kullanılan harcama" diye adlandırılır (İlerleme'de aynı adla yazılır)
    metin: ko.onceki == null ? `${harcamaAdi(ko, 'Harcaman')} ~<b>${sayi(ko.tdee)} kcal</b>, hedefin <b>${sayi(ko.hedef)} kcal</b>.`
      : kSec ? (kSec.neden ? KONTROL_NEDEN[kSec.neden] : `${harcamaAdi(ko, 'Bu hafta harcaman')} ~<b>${sayi(ko.tdee)} kcal</b>.`)
      : ko.yetersiz ? `Son 7 günde <b>${ko.yetersiz.gun} gün</b> tam kayıt ve <b>${ko.yetersiz.tarti} tartı</b> var. Hesabı güncellemek için en az ${YETERLILIK.gun} gün ve ${YETERLILIK.tarti} tartı gerekiyor.`
      : `${harcamaAdi(ko, 'Bu hafta harcaman')} ~<b>${sayi(ko.tdee)} kcal</b>. Hedefin <b>${sayi(ko.hedef)} kcal</b> (değişmedi).`,
    gorsel: kSec ? hedefGecisi(kSec) : ko.yetersiz ? gunNoktalari(Array.from({ length: 7 }, (_, i) => { const t = gunEkle(tarih, i - 7); return { ad: gunKisa(t), dolu: tamamlanmis(t) }; })) : '',
    eylemler: kSec?.secilir ? [{ ad: 'Şimdilik kalsın', attr: 'data-kontrol-karar="kalsin"' }, { ad: 'Kabul et', birincil: true, attr: 'data-kontrol-karar="kabul"' }]
      : [{ ad: ko.yetersiz && !kSec ? 'Nasıl hesaplanıyor?' : 'Haftanı gör', attr: 'data-hikaye="kontrol"' }],
  } : null;
  // Telefonda tek sütun (sıra --sira ile; aynı sırada DOM sırası). Sıra 4 / P0-3: "Bugünün görevi" göstergenin hemen
  // altında, Adım/Su'nun üstünde (ilk bakışta bugün ne yapılacağı görünür; 30 günlük yolculuk denetimi, KOORDINASYON §8.1)
  // Sıra 16 / K8 (tarti-30 Bugün ≤ 120 kelime): "bir kez" koç kartlarından bugün yalnız biri (koc.js kocSirasiSec);
  // diğerleri sonraki günlere kalır. Görünen kart kısa hâlde (simge, üst etiket, başlık ›; hafta başlangıç kartının
  // Sıra 6b kalıbı): dokununca aynı yerde tam kart açılır (kocSira.acik, o gün açık kalır), × kısa hâlde de kapatır.
  // Sağlık ve ilaç uyarıları (kural.guvenlik) sıraya girmez ve hep tam görünür.
  const kural = kuralSec(tarih);
  const kocSec = { kontrol: kontrolSec, programBitis: programBitisSecenek(tarih), erken: kural?.tur === 'erken' ? kural.secenek : null,
    haftaBaslangic: haftaBaslangicKarti(tarih), yedek: yedekSec, uyku: kural?.tur === 'uyku' ? kural.secenek : null };
  const sec = bugunMu ? kocSirasiSec(Object.keys(kocSec).filter((x) => kocSec[x]), s.kocSira, tarih) : null;
  if (sec && sec.kayit !== s.kocSira) store.sessiz((d) => { d.kocSira = sec.kayit; });
  const koc = Object.fromEntries(Object.entries(kocSec).map(([id, o]) => {
    if (!o || (sec && id !== sec.id)) return [id, ''];
    if (typeof o === 'string') return [id, o]; // hafta başlangıcı: zaten kısa, dokununca "Haftanın planı"
    return [id, kocKarti(sec && !sec.kayit?.acik ? kisaKocKarti(o, id) : o)];
  }));
  const k = (sira, html) => (html && html.trim() ? `<div class="bk" style="--sira:${sira}">${html}</div>` : '');
  kok.innerHTML = `
    <div class="bugun-izgara">
      <div class="bugun-ust">${k(2, donusKart)}${k(2, unutulanKart)}${k(3, modKarti(tarih))}${k(8, koc.yedek)}</div>
      <div class="bugun-sol">${k(1, kaloriKart)}${k(1, gorevSatiri(tarih))}
        ${k(1, planBugunKarti(tarih))}
        ${k(1, planSatiri(tarih))}${k(1, doktorKartiYeri(p, tarih))}${k(1, koc.haftaBaslangic)}${k(1, koc.programBitis)}<div class="bk kutu-ikili" style="--sira:1">${adimKutusu(tarih)}${suKart}</div>${bugunMu ? '<div class="bk sp-kisa-yer" style="--sira:1" data-saglik-kisa></div>' : ''}${bugunMu ? k(1, mebranSeridi(mebranOnerisi({ saat: new Date().getHours(), ogunSay, kalan, ogrenme, suEksikBardak: Math.max(0, Math.ceil((suHedef - t.su) / bardak)) }))) : ''}${k(1, proteinKart)}${k(1, kiloKart)}</div>
      <div class="bugun-sag">${k(4, ogunKart)}${k(4, koc.kontrol)}${k(4, kural?.guvenlik ? kural.html : '')}${k(4, koc.erken)}${k(4, koc.uyku)}${k(5, egerKarti(tarih))}${k(9, sayacKart)}</div>
      ${bugunMu ? '<nav class="bk kesif" style="--sira:7" data-kesif-yer aria-label="Keşfet"></nav>' : ''}
    </div>`;
  if (bugunMu) import('../saglikPano.js').then((m) => { const y = kok.querySelector('[data-saglik-kisa]'); if (y) m.kisaDoldur(y); }).catch(() => {});
  if (bugunMu) import('../kesif.js').then((m) => m.doldur(kok.querySelector('[data-kesif-yer]'))).catch(() => {});
  gorevKuculBaslat(kok);
  doktorKartiDoldur(kok, p);
  bugunAnimasyon(kok, { t: tarih, kcal: buyuk, oran: +oran.toFixed(4), adim: Math.min(1, (g?.adim || 0) / (adimHedefi(tarih).hedef || 1)), su: suHedef > 0 ? Math.min(1, t.su / suHedef) : 0 });
  if (!asistanAdi) asistanHazir.then(() => kok.querySelectorAll?.('.mbr-serit').forEach((x) => {
    x.querySelector('[data-asistan-ad]').textContent = asistanAdi;
    x.querySelector('.mbr-serit-kure').setAttribute('aria-label', `${asistanAdi}: sohbeti aç`);
  }));
  // Hafta başlangıç kartı bütünüyle düğme (role="button"): klavyede Enter ve boşluk da açar; içteki X kendi işini yapar
  kok.querySelector('[data-koc-ac]')?.addEventListener('keydown', (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.currentTarget.click(); } });
  kok.querySelector('[data-hafta-baslangic]')?.addEventListener('keydown', (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.currentTarget.click(); } });
  // Kilo kartı, ilk hafta: tartı noktaları kartın genişliğinde
  if (kOz?.ilkHafta) grafikYerlestir(kok.querySelector('[data-kilo-noktalar]'), (w) => tartiNoktalari(kOz.noktalar, { yAralik: kOz.yAralik, genislik: w, yukseklik: 44, etiket: km.etiket, renk: 'var(--mezura-kenar)' }));

  const eylemler = {
    tarti: () => tartiAc(tarih, bugunTarti?.kg ?? null),
    yemek: () => yemekEkleAc({ tarih }),
    olcu: () => import('./vucut.js').then((m) => m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER })),
    su: () => suEkle(tarih, bardak),
    adim: () => adimAc(tarih),
    hareket: () => hareketAc(tarih),
    // Sıra 9 / P1-11: "Günü tamamla" gün özetini ve yarın için tek öneriyi açar (düğme alt sayfada)
    tamamla: () => import('../program.js').then((m) => m.gunuTamamlaAc(tarih)),
    oneri: () => ortak.git('ogunler?oneri=' + (new Date().getHours() < 15 ? 'ogle' : 'aksam')),
    tahlil: () => import('../saglikEkran.js').then((m) => m.saglikAc('tahlil')),
    tansiyon: () => import('../saglikEkran.js').then((m) => m.saglikAc('tansiyon')),
    antrenman: () => import('../antrenmanEkran.js').then((m) => m.antrenmanAc(tarih)),
    haftalikMenu: () => import('../haftalikEkran.js').then((m) => m.haftalikMenuAc()),
    sayac: () => document.querySelector('[data-tur="sayac"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
  };
  kutlamaKontrol(tarih);
  if (bugunMu) { karsilamaKontrol(); rozetKutla(); }

  kok.onclick = (e) => {
    // Sıra 16 / K8: kısa koç kartına dokununca tam hâli aynı yerde açılır (× kendi işini yapar)
    if (e.target.closest('[data-koc-ac]') && !e.target.closest('button, a')) { store.guncelle((d) => { if (d.kocSira) d.kocSira.acik = true; }); return; }
    // Haftalık kontrol kartı: kapat ya da Neden? → bu kontrol görüldü
    // Ö-01: seçim. "Şimdilik kalsın" bu haftanın hedefini eski değerde tutar; bir sonraki kontrolde yeniden sorulur
    const kk = e.target.closest('[data-kontrol-karar]');
    if (kk) {
      const kalsin = kk.dataset.kontrolKarar === 'kalsin', h = kontrolKarari(kk.dataset.kontrolKarar);
      if (h != null) bildir(kalsin ? `Bu hafta hedefin ${sayi(h)} kcal kaldı` : `Yeni hedefin ${sayi(h)} kcal`, { geriAl: () => kontrolKarari(null) });
      return;
    }
    // Seçim beklerken hikâyeyi açmak kartı kapatmaz (seçim kaybolmasın)
    if (e.target.closest('[data-kontrol-kapat], .kontrol-kart [data-hikaye]') && !(kSec?.secilir && e.target.closest('[data-hikaye]'))) { store.guncelle((d) => { const k = d.kontroller?.at(-1); if (k) k.goruldu = true; }); if (e.target.closest('[data-kontrol-kapat]')) return; }
    if (e.target.closest('[data-adim-hc]')) { store.guncelle((d) => { hcAdimKullan(d, tarih); }); return; }
    if (e.target.closest('[data-adim-gir]')) { import('../sayfalar.js').then((m) => m.adimAc(tarih)); return; }
    if (e.target.closest('[data-adim-detay]') && !e.target.closest('button')) { import('../adimEkran.js').then((m) => m.adimDetayAc(tarih)); return; }
    if (e.target.closest('[data-saglik-git]')) { location.hash = '#/vucut?bolum=saglik'; return; }
    const ks = e.target.closest('[data-kesif]');
    if (ks) { import('../kesif.js').then((m) => m.ac(ks.dataset.kesif)); return; }
    if (kocTiklama(e, tarih) || modTiklama(e)) return;
    if (e.target.closest('[data-magaza]')) { import('../bedenEkran.js').then((m) => m.magazaAc()); return; }
    const pe = e.target.closest('[data-plan]');
    if (pe) { planTikla(pe.dataset.plan, tarih, eylemler); return; }
    if (gorevTiklama(e, tarih, eylemler)) return;
    const sc = e.target.closest('[data-sayac]');
    if (sc) { const [ad, d] = sc.dataset.sayac.split(':'); sayacDegistir(tarih, ad, +d, p); return; }
    if (e.target.closest('[data-ekmek-tur]')) {
      const i = SAYAC.ekmekTurleri.findIndex((x) => x.id === ekmekTur.id);
      store.guncelle((s) => { s.profil.ekmekTur = SAYAC.ekmekTurleri[(i + 1) % SAYAC.ekmekTurleri.length].id; });
      return;
    }
    const sk = e.target.closest('[data-sebze]');
    if (sk) {
      const i = +sk.dataset.sebze;
      store.guncelle(() => {
        const gg = gunAl(tarih);
        gg.sayac ??= {};
        // Dolu kutuya dokunmak (elle eklenenlerden) bir azaltır, boşa dokunmak bir ekler.
        if (i < Math.floor(sm.toplam) && (gg.sayac.sebze || 0) > 0) gg.sayac.sebze -= 1;
        else if (i >= Math.floor(sm.toplam)) gg.sayac.sebze = (gg.sayac.sebze || 0) + 1;
      });
      return;
    }
    const du = e.target.closest('[data-dun]');
    if (du) { dunuDoldur(du.dataset.dun, dun, pl); return; }
    const su = e.target.closest('[data-su]');
    if (su) { suEkle(tarih, +su.dataset.su); return; }
    const br = e.target.closest('[data-bardak]');
    if (br) {
      // Bardağa dokununca o bardağa kadar doldur / boşalt.
      const i = +br.dataset.bardak;
      const hedefMl = (i + 1) * bardak;
      const fark = (t.su >= hedefMl ? i * bardak : hedefMl) - t.su;
      suEkle(tarih, fark);
      // Kolaylık turu: bardaklar dar (16 px); yanlış bardağa dokunmak birkaç bardağı birden değiştirir → geri alınabilsin
      if (Math.abs(fark) > bardak) bildir(`Su ${ondalik((t.su + fark) / 1000)} L oldu`, { geriAl: () => suEkle(tarih, -fark) });
      return;
    }
    if (e.target.closest('[data-su-ayar]')) { suAyarAc(); return; }
    if (e.target.closest('.kutu-su .kutu-deger')) { suAc(tarih); return; } // sayıya dokununca içtiğini yazar (js/elleGiris.js)
    if (e.target.closest('[data-yedek-kapat]')) { store.guncelle((d) => { d.yedekErtele = anahtar(); }); return; }
    if (e.target.closest('[data-yedek]')) { yedekAl(); return; }
    if (e.target.closest('[data-tarti]')) { tartiAc(tarih, bugunTarti?.kg ?? null); return; }
    if (e.target.closest('[data-doktor-kapat]')) { store.guncelle((x) => { x.profil.doktorKartKapandi = anahtar(); }); return; }
    // Sıra 9 / P1-1: hafta başlangıç kartı (bir kez): kapat ya da "Haftanın planı" (görüldü sayılır)
    const hk = e.target.closest('[data-hafta-kapat], [data-hafta-plan]');
    if (hk) { const no = hk.dataset.haftaKapat || hk.dataset.haftaPlan; if (hk.dataset.haftaPlan) haftaPlaniAc(tarih, eylemler); haftaGoruldu(no); return; }
    // Sıra 9 / P1-2: program bitiş kartı bir kez (kapat ya da Tamam)
    if (e.target.closest('[data-program-bitti-kapat]')) { store.guncelle((x) => { x.program.bitisGoruldu = anahtar(); }); return; }
    const dd = e.target.closest('[data-donus-devam]');
    if (dd) { programiKaydir(+dd.dataset.donusDevam); store.guncelle((x) => { x.profil.donusGoruldu = sd.donus?.sonKayit || null; }); bildir('Program kaldığın günden sürüyor'); return; }
    const dk = e.target.closest('[data-donus-kapat]');
    if (dk) { store.guncelle((x) => { x.profil.donusGoruldu = dk.dataset.donusKapat; }); return; }
    const tk = e.target.closest('[data-tekrar]');
    if (tk) {
      const kalemler = gunOku(tk.dataset.tekrar)?.ogun?.[tk.dataset.ogun] || [];
      kalemleriEkle(kalemler, tarih, tk.dataset.ogun);
      bildir(`${kalemler.length} kalem eklendi`, { geriAl: () => store.guncelle((s) => { const l = s.gunler[tarih]?.ogun?.[tk.dataset.ogun]; if (l) l.splice(l.length - kalemler.length, kalemler.length); }) });
      return;
    }
    const ye = e.target.closest('[data-yemek-ekle]');
    if (ye) { yemekEkleAc({ tarih, ...(ye.dataset.ogun ? { ogun: ye.dataset.ogun } : {}) }); return; }
  };

  // Kısayoldan gelindiyse (ana ekran simgesine uzun bas → Su ekle)
  // Sessiz değil (Z1b çapraz inceleme: kısayolu başka uygulama da tetikleyebilir): bildirim ve "Geri al"
  if (ortak.parametre('su')) { suEkle(tarih, bardak); bildir(`${bardak} ml su eklendi`, { geriAl: () => suEkle(tarih, -bardak) }); }
  // Bildirimden gelindiyse ilgili pencereyi aç.
  if (ortak.parametre('tarti')) setTimeout(() => tartiAc(tarih, bugunTarti?.kg ?? null), 80);
  if (ortak.parametre('ozet')) setTimeout(() => haftaOzetiAc(tarih), 80);
}

// "Tahmini gir" (dün kayıt yoksa): planın hedefinin oranı, 10'a yuvarlı; düğmede yazan sayı ile kaydedilen aynı.
// Sıra 10 (30 günlük yolculuk denetimi, P2): "Hafif" kalori tabanının (calc.js plan: K 1.200 / E 1.500) altına inmez;
// hedef zaten tabandaysa "Hafif" düğmesi yok (Normal ile aynı olurdu).
export const tahminiKcal = (pl, oran) => Math.round((pl.hedef * oran) / 10) * 10;
export function hafifOrani(pl, p) {
  const taban = p?.cinsiyet === 'k' ? 1200 : 1500;
  const o = Math.max(0.8, taban / Math.max(1, pl.hedef));
  return o >= 0.995 ? 1 : Math.round(o * 1000) / 1000;
}
function dunuDoldur(secim, dun, pl) {
  if (secim === 'yaz') { ortak.gun = dun; ortak.git('ogunler'); return; }
  if (secim === 'bos') { store.guncelle(() => { gunAl(dun).bosBirak = true; }); return; }
  if (secim === 'sablon') {
    import('./ogunler.js').then(({ cipFotolari }) => {
      const { sayfa } = sayfaAc({
        baslik: 'Dünü şablonlardan doldur', sinif: 'as as-yemek',
        icerik: `<div class="yigin">${sablonlar().map((t) => `<button type="button" class="mk-sablon rk" style="${renkStili('yildiz')}" data-t="${t.id}">${cipFotolari(t.kalemler)}<b>${esc(t.ad)}</b><span>${esc(ozetle(t.kalemler))}</span><i class="mk-arti" aria-hidden="true">${ikon('arti', 'k')}</i></button>`).join('')}</div>
          <button class="dugme tam" data-kapat>Bitti</button>`,
      });
      sayfa.addEventListener('click', (e) => {
        const b = e.target.closest('[data-t]');
        if (!b) return;
        const t = sablonlar().find((x) => x.id === b.dataset.t);
        kalemleriEkle(t.kalemler, dun, t.ogun);
        b.disabled = true; b.style.opacity = '.5';
      });
    });
    return;
  }
  const oran = +secim;
  const k = tahminiKcal(pl, oran);
  // Makrolar planın oranlarıyla bölünür.
  const p = Math.round((pl.protein * oran));
  const f = Math.round((pl.yag * oran));
  const c = Math.max(0, Math.round((k - p * 4 - f * 9) / 4));
  store.guncelle(() => {
    const g = gunAl(dun);
    g.tahmini = true;
    g.ogun.ara.push({ id: uid(), fid: null, ad: `Tahmini gün (${oran < 1 ? 'hafif' : oran > 1 ? 'ağır' : 'normal'})`, g: 0, por: 'hızlı', mik: 1, k, p, c, f, l: 0, s: 0, tahmini: true });
  });
  bildir(`Dün için tahmini ${sayi(k)} kcal girildi`);
}

// Sayaç: çay bardağı, küp şeker, ekmek dilimi (seçili türde). Sıfırın altına inmez.
function sayacDegistir(tarih, ad, d, p) {
  store.guncelle(() => {
    const g = gunAl(tarih);
    g.sayac ??= {};
    if (ad === 'ekmek') {
      const tur = p.ekmekTur || SAYAC.ekmekTurleri[0].id;
      g.sayac.ekmek ??= {};
      if (d < 0 && !(g.sayac.ekmek[tur] > 0)) {
        // Seçili türde dilim yoksa herhangi bir türden düş.
        const baska = Object.keys(g.sayac.ekmek).find((k) => g.sayac.ekmek[k] > 0);
        if (baska) g.sayac.ekmek[baska] -= 1;
      } else g.sayac.ekmek[tur] = Math.max(0, (g.sayac.ekmek[tur] || 0) + d);
    } else {
      g.sayac[ad] = Math.max(0, (g.sayac[ad] || 0) + d);
    }
  });
  import('../ui.js').then(({ titret }) => titret(8));
}

// ---------- Sıra 6 (Koç paketi 2): "Bugünün planı" satırı ----------
// "Bugünün görevi"nin hemen altında 4 küçük gösterge (hareket, su, adım, ölçü) ve "30 gün" bağlantısı (KOC_PAKETI §2.4).
// Sıra 6b (K8 kararı): satır simge ve sayıya iner, en çok 4 kelime. Yazı yalnız hareket ("30 dk", "Dinlen") ve suda
// ("2,5 L"); adım, ölçü ve 30 gün yalnız simge (adımın sayısı hemen alttaki Adım kartında, aynı adimHedefi'nden).
// Her göstergenin ekran okuyucu etiketi tam cümle. Değerler calc.js planGunu()'dan; 30 günlük plan bitince satır yok.
// Gösterge tamamlanınca dairesi nane tonuna döner (30 gün takvimindeki çiplerle aynı dil).
export const PLAN_SATIRI_KELIME = 4;
export function planSatiri(tarih = anahtar()) {
  const pg = planGunu(tarih);
  if (!pg) return '';
  const h = pg.hareket, o = pg.olcum, d = pg.durum || {};
  const dk = `${h.dk} dk`;
  const hDeger = h.tur === 'dinlenme' ? 'Dinlen' : h.doktor ? 'Doktorla' : dk;
  const hAd = h.tur === 'kuvvet' ? 'ev antrenmanı' : h.tur === 'yuruyus' ? (h.uzun ? 'uzun yürüyüş' : 'yürüyüş') : 'dinlenme günü';
  const hAralik = h.aralik && h.aralik[0] !== h.aralik[1] ? `${h.aralik[0]}–${h.aralik[1]} dakika` : `${h.dk} dakika`;
  const hEtiket = h.doktor ? `Hareket: doktorunla belirlediğin ${h.tur === 'kuvvet' ? 'kuvvet hareketleri' : 'yürüyüş'}` : `Hareket: ${hAd}${h.dk ? `, ${hAralik}` : ''}`;
  const su = ondalik(pg.su.ml / 1000);
  // deger yoksa yalnız simge (yuvarlak düğme); etiket her zaman tam
  const g = (id, simge, deger, etiket, tamam, sinif = '') => `<button class="ps-g${deger ? '' : ' ps-simge'}${sinif}${tamam ? ' tamam' : ''}" data-plan="${id}" aria-label="${esc(etiket)}${tamam ? ', tamam' : ''}"><i>${ikon(simge, 'k')}</i>${deger ? `<b>${deger}</b>` : ''}</button>`;
  const olcumVar = o.olcu || o.tarti;
  return `<section class="kart plan-satir" aria-label="Bugünün planı">
    ${g('hareket', h.tur === 'kuvvet' ? 'kuvvet' : h.tur === 'yuruyus' ? 'yuruyus' : 'nefes', hDeger, hEtiket, h.tur !== 'dinlenme' && d.hareket)}
    ${g('su', 'damla', `${su} L`, `Su: ${su} litre`, d.su)}
    ${g('adim', 'adim', '', pg.adim.hedef ? `Adım: ${sayi(pg.adim.hedef)}` : 'Adım: bu hafta ortalamanı ölç', d.adim)}
    ${olcumVar ? g('olcum', o.olcu ? 'mezura' : 'terazi', '', o.olcu ? 'Ölçüm: ölçü günü' : 'Ölçüm: sabah tartı', d.olcum) : ''}
    ${g('30', 'takvim', '', '30 günlük planı aç', false, ' ps-30')}
  </section>`;
}
function planTikla(id, tarih, eylemler) {
  const pg = planGunu(tarih);
  const ekran = () => import('../planEkran.js');
  if (id === '30' || !pg) { ekran().then((m) => m.planAc()); return; }
  if (id === 'su') {
    const el = document.querySelector('.su-kart');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.classList.add('ps-vurgu');
    setTimeout(() => el?.classList.remove('ps-vurgu'), 1400);
  } else if (id === 'adim') {
    if (store.get().gunler?.[tarih]?.adim) import('../adimEkran.js').then((m) => m.adimDetayAc(tarih)); else eylemler.adim();
  } else if (id === 'hareket') {
    const h = pg.hareket;
    if (h.tur === 'kuvvet' && !h.doktor) eylemler.antrenman();
    else if (h.tur === 'yuruyus' && !h.doktor) eylemler.hareket();
    else ekran().then((m) => m.gunSayfasiAc(tarih));
  } else if (id === 'olcum') {
    if (pg.olcum.olcu) eylemler.olcu(); else if (pg.olcum.tarti) eylemler.tarti(); else ekran().then((m) => m.gunSayfasiAc(tarih));
  }
}
