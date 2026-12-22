// Birden çok ekrandan açılan ortak pencereler: tartı, hareket, adım, su.
import { store, anahtar, gun, uid, tartiKaydet, tartiSil, gunEkle, gunFarki, kalemleriEkle, kalemleriCikar } from './store.js';
import { hcKiloYaz, hcSuYaz } from './saglikbag.js';
import { HAREKETLER, hareketKcal, adimKcal, adimKm, suHedefi, trend } from './calc.js';
import { anlatDugmesi, sayfaAc, ikon, esc, sayi, ondalik, okuSayi, bildir, titret, tarihYaz, tarihAlani, ondalikSabit, alanHatasi } from './ui.js';

// Boş hâl: kendi fotoğraflarımızdan kurulan sofra, altında tek cümle ve eylem (Tariflerim, Yemeklerim). foto: [yol, sınıf]
export const sofraBos = ({ foto, metin, eylem, dugme }) => `<div class="sofra-bos">
  <div class="sb-gorsel" aria-hidden="true">${foto.map((f, i) => `<img class="sb-${i}" src="img/${f}.webp" alt="" loading="lazy">`).join('')}</div>
  <p>${esc(metin)}</p><button class="dugme tam" ${eylem}>${ikon('arti', 'k')} ${esc(dugme)}</button></div>`;

// Kolaylık turu: verilen günlerin tartısını olduğu gibi geri koyan işlev ("Geri al"). Yalnız o günlere dokunur.
function tartiYedegi(gunler) {
  const once = store.get().tarti.filter((x) => gunler.includes(x.t)).map((x) => ({ ...x }));
  const kilo = store.get().profil.kilo;
  return () => store.guncelle((s) => {
    s.tarti = [...s.tarti.filter((x) => !gunler.includes(x.t)), ...once].sort((a, b) => a.t.localeCompare(b.t));
    s.profil.kilo = s.tarti.at(-1)?.kg ?? kilo; // ilk tartı geri alınınca kurulumdaki kilo kalır
  });
}
// Health Connect'e yazma "Geri al" süresi bitince (ya da uygulama arkaya geçince): geri alınan tartı oradan geri gelmesin
let hcBekleyen = null;
const hcBosalt = () => { const b = hcBekleyen; hcBekleyen = null; if (b) { clearTimeout(b.z); b.yaz(); } };
const hcVazgec = () => { if (hcBekleyen) clearTimeout(hcBekleyen.z); hcBekleyen = null; };
const hcSonra = (yaz) => { hcBosalt(); hcBekleyen = { yaz, z: setTimeout(hcBosalt, 5200) }; hcBekleyen.z?.unref?.(); };
globalThis.document?.addEventListener?.('visibilitychange', () => { if (document.visibilityState === 'hidden') hcBosalt(); });

export const TARTI_FARK_SOR = 7; // kg: son tartıdan bu kadar uzak değer büyük ihtimalle yazım hatası, bir kez sorulur
export function tartiAc(tarih = anahtar(), mevcut = null) {
  const s = store.get();
  const onceki = mevcut ?? s.tarti.filter((x) => x.t <= tarih).pop()?.kg ?? s.profil.kilo;
  const sonTarti = s.tarti.filter((x) => x.t !== tarih).at(-1);
  const { sayfa, kapat } = sayfaAc({
    baslik: mevcut != null ? 'Tartıyı düzenle' : 'Kaç kilosun?',
    icerik: `
      <div class="adimlayici">
        <button class="ikon-dugme" data-d="-0.1" data-tekrarla aria-label="0,1 azalt">${ikon('eksi')}</button>
        <div class="girdi-birim esnek"><input class="girdi buyuk" inputmode="decimal" aria-label="Kilo (kg)" data-kg value="${ondalikSabit(onceki)}"><span>kg</span></div>
        <button class="ikon-dugme" data-d="0.1" data-tekrarla aria-label="0,1 artır">${ikon('arti')}</button>
      </div>
      <p class="ikincil kucuk tarti-not" data-tarti-not hidden></p>
      <div class="alan"><label>Tarih</label>${tarihAlani({ deger: tarih, max: anahtar() })}</div>
      <p class="ikincil kucuk">Sabah, aç karnına. Kiloa genel gidişe bakar.</p>
      <div class="satir" style="gap:var(--b-3)">
        ${mevcut != null ? `<button class="dugme tehlike" data-sil aria-label="Bu tartıyı sil">${ikon('sil')}</button>` : ''}
        <button class="dugme esnek" data-kaydet>Kaydet</button>
      </div>`,
  });
  const inp = sayfa.querySelector('[data-kg]');
  // Dokununca sayının tamamı seçilir: silmeden yenisi yazılır
  inp.addEventListener('focus', () => setTimeout(() => inp.select?.(), 0));
  const tG = sayfa.querySelector('[data-t]'), notu = sayfa.querySelector('[data-tarti-not]');
  let soruldu = null;
  // O günün tartısı varsa kaydedince yerine geçeceği baştan yazılır (önceden sessizce değişiyordu)
  const notCiz = () => {
    const var_ = store.get().tarti.find((x) => x.t === (tG?.value || tarih));
    const yaz = var_ && !(mevcut != null && var_.t === tarih);
    notu.hidden = !yaz;
    notu.textContent = yaz ? `Bu gün için ${ondalikSabit(var_.kg)} kg yazılı; kaydedersen yenisi geçer.` : '';
  };
  notCiz();
  tG?.addEventListener('change', notCiz);
  sayfa.addEventListener('click', (e) => {
    const d = e.target.closest('[data-d]');
    if (d) { const v = okuSayi(inp.value) || onceki; inp.value = ondalikSabit(Math.round((v + +d.dataset.d) * 10) / 10); inp.dispatchEvent(new Event('input', { bubbles: true })); titret(); return; }
    if (e.target.closest('[data-sil]')) { const geriAl = tartiYedegi([tarih]); tartiSil(tarih); bildir('Tartı silindi', { geriAl }); kapat(); return; }
    if (e.target.closest('[data-kaydet]')) {
      const kg = okuSayi(inp.value);
      const t = sayfa.querySelector('[data-t]').value || tarih;
      if (!(kg >= 30 && kg <= 350)) { alanHatasi(inp, 'Kilonu 30 ile 350 arasında yaz, örneğin 82,4.'); return; }
      if (sonTarti && Math.abs(kg - sonTarti.kg) > TARTI_FARK_SOR && soruldu !== kg) {
        soruldu = kg;
        alanHatasi(inp, `Son tartın ${ondalikSabit(sonTarti.kg)} kg. ${ondalikSabit(kg)} kg doğruysa yeniden Kaydet'e dokun.`);
        return;
      }
      const geriAl = tartiYedegi([...new Set([t, tarih])]);
      if (mevcut != null && t !== tarih) tartiSil(tarih);
      const onceki = trend().filter((x) => x.t < t).pop();
      tartiKaydet(t, Math.round(kg * 10) / 10);
      hcSonra(() => hcKiloYaz(Math.round(kg * 10) / 10, t));
      titret(15);
      if (onceki && kg - onceki.trend > 0.8) bildir(`${ondalikSabit(kg)} kg kaydedildi: trendin ${ondalik(kg - onceki.trend)} kg üstünde, büyük ihtimalle su.`, { eylem: { ad: 'Neden?', calistir: () => import('./hikaye.js').then((m) => m.hikayeAcId('neden-sicrama')) } });
      else bildir(`${ondalikSabit(kg)} kg kaydedildi`, { geriAl: () => { hcVazgec(); geriAl(); } });
      kapat();
    }
  });
}

export function hareketAc(tarih = anahtar(), kayit = null) {
  const p = store.get().profil;
  // Kolaylık turu: 18 türün hepsi birden değil; son yapılanlar ve en sık seçilenler, kalanı "Tümü"nde. Yeni kayıt son
  // yapılan hareketin türü ve süresiyle açılır (her gün aynı yürüyüşü yapan yalnız Kaydet'e dokunur).
  const sonlar = kayit ? [] : sonHareketler(tarih);
  let secili = HAREKETLER.find((h) => h.id === (kayit?.tip ?? sonlar[0]?.tip)) || HAREKETLER[1];
  let dk = kayit?.dk || sonlar[0]?.dk || 30;
  const ilkler = new Set([secili.id, ...sonlar.map((x) => x.tip), ...SIK_HAREKET].slice(0, 7));
  const DK = [15, 30, 45, 60];
  const { sayfa, kapat } = sayfaAc({
    baslik: kayit ? 'Hareketi düzenle' : 'Hareket ekle',
    icerik: `
      <div class="alan"><span class="etiket">Tür</span><div class="cip-sira sar" data-turler>${[...HAREKETLER].sort((a, b) => ilkler.has(b.id) - ilkler.has(a.id)).map((h) => `<button class="cip" data-tip="${h.id}" aria-pressed="${h.id === secili.id}"${ilkler.has(h.id) ? '' : ' hidden'}>${h.ad}</button>`).join('')}<button class="cip cip-tumu" data-tum-tur>Tümü (${HAREKETLER.length})</button></div></div>
      <div class="alan"><span class="etiket">Süre</span>
        <div class="adimlayici">
          <button class="ikon-dugme" data-dk="-5" data-tekrarla aria-label="5 dakika azalt">${ikon('eksi')}</button>
          <div class="girdi-birim esnek"><input class="girdi" inputmode="numeric" data-sure value="${dk}"><span>dk</span></div>
          <button class="ikon-dugme" data-dk="5" data-tekrarla aria-label="5 dakika artır">${ikon('arti')}</button>
        </div>
        <div class="bolumlu dk-hazir" role="group" aria-label="Hazır süreler">${DK.map((x) => `<button class="cip" data-dk-sec="${x}" aria-pressed="${x === dk}">${x} dk</button>`).join('')}</div></div>
      <div class="kart duz"><div class="buyuk-sayi" data-kcal></div><p class="ikincil kucuk">Bu hareketle yaktığın, kilona göre yaklaşık.</p></div>
      <div class="satir eylem-alt" style="gap:var(--b-3)">
        ${kayit ? `<button class="dugme tehlike" data-sil aria-label="Bu kaydı sil">${ikon('sil')}</button>` : ''}
        <button class="dugme esnek" data-kaydet>Kaydet</button>
      </div>`,
  });
  const sureG = sayfa.querySelector('[data-sure]');
  const kcalG = sayfa.querySelector('[data-kcal]');
  const guncelle = () => {
    kcalG.innerHTML = `${sayi(hareketKcal(secili.met, dk, p.kilo))}<span class="birim">kcal</span>`;
    sayfa.querySelectorAll('[data-dk-sec]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.dkSec === dk)));
  };
  guncelle();
  sayfa.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tip]');
    if (t) { secili = HAREKETLER.find((h) => h.id === t.dataset.tip); sayfa.querySelectorAll('[data-tip]').forEach((x) => x.setAttribute('aria-pressed', x === t)); guncelle(); return; }
    const tum = e.target.closest('[data-tum-tur]');
    if (tum) { sayfa.querySelectorAll('[data-tip][hidden]').forEach((x) => { x.hidden = false; }); tum.remove(); return; }
    const hz = e.target.closest('[data-dk-sec]');
    if (hz) { dk = +hz.dataset.dkSec; sureG.value = dk; guncelle(); titret(); return; }
    const d = e.target.closest('[data-dk]');
    if (d) { dk = Math.max(5, dk + +d.dataset.dk); sureG.value = dk; guncelle(); titret(); return; }
    if (e.target.closest('[data-sil]')) {
      store.guncelle((s) => {
        const g = gun(tarih);
        g.hareket = g.hareket.filter((x) => x.id !== kayit.id);
        if (kayit.kaynak === 'hc') { s.hc ??= {}; (s.hc.silinen ??= {})[kayit.id] = true; } // saat kaydı bir sonraki eşitlemede geri gelmesin
      });
      bildir(`${kayit.ad || 'Hareket'} silindi`, { geriAl: () => store.guncelle((s) => { gun(tarih).hareket.push(kayit); if (s.hc?.silinen) delete s.hc.silinen[kayit.id]; }) });
      kapat(); return;
    }
    if (e.target.closest('[data-kaydet]')) {
      if (!(dk > 0 && dk <= 600)) { alanHatasi(sureG, 'Süreyi 1 ile 600 dakika arasında yaz.'); return; }
      // Saatten gelen kayıt düzenlenirse elle girilmiş sayılır (eşitleme artık üzerine yazmaz)
      const yeni = { id: kayit?.id || uid(), tip: secili.id, ad: secili.ad, dk, kcal: hareketKcal(secili.met, dk, p.kilo), ...(kayit?.saat ? { saat: kayit.saat } : {}) };
      store.guncelle(() => {
        const g = gun(tarih);
        g.hareket = g.hareket.filter((x) => x.id !== yeni.id);
        g.hareket.push(yeni);
      });
      bildir(`${secili.ad} ${kayit ? 'güncellendi' : 'eklendi'}, ${sayi(yeni.kcal)} kcal`, { geriAl: () => store.guncelle(() => { const g = gun(tarih); g.hareket = [...g.hareket.filter((x) => x.id !== yeni.id), ...(kayit ? [kayit] : [])]; }) });
      kapat();
    }
  });
  sureG.addEventListener('focus', () => setTimeout(() => sureG.select?.(), 0));
  sureG.addEventListener('input', () => { const v = parseInt(sureG.value, 10); dk = v > 0 ? v : 0; if (v > 0) guncelle(); });
}
const SIK_HAREKET = ['yuruyus', 'yuruyus-yavas', 'kosu', 'bisiklet', 'agirlik', 'ev'];
// Son 30 günde elle ya da saatten yazılan farklı hareketler, en yeni önce (en çok 3): [{ tip, dk }]
export function sonHareketler(tarih = anahtar(), n = 3) {
  const g = store.get().gunler, sonuc = [];
  for (let i = 0; i < 30 && sonuc.length < n; i++) {
    for (const h of [...(g[gunEkle(tarih, -i)]?.hareket || [])].reverse()) {
      if (sonuc.length < n && HAREKETLER.some((x) => x.id === h.tip) && !sonuc.some((x) => x.tip === h.tip)) sonuc.push({ tip: h.tip, dk: h.dk });
    }
  }
  return sonuc;
}

export function adimAc(tarih = anahtar()) {
  const g = store.get().gunler[tarih];
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Adım sayısı',
    icerik: `
      <p class="ikincil">Telefonundaki sağlık uygulamasından bak.</p>
      ${g?.adimKaynak === 'hc' ? '<p class="ikincil kucuk">Health Connect’ten geliyor. Yazarsan seninki geçerli olur, 0 yazarsan geri döner.</p>' : ''}
      <div class="girdi-birim"><input class="girdi buyuk" inputmode="numeric" data-adim value="${g?.adim || ''}" placeholder="0"><span>adım</span></div>
      <div class="kart duz" data-ozet></div>
      <button class="dugme tam" data-kaydet>Kaydet</button>`,
  });
  const inp = sayfa.querySelector('[data-adim]');
  const ozet = sayfa.querySelector('[data-ozet]');
  const ciz = () => {
    const a = parseInt(inp.value, 10) || 0;
    ozet.innerHTML = `<div class="satir arasi"><span class="ikincil">Mesafe</span><b>${ondalik(adimKm(a))} km</b></div><div class="satir arasi" style="margin-top:var(--b-2)"><span class="ikincil">Yaktığın</span><b>${sayi(adimKcal(a))} kcal</b></div>`;
  };
  ciz();
  inp.addEventListener('input', ciz);
  sayfa.querySelector('[data-kaydet]').onclick = () => {
    const a = parseInt(inp.value, 10) || 0;
    if (a < 0 || a > 100000) { alanHatasi(inp, '0 ile 100.000 arasında bir sayı yaz.'); return; }
    // 118/adim: Health Connect'ten gelmiş sayının üstüne elle yazılırsa onun sayısı yanında kalır (kartta "Onu kullan")
    store.guncelle(() => { const g = gun(tarih); if (g.adimKaynak === 'hc' && g.adim && g.adim !== a) g.adimHc = g.adim; g.adim = a; delete g.adimKaynak; if (!a) delete g.adimHc; });
    bildir('Adım kaydedildi');
    kapat();
  };
  setTimeout(() => inp.focus(), 280);
}

export function suEkle(tarih, ml) {
  const once = store.get().gunler[tarih]?.su || 0;
  store.guncelle(() => {
    const g = gun(tarih);
    g.su = Math.max(0, (g.su || 0) + ml);
  });
  hcSuYaz(ml);
  titret(ml > 0 ? 12 : 6);
  const s = store.get();
  const hedef = suHedefi(s.profil, s.gunler[tarih]);
  const simdi = s.gunler[tarih].su;
  if (once < hedef && simdi >= hedef) bildir('Su hedefi tamamlandı');
}

// Sıra 10 (Denetim 8 Paket 2 teftişi, P2): bardak boyu 4 eşit parça (360 px'te kayan şerit "300 m" diye kesiliyordu).
// Su bardağı, büyük bardak, küçük şişe, pet şişe. Listede olmayan eski seçim (150, 300) dokunulmadıkça korunur.
export const BARDAKLAR = [200, 250, 330, 500];
// Bardak, boyuyla orantılı; içi suyla dolu
const bardakCizimi = (ml) => {
  const y = 40 + ((ml - 200) / 300) * 44, u = 92 - y, e = 17 + ((ml - 200) / 300) * 7;
  return `<svg viewBox="0 0 64 94" aria-hidden="true"><path class="sb-cam" d="M${32 - e} ${u}h${2 * e}l-4 ${y - 5}a5 5 0 0 1-5 5h${-2 * e + 18}a5 5 0 0 1-5-5z"/><path class="sb-su" d="M${32 - e + 1.2} ${u + 11}q${e / 2 - 0.5}-5 ${e - 1.2} 0t${e - 1.2} 0l-3.2 ${y - 16.5}a5 5 0 0 1-5 5h${-2 * e + 18.4}a5 5 0 0 1-5-5z"/></svg>`;
};
export function suAyarAc() {
  const p = store.get().profil;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Su ayarları',
    sinif: 'as as-su',
    icerik: `
      <p class="as-soz" aria-live="polite"><b data-su-litre></b><span data-su-kac></span></p>
      <div class="alan"><label>Bardak boyu</label>
        <div class="bardak-segment" role="group" aria-label="Bardak boyu">${BARDAKLAR.map((m) => `<button class="cip su-bardak" data-bardak="${m}" aria-pressed="${(p.bardak || 250) === m}">${bardakCizimi(m)}<span>${m} ml</span></button>`).join('')}</div></div>
      <div class="alan"><label>Günlük hedef</label>
        <div class="girdi-birim"><input class="girdi" inputmode="numeric" data-hedef value="${p.suHedef || ''}" placeholder="Otomatik: ${sayi(suHedefi({ ...p, suHedef: null }))}"><span>ml</span></div>
        <span class="ikincil kucuk">Böbrek ya da kalp hastalığında hedefi doktorunla <span class="as-son">belirle. ${anlatDugmesi('su-hedefi', 'Su hedefi')}</span></span></div>
      <button class="dugme tam" data-kaydet>Kaydet</button>`,
  });
  let bardak = p.bardak || 250;
  const sozYaz = () => {
    const h = parseInt(sayfa.querySelector('[data-hedef]').value, 10), ml = h >= 500 && h <= 8000 ? h : suHedefi({ ...p, suHedef: null });
    sayfa.querySelector('[data-su-litre]').textContent = `${ondalik(ml / 1000)} L`;
    sayfa.querySelector('[data-su-kac]').textContent = `Günde ${sayi(Math.ceil(ml / bardak))} bardak`;
  };
  sozYaz();
  sayfa.addEventListener('input', sozYaz);
  sayfa.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bardak]');
    if (b) { bardak = +b.dataset.bardak; sayfa.querySelectorAll('[data-bardak]').forEach((x) => x.setAttribute('aria-pressed', x === b)); sozYaz(); return; }
    if (e.target.closest('[data-kaydet]')) {
      const h = parseInt(sayfa.querySelector('[data-hedef]').value, 10);
      store.guncelle((s) => { s.profil.bardak = bardak; s.profil.suHedef = h >= 500 && h <= 8000 ? h : null; });
      kapat();
    }
  });
}

// Geçmiş bir günün öğünlerini bugüne kopyala.
export function ogunKopyala(kaynak, hedef, ogunId) {
  const k = store.get().gunler[kaynak];
  const liste = k?.ogun?.[ogunId] || [];
  if (!liste.length) { bildir(`${tarihYaz(kaynak, true)} için bu öğünde kayıt yok`); return; }
  const idler = kalemleriEkle(liste, hedef, ogunId); // yeni kimlik, ekleme saati; eski koç notları taşınmaz
  bildir(`${liste.length} kalem kopyalandı`, { geriAl: () => kalemleriCikar(idler, hedef) });
}

// ---------- Yedek ----------
// Android'de paylaşım menüsüyle doğrudan Google Drive / WhatsApp / e-postaya gider; olmazsa indirir.
// Parola isteğe bağlı (js/yedekSifre.js, tembel): boşsa dosya düz JSON'dur. Parola yalnız bu pencerede yaşar, saklanmaz.
export async function yedekAl() {
  const f = await fotoBoyutu();
  const parolaAlani = (id, ad) => `<div class="alan"><label for="${id}">${ad}</label><input class="girdi" id="${id}" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="ps-hata"></div>`;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Yedek al',
    icerik: `${f.adet ? `<label class="liste-ogesi" style="cursor:pointer"><input type="checkbox" data-foto style="width:22px;height:22px;accent-color:var(--nane)">
        <span class="esnek"><b>Fotoğrafları yedeğe dahil et</b><span>${f.adet} fotoğraf, yaklaşık ${boyutYazi(f.bayt * 1.37)} ek boyut</span></span></label>
      <p class="ikincil kucuk">Seçmezsen fotoğraflar yalnız telefonda kalır.</p>` : ''}
      ${globalThis.crypto?.subtle ? `<details class="ps-kutu"><summary>${ikon('kilit', 'k')}<span class="esnek">Parola ekle (isteğe bağlı)</span>${ikon('sag', 'k ps-ok')}</summary>
        <div class="yigin">${parolaAlani('ps-1', 'Parola')}${parolaAlani('ps-2', 'Parola, yeniden')}
          <p class="ps-hata" id="ps-hata" role="alert" hidden></p>
          <p class="ikincil kucuk">Parolayı unutursan bu yedek açılamaz; parola geri getirilemez.</p></div></details>` : ''}
      <button class="dugme tam" data-al>${ikon('indir', 'k')} Yedeği oluştur</button>`,
  });
  sayfa.querySelector('[data-al]').addEventListener('click', async () => {
    const [p1, p2] = ['#ps-1', '#ps-2'].map((x) => sayfa.querySelector(x)?.value || '');
    if (p1 || p2) {
      const m = (await import('./yedekSifre.js')).parolaDenetle(p1, p2);
      if (m) {
        const h = sayfa.querySelector('#ps-hata');
        sayfa.querySelector('.ps-kutu').open = true;
        h.textContent = m; h.hidden = false;
        return;
      }
    }
    const d = !!sayfa.querySelector('[data-foto]')?.checked;
    kapat();
    yedekPaylas(d, p1);
  });
}
const boyutYazi = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

// Sıra 16: ilerleme fotoğrafları (foto.js) ve "Yaptım" fotoğrafları (yaptim.js, IndexedDB kiloa-yaptim) birlikte sayılır
async function fotoBoyutu() {
  const bos = { adet: 0, bayt: 0 };
  const [a, b] = await Promise.all([import('./foto.js').then((m) => m.yedekBoyutu()).catch(() => bos), import('./yaptim.js').then((m) => m.yaptimYedekBoyutu()).catch(() => bos)]);
  return { adet: a.adet + b.adet, bayt: (a.bayt || 0) + (b.bayt || 0) };
}
// Yedek dosyasının metni. Fotoğraflar seçildiyse ilerleme fotoğrafları "fotolar", Yaptım fotoğrafları "yaptim" alanında
// (data: URL). Fotoğraflar hiçbir zaman localStorage'a yazılmaz; yalnız bu dosyada ve IndexedDB'de.
export async function yedekMetni(fotolarla = false) {
  const metin = store.disaAktar();
  if (!fotolarla) return metin;
  const obj = JSON.parse(metin);
  obj.fotolar = await (await import('./foto.js')).yedekIcin();
  obj.yaptim = await (await import('./yaptim.js')).yaptimYedekIcin();
  return JSON.stringify(obj);
}
// Seçilen dosyanın düz yedek metni. Parolalı dosyada parola sorulur; kullanıcı kapatırsa null. Hiçbir durumda veri değişmez.
export async function yedekDosyasiOku(ham) {
  let obj;
  try { obj = JSON.parse(ham); } catch { throw new Error('Dosya eksik ya da bozuk.'); }
  return obj?.uygulama === 'kiloa-sifreli' ? (await import('./yedekSifre.js')).parolaylaAc(ham) : ham;
}
// Yedekten geri yükleme: veriler, sonra fotoğraflar (aynı kimlikle). Dönen: geri gelen fotoğraf sayısı.
export async function yedektenGeriYukle(metin) {
  store.iceAktar(metin);
  const { fotolar, yaptim } = JSON.parse(metin);
  let n = 0;
  if (Array.isArray(fotolar) && fotolar.length) n += await (await import('./foto.js')).yedektenYukle(fotolar);
  if (Array.isArray(yaptim) && yaptim.length) n += await (await import('./yaptim.js')).yaptimYedektenYukle(yaptim);
  return n;
}
// "Tüm verileri sil": veriler, ilerleme fotoğrafları ve Yaptım fotoğrafları (sıfırlama bir depo hata verse de sürer)
export async function tumVerileriSil() {
  await Promise.all([
    import('./foto.js').then((m) => m.tumunuSil()).catch(() => {}),
    import('./yaptim.js').then((m) => m.yaptimTumunuSil()).catch(() => {}),
  ]);
  store.sifirla();
}

async function yedekPaylas(fotolarla, parola = '') {
  if (fotolarla) bildir('Fotoğraflar hazırlanıyor…');
  else if (parola) bildir('Parolalı yedek hazırlanıyor…');
  let metin = await yedekMetni(fotolarla);
  // Şifreleme olmazsa düz dosya verilmez: kullanıcı korunduğunu sanmasın
  if (parola) try { metin = await (await import('./yedekSifre.js')).sifrele(metin, parola); } catch { bildir('Parolalı yedek oluşturulamadı'); return; }
  const ad = `kiloa-yedek-${anahtar()}${parola ? '-parolali' : ''}.json`;
  const dosya = new File([metin], ad, { type: 'application/json' });
  const tamam = () => store.guncelle((s) => { s.sonYedek = anahtar(); s.sonYedekZaman = Date.now(); });
  if (navigator.canShare?.({ files: [dosya] })) {
    try {
      await navigator.share({ files: [dosya], title: 'Kiloa yedeği', text: 'Kiloa verilerimin yedeği' });
      tamam();
      bildir('Yedek paylaşıldı');
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(dosya);
  const a = document.createElement('a');
  a.href = url; a.download = ad;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  tamam();
  bildir('Yedek indirildi (İndirilenler klasörü)');
}

// Son yedekten bu yana geçen gün; hiç yedek yoksa ilk kullanım gününden.
export function yedekGecikmesi() {
  const s = store.get();
  const ref = s.sonYedek || s.profil.baslangicTarih;
  if (!ref) return 0;
  const veriVar = s.tarti.length > 1 || Object.keys(s.gunler).length > 1 || s.olcum.length;
  return veriVar ? gunFarki(ref, anahtar()) : 0;
}

// Daha > "Yedekle ve taşı" satırı (UYARI_KARTLARI): en yeni yedek (elle ya da otomatik), yaşı ve durum
export const YEDEK_ESKI_GUN = 14;
// Sıra 10: Bugün'deki yedek kartı kapatılınca bu kadar gün çıkmaz (s.yedekErtele = kapatıldığı gün)
export const YEDEK_ERTELE = 7;
export function yedekDurumu(s = store.get(), bugun = anahtar()) {
  const adaylar = [
    s.sonOtoYedek && { tur: 'oto', t: s.sonOtoYedek, z: s.sonOtoYedekZaman },
    s.sonYedek && { tur: 'elle', t: s.sonYedek, z: s.sonYedekZaman },
  ].filter(Boolean).sort((a, b) => (a.t < b.t ? 1 : a.t > b.t ? -1 : (b.z || 0) - (a.z || 0)));
  const son = adaylar[0];
  if (!son) return { yok: true, eski: true };
  const gun = gunFarki(son.t, bugun);
  const saat = son.z && new Date(son.z).toISOString().slice(0, 10) <= son.t ? new Date(son.z).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '';
  const ne = gun === 0 ? 'bugün' : gun === 1 ? 'dün' : new Date(son.t + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  return { ...son, gun, eski: gun >= YEDEK_ESKI_GUN, ne: `${ne}${saat ? ' ' + saat : ''}` };
}
