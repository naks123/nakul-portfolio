# nakul-portfolio

My portfolio site: https://nakul-portfolio-psi.vercel.app

Built with Next.js (App Router), React, TypeScript, and Tailwind CSS v4. The
runtime dependencies are Next.js, React, and `thinking-orbs`, a small loader
that is fetched only when a visitor loads the live app. Borrowed code is listed
in [THIRD_PARTY.md](THIRD_PARTY.md).

A few parts worth reading:

- `src/components/CommandMenu.tsx`: the ⌘K menu, a native `<dialog>` holding an ARIA combobox.
- `src/app/layout.tsx`: sets the theme before first paint, so there is no flash of the wrong one.
- `src/lib/github.ts`: the GitHub hover card data, with a deadline so a slow or rate-limited GitHub can't fail the build, and a failed refresh of the contribution graph keeps the last good page.
- `next.config.ts`: the security headers and the reasoning behind the content security policy.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
npm run typecheck   # tsc
npm test             # content checks, under a second (Node 22.18 or newer)
npm run test:smoke   # every page in both themes, the links, the jump menu, the narrowest phone and the cars; needs `npm run start` running and Chrome installed
```

CI (`.github/workflows/ci.yml`) runs lint, the content checks, the build, and the
smoke test on every pull request and every push to `main`.

## Structure

```
scripts/
└── make-cars.mjs            # draws the car sprites into src/content/cars.ts (--check only compares)
public/
└── projects/<slug>/         # pictures for a project's page
src/
├── app/                     # routes (App Router)
│   ├── layout.tsx           # shell: font, header, footer, metadata defaults
│   ├── page.tsx             # /            home: intro, cars, experience, projects, contact
│   ├── experience/          # /experience  roles, full bullets
│   ├── projects/            # /projects    one row per project
│   │   └── [slug]/          # /projects/:slug  detail, statically generated
│   ├── now/                 # /now         what I'm working on right now
│   ├── about/               # /about       education, skills, contact
│   ├── opengraph-image.tsx  # social preview card (each route has its own)
│   ├── sitemap.ts           # /sitemap.xml, built from navigation + projects
│   ├── robots.ts            # /robots.txt
│   ├── not-found.tsx
│   └── globals.css          # design tokens, base styles, motion, print
├── components/
│   ├── cars/                # the pixel cars: the stage on the home page, and the small still ones
│   ├── vendor/              # borrowed components (see THIRD_PARTY.md)
│   ├── Section.tsx          # the page layout: hairline, label column, content
│   ├── Rows.tsx             # experience and project rows
│   ├── TextLink.tsx         # underlined links and the one button style
│   ├── CommandMenu.tsx      # ⌘K / Ctrl+K jump menu
│   ├── ThemeToggle.tsx      # light/dark switch (light by default)
│   ├── CopyEmail.tsx        # copy button beside the email address
│   ├── CaseStudy.tsx        # a project page's sections, from projects.ts
│   ├── LiveDemo.tsx         # a project's live app, embedded on its page
│   ├── RiskDemo.tsx         # the risk engine's in-browser simulation
│   └── Figures.tsx          # emphasizes the numbers in a bullet
├── content/                 # most site copy, as typed objects
│   ├── profile.ts
│   ├── experience.ts
│   ├── projects.ts          # optional repo, demo, screenshots, live embed
│   ├── master-equation.ts   # data for the figure on the risk engine page
│   ├── cars.ts              # the car sprites, written by scripts/make-cars.mjs
│   ├── about.ts
│   ├── now.ts               # the /now page; update `updated` when it changes
│   ├── education.ts
│   ├── skills.ts
│   └── navigation.ts        # header + footer links (and the sitemap)
└── lib/
    ├── car-engine.ts        # the particle animation behind the cars
    ├── github.ts            # data for the GitHub hover card (revalidates hourly)
    ├── site.ts              # public site URL
    ├── risk-demo.ts         # the math behind RiskDemo.tsx
    ├── same-hash.ts         # scrolls again for a link to the current #hash
    ├── use-copy-feedback.ts # clipboard state for the copy button
    ├── metadata.ts          # per-page title, description, canonical, social tags
    ├── og.tsx               # shared renderer for social preview cards
    ├── structured-data.ts   # schema.org data for search engines
    └── search-items.ts      # what the jump menu lists, built from content
```

**Most copy lives in `src/content`**, as typed objects. The exceptions are page
headings, labels and buttons (in `src/app` and `src/components`), per-page
metadata and share card text (each `page.tsx` and `opengraph-image.tsx`), the
site title and description (`src/lib/site.ts`), jump menu keywords
(`src/lib/search-items.ts`), and the text inside the risk demo, the live embed,
and the 404 page. Adding a project to `projects.ts` gives
it a row, its own statically generated `/projects/[slug]` page, a social
preview card, a sitemap entry, and a jump-menu entry, with no other changes.
Its `car` is the one that drives under its row and is parked at the top of its
page. Screenshots go in `public/projects/<slug>/`; list each in the project's
`images` with its real width and height. The first one leads the page.
To embed a live app instead, set `liveDemo` (URL, a one-line prompt, and
short tips); it loads only when the visitor clicks. Its `still`, a picture of
the app, holds the place until then and shows on phones. Phones never embed it: set
`liveDemo.phone` to give them a link to the app, or they skip the section. Each project also needs `card`, the shorter text
for its social preview.
Every role and project also needs a `result`: one line for its row, with the
figures to emphasize. In experience bullets, `figure` marks the one result to
emphasize. On project pages every number is emphasized automatically.

The Now page is `src/content/now.ts`: edit its items and change `updated` to
the current month whenever it changes.

## Design system

A clean page with one toy: paper, ink, hairlines, and pixel cars. One column,
about 64rem wide. Sections are separated by a hairline, with a label column on
the left that holds a heading, a date, or a project's main tools (`Section.tsx`,
`Rows.tsx`). Borders go around the live app, screenshots, and controls only.

The tokens are at the top of `src/app/globals.css`. Use one of those before
adding a new value to a component. Some places repeat colors as hex because they
can't read CSS variables: the social preview cards (`src/lib/og.tsx`), the icons
in `src/app`, and the browser's toolbar color (`src/app/layout.tsx` and
`src/components/ThemeToggle.tsx`). If the palette changes, search for the old
values too. The fonts for the preview cards are in `src/assets/fonts` (Geist,
SIL Open Font License).

- **Color.** Light is the default: near-white paper, near-black ink at three
  strengths (`ink`, `ink-muted`, `ink-subtle`), and one racing-red `accent` for
  hover, focus, the current page, and chart highlights. Every text color passes
  AA.
- **Dark theme.** `html[data-theme="dark"]` in `globals.css` overrides the
  tokens. The choice is saved in `localStorage`, and a script in `layout.tsx`
  applies it before first paint so there is no flash. Use tokens, never
  `black`/`white`, or a component will break in one of the themes. Each car has
  lighter outlines and tires for this theme (`dark` in `scripts/make-cars.mjs`).
- **Type.** One family. `text-title` for page titles, `text-h2` for section
  headings, `text-h3`, `text-lead`, `text-body`, and `text-label` for dates and
  small print.
- **Cars.** One still car is parked on the hairline under each inner page's
  header (`car` on `PageHeader`). The next element has to start with that
  hairline, as `Section` does.
- **Motion.** The cars on the home page, which have a pause button, a small car
  that drives under a project row on hover or keyboard focus, and a link arrow
  that opens on hover. Everything holds still under reduced motion. A script in
  `layout.tsx` sets `motion-ok` on `<html>` before first paint, so the home page
  can open on an empty road; without JavaScript, or if the canvas can't start,
  the still car shows instead.

### Changing the font

One place: the `next/font/google` import and the call in `src/app/layout.tsx`.
Keep `variable: "--font-brand"` and nothing else needs to change. For example,
to try Manrope:

```ts
import { Manrope } from "next/font/google";
const brandFont = Manrope({ subsets: ["latin"], variable: "--font-brand", display: "swap" });
```

## Deploy

Deploys to Vercel as-is. Canonical URLs, the sitemap, and social previews use
Vercel's production URL automatically. Once a custom domain is live, set
`NEXT_PUBLIC_SITE_URL` (e.g. `https://example.com`) in the Vercel project's
environment variables so they use it instead.

Every page is prerendered. The home page is regenerated at most once an hour so
the GitHub hover card stays current. The security headers are set in
`next.config.ts`; a new embedded demo is allowed automatically from its
`liveDemo` URL, and any other outside origin has to be added there.

A static export (`output: "export"`) would lose the hourly refresh and the
headers, so the host would have to set the headers itself.
