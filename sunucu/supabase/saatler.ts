// Kiloa web bildirimi: Supabase Edge Function "saatler". Yalnız zamanlayıcı çağırır (kurulum.sql, x-kiloa-cron); uygulama buraya
// gelmez, saatlerini bildirim_yaz ile tabloya yazar. "Verify JWT" açık kalır.
//   POST → vakti gelen telefonlara BOŞ bildirim yollar; yazıyı telefon kendi planından kurar (sw.js 'push')
// İlk çağrıda imza çifti burada üretilir; açık yarısı ayar.acik'ten js/webPush.js ANAHTAR'a konur, gizlisi dışarı çıkmaz.
import { createClient } from 'npm:@supabase/supabase-js@2';

const KAYNAK = 'https://metehanakhan.github.io'; // bildirim hizmetine kim olduğumuzu söyler

function yonetici() {
  let k = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  try { const y = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); if (y.default) k = y.default; } catch { /* eski ad */ }
  return createClient(Deno.env.get('SUPABASE_URL')!, k, { auth: { persistSession: false, autoRefreshToken: false } });
}
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bayt = (m: string) => new TextEncoder().encode(m);

// deno-lint-ignore no-explicit-any
async function anahtarlar(db: any): Promise<{ acik: string; gizli: JsonWebKey; cron: string }> {
  const oku = async () => (await db.from('ayar').select('acik, gizli, cron_anahtar, gecis').eq('id', 1).single()).data;
  let a = await oku();
  if (!a?.acik) {
    const c = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair;
    // Aynı anda iki çağrı gelirse ilk yazan kalır
    await db.from('ayar').update({ acik: b64u(await crypto.subtle.exportKey('raw', c.publicKey)), gizli: await crypto.subtle.exportKey('jwk', c.privateKey) }).eq('id', 1).is('acik', null);
    a = await oku();
  }
  // Zamanlayıcının "Verify JWT" kapısından geçtiği yayımlanabilir anahtar (gizli değil)
  let g = ''; try { g = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}').default ?? ''; } catch { /* yok */ }
  if (g && g !== a.gecis) await db.from('ayar').update({ gecis: g }).eq('id', 1);
  return { acik: a.acik, gizli: a.gizli, cron: a.cron_anahtar };
}
async function imza(adres: string, a: { acik: string; gizli: JsonWebKey }) {
  const g = `${b64u(bayt(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))}.${b64u(bayt(JSON.stringify({ aud: new URL(adres).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: KAYNAK })))}`;
  const k = await crypto.subtle.importKey('jwk', a.gizli, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${g}.${b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, bayt(g)))}, k=${a.acik}`;
}
// deno-lint-ignore no-explicit-any
async function yolla(db: any, a: { acik: string; gizli: JsonWebKey }) {
  let gitti = 0, bitti = 0, olmadi = 0;
  for (let tur = 0; tur < 5; tur++) {
    const { data, error } = await db.rpc('vakti_gelen');
    if (error) throw error;
    const l = [...(data ?? [])] as string[], n = l.length;
    while (l.length) await Promise.all(l.splice(0, 40).map(async (adres) => {
      try {
        const r = await fetch(adres, { method: 'POST', headers: { Authorization: await imza(adres, a), TTL: '3600', Urgency: 'high', 'Content-Length': '0' }, signal: AbortSignal.timeout(10000) });
        if (r.status === 404 || r.status === 410) { bitti++; await db.from('cihaz').delete().eq('adres', adres); } else if (r.ok) gitti++; else { olmadi++; console.warn('push', new URL(adres).hostname, r.status); }
        await r.body?.cancel();
      } catch (e) { olmadi++; console.warn('push', String(e).slice(0, 80)); }
    }));
    if (n < 400) break;
  }
  return { gitti, bitti, olmadi };
}

Deno.serve(async (i) => {
  const y = (g: unknown, durum = 200) => new Response(JSON.stringify(g), { status: durum, headers: { 'Content-Type': 'application/json' } });
  if (i.method !== 'POST') return y({ hata: 'yontem' }, 405);
  try {
    const db = yonetici(), a = await anahtarlar(db);
    if (i.headers.get('x-kiloa-cron') !== a.cron) return y({ hata: 'yetki' }, 401);
    return y(await yolla(db, a));
  } catch (e) { console.error(String((e as Error)?.message ?? e).slice(0, 200)); return y({ hata: 'sunucu' }, 500); }
});
