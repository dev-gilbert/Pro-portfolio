# Gilbert Muhire — Animated Portfolio

A responsive, motion-led portfolio built with Vite, React, TypeScript, Motion for React, and Lucide icons.

## Requirements
- Node.js 20 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```

## Verify and build
```bash
npm run build
npm run preview
```

## Customize
- **All content lives in `src/data.ts`**: projects (case studies), services, process, grouped stack, experience, FAQ and contact links. Add a project or job there and every section, the command palette and the printable résumé update.
- Visual styles and breakpoints: `src/index.css`.
- SEO metadata, Open Graph tags and structured data (JSON-LD): `index.html`. Social preview image: `public/og-image.png` (1200×630).
- Contact form: copy `.env.example` to `.env` and set `VITE_WEB3FORMS_KEY` (also add it in Vercel → Project → Settings → Environment Variables).

## Features
- **Motion animations** (`motion/react`): staggered hero entrance, scroll-triggered reveals, hero parallax, spring-based reading progress bar, magnetic scroll button, 3D tilt on project cards, staggered skill chips.
- **Interactive particles**: a full-page canvas particle network (`src/components/ParticleCanvas.tsx`) that links nearby particles, reacts to the cursor, pauses when the tab is hidden, and recolours with the theme.
- **Dark / light mode**: animated sun/moon toggle (`src/components/ThemeToggle.tsx`). Follows the system setting until you choose, remembers your choice in `localStorage`, and applies before first paint (no flash).
- **Smooth scrolling**: inertia scrolling and eased anchor navigation via [Lenis](https://github.com/darkroomengineering/lenis) (`src/hooks/useSmoothScroll.ts`).
- **Accessibility**: skip link, visible keyboard focus, labelled landmarks, accessible dialogs (focus trap, Escape, focus restore), ARIA combobox command palette, form errors announced to screen readers. All motion, particles and smooth scrolling respect `prefers-reduced-motion` (and data-saver mode).
- **Sections**: hero, selected work, services, about, experience, process, grouped tech stack, live GitHub activity, FAQ, contact.
- **Deep-linkable case studies**: `/?project=ihute` opens a case study directly; each has a "Copy link" button and its own tab title.
- **Live GitHub module** (`src/components/GitHubActivity.tsx`): recently pushed public repos, stars and languages, fetched only when scrolled near and cached for an hour.
- **Printable résumé**: the "Résumé" buttons (and ⌘K → Download résumé) print a clean one-page A4 CV generated from `src/data.ts` — choose "Save as PDF".
- **Command palette**: ⌘K / Ctrl K to jump to sections, open case studies, copy the email, switch theme or print the résumé.
- **SEO & sharing**: canonical URL, Open Graph / Twitter cards, Person + WebSite JSON-LD, crawlable fallback content, `robots.txt`, `sitemap.xml`, web app manifest, favicons and a custom 404 page.
- **Performance**: case study and command palette are lazy-loaded; React, Motion and Lenis ship as separate long-cached chunks; fonts load without blocking first paint; hashed assets are cached for a year (`vercel.json`), with security headers on every response.

Project artwork is created with CSS and HTML rather than external image dependencies.

## CV and years of experience
- Years of experience are counted automatically from `careerStartYear` in `src/data.ts` (2026 → 4+, 2027 → 5+), in Kigali time, on the page and in the printable résumé.
- The downloadable CV is pre-built for each count in `public/cv/` from `resume/cv.html`. The site links the right one, and `/Gilbert-Muhire-CV.pdf` redirects to it (`api/cv.js`).
- To change the CV text, edit `resume/cv.html` and run `python3 resume/build_cv.py`.

## Things you can switch on in `src/data.ts`
- **Book a call:** set `site.booking` to your Cal.com link and the button appears in the hero, contact section and command palette.
- **Testimonials:** add real quotes to `testimonials`; the section appears automatically.
- **Notes:** articles live in `src/notes.ts` (open at `/?note=<slug>`).
- **Languages:** English, Kinyarwanda and French strings live in `src/i18n.tsx` (`?lang=rw` / `?lang=fr` links work too).
- **Analytics:** turn on Web Analytics and Speed Insights in the Vercel dashboard; the scripts are already in `index.html`.

## Keeping it current

All in `src/data.ts`:

- **Now** (`now`): change the lines and set `updated` to today's date whenever something changes. The site shows "Updated N days ago".
- **Archive** (`archive`): one entry per thing you've built, newest first. Entries with a `repo` pick up the GitHub description, or the first paragraph of the README, automatically.
- **Recently shipped** (`GH_TOPIC`, `GH_HIDE`): opt-in, so new repos never appear by themselves. Add the topic `portfolio` to a repo on GitHub (repo page → ⚙ next to About → Topics) to show it; once any repo has the topic, only tagged repos are shown (until then, the repos in `archive`). Add a repo name to `GH_HIDE` to keep it off the site entirely. Tagged repos not in the archive are added to it automatically.
- **Working hours** (`hours`): Kigali hours used for the "I'll reply tomorrow morning" line on the contact section.

Generated on every deploy: `/rss.xml` (notes feed), `/archive` (crawlable page), `sitemap.xml`. The contributions grid is read from GitHub by `api/contributions.js` and cached for 6 hours.

## Hiding repos from the terminal

Press <kbd>`</kbd> on the site to open the terminal, then:

```
admin hide MedHub      # hide a repo from Recently shipped and the archive (a GitHub URL works too)
admin show MedHub      # undo
admin hide all         # hide every repo, including ones you create later
admin show all         # make everything visible again (also clears single hides)
admin hidden           # list what's hidden
admin messages         # messages sent from the contact form (newest 20, • = new)
admin read 2           # open message 2 (marks it read; click the email to reply)
admin delete 2         # delete message 2
admin logout           # forget the password in this tab
```

The first admin command asks for your password; it's kept in memory until the tab closes. Changes apply to every visitor within about 10 seconds, with no redeploy. The site only publishes fingerprints of hidden names, never the names. Five wrong passwords lock that visitor out for 15 minutes.

Every contact-form message is still emailed through Web3Forms; the site also keeps a copy (newest 500, max 5 per visitor per hour) in the same Upstash store so you can read it from the terminal.

One-time setup in Vercel:
1. **Storage → Create Database → Upstash for Redis** (free plan is plenty), then connect it to this project. That adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. **Settings → Environment Variables → Add** `ADMIN_PASSWORD` (at least 12 characters, mark it Sensitive), for Production and Preview.
3. Redeploy.

## Recruiter tools, chat, stats and status

- **Career content** (extra case studies, ecosystem, timeline, Recruiter Mode, job-match skills, architecture diagrams, credentials) lives in `src/career.ts`.
- **Certificate "Verify" links**: fill `verifyUrl` for each entry in `credentials` (`src/career.ts`). Empty means no link.
- **Job match** runs in the browser only. To teach it a skill, add an entry to `skills` (`have: false` shows it as a gap).
- **Ask about me** (`/api/ask`) answers from `api/_lib/knowledge.json`, which the build regenerates from the site data. On Vercel it uses AI Gateway through the project's OIDC token; elsewhere set `AI_GATEWAY_API_KEY`. Optional: `AI_GATEWAY_MODEL` (default `anthropic/claude-haiku-5.5`) and `ASK_DAILY_LIMIT` (default 300 questions a day). Limits need the Upstash store; without AI, answers come from the same facts locally.
- **Visitor stats**: anonymous daily counters in the Upstash store (no cookies, no IPs). In the terminal: `admin stats` or `admin stats 90`.
- **Live status** (`/api/status`) checks zebracode.app and swiftmarket.app, cached for 5 minutes. Edit `TARGETS` there and `LIVE_SLUGS` in `src/components/LiveStatus.tsx`.
- **Contact card**: `public/gilbert-muhire.vcf`. After editing it, run `node scripts/contact_qr.cjs` to redraw `public/contact-qr.svg`.
