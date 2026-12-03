// Koçluk katmanı ekran parçaları: "neden yedim?" bloğu, eğer–o zaman kartı ve düzenleyicisi, plato ve içgörü kartları.
import { anahtar, store, gunEkle, gunFarki } from './store.js';
import { hizliKayip, asiriKisitlama, HIZLAR } from './calc.js';
import {
  NEDENLER, nedenAd, nedenBekleyen, nedenKaydet, nedenPlanlari, haftalikIcgoru, ICGORU_GUN, veriGunu,
  egerPlanlari, egerKaydet, egerSil, bugunkuPlanlar, egerGizle, plato, PLATO_LISTESI, harcamayiYenidenHesapla,
  erkenYanit, uykuUyarisi, KURAL,
} from './koc.js';
import { sayfaAc, ikon, esc, sayi, bildir, titret, onayla } from './ui.js';

const GUNLER = [[1, 'Pzt'], [2, 'Sal'], [3, 'Çar'], [4, 'Per'], [5, 'Cum'], [6, 'Cmt'], [0, 'Paz']];

// ---------- Neden yedim? (Öğünler → Ara öğün) ----------
export function nedenBlok(tarih) {
  const k = nedenBekleyen(tarih);
  if (!k) return '';
  return `<div class="neden-blok" data-neden-kalem="${k.id}">
    <div class="satir arasi"><span class="kucuk"><b>${esc(k.ad.replace(/ \(.*\)$/, ''))}</b>, neden yedin? <span class="ikincil">(isteğe bağlı)</span></span>
      <button class="ikon-dugme" data-neden-gec aria-label="Sorma">${ikon('kapat', 'k')}</button></div>
    <div class="cip-sira sarili">${NEDENLER.map((n) => `<button class="cip" data-neden="${n.id}">${n.ad}</button>`).join('')}</div>
    <label class="aclik-olcek"><span class="ikincil kucuk">Yemeden önce açlığın</span>
      <input type="range" min="1" max="10" step="1" value="${k.aclik || 5}" data-aclik aria-label="Açlık 1 ile 10 arası"><b data-aclik-yaz>${k.aclik || '–'}</b></label>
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
          <div class="satir" style="gap:var(--b-3);margin-top:var(--b-2)"><input class="girdi" type="time" data-saat value="${d.saat}" style="max-width:150px" aria-label="Saat"><span class="ikincil kucuk">Gün seçmezsen her gün; saat yoksa gün boyu.</span></div></div>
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
      egerKaydet({ id: duzenle?.id, eger, o, gunler: d.gunler.sort(), saat: kok.querySelector('[data-saat]').value, neden: d.neden });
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
    <div class="kart-bas">${ikon('bilgi')}<h2>Tartı 2 haftadır yerinde</h2></div>
    <p class="ikincil">Trend ${p.gun} günde ${Math.abs(p.degisim).toFixed(1).replace('.', ',')} kg değişti; plato normaldir. <button class="hikaye-bag" data-hikaye="neden-plato">Neden?</button></p>
    <div class="yigin" style="gap:var(--b-2);margin-top:var(--b-2)">${PLATO_LISTESI.map((x) => `<label class="kontrol-satir"><input type="checkbox"><span><b>${x.ad}</b><span class="ikincil kucuk">${x.metin}</span></span></label>`).join('')}</div>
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
      s.profil.hiz = yeni;
      s.profil.hizYavasla = { tarih: a, once, yeni, yuzde: Math.round((hk.haftalar.reduce((x, y) => x + y, 0) / hk.haftalar.length) * 10) / 10 };
    });
  }
  const ak = asiriKisitlama(a);
  const k = p.kisitlama || { sayi: 0 };
  if (ak && !(k.son && gunFarki(k.son, a) < 5)) {
    store.sessiz((s) => { s.profil.kisitlama = { sayi: (k.sayi || 0) + 1, son: a, ortalama: ak.ortalama }; });
  }
}
const hizAd = (v) => HIZLAR.find((h) => h.v === v)?.ad || '';
function saglikKarti(a) {
  const p = store.get().profil;
  const hy = p.hizYavasla;
  if (hy && !hy.kapandi && gunFarki(hy.tarih, a) < 7) {
    return `<section class="kart kural-kart guvenlik" data-kural="hizli">
      <div class="kart-bas">${ikon('bilgi')}<h2>Beklenenden hızlı veriyorsun</h2><button class="ikon-dugme sag" data-kural-kapat="hizli" aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
      <p>Son 3 haftada her hafta kilonun yaklaşık %${String(hy.yuzde).replace('.', ',')}'i kadar verdin. Bu kadar hızlı kayıp kas ve safra kesesi için risk taşır; bir doktorla konuşmanı öneririz. Bu bir tanı değil.</p>
      ${hy.yeni !== hy.once ? `<p class="ikincil kucuk" style="margin-top:var(--b-2)">Hızını ${hizAd(hy.once)} yerine ${hizAd(hy.yeni)} yaptık; günlük hedefin biraz yükseldi.</p>
      <button class="metin-dugme" style="margin-top:var(--b-2)" data-hiz-geri>Hızı geri al</button>` : ''}
    </section>`;
  }
  const k = p.kisitlama;
  if (k?.son && !k.kapandi && gunFarki(k.son, a) < 3) {
    return `<section class="kart kural-kart guvenlik" data-kural="kisitlama">
      <div class="kart-bas">${ikon('kalp')}<h2>Biraz daha yemen iyi olur</h2><button class="ikon-dugme sag" data-kural-kapat="kisitlama" aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
      <p>Son 5 günde ortalama ${sayi(k.ortalama)} kcal yazdın. Çok az yemek kas kaybını ve sonrasında kiloyu geri almayı artırır; hedefine yaklaşmak için günlük hedefine yakın yemek daha iyi sonuç verir.</p>
      ${k.sayi >= 2 ? '<p style="margin-top:var(--b-2)">Yemekle ilgili zorlandığını, kaygı ya da suçluluk hissettiğini fark ediyorsan bunu bir sağlık profesyoneliyle, örneğin aile hekiminle konuşmak iyi gelir. Yalnız değilsin.</p>' : ''}
    </section>`;
  }
  return '';
}

// ---------- Koçluk kuralları (BILIM_PLANI §2.6): tek kart, önce sağlık uyarısı, sonra erken yanıt ve uyku ----------
export function kuralKarti(a = anahtar()) {
  if (a !== anahtar()) return '';
  const sk = saglikKarti(a);
  if (sk) return sk;
  const e = erkenYanit(a);
  const yz = (x) => x.toFixed(1).replace('.', ',');
  if (e) return `<section class="kart kural-kart" data-kural="erken">
    <div class="kart-bas">${ikon(e.iyi ? 'yildiz' : 'bilgi')}<h2>${e.iyi ? 'İlk ayın harika geçti' : 'İlk ayın değerlendirmesi'}</h2><button class="ikon-dugme sag" data-kural-kapat="erken" aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
    <p>${e.iyi ? `${e.gun} günde %${yz(e.yuzde)} verdin (${yz(e.kg)} kg). Erken başarı, uzun vadeyi en iyi öngören işaret.`
      : `${e.gun} günde %${yz(Math.max(0, e.yuzde))} verdin. Bu hafta bir “kayıt doğruluğu haftası” yapalım: porsiyon tart, yağı kaşıkla say, içecekleri yaz.`}</p>
    <button class="hikaye-bag" data-hikaye="${e.iyi ? 'erken-iyi' : 'erken-dusuk'}">Neden? ${ikon('sag', 'k')}</button>
  </section>`;
  const u = uykuUyarisi(a);
  if (u) return `<section class="kart kural-kart" data-kural="uyku">
    <div class="kart-bas">${ikon('ay')}<h2>Uykun kısa</h2><button class="ikon-dugme sag" data-kural-kapat="uyku" aria-label="Kapat">${ikon('kapat', 'k')}</button></div>
    <p>Son ${u.gece} gecede ortalama ${yz(u.ort)} saat uyudun. Uykuyu uzatanlar günde ~270 kcal daha az yedi.${u.yatis ? ` Bu hafta hedef yatış: <b>${u.yatis}</b>.` : ''}</p>
    <button class="hikaye-bag" data-hikaye="uyku-kalori">Neden? ${ikon('sag', 'k')}</button>
  </section>`;
  return '';
}
function kuralKapat(tur, a = anahtar()) {
  store.guncelle((s) => {
    if (tur === 'hizli' && s.profil.hizYavasla) s.profil.hizYavasla.kapandi = true;
    if (tur === 'kisitlama' && s.profil.kisitlama) s.profil.kisitlama.kapandi = true;
    if (tur === 'erken') s.profil.erkenGoruldu = a;
    if (tur === 'uyku') s.profil.uykuErtele = gunEkle(a, KURAL.uykuErteleGun);
  });
}

// ---------- Haftalık içgörü ----------
export function icgoruKarti(a = anahtar()) {
  const ic = haftalikIcgoru(a);
  if (!ic) return '';
  return `<section class="kart genis">
    <div class="kart-bas">${ikon('ampul')}<h2>Koçun notu, ara öğünler</h2></div>
    ${ic.cumleler.map((c) => `<p style="margin-top:var(--b-2)">${esc(c)}</p>`).join('')}
    <button class="metin-dugme" style="margin-top:var(--b-3)" data-eger-ac>${ikon('arti', 'k')} Eğer–o zaman planı yaz</button>
  </section>`;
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
      const dokunuldu = nb.querySelector('[data-aclik-yaz]').textContent !== '–';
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
  const kk = e.target.closest('[data-kural-kapat]');
  if (kk) { kuralKapat(kk.dataset.kuralKapat); return true; }
  return false;
}
// Açlık kaydırıcısı (input olayı)
export function kocGirdi(e, tarih) {
  const a = e.target.closest('[data-aclik]');
  if (!a) return false;
  const nb = a.closest('[data-neden-kalem]');
  nb.querySelector('[data-aclik-yaz]').textContent = a.value;
  return true;
}
export function kocDegisim(e, tarih) {
  const a = e.target.closest('[data-aclik]');
  if (!a) return false;
  const nb = a.closest('[data-neden-kalem]');
  nedenKaydet(tarih, 'ara', nb.dataset.nedenKalem, { aclik: +a.value });
  return true;
}
