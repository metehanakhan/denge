-- Kiloa web bildirimi (24 Aralık 2026, kullanıcı: "kuralım o zaman", "ücretsizse"). Supabase projesi: kiloa (Buğu'dan ayrı).
-- SQL Editor'da baştan sona çalıştırılır; iki kez çalıştırmak zarar vermez. Gizli değer içermez.
-- Sunucuda duran her şey: telefonun bildirim adresi, gelecek 7 günün saatleri, ilk ve son açılış. Ad, hesap, kilo, öğün, hatırlatmanın türü yoktur.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.cihaz (
  adres text primary key check (char_length(adres) between 20 and 1000),
  acildi timestamptz not null default now(),
  tazelendi timestamptz not null default now()
);
alter table public.cihaz add column if not exists acildi timestamptz not null default now();
create index if not exists cihaz_acildi on public.cihaz (acildi);
create table if not exists public.saat (
  adres text not null references public.cihaz (adres) on delete cascade,
  z timestamptz not null,
  primary key (adres, z)
);
create index if not exists saat_z on public.saat (z);
-- Bildirim imza anahtarı (ilk çağrıda işlev üretir) ve zamanlayıcının işleve gösterdiği rastgele anahtar
create table if not exists public.ayar (
  id int primary key default 1 check (id = 1),
  acik text,
  gizli jsonb,
  cron_anahtar text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
-- Projenin yayımlanabilir anahtarı (gizli değil): "Verify JWT" açıkken zamanlayıcı işleve bununla ulaşır. Elle girilmez; uygulamanın
-- Supabase'ten geçmiş isteğinden öğrenilir (bildirim_yaz), anahtar değişirse kendiliğinden yenilenir
alter table public.ayar add column if not exists gecis text;
insert into public.ayar (id) values (1) on conflict do nothing;

-- Tarayıcıdan doğrudan erişim yok: yalnız işlev (service_role) okur ve yazar
alter table public.cihaz enable row level security;
alter table public.saat enable row level security;
alter table public.ayar enable row level security;
revoke all on public.cihaz, public.saat, public.ayar from anon, authenticated;
grant select, insert, update, delete on public.cihaz, public.saat, public.ayar to service_role;

-- Uygulamanın çağırdığı iki işlev. Yayımlanabilir anahtarla, girişsiz çalışır: bildirim için hesap gerekmez. Üye de girişsizmiş gibi
-- çağırır, adres hesaba BAĞLANMAZ. Yalnız kendi adresini bilen yazar ve siler; hiçbir işlev başkasının listesini döndürmez.
-- Adres yalnız bilinen bildirim hizmetlerinde olabilir: zamanlayıcı başka yere istek atmaz.
drop function if exists public.saatleri_yaz(text, timestamptz[]);
create or replace function public.bildirim_yaz(p_adres text, p_saatler bigint[]) returns int
language plpgsql security definer set search_path = '' as $$
declare n int; k text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'apikey';
begin
  if p_adres is null or char_length(p_adres) > 1000 or p_adres !~ '^https://(([a-z0-9-]+\.)+push\.apple\.com|fcm\.googleapis\.com|([a-z0-9-]+\.)+push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)/[^[:space:]]{8,}$' then raise exception 'adres'; end if;
  if p_saatler is null or cardinality(p_saatler) > 120 then raise exception 'saatler'; end if;
  if not exists (select 1 from public.cihaz where adres = p_adres) then
    -- Uydurma adresle doldurmaya karşı: toplam ve son 10 dakikanın yeni telefonu sınırlı
    if (select count(*) from public.cihaz) >= 20000 or (select count(*) from public.cihaz where acildi > now() - interval '10 minutes') >= 300 then raise exception 'dolu'; end if;
  end if;
  insert into public.cihaz (adres) values (p_adres) on conflict (adres) do update set tazelendi = now();
  delete from public.saat where adres = p_adres;
  insert into public.saat (adres, z) select distinct p_adres, to_timestamp(x) from unnest(p_saatler) x
    where x between extract(epoch from now()) - 60 and extract(epoch from now()) + 8 * 86400;
  get diagnostics n = row_count;
  if k like 'sb\_publishable\_%' then update public.ayar set gecis = k where id = 1 and gecis is distinct from k; end if;
  return n;
end $$;
create or replace function public.bildirim_sil(p_adres text) returns void
language sql security definer set search_path = '' as $$ delete from public.cihaz where adres = p_adres $$;
revoke all on function public.bildirim_yaz(text, bigint[]), public.bildirim_sil(text) from public;
grant execute on function public.bildirim_yaz(text, bigint[]), public.bildirim_sil(text) to anon, authenticated;

-- Vakti gelenleri listeden çıkarıp verir: aynı saat iki kez gönderilmez. Yarım saatten eski kalan sessizce düşer.
create or replace function public.vakti_gelen(p_en_cok int default 400) returns setof text
language sql set search_path = '' as $$
  with g as (select adres, z from public.saat where z <= now() order by z limit p_en_cok for update skip locked),
       s as (delete from public.saat t using g where t.adres = g.adres and t.z = g.z returning t.adres, t.z)
  select distinct adres from s where z > now() - interval '30 minutes';
$$;
revoke all on function public.vakti_gelen(int) from public, anon, authenticated;
grant execute on function public.vakti_gelen(int) to service_role;

-- Dakikada bir: yalnız vakti gelen varsa işlev çağrılır (boşuna çağrı yok, ücretsiz sınır yenmez)
select cron.schedule('kiloa-saatler', '* * * * *', $c$
  select net.http_post(
    url := 'https://ivhsectqcfkzxtoyhsrp.supabase.co/functions/v1/saatler',
    headers := (select jsonb_strip_nulls(jsonb_build_object('Content-Type', 'application/json', 'x-kiloa-cron', cron_anahtar, 'apikey', gecis,
      'Authorization', case when gecis like 'ey%' then 'Bearer ' || gecis end)) from public.ayar where id = 1),
    body := '{}'::jsonb)
  where exists (select 1 from public.saat where z <= now())
$c$);
-- Her gece: 30 gündür açılmayan telefonun kaydı ve zamanlayıcının eski günlüğü silinir
select cron.schedule('kiloa-temizlik', '17 1 * * *', $c$
  delete from public.cihaz where tazelendi < now() - interval '30 days';
  delete from cron.job_run_details where end_time < now() - interval '3 days';
$c$);
notify pgrst, 'reload schema';
