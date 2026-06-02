create table if not exists places (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  city text not null,
  latitude double precision not null,
  longitude double precision not null,
  image_url text not null,
  difficulty text not null,
  parking boolean not null default false,
  created_at timestamptz not null default now()
);

alter table places enable row level security;

drop policy if exists "Public places are readable" on places;

create policy "Public places are readable"
on places
for select
to anon
using (true);
