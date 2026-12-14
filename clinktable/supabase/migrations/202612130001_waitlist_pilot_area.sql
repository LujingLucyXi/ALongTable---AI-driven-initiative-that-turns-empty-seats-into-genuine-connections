alter table public.waitlist_signups
  add column if not exists pilot_area text;

alter table public.waitlist_signups
  drop constraint if exists waitlist_signups_pilot_area_check;

alter table public.waitlist_signups
  add constraint waitlist_signups_pilot_area_check
  check (pilot_area is null or pilot_area in ('cid', 'eastside', 'other_seattle', 'outside_seattle', 'unsure'));
