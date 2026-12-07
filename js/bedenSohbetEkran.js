// Beden asistanı sohbeti — arayüz (docs/tasarim/BEDEN_SOHBET.md). Tembel yüklenir: bedenEkran.bedenSohbetiAc.
// Cevapların hepsi js/bedenSohbet.js motorundan gelir (kural tabanlı; ağ yok). Burada yalnız çizim, akış efekti,
// eylem düğmeleri ve geçmişin saklanması (s.beden.sohbet, en çok 40 mesaj) var.
import { store, anahtar } from './store.js';
import { sayfaAc, ikon, esc, onayla, bildir, azHareket, titret } from './ui.js';
import { turBul } from './beden.js';
import * as S from './bedenSohbet.js';
import {
  bedenAsistaniAc, markaMonogram, bedenimiBulAc, urunBakAc, magazaAc, bedenTakvimiAc, tabloEkleAc, bulKaldir,
} from './bedenEkran.js';

const DUSUNME_MS = 520; // "yazıyor" noktaları (≤ 600 ms)
const AKIS_MS = 900; // kelime kelime belirme toplamı (≤ 1 sn)

// ---------- Saf HTML parçaları ----------
const avatar = () => `<span class="bs-avatar" aria-hidden="true">${ikon('aski', 'k')}</span>`;
const kartHtml = (k) => `<button type="button" class="bs-kart" data-kart-tur="${esc(k.tur)}" data-kart-marka="${esc(k.marka)}" aria-label="${esc(`${k.marka}, ${turBul(k.tur).kisa}: ${k.beden}. ${k.neden}`)}">
    <span class="bm-mono" aria-hidden="true" data-harf="${esc(markaMonogram(k.marka))}"></span>
    <span class="bs-kart-yazi"><b>${esc(k.marka)}</b><small>${esc(k.neden)}</small></span>
    <span class="bs-kart-beden"><b>${esc(k.beden)}</b><small>${esc(turBul(k.tur).kisa.toLocaleLowerCase('tr'))}${k.tahmini ? ', tahmini' : ''}</small></span>
  </button>`;
const eylemHtml = (e) => `<button type="button" class="dugme ikincil-d kucuk-d" data-eylem="${esc(JSON.stringify(e))}">${esc(e.ad)}</button>`;
// Asistan mesajı: balonsuz metin + küçük simge; altında mini kartlar ve en çok iki eylem.
// akis=true: kelimeler <span>'da, CSS ile sırayla belirir (ekran okuyucu metni bir kez, tam okur)
export function asistanHtml(m, { akis = false } = {}) {
  // Birim ve aralıklar motorda bağlanır (S.birimBag; eski kayıtlara da uygulanır, sonucu aynı). Kelimeler yalnız
  // düz boşlukta ayrılır; bölünmez boşluk ve kelime birleştirici kelimenin içinde kalır
  const duz = S.birimBag(m.m);
  const kelimeler = duz.split(/[ \n\t]+/).filter(Boolean);
  const adim = Math.min(45, Math.floor(AKIS_MS / Math.max(1, kelimeler.length)));
  const metin = akis ? kelimeler.map((k, i) => `<span class="bs-k" style="--i:${i}">${esc(k)}</span>`).join(' ') : esc(duz);
  const ek = `${m.kartlar?.length ? `<div class="bs-kartlar">${m.kartlar.map(kartHtml).join('')}</div>` : ''}${m.eylemler?.length ? `<div class="bs-eylemler">${m.eylemler.slice(0, 2).map(eylemHtml).join('')}</div>` : ''}`;
  return `<div class="bs-m bs-a${akis ? ' bs-akan' : ''}" style="--adim:${adim}ms;--son:${kelimeler.length * adim}ms">${avatar()}<div class="bs-a-govde"><p class="bs-metin">${metin}</p>${ek ? `<div class="bs-ek">${ek}</div>` : ''}</div></div>`;
}
export const kullaniciHtml = (m) => `<div class="bs-m bs-s"><p class="bs-balon">${esc(m.m)}</p></div>`;
export const ciplerHtml = (l) => (l || []).slice(0, 5).map((c) => `<button type="button" class="cip" data-cip="${esc(c)}">${esc(c)}</button>`).join('');
const dusunuyorHtml = () => `<div class="bs-m bs-a bs-dusunuyor" aria-hidden="true">${avatar()}<div class="bs-noktalar"><i></i><i></i><i></i></div></div>`;
export const iskeletHtml = () => `
  <div class="bs-kap">
    <div class="bs-akis" role="log" aria-live="polite" aria-relevant="additions" aria-label="Sohbet" tabindex="-1" data-akis></div>
    <div class="bs-alt">
      <div class="cip-sira bs-cipler" aria-label="Önerilen sorular" data-cipler></div>
      <form class="bs-yaz" data-yaz>
        <label class="gizli-metin" for="bs-girdi">Beden asistanına soru</label>
        <textarea id="bs-girdi" class="bs-girdi" rows="1" maxlength="400" enterkeyhint="send" autocomplete="off" placeholder="Bir soru yaz…" data-girdi></textarea>
        <button type="submit" class="bs-gonder" aria-label="Gönder" disabled data-gonder>${ikon('gonder')}</button>
      </form>
    </div>
  </div>`;

// ---------- Ekran ----------
export function bedenSohbetAc({ soru = '' } = {}) {
  const { sayfa } = sayfaAc({ baslik: 'Beden asistanı', sinif: 'tam-boy bs-sayfa', icerik: iskeletHtml() });
  // Başlıkta iki simge düğmesi: beden kartları (klasik asistan) ve sohbeti temizle
  sayfa.querySelector('[data-kapat]').insertAdjacentHTML('beforebegin',
    `<button type="button" class="ikon-dugme" data-kartlar aria-label="Beden kartları" title="Beden kartları">${ikon('aski')}</button><button type="button" class="ikon-dugme" data-temizle aria-label="Sohbeti temizle" title="Sohbeti temizle">${ikon('sil')}</button>`);
  const akis = sayfa.querySelector('[data-akis]');
  const cipler = sayfa.querySelector('[data-cipler]');
  const form = sayfa.querySelector('[data-yaz]');
  const girdi = sayfa.querySelector('[data-girdi]');
  const gonder = sayfa.querySelector('[data-gonder]');
  let karsilama = null; // geçmiş boşken gösterilen açılış (ilk soruda geçmişe yazılır)
  let bekliyor = false;
  const zamanlar = [];

  const cipYaz = (l) => { cipler.innerHTML = ciplerHtml(l); cipler.scrollLeft = 0; cipler.hidden = !l?.length; };
  const asagi = (el, yumusak = true) => {
    const hedef = el ? Math.min(akis.scrollHeight - akis.clientHeight, el.offsetTop - 8) : akis.scrollHeight;
    akis.scrollTo({ top: hedef, behavior: yumusak && !azHareket() ? 'smooth' : 'auto' });
  };
  const ciz = () => {
    const s = store.get();
    const so = S.sohbetGetir(s);
    if (so.mesajlar.length) {
      karsilama = null;
      akis.innerHTML = so.mesajlar.map((m) => (m.k === 's' ? kullaniciHtml(m) : asistanHtml(m))).join('');
      // Az önce sorulmuş bir soru yeniden önerilmez
      const sorulan = new Set(so.mesajlar.filter((m) => m.k === 's').map((m) => S.sadelestir(m.m)));
      cipYaz(S.kisiselCipler(s, so.baglam).filter((c) => !sorulan.has(S.sadelestir(c))));
    } else {
      const a = S.acilis(s, {});
      karsilama = { c: a, mesaj: S.asistanMesaji(a) };
      akis.innerHTML = asistanHtml(karsilama.mesaj);
      cipYaz(a.ciplar);
    }
    requestAnimationFrame(() => asagi(null, false));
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
    const ilk = karsilama;
    store.guncelle((s) => {
      if (c.kayit) S.kayitUygula(s, c.kayit);
      let so = S.sohbetGetir(s);
      if (!so.mesajlar.length && ilk) so = S.mesajEkle(so, ilk.mesaj);
      so = S.mesajEkle(S.mesajEkle(so, kullanici), cevap);
      s.beden = { ...(s.beden || {}), sohbet: { mesajlar: so.mesajlar, baglam: c.baglam } };
    });
    karsilama = null;
    girdi.value = ''; boyla(); durumDugme();
    akis.insertAdjacentHTML('beforeend', kullaniciHtml(kullanici));
    const soruEl = akis.lastElementChild;
    cipYaz([]);
    const yaz = () => {
      akis.querySelector('.bs-dusunuyor')?.remove();
      akis.insertAdjacentHTML('beforeend', asistanHtml(cevap, { akis: !azHareket() }));
      bekliyor = false; durumDugme();
      cipYaz(c.ciplar.filter((x) => S.sadelestir(x) !== S.sadelestir(metin)));
      asagi(soruEl);
      if (c.kayit) titret(12);
    };
    if (azHareket()) { yaz(); return; }
    akis.insertAdjacentHTML('beforeend', dusunuyorHtml());
    asagi(soruEl);
    zamanlar.push(setTimeout(yaz, DUSUNME_MS));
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
    if (!(await onayla('Bu sohbet telefonundan silinir. Ölçülerin ve beden ayarların kalır.', { baslik: 'Sohbeti temizle?', evet: 'Temizle', tehlike: true }))) return;
    zamanlar.forEach(clearTimeout); bekliyor = false;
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
  // Ölçü girildiyse (ör. "Göğüs ölç") ve sohbet henüz başlamadıysa açılış güncellenir
  const dinle = store.dinle(() => {
    if (!sayfa.isConnected) { dinle(); zamanlar.forEach(clearTimeout); return; }
    if (karsilama && !bekliyor) ciz();
  });

  ciz();
  if (soru) sor(soru);
}
