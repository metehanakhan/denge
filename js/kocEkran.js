// Koçluk katmanı ekran parçaları: "neden yedim?" bloğu, eğer–o zaman kartı ve düzenleyicisi, plato ve içgörü kartları.
import { anahtar, store, gunEkle, gunFarki, gunOku } from './store.js';
import { hizliKayip, asiriKisitlama, HIZLAR, plan, gunToplam, tamamlanmis, kayitModu, kiloOzeti } from './calc.js';
import { kocKarti, aralikSeridi, gunNoktalari } from './kocKarti.js';
import {
  NEDENLER, nedenAd, nedenBekleyen, nedenKaydet, nedenPlanlari, haftalikIcgoru, ICGORU_GUN, veriGunu,
  egerPlanlari, egerKaydet, egerSil, bugunkuPlanlar, egerGizle, plato, PLATO_LISTESI, harcamayiYenidenHesapla,
  erkenYanit, uykuUyarisi, KURAL, ACLIK_YUKSEK, ilacDozuUyarisi,
} from './koc.js';
import { sayfaAc, ikon, esc, sayi, bildir, titret, onayla, gunKisa, saatGirdi, saatOku, saatGecersiz } from './ui.js';

const GUNLER = [[1, 'Pzt'], [2, 'Sal'], [3, 'Çar'], [4, 'Per'], [5, 'Cum'], [6, 'Cmt'], [0, 'Paz']];

// ---------- Neden yedim? (Öğünler → Ara öğün) ----------
// Denetim 8 / C17: açlık kaydırıcısının değeri adla yazılır ("Orta"); dokunulana kadar boş (yetim "–" yok), başparmak
// soluk ve ekran okuyucuya "seçilmedi". "Çok aç" koçun eşiğiyle aynı yerden başlar (koc.js: açlık ≥ 8 "çok acıktın").
export const aclikAdi = (n) => (!(n >= 1) ? '' : n <= 2 ? 'Tok' : n <= 4 ? 'Az aç' : n <= 6 ? 'Orta' : n < ACLIK_YUKSEK ? 'Aç' : 'Çok aç');
export function nedenBlok(tarih) {
  const k = nedenBekleyen(tarih);
  if (!k) return '';
  return `<div class="neden-blok" data-neden-kalem="${k.id}">
    <div class="satir arasi"><span class="kucuk"><b>${esc(k.ad.replace(/ \(.*\)$/, ''))}</b>, neden yedin? <span class="ikincil">(isteğe bağlı)</span></span>
      <button class="ikon-dugme" data-neden-gec aria-label="Sorma">${ikon('kapat', 'k')}</button></div>
    <div class="cip-sira sarili">${NEDENLER.map((n) => `<button class="cip" data-neden="${n.id}">${n.ad}</button>`).join('')}</div>
    <label class="aclik-olcek"><span class="ikincil kucuk">Yemeden önce açlığın</span>
      <input type="range" min="1" max="10" step="1" value="${k.aclik || 5}" data-aclik aria-label="Açlık 1 ile 10 arası" aria-valuetext="${k.aclik ? `${k.aclik}, ${aclikAdi(k.aclik)}` : 'seçilmedi'}"${k.aclik ? '' : ' data-secilmedi'}><b data-aclik-yaz${k.aclik ? ' data-dokunuldu' : ''}>${aclikAdi(k.aclik)}</b></label>
  </div>`;
}

// ---------- Eğer–o zaman (Bugün kartı) ----------
export function egerKarti(a = anahtar()) {
  if (a !== anahtar()) return '';
  const l = bugunkuPlanlar(a);
  if (!l.length) return '';
  return `<section class="kart eger-kart">
    <div class="kart-bas">${ikon('ampul')}<h2>Planın hazır</h2></div>
    ${l.map((p) => `<div class="eger-satir"><p><span class="ikincil">Eğer</span> ${esc(p.eger)}<br><span class="ikincil">o zaman</span> <b>${esc(p.o)}</b></p>
      <button class="metin-dugme soluk-d" data-eger-gizle="${p.id}">Bugün tamam</button></div>`).join('')}
  </section>`;
}

export function egerPlanlariAc({ neden = '' } = {}) {
  const { sayfa } = sayfaAc({ baslik: 'Eğer–o zaman planlarım', sinif: 'tam-boy', icerik: '<div class="yigin" data-e></div>' });
  const kok = sayfa.querySelector('[data-e]');
  let duzenle = null;
  const ciz = () => {
    const l = egerPlanlari();
    const d = duzenle || { eger: '', o: '', gunler: [], saat: '', neden };
    kok.innerHTML = `
      <p class="ikincil">Zor anlarını önceden düşünüp ne yapacağını yazmak, o an gelince doğru seçimi kolaylaştırır. Araştırmalarda bu tür “uygulama niyetleri” hedefe ulaşmayı belirgin biçimde artırıyor.</p>
      ${l.length ? `<div class="liste">${l.map((p) => `<div class="liste-ogesi">
        <button class="esnek metin-sol" data-duzenle="${p.id}"><b>Eğer ${esc(p.eger)}</b><span>o zaman ${esc(p.o)}, ${zamanYaz(p)}</span></button>
        <button class="ikon-dugme" data-sil="${p.id}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div>` : ''}
      <div class="kart duz yigin" style="gap:var(--b-3)">
        <p class="bolum-baslik">${duzenle ? 'Planı düzenle' : 'Yeni plan'}</p>
        <div class="alan"><label>Eğer…</label><input class="girdi" data-eger maxlength="120" placeholder="ofiste pasta olursa" value="${esc(d.eger)}"></div>
        <div class="alan"><label>o zaman…</label><input class="girdi" data-o maxlength="120" placeholder="yarım dilim alır, yanına çay içerim" value="${esc(d.o)}"></div>
        <div class="alan"><label>Ne zaman hatırlatayım?</label>
          <div class="cip-sira sarili">${GUNLER.map(([n, ad]) => `<button class="cip" data-gun="${n}" aria-pressed="${d.gunler.includes(n)}">${ad}</button>`).join('')}</div>
          <div class="satir" style="gap:var(--b-3);margin-top:var(--b-2)">${saatGirdi({ deger: d.saat, attr: 'data-saat style="max-width:150px"', etiket: 'Saat' })}<span class="ikincil kucuk">Gün seçmezsen her gün; saat yoksa gün boyu.</span></div></div>
        <div class="alan"><label>Ya da bir duyguya bağla</label>
          <div class="cip-sira sarili"><button class="cip" data-plan-neden="" aria-pressed="${!d.neden}">Yok</button>${NEDENLER.map((n) => `<button class="cip" data-plan-neden="${n.id}" aria-pressed="${d.neden === n.id}">${n.ad}</button>`).join('')}</div>
          <p class="ikincil kucuk">Bağlarsan, bir atıştırmalığa bu nedeni seçtiğinde plan hemen karşına çıkar.</p></div>
        <button class="dugme tam" data-kaydet>${ikon('tamam', 'k')} Planı kaydet</button>
      </div>`;
    kok._d = { ...d, gunler: [...d.gunler] };
  };
  kok.addEventListener('click', async (e) => {
    const d = kok._d;
    const g = e.target.closest('[data-gun]');
    if (g) { const n = +g.dataset.gun; d.gunler = d.gunler.includes(n) ? d.gunler.filter((x) => x !== n) : [...d.gunler, n]; g.setAttribute('aria-pressed', d.gunler.includes(n)); return; }
    const pn = e.target.closest('[data-plan-neden]');
    if (pn) { d.neden = pn.dataset.planNeden; kok.querySelectorAll('[data-plan-neden]').forEach((b) => b.setAttribute('aria-pressed', b === pn)); return; }
    const du = e.target.closest('[data-duzenle]');
    if (du) { duzenle = egerPlanlari().find((p) => p.id === du.dataset.duzenle); ciz(); return; }
    const si = e.target.closest('[data-sil]');
    if (si) { if (await onayla('Bu eğer–o zaman planı silinecek.', { baslik: 'Plan silinsin mi?', evet: 'Sil' })) { egerSil(si.dataset.sil); if (duzenle?.id === si.dataset.sil) duzenle = null; ciz(); } return; }
    if (e.target.closest('[data-kaydet]')) {
      const eger = kok.querySelector('[data-eger]').value.trim();
      const o = kok.querySelector('[data-o]').value.trim();
      if (!eger || !o) { bildir('İki alanı da doldur'); return; }
      if (saatGecersiz(kok)) return; // Sıra 2 / E1
      egerKaydet({ id: duzenle?.id, eger, o, gunler: d.gunler.sort(), saat: saatOku(kok.querySelector('[data-saat]')), neden: d.neden });
      titret(15);
      bildir('Plan kaydedildi');
      duzenle = null;
      ciz();
    }
  });
  ciz();
}
function zamanYaz(p) {
  if (p.neden) return `“${nedenAd(p.neden).toLocaleLowerCase('tr')}” seçince`;
  const g = p.gunler.length && p.gunler.length < 7 ? GUNLER.filter(([n]) => p.gunler.includes(n)).map(([, a]) => a).join(', ') : 'her gün';
  return p.saat ? `${g} ${p.saat}` : g;
}

// ---------- Plato ----------
export function platoKarti() {
  const p = plato();
  if (!p) return '';
  return `<section class="kart genis plato-kart">
    <div class="kart-bas">${ikon('bilgi')}<h2>${p.gun >= 14 ? 'Tartı 2 haftadır yerinde' : `Tartı ${p.gun} gündür yerinde`}</h2></div>
    <p class="ikincil">Son ${p.gun} günün tartıları düz bir çizgide (iki haftada ${Math.abs(p.degisim).toFixed(1).replace('.', ',')} kg); plato normaldir. <button class="hikaye-bag" data-hikaye="neden-plato">Neden?</button></p>
    ${/* Diyetisyen denetimi P1-3: kilo kartı "−0,7 kg bu hafta" derken bu kart "0,0 kg" diyordu; trend geriden gelir */ ''}
    ${(kiloOzeti()?.haftalik ?? 0) <= -0.2 ? '<p class="ikincil kucuk">Kilo kartındaki trend birkaç gün daha inebilir: trend son haftaların ortalamasıdır, tartının gerisinden gelir.</p>' : ''}
    <div class="yigin" style="gap:var(--b-2);margin-top:var(--b-2)">${PLATO_LISTESI.filter((x) => !x.kadin || store.get().profil.cinsiyet === 'k').map((x) => `<label class="kontrol-satir"><input type="checkbox"><span><b>${x.ad}</b><span class="ikincil kucuk">${x.metin}</span></span></label>`).join('')}</div>
    <div class="satir" style="gap:var(--b-2);margin-top:var(--b-3)">
      <button class="dugme esnek" data-plato-hesapla>${ikon('alev', 'k')} Tahmini harcamayı yeniden hesapla</button>
    </div>
  </section>`;
}
export function platoHesapla() {
  const r = harcamayiYenidenHesapla();
  const u = r.u;
  const metin = u?.tdee != null
    ? `Son haftalarına göre gerçek harcaman ~${sayi(u.tdee)} kcal. Günlük hedefin ${sayi(r.onceHedef)} yerine ${sayi(r.sonraHedef)} kcal. Hedef değişimi haftalık kontrolde en fazla 150 kcal.`
    : `Gerçek harcamayı hesaplamak için ${u?.hazirTarih ? `${u.hazirTarih} tarihine kadar ` : ''}düzenli tartı ve en az 10 tamamlanmış gün gerekiyor. Bu arada hareket düzeyini (Daha › Profil ve hedefler) gözden geçir.`;
  sayfaAc({ baslik: 'Harcama yeniden hesaplandı', icerik: `<p>${metin}</p><p class="ikincil kucuk">Kalori tabanı ve en fazla %30 açık sınırı her zaman korunur.</p><button class="dugme tam" data-kapat>Tamam</button>` });
}

// ---------- Y2 sağlık güvenliği: çizimden önce bir kez (Bugün render başı) ----------
// Hızlı kayıp: hız bir basamak kendiliğinden yavaşlar (21 günde en fazla bir kez), kullanıcı geri alabilir.
// Aşırı kısıtlama: her yeni 5 günlük dizi bir kez sayılır; ikincisinde destek önerisi eklenir.
export function saglikKontrolleri(a = anahtar()) {
  if (a !== anahtar()) return;
  const p = store.get().profil;
  const hk = hizliKayip(a);
  if (hk && !(p.hizYavasla && gunFarki(p.hizYavasla.tarih, a) < 21)) {
    store.sessiz((s) => {
      const once = s.profil.hiz;
      const yeni = once >= 1 ? 0.75 : once >= 0.75 ? 0.5 : once;
      const yuzde = Math.round((hk.haftalar.reduce((x, y) => x + y, 0) / hk.haftalar.length) * 10) / 10;
      s.profil.hiz = yeni;
      s.profil.hizYavasla = { tarih: a, once, yeni, yuzde, kg: Math.round(((s.profil.kilo * yuzde) / 100) * 10) / 10,
        hedefOnce: plan({ ...s.profil, hiz: once }).hedef, hedefSonra: plan({ ...s.profil, hiz: yeni }).hedef };
    });
  }
  const ak = asiriKisitlama(a);
  const k = p.kisitlama || { sayi: 0 };
  if (ak && !(k.son && gunFarki(k.son, a) < 5)) {
    store.sessiz((s) => { s.profil.kisitlama = { sayi: (k.sayi || 0) + 1, son: a, ortalama: ak.ortalama }; });
  }
}
const hizAd = (v) => HIZLAR.find((h) => h.v === v)?.ad || '';
const virgul = (v, b = 1) => (Math.round(v * 10 ** b) / 10 ** b).toLocaleString('tr-TR');
// Kartın "Neden önemli?" pencereleri
// Sıra 0: hamilelik / emzirmede (kayıt modu) az yeme uyarısı kilo vermeyle değil sağlıkla gerekçelendirilir; hız yok
const NEDEN_KAYIT = {
  kisitlama: { baslik: 'Az yemek neden önemli?', metin: '<p>Hamilelik ve emzirme döneminde vücudun her gün yeterli enerji ve besin ister. Çok az yemek seni de bebeğini de etkileyebilir.</p><p>Birkaç gündür az yiyorsan bunu doktorunla ya da diyetisyeninle konuş.</p>' },
};
const NEDEN = {
  hizli: { baslik: 'Hız neden önemli?', metin: '<p>Haftada kilonun %0,5–1\'i kadar vermek güvenli aralıktır. Bundan hızlı kayıpta verilen kilonun daha büyük kısmı kastan gelir, safra kesesi taşı riski artar ve kilo daha kolay geri alınır.</p><p>Hızını bir basamak yavaşlattık; günlük hedefin biraz yükseldi. İstersen geri alabilirsin, ama 4 hafta "Hızlı" seçeneği kapalı kalır.</p>' },
  kisitlama: { baslik: 'Az yemek neden önemli?', metin: '<p>Tabanın çok altında yemek ilk günlerde hızlı sonuç gibi görünür, ama vücut harcamasını düşürür, kas kaybı artar ve sonunda kilo geri gelir.</p><p>Günlük hedefine yakın yemek uzun vadede daha çok kilo verdirir. Zorlanıyorsan hedefini birlikte yumuşatabiliriz: Daha › Profil ve hedefler › Hız.</p>' },
};
function saglikKarti(a) {
  const p = store.get().profil;
  const hy = p.hizYavasla;
  if (hy && !hy.kapandi && gunFarki(hy.tarih, a) < 7 && !kayitModu(p)) { // Sıra 0: kayıt modunda hız kartı yok
    const kg = hy.kg ?? (p.kilo * hy.yuzde) / 100;
    const degisti = hy.yeni !== hy.once;
    return kocKarti({
      seviye: 'dikkat', simge: 'hiz', baslik: 'Beklenenden hızlı gidiyorsun', veri: 'data-kural="hizli"', kapatilabilir: 'data-kural-kapat="hizli"',
      metin: `Son 3 haftada haftada ortalama <b>${virgul(kg)} kg</b> verdin. Bu, kilonun <b>%${virgul(hy.yuzde)}</b>'${ekSi(hy.yuzde)}; güvenli aralığın ${hy.yuzde > 1.8 ? '' : 'biraz '}üstünde.`,
      gorsel: aralikSeridi({ deger: hy.yuzde, enAz: 0, enCok: 2, bant: [0.5, 1.0], olcek: [0, 0.5, 1.0] }),
      yaptik: degisti ? { baslik: `Hızını ${hizAd(hy.yeni)}'${ekYe(hizAd(hy.yeni))} aldık`, ayrinti: hy.hedefOnce && hy.hedefSonra ? `Günlük hedefin ${sayi(hy.hedefOnce)} → ${sayi(hy.hedefSonra)} kcal` : 'Günlük hedefin biraz yükseldi', geri: 'data-hiz-geri' } : null,
      eylemler: [{ ad: 'Neden önemli?', attr: 'data-kk-neden="hizli"' }, { ad: 'Anladım', birincil: true, attr: 'data-kural-kapat="hizli"' }],
      not: 'Hızlı kayıp kas kaybını ve safra kesesi taşı riskini artırır. Bu bir tanı değil; içine sinmezse doktoruna danış.',
    });
  }
  const k = p.kisitlama;
  if (k?.son && !k.kapandi && gunFarki(k.son, a) < 3) {
    if (k.sayi >= 2) {
      return kocKarti({
        seviye: 'saglik', simge: 'kalpAcil', baslik: 'Bir sağlık profesyoneliyle konuşmanı isteriz', veri: 'data-kural="kisitlama"', kapatilabilir: 'data-kural-kapat="kisitlama"',
        metin: `Yine birkaç gün çok az yedin (ortalama <b>${sayi(k.ortalama)} kcal</b>). Yemekle ilgili zorlanıyor, kaygı ya da suçluluk hissediyorsan bunu aile hekiminle konuşmak iyi gelir. Yalnız değilsin.`,
        not: 'Bu bir tanı değil; seni desteklemek için söylüyoruz.',
      });
    }
    const sinir = (p.cinsiyet === 'k' ? 1200 : 1500) * 0.8;
    const gunler = Array.from({ length: 7 }, (_, i) => {
      const t = gunEkle(a, i - 7);
      const kc = gunToplam(t).k;
      return { ad: gunKisa(t), dolu: tamamlanmis(t) && kc > 0 && kc < sinir };
    });
    return kocKarti({
      seviye: 'dikkat', simge: 'kalpAcil', baslik: 'Bu hafta çok az yedin', veri: 'data-kural="kisitlama"', kapatilabilir: 'data-kural-kapat="kisitlama"',
      metin: kayitModu(p) ? `Son 5 günde ortalama <b>${sayi(k.ortalama)} kcal</b> yazdın; bu dönem için çok az. Bunu doktorunla konuş.`
        : `Son 5 günde ortalama <b>${sayi(k.ortalama)} kcal</b> yazdın; bu, güvenli tabanın epey altında. Hedefine yakın yemek uzun vadede daha çok kilo verdirir.`,
      gorsel: gunNoktalari(gunler, `Tabanın altında kalan günler: ${gunler.filter((g) => g.dolu).map((g) => g.ad).join(', ') || 'yok'}`),
      eylemler: [{ ad: 'Neden önemli?', attr: 'data-kk-neden="kisitlama"' }],
      not: 'Bu bir tanı değil.',
    });
  }
  return '';
}
// Türkçe ek uyumu: %1,6'sı / %2'si; Dengeli'ye / Rahat'a
function ekSi(v) {
  const son = String(virgul(v)).slice(-1);
  return { 0: 'ı', 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' }[son] || 'i';
}
function ekYe(ad) {
  const sesli = [...ad.toLocaleLowerCase('tr')].reverse().find((c) => 'aeıioöuü'.includes(c));
  const ince = 'eiöü'.includes(sesli);
  return /[aeıioöuü]$/i.test(ad) ? (ince ? 'ye' : 'ya') : ince ? 'e' : 'a';
}

// ---------- Koçluk kuralları (BILIM_PLANI §2.6): tek kart, önce sağlık uyarısı, sonra erken yanıt ve uyku ----------
export function kuralKarti(a = anahtar()) {
  return kuralSec(a)?.html || '';
}
// Sıra 16 / K8: kartın türüyle birlikte. Sağlık ve ilaç uyarıları (guvenlik: true) Bugün'ün tek koç kartı sırasına girmez,
// her zaman görünür; erken yanıt ve uyku kartı sıraya girer (bugun.js, koc.js kocSirasiSec). Dönen: { tur, guvenlik, html,
// secenek (sıradaki kartların kocKarti seçenekleri; kısa hâl bundan çizilir) } ya da null.
const kuralSonuc = (tur, secenek) => ({ tur, secenek, html: kocKarti(secenek) });
export function kuralSec(a = anahtar()) {
  if (a !== anahtar()) return null;
  const sk = saglikKarti(a);
  if (sk) return { tur: 'saglik', guvenlik: true, html: sk };
  // Sıra 9 / P1-10: %5 kayıpta ilaç dozu (bir kez, kapatılabilir)
  const ilac = ilacDozuUyarisi(a);
  if (ilac) return { tur: 'ilac', guvenlik: true, html: kocKarti({
    seviye: 'saglik', simge: ilac.seker ? 'sekerIlac' : 'tansiyon', sinif: 'kural-kart', veri: 'data-kural="ilac"', kapatilabilir: 'data-kural-kapat="ilac"',
    baslik: 'İlaç dozunu doktorunla konuş', // eşik ILAC_DOZ_YUZDE (%5); başlık 2 satıra sığsın, sayı metinde
    metin: 'Başlangıç kilonun %5’ini verdin. Kilo verdikçe şeker ve tansiyon ilaçlarının dozu fazla gelebilir; kontrolünü öne al, dozu kendin değiştirme.',
    not: ilac.seker ? 'Titreme, terleme ya da baş dönmesi olursa şekerini ölç.' : 'Baş dönmesi ya da halsizlik olursa tansiyonunu ölç.',
    eylemler: [{ ad: 'Anladım', birincil: true, attr: 'data-kural-kapat="ilac"' }],
  }) };
  const e = erkenYanit(a);
  const yz = (x) => x.toFixed(1).replace('.', ',');
  if (e) return kuralSonuc('erken', {
    seviye: e.iyi ? 'bilgi' : 'dikkat', simge: 'kilo', ust: 'İlk ayın', sinif: 'kural-kart', veri: 'data-kural="erken"', kapatilabilir: 'data-kural-kapat="erken"',
    baslik: e.iyi ? 'İlk ayın harika geçti' : 'İlk ayın değerlendirmesi',
    // Sıra 3 / P0-5: kıyas planın beklediği kayıpla (koc.js beklenenKayip); cümle de o sayıyı söyler
    metin: e.iyi ? `${e.gun} günde <b>%${yz(e.yuzde)}</b> verdin (<b>${yz(e.kg)} kg</b>); planın ≈%${yz(e.beklenenYuzde)} bekliyordu. Erken başarı, uzun vadeyi en iyi öngören işaret.`
      : `${e.gun} günde <b>%${yz(Math.max(0, e.yuzde))}</b> verdin; planın ≈%${yz(e.beklenenYuzde)} bekliyordu. Bu hafta bir “kayıt doğruluğu haftası” yapalım: porsiyon tart, yağı kaşıkla say, içecekleri yaz.`,
    eylemler: [{ ad: 'Neden önemli?', attr: `data-hikaye="${e.iyi ? 'erken-iyi' : 'erken-dusuk'}"` }],
  });
  const u = uykuUyarisi(a);
  if (u) return kuralSonuc('uyku', {
    seviye: 'dikkat', simge: 'oruc', ust: 'Koçundan', sinif: 'kural-kart', veri: 'data-kural="uyku"', kapatilabilir: 'data-kural-kapat="uyku"',
    baslik: 'Uykun kısa',
    metin: `Son ${u.gece} gecede ortalama <b>${yz(u.ort)} saat</b> uyudun. Uykuyu uzatanlar günde ~270 kcal daha az yedi.${u.yatis ? ` Bu hafta hedef yatış: <b>${u.yatis}</b>.` : ''}`,
    eylemler: [{ ad: 'Neden önemli?', attr: 'data-hikaye="uyku-kalori"' }],
  });
  return null;
}
function kuralKapat(tur, a = anahtar()) {
  store.guncelle((s) => {
    if (tur === 'hizli' && s.profil.hizYavasla) s.profil.hizYavasla.kapandi = true;
    if (tur === 'kisitlama' && s.profil.kisitlama) s.profil.kisitlama.kapandi = true;
    if (tur === 'erken') s.profil.erkenGoruldu = a;
    if (tur === 'ilac') s.profil.ilacDozGoruldu = a;
    if (tur === 'uyku') s.profil.uykuErtele = gunEkle(a, KURAL.uykuErteleGun);
  });
}

// ---------- Haftalık içgörü ----------
// Y-05 (1.15.0): koç içgörüleri kısa kart. Simge, renk bandı (kocKarti seviyesi), tek cümle, tek eylem; rakamlar küçük
// bir çubukta ya da gün noktalarında; uzun açıklama (?) kart penceresinde (ayrintiSoru).
const AYRINTI = new Map();
/** (?) düğmesi: dokununca kart pencere açılır. kartlar: (C = hikayeCizim) => [{ gorsel, baslik, metin }] */
export function ayrintiSoru(id, konu, kartlar) {
  AYRINTI.set(id, { konu, kartlar });
  return `<button type="button" class="soru" data-kk-ayrinti="${id}" aria-label="${esc(konu)}: ayrıntı">?</button>`;
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', async (e) => {
    const d = e.target.closest('[data-kk-ayrinti]');
    const a = d && AYRINTI.get(d.dataset.kkAyrinti);
    if (!a) return;
    e.preventDefault();
    const [C, { hikayeAc }] = await Promise.all([import('./hikayeCizim.js'), import('./hikaye.js')]);
    hikayeAc({ konu: a.konu, kartlar: a.kartlar(C) });
  });
}
const DILIM_AD = { sabah: 'öğleden önce', oglen: 'öğleden sonra', aksam: 'akşam', gece: '21:00 sonrası' };
/** Ara öğün içgörüsü kısa kartı (İlerleme ve Haftanın özeti). Gün noktaları: ara öğün yazılan günler. */
export function icgoruKocKarti(ic, a = anahtar(), { sinif = '' } = {}) {
  if (!ic) return '';
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(a, i - 6));
  const dilim = ic.enDilim && ic.enDilim.kcal >= ic.kcal * 0.4 ? DILIM_AD[ic.enDilim.id] : '';
  // Tek cümle: açlık > en sık neden > "neden yedin?" daveti > kayıt özeti
  const cumle = ic.aclikYuksek >= 2 ? `${ic.aclikYuksek} kez çok acıktın; ara öğünü önceden planla.`
    : ic.enSik && ic.etiketli >= 3 ? `En sık neden ${nedenAd(ic.enSik.id).toLocaleLowerCase('tr')}; bir plan yazmayı dene.`
    : ic.adet >= 3 ? 'Ara öğün eklerken “Neden yedin?” sorusuna dokun.'
    : ic.adet ? `${ic.adet} kayıt${dilim ? `, çoğu ${dilim}` : ''}.` : 'Yediysen yazmayı unutma.';
  const soru = ayrintiSoru(`icgoru-${a}`, 'Ara öğün içgörüsü', (C) => ic.cumleler.map((m, i) => ({
    gorsel: i === 0 ? C.sayiKart(`${sayi(ic.kcal)} kcal`, `${ic.adet} kayıt, 7 gün`) : /açlığın/i.test(m) ? C.aclikOlcegi(8) : C.egerO(),
    baslik: ['Son 7 günün ara öğünleri', 'Koçun önerisi', 'Açlığın'][i] || 'Koçun önerisi', metin: m,
  })));
  return kocKarti({
    seviye: 'bilgi', simge: 'ogun', ust: 'Koçun notu', sinif: `genis icgoru-kart${sinif ? ' ' + sinif : ''}`, veri: 'data-icgoru',
    baslik: `${ic.adet ? `Ara öğünden ${sayi(ic.kcal)} kcal` : 'Bu hafta ara öğün yok'} ${soru}`,
    metin: esc(cumle),
    gorsel: gunNoktalari(gunler.map((t) => ({ ad: t === anahtar() ? 'Bugün' : gunKisa(t), dolu: (gunOku(t)?.ogun?.ara || []).length > 0 })), `Son 7 gün: ${ic.adet} ara öğün kaydı, ${sayi(ic.kcal)} kcal`),
    eylemler: [{ ad: 'Plan yaz', attr: 'data-eger-ac' }],
  });
}
export function icgoruKarti(a = anahtar()) {
  return icgoruKocKarti(haftalikIcgoru(a), a);
}
export { haftalikIcgoru, ICGORU_GUN, veriGunu };

// ---------- Ortak tıklama ----------
export function kocTiklama(e, tarih) {
  const nb = e.target.closest('[data-neden-kalem]');
  if (nb) {
    const id = nb.dataset.nedenKalem;
    if (e.target.closest('[data-neden-gec]')) { nedenKaydet(tarih, 'ara', id, { nedenGec: true }); return true; }
    const n = e.target.closest('[data-neden]');
    if (n) {
      const aclik = +nb.querySelector('[data-aclik]').value;
      const dokunuldu = nb.querySelector('[data-aclik-yaz]').hasAttribute('data-dokunuldu');
      nedenKaydet(tarih, 'ara', id, { neden: n.dataset.neden, ...(dokunuldu ? { aclik } : {}) });
      titret(10);
      const pl = nedenPlanlari(n.dataset.neden)[0];
      if (pl) sayfaAc({ baslik: 'Planını hatırla', icerik: `<p><span class="ikincil">Eğer</span> ${esc(pl.eger)}<br><span class="ikincil">o zaman</span> <b>${esc(pl.o)}</b></p><button class="dugme tam" data-kapat>Tamam</button>` });
      else bildir(`Not edildi: ${nedenAd(n.dataset.neden).toLocaleLowerCase('tr')}`);
      return true;
    }
    return e.target.closest('[data-aclik]') ? true : false;
  }
  const eg = e.target.closest('[data-eger-gizle]');
  if (eg) { egerGizle(anahtar(), eg.dataset.egerGizle); return true; }
  if (e.target.closest('[data-eger-ac]')) { egerPlanlariAc(); return true; }
  if (e.target.closest('[data-plato-hesapla]')) { platoHesapla(); return true; }
  if (e.target.closest('[data-hiz-geri]')) {
    store.guncelle((s) => { const hy = s.profil.hizYavasla; if (hy) { s.profil.hiz = hy.once; hy.yeni = hy.once; } });
    bildir('Hızın geri alındı');
    return true;
  }
  const kn = e.target.closest('[data-kk-neden]');
  if (kn && NEDEN[kn.dataset.kkNeden]) { const n = (kayitModu() && NEDEN_KAYIT[kn.dataset.kkNeden]) || NEDEN[kn.dataset.kkNeden]; sayfaAc({ baslik: n.baslik, icerik: `${n.metin}<button class="dugme tam" data-kapat>Tamam</button>` }); return true; }
  const kk = e.target.closest('[data-kural-kapat]');
  if (kk) { kuralKapat(kk.dataset.kuralKapat); return true; }
  return false;
}
// Açlık kaydırıcısı (input olayı)
export function kocGirdi(e, tarih) {
  const a = e.target.closest('[data-aclik]');
  if (!a) return false;
  const nb = a.closest('[data-neden-kalem]');
  const yaz = nb.querySelector('[data-aclik-yaz]');
  yaz.textContent = aclikAdi(+a.value);
  yaz.setAttribute('data-dokunuldu', '');
  a.setAttribute('aria-valuetext', `${a.value}, ${aclikAdi(+a.value)}`);
  a.removeAttribute?.('data-secilmedi');
  return true;
}
export function kocDegisim(e, tarih) {
  const a = e.target.closest('[data-aclik]');
  if (!a) return false;
  const nb = a.closest('[data-neden-kalem]');
  nedenKaydet(tarih, 'ara', nb.dataset.nedenKalem, { aclik: +a.value });
  return true;
}
