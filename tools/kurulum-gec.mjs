// Kurulumu (Y4, 1.15.0: 10 numaralı ekran + hesaplama + Planın hazır) tarayıcıda baştan sona geçer: duman testi,
// ekran çekimi ve örnek senaryo kullanır. Neden, saat, deneyim ve bildirim izni artık ilk günlerde Bugün'de sorulur.
// Döndürür: { ekranlar: [{ ekran, soru, sayac }], cetvel: { kilo, boy } }  (soru = ekrandaki soru başlığı sayısı; sayac = "n / 10";
// cetvel = kaydırmayla, klavye kullanmadan girilen değerin ekranda okunan hâli)
export async function kurulumuGec({ js, bekle }, d = {}) {
  const deger = { ad: 'Deniz', cins: 'e', yas: 35, boy: 181, kilo: 114, hedef: 88, akt: '1.375', hiz: '0.75', ...d };
  for (let i = 0; i < 40 && !(await js('return !!document.querySelector(".kurulum")')); i++) await bekle(100);
  const ekran = () => js(`return [...(document.querySelector('.kurulum')?.classList || [])].find((c) => c.startsWith('k-') && !c.startsWith('k-gir'))?.slice(2) || null`);
  const tikla = async (s) => { await js(`document.querySelector(${JSON.stringify(s)})?.click()`); await bekle(380); };
  // Denetim 8 / D2: seçimli ekranlarda (cinsiyet, gün, hız, sağlıkta "Hiçbiri") seçim artık ilerletmez; Devam düğmesine basılır.
  // Eski kodda (seçim kendiliğinden ilerletir) ekran değişmiş olur ve Devam'a basılmaz.
  const secVeDevam = async (s, e) => { await tikla(s); if ((await ekran()) === e) await tikla('[data-ileri]'); };
  const girdi = async (s, v) => { await js(`const e = document.querySelector(${JSON.stringify(s)}); e.value = ${JSON.stringify(String(v))}; e.dispatchEvent(new Event('input', { bubbles: true }));`); await bekle(80); };
  // Klavyesiz giriş: cetvel penceresini kaydırır (kaydırma olayı), ekranda okunan değeri döndürür
  const kaydir = async (v) => js(`const c = document.querySelector('[data-cetvel]'); const p = c.querySelector('.ct-pencere'); const { kayma, ARALIK } = await import('/js/cetvel.js');
    const n = kayma({ min: +c.dataset.min, adim: +c.dataset.adim }, ${v}, ARALIK[c.dataset.yon]); if (c.dataset.yon === 'yatay') p.scrollLeft = n; else p.scrollTop = n;
    p.dispatchEvent(new Event('scroll')); await new Promise((r) => setTimeout(r, 250)); return c.querySelector('[data-ct-deger]').textContent`);
  const sonuc = { ekranlar: [], cetvel: {} };
  for (let adim = 0; adim < 30; adim++) {
    const e = await ekran();
    if (!e) break; // kurulum bitti, Bugün açıldı
    sonuc.ekranlar.push({ ekran: e, soru: await js('return document.querySelectorAll(".kurulum .k-soru").length'), sayac: await js('return document.querySelector(".kurulum .k-sayac")?.textContent.trim() || ""') });
    if (deger.once?.[e]) await deger.once[e](); // ekran işlenmeden önce (ör. görüntü al)
    if (e === 'hosgeldin') await tikla('.kurulum [data-ileri], .kurulum [data-uy="hesapsiz"]'); // üyelik açıkken "Hesapsız başla"
    else if (e === 'ad') { await girdi('#k-ad', deger.ad); await tikla('[data-ileri]'); }
    else if (e === 'cinsiyet') await secVeDevam(`[data-cins="${deger.cins}"]`, e);
    else if (e === 'yas') { await girdi('#k-yas', deger.yas); await tikla('[data-ileri]'); }
    else if (e === 'boy') { sonuc.cetvel.boy = await kaydir(deger.boy); await tikla('[data-ileri]'); }
    else if (e === 'kilo') { sonuc.cetvel.kilo = await kaydir(deger.kilo); await tikla('[data-ileri]'); }
    // Diyetisyen denetimi P0-1: kilo BKİ 18,5 sınırındaysa hedef ekranında cetvel yok (hedef = kilonu korumak)
    else if (e === 'hedef') { if (await js('return !!document.querySelector("#k-hedef")')) await girdi('#k-hedef', deger.hedef); await tikla('[data-ileri]'); }
    else if (e === 'gun') await secVeDevam(`[data-akt="${deger.akt}"]`, e);
    else if (e === 'saglik') { if (deger.saglik?.length) { for (const x of deger.saglik) await tikla(`[data-saglik="${x}"]`); await tikla('[data-ileri]'); } else await secVeDevam('[data-saglik-yok]', e); }
    else if (e === 'hiz') await secVeDevam(`[data-hiz="${deger.hiz}"]`, e);
    else if (e === 'hesap') await bekle(200);
    else if (e === 'plan') { if (deger.planda) await deger.planda(); await tikla('[data-ileri]'); }
    else break;
    if (deger.dur === e) break;
    // Ekran değişene kadar bekle (geçiş, 300 ms kendiliğinden ilerleme, hesaplama anı)
    for (let k = 0; k < 40 && (await ekran()) === e; k++) await bekle(100);
  }
  await bekle(400);
  return sonuc;
}
