// Hazır menüler: liste (tür, süzgeç, beslenme tercihi), menü sayfası (öğünler, tarifler, alerjenler), haftalık menüye
// koyma, alışveriş listesine ekleme ve beslenme tercihi sayfası. Öğünler ve Haftalık menü ekranları tembel yükler.
import { store, anahtar, OGUNLER, gunOku, gun, gunEkle } from './store.js';
import { plan, gunHedefi } from './calc.js';
import { MENU_TURLERI, MENU_SUZGEC, MENULER, menuListesi, menuOzellikleri, menuOlcekle, menuyuEkle, menuSlotlari, satirGosterim } from './menuler.js';
import { DIYET, KACINILAN, alerjenAdi, tercihOku, tercihYaz, tercihBos } from './alerjen.js';
import { kalemGorseli } from './yemekGorsel.js';
import { AFIS, afisSahnesi } from './menuAfis.js';
import { ikon, esc, sayi, tarihYaz, sayfaAc, bildir, titret, ayrinti, renkStili, veriKutu } from './ui.js';
import { gunSahnesi, fotoImg } from './views/ogunler.js';
import { sayiSatiri, tarifDetayAc, besinSayfasi, alerjenSatiri, alisveriseEkle, gunuPlanaKoy, haftalikMenuAc } from './haftalikEkran.js';
import { haftaBasi, planGunleri } from './tarifler.js';

const gunAdi = (t) => new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'long' });
// Menünün kısa özellikleri: süre ve en ayırt edici iki süzgeç (vegan zaten vejetaryen ve sütsüz)
function ozellikler(m) {
  const o = menuOzellikleri(m);
  const s = MENU_SUZGEC.filter((x) => o.suzgec.has(x.id) && !(o.suzgec.has('vegan') && ['vejetaryen', 'sutsuz'].includes(x.id)));
  return s.map((x) => x.ad);
}

export function menuListesiAc(tarih, { plana = null } = {}) {
  const s = store.get();
  const pl = plan(s.profil);
  const hedef = gunHedefi(tarih, pl); // menü sayfasıyla aynı hedef (K3)
  let tur = 'hepsi';
  const suzgec = new Set();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Hazır menüler',
    sinif: 'tam-boy as as-menu',
    icerik: `
      <div class="cip-sira" data-turler role="group" aria-label="Menü türü"></div>
      <div class="cip-sira" data-suzgecler role="group" aria-label="Süzgeçler">${MENU_SUZGEC.map((x) => `<button class="cip" data-suz="${x.id}" aria-pressed="false" title="${esc(x.kural)}">${esc(x.ad)}</button>`).join('')}</div>
      <div data-sayi></div>
      <div class="yigin" data-liste></div>`,
  });
  const ciz = () => {
    const l = menuListesi({ tarih, tur, suzgec: [...suzgec] });
    const turler = new Set(menuListesi({ tarih, tercih: { diyet: null, kacin: [] } }).map((m) => m.tur)); // Ramazan çipi yalnız Ramazan'da
    sayfa.querySelector('[data-turler]').innerHTML = [['hepsi', 'Hepsi'], ...MENU_TURLERI.filter((x) => turler.has(x.id)).map((x) => [x.id, x.ad])]
      .map(([id, ad]) => `<button class="cip" data-tur-sec="${id}" aria-pressed="${id === tur}">${ad}</button>`).join('');
    sayfa.querySelector('[data-sayi]').innerHTML = sayiSatiri(`${l.length} menü, ${pl.kayit ? '≈' : ''}${sayi(hedef)} kcal`);
    // Afişli menüler önce: fotoğrafı olan kart listenin başında
    sayfa.querySelector('[data-liste]').innerHTML = [...l.filter((m) => AFIS[m.id]), ...l.filter((m) => !AFIS[m.id])].map((m) => {
      const o = menuOlcekle(m, hedef, s.profil);
      // Kart: ad ve kalori, altında günün üç tabağı kendi adıyla (fotoğraf ile yazı aynı yemeği gösterir)
      return `<button class="menu-kart" data-menu-ac="${m.id}">
        ${afisSahnesi(m)}<span class="mk-bas"><b>${esc(m.ad)}</b><span class="menu-toplam">${sayi(o.toplam)} kcal</span></span>
        ${AFIS[m.id] ? `<span class="mk-ozet">${esc(m.aciklama)}</span>` : gunSahnesi(o)}
      </button>`;
    }).join('') || '<div class="bos-durum">Bu seçimde menü yok.</div>';
  };
  ciz();
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-tercih]')) { tercihSayfasiAc(ciz); return; }
    const t = e.target.closest('[data-tur-sec]');
    if (t) { tur = t.dataset.turSec; ciz(); return; }
    const z = e.target.closest('[data-suz]');
    if (z) { const id = z.dataset.suz; if (!suzgec.delete(id)) suzgec.add(id); z.setAttribute('aria-pressed', suzgec.has(id)); ciz(); return; }
    const m = e.target.closest('[data-menu-ac]');
    if (m) menuDetayAc(m.dataset.menuAc, tarih, { listeKapat: kapat, plana });
  });
}

const menuBul = (id) => MENULER.find((x) => x.id === id);
// plana: haftalık menüden açıldıysa; ana düğme menüyü o güne koyar ve plan yeniden çizilir
export function menuDetayAc(id, tarih, { listeKapat = null, plana = null } = {}) {
  const menu = menuBul(id);
  if (!menu) return;
  const s = store.get();
  const pl = plan(s.profil);
  const hedef = gunHedefi(tarih, pl);
  const o = menuOlcekle(menu, hedef, s.profil);
  const oz = menuOzellikleri(menu);
  const protein = Object.values(o.ogunler).reduce((a, v) => a + v.liste.reduce((b, x) => b + x.p, 0), 0);
  const gunYazi = tarih === anahtar() ? 'bugüne' : `${tarihYaz(tarih, true)} gününe`;
  const { sayfa, kapat } = sayfaAc({
    baslik: menu.ad,
    sinif: 'tam-boy as as-menu md-sayfa',
    icerik: `
      ${afisSahnesi(menu) || gunSahnesi(o)}
      <div class="td-ust">
        <p class="td-kcal"><b>${sayi(o.toplam)}</b><span>kcal</span></p>
        <div class="tr-makro">${veriKutu({ simge: 'protein', ad: 'Protein', deger: sayi(protein), birim: 'g', oran: (protein * 4) / o.toplam })}${veriKutu({ simge: 'su', ad: 'Sodyum', deger: sayi(o.sodyum), birim: 'mg', oran: o.sodyum / 2000 })}</div>
        ${ozellikler(menu).length ? `<p class="td-etiketler">${ozellikler(menu).map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
      </div>
      ${alerjenSatiri(oz.icerik)}
      ${OGUNLER.map((og) => {
        const v = o.ogunler[og.id];
        if (!v) return '';
        return `<section class="md-ogun"><h3><span>${og.ad}</span><span>${sayi(v.k)} kcal</span></h3><div class="md-izgara">${v.liste.map((x) => {
          const u = kalemGorseli(x.besin), y = satirGosterim(x);
          return `<button type="button" class="md-tabak" ${x.tarif ? `data-tarif-bak="${x.tarif}"` : `data-besin-bak="${esc(x.besin.id)}"`} data-bak-ogun="${og.id}">${u ? fotoImg(u) : ''}<b>${esc(y.ad)}</b><span>${esc(y.miktar)}, <strong>${sayi(x.k)} kcal</strong></span></button>`;
        }).join('')}</div></section>`;
      }).join('')}
      ${o.tuzNotlari.length || menu.not ? ayrinti([...o.tuzNotlari, ...(menu.not ? [menu.not] : [])].map((n) => `<p>${esc(n)}</p>`).join(''), 'Porsiyon ve tuz ayarı') : ''}
      <div class="yt-ikili">
        ${plana ? '' : `<button class="dugme ikincil-d" data-haftaya>${ikon('takvim', 'k')} Haftaya koy</button>`}
        <button class="dugme ikincil-d" data-alisa>${ikon('liste', 'k')} Listeye ekle</button>
      </div>
      <div class="yapiskan-alt">${plana ? `<button class="dugme tam" data-plan-gunu>${ikon('tamam', 'k')} ${gunAdi(tarih)} gününe koy</button>`
        : `<button class="dugme tam" data-ekle-menu>${ikon('arti', 'k')} Bu menüyü ${gunYazi} ekle</button>`}</div>`,
  });
  sayfa.addEventListener('click', (e) => {
    const k = (q) => e.target.closest(q);
    const tb = k('[data-tarif-bak]');
    if (tb) { tarifDetayAc(tb.dataset.tarifBak, { tarih, ogun: tb.dataset.bakOgun }); return; }
    const bb = k('[data-besin-bak]');
    if (bb) { besinSayfasi(bb.dataset.besinBak, { tarih, ogun: bb.dataset.bakOgun }); return; }
    if (k('[data-alisa]')) { alisveriseEkle(Object.values(menuSlotlari(o)).flat(), menu.ad); return; }
    if (k('[data-haftaya]')) { gunSecAc(menu, tarih); return; }
    if (k('[data-plan-gunu]')) {
      planaKoy(menu, tarih);
      kapat(); listeKapat?.();
      bildir(`${menu.ad}, ${gunAdi(tarih)} gününde`);
      plana();
      return;
    }
    if (k('[data-ekle-menu]')) {
      const yedek = JSON.parse(JSON.stringify(gunOku(tarih)?.ogun || null));
      menuyuEkle(menu, tarih, hedef, s.profil);
      titret(20);
      kapat();
      setTimeout(() => {
        listeKapat?.(); // Menü listesi de açıksa onu da kapat
        // 119/ogunler: açıklama cümlesi yerine Geri al (yemediğin kalemler satıra dokunup silinir)
        bildir(`${menu.ad} eklendi, ${sayi(o.toplam)} kcal`, { geriAl: () => store.guncelle(() => { gun(tarih).ogun = yedek || { kahvalti: [], ogle: [], aksam: [], ara: [] }; }) });
      }, 260);
    }
  });
}

// Menü haftanın gününe o günün hedefiyle ölçeklenip konur (plan hedefi: haftanın diğer günleriyle aynı)
function planaKoy(menu, tarih) {
  const p = store.get().profil;
  const plani = store.get().haftalikPlan;
  const hedef = plani?.bas === haftaBasi(tarih) ? plani.hedef : plan(p).hedef;
  const o = menuOlcekle(menu, hedef, p);
  gunuPlanaKoy(tarih, menuSlotlari(o), [menu.ad + ' menüsü', ...o.tuzNotlari.filter((x) => x.startsWith('Evde'))].join('. '));
}
function gunSecAc(menu, tarih) {
  const bugun = anahtar();
  const p = store.get().haftalikPlan;
  const bas = haftaBasi(tarih < bugun ? bugun : tarih);
  const gunler = planGunleri(bas).filter((a) => a >= bugun);
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Hangi güne?', sinif: 'as as-menu',
    icerik: `<div class="gs-izgara">${gunler.map((a) => {
      const dolu = p?.bas === bas && Object.values(p.gunler?.[a] || {}).some((l) => l?.length);
      return `<button class="gs-gunk rk" style="${renkStili(dolu ? 'haftalik' : 'hakkinda')}" data-gun="${a}"><b>${a === bugun ? 'Bugün' : a === gunEkle(bugun, 1) ? 'Yarın' : gunAdi(a)}</b><span>${tarihYaz(a, true)}${dolu ? ', dolu, yerine geçer' : ''}</span></button>`;
    }).join('')}</div>`,
  });
  sayfa.addEventListener('click', (e) => {
    const g = e.target.closest('[data-gun]');
    if (!g) return;
    planaKoy(menu, g.dataset.gun);
    titret(15);
    kapat();
    bildir(`${menu.ad}, ${gunAdi(g.dataset.gun)} gününde`, { eylem: { ad: 'Haftalık menü', calistir: haftalikMenuAc } });
  });
}

// Tarif sayfasında: bu tarifin geçtiği menüler (en çok 4)
export function gecenMenuler(kap, tarifId, tarih) {
  if (!kap) return;
  const l = menuListesi({ tarih }).filter((m) => menuOzellikleri(m).tarifler.includes(tarifId)).slice(0, 4);
  if (!l.length) return;
  kap.innerHTML = `<p class="bolum-baslik">Bu tarifin olduğu menüler</p><div class="cip-sira sar">${l.map((m) => `<button class="cip" data-gecen="${m.id}">${esc(m.ad)}</button>`).join('')}</div>`;
  kap.addEventListener('click', (e) => { const b = e.target.closest('[data-gecen]'); if (b) menuDetayAc(b.dataset.gecen, tarih); });
}

// ---------- Beslenme tercihi ----------
export function tercihSayfasiAc(sonra) {
  let t = tercihOku();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Beslenme tercihi', sinif: 'as as-menu',
    onKapat: () => sonra?.(),
    icerik: '<div class="yigin" data-t></div>',
  });
  const kok = sayfa.querySelector('[data-t]');
  const ciz = () => {
    const n = menuListesi({ tarih: anahtar(), tercih: t }).length;
    kok.innerHTML = `
      <div><h3 class="pl-baslik">Beslenme</h3><div class="tc-izgara" role="group" aria-label="Beslenme">${[{ id: '', ad: 'Hepsini yerim' }, ...DIYET].map((d) => `<button class="cip" data-diyet="${d.id}" aria-pressed="${(t.diyet || '') === d.id}">${d.ad}</button>`).join('')}</div></div>
      <div><h3 class="pl-baslik">Yemediklerin</h3><div class="tc-izgara tc-yemem" role="group" aria-label="Yemediklerin">${KACINILAN.map((a) => `<button class="cip" data-kacin="${a}" aria-pressed="${t.kacin.includes(a)}">${esc(alerjenAdi(a))}</button>`).join('')}</div></div>
      <p class="ikincil" role="status">${tercihBos(t) ? '' : `${n} menü uyuyor. `}Paketli malzemede etiketi de oku.</p>
      <button class="dugme tam" data-tamam>${ikon('tamam', 'k')} Tamam</button>`;
  };
  kok.addEventListener('click', (e) => {
    const d = e.target.closest('[data-diyet]'), a = e.target.closest('[data-kacin]');
    if (d) t = { ...t, diyet: d.dataset.diyet || null };
    else if (a) t = { ...t, kacin: t.kacin.includes(a.dataset.kacin) ? t.kacin.filter((x) => x !== a.dataset.kacin) : [...t.kacin, a.dataset.kacin] };
    else { if (e.target.closest('[data-tamam]')) kapat(); return; }
    tercihYaz(t);
    t = tercihOku();
    ciz();
  });
  ciz();
}
