// Z2 (ANA_PLAN §3.1): İlerleme sekmeleri. Sekme çubuğu (Özet, Kilo, Beslenme, Vücut), seçimin hatırlanması, hangi kartın
// hangi sekmede durduğu ve yalnız sekmelerle gelen yeni kartlar: Özet'in kilo kartı (Bugün kartı kuralı), hedefe yolculuk
// şeridi (Y-01), "Bu hafta" üç kutu, Beslenme'nin protein ortalaması, Vücut'un ölçü değişim rozeti (Ö-07) ve paylaşılabilir
// hafta kartı (Ö-05). Var olan kartların içeriği js/views/ilerleme.js'te kalır; bu dosya yalnız yerleşim ve yeni kartlar.
import { store, anahtar, gunEkle } from './store.js';
import { kiloOzeti, gunToplam, trend } from './calc.js';
import { kiloMetinleri, kiloCipi, miniBolge, tartiNoktalari, grafikYerlestir } from './charts.js';
import { simgeKutusu } from './simgeler.js';
import { BOLGELER } from './content.js';
// 119/ilerleme: (?) düğmeleri kaldırıldı (açıklama sekme başındaki tek "sor" girişiyle asistanda); "Bu hafta" kutularında
// yedi günlük küçük çubuklar
import { inisCizgisi } from './ilerlemeGrafik.js';
import { ikon, esc, sayi, ondalikSabit, mezura, isaretli, sayfaAc, gunKisa, anlatDugmesi } from './ui.js';

export const SEKMELER = [
  { id: 'ozet', ad: 'Özet' },
  { id: 'kilo', ad: 'Kilo' },
  { id: 'beslenme', ad: 'Beslenme' },
  { id: 'vucut', ad: 'Vücut' },
];
const IDLER = SEKMELER.map((x) => x.id);
export const sekmeGecerli = (id) => IDLER.includes(id);

// Seçim küçük JSON olarak store'da durur (s.ilerlemeSekme); bozuk ya da eski değer Özet'e döner
export const sekmeOku = (s = store.get()) => (sekmeGecerli(s?.ilerlemeSekme) ? s.ilerlemeSekme : 'ozet');
export function sekmeYaz(id) {
  if (!sekmeGecerli(id) || store.get().ilerlemeSekme === id) return false;
  store.sessiz((s) => { s.ilerlemeSekme = id; });
  return true;
}

// Yapışkan segment: ortak .bolumlu bileşeni (mevcut segment), sekme rolleriyle
export function sekmeCubugu(secili) {
  return `<div class="ilerleme-sekmeler" data-ilerleme-sekmeler>
    <div class="bolumlu" role="tablist" aria-label="İlerleme bölümleri">${SEKMELER.map((x) => `<button type="button" class="cip" role="tab" id="il-sekme-${x.id}" aria-controls="il-panel" data-ilerleme-sekme="${x.id}" aria-selected="${x.id === secili}" aria-pressed="${x.id === secili}">${x.ad}</button>`).join('')}</div>
  </div>`;
}

// Hangi kart hangi sekmede (sıra ANA_PLAN §3.1). k: { adı: html }; boş kart atlanır.
// Özet'te koçun notu en çok bir tanedir: plato varsa o, yoksa haftalık içgörü; plato Özet'i aldıysa içgörü Beslenme'ye iner.
export const SEKME_KARTLARI = {
  ozet: ['kiloOzet', 'yolculuk', 'kocNotu', 'buHafta', 'tutarlilik', 'rozet'], // 1202: tutarlılık oranı ve kayıt takvimi (js/kayitTakvim.js)
  kilo: ['kilo', 'harcama', 'uykuTarti', 'tarti'], // Diyetisyen denetimi: uyku ve tartı
  beslenme: ['kalori', 'denge', 'tabak', 'protein', 'cesitlilik', 'icgoruBeslenme', 'cay'], // Diyetisyen denetimi: tabak ve çeşitlilik
  vucut: ['olcuRozet', 'olcu', 'nsv', 'kas', 'beden', 'hareket'],
};
export function sekmeIcerigi(sekme, k) {
  return (SEKME_KARTLARI[sekme] || SEKME_KARTLARI.ozet).map((ad) => k[ad] || '').join('');
}
export function kocNotlari(plato, icgoru) {
  return plato ? { kocNotu: plato, icgoruBeslenme: icgoru } : { kocNotu: icgoru, icgoruBeslenme: '' };
}

// ---------- Özet: kilo kartı (Bugün kartı kuralı, İnceleme 3 madde 3; ortak kural calc.js kiloOzeti) ----------
// İlk hafta tartı noktaları ve "ilk tartıdan" farkı; sonra büyük sayı, haftalık değişim çipi ve son 30 günün küçük çizgisi.
// "Grafik" Kilo sekmesine geçer.
export function kiloOzetKarti(s = store.get(), bugun = anahtar()) {
  const kOz = kiloOzeti(s, { bugun });
  const km = kiloMetinleri(kOz);
  const bugunTarti = s.tarti.find((x) => x.t === bugun);
  // "Ufuk" (22 Aralık): Özet'in sahnesi. Büyük söz son tartı; altında trend çizgisi sahnenin alt kenarı olur (kiloOzetCiz)
  return `
    <section class="kilo-kart ozet-kilo gok genis${kOz?.ilkHafta ? ' ilk-hafta' : ''}" data-gok="inis" data-tur="kilo-ozet">
      <div class="inis-ust">
      ${kOz ? `
        <div class="kilo-ana">
          <div><div class="kutu-deger">${km.deger}<span class="birim">kg</span></div>
            <div class="kutu-not">${km.alt}</div></div>
          ${kOz.ilkHafta ? '' : `<div class="kilo-sag">${kiloCipi(km)}</div>`}
        </div>` : '<p>İlk tartını gir.</p>'}
        <div class="inis-eylem"><button type="button" class="sahne-dugme kilo-tarti" data-tarti${bugunTarti ? ` aria-label="Bugün ${ondalikSabit(bugunTarti.kg)} kg, düzenle"` : ''}>${ikon('terazi', 'k')} ${bugunTarti ? 'Düzenle' : 'Tartı'}</button><button type="button" class="sahne-dugme" data-ilerleme-sekme="kilo">Grafik</button>${kOz ? anlatDugmesi('trend', 'Trend', 'sag') : ''}</div>
      </div>
      ${kOz ? (kOz.ilkHafta ? `<div class="kilo-noktalar" data-ozet-noktalar></div><p class="kucuk kilo-not">${km.not}</p>` : '<div class="inis-kap" data-ozet-inis></div>') : ''}
    </section>`;
}
export function kiloOzetCiz(kok, s = store.get(), bugun = anahtar()) {
  const kOz = kiloOzeti(s, { bugun });
  const inis = kok.querySelector?.('[data-ozet-inis]');
  if (inis && kOz) grafikYerlestir(inis, (w) => inisCizgisi({ noktalar: kOz.noktalar, yAralik: kOz.yAralik, genislik: w, etiket: `Son 30 gün: ${kiloMetinleri(kOz).etiket}` }));
  const el = kok.querySelector?.('[data-ozet-noktalar]');
  if (!el) return;
  if (kOz?.ilkHafta) grafikYerlestir(el, (w) => tartiNoktalari(kOz.noktalar, { yAralik: kOz.yAralik, genislik: w, yukseklik: 52, etiket: kiloMetinleri(kOz).etiket, renk: 'var(--mezura-kenar)' }));
}

// ---------- Özet: hedefe yolculuk (Y-01) ----------
// Başlangıç → şimdi → hedef ilerleme şeridi (hedefKutulari dili: soluk kutu = yolun tamamı, içinde dolum, "şimdi" işareti)
// ve tek satır tarih. Şelale çubuk yok. Ayrıntı (senaryolar, bakım kalorisi) (?) kartında (sozluk-yolculuk).
export function yolculukKarti({ bas, simdi, hedef, tarihMetni }) {
  const yol = bas && hedef < bas;
  const oran = yol && simdi != null ? Math.max(0, Math.min(1, (bas - simdi) / (bas - hedef))) : 0;
  const yuzde = (oran * 100).toFixed(1);
  return `
    <section class="kart yolculuk-kart" data-tur="yolculuk">
      <div class="kart-bas"><h2>Hedefe yolculuk</h2>${yol ? anlatDugmesi('yolculuk', 'Hedefe yolculuk') : ''}${yol ? `<span class="sag yol-oran"><b>%${sayi(oran * 100)}</b></span>` : ''}</div>
      ${yol ? `
      <div class="yol-serit" role="img" aria-label="Başlangıç ${ondalikSabit(bas)} kg, şimdi ${simdi != null ? ondalikSabit(simdi) : '—'} kg, hedef ${ondalikSabit(hedef)} kg; yolun yüzde ${sayi(oran * 100)}'i">
        <div class="ys-kutu"><i class="ys-dolu" style="width:${yuzde}%"></i><span class="ys-simdi" style="left:${yuzde}%"></span></div>
        <div class="ys-uclar" aria-hidden="true">
          <span>Başlangıç<b>${ondalikSabit(bas)} kg</b></span>
          <span class="ys-orta">Şimdi<b>${simdi != null ? ondalikSabit(simdi) : '—'} kg</b></span>
          <span class="ys-son">Hedef<b>${ondalikSabit(hedef)} kg</b></span>
        </div>
      </div>` : ''}
      <p class="yol-varis">${tarihMetni}</p>
    </section>`;
}

// ---------- Özet: "Bu hafta" üç kutu ----------
// Pencere: bugün dahil son 7 gün. Kayıt günü 7 günün hepsinden sayılır; ortalamalara biten günler girer (bugün, günü
// tamamlamadıysan girmez; yarım gün ortalamayı düşürmesin). Tahmini (sonradan doldurulan) günler kaloriye girmez.
export function buHaftaVerisi(s = store.get(), bugun = anahtar()) {
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6));
  const bitti = (a) => a !== bugun || !!s.gunler[a]?.tamam;
  const kayitGun = gunler.filter((a) => gunToplam(a).kayit > 0).length;
  const kal = gunler.filter((a) => bitti(a) && gunToplam(a).kayit > 0 && !s.gunler[a]?.tahmini).map((a) => gunToplam(a).k);
  const adim = gunler.filter((a) => bitti(a) && (s.gunler[a]?.adim || 0) > 0).map((a) => s.gunler[a].adim);
  const ort = (l) => (l.length ? l.reduce((t, x) => t + x, 0) / l.length : null);
  // 119/ilerleme: kutulardaki küçük çubuklar için günlük değerler (eski günden bugüne; ortalamaya girmeyen gün 0)
  const gunluk = {
    kalori: gunler.map((a) => (bitti(a) && !s.gunler[a]?.tahmini ? gunToplam(a).k : 0)),
    adim: gunler.map((a) => (bitti(a) ? s.gunler[a]?.adim || 0 : 0)),
    kayit: gunler.map((a) => gunToplam(a).kayit > 0),
  };
  return { kayitGun, kalori: ort(kal), kaloriGun: kal.length, adim: ort(adim), adimGun: adim.length, gunluk };
}
// "Ufuk" (22 Aralık): üç kutu yerine tek hikâye. Üstte seçili ölçünün büyük sayısı ve hedefe göre tek cümle, ortada yedi
// günün sütunları (hedef çizgisi hepsinin üstünden geçer), altta ölçü seçimi: Kalori, Adım, Kayıt. Seçim ekran açık
// kaldıkça hatırlanır (haftaOlcusu). hedef: { kalori, adim } (yoksa çizgi ve cümle yok: öğrenme haftası, kayıt modu).
export const HAFTA_OLCULERI = ['kalori', 'adim', 'kayit'];
let haftaOlcusu = 'kalori';
export const haftaOlcusuYaz = (o) => { if (HAFTA_OLCULERI.includes(o)) haftaOlcusu = o; };
export function buHaftaKarti(v, { paylas = true, hedef = {}, bugun = anahtar() } = {}) {
  const g = v.gunluk, gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6));
  const fark = (ort, h, alti, ustu) => (ort == null || !h ? '' : Math.abs(ort - h) < h * 0.03 ? 'Tam hedefinde' : `Hedefin ${sayi(Math.abs(ort - h))} ${ort < h ? alti : ustu}`);
  const O = {
    kalori: { ad: 'Kalori', deger: v.kalori != null ? sayi(v.kalori) : '—', birim: 'kcal', soz: fark(v.kalori, hedef.kalori, 'altında', 'üstünde'), d: g.kalori, h: hedef.kalori },
    adim: { ad: 'Adım', deger: v.adim != null ? sayi(v.adim) : '—', birim: 'adım', soz: fark(v.adim, hedef.adim, 'altında', 'üstünde'), d: g.adim, h: hedef.adim },
    kayit: { ad: 'Kayıt', deger: `${v.kayitGun}/7`, birim: 'gün', soz: v.kayitGun === 7 ? 'Hiç gün atlamadın' : '', d: g.kayit.map((k) => (k ? 1 : 0)), h: null },
  };
  const panel = (id) => {
    const o = O[id], tavan = Math.max(...o.d, o.h || 0, 1) * (o.h ? 1.04 : 1), yuz = (x) => Math.round((x / tavan) * 100);
    return `<div class="bh-panel" data-bh-panel="${id}"${id === haftaOlcusu ? '' : ' hidden'}>
        <p class="bh-soz"><b>${o.deger}</b><span>${o.birim}${o.soz ? `<small>${o.soz}</small>` : ''}</span></p>
        <div class="bh-sutunlar ${id}" role="img" aria-label="${esc(`${o.ad}, son 7 gün: ${o.d.map((x, i) => `${gunKisa(gunler[i])} ${id === 'kayit' ? (x ? 'var' : 'yok') : sayi(x)}`).join(', ')}`)}"${o.h ? ` style="--hedef:${yuz(o.h)}%"` : ''}>${o.d.map((x, i) => `<span class="${[x ? 'd' : '', o.h && x >= o.h ? 'tam' : '', i === 6 ? 'simdi' : ''].filter(Boolean).join(' ')}"><i style="--h:${x ? Math.max(9, yuz(x)) : 0}%;--i:${i}"></i></span>`).join('')}</div>
      </div>`;
  };
  return `
    <section class="kart genis bu-hafta" data-tur="bu-hafta">
      <div class="kart-bas"><h2>Bu hafta</h2>${paylas ? `<button type="button" class="ikon-dugme sag bh-paylas-d" data-hafta-paylas aria-label="Haftayı paylaş">${ikon('paylas', 'k')}</button>` : ''}</div>
      ${HAFTA_OLCULERI.map(panel).join('')}
      <div class="bh-gunadi" aria-hidden="true">${gunler.map((t, i) => `<span${i === 6 ? ' class="simdi"' : ''}>${gunKisa(t)}</span>`).join('')}</div>
      <div class="bh-secim" role="group" aria-label="Ölçü">${HAFTA_OLCULERI.map((id) => `<button type="button" class="${id}" data-bh="${id}" aria-pressed="${id === haftaOlcusu}">${O[id].ad}<b>${O[id].deger}</b></button>`).join('')}</div>
    </section>`;
}
// Dokununca kart yeniden çizilmeden panel değişir
export function haftaOlcusuSec(dugme) {
  const kart = dugme.closest('.bu-hafta'), id = dugme.dataset.bh;
  haftaOlcusuYaz(id);
  for (const p of kart.querySelectorAll('[data-bh-panel]')) p.hidden = p.dataset.bhPanel !== id;
  for (const b of kart.querySelectorAll('[data-bh]')) b.setAttribute('aria-pressed', b === dugme);
}

// ---------- Beslenme: protein ortalaması ----------
// Son 7 günün kayıtlı günleri (bugün hariç, günü tamamlamadıysan); hedef plan() proteini.
export function proteinOrtalamasi(s = store.get(), bugun = anahtar()) {
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)).filter((a) => (a !== bugun || s.gunler[a]?.tamam) && gunToplam(a).kayit > 0 && !s.gunler[a]?.tahmini);
  return { ort: gunler.length ? gunler.reduce((t, a) => t + gunToplam(a).p, 0) / gunler.length : null, gun: gunler.length };
}
export function proteinKarti({ ort, gun }, hedef, dagilim = '') {
  return `
    <section class="kart protein-kart" data-tur="protein-ort">
      <div class="pk-bas"><h2>${simgeKutusu('protein', 32)}Protein ortalaması</h2>${ort != null ? `<span class="mini"><b>${sayi(ort)}</b> / ${sayi(hedef)} g</span>` : ''}</div>
      ${ort != null ? `${mezura({ deger: ort, hedef, yazi: false, birim: 'g protein', konu: 'protein', etiketAd: `Günlük protein ortalaması ${sayi(ort)} g, hedef ${sayi(hedef)} g` })}
      <p class="ikincil kucuk pk-not">${gun} gün ort.</p>${dagilim}` :'<p class="ikincil">Öğün yazdıkça günlük ortalaman burada.</p>'}
    </section>`;
}

// ---------- Vücut: ölçü değişim rozeti (Ö-07) ----------
// İkinci ölçüsü olan her bölge: ad, son 4 ölçünün küçük çizgisi ve "ilk ölçümden" farkı (çip). Satıra dokununca alttaki
// ölçü değişimi grafiği o bölgeye geçer. Kayıt modunda (hamilelik / emzirme) gösterilmez: bel ve karın büyümesi beklenir.
export function olcuDegisimleri(s = store.get()) {
  return BOLGELER.map((r) => {
    const l = (s.olcum || []).filter((o) => o[r.id] != null).map((o) => o[r.id]);
    return l.length >= 2 ? { id: r.id, ad: r.ad, fark: Math.round((l.at(-1) - l[0]) * 10) / 10, son4: l.slice(-4) } : null;
  }).filter(Boolean);
}
// K8: önce en çok değişen 4 bölge, tamamı "Tümü" ile (sıra yine bölge sırası)
export const OLCU_ROZET_KISA = 4;
export function olcuRozetKarti(tumListe, { tum = false } = {}) {
  if (!tumListe.length) return '';
  const secili = new Set([...tumListe].sort((a, b) => Math.abs(b.fark) - Math.abs(a.fark)).slice(0, OLCU_ROZET_KISA).map((x) => x.id));
  const liste = tum ? tumListe : tumListe.filter((x) => secili.has(x.id));
  return `
    <section class="kart olcu-rozet-kart" data-tur="olcu-rozet">
      <div class="kart-bas">${simgeKutusu('olcu', 32)}<h2>İlk ölçümden bu yana</h2></div>
      <div class="liste">${liste.map((x) => `<button type="button" class="liste-ogesi olcu-satir" data-olcu-sec="${x.id}" aria-label="${esc(x.ad)}: ilk ölçümden ${isaretli(x.fark)} cm">
        <span class="esnek"><b>${esc(x.ad)}</b></span>
        ${miniBolge(x.son4, { renk: 'var(--g-bant)', genislik: 56, yukseklik: 22 })}
        <span class="rozet ${x.fark < 0 ? '' : 'notr'}">${x.fark ? `${isaretli(x.fark)} cm` : 'değişmedi'}</span></button>`).join('')}</div>
      ${tumListe.length > OLCU_ROZET_KISA ? `<button type="button" class="metin-dugme" style="margin-top:var(--b-1)" data-olcu-rozet-tum>${tum ? 'Daha az' : `Tümü (${tumListe.length})`}</button>` : ''}
    </section>`;
}

// ---------- Paylaşılabilir hafta kartı (Ö-05) ----------
// Mevcut paylaşım görseli (js/paylas.js ozetGorseli). Kilo trendi ve bel varsayılan olarak gizli; kullanıcı açarsa girer.
export function haftaPaylasVerisi(s = store.get(), bugun = anahtar(), pl = null) {
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, -1 - i)).reverse();
  const top = gunler.map((a) => gunToplam(a)).filter((t) => t.kayit > 0);
  const tr = trend(s.tarti.filter((x) => x.t <= bugun));
  const trDeger = (a) => { const l = tr.filter((x) => x.t <= a); return l.length ? l.at(-1).trend : null; };
  const t1 = trDeger(gunEkle(bugun, -1)), t0 = trDeger(gunEkle(bugun, -8));
  const bel = (s.olcum || []).filter((o) => o.bel);
  const adim = gunler.map((a) => s.gunler[a]?.adim || 0).filter((x) => x > 0);
  const tarih = (a) => new Date(a + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  return {
    aralik: `${tarih(gunler[0])} – ${tarih(gunler[6])}`, kayit: top.length,
    protein: top.length ? top.reduce((t, x) => t + x.p, 0) / top.length : 0, proteinHedef: pl?.protein || 0, hedef: pl?.hedef || 0,
    trend: t1 != null && t0 != null ? t1 - t0 : null, bel: bel.length >= 2 ? bel.at(-1).bel - bel[0].bel : null,
    adim: adim.length ? adim.reduce((t, x) => t + x, 0) / adim.length : null,
  };
}
export function haftaPaylasAc(veri) {
  sayfaAc({
    baslik: 'Haftayı paylaş',
    icerik: `<p class="ikincil">Görselde son 7 günün kaydı, protein ortalaman ve günlük hedefin olur. Yemek ayrıntısı olmaz.</p>
      <label class="kontrol-satir" style="margin-top:var(--b-4)"><input type="checkbox" data-paylas-kilo><span><b>Kilo trendini ve beli göster</b><span class="ikincil kucuk">Kapalıysa görselde kilo yok</span></span></label>
      <button type="button" class="dugme tam" style="margin-top:var(--b-4)" data-paylas-git>${ikon('paylas', 'k')} Görseli paylaş</button>`,
    onAc: (sayfa, kapat) => sayfa.querySelector('[data-paylas-git]').addEventListener('click', () => {
      const goster = sayfa.querySelector('[data-paylas-kilo]').checked;
      import('./paylas.js').then((m) => m.ozetPaylas({ ...veri, kiloGizli: !goster, ...(goster ? {} : { trend: null, bel: null }) })).finally(() => kapat());
    }),
  });
}
