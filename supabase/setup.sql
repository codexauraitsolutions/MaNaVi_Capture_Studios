-- MaNaVi setup, for your EXISTING Supabase project.
-- Run once: Supabase dashboard → SQL Editor → New query → paste → Run.
-- 1. Adds one table for the admin Accounts section.
-- 2. Lets inquiries and testimonials use the new event types (Podcast, etc.).
-- No existing data is changed or removed.

-- ── 1. Accounts ──

create table if not exists public.account_transactions (
  id          uuid primary key default gen_random_uuid(),
  direction   text not null check (direction in ('in', 'out')),
  status      text not null default 'paid' check (status in ('paid', 'pending')),
  amount      numeric(12,2) not null check (amount > 0),
  txn_date    date not null default current_date,
  category    text not null,
  service     text not null default '',
  party       text not null default '',
  method      text not null default '',
  reference   text not null default '',
  notes       text not null default '',
  booking_id  uuid references public.bookings(id) on delete set null,
  created_by  text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists account_transactions_date_idx on public.account_transactions (txn_date desc);

-- Private: with row security on and no policies, the website's public key
-- cannot read or write this table. Only the admin panel's server can.
alter table public.account_transactions enable row level security;
revoke all on public.account_transactions from anon, authenticated;
grant all on public.account_transactions to service_role;

-- ── 2. New event types ──
-- These tables only accepted the original wedding event types.
do $$
declare c record;
begin
  for c in
    select con.conname, con.conrelid::regclass as tbl
    from pg_constraint con
    where con.contype = 'c'
      and con.conrelid in ('public.inquiries'::regclass, 'public.testimonials'::regclass)
      and pg_get_constraintdef(con.oid) like '%event_type%'
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end $$;

notify pgrst, 'reload schema';
