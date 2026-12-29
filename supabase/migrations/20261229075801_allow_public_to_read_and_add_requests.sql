-- Temporary, for made-up data only: there is no sign-in yet.
-- Anyone with the publishable key can read every request and add pending ones.
-- Replace these rules when sign-in is added.
grant select on public.training_requests to anon;

-- Only the form's columns. The number, status and submitted date come from the database.
grant insert (employee_number, course, starts_on, days, cost, currency)
  on public.training_requests to anon;

create policy "Anyone can read requests"
  on public.training_requests for select to anon
  using (true);

create policy "Anyone can add pending requests"
  on public.training_requests for insert to anon
  with check (status = 'pending');
