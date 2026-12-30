# Training Request

A platform where employees submit training requests to their manager.
Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Rules

1. Every screen can be either English or Arabic, depending on the user's choice. Arabic pages are RTL and English pages are LTR.
2. Make the design web responsive.
3. Component-based: build screens from small reusable components in the `components` folder.
4. Made-up data only. Never use real names or civil IDs.
5. Before you say you're done, check for errors, open the screen at different widths and fix what is wrong.
6. Tell the user what you did in plain, short sentences.

## How the project applies them

- Each language has its own URL: `/en` and `/ar`. `proxy.ts` sends every other URL to the user's language.
- All screens live under `app/[lang]`. Its layout sets `lang` and `dir` on the page.
- Signed-in users have three pages: requested courses (`/en`), available courses (`/en/available`) and their profile (`/en/profile`). They are in `app/[lang]/(app)`. The sign-in and sign-up pages are in `app/[lang]/(auth)`. `proxy.ts` sends signed-out visitors to `/en/sign-in`. The Add menu in the header opens two popups: add employee and add department. "New request" and "Request course" open the course request popup. `components/add-popups.tsx` lets any button open them.
- All visible text comes from `dictionaries/en.ts` and `dictionaries/ar.ts`. Never write text directly in a component. TypeScript fails if a translation is missing.
- Use logical Tailwind classes (`ps-4`, `ms-auto`, `text-start`), not left/right ones, so layouts flip in Arabic.
- A course name that is not in the page's language is translated by MyMemory, a free public service (`lib/translate-course.ts`), and marked "(Translated)" or "(مترجم)". The database keeps only the name as typed.
- Employees are in the Supabase table `employees` (`emp_id`, `emp_name`, `emp_deprmnt`), created in the dashboard. People are labelled "Employee 101", not given names. IDs have at most 6 digits, so a civil ID cannot be saved.
- Departments are in the table `departments`, with an English and an Arabic name. `emp_deprmnt` must match a `name_en`, so an employee can only have a saved department.
- `data/employees.ts` translates "Employee 101" labels.
- Accounts use Supabase Auth: the email and password are in `auth.users`, never in our tables. "Confirm email" must stay off in Supabase, because made-up emails cannot receive a message.
- Each account has one row in `profiles` (name, department, extension of 4 to 6 digits, `created_at`, `modification_at`). Database triggers create it at sign-up, update `modification_at` and copy the name and department to `employees`.
- `profiles.employee_id` links the account to its employee record, numbered from 1001. New requests always use the signed-in user's record.
- Deleting an account needs the password again. Its employee record stays only if it has requests, so the homepage keeps them.
- Available courses are in the table `courses`. Only courses that start today or later are shown. They are added in the Supabase dashboard.
- Requests are in the table `training_requests`. `employee_number` must match an `emp_id`, so only saved employees can have requests.
- The SQL is in `supabase/migrations`.
- Only the server talks to Supabase (`lib/supabase.ts`, `lib/*-db.ts`, `app/actions.ts`, `app/account-actions.ts`, `proxy.ts`). It uses the publishable key from `.env.local`.
- Only signed-in users can read employees, courses and requests, add employees and departments, and add pending requests for themselves. Users can read and edit only their own profile. Signed-out visitors can read only the departments, for the sign-up form.
- Colours are defined once in `app/globals.css`.

## Repository

- GitHub: https://github.com/t111862/course-training-request/
- This is the `origin` remote. Save all future releases here: push `main` and a version tag (`v1`, `v2`, ...).

## Checks

- `npm run lint`
- `npm run build`
- Open `/en` and `/ar` at about 320, 768, 1024 and 1440 px wide.

@AGENTS.md
