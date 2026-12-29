-- The Add page saves the ID, name and department. The database fills in both dates.
alter table public.employees alter column modified_at set default now();

-- Temporary, for made-up data only: there is no sign-in yet.
-- Anyone with the publishable key can add employees, but not edit or delete them.
-- Replace these rules when sign-in is added.
grant insert (emp_id, emp_name, emp_deprmnt) on public.employees to anon;

-- IDs have at most 6 digits, so a 12-digit civil ID can never be saved.
create policy "Anyone can add employees"
  on public.employees for insert to anon
  with check (
    emp_id between 1 and 999999
    and btrim(emp_name) <> '' and char_length(emp_name) <= 80
    and btrim(emp_deprmnt) <> '' and char_length(emp_deprmnt) <= 80
  );
