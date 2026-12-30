# Portfolio

My personal site, live at **[hungnguyen.dev](https://hungnguyen.dev)**. It's built with **Next.js 15 (App Router)**, **React 19**, and **Tailwind CSS**, and has a working contact form that sends email through Resend.

The code on `main` shows my career as a git commit log:

- **Career log:** jobs, school and projects as a commit graph, with a Time Machine view on larger screens
- **Tour:** the same content as short, tappable stories
- **Pull requests:** featured projects, each with a case study at `/pr/<id>`
- **Resume:** a printable page at `/resume`
- **Command palette:** `⌘K` or `Ctrl+K`

## Editing Content

Site content lives in typed modules under [`src/content/`](src/content/), so updating the site doesn't require touching components.

- [`about.ts`](src/content/about.ts): name, title, location, email, social links and resume PDF path
- [`highlights.ts`](src/content/highlights.ts): the headline numbers
- [`skills.ts`](src/content/skills.ts): skills, grouped by layer
- [`timeline.ts`](src/content/timeline.ts): jobs, education and projects. The comment at the top of the file explains the fields.
- [`tour.ts`](src/content/tour.ts): tour copy that doesn't come from the other files

The resume PDF is [`public/hung-nguyen-resume.pdf`](public/hung-nguyen-resume.pdf). To update it, run `make resume` in the private `cv` repo and copy `build/resume/Hung_Nguyen_Resume.pdf` over it. Don't use the PDF from plain `make`. That one is the CV, with private contact details.

Timeline entries with `draft: true` show up in development but not in production builds. Entries with `featured` get a case study page.

## Tech Stack

- **Framework:** Next.js 15 (App Router with Turbopack in development)
- **Styling:** Tailwind CSS, with light and dark themes
- **Email Service:** [Resend](https://resend.com)
- **Spam Protection:** [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) (optional), a honeypot field and a rate limit
- **Tests:** Vitest and Playwright
- **Linting and Formatting:** Biome and Prettier
- **Hosting:** Firebase Hosting

---

## Getting Started

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   The site runs without any of these, but the contact form needs the first two to send email:
   - `RESEND_API_KEY`: API key from your [Resend Dashboard](https://resend.com/api-keys)
   - `CONTACT_RECEIVER_EMAIL`: Where you want to receive contact form messages (e.g. `your-email@gmail.com`)
   - `CONTACT_SENDER_EMAIL`: Verified sender in Resend (default for testing: `Portfolio Contact <onboarding@resend.dev>`)

   Optional:
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`: Turn on the Turnstile check. Set both or neither. With only one set, the form rejects every message.
   - `NEXT_PUBLIC_SITE_URL`: Site URL for link previews, also accepted by the Turnstile check (default: `https://hungnguyen.dev`)

3. **Run the local development server:**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the site.

---

## Checks

```bash
pnpm typecheck
pnpm lint       # Biome
pnpm format     # Prettier, then Biome with fixes
pnpm test       # unit tests
pnpm test:e2e   # builds the site, then runs the browser tests
```

CI runs all of these except `pnpm format` on pull requests and on pushes to `main`. The browser tests need Chromium. Install it once with `pnpm exec playwright install chromium`.

---

## Deployment with Firebase Hosting

Deploys are run by hand. Merging to `main` doesn't deploy the site.

1. Ensure `.npmrc` contains:

   ```bash
   legacy-peer-deps=true
   ```

2. Create `.env.<firebase_project_id>` with the production values of the environment variables above. The project ID is in `.firebaserc`.

3. Deploy:
   ```bash
   firebase deploy --only hosting
   # or
   pnpm run deploy
   ```
   _The `firebase.json` configuration includes an automated `predeploy` hook that builds the Next.js production bundle (`npm run build`) before assets are uploaded._
