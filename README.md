# nakul-portfolio

My portfolio site: https://nakul-portfolio-psi.vercel.app

Built with Next.js (App Router), React, TypeScript, and Tailwind CSS v4. Next.js
and React are the only runtime dependencies.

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
npm run test:smoke   # every page in both themes, the links and the jump menu; needs `npm run start` running and Chrome installed
```

CI (`.github/workflows/ci.yml`) runs lint, the content checks, the build, and the
smoke test on every pull request and every push to `main`.

## Structure

```
src/
├── app/                     # routes (App Router)
│   ├── layout.tsx           # shell: font, nav, footer, metadata defaults
│   ├── page.tsx             # /            home
│   ├── experience/          # /experience  roles, full bullets
│   ├── projects/            # /projects    cards
│   │   └── [slug]/          # /projects/:slug  detail, statically generated
│   ├── now/                 # /now         what I'm working on right now
│   ├── about/               # /about       education, skills, contact
│   ├── opengraph-image.tsx  # social preview card (each route has its own)
│   ├── sitemap.ts           # /sitemap.xml, built from navigation + projects
│   ├── robots.ts            # /robots.txt
│   ├── not-found.tsx
│   └── globals.css          # design tokens, base styles, motion
├── components/              # UI components, plus the project page figures
│   ├── CommandMenu.tsx      # ⌘K / Ctrl+K jump menu
│   ├── ThemeToggle.tsx      # light/dark switch (dark by default)
│   ├── CaseStudy.tsx        # a project page's sections, from projects.ts
│   ├── LiveDemo.tsx         # a project's live app, embedded on its page
│   ├── RiskDemo.tsx         # the risk engine's in-browser simulation
│   └── Figures.tsx          # emphasizes the numbers in a bullet
├── content/                 # most site copy, as typed objects
│   ├── profile.ts
│   ├── experience.ts
│   ├── projects.ts          # optional repo, demo, screenshots, live embed
│   ├── master-equation.ts   # data for the figure on the risk engine page
│   ├── about.ts
│   ├── now.ts               # the /now page; update `updated` when it changes
│   ├── education.ts
│   ├── skills.ts
│   └── navigation.ts        # header + footer links (and the sitemap)
└── lib/
    ├── github.ts            # data for the GitHub hover card (revalidates hourly)
    ├── site.ts              # public site URL
    ├── risk-demo.ts         # the math behind RiskDemo.tsx
    ├── same-hash.ts         # scrolls again for a link to the current #hash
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
it a card, its own statically generated `/projects/[slug]` page, a social
preview card, a sitemap entry, and a jump-menu entry, with no other changes.
Screenshots go in `public/projects/<slug>/`; list each in the project's
`images` with its real width and height. The first one leads the page.
To embed a live app instead, set `liveDemo` (URL, a one-line prompt, and
short tips); it loads only when the visitor clicks. Phones never embed it: set
`liveDemo.phone` to give them a link to the app, or they skip the section. Each project also needs `card`, the shorter text
for its social preview.
Numbers in experience and project bullets are emphasized automatically, so
lead with measured results.

The Now page is `src/content/now.ts`: edit its items and change `updated` to
the current month whenever it changes.

## Design system

Restrained, dark by default, with a light theme behind the toggle in the nav.
The palette, main type styles, and shared spacing are tokens at the top of
`src/app/globals.css`. Use one of those before adding a new value to a
component. Some places repeat colors as hex because they can't read CSS
variables, including the social preview cards (`src/lib/og.tsx`), the icons in
`src/app`, and the browser's toolbar color (`src/app/layout.tsx` and
`src/components/ThemeToggle.tsx`). If the palette changes, search for the old
values too. The fonts for the preview cards are in `src/assets/fonts` (Geist,
SIL Open Font License).

- **Color.** True black background; text in white at 100 / 70 / 50%
  (`ink`, `ink-muted`, `ink-subtle`; all pass AA on black). Accents are yellow,
  red, and blue, used for motion and small highlights, never large fills.
  Interactive states (focus rings, active and hover underlines, button hover,
  selection) use `accent`, not the decorative colors.
- **Light theme.** `html[data-theme="light"]` in `globals.css` overrides the
  tokens with a warm palette (cream background, brown ink, peach, mint and
  periwinkle accents, a burnt-orange `accent`). Every text token passes AA there
  too. The choice is saved in `localStorage`, and a script in `layout.tsx`
  applies it before first paint so there is no flash. Use tokens, never
  `black`/`white`, or a component will break in one of the themes.
- **Type.** One family. Fluid scale: `text-display`, `text-h2`, `text-h3`,
  `text-lead`, `text-prose`, `text-body`, `text-label`.
- **Shape.** Cards use `rounded-card` (24px) with a 1px `border-line`; buttons
  are `Pill` (fully rounded).
- **Motion.** Scroll reveals (`data-reveal`, or `data-reveal="words"` for
  headings), the hero blobs, and the stack strip. All of it is scoped under
  `.motion-ok`, which is only set when the visitor hasn't asked for reduced
  motion, so reduced-motion and no-JavaScript visitors get a static page with
  nothing hidden. The strip has a pause button.

### Changing the font

One place: the `next/font/google` import and the call in `src/app/layout.tsx`.
Keep `variable: "--font-brand"` and nothing else needs to change. For example,
to try Manrope:

```ts
import { Manrope } from "next/font/google";
const brandFont = Manrope({ subsets: ["latin"], variable: "--font-brand", display: "swap" });
```

## Resume

`public/Iyer_Nakul.pdf` is linked from the home page, the About page, and the
footer. To update it, replace the file in place. The filename has no date in
it so no links need to change.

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
