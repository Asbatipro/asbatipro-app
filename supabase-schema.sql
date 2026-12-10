-- AS BatiPro – schéma initial Supabase
-- À exécuter dans Supabase > SQL Editor. Les comptes Auth sont créés séparément.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'employee' check (role in ('admin','employee')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  address text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id),
  site_id uuid references public.sites(id),
  work_date date not null,
  status text not null check(status in ('Présent','Absent','En retard','Congé','Absence justifiée')),
  created_at timestamptz not null default now(),
  unique(employee_id,work_date)
);
create table if not exists public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id),
  site_id uuid not null references public.sites(id),
  attendance_id uuid references public.attendance(id),
  work_date date not null,
  status text not null default 'Envoyé',
  details text,
  comment text,
  created_at timestamptz not null default now()
);
create table if not exists public.report_tasks (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.daily_reports(id) on delete cascade,
  task_name text not null,
  quantity numeric(12,2) not null default 0,
  unit text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.report_photos (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.daily_reports(id) on delete cascade,
  employee_id uuid not null references public.profiles(id),
  storage_path text not null,
  file_name text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id),
  recipient_id uuid not null references public.profiles(id),
  body text not null check(length(trim(body)) > 0),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check(sender_id <> recipient_id)
);
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  reason text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin' and active=true);
$$;
create or replace function public.is_active_user() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and active=true);
$$;

alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.attendance enable row level security;
alter table public.daily_reports enable row level security;
alter table public.report_tasks enable row level security;
alter table public.report_photos enable row level security;
alter table public.messages enable row level security;
alter table public.audit_log enable row level security;

create policy "profiles_read_self_or_admin" on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy "profiles_admin_insert" on public.profiles for insert with check (public.is_admin());
create policy "profiles_admin_update" on public.profiles for update using (public.is_admin()) with check (public.is_admin());
create policy "profiles_admin_delete" on public.profiles for delete using (public.is_admin());

create policy "sites_read_active" on public.sites for select using (public.is_active_user() and (active=true or public.is_admin()));
create policy "sites_admin_insert" on public.sites for insert with check (public.is_admin());
create policy "sites_admin_update" on public.sites for update using (public.is_admin()) with check (public.is_admin());
create policy "sites_admin_delete" on public.sites for delete using (public.is_admin());

create policy "attendance_read_own_or_admin" on public.attendance for select using (employee_id=auth.uid() or public.is_admin());
create policy "attendance_insert_own" on public.attendance for insert with check (employee_id=auth.uid() and public.is_active_user());
create policy "attendance_admin_update" on public.attendance for update using (public.is_admin()) with check (public.is_admin());
create policy "attendance_admin_delete" on public.attendance for delete using (public.is_admin());

create policy "reports_read_own_or_admin" on public.daily_reports for select using (employee_id=auth.uid() or public.is_admin());
create policy "reports_insert_own" on public.daily_reports for insert with check (employee_id=auth.uid() and public.is_active_user());
create policy "reports_admin_update" on public.daily_reports for update using (public.is_admin()) with check (public.is_admin());
create policy "reports_admin_delete" on public.daily_reports for delete using (public.is_admin());

create policy "tasks_read_report_owner_or_admin" on public.report_tasks for select using (exists(select 1 from public.daily_reports r where r.id=report_id and (r.employee_id=auth.uid() or public.is_admin())));
create policy "tasks_insert_own_report" on public.report_tasks for insert with check (exists(select 1 from public.daily_reports r where r.id=report_id and r.employee_id=auth.uid()));
create policy "tasks_admin_update" on public.report_tasks for update using (public.is_admin()) with check (public.is_admin());
create policy "tasks_admin_delete" on public.report_tasks for delete using (public.is_admin());

create policy "photos_read_own_or_admin" on public.report_photos for select using (employee_id=auth.uid() or public.is_admin());
create policy "photos_insert_own_report" on public.report_photos for insert with check (employee_id=auth.uid() and exists(select 1 from public.daily_reports r where r.id=report_id and r.employee_id=auth.uid()));
create policy "photos_admin_delete" on public.report_photos for delete using (public.is_admin());

create policy "messages_read_participants_or_admin" on public.messages for select using (sender_id=auth.uid() or recipient_id=auth.uid() or public.is_admin());
create policy "messages_send_admin_to_any" on public.messages for insert with check (public.is_admin() and sender_id=auth.uid());
create policy "messages_employee_reply_admin_only" on public.messages for insert with check (
  sender_id=auth.uid() and not public.is_admin() and exists(select 1 from public.profiles p where p.id=recipient_id and p.role='admin' and p.active=true)
);
create policy "messages_admin_update" on public.messages for update using (public.is_admin()) with check (public.is_admin());

create policy "audit_read_admin" on public.audit_log for select using (public.is_admin());
create policy "audit_insert_admin" on public.audit_log for insert with check (public.is_admin() and actor_id=auth.uid());

insert into storage.buckets(id,name,public) values ('chantier-photos','chantier-photos',false) on conflict(id) do nothing;
create policy "photos_bucket_read_owner_or_admin" on storage.objects for select using (
 bucket_id='chantier-photos' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin())
);
create policy "photos_bucket_upload_own_folder" on storage.objects for insert with check (
 bucket_id='chantier-photos' and (storage.foldername(name))[1]=auth.uid()::text and public.is_active_user()
);
create policy "photos_bucket_delete_admin" on storage.objects for delete using (bucket_id='chantier-photos' and public.is_admin());

-- Créez d'abord le patron dans Supabase Auth, puis ajoutez son profil admin :
-- insert into public.profiles(id,full_name,role) values ('UUID_AUTH_DU_PATRON','Patron AS BatiPro','admin');
