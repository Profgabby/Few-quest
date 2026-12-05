-- REVIEW CANDIDATE ONLY. Apply to a verified disposable development project, never production.
begin;
create schema sv_membership;
revoke all on schema sv_membership from public,anon,authenticated;
create table sv_membership.workspaces(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('personal','family','school','publisher')));
create table sv_membership.memberships(account_id uuid references auth.users(id) on delete cascade,scope_id uuid references sv_membership.workspaces(id) on delete cascade,role text not null check(role in ('reader','guardian','teacher','school_admin','author','editor','publisher_admin','platform_admin')),status text not null check(status in ('active','invited','suspended','revoked')),primary key(account_id,scope_id,role));
create table sv_membership.subscriptions(scope_id uuid primary key references sv_membership.workspaces(id) on delete cascade,plan text not null check(plan in ('free','plus','family','school')),status text not null check(status in ('active','trialing','past_due','canceled','expired','suspended')),starts_at timestamptz not null,ends_at timestamptz,cancel_at_period_end boolean not null default false,provider text not null check(provider in ('internal','stripe','paystack')),seat_limit integer check(seat_limit>0),check(ends_at is null or ends_at>starts_at),check(plan='free' or ends_at is not null));
create table sv_membership.resources(id uuid primary key default gen_random_uuid(),scope_id uuid not null references sv_membership.workspaces(id) on delete cascade);
create table sv_membership.resource_permissions(resource_id uuid references sv_membership.resources(id) on delete cascade,account_id uuid references auth.users(id) on delete cascade,role text not null,action text not null,primary key(resource_id,account_id,role,action));
create table sv_membership.seats(scope_id uuid references sv_membership.workspaces(id) on delete cascade,profile_id uuid not null,primary key(scope_id,profile_id));
alter table sv_membership.workspaces enable row level security;
alter table sv_membership.memberships enable row level security;
alter table sv_membership.subscriptions enable row level security;
alter table sv_membership.resources enable row level security;
alter table sv_membership.resource_permissions enable row level security;
alter table sv_membership.seats enable row level security;
-- No direct client grants or policies: default deny. Privileged adapter not enabled.
revoke all on all tables in schema sv_membership from public,anon,authenticated;
-- Internal transaction primitive, not a client RPC. Caller authorization and profile ownership must be checked before exposure.
create function sv_membership.allocate_seat(p_scope uuid,p_profile uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare s sv_membership.subscriptions%rowtype; k text; capacity integer;
begin
 select kind into k from sv_membership.workspaces where id=p_scope for update;
 if not found then return false; end if;
 select * into s from sv_membership.subscriptions where scope_id=p_scope for update;
 if not found or s.status not in ('active','trialing') or s.starts_at>now() or s.ends_at is null or s.ends_at<=now() then return false; end if;
 capacity:=case when k='family' and s.plan='family' then 5 when k='school' and s.plan='school' then s.seat_limit else null end;
 if capacity is null then return false; end if;
 if exists(select 1 from sv_membership.seats where scope_id=p_scope and profile_id=p_profile) then return true; end if;
 if (select count(*) from sv_membership.seats where scope_id=p_scope)>=capacity then return false; end if;
 insert into sv_membership.seats values(p_scope,p_profile);
 return true;
end $$;
revoke all on function sv_membership.allocate_seat(uuid,uuid) from public,anon,authenticated;
commit;
