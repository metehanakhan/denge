// Parolalı yedek (ANA_PLAN §5 madde 3; 1.20.2). Yalnız elle alınan yedekte, isteğe bağlı; tembel modül (sayfalar.js çağırır).
// Web Crypto: PBKDF2-SHA-256 (600.000 tur, OWASP Password Storage Cheat Sheet) ile AES-GCM 256 anahtarı; her dosyada
// rastgele 16 bayt tuz ve 12 bayt iv (NIST SP 800-38D). Zarfın başlığı GCM ek verisidir: başlık değişirse dosya açılmaz.
// Parola saklanmaz, günlüğe yazılmaz, hata iletisine girmez. Kaybedilen parola geri getirilemez.
export const ZARF = 'kiloa-sifreli'; // eski sürümler bu dosyayı "Kiloa yedeği değil" diye reddeder, veriye dokunmaz
export const ZARF_SURUM = 1;
export const TUR = 600000;
export const PAROLA_EN_AZ = 8;
const TUR_EN_COK = 5000000; // bozuk ya da oynanmış dosya telefonu kilitlemesin
const TUZ = 16, IV = 12, ETIKET = 16;

// kod: 'parola' (parola uymadı ya da içerik oynanmış; GCM ikisini ayırmaz) | 'bozuk' | 'surum' | 'destek'
export class YedekHatasi extends Error {
  constructor(kod, ileti) { super(ileti); this.name = 'YedekHatasi'; this.kod = kod; }
}
const bozuk = () => new YedekHatasi('bozuk', 'Dosya eksik ya da bozuk.');
const kripto = () => {
  const c = globalThis.crypto;
  if (!c?.subtle) throw new YedekHatasi('destek', 'Bu cihaz parolalı yedeği desteklemiyor.');
  return c;
};

const b64 = (d) => {
  let m = '';
  for (let i = 0; i < d.length; i += 32768) m += String.fromCharCode(...d.subarray(i, i + 32768));
  return btoa(m);
};
const b64Coz = (m) => {
  if (typeof m !== 'string') throw bozuk();
  let ham;
  try { ham = atob(m); } catch { throw bozuk(); }
  const d = new Uint8Array(ham.length);
  for (let i = 0; i < ham.length; i++) d[i] = ham.charCodeAt(i);
  return d;
};
const yazi = (m) => new TextEncoder().encode(m);
const baslik = (z) => yazi(JSON.stringify([ZARF, z.surum, z.kdf, z.tur, z.tuz, z.sifre, z.iv]));

// NFKC: aynı parola başka klavyeden (ör. birleşik ya da ayrık "ğ") yazılınca da aynı anahtarı verir
async function anahtarTuret(parola, tuz, tur, is) {
  const { subtle } = kripto();
  const ham = await subtle.importKey('raw', yazi(parola.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: tur }, ham, { name: 'AES-GCM', length: 256 }, false, [is]);
}

export async function sifrele(metin, parola) {
  if (typeof parola !== 'string' || !parola) throw new TypeError('parola boş');
  const c = kripto();
  const tuz = c.getRandomValues(new Uint8Array(TUZ)), iv = c.getRandomValues(new Uint8Array(IV));
  const z = { uygulama: ZARF, surum: ZARF_SURUM, kdf: 'PBKDF2-SHA-256', tur: TUR, tuz: b64(tuz), sifre: 'AES-GCM-256', iv: b64(iv) };
  const k = await anahtarTuret(parola, tuz, TUR, 'encrypt');
  const veri = await c.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: baslik(z) }, k, yazi(metin));
  return JSON.stringify({ ...z, veri: b64(new Uint8Array(veri)) });
}

// Zarfı parola sormadan önce denetler: eksik, bozuk ya da daha yeni biçimdeki dosyada boşuna parola istenmez
export function zarfOku(metin) {
  let z;
  try { z = JSON.parse(metin); } catch { throw bozuk(); }
  if (z?.uygulama !== ZARF || !Number.isInteger(z.surum)) throw bozuk();
  if (z.surum > ZARF_SURUM) throw new YedekHatasi('surum', 'Bu yedek daha yeni bir Kiloa sürümünden.');
  if (z.kdf !== 'PBKDF2-SHA-256' || z.sifre !== 'AES-GCM-256' || !Number.isInteger(z.tur) || z.tur < TUR || z.tur > TUR_EN_COK) throw bozuk();
  const c = { z, tuz: b64Coz(z.tuz), iv: b64Coz(z.iv), veri: b64Coz(z.veri) };
  if (c.tuz.length !== TUZ || c.iv.length !== IV || c.veri.length <= ETIKET) throw bozuk();
  return c;
}

export async function coz(metin, parola) {
  const { z, tuz, iv, veri } = zarfOku(metin);
  const k = await anahtarTuret(String(parola ?? ''), tuz, z.tur, 'decrypt');
  let ham;
  try { ham = await kripto().subtle.decrypt({ name: 'AES-GCM', iv, additionalData: baslik(z) }, k, veri); } catch { throw new YedekHatasi('parola', 'Parola uymadı. Verilerin değişmedi, yeniden dene.'); }
  return new TextDecoder().decode(ham);
}

// Dışa aktarma formu: boşsa null (parolasız), uygunsa '' , değilse kısa ileti
export function parolaDenetle(p1, p2) {
  if (!p1 && !p2) return null;
  if (p1.length < PAROLA_EN_AZ) return `Parola en az ${PAROLA_EN_AZ} karakter olsun.`;
  return p1 === p2 ? '' : 'İki parola aynı değil.';
}

// ---------- Parola sorma (içe aktarma) ----------
// Döner: çözülmüş düz yedek metni ya da null (kullanıcı kapattı). Dosya bozuksa sormadan hata verir.
export async function parolaylaAc(metin) {
  zarfOku(metin);
  kripto();
  const { sayfaAc } = await import('./ui.js');
  return new Promise((bitti) => {
    let sonuc = null;
    const { sayfa, kapat } = sayfaAc({
      baslik: 'Parolalı yedek', sinif: 'as as-yedek',
      icerik: `<form class="yigin" data-ps-form>
          <div class="alan"><label for="ps-ac">Yedeğin parolası</label><input class="girdi" id="ps-ac" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="ps-hata"></div>
          <p class="ps-hata" id="ps-hata" role="alert" hidden></p>
          <button class="dugme tam" type="submit">Yedeği aç</button>
        </form>`,
      onKapat: () => bitti(sonuc),
    });
    const girdi = sayfa.querySelector('#ps-ac'), hata = sayfa.querySelector('#ps-hata'), dugme = sayfa.querySelector('[type="submit"]');
    setTimeout(() => girdi.focus(), 260);
    sayfa.querySelector('[data-ps-form]').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (dugme.disabled) return;
      if (!girdi.value) { girdi.focus(); return; }
      dugme.disabled = true; dugme.textContent = 'Açılıyor…'; hata.hidden = true;
      try {
        sonuc = await coz(metin, girdi.value);
        girdi.value = '';
        kapat();
      } catch (err) {
        hata.textContent = err instanceof YedekHatasi ? err.message : 'Yedek açılamadı.';
        hata.hidden = false; dugme.disabled = false; dugme.textContent = 'Yedeği aç';
        girdi.select();
      }
    });
  });
}
