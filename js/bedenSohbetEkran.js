// Kiloa Asistan sohbeti — arayüz (docs/tasarim/BEDEN_SOHBET.md). Tembel yüklenir: bedenEkran.bedenSohbetiAc.
// Cevapların hepsi js/bedenSohbet.js motorundan gelir (kural tabanlı; ağ yok). Burada yalnız çizim, top (asistanTop.js)
// durumları, akış efekti, eylem düğmeleri ve geçmişin saklanması (s.beden.sohbet, en çok 40 mesaj) var.
import { store, anahtar } from './store.js';
import { sayfaAc, ikon, esc, onayla, bildir, azHareket, titret } from './ui.js';
import { turBul } from './beden.js';
import { topHtml } from './asistanTop.js';
import * as S from './bedenSohbet.js';
import {
  bedenAsistaniAc, markaMonogram, bedenimiBulAc, urunBakAc, magazaAc, bedenTakvimiAc, tabloEkleAc, bulKaldir,
} from './bedenEkran.js';

const DUSUNME_MS = 600; // "düşünüyor" anı (≤ 600 ms)
const AKIS_MS = 900; // kelime kelime belirme toplamı (≤ 1 sn)
const ZIPLA_MS = 520; // yazarken topun bir zıplaması

// ---------- Saf HTML parçaları ----------
const kartHtml = (k) => `<button type="button" class="bs-kart" data-kart-tur="${esc(k.tur)}" data-kart-marka="${esc(k.marka)}" aria-label="${esc(`${k.marka}, ${turBul(k.tur).kisa}: ${k.beden}. ${k.neden}`)}">
    <span class="bm-mono" aria-hidden="true" data-harf="${esc(markaMonogram(k.marka))}"></span>
    <span class="bs-kart-yazi"><b>${esc(k.marka)}</b><small>${esc(k.neden)}</small></span>
    <span class="bs-kart-beden"><b>${esc(k.beden)}</b><small>${esc(turBul(k.tur).kisa.toLocaleLowerCase('tr'))}${k.tahmini ? ', tahmini' : ''}</small></span>
  </button>`;
const eylemHtml = (e) => `<button type="button" class="dugme ikincil-d kucuk-d" data-eylem="${esc(JSON.stringify(e))}">${esc(e.ad)}</button>`;
// Asistan mesajı: balonsuz metin + top avatarı (28 px); altında mini kartlar ve en çok iki eylem.
// akis=true: kelimeler <span>'da, CSS ile sırayla belirir (ekran okuyucu metni bir kez, tam okur); top yazarken
// metne bakar ve hafifçe zıplar, metin bitince bir kez göz kırpar. Geçmişteki toplar durağandır ('sabit').
export function asistanHtml(m, { akis = false } = {}) {
  // Birim ve aralıklar motorda bağlanır (S.birimBag; eski kayıtlara da uygulanır, sonucu aynı). Kelimeler yalnız
  // düz boşlukta ayrılır; bölünmez boşluk ve kelime birleştirici kelimenin içinde kalır
  const duz = S.birimBag(m.m);
  const kelimeler = duz.split(/[ \n\t]+/).filter(Boolean);
  const adim = Math.min(45, Math.floor(AKIS_MS / Math.max(1, kelimeler.length)));
  const son = kelimeler.length * adim;
  const metin = akis ? kelimeler.map((k, i) => `<span class="bs-k" style="--i:${i}">${esc(k)}</span>`).join(' ') : esc(duz);
  const ek = `${m.kartlar?.length ? `<div class="bs-kartlar">${m.kartlar.map(kartHtml).join('')}</div>` : ''}${m.eylemler?.length ? `<div class="bs-eylemler">${m.eylemler.slice(0, 2).map(eylemHtml).join('')}</div>` : ''}`;
  const top = akis ? topHtml('', 'yaziyor', `--son:${son}ms;--zipla:${Math.max(1, Math.round(son / ZIPLA_MS))}`) : topHtml('', 'sabit');
  return `<div class="bs-m bs-a${akis ? ' bs-akan' : ''}" style="--adim:${adim}ms;--son:${son}ms">${top}<div class="bs-a-govde"><p class="bs-metin">${metin}</p>${ek ? `<div class="bs-ek">${ek}</div>` : ''}</div></div>`;
}
export const kullaniciHtml = (m, yeni = false) => `<div class="bs-m bs-s${yeni ? ' bs-yeni' : ''}"><p class="bs-balon">${esc(m.m)}</p></div>`;
export const ciplerHtml = (l) => (l || []).slice(0, 5).map((c) => `<button type="button" class="cip" data-cip="${esc(c)}">${esc(c)}</button>`).join('');
export const dusunuyorHtml = () => `<div class="bs-m bs-a bs-dusunuyor">${topHtml('', 'dusunuyor')}<span class="bs-dusun-yazi">${esc(S.dusunuyorMetni())}</span></div>`;
// Karşılama (boş durum): büyük top, saatine göre selam, tek alt satır, 4 öneri kartı (2×2)
export const karsilamaHtml = (k) => `<div class="bs-bos" data-bos>
    <div class="bs-bos-ust">${topHtml('buyuk')}<h3 class="bs-selam">${esc(k.selam)}</h3><p class="bs-bos-alt">${esc(k.alt)}</p></div>
    <div class="bs-oneriler" role="group" aria-label="Öneriler">${k.oneriler.map((o) => `<button type="button" class="bs-oneri" data-cip="${esc(o.soru)}"><b>${esc(o.baslik)}</b><span>${esc(o.alt)}</span></button>`).join('')}</div>
  </div>`;
// Başlık: 24 px top, ad ve "Cihazda çalışır · İnternetsiz" rozeti (yeşil nokta: cihazda çalışıyor)
export const baslikHtml = () => `${topHtml('baslik')}<span class="bs-bas-yazi"><span class="bs-bas-ad">${esc(S.ASISTAN_ADI)}</span><small class="bs-rozet"><i class="bs-yesil" aria-hidden="true"></i><span>Cihazda çalışır</span><span class="oo-ayrac" aria-hidden="true">·</span><span>İnternetsiz</span></small></span>`;
export const iskeletHtml = () => `
  <div class="bs-kap">
    <div class="bs-akis" role="log" aria-live="polite" aria-relevant="additions" aria-label="Sohbet" tabindex="-1" data-akis></div>
    <div class="bs-alt">
      <div class="cip-sira bs-cipler" aria-label="Önerilen sorular" data-cipler></div>
      <form class="bs-yaz" data-yaz>
        <label class="gizli-metin" for="bs-girdi">${esc(S.adEki('yonelme'))} soru</label>
        <textarea id="bs-girdi" class="bs-girdi" rows="1" maxlength="400" enterkeyhint="send" autocomplete="off" placeholder="${esc(S.adEki('yonelme'))} sor…" data-girdi></textarea>
        <button type="submit" class="bs-gonder" aria-label="Gönder" disabled data-gonder>${ikon('gonder')}</button>
      </form>
    </div>
  </div>`;

// ---------- Ekran ----------
// kapaninca(topEl): kapanış başlarken sayfadaki görünür top (sağ alttaki top oradan köşeye döner)
// Dönen nesne: hedefTop() → açılışta sağ alttaki topun büyüyerek varacağı top (karşılama ya da başlık)
export function bedenSohbetAc({ soru = '', kapaninca = null } = {}) {
  let hedefTop = () => null;
  const { sayfa } = sayfaAc({ baslik: S.ASISTAN_ADI, sinif: 'tam-boy bs-sayfa', icerik: iskeletHtml(), onKapat: () => kapaninca?.(hedefTop()) });
  sayfa.setAttribute('aria-label', `${S.ASISTAN_ADI}, beden asistanı`);
  const h2 = sayfa.querySelector('.sayfa-bas h2');
  h2.innerHTML = baslikHtml();
  // Sağda iki simge düğmesi: beden kartları (klasik asistan) ve sohbeti temizle
  sayfa.querySelector('[data-kapat]').insertAdjacentHTML('beforebegin',
    `<button type="button" class="ikon-dugme" data-kartlar aria-label="Beden kartları" title="Beden kartları">${ikon('aski')}</button><button type="button" class="ikon-dugme" data-temizle aria-label="Sohbeti temizle" title="Sohbeti temizle">${ikon('sil')}</button>`);
  const basTop = h2.querySelector('.kt');
  const akis = sayfa.querySelector('[data-akis]');
  const cipler = sayfa.querySelector('[data-cipler]');
  const form = sayfa.querySelector('[data-yaz]');
  const girdi = sayfa.querySelector('[data-girdi]');
  const gonder = sayfa.querySelector('[data-gonder]');
  hedefTop = () => akis.querySelector('.bs-bos .kt') || basTop;
  // İlk açılış: selam "Hoş geldin" (bu oturum boyunca); sonraki açılışlarda saatine göre
  let ilkAcilis = !store.get().beden?.sohbetIlk;
  if (ilkAcilis) store.guncelle((s) => { s.beden = { ...(s.beden || {}), sohbetIlk: anahtar() }; });
  let bosta = false; // karşılama (boş durum) gösteriliyor
  let bekliyor = false;
  const zamanlar = [];

  const cipYaz = (l) => { cipler.innerHTML = ciplerHtml(l); cipler.scrollLeft = 0; cipler.hidden = !l?.length; };
  const asagi = (el, yumusak = true) => {
    const hedef = el ? Math.min(akis.scrollHeight - akis.clientHeight, el.offsetTop - 8) : akis.scrollHeight;
    akis.scrollTo({ top: hedef, behavior: yumusak && !azHareket() ? 'smooth' : 'auto' });
  };
  // Başlıktaki top da sohbetin durumunu taşır (düşünüyor / yazıyor)
  const basDurum = (d) => { basTop.classList.remove('dusunuyor', 'yaziyor'); if (d) basTop.classList.add(d); };
  const ciz = () => {
    const s = store.get();
    const so = S.sohbetGetir(s);
    bosta = !so.mesajlar.length;
    if (!bosta) {
      akis.innerHTML = so.mesajlar.map((m) => (m.k === 's' ? kullaniciHtml(m) : asistanHtml(m))).join('');
      // Az önce sorulmuş bir soru yeniden önerilmez
      const sorulan = new Set(so.mesajlar.filter((m) => m.k === 's').map((m) => S.sadelestir(m.m)));
      cipYaz(S.kisiselCipler(s, so.baglam).filter((c) => !sorulan.has(S.sadelestir(c))));
      requestAnimationFrame(() => asagi(null, false));
    } else {
      akis.innerHTML = karsilamaHtml(S.karsilamaVerisi(s, { ilk: ilkAcilis }));
      cipYaz([]); // öneri kartları çiplerin yerini tutar
      akis.scrollTop = 0;
    }
  };
  const durumDugme = () => { gonder.disabled = bekliyor || !girdi.value.trim(); };
  const boyla = () => { girdi.style.height = 'auto'; girdi.style.height = `${Math.min(girdi.scrollHeight, 120)}px`; };

  function sor(metin) {
    metin = String(metin || '').trim().slice(0, 400);
    if (!metin || bekliyor) return;
    bekliyor = true;
    const s0 = store.get();
    const so0 = S.sohbetGetir(s0);
    const c = S.cevapla(metin, s0, so0.baglam || {});
    const kullanici = S.kullaniciMesaji(metin);
    const cevap = S.asistanMesaji(c);
    // Önce kaydet (sayfa erken kapansa da konuşma ve kayıt kaybolmaz)
    store.guncelle((s) => {
      if (c.kayit) S.kayitUygula(s, c.kayit);
      const so = S.mesajEkle(S.mesajEkle(S.sohbetGetir(s), kullanici), cevap);
      s.beden = { ...(s.beden || {}), sohbet: { mesajlar: so.mesajlar, baglam: c.baglam } };
    });
    // Karşılama yumuşakça kaybolur (akıştan çıkar, üstte solar); sohbet en üstten başlar
    const bos = akis.querySelector('[data-bos]');
    if (bos) {
      bosta = false;
      if (azHareket()) bos.remove();
      else { bos.classList.add('gidiyor'); zamanlar.push(setTimeout(() => bos.remove(), 260)); }
    }
    girdi.value = ''; boyla(); durumDugme();
    akis.insertAdjacentHTML('beforeend', kullaniciHtml(kullanici, true));
    const soruEl = akis.lastElementChild;
    cipYaz([]);
    akis.insertAdjacentHTML('beforeend', dusunuyorHtml());
    const dusun = akis.lastElementChild;
    basDurum('dusunuyor');
    asagi(soruEl);
    zamanlar.push(setTimeout(() => {
      dusun.remove();
      const yeni = asistanHtml(cevap, { akis: !azHareket() });
      akis.insertAdjacentHTML('beforeend', yeni);
      bekliyor = false; durumDugme();
      cipYaz(c.ciplar.filter((x) => S.sadelestir(x) !== S.sadelestir(metin)));
      asagi(soruEl);
      basDurum('yaziyor');
      const el = akis.lastElementChild;
      zamanlar.push(setTimeout(() => { basDurum(null); el.querySelector('.kt')?.classList.replace('yaziyor', 'bitti'); }, azHareket() ? 0 : AKIS_MS + 700));
      if (c.kayit) titret(12);
    }, azHareket() ? 400 : DUSUNME_MS));
  }

  // ---------- Eylemler ----------
  async function eylemYap(e, dugme) {
    const tur = e.tur || S.sohbetGetir(store.get()).baglam?.tur || 'ust';
    switch (e.tip) {
      case 'olcuAl': import('./views/vucut.js').then((m) => m.bolgeAc(e.bolge)); break;
      case 'olcuKaydet': {
        const m = await import('./views/vucut.js');
        for (const [ad, v] of Object.entries(e.olcu || {})) m.olcuKaydet(anahtar(), ad, v);
        dugme.disabled = true; dugme.textContent = 'Kaydedildi';
        bildir('Ölçülerine kaydedildi');
        break;
      }
      case 'bedenimiBul': bedenimiBulAc({ tur }); break;
      case 'urunBak': urunBakAc(tur); break;
      case 'takvim': bedenTakvimiAc({ tur, marka: e.marka || '' }); break;
      case 'tabloEkle': tabloEkleAc({ tur, marka: e.marka || '' }); break;
      case 'magaza': magazaAc(); break;
      case 'temizle': temizle(); break;
      case 'tahminKaldir':
        if (await onayla('Boy ve kilodan bulunan tahmin silinir; yalnız mezurayla girdiğin ölçüler kullanılır.', { baslik: 'Tahmini kaldır?', evet: 'Kaldır' })) {
          bulKaldir(); dugme.disabled = true; bildir('Tahmin kaldırıldı');
        }
        break;
      default: break;
    }
  }
  async function temizle() {
    if (!(await onayla(`${S.ASISTAN_ADI} ile sohbetin bu telefondan silinir. Ölçülerin ve beden ayarların kalır.`, { baslik: 'Sohbeti temizle?', evet: 'Temizle', tehlike: true }))) return;
    zamanlar.forEach(clearTimeout); bekliyor = false; ilkAcilis = false; basDurum(null);
    store.guncelle((s) => { if (s.beden) delete s.beden.sohbet; });
    ciz(); durumDugme();
    bildir('Sohbet temizlendi');
  }

  // ---------- Olaylar ----------
  sayfa.addEventListener('click', (ev) => {
    const x = (sec) => ev.target.closest(sec);
    if (x('[data-cip]')) { sor(x('[data-cip]').dataset.cip); return; }
    if (x('[data-eylem]')) { const d = x('[data-eylem]'); let e = null; try { e = JSON.parse(d.dataset.eylem); } catch { /* bozuk kayıt */ } if (e) eylemYap(e, d); return; }
    if (x('[data-kart-tur]')) { const k = x('[data-kart-tur]'); bedenAsistaniAc({ tur: k.dataset.kartTur, marka: k.dataset.kartMarka }); return; }
    if (x('[data-kartlar]')) { bedenAsistaniAc(); return; }
    if (x('[data-temizle]')) temizle();
  });
  form.addEventListener('submit', (ev) => { ev.preventDefault(); sor(girdi.value); });
  girdi.addEventListener('input', () => { boyla(); durumDugme(); });
  girdi.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); sor(girdi.value); }
  });
  // Ölçü girildiyse (ör. "Göğüs ölç") ve sohbet henüz başlamadıysa karşılamanın önerileri güncellenir
  const dinle = store.dinle(() => {
    if (!sayfa.isConnected) { dinle(); zamanlar.forEach(clearTimeout); return; }
    if (bosta && !bekliyor) ciz();
  });

  ciz();
  if (soru) sor(soru);
  return { sayfa, hedefTop };
}
