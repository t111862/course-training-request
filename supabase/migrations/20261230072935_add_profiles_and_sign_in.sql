-- Version 7: sign-in. The email and the password are in Supabase's own `auth.users`.
-- Every account has one profile and one employee record, so requests keep working as before.

-- Functions here cannot be called through the public API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  employee_id bigint not null unique references public.employees (emp_id),
  name text not null check (btrim(name) <> '' and char_length(name) <= 80),
  department_id bigint not null references public.departments (id),
  extension text not null check (extension ~ '^[0-9]{4,6}$'),
  created_at timestamptz not null default now(),
  modification_at timestamptz not null default now()
);

create index profiles_department_id_idx on public.profiles (department_id);

-- New accounts get employee IDs from 1001.
alter sequence public.employees_emp_id_seq restart with 1001;

-- Signing up creates the employee and the profile together with the account, or nothing at all.
create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  new_name text := btrim(new.raw_user_meta_data ->> 'name');
  new_department public.departments;
  new_employee_id bigint;
begin
  select * into strict new_department
  from public.departments where name_en = new.raw_user_meta_data ->> 'department';

  -- Skips IDs that were typed in by hand.
  loop
    new_employee_id := nextval('public.employees_emp_id_seq');
    exit when not exists (select 1 from public.employees where emp_id = new_employee_id);
  end loop;

  insert into public.employees (emp_id, emp_name, emp_deprmnt)
  values (new_employee_id, new_name, new_department.name_en);

  insert into public.profiles (id, employee_id, name, department_id, extension)
  values (new.id, new_employee_id, new_name, new_department.id, new.raw_user_meta_data ->> 'extension');
  return new;
end $$;

create trigger create_profile after insert on auth.users
  for each row execute function private.create_profile();

create function private.set_modification_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.modification_at := now();
  return new;
end $$;

create trigger set_modification_at before update on public.profiles
  for each row execute function private.set_modification_at();

-- The homepage reads the employee record, so it follows the profile.
create function private.copy_profile_to_employee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.employees set
    emp_name = new.name,
    emp_deprmnt = (select name_en from public.departments where id = new.department_id),
    modified_at = new.modification_at
  where emp_id = new.employee_id;
  return new;
end $$;

create trigger copy_profile_to_employee after update on public.profiles
  for each row execute function private.copy_profile_to_employee();

-- An employee with requests stays, so the requests stay on the homepage.
create function private.remove_unused_employee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.employees
  where emp_id = old.employee_id
    and not exists (select 1 from public.training_requests where employee_number = old.employee_id);
  return old;
end $$;

create trigger remove_unused_employee after delete on public.profiles
  for each row execute function private.remove_unused_employee();

-- Null when signed out, and as soon as the account is deleted.
create function private.current_employee_id() returns bigint
language sql stable security definer set search_path = '' as $$
  select employee_id from public.profiles where id = (select auth.uid())
$$;

revoke execute on all functions in schema private from public;
grant execute on function private.current_employee_id() to authenticated;

-- Deletes only the caller's account, and only within 5 minutes of typing the password.
create function public.delete_own_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as login
    where login ->> 'method' = 'password'
      and (login ->> 'timestamp')::bigint > extract(epoch from now()) - 300
  ) then
    raise exception 'Enter the password again' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
revoke all on public.employees, public.training_requests, public.courses, public.departments
  from authenticated;

grant select on public.departments to authenticated;
grant insert (name_en, name_ar) on public.departments to authenticated;
grant select on public.courses to authenticated;
grant select (emp_id, emp_name, emp_deprmnt) on public.employees to authenticated;
grant insert (emp_id, emp_name, emp_deprmnt) on public.employees to authenticated;
grant select on public.training_requests to authenticated;
grant insert (employee_number, course, starts_on, days, cost, currency)
  on public.training_requests to authenticated;
grant select, update (name, department_id, extension) on public.profiles to authenticated;

create policy "Users can read departments"
  on public.departments for select to authenticated
  using (true);

create policy "Users can add departments"
  on public.departments for insert to authenticated
  with check ((select private.current_employee_id()) is not null);

create policy "Users can read courses"
  on public.courses for select to authenticated
  using ((select private.current_employee_id()) is not null);

create policy "Users can read employees"
  on public.employees for select to authenticated
  using ((select private.current_employee_id()) is not null);

-- IDs have at most 6 digits, so a 12-digit civil ID can never be saved.
create policy "Users can add employees"
  on public.employees for insert to authenticated
  with check (
    (select private.current_employee_id()) is not null
    and emp_id between 1 and 999999
    and btrim(emp_name) <> '' and char_length(emp_name) <= 80
  );

create policy "Users can read requests"
  on public.training_requests for select to authenticated
  using ((select private.current_employee_id()) is not null);

create policy "Users can add pending requests for themselves"
  on public.training_requests for insert to authenticated
  with check (
    status = 'pending'
    and employee_number = (select private.current_employee_id())
  );

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users can edit their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
