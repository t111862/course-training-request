# Training Request

Version 10. A platform where employees request courses, supervisors check the requests, the manager takes the final decision and admins run the system, in English and Arabic.

Copy `.env.example` to `.env.local` and fill in the two Supabase values. Then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The English site is at `/en` and the Arabic site is at `/ar`.

In Supabase:

1. Run the files in `supabase/migrations`. They also create the two private storage buckets.
2. Turn off "Confirm email" under Authentication > Sign In / Providers.
3. Choose a passkey. Only its hash is saved, so keep the passkey itself out of this repository. Run this in the SQL editor:

```sql
update private.app_settings
set passkey_hash = extensions.crypt('<your passkey>', extensions.gen_salt('bf', 10));
```

4. Sign up in the app. Every new account is an employee. Make the first admin by changing `role` in the table `profiles`. After that, admins change roles on the People page.

All data is made up. Project rules are in [Claude.md](Claude.md).
