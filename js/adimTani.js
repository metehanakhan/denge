// Adım tanılama (118/adim): Daha › Health Connect › "Adım tanılama". Adım gelmediğinde kullanıcı ekran görüntüsünü ya da
// "Ayrıntıyı kopyala" metnini iletebilsin diye eşitlemenin her halkası tek yerde: eklenti, Health Connect durumu,
// izinler (tür tür), son eşitleme, bugünün gece yarısından beri toplamı (Health Connect'in ayıkladığı "toplanmış" ve
// ham kayıtların kaynak kaynak toplamı), son 3 gün (Health Connect ↔ Kiloa), son hata. Hiçbir şey dışarı gönderilmez:
// sorgular telefondaki Health Connect'e gider, kopyalama kullanıcının elinde. Tembel yüklenir (hcEkran açınca).
import { store, anahtar } from './store.js';
import { eklenti, SURUM } from './surum.js';
import { HC_OKU, gunBasi, adimOku, sureli, hcHataKaydi } from './saglikbag.js';
import { adimKaynaklari } from './hcVeri.js';

const tr = (n) => (n == null ? '—' : Math.round(n).toLocaleString('tr-TR'));

/** Tanılama verisini toplar. h: Health eklentisi (web'de null), s: store durumu. Saf değil (eklentiyle konuşur), yazmaz. */
export async function adimTaniTopla(h = eklenti('Health'), s = store.get(), simdi = new Date()) {
  const bugunT = anahtar(simdi);
  const t = {
    zaman: simdi.toISOString(), uygulama: SURUM, platform: h ? 'apk' : 'web', eklentiSurum: null, hc: null,
    bagli: !!s.hc?.bagli, adimAcik: s.hc?.oku?.adim !== false, izin: null, gecmisIzin: null, sonSenk: s.hc?.sonSenk || null,
    saatBekleniyor: s.saatKur?.yol !== 'telefon' && !!s.profil?.saat && s.profil.saat !== 'yok', bugun: null, gunler: [], hatalar: [], sonHata: s.hc?.sonHata || null,
  };
  for (let i = 0; i < 3; i++) {
    const k = anahtar(gunBasi(simdi, i)), g = s.gunler?.[k];
    t.gunler.push({ t: k, kiloa: g?.adim || 0, kaynak: g?.adim ? ({ hc: 'hc', tel: 'telefon' }[g.adimKaynak] || 'elle') : null, hc: g?.adimHc ?? null, ...(g?.adimKaynakAd ? { ad: g.adimKaynakAd } : {}) });
  }
  if (!h) return t;
  const hata = (adim, e) => t.hatalar.push({ adim, ...hcHataKaydi(e) });
  try { t.eklentiSurum = String((await sureli(h.getPluginVersion(), 5000, 'sürüm'))?.version || '?'); } catch (e) { hata('Eklenti sürümü', e); }
  try {
    const a = await sureli(h.isAvailable(), 5000, 'durum');
    t.hc = { hazir: !!a?.available, neden: a?.reason || null };
  } catch (e) { t.hc = { hazir: false, neden: null }; hata('Health Connect durumu', e); }
  if (!t.hc.hazir) return t;
  const v = parseInt(t.eklentiSurum || '7', 10) || 7;
  const turler = HC_OKU.filter((x) => x.surum <= v);
  try {
    const d = await sureli(h.checkAuthorization({ read: turler.flatMap((x) => [].concat(x.tur)), ...(v >= 8 ? { requestHistoryAccess: true } : {}) }), 10000, 'izin');
    const izinli = new Set(d?.readAuthorized || []);
    t.izin = turler.map((x) => ({ id: x.id, ad: x.ad, var: [].concat(x.tur).every((k) => izinli.has(k)) }));
    if (v >= 8) t.gecmisIzin = d?.historyAccessAvailable === false ? 'desteklenmiyor' : d?.historyAccessAuthorized ? 'var' : 'yok';
  } catch (e) { hata('İzinler', e); }
  if (t.izin && !t.izin.find((x) => x.id === 'adim')?.var) return t;
  t.bugun = { toplanmis: null, ham: null, kayit: 0, kaynaklar: [] };
  // Health Connect'in toplaması (aynı adımı yazan iki uygulamayı bir kez sayar): Kiloa'nın kullandığı sayı
  if (v >= 8) {
    try {
      const r = await adimOku(h, v, simdi, { gunSayisi: 3, saatGun: 3 });
      const m = Object.fromEntries(r.adim.map((x) => [x.t, Math.round(x.deger)]));
      for (const g of t.gunler) g.hcSimdi = m[g.t] || 0;
      t.bugun.toplanmis = m[bugunT] || 0;
    } catch (e) { hata('Toplanmış adım', e); }
  }
  // Ham kayıtlar: hangi uygulama Health Connect'e bugün ne yazmış (çift sayım ya da hiç yazmayan kaynak burada görünür)
  try {
    const { samples } = await sureli(h.readSamples({ dataType: 'steps', startDate: gunBasi(simdi).toISOString(), endDate: simdi.toISOString(), limit: 5000 }), undefined, 'ham adım');
    t.bugun.kaynaklar = adimKaynaklari(samples)[bugunT]?.kaynaklar || [];
    t.bugun.ham = t.bugun.kaynaklar.reduce((a, x) => a + x.adim, 0);
    t.bugun.kayit = (samples || []).length;
    t.bugun.enCok = Math.max(t.bugun.toplanmis || 0, t.bugun.kaynaklar[0]?.adim || 0); // Kiloa'nın kullandığı sayı (js/hcVeri.js adimBirlestir)
    if (v < 8) { t.bugun.toplanmis = t.bugun.kaynaklar[0]?.adim ?? 0; t.gunler[0].hcSimdi = t.bugun.toplanmis; } // 7.x: çok olan kaynak
  } catch (e) { hata('Ham adım kayıtları', e); }
  return t;
}

/** Saf: tanılamanın tek cümlelik sade yorumu { iyi: bool, metin }. İlk bozuk halka söylenir. */
export function adimTaniYorum(t) {
  const u = (metin) => ({ iyi: false, metin });
  if (t.platform === 'web') return u('Web sürümünde Health Connect\'e erişilemez. Adımı "Elle gir" ile yaz ya da Android uygulamasını kur; orada kendiliğinden gelir.');
  if (!t.hc?.hazir) return u(/update/i.test(t.hc?.neden || '') ? 'Health Connect güncellenmeli. Play Store\'da "Health Connect"i güncelle, sonra Kiloa\'yı yeniden aç.' : 'Bu telefonda Health Connect yok ya da kapalı. Play Store\'dan "Health Connect"i kur.');
  if (!t.bagli) return u('Health Connect bağlı değil. Bu sayfada "Saatini bağla"ya dokun.');
  const adimIzin = t.izin?.find((x) => x.id === 'adim');
  if (adimIzin && !adimIzin.var) return u('Kiloa\'nın adım okuma izni yok. Health Connect › Uygulama izinleri › Kiloa › Adımlar\'ı aç.');
  if (!t.adimAcik) return u('Adım okuma Kiloa\'da kapalı. Bu sayfada Okunanlar › Adım\'ı aç.');
  if (t.hatalar.length) return u(t.hatalar[0].hata);
  const b = t.bugun;
  if (b && b.ham === 0 && b.kayit === 0) return u('Health Connect\'e bugün hiç adım yazılmamış. Adımı sayan uygulama (Huawei Health ise Health Sync, Samsung Health, Google Fit) Health Connect\'e yazmıyor; onun ayarında Health Connect\'e yazmayı aç.');
  const bugun = t.gunler[0];
  if (bugun.kaynak === 'elle' && b?.toplanmis > 0 && b.toplanmis !== bugun.kiloa) return u(`Bugün elle girdiğin ${tr(bugun.kiloa)} adım gösteriliyor; Health Connect ${tr(b.toplanmis)} diyor. Bugün kartında "Onu kullan"a dokunabilirsin.`);
  const enCok = b ? b.enCok ?? b.toplanmis : 0;
  if (enCok > bugun.kiloa) return u(`Health Connect'te daha yeni sayı var (${tr(enCok)}). "Şimdi eşitle"ye dokun.`);
  if (b?.kaynaklar.length && b.kaynaklar.every((x) => x.yer === 'tel') && t.saatBekleniyor) return u('Gelen adım saatinden değil, telefonunun kendi sayacından. Saatin Health Connect\'e henüz yazmıyor; "Başka saat bağla"dan adımları yeniden izle.');
  if (b?.kaynaklar.length > 1 && b.ham > (b.toplanmis || 0) * 1.3) return { iyi: true, metin: `İki uygulama aynı adımı yazıyor (ham toplam ${tr(b.ham)}). İkisi toplanmaz; Kiloa ${tr(bugun.kiloa)} gösteriyor.` };
  return { iyi: true, metin: 'Her şey yolunda: Health Connect ile Kiloa aynı sayıyı gösteriyor.' };
}

/** Saf: "Ayrıntıyı kopyala" metni (düz yazı; ad, e-posta, kilo yok; yalnız adım sayıları ve uygulama adları). */
export function adimTaniMetni(t) {
  const st = [`Kiloa adım tanılama, ${t.zaman}`, `Uygulama: ${t.uygulama} (${t.platform})`];
  st.push(`Sağlık eklentisi: ${t.platform === 'web' ? 'yok (web)' : t.eklentiSurum || '?'}`);
  if (t.hc) st.push(`Health Connect: ${t.hc.hazir ? 'hazır' : `hazır değil (${t.hc.neden || '?'})`}`);
  st.push(`Bağlı: ${t.bagli ? 'evet' : 'hayır'}, Kiloa'da adım okuma: ${t.adimAcik ? 'açık' : 'kapalı'}`);
  if (t.izin) st.push(`İzinler: ${t.izin.map((x) => `${x.ad} ${x.var ? 'var' : 'YOK'}`).join(', ')}`);
  if (t.gecmisIzin) st.push(`Geçmiş izni: ${t.gecmisIzin}`);
  st.push(`Son eşitleme: ${t.sonSenk || '—'}`);
  if (t.bugun) {
    st.push(`Bugün toplanmış: ${tr(t.bugun.toplanmis)}, ham: ${tr(t.bugun.ham)} (${t.bugun.kayit} kayıt)`);
    for (const k of t.bugun.kaynaklar) st.push(`  ${k.ad}: ${tr(k.adim)}`);
  }
  for (const g of t.gunler) st.push(`${g.t}: Kiloa ${tr(g.kiloa)}${g.kaynak ? ` (${g.kaynak})` : ''}, Health Connect ${tr(g.hcSimdi ?? g.hc)}`);
  for (const e of t.hatalar) st.push(`Hata (${e.adim}): ${e.hata} [${e.ayrinti}]`);
  if (t.sonHata) st.push(`Son eşitleme hatası (${t.sonHata.zaman}): ${t.sonHata.hata} [${t.sonHata.ayrinti || ''}]`);
  st.push(`Yorum: ${adimTaniYorum(t).metin}`);
  return st.join('\n');
}
