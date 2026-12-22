// Hazır menüler: liste (tür, süzgeç, beslenme tercihi), menü sayfası (öğünler, tarifler, alerjenler), haftalık menüye
// koyma, alışveriş listesine ekleme ve beslenme tercihi sayfası. Öğünler ve Haftalık menü ekranları tembel yükler.
import { store, anahtar, OGUNLER, gunOku, gun, gunEkle } from './store.js';
import { plan, gunHedefi } from './calc.js';
import { MENU_TURLERI, MENU_SUZGEC, MENULER, menuListesi, menuOzellikleri, menuOlcekle, menuyuEkle, menuSlotlari, satirGosterim } from './menuler.js';
import { DIYET, KACINILAN, alerjenAdi, tercihOku, tercihYaz, tercihBos } from './alerjen.js';
import { kalemGorseli } from './yemekGorsel.js';
import { ikon, esc, sayi, tarihYaz, sayfaAc, bildir, titret, ayrinti } from './ui.js';
import { anaTabak, tabakDizisi, fotoImg } from './views/ogunler.js';
import { sayiSatiri, tarifDetayAc, besinSayfasi, alerjenSatiri, alisveriseEkle, gunuPlanaKoy, haftalikMenuAc } from './haftalikEkran.js';
import { haftaBasi, planGunleri } from './tarifler.js';

const turAdi = (id) => MENU_TURLERI.find((x) => x.id === id)?.ad || '';
const ANA_OGUNLER = ['kahvalti', 'ogle', 'aksam'];
const gunAdi = (t) => new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'long' });
// Menünün kısa özellikleri: süre ve en ayırt edici iki süzgeç (vegan zaten vejetaryen ve sütsüz)
function ozellikler(m) {
  const o = menuOzellikleri(m);
  const s = MENU_SUZGEC.filter((x) => o.suzgec.has(x.id) && !(o.suzgec.has('vegan') && ['vejetaryen', 'sutsuz'].includes(x.id)));
  return s.map((x) => x.ad);
}

// Kartın tek satırı: öğle ve akşamın ana yemeği ("Tavuk sote, kuru fasulye")
const ozet = (o) => ['ogle', 'aksam'].map((og) => anaTabak(o.ogunler[og]?.liste)?.ad.replace(/ \(.*\)$/, '')).filter(Boolean).map((x, i) => (i ? x.charAt(0).toLocaleLowerCase('tr') + x.slice(1) : x)).join(', ');

export function menuListesiAc(tarih, { plana = null } = {}) {
  const s = store.get();
  const pl = plan(s.profil);
  const hedef = gunHedefi(tarih, pl); // menü sayfasıyla aynı hedef (K3)
  let tur = 'hepsi';
  const suzgec = new Set();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Hazır menüler',
    sinif: 'tam-boy',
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
    sayfa.querySelector('[data-liste]').innerHTML = l.map((m) => {
      const o = menuOlcekle(m, hedef, s.profil);
      // Kart: üstte günün üç ana tabağı (kahvaltı, öğle, akşam), altta yalnız ad ve öğle ile akşamın ana yemeği
      return `<button class="menu-kart" data-menu-ac="${m.id}">
        <span class="mk-sahne">${tabakDizisi(o)}
          <span class="mk-tur">${esc(turAdi(m.tur))}</span>
          <span class="menu-toplam">${sayi(o.toplam)} kcal</span></span>
        <span class="mk-govde">
          <b>${esc(m.ad)}</b>
          <span class="ikincil kucuk">${esc(ozet(o))}</span>
        </span>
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
    sinif: 'tam-boy',
    icerik: `
      <div class="md-sahne" aria-hidden="true">${ANA_OGUNLER.map((og) => {
        const v = o.ogunler[og]; const x = anaTabak(v?.liste);
        return x ? `<span class="md-tabak">${fotoImg(kalemGorseli(x.besin))}<span class="md-etiket">${OGUNLER.find((y) => y.id === og).ad}<b>${sayi(v.k)} kcal</b></span></span>` : '';
      }).join('')}</div>
      <div class="tarif-ust">
        <p class="yt-ozet"><b class="buyuk-sayi">${sayi(o.toplam)}</b><span class="birim">kcal</span></p>
        <p class="ikincil">${sayi(protein)} g protein, ${sayi(o.sodyum)} mg sodyum</p>
        ${ozellikler(menu).length ? `<p class="ikincil kucuk">${esc(ozellikler(menu).join(', '))}</p>` : ''}
      </div>
      ${alerjenSatiri(oz.icerik)}
      ${OGUNLER.map((og) => {
        const v = o.ogunler[og.id];
        if (!v) return '';
        return `<div><p class="bolum-baslik md-bolum"><span>${og.ad}</span><span><b>${sayi(v.k)}</b> kcal</span></p><div class="liste">${v.liste.map((x) => {
          const u = kalemGorseli(x.besin), y = satirGosterim(x);
          return `<button type="button" class="liste-ogesi" ${x.tarif ? `data-tarif-bak="${x.tarif}"` : `data-besin-bak="${esc(x.besin.id)}"`} data-bak-ogun="${og.id}"><span class="kf${u ? '' : ' bos'}" aria-hidden="true">${u ? fotoImg(u) : ''}</span><span class="esnek"><b>${esc(y.ad)}</b><span>${esc(y.miktar)}</span></span><span class="sag-deger">${sayi(x.k)}<span class="birim">kcal</span></span></button>`;
        }).join('')}</div></div>`;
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
    baslik: 'Hangi güne?',
    icerik: `<div class="liste">${gunler.map((a) => {
      const dolu = p?.bas === bas && Object.values(p.gunler?.[a] || {}).some((l) => l?.length);
      return `<button class="liste-ogesi" data-gun="${a}"><span class="esnek"><b>${a === bugun ? 'Bugün' : a === gunEkle(bugun, 1) ? 'Yarın' : gunAdi(a)}</b><span>${tarihYaz(a, true)}${dolu ? ', dolu, yerine geçer' : ''}</span></span>${ikon('sag', 'k')}</button>`;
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
    baslik: 'Beslenme tercihi',
    onKapat: () => sonra?.(),
    icerik: '<div class="yigin" data-t></div>',
  });
  const kok = sayfa.querySelector('[data-t]');
  const ciz = () => {
    const n = menuListesi({ tarih: anahtar(), tercih: t }).length;
    kok.innerHTML = `
      <div><p class="bolum-baslik">Beslenme</p><div class="cip-sira sar" role="group" aria-label="Beslenme">${[{ id: '', ad: 'Hepsini yerim' }, ...DIYET].map((d) => `<button class="cip" data-diyet="${d.id}" aria-pressed="${(t.diyet || '') === d.id}">${d.ad}</button>`).join('')}</div></div>
      <div><p class="bolum-baslik">Yemediklerin</p><div class="cip-sira sar" role="group" aria-label="Yemediklerin">${KACINILAN.map((a) => `<button class="cip" data-kacin="${a}" aria-pressed="${t.kacin.includes(a)}">${esc(alerjenAdi(a))}</button>`).join('')}</div></div>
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
