// Tıklama turu (Prompt Q): her ana ekranda görünen her düğmeye bir kez basar; açılan sayfa/hikâye/turu kapatır,
// ekrana döner ve tarayıcı konsolundaki hataları toplar. Koyu, açık, %200 yazı ve tablet genişliğinde.
//   node tools/tiklama-turu.mjs            → özet; hata varsa çıkış kodu 1
import { tarayiciAc, bekle } from './tarayici.mjs';

const EKRANLAR = ['bugun', 'ogunler', 'vucut', 'ilerleme', 'daha'];
const DUZENLER = [
  { ad: 'koyu · telefon', g: 390, y: 844, tema: 'koyu' },
  { ad: 'açık · telefon', g: 390, y: 844, tema: 'acik' },
  { ad: '%200 yazı · telefon', g: 390, y: 844, tema: 'koyu', yazi: 2 },
  { ad: 'koyu · tablet', g: 1280, y: 800, tema: 'koyu', mobil: false },
];
// Dışarı çıkan ya da dosya/ağ isteyen denetimler: indirme, dosya seçici, güncelleme denetimi, kamera, dış bağlantılar
const ATLA = '[data-dosya], [data-ac="guncelle"], [data-ac="yedek"], [data-indir], [data-kamera], [data-foto="cek"], [data-cek], a[href^="http"], [download], input[type="file"]';

// Süzgeç: node tools/tiklama-turu.mjs 200 tablet → yalnızca adında bunlar geçen düzenler
const suzgec = process.argv.slice(2);
const sonuc = [];
let toplamHata = 0;
for (const d of DUZENLER.filter((x) => !suzgec.length || suzgec.some((s) => x.ad.includes(s)))) {
  const t = await tarayiciAc({ genislik: d.g, yukseklik: d.y, mobil: d.mobil !== false });
  await t.git('/#/bugun'); await bekle(600);
  const veriYukle = () => t.js(`const { store } = await import('/js/store.js'); const m = await import('/js/demo.js'); const v = m.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; v.profil.tema = '${d.tema}'; store.iceAktar(JSON.stringify(v));`);
  await veriYukle();
  await t.git('/?tur=1#/bugun'); await bekle(900);
  if (d.yazi) await t.js(`document.documentElement.style.fontSize = '${d.yazi * 100}%'`);
  const satir = { duzen: d.ad, basilan: 0, hata: [] };
  for (const ekran of EKRANLAR) {
    await t.js(`location.hash = '#/${ekran}'`); await bekle(700);
    const say = await t.js(`return [...document.querySelectorAll('#icerik button, #icerik a[href^="#"], #icerik [role="button"]')].filter((e) => e.offsetParent && !e.matches(${JSON.stringify(ATLA)})).length`);
    for (let i = 0; i < say; i++) {
      const once = t.hatalar.length;
      const ad = await t.js(`const l = [...document.querySelectorAll('#icerik button, #icerik a[href^="#"], #icerik [role="button"]')].filter((e) => e.offsetParent && !e.matches(${JSON.stringify(ATLA)}));
        const e = l[${i}]; if (!e || e.disabled) return null; const ad = (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40); e.scrollIntoView({ block: 'center' }); e.click(); return ad;`);
      if (ad == null) continue;
      satir.basilan++;
      await bekle(350);
      // Açılanları kapat: onay (vazgeç), hikâye, tur, alt sayfalar; sonra ekrana dön
      await t.js(`for (let k = 0; k < 4; k++) {
          document.querySelector('.onay-sayfa [data-onay="0"]')?.click();
          document.querySelector('.hikaye:not(.kapaniyor) .hk-kapat')?.click();
          document.querySelector('[data-tur-gec]')?.click();
          const s = [...document.querySelectorAll('.sayfa-arka .sayfa [data-kapat]')].at(-1); if (s) s.click();
          await new Promise((r) => setTimeout(r, 120));
        }
        if (location.hash.split('?')[0] !== '#/${ekran}') location.hash = '#/${ekran}';`);
      await bekle(250);
      for (const h of t.hatalar.slice(once)) satir.hata.push(`${ekran} · "${ad}": ${String(h).split('\n')[0].slice(0, 160)}`);
    }
    // Tıklamalar veriyi değiştirebilir (su, görev işareti …): her ekrandan sonra demo veriye dön
    await veriYukle(); await bekle(300);
  }
  toplamHata += satir.hata.length;
  sonuc.push(satir);
  console.log(`${d.ad}: ${satir.basilan} dokunuş, ${satir.hata.length} konsol hatası`);
  for (const h of satir.hata.slice(0, 12)) console.log('  ✗ ' + h);
  await t.kapat();
}
console.log(`\nToplam: ${sonuc.reduce((a, x) => a + x.basilan, 0)} dokunuş, ${toplamHata} konsol hatası`);
process.exit(toplamHata ? 1 : 0);
