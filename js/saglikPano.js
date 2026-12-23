// Sağlık panosu (24 Aralık, baştan; kullanıcı: "sil baştan uygulamamıza yaraşır görünüm"): Beden sekmesinin Sağlık bölümü.
// En üstte gecen (kayıt yokken de durur), altında saatten gelen her ölçü kendi renginde kutu: değeri, günü, son 7 günü.
// En altta kendi ölçtüklerin (tansiyon, tahlil, form testi) ve saatin durumu. Saf HTML; dokunuşlar js/views/vucut.js'te.
import { anahtar, gunFarki } from './store.js';
import { veri, tansiyonSinif, formZamani } from './saglik.js';
import { ikon, esc, sayi, tarihYaz } from './ui.js';
import { simgeKutusu, simgeGlif } from './simgeler.js';
import { adimHedefi, adimKaynagi } from './calc.js';
import { mini, sonGunler, geceCizimi } from './saglikGrafik.js';
import { geceler, geceAdi, uykuOzeti, sureYaz } from './uykuEkran.js';
import { OLCU, olcuDegeri, gunSoz } from './olcuEkran.js';
import { hcDestek, hcBagli } from './saglikbag.js';
import { saatDurum } from './saatDurum.js';
import { marka } from './saatMarka.js';
import { stil } from './saatEkran.js';

const kutu = ({ e, renk, simge, ad, deger, birim = '', alt = '', grafik = '', genis = false, uyari = '' }) => `<button type="button" class="sp-kutu sp-${renk}${genis ? ' genis' : ''}" data-saglik-ac="${e}">
  <span class="sp-ad">${simgeGlif(simge, 20)}${ad}</span><span class="sp-deger">${deger}${birim ? `<small>${birim}</small>` : ''}</span>${uyari || (alt ? `<span class="sp-alt">${alt}</span>` : '')}${grafik}</button>`;

function geceKutusu(s, bugun) {
  const l = geceler(s, bugun), u = l.at(-1);
  if (!u) return `<section class="sp-kutu sp-uyku genis bos"><span class="sp-ad">${simgeGlif('uyku', 20)}Uyku</span><b class="sp-bos-yazi">${hcBagli() ? 'Saatin uykunu henüz göndermedi' : 'Dün gece nasıl uyudun?'}</b>
    <span class="sp-ikili"><button type="button" data-saglik-elle="uyku">Elle gir</button>${hcDestek() || !hcBagli() ? `<button type="button" data-saat-ac>${hcBagli() ? 'Neden gelmiyor?' : 'Saatimden al'}</button>` : ''}</span></section>`;
  const o = uykuOzeti(l.filter((x) => x !== u && gunFarki(x.t, u.t) <= 7)), f = o && o.gece >= 4 ? Math.round((u.saat - o.ort) * 60) : null;
  return kutu({ e: 'uyku', renk: 'uyku', simge: 'uyku', genis: true, ad: `Uyku<em>${geceAdi(u.t, bugun)}</em>`, deger: sureYaz(u.saat).replace(/(sa|dk)/g, '<small>$1</small>'),
    alt: f == null ? '' : Math.abs(f) < 10 ? 'Haftalık ortalaman kadar' : `Haftalık ortalamandan ${sureYaz(Math.abs(f) / 60)} ${f > 0 ? 'fazla' : 'az'}`, grafik: geceCizimi(u, { kucuk: true }) });
}
function adimKutu(s, bugun, tl) {
  const g = s.gunler || {}, a = g[bugun]?.adim || 0, h = adimHedefi(bugun, s).hedef;
  if (!tl.some((t) => g[t]?.adim > 0)) return '';
  return kutu({ e: 'adim', renk: 'adim', simge: 'adim', ad: 'Adım', deger: sayi(a), alt: esc(a ? adimKaynagi(bugun, s) || '' : 'bugün henüz yok'), grafik: mini({ gunler: tl, bugun, deger: (t) => g[t]?.adim || null, hedef: h }) });
}
const TEMBEL = { kalp: 'nabizAtim', nabiz: 'kalp', spo2: 'oksijen', hrv: 'nabizAralik', solunum: 'nefes', mesafe: 'yol', aktifKalori: 'alev', kat: 'merdiven', vo2: 'kondisyon', yag: 'vucutYag' };
function olcuKutu(s, id, bugun, tl) {
  const o = OLCU[id], l = (o.al(s) || []).filter((x) => x.t <= bugun), x = l.at(-1);
  if (!x || gunFarki(x.t, bugun) > 60) return '';
  const m = new Map(l.map((y) => [y.t, y])), taze = gunFarki(x.t, bugun) <= 6;
  return kutu({ e: id, renk: o.renk, simge: TEMBEL[id], ad: o.ad.replace(', tartıdan', ''), deger: esc(olcuDegeri(id, x)), birim: o.on ? '' : o.birim, alt: gunSoz(x.t, bugun),
    grafik: taze ? mini({ tur: o.tur, gunler: tl, bugun, deger: (t) => { const y = m.get(t); return !y ? null : o.tur === 'aralik' ? (y.min ? { alt: y.min, ust: y.max } : { alt: y.ort - 1, ust: y.ort + 1 }) : y.deger; }, alt: o.tur === 'sutun' ? 0 : null }) : '' });
}
function egzersizKutu(s, bugun, tl) {
  const g = s.gunler || {}, dk = (t) => (g[t]?.hareket || []).filter((x) => x.kaynak === 'hc').reduce((a, x) => a + (x.dk || 0), 0), son = [...tl].reverse().find((t) => dk(t));
  if (!son) return '';
  const h = g[son].hareket.filter((x) => x.kaynak === 'hc').at(-1);
  return kutu({ e: 'adim', renk: 'spor', simge: 'spor', ad: 'Egzersiz', deger: sayi(dk(son)), birim: 'dk', alt: `${esc(h.ad.replace(/ \(.*/, ''))}, ${gunSoz(son, bugun).toLocaleLowerCase('tr')}`, grafik: mini({ gunler: tl, bugun, deger: (t) => dk(t) || null }) });
}
/** Saatin durumu tek satır: ne geliyor, gelmiyorsa ne; dokununca bağlama sayfası */
export function saatSatiri(s) {
  const apk = hcDestek(), m = marka(s.saatKur?.marka || s.profil.saat);
  let baslik, alt = '', hal = '';
  if (apk && (s.hc?.bagli || s.telAdim?.acik)) { const o = saatDurum(s, m); ({ baslik, alt } = o); hal = o.tur; if (o.tur === 'tam') { baslik = m?.ad ? `${m.ad} bağlı` : 'Saatin bağlı'; const d = s.hc?.sonSenk ? new Date(s.hc.sonSenk) : null; alt = d ? `Son eşitleme ${gunSoz(anahtar(d), anahtar()).toLocaleLowerCase('tr')} ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}` : ''; } }
  else if (s.saatKur?.dosya) { baslik = s.saatKur.dosya.tur === 'huawei' ? 'Huawei dosyandan alındı' : 'Apple Sağlık’tan alındı'; alt = `${tarihYaz(s.saatKur.dosya.t, true)}, yenisini al`; hal = 'tam'; }
  else { baslik = 'Saatini bağla'; alt = 'Uyku, nabız ve adımın buraya gelsin'; hal = 'bos'; }
  return `<button type="button" class="sp-saat ${hal}" data-saat-ac>${simgeKutusu('saat', 44)}<span class="esnek"><b>${esc(baslik)}</b>${alt ? `<span>${esc(alt)}</span>` : ''}</span>${ikon('sag', 'k')}</button>`;
}

/** acilTn: acil tansiyon rozeti (js/saglikEkran.js), tahlilAlt: son tahlilin tek cümlelik sonucu */
export function panoHtml(s, { tansiyonDurumu, tahlilAlt = '' }) {
  const bugun = anahtar(), tl = sonGunler(bugun, 7), v = veri(s), tn = v.tansiyon?.at(-1), th = v.tahlil?.at(-1), fz = formZamani(s);
  const tnl = new Map((v.tansiyon || []).map((x) => [x.t, x]));
  const kutular = [adimKutu(s, bugun, tl), ...['kalp', 'nabiz', 'spo2', 'hrv'].map((id) => olcuKutu(s, id, bugun, tl)), egzersizKutu(s, bugun, tl), ...['mesafe', 'aktifKalori', 'kat', 'solunum', 'vo2', 'yag'].map((id) => olcuKutu(s, id, bugun, tl))].filter(Boolean);
  const bitmis = [
    kutu({ e: 'tansiyon', renk: 'tansiyon', simge: 'tansiyonAlet', ad: 'Tansiyon', deger: tn ? `${tn.buyuk}/${tn.kucuk}` : '<span class="sp-ekle">Ekle</span>', alt: tn ? '' : 'Haftada bir, sabah', uyari: tn ? tansiyonDurumu(tn) : '',
      grafik: tn && gunFarki(tn.t, bugun) <= 6 && tl.filter((t) => tnl.has(t)).length > 1 ? mini({ tur: 'aralik', gunler: tl, bugun, deger: (t) => { const x = tnl.get(t); return x ? { alt: x.kucuk, ust: x.buyuk } : null; }, alt: 40, ust: Math.max(160, tn.buyuk) }) : '' }),
    kutu({ e: 'tahlil', renk: 'tahlil', simge: 'seker', ad: 'Kan tahlili', deger: th ? tarihYaz(th.t, true) : '<span class="sp-ekle">Ekle</span>', alt: th ? esc(tahlilAlt) : 'Üç ayda bir' }),
  ];
  if (kutular.length % 2) bitmis.push(kutu({ e: 'form', renk: 'form', simge: 'ayakta', ad: 'Form testi', deger: fz.ilk ? '<span class="sp-ekle">Başla</span>' : fz.gun ? `${fz.gun}` : 'Zamanı', birim: fz.ilk || !fz.gun ? '' : 'gün sonra', alt: fz.ilk ? '5 dakika sürer' : '' }));
  else bitmis.push(kutu({ e: 'form', renk: 'form', simge: 'ayakta', genis: true, ad: 'Form testi', deger: fz.ilk ? '<span class="sp-ekle">Başla</span>' : fz.gun ? `${fz.gun}` : 'Zamanı', birim: fz.ilk || !fz.gun ? '' : 'gün sonra', alt: fz.ilk ? '5 dakika sürer' : '' }));
  const nb = !v.nabiz?.length && !s.hcGunluk?.kalp?.length;
  return `<div class="sp-pano">${geceKutusu(s, bugun)}${kutular.join('')}${bitmis.join('')}</div>
    ${saatSatiri(s)}
    <button type="button" class="sp-elle" data-saglik-sec>${ikon('arti', 'k')} ${nb ? 'Nabız, tansiyon ya da uyku ekle' : 'Elle ekle'}</button>`;
}
/** Bugün'deki kısayol (kullanıcı: "Bunun ekranını ana ekrana kısayol ekleyelim"): bu gece ve bugünün nabzı, yoksa ne bulunduğu */
export function kisaHtml(s, bugun = anahtar()) {
  stil();
  const u = geceler(s, bugun).at(-1), n = s.hcGunluk?.kalp?.at(-1), d = s.saglikVeri?.nabiz?.at(-1), taze = (x) => x && gunFarki(x.t, bugun) <= 1;
  const l = [taze(u) && ['Uyku', sureYaz(u.saat)], taze(n) ? ['Nabız', olcuDegeri('kalp', n)] : taze(d) && ['Nabız', `${d.deger}`]].filter(Boolean);
  return `<button type="button" class="sp-kisa" data-saglik-git>${simgeKutusu('saglikUyg', 44)}<span class="esnek"><b>Sağlık</b><span class="sp-iki">${l.length ? l.map(([a, b]) => `<span>${a} <strong>${esc(b)}</strong></span>`).join('') : '<span>Uyku, nabız, tansiyon</span>'}</span></span>${ikon('sag', 'k')}</button>`;
}
