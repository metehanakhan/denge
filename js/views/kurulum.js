// İlk açılış: profil, deneyim, sağlık durumu ve hedef kurulumu.
import { store, anahtar, tartiKaydet } from '../store.js';
import { AKTIVITE, HIZLAR, bki, bkiSinif, bkiKilo, plan } from '../calc.js';
import { esc, ondalik, sayi, okuSayi, ikon, simgeYolu, bildir } from '../ui.js';
import { soru } from '../tur.js';

let adim = 0;
let taslak = null;
let sonAdim = -1;

export const SAGLIK_SORULARI = [
  { id: 'diyabet', ad: 'Diyabet (şeker hastalığı) ya da insülin direnci' },
  { id: 'tansiyon', ad: 'Yüksek tansiyon' },
  { id: 'bobrek', ad: 'Böbrek hastalığı' },
  { id: 'kalp', ad: 'Kalp hastalığı' },
  { id: 'ilac', ad: 'Düzenli kullandığım bir ilaç var' },
  { id: 'hamile', ad: 'Hamileyim ya da emziriyorum', kadin: true },
];

// Sağlık durumuna göre plan ekranında ve profil sayfasında gösterilen doktor notları.
export function doktorNotlari(p) {
  const s = p.saglik || {};
  const n = [];
  if (s.hamile) n.push('Hamilelik ve emzirme döneminde kalori açığı önerilmez. Bu dönemde beslenmeni doktorun ya da diyetisyeninle planla; Denge şimdilik yalnızca kayıt aracı olarak kullanılmalı.');
  if (s.diyabet) n.push('Kalori azaltmak ve kilo vermek kan şekerini düşürür; şeker ilacı ya da insülin kullanıyorsan dozun değişmesi gerekebilir. Hipoglisemi riskine karşı başlamadan önce doktorunla konuş.');
  if (s.tansiyon) n.push('Sodyum hedefin 1.500 mg olarak ayarlandı. Kilo verdikçe tansiyon düşebilir; ilacının dozunu doktorun ayarlamalı.');
  if (s.bobrek) n.push('Böbrek hastalığında protein ve su hedefi kişiye özeldir. Denge’nin önerdiği protein ve su miktarını doktorunla kontrol et.');
  if (s.kalp) n.push('Yürüyüş ve egzersiz programına başlamadan önce doktorunun onayını al.');
  if (s.ilac) n.push('Bazı ilaçlar iştahı, kiloyu ya da tansiyonu etkiler. Beslenme değişikliğini doktoruna söyle.');
  if (bki(p.kilo, p.boy) >= 35) n.push('BKİ 35 ve üzerinde kilo vermenin sağlık yararı çok büyük; bu süreci bir hekim ya da diyetisyenle birlikte yürütmek başarıyı belirgin artırır.');
  return n;
}

export function saglikSecimleri(t, onek = 'k') {
  return `<div class="secenekler">${SAGLIK_SORULARI.filter((q) => !q.kadin || t.cinsiyet === 'k').map((q) => `
    <button class="secenek kutu" data-saglik="${q.id}" aria-pressed="${!!t.saglik?.[q.id]}" id="${onek}-s-${q.id}"><span class="isaret"></span><div><b>${q.ad}</b></div></button>`).join('')}</div>`;
}

export function render(kok) {
  const s = store.get();
  if (!taslak) taslak = { ...s.profil, saglik: { ...(s.profil.saglik || {}) }, deneyim: s.profil.deneyim || null };
  const t = taslak;
  const ADIM_SAYI = 6;
  const cubuk = `<div class="ilerleme-cubuk">${Array.from({ length: ADIM_SAYI }, (_, i) => `<span class="${i <= adim ? 'dolu' : ''}"></span>`).join('')}</div>`;
  let govde = '';

  if (adim === 0) {
    govde = `
      <div class="marka"><img class="marka-logo" src="${simgeYolu(store.get().profil.simge)}" data-logo alt=""><div><h2 style="margin:0">Denge</h2><p class="ikincil">Kalori, su, kilo ve ölçü tek yerde.</p></div></div>
      <h2>Seni tanıyalım</h2>
      <p class="alt">Hesaplamalar bu bilgilere göre yapılır. Hepsi yalnızca bu cihazda kalır.</p>
      <div class="yigin">
        <div class="alan"><label for="k-ad">Adın (isteğe bağlı)</label><input id="k-ad" class="girdi" value="${esc(t.ad)}" autocomplete="given-name" placeholder="Ana ekranda selamlamak için"></div>
        <div class="alan"><span class="etiket">Cinsiyet</span>
          <div class="ikili">
            <button class="secenek" data-cins="e" aria-pressed="${t.cinsiyet === 'e'}"><span class="isaret"></span><b>Erkek</b></button>
            <button class="secenek" data-cins="k" aria-pressed="${t.cinsiyet === 'k'}"><span class="isaret"></span><b>Kadın</b></button>
          </div></div>
        <div class="alan"><label for="k-yas">Yaş</label><div class="girdi-birim"><input id="k-yas" class="girdi" inputmode="numeric" value="${t.yas}"><span>yaş</span></div></div>
      </div>`;
  } else if (adim === 1) {
    govde = `
      <h2>Deneyimin ve sağlığın</h2>
      <p class="alt">Denge sana göre bir yol çizsin.</p>
      <div class="alan"><span class="etiket">Daha önce kalori saydın mı?</span>
        <div class="secenekler">
          <button class="secenek" data-deneyim="yok" aria-pressed="${t.deneyim === 'yok'}"><span class="isaret"></span><div><b>Hayır, ilk kez</b><span>4 haftalık rehberli programla adım adım başlarız.</span></div></button>
          <button class="secenek" data-deneyim="var" aria-pressed="${t.deneyim === 'var'}"><span class="isaret"></span><div><b>Evet, biliyorum</b><span>Doğrudan kalori hedefinle başlarsın; programı istediğinde Daha'dan açarsın.</span></div></button>
        </div></div>
      <div class="alan" style="margin-top:var(--b-4)"><span class="etiket">Aşağıdakilerden sende olan var mı? (isteğe bağlı)</span>
        ${saglikSecimleri(t)}
        <span class="ikincil kucuk">Bu bilgiler cihazından çıkmaz; yalnızca hedeflerini güvenli ayarlamak ve seni uyarmak için kullanılır.</span></div>`;
  } else if (adim === 2) {
    const b = bki(t.kilo, t.boy);
    const sinif = bkiSinif(b);
    govde = `
      <h2>Boy ve kilo</h2>
      <p class="alt">Kilonu sabah aç karnına tartıldığın değer olarak yaz.</p>
      <div class="form-izgara">
        <div class="alan"><label for="k-boy">Boy</label><div class="girdi-birim"><input id="k-boy" class="girdi" inputmode="decimal" value="${t.boy}"><span>cm</span></div></div>
        <div class="alan"><label for="k-kilo">Kilo</label><div class="girdi-birim"><input id="k-kilo" class="girdi" inputmode="decimal" value="${ondalik(t.kilo)}"><span>kg</span></div></div>
      </div>
      <div class="kart duz" style="margin-top:var(--b-4)">
        <div class="satir arasi"><span class="ikincil">Beden kitle indeksi ${soru('bki')}</span><span id="k-sinif" class="rozet ${sinif.renk === 'iyi' ? '' : sinif.renk}">${sinif.ad}</span></div>
        <div id="k-bki" class="buyuk-sayi" style="margin-top:var(--b-2)">${ondalik(b)}</div>
        <p class="ikincil kucuk" style="margin-top:var(--b-2)">Boyuna göre sağlıklı aralık <span id="k-aralik">${sayi(bkiKilo(18.5, t.boy))}–${sayi(bkiKilo(24.9, t.boy))}</span> kg. BKİ kas ve yağı ayırmaz; ölçülerinle birlikte değerlendireceğiz.</p>
      </div>`;
  } else if (adim === 3) {
    const oneri = Math.round(Math.max(bkiKilo(24.9, t.boy), t.kilo * 0.85));
    if (!t.hedefKilo || t.hedefKilo >= t.kilo) t.hedefKilo = Math.round(bkiKilo(27, t.boy));
    govde = `
      <h2>Hedefin</h2>
      <p class="alt">Uzun vadeli hedefi yaz; yol boyunca istediğin zaman değiştirebilirsin. İlk ara hedef olarak kilonun %10'unu vermek (${sayi(t.kilo * 0.9)} kg) bile sağlıkta belirgin iyileşme sağlar.</p>
      <div class="alan"><label for="k-hedef">Hedef kilo</label><div class="girdi-birim"><input id="k-hedef" class="girdi" inputmode="decimal" value="${ondalik(t.hedefKilo)}"><span>kg</span></div></div>
      <p class="ikincil kucuk" style="margin:var(--b-2) 2px var(--b-4)">Öneri: önce ${oneri} kg, sonra ${sayi(bkiKilo(24.9, t.boy))} kg (BKİ 25).</p>
      <div class="alan"><span class="etiket">Hız</span>
        <div class="secenekler">${HIZLAR.map((h) => `<button class="secenek" data-hiz="${h.v}" aria-pressed="${t.hiz === h.v}"><span class="isaret"></span><div><b>${h.ad}, haftada ~${ondalik((t.kilo * h.v) / 100)} kg</b><span>${h.acik}</span></div></button>`).join('')}</div></div>
      ${t.hiz >= 1 && t.deneyim !== 'var' ? `<div class="oneri uyari" style="margin-top:var(--b-3)">${ikon('bilgi')}<div><b>İlk deneyimin için zor olabilir</b><p>Hızlı tempo daha çok açlık ve yorgunluk demek; ilk diyetinde sürdürmek zorlaşır. Dengeli ile başlayıp ilk ayın sonunda hızlandırabilirsin.</p></div></div>` : ''}
      <div class="alan" style="margin-top:var(--b-4)"><label for="k-neden">Neden kilo vermek istiyorsun? (isteğe bağlı)</label>
        <textarea id="k-neden" class="girdi" rows="2" maxlength="160" placeholder="Ör. çocuklarımla parkta koşabilmek için">${esc(t.neden || '')}</textarea>
        <span class="ikincil kucuk">Zorlandığın günlerde Denge bu cümleyi sana hatırlatacak.</span></div>`;
  } else if (adim === 4) {
    govde = `
      <h2>Gün içindeki hareketin</h2>
      <p class="alt">Spor dışında gününü düşün. Emin değilsen bir alttakini seç; Denge birkaç hafta sonra gerçek harcamanı verinden hesaplayacak.</p>
      <div class="secenekler">${AKTIVITE.map((a) => `<button class="secenek" data-akt="${a.v}" aria-pressed="${t.aktivite === a.v}"><span class="isaret"></span><div><b>${a.ad}</b><span>${a.acik}</span></div></button>`).join('')}</div>`;
  } else {
    const pl = plan({ ...t, uyarlanabilir: false });
    const notlar = doktorNotlari(t);
    govde = `
      <h2>Planın hazır</h2>
      <button class="hikaye-onizleme kart duz" style="margin:var(--b-3) 0" data-plan-hikaye><span class="hk-mini">${ikon('yildiz')}</span>
        <span class="esnek"><b>Planını 3 kartta gör</b><span class="ikincil kucuk">Senin sayıların, ilk haftan ve seni ne bekliyor.</span></span></button>
      ${notlar.length ? `<div class="oneri uyari doktor-kart">${ikon('kalp')}<div><b>Başlamadan önce doktoruna danış</b>${notlar.map((n) => `<p>${esc(n)}</p>`).join('')}</div></div>` : ''}
      <p class="alt">Haftada yaklaşık ${ondalik(pl.haftalikKg)} kg vermeye göre ayarlandı.${t.deneyim !== 'var' ? ' İlk hafta hedef yok: sadece ne yediğini yazacaksın.' : ''}</p>
      <div class="istatistik">
        <div><div class="etiket">Günlük hedef</div><div class="deger">${sayi(pl.hedef)} kcal</div></div>
        <div><div class="etiket">Harcaman ${soru('harcama')}</div><div class="deger">${sayi(pl.tdee)} kcal</div></div>
        <div><div class="etiket">Protein ${soru('protein')}</div><div class="deger">${pl.protein} g</div></div>
        <div><div class="etiket">Su</div><div class="deger">${ondalik(pl.su / 1000)} L</div></div>
      </div>
      <button class="hikaye-onizleme kart duz" style="margin-top:var(--b-4)" data-kurulum-hesap><span class="hk-mini">${ikon('hesap')}</span>
        <span class="esnek"><b>Nasıl hesapladık?</b><span class="ikincil kucuk">Dinlenme harcaman, günlük harcaman ve hedefin: 3 kart.${t.saglik?.tansiyon ? ' Tansiyon nedeniyle sodyum hedefin 1.500 mg.' : ''}</span><span class="hikaye-bag">Kartları aç ${ikon('sag', 'k')}</span></span></button>
      ${pl.tabanaTakildi ? `<div class="oneri uyari" style="margin-top:var(--b-3)">${ikon('bilgi')}<div><b>Güvenli taban</b><p>Hedef, güvenli alt sınırın altına inmesin diye ${sayi(pl.hedef)} kcal'de tutuldu.</p></div></div>` : ''}
      <div class="oneri" style="margin-top:var(--b-3)">${ikon('hesap')}<div><b>Başlangıç check-up'ı</b><p>Mümkünse ilk hafta aile hekiminden kan tahlili iste (açlık şekeri, HbA1c, kolesterol, ALT). Üç ay sonra tekrarlatınca kilo vermenin sağlığına etkisini rakamla görürsün.</p></div></div>
      <div class="oneri" style="margin-top:var(--b-3)">${ikon('terazi')}<div><b>İlk iki hafta</b><p>İlk 2 haftada tartı 2–4 kg hızlı düşebilir; çoğu su ve glikojen, yağ değil. Sonra hız haftada ~0,5–1 kg'a iner.</p></div></div>
      <p class="ikincil kucuk" style="margin-top:var(--b-4)">Denge tıbbi tavsiye vermez. Kronik hastalığın ya da düzenli kullandığın ilaç varsa doktoruna danış.</p>`;
  }

  kok.innerHTML = `<div class="kurulum">${cubuk}${govde}
    <div class="alt-dugmeler">
      ${adim > 0 ? '<button class="dugme hayalet" data-geri>Geri</button>' : ''}
      <button class="dugme" data-ileri>${adim === ADIM_SAYI - 1 ? 'Hedefime söz veriyorum' : 'Devam'}</button>
    </div></div>`;
  // Adım değişince kısa kayma/solma (aynı adımda seçim yapınca değil)
  if (sonAdim !== adim) {
    sonAdim = adim; kok.classList.remove('giris'); void kok.offsetWidth; kok.classList.add('giris'); setTimeout(() => kok.classList.remove('giris'), 400);
    // Son adıma ilk gelişte plan hikâyesi kendiliğinden açılır; son kartta "Hedefime söz veriyorum"
    if (adim === ADIM_SAYI - 1 && !planGosterildi) { planGosterildi = true; setTimeout(() => planHikayesi(), 450); }
  }

  kok.onclick = (e) => {
    // "Nasıl hesapladık?": henüz kaydedilmemiş profilin kendi sayılarıyla 3 kart
    if (e.target.closest('[data-plan-hikaye]')) { planHikayesi(); return; }
    if (e.target.closest('[data-kurulum-hesap]')) { import('../hikaye.js').then((m) => m.hikayeAcId('kurulum-hesap', { baglam: { p: { ...t }, pl: plan({ ...t, uyarlanabilir: false }) } })); return; }
    const c = e.target.closest('[data-cins]');
    if (c) { t.cinsiyet = c.dataset.cins; topla(kok); render(kok); return; }
    const d = e.target.closest('[data-deneyim]');
    if (d) { t.deneyim = d.dataset.deneyim; render(kok); return; }
    const sg = e.target.closest('[data-saglik]');
    if (sg) { t.saglik[sg.dataset.saglik] = !t.saglik[sg.dataset.saglik]; sg.setAttribute('aria-pressed', t.saglik[sg.dataset.saglik]); return; }
    const h = e.target.closest('[data-hiz]');
    if (h) { t.hiz = +h.dataset.hiz; topla(kok); render(kok); return; }
    const a = e.target.closest('[data-akt]');
    if (a) { t.aktivite = +a.dataset.akt; render(kok); return; }
    if (e.target.closest('[data-geri]')) { topla(kok); adim--; render(kok); return; }
    if (e.target.closest('[data-ileri]')) {
      const hata = topla(kok);
      if (hata) { bildir(hata); return; }
      if (adim < ADIM_SAYI - 1) { adim++; render(kok); window.scrollTo(0, 0); return; }
      bitir();
    }
  };
  kok.oninput = (e) => {
    if (adim !== 2) return;
    const boy = okuSayi(kok.querySelector('#k-boy').value), kilo = okuSayi(kok.querySelector('#k-kilo').value);
    if (!(boy >= 120 && boy <= 230 && kilo >= 35 && kilo <= 350)) return;
    const b = bki(kilo, boy), sinif = bkiSinif(b);
    kok.querySelector('#k-bki').textContent = ondalik(b);
    const r = kok.querySelector('#k-sinif');
    r.textContent = sinif.ad;
    r.className = 'rozet ' + (sinif.renk === 'iyi' ? '' : sinif.renk);
    kok.querySelector('#k-aralik').textContent = `${sayi(bkiKilo(18.5, boy))}–${sayi(bkiKilo(24.9, boy))}`;
  };
}

function topla(kok) {
  const t = taslak;
  const v = (id) => kok.querySelector('#' + id)?.value;
  if (adim === 0) {
    t.ad = (v('k-ad') || '').trim().slice(0, 30);
    const yas = parseInt(v('k-yas'), 10);
    if (!(yas >= 15 && yas <= 100)) return 'Yaş 15 ile 100 arasında olmalı.';
    t.yas = yas;
  } else if (adim === 1) {
    if (!t.deneyim) return 'Daha önce kalori sayıp saymadığını seç.';
    if (t.cinsiyet !== 'k') t.saglik.hamile = false;
  } else if (adim === 2) {
    const boy = okuSayi(v('k-boy')), kilo = okuSayi(v('k-kilo'));
    if (!(boy >= 120 && boy <= 230)) return 'Boyu santimetre olarak yaz (ör. 188).';
    if (!(kilo >= 35 && kilo <= 350)) return 'Kiloyu kilogram olarak yaz (ör. 120).';
    t.boy = boy; t.kilo = kilo;
  } else if (adim === 3) {
    const h = okuSayi(v('k-hedef'));
    if (!(h >= 35 && h <= 350)) return 'Hedef kiloyu kilogram olarak yaz.';
    t.hedefKilo = h;
    t.neden = (v('k-neden') || '').trim().slice(0, 160);
  }
  return null;
}

let planGosterildi = false;
function planHikayesi() {
  const t = taslak;
  if (!t) return;
  import('../hikaye.js').then((m) => m.hikayeAcId('plan-ozet', {
    baglam: { p: { ...t }, pl: plan({ ...t, uyarlanabilir: false }) },
    sonEylem: { ad: 'Hedefime söz veriyorum', calistir: () => { if (taslak) bitir(); } },
  }));
}

function bitir() {
  const t = taslak;
  document.querySelector('.hikaye:not(.kapaniyor) .hk-kapat')?.click(); // plan hikâyesi açıksa kapansın
  planGosterildi = false;
  store.guncelle((s) => {
    s.profil = { ...s.profil, ...t, kurulum: true };
    s.profil.baslangicKilo = t.kilo;
    s.profil.baslangicTarih = anahtar();
    s.profil.kurulumZaman = Date.now();
    // Hiç kalori saymamış biri rehberli programla başlar; deneyimli kullanıcı isterse Daha'dan açar.
    s.program = { aktif: t.deneyim !== 'var', baslangic: anahtar(), isaret: {}, kutlanan: {} };
  });
  tartiKaydet(anahtar(), t.kilo);
  taslak = null;
  adim = 0;
  location.hash = '#/bugun';
}
