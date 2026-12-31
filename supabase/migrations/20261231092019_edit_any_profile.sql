-- Admins can edit the name, department and extension of every account they may change.

-- The People page needs the extension for the form.
drop function public.list_accounts();
create function public.list_accounts() returns table (
  employee_id bigint, name text, role text, department_id bigint, department_en text,
  department_ar text, photo_path text, created_at timestamptz, email text, extension text,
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
      case when is_admin then p.extension::text end,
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

-- The triggers on `profiles` write the Log Book and update the employee record.
create function public.edit_profile(
  employee bigint, new_name text, new_department text, new_extension text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target public.profiles := private.target_account(employee);
  department bigint;
begin
  select id into department from public.departments where name_en = new_department;
  if department is null then
    raise exception 'This department does not exist' using errcode = '22023';
  end if;
  update public.profiles
  set name = btrim(new_name), department_id = department, extension = new_extension
  where id = target.id;
end $$;

revoke execute on function public.list_accounts(),
  public.edit_profile(bigint, text, text, text) from public, anon;
grant execute on function public.list_accounts(),
  public.edit_profile(bigint, text, text, text) to authenticated;
