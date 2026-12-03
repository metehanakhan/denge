// Öğünler: günün kayıtları, öğün bütçeleri, haftalık bütçe, hazır menüler ve kalan kaloriye göre öneriler.
import { store, anahtar, OGUNLER, gunOku, gunEkle, gun, uid, ramazanMi } from '../store.js';
import { sodyumHedefi, plan, gunToplam, ogunToplam, hareketEki, tamamlanmis, ogunButceleri, haftalikButce } from '../calc.js';
import { yemekOnerileri } from '../oneri.js';
import { MENULER, MENU_TURLERI, menuOlcekle } from '../menuler.js';
import { ortak } from '../ortak.js';
import { ikon, esc, sayi, ondalik, mezura, tarihYaz, sayfaAc, bildir, titret } from '../ui.js';
import { yemekEkleAc, porsiyonAc, besinBul, ogunTahmin, hizliEkleAc } from '../yemekSec.js';
import { ogunKopyala } from '../sayfalar.js';
import { ogrenmeHaftasi } from '../program.js';
import { soru, turKontrol } from '../tur.js';
import { FOODS } from '../foods.js';
import { nedenBlok, kocTiklama, kocGirdi, kocDegisim } from '../kocEkran.js';
import { ogunTakasi, takasMetni, takasUygula, takasGec, haftalikTakas } from '../takas.js';
import { planSlotu, planiKaydet, slotOzet, slotKcal, haftalikMenuAc, kutuphaneAc } from '../haftalikEkran.js';
import { sablonlar, sablonKaydet, sablonSil, kalemleriEkle, sonOgunler, ozetle, toplam as kalemToplam, VARSAYILAN_AD } from '../sablon.js';

let oneriOgun = null;

// "1 kase" × 1,5 → "1,5 kase"
export function porYaz(mik, por) {
  const m = /^1\s+(.+)$/.exec(por || '');
  return m ? `${ondalik(mik)} ${esc(m[1])}` : `${ondalik(mik)} × ${esc(por)}`;
}

export function render(kok) {
  const s = store.get();
  const tarih = ortak.gun;
  const pl = plan(s.profil);
  const t = gunToplam(tarih);
  const g = gunOku(tarih);
  const hedef = pl.hedef + hareketEki(tarih, pl).kcal;
  const kalan = hedef - t.k;
  const ogrenme = ogrenmeHaftasi(tarih);
  const butceler = ogunButceleri(hedef, s.profil);
  const p = ortak.parametre('oneri');
  if (p) oneriOgun = p;
  if (ortak.parametre('ekle')) setTimeout(() => yemekEkleAc({ tarih }), 50);
  if (ortak.parametre('menu')) setTimeout(() => menuListesiAc(tarih), 50);
  const aktifOneri = oneriOgun || (tarih === anahtar() ? ogunTahmin() : 'aksam');
  const hb = haftalikButce(tarih, pl);

  const ozet = `
    <section class="kart" data-tur="ozet">
      <div class="satir arasi">
        <div><div class="ikincil kucuk">${ogrenme ? 'Bugün yenen' : 'Yenen / hedef'} ${soru('kcal')}</div><div class="orta-sayi">${sayi(t.k)} <span class="birim">${ogrenme ? 'kcal' : `/ ${sayi(hedef)} kcal`}</span></div></div>
        ${ogrenme ? '<span class="rozet notr">Öğrenme haftası</span>' : `<span class="rozet ${kalan < 0 ? 'uyari' : ''}">${kalan >= 0 ? sayi(kalan) + ' kaldı' : sayi(-kalan) + ' fazla'}</span>`}
      </div>
      <div style="margin-top:var(--b-3)">${mezura({ deger: t.k, hedef, hedefYazi: ogrenme ? `hedef ${sayi(hedef)}, 2. hafta` : null })}</div>
      ${ogrenme ? '<p class="ikincil kucuk" style="margin-top:var(--b-2)">Bu hafta sadece yaz, hedefe uymaya çalışma. Kalori bütçen 2. hafta başlıyor.</p>' : ''}
      <div class="makro-mezura">
        ${[['Protein', 'protein', t.p, pl.protein], ['Karbonhidrat', 'karbonhidrat', t.c, pl.karb], ['Yağ', 'yag', t.f, pl.yag]].map(([ad, id, v, h]) => `
          <div><div class="bolum-ust"><button type="button" class="terim" data-soru="${id}" aria-label="${ad}: nedir?">${ad}</button><span class="mini"><b>${sayi(v)}</b> / ${h} g</span></div>
          ${mezura({ deger: v, hedef: h, adim: h > 120 ? 20 : 10, etiket: h > 120 ? 100 : 50, bant: 14, yazi: false, birim: 'g ' + ad.toLocaleLowerCase('tr'), konu: { protein: 'protein', karbonhidrat: 'karb', yag: 'yag' }[id] })}</div>`).join('')}
      </div>
      ${(() => { const ht = haftalikTakas(tarih); return ht.kcal > 0 ? `<p class="takas-ozet">${ikon('yaprak', 'k')} Bu hafta takaslarla ${sayi(ht.kcal)} kcal kazandın</p>` : ''; })()}
      <div class="ikili-rakam kucuk"><div><b>${sayi(t.l)}<small> / ${pl.lif} g</small></b>lif</div><div><b>${sayi(t.s)}<small> / ${sayi(pl.sodyum)} mg</small></b>sodyum</div></div>
      ${!ogrenme && hb.gunSay ? `
        <div class="haftalik-butce">
          <div class="satir arasi"><span class="ikincil kucuk">Bu hafta (${hb.gunSay} gün kayıt)</span><b>${sayi(hb.yenen)} / ${sayi(hb.butce)} kcal</b></div>
          ${mezura({ deger: hb.yenen, hedef: Math.max(1, hb.butce), adim: 500, etiket: 2500, bant: 18, yazi: false, birim: 'kcal bu hafta' })}
          <span class="ikincil kucuk">${hb.fark >= 0 ? `Haftalık bütçenin içindesin: ${sayi(hb.fark)} kcal payın var. Tek bir fazla gün haftayı bozmaz.` : `Haftalık bütçenin ${sayi(-hb.fark)} kcal üstündesin. Kalan günlerde normal planına dönmen yeterli; aç kalma.`}</span>
        </div>` : ''}
      ${t.kayit ? (g?.tamam
        ? `<button class="dugme ikincil-d tam" style="margin-top:var(--b-3)" data-tamam>${ikon('tamam', 'k')} Gün tamamlandı, geri al</button>`
        : `<button class="dugme hayalet tam" style="margin-top:var(--b-3)" data-tamam>${ikon('tamam', 'k')} Günü tamamla</button>
           <p class="ikincil kucuk" style="margin-top:var(--b-2)">${tamamlanmis(tarih) ? 'Üç ana öğün yazıldığı için bu gün hesaplara zaten giriyor.' : 'Hepsini yazdıysan dokun; gerçek harcaman tamamlanmış günlerden hesaplanır.'}</p>`) : ''}
    </section>`;

  const ramazan = ramazanMi(tarih);
  const kartlar = OGUNLER.filter((o) => !(ramazan && o.id === 'ogle' && !g?.ogun?.ogle?.length)).map((o) => {
    const liste = g?.ogun?.[o.id] || [];
    const top = ogunToplam(liste);
    const b = butceler[o.id];
    return `
      <section class="kart ogun-kart">
        <div class="kart-bas"><h2>${o.ad}</h2>
          <button class="ikon-dugme" data-menu="${o.id}" aria-label="${o.ad} seçenekleri">${ikon('daha', 'k')}</button></div>
        ${b > 0 ? `<div class="ogun-butce">
          <div class="satir arasi"><span class="ikincil kucuk">${ogrenme ? 'Önerilen pay' : 'Öğün bütçesi'}</span><span class="kucuk"><b>${sayi(top.k)}</b> / ${sayi(b)} kcal</span></div>
          ${mezura({ deger: top.k, hedef: b, adim: 50, etiket: b > 400 ? 200 : 100, bant: 16, yazi: false, etiketAd: `${o.ad}: ${sayi(top.k)} / ${sayi(b)} kcal` })}
        </div>` : ''}
        ${(() => { const ps = planSlotu(tarih, o.id); return ps && !ps.kayitli ? `<div class="plan-satir">${ikon('kitap', 'k')}<span class="esnek"><span class="ikincil kucuk">Menünde</span> ${esc(slotOzet(ps.slot))}, ${sayi(slotKcal(ps.slot))} kcal</span><button class="dugme kucuk-d" data-plan-kaydet="${o.id}">Kaydet</button></div>` : ''; })()}
        ${!liste.length ? hizliCipler(tarih, o.id) : ''}
        <div class="liste">${liste.length ? liste.map((x) => `
          <button class="liste-ogesi" data-kayit="${x.id}" data-ogun="${o.id}">
            <span class="esnek"><b>${esc(x.ad)}</b><span>${x.por === 'hızlı' ? 'Hızlı kalori' : x.por === 'gram' ? `${sayi(x.g)} g` : `${porYaz(x.mik, x.por)}, ${sayi(x.g)} g`}</span></span>
            <span class="sag-deger">${sayi(x.k)}<small>${ondalik(x.p)} g protein</small></span>
          </button>`).join('') : ''}</div>
        ${o.id === 'ara' ? nedenBlok(tarih) : ''}
        ${(() => { const tk = ogunTakasi(liste); return tk ? `<div class="takas-satir">${ikon('yaprak', 'k')}<span class="esnek">${esc(takasMetni(tk))}</span><button class="metin-dugme" data-takas="${tk.kalem.id}" data-ogun="${o.id}">Değiştir</button><button class="ikon-dugme" data-takas-gec="${tk.kalem.id}" data-ogun="${o.id}" aria-label="Bu öneriyi gizle">${ikon('kapat', 'k')}</button></div>` : ''; })()}
        <button class="dugme ikincil-d ekle" data-ekle="${o.id}">${ikon('arti', 'k')} ${o.ad} ekle</button>
      </section>`;
  }).join('');

  const menuKart = `
    <section class="kart genis menu-tanitim">
      <div class="kart-bas">${ikon('kitap')}<h2>Ne yiyeceğini bilmiyor musun?</h2></div>
      <p class="ikincil">Türk mutfağından ${MENULER.length} hazır gün: evde, iş yerinde, dışarıda, misafirlikte, hafta sonu. Senin hedefine göre ölçeklenir, tek dokunuşla eklenir; yemediklerini sonra silersin.</p>
      <button class="dugme tam" style="margin-top:var(--b-3)" data-menuler data-tur="menuler">${ikon('ogun', 'k')} Hazır menülere bak</button>
      <div class="satir" style="gap:var(--b-2);margin-top:var(--b-2)">
        <button class="dugme ikincil-d esnek" data-haftalik>${ikon('liste', 'k')} Haftalık menü</button>
        <button class="dugme ikincil-d esnek" data-kutuphane>${ikon('kitap', 'k')} Hafif tarifler</button>
      </div>
    </section>`;

  const oneriler = yemekOnerileri({ kalan: ogrenme ? Math.max(kalan, 500) : kalan, proteinAcik: t.p < pl.protein * 0.6, ogun: aktifOneri, tarih });
  const oneriVar = ogrenme || kalan > 80;
  const oneriKart = `
    <section class="kart genis">
      <div class="kart-bas">${ikon('ampul')}<h2>${ogrenme ? 'Dengeli seçenekler' : kalan > 80 ? `Kalan ${sayi(kalan)} kcal için öneriler` : 'Bugünkü hedefe ulaştın'}</h2></div>
      ${oneriVar ? `
        <div class="cip-sira" style="margin-bottom:var(--b-2)">${OGUNLER.map((o) => `<button class="cip" data-oneri-ogun="${o.id}" aria-pressed="${o.id === aktifOneri}">${o.ad}</button>`).join('')}</div>
        <p class="ikincil kucuk" style="margin-bottom:var(--b-1)">${ogrenme ? 'Öğüne uygun, proteini ve lifi yüksek seçenekler.' : 'Öğüne uygun, protein ve lif oranı yüksek, kalorisi kalan bütçene sığan seçenekler.'} Dokun, ekle.</p>
        <div class="liste">${oneriler.length ? oneriler.map((a) => `
          <button class="liste-ogesi" data-oneri="${a.b.id}">
            <span class="esnek"><b>${esc(a.b.ad)}</b><span>${esc(a.porAd)}, ${a.protein} g protein</span></span>
            <span class="sag-deger">${sayi(a.kcal)}<small>kcal</small></span></button>`).join('') : '<div class="bos-durum">Bu öğün için uygun öneri yok.</div>'}</div>`
      : '<p class="ikincil">Acıkırsan salatalık, domates, ayran ya da bir kase çorba gibi hafif seçenekleri tercih et; yarın yeni bir gün.</p>'}
    </section>`;

  kok.innerHTML = `<div class="izgara iki">
    <div class="genis">${ozet}</div>
    ${kartlar}
    ${menuKart}
    ${oneriKart}
  </div>`;

  kok.oninput = (e) => { kocGirdi(e, tarih); };
  kok.onchange = (e) => { kocDegisim(e, tarih); };
  kok.onclick = (e) => {
    if (kocTiklama(e, tarih)) return;
    if (e.target.closest('[data-tamam]')) {
      const yeni = !g?.tamam;
      store.guncelle(() => { gun(tarih).tamam = yeni; });
      if (yeni) bildir('Gün tamamlandı');
      return;
    }
    if (e.target.closest('[data-menuler]')) { menuListesiAc(tarih); return; }
    if (e.target.closest('[data-haftalik]')) { haftalikMenuAc(); return; }
    if (e.target.closest('[data-kutuphane]')) { kutuphaneAc({ tarih }); return; }
    const pk = e.target.closest('[data-plan-kaydet]');
    if (pk) { planiKaydet(tarih, pk.dataset.planKaydet); return; }
    const tk = e.target.closest('[data-takas]');
    if (tk) { const r = takasUygula(tarih, tk.dataset.ogun, tk.dataset.takas); if (r) { titret(15); bildir(r.kazanc > 0 ? `Takas yapıldı, ${sayi(r.kazanc)} kcal daha az` : 'Takas yapıldı'); } return; }
    const tg = e.target.closest('[data-takas-gec]');
    if (tg) { takasGec(tarih, tg.dataset.ogun, tg.dataset.takasGec); return; }
    const ek = e.target.closest('[data-ekle]');
    if (ek) { yemekEkleAc({ tarih, ogun: ek.dataset.ekle }); return; }
    const k = e.target.closest('[data-kayit]');
    if (k) {
      const ogun = k.dataset.ogun;
      const kayit = g.ogun[ogun].find((x) => x.id === k.dataset.kayit);
      if (!kayit) return;
      const besin = kayit.fid ? besinBul(kayit.fid) : null;
      if (besin) porsiyonAc(besin, { tarih, ogun, kayit: { ...kayit, ogun } });
      else kayitPenceresi(tarih, ogun, kayit);
      return;
    }
    const m = e.target.closest('[data-menu]');
    if (m) { ogunMenu(tarih, m.dataset.menu); return; }
    const sb = e.target.closest('[data-sablon-ekle]');
    if (sb) {
      const t = sablonlar().find((x) => x.id === sb.dataset.sablonEkle);
      if (t) { kalemleriEkle(t.kalemler, tarih, sb.dataset.ogun); bildir(`${t.ad} eklendi, ${sayi(kalemToplam(t.kalemler))} kcal`); }
      return;
    }
    const sn = e.target.closest('[data-son-ekle]');
    if (sn) {
      const kalemler = gunOku(sn.dataset.sonEkle)?.ogun?.[sn.dataset.ogun] || [];
      kalemleriEkle(kalemler, tarih, sn.dataset.ogun);
      bildir(`${kalemler.length} kalem eklendi, ${sayi(kalemToplam(kalemler))} kcal`);
      return;
    }
    const oo = e.target.closest('[data-oneri-ogun]');
    if (oo) { oneriOgun = oo.dataset.oneriOgun; render(kok); return; }
    const on = e.target.closest('[data-oneri]');
    if (on) { const b = FOODS.find((x) => x.id === on.dataset.oneri); if (b) porsiyonAc(b, { tarih, ogun: aktifOneri }); }
  };

  if (tarih === anahtar()) turKontrol('ogunler');
}

// ---------- Hazır menüler ----------
export function menuListesiAc(tarih) {
  const s = store.get();
  const pl = plan(s.profil);
  let tur = 'hepsi';
  const { sayfa } = sayfaAc({
    baslik: 'Hazır menüler',
    sinif: 'tam-boy',
    icerik: `
      <p class="ikincil">Her menü senin günlük hedefine (${sayi(pl.hedef)} kcal) ve öğün bütçelerine göre ölçeklenir. Yemediğini ekledikten sonra silebilir, porsiyonu değiştirebilirsin.</p>
      <div class="cip-sira" data-turler></div>
      <div class="yigin" data-liste></div>`,
  });
  const ciz = () => {
    sayfa.querySelector('[data-turler]').innerHTML = [['hepsi', 'Hepsi'], ...MENU_TURLERI.map((x) => [x.id, x.ad])]
      .map(([id, ad]) => `<button class="cip" data-tur-sec="${id}" aria-pressed="${id === tur}">${ad}</button>`).join('');
    sayfa.querySelector('[data-liste]').innerHTML = MENULER.filter((m) => tur === 'hepsi' || m.tur === tur).map((m) => {
      const o = menuOlcekle(m, pl.hedef, s.profil);
      return `<button class="menu-kart" data-menu-ac="${m.id}">
        <span class="rozet notr">${esc(MENU_TURLERI.find((x) => x.id === m.tur).ad)}</span>
        <b>${esc(m.ad)}</b>
        <span class="ikincil kucuk">${esc(m.aciklama)}</span>
        <span class="menu-ogunler">${OGUNLER.map((og) => `<span>${og.ad} <b>${sayi(o.ogunler[og.id]?.k || 0)} kcal</b></span>`).join('')}</span>
        <span class="menu-toplam">${sayi(o.toplam)} kcal</span>
      </button>`;
    }).join('');
  };
  ciz();
  sayfa.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tur-sec]');
    if (t) { tur = t.dataset.turSec; ciz(); return; }
    const m = e.target.closest('[data-menu-ac]');
    if (m) menuDetayAc(MENULER.find((x) => x.id === m.dataset.menuAc), tarih);
  });
}

export function menuyuEkle(menu, tarih, hedef, profil) {
  const o = menuOlcekle(menu, hedef, profil);
  store.guncelle(() => {
    const g = gun(tarih);
    for (const [ogun, v] of Object.entries(o.ogunler)) {
      for (const x of v.liste) {
        g.ogun[ogun].push({ id: uid(), fid: x.besin.id, ad: x.ad, g: Math.round(x.gram), por: x.porAd, mik: x.mik, k: x.k, p: x.p, c: x.c, f: x.f, l: x.l, s: x.s });
      }
    }
  });
  return o;
}

function menuDetayAc(menu, tarih) {
  const s = store.get();
  const pl = plan(s.profil);
  const hedef = pl.hedef + hareketEki(tarih, pl).kcal;
  const o = menuOlcekle(menu, hedef, s.profil);
  const mevcut = gunToplam(tarih).kayit;
  const { sayfa, kapat } = sayfaAc({
    baslik: menu.ad,
    sinif: 'tam-boy',
    icerik: `
      <p class="ikincil">${esc(menu.aciklama)}</p>
      ${OGUNLER.map((og) => {
        const v = o.ogunler[og.id];
        if (!v) return '';
        return `<div><p class="bolum-baslik">${og.ad}, ${sayi(v.k)} / ${sayi(v.butce)} kcal</p><div class="liste">${v.liste.map((x) => `
          <div class="liste-ogesi"><span class="esnek"><b>${esc(x.ad)}</b><span>${porYaz(x.mik, x.porAd)}, ${sayi(x.gram)} g</span></span><span class="sag-deger">${sayi(x.k)}<small>${ondalik(x.p)} g protein</small></span></div>`).join('')}</div></div>`;
      }).join('')}
      <div class="kart duz"><div class="satir arasi"><span class="ikincil">Toplam</span><b>${sayi(o.toplam)} kcal, ${sayi(Object.values(o.ogunler).reduce((a, v) => a + v.liste.reduce((b, x) => b + x.p, 0), 0))} g protein</b></div></div>
      <p class="ikincil kucuk">Sodyum ${sayi(o.sodyum)} mg (günlük hedef ${sayi(sodyumHedefi(s.profil))} mg)</p>
      ${o.tuzNotlari.length ? `<div class="oneri">${ikon('bilgi')}<div><b>Tuz için yapılan ayarlar</b>${o.tuzNotlari.map((n) => `<p>${esc(n)}</p>`).join('')}</div></div>` : ''}
      ${mevcut ? `<p class="ikincil kucuk">${tarihYaz(tarih)} için zaten ${mevcut} kayıt var; menü bunların yanına eklenir.</p>` : ''}
      <div class="yapiskan-alt"><button class="dugme tam" data-ekle-menu>${ikon('arti', 'k')} Bu menüyü ${tarih === anahtar() ? 'bugüne' : tarihYaz(tarih, true) + ' gününe'} ekle</button></div>`,
  });
  sayfa.querySelector('[data-ekle-menu]').onclick = () => {
    menuyuEkle(menu, tarih, hedef, s.profil);
    titret(20);
    kapat();
    setTimeout(() => {
      // Menü listesi de açıksa onu da kapat.
      const arka = [...document.querySelectorAll('.sayfa-arka')].pop();
      arka?.querySelector('[data-kapat]')?.click();
      bildir(`${menu.ad} eklendi, ${sayi(o.toplam)} kcal. Yemediklerini dokunup silebilirsin.`);
    }, 260);
  };
}

// Kaynağı silinmiş yemek ya da hızlı kalori kaydı için basit pencere.
function kayitPenceresi(tarih, ogun, kayit) {
  const { sayfa, kapat } = sayfaAc({
    baslik: kayit.ad,
    icerik: `<div class="kart duz"><div class="buyuk-sayi">${sayi(kayit.k)}<span class="birim">kcal</span></div>
      <p class="ikincil">Protein ${ondalik(kayit.p)} g, Karbonhidrat ${ondalik(kayit.c)} g, Yağ ${ondalik(kayit.f)} g</p></div>
      <button class="dugme tehlike tam" data-sil>${ikon('sil', 'k')} Sil</button>`,
  });
  sayfa.querySelector('[data-sil]').onclick = async () => {
    const { kayitSil } = await import('../yemekSec.js');
    kayitSil(tarih, kayit);
    kapat();
  };
}

function ogunMenu(tarih, ogunId) {
  const o = OGUNLER.find((x) => x.id === ogunId);
  const dun = gunEkle(tarih, -1);
  const { sayfa, kapat } = sayfaAc({
    baslik: o.ad,
    icerik: `<div class="secenekler">
      <button class="secenek" data-k="dun">${ikon('kopya')}<div><b>Dünkü ${o.ad.toLocaleLowerCase('tr')} öğününü kopyala</b><span>${tarihYaz(dun)}</span></div></button>
      <button class="secenek" data-k="tarih">${ikon('kopya')}<div><b>Başka bir günden kopyala</b><span>Tarih seç</span></div></button>
      ${(gunOku(tarih)?.ogun?.[ogunId] || []).length ? `<button class="secenek" data-k="sablon">${ikon('yildiz')}<div><b>Şablon olarak kaydet</b><span>“${VARSAYILAN_AD[ogunId]}” gibi; sonra tek dokunuşla eklersin</span></div></button>` : ''}
      ${sablonlar(ogunId).length ? `<button class="secenek" data-k="sablonlar">${ikon('kitap')}<div><b>Şablonlarım</b><span>${sablonlar(ogunId).length} şablon, düzenle, sil</span></div></button>` : ''}
      <button class="secenek" data-k="hizli">${ikon('alev')}<div><b>Hızlı kalori ekle</b><span>Tahmini değerle</span></div></button>
      <button class="secenek" data-k="temizle">${ikon('sil')}<div><b>Öğünü temizle</b><span>Tüm kalemleri sil</span></div></button>
    </div>
    <input type="date" data-tarih max="${tarih}" style="position:absolute;opacity:0;pointer-events:none">`,
  });
  sayfa.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k;
    if (k === 'dun') { ogunKopyala(dun, tarih, ogunId); kapat(); }
    else if (k === 'tarih') { const i = sayfa.querySelector('[data-tarih]'); try { i.showPicker(); } catch { i.click(); } }
    else if (k === 'hizli') { kapat(); setTimeout(() => hizliEkleAc({ tarih, ogun: ogunId }), 250); }
    else if (k === 'sablon') { kapat(); setTimeout(() => sablonAdiAc(tarih, ogunId), 250); }
    else if (k === 'sablonlar') { kapat(); setTimeout(() => sablonlarAc(ogunId), 250); }
    else if (k === 'temizle') {
      const g = store.get().gunler[tarih];
      const yedek = [...(g?.ogun?.[ogunId] || [])];
      if (!yedek.length) { kapat(); return; }
      store.guncelle(() => { g.ogun[ogunId] = []; });
      kapat();
      bildir(`${o.ad} temizlendi`, { geriAl: () => store.guncelle(() => { g.ogun[ogunId] = yedek; }) });
    }
  });
  sayfa.querySelector('[data-tarih]').addEventListener('change', (e) => {
    if (e.target.value) { ogunKopyala(e.target.value, tarih, ogunId); kapat(); }
  });
}

// Boş öğünde tek dokunuşla ekleme: şablonlar ve son 3 günde bu öğünde yenenler.
function hizliCipler(tarih, ogun) {
  const t = sablonlar(ogun);
  const son = sonOgunler(tarih, ogun, 3).slice(0, 2);
  if (!t.length && !son.length) return '';
  return `<div class="hizli-cipler">${t.map((x) => `
      <button class="hizli-cip sablon" data-sablon-ekle="${x.id}" data-ogun="${ogun}"><b>${ikon('yildiz', 'k')} ${esc(x.ad)}</b><span>${esc(ozetle(x.kalemler))}, ${sayi(kalemToplam(x.kalemler))} kcal</span></button>`).join('')}
    ${son.map((x) => `
      <button class="hizli-cip" data-son-ekle="${x.tarih}" data-ogun="${ogun}"><b>${ikon('kopya', 'k')} ${x.gunOnce === 1 ? 'Dünkü gibi' : `${x.gunOnce} gün önceki gibi`}</b><span>${esc(x.ozet)}, ${sayi(x.k)} kcal</span></button>`).join('')}</div>`;
}

function sablonAdiAc(tarih, ogun) {
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Şablon olarak kaydet',
    icerik: `<div class="alan"><label>Ad</label><input class="girdi" data-ad value="${esc(VARSAYILAN_AD[ogun])}" maxlength="40"></div>
      <p class="ikincil kucuk">${esc(ozetle(gunOku(tarih)?.ogun?.[ogun] || []))}</p>
      <button class="dugme tam" data-kaydet>Kaydet</button>`,
  });
  sayfa.querySelector('[data-kaydet]').onclick = () => {
    const t = sablonKaydet(tarih, ogun, sayfa.querySelector('[data-ad]').value);
    kapat();
    if (t) bildir(`“${t.ad}” kaydedildi; boş öğünde tek dokunuşla eklenir`);
  };
}

function sablonlarAc(ogun) {
  const ciz = () => sablonlar(ogun).map((t) => `<div class="liste-ogesi"><span class="esnek"><b>${esc(t.ad)}</b><span>${esc(ozetle(t.kalemler))}, ${sayi(kalemToplam(t.kalemler))} kcal</span></span>
    <button class="ikon-dugme" data-sil="${t.id}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('') || '<div class="bos-durum">Şablon kalmadı.</div>';
  const { sayfa } = sayfaAc({ baslik: 'Şablonlarım', icerik: '<div class="liste" data-l></div>' });
  const l = sayfa.querySelector('[data-l]');
  l.innerHTML = ciz();
  l.addEventListener('click', (e) => { const x = e.target.closest('[data-sil]'); if (x) { sablonSil(x.dataset.sil); l.innerHTML = ciz(); } });
}
