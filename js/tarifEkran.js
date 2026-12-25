// Tarif oluşturma sihirbazı: 1) malzemeler 2) yağ ve salça (zorunlu soru) 3) porsiyon ve pişmiş ağırlık 4) sonuç.
import { store, anahtar } from './store.js';
import { kocKarti } from './kocKarti.js';
import { besinDeger } from './calc.js';
import { elOlculeri } from './ayristir.js';
import { ayristir } from './ayristir.js';
import { YAGLAR, SALCALAR, ykGram, cigPismisGrubu, tarifHesapla, tarifKaydet, tarifSil, TUZ_CK } from './tarif.js';
import { sayfaAc, ikon, esc, sayi, ondalik, okuSayi, bildir, titret, onayla, renkStili, veriKutu } from './ui.js';
import { sofraBos } from './sayfalar.js';
import { harfKutusu, simgeGlif } from './simgeler.js';
import { MALZEME_FOTOLARI, kalemGorseli } from './yemekGorsel.js';
import { ara, besinBul, porsiyonAc, ogunTahmin } from './yemekSec.js';

// Tarifte malzemeler çiğ tartılır: gündelik ad pişmiş yemeğe eşleşirse çiğ satıra çevir.
const TARIFTE_CIG = {
  'kuru-fasulye': 'kuru-fasulye-cig', 'kuru-fasulye-haslanmis': 'kuru-fasulye-cig', 'nohut-yemegi': 'nohut-cig', 'nohut-haslanmis': 'nohut-cig',
  'mercimek-corbasi': 'kirmizi-mercimek-cig', 'yesil-mercimek-yemegi': 'yesil-mercimek-cig', 'barbunya': 'barbunya-cig',
  'pirinc-pilavi': 'pirinc-cig', 'pirinc-haslanmis': 'pirinc-cig', 'bulgur-pilavi': 'bulgur-cig', 'makarna-sade': 'makarna-cig',
  'dana-kiyma': 'dana-kiyma-cig', 'tavuk-gogsu-izgara': 'tavuk-gogsu-cig', 'tavuk-gogsu-haslama': 'tavuk-gogsu-cig', 'dana-kusbasi': 'dana-kusbasi-cig',
};
const YAG_IDLERI = new Set([...YAGLAR, ...SALCALAR].map((x) => x.id).concat(['ayicek-yagi', 'margarin']));

const birimler = (b) => [...(b.por || []).map(([ad, g]) => ({ ad, g })), ...elOlculeri(b).map((x) => ({ ad: x.etiket, g: x.g })), { ad: 'gram', g: 1 }];
function malzeme(b, g = null) {
  const cig = !!cigPismisGrubu(b.id) || /cig/.test(b.id);
  if (g || cig) return { fid: b.id, por: 'gram', mik: Math.round(g || 100), g: Math.round(g || 100) };
  const p = b.por?.[0] || ['100 g', 100];
  return { fid: b.id, por: p[0], mik: 1, g: p[1] };
}

const fidFoto = (fid) => { const f = MALZEME_FOTOLARI.has(fid) ? fid : MALZEME_FOTOLARI.has(fid.replace(/-cig$/, '')) ? fid.replace(/-cig$/, '') : null; return f ? `img/malzeme/${f}.webp` : kalemGorseli({ id: fid }); };
// Tencere: eklenen malzemelerin fotoğrafları içine girer, yemek eklendikçe yükselir
function tencereCizimi(malzemeler) {
  const l = malzemeler.map((m) => fidFoto(m.fid)).filter(Boolean).slice(-5), dolu = Math.min(1, malzemeler.length / 6);
  return `<div class="tr-tencere" aria-hidden="true"><div class="tr-ustu">${l.map((y) => `<img src="${y}" alt="" width="72" height="72">`).join('')}</div>
    <svg viewBox="0 0 220 120"><defs><clipPath id="tr-k"><path d="M34 26h152v58a30 30 0 0 1-30 30H64a30 30 0 0 1-30-30z"/></clipPath></defs><path class="kulp" d="M34 46H20a10 10 0 0 0 0 20h14M186 46h14a10 10 0 0 1 0 20h-14"/><g clip-path="url(#tr-k)"><rect class="ic" x="30" y="20" width="160" height="100"/><path class="dolu" d="M20 ${(100 - dolu * 62).toFixed(0)}c26-9 40 7 66 0s40-7 66 0 34 5 50 0v80H20z"/></g><path class="kenar" d="M26 26h168"/></svg></div>`;
}
// Yağ, salça ve tuz kutusu: kaşık sayısı büyük, kutu kaşık arttıkça dolar
const kasikKutusu = ({ ad, alt, renk, v, attr, azalt = 'Azalt', artir = 'Artır' }) => `<div class="veri-kutu rk tr-kasik" style="${renk}">${v ? `<i class="pg-dolu" style="--o:${Math.min(100, Math.round(v * 16.7))}%" aria-hidden="true"></i>` : ''}<span class="vk-ad">${ad}</span><b>${ondalik(v)}</b><span class="vk-alt">${alt}</span>
  <div class="tr-dugme"><button class="ikon-dugme" ${attr(-0.5)} aria-label="${ad}: ${azalt}">${ikon('eksi')}</button><button class="ikon-dugme" ${attr(0.5)} aria-label="${ad}: ${artir}">${ikon('arti')}</button></div></div>`;
export function tarifAc(duzenle = null, { tarih = null, ogun = null } = {}) {
  const t = duzenle ? JSON.parse(JSON.stringify(duzenle)) : { ad: '', malzemeler: [], yag: {}, porsiyon: 4, pismisG: null };
  for (const x of [...YAGLAR, ...SALCALAR]) t.yag[x.id] ??= 0;
  let adim = 0;
  let yagOnay = !!duzenle;
  const { sayfa, kapat } = sayfaAc({ baslik: duzenle ? 'Tarifi düzenle' : 'Tarif oluştur', sinif: 'tam-boy as as-tarif tr-sayfa', icerik: '<div class="yigin" data-govde></div>' });
  const govde = sayfa.querySelector('[data-govde]');
  const adimlar = ['Malzemeler', 'Yağ ve salça', 'Porsiyon', 'Sonuç'];

  function ciz() {
    const ust = `<div class="ilerleme-cubuk">${adimlar.map((a, i) => `<span class="${i <= adim ? 'dolu' : ''}" title="${a}"></span>`).join('')}</div><h3 class="tr-adim">${adimlar[adim]} <small>${adim + 1}/4</small></h3>`;
    let ic = '';
    if (adim === 0) {
      ic = `${tencereCizimi(t.malzemeler)}
        <div class="alan"><label>Tarifin adı</label><input class="girdi" data-ad value="${esc(t.ad)}" maxlength="50" placeholder="Ör. Annemin kuru fasulyesi"></div>
        <div class="alan"><label>Malzemeleri yaz (çiğ hâlleriyle)</label>
          <div class="satir"><input class="girdi esnek" data-hizli placeholder="500 g kuru fasulye, 1 soğan, 250 g kıyma"><button class="dugme" data-hizli-ekle>Ekle</button></div>
          <span class="ikincil kucuk">Yağ ve salça sonraki adımda.</span></div>
        ${t.malzemeler.length ? `<div class="tr-malzemeler">${t.malzemeler.map((m, i) => malzemeSatiri(m, i)).join('')}</div>` : ''}
        <button class="dugme ikincil-d tam" data-ara-ekle>${ikon('ara', 'k')} Malzeme ara</button>`;
    } else if (adim === 1) {
      const kcal = Object.entries(t.yag).reduce((a, [id, yk]) => a + ((besinBul(id)?.k || 0) * yk * ykGram(id)) / 100, 0);
      ic = `
        <div class="oneri">${ikon('bilgi')}<div><b>Kaç yemek kaşığı yağ ve ne kadar tuz koydun?</b><p>1 yemek kaşığı yağ ≈ 120 kcal</p></div></div>
        <div class="pl-kutular">${[...YAGLAR, ...SALCALAR].map((x) => kasikKutusu({ ad: x.ad, alt: 'yemek kaşığı', renk: renkStili(SALCALAR.includes(x) ? 'rapor' : 'oruc'), v: t.yag[x.id], attr: (d) => `data-yag="${x.id}:${d}"` })).join('')}
          ${kasikKutusu({ ad: 'Tuz', alt: `çay kaşığı (≈ ${TUZ_CK} g)`, renk: renkStili('hakkinda'), v: t.tuz || 0, attr: (d) => `data-tuz="${d}"` })}</div>
        <p class="ikincil kucuk">1 çay kaşığı tuz ≈ 1.160 mg sodyum, günlük sınırın yarısından fazla.</p>
        ${t.malzemeler.some((m) => YAG_IDLERI.has(m.fid)) ? kocKarti({ seviye: 'dikkat', simge: 'tencere', ust: 'Tarif', baslik: 'Malzemelerde de yağ ya da salça var', kompakt: true, metin: 'Aynısını burada da girersen iki kez sayılır.' }) : ''}
        <p class="tr-toplam"><b>${sayi(kcal)} kcal</b> yağ ve salçadan</p>`;
    } else if (adim === 2) {
      ic = `
        <section class="tr-porsiyon rk" style="${renkStili('tencere')}"><h3>Kaç porsiyon çıktı?</h3>
          <div class="adimlayici"><button class="ikon-dugme" data-porsiyon="-1" aria-label="Azalt">${ikon('eksi')}</button><input class="girdi" inputmode="numeric" data-porsiyon-g value="${t.porsiyon}" aria-label="Porsiyon"><button class="ikon-dugme" data-porsiyon="1" aria-label="Artır">${ikon('arti')}</button></div>
          <div class="tr-tabaklar" aria-hidden="true">${'<i></i>'.repeat(Math.min(12, t.porsiyon))}</div></section>
        <div class="alan"><label>Pişmiş toplam ağırlık (isteğe bağlı, önerilir)</label>
          <div class="girdi-birim"><input class="girdi" inputmode="numeric" data-pismis value="${t.pismisG || ''}" placeholder="Ör. 1800"><span>g</span></div>
          <span class="ikincil kucuk">Dolu tencereden boş tencereyi çıkar. Boş bırakırsan yaklaşık hesaplanır.</span></div>`;
    } else {
      const h = tarifHesapla(t);
      const pay = h.toplam.k ? Math.round((h.yagKcal / h.toplam.k) * 100) : 0;
      ic = `
        <section class="tr-sonuc rk" style="${renkStili('tencere')}">${tencereCizimi(t.malzemeler)}
          <p>${esc(t.ad || 'Tarif')}, 1 porsiyon ≈ ${sayi(h.porsiyonG)} g${h.yaklasik ? ' (yaklaşık)' : ''}</p>
          <b class="tr-kcal">${sayi(h.porsiyonDeger.k)}<small> kcal</small></b></section>
        <div class="tr-makro" role="group" aria-label="Porsiyondaki değerler">${[['p', 'Protein', 'protein', 4], ['c', 'Karbonhidrat', 'ekmek', 4], ['f', 'Yağ', 'oruc', 9, 'su'], ['l', 'Lif', 'yaprak', 2]].map(([k, ad, sm, kat, glif]) => veriKutu({ simge: sm, glif, ad, deger: ondalik(h.porsiyonDeger[k]), birim: 'g', oran: h.porsiyonDeger.k ? (h.porsiyonDeger[k] * kat) / h.porsiyonDeger.k : 0 })).join('')}</div>
        <div class="pl-kutular">
          ${veriKutu({ simge: 'tencere', ad: 'Tencerenin tamamı', deger: sayi(h.toplam.k), birim: 'kcal', sinif: 'genis', alt: `${sayi(h.toplamG)} g${h.yaklasik ? ' (çiğ ağırlık)' : ''}, ${t.porsiyon} porsiyon` })}
          ${veriKutu({ simge: 'grafik', ad: '100 g', deger: sayi(h.yuzGram.k), birim: 'kcal', alt: `Protein ${ondalik(h.yuzGram.p)} g` })}
          ${veriKutu({ simge: 'oruc', glif: 'su', ad: 'Yağ ve salçadan', deger: sayi(h.yagKcal), birim: 'kcal', oran: pay / 100, alt: `Toplamın %${pay}'i` })}
          ${veriKutu({ simge: 'su', ad: 'Sodyum', deger: sayi(h.porsiyonDeger.s), birim: 'mg', sinif: 'genis', oran: h.porsiyonDeger.s / 2000, alt: `porsiyonda, günlük hedefin %${sayi((h.porsiyonDeger.s / 2000) * 100)}'i` })}
        </div>
        ${pay >= 40 ? `<div class="pl-sapma oz-oneri rk" style="${renkStili('ampul')}">${simgeGlif('ampul', 32)}<h3>Hafifletme fikri</h3><p>Kalorinin %${pay}'i yağdan. Yarıya indirirsen porsiyon ~${sayi(h.yagKcal / 2 / t.porsiyon)} kcal hafifler.</p></div>` : ''}`;
    }
    const geri = adim > 0 ? '<button class="dugme hayalet" data-geri>Geri</button>' : '';
    const ileri = adim < 3
      ? `<button class="dugme esnek" data-ileri>${adim === 1 ? 'Yağ, salça ve tuzu girdim' : 'Devam'}</button>`
      : `<button class="dugme hayalet" data-kaydet>Kaydet</button><button class="dugme" data-kaydet-ekle>Kaydet ve ekle</button>`;
    govde.innerHTML = `${ust}${ic}<div class="yapiskan-alt"><div class="${adim < 3 ? 'satir' : 'ikili-eylem'}" style="gap:var(--b-3)">${geri}${ileri}</div>
      ${duzenle && adim === 3 ? '<button class="metin-dugme soluk-d" data-sil style="margin-top:var(--b-2)">Tarifi sil</button>' : ''}</div>`;
  }

  function malzemeSatiri(m, i) {
    const b = besinBul(m.fid);
    if (!b) return '';
    const grup = cigPismisGrubu(m.fid);
    const d = besinDeger(b, m.g);
    const foto = fidFoto(m.fid);
    return `<div class="malzeme-satir">
      <div class="satir arasi">${foto ? `<img src="${foto}" alt="" width="56" height="56">` : ''}<b class="esnek">${esc(b.ad)}</b><button class="ikon-dugme" data-m-sil="${i}" aria-label="Çıkar">${ikon('kapat', 'k')}</button></div>
      <div class="satir" style="gap:var(--b-2)">
        <input class="girdi mini" inputmode="decimal" data-m-mik="${i}" value="${ondalik(m.mik)}" aria-label="Miktar">
        <select class="girdi mini por" data-m-por="${i}" aria-label="Birim">${birimler(b).map((p) => `<option ${p.ad === m.por ? 'selected' : ''}>${esc(p.ad)}</option>`).join('')}</select>
        <span class="onay-kcal">${sayi(d.k)} kcal</span>
      </div>
      ${grup ? `<div class="cig-pismis"><span class="ikincil kucuk">Çiğ mi pişmiş mi tartıyorsun? ${grup.not}</span>
        <div class="ikili"><button class="cip" data-m-cig="${i}:cig" aria-pressed="${m.fid === grup.cig}">Çiğ</button><button class="cip" data-m-cig="${i}:pismis" aria-pressed="${m.fid === grup.pismis}">Pişmiş</button></div></div>` : ''}
    </div>`;
  }

  function hizliEkle() {
    const inp = govde.querySelector('[data-hizli]');
    const l = ayristir(inp.value).filter((x) => x.besin);
    for (const x of l) {
      const id = TARIFTE_CIG[x.besin.id] || x.besin.id;
      const b = besinBul(id);
      t.malzemeler.push(id !== x.besin.id ? malzeme(b, x.por.ad === 'gram' ? x.gram : null) : { fid: id, por: x.por.ad, mik: x.mik, g: Math.round(x.gram) });
    }
    if (!l.length) bildir('Anlaşılamadı; “Malzeme ara” ile ekle');
    ciz();
  }

  function araAc() {
    const { sayfa: s2, kapat: k2 } = sayfaAc({ baslik: 'Malzeme ekle', sinif: 'as as-tarif tr-ara', icerik: `<div class="arama">${ikon('ara')}<input class="girdi" type="search" data-q placeholder="Ör. kuru fasulye, soğan, kıyma"></div><div class="liste" data-l></div>` });
    const q = s2.querySelector('[data-q]');
    const l = s2.querySelector('[data-l]');
    const satir = (b) => `<button class="liste-ogesi" data-b="${esc(b.id)}">${fidFoto(b.id) ? `<img src="${fidFoto(b.id)}" alt="" width="48" height="48" loading="lazy">` : ''}<span class="esnek"><b>${esc(b.ad)}</b><span>100 g = ${sayi(b.k)} kcal</span></span>${ikon('arti', 'k')}</button>`;
    const cizL = () => { const r = q.value.trim() ? ara(q.value, 40, { malzeme: true }) : []; l.innerHTML = r.map(satir).join('') || '<div class="bos-durum">Aramak için yaz.</div>'; };
    q.addEventListener('input', cizL);
    cizL();
    setTimeout(() => q.focus(), 250);
    s2.addEventListener('click', async (e) => {
      const x = e.target.closest('[data-b]');
      if (!x) return;
      const id = TARIFTE_CIG[x.dataset.b] || x.dataset.b;
      t.malzemeler.push(malzeme(besinBul(id)));
      k2(); ciz();
    });
  }

  function topla() {
    if (adim === 0) t.ad = govde.querySelector('[data-ad]')?.value.trim().slice(0, 50) || t.ad;
    if (adim === 2) {
      t.porsiyon = Math.max(1, parseInt(govde.querySelector('[data-porsiyon-g]').value, 10) || t.porsiyon);
      const p = okuSayi(govde.querySelector('[data-pismis]').value);
      t.pismisG = p > 0 ? Math.round(p) : null;
    }
  }

  function kaydet(ekle) {
    if (!t.ad) t.ad = 'Tarifim';
    const { yemek } = tarifKaydet(t);
    titret(20);
    bildir(`“${t.ad}” kaydedildi; Yemeklerim'de ve aramada`);
    kapat();
    if (ekle) setTimeout(() => porsiyonAc(yemek, { tarih: tarih || anahtar(), ogun: ogun || ogunTahmin() }), 260);
  }

  govde.addEventListener('click', async (e) => {
    const k = (s) => e.target.closest(s);
    if (k('[data-hizli-ekle]')) { topla(); hizliEkle(); return; }
    if (k('[data-ara-ekle]')) { topla(); araAc(); return; }
    const ms = k('[data-m-sil]'); if (ms) { topla(); t.malzemeler.splice(+ms.dataset.mSil, 1); ciz(); return; }
    const mc = k('[data-m-cig]');
    if (mc) {
      topla();
      const [i, yon] = mc.dataset.mCig.split(':');
      const m = t.malzemeler[i];
      const g = cigPismisGrubu(m.fid);
      t.malzemeler[i] = { fid: yon === 'cig' ? g.cig : g.pismis, por: 'gram', mik: m.g, g: m.g };
      ciz(); return;
    }
    const tz = k('[data-tuz]');
    if (tz) { t.tuz = Math.max(0, Math.round(((t.tuz || 0) + +tz.dataset.tuz) * 2) / 2); titret(6); ciz(); return; }
    const y = k('[data-yag]');
    if (y) { const [id, d] = y.dataset.yag.split(':'); t.yag[id] = Math.max(0, Math.round((t.yag[id] + +d) * 2) / 2); titret(6); ciz(); return; }
    const pr = k('[data-porsiyon]');
    if (pr) { topla(); t.porsiyon = Math.max(1, t.porsiyon + +pr.dataset.porsiyon); ciz(); return; }
    if (k('[data-geri]')) { topla(); adim--; ciz(); return; }
    if (k('[data-ileri]')) {
      topla();
      if (adim === 0 && !t.malzemeler.length) { bildir('En az bir malzeme ekle'); return; }
      if (adim === 0 && !t.ad) { bildir('Tarife bir ad ver'); return; }
      if (adim === 1 && !yagOnay && Object.values(t.yag).every((v) => !v) && !await onayla('Hiç yağ, tereyağı ya da salça koymadın mı? Zeytinyağlılarda ve sulu yemeklerde genelde 2–4 yemek kaşığı olur.')) return;
      if (adim === 1) yagOnay = true;
      adim++; ciz(); return;
    }
    if (k('[data-kaydet]')) { kaydet(false); return; }
    if (k('[data-kaydet-ekle]')) { kaydet(true); return; }
    if (k('[data-sil]') && await onayla('Geçmiş kayıtların korunur.', { baslik: 'Tarif silinsin mi?', evet: 'Sil' })) { tarifSil(duzenle.id); kapat(); bildir('Tarif silindi'); }
  });
  govde.addEventListener('change', (e) => {
    const mi = e.target.dataset.mMik, pi = e.target.dataset.mPor;
    if (mi == null && pi == null) return;
    const i = +(mi ?? pi);
    const m = t.malzemeler[i];
    const b = besinBul(m.fid);
    if (mi != null) { const v = okuSayi(e.target.value); if (v > 0) m.mik = v; }
    if (pi != null) {
      const yeni = birimler(b).find((p) => p.ad === e.target.value);
      m.mik = yeni.ad === 'gram' ? Math.round(m.g) : 1;
      m.por = yeni.ad;
    }
    const birim = birimler(b).find((p) => p.ad === m.por) || { g: 1 };
    m.g = Math.round(m.por === 'gram' ? m.mik : birim.g * m.mik);
    topla(); ciz();
  });
  govde.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-hizli]')) { e.preventDefault(); topla(); hizliEkle(); } });
  ciz();
}

// Listede tarifin yüzü: en ağır malzemenin fotoğrafı, yoksa adının baş harfi
const tarifYuzu = (t) => {
  for (const m of [...(t.malzemeler || [])].sort((a, b) => b.g - a.g)) {
    const y = MALZEME_FOTOLARI.has(m.fid) ? `img/malzeme/${m.fid}.webp` : kalemGorseli({ id: m.fid });
    if (y) return `<img src="${y}" alt="" width="56" height="56" loading="lazy">`;
  }
  return harfKutusu((t.ad || 'T').trim().charAt(0).toLocaleUpperCase('tr'), 48);
};
export function tariflerimAc() {
  const ciz = () => {
    const l = store.get().tarifler || [];
    return `${l.length ? `<button class="dugme tam" data-yeni>${ikon('arti', 'k')} Yeni tarif</button>` : ''}
      ${l.length ? `<div class="yk-liste">${l.map((t) => { const h = tarifHesapla(t); return `<button class="yk-satir" data-t="${t.id}"><span class="yk-yuz">${tarifYuzu(t)}</span><span class="esnek"><b>${esc(t.ad)}</b><span>${t.porsiyon} porsiyon, ${ondalik(h.porsiyonDeger.p)} g protein</span></span><span class="yk-kcal"><b>${sayi(h.porsiyonDeger.k)}</b> kcal</span></button>`; }).join('')}</div>`
      : sofraBos({ foto: ['tarif/tavuk-sote', 'malzeme/domates', 'malzeme/kirmizi-biber', 'malzeme/limon-suyu', 'malzeme/sarimsak', 'malzeme/maydanoz', 'malzeme/mantar'], metin: 'Tencerendeki yemeği malzemesinden hesapla.', eylem: 'data-yeni', dugme: 'Yeni tarif' })}`;
  };
  const { sayfa, kapat } = sayfaAc({ baslik: 'Tariflerim', sinif: 'tam-boy as as-tarif', icerik: '<div class="yigin" data-ic></div>' });
  const ic = sayfa.querySelector('[data-ic]');
  ic.innerHTML = ciz();
  const kaldir = store.dinle(() => { if (ic.isConnected) ic.innerHTML = ciz(); else kaldir(); });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-yeni]')) { tarifAc(); return; }
    const t = e.target.closest('[data-t]');
    if (t) tarifAc((store.get().tarifler || []).find((x) => x.id === t.dataset.t));
  });
  return kapat;
}
