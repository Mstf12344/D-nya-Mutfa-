-- Sitede oluşan JavaScript hatalarının kaydı (kişisel veri tutulmaz)
create table if not exists public.hata_kayitlari (
  id bigint generated always as identity primary key,
  zaman timestamptz not null default now(),
  mesaj text not null check (char_length(mesaj) <= 500),
  kaynak text check (char_length(kaynak) <= 300),
  satir int,
  sayfa text check (char_length(sayfa) <= 300),
  tarayici text check (char_length(tarayici) <= 300),
  surum text check (char_length(surum) <= 40)
);
alter table public.hata_kayitlari enable row level security;
create policy "hata kaydı ekleme" on public.hata_kayitlari for insert to anon, authenticated with check (true);
revoke select, update, delete on public.hata_kayitlari from anon, authenticated;
grant insert on public.hata_kayitlari to anon, authenticated;

-- 90 günden eski kayıtları ve 5000'i aşan fazlalığı otomatik temizle
create or replace function public.hata_kayitlari_temizle() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.hata_kayitlari where zaman < now() - interval '90 days';
  delete from public.hata_kayitlari where id in (select id from public.hata_kayitlari order by id desc offset 5000);
  return null;
end $$;
revoke execute on function public.hata_kayitlari_temizle() from public, anon, authenticated;
create trigger hata_kayitlari_temizlik after insert on public.hata_kayitlari
  for each statement execute function public.hata_kayitlari_temizle();
