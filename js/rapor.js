// Doktor/diyetisyen raporu (A4, tek sayfa, yazdır → PDF) ve CSV dışa aktarma (Türkçe Excel: UTF-8 BOM, noktalı virgül).
import { store, anahtar, gunEkle, gunFarki, gunOku } from './store.js';
import { plan, trend, gunToplam, tamamlanmis, bki, belBoy, vucutYagi, kiloKoridoru, kayitModu } from './calc.js';
import { bolgeCizgi } from './charts.js';
import { BOLGELER } from './content.js';
import { veri, TAHLIL, tahlilDegerlendir, tansiyonSinif } from './saglik.js';
import { modDurumu } from './mod.js';
import { giysiCsvSatirlari } from './giysiOlcu.js';
import { beslenmeKalitesi, GRUPLAR, ANA_OGUNLER, KALITE } from './beslenmeKalite.js';

const ort = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
const virgul = (n, k = 1) => (n == null || Number.isNaN(n) ? '—' : (Math.round(n * 10 ** k) / 10 ** k).toLocaleString('tr-TR', { maximumFractionDigits: k }));
const tarihTR = (a) => { const [y, m, g] = a.split('-'); return `${g}.${m}.${y}`; };

// ---------- Rapor verisi (saf, test edilir) ----------
export function raporVerisi(ay = 1, bugun = anahtar(), s = store.get()) {
  const p = s.profil;
  const bas = gunEkle(bugun, -(ay * 30) + 1);
  const gunSay = gunFarki(bas, bugun) + 1;
  const icinde = (t) => t >= bas && t <= bugun;
  // Kilo
  const tr = trend(s.tarti);
  const trD = tr.filter((x) => icinde(x.t));
  const onceki = [...tr].reverse().find((x) => x.t < bas);
  const kiloBas = onceki?.trend ?? trD[0]?.trend ?? null;
  const kiloSon = trD.at(-1)?.trend ?? null;
  const kilo = { bas: kiloBas, son: kiloSon, degisim: kiloBas != null && kiloSon != null ? kiloSon - kiloBas : null, tartiSay: s.tarti.filter((x) => icinde(x.t)).length, seri: trD.map((x) => ({ t: x.t, y: x.trend })), tartilar: s.tarti.filter((x) => icinde(x.t)).map((x) => ({ t: x.t, y: x.kg })), bkiSon: kiloSon ? bki(kiloSon, p.boy) : null };
  // Ölçüler: dönem başındaki (ya da önceki son) ve dönem sonundaki değer
  // Bir bölgenin sınırdan önceki (once) ya da sınıra kadarki son ölçüsü
  const olcuDeger = (id, sinir, once) => s.olcum.filter((o) => o[id] != null && (once ? o.t < sinir : o.t <= sinir)).at(-1);
  const olculer = BOLGELER.map((b) => {
    const ilk = s.olcum.find((o) => o[b.id] != null && icinde(o.t)) || olcuDeger(b.id, bas, true);
    const son = olcuDeger(b.id, bugun, false);
    return ilk || son ? { id: b.id, ad: b.ad, bas: ilk?.[b.id] ?? null, son: son?.[b.id] ?? null } : null;
  }).filter(Boolean);
  const bel = olculer.find((x) => x.id === 'bel')?.son;
  const sonOlcu = Object.fromEntries(olculer.map((x) => [x.id, x.son]));
  // Sağlık
  const v = veri(s);
  const tans = (v.tansiyon || []).filter((x) => icinde(x.t));
  const tansiyon = tans.length ? { sayi: tans.length, buyuk: ort(tans.map((x) => x.buyuk)), kucuk: ort(tans.map((x) => x.kucuk)), son: tans.at(-1), sinif: tansiyonSinif(Math.round(ort(tans.map((x) => x.buyuk))), Math.round(ort(tans.map((x) => x.kucuk)))).ad } : null;
  const tahlilSon = (v.tahlil || []).at(-1) || null;
  const tahlil = tahlilSon ? { t: tahlilSon.t, degerler: Object.keys(TAHLIL).filter((k) => tahlilSon[k] != null && tahlilSon[k] !== '').map((k) => ({ id: k, ad: TAHLIL[k].ad, deger: +tahlilSon[k], birim: TAHLIL[k].birim, aralik: TAHLIL[k].aralik, durum: tahlilDegerlendir(k, tahlilSon[k], p.cinsiyet)?.ad })) } : null;
  const uykuL = (v.uyku || []).filter((x) => icinde(x.t)).map((x) => x.saat);
  const nabizL = (v.nabiz || []).filter((x) => icinde(x.t)).map((x) => x.deger);
  // Beslenme ve uyum
  const gunler = [];
  for (let i = 0; i < gunSay; i++) {
    const a = gunEkle(bas, i);
    const t = gunToplam(a);
    if (t.kayit > 0 && !gunOku(a)?.tahmini) gunler.push({ a, t, tamam: tamamlanmis(a) });
  }
  const tamamGun = gunler.filter((x) => x.tamam);
  const kaynak = tamamGun.length >= 3 ? tamamGun : gunler;
  const pl = plan(p);
  // Diyetisyen denetimi (17 Aralık): beslenme kalitesi; tabak dengesi, protein dağılımı, sebze-meyve, çeşitlilik (haftalık ortalama)
  const q = kaynak.length >= KALITE.enAzGun ? beslenmeKalitesi(s, bugun, pl, kaynak.map((x) => x.a)) : null;
  const haftada = (n) => (q ? (n / q.gun) * 7 : 0);
  const kalite = q ? {
    gun: q.gun, sebze: q.sebze, tabakSay: q.tabakSay, dengeli: q.dengeli, eksik: q.eksik,
    ogunP: Object.fromEntries(Object.entries(q.ogunP).map(([o, x]) => [o, { ort: x.ort, pay: x.pay }])),
    balik: haftada(q.grupGun.balik), baklagil: haftada(q.grupGun.baklagil), grupSay: q.grupSay,
    hic: GRUPLAR.filter((g) => !q.grupGun[g.id]).map((g) => g.ad),
  } : null;
  return {
    ay, bas, bit: bugun, gunSay,
    // Sıra 0: hamilelik / emzirmede (kayıt modu) hedef kilo, mod, vücut yağı ve bel/boy (bu dönemde yanıltıcı) yazılmaz
    kisi: { ad: p.ad || '', cinsiyet: p.cinsiyet, yas: p.yas, boy: p.boy, hedefKilo: kayitModu(p) ? null : p.hedefKilo, mod: modDurumu(p, bugun).mod, kayit: kayitModu(p) },
    kilo, olculer, belBoy: bel && !kayitModu(p) ? belBoy(bel, p.boy) : null, yag: kayitModu(p) ? null : vucutYagi(p, sonOlcu),
    tansiyon, tahlil, uyku: uykuL.length ? ort(uykuL) : null, nabiz: nabizL.length ? ort(nabizL) : null,
    beslenme: kaynak.length ? { gun: kaynak.length, tamamlanmis: kaynak === tamamGun, k: ort(kaynak.map((x) => x.t.k)), p: ort(kaynak.map((x) => x.t.p)), l: ort(kaynak.map((x) => x.t.l)), s: ort(kaynak.map((x) => x.t.s)), su: ort(kaynak.map((x) => x.t.su)) } : null,
    kalite,
    uyum: { kayitGun: gunler.length, tamamGun: tamamGun.length, oran: gunler.length / gunSay },
    hedef: { kcal: pl.hedef, protein: pl.protein, lif: pl.lif, sodyum: pl.sodyum, tdee: pl.tdee },
  };
}

// ---------- Rapor HTML (yazdırma ve paylaşım için açık renkli, A4 tek sayfa) ----------
// Bölge grafik dili, rapor sürümü: Gün renkleri, beyaz zemin, etkileşim ve canlandırma yok, balon yok
function trendSvg(seri) {
  if (seri.length < 2) return '<p class="r-bos">Bu dönemde grafik için yeterli tartı yok.</p>';
  const s = store.get();
  const kor = kiloKoridoru(s.profil, s, seri[0].t, seri.at(-1).t);
  if (kayitModu(s.profil)) return bolgeCizgi({ noktalar: seri, renk: 'var(--g-aralik)', tur: 'dogrusal', r: 2.2, birim: 'kg', genislik: 320, yukseklik: 140, sonBalon: false, statik: true,
    etiket: `Kilo, ${virgul(seri[0].y)} kg ve ${virgul(seri.at(-1).y)} kg arası` });
  return bolgeCizgi({ noktalar: seri, koridor: kor, tur: 'dogrusal', r: 2.2, birim: 'kg', genislik: 320, yukseklik: 140, sonBalon: false, statik: true,
    etiket: `Kilo, ${virgul(seri[0].y)} kg'dan ${virgul(seri.at(-1).y)} kg'a`, durumAdlari: { aralik: 'Beklenen aralıkta', ust: 'Beklenenden yavaş', alt: 'Beklenenden hızlı' } })
    + '<p class="r-lejant"><i class="b"></i>Modelin beklediği yol <i class="a"></i>Aralıkta <i class="u"></i>Üstünde <i class="l"></i>Altında</p>';
}
const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Beslenme kalitesi (diyetisyen denetimi, 17 Aralık): sol sütunda öğün başına protein, sağ sütunda tabak, sebze-meyve,
// balık, baklagil ve çeşitlilik. Az kayıtta (3 günden az) yazılmaz. Rapor tek A4 sayfada kalır (tools/envanter-cekim rapor-a4).
const AD_OGUN = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
function proteinDagilimHtml(q) {
  if (!q) return '';
  const o = [...ANA_OGUNLER, 'ara'];
  return `<h2>Protein, öğün başına</h2><table class="r-olcu"><tr>${o.map((x) => `<th>${AD_OGUN[x]}</th>`).join('')}</tr>
      <tr>${o.map((x) => `<td>${q.ogunP[x].ort != null ? `${virgul(q.ogunP[x].ort, 0)} g` : '—'}${ANA_OGUNLER.includes(x) ? ` <span class="r-not">(~${virgul(q.ogunP[x].pay, 0)})</span>` : ''}</td>`).join('')}</tr></table>
    <p class="r-not">Parantez içi öğün payı. Öğün başına 25–30 g protein kas için en verimlisidir.</p>`;
}
function kaliteHtml(q, satir) {
  if (!q) return '';
  const EKSIK = { sebze: 'en sık eksik sebze', protein: 'en sık eksik protein', tahil: 'tahıl çoğu zaman fazla' };
  const en = Object.entries(q.eksik || {}).sort((a, b) => b[1] - a[1])[0]?.[0];
  return `<h2>Beslenme kalitesi <small>(${q.gun} gün)</small></h2><table>
      ${satir('Sebze ve meyve', `${virgul(q.sebze)} porsiyon/gün`, `öneri ${KALITE.sebzeGun}`)}
      ${q.tabakSay ? satir('Dengeli tabak', `${q.dengeli}/${q.tabakSay} ana öğün`, q.dengeli < q.tabakSay && en ? EKSIK[en] : 'yarım sebze, çeyrek protein') : ''}
      ${satir('Balık', `haftada ${virgul(q.balik)} gün`, `öneri ${KALITE.balikHafta}`)}${satir('Baklagil', `haftada ${virgul(q.baklagil)} gün`, `öneri en az ${KALITE.baklagilHafta}`)}
      ${satir('Çeşitlilik', `${q.grupSay}/${GRUPLAR.length} besin grubu`, q.hic.length ? `yok: ${q.hic.map((x) => x.toLocaleLowerCase('tr')).join(', ')}` : '')}</table>`;
}

export function raporHtml(r) {
  const k = r.kilo;
  const satir = (ad, deger, not = '') => `<tr><th>${ad}</th><td>${deger}</td><td class="r-not">${not}</td></tr>`;
  return `<article class="rapor">
    <header class="r-bas"><div><h1>Kiloa, sağlık özeti</h1><p>${tarihTR(r.bas)} – ${tarihTR(r.bit)} (${r.ay === 1 ? 'son 1 ay' : 'son 3 ay'})</p></div>
      <p class="r-kisi">${r.kisi.ad ? `<b>${esc(r.kisi.ad)}</b>, ` : ''}${r.kisi.cinsiyet === 'k' ? 'Kadın' : 'Erkek'}, ${r.kisi.yas} yaş, ${r.kisi.boy} cm<br>${r.kisi.kayit ? 'Hamilelik ya da emzirme dönemi: kilo verme hedefi yok, yalnız kayıt' : `Hedef ${virgul(r.kisi.hedefKilo)} kg, ${{ kayip: 'kilo verme', bakim: 'bakım', mola: 'diyet molası' }[r.kisi.mod]}`}</p></header>
    <section><h2>Kilo</h2>
      <div class="r-iki"><table>${satir('Trend (dönem başı – sonu)', k.bas != null ? `${virgul(k.bas)} – ${virgul(k.son)} kg` : '—', k.degisim != null ? `${k.degisim <= 0 ? '' : '+'}${virgul(k.degisim)} kg` : '')}
        ${satir('BKİ', virgul(k.bkiSon), '')}${satir('Tartı sayısı', k.tartiSay, `${r.gunSay} günde`)}
        ${r.yag != null ? satir('Vücut yağı (Navy)', `%${virgul(r.yag)}`, '±3–4 puan') : ''}${r.belBoy ? satir('Bel / boy', virgul(r.belBoy.v, 2), r.belBoy.ad) : ''}</table>
      ${trendSvg(k.tartilar?.length >= 2 ? k.tartilar : k.seri)}</div></section>
    ${r.olculer.length ? `<section><h2>Çevre ölçüleri (cm)</h2><table class="r-olcu"><tr>${r.olculer.map((o) => `<th>${esc(o.ad.replace(/ \(.*\)/, ''))}</th>`).join('')}</tr>
      <tr>${r.olculer.map((o) => `<td>${virgul(o.bas)} – ${virgul(o.son)}</td>`).join('')}</tr></table></section>` : ''}
    <section class="r-iki"><div><h2>Beslenme (günlük ortalama)</h2><table>
      ${r.beslenme ? `${satir('Kalori', `${virgul(r.beslenme.k, 0)} kcal`, r.kisi.kayit ? `harcama ~${virgul(r.hedef.tdee, 0)}` : `hedef ${virgul(r.hedef.kcal, 0)}`)}${satir('Protein', `${virgul(r.beslenme.p, 0)} g`, `hedef ${r.hedef.protein}`)}${satir('Lif', `${virgul(r.beslenme.l, 0)} g`, `hedef ${r.hedef.lif}`)}${satir('Sodyum', `${virgul(r.beslenme.s, 0)} mg`, `üst sınır ${virgul(r.hedef.sodyum, 0)}`)}${satir('Su', `${virgul(r.beslenme.su / 1000)} L`, '')}`
        : '<tr><td colspan="3">Bu dönemde öğün kaydı yok.</td></tr>'}
      ${satir('Kayıt uyumu', `%${Math.round(r.uyum.oran * 100)}`, `${r.uyum.kayitGun}/${r.gunSay} gün kayıt, ${r.uyum.tamamGun} tamamlanmış`)}</table>
      ${r.beslenme ? `<p class="r-not">${r.beslenme.tamamlanmis ? 'Ortalamalar tamamlanmış günlerden.' : 'Az tamamlanmış gün var; ortalamalar kayıt girilen tüm günlerden, eksik kayıt içerebilir.'} Tahmini harcama ~${virgul(r.hedef.tdee, 0)} kcal.</p>` : ''}
      ${proteinDagilimHtml(r.kalite)}</div>
      <div><h2>Tansiyon, nabız, uyku</h2><table>
        ${r.tansiyon ? `${satir('Tansiyon ortalaması', `${Math.round(r.tansiyon.buyuk)}/${Math.round(r.tansiyon.kucuk)} mmHg`, `${r.tansiyon.sayi} ölçüm, ${r.tansiyon.sinif}`)}${satir('Son ölçüm', `${r.tansiyon.son.buyuk}/${r.tansiyon.son.kucuk}`, tarihTR(r.tansiyon.son.t))}` : satir('Tansiyon', '—', 'bu dönemde ölçüm yok')}
        ${satir('Dinlenme nabzı', r.nabiz ? `${Math.round(r.nabiz)} atım/dk` : '—', '')}${satir('Uyku', r.uyku ? `${virgul(r.uyku)} saat` : '—', 'ortalama')}</table>
        ${kaliteHtml(r.kalite, satir)}</div></section>
    <section><h2>Kan değerleri${r.tahlil ? ` <small>(${tarihTR(r.tahlil.t)})</small>` : ''}</h2>
      ${r.tahlil?.degerler.length ? `<table class="r-tahlil"><tr><th>Test</th><th>Sonuç</th><th>Referans</th><th>Durum</th></tr>${r.tahlil.degerler.map((d) => `<tr><td>${d.ad}</td><td>${virgul(d.deger, 1)} ${d.birim}</td><td>${d.aralik}</td><td>${d.durum || ''}</td></tr>`).join('')}</table>` : '<p class="r-bos">Kayıtlı tahlil yok.</p>'}</section>
    <footer class="r-alt">Bu özet kullanıcının kendi girdiği verilerden Kiloa uygulamasıyla oluşturuldu; tanı amaçlı değildir. Kilo trendi üstel hareketli ortalamadır (günlük dalgalanmayı süzer).</footer>
  </article>`;
}

export const RAPOR_CSS = `
.rapor { font: 10pt/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #111; background: #fff; max-width: 190mm; margin: 0 auto; }
.rapor h1 { font-size: 15pt; margin: 0; color: #111; } .rapor h3 { color: #111; } .rapor h2 { font-size: 11pt; margin: 10px 0 4px; color: #C2452A; } .rapor h2 small { color: #555; font-weight: 400; }
.rapor .r-bas { display: flex; justify-content: space-between; gap: 12px; border-bottom: 2px solid #C2452A; padding-bottom: 6px; } .rapor .r-bas p { margin: 2px 0 0; }
.rapor .r-kisi { text-align: right; }
.rapor table { width: 100%; border-collapse: collapse; } .rapor th, .rapor td { text-align: left; padding: 3px 6px; border-bottom: 1px solid #e2e2e2; vertical-align: top; }
.rapor th { font-weight: 600; color: #333; } .rapor .r-not { color: #555; font-size: 9pt; }
.rapor .r-iki { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
.rapor .r-olcu th, .rapor .r-olcu td { font-size: 9pt; text-align: center; }
.rapor { --g-aralik: #1F9D5C; --g-ust: #C77A12; --g-alt: #6C5CE7; --g-bant: #4C6FD9; --g-zemin: #FFFFFF; }
.rapor .g-svg { width: 100%; height: auto; display: block; overflow: visible; font-variant-numeric: tabular-nums; }
.rapor .g-ek { font-size: 10px; fill: rgba(20,32,27,.55); } .rapor .g-izgara { stroke: rgba(20,32,27,.08); }
.rapor .g-koridor { fill: #4C6FD9; opacity: .10; } .rapor .g-koridor-kenar { fill: none; stroke: #4C6FD9; stroke-opacity: .45; stroke-dasharray: 2 4; }
.rapor .g-cizgi { fill: none; stroke-width: 1.8; stroke-linecap: round; } .rapor .g-nokta { fill: #fff; stroke-width: 1.5; } .rapor .g-son { stroke: #fff; stroke-width: 2.5; }
.rapor .r-lejant { font-size: 8pt; color: #555; margin: 4px 0 0; } .rapor .r-lejant i { display: inline-block; width: 8px; height: 8px; border-radius: 4px; margin: 0 4px 0 10px; vertical-align: middle; }
.rapor .r-lejant i.b { width: 14px; border-radius: 2px; background: rgba(76,111,217,.3); margin-left: 0; } .rapor .r-lejant i.a { background: #1F9D5C; } .rapor .r-lejant i.u { background: #C77A12; } .rapor .r-lejant i.l { background: #6C5CE7; }
.rapor .r-bos { color: #666; margin: 0; } .rapor .r-alt { margin-top: 10px; font-size: 8pt; color: #666; border-top: 1px solid #e2e2e2; padding-top: 6px; }
`;

export function raporBelgesi(r) {
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kiloa sağlık özeti ${tarihTR(r.bit)}</title>
<style>${RAPOR_CSS} body { margin: 12mm; background: #fff; } @page { size: A4; margin: 10mm; } @media print { body { margin: 0; } }</style></head><body>${raporHtml(r)}</body></html>`;
}

// ---------- CSV ----------
export const CSV_AYRAC = ';';
export function csvHucre(x) {
  if (x == null) return '';
  let v = typeof x === 'number' ? String(Math.round(x * 100) / 100).replace('.', ',') : String(x);
  if (/[;"\n\r]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}
export const csvYap = (satirlar) => '﻿' + satirlar.map((r) => r.map(csvHucre).join(CSV_AYRAC)).join('\r\n') + '\r\n';

export function csvDosyalari(s = store.get()) {
  const tr = new Map(trend(s.tarti).map((x) => [x.t, x.trend]));
  const tarti = [['Tarih', 'Kilo (kg)', 'Trend (kg)'], ...s.tarti.map((x) => [x.t, x.kg, tr.get(x.t)])];
  const olcu = [['Tarih', ...BOLGELER.map((b) => `${b.ad} (cm)`)], ...s.olcum.map((o) => [o.t, ...BOLGELER.map((b) => o[b.id] ?? null)])];
  const gunluk = [['Tarih', 'Kalori (kcal)', 'Protein (g)', 'Karbonhidrat (g)', 'Yağ (g)', 'Lif (g)', 'Sodyum (mg)', 'Su (ml)', 'Adım', 'Hareket (kcal)', 'Tamamlandı', 'Tahmini']];
  for (const a of Object.keys(s.gunler).sort()) {
    const g = s.gunler[a];
    const t = gunToplam(a);
    if (!t.kayit && !g.su && !g.adim && !g.hareket?.length) continue;
    gunluk.push([a, t.k, t.p, t.c, t.f, t.l, t.s, t.su, g.adim || 0, t.yakilan, g.tamam ? 'Evet' : 'Hayır', g.tahmini ? 'Evet' : 'Hayır']);
  }
  const v = veri(s);
  const saglik = [['Tarih', 'Tür', 'Değer', 'Birim', 'Not']];
  for (const x of v.tansiyon || []) saglik.push([x.t, 'Tansiyon', `${x.buyuk}/${x.kucuk}`, 'mmHg', x.nabiz ? `nabız ${x.nabiz}` : '']);
  for (const x of v.nabiz || []) saglik.push([x.t, 'Dinlenme nabzı', x.deger, 'atım/dk', '']);
  for (const x of v.uyku || []) saglik.push([x.t, 'Uyku', x.saat, 'saat', x.kalite ? `kalite ${x.kalite}/5` : '']);
  for (const x of v.tahlil || []) for (const k of Object.keys(TAHLIL)) if (x[k] != null && x[k] !== '') saglik.push([x.t, TAHLIL[k].ad, +x[k], TAHLIL[k].birim, tahlilDegerlendir(k, x[k], s.profil.cinsiyet)?.ad || '']);
  saglik.splice(1, saglik.length - 1, ...saglik.slice(1).sort((a, b) => a[0].localeCompare(b[0])));
  return { 'kiloa-tarti.csv': csvYap(tarti), 'kiloa-olculer.csv': csvYap(olcu), 'kiloa-gunluk.csv': csvYap(gunluk), 'kiloa-saglik.csv': csvYap(saglik), 'kiloa-giysi-olculeri.csv': csvYap(giysiCsvSatirlari(s)) };
}
