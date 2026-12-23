// "Nasıl yapılır?" (24 Aralık, kullanıcı: "Uygulamaya nasıl yapılır kartı ile anlatabilirsin ... butona basıldığında bir kez
// açılır anlatım bağlama bitince gider", "Huawei içinde yap bunu"): resimli, kart kart anlatım. O saat ilk seçildiğinde bir
// kez kendiliğinden açılır (js/saatEkran.js saatKur.nasil), sonra yalnız "Nasıl yapılır?" ile. Her kart tek dokunuştur:
// çizilmiş telefonda basılacak yer yanar. Ekranlar temsilidir; gerçek ekran görüntüsü ve marka logosu kullanılmaz.
import { sayfaAc, esc, ikon, azHareket } from './ui.js';
import { yonlendir } from './yonlendir.js';
import { KESTIRME } from './appleVeri.js';
import { stil } from './saatEkran.js';

const RENK = { huawei: '#E2504F', samsung: '#2F7FEA', xiaomi: '#EE8A1C', google: '#24A563', garmin: '#2F7FEA', amazfit: '#7B55F0', apple: '#E85478', diger: '#20A866' };
const BASLIK = { huawei: 'Huawei’yi bağla', samsung: 'Samsung’u bağla', xiaomi: 'Xiaomi’yi bağla', google: 'Google Health’i bağla', garmin: 'Garmin’i bağla', amazfit: 'Amazfit’i bağla', apple: 'Apple Watch’unu bağla' };
const YOL_BASLIK = { dosya: 'Dosyayla al', healthsync: 'Health Sync ile', telefon: 'Telefonunun sayacı', kestirme: 'Kestirmeyle al' };
// Kart: { b: başlık (tek dokunuş), a: açıklama, uyg: ekranın adı, tur, l: satırlar, h: yanan satır, eylem?: { ad, git | yol | adres } }
const izin = { b: 'Kiloa’da İzin ver’e dokun', a: 'Açılan pencerede Tümüne izin ver’i seç.', uyg: 'Health Connect', tur: 'anahtar', l: ['Tümüne izin ver', 'Adım', 'Uyku', 'Nabız'], h: 0 };
// Tek uygulama içi menü yolu: her menü adı bir kart
const menu = (uyg, git, yol, son) => yol.map((ad, i) => ({ b: `“${ad}”${i === 0 ? ' ile başla' : ' satırına dokun'}`, a: i === yol.length - 1 ? son : i === 0 ? `${uyg} uygulamasında.` : '', uyg, tur: 'liste', l: komsu(ad), h: 1, ...(i === 0 ? { eylem: { ad: 'Uygulamayı aç', git } } : {}) }));
const komsu = (ad) => ['', ad, ''];

const APPLE_DOSYA = [
  { b: 'iPhone’unda Sağlık’ı aç', a: 'Sağ üstteki resmine dokun.', uyg: 'Sağlık', tur: 'profil', l: ['Uyku', 'Nabız', 'Adım'] },
  { b: 'En altta Dışa Aktar’a dokun', a: 'Tam adı “Tüm Sağlık Verilerini Dışa Aktar”. Hazırlanması birkaç dakika sürebilir.', uyg: 'Profil', tur: 'liste', l: ['', '', 'Tüm Sağlık Verilerini Dışa Aktar'], h: 2 },
  { b: 'Dosyalar’a Kaydet’i seç', a: '', uyg: 'Paylaş', tur: 'liste', l: ['', 'Dosyalar’a Kaydet', ''], h: 1 },
  { b: 'Dosyayı Kiloa’da seç', a: 'ZIP’i açman gerekmez. Dosya telefonundan çıkmaz.', uyg: 'Kiloa', tur: 'dosya', l: ['dışa aktarılan.zip'], eylem: { ad: 'Dosyayı seç', yol: 'dosya' } },
];
export const ANLATIM = {
  huawei: () => [
    { b: 'Huawei Health’i aç, ekranı aşağı çek', a: 'Saatin eşitlensin, dünkü uykun görünsün.', uyg: 'Huawei Health', tur: 'cek', l: ['Uyku', 'Adım', 'Nabız'], eylem: { ad: 'Huawei Health’i aç', git: 'huaweiHealth' } },
    { b: 'Sağ altta Ben’e dokun', a: '', uyg: 'Huawei Health', tur: 'sekme', l: ['Sağlık', 'Egzersiz', 'Cihazlar', 'Ben'], h: 3 },
    { b: 'Gizlilik yönetimi’ne gir', a: 'Görmüyorsan önce Ayarlar’a bak.', uyg: 'Ben', tur: 'liste', l: ['', 'Gizlilik yönetimi', ''], h: 1 },
    { b: 'Veri paylaşımı ve yetkilendirme’ye gir', a: '', uyg: 'Gizlilik yönetimi', tur: 'liste', l: ['', 'Veri paylaşımı ve yetkilendirme', ''], h: 1 },
    { b: 'Health Connect’i aç', a: 'Bütün verilere izin ver. Listede yoksa Huawei onu telefonuna açmamıştır, başka yoldan alırız.', uyg: 'Veri paylaşımı', tur: 'anahtar', l: ['', 'Health Connect', ''], h: 1, eylem: { ad: 'Listede yok', yol: 'yollar', soluk: true } },
    izin,
  ],
  'huawei:healthsync': () => [
    { b: 'Health Sync’i kur', a: 'Huawei verisini telefonuna o taşır. İlk hafta deneme, sonra ücretli.', uyg: 'Play Store', tur: 'magaza', l: ['Health Sync'], eylem: { ad: 'Health Sync’i aç', git: 'healthSync' } },
    { b: 'Kaynak: Huawei Health', a: 'Huawei hesabını sorar, girip onayla.', uyg: 'Health Sync', tur: 'secim', l: ['Huawei Health', 'Samsung Health', 'Garmin'], h: 0 },
    { b: 'Hedef: Health Connect', a: 'Google Fit’i seçme, kapanıyor.', uyg: 'Health Sync', tur: 'secim', l: ['Google Fit', 'Health Connect'], h: 1 },
    { b: 'Adım, uyku ve nabzı aç', a: '', uyg: 'Health Sync', tur: 'anahtar', l: ['Adım', 'Uyku', 'Nabız'], h: -1 },
    { b: 'Pilini “Kısıtlanmamış” yap', a: 'Yoksa telefon Health Sync’i uyutur, veri gelmez.', uyg: 'Pil', tur: 'secim', l: ['Kısıtlanmamış', 'En iyi duruma getirilmiş', 'Kısıtlı'], h: 0, eylem: { ad: 'Pil ayarını aç', git: 'pil' } },
    izin,
  ],
  'huawei:dosya': () => [
    { b: 'Huawei hesabında Gizlilik merkezi’ne gir', a: 'Huawei Health’te Ben, en üstte adın. Menünün adı biraz farklı olabilir.', uyg: 'HUAWEI ID', tur: 'liste', l: ['', 'Gizlilik merkezi', ''], h: 1, eylem: { ad: 'Huawei Health’i aç', git: 'huaweiHealth' } },
    { b: 'Verilerini iste’ye dokun', a: '', uyg: 'Gizlilik merkezi', tur: 'liste', l: ['', 'Verilerini iste', ''], h: 1 },
    { b: 'Yalnız Sağlık’ı seç', a: 'Dosyaya bir parola koymanı ister, onu unutma.', uyg: 'Verilerini iste', tur: 'anahtar', l: ['Sağlık', 'Galeri', 'Cihazlarım'], h: 0 },
    { b: 'Hazır olunca indir', a: 'Birkaç gün sürebilir. Sonra dosyayı burada seç.', uyg: 'Kiloa', tur: 'dosya', l: ['Huawei dosyası.zip'], eylem: { ad: 'Dosyayı seç', yol: 'dosya' } },
  ],
  samsung: () => menu('Samsung Health', 'samsung', ['Ayarlar', 'Health Connect', 'Uygulama izinleri', 'Samsung Health'], 'Bütün verilere izin ver.').concat(izin),
  xiaomi: () => menu('Mi Fitness', 'xiaomi', ['Profil', 'Ayarlar', 'Health Connect'], 'Aç ve bütün verilere izin ver.').concat(izin),
  google: () => menu('Google Health', 'google', ['Bağlantılar', 'İş ortağı uygulamalar'], 'Eşitlemeyi kur, bütün verilere izin ver.').concat(izin),
  garmin: () => menu('Garmin Connect', 'garmin', ['Menü', 'Ayarlar', 'Bağlı uygulamalar', 'Health Connect'], 'Aç ve bütün verilere izin ver.').concat(izin),
  amazfit: () => menu('Zepp', 'amazfit', ['Profil', 'Üçüncü taraf hesap bağlama', 'Health Connect'], 'Aç ve bütün verilere izin ver.').concat(izin),
  diger: () => [{ b: 'Saatinin uygulamasında Health Connect’i ara', a: 'Çoğunda Ayarlar’da ya da Veri paylaşımı’nda durur.', uyg: 'Saatinin uygulaması', tur: 'liste', l: ['', 'Health Connect', ''], h: 1 }, { b: 'Bütün verileri aç', a: 'En az adım ve uykuyu.', uyg: 'Health Connect', tur: 'anahtar', l: ['Adım', 'Uyku', 'Nabız'], h: -1 }, izin],
  // Bütün markalarda: telefonun kendi adım sayacı
  telefon: () => [
    { b: 'Telefonun yanındayken adımını sayar', a: 'Uyku ve nabız gelmez, onları elle yazabilirsin.', uyg: 'Kiloa', tur: 'sayac', l: ['Adım'] },
    { b: 'Sorunca izin ver', a: '', uyg: 'Kiloa', tur: 'secim', l: ['İzin ver', 'İzin verme'], h: 0, eylem: { ad: 'Saymaya başla', yol: 'telefon' } },
  ],
  'apple:kestirme': () => (KESTIRME.url ? ANLATIM.apple() : [
    { b: 'Kiloa kestirmesini bir kez kur', a: 'Kurması uzun, adımları sırayla göstereceğiz.', uyg: 'Kestirmeler', tur: 'liste', l: ['', 'Kiloa', ''], h: 1 },
    { b: 'Her gün kestirmeye dokun', a: 'Verin panoya kopyalanır.', uyg: 'Kestirmeler', tur: 'dugme', l: ['Kiloa'] },
    { b: 'Kiloa’da Yapıştır’a dokun', a: 'iPhone sorunca İzin Ver’i seç.', uyg: 'Kiloa', tur: 'dugme', l: ['Yapıştır'], eylem: { ad: 'Kuruluma geç', yol: 'kestirme' } },
  ]),
  'apple:dosya': () => APPLE_DOSYA,
  apple: () => (KESTIRME.url ? [
    { b: 'Kiloa kestirmesini ekle', a: 'Bir kez. Kestirmeler açılınca Kestirme Ekle’ye dokun.', uyg: 'Kestirmeler', tur: 'dugme', l: ['Kestirme Ekle'], eylem: { ad: 'Kestirmeyi ekle', adres: KESTIRME.url } },
    { b: 'Kestirmeyi çalıştır', a: 'Sorunca Her Zaman İzin Ver’i seç. Verin panoya kopyalanır.', uyg: 'Kestirmeler', tur: 'secim', l: ['Her Zaman İzin Ver', 'Bir Kez İzin Ver'], h: 0 },
    { b: 'Kiloa’da Yapıştır’a dokun', a: 'iPhone sorunca İzin Ver’i seç.', uyg: 'Kiloa', tur: 'dugme', l: ['Yapıştır'], eylem: { ad: 'Verimi al', yol: 'kestirme' } },
  ] : APPLE_DOSYA),
};
/** Saf: marka (yoluyla) → kart listesi */
export const anlatimKartlari = (m) => ((m?.yolId && (ANLATIM[`${m.id}:${m.yolId}`] || ANLATIM[m.yolId])) || ANLATIM[m?.id] || ANLATIM.diger)();

// ---------- Çizim: telefon ekranı
const bos = '<i class="ny-bos"></i>';
const satir = (x, yan, sag = '') => `<div class="ny-satir${yan ? ' yan' : ''}">${x ? `<span>${esc(x)}</span>${sag}` : bos}</div>`;
const parmak = '<b class="ny-parmak"></b>';
const anahtar = (acik) => `<em class="ny-anahtar${acik ? ' acik' : ''}"></em>`;
function ekran(k) {
  const l = k.l || [], yan = (i) => k.h === -1 || k.h === i;
  if (k.tur === 'cek') return `<div class="ny-cek">${ikon('yenile', 'k')}${parmak}</div><div class="ny-karolar">${l.map((x) => `<div><span>${esc(x)}</span></div>`).join('')}</div>`;
  if (k.tur === 'sekme') return `<div class="ny-karolar">${bos.repeat(3)}</div><div class="ny-sekmeler">${l.map((x, i) => `<span class="${yan(i) ? 'yan' : ''}"><u></u>${esc(x)}${yan(i) ? parmak : ''}</span>`).join('')}</div>`;
  if (k.tur === 'anahtar') return l.map((x, i) => satir(x, yan(i), x ? anahtar(yan(i) || k.h === 0) + (i === Math.max(0, k.h) ? parmak : '') : '')).join('');
  if (k.tur === 'secim') return l.map((x, i) => satir(x, yan(i), `<em class="ny-daire${yan(i) ? ' acik' : ''}"></em>${yan(i) ? parmak : ''}`)).join('');
  if (k.tur === 'magaza') return `<div class="ny-magaza"><u></u><span>${esc(l[0])}</span></div><div class="ny-dugme yan">Yükle${parmak}</div>`;
  if (k.tur === 'sayac') return `<div class="ny-sayac"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="48"/><circle cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="68 100" transform="rotate(-90 60 60)"/></svg><b>6.120</b></div>`;
  if (k.tur === 'dugme') return `<div class="ny-dugme yan">${esc(l[0])}${parmak}</div>`;
  if (k.tur === 'dosya') return `<div class="ny-dosya yan"><u>ZIP</u><span>${esc(l[0])}</span>${parmak}</div>`;
  if (k.tur === 'profil') return `<div class="ny-profil"><u class="yan"></u>${parmak}</div>${l.map((x) => satir(x, false)).join('')}`;
  return l.map((x, i) => satir(x, yan(i), yan(i) ? ikon('sag', 'k') + parmak : '')).join('');
}
const kart = (k, i, n) => `<article class="ny-kart" aria-label="${i + 1} / ${n}">
  <div class="ny-telefon" aria-hidden="true"><div class="ny-ekran"><b class="ny-ad">${esc(k.uyg)}</b>${ekran(k)}</div></div>
  <h3>${esc(k.b)}</h3>${k.a ? `<p>${esc(k.a)}</p>` : ''}
  ${k.eylem && i < n - 1 ? `<button type="button" class="dugme ${k.eylem.soluk ? 'hayalet' : 'ikincil-d'}" data-ny-eylem="${i}">${esc(k.eylem.ad)}</button>` : ''}
</article>`;

/** yolSec(id): anlatımdan başka yola geçiş ('yollar': öteki yolların listesi, 'dosya', 'kestirme'); açan ekran verir */
export function nasilAc(m, { yolSec = () => {}, baslangic = 0 } = {}) {
  stil();
  const l = anlatimKartlari(m), n = l.length;
  const { sayfa, kapat } = sayfaAc({
    baslik: YOL_BASLIK[m.yolId] || BASLIK[m.id] || 'Saatini bağla',
    sinif: 'tam-boy ny', icerik: `<div class="ny-serit" tabindex="0">${l.map((k, i) => kart(k, i, n)).join('')}</div>
      ${m.yolId === 'dosya' ? '<button type="button" class="ny-hazir" data-ny-hazir>Dosyam hazır</button>' : ''}<p class="ny-not">Ekranlar temsilidir.</p>
      <div class="eylem-alt ny-alt"><span class="ny-noktalar" aria-hidden="true">${l.map(() => '<i></i>').join('')}</span><button type="button" class="dugme" data-ny-ileri>Devam</button></div>`,
  });
  sayfa.style.setProperty('--ny', m.yolId === 'telefon' ? RENK.diger : RENK[m.id] || RENK.diger);
  const serit = sayfa.querySelector('.ny-serit'), nokta = [...sayfa.querySelectorAll('.ny-noktalar i')], ileri = sayfa.querySelector('[data-ny-ileri]');
  let i = 0;
  const isle = () => { nokta.forEach((x, j) => x.classList.toggle('simdi', j === i)); ileri.textContent = i < n - 1 ? 'Devam' : l[i].eylem?.ad || 'Anladım'; };
  const git = (j, yumusak = true) => { i = Math.max(0, Math.min(n - 1, j)); serit.scrollTo({ left: serit.clientWidth * i, behavior: yumusak && !azHareket() ? 'smooth' : 'auto' }); isle(); };
  serit.addEventListener('scroll', () => { const j = Math.round(serit.scrollLeft / Math.max(1, serit.clientWidth)); if (j !== i) { i = j; isle(); } }, { passive: true });
  serit.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); git(i + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); git(i - 1); } });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-ny-hazir]')) { kapat(); setTimeout(() => yolSec('dosya'), 260); return; }
    const son = e.target.closest('[data-ny-ileri]') && i === n - 1; // son kartın işi alttaki büyük düğmededir
    if (e.target.closest('[data-ny-ileri]') && !son) { git(i + 1); return; }
    const x = son ? l[i].eylem : l[e.target.closest('[data-ny-eylem]')?.dataset.nyEylem]?.eylem;
    if (!x) { if (son) kapat(); return; }
    if (x.git) yonlendir(x.git);
    else if (x.adres) window.open(x.adres, '_blank', 'noopener');
    else { kapat(); setTimeout(() => yolSec(x.yol), 260); }
  });
  requestAnimationFrame(() => git(baslangic, false));
  return { sayfa, git };
}
