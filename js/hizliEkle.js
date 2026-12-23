// Hızlı ekle (Prompt R4): alt gezinmenin ortasındaki (+) düğmesi. Öğün, su, tartı, ölçü, egzersiz tek dokunuşla.
// Y5b: altta "Hızlı ekle" çipleri (300 / 500 / 800 kcal, "Dışarıda yemek") hızlı kalori alt sayfasını dolu açar.
// Y6 (ANA_PLAN §3.2): en üstte "Bugün dışarıda yiyeceğim" çipi (yalnız bugün için; altta kalırsa 390 px'te bile görünmüyordu). Seçince akşama günlük bütçenin
// %45–50'si ayrılır ve 3 kartlık rehber açılır; yeniden dokununca ayırma kalkar. Öğrenme haftasında ve kayıt modunda
// (hamilelik / emzirme) bütçe dili yok: çip yalnız rehberi açar. Bugün'de çip yok (K8: Bugün 120 kelime; gerekçe
// docs/KOORDINATOR_NOTLARI.md, Sıra 14).
import { store, anahtar, gun, gunOku, gunEkle } from './store.js';
import { ortak } from './ortak.js';
import { sayfaAc, bildir, sayi, ondalik, ikon } from './ui.js';
import { disaridaSecili, aksamAyrilan, kayitModu, ogrenmeHaftasi, plan, gunHedefi, gunToplam, suHedefi, sonOlcumler } from './calc.js';
import { simgeGlif, aracSimgesi } from './simgeler.js';
import { hizliCipleri, DISARIDA, hizliEkleAc as hizliKaloriAc, yemekEkleAc, barkodAc, ogunTahmin } from './yemekSec.js';

// 22 Aralık (kullanıcı: "kısa yol hakkını verelim"): her kısayol kendi renginde bir kutu ve kutunun kendisi canlı bilgi
// (UFUK dili): su kutusu bugünkü kadar dolu, kiloda son tartıların çizgisi, harekette son yedi günün adım tepesi.
// ton: kutunun rengi; aynı renkte iki kutu yan yana gelmez.
const SECENEK = [
  { id: 'ogun', ad: 'Yemek', alt: 'Ara ya da yaz', simge: 'ogun', ton: ['#FF9A76', '#F2553A'] },
  { id: 'su', ad: 'Su', alt: '1 bardak ekle', simge: 'su', ton: ['#7CC4FF', '#2F7FEA'] },
  { id: 'tarti', ad: 'Kilo', alt: 'Tartını yaz', simge: 'kilo', ton: ['#FFD36E', '#F2A20C'] },
  { id: 'egzersiz', ad: 'Hareket', alt: 'Yürüyüş, spor', simge: 'spor', ton: ['#6EEAA8', '#20A866'] },
  { id: 'olcu', ad: 'Ölçü', alt: 'Bel, karın, kalça', simge: 'olcu', ton: ['#5FE0D3', '#14A99A'] },
  // Beden işlerinin tek yeri (js/bedenimEkran.js): bedenin, markalar, ürüne bak, Mağazadayım, Bedenimi bul. Hamilelik ve emzirmede de açık
  // (asistanda kilo ve hedef dili yok; hamile-tarama denetler).
  { id: 'beden', ad: 'Bedenim', alt: 'Markalarda bedenin', simge: 'aski', ton: ['#CDB0FF', '#8A5CF0'] },
  // 23 Aralık: Türkiye turuna geçiş; sahnesi ve canlı bilgisi js/kesif.js'ten (tembel)
  { id: 'tur', ad: 'Türkiye turu', simge: 'konum', ton: ['#FFB0D8', '#C23C9A'] },
];
const OGUN_TABAGI = { kahvalti: 'klasik-hafif', ogle: 'ton-salata', aksam: 'firin-somon', ara: 'elmali-yogurt' };

// Kutuların canlı bilgisi: { yazi, resim, dol }. Bütçe dili öğrenme haftasında ve kayıt modunda yok (yenen yazılır).
export function kisayolBilgisi(tarih, s = store.get()) {
  const p = s.profil, g = gunOku(tarih), t = gunToplam(tarih), sade = yalnizRehber(tarih, s), bardak = p.bardak || 250;
  const kalan = gunHedefi(tarih, plan(p)) - t.k, suH = suHedefi(p, g), sonKg = s.tarti.filter((x) => x.t <= tarih).slice(-10), bugunKg = sonKg.at(-1)?.t === tarih;
  const kayit = kayitModu(p), kg = sonKg.at(-1)?.kg, bel = kayit ? null : sonOlcumler().son?.bel;
  const adimlar = Array.from({ length: 7 }, (_, i) => gunOku(gunEkle(tarih, i - 6))?.adim || 0), ust = Math.max(...adimlar);
  return {
    ogun: { yazi: sade ? (t.k ? `${sayi(t.k)} kcal yedin` : 'Ara ya da yaz') : kalan >= 0 ? `${sayi(kalan)} kcal kaldı` : `${sayi(t.k)} kcal yedin`,
      resim: `<img class="hz-tabak" src="img/tarif/k/${OGUN_TABAGI[ogunTahmin()] || OGUN_TABAGI.ogle}.webp" alt="" width="150" height="150">` },
    su: { yazi: `${ondalik(t.su / 1000)}${suH > 0 ? ` / ${ondalik(suH / 1000)}` : ''} L`, resim: `<span class="hz-hap" aria-hidden="true">+${sayi(bardak)} ml</span>`, dol: suH > 0 ? Math.min(1, t.su / suH) : 0 },
    tarti: { yazi: kg && (bugunKg || !kayit) ? `${bugunKg ? '' : 'Son '}${ondalik(kg)} kg` : 'Tartını yaz', resim: kayit ? '' : tartiCizgisi(sonKg.map((x) => x.kg)) },
    egzersiz: { yazi: t.yakilan ? `Toplam ${sayi(t.yakilan)} kcal` : 'Yürüyüş, spor',
      resim: ust ? adimTepesi(adimlar.map((a) => a / ust)) : '' },
    olcu: { yazi: bel ? `Bel ${ondalik(bel)} cm` : 'Bel, karın, kalça', resim: `<span class="hz-mezura" aria-hidden="true">${'<i></i>'.repeat(11)}</span>` },
    beden: { yazi: 'Markalarda bedenin', resim: '<span class="hz-harf" aria-hidden="true" data-hz-beden></span>' },
    tur: { yazi: 'Yürüdükçe 81 ili gez', resim: '<span class="hz-sahne" aria-hidden="true"></span>' },
  };
}
// Son yedi günün adımları: kutunun renginde yumuşak bir tepe, bugün ucundaki nokta
function adimTepesi(o) {
  const n = o.map((v, i) => [4 + i * 13, 37 - v * 29]);
  const yol = n.slice(1).reduce((d, [x, y], i) => { const [a, b] = n[i], m = (a + x) / 2; return `${d}C${m} ${b.toFixed(1)} ${m} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`; }, `M${n[0][0]} ${n[0][1].toFixed(1)}`);
  return `<svg class="hz-tepe" viewBox="0 0 88 42" aria-hidden="true"><path class="dolgu" d="${yol}V42H4Z"/><path d="${yol}"/><circle cx="${n[6][0]}" cy="${n[6][1].toFixed(1)}" r="4"/></svg>`;
}
function tartiCizgisi(kg) {
  if (kg.length < 3) return '';
  const a = Math.min(...kg), f = Math.max(...kg) - a || 1, n = kg.map((v, i) => [4 + (i * 64) / (kg.length - 1), 6 + (1 - (v - a) / f) * 28].map((x) => +x.toFixed(1)));
  return `<svg class="hz-cizgi" viewBox="0 0 74 40" aria-hidden="true"><polyline pathLength="1" points="${n.map((x) => x.join(',')).join(' ')}"/><circle cx="${n.at(-1)[0]}" cy="${n.at(-1)[1]}" r="4"/></svg>`;
}

export function hizliEkleAc() {
  const tarih = ortak.gun || anahtar(), bilgi = kisayolBilgisi(tarih);
  const kutu = (x, i) => { const d = bilgi[x.id]; return `<div class="hz-kutu hz-${x.id}" style="--i:${i};--k1:${x.ton[0]};--k2:${x.ton[1]}${d.dol != null ? `;--dol:${Math.round(d.dol * 100)}%` : ''}">
      <button class="hz-dugme" data-hizli="${x.id}">${d.resim}<span class="hz-simge">${simgeGlif(x.simge, 30)}</span><span class="hz-yazi"><b>${x.ad}</b><span>${d.yazi}</span></span></button>${x.id === 'ogun' ? `<button class="hz-barkod" data-barkod-ac aria-label="Barkod okut">${aracSimgesi('barkodTara', 20)}Barkod</button>` : ''}</div>`; };
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Ne eklemek istersin?',
    sinif: 'hizli-sayfa',
    icerik: `<div class="hz-izgara">${SECENEK.map(kutu).join('')}</div>
      <section class="hz-kcal" style="--i:7"><p class="hizli-baslik">Yalnız kalorisini yaz</p>
      <div class="cip-sira hizli-kcal" role="group" aria-label="Hızlı kalori">${hizliCipleri()}</div></section>
      ${tarih === anahtar() ? `<div class="cip-sira hizli-plan"><button class="cip" data-disarida aria-pressed="${disaridaSecili(tarih) && !yalnizRehber(tarih)}">${simgeGlif('ogun', 24)}<span>${DISARIDA_CIP}</span><i aria-hidden="true">${ikon('tamam', 'k')}</i></button></div>` : ''}`,
  });
  // Kişinin gerçek bedeni ortada, komşuları yanında; bilinmiyorsa hiçbiri seçili görünmez (tablolar tembel yüklenir)
  import('./bedenEkran.js').then((m) => { const el = sayfa.querySelector('[data-hz-beden]'); if (el) el.innerHTML = m.hizliBedenHtml(); }).catch(() => {});
  import('./kesif.js').then((m) => { const t = sayfa.querySelector('.hz-tur'); if (t) m.turKutusu(t); }).catch(() => {});
  let bekliyor = false; // su dolarken ikinci dokunuş sayılmaz
  sayfa.addEventListener('click', async (e) => {
    if (bekliyor) return;
    const hk = e.target.closest('[data-hazir-k], [data-hazir-ad]');
    if (hk) {
      kapat();
      hizliKaloriAc(hk.dataset.hazirK ? { tarih, k: +hk.dataset.hazirK } : { tarih, ad: DISARIDA });
      return;
    }
    if (e.target.closest('[data-disarida]')) { kapat(); disaridaSec(tarih); return; }
    if (e.target.closest('[data-barkod-ac]')) { kapat(); barkodAc({ tarih, ogun: ogunTahmin(), elleAra: () => yemekEkleAc({ tarih }) }); return; }
    const b = e.target.closest('[data-hizli]');
    if (!b) return;
    const ne = b.dataset.hizli;
    if (ne === 'su' && !matchMedia('(prefers-reduced-motion: reduce)').matches) { // kutudaki su bir bardak yükselir, sonra kapanır
      bekliyor = true;
      const h = suHedefi(store.get().profil, gunOku(tarih));
      b.parentElement.style.setProperty('--dol', `${h > 0 ? Math.round(Math.min(1, (gunToplam(tarih).su + (store.get().profil.bardak || 250)) / h) * 100) : 0}%`);
      setTimeout(kapat, 420);
    } else kapat();
    if (ne === 'ogun') yemekEkleAc({ tarih });
    else if (ne === 'su') { const m = await import('./sayfalar.js'); const bardak = store.get().profil.bardak || 250; m.suEkle(tarih, bardak); bildir(`${bardak} ml su eklendi`, { geriAl: () => m.suEkle(tarih, -bardak) }); }
    else if (ne === 'tarti') (await import('./sayfalar.js')).tartiAc(tarih);
    else if (ne === 'olcu') { const m = await import('./views/vucut.js'); m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER }); }
    else if (ne === 'egzersiz') (await import('./sayfalar.js')).hareketAc(tarih);
    else if (ne === 'beden') (await import('./bedenEkran.js')).bedenimAc();
    else if (ne === 'tur') (await import('./turkiyeEkran.js')).turkiyeAc();
  });
}

// ---------- Y6: dışarıda ya da misafirlikte yemek
export const DISARIDA_CIP = 'Bugün dışarıda yiyeceğim';
const REHBER = 'disarida-aksam';
// Öğrenme haftası (A4) ve kayıt modu: ayırma yok, çip yalnız rehberi açar
export const yalnizRehber = (tarih, s = store.get()) => kayitModu(s.profil) || ogrenmeHaftasi(tarih, s);
export async function disaridaSec(tarih = anahtar()) {
  const rehber = () => import('./hikaye.js').then((m) => m.hikayeAcId(REHBER));
  if (yalnizRehber(tarih)) return rehber();
  if (disaridaSecili(tarih)) {
    store.guncelle(() => { delete gun(tarih).disarida; });
    bildir('Akşam ayırması kaldırıldı');
    return;
  }
  store.guncelle(() => { gun(tarih).disarida = true; });
  bildir(`Akşama ${sayi(aksamAyrilan(tarih))} kcal ayrıldı`, { geriAl: () => store.guncelle(() => { delete gun(tarih).disarida; }) });
  return rehber();
}
