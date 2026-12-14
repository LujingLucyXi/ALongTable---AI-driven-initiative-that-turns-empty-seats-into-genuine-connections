create table if not exists public.waitlist_signups (
  id bigint generated always as identity primary key,
  email text not null check (char_length(email) <= 254),
  role text not null check (role in ('host', 'guest', 'restaurant', 'creator')),
  consented_at timestamptz not null,
  consent_version text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_signups_email_lower_unique
  on public.waitlist_signups (lower(email));

alter table public.waitlist_signups enable row level security;
revoke all on table public.waitlist_signups from anon, authenticated;
grant select, insert on table public.waitlist_signups to service_role;
