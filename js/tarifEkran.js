// Tarif oluşturma sihirbazı: 1) malzemeler 2) yağ ve salça (zorunlu soru) 3) porsiyon ve pişmiş ağırlık 4) sonuç.
import { store, anahtar } from './store.js';
import { kocKarti } from './kocKarti.js';
import { besinDeger } from './calc.js';
import { elOlculeri } from './ayristir.js';
import { ayristir } from './ayristir.js';
import { YAGLAR, SALCALAR, ykGram, cigPismisGrubu, tarifHesapla, tarifKaydet, tarifSil, TUZ_CK } from './tarif.js';
import { sayfaAc, ikon, esc, sayi, ondalik, okuSayi, bildir, titret, onayla } from './ui.js';
import { sofraBos } from './sayfalar.js';
import { harfKutusu } from './simgeler.js';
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

export function tarifAc(duzenle = null, { tarih = null, ogun = null } = {}) {
  const t = duzenle ? JSON.parse(JSON.stringify(duzenle)) : { ad: '', malzemeler: [], yag: {}, porsiyon: 4, pismisG: null };
  for (const x of [...YAGLAR, ...SALCALAR]) t.yag[x.id] ??= 0;
  let adim = 0;
  let yagOnay = !!duzenle;
  const { sayfa, kapat } = sayfaAc({ baslik: duzenle ? 'Tarifi düzenle' : 'Tarif oluştur', sinif: 'tam-boy', icerik: '<div class="yigin" data-govde></div>' });
  const govde = sayfa.querySelector('[data-govde]');
  const adimlar = ['Malzemeler', 'Yağ ve salça', 'Porsiyon', 'Sonuç'];

  function ciz() {
    const ust = `<div class="ilerleme-cubuk">${adimlar.map((a, i) => `<span class="${i <= adim ? 'dolu' : ''}" title="${a}"></span>`).join('')}</div><p class="bolum-baslik" style="margin-top:0">${adim + 1}/4, ${adimlar[adim]}</p>`;
    let ic = '';
    if (adim === 0) {
      ic = `
        <div class="alan"><label>Tarifin adı</label><input class="girdi" data-ad value="${esc(t.ad)}" maxlength="50" placeholder="Ör. Annemin kuru fasulyesi"></div>
        <div class="alan"><label>Malzemeleri yaz (çiğ hâlleriyle)</label>
          <div class="satir"><input class="girdi esnek" data-hizli placeholder="500 g kuru fasulye, 1 soğan, 250 g kıyma"><button class="dugme" data-hizli-ekle>Ekle</button></div>
          <span class="ikincil kucuk">Yağ ve salça sonraki adımda.</span></div>
        <div class="liste">${t.malzemeler.map((m, i) => malzemeSatiri(m, i)).join('') || '<div class="bos-durum">Malzemeleri yukarıya yaz ya da aşağıdan ara.</div>'}</div>
        <button class="dugme ikincil-d tam" data-ara-ekle>${ikon('ara', 'k')} Malzeme ara</button>`;
    } else if (adim === 1) {
      const kcal = Object.entries(t.yag).reduce((a, [id, yk]) => a + ((besinBul(id)?.k || 0) * yk * ykGram(id)) / 100, 0);
      ic = `
        <div class="oneri">${ikon('bilgi')}<div><b>Kaç yemek kaşığı yağ ve ne kadar tuz koydun?</b><p>1 yemek kaşığı yağ ≈ 120 kcal</p></div></div>
        ${[...YAGLAR, ...SALCALAR].map((x) => `
          <div class="satir arasi yag-satir"><span><b>${x.ad}</b><span class="ikincil kucuk">, yemek kaşığı</span></span>
            <div class="sayac-dugme"><button class="ikon-dugme" data-yag="${x.id}:-0.5" aria-label="Azalt">${ikon('eksi', 'k')}</button><b>${ondalik(t.yag[x.id])}<span class="birim">kaşık</span></b><button class="ikon-dugme" data-yag="${x.id}:0.5" aria-label="Artır">${ikon('arti', 'k')}</button></div></div>`).join('')}
        <div class="satir arasi yag-satir"><span><b>Tuz</b><span class="ikincil kucuk">, çay kaşığı (≈ ${TUZ_CK} g)</span></span>
          <div class="sayac-dugme"><button class="ikon-dugme" data-tuz="-0.5" aria-label="Tuzu azalt">${ikon('eksi', 'k')}</button><b>${ondalik(t.tuz || 0)}<span class="birim">kaşık</span></b><button class="ikon-dugme" data-tuz="0.5" aria-label="Tuzu artır">${ikon('arti', 'k')}</button></div></div>
        <p class="ikincil kucuk">1 çay kaşığı tuz ≈ 1.160 mg sodyum, günlük sınırın yarısından fazla.</p>
        ${t.malzemeler.some((m) => YAG_IDLERI.has(m.fid)) ? kocKarti({ seviye: 'dikkat', simge: 'tencere', ust: 'Tarif', baslik: 'Malzemelerde de yağ ya da salça var', kompakt: true, metin: 'Aynısını burada da girersen iki kez sayılır.' }) : ''}
        <p class="ikincil kucuk">Yağ ve salçadan gelen: <b>${sayi(kcal)} kcal</b></p>`;
    } else if (adim === 2) {
      ic = `
        <div class="alan"><span class="etiket">Kaç porsiyon çıktı?</span>
          <div class="adimlayici"><button class="ikon-dugme" data-porsiyon="-1">${ikon('eksi')}</button><input class="girdi" inputmode="numeric" data-porsiyon-g value="${t.porsiyon}"><button class="ikon-dugme" data-porsiyon="1">${ikon('arti')}</button></div></div>
        <div class="alan"><label>Pişmiş toplam ağırlık (isteğe bağlı, önerilir)</label>
          <div class="girdi-birim"><input class="girdi" inputmode="numeric" data-pismis value="${t.pismisG || ''}" placeholder="Ör. 1800"><span>g</span></div>
          <span class="ikincil kucuk">Dolu tencereden boş tencereyi çıkar. Boş bırakırsan yaklaşık hesaplanır.</span></div>`;
    } else {
      const h = tarifHesapla(t);
      const pay = h.toplam.k ? Math.round((h.yagKcal / h.toplam.k) * 100) : 0;
      ic = `
        <div class="kart duz tarif-sonuc">
          <p class="ikincil">${esc(t.ad || 'Tarif')}, 1 porsiyon ≈ ${sayi(h.porsiyonG)} g${h.yaklasik ? ' (yaklaşık)' : ''}</p>
          <div class="satir" style="gap:var(--b-5);margin-top:var(--b-2)">
            <div><div class="buyuk-sayi">${sayi(h.porsiyonDeger.k)}</div><div class="ikincil kucuk">kcal / porsiyon</div></div>
            <div><div class="buyuk-sayi" style="color:var(--protein)">${ondalik(h.porsiyonDeger.p)} g</div><div class="ikincil kucuk">protein / porsiyon</div></div>
          </div>
          <div class="makro" style="margin-top:var(--b-4)">
            <div><div class="ad"><i style="background:var(--karb)"></i>Karbonhidrat</div><div class="deger">${ondalik(h.porsiyonDeger.c)} g</div></div>
            <div><div class="ad"><i style="background:var(--yag)"></i>Yağ</div><div class="deger">${ondalik(h.porsiyonDeger.f)} g</div></div>
            <div><div class="ad"><i style="background:var(--iyi)"></i>Lif</div><div class="deger">${ondalik(h.porsiyonDeger.l)} g</div></div>
          </div>
          <p class="ikincil kucuk" style="margin-top:var(--b-3)">Sodyum ${sayi(h.porsiyonDeger.s)} mg / porsiyon (günlük hedefin %${sayi((h.porsiyonDeger.s / 2000) * 100)}'i)</p>
        </div>
        <div class="liste">
          <div class="liste-ogesi"><span class="esnek"><b>Tencerenin tamamı</b><span>${sayi(h.toplamG)} g${h.yaklasik ? ' (çiğ ağırlık)' : ''}, ${t.porsiyon} porsiyon</span></span><span class="sag-deger">${sayi(h.toplam.k)}<small>kcal</small></span></div>
          <div class="liste-ogesi"><span class="esnek"><b>100 g</b><span>Protein ${ondalik(h.yuzGram.p)} g</span></span><span class="sag-deger">${sayi(h.yuzGram.k)}<small>kcal</small></span></div>
          <div class="liste-ogesi"><span class="esnek"><b>Yağ ve salçadan</b><span>Toplamın %${pay}'i</span></span><span class="sag-deger">${sayi(h.yagKcal)}<small>kcal</small></span></div>
        </div>
        ${pay >= 40 ? `<div class="oneri">${ikon('ampul')}<div><b>Hafifletme fikri</b><p>Kalorinin %${pay}'i yağdan. Yarıya indirirsen porsiyon ~${sayi(h.yagKcal / 2 / t.porsiyon)} kcal hafifler.</p></div></div>` : ''}`;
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
    return `<div class="malzeme-satir">
      <div class="satir arasi"><b>${esc(b.ad)}</b><button class="ikon-dugme" data-m-sil="${i}" aria-label="Çıkar">${ikon('kapat', 'k')}</button></div>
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
    const { sayfa: s2, kapat: k2 } = sayfaAc({ baslik: 'Malzeme ekle', icerik: `<div class="arama">${ikon('ara')}<input class="girdi" type="search" data-q placeholder="Ör. kuru fasulye, soğan, kıyma"></div><div class="liste" data-l></div>` });
    const q = s2.querySelector('[data-q]');
    const l = s2.querySelector('[data-l]');
    const satir = (b) => `<button class="liste-ogesi" data-b="${esc(b.id)}"><span class="esnek"><b>${esc(b.ad)}</b><span>100 g = ${sayi(b.k)} kcal</span></span>${ikon('arti', 'k')}</button>`;
    const cizL = () => { const r = q.value.trim() ? ara(q.value, 40) : []; l.innerHTML = r.map(satir).join('') || '<div class="bos-durum">Aramak için yaz.</div>'; };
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
