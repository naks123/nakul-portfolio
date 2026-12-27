# nakul-portfolio

Personal site for Nakul Iyer. Next.js App Router, TypeScript, Tailwind CSS v4.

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
```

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
├── components/              # presentational, no data of their own
│   └── CommandMenu.tsx      # ⌘K / Ctrl+K jump menu
├── content/                 # the only place site content lives
│   ├── profile.ts
│   ├── experience.ts
│   ├── projects.ts          # optional repo, demo, and screenshots per project
│   ├── now.ts               # the /now page; update `updated` when it changes
│   ├── education.ts
│   ├── skills.ts
│   └── navigation.ts        # header + footer links (and the sitemap)
└── lib/
    ├── github.ts            # data for the GitHub hover card (revalidates hourly)
    ├── site.ts              # public site URL
    ├── metadata.ts          # per-page title, description, canonical, social tags
    ├── og.tsx               # shared renderer for social preview cards
    └── search-items.ts      # what the jump menu lists, built from content
```

**Content lives in `src/content`, never in components or pages.** Editing the
site means editing a typed object there. Adding a project to `projects.ts` gives
it a card, its own statically generated `/projects/[slug]` page, a social
preview card, a sitemap entry, and a jump-menu entry, with no other changes.
Screenshots go in `public/projects/<slug>/`; list each in the project's
`images` with its real width and height. The first one leads the page.

The Now page is `src/content/now.ts`: edit its items and change `updated` to
the current month whenever it changes.

## Design system

Dark-first, restrained. Every visual value is a token at the top of
`src/app/globals.css`; change it there and every component follows. Don't put
hex values or one-off sizes in components. One exception: `src/lib/og.tsx`
(the social preview cards) repeats the colors as hex, because `ImageResponse`
can't read CSS variables. Update it if the palette changes.

- **Color.** True black background; text in white at 100 / 70 / 50%
  (`ink`, `ink-muted`, `ink-subtle`; all pass AA on black). Accents are yellow,
  red, and blue, used for motion and small highlights, never large fills.
  Only yellow is safe for text and focus rings; red and blue are decoration only.
- **Type.** One family. Fluid scale: `text-display`, `text-h2`, `text-h3`,
  `text-lead`, `text-body`, `text-label`.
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

Nothing in the app needs a server, so it can also be exported as static files:
uncomment `output: "export"` and `images: { unoptimized: true }` in
`next.config.ts`, and `npm run build` writes `./out`.
