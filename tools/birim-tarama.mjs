// Birim kuralı (KIMLIK.md): ekranda görünen her ölçü sayısı biriminiyle yazılır. Tarayıcıda çalışan denetim betiği:
// sayı gösteren öğelerde (kahraman, satır rakamı, ikili rakam, istatistik, mini sayaç …) rakamın yanında birim var mı?
// duman testi ve `node tools/birim-tarama.mjs` (ayrıntılı liste) kullanır.
export const SAYI_SECICI = '.kahraman-sayi, .buyuk-sayi, .orta-sayi, .satir-rakam, .sag-deger, .ikili-rakam b, .istatistik .deger, .mini, [data-say], .deger, .sayac-dugme b, .adimlayici b';
export const BIRIM = '(kcal|g|kg|cm|mg|ml|L|litre|bardak|adım|dk|dakika|saat|sa|sn|%|gün|hafta|ay|kez|tekrar|set|porsiyon|dilim|küp|top|adet|kase|avuç|yaş|bpm|atım|mmHg|mg/dL|U/L|mmol|kat|km|m|cm²|BKİ|puan|antrenman|kalem|öğün|tarif|ölçü|fotoğraf|rozet|delik|beden|kaşık)';
// Tarayıcıda: kök içinde birimsiz sayı içeren öğelerin listesi
export const TARAMA_JS = `(() => {
  const BIRIM = new RegExp('^\\\\s*[+−-]?[\\\\d.,]+\\\\s*([/–]\\\\s*[\\\\d.,]+\\\\s*)?' + ${JSON.stringify(BIRIM)} + '(?![\\\\p{L}])', 'u');
  const BAS = new RegExp('(^|\\\\s)' + ${JSON.stringify(BIRIM)} + '\\\\s+[\\\\d.,]+', 'u');
  const kotu = [];
  for (const e of document.querySelectorAll(${JSON.stringify(SAYI_SECICI)})) {
    if (!e.offsetParent || e.closest('svg, .gizli-metin, [data-birimsiz]')) continue;
    const k = e.nextElementSibling?.matches('.birim') ? ' ' + e.nextElementSibling.textContent : '';
    const t = (e.textContent + k).replace(/\\s+/g, ' ').trim();
    if (!/\\d/.test(t)) continue;
    // Her sayı grubunun ardından birim gelmeli ("1.112 kcal", "89 / 153 g", "%34,4", "7/7 gün")
    const parcalar = t.match(/[+−-]?%?[\\d.,]+(\\s*[\\/–]\\s*[\\d.,]+)?[^\\d]*/g) || [];
    const birimsiz = parcalar.filter((p) => !/^%/.test(p) && !BIRIM.test(p) && !/^[\\d.,]+\\s*:/.test(p));
    if (birimsiz.length && !BAS.test(t)) kotu.push((e.className || e.tagName).toString().split(' ')[0] + ': ' + t.slice(0, 70));
  }
  return kotu;
})()`;

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('birim-tarama.mjs')) {
  const { tarayiciAc, bekle } = await import('./tarayici.mjs');
  const t = await tarayiciAc({ genislik: 390, yukseklik: 844 });
  await t.git('/#/bugun'); await bekle(600);
  await t.js(`const { store } = await import('/js/store.js'); const m = await import('/js/demo.js'); const v = m.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; store.iceAktar(JSON.stringify(v));`);
  let toplam = 0;
  for (const r of ['bugun', 'ogunler', 'vucut', 'ilerleme', 'daha']) {
    await t.git(`/?b=${r}#/${r}`); await bekle(1100);
    const k = await t.js(`return ${TARAMA_JS}`);
    toplam += k.length;
    console.log(`${r}: ${k.length}`); for (const x of k) console.log('  ' + x);
  }
  await t.kapat();
  process.exit(toplam ? 1 : 0);
}
