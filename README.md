# nakul-portfolio

My portfolio site: https://nakul-portfolio-psi.vercel.app

Built with Next.js (App Router), React, TypeScript, and Tailwind CSS v4. The
runtime dependencies are Next.js, React, and `thinking-orbs`, a small loader
that is fetched only when a visitor loads the live app. Borrowed code is listed
in [THIRD_PARTY.md](THIRD_PARTY.md).

A few parts worth reading:

- `scripts/make-scene.mjs` and `src/lib/drive.ts`: the landscape, drawn in code as pixel art, and the small canvas loop that drives through it on the home page.
- `src/components/scene/Strip.tsx`: the top of every other page, a still stretch of the same road with its own car, in plain HTML and CSS.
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
npm test             # content, color and drawing checks, a few seconds (Node 22.18 or newer)
npm run test:smoke   # about a minute: every page in both themes, links, phones, large text, print, and the scene at many window sizes; needs `npm run start` running and Chrome installed
```

CI (`.github/workflows/ci.yml`) runs lint, the content checks, the build, and the
smoke test on every pull request and every push to `main`.

## Structure

```
scripts/
├── pixel.mjs               # the drawing tools make-scene and make-pictures share
├── make-cars.mjs           # draws the car sprites into src/content/cars.ts
├── make-scene.mjs          # draws the landscape, day and night, into src/assets/scene/
├── make-pictures.mjs       # draws the pictures of the work into src/assets/work/
├── risk-paths.py           # runs the risk engine for one of them
└── data/                   # what that run gave
public/
└── projects/<slug>/         # pictures for a project's page
src/
├── app/                     # routes (App Router)
│   ├── layout.tsx           # shell: font, header, footer, metadata defaults
│   ├── page.tsx             # /            home: the drive, work, experience, contact
│   ├── experience/          # /experience  roles, results, full bullets
│   ├── projects/            # /projects    each project with its picture
│   │   └── [slug]/          # /projects/:slug  detail, statically generated
│   ├── now/                 # /now         what I'm working on right now
│   ├── about/               # /about       education, skills, contact
│   ├── opengraph-image.tsx  # social preview card (each route has its own)
│   ├── sitemap.ts           # /sitemap.xml, built from navigation + projects
│   ├── robots.ts            # /robots.txt
│   ├── not-found.tsx
│   └── globals.css          # design tokens, base styles, motion, print
├── components/
│   ├── scene/               # the landscape: its layers, the drive (home), the strip (other pages), the road at the end
│   ├── cars/                # the small still cars
│   ├── vendor/              # borrowed components (see THIRD_PARTY.md)
│   ├── Band.tsx             # a section of an inner page, from edge to edge, and the band of facts
│   ├── Feature.tsx          # a large picture with its words beside it
│   ├── Pictures.tsx         # those pictures: charts, the app, the risk paths, the roads, the gems
│   ├── Work.tsx             # the work on the home page
│   ├── Words.tsx            # keeps names and ranges on one line
│   ├── TextLink.tsx         # underlined links and the one button style
│   ├── CommandMenu.tsx      # ⌘K / Ctrl+K jump menu
│   ├── ThemeToggle.tsx      # light/dark switch (light by default)
│   ├── CopyEmail.tsx        # copy button beside the email address
│   ├── CaseStudy.tsx        # a project page's sections, from projects.ts
│   ├── LiveDemo.tsx         # a project's live app, embedded on its page
│   ├── RiskDemo.tsx         # the risk engine's in-browser simulation
│   └── Figures.tsx          # emphasizes the chosen number in a paragraph
├── content/                 # most site copy, as typed objects
│   ├── profile.ts
│   ├── experience.ts
│   ├── projects.ts          # optional repo, demo, live embed, case study
│   ├── master-equation.ts   # data for the figure on the risk engine page
│   ├── cars.ts              # the car sprites, written by scripts/make-cars.mjs
│   ├── risk-paths.ts        # the numbers beside the risk picture, written by scripts/make-pictures.mjs
│   ├── about.ts
│   ├── now.ts               # the /now page; update `updated` when it changes
│   ├── education.ts
│   ├── skills.ts
│   └── navigation.ts        # header + footer links (and the sitemap)
└── lib/
    ├── drive.ts             # the loop that moves the landscape and the car
    ├── field.ts             # the crop rows, shared by the drawing script and the loop
    ├── sprite.ts            # where a car's headlight beam starts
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
it a place on the projects page, its own statically generated
`/projects/[slug]` page, a social preview card, a sitemap entry, and a jump-menu
entry. Two things are added by hand: its stretch of road and its car (an entry
named after the slug in `src/components/scene/views.ts`), and its large picture
(`ProjectPicture` in `src/components/Pictures.tsx`).
To embed a live app, set `liveDemo` (URL, a one-line prompt, and
short tips); it loads only when the visitor clicks. Its `still`, a picture of
the app in `public/projects/<slug>/`, holds the place until then and shows on
phones. Phones never embed it: set `liveDemo.phone` to give them a link to the
app, or they skip the section. Each project also needs `card`: the shorter text
for its social preview, and up to three facts for the band on its page.
Every role and project also needs a `result`: one line for the lists, with the
figures to emphasize. In experience bullets and in the paragraphs of a project
page, `figure` marks the one number to emphasize. `bars` draws percentages from
a paragraph above it. `npm test` checks that both are spelled as in the text.

The Now page is `src/content/now.ts`: edit its items and change `updated` to
the current month whenever it changes.

## Design system

The home page is a drive through Indiana farmland: cobalt sky, corn gold, and
grass green by day, indigo with lit windows by night. The sky runs into the
header and the road runs out beside the contact details. Every
other page opens with a still strip of the same road: its own view, its own car,
and its title in the sky. Below that, sections run from edge to edge and differ
by color, not by lines (`Band.tsx`), and the work is shown by large pictures
that run off one side of the window (`Feature.tsx`). The pictures of the
research, Lit Labs and the risk engine show something real: a result, the app,
or the engine's own output. The other two are illustrations: the three lanes
that become one road, and the gems, which are made up for this site.

The tokens are at the top of `src/app/globals.css`. Use one of those before
adding a new value to a component. Some places repeat colors as hex because they
can't read CSS variables: the social preview cards (`src/lib/og.tsx`), the icons
in `src/app` (`icon.svg` is the source of the other two), and the browser's toolbar color (`src/app/layout.tsx` and
`src/components/ThemeToggle.tsx`). If the palette changes, search for the old
values too. The fonts for the preview cards are in `src/assets/fonts` (Overpass,
SIL Open Font License).

- **Color.** Light is the default. Ink comes in three strengths (`ink`,
  `ink-muted`, `ink-subtle`) with one `accent`. Text on the sky, on the grass,
  and on the page is set by `on-sky`, `on-grass`, and `on-page`, which swap the
  tokens. `npm test` reads the tokens from `globals.css` and checks these
  pairs for AA contrast in both themes: the three inks and the accent on the
  page, on the two surfaces, and on the sky; `ink` on the strong color; white
  and `on-grass` on the grass; and white on the three deepest bands of the sky,
  on the signs and caption of the lanes, and behind the risk engine's paths.
- **Dark theme.** `html[data-theme="dark"]` in `globals.css` overrides the
  tokens. The choice is saved in `localStorage`, and a script in `layout.tsx`
  applies it before first paint so there is no flash. Use tokens, never
  `black`/`white`, or a component will break in one of the themes. Each car has
  a lighter outline and darker tires for this theme (`scripts/make-cars.mjs`).
- **Type.** One family. `text-title` for page titles, `text-display` for section
  headings and large figures, `text-h2`, `text-h3`, `text-lead`, `text-body`, and `text-label` for dates and
  small print.
- **Scene.** Every layer, and every car, is on one pixel grid: `--px` in
  `scene.css` is the size of a pixel, always a whole number. To change the
  landscape, edit `scripts/make-scene.mjs`, run it, and look at the result
  enlarged. The scene is ordinary CSS backgrounds first, so it is there before
  and without JavaScript. The canvas then draws the same picture from the same
  positions and starts to move.
- **Words in the sky.** Nothing in the scene comes near them, at any window size
  or moment of the drive. The land never rises above `LAND_TOP` in
  `make-scene.mjs`, the words end `--glow` rows above the horizon, and the cloud,
  the moon and the stars stay beside or below them (`scene.css`). If you change
  one of these or the width of the words (`--words`), run the smoke test: it
  tries a few hundred window sizes and a full loop of the land.
- **Views.** `views.ts` says what is where on each page: the car, the farms, the
  crop, the poles, and the cloud.
- **Strong color.** `.panel` is corn by day and blue with yellow at night. It
  marks results and facts, at most a few times on a page.
- **Motion.** The drive on the home page, which has a pause button and stops by
  itself when it is out of view, a van on the Now page that keeps its place while
  the road scrolls, and a link arrow that opens on hover. Everything
  holds still under reduced motion.

### Changing the font

The site uses a local copy of Overpass (`src/assets/fonts/Overpass-Latin.woff2`)
because its capitals sit too high in a line, which the `ascent-override` and
`descent-override` in `src/app/layout.tsx` correct. Change the font there and
keep `variable: "--font-brand"`, and nothing else needs to change but the
preview cards.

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
