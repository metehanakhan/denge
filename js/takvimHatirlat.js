// Sunucusuz hatırlatma (web sürümü, iPhone): uygulama kapalıyken web'den bildirim ancak sunucuyla gelir. Kiloa sunucu
// kullanmaz; hatırlatmalar telefonun Takvim'ine tekrarlayan uyarı olarak eklenir. Saatler Hatırlatmalar ayarıyla aynıdır.
import { store, anahtar, gunEkle, tarihten } from './store.js';
import { modDurumu } from './mod.js';
import { HATIRLATMALAR, ayarlar } from './bildirim.js';
import { sayfaAc, bildir, saatGirdi, saatOku, saatGecersiz } from './ui.js';
import { stilYukle, kurulu, ekleAc } from './iphone.js';
import { simgeKutusu } from './simgeler.js';
import { izinDurumu, izinIste, tarayiciYolu } from './izin.js';
import { sayiAyarla, sayiVar, webPlanla } from './webBildirim.js';
import { SUNUCU } from './webPush.js';

const METIN = {
  tarti: ['Tartı zamanı', 'Tuvaletten sonra, kahvaltıdan önce tartıl.'],
  ogle: ['Öğle yemeğini yazdın mı?', 'Yemekten hemen sonra yazmak en kolayı.'],
  aksam: ['Günü tamamla', 'Akşam yemeğini yaz ve günü tamamla.'],
  haftalik: ['Haftalık değerlendirme', 'Geçen haftana bir bak.'],
};
export const TAKVIM_TURLERI = Object.keys(METIN);
const kacir = (m) => m.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
const katla = (l) => { let c = '', s = '', n = 0; for (const h of l) { const b = new TextEncoder().encode(h).length; if (n + b > 73) { c += s + '\r\n '; s = ''; n = 1; } s += h; n += b; } return c + s; }; // RFC 5545: satır en çok 75 bayt

// secim: { tarti: '08:00', ... } → .ics metni. Saat dilimi yazılmaz: telefon nerede olursa olsun yerel saatte çalar.
export function icsUret(secim, { bugun = anahtar(), haftalikTarti = false, damga = new Date() } = {}) {
  const z = damga.toISOString().replace(/[-:]|\.\d+/g, '');
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kiloa//Hatirlatma//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Kiloa'];
  for (const [id, saat] of Object.entries(secim)) {
    if (!METIN[id] || !/^\d{2}:\d{2}$/.test(saat || '')) continue;
    const haftalik = id === 'haftalik' || (id === 'tarti' && haftalikTarti);
    let ilk = gunEkle(bugun, 1);
    while (haftalik && tarihten(ilk).getDay() !== 1) ilk = gunEkle(ilk, 1);
    l.push('BEGIN:VEVENT', `UID:kiloa-${id}@kiloa`, `DTSTAMP:${z}`, `DTSTART:${ilk.replace(/-/g, '')}T${saat.replace(':', '')}00`, 'DURATION:PT5M', `RRULE:FREQ=${haftalik ? 'WEEKLY;BYDAY=MO' : 'DAILY'}`,
      `SUMMARY:${kacir(METIN[id][0])}`, `DESCRIPTION:${kacir(METIN[id][1])}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${kacir(METIN[id][0])}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
  }
  return l.concat('END:VCALENDAR').map(katla).join('\r\n') + '\r\n';
}
// iPhone'da Takvim'in "Tümünü Ekle" ekranı yalnız gerçek adresten gelen .ics ile açılıyor; paylaş menüsünde Takvim çıkmıyor
// (iOS 26.5 simülatöründe denendi, docs/IPHONE.md). Dosyayı servis çalışanı üretir (sw.js), ağa istek gitmez.
export async function takvimeVer(ics) {
  if (navigator.serviceWorker && !navigator.serviceWorker.controller) await Promise.race([navigator.serviceWorker.ready.catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
  if (navigator.serviceWorker?.controller) { location.href = `./kiloa-hatirlatma.ics?v=${encodeURIComponent(ics)}`; return true; }
  const dosya = new File([ics], 'kiloa-hatirlatmalar.ics', { type: 'text/calendar' });
  if (!navigator.canShare?.({ files: [dosya] })) return false;
  return navigator.share({ files: [dosya] }).then(() => true, () => false);
}

export async function takvimHatirlatAc() {
  await stilYukle();
  const ay = ayarlar(), l = HATIRLATMALAR.filter((h) => METIN[h.id]);
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Hatırlatmalar', sinif: 'ip-sayfa',
    icerik: `<p class="ip-neden">Seçtiklerin iPhone’un Takvim’inden uyarı olarak gelir.</p>
      <div class="ip-saatler">${l.map((h) => `<div><b>${h.ad}</b>${saatGirdi({ deger: ay[h.id].saat, attr: `data-saat="${h.id}"`, etiket: `${h.ad} saati`, sinif: 'saat-girdi' })}<label class="anahtar-dugme"><input type="checkbox" role="switch" data-h="${h.id}" ${ay[h.id].acik ? 'checked' : ''} aria-label="${h.ad}"><span></span></label></div>`).join('')}</div>
      <button class="dugme tam" data-ip-takvim>Takvime ekle</button>
      <p class="ip-dip">Açılan ekranda <b>Tümünü Ekle</b>’ye dokun. Kapatmak için Takvim’den silersin.</p>
      <div data-ip-sayi></div>`,
  });
  // Simgede sayı: ana ekrandaki uygulamada, bildirim izniyle (iOS 16.4+). İzin yalnız bu anahtara dokununca istenir.
  const yer = sayfa.querySelector('[data-ip-sayi]');
  let izin = await izinDurumu('bildirim');
  const sayiCiz = () => {
    const acik = izin === 'acik' && !!store.get().simgeSayi;
    yer.innerHTML = kurulu() && !sayiVar() ? '' : `<label class="ip-sayi"><span class="ip-rozetli" aria-hidden="true">${simgeKutusu('takvimOnay', 44)}<i>3</i></span><span><b>${SUNUCU && !kurulu() ? 'Bildirim ve simgede sayı' : 'Simgede sayı'}</b><small>${kurulu() ? 'Bugün kalan işin, uygulamayı açmadan' : 'Kiloa ana ekranındayken çalışır'}</small></span>${
      kurulu() ? `<span class="anahtar-dugme"><input type="checkbox" role="switch" data-ip-sayi-ac ${acik ? 'checked' : ''} aria-label="Simgede sayı"><span></span></span>` : '<button type="button" class="dugme kucuk-d ikincil-d" data-ip-ekle>Ekle</button>'}</label>`;
  };
  sayiCiz();
  yer.addEventListener('change', async (e) => {
    if (!e.target.matches('[data-ip-sayi-ac]')) return;
    const acik = e.target.checked;
    if (acik && izin === 'ayar') { bildir(tarayiciYolu('bildirim')); sayiCiz(); return; }
    if (acik && izin !== 'acik') izin = await izinIste('bildirim') ? 'acik' : await izinDurumu('bildirim');
    sayiAyarla(acik && izin === 'acik');
    sayiCiz();
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-ip-ekle]')) { e.preventDefault(); kapat(); setTimeout(() => ekleAc(), 260); return; }
    if (!e.target.closest('[data-ip-takvim]')) return;
    const g = saatGecersiz(sayfa); if (g) { g.focus(); return; }
    const secim = {}, yeni = {};
    for (const h of l) { const acik = sayfa.querySelector(`[data-h="${h.id}"]`).checked, saat = saatOku(sayfa.querySelector(`[data-saat="${h.id}"]`), ay[h.id].saat); yeni[h.id] = { ...ay[h.id], acik, saat, ...(saat !== ay[h.id].saat ? { elle: true } : {}) }; if (acik) secim[h.id] = saat; }
    if (!Object.keys(secim).length) { bildir('En az bir hatırlatma aç'); return; }
    const verildi = await takvimeVer(icsUret(secim, { haftalikTarti: modDurumu(store.get().profil, anahtar()).mod === 'bakim' }));
    if (verildi) { store.guncelle((s) => { s.hatirlatma = { ...s.hatirlatma, ...yeni }; }); webPlanla(); }
    else bildir('Takvim açılamadı, biraz sonra yeniden dene');
  });
}
