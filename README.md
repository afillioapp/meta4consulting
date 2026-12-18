# Metafour website

Marketing website for Metafour, a digital transformation and technology advisory firm in Ontario, Canada. Seven pages: Home, Business Challenges, Our Services, How We Work, Case Studies, About Metafour and Contact. Visitors can send an enquiry or request a consultation by email.

## Technology stack

- React 19 + TypeScript, rendered to HTML at build time (`renderToString`) and hydrated in the browser
- Three.js / WebGL and SVG illustrations (`art.tsx`, `scenes.ts`), CSS animation (`style.css`)
- esbuild bundles everything into one Worker-style file, `dist/server/index.js` (pages, images and PDFs included)
- Hosting: Vercel. `api/index.js` runs that file as a Vercel Function; `vercel.json` sends every route to it
- No database: the contact and consultation forms open the visitor's email app with the enquiry addressed to the `email` in `content.json`
- Tests: Node's built-in assertions and jsdom

## Installation

Use Node 24.

```
npm ci
```

## Local development

```
npm run dev
```

Visit http://localhost:3000.

## Build and test

```
npm run build   # creates dist/server/index.js
npm test        # build + rendered HTML, interactions, Vercel entry point
```

## Environment configuration

None. The site needs no environment variables, secrets or API keys. If any are added later, keep them in Vercel's Environment Variables settings and never commit `.env` files (`.gitignore` excludes them).

## Contact form

There is no database. When a visitor clicks Send Enquiry or Request Consultation, their email app opens with a pre-filled message (name, email, company, message and, for consultations, the preferred time in their local time and UTC) addressed to `email` in `content.json`. The enquiry reaches Metafour only when the visitor sends that email. Consultation requests also offer a tentative 30-minute calendar hold file. Follow up by email to confirm availability. Set `calendar` in `content.json` to a verified HTTPS booking page for live availability instead.

## Deployment

The GitHub repository is connected to Vercel:

- Every pull request and branch push gets a preview deployment (link appears on the pull request).
- Merging into `main` deploys to production.

Vercel settings come from `vercel.json` (build command `npm run build`; Vercel requires a non-empty static folder, so `logo.svg` is copied there; every other route is handled by `api/index.js`) and `package.json` (`engines.node` = 24.x). No dashboard configuration is needed.

Before public launch, verify contact details and privacy terms, and test the form on several devices.

### Cloudflare (original platform, still supported)

`worker.js` still contains the original database-backed `/contact` endpoint, used only on Cloudflare (the Vercel entry point rejects POST requests and the form no longer calls it). To run on Cloudflare: create a D1 database, configure a Worker with `main` set to `dist/server/index.js`, a current compatibility date and a `d1_databases` entry binding `DB` to that database, then deploy with Wrangler. For ChatGPT Sites, deploy `tar -czf site.tar.gz .openai dist/server` and keep the project ID in `.openai/hosting.json`.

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
