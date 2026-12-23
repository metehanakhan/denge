// Sıra 6 (Koç paketi 2): "Planım", 30 günlük rutin ekranı ve gün sayfası (docs/besin/KOC_PAKETI.md §2.4).
// Hesap yok: her gün calc.js planGunu()'dan gelir. Bu modül ilk yüklemede değil; Araçlar > Planım ve Bugün'deki
// "30 gün" bağlantısıyla açılır. Metinler gunSatirlari()'nda (saf işlev; birim testleri buradan okur).
import { store, anahtar, gunEkle, OGUNLER } from './store.js';
import { gunToplam, planGunu, planGunleri, planBaslangici, PLAN, kayitModu, planRiski } from './calc.js';
import { sayfaAc, ikon, esc, sayi, ondalik, tarihYaz, gunAdi, bildir, AYLAR_K } from './ui.js';
import { simgeGlif, SIMGELER } from './simgeler.js';
import { kocKarti } from './kocKarti.js';

// Hareket simgeleri (ui.js çizgi ikonları): kuvvet = dambıl, yürüyüş = yürüyen kişi, dinlenme = nefes
export const hareketSimgesi = (tur, cls = 'k') => ikon(tur === 'kuvvet' ? 'kuvvet' : tur === 'yuruyus' ? 'yuruyus' : 'nefes', cls);
const renk = (ad) => `--r1:${SIMGELER[ad].r1};--r2:${SIMGELER[ad].r2}`;
export const HAREKET_AD = { kuvvet: 'Kuvvet', yuruyus: 'Yürüyüş', dinlenme: 'Dinlenme' };

export const haftaBasligi = (h) => (PLAN.hafta[h - 1] ? `${h}. hafta: ${PLAN.hafta[h - 1]}` : 'Son iki gün');
const dkYaz = (h) => (h.aralik && h.aralik[0] !== h.aralik[1] ? `${h.aralik[0]}–${h.aralik[1]} dk` : `${h.dk} dk`);
export const DUR_UYARISI = "Göğüs ağrısı, nefes darlığı ya da baş dönmesi olursa dur. Geçmezse 112'yi ara.";
export const DOKTOR_KARTI = { baslik: 'Önce doktoruna danış', metin: 'Yürüyüşe başlamak için doktor onayı gerekmez; daha yoğun spora başlamadan önce doktoruna danış.' };

// Tek seferlik doktor kartı (§2.3): riskli kullanıcıda, kapatılana kadar planın başında
export const doktorKartiGerekli = (s = store.get()) => planRiski(s.profil) && !s.profil?.planDoktorGoruldu;

// Gün sayfasının satırları: { id, simge, baslik, alt, eylem? }. Hareket satırına riskte dur uyarısı eklenir (uyari).
export function gunSatirlari(pg) {
  const l = [];
  const h = pg.hareket;
  let hb, ha;
  if (h.tur === 'dinlenme') { hb = 'Dinlenme günü'; ha = 'Bugün dinlen: kısa yürüyüş ve esneme yeter.'; }
  else if (h.doktor) { hb = h.tur === 'kuvvet' ? 'Doktorunla belirlediğin kuvvet hareketleri' : 'Doktorunla belirlediğin yürüyüş'; ha = 'Süresini ve türünü doktorunla belirle.'; }
  else if (h.tur === 'kuvvet') { hb = `Ev antrenmanı, ~${h.dk} dk`; ha = `Kuvvet, ${h.antrenmanHaftasi}. hafta: sandalye, duvar ve basamakla.`; }
  else { hb = `${dkYaz(h)} ${h.uzun ? 'uzun yürüyüş' : 'yürüyüş'}`; ha = h.tempo === 'orta' ? 'Orta tempo: konuşabilir ama şarkı söyleyemezsin.' : 'Rahat tempo: rahatça konuşabileceğin kadar.'; }
  l.push({ id: 'hareket', simge: h.tur === 'kuvvet' ? 'spor' : 'ayakta', baslik: hb, alt: ha, uyari: h.dur ? DUR_UYARISI : null, tamam: pg.durum?.hareket });
  l.push({ id: 'su', simge: 'su', baslik: `${ondalik(pg.su.ml / 1000)} L su`, alt: pg.su.ekMl ? `Hareket için +${sayi(pg.su.ekMl)} ml dahil.` : 'Gün boyuna yay; hepsini birden içme.', tamam: pg.durum?.su });
  const a = pg.adim;
  l.push(a.hedef
    ? { id: 'adim', simge: 'adim', baslik: `${sayi(a.hedef)} adım`, alt: h.tur === 'dinlenme' ? 'Dinlenme günü de adım günü.' : a.hedef >= a.ust ? `En çok ${sayi(a.ust)} adım: bu tempoyu koru.` : `Her hafta ${sayi(a.artis || 500)} adım artar.`, tamam: pg.durum?.adim }
    : { id: 'adim', simge: 'adim', baslik: 'Adımını ölç', alt: a.ortalama ? `Şu anki ortalaman ${sayi(a.ortalama)} adım.` : 'Bu hafta ne kadar yürüdüğünü görelim.', tamam: pg.durum?.adim });
  const o = pg.olcum;
  if (o.tarti) l.push({ id: 'tarti', simge: 'kilo', baslik: pg.kayit ? 'Haftalık tartı' : 'Sabah aç karnına tartıl', alt: 'Tuvaletten sonra, kahvaltıdan önce.', tamam: pg.durum ? pg.durum.olcum : undefined });
  if (o.olcu) l.push({ id: 'olcu', simge: 'olcu', baslik: 'Ölçü günü', alt: 'Boyun, bel, karın, kalça.' });
  if (o.foto) l.push({ id: 'foto', simge: 'takvimOnay', baslik: 'Fotoğraf günü', alt: 'Önden, yandan ve arkadan.' });
  const u = pg.uyku;
  l.push({ id: 'uyku', simge: 'oruc', baslik: `${u.alt}–${u.ust} saat uyku`, alt: u.varsayilan ? `${saatEkli(u.kalkis)} kalkıyorsan ${saatEkli(u.yatis)} yat.` : `Ortalama kalkışın ${u.kalkis}: ${saatEkli(u.yatis)} yat.` });
  return l;
}

// "23:00'te", "07:00'de", "22:45'te", "06:30'da": bulunma eki saatin okunan son sayısına göre (dakika 00 ise saat)
const EK_BIRLER = ['da', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'];
const EK_ONLAR = { 1: 'da', 2: 'de', 3: 'da', 4: 'ta', 5: 'de' };
export function saatEkli(s) {
  const [h, m] = s.split(':').map(Number);
  const n = m ? m : h;
  return `${s}'${n % 10 || !n ? EK_BIRLER[n % 10] : EK_ONLAR[n / 10]}`;
}

// Öğünler bölümü (haftalık menüden). Tarif adları için tarifler.js gerekir; yalnız gün sayfası açılınca yüklenir.
// Öğünler başlığı ve menü yoksa düğme yazısı: hedef dili yalnız 2. haftadan ve kayıt modu dışında (A4, Sıra 0)
export const ogunYazilari = (pg) => ({
  ust: pg.ogunler.hedef ? `günün hedefi ≈${sayi(pg.ogunler.hedef)} kcal` : 'menüden öneri',
  bos: pg.ogunler.hedef ? 'Günün hedefine uyan 7 günlük menü' : '7 günlük menü, alışveriş listesiyle',
});
async function ogunBolumu(pg) {
  const og = pg.ogunler;
  const yz = ogunYazilari(pg);
  const menu = (b, alt) => `<button class="pl-kutu-d genis pg-menu rk" style="${renk('haftalik')}" data-pg="menu">${simgeGlif('haftalik', 36)}<b>${b}</b><span>${alt}</span></button>`;
  if (!og.slotlar) return `<h3 class="pl-baslik">Öğünler</h3><div class="pl-kutular">${menu('Haftalık menünü oluştur', yz.bos)}</div>`;
  const [T, G] = await Promise.all([import('./tarifler.js'), import('./yemekGorsel.js')]);
  const satir = (o) => {
    const slot = og.slotlar[o.id] || [];
    if (!slot.length) return '';
    const ad = slot.map((x) => `${esc((T.tarifBul(x.t)?.ad || x.t).replace(/ \(.*\)$/, ''))}${x.m !== 1 ? ` ×${ondalik(x.m)}` : ''}`).join(' + ');
    const g = slot.map((x) => G.tarifGorseli(x.t)?.kucuk).filter(Boolean).slice(0, 2);
    return `<div class="pg-ogun">${g.length ? `<span class="pg-foto n${g.length}" aria-hidden="true">${g.map((y) => `<img src="${y}" alt="" width="96" height="96" loading="lazy" decoding="async" onerror="this.remove()">`).join('')}</span>` : ''}<small>${o.ad}</small><b>${ad}</b><p><b>${sayi(T.slotKcal(slot))}</b> kcal</p></div>`;
  };
  return `<h3 class="pl-baslik">Öğünler <small>${yz.ust}</small></h3><div class="pl-kutular">${OGUNLER.map(satir).join('')}${menu('Haftalık menü', 'Değiştir ya da alışveriş listesi')}</div>`;
}

// ---------- Sıra 6b: plan bitti, "30 gün tamam" ----------
// Plan bittikten sonra gün sayfası çağrısı (ör. demo 46. gün) sessiz kalmaz, bu alt sayfayı açar: kısa kutlama, 30 günde
// ne yaptığı (kayıtlı gün, hareket günü, tartı; "tam gün" değil: dört göstergenin hepsi zor, 0 göstermek moral bozar) ve
// sonra ne olacağı. Kayıt modunda da aynı dil (kilo ve hedef sözü yok).
export const planBittiMi = (s = store.get(), bugun = anahtar()) => bugun > gunEkle(planBaslangici(s), PLAN.gun - 1);
export function planOzetSayilari(s = store.get(), { bugun = anahtar() } = {}) {
  const l = planGunleri(s, { bugun }).filter((g) => g && g.durum);
  const bas = planBaslangici(s), son = gunEkle(bas, PLAN.gun - 1);
  const kayitli = (t) => { const g = s.gunler?.[t]; return !!(g && (g.tamam || Object.values(g.ogun || {}).some((x) => x?.length))); };
  return {
    kayitli: l.filter((g) => kayitli(g.tarih)).length,
    hareket: l.filter((g) => g.hareket.tur !== 'dinlenme' && g.durum.hareket).length,
    tarti: new Set((s.tarti || []).filter((x) => x.t >= bas && x.t <= son).map((x) => x.t)).size,
  };
}
export const PLAN_TAMAM = {
  baslik: '30 gün tamam',
  metin: 'Bir ayı geride bıraktın. Asıl kazanç bu ritim.',
  sonra: 'Bugün’deki görev her gün tek adım söyler.',
};
export function planTamamAc() {
  const o = planOzetSayilari();
  const r = (n, ad) => `<p><b>${sayi(n)}</b>${ad}</p>`;
  let gunler = [];
  try { gunler = planGunleri(store.get()).filter(Boolean); } catch { /* yalnız süs */ }
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Planım',
    sinif: 'plan-tamam-sayfa as as-plan',
    icerik: `<div class="pt-otuz" aria-hidden="true">${Array.from({ length: PLAN.gun }, (_, i) => `<i style="--o:${(gunler[i]?.durum?.oran || 0).toFixed(2)};--i:${i}"></i>`).join('')}</div>
      <div class="pt-soz"><h3>${PLAN_TAMAM.baslik}</h3><p>${PLAN_TAMAM.metin}</p></div>
      <div class="pl-yg-sayi" data-plan-tamam-sayi>${r(o.kayitli, 'kayıtlı gün')}${r(o.hareket, 'hareket günü')}${r(o.tarti, 'tartı')}</div>
      <div class="pl-sapma rk" style="${renk('ampul')}">${simgeGlif('ampul', 32)}<h3>Sırada ne var?</h3><p>${PLAN_TAMAM.sonra}</p></div>
      <div class="pl-dugmeler"><button class="dugme tam" data-kapat>Devam</button><button class="pl-hap pt-gor" data-plan-tamam-30>30 günü gör</button></div>`,
  });
  sayfa.addEventListener('click', (e) => { if (e.target.closest('[data-plan-tamam-30]')) { kapat(); planAc(); } });
  return { sayfa, kapat };
}

export async function gunSayfasiAc(tarih = anahtar()) {
  const pg = planGunu(tarih);
  if (!pg) return tarih > gunEkle(planBaslangici(), PLAN.gun - 1) ? planTamamAc() : null;
  const bugunMu = pg.bugun;
  const satirlar = gunSatirlari(pg);
  const eylemli = new Set(bugunMu ? ['hareket', 'su', 'adim', 'tarti', 'olcu', 'foto'] : []);
  const KUTU_RENK = { su: 'su', adim: 'adim', tarti: 'kilo', olcu: 'olcu', foto: 'kamera', uyku: 'gorunum' };
  const KUTU_SIMGE = { ...KUTU_RENK, uyku: 'oruc' };
  // Su ve adım kutusu o günün kaydı kadar dolar
  const doluluk = { su: pg.gelecek ? 0 : gunToplam(tarih).su / pg.su.ml, adim: pg.adim.hedef && !pg.gelecek ? (store.get().gunler?.[tarih]?.adim || 0) / pg.adim.hedef : 0 };
  const satirHtml = (x) => {
    const o = Math.round(Math.max(0, Math.min(1, doluluk[x.id] || 0)) * 100);
    const ic = `${o ? `<i class="pg-dolu" style="--o:${o}%" aria-hidden="true"></i>` : ''}${simgeGlif(KUTU_SIMGE[x.id] || 'takvimOnay', 32)}${x.tamam ? `<span class="pg-tamam" aria-label="tamam">${ikon('tamam', 'k')}</span>` : ''}<b>${esc(x.baslik)}</b><span>${esc(x.alt)}</span>`;
    const s = `class="pl-kutu-d pg-kutu rk" style="${renk(KUTU_RENK[x.id] || 'takvimOnay')}"`;
    return eylemli.has(x.id) ? `<button ${s} data-pg="${x.id}">${ic}</button>` : `<div ${s}>${ic}</div>`;
  };
  const hareket = satirlar[0];
  const diger = satirlar.slice(1);
  const hs = pg.hareket.tur === 'kuvvet' ? 'spor' : pg.hareket.tur === 'yuruyus' ? 'ayakta' : 'gorunum';
  const [hBas, hDk] = hareket.baslik.split(/, (?=~)/);
  const hIc = `<span class="pl-an-simge" aria-hidden="true">${pg.hareket.tur === 'dinlenme' ? simgeGlif('oruc', 150) : simgeGlif(hs, 150)}</span><small>${HAREKET_AD[pg.hareket.tur]}</small>
    <b>${esc(hBas)}</b>${hDk ? `<p class="pl-an-dk"><b>${esc(hDk.replace(/ dk$/, ''))}</b> dk</p>` : ''}<p class="pl-an-not">${esc(hareket.alt)}</p>${hareket.tamam ? `<span class="pg-tamam" aria-label="tamam">${ikon('tamam', 'k')}</span>` : ''}`;
  const { sayfa, kapat } = sayfaAc({
    baslik: `${pg.gun}. gün, ${tarihYaz(tarih, true)} ${gunAdi(tarih)}`,
    sinif: 'tam-boy plan-gun-sayfa as as-plan',
    icerik: `<p class="pg-hafta">${haftaBasligi(pg.hafta)}</p>
      <section>${eylemli.has('hareket') ? `<button class="pl-antrenman pg-hareket rk" style="${renk(hs)}" data-pg="hareket">${hIc}</button>` : `<div class="pl-antrenman pg-hareket rk" style="${renk(hs)}">${hIc}</div>`}
        ${hareket.uyari ? `<p class="pg-dur" role="note">${ikon('bilgi', 'k')}<span>${esc(hareket.uyari)}</span></p>` : ''}</section>
      <section><h3 class="pl-baslik">Gün boyu</h3><div class="pl-kutular">${diger.map(satirHtml).join('')}</div></section>
      <section data-pg-ogun><h3 class="pl-baslik">Öğünler</h3></section>
      <section data-pg-ders></section>`,
  });
  sayfa.querySelector('[data-pg-ogun]').innerHTML = await ogunBolumu(pg);
  // Günün dersi (Koç paketi 3, Sıra 7): dersler.js tembel yüklenir; kayıt modunda nötr metin
  const { gununDersi, dersKutusu } = await import('./dersler.js');
  const dk = dersKutusu(gununDersi(pg.gun, { kayit: kayitModu() }));
  if (dk) sayfa.querySelector('[data-pg-ders]').innerHTML = `<h3 class="pl-baslik">Günün dersi</h3>${dk}`;
  sayfa.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pg]');
    if (!b) return;
    const x = b.dataset.pg;
    if (x === 'menu') { (await import('./haftalikEkran.js')).haftalikMenuAc(); return; }
    if (!bugunMu) return;
    const S = await import('./sayfalar.js');
    if (x === 'hareket') {
      if (pg.hareket.tur === 'kuvvet' && !pg.hareket.doktor) (await import('./antrenmanEkran.js')).antrenmanAc(tarih);
      else S.hareketAc(tarih);
    } else if (x === 'su') {
      const bardak = store.get().profil.bardak || 250;
      S.suEkle(tarih, bardak); bildir(`${bardak} ml su eklendi`, { geriAl: () => S.suEkle(tarih, -bardak) });
    } else if (x === 'adim') S.adimAc(tarih);
    else if (x === 'tarti') S.tartiAc(tarih, store.get().tarti.find((t) => t.t === tarih)?.kg ?? null);
    else if (x === 'olcu') { const m = await import('./views/vucut.js'); m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER }); }
    else if (x === 'foto') (await import('./fotoEkran.js')).kameraAc({ sirali: true });
  });
  return { sayfa, kapat };
}

// Lejandın ikinci satırı: çip tonlarının anahtarı (Sıra 6b). "yapıldı" üç tonlu: ne kadar çoğu yapıldıysa o kadar koyu
export const DURUM_ANAHTARI = [[['ton-1', 'ton-2', 'ton-3'], 'yapıldı'], [['ton-0'], 'yapılmadı'], [['bugun'], 'bugün']];
// Takvim çipi: içinde hareket simgesi; bugün halkalı; geçmiş günler doluluk oranına göre tonlu (0–3), gelecek soluk
export const tonu = (pg) => (!pg.durum || pg.gelecek ? null : pg.durum.oran >= 1 ? 3 : pg.durum.oran >= 0.5 ? 2 : pg.durum.oran > 0 ? 1 : 0);
// Çipin altındaki gün: planın ilk günü ve ayın 1'i ay adıyla ("23 Eki", "1 Kas"), diğerleri yalnız sayı (Sıra 6b)
export function cipGunu(tarih, ilk = false) {
  const g = Number(tarih.slice(8));
  return ilk || g === 1 ? `${g} ${AYLAR_K[Number(tarih.slice(5, 7)) - 1]}` : String(g);
}
function cip(pg) {
  const t = tonu(pg);
  const durum = pg.gelecek ? '' : `, ${t === 3 ? 'hepsi tamam' : `%${Math.round((pg.durum?.oran || 0) * 100)} tamam`}`;
  const etiket = `${pg.gun}. gün, ${tarihYaz(pg.tarih, true)}, ${HAREKET_AD[pg.hareket.tur]}${pg.hareket.uzun ? ' (uzun)' : ''}${durum}`;
  return `<button class="p30-cip${pg.bugun ? ' bugun' : ''}${pg.gelecek ? ' gelecek' : ` ton-${t}`}" style="--o:${pg.gelecek ? 0 : Math.round((pg.durum?.oran || 0) * 100)}%" data-p30="${pg.tarih}" aria-label="${esc(etiket)}"${pg.bugun ? ' aria-current="date"' : ''}>
    ${hareketSimgesi(pg.hareket.tur)}<small${pg.gun === 1 || pg.tarih.endsWith('-01') ? ' class="p30-ay"' : ''}>${cipGunu(pg.tarih, pg.gun === 1)}</small></button>`;
}

export function planAc() {
  const s = store.get();
  const gunler = planGunleri(s);
  const bugun = anahtar();
  const bitti = planBittiMi(s, bugun);
  const kayit = kayitModu(s.profil);
  const ustKart = () => {
    const st = store.get();
    if (doktorKartiGerekli(st)) return kocKarti({ seviye: 'saglik', simge: 'kalpAcil', ust: 'Güvenlik', baslik: DOKTOR_KARTI.baslik, metin: DOKTOR_KARTI.metin, kapatilabilir: 'data-p30-doktor', kompakt: true });
    if (kayit) return kocKarti({ seviye: 'bilgi', simge: 'bebek', ust: 'Hareket', baslik: 'Doktorunla belirle', metin: 'Yürüyüş ve kuvvet hareketlerinin süresini ve türünü doktorunla belirle.', kompakt: true });
    return '';
  };
  const simdi = gunler.find((g) => g?.bugun);
  const haftalar = [0, 1, 2, 3, 4].map((i) => gunler.slice(i * 7, i * 7 + 7));
  const { sayfa, kapat } = sayfaAc({
    baslik: '30 gün',
    sinif: 'tam-boy plan-sayfa as as-plan',
    icerik: `${simdi ? `<div class="p30-soz"><p><b>${simdi.gun}</b>. gün</p><span>${haftaBasligi(simdi.hafta)}</span></div>` : ''}
      <div data-p30-ust>${ustKart()}</div>
      ${bitti ? `<button class="pl-kutu-d genis p30-bitti rk" style="${renk('spor')}" data-p30-tamam>${simgeGlif('takvimOnay', 36)}<b>${PLAN_TAMAM.baslik}</b><span>Ne yaptın, sırada ne var</span></button>` : ''}
      ${haftalar.map((l, i) => `<section class="p30-hafta${simdi?.hafta === i + 1 ? ' bu' : ''}"><h3>${haftaBasligi(i + 1)}</h3><div class="p30-gunler">${l.map(cip).join('')}</div></section>`).join('')}
      <div class="p30-lejant" aria-hidden="true">${['kuvvet', 'yuruyus', 'dinlenme'].map((t) => `<span>${hareketSimgesi(t)}${HAREKET_AD[t]}</span>`).join('')}${DURUM_ANAHTARI.map(([l, ad]) => `<span><i class="p30-ornek ${l.at(-1)}"></i>${ad}</span>`).join('')}</div>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-p30-doktor]')) {
      store.guncelle((d) => { d.profil.planDoktorGoruldu = true; });
      sayfa.querySelector('[data-p30-ust]').innerHTML = ustKart();
      return;
    }
    if (e.target.closest('[data-p30-tamam]')) { planTamamAc(); return; }
    const c = e.target.closest('[data-p30]');
    if (c) gunSayfasiAc(c.dataset.p30);
  });
  return { sayfa, kapat };
}

// Araçlar satırının alt yazısı
export function planOzeti(s = store.get(), bugun = anahtar()) {
  const pg = planGunu(bugun, s);
  if (pg) return `${pg.gun}. gün, ${haftaBasligi(pg.hafta)}`;
  return bugun > planBaslangici(s) ? 'Tamamlandı' : '30 günlük rutin';
}
