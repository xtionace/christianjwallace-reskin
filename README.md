# Christian Wallace — christianjwallace.com

Personal portfolio for **Christian Wallace**. The front end is template letter **E (Kinetic Craft Chromatic)**: a dark cinematic craft site, solid gold calls to action, an ink-wash accent, and a Selected Work rail.

Next.js App Router, Tailwind CSS, and shadcn/ui. Copy lives in `src/content/portfolio.ts`. BioBuild photos live in `public/media` (`biobuild-*-v2.jpg`). There is no CMS and no database. Self-hosting on the DreamHost VPS is `docs/self-hosting.md`. Do not deploy or change DNS from this codebase.

## Stack

- Next.js App Router
- Tailwind CSS v4 + shadcn/ui (base-nova)

## Run locally

Requires **Node 20+** and **pnpm**. No environment variables are required.

```bash
pnpm install
pnpm dev
```

- Site: [http://localhost:3000](http://localhost:3000)

```bash
pnpm build
pnpm start
```

## Template

Locked design: **E — Kinetic Craft Chromatic** (Round 2, artifact v3, solid gold CTAs).

- Editor: https://www.magicpatterns.com/c/2gaw495c1akfgcmj8engha
- Artifact: `00601bd3-f015-45fe-a210-62f5e6017246`

Public pages: Home, Work index, About, Contact, and case studies for BioBuild, AT&T, and T-Mobile. The nav keeps a **Get in touch** link.

## Routes

| Path             | What it is                                                |
| ---------------- | --------------------------------------------------------- |
| `/`              | Hero, Selected Work rail, process forms, closing CTA      |
| `/work`          | Work index of real roles                                  |
| `/work/biobuild` | BioBuild case study                                       |
| `/work/att`      | AT&T case study                                           |
| `/work/t-mobile` | T-Mobile case study                                       |
| `/about`         | Lineage from the résumé, plus study notes                 |
| `/contact`       | Booking link (optional) and a note that posts to `/api/contact` |

Indexing follows `VERCEL_ENV`. A preview deployment (`VERCEL_ENV=preview`) sends `noindex`, disallows `/` in `/robots.txt`, hides the sitemap, and shows the “Private preview” badge. Production (`VERCEL_ENV=production`, which Vercel sets itself) allows crawling, publishes `/sitemap.xml`, and hides that badge. Leave the switch in place. The launch plan is `docs/production-plan.md`.

## Edit content

Edit `src/content/portfolio.ts` and commit it. The public site reads that file directly.

- **Site settings** — name, email (`contact@christianjwallace.com`), LinkedIn, location, nav, footer, the sticky “Get in touch” label. Do not add a personal phone.
- **Pages** — Home, Work, About, and Contact copy. Blocks are keyed (`hero-line-1`, `log-heading`, `scroll-cue`, `selected`, `process`, `process-prefix`, `form-01`, `closing`, …). Change the words; leave the keys in place so the layout can find them.
- **Projects** — the work index. BioBuild, AT&T, and T-Mobile are filled case studies. Earlier roles are short cards with coded illustrations, not photos. Cards with **Show on rail** appear in the homepage Selected Work rail.
- **Media** — files in `public/media`. BioBuild uses real San Carlos City photos: hero (`biobuild-hero-v2.jpg`), problem (`biobuild-materials-v2.jpg`), approach (`biobuild-detail-v2.jpg`). The home and work-index cards use the hero. Do not invent logos, stock photos, or AI images.

The copy comes from the E scrape plus the résumé and BioBuild facts. It does not invent metrics, client case studies, or a phone number.

## Contact

The contact form posts to `/api/contact`. The route validates the fields, rate-limits by IP, logs the message, and forwards it to `CONTACT_WEBHOOK_URL` with `CONTACT_WEBHOOK_KEY` when those are set. Until Tank sets both, `/api/contact` returns 503 and the form shows an error (the payload is still logged). “Request a time” uses `NEXT_PUBLIC_BOOKING_URL` (Google Calendar booking); if unset, the book card links into the message form instead. The email row is plain text plus Copy — no `mailto:` on the contact page.

## Environment

Nothing is required to build or run. `PORT` is optional (`next start` reads it; the VPS uses `3001`). Leave `VERCEL_ENV` unset when the site should be indexed. `VERCEL_ENV` is set by Vercel. Do not add it yourself.

Optional contact env (see `.env.example`):

| Variable                   | Where        | Purpose                                      |
| -------------------------- | ------------ | -------------------------------------------- |
| `CONTACT_WEBHOOK_URL`      | Server only  | Webhook that receives contact JSON           |
| `CONTACT_WEBHOOK_KEY`      | Server only  | Bearer token for that webhook (never public) |
| `NEXT_PUBLIC_BOOKING_URL`  | Public       | Google Calendar booking link                 |

Removed with the CMS. Do not set these:

| Variable                 | Was                           |
| ------------------------ | ----------------------------- |
| `DATABASE_URI`           | MongoDB connection string     |
| `PAYLOAD_SECRET`         | Payload auth secret           |
| `PAYLOAD_MEDIA_DIR`      | Payload upload directory      |
| `NEXT_PUBLIC_SERVER_URL` | Payload server URL            |
| `SEED_ADMIN_EMAIL`       | Migrate-script admin          |
| `SEED_ADMIN_PASSWORD`    | Migrate-script admin password |

The VPS commands are in `docs/self-hosting.md`.

Preview responses send `noindex, nofollow` when `VERCEL_ENV` is `preview` (robots metadata, `/robots.txt`, and `X-Robots-Tag`).

## Scripts

| Command      | Description                |
| ------------ | -------------------------- |
| `pnpm dev`   | Dev server                 |
| `pnpm build` | Production build           |
| `pnpm start` | Serve the production build |
| `pnpm lint`  | ESLint                     |

## Intentional gaps

- AT&T is a case study from the interview notes: two AI toolkits, a coded gated-loop diagram, and shipping velocity written as 5-10 PRs a month to 40. No internal screenshots or internal tool names.
- T-Mobile is a case study from the interview notes: consumer design system, a Metro theme on the same components, and color tokens for iOS, Android, and web. The diagram is coded. No screenshots and no internal tool names.
- Earlier employers are short cards. The Xbox card illustrates four public 2017 titles (Halo Wars 2, Cuphead, Forza Motorsport 7, Super Lucky's Tale) with release dates checked against Wikipedia and Xbox Wire. The statuses are illustration labels.
- There are no reserved slots. Tru-Line is not listed.
- BioBuild images are real construction photos from the San Carlos City build, stored in `public/media` under `-v2` names so the Next image cache cannot keep old AI plates.
- No public phone number.
- The contact form posts to `/api/contact` and does not open a mail client.
- Earlier résumé roles and education are on About as lineage, not as case studies.
- Search indexing is off only while `VERCEL_ENV=preview`. Self-hosting is `docs/self-hosting.md`. `docs/production-plan.md` keeps the earlier hosting notes.

## License

MIT
