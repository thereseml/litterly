begin;

alter table public.litters
  add column if not exists status text not null default 'active';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'litters_status_check'
      and conrelid = 'public.litters'::regclass
  ) then
    alter table public.litters
      add constraint litters_status_check check (status in ('active', 'archived'));
  end if;
end;
$$;

create index if not exists litters_owner_status_born_on_id_idx
  on public.litters (owner_id, status, born_on desc, id);

revoke update on public.litters from anon, authenticated;
grant update (status) on public.litters to authenticated;

drop policy if exists "Breeders can update litter status" on public.litters;
create policy "Breeders can update litter status"
on public.litters for update to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

create or replace function public.enforce_weight_date_on_or_after_litter_birth()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  litter_birth_date date;
begin
  select litters.born_on
    into litter_birth_date
    from public.pets
    join public.litters on litters.id = pets.litter_id
    where pets.id = new.pet_id;

  if found and new.measured_on < litter_birth_date then
    raise exception 'Weight measurements cannot predate the litter birth date'
      using errcode = '23514', constraint = 'pet_weight_measurements_birth_date_check';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_weight_date_on_or_after_litter_birth()
  from public, anon, authenticated, service_role;

drop trigger if exists pet_weight_measurements_check_birth_date
  on public.pet_weight_measurements;
create trigger pet_weight_measurements_check_birth_date
before insert on public.pet_weight_measurements
for each row execute function public.enforce_weight_date_on_or_after_litter_birth();

commit;
