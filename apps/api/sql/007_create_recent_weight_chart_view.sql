begin;

create or replace view public.pet_weight_measurements_dashboard
with (security_invoker = true)
as
select id, pet_id, weight_grams, measured_on, created_at
from (
  select measurements.id,
         measurements.pet_id,
         measurements.weight_grams,
         measurements.measured_on,
         measurements.created_at,
         row_number() over (
           partition by measurements.pet_id
           order by measurements.measured_on desc, measurements.created_at desc, measurements.id desc
         ) as recent_rank
  from public.pet_weight_measurements as measurements
) as ranked
where recent_rank <= 6;

revoke all on public.pet_weight_measurements_dashboard from anon, authenticated, service_role;
grant select on public.pet_weight_measurements_dashboard to authenticated;

commit;
