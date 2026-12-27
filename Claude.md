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
- All visible text comes from `dictionaries/en.ts` and `dictionaries/ar.ts`. Never write text directly in a component. TypeScript fails if a translation is missing.
- Use logical Tailwind classes (`ps-4`, `ms-auto`, `text-start`), not left/right ones, so layouts flip in Arabic.
- Sample data is in `data/requests.ts`. People are labelled "Employee 101", not given names.
- New requests are saved in the browser (`lib/request-store.ts`). There is no database yet.
- Colours are defined once in `app/globals.css`.

## Checks

- `npm run lint`
- `npm run build`
- Open `/en` and `/ar` at about 320, 768, 1024 and 1440 px wide.

@AGENTS.md
