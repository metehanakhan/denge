#!/usr/bin/env node
// Tanımsız tanımlayıcı taraması (ESLint no-undef benzeri, bağımlılıksız).
// Amaç: içe aktarılmayı unutulan bir işlev (ör. haftalikEkran.js'te gunlukSodyumSiniri) gibi yalnızca çalışma anında
// patlayan hataları testte yakalamak. `node --check` yalnızca sözdizimine bakar; bu betik başvuruları da denetler.
//
// Yöntem: küçük bir sözcük ayırıcı (dize, şablon dizesi ${…}, düzenli ifade, yorum) + kapsamdan bağımsız bildirim
// kümesi: dosyada herhangi bir yerde bildirilen ad (import, const/let/var, function, class, parametre, catch, yapı
// bozma) bildirilmiş sayılır. Bu bilinçli bir yaklaşıklık: yanlış alarm vermez, içe aktarma unutma sınıfını yakalar.
//
//   node tools/tanimsiz.mjs            → js/ ve sw.js; bulgu varsa çıkış kodu 1
//   node tools/tanimsiz.mjs dosya.js   → yalnızca verilen dosyalar
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ANAHTAR = new Set(('break case catch class const continue debugger default delete do else export extends finally for function if import in ' +
  'instanceof let new return super switch this throw try typeof var void while with yield await async of static get set from as null true false').split(' '));

// Tarayıcı, servis çalışanı ve JavaScript yerleşikleri
export const GENEL = new Set(('Object Array Math JSON Date Number String Boolean Promise Set Map WeakMap WeakSet WeakRef Symbol Intl Error TypeError ' +
  'RangeError SyntaxError ReferenceError EvalError URIError AggregateError RegExp parseInt parseFloat isNaN isFinite Infinity NaN undefined ' +
  'globalThis BigInt Proxy Reflect structuredClone queueMicrotask setTimeout clearTimeout setInterval clearInterval requestAnimationFrame ' +
  'cancelAnimationFrame requestIdleCallback cancelIdleCallback console encodeURIComponent decodeURIComponent encodeURI decodeURI escape unescape ' +
  'atob btoa ArrayBuffer SharedArrayBuffer DataView Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array ' +
  'Float32Array Float64Array BigInt64Array BigUint64Array TextEncoder TextDecoder URL URLSearchParams Blob File FileReader FormData fetch ' +
  'Response Request Headers AbortController AbortSignal crypto performance navigator document window self location history localStorage ' +
  'sessionStorage indexedDB IDBKeyRange Image HTMLElement HTMLInputElement HTMLCanvasElement Element Node NodeFilter Event CustomEvent ' +
  'PointerEvent MouseEvent KeyboardEvent TouchEvent MutationObserver IntersectionObserver ResizeObserver DOMMatrix DOMMatrixReadOnly matchMedia getComputedStyle alert ' +
  'confirm prompt caches Notification Worker ServiceWorker clients registration skipWaiting CompressionStream DecompressionStream ' +
  'OffscreenCanvas createImageBitmap ImageData DOMParser XMLSerializer Path2D screen scrollTo scrollBy scrollX scrollY innerWidth innerHeight ' +
  'devicePixelRatio visualViewport open print addEventListener removeEventListener dispatchEvent FinalizationRegistry Atomics ' +
  'BroadcastChannel MessageChannel PerformanceObserver BarcodeDetector Intl CSS getSelection Audio AudioContext Option arguments ' +
  'importScripts WebSocket EventSource ReadableStream WritableStream TransformStream SpeechRecognition webkitSpeechRecognition').split(' '));

// ---------- sözcük ayırıcı
function sozcukler(k) {
  const t = []; // { tur: 'ad'|'nok'|'say'|'dize', d, satir }
  let i = 0, satir = 1;
  const n = k.length;
  const ekle = (tur, d) => t.push({ tur, d, satir });
  const regexOlabilir = () => {
    const o = t[t.length - 1];
    if (!o) return true;
    if (o.tur === 'ad') return ANAHTAR.has(o.d) && !['this', 'super', 'null', 'true', 'false'].includes(o.d);
    if (o.tur === 'say' || o.tur === 'dize') return false;
    return !(o.d === ')' || o.d === ']' || o.d === '}');
  };
  const sablonDerinlik = []; // şablon içindeki ${ için süslü parantez derinliği
  let suslu = 0;
  function sablon() { // ` içinden: ${ görünce ifade moduna geç
    while (i < n) {
      const c = k[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '\n') satir++;
      if (c === '`') { i++; ekle('dize', '`'); return; }
      if (c === '$' && k[i + 1] === '{') { i += 2; sablonDerinlik.push(suslu); suslu++; ekle('nok', '${'); return; }
      i++;
    }
  }
  while (i < n) {
    const c = k[i];
    if (c === '\n') { satir++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && k[i + 1] === '/') { while (i < n && k[i] !== '\n') i++; continue; }
    if (c === '/' && k[i + 1] === '*') { const s = k.indexOf('*/', i + 2); const e = s < 0 ? n : s + 2; satir += (k.slice(i, e).match(/\n/g) || []).length; i = e; continue; }
    if (c === '"' || c === "'") {
      i++;
      while (i < n && k[i] !== c) { if (k[i] === '\\') i++; i++; }
      i++; ekle('dize', c); continue;
    }
    if (c === '`') { i++; sablon(); continue; }
    if (c === '}' && sablonDerinlik.length && suslu - 1 === sablonDerinlik[sablonDerinlik.length - 1]) {
      sablonDerinlik.pop(); suslu--; i++; ekle('nok', '}$'); sablon(); continue;
    }
    if (c === '/' && regexOlabilir()) {
      i++;
      let sinif = false;
      while (i < n) {
        if (k[i] === '\\') { i += 2; continue; }
        if (k[i] === '[') sinif = true; else if (k[i] === ']') sinif = false;
        else if (k[i] === '/' && !sinif) break;
        else if (k[i] === '\n') break;
        i++;
      }
      i++;
      while (/[a-z]/i.test(k[i] || '')) i++;
      ekle('dize', '/'); continue;
    }
    if (/[A-Za-z_$À-￿]/.test(c)) {
      let j = i + 1;
      while (j < n && /[\w$À-￿]/.test(k[j])) j++;
      ekle('ad', k.slice(i, j)); i = j; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(k[i + 1]))) {
      let j = i + 1;
      while (j < n && /[\w.]/.test(k[j])) j++;
      ekle('say', k.slice(i, j)); i = j; continue;
    }
    // noktalama (çok karakterli işleçler tek parça)
    const uc = k.slice(i, i + 3), iki = k.slice(i, i + 2);
    if (['...', '?.(', '?.['].includes(uc)) { ekle('nok', uc === '...' ? '...' : '?.'); i += uc === '...' ? 3 : 2; continue; }
    if (['=>', '?.', '==', '!=', '<=', '>=', '&&', '||', '??', '++', '--', '+=', '-=', '*=', '/=', '**'].includes(iki)) { ekle('nok', iki); i += 2; continue; }
    if (c === '{') suslu++;
    if (c === '}') suslu--;
    ekle('nok', c); i++;
  }
  return t;
}

// Eşleşen kapanış parantezi
function kapanis(t, i) {
  const ac = t[i].d, kap = { '(': ')', '[': ']', '{': '}' }[ac];
  let d = 0;
  for (let j = i; j < t.length; j++) {
    if (t[j].tur !== 'nok') continue;
    if (t[j].d === ac || (ac === '{' && t[j].d === '${')) d++;
    else if (t[j].d === kap || (kap === '}' && t[j].d === '}$')) { d--; if (d === 0) return j; }
  }
  return t.length - 1;
}
function acilis(t, j) {
  const kap = t[j].d, ac = { ')': '(', ']': '[', '}': '{' }[kap];
  let d = 0;
  for (let i = j; i >= 0; i--) {
    if (t[i].tur !== 'nok') continue;
    if (t[i].d === kap) d++;
    else if (t[i].d === ac) { d--; if (d === 0) return i; }
  }
  return 0;
}

/** Kaynak metindeki tanımsız başvurular: [{ ad, satir }] */
export function tara(kaynak, genel = GENEL) {
  const t = sozcukler(kaynak);
  const bildirilen = new Set();
  const bolgeBildir = (a, b) => { for (let j = a; j <= b; j++) if (t[j].tur === 'ad' && !ANAHTAR.has(t[j].d)) bildirilen.add(t[j].d); };
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (x.tur !== 'ad') {
      if (x.d === '=>') { // ok işlevi parametreleri
        const o = t[i - 1];
        if (o?.tur === 'ad') bildirilen.add(o.d);
        else if (o?.d === ')') bolgeBildir(acilis(t, i - 1), i - 1);
      }
      continue;
    }
    if (['const', 'let', 'var'].includes(x.d)) {
      const s = t[i + 1];
      let bas = i + 2;
      if (s?.d === '{' || s?.d === '[') { const k = kapanis(t, i + 1); bolgeBildir(i + 1, k); bas = k + 1; }
      else if (s?.tur === 'ad') bildirilen.add(s.d);
      // aynı bildirimde virgülle ek adlar: const a = 1, b = 2
      let d = 0;
      for (let j = bas; j < t.length; j++) {
        const y = t[j];
        if (y.tur === 'nok' && ['(', '[', '{', '${'].includes(y.d)) d++;
        else if (y.tur === 'nok' && [')', ']', '}', '}$'].includes(y.d)) { if (--d < 0) break; }
        else if (d === 0 && y.d === ';') break;
        else if (d === 0 && y.d === ',' && t[j + 1]) {
          const z = t[j + 1];
          if (z.tur === 'ad' && ['=', ',', ';'].includes(t[j + 2]?.d)) bildirilen.add(z.d); // let a, b;
          else if (z.d === '{' || z.d === '[') bolgeBildir(j + 1, kapanis(t, j + 1));
        }
      }
    } else if (x.d === 'function' || x.d === 'class') {
      let j = i + 1;
      if (t[j]?.d === '*') j++;
      if (t[j]?.tur === 'ad' && !ANAHTAR.has(t[j].d)) bildirilen.add(t[j].d);
      if (x.d === 'function') { while (j < t.length && t[j].d !== '(') j++; bolgeBildir(j, kapanis(t, j)); }
    } else if (x.d === 'catch' && t[i + 1]?.d === '(') {
      bolgeBildir(i + 1, kapanis(t, i + 1));
    } else if (x.d === 'import' && t[i + 1]?.d !== '(' && t[i + 1]?.d !== '.') {
      let j = i + 1;
      while (j < t.length && !(t[j].tur === 'ad' && t[j].d === 'from') && t[j].tur !== 'dize') {
        if (t[j].tur === 'ad' && !ANAHTAR.has(t[j].d) && t[j + 1]?.d !== 'as') bildirilen.add(t[j].d);
        j++;
      }
    } else if (t[i + 1]?.d === '(' && !ANAHTAR.has(x.d) && (t[i - 1]?.d !== '.' && t[i - 1]?.d !== '?.')) {
      // Yöntem tanımı: ad(…) { … } (nesne ya da sınıf gövdesinde): ad ve parametreler bildirilmiş sayılır
      const k = kapanis(t, i + 1);
      if (t[k + 1]?.d === '{' && ['{', ',', ';', '}', 'static', 'async', 'get', 'set', '*'].includes(t[i - 1]?.d ?? '{')) { bildirilen.add(x.d); bolgeBildir(i + 1, k); }
    }
  }
  const bulgu = [];
  const gorulen = new Set();
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (x.tur !== 'ad' || ANAHTAR.has(x.d) || bildirilen.has(x.d) || genel.has(x.d)) continue;
    const o = t[i - 1], s = t[i + 1];
    if (o && (o.d === '.' || o.d === '?.')) continue; // özellik erişimi
    if (s && s.d === ':' && !(o && o.d === '?')) continue; // nesne anahtarı (üçlü işleçteki "a ? b : c" hariç)
    if (o?.d === 'as' || s?.d === 'as') continue;
    const anahtar = `${x.d}:${x.satir}`;
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    bulgu.push({ ad: x.d, satir: x.satir });
  }
  return bulgu;
}

async function jsDosyalari(kok) {
  const sonuc = [];
  const gez = async (d) => {
    for (const e of await readdir(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) await gez(p);
      else if (e.name.endsWith('.js')) sonuc.push(p);
    }
  };
  await gez(join(kok, 'js'));
  sonuc.push(join(kok, 'sw.js'));
  return sonuc;
}

/** Projedeki tüm uygulama dosyaları: { dosya: [bulgu] } (boş olanlar hariç) */
export async function projeyiTara(kok = join(fileURLToPath(import.meta.url), '..', '..'), dosyalar = null) {
  const liste = dosyalar || (await jsDosyalari(kok));
  const sonuc = {};
  for (const d of liste) {
    const b = tara(await readFile(d, 'utf8'));
    if (b.length) sonuc[relative(kok, d).replace(/\\/g, '/')] = b;
  }
  return sonuc;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const kok = join(fileURLToPath(import.meta.url), '..', '..');
  const secili = process.argv.slice(2).map((x) => join(process.cwd(), x));
  const sonuc = await projeyiTara(kok, secili.length ? secili : null);
  const dosyalar = Object.entries(sonuc);
  for (const [d, b] of dosyalar) for (const x of b) console.log(`${d}:${x.satir}  tanımsız: ${x.ad}`);
  console.log(dosyalar.length ? `\n${dosyalar.reduce((a, [, b]) => a + b.length, 0)} tanımsız başvuru` : 'Tanımsız başvuru yok.');
  process.exit(dosyalar.length ? 1 : 0);
}
