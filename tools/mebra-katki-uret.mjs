// Katkı sözlüğü (tools/veri/katki-sozlugu.json, Open Food Facts katkı taksonomisi + EFSA görüşleri) → js/mebraKatkiSozluk.js.
// Uygulama JSON okumaz (çevrimdışı ve bağımlılıksız); bu araç sözlüğü küçük bir ES modülüne çevirir. Adı İngilizce kalanlar
// (adKaynak 'off-en') ve bozuk çeviriler burada Türkçeleştirilir; sözlükte olmayan ad null kalır, cevap yalnız kodu ve görevi söyler.
//   node tools/mebra-katki-uret.mjs            → js/mebraKatkiSozluk.js yazar
//   node tools/mebra-katki-uret.mjs --denetle  → modül sözlükle aynı değilse çıkış kodu 1
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KOK = new URL('../', import.meta.url);
const GIRDI = new URL('tools/veri/katki-sozlugu.json', KOK);
const CIKTI = new URL('js/mebraKatkiSozluk.js', KOK);

export const TR_AD = {
  E14xx: 'modifiye nişasta', E141ii: 'klorofilin bakır kompleksleri', E160ai: 'beta-karoten', E160aii: 'bitkisel karotenler',
  E160aiii: 'beta-karoten (mantar kaynaklı)', E160b: 'annatto', E160bii: 'annatto norbiksin', E160e: 'beta-apo-8\'-karotenal',
  E172: 'demir oksitler', E210: 'benzoik asit', E262ii: 'sodyum diasetat', E282: 'kalsiyum propiyonat', E304i: 'askorbil palmitat',
  E320: 'bütillenmiş hidroksianisol (BHA)', E331iii: 'trisodyum sitrat', E333iii: 'trikalsiyum sitrat', E336i: 'monopotasyum tartarat',
  E339ii: 'disodyum fosfat', E339iii: 'trisodyum fosfat', E341i: 'monokalsiyum fosfat', E341iii: 'trikalsiyum fosfat', E417: 'tara zamkı',
  E420ii: 'sorbitol şurubu', E432: 'polisorbat 20', E433: 'polisorbat 80', E435: 'polisorbat 60', E444: 'sakaroz asetat izobütirat',
  E445: 'odun reçinesi gliserol esterleri', E452i: 'sodyum polifosfat', E461: 'metil selüloz', E464: 'hidroksipropil metil selüloz',
  E475: 'yağ asitlerinin poligliserol esterleri', E492: 'sorbitan tristearat', E501i: 'potasyum karbonat', E502: 'karbonatlar',
  E503i: 'amonyum karbonat', E521: 'alüminyum sodyum sülfat', E570: 'yağ asitleri', E575: 'glukono delta lakton',
  E472a: 'mono ve digliseritlerin asetik asit esterleri', E472b: 'mono ve digliseritlerin laktik asit esterleri',
};
const yil = (t) => (String(t || '').match(/^(\d{4})/) || [])[1] || null;

export function donustur(json) {
  const k = json.katkilar || {};
  const cikti = {};
  for (const kod of Object.keys(k).sort()) {
    const v = k[kod];
    const ad = TR_AD[kod] || (v.adKaynak === 'off-en' ? null : String(v.ad || '').toLocaleLowerCase('tr')) || null;
    const e = v.efsa || null;
    cikti[kod] = {
      ad, islev: v.islev || [],
      adi: e?.gunlukAlimMgKg ?? null, yil: yil(e?.tarih), link: e?.kaynak || null, risk: e?.asiriAlimRiski || null,
      tat: v.tatlandirici === true || undefined, palm: v.palmKaynakli === true || undefined,
    };
  }
  return cikti;
}

export function modulMetni(json) {
  const s = donustur(json);
  const satirlar = Object.entries(s).map(([kod, x]) => `  ${JSON.stringify(kod)}: ${JSON.stringify(x)},`);
  return `// Üretildi: node tools/mebra-katki-uret.mjs (elle değiştirme). Kaynak: tools/veri/katki-sozlugu.json (${json.uretim || ''}).
// ${json.kaynak || ''}
// Alanlar: ad (Türkçe; yoksa null), islev, adi (EFSA kabul edilebilir günlük alım, mg/kg/gün; yoksa null), yil ve link (EFSA görüşü),
// risk (EFSA'nın aşırı alım notu), tat (tatlandırıcı), palm (palm kaynaklı olabilir).
export const KATKI_SOZLUK = {
${satirlar.join('\n')}
};
`;
}

if (import.meta.url === new URL(process.argv[1], 'file:').href || process.argv[1]?.endsWith('mebra-katki-uret.mjs')) {
  if (!existsSync(GIRDI)) { console.log('Katkı sözlüğü yok; modül değişmedi.'); process.exit(0); }
  const metin = modulMetni(JSON.parse(readFileSync(GIRDI, 'utf8')));
  if (process.argv.includes('--denetle')) {
    const var_ = existsSync(CIKTI) ? readFileSync(CIKTI, 'utf8').replace(/\r\n/g, '\n') : '';
    if (var_ !== metin) { console.error('js/mebraKatkiSozluk.js sözlükle aynı değil; node tools/mebra-katki-uret.mjs çalıştır.'); process.exit(1); }
    console.log('Katkı modülü sözlükle aynı.');
  } else {
    writeFileSync(CIKTI, metin);
    console.log(`js/mebraKatkiSozluk.js yazıldı (${Object.keys(JSON.parse(readFileSync(GIRDI, 'utf8')).katkilar).length} katkı).`);
  }
}
