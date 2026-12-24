-- Kiloa web bildirimi (24 Aralık 2026, kullanıcı: "kuralım o zaman", "ücretsizse"). Supabase projesi: kiloa (Buğu'dan ayrı).
-- SQL Editor'da baştan sona çalıştırılır; iki kez çalıştırmak zarar vermez. Gizli değer içermez.
-- Sunucuda duran her şey: telefonun bildirim adresi ve gelecek 7 günün saatleri. Ad, kilo, öğün, hatırlatmanın türü yoktur.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.cihaz (
  adres text primary key check (char_length(adres) between 20 and 1000),
  tazelendi timestamptz not null default now()
);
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
insert into public.ayar (id) values (1) on conflict do nothing;

-- Tarayıcıdan doğrudan erişim yok: yalnız işlev (service_role) okur ve yazar
alter table public.cihaz enable row level security;
alter table public.saat enable row level security;
alter table public.ayar enable row level security;
revoke all on public.cihaz, public.saat, public.ayar from anon, authenticated;
grant select, insert, update, delete on public.cihaz, public.saat, public.ayar to service_role;

-- Bir telefonun listesini bütünüyle değiştirir
create or replace function public.saatleri_yaz(p_adres text, p_saatler timestamptz[]) returns void
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.cihaz where adres = p_adres) and (select count(*) from public.cihaz) >= 20000 then
    raise exception 'dolu';
  end if;
  insert into public.cihaz (adres) values (p_adres) on conflict (adres) do update set tazelendi = now();
  delete from public.saat where adres = p_adres;
  insert into public.saat (adres, z) select p_adres, x from unnest(p_saatler) x on conflict do nothing;
end $$;

-- Vakti gelenleri listeden çıkarıp verir: aynı saat iki kez gönderilmez. Yarım saatten eski kalan sessizce düşer.
create or replace function public.vakti_gelen(p_en_cok int default 400) returns setof text
language sql set search_path = '' as $$
  with g as (select adres, z from public.saat where z <= now() order by z limit p_en_cok for update skip locked),
       s as (delete from public.saat t using g where t.adres = g.adres and t.z = g.z returning t.adres, t.z)
  select distinct adres from s where z > now() - interval '30 minutes';
$$;
revoke all on function public.saatleri_yaz(text, timestamptz[]), public.vakti_gelen(int) from public, anon, authenticated;
grant execute on function public.saatleri_yaz(text, timestamptz[]), public.vakti_gelen(int) to service_role;

-- Dakikada bir: yalnız vakti gelen varsa işlev çağrılır (boşuna çağrı yok, ücretsiz sınır yenmez)
select cron.schedule('kiloa-saatler', '* * * * *', $c$
  select net.http_post(
    url := 'https://ivhsectqcfkzxtoyhsrp.supabase.co/functions/v1/saatler',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kiloa-cron', (select cron_anahtar from public.ayar where id = 1)),
    body := '{}'::jsonb)
  where exists (select 1 from public.saat where z <= now())
$c$);
-- Her gece: 30 gündür açılmayan telefonun kaydı ve zamanlayıcının eski günlüğü silinir
select cron.schedule('kiloa-temizlik', '17 1 * * *', $c$
  delete from public.cihaz where tazelendi < now() - interval '30 days';
  delete from cron.job_run_details where end_time < now() - interval '3 days';
$c$);
notify pgrst, 'reload schema';
