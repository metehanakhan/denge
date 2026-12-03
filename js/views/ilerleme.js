// İlerleme: kilo trendi, tahmin, uyarlanabilir harcama, kalori geçmişi, ölçü grafikleri.
import { store, anahtar, gunEkle, gunFarki } from '../store.js';
import { kocKarti } from '../kocKarti.js';
import { sayacDegeri, eklenenSeker, adimGunleri, adimHedefi } from '../calc.js';
import { plan, trend, haftalikHiz, tahmin, uyarlanabilirTdee, gunToplam, tdeeFormul, sonOlcumler, hallYolu, tamamlanmis, kiloKoridoru, hizliKayip } from '../calc.js';
import { BOLGELER } from '../content.js';
import { ortak } from '../ortak.js';
import { ikon, esc, sayi, ondalik, isaretli, tarihYaz, tarihNesne, gunAdi, gunKisa, mezura, ondalikSabit } from '../ui.js';
import { bolgeCizgi, gunDagilimi, dengeSeridi, hedefKutulari, inceCubuklar, grafikBasi, lejant, donemSecici, degerlerBag, grafikYerlestir, grafikBagla, DONEM_GUN, sayiYaz, RENK, ayGecisliEtiketler } from '../charts.js';
import { tartiNoktalari, kiloMetinleri, kiloCipi } from '../charts.js';
import { kiloOzeti } from '../calc.js';
import { tartiAc } from '../sayfalar.js';
import { soru, turKontrol } from '../tur.js';
import { rozetRafi, rozetKutla } from '../rozet.js';
import { formFarki, kasKoruma, formZamani } from '../saglik.js';
import { nabizDususu } from '../hcVeri.js';
import { platoKarti, icgoruKarti, kocTiklama } from '../kocEkran.js';
import { beklentiAraligi, suAciklamasi } from '../koc.js';

let kiloDonem = '3A', kiloKaydir = 0;
let olcuDonem = '6A', olcuKaydir = 0;
let olcuBolge = 'bel';
let tumListe = false;

export function render(kok) {
  const s = store.get();
  const p = s.profil;
  const pl = plan(p);
  const tr = trend();
  const bugun = anahtar();
  if (ortak.parametre('tarti')) setTimeout(() => tartiAc(bugun, s.tarti.find((x) => x.t === bugun)?.kg ?? null), 50);

  const son = tr[tr.length - 1];
  const bas = p.baslangicKilo || s.tarti[0]?.kg;
  const th = tahmin();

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
  const kVar = new Set(kNok.map((x) => (korAt(kor, x.t) ? (x.y > korAt(kor, x.t).ust ? 'ust' : x.y < korAt(kor, x.t).alt ? 'alt' : 'aralik') : 'aralik')));
  // İnceleme 1, madde 8: "Beklenenden hızlı" tek başına uyarı değildir; hızlı kayıp uyarısı (≥ %1,5/hafta, 3 hafta) yoksa
  // durum yazısı nötr (metin rengi), noktalar mor kalır. Uyarı varsa mor yazı + koç kartına bağlantı.
  const hizliUyari = kDurum?.[1] === 'alt' && !!hizliKayip(bugun, s);
  const hizliNot = hizliUyari || (kDurum?.[1] === 'alt' && p.hizYavasla && gunFarki(p.hizYavasla.tarih, bugun) < 7);
  const kDurumRenk = kDurum?.[1] === 'alt' && !hizliUyari ? 'metin' : kDurum?.[1];
  const kiloKart = `
    <section class="kart genis g-kart ilerleme-kilo" data-tur="kilo">
      ${ilkHafta ? grafikBasi({ baslik: 'Kilo', deger: kMet.deger, birim: 'kg', aciklama: kMet.alt })
        : grafikBasi({ baslik: 'Kilo', donem: kMet?.cip && !kiloKaydir ? kiloCipi(kMet) : kGun ? `son ${kGun} gün` : '', deger: sonT ? ondalikSabit(sonT.y) : '—', birim: 'kg',
          aciklama: sonT ? `trend ${ondalikSabit(kOz.noktalar.at(-1)?.trend ?? kOz.trend)} kg` : 'Henüz tartı yok',
          durum: kDurum?.[0], durumRenk: kDurumRenk, aralik: korSon ? `${ondalikSabit(korSon.alt)} – ${ondalikSabit(korSon.ust)} kg` : '' })}
      ${hizliNot ? '<a class="g-koc-bag" href="#/bugun">Koçunun notunu oku</a>' : ''}
      <div class="g-cizim${ilkHafta ? ' kilo-noktalar' : ''}" data-kilo-grafik></div>
      ${ilkHafta ? `<p class="ikincil kucuk kilo-not">${kMet.not}</p>` : `
      ${donemSecici(kiloDonem, { oncekiVar: kp.oncekiVar, sonrakiVar: kiloKaydir > 0 })}
      ${kNok.length >= 2 ? lejant([...(kor ? [{ tur: 'bant', renk: RENK.bant, ad: 'Modelin beklediği yol' }] : []), { tur: 'cizgi', renk: 'var(--metin)', ad: 'Trend' }, { renk: RENK.aralik, ad: 'Aralıkta' }, ...(kVar.has('ust') ? [{ renk: RENK.ust, ad: 'Üstünde' }] : []), ...(kVar.has('alt') ? [{ renk: RENK.alt, ad: 'Altında' }] : [])]) : ''}`}
      <div class="g-alt-satir">${kNok.length >= 2 && !ilkHafta ? degerlerBag() : '<span></span>'}<button class="metin-dugme" data-tarti>${ikon('arti', 'k')} Tartı</button></div>
    </section>`;

  let tahminMetin;
  if (!th) tahminMetin = 'Hedef kilo belirlenmemiş.';
  else if (th.ulasti) tahminMetin = 'Hedef kilona ulaştın. Yeni hedefi “Daha › Profil ve hedefler” bölümünden belirleyebilirsin.';
  else if (!th.tarih) tahminMetin = `Hedefine ${ondalikSabit(th.kalan)} kg var; bu hızla 3 yıl içinde görünmüyor. Hız ayarını Daha › Profil ve hedefler'den gözden geçir.`;
  else {
    // Enerji 2.0: Hall modeli (glikojen + yağ + yağsız kütle, metabolik uyum) haftalık kontrol kuralıyla simüle edilir
    const ilk2 = s.tarti.length && gunFarki(s.tarti[0].t, bugun) < 14;
    tahminMetin = `Hedefine (${ondalikSabit(p.hedefKilo)} kg) ${ondalikSabit(th.kalan)} kg kaldı. Hedefini her hafta güncellersek <b>${tarihYaz(anahtar(th.tarih), true)}</b> civarında ulaşırsın
      <span class="ikincil kucuk" style="display:block;margin-top:var(--b-2)">Hedefin %90'ını yersen ${tarihYaz(anahtar(th.iyimser), true)}, %110'unu yersen ${th.kotumser ? tarihYaz(anahtar(th.kotumser), true) : 'daha geç'}. Hedefe vardığında bakım kalorin ≈ ${sayi(th.bakim)} kcal. Kilo verdikçe hız doğal olarak yavaşlar.${ilk2 ? ' İlk haftadaki hızlı düşüşün bir kısmı su; normal, sevin ama şaşırma.' : ''}</span>`;
  }
  const su = suAciklamasi(bugun);
  if (su && th && !th.ulasti) tahminMetin += `<span class="ikincil kucuk" style="display:block;margin-top:var(--b-2)">${su.metin}</span>`;
  const yuzde = bas && son && p.hedefKilo < bas ? Math.max(0, Math.min(1, (bas - son.trend) / (bas - p.hedefKilo))) : 0;
  const tahminKart = `
    <section class="kart" data-tur="yolculuk">
      <div class="kart-bas"><h2>Hedefe yolculuk</h2></div>
      ${bas && p.hedefKilo < bas ? `
      <div class="yol-ust"><b class="yol-yuzde">%${sayi(yuzde * 100)}</b><span>yolun tamamlandı<br>${son ? `${ondalikSabit(Math.max(0, son.trend - p.hedefKilo))} kg kaldı` : ''}</span></div>
      ${mezura({ deger: son ? Math.max(0, bas - son.trend) : 0, hedef: bas - p.hedefKilo, konu: 'kilo', birim: 'kg', yazi: false, etiketAd: `Başlangıç ${ondalikSabit(bas)} kg, şimdi ${son ? ondalikSabit(son.trend) : '—'} kg, hedef ${ondalikSabit(p.hedefKilo)} kg` })}
      <div class="yol-uclar"><span>${ondalikSabit(bas)} kg</span><span>Hedef ${ondalikSabit(p.hedefKilo)} kg</span></div>` : ''}
      <p style="margin-top:var(--b-3)">${tahminMetin}</p>
      ${bas && p.hedefKilo < bas ? `<div class="satir sar" style="gap:var(--b-2);margin-top:var(--b-3)">${[0.05, 0.1, 0.15].map((o) => { const k = bas * (1 - o); const ok = son && son.trend <= k; return `<span class="rozet ${ok ? 'tamam' : 'notr'}">${ok ? '✓ ' : ''}%${o * 100}: ${ondalik(k)} kg</span>`; }).join('')}</div>
        <p class="ikincil kucuk" style="margin-top:var(--b-2)">%5–10'luk kayıp tansiyon, kan şekeri ve eklem ağrısında ölçülebilir iyileşme sağlar.</p>` : ''}
    </section>`;

  const u = uyarlanabilirTdee();
  const formul = Math.round(tdeeFormul(p));
  let tdeeIcerik;
  // Enerji 2.0: harcama ilk tartıdan itibaren Kalman filtresiyle öğrenilir; güven orta olunca hedefe yansır
  if (!u || u.tdee == null) {
    tdeeIcerik = `<p>Kiloa, öğünlerini ve tartılarını izleyip <b>senin gerçek harcamanı</b> öğrenecek. İlk tartını gir; o zamana kadar formül: ${sayi(formul)} kcal.</p>`;
  } else if (u.bekci) {
    tdeeIcerik = kocKarti({ seviye: 'bilgi', simge: 'hesap', ust: 'Harcama', baslik: 'Kayıtlarında bir şey eksik olabilir', kompakt: true, metin: `Hesaplanan harcama (~<b>${sayi(u.tdee)} kcal</b>) formülden çok uzak; hedefini değiştirmedik.`, eylemler: [{ ad: 'Birlikte bakalım', attr: 'data-hikaye="neden-bekci"' }] });
  } else if (u.guven === 'dusuk') {
    const ilerleme = Math.max(0, Math.min(1, (350 - (u.tdee_sd ?? 350)) / 130));
    tdeeIcerik = `<p>Kiloa harcamanı tartından ve kayıtlarından <b>öğreniyor</b>. Şu anki tahmin ~${sayi(u.tdee)} kcal (± ${sayi(u.tdee_sd)}).</p>
      <div style="margin-top:var(--b-3)">${mezura({ deger: ilerleme * 100, hedef: 100, adim: 10, etiket: 1000, bant: 14, konu: 'kilo', yazi: false, etiketAd: `Öğrenme %${sayi(ilerleme * 100)}` })}</div>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Güven orta olunca hedefin buna göre ayarlanır${u.hazirTarih ? ` (tahminen ${tarihYaz(u.hazirTarih, true)})` : ''}. İlk 2 haftanın tartıları su yüzünden az ağırlık taşır. Her gün tartılmak ve günü tamamlamak öğrenmeyi hızlandırır. Şimdilik formül: ${sayi(formul)} kcal. <button class="hikaye-bag" data-hikaye="kurulum-hesap">Nasıl?</button></p>`;
  } else {
    const fark = u.tdee - formul;
    const kaynak = pl.tdeeKaynak === 'veri' ? `Günlük hedefin tamamen bu değere göre ${sayi(pl.hedef)} kcal.` : pl.tdeeKaynak === 'karma' ? `Güven orta olduğu için formülle yarı yarıya harmanlandı; hedefin ${sayi(pl.hedef)} kcal.` : 'Hedef formülle hesaplanıyor.';
    tdeeIcerik = `
      <div class="satir arasi"><div><span class="buyuk-sayi">${sayi(u.tdee)}</span><span class="birim">kcal/gün ± ${sayi(u.tdee_sd)} kcal</span></div>
        <span class="rozet ${u.guven === 'yuksek' ? '' : 'notr'}">Güven: ${u.guven === 'yuksek' ? 'yüksek' : 'orta'}</span></div>
      <p style="margin-top:var(--b-3)">Son 28 günün ${u.tamamGun} tamamlanmış gününde ortalama ${u.ortalama != null ? sayi(u.ortalama) : '—'} kcal yazdın${u.degisim != null ? `; su dalgası ayıklanmış kilon ${isaretli(u.degisim)} kg değişti` : ''}. Yazdığın kaloriye denk harcaman formülden ${isaretli(fark, sayi)} kcal ${fark >= 0 ? 'yüksek' : 'düşük'}.</p>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">${p.uyarlanabilir ? kaynak : 'Uyarlanabilir hedef kapalı; ayarlardan açabilirsin.'} Eksik yazdığın kalemler varsa Kiloa bunu kendiliğinden telafi eder. <button class="hikaye-bag" data-hikaye="kurulum-hesap">Nasıl?</button></p>`;
  }
  // R7 Hareket: son 8 haftanın günlük ortalama adımı (kayıtlı günlerden); hedef çizgisi uyarlanan adım hedefi
  const haftalar = Array.from({ length: 8 }, (_, i) => {
    const sonGun = gunEkle(bugun, -7 * (7 - i));
    const l = adimGunleri(sonGun, 7, s).filter((x) => x.adim > 0);
    return { sonGun, ort: l.length ? Math.round(l.reduce((t, x) => t + x.adim, 0) / l.length) : 0, gun: l.length };
  });
  const ah = adimHedefi(bugun, s);
  const dolu = haftalar.filter((h) => h.gun);
  const buH = haftalar[7], gecenH = haftalar[6];
  const hareketKart = `
    <section class="kart hareket-kart" data-tur="hareket">
      <div class="kart-bas">${ikon('adim')}<h2>Hareket</h2><span class="sag ikincil kucuk">Haftalık ortalama</span></div>
      ${dolu.length ? `
        <div class="hr-ust"><b class="hr-sayi">${sayi(buH.ort || gecenH.ort)}<span class="birim">adım/gün</span></b>
          ${buH.gun && gecenH.gun ? `<span class="degisim ${buH.ort >= gecenH.ort ? 'iyi' : 'ikincil'}">${isaretli(buH.ort - gecenH.ort, sayi)} geçen haftaya göre</span>` : ''}</div>
        <div class="g-cizim" data-hareket-grafik></div>
        ${lejant([{ tur: 'kutu', ad: `Kutu boyu hedef: ${sayi(ah.hedef)} adım` }])}
        <p class="ikincil kucuk">Adım hedefin ${ah.uyarlandi ? `son haftanın ortalamasından biraz fazlası: ${sayi(ah.hedef)} adım` : `${sayi(ah.hedef)} adım; 3 gün kayıttan sonra sana göre ayarlanır`}. Küçük artışlar kalıcı olur.</p>`
        : `<p class="ikincil">Saatini bağla ya da Bugün'de adımını gir; haftalık ortalaman burada çizilir.</p>
           <button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-hikaye="rehber-saat">${ikon('saat', 'k')} Saatini bağla</button>`}
    </section>`;
  const tdeeKart = `<section class="kart"><div class="kart-bas">${ikon('alev')}<h2>Gerçek harcaman ${soru('harcama')}</h2></div>${tdeeIcerik}</section>`;

  // Kalori (GRAFIK.md kart 2): hedef ±%7 bandı, monoton eğri, nokta arası renk geçişi; bugün (bitmemiş) grafikte yok
  const gunSay = 14;
  const kalGun = [];
  for (let i = gunSay; i >= 1; i--) {
    const a = gunEkle(bugun, -i);
    const t = gunToplam(a);
    if (t.kayit && !store.get().gunler[a]?.tahmini) kalGun.push({ t: a, y: t.k });
  }
  const kBant = { alt: Math.round(pl.hedef * 0.93), ust: Math.round(pl.hedef * 1.07) };
  const kalOrt = kalGun.length ? kalGun.reduce((t, x) => t + x.y, 0) / kalGun.length : null;
  const kaloriKart = `
    <section class="kart genis g-kart" data-tur="kalori">
      ${grafikBasi({ baslik: 'Kalori', donem: kalGun.length ? `son ${kalGun.length} gün` : '', deger: kalOrt != null ? sayi(kalOrt) : '—', birim: 'kcal', aciklama: 'günlük ortalama',
        durum: `Hedef ${sayi(pl.hedef)} kcal`, durumRenk: 'aralik', aralik: '±%7 aralık' })}
      <div class="g-cizim" data-kalori-grafik></div>
      ${gunDagilimi({ degerler: kalGun.map((x) => x.y), alt: kBant.alt, ust: kBant.ust })}
      ${kalGun.length >= 2 ? degerlerBag() : ''}
    </section>`;

  // Dünkü enerji dengesi (yeni kart): alınan = dünün kaydı, harcanan = Kalman harcaması (yoksa formül); dün kaydı yoksa yok
  const dun = gunEkle(bugun, -1), dunT = gunToplam(dun);
  const uD = uyarlanabilirTdee();
  const harcanan = Math.round(uD?.tdee ?? tdeeFormul(p));
  const dengeKart = dunT.kayit ? `
    <section class="kart genis g-kart" data-tur="denge">
      <div class="g-bas"><h2 class="g-ad">Dünkü enerji dengesi</h2><span class="g-donem">${tarihYaz(dun, true)}</span></div>
      <div class="g-ana"><div class="g-deger">${sayiYaz(dunT.k - harcanan)}<small>kcal</small></div>
        <div class="g-ana-sag g-denge-sag-blok"><div><span>Alınan</span> ${sayi(dunT.k)} kcal</div><div><span>Harcanan</span> ${sayi(harcanan)} kcal</div></div></div>
      <div class="g-cizim" data-denge-grafik></div>
      <p class="g-dipnot">Sol taraf açık, sağ taraf fazla. Üçgen, planındaki açık.</p>
    </section>` : '';

  // Son 7 gün: çaydan gelen şeker ve ekmek dilimi
  const yedi = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)).map((a) => {
    const sy = sayacDegeri(s.gunler[a]);
    return { a, seker: sy.ekSeker, ekmek: sy.ekmek, ekSeker: eklenenSeker(a) };
  });
  const sekerTop = yedi.reduce((a, x) => a + x.seker, 0);
  const ekmekGun = yedi.filter((x) => x.ekmek).length;
  const ekmekOrt = ekmekGun ? yedi.reduce((a, x) => a + x.ekmek, 0) / ekmekGun : 0;

  const cayKart = `
    <section class="kart" data-tur="cay">
      <div class="kart-bas">${ikon('kupa')}<h2>Çay ve ekmek, son 7 gün</h2></div>
      <div class="satir arasi"><span class="ikincil kucuk">Çaydan gelen şeker</span><b>${sayi(sekerTop)} g, ${sayi(sekerTop * 3.87)} kcal</b></div>
      <div class="g-cizim" data-seker-grafik></div>
      <div class="satir arasi" style="margin-top:var(--b-3)"><span class="ikincil kucuk">Ekmek (günlük ortalama)</span><b>${ondalik(ekmekOrt)} dilim</b></div>
      <div class="g-cizim" data-ekmek-grafik></div>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Bugün ekranındaki çay ve ekmek sayaçlarından. DSÖ eklenen şekerin günde 25 g'ın altında kalmasını önerir.</p>
    </section>`;

  // Kilo dışı ilerleme (form testi + bel) ve kas koruma
  const ff = formFarki(s);
  const { son: sonOl, ilk: ilkOl } = sonOlcumler();
  const belFark = sonOl.bel != null && ilkOl.bel != null ? sonOl.bel - ilkOl.bel : null;
  const fz = formZamani(s);
  const nd = nabizDususu(s, bugun);
  const nsvSatir = (ad, ilk, son, fark, birim, iyi) => `<div class="liste-ogesi"><span class="esnek"><b>${ad}</b><span>${ondalik(ilk)} – ${ondalik(son)} ${birim}</span></span><span class="sag-deger ${iyi ? 'iyi' : iyi === false ? 'uyari' : ''}">${isaretli(fark)}${birim ? `<span class="birim">${birim}</span>` : ''}</span></div>`;
  const nsvKart = `
    <section class="kart" data-tur="nsv">
      <div class="kart-bas">${ikon('yildiz')}<h2>Kilo dışı ilerleme</h2></div>
      <div data-beden-nsv></div>
      ${nd?.iyi ? `<div class="oneri" style="margin-bottom:var(--b-2)">${ikon('kalp')}<div><b>Kondisyonun iyileşiyor</b><p>Dinlenme nabzın 4 haftada ${nd.ilk} – ${nd.son} atım/dk indi. Kalbin aynı işi daha az atımla yapıyor.</p></div></div>` : ''}
      ${ff || belFark ? `<div class="liste">
        ${belFark ? nsvSatir('Bel', ilkOl.bel, sonOl.bel, belFark, 'cm', belFark < 0) : ''}
        ${(ff || []).map((f) => nsvSatir(f.ad, f.ilk, f.son, f.fark, f.birim, f.iyi)).join('')}
      </div>` : `<p class="ikincil">Tartı her zaman hikâyenin tamamını anlatmaz. Ayda bir 5 dakikalık form testi yap (30 sn otur-kalk, 1 km yürüyüş süresi, merdiven, pantolon bedeni); burada ilk testinle karşılaştırılır.</p>`}
      <button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-form>${fz.ilk ? 'İlk form testini yap' : fz.gun ? `Form testi (${fz.gun} gün sonra)` : 'Bu ayın form testi'}</button>
    </section>`;
  const kk = kasKoruma(s);
  const kasKart = kk?.seri?.length >= 2 ? `
    <section class="kart">
      <div class="kart-bas">${ikon('vucut')}<h2>Kas koruma</h2></div>
      ${kk.yeterli ? `
        <div class="istatistik">
          <div><div class="etiket">Yağ kütlesi</div><div class="deger ${kk.son.yag < kk.bas.yag ? 'iyi' : ''}">${isaretli(kk.son.yag - kk.bas.yag)} kg</div></div>
          <div><div class="etiket">Yağsız kütle</div><div class="deger ${kk.uyari ? 'uyari' : ''}">${isaretli(kk.son.yagsiz - kk.bas.yagsiz)} kg</div></div>
        </div>
        ${kk.uyari ? kocKarti({ seviye: 'dikkat', simge: 'et', ust: 'Koçundan', baslik: `Verdiğin kilonun %${sayi(kk.oran * 100)}'i yağsız kütleden`, kompakt: true, sinif: 'ic-kart', metin: 'Protein hedefini tuttur, haftada 2 ev antrenmanı yap.', eylemler: [{ ad: 'Neden önemli?', attr: 'data-hikaye="neden-yagsiz"' }] })
          : `<p class="ikincil kucuk" style="margin-top:var(--b-3)">Son ölçümlere göre verdiğin kilonun büyük kısmı yağdan geliyor: kasın korunuyor.</p>`}`
        : '<p class="ikincil">Navy ölçümleri (boyun, karın) en az 3–4 hafta arayla birikince yağ ve yağsız kütle değişimi burada görünür.</p>'}
    </section>` : '';

  // Ölçü grafiği
  const { son: sonO } = sonOlcumler();
  const bolgeAd = BOLGELER.find((r) => r.id === olcuBolge)?.ad || '';
  const tumO = s.olcum.filter((o) => o[olcuBolge] != null).map((o) => ({ t: o.t, y: o[olcuBolge] }));
  const oDG = DONEM_GUN[olcuDonem];
  const oBit = gunEkle(bugun, -olcuKaydir * oDG), oBasHam = gunEkle(oBit, -oDG + 1);
  const oBas = tumO[0] && oBasHam < tumO[0].t ? tumO[0].t : oBasHam;
  const olcuNoktalar = tumO.filter((x) => x.t >= oBas && x.t <= oBit);
  const oFark = tumO.length >= 2 ? tumO.at(-1).y - tumO[0].y : null;
  const olcuKart = `
    <section class="kart genis g-kart" data-tur="olcu">
      <div class="g-bas"><h2 class="g-ad">Ölçü değişimi: ${esc(bolgeAd)} <span class="g-donem">(cm)</span></h2><a class="metin-dugme" href="#/vucut">Manken</a></div>
      <div class="cip-sira" data-olcu-cipler style="margin:var(--b-2) 0 var(--b-1)">${BOLGELER.filter((r) => sonO[r.id] != null || r.id === 'bel').map((r) => `<button class="cip" data-olcu="${r.id}" aria-pressed="${r.id === olcuBolge}">${r.ad}</button>`).join('')}</div>
      <div class="g-ana"><div class="g-ana-sol"><div class="g-deger" data-g-deger>${tumO.length ? ondalikSabit(tumO.at(-1).y) : '—'}<small>cm</small></div><div class="g-aciklama" data-g-alt>${tumO.length ? `${tarihYaz(tumO.at(-1).t, true)}, son ölçü` : 'Henüz ölçü yok'}</div></div>
        ${oFark != null ? `<div class="g-ana-sag"><div class="g-durum" style="color:var(--metin)">${sayiYaz(oFark, 1)} cm</div><div class="g-aralik-yazi">başlangıçtan</div></div>` : ''}</div>
      <div class="g-cizim" data-olcu-grafik></div>
      ${tumO.length >= 2 ? donemSecici(olcuDonem, { oncekiVar: tumO[0].t < oBas, sonrakiVar: olcuKaydir > 0 }).replace(/data-g-kaydir/g, 'data-o-kaydir').replace(/data-g-donem/g, 'data-o-donem') : ''}
      ${olcuNoktalar.length >= 2 ? degerlerBag() : ''}
    </section>`;

  // Tartı listesi
  const tartilar = [...s.tarti].reverse();
  const gosterilen = tumListe ? tartilar : tartilar.slice(0, 10);
  const trMap = new Map(tr.map((x) => [x.t, x.trend]));
  const listeKart = `
    <section class="kart genis">
      <div class="kart-bas">${ikon('terazi')}<h2>Tartı geçmişi</h2><span class="sag ikincil kucuk">${s.tarti.length} kayıt</span></div>
      <div class="liste">${gosterilen.length ? gosterilen.map((x, i) => {
        const onceki = tartilar[tartilar.indexOf(x) + 1];
        const d = onceki ? x.kg - onceki.kg : 0;
        return `<button class="liste-ogesi" data-tarti-duz="${x.t}">
          <span class="esnek"><b>${ondalikSabit(x.kg)} kg${x.kaynak === 'hc' ? ` <span class="rozet notr hc" title="Health Connect">${x.kaynakAd ? esc(x.kaynakAd) : 'HC'}</span>` : ''}${x.gecmis ? ' <span class="rozet notr gecmis" title="Kiloa kurulumundan önce">geçmiş</span>' : ''}</b><span>${gunAdi(x.t)}, ${tarihYaz(x.t)}, trend ${ondalikSabit(trMap.get(x.t))}</span></span>
          ${onceki ? `<span class="rozet ${d <= 0 ? '' : 'notr'}">${isaretli(d)}</span>` : ''}</button>`;
      }).join('') : '<div class="bos-durum">Henüz tartı yok.</div>'}</div>
      ${tartilar.length > 10 ? `<button class="dugme hayalet tam" style="margin-top:var(--b-3)" data-tum>${tumListe ? 'Daha az göster' : `Tümünü göster (${tartilar.length})`}</button>` : ''}
    </section>`;

  kok.innerHTML = `<div class="izgara iki">${platoKarti()}${kiloKart}${tahminKart}${icgoruKarti(bugun)}${tdeeKart}${hareketKart}${rozetRafi()}${nsvKart}<section class="kart" data-beden-gecmis hidden><div class="kart-bas">${ikon('aski')}<h2>Beden geçmişi</h2><button class="metin-dugme sag" data-beden-ac>Asistan</button></div><div data-beden-gecmis-ic></div></section>${kasKart}${kaloriKart}${dengeKart}${cayKart}${olcuKart}${listeKart}</div>`;

  // Etkin ölçü çipi görünür alana kayar (koordinatör denetimi 3 Aralık: Bel seçiliydi ama görünmüyordu)
  { const c = kok.querySelector('[data-olcu-cipler] [aria-pressed="true"]'), sira = c?.parentElement; if (c && sira) sira.scrollLeft = c.offsetLeft - sira.offsetLeft - 16; }
  const y = (sel, fn) => grafikYerlestir(kok.querySelector(sel), fn);
  if (ilkHafta) y('[data-kilo-grafik]', (w) => tartiNoktalari(kOz.noktalar, { yAralik: kOz.yAralik, genislik: w, yukseklik: 120, etiket: kMet.etiket }));
  else y('[data-kilo-grafik]', (w) => bolgeCizgi({ noktalar: kNok, koridor: kor, tur: 'dogrusal', r: 2.6, birim: 'kg', genislik: w, yukseklik: 200, baslangic: kp.bas, bitis: kp.bit,
    trend: kOz?.noktalar.map((x) => ({ t: x.t, y: x.trend })), yAralik: kOz?.yAralik,
    sonEtiket: kp.bit === bugun ? 'Bugün' : null, etiket: kiloAriaOzeti(kNok, kDurum), bos: '2 tartıdan sonra çizgi burada belirecek.', durumAdlari: { aralik: 'Beklenen aralıkta', ust: 'Beklenenden yavaş', alt: 'Beklenenden hızlı' } }));
  y('[data-kalori-grafik]', (w) => bolgeCizgi({ noktalar: kalGun, bant: kBant, tur: 'egri', r: 3.4, birim: 'kcal', basamak: 0, genislik: w, yukseklik: 190, bitis: gunEkle(bugun, -1), sonEtiket: 'Dün', sonBalon: false,
    yCizgiler: [kBant.alt, kBant.ust], etiket: `Kalori, son ${kalGun.length} gün; ortalama ${kalOrt != null ? sayi(kalOrt) : '—'} kcal, hedef ${sayi(pl.hedef)} kcal`, bos: '2 günlük kayıttan sonra çizgi burada belirecek.', durumAdlari: { aralik: 'Hedefte', ust: 'Hedefin üstünde', alt: 'Hedefin altında' } }));
  y('[data-denge-grafik]', (w) => dengeSeridi({ alinan: dunT.k, harcanan, plan: -pl.acik, genislik: w }));
  y('[data-hareket-grafik]', (w) => hedefKutulari({ degerler: haftalar.map((h) => (h.gun ? h.ort : NaN)), hedef: ah.hedef, etiketler: ayGecisliEtiketler(haftalar.map((h) => gunEkle(h.sonGun, -6))).map((e, i) => (i === 7 ? 'Bu hafta' : e)), bugun: 7, birim: 'adım', genislik: w, yukseklik: 150, etiket: 'Son 8 haftanın günlük ortalama adımı', tarihler: haftalar.map((h) => h.sonGun) }));
  y('[data-seker-grafik]', (w) => inceCubuklar({ degerler: yedi.map((x) => x.seker), hedef: null, ustSinir: 25, etiketler: [gunKisa(yedi[0].a), gunKisa(yedi[3].a), 'Bugün'], birim: 'g', renk: 'var(--g-etiket)', genislik: w, yukseklik: 96, etiket: 'Son 7 gün çaydan gelen şeker', bos: 'Bu hafta çaya şeker eklenmedi.', noktaEtiket: (i) => tarihYaz(yedi[i].a, true) }));
  y('[data-ekmek-grafik]', (w) => inceCubuklar({ degerler: yedi.map((x) => x.ekmek), hedef: null, tamSayi: true, etiketler: [gunKisa(yedi[0].a), gunKisa(yedi[3].a), 'Bugün'], birim: 'dilim', renk: 'var(--karb)', genislik: w, yukseklik: 96, etiket: 'Son 7 gün ekmek dilimi', bos: 'Bu hafta ekmek sayacı boş.', noktaEtiket: (i) => tarihYaz(yedi[i].a, true) }));
  turKontrol('ilerleme');
  // Beden geçmişi ve kilo dışı ilerlemedeki beden satırı (tablolar tembel yüklenir)
  if (s.olcum.some((o) => o.gogus != null)) import('../bedenEkran.js').then((m) => {
    const k = kok.querySelector('[data-beden-gecmis]');
    const html = m.bedenGecmisHtml();
    if (k && html) { k.querySelector('[data-beden-gecmis-ic]').innerHTML = html; k.hidden = false; }
    const n = m.bedenNsv();
    const yer = kok.querySelector('[data-beden-nsv]');
    if (n && yer) yer.innerHTML = `<div class="liste-ogesi"><span class="esnek"><b>${n.ad}</b><span>${n.ilk} yerine ${n.son}</span></span><span class="sag-deger iyi">bir beden küçük</span></div>`;
  }).catch(() => {});
  rozetKutla();
  y('[data-olcu-grafik]', (w) => bolgeCizgi({ noktalar: olcuNoktalar, renk: 'var(--g-bant)', tur: 'dogrusal', r: 3, birim: 'cm', genislik: w, yukseklik: 180, baslangic: olcuNoktalar[0]?.t, bitis: olcuNoktalar.at(-1)?.t,
    etiket: `${bolgeAd} çevresi, ${olcuNoktalar.length} ölçü`, bos: 'İkinci ölçüden sonra değişim çizgisi burada belirecek. İki haftada bir ölçmen yeterli.' }));
  grafikBagla(kok);

  kok.onclick = (e) => {
    if (kocTiklama(e, bugun)) return;
    if (e.target.closest('[data-beden-ac]')) { import('../bedenEkran.js').then((m) => m.bedenAsistaniAc()); return; }
    const dn = e.target.closest('[data-g-donem]');
    if (dn) { kiloDonem = dn.dataset.gDonem; kiloKaydir = 0; render(kok); return; }
    const kz = e.target.closest('[data-g-kaydir]');
    if (kz && !kz.disabled) { kiloKaydir = Math.max(0, kiloKaydir - +kz.dataset.gKaydir); render(kok); return; }
    const od = e.target.closest('[data-o-donem]');
    if (od) { olcuDonem = od.dataset.oDonem; olcuKaydir = 0; render(kok); return; }
    const oz = e.target.closest('[data-o-kaydir]');
    if (oz && !oz.disabled) { olcuKaydir = Math.max(0, olcuKaydir - +oz.dataset.oKaydir); render(kok); return; }
    const o = e.target.closest('[data-olcu]');
    if (o) { olcuBolge = o.dataset.olcu; olcuKaydir = 0; render(kok); return; }
    if (e.target.closest('[data-tarti]')) { tartiAc(bugun, s.tarti.find((x) => x.t === bugun)?.kg ?? null); return; }
    const td = e.target.closest('[data-tarti-duz]');
    if (td) { tartiAc(td.dataset.tartiDuz, s.tarti.find((x) => x.t === td.dataset.tartiDuz).kg); return; }
    if (e.target.closest('[data-form]')) { import('../saglikEkran.js').then((m) => m.saglikAc('form')); return; }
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

const korAt = (kor, t) => kor?.find((k) => k.t === t) || null;
function kiloAriaOzeti(n, d) {
  if (n.length < 2) return 'Kilo grafiği: henüz yeterli tartı yok';
  return `Kilo, ${gunFarki(n[0].t, n.at(-1).t) + 1} günde ${ondalikSabit(n[0].y)} kg'dan ${ondalikSabit(n.at(-1).y)} kg'a${d ? `; ${d[0].toLocaleLowerCase('tr')}` : ''}`;
}
