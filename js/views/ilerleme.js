// İlerleme: kilo trendi, tahmin, uyarlanabilir harcama, kalori geçmişi, ölçü grafikleri.
import { store, anahtar, gunEkle, gunFarki } from '../store.js';
import { sayacDegeri, eklenenSeker } from '../calc.js';
import { plan, trend, haftalikHiz, tahmin, uyarlanabilirTdee, gunToplam, tdeeFormul, sonOlcumler, hallYolu } from '../calc.js';
import { BOLGELER } from '../content.js';
import { ortak, grafikDoldur } from '../ortak.js';
import { ikon, esc, sayi, ondalik, isaretli, tarihYaz, tarihNesne, gunAdi, mezura } from '../ui.js';
import { cizgiGrafik, cubukGrafik } from '../charts.js';
import { tartiAc } from '../sayfalar.js';
import { soru, turKontrol } from '../tur.js';
import { rozetRafi, rozetKutla } from '../rozet.js';
import { formFarki, kasKoruma, formZamani } from '../saglik.js';
import { nabizDususu } from '../hcVeri.js';
import { platoKarti, icgoruKarti, kocTiklama } from '../kocEkran.js';
import { beklentiAraligi, suAciklamasi } from '../koc.js';

let aralik = 90;
let olcuBolge = 'bel';
let tumListe = false;

export function render(kok) {
  const s = store.get();
  const p = s.profil;
  const pl = plan(p);
  const tr = trend();
  const bugun = anahtar();
  if (ortak.parametre('tarti')) setTimeout(() => tartiAc(bugun, s.tarti.find((x) => x.t === bugun)?.kg ?? null), 50);

  const sinir = aralik ? gunEkle(bugun, -aralik) : '0000';
  const noktalar = tr.filter((x) => x.t >= sinir).map((x) => ({ t: x.t, y: x.kg, trend: x.trend }));
  const son = tr[tr.length - 1];
  const bas = p.baslangicKilo || s.tarti[0]?.kg;
  const hiz = haftalikHiz();
  const th = tahmin();

  const kiloKart = `
    <section class="kart genis" data-tur="kilo">
      <div class="kart-bas">${ikon('terazi')}<h2>Kilo trendi ${soru('trend')}</h2><button class="dugme kucuk-d sag" data-tarti>${ikon('arti', 'k')} Tartı</button></div>
      <div class="cip-sira" style="margin-bottom:var(--b-3)">${[[30, '30 gün'], [90, '3 ay'], [365, '1 yıl'], [0, 'Tümü']].map(([v, ad]) => `<button class="cip" data-aralik="${v}" aria-pressed="${v === aralik}">${ad}</button>`).join('')}</div>
      <div class="grafik-kutu" data-kilo-grafik></div>
      ${s.tarti.length >= 2 ? '<p class="ikincil kucuk" style="margin-top:var(--b-2)">Noktalar tartıların, çizgi günlük dalgalanmayı süzen trend. Kararlarını çizgiye göre ver.</p>' : ''}
      <div class="istatistik dort" style="margin-top:var(--b-4)">
        <div><div class="etiket">Başlangıç</div><div class="deger">${bas ? ondalik(bas) + ' kg' : '—'}</div></div>
        <div><div class="etiket">Şimdi (trend)</div><div class="deger">${son ? ondalik(son.trend) + ' kg' : '—'}</div></div>
        <div><div class="etiket">Toplam</div><div class="deger ${son && bas - son.trend > 0 ? 'iyi' : ''}">${son && bas ? isaretli(son.trend - bas) + ' kg' : '—'}</div></div>
        <div><div class="etiket">Haftalık hız</div><div class="deger">${hiz != null ? isaretli(hiz) + ' kg' : '—'}</div></div>
      </div>
    </section>`;

  let tahminMetin;
  if (!th) tahminMetin = 'Hedef kilo belirlenmemiş.';
  else if (th.ulasti) tahminMetin = 'Hedef kilona ulaştın. Yeni hedefi “Daha › Profil ve hedefler” bölümünden belirleyebilirsin.';
  else if (!th.tarih) tahminMetin = `Hedefine ${ondalik(th.kalan)} kg var; bu hızla 3 yıl içinde görünmüyor. Hız ayarını Daha › Profil ve hedefler'den gözden geçir.`;
  else {
    // Enerji 2.0: Hall modeli (glikojen + yağ + yağsız kütle, metabolik uyum) haftalık kontrol kuralıyla simüle edilir
    const ilk2 = s.tarti.length && gunFarki(s.tarti[0].t, bugun) < 14;
    tahminMetin = `Hedefine (${ondalik(p.hedefKilo)} kg) ${ondalik(th.kalan)} kg kaldı. Hedefini her hafta güncellersek <b>${tarihYaz(anahtar(th.tarih), true)}</b> civarında ulaşırsın
      <span class="ikincil kucuk" style="display:block;margin-top:var(--b-2)">Hedefin %90'ını yersen ${tarihYaz(anahtar(th.iyimser), true)}, %110'unu yersen ${th.kotumser ? tarihYaz(anahtar(th.kotumser), true) : 'daha geç'}. Hedefe vardığında bakım kalorin ≈ ${sayi(th.bakim)} kcal. Kilo verdikçe hız doğal olarak yavaşlar.${ilk2 ? ' İlk haftadaki hızlı düşüşün bir kısmı su; normal, sevin ama şaşırma.' : ''}</span>`;
  }
  const su = suAciklamasi(bugun);
  if (su && th && !th.ulasti) tahminMetin += `<span class="ikincil kucuk" style="display:block;margin-top:var(--b-2)">${su.metin}</span>`;
  const yuzde = bas && son && p.hedefKilo < bas ? Math.max(0, Math.min(1, (bas - son.trend) / (bas - p.hedefKilo))) : 0;
  const tahminKart = `
    <section class="kart" data-tur="yolculuk">
      <div class="kart-bas"><h2>Hedefe yolculuk</h2></div>
      ${bas && p.hedefKilo < bas ? `
      ${mezura({ deger: son ? Math.max(0, bas - son.trend) : 0, hedef: bas - p.hedefKilo, adim: 1, etiket: 5, bant: 28, konu: 'kilo', birim: 'kg', hedefYazi: `hedef ${ondalik(p.hedefKilo)} kg`, etiketAd: `Başlangıç ${ondalik(bas)} kg, şimdi ${son ? ondalik(son.trend) : '—'} kg, hedef ${ondalik(p.hedefKilo)} kg` })}
      <p class="ikincil kucuk">Şeritteki rakamlar: verdiğin kilo (başlangıç ${ondalik(bas)} kg)</p>
      <div class="ikili-rakam"><div><b>${son ? ondalik(son.trend) : '—'} kg</b>buradasın</div><div><b>%${sayi(yuzde * 100)}</b>yolun tamamlandı</div></div>` : ''}
      <p style="margin-top:var(--b-3)">${tahminMetin}</p>
      ${beklenenYol(p, s, tr)}
      ${bas && p.hedefKilo < bas ? `<div class="satir sar" style="gap:var(--b-2);margin-top:var(--b-3)">${[0.05, 0.1, 0.15].map((o) => { const k = bas * (1 - o); const ok = son && son.trend <= k; return `<span class="rozet ${ok ? 'tamam' : 'notr'}">${ok ? '✓ ' : ''}%${o * 100}: ${ondalik(k)} kg</span>`; }).join('')}</div>
        <p class="ikincil kucuk" style="margin-top:var(--b-2)">%5–10'luk kayıp tansiyon, kan şekeri ve eklem ağrısında ölçülebilir iyileşme sağlar.</p>` : ''}
    </section>`;

  const u = uyarlanabilirTdee();
  const formul = Math.round(tdeeFormul(p));
  let tdeeIcerik;
  // Enerji 2.0: harcama ilk tartıdan itibaren Kalman filtresiyle öğrenilir; güven orta olunca hedefe yansır
  if (!u || u.tdee == null) {
    tdeeIcerik = `<p>Denge, öğünlerini ve tartılarını izleyip <b>senin gerçek harcamanı</b> öğrenecek. İlk tartını gir; o zamana kadar formül: ${sayi(formul)} kcal.</p>`;
  } else if (u.bekci) {
    tdeeIcerik = `<div class="oneri uyari">${ikon('bilgi')}<div><b>Kayıtlarında bir şey eksik olabilir</b><p>Hesaplanan harcama (~${sayi(u.tdee)}) formülden çok uzak; hedefini değiştirmedik. <button class="hikaye-bag" data-hikaye="neden-bekci">Birlikte bakalım</button></p></div></div>`;
  } else if (u.guven === 'dusuk') {
    const ilerleme = Math.max(0, Math.min(1, (350 - (u.tdee_sd ?? 350)) / 130));
    tdeeIcerik = `<p>Denge harcamanı tartından ve kayıtlarından <b>öğreniyor</b>. Şu anki tahmin ~${sayi(u.tdee)} kcal (± ${sayi(u.tdee_sd)}).</p>
      <div style="margin-top:var(--b-3)">${mezura({ deger: ilerleme * 100, hedef: 100, adim: 10, etiket: 1000, bant: 14, konu: 'kilo', yazi: false, etiketAd: `Öğrenme %${sayi(ilerleme * 100)}` })}</div>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Güven orta olunca hedefin buna göre ayarlanır${u.hazirTarih ? ` (tahminen ${tarihYaz(u.hazirTarih, true)})` : ''}. İlk 2 haftanın tartıları su yüzünden az ağırlık taşır. Her gün tartılmak ve günü tamamlamak öğrenmeyi hızlandırır. Şimdilik formül: ${sayi(formul)} kcal. <button class="hikaye-bag" data-hikaye="kurulum-hesap">Nasıl?</button></p>`;
  } else {
    const fark = u.tdee - formul;
    const kaynak = pl.tdeeKaynak === 'veri' ? `Günlük hedefin tamamen bu değere göre ${sayi(pl.hedef)} kcal.` : pl.tdeeKaynak === 'karma' ? `Güven orta olduğu için formülle yarı yarıya harmanlandı; hedefin ${sayi(pl.hedef)} kcal.` : 'Hedef formülle hesaplanıyor.';
    tdeeIcerik = `
      <div class="satir arasi"><div><span class="buyuk-sayi">${sayi(u.tdee)}</span><span class="birim">kcal/gün ± ${sayi(u.tdee_sd)} kcal</span></div>
        <span class="rozet ${u.guven === 'yuksek' ? '' : 'notr'}">Güven: ${u.guven === 'yuksek' ? 'yüksek' : 'orta'}</span></div>
      <p style="margin-top:var(--b-3)">Son 28 günün ${u.tamamGun} tamamlanmış gününde ortalama ${u.ortalama != null ? sayi(u.ortalama) : '—'} kcal yazdın${u.degisim != null ? `; su dalgası ayıklanmış kilon ${isaretli(u.degisim)} kg değişti` : ''}. Yazdığın kaloriye denk harcaman formülden ${isaretli(fark, sayi)} kcal ${fark >= 0 ? 'yüksek' : 'düşük'}.</p>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">${p.uyarlanabilir ? kaynak : 'Uyarlanabilir hedef kapalı; ayarlardan açabilirsin.'} Eksik yazdığın kalemler varsa Denge bunu kendiliğinden telafi eder. <button class="hikaye-bag" data-hikaye="kurulum-hesap">Nasıl?</button></p>`;
  }
  const tdeeKart = `<section class="kart"><div class="kart-bas">${ikon('alev')}<h2>Gerçek harcaman ${soru('harcama')}</h2></div>${tdeeIcerik}</section>`;

  // Kalori geçmişi
  const gunSay = window.innerWidth < 480 ? 14 : 28;
  const gunler = [];
  let toplam = 0, sayilan = 0;
  for (let i = gunSay - 1; i >= 0; i--) {
    const a = gunEkle(bugun, -i);
    const t = gunToplam(a);
    const tahmini = !!store.get().gunler[a]?.tahmini;
    gunler.push({ k: t.k, tahmini, etiket: a.slice(8), baslik: `${gunAdi(a)} ${tarihYaz(a, true)}${tahmini ? ' (tahmini)' : ''}` });
    if (t.kayit) { toplam += t.k; sayilan++; }
  }
  const kaloriKart = `
    <section class="kart genis">
      <div class="kart-bas">${ikon('ogun')}<h2>Son ${gunSay} gün kalori</h2><span class="sag ikincil kucuk">Ortalama ${sayilan ? sayi(toplam / sayilan) : '—'} kcal</span></div>
      <div class="grafik-kutu" data-kalori-grafik></div>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Kesikli çizgi günlük hedefin (${sayi(pl.hedef)} kcal). Turuncu çubuklar hedefin %5'ten fazla üstü, kesikli çubuklar tahmini girilen günler (harcama hesabına katılmaz).</p>
    </section>`;

  // Son 7 gün: çaydan gelen şeker ve ekmek dilimi
  const yedi = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)).map((a) => {
    const sy = sayacDegeri(s.gunler[a]);
    return { a, seker: sy.ekSeker, ekmek: sy.ekmek, ekSeker: eklenenSeker(a) };
  });
  const sekerMax = Math.max(20, ...yedi.map((x) => x.seker));
  const ekmekMax = Math.max(4, ...yedi.map((x) => x.ekmek));
  const sekerTop = yedi.reduce((a, x) => a + x.seker, 0);
  const ekmekGun = yedi.filter((x) => x.ekmek).length;
  const ekmekOrt = ekmekGun ? yedi.reduce((a, x) => a + x.ekmek, 0) / ekmekGun : 0;
  const cubuklar = (alan, max, renk) => yedi.map((x) => `<span class="mini-cubuk" title="${tarihYaz(x.a, true)}: ${ondalik(x[alan])}"><i style="height:${(x[alan] / max) * 100}%;background:${renk}"></i><small>${gunAdi(x.a).slice(0, 2)}</small></span>`).join('');
  const cayKart = `
    <section class="kart">
      <div class="kart-bas">${ikon('kupa')}<h2>Çay ve ekmek, son 7 gün</h2></div>
      <div class="satir arasi"><span class="ikincil kucuk">Çaydan gelen şeker</span><b>${sayi(sekerTop)} g, ${sayi(sekerTop * 3.87)} kcal</b></div>
      <div class="mini-grafik">${cubuklar('seker', sekerMax, 'var(--uyari)')}</div>
      <div class="satir arasi" style="margin-top:var(--b-3)"><span class="ikincil kucuk">Ekmek (günlük ortalama)</span><b>${ondalik(ekmekOrt)} dilim</b></div>
      <div class="mini-grafik">${cubuklar('ekmek', ekmekMax, 'var(--karb)')}</div>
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
        ${kk.uyari ? `<div class="oneri uyari" style="margin-top:var(--b-3)">${ikon('bilgi')}<div><b>Verdiğin kilonun %${sayi(kk.oran * 100)}'i yağsız kütleden</b><p>Protein hedefini tuttur, haftada 2 ev antrenmanı yap. <button class="hikaye-bag" data-hikaye="neden-yagsiz">Neden?</button></p></div></div>`
          : `<p class="ikincil kucuk" style="margin-top:var(--b-3)">Son ölçümlere göre verdiğin kilonun büyük kısmı yağdan geliyor: kasın korunuyor.</p>`}`
        : '<p class="ikincil">Navy ölçümleri (boyun, karın) en az 3–4 hafta arayla birikince yağ ve yağsız kütle değişimi burada görünür.</p>'}
    </section>` : '';

  // Ölçü grafiği
  const olcuNoktalar = s.olcum.filter((o) => o[olcuBolge] != null).map((o) => ({ t: o.t, y: o[olcuBolge] }));
  const { son: sonO } = sonOlcumler();
  const olcuKart = `
    <section class="kart genis">
      <div class="kart-bas">${ikon('mezura')}<h2>Ölçü değişimi</h2><a class="metin-dugme sag" href="#/vucut">Manken</a></div>
      <div class="cip-sira" style="margin-bottom:var(--b-3)">${BOLGELER.filter((r) => sonO[r.id] != null || r.id === 'bel').map((r) => `<button class="cip" data-olcu="${r.id}" aria-pressed="${r.id === olcuBolge}">${r.ad}</button>`).join('')}</div>
      <div class="grafik-kutu" data-olcu-grafik></div>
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
          <span class="esnek"><b>${ondalik(x.kg)} kg${x.kaynak === 'hc' ? ` <span class="rozet notr hc" title="Health Connect">${x.kaynakAd ? esc(x.kaynakAd) : 'HC'}</span>` : ''}${x.gecmis ? ' <span class="rozet notr gecmis" title="Denge kurulumundan önce">geçmiş</span>' : ''}</b><span>${gunAdi(x.t)}, ${tarihYaz(x.t)}, trend ${ondalik(trMap.get(x.t))}</span></span>
          ${onceki ? `<span class="rozet ${d <= 0 ? '' : 'notr'}">${isaretli(d)}</span>` : ''}</button>`;
      }).join('') : '<div class="bos-durum">Henüz tartı yok.</div>'}</div>
      ${tartilar.length > 10 ? `<button class="dugme hayalet tam" style="margin-top:var(--b-3)" data-tum>${tumListe ? 'Daha az göster' : `Tümünü göster (${tartilar.length})`}</button>` : ''}
    </section>`;

  kok.innerHTML = `<div class="izgara iki">${platoKarti()}${kiloKart}${tahminKart}${icgoruKarti(bugun)}${tdeeKart}${rozetRafi()}${nsvKart}<section class="kart" data-beden-gecmis hidden><div class="kart-bas">${ikon('aski')}<h2>Beden geçmişi</h2><button class="metin-dugme sag" data-beden-ac>Asistan</button></div><div data-beden-gecmis-ic></div></section>${kasKart}${kaloriKart}${cayKart}${olcuKart}${listeKart}</div>`;

  grafikDoldur(kok, '[data-kilo-grafik]', (w) => cizgiGrafik({ noktalar, hedef: p.hedefKilo, genislik: w, bitis: bugun, bos: 'İlk tartını gir, trend çizgisi burada oluşacak.', tekNot: '2–3 tartıdan sonra trend çizgin oluşur. Her sabah aç karnına tartıl.' }));
  grafikDoldur(kok, '[data-kalori-grafik]', (w) => cubukGrafik({ gunler, hedef: pl.hedef, genislik: w }));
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
  grafikDoldur(kok, '[data-olcu-grafik]', (w) => cizgiGrafik({ noktalar: olcuNoktalar, birim: 'cm', trendVar: false, genislik: w, yukseklik: 180, bitis: bugun, bos: 'Bu bölge için en az bir ölçü gir. Ölçüm sekmesindeki mankene dokun.', tekNot: 'İkinci ölçüden sonra değişim çizgisi oluşur. İki haftada bir ölçmen yeterli.' }));

  kok.onclick = (e) => {
    if (kocTiklama(e, bugun)) return;
    if (e.target.closest('[data-beden-ac]')) { import('../bedenEkran.js').then((m) => m.bedenAsistaniAc()); return; }
    const a = e.target.closest('[data-aralik]');
    if (a) { aralik = +a.dataset.aralik; render(kok); return; }
    const o = e.target.closest('[data-olcu]');
    if (o) { olcuBolge = o.dataset.olcu; render(kok); return; }
    if (e.target.closest('[data-tarti]')) { tartiAc(bugun, s.tarti.find((x) => x.t === bugun)?.kg ?? null); return; }
    const td = e.target.closest('[data-tarti-duz]');
    if (td) { tartiAc(td.dataset.tartiDuz, s.tarti.find((x) => x.t === td.dataset.tartiDuz).kg); return; }
    if (e.target.closest('[data-form]')) { import('../saglikEkran.js').then((m) => m.saglikAc('form')); return; }
    if (e.target.closest('[data-tum]')) { tumListe = !tumListe; render(kok); }
  };
}

// Beklenen yol (BILIM_PLANI §2.5): başlangıç kilosundan Hall modeli + haftalık kontrol; bant hedefin %90–%110'u.
// Üstüne gerçek trend. Sade SVG, tema renkleriyle; 2 yıl ya da hedefe varış.
function beklenenYol(p, s, tr) {
  if (!p.hedefKilo || !s.tarti.length || tr.length < 2) return '';
  const bas = s.tarti[0];
  if (p.hedefKilo >= bas.kg - 0.5) return '';
  const orta = hallYolu(p, bas.kg, 1, { gun: 730 }), iyi = hallYolu(p, bas.kg, 0.9, { gun: 730 }), kotu = hallYolu(p, bas.kg, 1.1, { gun: 730 });
  const gerc = tr.map((x) => ({ g: gunFarki(bas.t, x.t), kg: x.trend }));
  const gMax = Math.max(gerc.at(-1).g + 14, orta.yol.at(-1).g, 56);
  const kgMin = Math.min(p.hedefKilo, ...kotu.yol.map((x) => x.kg), ...iyi.yol.map((x) => x.kg)) - 1;
  const kgMax = bas.kg + 1;
  const W = 640, H = 170, sol = 40, sag = 10, ust = 10, alt = 22;
  const x = (g) => sol + (Math.min(g, gMax) / gMax) * (W - sol - sag);
  const y = (kg) => ust + ((kgMax - kg) / (kgMax - kgMin)) * (H - ust - alt);
  const yolD = (l) => l.filter((q) => q.g <= gMax).map((q, i) => `${i ? 'L' : 'M'}${x(q.g).toFixed(1)} ${y(q.kg).toFixed(1)}`).join('');
  const ust1 = iyi.yol.filter((q) => q.g <= gMax), alt1 = kotu.yol.filter((q) => q.g <= gMax);
  const bant = `M${ust1.map((q) => `${x(q.g).toFixed(1)} ${y(q.kg).toFixed(1)}`).join('L')}L${[...alt1].reverse().map((q) => `${x(q.g).toFixed(1)} ${y(q.kg).toFixed(1)}`).join('L')}Z`;
  const ay = Math.round(gMax / 30);
  return `<figure class="beklenen-yol" aria-label="Beklenen yol: modelin tahmini bandı ve gerçek trendin">
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img">
      <path class="by-bant" d="${bant}"/>
      <path class="by-orta" d="${yolD(orta.yol)}" fill="none"/>
      <line class="by-hedef" x1="${sol}" x2="${W - sag}" y1="${y(p.hedefKilo).toFixed(1)}" y2="${y(p.hedefKilo).toFixed(1)}"/>
      <path class="by-gercek" d="${yolD(gerc)}" fill="none"/>
      <text class="by-yazi" x="4" y="${(y(bas.kg) + 4).toFixed(1)}">${ondalik(bas.kg)}</text>
      <text class="by-yazi" x="4" y="${(y(p.hedefKilo) + 4).toFixed(1)}">${ondalik(p.hedefKilo)}</text>
      <text class="by-yazi" x="${W - sag}" y="${H - 4}" text-anchor="end">${ay} ay</text>
    </svg>
    <figcaption class="ikincil kucuk"><span class="by-ornek gercek"></span> gerçek trendin, <span class="by-ornek bant"></span> beklenen yol (hedefin %90–110'u)</figcaption>
  </figure>`;
}

