// Ayarlar > İzinler (24 Aralık 2026): Kiloa'nın kullandığı her izin, ne işe yaradığı ve durumu tek yerde. Kapalı olan buradan
// açılır; sistem artık sormuyorsa telefonun ayarı açılır, dönünce ekran kendini tazeler. Akış: js/izin.js
import { store } from './store.js';
import { sayfaAc, ikon, esc, bildir } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { eklenti, yerel, iphoneWeb } from './surum.js';
import { IZINLER, izinDurumu, izinIste, stil, tarayiciYolu } from './izin.js';
import { hcDestek, hcBagli } from './saglikbag.js';
import { telSayiyor } from './telefonOner.js';
import { telDestek } from './telefonAdim.js';
import { yonlendir } from './yonlendir.js';

const kaliciMi = async () => { try { return (await navigator.storage?.persisted?.()) ?? null; } catch { return null; } };

/** Satırlar: { id, ad, simge, neden, durum: 'acik' | 'sor' | 'ayar' | 'ekle' | 'bilinmez', grup: 'izin' | 'gec' } */
export async function izinSatirlari() {
  const l = [], sdk = yerel() ? (await eklenti('AyarAc')?.bilgi?.().catch(() => null))?.sdk || 0 : 0;
  const ekle = (id, durum, x = IZINLER[id], grup = 'izin') => l.push({ id, durum, grup, ad: x.ad, simge: x.simge, neden: x.neden });
  for (const id of ['bildirim', 'kamera', 'mikrofon']) {
    const d = await izinDurumu(id);
    if (d !== 'yok') ekle(id, d);
    else if (id === 'bildirim' && iphoneWeb()) ekle(id, 'ekle', { ...IZINLER.bildirim, neden: 'Kiloa ana ekranındayken açılır.' });
  }
  if (hcDestek()) ekle('saglik', hcBagli() ? 'acik' : 'sor', { ad: 'Saat ve sağlık verisi', simge: 'saat', neden: 'Saatindeki adım, uyku ve nabzı getirir.' });
  if (telDestek()) ekle('adim', telSayiyor() && store.get().telAdim?.hata !== 'izin' ? 'acik' : 'sor', { ad: 'Adım sayımı', simge: 'adim', neden: 'Saatin yoksa adımını telefonun sayar.' });
  if (sdk && sdk <= 29) { const d = await izinDurumu('dosya'); if (d !== 'yok') ekle('dosya', d); }
  const k = await kaliciMi();
  if (k != null) ekle('kalici', k ? 'acik' : 'sor', { ad: 'Kalıcı depolama', simge: 'depo', neden: 'Yer azalınca kayıtların silinmez.' });
  if (yerel()) {
    const kesin = (await eklenti('LocalNotifications')?.checkExactNotificationSetting?.().catch(() => null))?.exact_alarm;
    if (kesin) ekle('alarm', kesin === 'granted' ? 'acik' : 'ayar', { ad: 'Tam saatinde', simge: 'hatirlatma', neden: 'Kapalıyken birkaç dakika kayabilir.' }, 'gec');
    if (eklenti('AyarAc')) ekle('pil', 'bilinmez', { ad: 'Pil kısıtlaması', simge: 'hiz', neden: 'Kiloa’yı “Kısıtlama yok” yap.' }, 'gec');
  }
  return l;
}

const satir = (x) => `<div class="iz-satir" data-iz-satir="${x.id}" data-durum="${x.durum}">${simgeKutusu(x.simge, 44)}<span class="iz-yazi"><b>${esc(x.ad)}</b><span>${esc(x.neden)}</span></span>${
  x.durum === 'acik' ? `<span class="iz-acik">${ikon('tamam', 'k')}Açık</span>` : `<button type="button" class="dugme kucuk-d ikincil-d" data-iz="${x.id}">${{ sor: 'Aç', ayar: 'Ayara git', ekle: 'Ekle', bilinmez: 'Ayara git' }[x.durum]}</button>`}</div>`;

export async function izinlerAc() {
  await stil();
  let l = await izinSatirlari();
  const { sayfa, kapat } = sayfaAc({ baslik: 'İzinler', sinif: 'tam-boy as as-izin', icerik: '<div class="yigin" data-iz-kok></div>', onKapat: () => { document.removeEventListener('visibilitychange', donus); removeEventListener('kiloa:izin', tazele); } });
  const kok = sayfa.querySelector('[data-iz-kok]');
  const ciz = () => {
    const ana = l.filter((x) => x.grup === 'izin'), gec = l.filter((x) => x.grup === 'gec'), acik = ana.filter((x) => x.durum === 'acik').length;
    kok.innerHTML = `<div class="iz-bas"><div class="iz-dizi" aria-hidden="true">${ana.map((x) => `<span class="${x.durum === 'acik' ? 'acik' : ''}">${simgeKutusu(x.simge, 52)}</span>`).join('')}</div>
        <p class="iz-sayi"><b>${acik}</b> / ${ana.length} açık</p><p class="iz-not">Hepsi isteğe bağlı. Vermediğin izin bir daha sorulmaz.</p></div>
      <div class="iz-liste">${ana.map(satir).join('')}</div>
      ${gec.length ? `<h3 class="iz-baslik">Hatırlatmalar geç geliyorsa</h3><div class="iz-liste">${gec.map(satir).join('')}</div>` : ''}`;
  };
  async function tazele() { l = await izinSatirlari(); if (kok.isConnected) ciz(); }
  function donus() { if (document.visibilityState === 'visible') setTimeout(tazele, 300); }
  document.addEventListener('visibilitychange', donus);
  addEventListener('kiloa:izin', tazele);
  ciz();
  const baska = (yol) => { kapat(); setTimeout(yol, 260); };
  kok.addEventListener('click', (e) => {
    const id = e.target.closest('[data-iz]')?.dataset.iz;
    if (!id) return;
    const x = l.find((y) => y.id === id);
    if (id === 'saglik') return baska(() => import('./saatEkran.js').then((m) => m.saatBaglaAc()));
    if (id === 'adim') return baska(() => import('./telefonOner.js').then((m) => m.telBaslatAc()));
    if (x.durum === 'ekle') return baska(() => import('./iphone.js').then((m) => m.ekleAc()));
    if (id === 'kalici') return navigator.storage.persist().then((v) => { if (!v) bildir('Tarayıcı izin vermedi. Ana ekrana ekleyince açılır.'); tazele(); }, () => {});
    if (id === 'alarm' || id === 'pil') return yonlendir(id);
    if (x.durum === 'ayar') return yerel() ? yonlendir(IZINLER[id].ayar) : bildir(tarayiciYolu(id));
    // Sistem sorarsa penceresi açılır (dokunuşun içinde); sormadan reddederse bir sonraki dokunuş ayara gider
    izinIste(id).then((v) => { if (v && id === 'bildirim') import('./bildirim.js').then((m) => m.bildirimAcildi()); });
  });
  return { sayfa, kapat };
}
