-- Apply once in the Supabase SQL editor. Public writes are exclusively through the submit Edge Function.
create table public.admin_profiles(user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
alter table public.admin_profiles enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admin_profiles where user_id=auth.uid()) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon,authenticated;
create policy "Read own admin membership" on public.admin_profiles for select to authenticated using(user_id=auth.uid());
create table public.properties(
 id text primary key default ('VP-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
 title text not null check(length(title) between 2 and 150), locality text not null, city text not null, state text not null, district text not null default '',
 type text not null, price numeric not null check(price>0), area numeric not null check(area>0), unit text not null check(unit in ('sq ft','sq yd','cents','acres')),
 beds integer not null default 0 check(beds>=0), image text not null default '', description text not null default '', amenities text[] not null default '{}',
 featured boolean not null default false, status text not null default 'Available' check(status in ('Available','Sold')),
 published boolean not null default false, created_at timestamptz not null default now()
);
alter table public.properties enable row level security;
create policy "Published public listings" on public.properties for select to anon,authenticated using(published=true);
create policy "Admin property management" on public.properties for all to authenticated using(public.is_admin()) with check(public.is_admin());
create table public.property_images(id uuid primary key default gen_random_uuid(),property_id text not null references public.properties(id) on delete cascade,url text not null,position integer not null default 0);
alter table public.property_images enable row level security;
create policy "Published images" on public.property_images for select to anon,authenticated using(exists(select 1 from public.properties p where p.id=property_id and p.published));
create policy "Admin image management" on public.property_images for all to authenticated using(public.is_admin()) with check(public.is_admin());
create table public.seller_submissions(id uuid primary key default gen_random_uuid(),reference text not null unique,payload jsonb not null,photos text[] not null default '{}',review_status text not null default 'Pending Review' check(review_status in ('Pending Review','Approved','Rejected')),property_id text references public.properties(id) on delete set null,status text not null default 'New' check(status in ('New','Contacted','In Progress','Closed')),notes text not null default '',created_at timestamptz not null default now());
create table public.buyer_enquiries(id uuid primary key default gen_random_uuid(),reference text not null unique,payload jsonb not null,status text not null default 'New' check(status in ('New','Contacted','In Progress','Closed')),notes text not null default '',created_at timestamptz not null default now());
create table public.contact_enquiries(like public.buyer_enquiries including all);
create table public.site_visit_requests(like public.buyer_enquiries including all);
alter table public.seller_submissions enable row level security;
alter table public.buyer_enquiries enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.site_visit_requests enable row level security;
create policy "Admin private submissions" on public.seller_submissions for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "Admin buyer leads" on public.buyer_enquiries for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "Admin contact leads" on public.contact_enquiries for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "Admin visit requests" on public.site_visit_requests for all to authenticated using(public.is_admin()) with check(public.is_admin());
create index on public.properties(published,created_at desc);
create index on public.seller_submissions(review_status,created_at desc);
create table public.submission_limits(key text primary key,count integer not null,expires_at timestamptz not null);
alter table public.submission_limits enable row level security;
create function public.allow_submission(rate_key text) returns boolean language plpgsql security definer set search_path='' as $$
declare hits integer;
begin
 delete from public.submission_limits where expires_at<now()-interval '1 hour';
 insert into public.submission_limits(key,count,expires_at) values(rate_key,1,now()+interval '10 minutes')
 on conflict(key) do update set count=case when public.submission_limits.expires_at<now() then 1 else public.submission_limits.count+1 end,expires_at=case when public.submission_limits.expires_at<now() then now()+interval '10 minutes' else public.submission_limits.expires_at end returning count into hits;
 return hits<=5;
end $$;
revoke all on function public.allow_submission(text) from public,anon,authenticated;
grant execute on function public.allow_submission(text) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('seller-private','seller-private',false,5242880,array['image/jpeg','image/png','image/webp']),('property-public','property-public',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "Admin photo access" on storage.objects for all to authenticated using(bucket_id in ('seller-private','property-public') and public.is_admin()) with check(bucket_id in ('seller-private','property-public') and public.is_admin());
-- No anon/authenticated INSERT policies on submissions. The Edge Function validates before service-role insertion.
-- Explicit grants keep the schema independent of project default privileges.
revoke all on public.admin_profiles,public.seller_submissions,public.buyer_enquiries,public.contact_enquiries,public.site_visit_requests,public.submission_limits from anon;
revoke all on public.submission_limits from authenticated;
revoke all on public.admin_profiles from authenticated;
grant select on public.admin_profiles to authenticated;
grant select on public.properties,public.property_images to anon;
grant select,insert,update,delete on public.properties,public.property_images,public.seller_submissions,public.buyer_enquiries,public.contact_enquiries,public.site_visit_requests to authenticated;
grant all on public.properties,public.property_images,public.seller_submissions,public.buyer_enquiries,public.contact_enquiries,public.site_visit_requests,public.submission_limits to service_role;
