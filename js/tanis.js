// Y4 (1.15.0) "Koçun seni tanısın": soruların alt sayfası ve cevap kaydı. Hangi gün hangi sorunun sorulacağı
// program.js'te (tanisSorusu; ilk yüklemede olmalı); bu dosya yalnız soruya dokununca yüklenir.
// Cevaplar kurulumdaki alanlara yazılır: profil.deneyim, profil.neden / nedenler, profil.saat.
import { store, anahtar } from './store.js';
import { simgeKutusu } from './simgeler.js';
import { sayfaAc, esc, bildir } from './ui.js';
import { TANIS_SORULARI } from './program.js';

// Kayıtta küçük harf (cümle içinde "sağlık, enerji" diye yazılır); çipte cümle düzeniyle gösterilir (Denetim 8 / D6)
export const KILO_NEDENLERI = ['sağlık', 'enerji', 'kıyafetler', 'çocuklarımla oynamak', 'kendimi iyi hissetmek', 'doktor önerdi'];
export const SAATLER = [
  { id: 'huawei', ad: 'Huawei' }, { id: 'samsung', ad: 'Samsung / Galaxy' }, { id: 'xiaomi', ad: 'Xiaomi' },
  { id: 'google', ad: 'Pixel, Fitbit' }, { id: 'garmin', ad: 'Garmin' }, { id: 'amazfit', ad: 'Amazfit' }, { id: 'apple', ad: 'Apple Watch' }, { id: 'diger', ad: 'Başka bir saat' }, { id: 'yok', ad: 'Saatim yok' },
];

// Cevabı yazar; o günün tarihi soruyu "bugün cevaplandı" yapar.
export function tanisKaydet(id, fn) {
  store.guncelle((s) => {
    s.profil.tanis = { ...(s.profil.tanis || {}), [id]: anahtar() };
    fn?.(s);
  });
}

export const cumleDuzeni = (m) => m.charAt(0).toLocaleUpperCase('tr') + m.slice(1);
// Saat seçildikten sonraki cümle: marka adıyla ("Adımlarını ve uykunu Huawei saatinden alırız."); "Başka bir saat"te adsız
export function saatCumlesi(id) {
  if (id === 'apple') return 'Apple Watch yalnız iPhone ile çalışır; adımını bu telefon sayabilir.';
  const s = SAATLER.find((x) => x.id === id);
  return `Adımlarını ve uykunu ${s && id !== 'diger' ? `<b>${esc(s.ad)}</b> saatinden` : 'saatinden'} alırız.`;
}
const kart = (veri, ic) => `<button class="k-kart" ${veri} aria-pressed="false">${ic}</button>`;
const yazi = (b, alt) => `<span class="k-kart-yazi"><b>${b}</b><span>${alt}</span></span>`;

function govde(id, durum = {}) {
  const q = TANIS_SORULARI.find((x) => x.id === id);
  const bas = `<h3 class="tanis-soru">${q.metin}</h3>`;
  if (id === 'deneyim') return `${bas}
    <div class="k-liste">${kart('data-tanis-deneyim="yok"', yazi('Hayır, ilk kez', store.get().program?.aktif ? '4 haftalık rehberli programla adım adım gideriz.' : 'Adım adım gideriz.'))}
      ${kart('data-tanis-deneyim="var"', yazi('Evet', 'Doğrudan kalori hedefinle sürersin.'))}</div>`;
  if (id === 'bildirim') return `${bas}
    <p class="k-not">Sabah tartı, öğle ve akşam kaydı için günde en fazla üç kısa hatırlatma; istediğin zaman kapatırsın.</p>
    <div class="tanis-dugmeler"><button class="dugme tam" data-tanis-izin="evet">Evet, hatırlat</button><button class="metin-dugme" data-tanis-izin="hayir">Şimdilik hayır</button></div>`;
  if (id === 'neden') return `${bas}
    <div class="k-cipler">${KILO_NEDENLERI.map((n) => `<button class="cip" data-tanis-neden="${esc(n)}" aria-pressed="false">${esc(cumleDuzeni(n))}</button>`).join('')}</div>
    <div class="k-alan"><textarea id="tanis-neden" class="girdi" rows="2" maxlength="160" placeholder="Kendi cümlen (isteğe bağlı)" aria-label="Kendi nedenin"></textarea></div>
    <p class="k-not">Zorlandığın günlerde koçun bunu sana hatırlatır.</p>
    <div class="tanis-dugmeler"><button class="dugme tam" data-tanis-neden-kaydet>Kaydet</button></div>`;
  if (id === 'saat') {
    // Sıra 10 (Denetim 8 Paket 2 teftişi, P2): seçilen markanın adı ekranda kalır ("Huawei saatinden")
    if (durum.secili && durum.secili !== 'yok') return `${bas}
      <div class="k-ipucu">${simgeKutusu('saat', 32)}<span>${saatCumlesi(durum.secili)}</span></div>
      <div class="tanis-dugmeler"><button class="dugme tam" data-tanis-saat-bagla>Şimdi bağla</button><button class="metin-dugme" data-kapat>Sonra bağlarım</button></div>`;
    // Denetim 8 / D5: markalar simgesiz yazı kutuları; "Saatim yok" ızgaranın altında metin düğmesi
    return `${bas}
    <div class="k-izgara">${SAATLER.filter((x) => x.id !== 'yok').map((x) => kart(`data-tanis-saat="${x.id}"`, `<b>${x.ad}</b>`)).join('')}</div>
    <button class="metin-dugme tanis-saat-yok" data-tanis-saat="yok">${SAATLER.find((x) => x.id === 'yok').ad}</button>`;
  }
  return '';
}

// Soruyu alt sayfada açar (görev satırına ya da dairesine dokununca).
export function tanisAc(id) {
  if (!TANIS_SORULARI.some((x) => x.id === id)) return null;
  const { sayfa, kapat } = sayfaAc({ baslik: 'Koçun seni tanısın', sinif: 'tanis as as-program', icerik: govde(id) });
  const yer = sayfa.querySelector('.sayfa-govde') || sayfa;
  const nedenler = new Set();
  const bitir = (mesaj) => { kapat(); if (mesaj) setTimeout(() => bildir(mesaj), 250); };
  sayfa.addEventListener('click', async (e) => {
    const d = e.target.closest('[data-tanis-deneyim]');
    if (d) {
      const v = d.dataset.tanisDeneyim;
      // "Evet" diyen deneyimli kullanıcı rehberli program olmadan sürer (1.14'teki kurulumla aynı) ve proteini tam hedefe
      // çıkar; kalan sorular sürer (kapatan: 'deneyim'). "Hayır, ilk kez" bir şey değiştirmez; kapatılmış programı açmaz.
      tanisKaydet('deneyim', (s) => { s.profil.deneyim = v; if (v === 'var' && s.program?.aktif) { s.program.aktif = false; s.program.kapatan = 'deneyim'; } });
      bitir(v === 'yok' ? 'Tamam, adım adım gideriz.' : 'Tamam, doğrudan kalori hedefinle sürüyoruz.');
      return;
    }
    const iz = e.target.closest('[data-tanis-izin]');
    if (iz) {
      // Soru nedeni zaten söyledi: "Evet" doğrudan telefonun penceresini açar. "Şimdilik hayır" başka yerde de yeniden sorulmaz.
      const I = await import('./izin.js');
      let izin = false;
      if (iz.dataset.tanisIzin === 'evet') izin = (await I.izinDurumu('bildirim')) === 'acik' || await I.izinIste('bildirim'); else I.cevapYaz('bildirim', false);
      tanisKaydet('bildirim');
      if (izin) import('./bildirim.js').then((m) => m.bildirimAcildi());
      bitir(izin ? 'Hatırlatmalar açıldı.' : null);
      return;
    }
    const nc = e.target.closest('[data-tanis-neden]');
    if (nc) { const v = nc.dataset.tanisNeden; nedenler.has(v) ? nedenler.delete(v) : nedenler.add(v); nc.setAttribute('aria-pressed', nedenler.has(v)); return; }
    if (e.target.closest('[data-tanis-neden-kaydet]')) {
      const metin = (yer.querySelector('#tanis-neden')?.value || '').trim().slice(0, 160);
      const l = [...nedenler];
      // Boş "Kaydet" var olan nedeni silmez; yalnız soru cevaplandı sayılır
      tanisKaydet('neden', (s) => { if (metin || l.length) { s.profil.nedenler = l; s.profil.neden = metin || l.join(', '); } });
      bitir(metin || l.length ? 'Zorlandığın günlerde sana hatırlatırız.' : null);
      return;
    }
    const sa = e.target.closest('[data-tanis-saat]');
    if (sa) {
      const v = sa.dataset.tanisSaat;
      tanisKaydet('saat', (s) => { s.profil.saat = v; });
      if (v === 'yok') {
        const T = await import('./telefonOner.js');
        // iPhone ve web telefonun sayacını okuyamaz: vaat edilmez
        if (!T.telOnerilir()) { bitir(T.telSayiyor() ? null : 'Adımını elle girebilirsin.'); return; }
        (await import('./saatEkran.js')).stil();
        yer.innerHTML = `<div class="yigin">${T.telKarti()}<button type="button" class="metin-dugme" data-kapat>Şimdi değil</button></div>`;
        yer.querySelector('[data-tel-gec]').remove();
        yer.querySelector('[data-yol]').onclick = () => { kapat(); setTimeout(() => T.telBaslatAc(), 260); };
        return;
      }
      yer.innerHTML = govde('saat', { secili: v });
      return;
    }
    if (e.target.closest('[data-tanis-saat-bagla]')) { kapat(); setTimeout(() => import('./saatEkran.js').then((m) => m.saatBaglaAc()), 260); }
  });
  return { sayfa, kapat };
}
