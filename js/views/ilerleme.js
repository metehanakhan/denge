// İlerleme: kilo trendi, tahmin, uyarlanabilir harcama, kalori geçmişi, ölçü grafikleri.
import { simgeKutusu } from '../simgeler.js';
import { store, anahtar, gunEkle, gunFarki } from '../store.js';
import { kocKarti } from '../kocKarti.js';
import { sayacDegeri, eklenenSeker, hareketGorunumu, ogrenmeIlerleme, ogrenmeCumlesi, OGRENME_EKSIK } from '../calc.js';
import { plan, trend, haftalikHiz, tahmin, uyarlanabilirTdee, gunToplam, tdeeFormul, sonOlcumler, hallYolu, tamamlanmis, kiloKoridoru, hizliKayip } from '../calc.js';
import { BOLGELER, KAYIT } from '../content.js';
import { ortak } from '../ortak.js';
import { ikon, esc, sayi, ondalik, isaretli, tarihYaz, tarihNesne, gunKisa, mezura, ondalikSabit, guvenAdi } from '../ui.js';
import { bolgeCizgi, gunDagilimi, dengeSeridi, hedefKutulari, inceCubuklar, grafikBasi, lejant, donemSecici, degerlerBag, grafikYerlestir, grafikBagla, DONEM_GUN, sayiYaz, RENK, ayGecisliEtiketler, gunEtiketi } from '../charts.js';
import { tartiNoktalari, kiloMetinleri, kiloCipi } from '../charts.js';
import { kiloOzeti, kaloriBandi, ogrenmeHaftasi, harcamaHaftalari, esnekFark } from '../calc.js';
import { sorDugmesi } from '../mebranGiris.js'; // 118/tema: asistana bağlama uygun giriş
// 118/tema: alt sekmeye göre asistana hazır soru (asistanın tanıdığı kalıplar, js/mebra.js ORNEKLER)
export const SEKME_SORUSU = { ozet: 'Haftam nasıl geçti?', kilo: 'Kilom nasıl gidiyor?', beslenme: 'Protein nereden alırım?', vucut: 'Ne zaman küçülürüm?' };
import { tartiAc } from '../sayfalar.js';
import { beslenmeKalitesi, tabakKarti, cesitlilikKarti, proteinDagilimi } from '../beslenmeKalite.js';
import { uykuTartiVerisi, uykuTartiKarti, uykuTartiGrafigi } from '../uykuTarti.js'; // Diyetisyen denetimi: yenilikler
// 119/ilerleme: kilo grafiği İlerleme'ye özgü (ortak bolgeCizgi'ye dokunulmadı); (?) düğmeleri kaldırıldı
import { kiloTrendGrafigi, kaloriCubuklari, harcamaCizgisi } from '../ilerlemeGrafik.js';
import { rozetRafi, rozetKutla, rozetlerAc, rozetDokun } from '../rozet.js';
import { tutarlilikKarti, takvimAc } from '../kayitTakvim.js'; // ANA_PLAN §5 madde 4 ve 5
import { formFarki, kasKoruma, formZamani } from '../saglik.js';
import { nabizDususu } from '../hcVeri.js';
import { platoKarti, icgoruKarti, kocTiklama } from '../kocEkran.js';
import { beklentiAraligi } from '../koc.js';
// Z2: sekmeler ve sekmelerle gelen yeni kartlar (yerleşim burada değil, js/ilerlemeSekme.js'te)
import { sekmeOku, sekmeYaz, sekmeGecerli, sekmeCubugu, sekmeIcerigi, kocNotlari, SEKMELER, kiloOzetKarti, kiloOzetCiz, yolculukKarti, buHaftaVerisi, buHaftaKarti, haftaOlcusuSec,
  proteinOrtalamasi, proteinKarti, olcuDegisimleri, olcuRozetKarti, haftaPaylasVerisi, haftaPaylasAc } from '../ilerlemeSekme.js';

// Ö-10: seçilen grafik dönemi hatırlanır (profil.grafikDonem); uygulama kapanıp açılınca da kalır
let kiloDonem = '3A', kiloKaydir = 0;
let olcuDonem = '6A', olcuKaydir = 0;
const donemOku = (ad, varsayilan) => { const d = store.get().profil.grafikDonem?.[ad]; return Object.hasOwn(DONEM_GUN, d ?? '') ? d : varsayilan; };
const donemYaz = (ad, d) => store.sessiz((x) => { x.profil.grafikDonem = { ...(x.profil.grafikDonem || {}), [ad]: d }; });
let olcuBolge = 'bel';
let tumListe = false;
let tumNsv = false;
let tumOlcuRozet = false; // Z2 / Ö-07: ölçü değişim rozetinde bütün bölgeler
const TARTI_KISA = 10;
const NSV_KISA = 2; // metin standardı (18 Aralık): önce 2 satır, tamamı "Tümü" ile
// K8 metin diyeti: ayrıntı kartları (çay ve ekmek, ölçü değişimi, tartı geçmişi) kapalı gelir; açılanlar oturum boyunca açık kalır
const acikAyrinti = new Set();
function ayrintiKart(id, { ikonAd = '', baslik, deger = '', sinif = '', veri = '' }, govde) {
  return `<details class="kart genis ayrinti-kart${sinif ? ' ' + sinif : ''}" data-ayrinti="${id}" ${veri}${acikAyrinti.has(id) ? ' open' : ''}>
    <summary class="kart-bas">${ikonAd ? ikon(ikonAd) : ''}<h2>${baslik}</h2>${deger ? `<span class="sag ikincil kucuk">${deger}</span>` : ''}${ikon('sag', 'k ayrinti-ok')}</summary>
    <div class="ayrinti-ic">${govde}</div>
  </details>`;
}

export function render(kok) {
  const s = store.get();
  kiloDonem = donemOku('kilo', '3A'); olcuDonem = donemOku('olcu', '6A');
  const p = s.profil;
  const pl = plan(p);
  const tr = trend();
  const bugun = anahtar();
  if (ortak.parametre('tarti')) setTimeout(() => tartiAc(bugun, s.tarti.find((x) => x.t === bugun)?.kg ?? null), 50);
  // Z2: #/ilerleme?sekme=kilo doğrudan o sekmeyi açar ve seçimi hatırlar
  const pSekme = ortak.parametre('sekme');
  if (sekmeGecerli(pSekme)) sekmeYaz(pSekme);
  const sekme = sekmeOku(s);

  const son = tr[tr.length - 1];
  const bas = p.baslangicKilo || s.tarti[0]?.kg;
  const th = tahmin();
  // Sıra 0: hamilelik / emzirmede (kayıt modu) hedefe yolculuk, varış, kilo koridoru, enerji dengesi ve kas koruma yok
  const kayit = !!pl.kayit;

  // Kilo (GRAFIK.md kart 1): tartılar doğrusal parçalarla, arkada modelin beklediği yol (koridor), dönem seçici
  const kp = kiloPenceresi(s, bugun);
  const kNok = s.tarti.filter((x) => x.t >= kp.bas && x.t <= kp.bit).map((x) => ({ t: x.t, y: x.kg }));
  const kor = kiloKoridoru(p, s, kp.bas, kp.bit);
  const sonT = kNok.at(-1);
  const korSon = sonT && kor ? kor.find((k) => k.t === sonT.t) : null;
  // İnceleme 3, madde 3 (ortak kural calc.js kiloOzeti): ilk hafta tartı noktaları, çizgi, bant ve durum yok; sonra soluk
  // noktalar + trend çizgisi, y ekseni yalnız veriden (koridor kırpılır), sağ üstte haftalık değişim çipi
  const kOz = kiloOzeti(s, { bugun, bas: kp.bas, bit: kp.bit });
  const kMet = kiloMetinleri(kOz);
  const ilkHafta = !!kOz?.ilkHafta;
  const kDurum = korSon && !ilkHafta ? (sonT.y > korSon.ust ? ['Beklenenden yavaş', 'ust'] : sonT.y < korSon.alt ? ['Beklenenden hızlı', 'alt'] : ['Beklenen aralıkta', 'aralik']) : null;
  const kGun = kNok.length ? gunFarki(kNok[0].t, kp.bit) + 1 : 0;
  // İnceleme 1, madde 8: "Beklenenden hızlı" tek başına uyarı değildir; hızlı kayıp uyarısı (≥ %1,5/hafta, 3 hafta) yoksa
  // durum yazısı nötr (metin rengi), noktalar mor kalır. Uyarı varsa mor yazı + koç kartına bağlantı.
  const hizliUyari = kDurum?.[1] === 'alt' && !!hizliKayip(bugun, s);
  const hizliNot = hizliUyari || (kDurum?.[1] === 'alt' && p.hizYavasla && gunFarki(p.hizYavasla.tarih, bugun) < 7);
  const kDurumRenk = kDurum?.[1] === 'alt' && !hizliUyari ? 'metin' : kDurum?.[1];
  // 119/ilerleme: sağ blokta beklenen aralığın sayıları yerine hedefe kalan; hedef kilo görünen aralığa yakınsa grafikte
  // kesikli çizgi. Noktalar durum rengi almaz (durum başta yazılı), lejant yalnız çizimde olanlar.
  const hedefK = !kayit && p.hedefKilo ? p.hedefKilo : null;
  const sonTrendK = kOz?.noktalar.at(-1)?.trend ?? kOz?.trend;
  const kalanK = hedefK && sonTrendK != null && sonTrendK - hedefK >= 0.1 ? sonTrendK - hedefK : null;
  const kiloKart = `
    <section class="kart genis g-kart ilerleme-kilo" data-tur="kilo">
      ${ilkHafta ? grafikBasi({ baslik: 'Kilo', deger: kMet.deger, birim: 'kg', aciklama: kMet.alt })
        : grafikBasi({ baslik: 'Kilo', donem: kMet?.cip && !kiloKaydir ? kiloCipi(kMet) : kGun ? `son ${kGun} gün` : '', deger: sonT ? ondalikSabit(sonT.y) : '—', birim: 'kg',
          aciklama: sonT ? `trend ${ondalikSabit(sonTrendK)} kg` : 'Henüz tartı yok',
          durum: kDurum?.[0], durumRenk: kDurumRenk, aralik: kalanK ? `hedefe ${ondalikSabit(kalanK)} kg` : '' })}
      ${hizliNot ? '<a class="g-koc-bag" href="#/bugun">Koçunun notunu oku</a>' : ''}
      <div class="g-cizim${ilkHafta ? ' kilo-noktalar' : ' ilg-kap'}" data-kilo-grafik></div>
      ${ilkHafta ? `<p class="ikincil kucuk kilo-not">${kMet.not}</p>` : `
      ${kNok.length >= 2 ? lejant([{ renk: 'var(--metin)', ad: 'Tartı' }, { tur: 'cizgi', renk: 'var(--mezura-kenar)', ad: 'Trend' }, ...(kor ? [{ tur: 'bant', renk: RENK.bant, ad: 'Beklenen yol' }] : [])]) : ''}
      ${donemSecici(kiloDonem, { oncekiVar: kp.oncekiVar, sonrakiVar: kiloKaydir > 0 })}`}
      <div class="g-alt-satir">${kNok.length >= 2 && !ilkHafta ? degerlerBag() : '<span></span>'}<button class="metin-dugme" data-tarti>${ikon('arti', 'k')} Tartı</button></div>
    </section>`;

  // K8 metin diyeti: tek satır tahmini varış; %90 / %110 senaryoları, bakım kalorisi, su ve %5–10 notu (?) kartında
  // (js/hikayeler.js sozluk-yolculuk). Enerji 2.0: Hall modeli haftalık kontrol kuralıyla simüle edilir.
  let tahminMetin;
  if (!th) tahminMetin = 'Hedef kilo belirlenmemiş.';
  else if (th.ulasti) tahminMetin = 'Hedefine ulaştın. Yeni hedef: Daha › Profil ve hedefler.';
  else if (!th.tarih) tahminMetin = 'Bu hızla 3 yıl içinde görünmüyor; hızını gözden geçir.';
  else tahminMetin = `Tahmini varış <b>~${tarihYaz(anahtar(th.tarih), true)} ${th.tarih.getFullYear()}</b>`;
  const tahminKart = kayit ? `
    <section class="kart kayit-plan" data-tur="yolculuk">
      <div class="kart-bas">${simgeKutusu('kalp', 32)}<h2>${KAYIT.baslik}</h2></div>
      <p>${KAYIT.cumle}</p>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">${KAYIT.not} ${KAYIT.ihtiyac}</p>
      <button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-rapor>${ikon('kitap', 'k')} Doktor raporu</button>
    </section>` : yolculukKarti({ bas, simdi: son?.trend ?? null, hedef: p.hedefKilo, tarihMetni: tahminMetin }); // Z2 / Y-01: başlangıç → şimdi → hedef şeridi + tek satır tarih

  const u = uyarlanabilirTdee();
  const formul = Math.round(tdeeFormul(p));
  let tdeeIcerik, harcamaH = []; // Y-04: haftalık çizgi yalnız öğrenilmiş harcamada (güven orta ya da yüksek)
  // Enerji 2.0: harcama ilk tartıdan itibaren Kalman filtresiyle öğrenilir; güven orta olunca hedefe yansır
  // K8: tek satır + "Nasıl?"; hesabın ayrıntısı (28 gün, ortalama, formül farkı) bilgi kartında (hikayeler.js harcama-nasil)
  const nasil = '<button class="hikaye-bag" data-hikaye="harcama-nasil">Nasıl?</button>';
  if (kayit) {
    // Kayıt modunda harcama tartı trendinden öğrenilmez (gebelikte tartı artışı beklenir); yalnız formül
    // Sıra 9 / P1-9: Bugün'deki "Harcaman ≈N kcal" ile aynı sayı (kayıt planının hedefi = formülle harcama, 10'a yuvarlı)
    tdeeIcerik = `<p>Formülle tahmini harcaman: <b>≈${sayi(pl.hedef)} kcal</b>.</p>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Hamilelik ve emzirmede ihtiyaç değişir; ne kadar yiyeceğini doktorunla belirle.</p>`;
  } else if (!u || u.tdee == null) {
    tdeeIcerik = `<p>İlk tartından sonra öğrenmeye başlar. Formül: <b>${sayi(formul)} kcal</b>. ${nasil}</p>`;
  } else if (u.bekci) {
    tdeeIcerik = kocKarti({ seviye: 'bilgi', simge: 'hesap', ust: 'Harcama', baslik: 'Kayıtlarında bir şey eksik olabilir', kompakt: true, metin: `Hesaplanan harcama (~<b>${sayi(u.tdee)} kcal</b>) formülden çok uzak; hedefini değiştirmedik.`, eylemler: [{ ad: 'Birlikte bakalım', attr: 'data-hikaye="neden-bekci"' }] });
  } else if (u.guven === 'dusuk') {
    // Denetim 8 / C31 (K3): boş mezura yerine güvenin gerçek koşulu: "Tamamlanan gün n/7"; gün yeterli olup güven
    // düşükse eksik koşul yazılır; alt cümle aynı ölçüyle (calc.js ogrenmeIlerleme, ogrenmeCumlesi)
    const og = ogrenmeIlerleme(u);
    const ek = og.eksik && og.eksik !== 'gun' ? OGRENME_EKSIK[og.eksik] : '';
    tdeeIcerik = `<p>Öğreniyor: şu an ~<b>${sayi(u.tdee)} kcal</b> (± ${sayi(u.tdee_sd)} kcal)</p>
      <div class="ogrenme-cubuk" data-ogrenme role="progressbar" aria-valuemin="0" aria-valuemax="${og.toplam}" aria-valuenow="${og.gun}" aria-label="Tamamlanan gün ${og.gun}/${og.toplam}${ek ? `, ${ek.toLocaleLowerCase('tr')}` : ''}">
        <div class="oc-ust"><span>Tamamlanan gün</span><b>${og.gun}/${og.toplam}</b></div>
        <div class="oc-cubuk"><i style="width:${(og.oran * 100).toFixed(1)}%"></i></div>
        ${ek ? `<span class="oc-eksik">${ek}</span>` : ''}</div>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">${ogrenmeCumlesi(og)} ${nasil}</p>`;
  } else {
    if (sekme === 'kilo') harcamaH = harcamaHaftalari(bugun, s);
    const kaynak = !p.uyarlanabilir ? 'Uyarlanabilir hedef kapalı.' : pl.tdeeKaynak === 'veri' ? '' : pl.tdeeKaynak === 'karma' ? `Hesapta kullanılan harcama ~${sayi(pl.tdee)} kcal.` : 'Hedef şimdilik formülle hesaplanıyor.';
    tdeeIcerik = `
      <div class="satir arasi"><div><span class="buyuk-sayi">${sayi(u.tdee)}</span><span class="birim">kcal/gün ± ${sayi(u.tdee_sd)} kcal</span></div>
        <span class="rozet ${u.guven === 'yuksek' ? '' : 'notr'}">Güven: ${guvenAdi(u.guven)}</span></div>
      ${harcamaH.length ? '<div class="g-cizim hrc-kap" data-harcama-grafik></div>' : ''}
      <p class="ikincil kucuk" style="margin-top:var(--b-3)">${kaynak} ${nasil}</p>`;
  }
  // R7 Hareket: son 8 haftanın günlük ortalama adımı (kayıtlı günlerden); hedef çizgisi uyarlanan adım hedefi
  // İ-33 (koordinatör denetimi 5): kullanıcının başlangıcından önceki haftalar çizilmez (calc.js hareketGorunumu)
  // Denetim 8 / C30: ilk haftada tek sütun yerine son 7 günün çubukları, kesikli hedef çizgisi ve "Hedef 5.000"
  const hg = hareketGorunumu(bugun, s);
  const { haftalar } = hg;
  const ah = { hedef: hg.hedef };
  const dolu = haftalar.filter((h) => h.gun);
  const gunluk = hg.tur === 'gunluk';
  const buH = haftalar.at(-1), gecenH = haftalar.at(-2) || { ort: 0, gun: 0 };
  const hareketKart = `
    <section class="kart hareket-kart" data-tur="hareket">
      <div class="kart-bas">${simgeKutusu('adim', 32)}<h2>Hareket</h2></div>
      ${dolu.length ? `
        <div class="hr-ust"><b class="hr-sayi">${sayi(buH.ort || gecenH.ort)}<span class="birim">adım/gün</span></b>
          ${buH.gun && gecenH.gun ? `<span class="degisim ${buH.ort >= gecenH.ort ? 'iyi' : 'ikincil'}">${isaretli(buH.ort - gecenH.ort, sayi)} geçen haftadan</span>` : ''}</div>
        <div class="g-cizim" data-hareket-grafik></div>
        ${gunluk ? lejant([{ tur: 'kesikli', ad: `Hedef ${sayi(ah.hedef)}` }]) : lejant([{ tur: 'kutu', ad: `Hedef ${sayi(ah.hedef)} adım` }])}`
        : `<p class="ikincil">Saatini bağla ya da adımını gir; ortalaman burada.</p>
           <button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-hikaye="rehber-saat">${ikon('saat', 'k')} Saatini bağla</button>`}
    </section>`;
  const tdeeKart = `<section class="kart" data-harcama><div class="kart-bas">${simgeKutusu('alev', 32)}<h2>Gerçek harcaman</h2></div>${tdeeIcerik}</section>`;

  // Kalori (GRAFIK.md kart 2): hedef ±%7 bandı, monoton eğri, nokta arası renk geçişi; bugün (bitmemiş) grafikte yok
  const gunSay = 14;
  const kalGun = [];
  for (let i = gunSay; i >= 1; i--) {
    const a = gunEkle(bugun, -i);
    const t = gunToplam(a);
    if (t.kayit && !store.get().gunler[a]?.tahmini) kalGun.push({ t: a, y: t.k, fark: kayit ? 0 : esnekFark(a, pl) }); // Y8b: fark, günün kendi hedefi
  }
  const kBant = kaloriBandi(pl.hedef);
  const kalOrt = kalGun.length ? kalGun.reduce((t, x) => t + x.y, 0) / kalGun.length : null;
  // Sıra 10 (Denetim 8 Paket 1 teftişi, P2; A4 tek kural): öğrenme haftasında hedef yok. Bant soluk, noktalar tek renk
  // (Hedefte / Üstünde rengi yok), dağılım ("Altında 3 gün") gizli; başlıkta Bugün'deki gibi "Hedef 2. haftada (≈N)"
  const kalIlkHafta = !kayit && ogrenmeHaftasi(bugun);
  const kaloriKart = `
    <section class="kart genis g-kart" data-tur="kalori"${kalIlkHafta ? ' data-ilk-hafta' : ''}>
      ${grafikBasi({ baslik: 'Kalori', donem: kalGun.length ? `son ${kalGun.length} gün` : '', deger: kalOrt != null ? sayi(kalOrt) : '—', birim: 'kcal', aciklama: 'günlük ort.',
        ...(kayit ? { durum: `Harcaman ≈${sayi(pl.hedef)} kcal`, durumRenk: 'metin' } : kalIlkHafta ? { durum: `Hedef 2. haftada (≈${sayi(pl.hedef)})`, durumRenk: 'metin' } : { durum: `Hedef ${sayi(pl.hedef)} kcal`, durumRenk: 'aralik' }) })}
      <div class="g-cizim" data-kalori-grafik></div>
      ${kayit || kalIlkHafta ? '' : gunDagilimi({ degerler: kalGun.map((x) => x.y - x.fark), alt: kBant.alt, ust: kBant.ust, baslik: '' })}
      ${kalGun.length >= 2 ? degerlerBag() : ''}
    </section>`;

  // Dünkü enerji dengesi (yeni kart): alınan = dünün kaydı, harcanan = Kalman harcaması (yoksa formül); dün kaydı yoksa yok
  const dun = gunEkle(bugun, -1), dunT = gunToplam(dun);
  const uD = uyarlanabilirTdee();
  const harcanan = Math.round(uD?.tdee ?? tdeeFormul(p));
  const dengeKart = dunT.kayit && !kayit ? `
    <section class="kart genis g-kart" data-tur="denge">
      <div class="g-bas"><h2 class="g-ad">Dünkü enerji dengesi</h2><span class="g-donem">${tarihYaz(dun, true)}</span></div>
      <div class="g-ana"><div class="g-deger">${sayiYaz(dunT.k - harcanan)}<small>kcal</small></div>
        <div class="g-ana-sag g-denge-sag-blok"><div><span>Alınan</span> ${sayi(dunT.k)} kcal</div><div><span>Harcanan</span> ${sayi(harcanan)} kcal</div></div></div>
      <div class="g-denge-uclar" aria-hidden="true"><span>‹ açık</span><span>fazla ›</span></div>
      <div class="g-cizim" data-denge-grafik></div>
    </section>` : '';

  // Son 7 gün: çaydan gelen şeker ve ekmek dilimi
  const yedi = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)).map((a) => {
    const sy = sayacDegeri(s.gunler[a]);
    return { a, seker: sy.ekSeker, ekmek: sy.ekmek, ekSeker: eklenenSeker(a) };
  });
  const sekerTop = yedi.reduce((a, x) => a + x.seker, 0);
  const ekmekGun = yedi.filter((x) => x.ekmek).length;
  const ekmekOrt = ekmekGun ? yedi.reduce((a, x) => a + x.ekmek, 0) / ekmekGun : 0;

  const cayKart = ayrintiKart('cay', { ikonAd: 'kupa', baslik: 'Çay ve ekmek', deger: `${sayi(sekerTop)} g şeker`, veri: 'data-tur="cay"' }, `
      <div class="satir arasi"><span class="ikincil kucuk">Çaydan gelen şeker</span><b>${sayi(sekerTop)} g, ${sayi(sekerTop * 3.87)} kcal</b></div>
      <div class="g-cizim" data-seker-grafik></div>
      <div class="satir arasi" style="margin-top:var(--b-3)"><span class="ikincil kucuk">Ekmek (günlük ortalama)</span><b>${ondalik(ekmekOrt)} dilim</b></div>
      <div class="g-cizim" data-ekmek-grafik></div>`);

  // Kilo dışı ilerleme (form testi + bel) ve kas koruma
  const ff = formFarki(s);
  // Sıra 0b (H2): hamilelikte bel değişimi ilerleme ölçütü değil; kayıt modunda bel satırı yok
  const fz = formZamani(s);
  const nd = nabizDususu(s, bugun);
  // Metin standardı (18 Aralık): satırda yalnız değişim; ilk ve son değer ipucunda (title)
  const nsvSatir = (ad, ilk, son, fark, birim, iyi) => `<div class="liste-ogesi" title="${esc(`${ondalik(ilk)} – ${ondalik(son)} ${birim}`)}"><span class="esnek"><b>${ad}</b></span><span class="sag-deger ${iyi ? 'iyi' : iyi === false ? 'uyari' : ''}">${isaretli(fark)}${birim ? `<span class="birim">${birim}</span>` : ''}</span></div>`;
  // K8: önce NSV_KISA satır (en son form testi), tamamı "Tümü" ile
  // Z2 (Sıra 0 kuralı): kayıt modunda bel ölçütü yok; hamilelikte bel büyümesi beklenir, "iyi / uyarı" rengi yanlış olur
  // Metin standardı (18 Aralık): bel satırı aynı sekmedeki "İlk ölçümden bu yana" kartında; burada tekrar edilmez
  const nsvSatirlar = (ff || []).map((f) => nsvSatir(f.ad, f.ilk, f.son, f.fark, f.birim, f.iyi));
  const nsvKart = `
    <section class="kart" data-tur="nsv">
      <div class="kart-bas">${simgeKutusu('yildiz', 32)}<h2>Kilo dışı ilerleme</h2></div>
      <div data-beden-nsv></div>
      ${nd?.iyi ? `<div class="oneri" style="margin-bottom:var(--b-2)">${ikon('kalp')}<div><b>Kondisyonun iyileşiyor</b><p>Dinlenme nabzın 4 haftada ${nd.ilk} – ${nd.son} atım/dk indi.</p></div></div>` : ''}
      ${nsvSatirlar.length ? `<div class="liste">${(tumNsv ? nsvSatirlar : nsvSatirlar.slice(0, NSV_KISA)).join('')}</div>
        ${nsvSatirlar.length > NSV_KISA ? `<button class="metin-dugme" style="margin-top:var(--b-1)" data-nsv-tum>${tumNsv ? 'Daha az' : `Tümü (${nsvSatirlar.length})`}</button>` : ''}` : `<p class="ikincil">Aylık form testi, tartının görmediğini gösterir.</p>`}
      <button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-form>${fz.ilk ? 'İlk form testini yap' : fz.gun ? `Form testi (${fz.gun} gün sonra)` : 'Bu ayın form testi'}</button>
    </section>`;
  const kk = kasKoruma(s);
  // K8: her şey yolundaysa kas koruma kapalı ayrıntı kartı ("kasın korunuyor"); uyarı varsa açık kart
  const kasIc = kk?.seri?.length >= 2 ? `
      ${kk.yeterli ? `
        <div class="istatistik">
          <div><div class="etiket">Yağ kütlesi</div><div class="deger ${kk.son.yag < kk.bas.yag ? 'iyi' : ''}">${isaretli(kk.son.yag - kk.bas.yag)} kg</div></div>
          <div><div class="etiket">Yağsız kütle</div><div class="deger ${kk.uyari ? 'uyari' : ''}">${isaretli(kk.son.yagsiz - kk.bas.yagsiz)} kg</div></div>
        </div>
        ${kk.uyari ? kocKarti({ seviye: 'dikkat', simge: 'et', ust: 'Koçundan', baslik: `Verdiğin kilonun %${sayi(kk.oran * 100)}'i yağsız kütleden`, kompakt: true, sinif: 'ic-kart', metin: 'Protein hedefini tuttur, haftada 2 ev antrenmanı yap.', eylemler: [{ ad: 'Neden önemli?', attr: 'data-hikaye="neden-yagsiz"' }] })
          : `<p class="ikincil kucuk" style="margin-top:var(--b-3)">Verdiğin kilo çoğunlukla yağdan: kasın korunuyor.</p>`}`
        : '<p class="ikincil">Boyun ve karını 3–4 hafta arayla ölçünce burada görünür.</p>'}` : '';
  const kasKart = !kasIc || kayit ? '' : kk.yeterli && !kk.uyari
    ? ayrintiKart('kas', { ikonAd: 'vucut', baslik: 'Kas koruma', deger: 'Kasın korunuyor' }, kasIc).replace('class="kart genis ayrinti-kart', 'class="kart ayrinti-kart')
    : `<section class="kart"><div class="kart-bas">${simgeKutusu('spor', 32)}<h2>Kas koruma</h2></div>${kasIc}</section>`;

  // Ölçü grafiği
  const { son: sonO } = sonOlcumler();
  const bolgeAd = BOLGELER.find((r) => r.id === olcuBolge)?.ad || '';
  const tumO = s.olcum.filter((o) => o[olcuBolge] != null).map((o) => ({ t: o.t, y: o[olcuBolge] }));
  const oDG = DONEM_GUN[olcuDonem];
  const oBit = gunEkle(bugun, -olcuKaydir * oDG), oBasHam = gunEkle(oBit, -oDG + 1);
  const oBas = tumO[0] && oBasHam < tumO[0].t ? tumO[0].t : oBasHam;
  const olcuNoktalar = tumO.filter((x) => x.t >= oBas && x.t <= oBit);
  const oFark = tumO.length >= 2 ? tumO.at(-1).y - tumO[0].y : null;
  // Sıra 0b (H2): kayıt modunda (hamilelik / emzirme) "Ölçü değişimi" kartı yok; ölçü girişi Ölçüm'de açık
  const olcuKart = kayit ? '' : ayrintiKart('olcu', { ikonAd: 'mezura', baslik: `Ölçü değişimi: ${esc(bolgeAd)} <span class="g-donem">(cm)</span>`, deger: oFark != null ? `${sayiYaz(oFark, 1)} cm` : '', sinif: 'g-kart', veri: 'data-tur="olcu"' }, `
      <div class="g-bas"><span></span><a class="metin-dugme" href="#/vucut">Manken</a></div>
      <div class="cip-sira" data-olcu-cipler style="margin-block:var(--b-2) var(--b-1)">${BOLGELER.filter((r) => sonO[r.id] != null || r.id === 'bel').map((r) => `<button class="cip" data-olcu="${r.id}" aria-pressed="${r.id === olcuBolge}">${r.ad}</button>`).join('')}</div>
      <div class="g-ana"><div class="g-ana-sol"><div class="g-deger" data-g-deger>${tumO.length ? ondalikSabit(tumO.at(-1).y) : '—'}<small>cm</small></div><div class="g-aciklama" data-g-alt>${tumO.length ? `${tarihYaz(tumO.at(-1).t, true)}, son ölçü` : 'Henüz ölçü yok'}</div></div>
        ${oFark != null ? `<div class="g-ana-sag"><div class="g-durum" style="color:var(--metin)">${sayiYaz(oFark, 1)} cm</div><div class="g-aralik-yazi">başlangıçtan</div></div>` : ''}</div>
      <div class="g-cizim" data-olcu-grafik></div>
      ${tumO.length >= 2 ? donemSecici(olcuDonem, { oncekiVar: tumO[0].t < oBas, sonrakiVar: olcuKaydir > 0 }).replace(/data-g-kaydir/g, 'data-o-kaydir').replace(/data-g-donem/g, 'data-o-donem') : ''}
      ${olcuNoktalar.length >= 2 ? degerlerBag() : ''}`);

  // Tartı listesi
  const tartilar = [...s.tarti].reverse();
  const gosterilen = tumListe ? tartilar : tartilar.slice(0, TARTI_KISA); // K8: önce son 3 tartı
  const trMap = new Map(tr.map((x) => [x.t, x.trend]));
  const listeKart = ayrintiKart('tarti', { ikonAd: 'terazi', baslik: 'Tartı geçmişi', deger: `${s.tarti.length} kayıt` }, `
      <div class="liste">${gosterilen.length ? gosterilen.map((x, i) => {
        const onceki = tartilar[tartilar.indexOf(x) + 1];
        const d = onceki ? x.kg - onceki.kg : 0;
        return `<button class="liste-ogesi" data-tarti-duz="${x.t}">
          <span class="esnek"><b>${ondalikSabit(x.kg)} kg${x.kaynak === 'hc' ? ` <span class="rozet notr hc" title="Health Connect">${x.kaynakAd ? esc(x.kaynakAd) : 'HC'}</span>` : ''}${x.gecmis ? ' <span class="rozet notr gecmis" title="Kiloa kurulumundan önce">geçmiş</span>' : ''}</b><span>${gunKisa(x.t)} ${tarihYaz(x.t, true)}, trend ${ondalikSabit(trMap.get(x.t))} kg</span></span>
          ${onceki ? `<span class="rozet ${d <= 0 ? '' : 'notr'}">${isaretli(d)}</span>` : ''}</button>`;
      }).join('') : '<div class="bos-durum">Henüz tartı yok.</div>'}</div>
      ${tartilar.length > TARTI_KISA ? `<button class="dugme hayalet tam" style="margin-top:var(--b-3)" data-tum>${tumListe ? 'Daha az göster' : `Tümünü göster (${tartilar.length})`}</button>` : ''}`);

  // Z2: dört sekme (js/ilerlemeSekme.js SEKME_KARTLARI). Yalnız seçili sekmenin kartları çizilir.
  const kartlar = {
    kiloOzet: kiloOzetKarti(s, bugun), yolculuk: tahminKart, ...kocNotlari(platoKarti(), icgoruKarti(bugun)),
    buHafta: buHaftaKarti(buHaftaVerisi(s, bugun), { paylas: !kayit, bugun, hedef: kayit || kalIlkHafta ? { adim: ah.hedef } : { kalori: pl.hedef, adim: ah.hedef } }), rozet: rozetRafi({ son: 3 }),
    tutarlilik: sekme === 'ozet' ? tutarlilikKarti(s, bugun) : '',
    kilo: kiloKart, harcama: tdeeKart, tarti: listeKart,
    uykuTarti: sekme === 'kilo' ? uykuTartiKarti(uykuTartiVerisi(s, bugun)) : '', // Diyetisyen denetimi: uyku ve tartı
    kalori: kaloriKart, denge: dengeKart, cay: cayKart,
    // Diyetisyen denetimi: tabak modeli, öğün başına protein ve besin çeşitliliği (yalnız Beslenme sekmesinde hesaplanır)
    ...(sekme === 'beslenme' ? (() => { const q = beslenmeKalitesi(s, bugun, pl); return { tabak: tabakKarti(q), cesitlilik: cesitlilikKarti(q), protein: proteinKarti(proteinOrtalamasi(s, bugun), pl.protein, proteinDagilimi(q)) }; })() : {}),
    olcuRozet: kayit ? '' : olcuRozetKarti(olcuDegisimleri(s), { tum: tumOlcuRozet }), olcu: olcuKart, nsv: nsvKart, kas: kasKart,
    beden: `<section class="kart" data-beden-gecmis hidden><div class="kart-bas">${simgeKutusu('aski', 32)}<h2>Beden geçmişi</h2><button class="metin-dugme sag" data-beden-ac>Asistan</button></div><div data-beden-gecmis-ic></div></section>`,
    hareket: hareketKart,
  };
  kok.innerHTML = `${sekmeCubugu(sekme)}<div class="izgara iki ilerleme-panel" id="il-panel" role="tabpanel" aria-labelledby="il-sekme-${sekme}" data-ilerleme-panel="${sekme}"><div class="mbr-ek genis">${(() => { const q = kayit && sekme === 'vucut' ? 'Nasıl ölçerim?' : SEKME_SORUSU[sekme] || SEKME_SORUSU.ozet; return sorDugmesi(q, { metin: q }); })()}</div>${sekmeIcerigi(sekme, kartlar)}</div>`;
  // Yapışkan sekme çubuğu başlığın hemen altında durur (başlık yüksekliği güvenli alana göre değişir)
  const ub = document.querySelector('.ust-bar');
  if (ub && kok.style?.setProperty) kok.style.setProperty('--sekme-ust', `${ub.offsetHeight}px`);
  kiloOzetCiz(kok, s, bugun);

  for (const d of kok.querySelectorAll('[data-ayrinti]')) d.addEventListener('toggle', () => { if (d.open) { acikAyrinti.add(d.dataset.ayrinti); cipKaydir(); } else acikAyrinti.delete(d.dataset.ayrinti); });
  // Etkin ölçü çipi görünür alana kayar (koordinatör denetimi 3 Aralık: Bel seçiliydi ama görünmüyordu)
  const cipKaydir = () => { const c = kok.querySelector('[data-olcu-cipler] [aria-pressed="true"]'), sira = c?.parentElement; if (c && sira && sira.offsetParent) sira.scrollLeft = c.offsetLeft - sira.offsetLeft - 16; };
  cipKaydir();
  const y = (sel, fn) => grafikYerlestir(kok.querySelector(sel), fn);
  if (ilkHafta) y('[data-kilo-grafik]', (w) => tartiNoktalari(kOz.noktalar, { yAralik: kOz.yAralik, genislik: w, yukseklik: 72, etiket: kMet.etiket, renk: 'var(--mezura-kenar)' }));
  else y('[data-kilo-grafik]', (w) => kiloTrendGrafigi({ tartilar: kNok, koridor: kor, trend: kOz?.noktalar.map((x) => ({ t: x.t, y: x.trend })), yAralik: kOz?.yAralik, hedef: hedefK,
    baslangic: kp.bas, bitis: kp.bit, sonEtiket: kp.bit === bugun ? 'Bugün' : null, genislik: w, yukseklik: 216, etiket: kiloAriaOzeti(kNok, kDurum), bos: s.tarti.length >= 2 ? 'Bu dönemde yeterli tartı yok. Başka bir dönem seç.' : 'İki tartıdan sonra çizgi burada belirir.' }));
  // 119/ilerleme: kalori günlük çubuklarla (eğri yerine); 14 günün her biri bir yuva, kayıtsız gün tabanda kısa çizgi.
  // Kayıt modu ve öğrenme haftası tek renk (bant soluk ya da yok), sonra bölge rengi (altında / hedefte / üstünde)
  // Pencere ilk kayıtlı günden başlar (en az son 7 gün, en çok 14); yeni kullanıcıda boş yuva dizisi olmasın
  const kalBas = [gunEkle(bugun, -gunSay), [kalGun[0]?.t ?? bugun, gunEkle(bugun, -7)].sort()[0]].sort()[1];
  y('[data-kalori-grafik]', (w) => kaloriCubuklari({ gunler: kalGun, bas: kalBas, bit: gunEkle(bugun, -1), sonEtiket: 'Dün', genislik: w, yukseklik: 172,
    ...(kayit ? { tekRenk: 'var(--g-bant)', etiket: `Kalori, son ${kalGun.length} gün; ortalama ${kalOrt != null ? sayi(kalOrt) : '—'} kcal` }
      : kalIlkHafta ? { tekRenk: 'var(--g-bant)', bant: kBant, soluBant: true, etiket: `Kalori, son ${kalGun.length} gün; ortalama ${kalOrt != null ? sayi(kalOrt) : '—'} kcal, hedef 2. haftada` }
      : { bant: kBant, etiket: `Kalori, son ${kalGun.length} gün; ortalama ${kalOrt != null ? sayi(kalOrt) : '—'} kcal, hedef ${sayi(pl.hedef)} kcal`, durumAdlari: { aralik: 'Hedefte', ust: 'Hedefin üstünde', alt: 'Hedefin altında' } }) }));
  y('[data-uyku-tarti-grafik]', (w) => uykuTartiGrafigi(uykuTartiVerisi(s, bugun), w, bugun));
  if (harcamaH.length) y('[data-harcama-grafik]', (w) => harcamaCizgisi({ noktalar: harcamaH, genislik: w }));
  if (!kayit) y('[data-denge-grafik]', (w) => dengeSeridi({ alinan: dunT.k, harcanan, plan: -pl.acik, genislik: w }));
  if (gunluk) y('[data-hareket-grafik]', (w) => inceCubuklar({ degerler: hg.gunler.map((x) => x.adim), hedef: ah.hedef, etiketler: [gunKisa(hg.gunler[0].t), gunKisa(hg.gunler[3].t), 'Bugün'], birim: 'adım', enGenis: 16, genislik: w, yukseklik: 150, etiket: `Son 7 günün adımı, hedef ${sayi(ah.hedef)} adım`, noktaEtiket: (i) => gunEtiketi(hg.gunler[i].t) }));
  else y('[data-hareket-grafik]', (w) => hedefKutulari({ degerler: haftalar.map((h) => (h.gun ? h.ort : NaN)), hedef: ah.hedef, etiketler: ayGecisliEtiketler(haftalar.map((h) => gunEkle(h.sonGun, -6))).map((e, i, l) => (i === l.length - 1 ? 'Bu hafta' : e)), bugun: haftalar.length - 1, birim: 'adım', genislik: w, yukseklik: 150, etiket: `Son ${haftalar.length} haftanın günlük ortalama adımı`, tarihler: haftalar.map((h) => h.sonGun) }));
  y('[data-seker-grafik]', (w) => inceCubuklar({ degerler: yedi.map((x) => x.seker), hedef: null, ustSinir: 25, etiketler: [gunKisa(yedi[0].a), gunKisa(yedi[3].a), 'Bugün'], birim: 'g', renk: 'var(--g-etiket)', genislik: w, yukseklik: 96, etiket: 'Son 7 gün çaydan gelen şeker', bos: 'Bu hafta çaya şeker eklenmedi.', noktaEtiket: (i) => tarihYaz(yedi[i].a, true) }));
  y('[data-ekmek-grafik]', (w) => inceCubuklar({ degerler: yedi.map((x) => x.ekmek), hedef: null, tamSayi: true, etiketler: [gunKisa(yedi[0].a), gunKisa(yedi[3].a), 'Bugün'], birim: 'dilim', renk: 'var(--karb)', genislik: w, yukseklik: 96, etiket: 'Son 7 gün ekmek dilimi', bos: 'Bu hafta ekmek sayacı boş.', noktaEtiket: (i) => tarihYaz(yedi[i].a, true) }));
  // 119/ilerleme: ilk açılış ipucu balonu (tur.js TURLAR.ilerleme) çağrılmıyor; trendin anlamı sekme başındaki soruyla asistanda
  // Beden geçmişi ve kilo dışı ilerlemedeki beden satırı (tablolar tembel yüklenir)
  if (sekme === 'vucut' && s.olcum.some((o) => o.gogus != null)) import('../bedenEkran.js').then((m) => {
    const k = kok.querySelector('[data-beden-gecmis]');
    const html = m.bedenGecmisHtml();
    if (k && html) { k.querySelector('[data-beden-gecmis-ic]').innerHTML = html; k.hidden = false; }
    const n = m.bedenNsv();
    const yer = kok.querySelector('[data-beden-nsv]');
    if (n && yer) yer.innerHTML = `<div class="liste-ogesi"><span class="esnek"><b>${n.ad}</b><span>${n.ilk} yerine ${n.son}</span></span><span class="sag-deger iyi">bir beden küçük</span></div>`;
  }).catch(() => {});
  rozetKutla();
  y('[data-olcu-grafik]', (w) => bolgeCizgi({ noktalar: olcuNoktalar, renk: 'var(--g-bant)', tur: 'dogrusal', r: 3, birim: 'cm', genislik: w, yukseklik: 180, baslangic: olcuNoktalar[0]?.t, bitis: olcuNoktalar.at(-1)?.t,
    etiket: `${bolgeAd} çevresi, ${olcuNoktalar.length} ölçü`, bos: 'İkinci ölçüden sonra çizgi burada belirir.' }));
  grafikBagla(kok);

  // Sekme değiştir: seçimi kaydet, yeniden çiz; sayfa aşağıdaysa yeni sekmenin başına dön, odak seçili sekmede kalsın
  const sekmeGec = (id, odakla = false) => {
    if (!sekmeYaz(id)) return;
    render(kok);
    if (window.scrollY > 0) window.scrollTo(0, 0);
    if (odakla) kok.querySelector(`#il-sekme-${id}`)?.focus({ preventScroll: true });
  };
  // Klavye: sekme çubuğunda sol / sağ ok, Home / End (WAI-ARIA sekme kalıbı)
  kok.onkeydown = (e) => {
    const b = e.target.closest?.('[role="tab"][data-ilerleme-sekme]');
    if (!b) return;
    const i = SEKMELER.findIndex((x) => x.id === b.dataset.ilerlemeSekme);
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: SEKMELER.length - 1 }[e.key];
    if (j == null) return;
    e.preventDefault();
    sekmeGec(SEKMELER[(j + SEKMELER.length) % SEKMELER.length].id, true);
  };
  kok.onclick = (e) => {
    const sk = e.target.closest('[data-ilerleme-sekme]');
    if (sk) { sekmeGec(sk.dataset.ilerlemeSekme, sk.getAttribute('role') === 'tab'); return; }
    const bh = e.target.closest('[data-bh]');
    if (bh) { haftaOlcusuSec(bh); return; }
    if (e.target.closest('[data-hafta-paylas]')) { haftaPaylasAc(haftaPaylasVerisi(s, bugun, pl)); return; }
    // Ö-07: ölçü değişim satırı alttaki ölçü grafiğini o bölgeye geçirir ve açar
    const os = e.target.closest('[data-olcu-sec]');
    if (os) {
      olcuBolge = os.dataset.olcuSec; olcuKaydir = 0; acikAyrinti.add('olcu'); render(kok);
      kok.querySelector('[data-tur="olcu"]')?.scrollIntoView({ block: 'start', behavior: matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    if (kocTiklama(e, bugun)) return;
    if (e.target.closest('[data-beden-ac]')) { import('../bedenEkran.js').then((m) => m.bedenAsistaniAc()); return; }
    if (e.target.closest('[data-rozet-tum]')) { rozetlerAc(); return; }
    if (e.target.closest('[data-takvim-ac]')) { takvimAc(); return; }
    if (rozetDokun(e)) return;
    const dn = e.target.closest('[data-g-donem]');
    if (dn) { donemYaz('kilo', dn.dataset.gDonem); kiloKaydir = 0; render(kok); return; }
    const kz = e.target.closest('[data-g-kaydir]');
    if (kz && !kz.disabled) { kiloKaydir = Math.max(0, kiloKaydir - +kz.dataset.gKaydir); render(kok); return; }
    const od = e.target.closest('[data-o-donem]');
    if (od) { donemYaz('olcu', od.dataset.oDonem); olcuKaydir = 0; render(kok); return; }
    const oz = e.target.closest('[data-o-kaydir]');
    if (oz && !oz.disabled) { olcuKaydir = Math.max(0, olcuKaydir - +oz.dataset.oKaydir); render(kok); return; }
    const o = e.target.closest('[data-olcu]');
    if (o) { olcuBolge = o.dataset.olcu; olcuKaydir = 0; render(kok); return; }
    if (e.target.closest('[data-tarti]')) { tartiAc(bugun, s.tarti.find((x) => x.t === bugun)?.kg ?? null); return; }
    const td = e.target.closest('[data-tarti-duz]');
    if (td) { tartiAc(td.dataset.tartiDuz, s.tarti.find((x) => x.t === td.dataset.tartiDuz).kg); return; }
    if (e.target.closest('[data-rapor]')) { import('../raporEkran.js').then((m) => m.raporAc()); return; }
    if (e.target.closest('[data-form]')) { import('../saglikEkran.js').then((m) => m.saglikAc('form')); return; }
    if (e.target.closest('[data-olcu-rozet-tum]')) { tumOlcuRozet = !tumOlcuRozet; render(kok); return; }
    if (e.target.closest('[data-nsv-tum]')) { tumNsv = !tumNsv; render(kok); return; }
    if (e.target.closest('[data-tum]')) { tumListe = !tumListe; render(kok); }
  };
}

// Kilo penceresi: seçili dönem (1A/3A/6A/1Y), ‹ › ile geriye kayar; ilk tartıdan önceye gitmez
function kiloPenceresi(s, bugun) {
  const DG = DONEM_GUN[kiloDonem];
  const ilk = s.tarti[0]?.t;
  const bit = gunEkle(bugun, -kiloKaydir * DG);
  let bas = gunEkle(bit, -DG + 1);
  const oncekiVar = !!ilk && ilk < bas;
  if (ilk && bas < ilk) bas = ilk;
  return { bas, bit, oncekiVar };
}

function kiloAriaOzeti(n, d) {
  if (n.length < 2) return 'Kilo grafiği: henüz yeterli tartı yok';
  return `Kilo, ${gunFarki(n[0].t, n.at(-1).t) + 1} günde ${ondalikSabit(n[0].y)} kg'dan ${ondalikSabit(n.at(-1).y)} kg'a${d ? `; ${d[0].toLocaleLowerCase('tr')}` : ''}`;
}
