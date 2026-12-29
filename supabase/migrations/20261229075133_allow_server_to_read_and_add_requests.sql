-- The app's server (secret key) may read and add requests. The public roles still cannot.
grant select, insert on public.training_requests to service_role;
