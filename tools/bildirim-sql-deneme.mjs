#!/usr/bin/env node
// sunucu/supabase/kurulum.sql'i (bildirim tabloları) bellekteki gerçek Postgres'te dener, canlıya dokunmaz:
// PGLITE=/yol/node_modules/@electric-sql/pglite/dist/index.js node tools/bildirim-sql-deneme.mjs
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { PGlite } = await import(process.env.PGLITE || '@electric-sql/pglite');
const db = new PGlite();
// Supabase'in parçalarının eşi: roller, geniş varsayılan yetkiler, zamanlayıcı ve istek atan eklentiler
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  create schema cron; create table cron.job (ad text primary key, zaman text, komut text); create table cron.job_run_details (end_time timestamptz);
  create function cron.schedule(a text, z text, k text) returns void language sql as $$ insert into cron.job values (a, z, k) on conflict (ad) do update set komut = k $$;
  create schema net; create table net.istek (url text, headers jsonb, body jsonb);
  create function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as $$ insert into net.istek values (url, headers, body); select 1::bigint $$;`);
const sql = (await readFile(new URL('../sunucu/supabase/kurulum.sql', import.meta.url), 'utf8')).replace(/^create extension.*$/gm, '');
await db.exec(sql); await db.exec(sql); // iki kez çalıştırmak zarar vermez
const rol = (r) => (q, p = []) => db.transaction(async (t) => { await t.exec(`set local role ${r}`); return (await t.query(q, p)).rows; });
const anon = rol('anon'), uye = rol('authenticated'), islev = rol('service_role');
const red = (soz, kod) => assert.rejects(soz, (e) => { assert.match(String(e.message), kod); return true; });
const A = 'https://web.push.apple.com/' + 'a'.repeat(40), B = 'https://fcm.googleapis.com/fcm/send/' + 'b'.repeat(40);
const sn = Math.floor(Date.now() / 1000), yaz = (q, a, l) => q('select public.bildirim_yaz($1, $2::bigint[]) n', [a, l]).then((r) => r[0].n);
const cron = async () => { await db.exec('truncate net.istek'); await db.exec((await db.query(`select komut from cron.job where ad = 'kiloa-saatler'`)).rows[0].komut); return (await db.query('select * from net.istek')).rows; };

for (const q of [anon, uye]) {
  for (const t of ['cihaz', 'saat', 'ayar']) await red(q(`select * from public.${t}`), /permission denied/);
  await red(q('select public.vakti_gelen()'), /permission denied/);
}
console.log('✓ telefonların listesi ve anahtarlar dışarıdan okunmaz');
assert.equal(await yaz(anon, A, [sn + 60, sn + 60, sn + 3600, sn + 30 * 86400, sn - 9999]), 2);
assert.equal(await yaz(uye, B, [sn + 7200]), 1); assert.equal(await yaz(anon, A, [sn + 90]), 1);
assert.equal((await db.query('select * from public.saat')).rows.length, 2); console.log('✓ hesapsız ve üye yazar, liste bütünüyle değişir, geçmiş ve uzak saat girmez');
for (const a of ['https://ornek.com/xxxxxxxxxxxx', 'http://web.push.apple.com/xxxxxxxxxxx', 'https://web.push.apple.com.kotu.com/xxxxxxxxx', 'https://fcm.googleapis.com@kotu.com/xxxxxxxxx', 'https://kotufcm.googleapis.com/xxxxxxxxx', null]) await red(yaz(anon, a, []), /adres/);
await red(yaz(anon, A, Array(121).fill(sn)), /saatler/); await red(yaz(anon, A, null), /saatler/); console.log('✓ yalnız bilinen bildirim hizmetleri, en çok 120 saat');
assert.equal((await cron()).length, 0); await db.exec(`update public.saat set z = now() - interval '1 minute' where adres = '${A}'; `);
for (const k of ['sb_secret_x', 'sb_publishable_deneme']) await db.transaction(async (t) => { await t.query(`select set_config('request.headers', $1, true)`, [JSON.stringify({ apikey: k })]); await t.exec('set local role anon'); await t.query('select public.bildirim_yaz($1, $2::bigint[])', ['https://web.push.apple.com/gecis-ogreten', []]); });
assert.equal((await db.query('select gecis from public.ayar')).rows[0].gecis, 'sb_publishable_deneme');
let i = await cron(); assert.equal(i.length, 1); assert.equal(i[0].headers.apikey, 'sb_publishable_deneme'); assert.ok(!i[0].headers.Authorization && i[0].headers['x-kiloa-cron'].length > 40);
await db.exec(`update public.ayar set gecis = 'eyJ.deneme.x'`); assert.equal((await cron())[0].headers.Authorization, 'Bearer eyJ.deneme.x'); console.log('✓ zamanlayıcı yalnız vakit gelince, geçiş anahtarıyla çağırır');
assert.deepEqual((await islev('select public.vakti_gelen() a')).map((x) => x.a), [A]); assert.equal((await islev('select public.vakti_gelen()')).length, 0);
await db.exec(`insert into public.saat values ('${A}', now() - interval '2 hours')`); assert.equal((await islev('select public.vakti_gelen()')).length, 0); assert.equal((await cron()).length, 0); console.log('✓ aynı saat iki kez gitmez, eskisi sessizce düşer');
await anon('select public.bildirim_sil($1)', [B]); assert.equal((await db.query('select * from public.saat')).rows.length, 0); assert.equal((await db.query('select * from public.cihaz')).rows.length, 2); console.log('✓ silince adres ve saatler gider');
await db.exec(`insert into public.cihaz (adres) select 'https://web.push.apple.com/deneme-' || x from generate_series(1, 300) x`); await red(yaz(anon, B, [sn + 60]), /dolu/); assert.equal(await yaz(anon, A, [sn + 60]), 1);
await db.exec(`update public.cihaz set acildi = now() - interval '1 hour'`); assert.equal(await yaz(anon, B, [sn + 60]), 1); console.log('✓ uydurma adres yağmuru durur, kayıtlı telefon etkilenmez');
