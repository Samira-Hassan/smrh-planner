create table public.planner_data (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null check (char_length(key) <= 100),
  v text not null check (octet_length(v) <= 1000000),
  t bigint not null,
  primary key (user_id, key)
);
alter table public.planner_data enable row level security;
create policy "own rows only" on public.planner_data for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
revoke all on public.planner_data from anon;
grant select, insert, update, delete on public.planner_data to authenticated;

create function public.delete_my_account() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = auth.uid() $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
