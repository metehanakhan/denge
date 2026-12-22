// Mod kartları (Bugün) ve Daha > Modlar ekranı.
import { store, anahtar, ramazanMi, gunFarki, gunEkle } from './store.js';
import { plan, kayitModu } from './calc.js';
import { KAYIT } from './content.js';
import { MOD, MODLAR, modDurumu, bakimaGec, kayibaDon, molaBaslat, bakimOnerisi, geriKazanim, molaOnerisi, ertele, ramazanAyar } from './mod.js';
import { TOPARLANMA, toparlanmaBaslat, toparlanmaReddet } from './mod.js';
import { kocKarti } from './kocKarti.js';
import { simgeKutusu } from './simgeler.js';
import { sayfaAc, ikon, esc, sayi, ondalik, bildir, titret, tarihYaz, onayla, tarihAlani, ondalikSabit, saatGirdi, saatDuzelt } from './ui.js';

export function modKarti(a = anahtar()) {
  if (a !== anahtar()) return '';
  const s = store.get();
  const p = s.profil;
  const md = modDurumu(p, a);
  const pl = plan(p);
  const kart = (sinif, ikonAd, baslik, govde, dugmeler = '') => `<section class="kart genis mod-kart ${sinif}">
    <div class="kart-bas">${ikon(ikonAd)}<h2>${baslik}</h2></div>${govde}${dugmeler ? `<div class="ikili-eylem" style="margin-top:var(--b-3)">${dugmeler}</div>` : ''}</section>`;
  // Sıra 0: hamilelik / emzirmede (kayıt modu) bakım, mola ve hedef kartları yok; yalnız Ramazan kartı (aşağıda)
  const kayit = kayitModu(p);
  const gk = !kayit && geriKazanim(s);
  // Y7: bakımda trend koruduğun kilonun 2,0 kg üstünde → "Koçundan" kartı (dikkat); kabul 14 gün −300 kcal, red 30 gün sessiz
  if (gk) {
    const yeni = plan({ ...p, toparlanma: { bas: a, bit: gunEkle(a, TOPARLANMA.gun - 1) } }).hedef;
    return kocKarti({
      seviye: 'dikkat', simge: 'kilo', sinif: 'genis toparlanma-kart', veri: 'data-toparlanma-kart',
      baslik: `${TOPARLANMA.gun / 7} haftalık mini toparlanma ister misin?`,
      metin: `Trendin koruduğun ${ondalikSabit(gk.referans)} kg'ın <b>${ondalik(gk.fark)} kg</b> üstünde; bu sık olur, erken fark etmek en kolayı. ${TOPARLANMA.gun} gün hedefin <b>${sayi(yeni)} kcal</b> olur, sonra bakıma kendiliğinden dönersin.`,
      eylemler: [{ ad: 'Şimdi değil', attr: 'data-mod-eylem="toparlanmaRed"' }, { ad: 'Başlayalım', birincil: true, attr: 'data-mod-eylem="toparlanma"' }],
    });
  }
  if (bakimOnerisi(s)) return kart('basari', 'kupa', 'Hedefine ulaştın!',
    `<p>Trendin ${ondalikSabit(p.hedefKilo)} kg hedefinin altında. Bakım modunda kalori ${MOD.bakimHafta} haftada ~${sayi(pl.tdee)} kcal’e çıkar.</p>`,
    `<button class="dugme" data-mod-eylem="bakim">Bakım moduna geç</button><button class="dugme hayalet" data-mod-eylem="devam">Biraz daha vereceğim</button>`);
  if (!kayit && md.mod === 'bakim' && !md.gecisBitti) return kart('', 'terazi', `Bakıma geçiş, ${md.gecisHaftasi}/${md.hafta}. hafta`,
    `<p>Günlük hedefin bu hafta ${sayi(pl.hedef)} kcal, geçiş bitince ~${sayi(pl.tdee)}. İlk hafta tartı 0,5–1 kg artabilir: su, yağ değil.</p>`);
  if (!kayit && md.mod === 'mola') return kart('', 'yaprak', `Diyet molası, ${md.kalanGun} gün kaldı`,
    `<p>Bu günlerde harcaman kadar ye: ${sayi(pl.hedef)} kcal. Tartı biraz artabilir: su, yağ değil.</p>`,
    `<button class="dugme hayalet" data-mod-eylem="molaBitir">Molayı bitir</button>`);
  if (!kayit && md.molaBitti && p.modBitis && gunFarki(p.modBitis, a) <= 3) return kart('', 'yildiz', 'Mola bitti, yeniden kilo veriyorsun',
    `<p>Günlük hedefin yeniden ${sayi(pl.hedef)} kcal.</p>`);
  const mo = molaOnerisi(s, a);
  if (mo) return kart('', 'yaprak', mo.neden === 'aclik' ? 'Son günlerde çok acıktın' : `${mo.hafta} haftadır kilo veriyorsun`,
    `<p>İstersen 1–2 hafta diyet molası ver: harcaman kadar ye${plan().tdee ? ` (~${sayi(plan().tdee)} kcal)` : ''}, sonra kilo vermeye kendiliğinden dön. Tamamen isteğe bağlı. <button class="hikaye-bag" data-hikaye="neden-mola">Neden?</button></p>`,
    `<button class="dugme" data-mod-eylem="mola1">1 hafta mola</button><button class="dugme ikincil-d" data-mod-eylem="mola2">2 hafta</button><button class="dugme hayalet" data-mod-eylem="molaErtele">Şimdi değil</button>`);
  if (ramazanMi(a)) {
    const r = ramazanAyar(p);
    return kart('', 'saat', 'Ramazan modu',
      `<p class="ikincil">Öğünler Sahur, İftar ve Ara öğün. Su iftar (${r.iftar}) ile sahur (${r.sahur}) arasına yayılır. Tartı iftardan önce.</p>`);
  }
  return '';
}

// Y7: Bugün'de kalori göstergesinin altında tek satır. Toparlanma sürerken kalan gün; bitince 3 gün dönüş satırı.
export function toparlanmaSatiri(a = anahtar()) {
  if (a !== anahtar()) return '';
  const p = store.get().profil;
  if (kayitModu(p)) return '';
  const md = modDurumu(p, a);
  if (md.mod !== 'bakim') return '';
  const satir = (simge, yazi) => `<p class="kg-disarida kg-toparlanma" role="status">${ikon(simge, 'k')}<span>${yazi}</span></p>`;
  if (md.toparlanma) return satir('yaprak', md.toparlanma.kalanGun === 1 ? 'Mini toparlanmanın son günü' : `Mini toparlanma, ${md.toparlanma.kalanGun} gün kaldı`);
  if (md.toparlanmaBitti) return satir('tamam', 'Mini toparlanma bitti, yeniden bakımdasın');
  return '';
}

export function modTiklama(e) {
  const b = e.target.closest('[data-mod-eylem]');
  if (!b) return false;
  const a = anahtar();
  const x = b.dataset.modEylem;
  if (x === 'bakim') { bakimaGec(a); titret([20, 40, 20]); bildir('Bakım modu açık. Tebrikler!'); }
  else if (x === 'kayip') { kayibaDon(a); bildir('Kilo verme moduna döndün'); }
  else if (x === 'toparlanma') { toparlanmaBaslat(a); bildir(`Mini toparlanma başladı: ${TOPARLANMA.gun} gün`); }
  else if (x === 'toparlanmaRed') toparlanmaReddet(a);
  else if (x === 'devam') store.guncelle((s) => { s.profil.bakimErtele = true; });
  else if (x === 'mola1' || x === 'mola2') { const bit = molaBaslat(a, x === 'mola2' ? 2 : 1); bildir(`Diyet molası ${tarihYaz(bit, true)} tarihine kadar`); }
  else if (x === 'molaBitir') kayibaDon(a);
  else if (x === 'molaErtele') ertele('molaErtele', a, 14);
  return true;
}

// ---------- Daha > Modlar ----------
// Sıra 0b (H1, güvenlik): hamilelikte ve emzirmede (kayıt modu) Ramazan modu kapalı ve açılamaz (store.js ramazanMi,
// kayitDuzelt); yerine gerekçe (content.js KAYIT.ramazan).
// Her modun kilosu nasıl gider: iner, inip düzleşir, arada düz durup yeniden iner
const MOD_CIZGI = { kayip: 'M0 14C70 16 110 34 180 44S290 74 360 78', bakim: 'M0 16C60 18 90 46 150 52S260 54 360 53', mola: 'M0 14C50 16 70 38 112 40H232C280 42 300 66 360 76' };
const modCizimi = (id) => `<svg class="md-cizim" viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true"><path class="md-alan" d="${MOD_CIZGI[id]}V97H0z"/><path class="md-cizgi" d="${MOD_CIZGI[id]}"/></svg>`;
export function modlarAc() {
  const { sayfa } = sayfaAc({ baslik: 'Modlar', sinif: 'tam-boy as as-mod', icerik: '<div class="yigin" data-m></div>' });
  const kok = sayfa.querySelector('[data-m]');
  const ciz = () => {
    const p = store.get().profil;
    const md = modDurumu(p);
    const r = ramazanAyar(p);
    const pl = plan(p);
    // Sıra 0: hamilelik / emzirmede hedef modu seçilmez; yerine "Doktorunla belirlediğin plan"
    kok.innerHTML = `
      <p class="bolum-baslik">Hedef modu</p>
      ${pl.kayit ? `<div class="oneri">${ikon('kalp')}<div><b>${KAYIT.baslik}</b><p>${KAYIT.cumle} Günlük harcaman ≈${sayi(pl.hedef)} kcal. ${KAYIT.not}</p></div></div>` : `
      <div class="md-liste">${MODLAR.map((m) => `<button class="md-kart md-${m.id}" data-mod-sec="${m.id}" aria-pressed="${md.mod === m.id}">
        ${modCizimi(m.id)}<span class="md-metin"><b>${m.ad}</b><span>${m.metin}</span></span><span class="md-tik">${ikon('tamam', 'k')}</span></button>`).join('')}</div>
      <p class="ic-not">Günlük hedefin ${sayi(pl.hedef)} kcal. Geçmiş kayıtların değişmez.</p>`}
      ${pl.kayit ? `<div class="kart duz yigin" style="gap:var(--b-3)" data-rz-kayit>
        <div class="satir arasi"><p class="bolum-baslik" style="margin:0">Ramazan modu</p>
          <label class="anahtar-dugme"><input type="checkbox" disabled aria-label="Ramazan modu kapalı"><span></span></label></div>
        <p class="ikincil kucuk">${KAYIT.ramazan}</p>
      </div>` : `<div class="liste md-ramazan"><label class="liste-ogesi">${simgeKutusu('oruc', 44)}<span class="esnek"><b>Ramazan modu</b><span>${tarihYaz(r.bas, true)} – ${tarihYaz(r.bit, true)}</span></span>
          <span class="anahtar-dugme"><input type="checkbox" data-rz-acik ${r.acik ? 'checked' : ''} aria-label="Ramazan modu"><span></span></span></label></div>
      <div class="yigin ic-form"${r.acik ? '' : ' hidden'}>
        <p class="ikincil kucuk rz-satir">Tarihleri Diyanet’ten doğrula. <button type="button" class="hikaye-bag" data-hikaye="ramazan-modu">Neler değişir?</button></p>
        <div class="form-izgara">
          <div class="alan"><label>Başlangıç</label>${tarihAlani({ deger: r.bas, veri: 'data-rz="bas"', etiket: 'Başlangıç' })}</div>
          <div class="alan"><label>Bitiş</label>${tarihAlani({ deger: r.bit, veri: 'data-rz="bit"', etiket: 'Bitiş' })}</div>
          <div class="alan"><label>Sahur (imsak)</label>${saatGirdi({ deger: r.sahur, attr: 'data-rz="sahur"', etiket: 'Sahur saati' })}</div>
          <div class="alan"><label>İftar</label>${saatGirdi({ deger: r.iftar, attr: 'data-rz="iftar"', etiket: 'İftar saati' })}</div>
        </div>
        ${ramazanMi() ? '<span class="rozet">Bugün Ramazan modu etkin</span>' : ''}
      </div>`}`;
  };
  kok.addEventListener('click', async (e) => {
    const m = e.target.closest('[data-mod-sec]');
    if (!m) return;
    const a = anahtar();
    const md = modDurumu(store.get().profil);
    if (m.dataset.modSec === md.mod) return;
    if (m.dataset.modSec === 'bakim') bakimaGec(a);
    else if (m.dataset.modSec === 'mola') {
      const iki = await onayla('Bir ya da iki hafta harcaman kadar yersin, sonra kilo vermeye kendiliğinden dönersin.', { baslik: 'Mola kaç hafta sürsün?', evet: '2 hafta', hayir: '1 hafta' });
      molaBaslat(a, iki ? 2 : 1);
    } else kayibaDon(a);
    bildir(`${MODLAR.find((x) => x.id === m.dataset.modSec).ad} modu`);
    ciz();
  });
  kok.addEventListener('change', (e) => {
    const rz = e.target.closest('[data-rz], [data-rz-acik]');
    if (!rz) return;
    store.guncelle((s) => {
      const r = { ...ramazanAyar(s.profil) };
      if (rz.matches('[data-rz-acik]')) r.acik = rz.checked;
      else if (rz.matches('[data-saat-24]')) { const v = saatDuzelt(rz.value); if (v) r[rz.dataset.rz] = v; } // C47: 24 saat
      else if (rz.value) r[rz.dataset.rz] = rz.value;
      if (r.bit < r.bas) r.bit = r.bas;
      s.profil.ramazan = r;
    });
    ciz();
  });
  ciz();
}
