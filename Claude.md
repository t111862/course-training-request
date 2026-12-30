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
- All signed-in users have three pages: requested courses (`/en`), available courses (`/en/available`) and Edit profile (`/en/profile`). Supervisors and managers also have `/en/approvals`, and managers have `/en/departments` and `/en/settings`. They are in `app/[lang]/(app)`. The sign-in and sign-up pages are in `app/[lang]/(auth)`. `proxy.ts` sends signed-out visitors to `/en/sign-in`. The header is sticky. Its top bar (`components/user-bar.tsx`) shows the user's name, department, last login and creation date, with Edit profile and Log out. The Add menu in the header opens the add course popup for supervisors, and add course, department and employee for managers. "New request" and "Request course" open the course request popup. `components/add-popups.tsx` lets any button open them.
- All visible text comes from `dictionaries/en.ts` and `dictionaries/ar.ts`. Never write text directly in a component. TypeScript fails if a translation is missing.
- Use logical Tailwind classes (`ps-4`, `ms-auto`, `text-start`), not left/right ones, so layouts flip in Arabic.
- A course name that is not in the page's language is translated by MyMemory, a free public service (`lib/translate-course.ts`), and marked "(Translated)" or "(مترجم)". The database keeps only the name as typed.
- Employees are in the Supabase table `employees` (`emp_id`, `emp_name`, `emp_deprmnt`), created in the dashboard. People are labelled "Employee 101", not given names. IDs have at most 6 digits, so a civil ID cannot be saved.
- Departments are in the table `departments`, with an English and an Arabic name. `emp_deprmnt` must match a `name_en`, so an employee can only have a saved department.
- Every user can add a profile photo on the Edit profile page. It shows in a small circle beside their name (`components/avatar.tsx`), or the first letter of the name without one. Only the user, the supervisor of their department and the managers can see it.
- The browser cuts a photo to a 512 px square JPEG before the upload (`lib/photo.ts`). It is in the private Supabase bucket `profile-photos`. `profiles.photo_path` says where, and a trigger copies it to `employees`.
- A request can have up to 3 files, in the private bucket `request-files`. The table `request_attachments` lists them, and the database function `create_request` saves the request and its files together. Whoever sees the request can download them.
- The allowed file types and their largest sizes are in the table `attachment_types`. It starts with TXT up to 1 KB. Managers change it on the Settings page: TXT, PDF, DOCX, XLSX, PNG and JPG, up to 1,024 KB each. The database checks the size of the uploaded file.
- Both buckets save files as `<employee ID>/<random ID>`. The app opens them at `/en/photos/...` and `/en/files/...` as the signed-in user, never with a public link.
- `data/employees.ts` translates "Employee 101" labels.
- `profiles.role` is `employee`, `supervisor` or `manager`. Everyone who signs up is an employee. The app cannot change a role: do it in the Supabase dashboard, in the table `profiles`.
- An employee sees only their own requests and profile.
- A supervisor also sees and decides on the requests of their employees: the employees in the same department. A supervisor's own requests are decided by a manager. Supervisors cannot change their own department.
- A supervisor's new course or course edit is saved in `course_changes` and waits for a manager. When it is approved, a database trigger updates `courses`. A new course is only for the supervisor's department (`courses.department_id`). Without a department, a course is for everyone.
- A manager sees everything, decides on any pending request or course change, and adds, edits and deletes courses and departments directly. A department with employees or courses cannot be deleted.
- The rules above are database policies. The app only hides what a role cannot do.
- Accounts use Supabase Auth: the email and password are in `auth.users`, never in our tables. "Confirm email" must stay off in Supabase, because made-up emails cannot receive a message.
- Each account has one row in `profiles` (name, department, extension of 4 to 6 digits, `created_at`, `modification_at`). Database triggers create it at sign-up, update `modification_at` and copy the name and department to `employees`.
- `profiles.employee_id` links the account to its employee record, numbered from 1001. New requests always use the signed-in user's record.
- Deleting an account needs the password again. The photo is deleted with it. Its employee record stays only if it has requests, so the homepage keeps them.
- Available courses are in the table `courses`. Only courses that start today or later are shown. Managers add them in the app.
- Requests are in the table `training_requests`. `employee_number` must match an `emp_id`, so only saved employees can have requests.
- The SQL is in `supabase/migrations`.
- Only the server talks to Supabase (`lib/supabase.ts`, `lib/*-db.ts`, `app/actions.ts`, `app/account-actions.ts`, `proxy.ts`). It uses the publishable key from `.env.local`.
- Users can add pending requests only for themselves, and read and edit only their own profile. Only managers can add employees. Signed-out visitors can read only the departments, for the sign-up form.
- Colours are defined once in `app/globals.css`.

## Repository

- GitHub: https://github.com/t111862/course-training-request/
- This is the `origin` remote. Save all future releases here: push `main` and a version tag (`v1`, `v2`, ...).

## Checks

- `npm run lint`
- `npm run build`
- Open `/en` and `/ar` at about 320, 768, 1024 and 1440 px wide.

@AGENTS.md
