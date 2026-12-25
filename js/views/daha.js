// Daha: profil ve hedefler, hesaplamalar, oruç, bilgi kartları, yemeklerim, yedekleme, hakkında.
import { simgeKutusu, simgeGlif, harfKutusu, SIMGELER as CIZIMLER } from '../simgeler.js';
import { saatCiz, kadranVerisi } from '../saatCizim.js';
import { insulinKarti, kocKarti, tikSvg } from '../kocKarti.js';
import { store, anahtar, gunEkle, ramazanMi } from '../store.js';
import { adimHedefi, plan, trend, AKTIVITE, bki, bkiSinif, bkiKilo, bmr, tdeeFormul, referansKilo, suHedefi, BKI_SINIRLARI, kayitModu } from '../calc.js';
import { BILGI_KARTLARI, ORUC_EVRELER, KAYIT } from '../content.js';
import { ortak } from '../ortak.js';
import { anlatDugmesi, ikon, esc, sayi, ondalik, iki, okuSayi, sayfaAc, bildir, halka, tarihYaz, TEMALAR, SIMGELER, simgeYolu, simgeId, onayla, ondalikSabit, guvenAdi, tire, yuzdeIyelik, iyelikEki, saatGirdi, saatOku, saatDuzelt, saatIsaretle, saatGecersiz, azHareket, ayrinti, icGrup, alanHatasi } from '../ui.js';
import { ASISTAN_ADI, adEki, kure, sorDugmesi } from '../mebranGiris.js'; // 118/tema: Asistan bölümü
import { ozelYemekAc } from '../yemekSec.js';
import { sofraBos, suAyarAc, yedekAl, yedekDurumu, yedekDosyasiOku, yedektenGeriYukle, tumVerileriSil } from '../sayfalar.js';
import { programAc, programGunu, PROGRAM_GUN, bilgiKartiIsaretle } from '../program.js';
import { soruAc } from '../tur.js';
import { SOZLUK } from '../content.js';
import { SAGLIK_SORULARI, saglikSecimleri, doktorNotlari } from './kurulum.js';
import { ESNEK, esnekSecimi, esnekEngel, esnekKesinti, esnekAyarla } from '../calc.js';
import { OGUN_DAGILIM, ogunDagilimi, proteinKademesi, hedefKiloAlt, YETISKIN_YAS } from '../calc.js';
import { hizKartVerisi, hizKartlari, hizSecildi, hizYoluCiz, hizGecerli } from '../hizKart.js';
import { planVar, gunlukIlerleme, yogunDurumu, yogunKapat } from '../plan.js'; // 119/plan: Araçlar > Planım (eski 30 günlük rutin Planım'ın içinden)

import { HATIRLATMALAR, OGRENME, ayarlar as hatirlatmaAyarlari, etkinAyarlar, ogrenilenSaatler, elleMi, saatKaydi, ogrenmeyeDon, planla, bildirimDestegi, webBildirimVar, bildirimAcildi } from '../bildirim.js';
import { hcDestek, hcBagli } from '../saglikbag.js';
import { hesapta } from '../bolme.js';
import { serit as hesapSeridi, hesapAc as hesabimAc, uyeMi } from '../uyelikEkran.js';
import '../webPush.js'; // kapalıyken bildirim gelebiliyor mu
import { SURUM, DEPO, depoAyarli, yerel, eklenti, platform, iphoneWeb, sonSurum, surumKarsilastir } from '../surum.js';
export { SURUM };

let yuklemeIstegi = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); yuklemeIstegi = e; });
window.addEventListener('appinstalled', () => { yuklemeIstegi = null; bildir('Kiloa ana ekrana eklendi'); });

let orucZaman = null;

// ---------- Yolculuk sahnesi (22 Aralık, Ufuk): tepeye çıkan patika ----------
// Başlangıç solda aşağıda, hedef bayrağı sağdaki tepede; yürünen kısım dolu çizgi, kalan kısım ayak izi. Yer, yolun
// uzunluğundan hesaplanır (oran 0–1). Çizim 412 × 196; yazılar çizimin üstünde html olarak durur (yüzde konum).
const PATIKA = [[24, 168], [96, 136], [150, 178], [214, 148], [262, 126], [214, 108], [276, 92], [312, 82], [322, 70], [338, 54]];
const SAHNE = { en: 412, boy: 196 };
export function patikaNoktasi(oran) {
  const n = [];
  for (let i = 0; i + 3 < PATIKA.length; i += 3) for (let k = i ? 1 : 0; k <= 40; k++) {
    const t = k / 40, u = 1 - t, [a, b, c, d] = PATIKA.slice(i, i + 4);
    n.push([0, 1].map((e) => u ** 3 * a[e] + 3 * u * u * t * b[e] + 3 * u * t * t * c[e] + t ** 3 * d[e]));
  }
  const boy = n.slice(1).map((x, i) => Math.hypot(x[0] - n[i][0], x[1] - n[i][1]));
  let kalan = Math.max(0, Math.min(1, oran)) * boy.reduce((x, y) => x + y, 0);
  for (let i = 0; i < boy.length; i++) { if (kalan <= boy[i]) { const f = boy[i] ? kalan / boy[i] : 0; return n[i].map((v, e) => v + (n[i + 1][e] - v) * f); } kalan -= boy[i]; }
  return n.at(-1);
}
const patikaD = `M${PATIKA[0]} ${[0, 3, 6].map((i) => `C${PATIKA.slice(i + 1, i + 4).map((x) => x.join(' ')).join(' ')}`).join(' ')}`;
const cam = (x, y, b) => `<path d="M${x} ${y - 15 * b}l${5.5 * b} ${15 * b}h${-11 * b}z"/>`;
const tepeler = (oran) => {
  const yol = oran != null, [x, y] = yol ? patikaNoktasi(oran) : [];
  return `<svg class="dp-tepe" viewBox="0 0 ${SAHNE.en} ${SAHNE.boy}" preserveAspectRatio="none" aria-hidden="true">
    <circle class="dt-gunes" cx="338" cy="62" r="50"/>
    <path class="dt-arka" d="M0 132C44 104 92 118 138 104S222 96 262 74S316 52 340 54S392 78 412 92V196H0z"/>
    <path class="dt-orta" d="M0 158C54 132 104 156 168 142S262 118 312 122S380 112 412 118V196H0z"/>
    <g class="dt-cam">${cam(372, 112, 1.2)}${cam(388, 116, 1.5)}${cam(292, 124, 1)}</g>
    <path class="dt-on" d="M0 182C70 166 128 192 206 184S330 160 412 176V197H0z"/>
    ${yol ? `<path class="dt-iz" d="${patikaD}"/><path class="dt-yol" d="${patikaD}" pathLength="100" stroke-dasharray="${(oran * 100).toFixed(2)} 200"/>
    <path class="dt-direk" d="M338 54V22"/><path class="dt-bayrak" d="M338 22l22 7.5-22 7.5z"/><circle class="dt-ben" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/>` : ''}</svg>`;
};

export function render(kok) {
  clearInterval(orucZaman);
  const s = store.get();
  const p = s.profil;
  const pl = plan(p);
  if (ortak.parametre('hesap')) setTimeout(hesapAc, 50);
  if (ortak.parametre('kartlar')) setTimeout(kartlarAc, 50);

  // 118/tema: Ayarlar yedi konuya ayrıldı (Profil ve hedef, Asistan, Hatırlatmalar, Sağlık bağlantısı ve adım, Görünüm,
  // Veri ve yedek, Hakkında); Araçlar en üstte kutular. Her satır: simge + kısa başlık + tek satır açıklama + sağda değer ya da anahtar.
  // Üstte arama: yazdıkça satırlar süzülür; sonuç yoksa soruyu asistana sormak önerilir. Bütün grup çağrılarında en az
  // iki satır (Denetim 8 / C37 kuralı sürer). R9b: her satırda "Dolu kutu" simgesi (js/simgeler.js).
  const satir = (eylem, simge, baslik, alt, deger = '') => `<button class="liste-ogesi ds-satir" data-e="${eylem}">${simgeKutusu(simge, 36)}<span class="esnek"><b>${baslik}</b>${alt ? `<span>${alt}</span>` : ''}</span>${deger ? `<span class="ds-deger">${deger}</span>` : ''}${ikon('sag', 'k')}</button>`;
  // Anahtarlı satır (ayar yerinde değişir, alt sayfa açılmaz)
  const anahtarSatir = (ayar, simge, baslik, alt, acik) => `<label class="liste-ogesi ds-satir ds-anahtar">${simgeKutusu(simge, 36)}<span class="esnek"><b>${baslik}</b>${alt ? `<span>${alt}</span>` : ''}</span><span class="anahtar-dugme"><input type="checkbox" data-mb-ayar="${ayar}" ${acik ? 'checked' : ''} aria-label="${baslik}"><span></span></span></label>`;
  // Araç kutusu: simge ve ad; sayı yalnız sıfırdan büyükse köşede
  // Kutu konunun renginde; ek: kutunun içindeki veri ya da görsel (haftanın günleri, tabaklar)
  const kutu = (eylem, simge, baslik, say = 0, ek = '') => `<button class="ds-satir ds-kutu" data-e="${eylem}" style="--k1:${CIZIMLER[simge].r1};--k2:${CIZIMLER[simge].r2}">${ek}<span class="dk-simge">${simgeGlif(simge, 30)}</span><b>${baslik}</b>${say ? `<span class="ds-say">${say}</span>` : ''}</button>`;
  // Haftalık menü kutusu: bugünün yemeği önde büyük, yarın ve öbür gün arkasında küçülerek; menüsü olmayan gün boş porselen
  // tabak; hiç menü yoksa çatal bıçaklı boş tabak ve "+" (22 Aralık, kullanıcı: çubuklar ve çerçeve gitti)
  const menuGunleri = s.haftalikPlan?.gunler || {};
  const gunYemegi = (a) => { const g = menuGunleri[a] || {}; return (g.aksam?.[0] || g.ogle?.[0] || Object.values(g).find((x) => x?.length)?.[0])?.t; };
  const uc = [0, 1, 2].map((i) => gunYemegi(gunEkle(anahtar(), i)));
  const haftaIci = uc.some(Boolean)
    ? `<span class="dk-sofra" aria-hidden="true">${uc.map((t) => `<i>${t ? `<img src="img/tarif/k/${esc(t)}.webp" alt="" width="104" height="104">` : ''}</i>`).join('')}</span>`
    : `<span class="dk-sofra bos" aria-hidden="true"><svg viewBox="0 0 26 64"><path d="M6 8v11a7 7 0 0 0 14 0V8M13 8v48"/></svg><i>${ikon('arti', 'k')}</i><svg class="bicak" viewBox="0 0 26 64"><path d="M9 6c0-3 3-3 5 0 4 6 6 15 5 28 0 2-1 3-3 3h-1v18a3 3 0 0 1-6 0z"/></svg></span>`;
  const tabaklar = `<span class="dk-tabak" aria-hidden="true">${['ton-salata', 'klasik-hafif', 'firin-sebzeli-yumurta'].map((t) => `<img src="img/tarif/k/${t}.webp" alt="" width="104" height="104" loading="lazy">`).join('')}</span>`;
  // Büyük ayar kutusu (22 Aralık): kutunun kendisi ayarın bugünkü hâlini gösterir (su seviyesi, adım sütunları, günün saatleri)
  const karo = (eylem, simge, baslik, deger, alt, cizim = '', sinif = '', ek = '') => `<button class="ds-satir ds-karo ${sinif}" data-e="${eylem}" style="--r:${CIZIMLER[simge].r2}"${ek}><span class="ay-ust">${simgeKutusu(simge, 32)}<b>${baslik}</b></span><span class="ay-deger">${deger}</span>${alt ? `<span class="ay-alt">${alt}</span>` : ''}${cizim}</button>`;
  const grup = (ad, ic, ek = '', ust = '') => `<section class="ds-grup"${ek}><p class="ds-baslik">${ad}</p>${ust}<div class="kart ds-kart"><div class="liste">${ic}</div></div></section>`;
  const yuklu = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; // iPhone ana ekranı ikincisini kullanır
  const harf = ((p.ad || 'D').trim().charAt(0) || 'D').toLocaleUpperCase('tr');
  const tercih = s.mebra?.tercih || {};
  const tercihSay = (tercih.sev || []).length + (tercih.sevme || []).length;
  const tema = p.tema || 'koyu';
  const acikHatirlatma = Object.values(hatirlatmaAyarlari()).filter((x) => x.acik).length;

  // Hedefe yolculuk: başlangıçtan hedefe ilerleme, günlük hedef. Yüzde ve "Trend" trendden (koordinatör denetimi 3 Aralık:
  // İlerleme ile aynı sayı)
  const bas = p.baslangicKilo || s.tarti[0]?.kg || p.kilo;
  const tk = trend(s.tarti).at(-1)?.trend ?? p.kilo;
  const kayitta = kayitModu(p);
  const yol = bas > p.hedefKilo ? Math.max(0, Math.min(1, (bas - tk) / (bas - p.hedefKilo))) : 0;
  const [bx, by] = patikaNoktasi(yol);
  const konum = `--x:${((bx / SAHNE.en) * 100).toFixed(1)}%;--y:${((by / SAHNE.boy) * 100).toFixed(1)}%`;

  kok.innerHTML = `<section class="ds-profil dp-sahne gok${kayitta ? ' kayitta' : ''}">
      <div class="dp-ust">
        ${harfKutusu(harf, 52)}
        <div class="esnek"><h2>${p.ad ? esc(p.ad) : 'Profil'}</h2>
          <span>${p.cinsiyet === 'k' ? 'Kadın' : 'Erkek'}, ${p.yas} yaş, ${sayi(p.boy)} cm</span></div>
        <button class="ikon-dugme ds-duzenle" data-e="profil" aria-label="Profili düzenle">${ikon('kalem')}</button>
      </div>
      ${/* Sıra 0: hamilelik / emzirmede (kayıt modu) hedef kilo ve yol yüzdesi yok; harcama ve "Doktorunla belirlediğin plan" */
        kayitta ? `<div class="dp-yol dp-kayit">
          <div class="dp-sayilar"><span>Trend<b>${ondalikSabit(tk)}<small>kg</small></b></span><span>Harcama<b>≈${sayi(pl.hedef)}<small>kcal</small></b></span></div>
          ${tepeler(null)}
          <div class="dp-alt"><span>${simgeKutusu('bebek', 24)}${KAYIT.baslik}</span><span>Başlangıç ${ondalikSabit(bas)} kg</span></div>
        </div>` : `<div class="dp-yol">
          <span class="dp-yuzde"><small>yolun</small>${yuzdeIyelik(yol * 100)}</span>
          <div class="dp-patika" style="${konum}">
            <div role="img" aria-label="Hedefe giden yolun yüzde ${sayi(yol * 100)}'${iyelikEki(yol * 100)} tamamlandı">${tepeler(yol)}</div>
            <span class="dp-ben${yol > 0.6 ? ' sola' : yol < 0.12 ? ' basta' : ''}"><small>Trend</small> <b>${ondalikSabit(tk)}</b> kg</span>
            <span class="dp-hedef"><small>Hedef</small> <b>${ondalikSabit(p.hedefKilo)}</b> kg</span>
          </div>
          <div class="dp-alt"><span>${simgeKutusu('alev', 24)}Günlük hedef <b>${sayi(pl.hedef)} kcal</b></span><span>Başlangıç ${ondalikSabit(bas)} kg</span></div>
        </div>`}
    </section>
  ${hesapSeridi()}
  <div class="izgara iki daha-izgara">
    <div class="yigin ds-yigin">
      ${(() => {
        // Saat kartı (22 Aralık): kadranda bugünün adımı ve son gecenin uykusu; bağlı değilken akışın kapısı
        const destek = hcDestek(), bagli = hcBagli() || !!s.telAdim?.acik, telefon = s.saatKur?.yol === 'telefon' || (!hcBagli() && !!s.telAdim?.acik);
        const son = s.hc?.sonSenk || s.telAdim?.son, v = bagli ? kadranVerisi(s, anahtar(), adimHedefi().hedef) : null;
        const durum = bagli ? `<span class="ay-durum">${tikSvg} Bağlı</span>` : destek ? '<span class="ay-durum kapali">Bağlı değil</span>' : `<span class="ay-durum kapali">${iphoneWeb() ? 'Elle yaz' : 'Yalnız Android’de'}</span>`;
        return `<section class="ds-grup" data-ds-grup="saat"><button class="ds-satir ay-saat${bagli ? ' bagli' : ''}" data-e="hc">
          <span class="ay-saat-yazi"><b>${telefon ? 'Telefonunun adımı' : bagli ? 'Saatin' : iphoneWeb() ? 'Apple Sağlık' : 'Saatini bağla'}</b>
            <span>${bagli ? (son ? `Son eşitleme ${esitlemeSaati(son)}` : 'İlk veri bekleniyor') : 'Uyku, adım, nabız'}</span>${durum}<span class="gizli-metin">Health Connect, akıllı saat, tartı</span></span>
          ${saatCiz(v, { boy: 168, telefon })}</button></section>`;
      })()}
      <div class="ds-ara" role="search">${ikon('ara', 'k')}<input type="search" class="girdi" data-ds-ara placeholder="Ayar ara" aria-label="Ayarlarda ara" autocomplete="off" enterkeyhint="search"></div>
      <p class="ds-ara-bos" data-ds-ara-bos hidden><span>Bu adla bir ayar yok.</span>${sorDugmesi('', { metin: `${adEki('yonelme')} sor` })}</p>
      ${/* Kolaylık turu: Araçlar dokuz satırla ayarların arasında, 1.800 px aşağıdaydı. Artık aramanın hemen altında üç sütun
        kutu; arama ve tıklama aynı (ds-satir, data-e) */ ''}
      <section class="ds-grup" data-ds-grup="araclar"><p class="ds-baslik">Araçlar</p><div class="ds-kutular">
        ${kutu('planim', 'takvimOnay', 'Planım', planVar(s) ? `${gunlukIlerleme(anahtar(), s).biten}/${gunlukIlerleme(anahtar(), s).toplam}` : '')}
        ${kutu('haftalik', 'haftalik', 'Haftalık menü', 0, haftaIci)}
        ${kutu('kutuphane', 'tencere', 'Hafif tarifler', 0, tabaklar)}
        ${kutu('tarifler', 'tarif', 'Tariflerim', (s.tarifler || []).length)}
        ${kutu('yemeklerim', 'ogun', 'Yemeklerim', s.ozel.length)}
        ${kutu('kartlar', 'kartlar', 'Bilgi kartları')}
        ${kutu('beden', 'aski', 'Beden asistanı')}
        ${kutu('magaza', 'canta', 'Mağazadayım')}
        ${kutu('eger', 'eger', 'Eğer–o zaman planlarım', (s.egerPlanlari || []).length)}
      </div>${yogunDurumu(anahtar(), s).acik ? `<div class="kart ds-kart"><div class="liste">${satir('yogun-kapat', 'hiz', 'Yoğun modu kapat', 'Normal sınırlara dön')}</div></div>` : ''}</section>
      <section class="ds-grup" data-ds-grup="gunluk"><p class="ds-baslik">Günlük hedeflerin</p><div class="ay-ikili">
        ${karo('hesap', 'alev', kayitModu(p) ? 'Harcaman' : 'Kalori', `${sayi(pl.hedef)}<small>kcal</small>`, 'Hesaplamalar', '', 'ay-kalori')}
        ${karo('su', 'su', 'Su ayarları', `${ondalik(suHedefi(p) / 1000)}<small>L</small>`, `Bardak ${p.bardak || 250} ml`, '', 'ay-su')}
        ${karo('adim', 'adim', 'Adım hedefi', sayi(adimHedefi().hedef), '', adimSutun(s, adimHedefi().hedef), 'ay-adim')}
        ${karo('modlar', 'modlar', 'Modlar', kayitModu(p) ? 'Kayıt' : { kayip: 'Kilo verme', bakim: 'Bakım', mola: 'Diyet molası' }[s.profil.mod || 'kayip'], s.profil.ramazan?.acik ? 'Ramazan modu açık' : '', '', 'ay-mod')}
      </div></section>
      <section class="ds-grup ds-asistan" data-ds-grup="asistan">
        <p class="ds-baslik">Asistan</p>
        <div class="kart ds-kart">
          <div class="ds-asistan-ust">${kure('b')}<span class="esnek"><b>${ASISTAN_ADI}</b></span>
            <button class="dugme ikincil-d ds-konus" data-mebran-sor="">Konuş</button></div>
          <div class="liste">
            ${anahtarSatir('ozet', 'takvimOnay', 'Günün özeti', '', !s.mebra?.ozetKapali)}
            ${satir('tercih', 'ogun', 'Yemek tercihlerim', '', tercihSay ? sayi(tercihSay) : 'Yok')}
            <div class="liste-ogesi ds-satir ds-bilgi">${simgeKutusu('topZipla', 36)}<span class="esnek"><b>Hareketler</b></span><span class="ds-deger">${azHareket() ? 'Azaltılmış' : 'Açık'}</span></div>
          </div>
        </div>
      </section>
      ${grup('Profil ve hedef', `
        ${satir('profil', 'profil', 'Profil ve hedefler', AKTIVITE.find((a) => a.v === p.aktivite)?.ad || '')}
        ${satir('program', 'baslangic', 'Başlangıç programı', programOzet(s))}`)}
      ${grup('Hatırlatmalar', `
        ${satir('ortak', 'ortak', 'Hesap verme ortağı', s.profil.ortak?.acik ? `Haftalık özet${s.profil.ortak.ad ? ': ' + esc(s.profil.ortak.ad) : ''}` : '', s.profil.ortak?.acik ? 'Açık' : 'Kapalı')}`, '', karo('hatirlatma', 'zil', 'Hatırlatmalar', bildirimDestegi() ? `${acikHatirlatma}<small>/ ${HATIRLATMALAR.length} açık</small>` : iphoneWeb() ? 'Takvim’inden gelir' : 'Kiloa açıkken', '', gunCizgisi(hatirlatmaAyarlari()), 'ay-genis ay-hat'))}
      <section class="ds-grup" data-ds-grup="gorunum"><p class="ds-baslik">Görünüm</p><div class="kart ds-kart"><div class="liste">
        <div class="ds-satir ay-temalar" role="radiogroup" aria-label="Tema"><span class="gizli-metin">Tema</span>${TEMALAR.map((x) => `<button type="button" role="radio" aria-checked="${x.id === tema}" data-tema-sec="${x.id}"><span class="ay-tel ${x.id}" aria-hidden="true"><i></i><i></i><i></i></span>${x.ad}</button>`).join('')}</div>
        <button class="liste-ogesi ds-satir" data-e="gorunum"><img class="ay-simge" src="${simgeYolu(p.simge, 'android-yuvarlak.png')}" alt="" width="36" height="36"><span class="esnek"><b>Uygulama simgesi</b></span><span class="ds-deger">${SIMGELER.find((x) => x.id === simgeId(p.simge)).ad}</span>${ikon('sag', 'k')}</button>
        ${yerel() ? satir('widget', 'widget', 'Ana ekran widget’ları', 'Kalori, su, öğün, asistan') : ''}
      </div></div></section>
    </div>
    <div class="yigin ds-yigin">
      ${kayitModu(p) ? ORUC_KAYIT : ramazanMi() ? '' : orucKart(s)}
      ${grup('Veri ve yedek', `
        ${satir('geri', 'geri', 'Yedekten geri yükle', window.Capacitor?.isNativePlatform?.() ? 'Belgeler/Kiloa ya da eski Belgeler/Denge' : '')}
        ${satir('izinler', 'gizlilik', 'İzinler', '')}
        ${satir('rapor', 'rapor', 'Doktor raporu', 'PDF')}
        ${satir('csv', 'tablo', 'Dışa aktar (CSV)', '')}`, '', (() => {
          // Y1: en yeni yedek ve durum; 14 günden eskiyse amber, dokununca yedekler
          const yd = yedekDurumu(s);
          const apk = !!window.Capacitor?.isNativePlatform?.();
          const alt = yd.yok ? (s.otoYedekHata && apk ? 'Otomatik yedek yapılamadı; dokun, yeniden dene' : 'Henüz yedek yok')
            : yd.tur === 'oto' ? `Otomatik: ${yd.ne}, Belgeler/Kiloa` : `Son yedek: ${yd.ne}`;
          return karo('yedek', 'yedekOnay', 'Yedekle ve taşı', yd.eski ? (yd.yok ? 'Yedek yok' : 'Yedek eski') : 'Güvende', alt, `<span class="ay-kalkan" aria-hidden="true">${yd.eski ? ikon('yenile') : tikSvg}</span>`, `ay-genis ay-yedek${yd.eski ? ' eski' : ''}`, ` data-yedek-eski="${yd.eski}"`);
        })())}
      ${grup('Hakkında', `
        ${satir('yardim', 'yardim', 'Yardım', '')}
        ${!yuklu ? satir('yukle', 'telefon', 'Ana ekrana ekle', '') : ''}
        ${yerel() ? satir('guncelle', 'yenile', 'Güncellemeleri denetle', '') : ''}
        ${satir('hakkinda', 'gizlilik', 'Hakkında ve gizlilik', `Sürüm ${SURUM}`)}
        ${satir('sorun', 'uyari', 'Sorun bildir', 'E-posta taslağı')}`)}
      <section class="kart duz ds-uyari">
        <p class="ikincil kucuk">Tıbbi cihaz değil; ilaç, hastalık, gebelikte doktora sor.</p>${anlatDugmesi('tibbi', 'Tıbbi uyarı')}
        <button class="dugme tehlike tam" data-e="sil">${ikon('sil', 'k')} Tüm verileri sil</button>
      </section>
    </div>
  </div>
  <input type="file" accept="application/json,.json" data-dosya hidden>`;

  kok.onclick = async (e) => {
    const el = e.target.closest('[data-e]');
    if (el) {
      const x = el.dataset.e;
      if (x === 'uyelik') hesabimAc();
      else if (x === 'profil') profilAc();
      else if (x === 'hesap') hesapAc();
      else if (x === 'su') suAyarAc();
      else if (x === 'kartlar') kartlarAc();
      else if (x === 'program') programAc();
      else if (x === 'yemeklerim') yemeklerimAc();
      else if (x === 'rapor') import('../raporEkran.js').then((m) => m.raporAc());
      else if (x === 'csv') import('../raporEkran.js').then((m) => m.csvAc());
      else if (x === 'gorunum') gorunumAc();
      else if (x === 'widget') import('../widgetKopru.js').then((m) => m.widgetAyarAc()); // 120/widget (yalnız APK)
      else if (x === 'beden') import('../bedenEkran.js').then((m) => m.bedenimAc());
      else if (x === 'magaza') import('../bedenEkran.js').then((m) => m.magazaAc());
      else if (x === 'modlar') import('../modEkran.js').then((m) => m.modlarAc());
      else if (x === 'eger') import('../kocEkran.js').then((m) => m.egerPlanlariAc());
      else if (x === 'planim') import('../views/plan.js').then((m) => m.planimAc());
      else if (x === 'yogun-kapat') { yogunKapat(); bildir('Normal moda dönüldü'); }
      else if (x === 'haftalik') import('../haftalikEkran.js').then((m) => m.haftalikMenuAc());
      else if (x === 'kutuphane') import('../haftalikEkran.js').then((m) => m.kutuphaneAc());
      else if (x === 'tarifler') import('../tarifEkran.js').then((m) => m.tariflerimAc());
      else if (x === 'yedek') {
        // Eski yedekte APK tek dokunuşla Belgeler/Denge'ye yazar; tazeyse (ya da web'de) paylaşım penceresi
        if (el.dataset.yedekEski === 'true' && window.Capacitor?.isNativePlatform?.()) import('../otoYedek.js').then(async (m) => { const r = await m.otoYedek({ zorla: true }); if (r === 'tamam') bildir('Yedek Belgeler/Kiloa klasörüne yazıldı'); else yedekAl(); });
        else yedekAl();
      }
      else if (x === 'geri') kok.querySelector('[data-dosya]').click();
      else if (x === 'yukle') yukle();
      else if (x === 'izinler') import('../izinEkran.js').then((m) => m.izinlerAc());
      else if (x === 'hakkinda') hakkindaAc();
      else if (x === 'sorun') import('../sorunBildir.js').then((m) => m.sorunBildir());
      else if (x === 'yardim') yardimAc();
      else if (x === 'guncelle') guncellemeDenetle();
      else if (x === 'hatirlatma') hatirlatmaAc();
      else if (x === 'ortak') ortakAc();
      else if (x === 'hc') hcAc();
      else if (x === 'adim') import('../adimEkran.js').then((m) => m.adimDetayAc());
      else if (x === 'tercih') tercihAc();
      else if (x === 'sil') {
        if (await onayla(uyeMi() ? 'Bu telefondaki öğünler, tartılar, ölçüler, fotoğraflar ve ayarlar silinir, hesabından çıkılır. Hesabındaki kayıtlar durur; onları da silmek istersen önce Hesabım ekranından hesabını sil.' : 'Tüm öğünler, tartılar, ölçüler, fotoğraflar ve ayarlar kalıcı olarak silinecek. Önce yedek almanı öneririz.', { baslik: 'Tüm veriler silinsin mi?', evet: 'Devam' })
          && await onayla('Bu işlem geri alınamaz.', { baslik: 'Son onay', evet: 'Kalıcı olarak sil', tehlike: true })) { await tumVerileriSil(); location.hash = '#/bugun'; }
      }
      return;
    }
    const o = e.target.closest('[data-oruc]');
    if (o) { orucIslem(o.dataset.oruc); return; }
    // 118/tema: tema Ayarlar'da yerinde seçilir (Görünüm alt sayfasıyla aynı alan: s.profil.tema)
    const ts = e.target.closest('[data-tema-sec]');
    if (ts && ts.getAttribute('aria-checked') !== 'true') store.guncelle((d) => { d.profil.tema = ts.dataset.temaSec; });
  };
  // 118/tema: arama; başlık ve açıklamada geçen satırlar kalır, boş grup gizlenir. Sonuç yoksa soru asistana gider.
  kok.oninput = (e) => {
    if (!e.target.matches('[data-ds-ara]')) return;
    // "oruc" da "oruç"u bulur
    const sade = (x) => x.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (h) => 'cgiosuaiu'['çğıöşüâîû'.indexOf(h)]);
    const q = sade(e.target.value.trim());
    let bulunan = 0;
    kok.querySelectorAll('.ds-grup').forEach((g) => {
      let n = 0;
      g.querySelectorAll('.ds-satir').forEach((r) => { const v = !q || sade(r.textContent).includes(q); r.hidden = !v; n += v; });
      const ust = g.querySelector('.ds-asistan-ust');
      if (ust) ust.hidden = !!q && !n;
      g.hidden = !n;
      bulunan += n;
    });
    // Satır olmayan iki kart: oruç ve "Tüm verileri sil"
    kok.querySelectorAll('[data-oruc-kart], [data-oruc-kayit], .ds-uyari').forEach((k) => { const v = !q || sade(k.textContent).includes(q); k.hidden = !v; bulunan += v; });
    const bos = kok.querySelector('[data-ds-ara-bos]');
    bos.hidden = !q || bulunan > 0;
    bos.querySelector('[data-mebran-sor]').dataset.mebranSor = e.target.value.trim().slice(0, 80);
  };
  kok.onchange = async (e) => {
    // 118/tema: asistan anahtarı (karşılama özeti: s.mebra.ozetKapali). Kendiliğinden konuşan balon kalktı; eski s.mebra.ipucuKapali ve
    // s.mebra.ipucu veride durabilir, okunmaz
    const mb = e.target.closest('[data-mb-ayar]');
    if (mb) {
      const alan = { ozet: 'ozetKapali' }[mb.dataset.mbAyar];
      if (!alan) return;
      store.sessiz((d) => { d.mebra = { ...(d.mebra || {}), [alan]: !mb.checked }; });
      bildir(mb.checked ? 'Günün özeti açık' : 'Günün özeti kapalı');
      return;
    }
    if (!e.target.matches('[data-dosya]')) return;
    const f = e.target.files[0];
    if (!f) return;
    try {
      const metin = await yedekDosyasiOku(await f.text());
      if (metin == null) { e.target.value = ''; return; }
      if (!(await onayla('Yedekteki veriler mevcut verilerin yerine geçecek.', { baslik: 'Yedek geri yüklensin mi?', evet: 'Geri yükle' }))) return;
      // Sıra 16: ilerleme ve Yaptım fotoğrafları birlikte (sayfalar.js yedektenGeriYukle)
      const n = await yedektenGeriYukle(metin);
      bildir(n ? `Yedek geri yüklendi, ${n} fotoğraf` : 'Yedek geri yüklendi');
    } catch (err) {
      bildir('Yedek okunamadı: ' + err.message);
    }
    e.target.value = '';
  };

  if (s.oruc.baslangic) orucZaman = setInterval(() => {
    const k = document.querySelector('[data-oruc-kart]');
    if (!k || location.hash.indexOf('#/daha') !== 0) { clearInterval(orucZaman); return; }
    k.outerHTML = orucKart(store.get());
  }, 30000);
}

// Saat kartı: "14:20", dün "dün 23:10", daha eski "18 Ara"
function esitlemeSaati(iso) {
  const d = new Date(iso), g = anahtar(d), saat = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  if (g === anahtar()) return saat;
  return new Date(Date.now() - 86400000).toDateString() === d.toDateString() ? `dün ${saat}` : tarihYaz(g, true);
}
// Adım hedefi kutusunun tabanı: son 7 günün sütunları, kesikli çizgi hedef (Bugün'deki Adım kutusuyla aynı dil)
function adimSutun(s, hedef) {
  const l = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i - 6); return s.gunler?.[anahtar(d)]?.adim || 0; });
  const tavan = Math.max(hedef, Math.min(hedef * 1.25, Math.max(...l)));
  return `<span class="ay-sutun" style="--h:${Math.round((hedef / tavan) * 100)}%" aria-hidden="true">${l.map((a) => `<i${a >= hedef ? ' class="tamam"' : ''} style="height:${a ? Math.max(10, Math.round((Math.min(a, tavan) / tavan) * 100)) : 4}%"></i>`).join('')}</span>`;
}
// Hatırlatmalar kutusu: 06:00-24:00 arası gün çizgisi; açık olanlar saatinde dolu nokta
function gunCizgisi(ay) {
  const yer = (sa) => { const [h, m] = String(sa || '').split(':').map(Number); return Number.isFinite(h) ? Math.max(0, Math.min(100, ((h * 60 + (m || 0) - 360) / 1080) * 100)) : null; };
  const l = HATIRLATMALAR.filter((h) => ay[h.id]?.acik && ay[h.id].saat && !['haftalik', 'olcu', 'su'].includes(h.id)).map((h) => ({ y: yer(ay[h.id].saat), saat: ay[h.id].saat })).filter((x) => x.y != null);
  return `<span class="ay-gun" aria-hidden="true"><i class="ay-gun-iz"></i>${l.map((x) => `<i class="ay-an" style="left:${x.y.toFixed(1)}%"><em>${esc(x.saat)}</em></i>`).join('')}</span>`;
}

function programOzet(s) {
  const n = programGunu(anahtar());
  if (!s.program?.aktif) return 'Görev kartı gizli, dokunup aç';
  if (n && n <= PROGRAM_GUN) return `${Math.ceil(n / 7)}. hafta, ${n}. gün`;
  return n ? 'Tamamlandı' : '4 haftalık rehber';
}

// ---------- Oruç ----------
// Sıra 0b (H1, güvenlik): hamilelikte ve emzirmede (kayıt modu) aralıklı oruç kartı yok, yerine tek satır.
// Süren oruç kayıt moduna geçişte durdurulur (store.js kayitDuzelt).
const ORUC_KAYIT = `<section class="kart satir" style="gap:var(--b-3)" data-oruc-kayit>${ikon('saat')}<p class="ikincil esnek">${KAYIT.oruc}</p></section>`;
function orucKart(s) {
  const o = s.oruc;
  const plan = o.plan || 16;
  if (!o.baslangic) {
    const son = o.gecmis?.[o.gecmis.length - 1];
    return `<section class="kart" data-oruc-kart>
      <div class="kart-bas">${simgeKutusu('oruc', 32)}<h2>Aralıklı oruç</h2><button class="hikaye-bag or-bag" data-hikaye="zaman-kisitli">Zayıflatır mı?</button></div>
      ${/* Gün, 24 dilim: soldakiler oruç, sağdakiler yemek saatleri */ ''}<div class="or-gun" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i class="${i < plan ? 'oruc' : ''}"></i>`).join('')}</div>
      <div class="cip-sira or-sec">${[12, 14, 16, 18, 20].map((h) => `<button class="cip" data-oruc="plan-${h}" aria-pressed="${h === plan}">${h}:${24 - h}</button>`).join('')}</div>
      <button class="dugme tam" data-oruc="basla">${ikon('saat', 'k')} Orucu başlat</button>
      ${son ? `<p class="ikincil kucuk" style="margin-top:var(--b-3)">Son oruç: ${ondalik(son.saat)} saat, ${tarihYaz(son.t, true)}</p>` : ''}
    </section>`;
  }
  const gecen = (Date.now() - o.baslangic) / 3600000;
  const evre = [...ORUC_EVRELER].reverse().find((e) => gecen >= e.saat) || ORUC_EVRELER[0];
  const kalan = plan - gecen;
  const bitis = new Date(o.baslangic + plan * 3600000);
  const ss = (h) => `${Math.floor(h)} sa ${String(Math.floor((h % 1) * 60)).padStart(2, '0')} dk`;
  return `<section class="kart" data-oruc-kart>
    <div class="kart-bas">${simgeKutusu('oruc', 32)}<h2>Aralıklı oruç, ${plan}:${24 - plan}</h2></div>
    <div class="oruc-ust">
      ${halka({ oran: gecen / plan, boyut: 170, kalinlik: 12, icerik: `<div class="orta-sayi">${ss(gecen)}</div><div class="ikincil kucuk">${kalan > 0 ? ss(kalan) + ' kaldı' : 'Hedef tamam'}</div>` })}
      <div style="text-align:center"><span class="rozet">${evre.ad}</span><p class="ikincil" style="margin-top:var(--b-2)">${evre.metin}</p>
      <p class="ikincil kucuk" style="margin-top:var(--b-1)">Bitiş: ${bitis.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}${bitis.getDate() !== new Date().getDate() ? ' (yarın)' : ''}</p></div>
    </div>
    <div class="satir" style="gap:var(--b-2);margin-top:var(--b-4)">
      <button class="dugme hayalet" data-oruc="iptal">İptal</button>
      <button class="dugme esnek" data-oruc="bitir">Orucu bitir</button>
    </div>
  </section>`;
}

function orucIslem(x) {
  if (x.startsWith('plan-')) { store.guncelle((s) => { s.oruc.plan = +x.slice(5); }); return; }
  if (x === 'basla') { store.guncelle((s) => { s.oruc.baslangic = Date.now(); }); bildir('Oruç başladı. Su, sade çay ve kahve serbest.'); return; }
  if (x === 'iptal') { store.guncelle((s) => { s.oruc.baslangic = null; }); return; }
  if (x === 'bitir') {
    store.guncelle((s) => {
      const saat = (Date.now() - s.oruc.baslangic) / 3600000;
      s.oruc.gecmis = [...(s.oruc.gecmis || []), { t: anahtar(), saat: Math.round(saat * 10) / 10, plan: s.oruc.plan }].slice(-200);
      s.oruc.baslangic = null;
      bildir(saat >= s.oruc.plan ? `Tebrikler, ${ondalik(saat)} saat` : `${ondalik(saat)} saat oruç kaydedildi`);
    });
  }
}

// ---------- Profil ----------
function profilAc() {
  const p = { ...store.get().profil, saglik: { ...(store.get().profil.saglik || {}) } };
  // Y4: kademeli protein sürerken (yeni kurulum, "ilk kez", 1.–4. hafta) "Tam hedefle başla" seçeneği
  const kademeVar = !!proteinKademesi({ ...p, proteinTam: false }).artacak;
  // Sıra 0: hamilelik / emzirmede (kayıt modu) kilo hedefi, hız, uyarlanabilir hedef, kontrol günü, öğün bütçesi ve "neden
  // kilo vermek istiyorsun?" gizli (alanlar formda kalır, değerleri korunur); sağlık seçimi değişince anında güncellenir
  const gizle = () => (p.cinsiyet === 'k' && p.saglik.hamile ? ' hidden' : '');
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Profil ve hedefler',
    sinif: 'as as-yemek as-profil',
    icerik: `
      <div class="alan pr-ad"><span class="pr-harf" aria-hidden="true">${esc((p.ad || 'K').trim().charAt(0).toLocaleUpperCase('tr') || 'K')}</span><label for="pr-ad">Ad</label><input class="girdi" id="pr-ad" data-ad value="${esc(p.ad)}" maxlength="30" autocomplete="given-name"></div>
      <div class="pr-cins" role="group" aria-label="Cinsiyet">${[['e', 'Erkek'], ['k', 'Kadın']].map(([c, ad]) => `<button type="button" data-cins="${c}" aria-pressed="${p.cinsiyet === c}"><img src="img/giyim/kalip-${c}3-normal.webp" alt="" width="360" height="720" decoding="async"><b>${ad}</b>${ikon('tamam', 'k')}</button>`).join('')}</div>
      <div class="pr-ikili">
        <label class="pr-sayi"><span>Yaş</span><input inputmode="numeric" data-yas value="${p.yas}" maxlength="3"></label>
        <label class="pr-sayi"><span>Boy</span><span class="pr-deger"><input inputmode="decimal" data-boy value="${p.boy}" maxlength="5"><small>cm</small></span></label>
      </div>
      <div class="pr-yol">
        <label class="pr-sayi"><span>Başlangıç</span><span class="pr-deger"><input inputmode="decimal" data-bas value="${ondalikSabit(p.baslangicKilo || p.kilo)}" maxlength="6" aria-label="Başlangıç kilosu (kg)"><small>kg</small></span></label>
        <label class="pr-sayi" data-kayit-gizle${gizle()}><span>Hedef</span><span class="pr-deger"><input inputmode="decimal" data-hedef value="${ondalikSabit(p.hedefKilo)}" maxlength="6"><small>kg</small></span></label>
        <div class="pr-iz" data-hiz-yol data-kayit-gizle${gizle()}></div>
      </div>
      <div class="alan" data-kayit-gizle${gizle()}><span class="etiket">Hız</span><div class="hz" data-hiz-sec></div></div>
      <div class="alan"><span class="etiket">Hareket düzeyi</span><div class="pr-akt" role="group" aria-label="Hareket düzeyi">${AKTIVITE.map((a, i) => `<button type="button" data-akt="${a.v}" aria-pressed="${p.aktivite === a.v}"><span class="pr-cubuk" data-s="${i + 1}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span><b>${a.ad}</b><small>${a.acik}</small></span></button>`).join('')}</div></div>
      <details class="ic-ayrinti pr-gelismis" data-kayit-gizle${gizle()}><summary><span class="esnek">Hedef ayarları</span>${ikon('sag', 'k')}</summary><div class="yigin">
      <button class="secenek" data-uyar aria-pressed="${p.uyarlanabilir}" data-kayit-gizle${gizle()}><span class="isaret"></span><div><b>Uyarlanabilir hedef</b><span>Hedef gerçek harcamana göre ayarlanır</span></div></button>
      <div class="alan" data-kayit-gizle${gizle()} data-esnek-alan></div>
      <div class="alan" data-kayit-gizle${gizle()}><label for="kontrol-gunu">Haftalık kontrol günü</label><select class="girdi" id="kontrol-gunu" data-kontrol-gunu>${['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'].map((g, i) => `<option value="${i}"${(p.kontrolGunu ?? 1) === i ? ' selected' : ''}>${g}</option>`).join('')}</select>
        <span class="ikincil kucuk">Hedef yalnız bu gün değişir.</span></div>
      <div class="alan" data-kayit-gizle${gizle()}><span class="etiket">Öğün payları (%)</span>
        <div class="form-izgara" style="grid-template-columns:repeat(4,1fr)">${[['kahvalti', 'Kahvaltı'], ['ogle', 'Öğle'], ['aksam', 'Akşam'], ['ara', 'Ara']].map(([id, ad]) => `
          <div class="alan"><label>${ad}</label><input class="girdi" inputmode="numeric" data-dag="${id}" value="${ogunDagilimi(p)[id]}"></div>`).join('')}</div>
        <span class="ikincil kucuk">Varsayılan: kahvaltı ${OGUN_DAGILIM.kahvalti}, öğle ${OGUN_DAGILIM.ogle}, akşam ${OGUN_DAGILIM.aksam}, ara ${OGUN_DAGILIM.ara}.</span></div>
      </div></details>
      <div class="alan"><span class="etiket">Sağlık durumu</span>${saglikSecimleri(p, 'pr')}</div>
      <div class="alan" data-protein-alan></div>
      ${kademeVar ? `<button class="secenek" data-protein-tam aria-pressed="${!!p.proteinTam}" data-kayit-gizle${gizle()}><span class="isaret"></span><div><b>Tam hedefle başla</b><span>Protein kademeli artmaz</span></div></button>` : ''}
      <p class="ikincil kucuk" data-kayit-not${gizle() ? '' : ' hidden'}>${KAYIT.cumle} ${KAYIT.not}</p>
      <div class="alan" data-kayit-gizle${gizle()}><label>Neden kilo vermek istiyorsun?</label><textarea class="girdi" rows="2" maxlength="160" data-neden placeholder="Zorlandığın günlerde sana hatırlatılır">${esc(p.neden || '')}</textarea></div>
      <div class="eylem-alt"><button class="dugme tam" data-kaydet>Kaydet</button></div>`,
  });
  const sec = (sel, attr, fn) => sayfa.querySelectorAll(sel).forEach((x) => x.setAttribute('aria-pressed', fn(x)));
  // Böbrek: Protein hedefi satırı (UYARI_KARTLARI): "Denge önerisi / Doktorumun önerisi"; ikincisi cetvelle girilir
  let proteinSecim = p.proteinElle > 0 ? 'doktor' : 'denge';
  let proteinDeger = p.proteinElle > 0 ? p.proteinElle : null;
  const proteinAlan = sayfa.querySelector('[data-protein-alan]');
  const dengeProtein = () => { const hk = okuSayi(sayfa.querySelector('[data-hedef]')?.value) || p.hedefKilo || p.kilo; return Math.round(hk * 0.8); };
  async function proteinCiz() {
    proteinAlan.hidden = !p.saglik.bobrek;
    if (!p.saglik.bobrek) { proteinAlan.innerHTML = ''; return; }
    const dg = dengeProtein();
    const g = proteinSecim === 'doktor' ? (proteinDeger || dg) : dg;
    proteinAlan.innerHTML = `<div class="grup kk-protein">
      <div class="liste-ogesi">${simgeKutusu('et', 40)}<span class="esnek"><b>Protein hedefi</b><span>${proteinSecim === 'doktor' ? 'Doktorunun önerdiği miktar' : 'Böbrek için 0,8 g/kg, hedef kiloya göre'}</span></span><span class="kk-deger" data-protein-g>${sayi(g)}<small> g</small></span></div>
      <div class="liste-ogesi kk-protein-secim"><div class="kk-secim" role="group" aria-label="Protein hedefinin kaynağı"><button type="button" data-protein-secim="denge" aria-pressed="${proteinSecim === 'denge'}">Kiloa önerisi</button><button type="button" data-protein-secim="doktor" aria-pressed="${proteinSecim === 'doktor'}">Doktorumun önerisi</button></div></div>
      ${proteinSecim === 'doktor' ? '<div class="kk-protein-cetvel" data-protein-cetvel></div>' : ''}
    </div>`;
    if (proteinSecim === 'doktor') {
      const { cetvel, cetvelBagla } = await import('../cetvel.js');
      const yer = proteinAlan.querySelector('[data-protein-cetvel]');
      if (!yer) return;
      proteinDeger = g;
      yer.innerHTML = cetvel({ id: 'pr-protein', birim: 'g', min: 20, max: 250, adim: 1, deger: g, yon: 'yatay', etiket: 'Doktorunun önerdiği protein (g)' });
      cetvelBagla(yer, (_, v) => { proteinDeger = v; const y = proteinAlan.querySelector('[data-protein-g]'); if (y) y.firstChild.textContent = sayi(v); });
    }
  }
  proteinCiz();
  // Y-14: hız kartları formdaki boy, yaş, hedef, hareket ve sağlık seçimine göre; hamilelik / emzirmede (kayıt modu) boş
  const formKisi = () => {
    const oku = (k) => okuSayi(sayfa.querySelector(`[data-${k}]`)?.value);
    const yas = oku('yas'), boy = oku('boy'), hedef = oku('hedef');
    return { ...p, yas: yas >= YETISKIN_YAS && yas <= 100 ? yas : p.yas, boy: boy >= 120 && boy <= 230 ? boy : p.boy, hedefKilo: hedef >= 35 && hedef <= 350 ? hedef : p.hedefKilo };
  };
  let hizVeri = [], gorunenHiz = p.hiz;
  function hizCiz() {
    const kutu = sayfa.querySelector('[data-hiz-sec]'), yol = sayfa.querySelector('[data-hiz-yol]');
    if (gizle()) { kutu.innerHTML = ''; yol.innerHTML = ''; return; }
    hizVeri = hizKartVerisi(formKisi(), { kayitli: true });
    // Sınır seçili hızı başka bir hızla aynı yaptıysa onun yerine duran seçenek seçili görünür; kişinin kendi seçimi (p.hiz)
    // formda durur: yaşı ya da hedefi değiştirip geri alınca kaybolmaz
    gorunenHiz = hizGecerli(hizVeri, p.hiz);
    kutu.innerHTML = hizKartlari(hizVeri, gorunenHiz);
    yol.innerHTML = hizYoluCiz(hizVeri, gorunenHiz);
  }
  // 1202/ayar (Y8b): esnek hafta sonu. Kapalı varsayılan; engel varsa neden yazılır, yalnız "Kapalı" seçilebilir.
  let esnek = esnekSecimi(p);
  function esnekCiz() {
    const alan = sayfa.querySelector('[data-esnek-alan]');
    if (gizle()) { alan.innerHTML = ''; return; }
    const k = { ...formKisi(), hiz: gorunenHiz }, pl = plan(k), engel = esnekEngel(k, pl);
    const az = esnek ? esnekKesinti(esnek, k, pl) : 0;
    const not = engel ? `${ikon('kilit', 'k')}<span>${engel}</span>`
      : !esnek ? (esnekSecimi(p) ? 'Pazartesi kapanır.' : 'Hafta içi biraz az, cuma ve cumartesi biraz fazla; haftalık toplam aynı.')
        : `Pazartesiden perşembeye günde ${az} kcal az, cuma ve cumartesi ${az * 2} kcal fazla.${az < esnek ? ' Güvenlik sınırın nedeniyle daha küçük.' : ''}${esnek !== esnekSecimi(p) ? ' Pazartesi başlar.' : ''}`;
    alan.innerHTML = `<span class="etiket">Esnek hafta sonu</span>
      <div class="kk-secim" role="group" aria-label="Esnek hafta sonu">${[0, ...ESNEK.secenek].map((x) => `<button type="button" data-esnek="${x}" aria-pressed="${esnek === x}"${engel && x ? ' disabled' : ''}>${x ? `${x} kcal` : 'Kapalı'}</button>`).join('')}</div>
      <p class="${engel ? 'kilit-neden' : 'ikincil kucuk'}" data-esnek-not aria-live="polite">${not}</p>`;
  }
  const hesapCiz = () => { hizCiz(); esnekCiz(); };
  hesapCiz();
  sayfa.addEventListener('change', (e) => { if (e.target.matches('[data-yas], [data-boy], [data-hedef]')) setTimeout(hesapCiz, 300); }); // gecikme: alandan çıkaran dokunuş karttaysa kart yerinde kalsın
  function kayitGorunumu() {
    const k = !!gizle();
    sayfa.querySelectorAll('[data-kayit-gizle]').forEach((x) => { x.hidden = k; });
    const n = sayfa.querySelector('[data-kayit-not]'); if (n) n.hidden = !k;
  }
  sayfa.querySelector('[data-ad]').addEventListener('input', (e) => { sayfa.querySelector('.pr-harf').textContent = e.target.value.trim().charAt(0).toLocaleUpperCase('tr') || 'K'; });
  sayfa.querySelector('[data-hedef]')?.addEventListener('change', () => { if (proteinSecim === 'denge') proteinCiz(); });
  sayfa.addEventListener('click', (e) => {
    const ps = e.target.closest('[data-protein-secim]'); if (ps) { proteinSecim = ps.dataset.proteinSecim; proteinCiz(); return; }
    const c = e.target.closest('[data-cins]'); if (c) { p.cinsiyet = c.dataset.cins; sec('[data-cins]', 0, (x) => x === c); hesapCiz(); kayitGorunumu(); return; }
    const h = e.target.closest('[data-hiz]'); if (h) { if (h.disabled) return; p.hiz = gorunenHiz = +h.dataset.hiz; hizSecildi(sayfa, p.hiz, hizVeri); esnekCiz(); return; }
    const a = e.target.closest('[data-akt]'); if (a) { p.aktivite = +a.dataset.akt; sec('[data-akt]', 0, (x) => x === a); hesapCiz(); return; }
    const es = e.target.closest('[data-esnek]'); if (es) { if (es.disabled) return; esnek = +es.dataset.esnek; esnekCiz(); sayfa.querySelector(`[data-esnek="${esnek}"]`)?.focus({ preventScroll: true }); return; }
    const u = e.target.closest('[data-uyar]'); if (u) { p.uyarlanabilir = !p.uyarlanabilir; u.setAttribute('aria-pressed', p.uyarlanabilir); return; }
    const pt = e.target.closest('[data-protein-tam]'); if (pt) { p.proteinTam = !p.proteinTam; pt.setAttribute('aria-pressed', p.proteinTam); return; }
    const sg = e.target.closest('[data-saglik]'); if (sg) {
      p.saglik[sg.dataset.saglik] = !p.saglik[sg.dataset.saglik]; sg.setAttribute('aria-pressed', p.saglik[sg.dataset.saglik]);
      // Y2: insülinde "Hızlı" kapalı (hizCiz), böbrekte protein alanı
      hesapCiz();
      proteinCiz();
      kayitGorunumu();
      return;
    }
    if (!e.target.closest('[data-kaydet]')) return;
    const v = (k) => sayfa.querySelector(`[data-${k}]`).value;
    const yas = parseInt(v('yas'), 10), boy = okuSayi(v('boy')), hedef = okuSayi(v('hedef')), bas = okuSayi(v('bas'));
    if (!(yas >= YETISKIN_YAS && yas <= 100)) { bildir(`Yaş ${YETISKIN_YAS} ile 100 arasında olmalı`); return; }
    if (!(boy >= 120 && boy <= 230)) { bildir('Boyu cm olarak gir'); return; }
    if (!(hedef >= 35 && hedef <= 350)) { bildir('Hedef kiloyu kontrol et'); return; }
    // Diyetisyen denetimi P0-1: hedef kilo BKİ 18,5'in altına inmez; kilo zaten o sınırdaysa hedef şimdiki kilodan aşağı yazılamaz
    const hAlt = Math.min(hedefKiloAlt(boy), p.kilo);
    if (!kayitModu(p) && hedef < hAlt - 1e-9) { bildir(`Hedef kilo boyuna göre en az ${ondalik(hAlt)} kg olabilir`); return; }
    const dag = {};
    sayfa.querySelectorAll('[data-dag]').forEach((x) => { dag[x.dataset.dag] = parseInt(x.value, 10) || 0; });
    const dagTop = Object.values(dag).reduce((a, b) => a + b, 0);
    if (dagTop !== 100 || Object.values(dag).some((x) => x < 0)) { sayfa.querySelector('.pr-gelismis').open = true; bildir(`Öğün paylarının toplamı 100 olmalı (şu an ${dagTop})`); return; }
    // Kapalı ya da daha yavaş bir hızla aynı olan seçim ekranda görünen hızla kaydedilir; hiçbir zaman daha hızlısıyla değil
    if (!gizle()) { hizCiz(); p.hiz = Math.min(p.hiz, gorunenHiz); }
    const orucSuruyordu = !!store.get().oruc?.baslangic;
    store.guncelle((s) => {
      s.profil.ogunDagilim = dag;
      s.profil.saglik = { ...p.saglik, hamile: p.cinsiyet === 'k' && !!p.saglik.hamile };
      s.profil.neden = sayfa.querySelector('[data-neden]').value.trim().slice(0, 160);
      const kg = Number(sayfa.querySelector('[data-kontrol-gunu]')?.value);
      if (kg >= 0 && kg <= 6) s.profil.kontrolGunu = kg;
      Object.assign(s.profil, { ad: v('ad').trim().slice(0, 30), cinsiyet: p.cinsiyet, yas, boy, hedefKilo: hedef, hiz: p.hiz, aktivite: p.aktivite, uyarlanabilir: p.uyarlanabilir });
      if (bas >= 35 && bas <= 350) s.profil.baslangicKilo = bas;
      s.profil.proteinElle = p.saglik.bobrek && proteinSecim === 'doktor' && proteinDeger >= 20 && proteinDeger <= 250 ? proteinDeger : null;
      if (kademeVar) s.profil.proteinTam = !!p.proteinTam;
      if (esnek !== esnekSecimi(s.profil)) s.profil.esnek = esnekAyarla(s.profil.esnek, esnek);
    });
    // Sıra 0b (H1): kayıt moduna geçişte süren oruç durdurulur (store.js kayitDuzelt); kullanıcıya söylenir
    bildir(orucSuruyordu && !store.get().oruc?.baslangic ? 'Profil güncellendi. Aralıklı oruç durduruldu: hamilelik ve emzirmede önerilmez.' : 'Profil güncellendi');
    kapat();
  });
}

// ---------- Hesaplamalar ----------
function hesapAc() {
  const p = store.get().profil;
  const pl = plan(p);
  const kayit = !!pl.kayit; // Sıra 0: hamilelik / emzirme
  const b = bki(p.kilo, p.boy);
  const satir = (a, b2, c = '', cubuk = 0) => `<div class="liste-ogesi${cubuk ? ' hs-cubuklu' : ''}"${cubuk ? ` style="--oran:${(Math.min(1, cubuk / hsEn) * 100).toFixed(1)}%"` : ''}><span class="esnek"><b>${a}</b>${c ? `<span>${c}</span>` : ''}</span><span class="sag-deger">${b2}</span></div>`;
  const hsEn = Math.max(pl.tdeeFormul, pl.tdee || 0, pl.uyarlanabilir?.tdee || 0); // enerji çubuklarının ortak ölçeği
  // İç sayfa dili: satırda ad ve değer; formül, katsayı ve kaynak eşiği "Nasıl hesaplanır?" altında (hiçbiri silinmedi)
  const formul = (l) => ayrinti(`<ul class="ic-formul">${l.filter(Boolean).map(([ne, nasil]) => `<li><b>${ne}</b><span>${nasil}</span></li>`).join('')}</ul>`, 'Nasıl hesaplanır?');
  const u = pl.uyarlanabilir;
  sayfaAc({
    baslik: 'Hesaplamalar',
    sinif: 'as as-hesap',
    icerik: `
      ${kayit ? '' : p.saglik?.insulin ? insulinKarti() : ''}
      ${icGrup('Beden kitle indeksi', `
        <div class="hs-bki" style="--yer:${(Math.max(0, Math.min(1, (b - 15) / 30)) * 100).toFixed(1)}%"><span>BKİ</span><b>${ondalik(b)}</b><em>${bkiSinif(b).ad}</em>
          <div class="hs-olcek" aria-hidden="true"><i class="az"></i><i class="iyi"></i><i class="cok"></i><i class="yuksek"></i><u></u></div>
          <div class="hs-sinir" aria-hidden="true">${[18.5, 25, 30].map((x) => `<small style="left:${((x - 15) / 30 * 100).toFixed(1)}%">${ondalik(x)}</small>`).join('')}</div></div>
        ${satir('Sağlıklı aralık', `${sayi(bkiKilo(18.5, p.boy))}–${sayi(bkiKilo(24.9, p.boy))} kg`)}
        ${kayit ? '' : [25, 30, 35].filter((x) => b > x).map((x) => satir(`BKİ ${x} sınırı`, `${ondalikSabit(bkiKilo(x, p.boy))} kg`, `${ondalikSabit(p.kilo - bkiKilo(x, p.boy))} kg uzakta`)).join('')}
        ${formul([['BKİ', `${ondalikSabit(p.kilo)} kg ÷ (${iki(p.boy / 100)} m)²`], ['Sağlıklı aralık', 'BKİ 18,5–24,9']])}`,
      kayit ? `BKİ kas kütlesini ayırmaz. ${KAYIT.olcut}` : 'BKİ kas kütlesini ayırmaz.')}
      ${icGrup('Enerji', `
        ${satir('Dinlenme harcaması', `${sayi(pl.bmr)} kcal`, '', pl.bmr)}
        ${satir('Günlük harcama, formül', `${sayi(pl.tdeeFormul)} kcal`, '', pl.tdeeFormul)}
        ${u?.tdee ? satir('Günlük harcama, verinden', `${sayi(u.tdee)} kcal`, `Son ${u.sure} gün, güven ${guvenAdi(u.guven)}`, u.tdee) : ''}
        ${kayit ? '' : `${satir('Hedefte kullanılan', `${sayi(pl.tdee)} kcal`, pl.tdeeKaynak === 'formul' ? 'Formül' : pl.tdeeKaynak === 'karma' ? 'Formül ve verinin ortalaması' : 'Verinden ölçülen', pl.tdee)}
        ${satir('Günlük açık', `${sayi(pl.acik)} kcal`, `Haftada ~${ondalik(pl.haftalikKg)} kg`, pl.acik)}
        ${satir('Günlük hedef', `<span class="iyi">${sayi(pl.hedef)} kcal</span>`, pl.tabanaTakildi ? 'Güvenli alt sınırda' : '', pl.hedef)}`}
        ${formul([['Dinlenme', `${tire('Mifflin-St Jeor')}: 10×kilo + 6,25×boy − 5×yaş ${p.cinsiyet === 'k' ? '− 161' : '+ 5'}`], ['Günlük harcama', `Dinlenme × ${String(p.aktivite).replace('.', ',')} hareket katsayısı`],
    !kayit && ['Açık', '1 kg yağ ≈ 7.700 kcal'], !kayit && ['Hedef', 'Açık en fazla 1.000 kcal ve harcamanın %30’u']])}`,
      kayit ? `${KAYIT.cumle} ${KAYIT.not}` : '')}
      ${icGrup('Makrolar', `
        ${satir('Protein', `${pl.protein} g`, p.saglik?.bobrek ? (p.proteinElle > 0 ? 'Doktorunun önerdiği miktar' : 'Böbrek için sınırlı') : pl.proteinArtacak ? `${pl.proteinArtacak}. haftadan sonra artar` : '')}
        ${satir('Yağ', `${pl.yag} g`)}
        ${satir('Karbonhidrat', `${pl.karb} g`)}
        ${satir('Lif', `${pl.lif} g`)}
        ${satir('Su', `${ondalik(pl.su / 1000)} L`, p.suHedef ? 'Elle belirlendi' : '')}
        ${formul([['Protein', `${p.saglik?.bobrek ? (p.proteinElle > 0 ? 'Doktorunun önerdiği miktar' : 'Hedef kilo × 0,8 g') : `${ondalik(referansKilo(p))} kg referans × ${String(pl.proteinGKg).replace('.', ',')} g`}, ${sayi(pl.protein * 4)} kcal`],
    ['Yağ', `Kalorinin %28’i, ${sayi(pl.yag * 9)} kcal`], ['Karbonhidrat', `${kayit ? 'Protein ve yağ dışındaki kalori' : 'Kalan kalori'}, ${sayi(pl.karb * 4)} kcal`],
    ['Lif', p.cinsiyet === 'k' ? 'Kadında 25 g (EFSA, DSÖ)' : 'Erkekte 30 g (EFSA ve DSÖ en az 25 g der)'],
    ['Su', p.suHedef ? 'Elle belirlendi' : `Referans kilo ${ondalik(referansKilo(p))} kg × 35 ml (2–3,5 L), hareketli günlerde artar`],
    ['Referans kilo', kayit ? 'BKİ 27’ye karşılık gelen kiloyu aşmaz' : 'Hedefe yakın kilo; fazla yağ dokusu ek protein gerektirmez']])}`)}`,
  });
}

// ---------- 118/tema: Yemek tercihleri (asistanın not ettiği sevdiğin / istemediğin yemekler) ----------
// Veri mebraTarif.js'te (s.mebra.tercih); burada yalnız görünür ve "Tercihlerimi unut" ile silinir.
async function tercihAc() {
  const T = await import('../mebraTarif.js');
  const ciz = () => {
    const t = T.tercihOku();
    const ad = (k) => T.tarifBilgi(k)?.ad;
    const liste = (l, bos) => (l.map(ad).filter(Boolean).length
      ? `<div class="tr-adlar">${l.map(ad).filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : `<p>${bos}</p>`);
    return `<p class="ikincil">${ASISTAN_ADI} önerilerde bunlara bakar. ${hesapta() ? 'Telefonunda ve hesabında durur.' : 'Yalnız bu telefonda durur.'}</p>
      <section class="tr-kutu tr-sev"><h3>${simgeGlif('kalp', 28)}Sevdiklerin</h3>${liste(t.sev, 'Bir öneriye “bunu beğendim” de, buraya eklenir.')}</section>
      <section class="tr-kutu tr-sevme"><h3>${simgeGlif('ogun', 28)}Önerilmeyecekler</h3>${liste(t.sevme, 'Bir öneriye “bunu sevmem” de, bir daha önerilmez.')}</section>
      ${t.sev.length || t.sevme.length ? '<button class="dugme tehlike tam" data-tercih-unut>Tercihlerimi unut</button>' : ''}`;
  };
  const { sayfa, kapat } = sayfaAc({ baslik: 'Yemek tercihlerim', sinif: 'as as-yemek', icerik: `<div class="yigin" data-ic>${ciz()}</div>` });
  sayfa.addEventListener('click', async (e) => {
    if (!e.target.closest('[data-tercih-unut]')) return;
    if (!(await onayla('Sevdiğin ve istemediğin yemeklerin listesi silinecek.', { baslik: 'Tercihler unutulsun mu?', evet: 'Unut', tehlike: true }))) return;
    T.tercihUnut();
    kapat();
    bildir('Yemek tercihlerin unutuldu');
    store.guncelle(() => {});
  });
}

// ---------- Bilgi kartları ----------
import { hikayeAcId } from '../hikaye.js';
// Sıra 0: hamilelik / emzirmede kilo vermeye yönelik bilgi kartları listelenmez
// Sıra 0b (H4): yağ oranı, bel hedefi ve oruç konulu kartlar da (bilgi kartı "olcu": "bel küçülmeye devam eder";
// hikâyeler aralıklı oruç, yağ oranı, sözlükte vücut yağı ve bel / boy). Sözlük terimleri Yardım'da da süzülür.
// Sözlükteki "Hedefe yolculuk" ve "Enerji dengesi" de (Sıra 0'da hamile-yasak.mjs'te ulaşılmaz sayılıyordu; Yardım'dan açılıyordu).
export const KAYIT_DISI_KARTLAR = new Set(['hafta-sonu', 'plato', 'kucuk', 'kotu-gun',
  'olcu', 'zaman-kisitli', 'yag-orani', 'sozluk-vucutyagi', 'sozluk-belboy', 'sozluk-yolculuk', 'sozluk-denge']);
const bilgiKartlari = () => (kayitModu() ? BILGI_KARTLARI.filter((k) => !KAYIT_DISI_KARTLAR.has(k.id)) : BILGI_KARTLARI);
// Y-11: konu kutuları. Her karta kendi simgesi; okunan kutu soluk ve işaretli (okundu bilgisi hikâyenin son kartında yazılır).
export const BILGI_SIMGE = { kalori: 'alev', porsiyon: 'el', disarida: 'canta', 'kotu-gun': 'yenile', misafir: 'ortak', trend: 'kilo', protein: 'protein', 'sivi-kalori': 'bardak',
  yag: 'tencere', yuruyus: 'adim', uyku: 'oruc', olcu: 'olcu', tabak: 'ogun', ekmek: 'ekmek', 'su-aclik': 'su', 'hafta-sonu': 'haftalik', plato: 'hiz', tuz: 'tansiyon', lif: 'yaprak', aksam: 'takvimOnay', kucuk: 'program', doktor: 'rapor' };
export const bilgiKutusu = (k, okundu) => `<button class="konu-kutu${okundu ? ' okundu' : ''}" data-hikaye="${k.id}"${okundu ? ` aria-label="${esc(k.baslik)}, okundu"` : ''} style="--k1:${CIZIMLER[BILGI_SIMGE[k.id] || 'kartlar'].r1};--k2:${CIZIMLER[BILGI_SIMGE[k.id] || 'kartlar'].r2}">
  <span class="kn-ust">${simgeGlif(BILGI_SIMGE[k.id] || 'kartlar', 38)}<span class="kn-tik" aria-hidden="true">${ikon('tamam', 'k')}</span></span><b>${esc(k.baslik)}</b></button>`;
function kartlarAc() {
  const { sayfa } = sayfaAc({
    baslik: 'Bilgi kartları',
    sinif: 'tam-boy as as-kart',
    icerik: `<div class="konu-izgara">${bilgiKartlari().map((k) => bilgiKutusu(k, store.get().okunanHikayeler?.[k.id])).join('')}</div>`,
  });
  // Kart bitince kutu hemen işaretlenir. Genel data-hikaye dinleyicisi (js/hikaye.js) burada devreye girmez.
  sayfa.addEventListener('click', (e) => {
    const d = e.target.closest('.konu-kutu');
    if (!d) return;
    e.stopPropagation();
    hikayeAcId(d.dataset.hikaye, { onBitir: () => { bilgiKartiIsaretle(d.dataset.hikaye); d.classList.add('okundu'); d.setAttribute('aria-label', `${d.innerText.trim()}, okundu`); } });
  });
}

// ---------- Yemeklerim ----------
function yemeklerimAc() {
  const ciz = () => {
    const s = store.get();
    return `${s.ozel.length ? `<button class="dugme tam" data-yeni>${ikon('arti', 'k')} Yeni yemek</button>` : ''}
      ${s.ozel.length ? `<div class="yk-liste">${s.ozel.map((b) => `<button class="yk-satir" data-id="${esc(b.id)}">
        <span class="yk-yuz">${harfKutusu((b.ad || 'Y').trim().charAt(0).toLocaleUpperCase('tr'), 48)}</span><span class="esnek"><b>${esc(b.ad)}</b><span>${b.marka ? esc(b.marka) + ', ' : ''}100 g</span></span><span class="yk-kcal"><b>${sayi(b.k)}</b> kcal</span></button>`).join('')}</div>`
    : sofraBos({ foto: ['tarif/klasik-hafif', 'tarif/k/avokadolu-yumurta', 'tarif/k/muzlu-yulaf-pankek', 'tarif/k/cilekli-chia'], metin: 'Eklediğin yemekler burada durur.', eylem: 'data-yeni', dugme: 'Yeni yemek' })}`;
  };
  const { sayfa } = sayfaAc({ baslik: 'Yemeklerim', sinif: 'tam-boy as as-yemek', icerik: '<div data-ic class="yigin"></div>' });
  const ic = sayfa.querySelector('[data-ic]');
  ic.innerHTML = ciz();
  const kaldir = store.dinle(() => { if (ic.isConnected) ic.innerHTML = ciz(); else kaldir(); });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-yeni]')) { ozelYemekAc({}); return; }
    const b = e.target.closest('[data-id]');
    if (b) { const y = store.get().ozel.find((x) => x.id === b.dataset.id); if (y) ozelYemekAc({ duzenle: y }); }
  });
}

async function yukle() {
  if (yuklemeIstegi) {
    yuklemeIstegi.prompt();
    await yuklemeIstegi.userChoice.catch(() => {});
    yuklemeIstegi = null;
    return;
  }
  sayfaAc({
    baslik: 'Ana ekrana ekle', sinif: 'as as-gorunum',
    icerik: `<div class="yigin">
      <div class="rehber-adim"><span class="no">1</span><p>Chrome'da sağ üstteki <b>⋮</b> menüsüne dokun.</p></div>
      <div class="rehber-adim"><span class="no">2</span><p><b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>'yi seç.</p></div>
      <div class="rehber-adim"><span class="no">3</span><p>Kiloa artık ana ekranında; internet olmadan da açılır.</p></div>
    </div>`,
  });
}

// Y-18: Hakkında › "Hesap kaynakları (N)" katlanır listesi: [ne, kaynak (html)]
const HESAP_KAYNAKLARI = [
  ['BMR', tire('Mifflin-St Jeor') + ' (1990)'],
  ['Vücut yağı', 'ABD Donanması formülü (Hodgdon & Beckett, 1984)'],
  ['Bel/boy', 'Ashwell (2012)'],
  ['Bel/kalça', 'DSÖ (2008)'],
  ['Hareket', 'Ainsworth Compendium (2011)'],
  ['Protein', 'Morton ve ark. (2018)'],
  ['Besin değerleri', 'TürKomp, USDA FoodData Central'],
  ['Paketli ürünler', 'Open Food Facts (ODbL)'],
];

// Hesap yoksa hiçbir kayıt çıkmaz; hesap var, saklama onayı yoksa yalnız ad ve e-posta sunucudadır (js/uyelikMetin.js ile aynı söz)
const nereyeGider = () => `<p>${hesapta() ? 'Kayıtların bu cihazda durur, onayınla bir kopyası Avrupa’daki sunucuda hesabında saklanır.'
  : uyeMi() ? 'Kayıtların yalnız bu cihazda durur. Hesabın için adın ve e-postan Avrupa’daki sunucudadır.'
    : 'Bütün kayıtların yalnız bu cihazda durur. Hesap açar ve onay verirsen bir kopyası Avrupa’daki sunucuda saklanır.'}</p>
  <p>Fotoğrafların, Mebran’la konuşmaların, oruç ve Ramazan kayıtların hiçbir zaman sunucuya gitmez.</p>
  <p>Barkod okutunca ya da paketli ürün arayınca yalnız barkod numarası ya da arama kelimesi Open Food Facts’e gider.</p>`;

function hakkindaAc() {
  sayfaAc({
    baslik: 'Hakkında',
    sinif: 'as as-hakkinda',
    icerik: `
      <div class="hk-bas"><img class="marka-logo" src="${simgeYolu(store.get().profil.simge)}" data-logo alt=""><h2>Kiloa</h2><p>Kişisel Kilo Koçu</p><span>Sürüm ${SURUM}</span></div>
      <div class="hk-gizli"><img src="img/kart/kilit.webp" alt="" width="800" height="728" decoding="async"><p>Reklam yok, satış yok, kayıtların senin.</p></div>
      ${icGrup('Gizlilik', `
        <a class="liste-ogesi" href="privacypolicy.html" target="_blank" rel="noopener"><span class="esnek"><b>Gizlilik politikası</b></span>${ikon('sag', 'k')}</a>
        ${ayrinti(nereyeGider(), 'Ne, nereye gider?')}`)}
      ${icGrup('Uygulama', `
        <div class="liste-ogesi"><span class="esnek"><b>Bu cihazdaki sürüm</b></span><span class="ds-deger">${platform().ad}</span></div>
        <button class="liste-ogesi" data-neler-yeni><span class="esnek"><b>Neler yeni</b></span>${ikon('sag', 'k')}</button>
        <button class="liste-ogesi" data-foto-kaynak><span class="esnek"><b>Fotoğraf kaynakları</b></span>${ikon('sag', 'k')}</button>
        <details class="ic-ayrinti hk-kaynak"><summary><span class="esnek">Hesap kaynakları (${HESAP_KAYNAKLARI.length})</span>${ikon('sag', 'k')}</summary>
          <ul>${HESAP_KAYNAKLARI.map(([ne, kaynak]) => `<li><b>${ne}</b><span>${kaynak}</span></li>`).join('')}</ul></details>
        ${ayrinti('<p>Web sürümü ile Android uygulaması ayrı veri tutar; aynı telefonda birlikte kullanma. Geçerken eski sürümde <b>Yedek al</b>, yenisinde <b>Yedekten geri yükle</b>.</p>', 'Web’den Android uygulamasına geçiş')}`,
      'Kiloa tıbbi bir cihaz değildir; tanı ve tedavi için sağlık profesyoneline başvur.')}
      ${demoAcik() ? `<div class="kart duz"><p class="bolum-baslik">Tasarım incelemesi (gizli)</p>
        <p class="ikincil kucuk">Tüm kayıtların yerine 45 günlük örnek veri ya da ilk gün durumu yüklenir. Önce yedek al.</p>
        <div class="yigin" style="margin-top:var(--b-3)">
          <button class="dugme ikincil-d tam" data-demo="doldur">Demo veriyle doldur</button>
          <button class="dugme hayalet tam" data-demo="ilk">İlk gün durumuna getir</button>
          <button class="dugme tehlike tam" data-demo="temizle">Demo veriyi temizle</button>
        </div></div>` : ''}`,
    onAc: (sayfa, kapat) => sayfa.addEventListener('click', async (e) => {
      if (e.target.closest('[data-neler-yeni]')) { (await import('../surumNotlari.js')).nelerYeniAc(); return; }
      if (e.target.closest('[data-foto-kaynak]')) { (await import('../yemekGorsel.js')).fotoKaynaklariAc(); return; }
      const d = e.target.closest('[data-demo]');
      if (d) demoUygula(d.dataset.demo, kapat);
    }),
  });
}

// ---------- Demo veri (yalnızca ?demo=1) ----------
const demoAcik = () => /[?&]demo=1(&|$)/.test(location.search);
async function demoUygula(ne, kapat) {
  const metin = { doldur: 'Tüm kayıtların silinip 45 günlük demo veri yüklensin mi?', ilk: 'Tüm kayıtların silinip ilk gün durumuna dönülsün mü?', temizle: 'Tüm kayıtlar silinip kurulum ekranına dönülsün mü?' }[ne];
  if (!(await onayla(metin, { evet: 'Yükle' }))) return;
  const { demoVeri, ilkGunVeri, demoFotolar } = await import('../demo.js');
  const foto = await import('../foto.js');
  await foto.tumunuSil().catch(() => {});
  const tema = store.get().profil.tema;
  kapat();
  if (ne === 'temizle') { store.sifirla(); return; }
  const v = ne === 'doldur' ? demoVeri() : ilkGunVeri();
  if (tema) v.profil.tema = tema;
  store.iceAktar(JSON.stringify(v));
  if (ne === 'doldur') await demoFotolar(foto.fotoKaydet, [v.olcum[0].t, v.olcum[v.olcum.length - 1].t]).catch(() => {});
  ortak.gun = anahtar();
  bildir(ne === 'doldur' ? 'Demo veri yüklendi' : 'İlk gün durumu yüklendi');
}

// ---------- Güncelleme (yalnızca APK) ----------
async function guncellemeDenetle() {
  if (!depoAyarli()) { bildir('Güncelleme deposu ayarlanmamış (js/surum.js, DEPO)'); return; }
  bildir('Denetleniyor…');
  let son;
  try { son = await sonSurum(); } catch { bildir('Bağlantı kurulamadı; internetini kontrol et'); return; }
  if (!son) { bildir('Henüz yayınlanmış bir sürüm yok'); return; }
  if (surumKarsilastir(son.surum, SURUM) <= 0) { bildir(`En güncel sürümü kullanıyorsun (${SURUM})`); return; }
  const { sayfa, kapat } = sayfaAc({
    baslik: `Yeni sürüm: ${son.surum}`, sinif: 'as as-program',
    icerik: `<p class="ikincil">Yüklü sürüm ${SURUM}. Verilerin korunur; yine de önce yedek al.</p>
      ${son.not ? `<div class="kart duz"><p class="kucuk" style="white-space:pre-line">${esc(son.not.slice(0, 800))}</p></div>` : ''}
      <button class="dugme tam" data-indir>${ikon('indir', 'k')} Uygulamayı indir</button>
      <p class="ikincil kucuk">İnince dosyaya dokun, “Güncelle”yi seç.</p>`,
  });
  sayfa.querySelector('[data-indir]').onclick = () => { kapat(); location.href = son.apk || son.sayfa; };
}

// ---------- Hatırlatmalar ----------
const HT_SIMGE = { tarti: 'kilo', ogle: 'ogun', aksam: 'oruc', haftalik: 'haftalik', olcu: 'olcu', su: 'su' };
export async function hatirlatmaAc() {
  if (iphoneWeb() && !webBildirimVar()) { (await import('../takvimHatirlat.js')).takvimHatirlatAc(); return; } // iPhone'da push yoksa Takvim'le; Mebran'dan açılınca da
  const web = webBildirimVar(), destek = bildirimDestegi() || web;
  const I = await import('../izin.js');
  await I.stil();
  const iz = I.hatirlatmaIzinAdi(), kapaliyken = iz === 'sunucu'; // web'de uygulama kapalıyken de gelebiliyor mu
  const W = web ? await import('../webBildirim.js') : null, rozet = !!W?.sayiVar();
  let izin = destek ? await I.izinDurumu(iz) : 'yok';
  const ay = hatirlatmaAyarlari();
  // Akıllı hatırlatma: yalnız öğle ve akşam öğrenir. kayit: saklanacak ayar; gosterilen: ekranda yazan saat (öğrenilmiş olabilir)
  const ogrenen = Object.keys(OGRENME.aralik), ogrenilen = ogrenilenSaatler();
  const kayit = Object.fromEntries(ogrenen.map((id) => [id, ay[id]])), gosterilen = Object.fromEntries(ogrenen.map((id) => [id, ay[id].saat]));
  const bildirimAcik = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';
  const anahtarSatiri = (simge, ad, nitelik, acik, alt) => `<div class="hatirlatma-satir ht-satir">${simgeKutusu(simge, 40)}<b class="ht-genis">${ad}</b>
          <label class="anahtar-dugme"><input type="checkbox" role="switch" ${nitelik} ${acik ? 'checked' : ''} aria-label="${ad}"><span></span></label><p class="ht-alt">${alt}</p></div>`;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Hatırlatmalar',
    sinif: 'tam-boy as as-hatirlatma',
    icerik: `
      <div class="ht-gun" data-ht-gun aria-hidden="true"></div>
      ${(web && !kapaliyken) || !destek ? '<p class="ikincil kucuk ht-apk">Kiloa bu tarayıcıda açıkken gelir.</p>' : ''}
      <div data-ht-izin></div>
      <div class="ht-liste">${HATIRLATMALAR.map((h) => `
        <div class="hatirlatma-satir ht-satir" data-ht="${h.id}">
          ${simgeKutusu(HT_SIMGE[h.id], 40)}<b>${h.ad}</b>
          ${h.id === 'su' ? '' : saatGirdi({ deger: ay[h.id].saat, attr: `data-saat="${h.id}"`, etiket: `${h.ad} saati`, sinif: 'saat-girdi' })}
          <label class="anahtar-dugme"><input type="checkbox" role="switch" data-h="${h.id}" ${ay[h.id].acik ? 'checked' : ''} aria-label="${h.ad}"><span></span></label>
          <p class="ht-alt">${h.acik}</p>
          ${h.id === 'su' ? `<div class="ht-su" data-ht-su ${ay.su.acik ? '' : 'hidden'}><div class="satir su-araligi" style="gap:var(--b-2)">${saatGirdi({ deger: ay.su.bas, attr: 'data-su-bas', etiket: 'Başlangıç' })}${saatGirdi({ deger: ay.su.bit, attr: 'data-su-bit', etiket: 'Bitiş' })}<select class="girdi" data-su-aralik aria-label="Aralık">${[1, 2, 3].map((n) => `<option value="${n}" ${ay.su.aralik === n ? 'selected' : ''}>${n} saatte bir</option>`).join('')}</select></div></div>` : ''}
        </div>`).join('')}
        <div class="hatirlatma-satir ht-satir">
          ${simgeKutusu('ampul', 40)}<b class="ht-genis">Kayıtlarımdan öğren</b>
          <label class="anahtar-dugme"><input type="checkbox" role="switch" data-ht-akilli ${store.get().hatirlatmaAkilli === true ? 'checked' : ''} aria-label="Kayıtlarımdan öğren"><span></span></label>
          <p class="ht-alt">Öğle ve akşam, yazdığın saate göre</p>
        </div>
        ${kapaliyken ? anahtarSatiri('zil', 'Kapalıyken de gelsin', 'data-ht-sunucu', izin === 'acik', 'Kayıtların telefonunda kalır') : ''}
        ${rozet ? anahtarSatiri('takvimOnay', 'Simgede sayı', 'data-ht-sayi', bildirimAcik() && !!store.get().simgeSayi, 'Bugün kalan işin, uygulamayı açmadan') : ''}</div>
      ${iphoneWeb() ? '<button type="button" class="metin-dugme" data-ht-takvim>Takvimden gelsin</button>' : ''}
      ${destek && !web ? '<button type="button" class="metin-dugme" data-ht-gec>Geç mi geliyor?</button>' : ''}
      <div class="yapiskan-alt"><button class="dugme tam" data-kaydet>Kaydet</button></div>`,
  });
  const akilliMi = () => sayfa.querySelector('[data-ht-akilli]').checked;
  const saatTazele = () => {
    const akilli = akilliMi();
    const etkin = etkinAyarlar({ ...store.get(), hatirlatmaAkilli: akilli, hatirlatma: kayit });
    for (const id of ogrenen) {
      const g = sayfa.querySelector(`[data-saat="${id}"]`);
      const degisti = saatOku(g, gosterilen[id]) !== gosterilen[id];
      if (!degisti && saatDuzelt(g.value) !== null) g.value = gosterilen[id] = etkin[id].saat; // geçersiz yazı yerinde kalır (Sıra 2 / E1)
      const alt = sayfa.querySelector(`[data-ht="${id}"] .ht-alt`);
      if (!akilli) alt.textContent = HATIRLATMALAR.find((x) => x.id === id).acik;
      else if (degisti || elleMi(id, kayit[id])) alt.innerHTML = `Saati sen seçtin.${ogrenilen[id].saat ? ` <button type="button" class="hikaye-bag" data-ogren="${id}">Kayıtlarımdan öğren</button>` : ''}`;
      else alt.textContent = etkin[id].ogrenildi ? 'Kayıtlarından öğrenildi' : `Öğrenmek için ${OGRENME.enAz} günlük kayıt gerek`;
    }
  };
  // Günün yayı: açık hatırlatmalar saatinde durur, su aralığı yayın üstünde mavi
  const gunCiz = () => {
    const dk = (el, v) => { const [s, d] = saatOku(el, v).split(':').map(Number); return s + d / 60; };
    const acik = (id) => sayfa.querySelector(`[data-h="${id}"]`).checked;
    const nokta = (h) => { const o = Math.max(0, Math.min(1, (h - 5) / 19)); return [24 + o * 316, 104 - Math.sin(Math.PI * o) * 78]; };
    const yay = (a, b) => `M${Array.from({ length: 41 }, (_, i) => nokta(a + ((b - a) * i) / 40).map((v) => v.toFixed(1)).join(' ')).join('L')}`;
    const su = acik('su') ? [dk(sayfa.querySelector('[data-su-bas]'), '10:00'), dk(sayfa.querySelector('[data-su-bit]'), '20:00')] : null;
    sayfa.querySelector('[data-ht-gun]').innerHTML = `<svg viewBox="0 0 364 136"><path class="hg-yay" d="${yay(5, 24)}"/>${su && su[1] > su[0] ? `<path class="hg-su" d="${yay(...su)}"/>` : ''}
      ${HATIRLATMALAR.filter((h) => h.id !== 'su' && acik(h.id)).map((h) => { const [x, y] = nokta(dk(sayfa.querySelector(`[data-saat="${h.id}"]`), ay[h.id].saat)); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${CIZIMLER[HT_SIMGE[h.id]].r2}"/>`; }).join('')}
      ${[6, 12, 18, 24].map((h) => `<text x="${nokta(h)[0].toFixed(1)}" y="132" text-anchor="${h === 24 ? 'end' : 'middle'}">${String(h).padStart(2, '0')}:00</text>`).join('')}</svg>`;
  };
  // İzin kapalıysa tek satır; açmak kişinin dokunuşuyla. Sistem artık sormuyorsa İzinler ekranı ayara götürür.
  const izinCiz = () => { sayfa.querySelector('[data-ht-izin]').innerHTML = destek && !kapaliyken && izin !== 'acik' && izin !== 'yok' && (izin === 'ayar' || I.cevap('bildirim') === 'hayir') ? `<div class="iz-serit">${simgeKutusu('zil', 36)}<span>Bildirim kapalı</span><button type="button" class="dugme kucuk-d ikincil-d" data-ht-ac>Aç</button></div>` : ''; };
  // Kapatınca sunucudaki adres ve saatler hemen silinir; açınca önce ne gittiği yazan pencere çıkar
  async function sunucuAnahtari(d) {
    if (!d.checked) { I.cevapYaz('sunucu', false); izin = await I.izinDurumu(iz); W.webPlanla(); return; }
    if (izin === 'ayar') { d.checked = false; bildir(I.tarayiciYolu('bildirim')); return; }
    const v = await I.izinAc('sunucu');
    izin = await I.izinDurumu(iz); d.checked = v; if (v) bildirimAcildi();
  }
  async function sayiAnahtari(d) {
    if (d.checked && !bildirimAcik()) {
      if (Notification.permission === 'denied') { d.checked = false; bildir(I.tarayiciYolu('bildirim')); return; }
      d.checked = await I.izinIste('bildirim');
    }
    W.sayiAyarla(d.checked);
  }
  izinCiz();
  saatTazele();
  gunCiz();
  sayfa.addEventListener('change', (e) => {
    if (e.target.matches('[data-ht-sunucu]')) { sunucuAnahtari(e.target); return; }
    if (e.target.matches('[data-ht-sayi]')) { sayiAnahtari(e.target); return; }
    if (e.target.matches('[data-ht-akilli], [data-saat]')) saatTazele();
    if (e.target.matches('[data-h="su"]')) sayfa.querySelector('[data-ht-su]').hidden = !e.target.checked;
    gunCiz();
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-ht-takvim]')) { kapat(); setTimeout(() => import('../takvimHatirlat.js').then((m) => m.takvimHatirlatAc()), 260); return; }
    if (e.target.closest('[data-ht-gec]')) { kapat(); setTimeout(() => import('../izinEkran.js').then((m) => m.izinlerAc()), 260); return; }
    if (e.target.closest('[data-ht-ac]')) {
      if (izin === 'ayar') { if (web) bildir(I.tarayiciYolu('bildirim')); else import('../yonlendir.js').then((m) => m.yonlendir('bildirim')); return; }
      const v = await I.izinIste('bildirim');
      izin = v ? 'acik' : await I.izinDurumu('bildirim');
      if (v) bildirimAcildi();
      izinCiz();
      return;
    }
    const o = e.target.closest('[data-ogren]')?.dataset.ogren;
    if (o) { kayit[o] = ogrenmeyeDon(o, kayit[o]); const g = sayfa.querySelector(`[data-saat="${o}"]`); g.value = gosterilen[o]; saatIsaretle(g, false); saatTazele(); gunCiz(); return; }
    if (!e.target.closest('[data-kaydet]')) return;
    const gecersiz = saatGecersiz(sayfa);
    if (gecersiz) { gecersiz.closest('[data-ht-su]')?.removeAttribute('hidden'); gecersiz.focus(); return; } // Sıra 2 / E1: geçersiz saatle eski saate sessizce kurulmaz; ipucu görünür, alan odaklanır
    const yeni = {};
    for (const x of HATIRLATMALAR) {
      const acik = sayfa.querySelector(`[data-h="${x.id}"]`).checked;
      yeni[x.id] = x.id === 'su'
        ? { acik, bas: saatOku(sayfa.querySelector('[data-su-bas]'), '10:00'), bit: saatOku(sayfa.querySelector('[data-su-bit]'), '20:00'), aralik: +sayfa.querySelector('[data-su-aralik]').value || 2 }
        : kayit[x.id] ? { ...saatKaydi(kayit[x.id], gosterilen[x.id], saatOku(sayfa.querySelector(`[data-saat="${x.id}"]`), gosterilen[x.id])), acik }
          : { acik, saat: saatOku(sayfa.querySelector(`[data-saat="${x.id}"]`), ay[x.id].saat) };
    }
    const akilli = akilliMi();
    // İlk kez kaydedende telefonun penceresi bir kez açılır (dokunuşun içinde); hayır diyene Kaydet bir daha sormaz
    const soz = destek && izin === 'sor' && I.cevap('bildirim') !== 'hayir' && I.cevap(iz) !== 'hayir' && Object.values(yeni).some((x) => x.acik) ? () => I.izinAc(iz) : null, hemen = soz && !kapaliyken ? soz() : null;
    store.guncelle((s) => { s.hatirlatma = yeni; s.hatirlatmaAkilli = akilli; });
    kapat();
    if (!destek) { bildir('Kaydedildi'); return; }
    const verildi = izin === 'acik' || await (hemen || (soz && new Promise((r) => setTimeout(r, 260)).then(soz)));
    if (!verildi && !(web && bildirimAcik())) { bildir('Kaydedildi. Bildirim kapalı.'); return; }
    if (web) await bildirimAcildi(); else await planla();
    if (kapaliyken && izin !== 'yok' && I.cevap('sunucu') === 'evet' && Object.values(yeni).some((x) => x.acik) && !(await W.pushSonucu())) { bildir('Kaydedildi. Sunucuya ulaşamadım, birazdan yeniden deneyeceğim.'); return; }
    bildir('Hatırlatmalar kuruldu');
  });
}

// ---------- Health Connect (js/hcEkran.js, tembel) ----------
function hcAc() {
  const s = store.get();
  // Bağlıyken bağlantının ekranı; değilken saat seçimi ve adımlar
  if (hcBagli() || s.telAdim?.acik) import('../hcEkran.js').then((m) => m.hcAc());
  else import('../saatEkran.js').then((m) => m.saatBaglaAc());
}

// ---------- Yardım ----------
const TERIM_SIMGE = { kcal: 'alev', protein: 'protein', karbonhidrat: 'ekmek', yag: 'tencere', harcama: 'hiz', makro: 'ogun', trend: 'grafik', bki: 'kilo', yolculuk: 'baslangic', denge: 'modlar',
  seker: 'bardak', suhedef: 'su', adimhedef: 'adim', vucutyagi: 'olcu', foto: 'kamera', kuvvet: 'spor', tibbi: 'kalpAcil', belboy: 'aski' };
function yardimAc() {
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Yardım',
    sinif: 'as as-yardim',
    icerik: `
      <button class="yd-tur" data-tur-yeniden>${kure('b')}<b>${ASISTAN_ADI} ekranı gezdirsin</b>${ikon('sag', 'k')}</button>
      <div><p class="bolum-baslik">Terimler</p><div class="yd-izgara">${Object.entries(SOZLUK).filter(([id]) => !(kayitModu() && KAYIT_DISI_KARTLAR.has('sozluk-' + id))).map(([id, t]) => `
        <button class="yd-terim" data-sozluk="${id}" style="--k1:${CIZIMLER[TERIM_SIMGE[id] || 'kartlar'].r1};--k2:${CIZIMLER[TERIM_SIMGE[id] || 'kartlar'].r2}">${simgeGlif(TERIM_SIMGE[id] || 'kartlar', 26)}<b>${esc(t.baslik)}</b></button>`).join('')}</div></div>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-tur-yeniden]')) { kapat(); setTimeout(() => globalThis.dispatchEvent(new CustomEvent('kiloa:mebranTur', { detail: { ekran: 'bugun' } })), 300); return; }
    const z = e.target.closest('[data-sozluk]');
    if (z) soruAc(z.dataset.sozluk);
  });
}

function gorunumAc() {
  const t = store.get().profil.tema || 'koyu';
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Görünüm',
    sinif: 'as as-gorunum',
    icerik: `<div class="gr-temalar" role="radiogroup" aria-label="Tema">${TEMALAR.map((x) => `<button class="gr-tema" role="radio" aria-checked="${x.id === t}" data-tema="${x.id}">
        <span class="gr-ornek gr-${x.id}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>${x.ad}</b>${x.id === 'sistem' ? '<small>Telefonun ayarına uyar</small>' : ''}</button>`).join('')}</div>
      <p class="bolum-baslik">Uygulama simgesi</p>
      <div class="simge-secim" role="radiogroup" aria-label="Uygulama simgesi" data-simgeler>${simgeSecimHtml()}</div>
      <p class="ikincil kucuk">${yerel() ? 'Kısayol kaybolursa uygulama çekmecesinden yeniden ekle.' : 'Ana ekran simgesi yalnız Android uygulamasında değişir.'}</p>`,
  });
  sayfa.addEventListener('click', async (e) => {
    const sm = e.target.closest('[data-simge]');
    if (sm) {
      const id = sm.dataset.simge;
      store.guncelle((s) => { s.profil.simge = id; });
      sayfa.querySelector('[data-simgeler]').innerHTML = simgeSecimHtml();
      const ai = eklenti('AppIcon');
      if (ai) { try { await ai.set({ ad: id }); bildir('Ana ekran simgesi değişiyor'); } catch { bildir('Simge değiştirilemedi'); } } else bildir('Simge seçildi');
      // Z1b: alias değişimi oturunca (kısa gecikmeyle) kısayolları yenile; açılışta da yeniden kurulur
      if (ai) setTimeout(() => import('../kisayol.js').then((m) => m.kisayollariKur()).catch(() => {}), 1500);
      return;
    }
    const b = e.target.closest('[data-tema]');
    if (!b) return;
    store.guncelle((s) => { s.profil.tema = b.dataset.tema; });
    kapat();
  });
}

function simgeSecimHtml() {
  const sec = simgeId(store.get().profil.simge);
  return SIMGELER.map((x) => `<button class="simge-kart" role="radio" aria-checked="${x.id === sec}" aria-label="${x.ad}: ${x.aciklama}" data-simge="${x.id}">
    <span class="simge-onizleme"><img src="${simgeYolu(x.id, 'android-yuvarlak.png')}" alt="" width="72" height="72">${x.id === sec ? `<span class="simge-onay">${ikon('tamam', 'k')}</span>` : ''}</span>
    <b>${x.ad}</b></button>`).join('');
}

// ---------- Hesap verme ortağı (SIRADA 1): isteğe bağlı, varsayılan kapalı ----------
function ortakAc() {
  const o = { acik: false, ad: '', ...(store.get().profil.ortak || {}) };
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Hesap verme ortağı',
    sinif: 'as as-ortak',
    icerik: `
      <div class="ot-ust">${harfKutusu(((store.get().profil.ad || 'D').trim().charAt(0) || 'D').toLocaleUpperCase('tr'), 72)}${simgeKutusu('ortak', 72)}<p>Haftalık özetini bir yakınınla paylaş.</p></div>
      <div class="liste"><label class="anahtar-satir liste-ogesi"><span class="esnek"><b>Pazartesi özetimi paylaş</b><span>Özette “Ortağına gönder” düğmesi çıkar</span></span>
        <span class="anahtar-dugme"><input type="checkbox" data-ortak-acik ${o.acik ? 'checked' : ''}><span></span></span></label></div>
      <div class="alan"><label for="ortak-ad">Ortağının adı (isteğe bağlı)</label><input class="girdi" id="ortak-ad" data-ortak-ad maxlength="24" value="${esc(o.ad)}" placeholder="Ör. Ayşe"></div>
      <p class="ic-not">Yalnız kilo trendi, kayıt günü ve bel değişimi gider; gönderen sensin.</p>
      <button class="dugme tam" data-ortak-kaydet>Kaydet</button>`,
  });
  sayfa.querySelector('[data-ortak-kaydet]').addEventListener('click', () => {
    const acik = sayfa.querySelector('[data-ortak-acik]').checked;
    const ad = sayfa.querySelector('[data-ortak-ad]').value.trim().slice(0, 24);
    store.guncelle((s) => { s.profil.ortak = { acik, ad }; });
    kapat();
    bildir(acik ? 'Haftanın özetinde "Ortağına gönder" çıkacak' : 'Hesap verme ortağı kapalı');
  });
}
