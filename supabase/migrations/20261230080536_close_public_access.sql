-- The old rules let anyone in without signing in. Versions 5 and 6 stop working here.
-- Only the list of departments stays public, for the sign-up form.
drop policy "Anyone can read requests" on public.training_requests;
drop policy "Anyone can add pending requests" on public.training_requests;
drop policy "Anyone can read employees" on public.employees;
drop policy "Anyone can add employees" on public.employees;
drop policy "Anyone can read courses" on public.courses;
drop policy "Anyone can add departments" on public.departments;

revoke all on public.employees, public.training_requests, public.courses, public.departments
  from anon;
grant select on public.departments to anon;
