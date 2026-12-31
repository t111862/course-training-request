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
- There are four dashboards: `/en/employee`, `/en/supervisor`, `/en/manager` and `/en/admin`. Their pages are in `app/[lang]/(app)/[role]`, and `data/navigation.ts` says which role has which page. `lib/open-dashboard.ts` answers "not found" for the others. `proxy.ts` sends every user to their own dashboard.
- Each dashboard has its own colours (employee blue, supervisor orange, manager green, admin dark gray) and remembers its own Light, Dark or Auto mode in the browser (`components/dashboard-theme.tsx`, `components/mode-switch.tsx`).
- The sign-in, sign-up and "blocked" pages are in `app/[lang]/(auth)`. After the password a popup asks for the passkey. Until it is accepted, the database gives no data. 3 wrong tries sign the user out. Never write the passkey or a password in this repository, which is public.
- A session lasts 1 hour. In the last minute a popup offers Resume session or Log out. Without an answer the user is signed out and sees "Session Timed-Out" (`components/session-guard.tsx`). The database ends the session too (`private.session_checks`).
- The header is sticky. Its top bar (`components/user-bar.tsx`) shows the name, department, previous login, creation date, notifications, Edit profile and Log out.
- `components/popup.tsx` opens any form in a popup. `lib/notice.ts` shows what was saved at the top of the page.
- All visible text comes from `dictionaries`: `en.ts` and `ar.ts`, and `dashboard-en.ts` and `dashboard-ar.ts` for the dashboards. Never write text directly in a component. TypeScript fails if a translation is missing.
- Use logical Tailwind classes (`ps-4`, `ms-auto`, `text-start`), not left/right ones, so layouts flip in Arabic.
- A course name that is not in the page's language is translated by MyMemory, a free public service (`lib/translate-course.ts`), and marked "(Translated)" or "(مترجم)". The database keeps only the name as typed.
- Employees are in the Supabase table `employees` (`emp_id`, `emp_name`, `emp_deprmnt`), created in the dashboard. People are labelled "Employee 101", not given names. IDs have at most 6 digits, so a civil ID cannot be saved.
- Departments are in the table `departments`, with an English and an Arabic name. `emp_deprmnt` must match a `name_en`, so an employee can only have a saved department.
- Every user can add a profile photo on the Edit profile page. It shows in a small circle beside their name (`components/avatar.tsx`), or the first letter of the name without one. Only the user, the supervisor of their department, the manager and the admins can see it.
- The browser cuts a photo to a 512 px square JPEG before the upload (`lib/photo.ts`). It is in the private Supabase bucket `profile-photos`. `profiles.photo_path` says where, and a trigger copies it to `employees`.
- A request can have up to 3 files, in the private bucket `request-files`. The table `request_attachments` lists them, and the database functions `request_courses` and `suggest_course` save the requests and their files together. Whoever sees the request can download them.
- The allowed file types and their largest sizes are in the table `attachment_types`. It starts with TXT up to 1 KB. The manager and the admins change it on the Settings page: TXT, PDF, DOCX, XLSX, PNG and JPG, up to 1,024 KB each. The database checks the size of the uploaded file.
- Both buckets save files as `<employee ID>/<random ID>`. The app opens them at `/en/photos/...` and `/en/files/...` as the signed-in user, never with a public link.
- `data/employees.ts` translates "Employee 101" labels.
- `profiles.role` is `employee`, `supervisor`, `manager` or `admin`. Everyone who signs up is an employee. The manager can turn an employee into a supervisor. Only an admin changes other roles.
- There is one manager for all departments. A new manager replaces the current one, who becomes an employee. Each department needs at least one supervisor; without one, its requests go straight to the manager.
- An employee ticks one or more available courses and requests them together, with a note and files for each, or suggests a new course. They see only their own requests, and the supervisor's notes.
- A request goes Pending, then Accepted (Pending) by the supervisor, then Approved by the manager. Both can decline it. A supervisor's own requests go straight to the manager. The manager's note is for the supervisor only: the employee does not see it.
- An approved suggestion also becomes an available course. The manager chooses for whom: everyone, supervisors only, or one department's employees (`courses.audience`). Supervisors do not edit courses. The manager and the admins publish at once.
- The manager and the admins edit departments. One with waiting requests cannot be deleted. One with earlier requests, people or courses moves to the Archive, which only the manager, the admins and its own supervisor see. Its people can sign in, but not send requests. Any other is deleted.
- Admins do everything: profiles (`edit_profile`), roles, password resets, deleting accounts, other admins (forever, or between two dates), the manager's suspension and Maintenance Mode. The last two need a duration in hours or days. The manager's account and the last permanent admin cannot be deleted. An admin with an end date cannot change other admins. The People page has all of this for each account; the System page has the suspension and maintenance.
- While the manager is suspended, nobody takes final decisions. During maintenance only admins can use the system.
- `notifications` has each user's duties and news. `log_entries` is the Log Book: database triggers and functions write every action, only admins read it and nobody can change it.
- Prices are in KWD. The end date counts every calendar day. The week starts on Sunday, and Friday and Saturday are shown as the weekend (`lib/dates.ts`).
- The rules above are database policies. The app only hides what a role cannot do.
- Accounts use Supabase Auth: the email and password are in `auth.users`, never in our tables. "Confirm email" must stay off in Supabase, because made-up emails cannot receive a message.
- Each account has one row in `profiles` (name, department, extension of 4 to 6 digits, `created_at`, `modification_at`). Database triggers create it at sign-up, update `modification_at` and copy the name and department to `employees`.
- `profiles.employee_id` links the account to its employee record, numbered from 1001. New requests always use the signed-in user's record.
- Deleting an account needs the password again. The photo is deleted with it. Its employee record stays only if it has requests, so the homepage keeps them.
- Available courses are in the table `courses`. Only courses that start today or later are shown.
- Requests are in the table `training_requests`. `employee_number` must match an `emp_id`, so only saved employees can have requests.
- The SQL is in `supabase/migrations`.
- Only the server talks to Supabase (`lib/supabase.ts`, `lib/*-db.ts`, `app/actions.ts`, `app/account-actions.ts`, `app/admin-actions.ts`, `proxy.ts`). It uses the publishable key from `.env.local`.
- Users can add requests only for themselves, and read and edit only their own profile. Only the manager and the admins can add employees. Signed-out visitors can read only the departments, for the sign-up form.
- Colours are defined once in `app/globals.css`.

## Repository

- GitHub: https://github.com/t111862/course-training-request/
- This is the `origin` remote. Save all future releases here: push `main` and a version tag (`v1`, `v2`, ...).

## Checks

- `npm run lint`
- `npm run build`
- Open `/en` and `/ar` at about 320, 768, 1024 and 1440 px wide.

@AGENTS.md
