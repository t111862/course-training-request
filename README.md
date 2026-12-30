# Training Request

A platform where employees submit training requests to their manager, in English and Arabic.

Copy `.env.example` to `.env.local` and fill in the two Supabase values. Then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The English site is at `/en` and the Arabic site is at `/ar`.

In Supabase, run the files in `supabase/migrations` and turn off "Confirm email" under Authentication > Sign In / Providers. Then sign up in the app.

All data is made up. Project rules are in [Claude.md](Claude.md).
