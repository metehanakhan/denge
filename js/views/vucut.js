// Vücut: ölçülere göre şekil alan manken, bölgeye dokununca "nasıl ölçülür" kartı, geçmiş ve türetilmiş göstergeler.
import { simgeKutusu } from '../simgeler.js';
import { klipYolu as sporGorsel } from '../hareketOynat.js';
import { store, anahtar, gunEkle } from '../store.js';
import { BOLGELER, GIYIM_BOLGELERI, TUM_BOLGELER, OLCUM_GENEL, KAYIT } from '../content.js';
import { sonOlcumler, vucutYagi, yagSinif, belBoy, belKalca, yagDurumu, kayitModu, sonrakiOlcuGunu, OLCU_ARALIK } from '../calc.js';
import { anlatDugmesi, ikon, esc, ondalik, sayi, iki, isaretli, okuSayi, sayfaAc, bildir, titret, tarihYaz, onayla, tarihAlani, ondalikSabit, veriKutu } from '../ui.js';
import { bolgeCizgi, miniBolge, grafikYerlestir, monotonYol } from '../charts.js';
import { ortak } from '../ortak.js';
import { saglikKarti, saglikAc, saglikSecAc } from '../saglikEkran.js';
import { fotoKarti, fotoKartiDoldur, fotoTiklama, olcuGunuFotoOner } from '../fotoEkran.js';
import { antrenmanHaftasi, antrenmanBaslangici, haftaninAntrenmani, haftaPlani } from '../antrenman.js';
import { mankenKur, mankenVeri, yakinYol } from '../manken.js';
import { sorDugmesi } from '../mebranGiris.js'; // 118/tema: asistana bağlama uygun giriş

// K8 metin diyeti: Ölçülerim listesi kapalı ayrıntı kartı (manken "Tümü" ile aynı değerler); açılınca oturum boyunca açık
let olculerAcik = false;

// Bir bölgenin tüm geçmişi.
function bolgeGecmis(id) {
  return store.get().olcum.filter((o) => o[id] != null).map((o) => ({ t: o.t, y: o[id] }));
}

export function olcuKaydet(t, id, v) {
  store.guncelle((s) => {
    let kayit = s.olcum.find((o) => o.t === t);
    if (!kayit) { kayit = { t }; s.olcum.push(kayit); s.olcum.sort((a, b) => a.t.localeCompare(b.t)); }
    if (v == null) delete kayit[id];
    else kayit[id] = v;
    s.olcum = s.olcum.filter((o) => Object.keys(o).length > 1);
  });
}

// Bölge kartı: doğru/yanlış yakın çekim, 3 adım, sık yapılan hata, neden önemli; iki kez ölç, ortalama otomatik.
// sirali=true ise kaydedince sıradaki bölgeye geçer (ölçü günü).
export const TEMEL_BOLGELER = ['boyun', 'bel', 'karin', 'kalca'];
export const YANLIS_METIN = {
  egik: 'Şerit eğik: önde ve arkada aynı yükseklikte değil.',
  cok_asagida: 'Şerit olması gereken yerin altında.',
  cok_yukarida: 'Şerit olması gereken yerin üstünde.',
  karin_icerde: 'Karın içe çekilmiş, nefes tutulmuş: ölçü olduğundan küçük çıkar. Normal nefes ver, nefesi verdikten sonra ölç.',
};
export function ortalama(degerler) {
  const l = degerler.filter((v) => v >= 10 && v <= 250);
  return l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 10) / 10 : null;
}
// Giyim ölçüleri (pantolon beli, iç bacak) için fotoğraf yerine çizim.
const GIYIM_SEKIL = {
  'pantolon-bel': `<svg viewBox="0 0 240 170" class="giyim-sekil" role="img" aria-label="Bel göbek hizasında, pantolon beli daha aşağıda, kalça kemikleri hizasında">
    <path d="M78 8 C70 40 62 62 66 92 C70 120 72 140 74 166 L166 166 C168 140 170 120 174 92 C178 62 170 40 162 8 Z" class="s-govde"/>
    <path d="M66 92 C90 104 150 104 174 92" class="s-karin"/>
    <line x1="52" y1="64" x2="188" y2="64" class="s-kesik"/><text x="194" y="68" class="s-yazi">bel</text>
    <path d="M58 116 C100 126 140 126 182 116" class="s-serit"/><text x="120" y="142" text-anchor="middle" class="s-yazi vurgu">pantolon beli</text>
    <circle cx="120" cy="78" r="2.5" class="s-nokta"/><text x="8" y="82" class="s-yazi">göbek</text>
  </svg>`,
  'ic-bacak': `<svg viewBox="0 0 240 170" class="giyim-sekil" role="img" aria-label="Bacak arasından yere kadar dik ölçüm">
    <path d="M84 6 L156 6 L160 56 L150 166 L128 166 L121 64 L119 64 L112 166 L90 166 L80 56 Z" class="s-govde"/>
    <rect x="104" y="52" width="32" height="8" rx="2" class="s-kitap"/>
    <line x1="120" y1="64" x2="120" y2="166" class="s-serit"/>
    <path d="M114 72 L120 64 L126 72 M114 158 L120 166 L126 158" class="s-serit"/>
    <line x1="40" y1="166" x2="200" y2="166" class="s-zemin"/>
    <text x="132" y="118" class="s-yazi vurgu">iç bacak</text><text x="144" y="58" class="s-yazi">kitap</text>
  </svg>`,
};

// Bölgeye dokununca (R6, OLCUM.md): tam ekran ölçüm modu (öğren → ölç → sonuç). Giyim ölçüleri eski kartta kalır.
export function bolgeAc(id, { sirali = false, liste = null } = {}) {
  const r = TUM_BOLGELER.find((x) => x.id === id);
  if (r && !r.giyim) return import('../olcumModu.js').then((m) => m.olcumAc(id, { liste: sirali ? (liste || BOLGELER.map((x) => x.id)) : null }));
  return giyimKartiAc(id, { sirali, liste });
}

function giyimKartiAc(id, { sirali = false, liste = null } = {}) {
  const dizi = liste ? TUM_BOLGELER.filter((x) => liste.includes(x.id)) : BOLGELER;
  const r = TUM_BOLGELER.find((x) => x.id === id);
  const s = store.get();
  const p = s.profil;
  const cins = p.cinsiyet === 'k' ? 'k' : 'e';
  const gecmis = bolgeGecmis(id);
  const sonDeger = gecmis[gecmis.length - 1];
  const ilk = gecmis[0];
  const bugun = anahtar();
  const sira = dizi.findIndex((x) => x.id === id);
  const alan = (n, gizli = false) => `<div class="alan"${gizli ? ' data-ucuncu hidden' : ''}><label>${n + 1}. ölçüm</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" enterkeyhint="${n ? 'done' : 'next'}" data-cm="${n}" placeholder="${sonDeger ? ondalik(sonDeger.y) : 'ör. 100'}"><span>cm</span></div></div>`;

  const { sayfa, kapat } = sayfaAc({
    baslik: sirali ? `${r.ad}, ${sira + 1}/${dizi.length}` : r.ad,
    sinif: 'bolge-sayfa',
    icerik: `${r.giyim ? `<figure class="yakin giyim-yakin">${GIYIM_SEKIL[r.sekil]}</figure>` : `
      <figure class="yakin" data-yakin>
        <img src="${yakinYol(cins, id, 'dogru')}" alt="${esc(r.ad)} ölçümünün doğru hâli: mezura ${esc(r.adimlar[1] || r.adimlar[0]).toLocaleLowerCase('tr')}" width="720" height="540" decoding="async">
        <span class="yakin-rozet dogru">${ikon('tamam', 'k')} Doğru</span>
        <div class="yakin-isaretler" data-isaretler></div>
      </figure>
      <div class="yakin-yanlis">
        <img src="${yakinYol(cins, id, 'yanlis')}" alt="Yanlış ölçüm örneği" width="720" height="540" decoding="async">
        <div><span class="yakin-rozet yanlis">${ikon('kapat', 'k')} Yanlış</span><p class="kucuk" data-yanlis-metin></p></div>
      </div>
      <div data-yanlis2></div>`}
      ${sonDeger ? `<div class="gy-son"><span class="esnek"><span>Son ölçü</span><b>${ondalik(sonDeger.y)}<span class="birim">cm</span></b></span>${ilk && ilk.t !== sonDeger.t ? `<span class="md-fark ${sonDeger.y < ilk.y ? 'iyi' : 'artti'}"><b>${isaretli(Math.round((sonDeger.y - ilk.y) * 10) / 10)}<span class="birim">cm</span></b><small>başlangıçtan</small></span>` : ''}<span class="gy-tarih">${tarihYaz(sonDeger.t, true)}</span></div>` : ''}
      <button type="button" class="gy-nasil" data-bolge-hikaye="${id}">${ikon('kitap', 'k')} Nasıl ölçülür?</button>
      <div class="kart duz olcu-giris">
        <div class="iki-olcum">${alan(0)}${alan(1)}${alan(2, true)}</div>
        <p class="kucuk ortalama" data-ortalama aria-live="polite"></p>
        <div class="alan"><label>Tarih</label>${tarihAlani({ deger: bugun, max: bugun })}</div>
      </div>
      <div class="satir yapiskan-alt" style="gap:var(--b-3)">
        ${sirali && sira > 0 ? '<button class="dugme hayalet" data-onceki>Önceki</button>' : ''}
        ${sirali ? '<button class="dugme hayalet" data-atla>Atla</button>' : ''}
        <button class="dugme esnek" data-kaydet>${sirali && sira < dizi.length - 1 ? 'Kaydet ve devam' : 'Kaydet'}</button>
      </div>
      ${gecmis.length >= 2 ? `<div class="grafik-kutu" data-grafik></div>` : ''}
      ${gecmis.length ? `<div><p class="bolum-baslik">Geçmiş</p><div class="liste">${[...gecmis].reverse().map((g, i, a) => `
        <div class="liste-ogesi"><span class="esnek"><b>${ondalik(g.y)} cm</b><span>${tarihYaz(g.t)}</span></span>
          ${a[i + 1] ? `<span class="rozet ${g.y < a[i + 1].y ? '' : 'notr'}">${isaretli(g.y - a[i + 1].y)}</span>` : ''}
          <button class="ikon-dugme" data-sil="${g.t}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div></div>` : ''}
    `,
  });

  // Anatomik işaret etiketleri ve yanlış örneğin açıklaması (manken.json)
  if (!r.giyim) mankenVeri().then((v) => {
    const y = v.yakin?.[cins]?.[id];
    if (!y || !sayfa.isConnected) return;
    const isr = sayfa.querySelector('[data-isaretler]');
    if (isr) isr.innerHTML = y.dogru.isaret.map(([ad, x, yy]) =>
      `<span class="yakin-isaret" style="left:${(x * 100).toFixed(1)}%;top:${(yy * 100).toFixed(1)}%"><i></i>${esc(ad)}</span>`).join('');
    sayfa.querySelector('[data-yanlis-metin]').textContent = YANLIS_METIN[y.yanlis.tur] || '';
    // İkinci yanlış örnek (bel: içe çekilmiş karın) + "nefesini tutma" etiketi
    const y2 = y.yanlis2, yer = sayfa.querySelector('[data-yanlis2]');
    if (y2 && yer) {
      yer.outerHTML = `<div class="yakin-yanlis">
        <img src="${yakinYol(cins, id, 'yanlis2')}" alt="Yanlış ölçüm örneği: ${esc(YANLIS_METIN[y2.tur] || '')}" width="720" height="540" decoding="async">
        <div><span class="yakin-rozet yanlis">${ikon('kapat', 'k')} Yanlış</span>${y2.tur === 'karin_icerde' ? ` <span class="yakin-rozet nefes">${ikon('nefes', 'k')} Nefesini tutma</span>` : ''}<p class="kucuk">${esc(YANLIS_METIN[y2.tur] || '')}</p></div>
      </div>`;
      const img = sayfa.querySelector(`img[src$="-yanlis2.webp"]`);
      img?.addEventListener('error', () => img.closest('.yakin-yanlis')?.setAttribute('hidden', ''));
    }
  }).catch(() => {});
  for (const img of sayfa.querySelectorAll('.yakin img, .yakin-yanlis img')) img.addEventListener('error', () => img.closest('figure, .yakin-yanlis')?.setAttribute('hidden', ''));

  // Bölge anlatımı: 3B mankenin yakın çekimleriyle hikâye (son kartta düğme yok; zaten ölçü kartındasın)
  sayfa.querySelector('[data-bolge-hikaye]')?.addEventListener('click', () => import('../hikaye.js').then((m) => m.hikayeAcId('olcu-' + id, { eylemsiz: true }))); // bolgeHikayeBagla
  const grafik = sayfa.querySelector('[data-grafik]');
  if (grafik) requestAnimationFrame(() => grafikYerlestir(grafik, (w) => bolgeCizgi({ noktalar: gecmis, renk: 'var(--g-bant)', r: 3, birim: 'cm', genislik: w, yukseklik: 160, etiket: `${gecmis.length} ölçü`, bos: 'İkinci ölçüden sonra değişim çizgisi burada belirecek.' })));
  const girdiler = [...sayfa.querySelectorAll('[data-cm]')];
  const ucuncu = sayfa.querySelector('[data-ucuncu]');
  const ortEl = sayfa.querySelector('[data-ortalama]');
  const degerler = () => girdiler.filter((g) => !g.closest('[hidden]')).map((g) => okuSayi(g.value)).filter((v) => !Number.isNaN(v));
  const guncelle = () => {
    const l = degerler();
    const fark = l.length >= 2 ? Math.abs(l[0] - l[1]) : 0;
    if (fark > 1 && ucuncu.hidden) ucuncu.hidden = false;
    const o = ortalama(l);
    ortEl.innerHTML = o == null ? '' : fark > 1 && l.length < 3
      ? `<span class="uyari">İki ölçüm arasında ${ondalik(fark)} cm fark var; mezurayı yeniden yerleştirip üçüncü kez ölç.</span>`
      : `Kaydedilecek <b>${ondalik(o)}<span class="birim">cm</span></b>${l.length > 1 ? `, ${l.length} ölçümün ortalaması` : ''}${sonDeger ? ` <span class="md-fark ${o < sonDeger.y ? 'iyi' : o > sonDeger.y ? 'artti' : 'notr'}"><b>${isaretli(Math.round((o - sonDeger.y) * 10) / 10)}<span class="birim">cm</span></b></span>` : ''}`;
  };
  sayfa.addEventListener('input', (e) => { if (e.target.matches('[data-cm]')) guncelle(); });
  if (window.innerWidth >= 900 || sirali) setTimeout(() => girdiler[0].focus({ preventScroll: true }), 320);

  const sonraki = (yon) => {
    kapat();
    const n = sira + yon;
    if (n >= 0 && n < dizi.length) setTimeout(() => bolgeAc(dizi[n].id, { sirali: true, liste }), 260);
    else if (n > 0) setTimeout(() => olcuGunuBitti(liste), 300);
  };

  sayfa.addEventListener('click', async (e) => {
    const sil = e.target.closest('[data-sil]');
    if (sil) { olcuKaydet(sil.dataset.sil, id, null); kapat(); setTimeout(() => bolgeAc(id), 260); return; }
    if (e.target.closest('[data-atla]')) { sonraki(1); return; }
    if (e.target.closest('[data-onceki]')) { sonraki(-1); return; }
    if (e.target.closest('[data-kaydet]')) {
      const l = degerler();
      if (!l.length && sirali) { sonraki(1); return; }
      const v = ortalama(l);
      if (v == null) { bildir('Santimetre olarak gir (ör. 112,5)'); return; }
      if (sonDeger && Math.abs(v - sonDeger.y) > sonDeger.y * 0.15 && !await onayla(`${ondalik(v)} cm, son ölçünden (${ondalik(sonDeger.y)} cm) oldukça farklı. Kaydedilsin mi?`)) return;
      olcuKaydet(sayfa.querySelector('[data-t]').value || bugun, id, v);
      titret(15);
      // Beden asistanı: ölçü değişince favori markalarda bir alt bedene geçildi mi?
      import('../bedenEkran.js').then((m) => m.gecisKontrol()).catch(() => {});
      if (sirali) sonraki(1);
      else { bildir(`${r.ad}: ${ondalik(v)} cm kaydedildi`); kapat(); }
    }
  });
  sayfa.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('[data-cm]')) return;
    const i = girdiler.indexOf(e.target);
    const sonrakiGirdi = girdiler.slice(i + 1).find((g) => !g.closest('[hidden]'));
    if (sonrakiGirdi && !sonrakiGirdi.value) sonrakiGirdi.focus(); else sayfa.querySelector('[data-kaydet]').click();
  });
}

// Ölçü günü: 4 temel bölge; bitince isteğe bağlı ileri seviye (kalan 7 bölge) ve fotoğraf önerisi.
function olcuGunuBitti(liste) {
  const temel = liste && liste.length === TEMEL_BOLGELER.length && liste.every((x) => TEMEL_BOLGELER.includes(x));
  if (!temel) { bildir('Ölçü günü tamamlandı'); setTimeout(() => olcuGunuFotoOner(), 300); return; }
  const kalan = BOLGELER.filter((x) => !TEMEL_BOLGELER.includes(x.id)).map((x) => x.id);
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Temel ölçüler tamam', sinif: 'as as-beden',
    icerik: `<p>Vücut yağı ve sağlık riski için bu dördü yeter.</p>
      <button class="dugme tam" data-ileri>İleri seviye: kalan ${kalan.length} bölge</button>
      <button class="dugme hayalet tam" data-bitir>Bitir</button>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-ileri]')) { kapat(); setTimeout(() => bolgeAc(kalan[0], { sirali: true, liste: kalan }), 260); }
    if (e.target.closest('[data-bitir]')) { kapat(); bildir('Ölçü günü tamamlandı'); setTimeout(() => olcuGunuFotoOner(), 300); }
  });
}


export function render(kok) {
  const s = store.get();
  const p = s.profil;
  const { son, ilk, tarih } = sonOlcumler();
  const kayitSay = s.olcum.length;
  const ilkKayit = s.olcum[0];
  const yag = vucutYagi(p, son);
  const bb = son.bel ? belBoy(son.bel, p.boy) : null;
  const bk = son.bel && son.kalca ? belKalca(p, son.bel, son.kalca) : null;
  const doluSay = BOLGELER.filter((r) => son[r.id]).length;

  // Son ölçü günü 14 günden eskiyse ya da bugün ölçü günüyse "Ölçü günü başlat" vurgulu (OLCUM.md).
  // Sıra 9 / P1-2: "sıradaki ölçü günü" rutin görev ve bildirimle aynı günden (calc.js sonrakiOlcuGunu, tek kaynak)
  const sonOlcuGunu = s.olcum.filter((o) => TEMEL_BOLGELER.some((b) => o[b] != null)).at(-1)?.t;
  const gunFark = sonOlcuGunu ? Math.round((new Date(anahtar()) - new Date(sonOlcuGunu)) / 864e5) : null;
  const sonraki = sonrakiOlcuGunu(anahtar(), s);
  const kalanGun = sonraki ? Math.round((new Date(sonraki) - new Date(anahtar())) / 864e5) : null;
  const vakit = gunFark == null || gunFark >= OLCU_ARALIK || kalanGun === 0;
  // Ö TUR 1 (bulgu 5): ana eylem ilk ekranda, kartın başında tek satır; sıradaki ölçü günü aynı satırda.
  // Alt satır: ilk ölçüden beri toplam incelme (varsa), yoksa süre.
  const toplamIncelme = kayitSay >= 2 && ilkKayit ? BOLGELER.reduce((a, r) => a + (son[r.id] != null && ilk[r.id] != null && ['bel', 'karin', 'kalca', 'gogus', 'uyluk', 'kol', 'boyun'].includes(r.id) ? ilk[r.id] - son[r.id] : 0), 0) : 0;
  const ogBaslik = gunFark == null ? 'İlk ölçü günün' : kalanGun === 0 ? 'Bugün ölçü günü' : vakit ? 'Ölçü günü geldi' : kalanGun ? `${kalanGun} gün sonra ölç` : 'Ölçü günü';
  const ogAlt = vakit ? '4 ölçü, 5 dakika' : '';
  // Ufuk (22 Aralık): manken kartın içinde değil, ekranın sahnesinde ayakta durur. Tek büyük söz toplam incelme; yoksa (ve kayıt
  // modunda) ölçü günü. Geri sayım halkası ve gün sözün altında sakin satır; Ölç sağda. Zaman durakları mankenin altında.
  const incelme = toplamIncelme > 0 && !kayitModu(p);
  const halkaOran = vakit ? 1 : kalanGun != null ? Math.max(0.04, Math.min(1, 1 - kalanGun / OLCU_ARALIK)) : 0;
  const sayac = `<svg class="olc-sayac${vakit ? ' vakit' : ''}" style="--oran:${halkaOran.toFixed(3)}" viewBox="0 0 24 24" aria-hidden="true"><circle class="iz" cx="12" cy="12" r="9"/><circle class="dolu" cx="12" cy="12" r="9" pathLength="100"/></svg>`;
  const mankenKart = `
    <section class="manken-kart gok${kayitSay ? ' detayli' : ''}" data-gok="olcum">
      <div class="olcu-gunu${vakit ? ' vakit' : ''}">
        <div class="esnek">
          ${incelme ? `<p class="olc-soz"><span class="sr-only">Toplam </span><b>${ondalik(toplamIncelme)}<span class="birim">cm</span></b> <span class="olc-soz-ek">inceldin</span></p>
          <p class="olc-gun">${sayac}<b>${ogBaslik}</b></p>` : `<p class="olc-soz yazi"><b>${ogBaslik}</b></p>
          ${ogAlt ? `<p class="olc-gun"><span>${ogAlt}</span></p>` : toplamIncelme > 0 ? `<p class="olc-gun"><span>Toplam ${ondalik(toplamIncelme)}<span class="birim">cm</span> inceldin</span></p>` : ''}`}
        </div>
        <button class="dugme olc-basla" data-sihirbaz>${ikon('mezura', 'k')} ${vakit ? 'Başlat' : 'Ölç'}</button>
      </div>
      <div class="m3" data-manken3d><div class="m3-sahne m3-bekle" aria-label="Manken yükleniyor"></div></div>
      <div class="mbr-ek">${gunFark == null ? sorDugmesi('Nasıl ölçerim?', { metin: 'Nasıl ölçerim?' }) : sorDugmesi(kayitModu(p) ? 'Nasıl ölçerim?' : 'Ne zaman küçülürüm?', { metin: kayitModu(p) ? 'Nasıl ölçerim?' : 'Ne zaman küçülürüm?' })}</div>
    </section>`;

  // Ölçülerim: bölge adı, son tarih, değer + birim, değişim, küçük çizgi; boşsa "Ölç"
  // 119/olcum: satırda son değer ve birimi, ilk ölçüden değişim hapı (azalma yeşil, artış nötr) ve eğilim çizgisi
  // (yöne göre renkli); ölçülmemiş bölge kesik çizgili ve "Ölç" hapıyla
  const olcuSatir = (r) => {
    const v = son[r.id];
    const g = bolgeGecmis(r.id);
    const fark = v != null && ilk[r.id] != null ? Math.round((v - ilk[r.id]) * 10) / 10 : 0;
    const yon = fark < 0 ? 'iyi' : fark > 0 ? 'artti' : 'notr';
    return `<button class="liste-ogesi olcu-satir${v == null ? ' bos' : ''}" data-bolge="${r.id}">
      <span class="esnek"><b>${r.ad}</b><span>${v != null ? tarihYaz(tarih[r.id], true) : 'Ölçülmedi'}</span></span>
      ${g.length >= 2 ? `<span class="os-egri ${yon}">${miniBolge(g.map((x) => x.y), { renk: 'currentColor', genislik: 60, yukseklik: 28 })}</span>` : ''}
      ${v != null ? `<span class="olcu-deger"><b>${ondalik(v)}<small>cm</small></b>${fark ? `<span class="os-fark ${yon}">${isaretli(fark)}<small>cm</small></span>` : ''}</span>` : '<span class="olc-cip">Ölç</span>'}
    </button>`;
  };
  // Ufuk: kapalı hâlin yüzü veri: ilk ölçüden bu yana değişen bölgeler sütun sütun (en çok incelen dördü; değerler kart açılınca)
  const degisen = kayitModu(p) ? [] : BOLGELER.map((r) => ({ ad: r.ad.replace(/ \(.*\)/, ''), f: son[r.id] != null && ilk[r.id] != null ? Math.round((son[r.id] - ilk[r.id]) * 10) / 10 : 0 })).filter((x) => x.f).sort((a, b) => a.f - b.f).slice(0, 4);
  const enCok = Math.max(...degisen.map((x) => Math.abs(x.f)), 1);
  const kol = 320 / degisen.length, en = Math.min(52, kol - 10), hap = (x) => Math.round(36 + 80 * Math.abs(x.f) / enCok);
  const degisimSutun = degisen.length >= 2 ? `<svg class="os-sutunlar" viewBox="0 0 320 162" aria-hidden="true"><defs><linearGradient id="os-renk" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs>${degisen.map((x, i) => {
    const o = (kol * (i + .5)).toFixed(1);
    return `<g class="${x.f < 0 ? 'iyi' : 'artti'}"><text class="d" x="${o}" y="14">${isaretli(x.f)} cm</text><rect x="${(o - en / 2).toFixed(1)}" y="22" width="${en.toFixed(1)}" height="${hap(x)}" rx="18"/><text x="${o}" y="158">${x.ad}</text></g>`;
  }).join('')}</svg>` : '';
  const liste = `
    <details class="kart olculer-kart ayrinti-kart" data-olculer${olculerAcik ? ' open' : ''}>
      <summary class="kart-bas">${simgeKutusu('olcu', 32)}<h2>Ölçülerim</h2><span class="sag os-ozet"><span class="os-cubuk" aria-hidden="true"><i style="width:${Math.round((doluSay / BOLGELER.length) * 100)}%"></i></span><span class="ikincil kucuk">${doluSay}/${BOLGELER.length}</span></span>${ikon('sag', 'k ayrinti-ok')}${degisimSutun}</summary>
      <div class="liste">${BOLGELER.map(olcuSatir).join('')}</div>
    </details>`;

  // Ö TUR 1 (bulgu 6): tek kart, tek ana gösterge. Bel / boy oranı (yalnız bel ve boy ister, en güvenilir olanı) büyük
  // sayı ve ölçek; yağ oranı (Prompt M: Navy + RFM, hesaptaki tek sayı, C24), yağ ve yağsız kütle, bel / kalça "Ayrıntı"da.
  // Dil yumuşak ve yol gösteren: "Yüksek risk" rozeti yok, hedefe kalan santimetre yazılır.
  const yd = (son.bel || son.karin) ? yagDurumu(p, son) : null;
  const yagTek = yd ? yd.oran : yag;
  const yagKutle = yagTek != null ? (p.kilo * yagTek) / 100 : null;
  // Veri yokken "—" yerine eksik ölçüye bağlantı (C26)
  const olcBag = (id, metin) => `<button type="button" class="metin-dugme olc-bag" data-bolge="${id}">${metin}</button>`;
  const belHedef = p.boy / 2;
  const ayrintiSatir = (ad, alt, deger, ek = '') => `<div class="liste-ogesi"${ek}><span class="esnek"><b>${ad}</b><span>${alt}</span></span>${deger}</div>`;
  // Sıra 0b (H2, güvenlik): hamilelikte ve emzirmede (kayıt modu) vücut kompozisyonu (yağ oranı), bel / boy ve
  // bel / kalça hedefleri gösterilmez; yerine tek satır. Ölçü girişi (Ölçülerim, manken) açık kalır.
  const gosterge = kayitModu(p) ? OLCUT_KAYIT : `
    <section class="kart" data-tur="kompozisyon">
      <div class="kart-bas">${simgeKutusu('kalp', 32)}<h2>Vücut kompozisyonu</h2>${anlatDugmesi('kompozisyon', 'Vücut kompozisyonu', 'sag')}</div>
      ${bb ? `
        <div class="vk-ana" data-bel-boy><span class="buyuk-sayi vk-sayi" data-birimsiz="oran">${iki(bb.v)}</span><span class="birim">bel / boy oranı</span></div>
        ${belBoyOlcegi(bb.v)}
        <p class="vk-cumle" data-bel-hedefi>${son.bel > belHedef ? `Hedef 0,5: belin ${sayi(belHedef)} cm. <b>${ondalik(son.bel - belHedef)} cm kaldı.</b>` : `Hedefin altındasın; belini böyle koru.`}</p>`
      : `<p class="ikincil">En güvenilir gösterge bel / boy oranı. ${olcBag('bel', 'Belini ölç')}</p>`}
      <details class="vk-ayrinti">
        <summary>Ayrıntı ${ikon('sag', 'k ayrinti-ok')}</summary>
        <div class="liste">
          ${yd?.rfm != null && yagTek != null
            // 119/olcum: (?) yerine satırın kendisi hesap ayrıntısını açar (Navy ve RFM)
            ? `<button type="button" class="liste-ogesi vk-yag" data-yag-ayrinti data-yag-durumu aria-label="Vücut yağı %${ondalik(yagTek)}, nasıl hesaplandı?"><span class="esnek"><b>Vücut yağı</b><span>${yd.ayrisma ? 'İki yöntem ayrıştı; ölçünü kontrol et' : yagSinif(p, yagTek)}</span></span><span class="sag-deger">%${ondalik(yagTek)}</span>${ikon('sag', 'k')}</button>`
            : ayrintiSatir('Vücut yağı', yagTek != null ? yagSinif(p, yagTek) : `Boyun ve ${p.cinsiyet === 'k' ? 'kalça' : 'karın'} gerekli`,
              yagTek != null ? `<span class="sag-deger">%${ondalik(yagTek)}</span>` : olcBag(son.boyun ? (p.cinsiyet === 'k' ? 'kalca' : 'karin') : 'boyun', 'Ölç'), ' data-yag-durumu')}
          ${yagTek != null ? ayrintiSatir('Yağ kütlesi', 'Yağsız kütle ' + ondalikSabit(p.kilo - yagKutle) + ' kg', `<span class="sag-deger">${ondalikSabit(yagKutle)}<span class="birim">kg</span></span>`) : ''}
          ${ayrintiSatir('Bel / kalça oranı', `${p.cinsiyet === 'k' ? '0,85' : '0,90'} altı hedef`, bk ? `<span class="sag-deger" data-birimsiz="oran">${iki(bk.v)}</span>` : !son.kalca ? olcBag('kalca', 'Kalçanı ölç') : olcBag('bel', 'Belini ölç'))}
        </div>
      </details>
    </section>`;

  // Ö TUR 1 (bulgu 1): üç bölüm. Ölçüler ilk ekran; Beden mağaza bedenleri; Sağlık nabız, tansiyon, uyku, adım, kan
  // tahlili, form testi ve ev kuvvet programı. Yalnız seçili bölüm çizilir.
  const sec = bolumSec();
  const icerik = {
    olculer: () => `${mankenKart}${liste}${gosterge}${fotoKarti()}`,
    beden: () => `${bedenKartiYer()}${giyimKarti()}`,
    saglik: () => `${saglikKarti()}${kuvvetKarti()}`,
  }[sec]();
  kok.innerHTML = `${bolumCubugu(sec)}
    <div class="yigin olcum-panel" id="olc-panel" role="tabpanel" aria-labelledby="olc-bolum-${sec}" data-olcum-panel="${sec}" style="gap:var(--b-3)">${icerik}</div>`;
  const ub = typeof document !== 'undefined' && document.querySelector?.('.ust-bar');
  if (ub && kok.style?.setProperty) kok.style.setProperty('--sekme-ust', `${ub.offsetHeight}px`);

  kok.querySelector('[data-olculer]')?.addEventListener('toggle', (e) => { olculerAcik = e.target.open; });
  if (sec === 'olculer') {
    fotoKartiDoldur(kok);
    mankenKur(kok.querySelector('[data-manken3d]'), {
      s, bugun: anahtar(), adlar: Object.fromEntries(BOLGELER.map((x) => [x.id, x.ad.replace(/ \(.*\)/, '')])),
      onBolge: (id) => bolgeAc(id),
      onSec: (id, el) => { el.innerHTML = bolgeDetayi(id); },
    });
  }
  // Bedenim kartı tablolarla birlikte tembel yüklenir (Ölçüm açılışını yavaşlatmasın)
  if (sec === 'beden') import('../bedenEkran.js').then((m) => m.bedenKartiDoldur(kok)).catch(() => {});
  if (sec === 'saglik') import('../saatEkran.js').then((m) => m.stil()).catch(() => {}); // css/saglik.css
  const bolumGec = (id, odakla = false) => {
    if (!BOLUMLER.some((x) => x.id === id) || id === bolum) return;
    bolum = id;
    render(kok);
    if (window.scrollY > 0) window.scrollTo(0, 0);
    if (odakla) kok.querySelector(`#olc-bolum-${id}`)?.focus({ preventScroll: true });
  };
  kok.onclick = (e) => {
    const bl = e.target.closest('[data-olcum-bolum]');
    if (bl) { bolumGec(bl.dataset.olcumBolum, true); return; }
    if (fotoTiklama(e)) return;
    if (e.target.closest('[data-yag-ayrinti]')) { e.preventDefault(); yagAyrintisiAc(); return; }
    if (e.target.closest('[data-beden-ac]')) { import('../bedenEkran.js').then((m) => m.bedenAsistaniAc()); return; }
    if (e.target.closest('[data-sohbet-ac]')) { import('../bedenEkran.js').then((m) => m.bedenSohbetiAc()); return; }
    if (e.target.closest('[data-magaza]')) { import('../bedenEkran.js').then((m) => m.magazaAc()); return; }
    if (e.target.closest('[data-bedenimi-bul]')) { import('../bedenEkran.js').then((m) => m.bedenimiBulAc()); return; }
    const b = e.target.closest('[data-bolge]');
    if (b) { e.preventDefault(); bolgeAc(b.dataset.bolge); return; }
    if (e.target.closest('[data-sihirbaz]')) { bolgeAc(TEMEL_BOLGELER[0], { sirali: true, liste: TEMEL_BOLGELER }); return; }
    const ap = e.target.closest('[data-apne]');
    if (ap) { store.guncelle((x) => { if (ap.dataset.apne === 'kapat') x.profil.apneKapandi = true; else x.profil.apne = ap.dataset.apne; }); return; }
    if (e.target.closest('[data-saglik-sec]')) { saglikSecAc(); return; }
    const se = e.target.closest('[data-saglik-elle]');
    if (se) { import('../elleGir.js').then((m) => m.elleAc(se.dataset.saglikElle)); return; }
    if (e.target.closest('[data-saat-ac]')) { import('../saatEkran.js').then((m) => m.saatBaglaAc()); return; }
    const sa = e.target.closest('[data-saglik-ac]');
    if (sa) { saglikAc(sa.dataset.saglikAc); return; }
    if (e.target.closest('[data-kuvvet-basla]')) { import('../antrenmanEkran.js').then((m) => m.antrenmanAc()); return; }
    if (e.target.closest('[data-evde-spor]')) { import('../sporEkran.js').then((m) => m.sporAc()); return; }
    if (e.target.closest('[data-kuvvet-hareketler]')) { import('../antrenmanEkran.js').then((m) => m.hareketKartlariAc(antrenmanHaftasi() || 1)); return; }
  };
  if (sp) setTimeout(() => saglikAc(sp), 80);
  if (po) setTimeout(() => bolgeAc(TEMEL_BOLGELER[0], { sirali: true, liste: TEMEL_BOLGELER }), 80);
  if (pm) setTimeout(pm, 80);
  kok.onkeydown = (e) => {
    // Bölüm çubuğu: sol / sağ ok, Home / End (WAI-ARIA sekme kalıbı)
    const t = e.target.closest?.('[role="tab"][data-olcum-bolum]');
    if (t) {
      const i = BOLUMLER.findIndex((x) => x.id === t.dataset.olcumBolum);
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: BOLUMLER.length - 1 }[e.key];
      if (j == null) return;
      e.preventDefault();
      bolumGec(BOLUMLER[(j + BOLUMLER.length) % BOLUMLER.length].id, true);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-bolge]')) { e.preventDefault(); bolgeAc(e.target.dataset.bolge); }
  };
}

// ---------- Ö TUR 1: bölümler ----------
export const BOLUMLER = [{ id: 'olculer', ad: 'Ölçüler' }, { id: 'beden', ad: 'Beden' }, { id: 'saglik', ad: 'Sağlık' }];
// Seçim oturum boyunca hatırlanır; uygulama yeniden açılınca Ölçüler (ilk ekran yalnız ölçüler)
let bolum = 'olculer';
let sp = null, po = null, pm = null;
// Rota parametreleri bölümü seçer: ?saglik=… ve ?bolum=saglik → Sağlık, ?magaza=1 → Beden, ?olcu=1 → Ölçüler
function bolumSec() {
  sp = ortak.parametre('saglik'); po = ortak.parametre('olcu');
  pm = ortak.parametre('magaza') && (() => import('../bedenEkran.js').then((m) => m.magazaAc())); // Z1b kısayol
  const pb = ortak.parametre('bolum');
  if (BOLUMLER.some((x) => x.id === pb)) bolum = pb;
  if (sp) bolum = 'saglik';
  else if (pm) bolum = 'beden';
  else if (po) bolum = 'olculer';
  return bolum;
}
function bolumCubugu(secili) {
  return `<div class="olcum-bolumler" data-olcum-bolumler>
    <div class="bolumlu" role="tablist" aria-label="Ölçüm bölümleri">${BOLUMLER.map((x) => `<button type="button" class="cip" role="tab" id="olc-bolum-${x.id}" aria-controls="olc-panel" data-olcum-bolum="${x.id}" aria-selected="${x.id === secili}" aria-pressed="${x.id === secili}" tabindex="${x.id === secili ? 0 : -1}">${x.ad}</button>`).join('')}</div>
  </div>`;
}
// Bel / boy ölçeği: 0,35–0,75 arası bir mezura şeridi. 0,5'e kadar hedef bölgesi (nane), sonrası mezura sarısı; iğne bugünkü oran.
export function belBoyOlcegi(v) {
  const yer = (x) => Math.max(0, Math.min(100, ((x - 0.35) / 0.4) * 100)).toFixed(1);
  return `<div class="vk-olcek" aria-hidden="true">
    <div class="vk-serit" style="--hedef:${yer(0.5)}%">${[0.5, 0.6].map((x) => `<span class="vk-rakam${x === 0.5 ? ' hedef' : ''}" style="left:${yer(x)}%">${ondalik(x)}</span>`).join('')}</div>
    <span class="vk-isaret" style="left:${yer(v)}%"></span>
  </div>`;
}

// 119/olcum: mankende seçili bölgenin paneli: son değer, son ölçüden ve başlangıçtan değişim, eğilim çizgisi, "Ölç"
export function bolgeDetayi(id) {
  const r = TUM_BOLGELER.find((x) => x.id === id);
  if (!r) return '';
  const ad = esc(r.ad.replace(/ \(.*\)/, ''));
  const g = bolgeGecmis(id);
  const olc = (birincil) => `<button type="button" class="dugme kucuk-d${birincil ? '' : ' ikincil-d'} md-olc" data-bolge="${id}">${ikon('mezura', 'k')} Ölç</button>`;
  if (!g.length) return !store.get().olcum.length ? '' : `<div class="md-ust"><span class="md-ad"><b>${ad}</b><span>Ölçülmedi</span></span>${olc(true)}</div>`;
  const son = g.at(-1), once = g.at(-2), ilk = g[0];
  const yuv = (n) => Math.round(n * 10) / 10;
  const dSon = once ? yuv(son.y - once.y) : null, dTop = g.length > 2 ? yuv(son.y - ilk.y) : null;
  const hap = (d, ne) => `<span class="md-fark ${d < 0 ? 'iyi' : d > 0 ? 'artti' : 'notr'}"><b>${isaretli(d, ondalikSabit)}<span class="birim">cm</span></b><small>${ne}</small></span>`;
  const yon = (dTop ?? dSon ?? 0) < 0 ? 'iyi' : 'notr';
  return `<div class="md-ust"><span class="md-ad"><b>${ad}</b><span>${tarihYaz(son.t, true)}</span></span>${olc(false)}</div>
    <div class="md-govde">
      <b class="md-deger">${ondalik(son.y)}<span class="birim">cm</span></b>
      ${dSon != null ? `<div class="md-farklar">${hap(dSon, 'son ölçüden')}${dTop != null ? hap(dTop, 'başlangıçtan') : ''}</div>` : ''}
    </div>
    ${g.length >= 2 ? bolgeUfku(g, yon, `${ad}: ${g.length} ölçü`) : ''}`;
}
// Bölgenin geçmişi panelin tabanı olur: ölçü günlerine göre yerleşen çizgi, altı dolu; son ölçü nokta
function bolgeUfku(g, yon, etiket) {
  const t0 = +new Date(g[0].t), sure = +new Date(g.at(-1).t) - t0 || 1;
  const d = g.map((x) => x.y), mn = Math.min(...d), fark = Math.max(...d) - mn || 1;
  const n = g.map((x) => [((+new Date(x.t) - t0) / sure) * 94, 12 + (1 - (x.y - mn) / fark) * 52]);
  const yol = monotonYol(n), y = n.at(-1)[1];
  return `<div class="md-egri ${yon}" role="img" aria-label="${etiket}"><svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path class="alan" d="${yol}L100 ${y.toFixed(1)}V80H0Z"/><path class="cizgi" d="${yol}"/></svg><i style="top:${((y / 80) * 100).toFixed(1)}%"></i></div>`;
}
// Beden bölümü: giyim ölçüleri (pantolon beli, iç bacak); beden asistanı bunları kullanır. Her ölçü bir kutu: pantolonun
// çizimi, ölçülen yer mezura renginde
const PANTOLON = '<path d="M39 12H81C84 40 87 74 89 112H69L60 50 51 112H31C33 74 36 40 39 12Z"/><path d="M38.2 21H81.8M60 21V34C60 39 57 41 53 41"/>';
const GIYIM_CIZIM = {
  pantolonBel: `${PANTOLON}<path class="serit" d="M33 14.5C40 25 80 25 87 14.5"/><path class="serit arka" d="M33 14.5C40 5 80 5 87 14.5"/>`,
  icBacak: `${PANTOLON}<path class="serit" d="M60 57V110M55 57h10M55 110h10"/>`,
};
function giyimKarti() {
  const { son, ilk, tarih } = sonOlcumler();
  return `<section class="kart giyim-kart" data-giyim>
    <div class="kart-bas">${simgeKutusu('olcu', 32)}<h2>Giyim ölçüleri</h2></div>
    <div class="giyim-kutular">${GIYIM_BOLGELERI.map((r) => {
    const v = son[r.id], fark = v != null && ilk[r.id] != null ? Math.round((v - ilk[r.id]) * 10) / 10 : 0;
    return `<button type="button" class="giyim-kutu${v == null ? ' bos' : ''}" data-bolge="${r.id}">
        <svg viewBox="0 0 120 120" aria-hidden="true">${GIYIM_CIZIM[r.id] || PANTOLON}</svg>
        <b class="gy-ad">${r.ad}</b>
        ${v != null ? `<span class="gy-deger"><b>${ondalik(v)}<small>cm</small></b>${fark ? `<span class="os-fark ${fark < 0 ? 'iyi' : 'artti'}">${isaretli(fark)}<small>cm</small></span>` : ''}</span><span class="gy-gun">${tarihYaz(tarih[r.id], true)}</span>`
      : '<span class="gy-gun">Ölçülmedi</span><span class="olc-cip">Ölç</span>'}
      </button>`;
  }).join('')}</div>
  </section>`;
}

// Denetim 8 / C24: yağ oranının ayrıntısı. Kartta tek sayı (hesaptaki); Navy ve RFM sonuçları burada.
export function yagAyrintisiAc() {
  const s = store.get();
  const { son } = sonOlcumler();
  if (!(son.bel || son.karin)) return null;
  const yd = yagDurumu(s.profil, son);
  // Navy'nin eksik ölçüsü (K3): erkekte boyun ve karın/bel, kadında boyun, bel ve kalça
  const kadin = s.profil.cinsiyet === 'k';
  const navyEksik = [!son.boyun && 'boyun', !(son.karin || son.bel) && (kadin ? 'bel' : 'karın'), kadin && !son.kalca && 'kalça'].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' ve $1');
  return sayfaAc({
    baslik: 'Yağ oranın nasıl hesaplandı?',
    sinif: 'yag-ayrinti as as-yag',
    icerik: `${veriKutu({ simge: 'alev', ad: 'Kullanılan', deger: `%${ondalik(yd.oran)}`, oran: yd.oran / 100, sinif: 'genis yg-ana', alt: yd.yontem === 'ortalama' ? 'İkisinin ortalaması' : yd.ayrisma ? 'İki sonuç 6 puandan fazla ayrıştı; RFM' : 'RFM' })}
      <div class="pl-kutular">
        ${veriKutu({ simge: 'olcu', ad: 'Navy', deger: yd.navy != null ? `%${ondalik(yd.navy)}` : '—', oran: yd.navy != null ? yd.navy / 100 : null, alt: yd.navy != null ? (kadin ? 'Boyun, bel ve kalça' : 'Boyun ve karın') : navyEksik ? `${navyEksik} ölçüsü yok` : 'hesaplanamadı' })}
        ${veriKutu({ simge: 'aski', ad: 'RFM', deger: yd.rfm != null ? `%${ondalik(yd.rfm)}` : '—', oran: yd.rfm != null ? yd.rfm / 100 : null, alt: 'Boy ve bel' })}
      </div>
      <p class="ikincil kucuk">Hedef hesabında bu oran kullanılır.</p>
      <div class="ikili-eylem"><button class="dugme hayalet" data-soru="vucutyagi">Vücut yağı nedir?</button><button class="dugme ikincil-d" data-hikaye="yag-orani">Nasıl hesaplanır?</button></div>`,
  });
}
const OLCUT_KAYIT = `<section class="kart satir" style="gap:var(--b-3)" data-olcut-kayit>${ikon('kalp')}<p class="ikincil esnek">${KAYIT.olcut}</p></section>`;

// Ev kuvvet programı kartı (8 hafta, haftada 2–3 gün, ~20 dk).
// Sıra 0b (H3): kayıt modunda program kendiliğinden başlamaz (antrenman.js antrenmanBaslangici), "Şimdi başla"dan
// önce doktor satırı çıkar; görevlerde kuvvet günü yok (content.js KAYIT_PROGRAMI).
function kuvvetKarti() {
  const a = anahtar();
  const h = antrenmanHaftasi(a);
  const bas = antrenmanBaslangici();
  const p = haftaPlani(h || 1);
  const bitti = h ? haftaninAntrenmani(a) : 0;
  // Ufuk: kutunun tabanı veri: sekiz hafta yükselen sekiz sütun, her biri o haftanın yapılan antrenmanı kadar dolu
  const hafta = (n) => (!h || n > h ? 0 : Math.min(1, (n === h ? bitti : haftaninAntrenmani(gunEkle(bas, n * 7 - 1))) / haftaPlani(n).gun));
  return `
    <section class="kart kuvvet-kart" data-tur="kuvvet">
      <div class="kart-bas">${simgeKutusu('spor', 32)}<h2>Ev kuvvet programı</h2></div>
      ${h ? `<p class="kv-soz"><b>${h}. hafta</b><span>/ 8</span></p><p class="kv-not">Bu hafta ${bitti}/${p.gun} antrenman</p>
        <div class="kv-sutunlar" role="img" aria-label="Bu hafta ${bitti} / ${p.gun} antrenman">${Array.from({ length: 8 }, (_, i) => `<span${i + 1 === h ? ' class="simdi"' : ''} style="height:${37 + i * 9}%"><i style="height:${Math.round(hafta(i + 1) * 100)}%"></i></span>`).join('')}</div>`
        : `<p class="ikincil">Haftada ${p.gun} gün, 20 dakika.${bas ? ` ${tarihYaz(bas, true)} başlar.` : ''}</p>`}
      ${kayitModu() ? `<p class="satir" style="gap:var(--b-2);margin-top:var(--b-2)" data-kuvvet-doktor>${ikon('kalp', 'k')}<b>${KAYIT.kuvvet}</b></p>` : ''}
      <div class="ikili-eylem" style="margin-top:var(--b-3)">
        <button class="dugme hayalet" data-kuvvet-hareketler>Hareketler</button>
        <button class="dugme ikincil-d" data-kuvvet-basla>${h ? 'Antrenmanı başlat' : 'Şimdi başla'}</button>
      </div>
      <button type="button" class="sp-satir sp-giris" data-evde-spor><img src="${sporGorsel('lastik-gogus-b', 'webp')}" alt="" loading="lazy" decoding="async"><span class="esnek"><b>Evde spor</b><span>Lastik, step, kondisyon ve esneme</span></span>${ikon('sag', 'k')}</button>
    </section>`;
}

// Bedenim kartı yer tutucusu (içerik bedenEkran.js'ten gelir; yükseklik sabit, ekran zıplamaz).
// Ö TUR 1 (bulgu 9): tek kart; en çok kullanılan 3 marka, başlıkta "Tümü" (beden asistanı), altta iki eşit eylem: "Asistana sor" (sohbet, BEDEN_SOHBET.md §2) ve "Mağazadayım"
function bedenKartiYer() {
  return `<section class="beden-kart gok" data-gok="olcum" data-beden-kart>
    <div class="kart-bas">${simgeKutusu('aski', 32)}<h2>Bedenim</h2><button type="button" class="metin-dugme sag" data-beden-ac>Tümü</button></div>
    <div data-beden-ozet><div class="iskelet-satir"></div><div class="iskelet-satir kisa"></div></div>
    <div class="bs-kart-eylem"><button class="dugme ikincil-d" data-sohbet-ac>${ikon('sohbet', 'k')} Asistana sor</button><button class="dugme ikincil-d" data-magaza>${ikon('barkod', 'k')} Mağazadayım</button></div>
  </section>`;
}
