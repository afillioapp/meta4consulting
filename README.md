# Metafour website

Marketing website for Metafour, a digital transformation and technology advisory firm in Ontario, Canada. Seven pages: Home, Business Challenges, Our Services, How We Work, Case Studies, About Metafour and Contact. Visitors can send an enquiry or request a consultation; requests are saved to a database.

## Technology stack

- React 19 + TypeScript, rendered to HTML at build time (`renderToString`) and hydrated in the browser
- Three.js / WebGL and SVG illustrations (`art.tsx`, `scenes.ts`), CSS animation (`style.css`)
- esbuild bundles everything into one Worker-style file, `dist/server/index.js` (pages, images and PDFs included)
- Hosting: Vercel. `api/index.js` runs the Worker file as a Vercel Function; `vercel.json` sends every route to it
- Database: Neon Postgres (via `neon.js`), standing in for the original Cloudflare D1 binding
- Tests: Node's built-in test assertions and jsdom

## Installation

Use Node 24.

```
npm ci
```

## Local development

```
npm run dev
```

Visit http://localhost:3000. Local development uses a temporary in-memory SQLite database (`local.js`); local enquiries disappear on restart. No database account is needed locally.

## Build and test

```
npm run build   # creates dist/server/index.js
npm test        # build + rendered HTML, form submissions, interactions, Vercel entry point
```

## Environment configuration

Copy `.env.example` to `.env` only if you need to talk to the real database from your computer. Variables:

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string. Set automatically on Vercel when the Neon database is connected. |

Never commit `.env` files; `.gitignore` excludes them.

## Database configuration

Enquiries are stored in one table, `enquiries` (name, email, company, message, preferred_utc, created). The site creates the table on the first valid submission, so no migration step is needed.

To connect the database on Vercel: Project → Storage → Create Database → Neon (free plan) → connect it to the project for Production and Preview. This sets `DATABASE_URL`. Redeploy afterwards.

Review enquiries in the Neon console (Vercel → Storage → open in Neon → SQL Editor):

```sql
SELECT * FROM enquiries ORDER BY created DESC;
```

Times are UTC. No automatic email is sent; follow up manually to confirm availability. The calendar file offered on the contact page is a tentative 30-minute hold. Set `calendar` in `content.json` to a verified HTTPS booking page for live availability instead.

## Deployment

The GitHub repository is connected to Vercel:

- Every pull request and branch push gets a preview deployment (link appears on the pull request).
- Merging into `main` deploys to production.

Vercel settings come from `vercel.json` (build command `npm run build`; Vercel requires a non-empty static folder, so `logo.svg` is copied there; every other route handled by `api/index.js`) and `package.json` (`engines.node` = 24.x). No other dashboard configuration is needed besides the database.

Before public launch, verify contact details, privacy terms, retention, access controls and spam protection, and test the deployed form on several devices.

### Cloudflare (original platform, still supported)

The build output is unchanged, so the site can still run on Cloudflare: create a D1 database, configure a Worker with `main` set to `dist/server/index.js`, a current compatibility date and a `d1_databases` entry binding `DB` to that database, then deploy with Wrangler. For ChatGPT Sites, deploy `tar -czf site.tar.gz .openai dist/server` and keep the project ID in `.openai/hosting.json`.

## Updating website content

- `content.json`: challenges, methodology steps, service deliverables, scenarios, principles, case studies, partners, team, address, email, LinkedIn and booking link. Preserve list lengths and order; the diagrams are mapped to them. Empty settings hide those links and profiles.
- Team: add objects to `team` with `photo` (HTTPS URL), `name`, `position`, `qualifications`, `expertise` and `linkedin`.
- `app.tsx`: static headings and prose.
- `art.tsx`, `scenes.ts`, `style.css`: motion and illustration.
- `pages.json`: page routes and their browser-tab titles.

Run `npm test`, then open a pull request; check the preview link before merging.

## Adding a case study

1. Add an entry to `cases` in `content.json` with, in order: `slug`, `client`, `industry`, `headline`, `summary`, scope items and `domain`. The first entry opens by default.
2. Save the case study PDF as `studies/<slug>.pdf` and the client logo as `studies/<slug>.png` (transparent PNG), using the same slug.
3. Run `npm test` and check the Case Studies page in the preview.

## Replacing images and logos

- Photographs live in `photos/`. They are mapped to page images in sorted filename order (`/tower`, `/office`, `/toronto`, `/factory`, `/inventory`; see `build.js`). Keep the same filenames, or keep the sort order, when replacing them. Current photographs are from Unsplash (https://unsplash.com/license):
  - https://images.unsplash.com/photo-1486406146926-c627a92ad1ab
  - https://images.unsplash.com/photo-1497366811353-6870744d04b2
  - https://images.unsplash.com/photo-1517935706615-2717063c2225
  - https://images.unsplash.com/photo-1581091226825-a6a2a5aee158
  - https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d
- Client logos for case studies: `studies/<slug>.png`.
- Metafour logo: `logo.svg` (the footer test checks the logo path matches).
- Partner strip: add confirmed partners to `partners` in `content.json` as objects with `name` and `logo` (a transparent monochrome SVG data URL). The site applies the cyan accent as a mask and shows business focus areas when the list is empty. Append `?preview=partners` to the homepage for sample marks.

Keep each file small: the whole site is bundled into one function, and Vercel limits a single response to 4.5 MB.
