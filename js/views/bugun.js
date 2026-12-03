// Bugün: kahraman rakam + mezura (kalori, protein), su bardakları, öğün satırları, koç kartları, kilo, hareket.
import { simgeKutusu, simgeGlif } from '../simgeler.js';
import { store, anahtar, OGUNLER, gunOku, gunFarki } from '../store.js';
import { SAYAC, sayacDegeri, sebzeMeyve, adimHedefi, adimKaynagi } from '../calc.js';
import { enTuzlular, plan, hareketEki, gunToplam, ogunToplam, suHedefi, bki, bkiSinif, BKI_SINIRLARI, trend, haftalikHiz, adimKcal, sonOlcumler, belBoy, seriDurumu } from '../calc.js';
import { BILGI_KARTLARI } from '../content.js';
import { gunOnerileri, kotuGun } from '../oneri.js';
import { ortak } from '../ortak.js';
import { ikon, esc, sayi, ondalik, iki, isaretli, mezura, mezuraTitresim, bildir, halkaSvg, sayfaAc } from '../ui.js';
import { kucukEgri } from '../charts.js';
import { tartiAc, hareketAc, adimAc, suEkle, suAyarAc, yedekAl, yedekGecikmesi } from '../sayfalar.js';
import { yemekEkleAc } from '../yemekSec.js';
import { gorevSatiri, gorevTiklama, kutlamaKontrol, ogrenmeHaftasi, haftaOzetiAc } from '../program.js';
import { soru, turKontrol } from '../tur.js';
import { rozetKutla } from '../rozet.js';
import { sablonlar, kalemleriEkle, ozetle, sonOgunler } from '../store.js';
import { gunEkle, gun as gunAl, uid } from '../store.js';
import { antrenmanHaftasi, haftaninAntrenmani, haftaPlani, antrenmanYapildi, yuruyusHedefi } from '../antrenman.js';
import { egerKarti, kocTiklama, kuralKarti } from '../kocEkran.js';
import { modKarti, modTiklama } from '../modEkran.js';

const SAAT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 10v2l1 1"/></svg>';
// Adım kutusu (Prompt R3): sayı ve hedef, halka, kaynak ve son eşitleme saati, hareketten gelen kcal.
// Boş durum: saat seçili ama bağlı değilse "Saatini bağla" (A2 rehberi); değilse elle gir.
function adimKutusu(tarih = anahtar()) {
  const s = store.get();
  const g = s.gunler?.[tarih];
  const adim = g?.adim || 0;
  const { hedef } = adimHedefi(tarih);
  const kaynak = adimKaynagi(tarih);
  const kcal = adimKcal(adim, s.profil);
  const eklendi = adim && hareketEki(tarih, plan()).kcal > 0;
  const saatSecili = s.profil.saat && s.profil.saat !== 'yok';
  const bagli = !!s.hc?.bagli;
  let alt;
  if (adim) alt = `<span class="kutu-not">${SAAT_SVG}${esc(kaynak)}</span>${kcal ? `<span class="kutu-not">${sayi(kcal)} kcal hareket${eklendi ? ', hedefine eklendi' : ''}</span>` : ''}`;
  else if (saatSecili && !bagli) alt = `<button class="kutu-eylem" data-hikaye="rehber-saat">${SAAT_SVG}Saatini bağla</button>`;
  else alt = `<span class="kutu-not">${bagli ? 'Henüz adım gelmedi' : (!!window.Capacitor?.isNativePlatform?.() && !!window.Capacitor?.Plugins?.Health) ? 'Health Connect bağlı değil' : 'Telefonun ya da saatin sayar'}</span><button class="kutu-eylem" data-adim-gir>Elle gir</button>`;
  return `<section class="kutu kutu-adim" data-adim-kutu ${adim ? 'data-adim-detay role="button" tabindex="0" aria-label="Adım ayrıntısı"' : ''}>
    <div class="kutu-bas">${kutuSimgesi('adim')}<span>Adım</span></div>
    <div class="kutu-ana"><div><div class="kutu-deger">${adim ? sayi(adim) : '0'}<span class="birim">adım</span></div><div class="kutu-not">/ ${sayi(hedef)} adım hedef</div></div>${halkaSvg(adim / hedef)}</div>
    ${alt}
  </section>`;
}

// Kutu başlığı simgesi (R9b): Gece 28 px koyu kutu, Gün'ün renkli kutusunda kutusuz beyaz glif (CSS biri gösterir)
const kutuSimgesi = (ad) => `<span class="kb-simge">${simgeKutusu(ad, 28)}${simgeGlif(ad, 20, '#FFFFFF')}</span>`;

// Gece kalori göstergesi: 240° yay (sol alttan sağ alta), konu degradesi, hafif parlama, ucunda beyaz top.
let yayNo = 0;
function yayGosterge(oran, acilis) {
  const r = 118, cx = 150, cy = 150, bas = 150, aci = (d) => (d * Math.PI) / 180;
  const nokta = (d) => [cx + r * Math.cos(aci(d)), cy + r * Math.sin(aci(d))].map((v) => v.toFixed(1));
  const [x0, y0] = nokta(bas), [x1, y1] = nokta(bas + 240), u = bas + 240 * Math.max(0.001, oran), [xu, yu] = nokta(u);
  const id = `yay${++yayNo}`;
  return `<svg class="yay${acilis ? ' acilis' : ''}" viewBox="0 0 300 270" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#FF9A6B"/><stop offset="1" stop-color="#FF5E62"/></linearGradient>
    <filter id="${id}p" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path class="yay-iz" d="M${x0} ${y0} A${r} ${r} 0 1 1 ${x1} ${y1}" stroke-width="14" fill="none" stroke-linecap="round"/>
    ${oran > 0 ? `<path class="yay-dolu" pathLength="1" d="M${x0} ${y0} A${r} ${r} 0 ${240 * oran > 180 ? 1 : 0} 1 ${xu} ${yu}" stroke="url(#${id}g)" stroke-width="14" fill="none" stroke-linecap="round" filter="url(#${id}p)"/><circle class="yay-top" cx="${xu}" cy="${yu}" r="9"/>` : ''}</svg>`;
}

// Mezura ilerleme animasyonu için son çizilen kalori (aynı gün)
let sonKalori = { t: null, k: 0 };

export function render(kok) {
  const s = store.get();
  const p = s.profil;
  const tarih = ortak.gun;
  const bugunMu = tarih === anahtar();
  const pl = plan(p);
  const t = gunToplam(tarih);
  const g = gunOku(tarih);
  const ek = hareketEki(tarih, pl);
  const hareketPayi = ek.kcal;
  const hedef = pl.hedef + hareketPayi;
  const kalan = hedef - t.k;
  const suHedef = suHedefi(p, g);
  const bardak = p.bardak || 250;

  // ---- Kalori kartı
  // 1. hafta (öğrenme haftası): hedef soluk, büyük sayı yenen kcal, aşım rengi ve uyarısı yok.
  const ogrenme = ogrenmeHaftasi(tarih);
  const asim = !ogrenme && t.k > hedef * 1.05;
  const makrolar = [['Protein', 'protein', t.p, pl.protein, 'var(--protein)'], ['Karbonhidrat', 'karbonhidrat', t.c, pl.karb, 'var(--karb)'], ['Yağ', 'yag', t.f, pl.yag, 'var(--yag)']];
  // Kimlik "Mezura": kahraman rakam + mezura; kart değil, satır akışı. Halka yok.
  const buyuk = ogrenme ? t.k : Math.abs(kalan);
  const buyukAd = ogrenme ? 'kcal yendi' : kalan >= 0 ? 'kcal kaldı' : 'kcal fazla';
  // Günün ilk açılışında şerit soldan açılır; öğün eklenince önceki değerden ilerler (100 kcal çentiğinde titreşim)
  let acilis = false, once = null;
  if (bugunMu) {
    try { if (localStorage.getItem('denge.mezuraGun') !== tarih) { acilis = true; localStorage.setItem('denge.mezuraGun', tarih); } } catch { /* depo yok */ }
    if (sonKalori.t === tarih && sonKalori.k < t.k) { once = sonKalori.k; mezuraTitresim(sonKalori.k, t.k); }
  }
  sonKalori = { t: tarih, k: t.k };
  const makroSatir = ([ad, id, v, h]) => `<div><b>${sayi(v)}<small> / ${h} g</small></b><button type="button" class="terim" data-soru="${id}" aria-label="${ad}: nedir?">${ad.toLocaleLowerCase('tr')}</button></div>`;
  // R4: Gece 240° yay göstergesi (ışıltılı), Gün mercan dolu kart. İkisi de çizilir, tema birini gösterir.
  const oran = hedef > 0 ? Math.max(0, Math.min(1, t.k / hedef)) : 0;
  const kaloriKart = `
    <section class="bolum-kalori" data-tur="kalori">
      <div class="kalori-gece">
        <span class="isilti" style="background:#FF5E62;left:-60px;top:-40px"></span>
        ${yayGosterge(oran, acilis)}
        <div class="kg-orta"><b>${sayi(buyuk)}</b><span>${buyukAd} ${soru('kcal')}</span></div>
        <div class="kg-ikili"><div><b>${sayi(t.k)}<span class="birim">kcal</span></b><span>yediğin</span></div><div><b>${sayi(hedef)}<span class="birim">kcal</span></b><span>${hareketPayi ? `hedefin, +${sayi(hareketPayi)} hareket` : 'hedefin'}</span></div></div>
      </div>
      <div class="kalori-gun">
        <small>${ogrenme ? 'Bugün yediğin' : kalan >= 0 ? 'Bugün yiyebileceğin' : 'Hedefin üstünde'}</small>
        <b>${sayi(buyuk)}<span class="birim">kcal</span></b>
        ${mezura({ deger: t.k, hedef, acilis, once, yazi: false })}
        <div class="kgun-alt"><span>${sayi(t.k)} kcal yedin</span><span>Hedef ${sayi(hedef)} kcal</span></div>
      </div>
      ${ogrenme ? '<p class="ikincil kucuk ogrenme-not">Öğrenme haftası: hedefe uymaya çalışma, sadece yaz. Hedef 2. hafta başlıyor.</p>' : ''}
      ${asim ? (() => { const kg = kotuGun(t.k - hedef, p); return `<div class="kotu-gun"><b>${esc(kg.baslik)}</b><p>${esc(kg.metin)}</p></div>`; })() : ''}
      ${t.s > pl.sodyum ? `<p class="tuz-not">${ikon('bilgi', 'k')}<span>Sodyum bugün ${sayi(t.s)} / ${sayi(pl.sodyum)} mg. En çok: ${enTuzlular(tarih).map((x) => `${esc(x.ad)} (${sayi(x.s)} mg)`).join(', ')}. Yarın tartı biraz su tutabilir. <button class="hikaye-bag" data-hikaye="neden-sicrama">Neden?</button></span></p>` : ''}
    </section>
    `;
  const proteinKart = `
    <section class="kart protein-kart">
      <div class="pk-bas"><h2>${simgeKutusu('protein', 28)}Protein ${soru('protein')}</h2><span class="mini"><b>${sayi(t.p)}</b> / ${pl.protein} g</span></div>
      ${mezura({ deger: t.p, hedef: pl.protein, yazi: false, birim: 'g protein', konu: 'protein' })}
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
        <div class="sayac-hucre"><span class="sayac-ad">${ikon('kupa')}Çay <small>bardak</small></span>${adim('cay', sy.cay, 'Bir çay', 'bardak')}</div>
        <div class="sayac-hucre"><span class="sayac-ad ${sy.seker ? 'uyari' : ''}">${ikon('kup')}Şeker <small>küp</small></span>${adim('seker', sy.seker, 'Bir küp şeker', 'küp')}</div>
        <div class="sayac-hucre"><span class="sayac-ad">${ikon('ekmek')}Ekmek <button class="cip ekmek-tur" data-ekmek-tur aria-label="Ekmek türünü değiştir">${ekmekTur.ad}</button></span>${adim('ekmek', sy.ekmek, 'Bir dilim ekmek', 'dilim')}</div>
        <div class="sayac-hucre"><span class="sayac-ad">${ikon('yaprak')}Sebze-meyve <small>${ondalik(sm.toplam)}/${SAYAC.sebzeHedef} porsiyon</small></span><div class="sm-kutular" title="Öğün kayıtlarından kendiliğinden dolar; boş kutuya dokunarak elle ekle">${kutular}</div></div>
      </div>
      ${sy.cay || sy.seker || sy.ekmek ? `<p class="ikincil kucuk">Günün toplamına eklendi: ${sayi(sy.k)} kcal${sy.seker ? `, ${sayi(sy.ekSeker)} g eklenen şeker` : ''}.</p>` : '<p class="ikincil kucuk">Her çay, şeker ve dilim ekmek için bir dokunuş; hepsi kalori toplamına girer.</p>'}
    </section>`;

  // ---- Su
  const bardakSay = Math.ceil(suHedef / bardak);
  const bardaklar = Array.from({ length: Math.min(bardakSay, 20) }, (_, i) => {
    const dolu = Math.max(0, Math.min(1, (t.su - i * bardak) / bardak));
    return `<button class="bardak" style="--d:${dolu * 100}%" data-bardak="${i}" aria-label="${i + 1}. bardak"></button>`;
  }).join('');
  const suKart = `
    <section class="kutu kutu-su su-kart">
      <div class="kutu-bas">${kutuSimgesi('su')}<span>Su</span><button class="ikon-dugme kutu-ayar" data-su-ayar aria-label="Su ayarları">${ikon('ayar', 'k')}</button></div>
      <div class="kutu-deger">${ondalik(t.su / 1000)}<span class="birim">/ ${ondalik(suHedef / 1000)} L</span></div>
      <div class="bardaklar">${bardaklar}</div>
      <div class="kutu-alt"><span class="kutu-not">${sayi(Math.floor(t.su / bardak))} bardak içtin</span>
        <span class="su-dugmeler"><button class="kutu-eylem" data-su="-${bardak}" aria-label="Bir bardak geri al">${ikon('eksi', 'k')}</button><button class="kutu-eylem" data-su="${bardak}" aria-label="Bir bardak su ekle">${ikon('arti', 'k')}</button></span></div>
    </section>`;

  // ---- Öneriler
  const oneriler = gunOnerileri(tarih).slice(0, 3);
  const oneriKart = oneriler.length ? `
    <section class="kart">
      <div class="kart-bas">${ikon('ampul')}<h2>Öneriler</h2></div>
      <div class="yigin">${oneriler.map((o, i) => `
        <div class="oneri ${o.tur}">${ikon(o.ikon)}<div class="esnek"><b>${esc(o.baslik)}</b><p>${esc(o.metin)}</p>
          ${o.eylem ? `<button class="dugme ikincil-d kucuk-d eylem" data-eylem="${i}">${esc(o.eylem.ad)}</button>` : ''}</div></div>`).join('')}
      </div>
    </section>` : '';

  // ---- Öğünler
  const ogunKart = `
    <section class="bolum ogun-bolum">
      <div class="bolum-ust"><h2>Öğünler</h2><a class="metin-dugme" href="#/ogunler">Tümü</a></div>
      <div class="grup">${OGUNLER.map((o) => {
        const liste = g?.ogun?.[o.id] || [];
        const top = ogunToplam(liste);
        const tekrar = !liste.length && bugunMu ? sonOgunler(tarih, o.id, 3)[0] : null;
        return `<div class="liste-ogesi">
          ${tekrar ? `<span class="esnek ogun-bag"><b>${o.ad}</b><button class="tekrar-dugme" data-tekrar="${tekrar.tarih}" data-ogun="${o.id}" aria-label="${o.ad}: ${tekrar.gunOnce === 1 ? 'dünkü' : `${tekrar.gunOnce} gün önceki`} öğünü ekle, ${sayi(tekrar.k)} kcal">${ikon('kopya', 'k')}<span>${tekrar.gunOnce === 1 ? 'Dünkü gibi' : `${tekrar.gunOnce} gün önceki gibi`}: ${esc(tekrar.ozet)}</span></button></span>`
          : `<a class="esnek ogun-bag" href="#/ogunler"><b>${o.ad}</b><span>${liste.length ? esc(liste.slice(0, 3).map((x) => x.ad).join(', ')) + (liste.length > 3 ? ` +${liste.length - 3}` : '') : 'Henüz yazılmadı'}</span></a>`}
          <span class="sag-deger${liste.length ? '' : ' bos'}">${liste.length ? sayi(top.k) : '0'}<span class="birim">kcal</span></span>
          <button class="satir-eylem" data-yemek-ekle data-ogun="${o.id}" aria-label="${o.ad} ekle">${ikon('arti')}</button></div>`;
      }).join('')}</div>
    </section>`;

  // ---- Kilo
  const tr = trend();
  const son = tr[tr.length - 1];
  const hiz = haftalikHiz();
  const baslangic = p.baslangicKilo || s.tarti[0]?.kg;
  const bugunTarti = s.tarti.find((x) => x.t === tarih);
  // Tartı paniği koruması: son tartı önceki trendin 0,8 kg'dan fazla üstündeyse.
  const panik = tr.length >= 3 && son.kg - tr[tr.length - 2].trend > 0.8 ? son.kg - tr[tr.length - 2].trend : 0;
  const ilkIkiHafta = s.tarti.length && gunFarki(s.tarti[0].t, anahtar()) < 14;
  const kiloKart = `
    <section class="kart kilo-kart" data-tur="kilo-kutu">
      <div class="pk-bas"><h2>${simgeKutusu('kilo', 28)}Kilo ${soru('trend')}</h2><a class="metin-dugme" href="#/ilerleme">Grafik</a></div>
      ${son ? `
        <div class="kilo-ana">
          <div><div class="kutu-deger">${ondalik(son.trend)}<span class="birim">kg</span></div>
            <div class="kutu-not">${hiz != null ? `${isaretli(hiz)} kg bu hafta, ` : ''}toplam ${isaretli(son.trend - baslangic)} kg</div></div>
          ${kucukEgri(tr.slice(-30).map((x) => x.trend))}
        </div>
        ${panik ? `<div class="oneri uyari" style="margin-top:var(--b-3)">${ikon('bilgi')}<div><b>Tartı ${ondalik(panik)} kg sıçradı</b><p>Bu büyük ihtimalle su ve tuz; bir günde bu kadar yağ alınmaz. Trend çizgine bak, tek güne değil.</p></div></div>` : ''}
        ${ilkIkiHafta ? '<p class="ikincil kucuk" style="margin-top:var(--b-2)">İlk 2 haftada tartı 2–4 kg hızlı düşebilir; bunun çoğu su ve glikojen.</p>' : ''}` : '<p class="ikincil">İlk tartını gir; trend çizgin 2–3 tartıdan sonra oluşur.</p>'}
      <button class="kutu-eylem kilo-tarti" data-tarti>${ikon('terazi', 'k')} ${bugunTarti ? `Bugün ${ondalik(bugunTarti.kg)} kg, düzenle` : 'Tartı'}</button>
    </section>`;

  // ---- Hareket
  const hareketler = g?.hareket || [];
  const yh = yuruyusHedefi(tarih);
  const ah = antrenmanHaftasi(tarih);
  const antrenmanSatiri = ah ? `<button class="liste-ogesi" data-antrenman>
      <span class="esnek"><b>Ev antrenmanı</b><span>${ah}. hafta, bu hafta ${haftaninAntrenmani(tarih)}/${haftaPlani(ah).gun}${antrenmanYapildi(tarih) ? ', bugün yapıldı' : ''}</span></span>
      <span class="sag-deger">${antrenmanYapildi(tarih) ? ikon('tamam', 'k') : ikon('sag', 'k')}</span></button>` : '';
  const hareketKart = `
    <section class="kart">
      <div class="kart-bas">${ikon('adim')}<h2>Hareket</h2><span class="sag rozet notr">${sayi(t.yakilan)} kcal</span></div>
      <div class="liste">
        <button class="liste-ogesi" data-adim>
          <span class="esnek"><b>Adım${g?.adimKaynak === 'hc' ? ' <span class="rozet notr hc" title="Health Connect: telefon ve saat birlikteyse çift sayım ayıklanır">HC</span>' : ''}</b><span>${g?.adim ? sayi(adimKcal(g.adim)) + ' kcal' : 'Günlük adımını gir'}</span></span>
          <span class="sag-deger">${g?.adim ? `${sayi(g.adim)}<span class="birim">adım</span>` : '—'}</span></button>
        ${hareketler.map((h) => `<button class="liste-ogesi" data-hareket="${h.id}">
          <span class="esnek"><b>${esc(h.ad)}${h.kaynak === 'hc' ? ` <span class="rozet notr hc" title="Health Connect, ${esc(h.kaynakAd || '')}">saat</span>` : ''}</b><span>${h.saat ? `${h.saat}, ` : ''}${h.dk} dk${h.kaynak === 'hc' && h.kaynakAd ? `, ${esc(h.kaynakAd)}` : ''}</span></span><span class="sag-deger">${sayi(h.kcal)}<small>kcal</small></span></button>`).join('')}
      </div>
      ${antrenmanSatiri}
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Bu haftanın adım hedefi: <b>${yh.hedef.toLocaleString('tr-TR')}</b>${yh.tabanOlculdu ? ` (ilk hafta ortalaman ${yh.taban.toLocaleString('tr-TR')}, her hafta +1.000)` : ' (ilk haftanın ortalaması ölçülünce kişiselleşir)'}</p>
      <button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-hareket-ekle>${ikon('arti', 'k')} Egzersiz ekle</button>
    </section>`;

  // ---- Sağlık özeti
  const b = bki(p.kilo, p.boy);
  const sinif = bkiSinif(b);
  const konum = Math.max(0, Math.min(1, (b - 15) / (45 - 15)));
  const { son: olc } = sonOlcumler();
  const bb = olc.bel ? belBoy(olc.bel, p.boy) : null;
  const saglikKart = `
    <section class="kart">
      <div class="kart-bas">${ikon('kalp')}<h2>Sağlık göstergeleri</h2><a class="metin-dugme sag" href="#/daha?hesap=1">Detay</a></div>
      <div class="satir arasi"><div><span class="orta-sayi">${ondalik(b)}</span><span class="birim">BKİ</span> ${soru('bki')}</div><span class="rozet ${sinif.renk === 'iyi' ? '' : sinif.renk}">${sinif.ad}</span></div>
      <div class="skala"><span class="im" style="left:${konum * 100}%"></span></div>
      <div class="skala-etiket"><span>15</span><span>18,5</span><span>25</span><span>30</span><span>35</span><span>40</span><span>45</span></div>
      ${bb ? `<div class="satir arasi" style="margin-top:var(--b-4)"><span class="ikincil">Bel / boy oranı ${soru('belboy')}</span><span><b class="${bb.renk}">${iki(bb.v)}</b> <span class="rozet ${bb.renk === 'iyi' ? '' : bb.renk}">${bb.ad}</span></span></div>`
        : `<p class="ikincil kucuk" style="margin-top:var(--b-4)">Bel ölçünü girersen bel/boy oranını (BKİ'den daha isabetli risk göstergesi) da görürsün.</p>`}
    </section>`;

  // ---- Günün kartı
  const gunNo = Math.floor(Date.now() / 86400000);
  const kart = BILGI_KARTLARI[gunNo % BILGI_KARTLARI.length];
  const bilgiKart = `
    <section class="kart bilgi-kart">
      <div class="kart-bas">${ikon('kitap')}<h2>Günün bilgisi</h2><a class="metin-dugme sag" href="#/daha?kartlar=1">Tümü</a></div>
      <button class="hikaye-onizleme" data-hikaye="${kart.id}"><span class="hk-mini">${ikon('kitap')}</span>
        <span class="esnek"><b>${esc(kart.baslik)}</b><span class="ikincil kucuk">${esc(kart.metin.split(/(?<=\.)\s/)[0])}</span><span class="hikaye-bag">Kartları aç ${ikon('sag', 'k')}</span></span></button>
    </section>`;

  const sd = seriDurumu();
  const seriGun = sd.gun;
  // Seri bozulunca suçlamayan dönüş kartı (bir kez; kapatınca o boşluk için bir daha çıkmaz)
  const donusKart = bugunMu && sd.donus && p.donusGoruldu !== sd.donus.sonKayit ? `
    <section class="kart donus-kart">
      <div class="kart-bas">${ikon('yaprak')}<h2>Tekrar hoş geldin</h2><button class="ikon-dugme sag" data-donus-kapat="${sd.donus.sonKayit}" aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
      <p>Kaldığın yerden devam ediyoruz. Ara vermek yolculuğun parçası; önceki ${sd.donus.oncekiSeri} günlük emeğin tartında ve kayıtlarında duruyor.</p>
      <p class="ikincil kucuk" style="margin-top:var(--b-2)">Bugün tek bir şey yaz: bir öğün, bir bardak su ya da tartı. Seri yeniden başlar.</p>
    </section>` : '';
  const seriRozet = seriGun >= 2 ? `<div class="satir" style="margin:0 2px var(--b-3);gap:var(--b-2)"><span class="rozet">${ikon('alev', 'k')} ${seriGun} gün üst üste kayıt${sd.donduruldu.length ? `, ${sd.donduruldu.length} gün donduruldu` : ''}</span>${!bugunMu ? '<span class="rozet notr">Geçmiş gün görüntüleniyor</span>' : ''}</div>`
    : !bugunMu ? '<div style="margin:0 2px var(--b-3)"><span class="rozet notr">Geçmiş gün görüntüleniyor</span></div>' : '';

  const yedekGun = bugunMu ? yedekGecikmesi() : 0;
  const yedekKart = yedekGun >= 7 ? `
    <section class="kart genis">
      <div class="oneri uyari" style="border:0;padding:0;background:none">${ikon('indir')}<div class="esnek">
        <b>${store.get().sonYedek ? `${yedekGun} gündür yedek almadın` : 'Verilerini yedekle'}</b>
        <p>Tüm kayıtların yalnızca bu telefonda. Tarayıcı verileri temizlenirse ya da telefon değişirse kaybolur. Bir dokunuşla Google Drive'a ya da kendine WhatsApp'tan gönder.</p>
        <button class="dugme kucuk-d eylem" data-yedek>${ikon('indir', 'k')} Şimdi yedekle</button></div></div>
    </section>` : '';

  // Unutulan gün: dün hiç kayıt yoksa sabah sor.
  const dun = gunEkle(tarih, -1);
  const dunVeri = gunOku(dun);
  const unutulan = bugunMu && p.baslangicTarih && p.baslangicTarih <= dun && !gunToplam(dun).kayit && !dunVeri?.bosBirak;
  const unutulanKart = unutulan ? `
    <section class="kart genis unutulan-kart">
      <div class="kart-bas">${ikon('saat')}<h2>Dünü hatırlıyor musun?</h2></div>
      <p class="ikincil">Dün için kayıt yok. Hiç yazmamaktan tahmin bile iyidir; tahmini günler gerçek harcama hesabına katılmaz.</p>
      <div class="secenekler" style="margin-top:var(--b-3)">
        ${sablonlar().length ? `<button class="secenek" data-dun="sablon">${ikon('yildiz')}<div><b>Şablonlardan doldur</b><span>${sablonlar().length} şablonun var</span></div></button>` : ''}
        <button class="secenek" data-dun="yaz">${ikon('ogun')}<div><b>Hatırlıyorum, yazayım</b><span>Dünün öğünlerine git</span></div></button>
      </div>
      <p class="bolum-baslik" style="margin-top:var(--b-4)">Tahmini gir</p>
      <div class="ikili">
        <button class="dugme ikincil-d" data-dun="0.8">Hafif<small>${sayi(pl.hedef * 0.8)}</small></button>
        <button class="dugme ikincil-d" data-dun="1">Normal<small>${sayi(pl.hedef)}</small></button>
        <button class="dugme ikincil-d" data-dun="1.3">Ağır<small>${sayi(pl.hedef * 1.3)}</small></button>
      </div>
      <button class="metin-dugme soluk-d" style="margin-top:var(--b-2)" data-dun="bos">Boş bırak</button>
    </section>` : '';

  // Haftalık kontrol kartı (Prompt M): yeni kontrol görülmediyse; "Neden?" 4 kartlık hikâye açar
  const ko = pl.kontrol;
  const kontrolKart = ko && bugunMu && !ko.goruldu ? `
    <section class="kart kontrol-kart">
      <div class="kart-bas">${ikon('yildiz')}<h2>Haftanın özeti</h2><button class="ikon-dugme sag" data-kontrol-kapat aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
      <p>${ko.onceki == null ? `Harcaman artık tartından ölçülüyor: ~${sayi(ko.tdee)} kcal. Hedefin <b>${sayi(ko.hedef)} kcal</b>; her ${['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'][store.get().profil.kontrolGunu ?? 1]} yeniden bakacağız.`
        : `Bu hafta harcaman ~${sayi(ko.tdee)} kcal. Yeni hedefin <b>${sayi(ko.hedef)} kcal</b>${ko.hedef !== ko.onceki ? ` (${ko.hedef > ko.onceki ? '+' : '−'}${sayi(Math.abs(ko.hedef - ko.onceki))})` : ' (değişmedi)'}.`}</p>
      <button class="hikaye-bag" data-hikaye="kontrol">Haftanı 4 kartta gör ${ikon('sag', 'k')}</button>
    </section>` : '';
  // Telefonda tek sütun (sıra --sira ile); ≥ 900 px iki sütun: solda görev + öğünler, sağda kalori, sayaçlar, su, kilo (Tur 2)
  const k = (sira, html) => (html && html.trim() ? `<div class="bk" style="--sira:${sira}">${html}</div>` : '');
  kok.innerHTML = `
    <div class="bugun-izgara">
      <div class="bugun-ust">${k(2, donusKart)}${k(2, unutulanKart)}${k(3, modKarti(tarih))}${k(8, yedekKart)}</div>
      <div class="bugun-sol">${k(1, kaloriKart)}<div class="bk kutu-ikili" style="--sira:1">${adimKutusu(tarih)}${suKart}</div>${k(1, proteinKart)}${k(1, kiloKart)}</div>
      <div class="bugun-sag">${k(4, ogunKart)}${k(4, kontrolKart)}${k(4, kuralKarti(tarih))}${k(5, gorevSatiri(tarih))}${k(5, egerKarti(tarih))}${k(9, sayacKart)}</div>
    </div>`;

  const eylemler = {
    tarti: () => tartiAc(tarih, bugunTarti?.kg ?? null),
    yemek: () => yemekEkleAc({ tarih }),
    olcu: () => import('./vucut.js').then((m) => m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER })),
    su: () => suEkle(tarih, bardak),
    adim: () => adimAc(tarih),
    hareket: () => hareketAc(tarih),
    tamamla: () => ortak.git('ogunler'),
    oneri: () => ortak.git('ogunler?oneri=' + (new Date().getHours() < 15 ? 'ogle' : 'aksam')),
    tahlil: () => import('../saglikEkran.js').then((m) => m.saglikAc('tahlil')),
    antrenman: () => import('../antrenmanEkran.js').then((m) => m.antrenmanAc(tarih)),
    haftalikMenu: () => import('../haftalikEkran.js').then((m) => m.haftalikMenuAc()),
    sayac: () => document.querySelector('[data-tur="sayac"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
  };
  kutlamaKontrol(tarih);
  if (bugunMu) { turKontrol('bugun', { ogrenme }); rozetKutla(); }

  kok.onclick = (e) => {
    // Haftalık kontrol kartı: kapat ya da Neden? → bu kontrol görüldü
    if (e.target.closest('[data-kontrol-kapat], .kontrol-kart [data-hikaye]')) { store.guncelle((d) => { const k = d.kontroller?.at(-1); if (k) k.goruldu = true; }); if (e.target.closest('[data-kontrol-kapat]')) return; }
    if (e.target.closest('[data-adim-gir]')) { import('../sayfalar.js').then((m) => m.adimAc(tarih)); return; }
    if (e.target.closest('[data-adim-detay]') && !e.target.closest('button')) { import('../adimEkran.js').then((m) => m.adimDetayAc(tarih)); return; }
    if (kocTiklama(e, tarih) || modTiklama(e)) return;
    if (e.target.closest('[data-magaza]')) { import('../bedenEkran.js').then((m) => m.magazaAc()); return; }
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
      suEkle(tarih, (t.su >= hedefMl ? i * bardak : hedefMl) - t.su);
      return;
    }
    if (e.target.closest('[data-su-ayar]')) { suAyarAc(); return; }
    if (e.target.closest('[data-yedek]')) { yedekAl(); return; }
    if (e.target.closest('[data-tarti]')) { tartiAc(tarih, bugunTarti?.kg ?? null); return; }
    if (e.target.closest('[data-adim]')) { adimAc(tarih); return; }
    if (e.target.closest('[data-hareket-ekle]')) { hareketAc(tarih); return; }
    if (e.target.closest('[data-antrenman]')) { eylemler.antrenman(); return; }
    const h = e.target.closest('[data-hareket]');
    if (h) { hareketAc(tarih, hareketler.find((x) => x.id === h.dataset.hareket)); return; }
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
    const ey = e.target.closest('[data-eylem]');
    if (ey) {
      const o = oneriler[+ey.dataset.eylem].eylem;
      if (o.su) suEkle(tarih, o.su);
      else if (o.hareket) hareketAc(tarih);
      else if (o.rota) ortak.git(o.rota);
    }
  };

  // Kısayoldan gelindiyse (ana ekran simgesine uzun bas → Su ekle)
  if (ortak.parametre('su')) suEkle(tarih, bardak);
  // Bildirimden gelindiyse ilgili pencereyi aç.
  if (ortak.parametre('tarti')) setTimeout(() => tartiAc(tarih, bugunTarti?.kg ?? null), 80);
  if (ortak.parametre('ozet')) setTimeout(() => haftaOzetiAc(tarih), 80);
}

function dunuDoldur(secim, dun, pl) {
  if (secim === 'yaz') { ortak.gun = dun; ortak.git('ogunler'); return; }
  if (secim === 'bos') { store.guncelle(() => { gunAl(dun).bosBirak = true; }); return; }
  if (secim === 'sablon') {
    import('../ui.js').then(({ sayfaAc }) => {
      const { sayfa, kapat } = sayfaAc({
        baslik: 'Dünü şablonlardan doldur',
        icerik: `<div class="liste">${sablonlar().map((t) => `<button class="liste-ogesi" data-t="${t.id}"><span class="esnek"><b>${esc(t.ad)}</b><span>${esc(ozetle(t.kalemler))}</span></span>${ikon('arti', 'k')}</button>`).join('')}</div>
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
  const k = Math.round((pl.hedef * oran) / 10) * 10;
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
