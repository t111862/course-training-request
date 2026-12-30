# Training Request

A platform where employees submit training requests, supervisors approve them and managers run the courses and departments, in English and Arabic.

Copy `.env.example` to `.env.local` and fill in the two Supabase values. Then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The English site is at `/en` and the Arabic site is at `/ar`.

In Supabase, run the files in `supabase/migrations`, which also create the two private storage buckets, and turn off "Confirm email" under Authentication > Sign In / Providers. Then sign up in the app. Every new account is an employee: to make a supervisor or a manager, change `role` in the table `profiles`.

All data is made up. Project rules are in [Claude.md](Claude.md).
