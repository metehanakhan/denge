// Kiloa web bildirimi: Supabase Edge Function "saatler". Uygulama tarafı js/webPush.js ve sw.js, tablo kurulum.sql.
//   GET                     → { anahtar }  bildirim aboneliğinin açık anahtarı (ilk çağrıda çift burada üretilir, gizlisi dışarı çıkmaz)
//   PUT  { adres, saatler } → telefonun gelecek 7 günlük listesini bütünüyle değiştirir
//   DELETE { adres }        → telefonu ve listesini siler
//   POST (x-kiloa-cron)     → vakti gelen telefonlara BOŞ bildirim yollar; yazıyı telefon kendi planından kurar
import { createClient } from 'npm:@supabase/supabase-js@2';

const KAYNAK = ['https://metehanakhan.github.io'];
const PUSH = [/\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
const EN_COK = 120, GUN = 86400;

function yonetici() {
  let k = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  try { const y = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); if (y.default) k = y.default; } catch { /* eski ad */ }
  return createClient(Deno.env.get('SUPABASE_URL')!, k, { auth: { persistSession: false, autoRefreshToken: false } });
}
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bayt = (m: string) => new TextEncoder().encode(m);

// deno-lint-ignore no-explicit-any
async function anahtarlar(db: any): Promise<{ acik: string; gizli: JsonWebKey; cron: string }> {
  const oku = async () => (await db.from('ayar').select('acik, gizli, cron_anahtar').eq('id', 1).single()).data;
  let a = await oku();
  if (!a?.acik) {
    const c = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair;
    // Aynı anda iki çağrı gelirse ilk yazan kalır
    await db.from('ayar').update({ acik: b64u(await crypto.subtle.exportKey('raw', c.publicKey)), gizli: await crypto.subtle.exportKey('jwk', c.privateKey) }).eq('id', 1).is('acik', null);
    a = await oku();
  }
  return { acik: a.acik, gizli: a.gizli, cron: a.cron_anahtar };
}
async function imza(adres: string, a: { acik: string; gizli: JsonWebKey }) {
  const g = `${b64u(bayt(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))}.${b64u(bayt(JSON.stringify({ aud: new URL(adres).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: KAYNAK[0] })))}`;
  const k = await crypto.subtle.importKey('jwk', a.gizli, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${g}.${b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, bayt(g)))}, k=${a.acik}`;
}
const adresTamam = (x: unknown): x is string => {
  if (typeof x !== 'string' || x.length < 20 || x.length > 1000) return false;
  try { const u = new URL(x); return u.protocol === 'https:' && !u.port && PUSH.some((r) => r.test(u.hostname)); } catch { return false; }
};
const saatlerTamam = (l: unknown, simdi = Date.now() / 1000): string[] | null => {
  if (!Array.isArray(l) || l.length > EN_COK || !l.every((x) => Number.isInteger(x))) return null;
  return [...new Set(l as number[])].filter((x) => x > simdi - 60 && x < simdi + 8 * GUN).map((x) => new Date(x * 1000).toISOString());
};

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
  const k = i.headers.get('origin') ?? '';
  const bas: Record<string, string> = { 'Access-Control-Allow-Origin': KAYNAK.includes(k) ? k : KAYNAK[0], Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', 'Content-Type': 'application/json' };
  const y = (g: unknown, durum = 200) => new Response(JSON.stringify(g), { status: durum, headers: bas });
  if (i.method === 'OPTIONS') return new Response(null, { status: 204, headers: bas });
  const db = yonetici();
  try {
    if (i.method === 'GET') return y({ anahtar: (await anahtarlar(db)).acik });
    if (i.method === 'POST') {
      const a = await anahtarlar(db);
      if (i.headers.get('x-kiloa-cron') !== a.cron) return y({ hata: 'yetki' }, 401);
      return y(await yolla(db, a));
    }
    const g = await i.json().catch(() => null);
    if (!adresTamam(g?.adres)) return y({ hata: 'adres' }, 400);
    if (i.method === 'DELETE') { await db.from('cihaz').delete().eq('adres', g.adres); return y({ tamam: true }); }
    if (i.method === 'PUT') {
      const l = saatlerTamam(g.saatler);
      if (!l) return y({ hata: 'saatler' }, 400);
      const { error } = await db.rpc('saatleri_yaz', { p_adres: g.adres, p_saatler: l });
      if (error) throw error;
      return y({ tamam: true, sayi: l.length });
    }
    return y({ hata: 'yontem' }, 405);
  } catch (e) { console.error(String((e as Error)?.message ?? e).slice(0, 200)); return y({ hata: 'sunucu' }, 500); }
});
