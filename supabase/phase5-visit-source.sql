-- ════════════════════════════════════════════════════════════════════════════
-- PHASE 5 — WHERE A VISIT COMES FROM, AND A TABLE TO TRY A RESTORE
-- ════════════════════════════════════════════════════════════════════════════
-- WHAT IT ADDS:
--   1. three optional columns on public.events for a link's campaign tags
--      (utm_source, utm_medium, utm_campaign; at most 40 characters each).
--      A lead's tags go into its `data`, so inquiries needs nothing.
--   2. public.restore_test: an empty copy of the enquiries table, readable and
--      writable by the admin only, so a backup can be restored into it as a
--      trial (scripts/restore-test.mjs). It can be dropped afterwards.
--
-- No row is deleted or changed. Running it twice is harmless.
-- HOW TO RUN: Supabase → SQL Editor → New query → paste this whole file → Run.
-- UNDO: the commented block at the end.

begin;

alter table public.events
    add column if not exists utm_source   text,
    add column if not exists utm_medium   text,
    add column if not exists utm_campaign text;

alter table public.events drop constraint if exists events_utm_sizes;
alter table public.events add constraint events_utm_sizes check (
    length(coalesce(utm_source, '')) <= 40
    and length(coalesce(utm_medium, '')) <= 40
    and length(coalesce(utm_campaign, '')) <= 40
);

-- `like` copies the columns but not the access rules, so they are set here:
-- without them a new table could be read by anyone.
create table if not exists public.restore_test (like public.inquiries including all);
alter table public.restore_test enable row level security;
revoke all on public.restore_test from anon;
drop policy if exists restore_test_admin on public.restore_test;
create policy restore_test_admin on public.restore_test
    for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

commit;

notify pgrst, 'reload schema';


-- ── UNDO, only if ever needed ────────────────────────────────────────────────
-- Drops the trial table and the three tag columns (and the tags recorded in
-- them). To undo, remove the "-- " at the start of each line below and run them.
--
-- begin;
-- drop table if exists public.restore_test;
-- alter table public.events drop constraint if exists events_utm_sizes;
-- alter table public.events
--     drop column if exists utm_source,
--     drop column if exists utm_medium,
--     drop column if exists utm_campaign;
-- commit;
-- notify pgrst, 'reload schema';
