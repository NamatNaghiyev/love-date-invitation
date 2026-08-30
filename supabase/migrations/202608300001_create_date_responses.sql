create table if not exists public.date_responses (
  id uuid primary key default gen_random_uuid(),
  answer text not null check (answer = 'yes'),
  preferred_date date not null check (preferred_date >= current_date),
  preferred_time time not null,
  food text not null check (char_length(food) between 1 and 80),
  note text check (note is null or char_length(note) <= 280),
  created_at timestamptz not null default now()
);

alter table public.date_responses enable row level security;

revoke all on table public.date_responses from anon, authenticated;
grant insert on table public.date_responses to anon, authenticated;

create policy "public_can_submit_date_response"
on public.date_responses
for insert
to anon, authenticated
with check (
  answer = 'yes'
  and preferred_date >= current_date
  and char_length(food) between 1 and 80
  and (note is null or char_length(note) <= 280)
);

comment on table public.date_responses is
  'Stores private date invitation replies. Public clients may insert but cannot read, update, or delete rows.';
