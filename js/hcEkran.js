// Daha > Health Connect (Prompt S): bağlantı, tür başına aç/kapat, son eşitleme, "Hangi veri geliyor?" tanılaması,
// Huawei saat kurulum yardımı ve telefon + saat birlikteyken uygulama önceliği kartı. Tembel yüklenir.
import { store } from './store.js';
import { sayfaAc, ikon, esc, bildir, sayi } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { eskiEsitleme } from './calc.js';
import { hcDestek, hcBagli, hcBaglan, hcKes, hcSenkron, hcTurleri, hcTurAc, hcAyarlariAc, HC_OKU, HC_YAZ } from './saglikbag.js';

const zamanYaz = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso), dk = Math.round((Date.now() - d.getTime()) / 60000);
  if (dk < 1) return 'az önce';
  if (dk < 60) return `${dk} dk önce`;
  if (dk < 24 * 60) return `${Math.round(dk / 60)} saat önce`;
  return d.toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

// Huawei saat kurulumu artık 4 kartlık rehber (A2): Huawei Health → Health Sync → Health Connect → Denge izinleri
const huaweiKarti = () => `<button class="hikaye-onizleme kart duz" data-hikaye="rehber-saat"><span class="hk-mini">${ikon('kalp')}</span>
  <span class="esnek"><b>Saat verilerini bağla</b><span class="ikincil kucuk">Huawei saat kullanıyorsan: köprü uygulama ve izinler, 4 kart.</span><span class="hikaye-bag">Rehberi aç ${ikon('sag', 'k')}</span></span></button>`;

// 1202/ayar (Y-12): her veri türü tek satır (simge, ad, son eşitleme saati, anahtar). Gerekçeler, öncelik kuralı ve köprü
// gecikmesi (?) sayfalarında (hcBilgi); hiçbiri silinmedi, taşındı.
const TUR_SIMGE = { adim: 'adim', kilo: 'kilo', egzersiz: 'spor', uyku: 'oruc', nabiz: 'kalp', hrv: 'saat', spo2: 'hiz', yag: 'olcu', tansiyon: 'tansiyon', su: 'su', beslenme: 'ogun' };

// Saf: son eşitleme, satıra sığan biçimde: bugün "09:40", dün "dün", daha eski "14 Ara"
export function esitlemeKisa(iso, simdi = new Date()) {
  if (!iso) return null;
  const d = new Date(iso), gun = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate(), 12).getTime();
  const fark = Math.round((gun(simdi) - gun(d)) / 86400000);
  if (fark <= 0) return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return fark === 1 ? 'dün' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}
// Saf: satırın sağındaki bilgi. izinli: false = izin yok, null = bilinmiyor. Yazılan türlerin saati tutulmuyor.
export function turDurumu(hc, yon, id, izinli = null, simdi = new Date()) {
  if (!hc?.bagli || hc[yon]?.[id] === false) return {};
  const t = yon === 'oku' ? hc.tani?.[id] : null;
  if (izinli === false || t?.izinYok) return { rozet: 'izin yok' };
  if (t?.hata) return { rozet: 'hata' };
  return t ? { saat: esitlemeKisa(hc.sonSenk, simdi) } : {};
}
function turSatiri(x, yon, s, izinli) {
  const acik = s.hc?.[yon]?.[x.id] !== false;
  const d = turDurumu(s.hc, yon, x.id, izinli);
  return `<label class="liste-ogesi hc-tur">${simgeKutusu(TUR_SIMGE[x.id], 32)}<span class="esnek"><b>${esc(x.ad)}</b></span>
    ${d.rozet ? `<span class="rozet uyari">${d.rozet}</span>` : d.saat ? `<span class="hc-saat"><span class="sr-only">son eşitleme </span>${esc(d.saat)}</span>` : ''}
    <span class="anahtar-dugme"><input type="checkbox" data-hc-tur="${yon}:${x.id}" ${acik ? 'checked' : ''}><span></span></span></label>`;
}
const soruBag = (konu, ad) => `<button type="button" class="soru" data-hc-bilgi="${konu}" aria-label="${ad}">?</button>`;
const nedenler = (l) => `<div class="liste">${l.map((x) => `<div class="liste-ogesi hc-neden">${simgeKutusu(TUR_SIMGE[x.id], 32)}<span class="esnek"><b>${esc(x.ad)}</b><span class="kucuk">${esc(x.neden)}</span></span></div>`).join('')}</div>`;
// (?) sayfaları: oncelik (hangi değer geçerli, telefon ve saat birlikteyken sıra, gecikme), oku ve yaz (tür tür gerekçe)
export function hcBilgi(konu, v) {
  if (konu === 'oku') return { baslik: 'Okunanlar ne işe yarar?', icerik: nedenler(HC_OKU.filter((x) => x.surum <= v)) };
  if (konu === 'yaz') return { baslik: 'Kiloa neyi yazar?', icerik: `${nedenler(HC_YAZ.filter((x) => x.surum <= v))}
    <p class="ikincil kucuk">Beslenme, günü bitince yazılır (bir önceki günün kalori ve proteini); böylece Google Health'te de görünür.</p>` };
  return { baslik: 'Hangi değer geçerli?', icerik: `
    <p>Aynı gün için elle girdiğin değer her zaman önceliklidir. Gelen kayıtlar kaynağıyla işaretlenir (<span class="rozet notr hc">HC</span>, ör. Huawei Health).</p>
    <p>Saatin kalorisi hedefine doğrudan eklenmez: harcaman tartı trendinden ölçülüyorsa hiç, formülle hesaplanıyorsa yarısı eklenir.</p>
    <div><p class="bolum-baslik">Telefon ve saat birlikte adım sayıyorsa</p>
      <p>Health Connect günlük toplamı kendisi ayıklar ama hangi uygulamanın önce geleceğini sen seçersin: Health Connect › Veri ve erişim › Adımlar › “Uygulama önceliği”. Saatini (ya da köprü uygulamasını) en üste al.</p>
      ${v >= 8 && hcBagli() ? '<button class="dugme kucuk-d ikincil-d" data-hc-ayar style="margin-top:var(--b-2)">Health Connect ayarlarını aç</button>' : ''}</div>
    <div><p class="bolum-baslik">Ne zaman eşitlenir?</p>
      <p>Uygulama her açılışta ve öne geldiğinde eşitlenir. Köprü uygulaması (ör. Health Sync) saatlik aktarıyorsa veri birkaç saat gecikebilir.</p></div>` };
}
async function hcBilgiAc(konu, v) {
  const { baslik, icerik } = hcBilgi(konu, v);
  const { sayfa } = sayfaAc({ baslik, icerik: `<div class="yigin">${icerik}</div>` });
  sayfa.addEventListener('click', async (e) => { if (e.target.closest('[data-hc-ayar]') && !(await hcAyarlariAc())) bildir('Health Connect ayarları açılamadı'); });
}

function taniSatiri(x, s) {
  const t = s.hc?.tani?.[x.id];
  if (!t) return `<div class="liste-ogesi"><span class="esnek"><b>${esc(x.ad)}</b><span class="kucuk">Henüz eşitlenmedi</span></span></div>`;
  if (t.izinYok) return `<div class="liste-ogesi"><span class="esnek"><b>${esc(x.ad)}</b><span class="kucuk">Okuma izni yok. Health Connect › Uygulama izinleri › Kiloa'dan açabilirsin.</span></span><span class="rozet uyari">izin yok</span></div>`;
  if (t.hata) return `<div class="liste-ogesi"><span class="esnek"><b>${esc(x.ad)}</b><span class="kucuk">${esc(t.hata)}</span></span><span class="rozet uyari">hata</span></div>`;
  return `<div class="liste-ogesi"><span class="esnek"><b>${esc(x.ad)}</b><span class="kucuk">${t.sayi ? `${esc(t.kaynaklar.join(', ') || 'Health Connect')}, son kayıt ${zamanYaz(t.son)}` : 'Son 7 günde kayıt yok'}</span></span>
    <span class="rozet ${t.sayi ? '' : 'notr'}">${sayi(t.sayi)}</span></div>`;
}

// ---------- 118/adim: Adım tanılama (veri js/adimTani.js'te; burada yalnız çizim)
const satirT = (ad, deger, not = '', rozet = '') => `<div class="liste-ogesi adim-tani-satir"><span class="esnek"><b>${esc(ad)}</b>${not ? `<span class="kucuk">${not}</span>` : ''}</span>${deger != null ? `<span class="adim-tani-deger">${deger}</span>` : ''}${rozet}</div>`;
const iyiRozet = (iyi, evet = 'var', hayir = 'yok') => `<span class="rozet ${iyi ? 'notr' : 'uyari'}">${iyi ? evet : hayir}</span>`;
const sy = (n) => (n == null ? '—' : sayi(Math.round(n)));
const gunAd = (t, i) => (i === 0 ? 'Bugün' : i === 1 ? 'Dün' : new Date(`${t}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }));

function taniBolumu(t, yorum) {
  if (!t) return '<p class="ikincil kucuk" data-adim-tani-bekle>Denetleniyor…</p>';
  const apk = t.platform === 'apk';
  const izinler = t.izin ? t.izin.map((x) => `${esc(x.ad)} ${x.var ? '✓' : '✗'}`).join(', ') : '';
  const adimIzin = t.izin?.find((x) => x.id === 'adim');
  const b = t.bugun;
  return `
    <div class="oneri ${yorum.iyi ? 'basari' : ''}">${ikon(yorum.iyi ? 'tamam' : 'bilgi')}<div><b>${yorum.iyi ? 'Sonuç' : 'Bakılacak yer'}</b><p>${esc(yorum.metin)}</p></div></div>
    <div class="liste">
      ${satirT('Uygulama', `${esc(t.uygulama)} · ${apk ? 'APK' : 'Web'}`)}
      ${satirT('Sağlık eklentisi', null, apk ? `Sürüm ${esc(t.eklentiSurum || '?')}` : 'Web sürümünde yok', iyiRozet(apk))}
      ${apk ? satirT('Health Connect', null, t.hc?.hazir ? 'Telefonda hazır' : /update/i.test(t.hc?.neden || '') ? 'Güncellenmeli (Play Store)' : 'Yok ya da kapalı', iyiRozet(t.hc?.hazir, 'hazır', 'sorun')) : ''}
      ${apk ? satirT('Bağlantı', null, t.bagli ? `Bağlı · Kiloa'da adım okuma ${t.adimAcik ? 'açık' : 'kapalı'}` : 'Bağlı değil', iyiRozet(t.bagli && t.adimAcik, 'bağlı', t.bagli ? 'kapalı' : 'yok')) : ''}
      ${adimIzin ? satirT('Okuma izinleri', null, izinler, iyiRozet(adimIzin.var, 'adım var', 'adım yok')) : ''}
      ${t.gecmisIzin ? satirT('30 günden eski veri izni', null, t.gecmisIzin === 'desteklenmiyor' ? 'Bu Health Connect sürümünde yok' : t.gecmisIzin === 'var' ? 'Verildi' : 'Verilmedi (adım için gerekmez)') : ''}
      ${apk ? satirT('Son eşitleme', zamanYaz(t.sonSenk)) : ''}
      ${b ? satirT('Bugün, gece yarısından beri', sy(b.toplanmis), `Health Connect'in saydığı (aynı adımı bir kez). Ham kayıtlar: ${sy(b.ham)} adım, ${sayi(b.kayit)} kayıt${b.kaynaklar.length ? ` · ${b.kaynaklar.map((k) => `${esc(k.ad)} ${sy(k.adim)}`).join(', ')}` : ''}`) : ''}
      ${t.gunler.map((g, i) => satirT(gunAd(g.t, i), sy(g.kiloa), `Kiloa'da${g.kaynak ? ` (${g.kaynak === 'hc' ? 'Health Connect' : 'elle'})` : ''}${apk ? ` · Health Connect ${sy(g.hcSimdi ?? g.hc)}` : ''}`)).join('')}
      ${apk ? satirT('Son hata', null, t.hatalar[0] ? esc(t.hatalar[0].hata) : t.sonHata ? `${esc(t.sonHata.hata)} (${zamanYaz(t.sonHata.zaman)})` : 'Yok', iyiRozet(!t.hatalar.length && !t.sonHata, 'yok', 'var')) : ''}
    </div>
    <p class="ikincil kucuk">Ekran görüntüsünü ya da kopyaladığın ayrıntıyı bize iletebilirsin. Hiçbir şey telefonundan kendiliğinden gönderilmez.</p>
    <div class="ikili-eylem"><button class="dugme hayalet" data-adim-tani-kopyala>Ayrıntıyı kopyala</button><button class="dugme ikincil-d" data-adim-tani-yenile>${ikon('yenile', 'k')} Yeniden denetle</button></div>`;
}

export async function hcAc({ adimTani = false } = {}) {
  const destek = hcDestek();
  const { sayfa, kapat } = sayfaAc({ baslik: 'Health Connect', sinif: 'tam-boy', icerik: '<div class="yigin" data-hc></div>' });
  const kok = sayfa.querySelector('[data-hc]');
  let taniAcik = false;
  // Adım tanılama: açılınca bir kez denetler; "Yeniden denetle" ile tekrar
  let adimTaniAcik = adimTani, taniSonuc = null, taniYorum = null, taniModul = null;
  const taniCalistir = async () => {
    taniSonuc = null;
    await ciz();
    taniModul ??= await import('./adimTani.js');
    taniSonuc = await taniModul.adimTaniTopla().catch((e) => ({ platform: destek ? 'apk' : 'web', uygulama: '?', gunler: [], hatalar: [{ adim: 'Tanılama', hata: 'Tanılama tamamlanamadı', ayrinti: String(e?.message || e) }] }));
    taniYorum = taniModul.adimTaniYorum(taniSonuc);
    await ciz();
  };
  const ciz = async () => {
    const s = store.get();
    const bagli = hcBagli();
    const { v } = destek ? await hcTurleri(s) : { v: 8 };
    const okuListe = HC_OKU.filter((x) => x.surum <= v), yazListe = HC_YAZ.filter((x) => x.surum <= v);
    const izin = { oku: new Set(s.hc?.izin || []), yaz: new Set(s.hc?.izinYaz || []) };
    const izinli = (x, yon) => (bagli && s.hc?.[yon === 'oku' ? 'izin' : 'izinYaz'] ? [].concat(x.tur).every((t) => izin[yon].has(t)) : null);
    kok.innerHTML = `
      <p>Akıllı saatin, akıllı tartın ya da Samsung Health / Google Fit'in Health Connect'e yazdığı veriler Kiloa'ya kendiliğinden gelir. Veriler yalnızca telefonunda kalır. ${soruBag('oncelik', 'Hangi değer geçerli, ne zaman eşitlenir?')}</p>
      ${!destek ? `<div class="oneri">${ikon('bilgi')}<div><b>APK sürümünde</b><p>Health Connect'e tarayıcıdan erişilemez. Android uygulamasını (APK) kurduğunda buradan tek dokunuşla bağlanırsın.</p></div></div>`
        : bagli ? `<div class="kart duz"><div class="satir arasi"><span class="ikincil">Durum</span><b class="iyi">Bağlı</b></div>
            <div class="satir arasi" style="margin-top:var(--b-2)"><span class="ikincil">Son eşitleme</span><b class="hc-son">${eskiEsitleme(s) ? '<button type="button" class="esit-uyari" data-hikaye="rehber-esitleme" aria-label="Eşitleme gecikti. Ne yapabilirim?">!</button>' : ''}${zamanYaz(s.hc?.sonSenk)}</b></div>
            ${v >= 8 ? `<div class="satir arasi" style="margin-top:var(--b-2)"><span class="ikincil">12 aylık geçmiş</span><b>${s.hc?.gecmisIzin ? (s.hc?.gecmisAlindi ? 'alındı' : 'sıradaki eşitlemede') : 'izin yok'}</b></div>` : ''}</div>
          <div class="ikili-eylem"><button class="dugme hayalet" data-kes>Bağlantıyı kes</button><button class="dugme" data-senk>${ikon('yenile', 'k')} Şimdi eşitle</button></div>`
        : `<button class="dugme tam" data-baglan>${ikon('kalp', 'k')} Health Connect'e bağlan</button>
           <p class="ikincil kucuk">Android 14 ve üstünde Health Connect telefonda hazırdır; daha eski sürümlerde Play Store'dan “Health Connect” uygulamasını kur. İzin ekranında aşağıdaki türler istenir; istemediğini kapatabilirsin.</p>`}
      ${bagli ? `<div><button class="satir arasi metin-dugme hc-tani-ac" data-tani aria-expanded="${taniAcik}"><b>Hangi veri geliyor?</b>${ikon(taniAcik ? 'eksi' : 'arti', 'k')}</button>
        ${taniAcik ? `<p class="ikincil kucuk">Son 7 günde her türden kaç kayıt geldi, hangi uygulamadan, en son ne zaman.</p><div class="liste">${okuListe.filter((x) => s.hc?.oku?.[x.id] !== false).map((x) => taniSatiri(x, s)).join('')}</div>` : ''}</div>` : ''}
      <div class="adim-tani"><button class="satir arasi metin-dugme hc-tani-ac" data-adim-tani aria-expanded="${adimTaniAcik}"><b>Adım tanılama</b>${ikon(adimTaniAcik ? 'eksi' : 'arti', 'k')}</button>
        ${adimTaniAcik ? `<div class="yigin adim-tani-ic">${taniBolumu(taniSonuc, taniYorum)}</div>` : ''}</div>
      <div><p class="bolum-baslik">Okunanlar ${soruBag('oku', 'Okunanlar ne işe yarar?')}</p><div class="liste">${okuListe.map((x) => turSatiri(x, 'oku', s, izinli(x, 'oku'))).join('')}</div></div>
      <div><p class="bolum-baslik">Health Connect'e yazılanlar ${soruBag('yaz', 'Kiloa neyi yazar?')}</p><div class="liste">${yazListe.map((x) => turSatiri(x, 'yaz', s, izinli(x, 'yaz'))).join('')}</div></div>
      ${huaweiKarti()}`;
  };
  await ciz();
  if (adimTaniAcik) taniCalistir();
  sayfa.addEventListener('change', async (e) => {
    const t = e.target.closest('[data-hc-tur]');
    if (!t) return;
    const [yon, id] = t.dataset.hcTur.split(':');
    hcTurAc(yon, id, t.checked);
    // Bağlıyken yeni bir tür açılırsa izin ekranı yeniden açılır (yalnızca eksik izin istenir)
    if (hcBagli() && t.checked) { const r = await hcBaglan(); if (!r.ok) bildir('İzin verilmedi; bu tür gelmeyecek'); await ciz(); }
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-baglan]') && !e.target.closest('[data-baglan]').dataset.dogrudan) {
      const { hikayeAcId } = await import('./hikaye.js');
      hikayeAcId('rehber-saat', { baslangic: 3, onKapat: () => setTimeout(ciz, 300) });
      return;
    }
    if (e.target.closest('[data-baglan]')) {
      const r = await hcBaglan();
      if (r.ok) bildir('Health Connect bağlandı');
      else if (r.neden === 'yok') bildir('Health Connect bu telefonda yok; Play Store\'dan kurabilirsin');
      else if (r.neden === 'guncelle') bildir('Health Connect güncellenmeli; Play Store\'dan güncelle');
      else bildir('İzin verilmedi; elle girişle devam ediyorsun');
      await ciz();
      return;
    }
    if (e.target.closest('[data-senk]')) {
      const b = e.target.closest('[data-senk]');
      b.disabled = true;
      const n = await hcSenkron();
      bildir(n ? `${n} kayıt güncellendi` : 'Yeni veri yok');
      await ciz();
      return;
    }
    if (e.target.closest('[data-tani]')) { taniAcik = !taniAcik; await ciz(); return; }
    if (e.target.closest('[data-adim-tani]')) { adimTaniAcik = !adimTaniAcik; if (adimTaniAcik) await taniCalistir(); else await ciz(); return; }
    if (e.target.closest('[data-adim-tani-yenile]')) { await taniCalistir(); return; }
    if (e.target.closest('[data-adim-tani-kopyala]') && taniSonuc) {
      try { await navigator.clipboard.writeText(taniModul.adimTaniMetni(taniSonuc)); bildir('Ayrıntı kopyalandı'); } catch { bildir('Kopyalanamadı'); }
      return;
    }
    const bilgi = e.target.closest('[data-hc-bilgi]');
    if (bilgi) { hcBilgiAc(bilgi.dataset.hcBilgi, destek ? (await hcTurleri()).v : 8); return; }
    if (e.target.closest('[data-kes]')) { hcKes(); kapat(); bildir('Bağlantı kesildi; eski kayıtların duruyor'); }
  });
}
