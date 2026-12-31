-- Version 10: four dashboards, an admin, a passkey, 1-hour sessions, two-step approvals,
-- archived departments, notifications and a log book.
-- The passkey is not in this file. Set it once in the Supabase SQL editor:
--   update private.app_settings
--   set passkey_hash = extensions.crypt('<the passkey>', extensions.gen_salt('bf', 10));

-- ---------------------------------------------------------------- Copy of the Version 9 data
create schema backup_v9;
revoke all on schema backup_v9 from public;
create table backup_v9.profiles as table public.profiles;
create table backup_v9.employees as table public.employees;
create table backup_v9.departments as table public.departments;
create table backup_v9.courses as table public.courses;
create table backup_v9.training_requests as table public.training_requests;
create table backup_v9.course_changes as table public.course_changes;
create table backup_v9.request_attachments as table public.request_attachments;
create table backup_v9.attachment_types as table public.attachment_types;

-- ---------------------------------------------------------------- Tables
-- One row. `maintenance_until` in the future closes the system for everyone but the admins.
create table private.app_settings (
  id boolean primary key default true check (id),
  passkey_hash text,
  maintenance_until timestamptz
);
insert into private.app_settings default values;

-- One row for each sign-in. Without `verified_at` the session can read nothing.
create table private.session_checks (
  session_id uuid primary key references auth.sessions (id) on delete cascade,
  account_id uuid not null references auth.users (id) on delete cascade,
  wrong_tries integer not null default 0,
  verified_at timestamptz,
  expires_at timestamptz
);
create index session_checks_account_id_idx on private.session_checks (account_id);

alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
    check (role in ('employee', 'supervisor', 'manager', 'admin')),
  add column current_login_at timestamptz,
  -- Shown as "last login": the sign-in before this one.
  add column previous_login_at timestamptz,
  add column suspended_until timestamptz,
  add column suspension_reason text
    check (btrim(suspension_reason) <> '' and char_length(suspension_reason) <= 500),
  -- Both empty: an admin forever. The dates are days in Kuwait.
  add column admin_from date,
  add column admin_until date check (admin_until >= admin_from);
update public.profiles as profile set current_login_at = account.last_sign_in_at
from auth.users as account where account.id = profile.id;

-- One manager for all departments.
create unique index profiles_one_manager_key on public.profiles (role) where role = 'manager';

alter table public.departments add column archived_at timestamptz;

-- Supervisors no longer edit courses: they suggest new ones as requests.
drop table public.course_changes;
drop function private.apply_course_change();

-- All prices are in KWD. Agreed rate: 1 USD = 0.307 KWD.
update public.courses set cost = round(cost * 0.307, 3), currency = 'KWD' where currency = 'USD';
update public.training_requests set cost = round(cost * 0.307, 3), currency = 'KWD'
where currency = 'USD';

alter table public.courses drop constraint courses_currency_check;
alter table public.courses
  alter column currency set default 'KWD',
  add constraint courses_currency_check check (currency = 'KWD'),
  -- Empty: the price is not known.
  alter column cost drop not null,
  add column link text check (link ~ '^https?://[^\s]+$' and char_length(link) <= 500),
  add column audience text not null default 'everyone'
    check (audience in ('everyone', 'supervisors', 'department'));
update public.courses set audience = 'department' where department_id is not null;
alter table public.courses add constraint courses_audience_department_check
  check ((audience = 'department') = (department_id is not null));

alter table public.training_requests drop constraint training_requests_currency_check;
alter table public.training_requests drop constraint training_requests_status_check;
alter table public.training_requests
  alter column currency set default 'KWD',
  add constraint training_requests_currency_check check (currency = 'KWD'),
  alter column cost drop not null,
  -- 'accepted': the supervisor said yes, and the manager decides next.
  add constraint training_requests_status_check
    check (status in ('pending', 'accepted', 'approved', 'rejected')),
  add column course_id bigint references public.courses (id) on delete set null,
  add column is_suggestion boolean not null default false,
  add column link text check (link ~ '^https?://[^\s]+$' and char_length(link) <= 500);
create index training_requests_course_id_idx on public.training_requests (course_id);
-- A course can be requested again only after it was declined.
create unique index training_requests_one_open_key
  on public.training_requests (employee_number, course_id) where status <> 'rejected';

-- Separate from the request, because an employee may not read the manager's note.
create table public.request_notes (
  request_id bigint not null,
  employee_number bigint not null,
  author text not null check (author in ('requester', 'supervisor', 'manager')),
  note text not null check (btrim(note) <> '' and char_length(note) <= 500),
  created_at timestamptz not null default now(),
  primary key (request_id, employee_number, author),
  foreign key (request_id, employee_number)
    references public.training_requests (id, employee_number) on delete cascade on update cascade
);

create table public.notifications (
  id bigint generated always as identity primary key,
  account_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_account_id_idx on public.notifications (account_id, id desc);

-- The log book. Nobody can change it through the app. Names stay after an account is deleted.
create table public.log_entries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid,
  actor_name text,
  actor_role text,
  action text not null,
  details jsonb not null default '{}'
);

-- ---------------------------------------------------------------- Who is asking
create function private.session_id() returns uuid
language sql stable set search_path = '' as $$
  select nullif(auth.jwt() ->> 'session_id', '')::uuid
$$;

create function private.kuwait_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Kuwait')::date
$$;

-- 'ready' is the only state in which data can be read or changed.
create function private.session_state() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me public.profiles;
  session private.session_checks;
  closed_until timestamptz;
begin
  select * into me from public.profiles where id = (select auth.uid());
  if me.id is null
    or not exists (select 1 from auth.sessions where id = private.session_id() and user_id = me.id)
  then
    return jsonb_build_object('state', 'signed-out');
  end if;

  select * into session from private.session_checks where session_id = private.session_id();
  if session.verified_at is null then
    return jsonb_build_object('state', 'passkey');
  end if;
  if session.expires_at <= now() then
    return jsonb_build_object('state', 'expired');
  end if;
  if me.suspended_until > now() then
    return jsonb_build_object('state', 'suspended', 'until', me.suspended_until,
      'reason', me.suspension_reason);
  end if;
  if me.role = 'admin' and (me.admin_from > private.kuwait_today()
    or me.admin_until < private.kuwait_today())
  then
    return jsonb_build_object('state', 'admin-ended', 'from', me.admin_from, 'to', me.admin_until);
  end if;
  select maintenance_until into closed_until from private.app_settings;
  if closed_until > now() and me.role <> 'admin' then
    return jsonb_build_object('state', 'maintenance', 'until', closed_until);
  end if;
  return jsonb_build_object('state', 'ready', 'role', me.role, 'expires_at', session.expires_at);
end $$;

-- The caller's profile, or an empty one when the session is not ready.
create function private.me() returns public.profiles
language sql stable security definer set search_path = '' as $$
  select profile from public.profiles as profile
  where profile.id = (select auth.uid()) and private.session_state() ->> 'state' = 'ready'
$$;

create or replace function private.current_employee_id() returns bigint
language sql stable security definer set search_path = '' as $$
  select (private.me()).employee_id
$$;
create or replace function private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select (private.me()).role
$$;
create or replace function private.my_department_id() returns bigint
language sql stable security definer set search_path = '' as $$
  select (private.me()).department_id
$$;
-- The admin can do everything the manager can.
create function private.is_manager() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((private.me()).role in ('manager', 'admin'), false)
$$;

create or replace function private.is_my_employee(employee bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from private.me() as me
    join public.departments as department on department.id = me.department_id
    join public.employees as member on member.emp_deprmnt = department.name_en
    where me.role = 'supervisor'
      and member.emp_id = employee
      and not exists (
        select 1 from public.profiles as account
        where account.employee_id = member.emp_id and account.role <> 'employee'
      )
  )
$$;

create or replace function private.can_see_employee(employee text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case when employee ~ '^[0-9]{1,18}$' then coalesce(
    employee::bigint = private.current_employee_id()
    or private.is_manager()
    or private.is_my_employee(employee::bigint), false)
  else false end
$$;

-- ---------------------------------------------------------------- Log book and notifications
create function private.log(action text, details jsonb default '{}') returns void
language sql security definer set search_path = '' as $$
  insert into public.log_entries (actor_id, actor_name, actor_role, action, details)
  select auth.uid(), actor.name, actor.role, log.action, log.details
  from (select 1) as one left join public.profiles as actor on actor.id = auth.uid()
$$;

-- Never tells people about their own action.
create function private.notify(recipients uuid[], kind text, details jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (account_id, kind, details)
  select distinct recipient, notify.kind, notify.details
  from unnest(recipients) as recipient
  where recipient is not null and recipient is distinct from auth.uid()
$$;

create function private.account_of(employee bigint) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.profiles where employee_id = employee
$$;

create function private.supervisors_of(employee bigint) returns uuid[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(account.id), '{}')
  from public.employees as member
  join public.departments as department on department.name_en = member.emp_deprmnt
  join public.profiles as account
    on account.department_id = department.id and account.role = 'supervisor'
  where member.emp_id = employee
$$;

create function private.managers() returns uuid[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(id), '{}') from public.profiles where role = 'manager'
$$;

create function private.log_department() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.log('department_added', jsonb_build_object('name', new.name_en));
  elsif (new.name_en, new.name_ar) is distinct from (old.name_en, old.name_ar) then
    perform private.log('department_edited',
      jsonb_build_object('name', new.name_en, 'before', old.name_en));
  end if;
  return null;
end $$;
create trigger log_department after insert or update on public.departments
  for each row execute function private.log_department();

create function private.log_course() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log(
    case tg_op when 'INSERT' then 'course_added' when 'UPDATE' then 'course_edited'
      else 'course_deleted' end,
    jsonb_build_object('course', case when tg_op = 'DELETE' then old.title_en else new.title_en end));
  if tg_op = 'INSERT' then
    perform private.notify(
      array(
        select id from public.profiles
        where role in ('employee', 'supervisor')
          and (new.audience = 'everyone'
            or (new.audience = 'supervisors' and role = 'supervisor')
            or (new.audience = 'department' and department_id = new.department_id
              and role = 'employee'))
      ),
      'course_new', jsonb_build_object('course', new.title_en, 'course_ar', new.title_ar));
  end if;
  return null;
end $$;
create trigger log_course after insert or update or delete on public.courses
  for each row execute function private.log_course();

create function private.log_employee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log('employee_added',
    jsonb_build_object('person', new.emp_name, 'number', new.emp_id));
  return null;
end $$;
-- An account's own record is logged as 'account_created' instead.
create trigger log_employee after insert on public.employees
  for each row when (auth.uid() is not null) execute function private.log_employee();

create function private.log_attachment_type() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.is_enabled, new.max_kb) is distinct from (old.is_enabled, old.max_kb) then
    perform private.log('file_type_changed', jsonb_build_object('type', new.extension,
      'enabled', new.is_enabled, 'max_kb', new.max_kb));
  end if;
  return null;
end $$;
create trigger log_attachment_type after update on public.attachment_types
  for each row execute function private.log_attachment_type();

create function private.log_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.name, new.department_id, new.extension) is distinct from
     (old.name, old.department_id, old.extension)
  then
    perform private.log('profile_edited', jsonb_build_object('person', new.name));
  end if;
  if new.photo_path is distinct from old.photo_path then
    perform private.log('photo_changed', jsonb_build_object('person', new.name));
  end if;
  return null;
end $$;
create trigger log_profile after update on public.profiles
  for each row execute function private.log_profile();

-- Signing in is not an edit of the profile.
drop trigger set_modification_at on public.profiles;
create trigger set_modification_at
  before update of name, department_id, extension, role, photo_path on public.profiles
  for each row execute function private.set_modification_at();

-- ---------------------------------------------------------------- Accounts
create or replace function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  new_name text := btrim(new.raw_user_meta_data ->> 'name');
  new_department public.departments;
  new_employee_id bigint;
begin
  select * into strict new_department from public.departments
  where name_en = new.raw_user_meta_data ->> 'department' and archived_at is null;

  -- Skips IDs that were typed in by hand.
  loop
    new_employee_id := nextval('public.employees_emp_id_seq');
    exit when not exists (select 1 from public.employees where emp_id = new_employee_id);
  end loop;

  insert into public.employees (emp_id, emp_name, emp_deprmnt)
  values (new_employee_id, new_name, new_department.name_en);
  insert into public.profiles (id, employee_id, name, department_id, extension)
  values (new.id, new_employee_id, new_name, new_department.id, new.raw_user_meta_data ->> 'extension');

  insert into public.log_entries (actor_id, actor_name, actor_role, action, details)
  values (new.id, new_name, 'employee', 'account_created',
    jsonb_build_object('person', new_name, 'number', new_employee_id));
  perform private.notify(
    array(select id from public.profiles where role in ('admin', 'manager')),
    'account_new', jsonb_build_object('person', new_name));
  return new;
end $$;

-- Supervisors cannot move themselves, and nobody can move into an archived department.
create or replace function private.keep_supervisor_department() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.department_id <> old.department_id then
    if old.role = 'supervisor' and old.id = (select auth.uid()) then
      raise exception 'A supervisor cannot change department' using errcode = '42501';
    end if;
    if exists (select 1 from public.departments
      where id = new.department_id and archived_at is not null)
    then
      raise exception 'This department is archived' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;

create or replace function private.remove_unused_employee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.employees
  where emp_id = old.employee_id
    and not exists (select 1 from public.training_requests where employee_number = old.employee_id);
  update public.employees set photo_path = null where emp_id = old.employee_id;
  return old;
end $$;

-- ---------------------------------------------------------------- Sign-in
-- The state of the caller's session, for the app.
create function public.session_state() returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.session_state()
$$;

-- Null when the system is open. Signed-out visitors see it on the sign-in page.
create function public.maintenance_until() returns timestamptz
language sql stable security definer set search_path = '' as $$
  select maintenance_until from private.app_settings where maintenance_until > now()
$$;

-- 'ok', 'wrong', 'locked' (three wrong tries end the session) or 'signed-out'.
create function public.verify_passkey(passkey text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  this_session uuid := private.session_id();
  hash text;
  tries integer;
begin
  if not exists (select 1 from auth.sessions
    where id = this_session and user_id = (select auth.uid()))
  then
    return 'signed-out';
  end if;
  select passkey_hash into hash from private.app_settings;
  if hash is null then raise exception 'The passkey is not set'; end if;

  insert into private.session_checks (session_id, account_id)
  values (this_session, auth.uid()) on conflict do nothing;
  select wrong_tries into tries from private.session_checks
  where session_id = this_session for update;
  if exists (select 1 from private.session_checks
    where session_id = this_session and verified_at is not null)
  then
    return 'ok';
  end if;

  if extensions.crypt(coalesce(passkey, ''), hash) = hash then
    -- The session lasts 1 hour (3600 seconds).
    update private.session_checks
    set verified_at = now(), expires_at = now() + interval '3600 seconds'
    where session_id = this_session;
    update public.profiles
    set previous_login_at = current_login_at, current_login_at = now()
    where id = auth.uid();
    perform private.log('login');
    return 'ok';
  end if;

  perform private.log('passkey_wrong', jsonb_build_object('try', tries + 1));
  if tries + 1 >= 3 then
    delete from auth.sessions where id = this_session;
    return 'locked';
  end if;
  update private.session_checks set wrong_tries = tries + 1 where session_id = this_session;
  return 'wrong';
end $$;

-- Another hour, only while the session is still running. Returns when it ends, or null.
create function public.resume_session() returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  ends_at timestamptz;
begin
  if private.session_state() ->> 'state' <> 'ready' then return null; end if;
  update private.session_checks set expires_at = now() + interval '3600 seconds'
  where session_id = private.session_id() returning expires_at into ends_at;
  perform private.log('session_resumed');
  return ends_at;
end $$;

create function public.end_session(timed_out boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from private.session_checks
    where session_id = private.session_id() and verified_at is not null)
  then
    perform private.log(case when timed_out then 'session_timed_out' else 'logout' end);
  end if;
  delete from auth.sessions where id = private.session_id() and user_id = auth.uid();
end $$;

-- ---------------------------------------------------------------- Requests
-- Employees of a department without a supervisor go straight to the manager. So do supervisors.
create function private.needs_supervisor(employee bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select cardinality(private.supervisors_of(employee)) > 0
    and not exists (
      select 1 from public.profiles where employee_id = employee and role <> 'employee'
    )
$$;

-- Which decision the caller may take now: 'supervisor', 'manager' or none.
create function private.decision_for(request public.training_requests) returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  me public.profiles := private.me();
begin
  if me.id is null or request.status not in ('pending', 'accepted')
    or request.employee_number = me.employee_id
  then
    return null;
  end if;
  if request.status = 'pending' and private.needs_supervisor(request.employee_number) then
    return case when me.role = 'admin' or private.is_my_employee(request.employee_number)
      then 'supervisor' end;
  end if;
  -- While the manager is suspended nobody takes the final decision.
  return case when me.role = 'manager' or (me.role = 'admin' and not exists (
      select 1 from public.profiles where role = 'manager' and suspended_until > now()
    )) then 'manager' end;
end $$;

-- A computed column: select `decision` from `training_requests`.
create function public.decision(request public.training_requests) returns text
language sql stable security definer set search_path = '' as $$
  select private.decision_for(request)
$$;

create function private.can_see_course(course public.courses) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    me.role in ('manager', 'admin')
    or course.audience = 'everyone'
    or (course.audience = 'supervisors' and me.role = 'supervisor')
    or (course.audience = 'department' and course.department_id = me.department_id), false)
  from private.me() as me
$$;

-- Saves the note and the files of a new request, and tells whoever decides on it.
create function private.finish_request(request public.training_requests, note text, files jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  goes_to_supervisor boolean := private.needs_supervisor(request.employee_number);
  person text;
begin
  if btrim(coalesce(note, '')) <> '' then
    insert into public.request_notes (request_id, employee_number, author, note)
    values (request.id, request.employee_number, 'requester', btrim(note));
  end if;
  insert into public.request_attachments (request_id, employee_number, slot, name, path)
  select request.id, request.employee_number, file.position, file.value ->> 'name',
    file.value ->> 'path'
  from jsonb_array_elements(coalesce(files, '[]')) with ordinality as file (value, position);

  select emp_name into person from public.employees where emp_id = request.employee_number;
  perform private.log(case when request.is_suggestion then 'course_suggested' else 'request_sent' end,
    jsonb_build_object('request', request.id, 'course', request.course));
  perform private.notify(
    case when goes_to_supervisor then private.supervisors_of(request.employee_number)
      else private.managers() end,
    'request_new',
    jsonb_build_object('request', request.id, 'course', request.course, 'person', person));
end $$;

create function private.check_can_request() returns public.profiles
language plpgsql stable security definer set search_path = '' as $$
declare
  me public.profiles := private.me();
begin
  if me.id is null or me.role not in ('employee', 'supervisor') then
    raise exception 'Only employees and supervisors send requests' using errcode = '42501';
  end if;
  if exists (select 1 from public.departments
    where id = me.department_id and archived_at is not null)
  then
    raise exception 'The department is archived' using errcode = '42501';
  end if;
  return me;
end $$;

-- One request for each chosen course, all or nothing.
-- items: [{"course": 1, "note": "...", "files": [{"name": "...", "path": "..."}]}]
create function public.request_courses(items jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  me public.profiles := private.check_can_request();
  item jsonb;
  course public.courses;
  saved public.training_requests;
begin
  if jsonb_array_length(items) not between 1 and 50 then
    raise exception 'Choose 1 to 50 courses' using errcode = '22023';
  end if;
  for item in select value from jsonb_array_elements(items) loop
    select * into course from public.courses where id = (item ->> 'course')::bigint;
    if course.id is null or not private.can_see_course(course)
      or course.starts_on < private.kuwait_today()
      or (course.audience = 'department' and me.role = 'supervisor')
    then
      raise exception 'This course is not available' using errcode = '42501';
    end if;
    insert into public.training_requests
      (employee_number, course, starts_on, days, cost, link, course_id)
    values (me.employee_id, course.title_en, course.starts_on, course.days, course.cost,
      course.link, course.id)
    returning * into saved;
    perform private.finish_request(saved, item ->> 'note', item -> 'files');
  end loop;
  return jsonb_array_length(items);
end $$;

create function public.suggest_course(
  name text, starts_on date, days integer, link text, cost numeric default null,
  note text default null, files jsonb default '[]'
) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  me public.profiles := private.check_can_request();
  saved public.training_requests;
begin
  if starts_on is null or starts_on < private.kuwait_today() or link is null then
    raise exception 'The course is not valid' using errcode = '22023';
  end if;
  insert into public.training_requests
    (employee_number, course, starts_on, days, cost, link, is_suggestion)
  values (me.employee_id, btrim(name), suggest_course.starts_on, suggest_course.days,
    suggest_course.cost, suggest_course.link, true)
  returning * into saved;
  perform private.finish_request(saved, note, files);
  return saved.id;
end $$;

-- The supervisor's yes sends the request on to the manager. The manager's yes is final,
-- and also publishes a suggested course for the chosen audience.
create function public.decide_request(
  request_id bigint, approve boolean, note text default null,
  audience text default null, department_id bigint default null
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  request public.training_requests;
  step text;
  new_status text;
  new_course_id bigint;
  info jsonb;
begin
  select * into request from public.training_requests where id = request_id for update;
  step := private.decision_for(request);
  if request.id is null or step is null then return false; end if;

  new_status := case when not approve then 'rejected'
    when step = 'supervisor' then 'accepted' else 'approved' end;
  if new_status = 'approved' and request.is_suggestion then
    insert into public.courses
      (title_en, title_ar, starts_on, days, cost, link, audience, department_id)
    values (request.course, request.course, request.starts_on, request.days, request.cost,
      request.link, decide_request.audience, decide_request.department_id)
    returning id into new_course_id;
  end if;
  update public.training_requests
  set status = new_status, course_id = coalesce(new_course_id, course_id)
  where id = request.id and employee_number = request.employee_number;
  if btrim(coalesce(note, '')) <> '' then
    insert into public.request_notes (request_id, employee_number, author, note)
    values (request.id, request.employee_number, step, btrim(note));
  end if;

  info := jsonb_build_object('request', request.id, 'course', request.course, 'person',
    (select emp_name from public.employees where emp_id = request.employee_number));
  perform private.log('request_' || new_status, info);
  perform private.notify(array[private.account_of(request.employee_number)],
    'request_' || new_status, info);
  if step = 'supervisor' and approve then
    perform private.notify(private.managers(), 'request_final', info);
  elsif step = 'manager' and private.needs_supervisor(request.employee_number) then
    perform private.notify(private.supervisors_of(request.employee_number),
      'team_' || new_status, info);
  end if;
  return true;
end $$;

-- ---------------------------------------------------------------- Departments
-- 'pending': open requests stop it. 'archived': it has people, requests or courses.
create function public.remove_department(department_id bigint) returns text
language plpgsql security definer set search_path = '' as $$
declare
  department public.departments;
begin
  if not private.is_manager() then
    raise exception 'Managers only' using errcode = '42501';
  end if;
  select * into department from public.departments
  where id = remove_department.department_id and archived_at is null for update;
  if department.id is null then return 'failed'; end if;

  if exists (
    select 1 from public.training_requests as request
    join public.employees as member on member.emp_id = request.employee_number
    where member.emp_deprmnt = department.name_en and request.status in ('pending', 'accepted')
  ) then
    return 'pending';
  end if;
  if exists (select 1 from public.employees where emp_deprmnt = department.name_en)
    or exists (select 1 from public.profiles as p where p.department_id = department.id)
    or exists (select 1 from public.courses as c where c.department_id = department.id)
  then
    update public.departments set archived_at = now() where id = department.id;
    perform private.log('department_archived', jsonb_build_object('name', department.name_en));
    perform private.notify(
      array(select p.id from public.profiles as p where p.department_id = department.id),
      'department_archived',
      jsonb_build_object('name', department.name_en, 'name_ar', department.name_ar));
    return 'archived';
  end if;
  delete from public.departments where id = department.id;
  perform private.log('department_deleted', jsonb_build_object('name', department.name_en));
  return 'deleted';
end $$;

-- ---------------------------------------------------------------- People and administration
-- Emails, suspensions and admin dates are for the admins only.
create function public.list_accounts() returns table (
  employee_id bigint, name text, role text, department_id bigint, department_en text,
  department_ar text, photo_path text, created_at timestamptz, email text,
  suspended_until timestamptz, suspension_reason text, admin_from date, admin_until date,
  is_me boolean
)
language plpgsql stable security definer set search_path = '' as $$
declare
  is_admin boolean := coalesce(private.my_role() = 'admin', false);
begin
  if not private.is_manager() then
    raise exception 'Managers only' using errcode = '42501';
  end if;
  return query
    select p.employee_id, p.name, p.role, p.department_id, d.name_en, d.name_ar, p.photo_path,
      p.created_at,
      case when is_admin then account.email::text end,
      case when is_admin and p.suspended_until > now() then p.suspended_until end,
      case when is_admin and p.suspended_until > now() then p.suspension_reason end,
      case when is_admin then p.admin_from end,
      case when is_admin then p.admin_until end,
      p.id = auth.uid()
    from public.profiles as p
    join public.departments as d on d.id = p.department_id
    join auth.users as account on account.id = p.id
    order by array_position(array['admin', 'manager', 'supervisor', 'employee'], p.role),
      p.employee_id;
end $$;

-- Finds an account that the calling admin may change. Never the caller's own, and a
-- temporary admin cannot touch other admins.
create function private.target_account(employee bigint) returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare
  me public.profiles := private.me();
  target public.profiles;
begin
  if me.role is distinct from 'admin' then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  select * into target from public.profiles where employee_id = employee for update;
  if target.id is null or target.id = me.id
    or (target.role = 'admin' and me.admin_until is not null)
  then
    raise exception 'This account cannot be changed' using errcode = '42501';
  end if;
  return target;
end $$;

-- The manager can only turn an employee into a supervisor.
create function public.promote_employee(employee bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target public.profiles;
begin
  if not private.is_manager() then
    raise exception 'Managers only' using errcode = '42501';
  end if;
  update public.profiles set role = 'supervisor'
  where employee_id = employee and role = 'employee' returning * into target;
  if target.id is null then
    raise exception 'This account is not an employee' using errcode = '42501';
  end if;
  perform private.log('role_changed',
    jsonb_build_object('person', target.name, 'before', 'employee', 'role', 'supervisor'));
  perform private.notify(array[target.id], 'role_changed', jsonb_build_object('role', 'supervisor'));
end $$;

-- Admins only. A new manager takes over from the old one, who becomes an employee.
create function public.set_account(
  employee bigint, new_role text, new_department_id bigint,
  new_admin_from date default null, new_admin_until date default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target public.profiles := private.target_account(employee);
  old_manager public.profiles;
begin
  if target.role = 'manager' and new_role <> 'manager' then
    raise exception 'Choose another manager instead' using errcode = '42501';
  end if;
  if new_role = 'admin' and (private.me()).admin_until is not null then
    raise exception 'A temporary admin cannot add admins' using errcode = '42501';
  end if;
  if new_role = 'manager' and target.role <> 'manager' then
    update public.profiles set role = 'employee', suspended_until = null, suspension_reason = null
    where role = 'manager' returning * into old_manager;
    if old_manager.id is not null then
      perform private.log('role_changed', jsonb_build_object('person', old_manager.name,
        'before', 'manager', 'role', 'employee'));
      perform private.notify(array[old_manager.id], 'role_changed',
        jsonb_build_object('role', 'employee'));
    end if;
  end if;
  update public.profiles set
    role = new_role,
    department_id = new_department_id,
    admin_from = case when new_role = 'admin' then new_admin_from end,
    admin_until = case when new_role = 'admin' then new_admin_until end
  where id = target.id;
  if new_role <> target.role then
    perform private.log('role_changed',
      jsonb_build_object('person', target.name, 'before', target.role, 'role', new_role));
    perform private.notify(array[target.id], 'role_changed', jsonb_build_object('role', new_role));
  elsif new_role = 'admin' and (new_admin_from, new_admin_until)
    is distinct from (target.admin_from, target.admin_until)
  then
    perform private.log('admin_dates_changed', jsonb_build_object('person', target.name,
      'from', new_admin_from, 'to', new_admin_until));
  end if;
end $$;

create function public.reset_password(employee bigint, new_password text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target public.profiles := private.target_account(employee);
begin
  if char_length(new_password) < 8 or octet_length(new_password) > 72 then
    raise exception 'The password needs 8 to 72 characters' using errcode = '22023';
  end if;
  update auth.users set
    encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf', 10)),
    updated_at = now()
  where id = target.id;
  -- Signs the account out everywhere.
  delete from auth.sessions where user_id = target.id;
  perform private.log('password_reset', jsonb_build_object('person', target.name));
  perform private.notify(array[target.id], 'password_reset', '{}');
end $$;

-- The manager's account can never be deleted.
create function public.delete_account(employee bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target public.profiles := private.target_account(employee);
begin
  if target.role = 'manager' then
    raise exception 'The manager account cannot be deleted' using errcode = '42501';
  end if;
  perform private.log('account_deleted', jsonb_build_object('person', target.name));
  delete from auth.users where id = target.id;
end $$;

create function public.suspend_manager(hours integer, reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  manager public.profiles;
begin
  if private.my_role() is distinct from 'admin' then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if hours is null or hours not between 1 and 8760 or btrim(coalesce(reason, '')) = '' then
    raise exception 'A duration and a reason are needed' using errcode = '22023';
  end if;
  update public.profiles
  set suspended_until = now() + make_interval(hours => hours), suspension_reason = btrim(reason)
  where role = 'manager' returning * into manager;
  if manager.id is null then raise exception 'There is no manager'; end if;
  perform private.log('manager_suspended', jsonb_build_object('person', manager.name,
    'until', manager.suspended_until, 'reason', manager.suspension_reason));
end $$;

create function public.end_suspension() returns void
language plpgsql security definer set search_path = '' as $$
declare
  manager public.profiles;
begin
  if private.my_role() is distinct from 'admin' then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  update public.profiles set suspended_until = null, suspension_reason = null
  where role = 'manager' returning * into manager;
  perform private.log('suspension_ended', jsonb_build_object('person', manager.name));
end $$;

-- Without hours, maintenance ends now.
create function public.set_maintenance(hours integer default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  ends_at timestamptz := now() + make_interval(hours => hours);
begin
  if private.my_role() is distinct from 'admin' then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if hours not between 1 and 8760 then
    raise exception 'The duration is not valid' using errcode = '22023';
  end if;
  update private.app_settings set maintenance_until = ends_at where id;
  if ends_at is null then
    perform private.log('maintenance_ended');
  else
    perform private.log('maintenance_started', jsonb_build_object('until', ends_at));
  end if;
end $$;

-- Needs the password again. The manager and the only permanent admin have to stay.
drop function public.delete_own_account();
create function public.delete_own_account(password text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me public.profiles := private.me();
begin
  if me.id is null then return 'failed'; end if;
  if me.role = 'manager' or (me.role = 'admin' and not exists (
    select 1 from public.profiles
    where role = 'admin' and id <> me.id and admin_from is null and admin_until is null))
  then
    return 'needed';
  end if;
  if not exists (select 1 from auth.users where id = me.id
    and encrypted_password = extensions.crypt(coalesce(password, ''), encrypted_password))
  then
    return 'wrong';
  end if;
  perform private.log('account_deleted', jsonb_build_object('person', me.name));
  delete from auth.users where id = me.id;
  return 'done';
end $$;

-- ---------------------------------------------------------------- Rules for each table
-- Requests are only added and decided by the functions above.
drop function public.create_request(text, date, integer, numeric, text, jsonb);
drop policy "Users can add pending requests for themselves" on public.training_requests;
drop policy "Supervisors and managers can decide on pending requests" on public.training_requests;
drop policy "Users can attach files to their own pending requests" on public.request_attachments;
revoke insert, update on public.training_requests from authenticated;
revoke insert on public.request_attachments from authenticated;

drop policy "Users can read their own requests, and those they manage" on public.training_requests;
create policy "Users can read their own requests, and those they manage"
  on public.training_requests for select to authenticated
  using (
    employee_number = (select private.current_employee_id())
    or (select private.is_manager())
    or private.is_my_employee(employee_number)
  );
drop policy "Users can read the files of requests they can see" on public.request_attachments;
create policy "Users can read the files of requests they can see"
  on public.request_attachments for select to authenticated
  using (
    employee_number = (select private.current_employee_id())
    or (select private.is_manager())
    or private.is_my_employee(employee_number)
  );

alter table public.request_notes enable row level security;
revoke all on public.request_notes from anon, authenticated;
grant select on public.request_notes to authenticated;
-- An employee never sees the manager's note. A supervisor sees it on their own requests too.
create policy "Users can read the notes meant for them"
  on public.request_notes for select to authenticated
  using (
    (select private.is_manager())
    or private.is_my_employee(employee_number)
    or (employee_number = (select private.current_employee_id())
      and (author <> 'manager' or (select private.my_role()) <> 'employee'))
  );

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select, update (read_at) on public.notifications to authenticated;
create policy "Users can read their own notifications"
  on public.notifications for select to authenticated
  using (account_id = (select (private.me()).id));
create policy "Users can mark their own notifications as read"
  on public.notifications for update to authenticated
  using (account_id = (select (private.me()).id))
  with check (account_id = (select (private.me()).id));

alter table public.log_entries enable row level security;
revoke all on public.log_entries from anon, authenticated;
grant select on public.log_entries to authenticated;
create policy "Admins can read the log book"
  on public.log_entries for select to authenticated
  using ((select private.my_role()) = 'admin');

drop policy "Users can read their own record, and those they manage" on public.employees;
create policy "Users can read their own record, and those they manage"
  on public.employees for select to authenticated
  using (
    emp_id = (select private.current_employee_id())
    or (select private.is_manager())
    or private.is_my_employee(emp_id)
  );
drop policy "Managers can add employees" on public.employees;
create policy "Managers can add employees"
  on public.employees for insert to authenticated
  with check (
    (select private.is_manager())
    and emp_id between 1 and 999999
    and btrim(emp_name) <> '' and char_length(emp_name) <= 80
    and exists (select 1 from public.departments
      where name_en = emp_deprmnt and archived_at is null)
  );

-- An archived department is seen by the manager, the admins and its own people.
revoke delete, update on public.departments from authenticated;
grant update (name_en, name_ar) on public.departments to authenticated;
drop policy "Managers can delete departments" on public.departments;
drop policy "Anyone can read departments" on public.departments;
create policy "Anyone can read departments"
  on public.departments for select to anon using (archived_at is null);
drop policy "Users can read departments" on public.departments;
create policy "Users can read departments"
  on public.departments for select to authenticated
  using (archived_at is null or (select private.is_manager())
    or id = (select private.my_department_id()));
drop policy "Managers can add departments" on public.departments;
create policy "Managers can add departments"
  on public.departments for insert to authenticated
  with check ((select private.is_manager()));
drop policy "Managers can edit departments" on public.departments;
create policy "Managers can edit departments"
  on public.departments for update to authenticated
  using ((select private.is_manager()) and archived_at is null)
  with check ((select private.is_manager()));

revoke insert, update on public.courses from authenticated;
grant insert (title_en, title_ar, starts_on, days, cost, link, audience, department_id),
  update (title_en, title_ar, starts_on, days, cost, link, audience, department_id)
  on public.courses to authenticated;
drop policy "Users can read courses for everyone and for their department" on public.courses;
create policy "Users can read the courses meant for them"
  on public.courses for select to authenticated
  using (
    (select private.is_manager())
    or (audience = 'everyone' and (select private.my_role()) is not null)
    or (audience = 'supervisors' and (select private.my_role()) = 'supervisor')
    or (audience = 'department' and department_id = (select private.my_department_id()))
  );
drop policy "Managers can add courses" on public.courses;
create policy "Managers can add courses"
  on public.courses for insert to authenticated with check ((select private.is_manager()));
drop policy "Managers can edit courses" on public.courses;
create policy "Managers can edit courses"
  on public.courses for update to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));
drop policy "Managers can delete courses" on public.courses;
create policy "Managers can delete courses"
  on public.courses for delete to authenticated using ((select private.is_manager()));

drop policy "Users can read the attachment settings" on public.attachment_types;
create policy "Users can read the attachment settings"
  on public.attachment_types for select to authenticated
  using ((select private.my_role()) is not null);
drop policy "Managers can add attachment settings" on public.attachment_types;
create policy "Managers can add attachment settings"
  on public.attachment_types for insert to authenticated
  with check ((select private.is_manager()));
drop policy "Managers can edit attachment settings" on public.attachment_types;
create policy "Managers can edit attachment settings"
  on public.attachment_types for update to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));

drop policy "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated using (id = (select (private.me()).id));
drop policy "Users can edit their own profile" on public.profiles;
create policy "Users can edit their own profile"
  on public.profiles for update to authenticated
  using (id = (select (private.me()).id)) with check (id = (select (private.me()).id));

-- The photo goes with an account that an admin deletes.
create policy "Photos: admins can remove them"
  on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (select private.my_role()) = 'admin');

-- ---------------------------------------------------------------- Who may call the functions
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function
  private.current_employee_id(), private.my_role(), private.my_department_id(),
  private.is_manager(), private.is_my_employee(bigint), private.can_see_employee(text),
  private.me()
  to authenticated;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.maintenance_until() to anon, authenticated;
grant execute on function
  public.session_state(), public.verify_passkey(text), public.resume_session(),
  public.end_session(boolean), public.decision(public.training_requests),
  public.request_courses(jsonb),
  public.suggest_course(text, date, integer, text, numeric, text, jsonb),
  public.decide_request(bigint, boolean, text, text, bigint),
  public.remove_department(bigint), public.list_accounts(), public.promote_employee(bigint),
  public.set_account(bigint, text, bigint, date, date), public.reset_password(bigint, text),
  public.delete_account(bigint), public.suspend_manager(integer, text),
  public.end_suspension(), public.set_maintenance(integer), public.delete_own_account(text)
  to authenticated;
