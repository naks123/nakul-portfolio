export type ProjectImage = {
  /** Path under /public. */
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** What phones get instead of the embedded app, when the app does not fit. */
export type ProjectDemoPhone = {
  /** Why there is no embed here. */
  note: string;
  /** Label for the link that opens the app itself (`ProjectDemo.src`). */
  openLabel: string;
  /** Advice next to that link, for a phone or tablet held upright. */
  openNote: string;
  /** The same for any other small screen, such as a sideways phone or a laptop zoomed to 200%. */
  openNoteWide: string;
  /** Introduces `steps`. */
  stepsTitle: string;
  /** What happens in the app, in order. */
  steps: string[];
};

/** A live app embedded on the project page, loaded only when the visitor asks. */
export type ProjectDemo = {
  src: string;
  /** Shown before the app loads. */
  prompt: string;
  /** A picture of the app, shown where it will load and on phones. 16:10. */
  still?: ProjectImage;
  /** Short how-to lines above the embed, in order. */
  tips?: string[];
  /** Shown on phones in place of the embed, its prompt, and its tips. */
  phone?: ProjectDemoPhone;
};

/** Text for the 1200x630 share card, which chat apps shrink to about 300px, and the facts in the band on the project's page. */
export type ProjectCardText = {
  /** One sentence: about 50 characters fit on a line, 100 on two. */
  line: string;
  /** Up to three, about 20 characters each. */
  facts: { value: string; label: string }[];
};

/** Figures the CaseStudy component can draw. The data is in its own content file. */
export type CaseStudyFigureName = "master-equation";

export type CaseStudyItem = {
  term: string;
  text: string;
  figure?: string;
  /** Percentages from `text`, drawn as bars over it. */
  bars?: { label: string; value: string }[];
};

export type CaseStudyBlock =
  /** `figure` is the one number to emphasize, spelled as in `text`. */
  | { kind: "text"; text: string; figure?: string }
  /** Short titled points: a term and the detail under it. */
  | { kind: "list"; items: CaseStudyItem[] }
  | {
      kind: "figure";
      figure: CaseStudyFigureName;
      title: string;
      /** What is plotted, above the figure. */
      intro: string;
      /** What it shows, for readers who can't see it. */
      alt: string;
      /** What to take from it, under the figure. */
      caption: string;
    };

/** `heading` is one word, like the rest of the site. */
export type CaseStudySection = { heading: string; blocks: CaseStudyBlock[] };

export type CaseStudy = { sections: CaseStudySection[] };

export type Project = {
  /** The /projects/[slug] route segment. */
  slug: string;
  name: string;
  /** Shown in the project lists and on its page, and used as the search description. */
  summary: string;
  /** What came of it, in one line, with the figures to emphasize. Shown in the project lists. */
  result: { text: string; figures: string[] };
  card: ProjectCardText;
  /** Short line under the title, e.g. who it was built with or for. */
  context?: string;
  /** When the work happened, e.g. "Jan 2026 – Present". Left out where no record settles it. */
  dates?: string;
  /** Most important first: the project rows show the first two. */
  tech: string[];
  /** The body of the detail page, for projects without a `caseStudy`. `figure` as in a CaseStudyItem. */
  bullets?: { text: string; figure?: string }[];
  /** A longer write-up, shown instead of `bullets`. */
  caseStudy?: CaseStudy;
  /** Public source code. Leave out for private or someone else's repository. */
  repo?: string;
  /** Live site or demo. */
  demo?: string;
  /** Embed the live app on the project page. */
  liveDemo?: ProjectDemo;
  /** Show the in-browser value-at-risk demo on the project page. */
  riskDemo?: boolean;
};

const litLabsStudy: CaseStudy = {
  sections: [
    {
      heading: "Readers",
      blocks: [
        {
          kind: "text",
          text: "Lit Labs is for children ages 4 to 7 who may not be able to read instructions yet. A guide named Pip says the directions out loud, and visual cues show where to tap.",
        },
        {
          kind: "text",
          text: "The app covers all 128 lessons of the UFLI Foundations phonics sequence. Grown-ups get their own area, with each reader's progress and a CSV export. No names, birthdates, photos, or audio are stored in any synced table.",
          figure: "128",
        },
      ],
    },
    {
      heading: "Role",
      blocks: [
        {
          kind: "text",
          text: "I am a design lead on the team. A teammate built the first Expo version, including the pipeline that turns our lesson spreadsheet into app data. This is what I led and built on top of it.",
        },
        {
          kind: "list",
          items: [
            {
              term: "Redesign",
              text: "Reworked the children's screens, starting from teacher feedback: shorter lessons, spoken directions instead of printed ones, and gentle cues for a right answer or another try.",
            },
            {
              term: "Progress",
              text: "Expanded the grown-up view with all-time totals, including lessons finished and sounds learned, and replaced the sample class list with the real readers on the device. Also added a page of learned sounds that children can show to a grown-up.",
            },
            {
              term: "Audio",
              text: "Wrote the speech queue. It plays a pre-made clip, falls back to the device's own voice, and moves on if both fail, so missing audio does not stop a lesson.",
            },
            {
              term: "Tests",
              text: "Wrote most of the Jest unit tests, including those for placement and audio.",
            },
            {
              term: "Release",
              text: "Merged the parallel feature branches and the Supabase sync code into one codebase, then set up the web deploy. After one visit, the app opens without a connection.",
            },
          ],
        },
      ],
    },
    {
      heading: "Placement",
      blocks: [
        {
          kind: "text",
          text: "A new reader can take a short check with up to 10 stations, and the first station they miss sets their starting lesson. The hard part is the passing rule. Too loose, and guessing gets a child into lessons they cannot read. Too strict, and one slip sends a good reader back.",
          figure: "10",
        },
        {
          kind: "list",
          items: [
            {
              term: "First rule: 2 of 3",
              text: "Most questions had 3 choices, so a child who guessed every time would still pass about 26% of those stations.",
              figure: "26%",
              bars: [{ label: "Guessing passes", value: "26%" }],
            },
            {
              term: "Second rule: 3 of 3",
              text: "With 4 choices, guessing passes only 1.6% of the time. However, a child who gets 90% of answers right would pass a station just 73% of the time.",
              figure: "73%",
              bars: [
                { label: "Guessing passes", value: "1.6%" },
                { label: "A 90% reader passes", value: "73%" },
              ],
            },
            {
              term: "Current rule: 4 of 5",
              text: "Guessing still passes 1.6% of the time, and the 90% reader now passes 92% of stations. A station stops as soon as the result is certain, so it takes 2 to 5 questions.",
              figure: "92%",
              bars: [
                { label: "Guessing passes", value: "1.6%" },
                { label: "A 90% reader passes", value: "92%" },
              ],
            },
            {
              term: "What is left",
              text: "The errors add up. That same reader would clear all 10 stations only about 43% of the time, so a grown-up can still change a child's lesson by hand.",
              figure: "43%",
            },
          ],
        },
        {
          kind: "text",
          text: "These are calculated odds that treat each answer as independent. They are not results from children using the app.",
        },
      ],
    },
  ],
};

const riskEngineStudy: CaseStudy = {
  sections: [
    {
      heading: "Problem",
      blocks: [
        {
          kind: "text",
          text: "A risk number like “a 1% chance of losing more than $8,000 on a $100,000 portfolio in ten days” hides two things: the market model it assumes, and the luck of the simulation that produced it. This engine lets you change the first and measures the second.",
        },
      ],
    },
    {
      heading: "Idea",
      blocks: [
        {
          kind: "list",
          items: [
            {
              term: "How much could it lose?",
              text: "Simulate thousands of possible futures and sort the losses. Value at risk (VaR) is the loss that only the worst 1% or 5% of futures exceed. Expected shortfall (ES) is the average loss in that tail.",
            },
            {
              term: "How does it do against the market?",
              text: "Stochastic Portfolio Theory, from Fernholz and Karatzas, works from each company's share of the total market. For portfolios built by its rules, such as one that tilts toward smaller companies, the gap to the market splits into two parts: the change in how evenly the market is spread, and a drift that builds up as stocks move against each other.",
            },
          ],
        },
      ],
    },
    {
      heading: "Build",
      blocks: [
        {
          kind: "text",
          text: "Four market models sit behind one interface, so the risk code never needs to know which one is running. Every portfolio is scored on the same simulated paths, so a gap between two portfolios does not come from separate random draws.",
        },
        {
          kind: "list",
          items: [
            {
              term: "Gaussian",
              text: "Correlated normal returns with constant growth and covariance. The control.",
            },
            {
              term: "Bootstrap",
              text: "Replays blocks of past days, keeping the correlation between stocks.",
            },
            {
              term: "Atlas",
              text: "A company's growth and volatility depend on its size rank, not its name.",
            },
            {
              term: "Volatility-stabilized",
              text: "Smaller companies are more volatile, so ordinary time steps break down for tiny stocks. It uses exact squared Bessel transitions on a changed clock, and only the timing is approximated.",
            },
          ],
        },
        {
          kind: "text",
          text: "The engine also computes two quantities from the theory.",
        },
        {
          kind: "list",
          items: [
            {
              term: "Excess growth rate",
              text: "What a portfolio's growth rate gains over the weighted average of its stocks' growth rates, because they do not move in lockstep.",
            },
            {
              term: "Rank local times",
              text: "A running measure of how much neighboring size ranks cross each other, estimated from market weights alone.",
            },
          ],
        },
        {
          kind: "text",
          text: "The core needs only NumPy and SciPy. A Yahoo Finance data layer and a Streamlit app are optional additions.",
        },
      ],
    },
    {
      heading: "Checks",
      blocks: [
        {
          kind: "text",
          // The only place on the site that states the test count. Recount with
          // pytest before changing it.
          text: "The suite has 221 tests: hand-computed values, Hypothesis property tests, simulations compared with published formulas, and headless runs of the app.",
          figure: "221",
        },
        {
          kind: "text",
          text: "One group uses the Master Equation, which says the two parts must add up to the portfolio's lead on every path, not just on average. It covers 4 portfolios on 8 simulated 10-year Atlas markets, where both sides must agree to within 0.002 in log wealth on every day.",
          figure: "0.002",
        },
        {
          kind: "figure",
          figure: "master-equation",
          title: "Two parts that must add up",
          intro:
            "A diversity-weighted portfolio, which tilts toward smaller companies, on one simulated 10-year path of a 10-stock Atlas market. Vertical axis: log wealth relative to the market.",
          alt: "Line chart over 10 years. The portfolio's lead over the market ends at 0.236, made of 0.134 from drift and 0.102 from the change in diversity.",
          caption:
            "The parts match the lead to within 0.0001 on this path. The market is simulated, so the lead is not a claim about real returns.",
        },
      ],
    },
    {
      heading: "Limits",
      blocks: [
        {
          kind: "list",
          items: [
            {
              term: "The error range covers simulation luck only",
              text: "It says nothing about a wrong model or badly estimated inputs. It is reported for VaR, not for expected shortfall.",
            },
            {
              term: "The Monte Carlo VaR is not backtested",
              text: "The app's backtest, Kupiec's test, checks simpler one-day historical and Gaussian forecasts against past returns.",
            },
            {
              term: "Short histories fail on arithmetic",
              text: "With a 100-day lookback, a 99% historical VaR is exceeded on 1.98% of days even when returns are independent and identically distributed. The app shows that rate next to the test result.",
              figure: "1.98%",
            },
            {
              term: "Real markets are messier",
              text: "Portfolios rebalance at every step with no trading costs, and a list of today's large companies leaves out the ones that shrank or failed.",
            },
          ],
        },
      ],
    },
  ],
};

/** In display order. */
export const projects: Project[] = [
  {
    slug: "lit-labs",
    name: "Lit Labs",
    summary:
      "Early-literacy web app for children ages 4 to 7, built with Purdue EPICS for the Boys & Girls Club of the Northern Indiana Corridor.",
    result: {
      text: "Follows all 128 lessons of the UFLI Foundations phonics sequence and is live on the web.",
      figures: ["128"],
    },
    card: {
      line: "Early-literacy web app for the Boys & Girls Club of the Northern Indiana Corridor.",
      facts: [
        { value: "128", label: "phonics lessons" },
        { value: "Ages 4 to 7", label: "early readers" },
        { value: "Offline", label: "after one visit" },
      ],
    },
    context: "Purdue EPICS, Design Lead · Team of 8",
    dates: "Jan 2026 – Present",
    tech: ["TypeScript", "React Native", "Expo", "Supabase", "Zustand", "Jest"],
    caseStudy: litLabsStudy,
    repo: "https://github.com/naks123/literacy-learning-app-",
    demo: "https://litlabs-purdue.vercel.app",
    liveDemo: {
      src: "https://litlabs-purdue.vercel.app",
      still: {
        src: "/projects/lit-labs/lesson-path.webp",
        alt: "The Lit Labs lesson path: Pip, a zookeeper in a yellow hat, waves beside a dirt path through paper-cut hills. A bear sits on the first stop, under a red button with a paw that starts the lesson.",
        width: 1920,
        height: 1200,
      },
      prompt:
        "This is the real app, not a recording. Turn your sound on, because Pip says the directions out loud. Progress stays in this browser.",
      tips: [
        "Press “Add a reader”, answer the times-table question, and use the OK button on the screen, not the Enter key. A wrong answer locks it for 30 seconds.",
        "Pick a nickname, then scroll down inside the app and press “Start from the beginning”.",
        "Press the paw on the path to play the first lesson.",
      ],
      phone: {
        note: "Lit Labs is made for Chromebooks and tablets, so it plays best on a larger screen.",
        openLabel: "Open the app",
        openNote: "Turn your device sideways first. The app only runs in landscape, and some screens may not fit.",
        openNoteWide: "The app needs a larger window, so some screens may not fit in this one.",
        stepsTitle: "The first lesson asks a child to:",
        steps: [
          "Meet the letter a and its sound, as in apple.",
          "Hear the sound and tap the letter that makes it.",
          "Trace the letter a with a finger.",
          "Learn the word “the”, which cannot be fully sounded out.",
          "Tap the pictures that start with the sound: apple, ant, alligator.",
        ],
      },
    },
  },
  {
    slug: "spt-risk-engine",
    name: "Stochastic Portfolio Theory Risk Engine",
    summary:
      "A Python engine that simulates how much a portfolio could lose, shows how uncertain its value-at-risk estimate is, and tests its math against published formulas.",
    result: {
      text: "Four market models, 10,000 simulated paths by default, and an error range on value at risk.",
      figures: ["10,000"],
    },
    card: {
      line: "Monte Carlo VaR and expected shortfall in Python.",
      facts: [
        { value: "4", label: "market models" },
        { value: "10,000", label: "simulated paths" },
        { value: "VaR", label: "with an error range" },
      ],
    },
    tech: ["Python", "NumPy", "SciPy", "pytest", "Hypothesis", "Streamlit"],
    caseStudy: riskEngineStudy,
    repo: "https://github.com/naks123/Stochastic-Portfolio-Theory-Engine",
    riskDemo: true,
  },
  {
    slug: "gem-hunters",
    name: "Gem Hunters Game",
    summary:
      "Web-based multidimensional reinforcement learning task. 216 trials per participant, completed by 100 participants recruited through Prolific.",
    result: {
      text: "The study recorded 20,000+ trials, with reaction times logged.",
      figures: ["20,000+"],
    },
    card: {
      line: "Web-based reinforcement learning task.",
      facts: [
        { value: "100", label: "participants" },
        { value: "216", label: "trials each" },
        { value: "20,000+", label: "trials recorded" },
      ],
    },
    context: "Research experiment presented at Mount Sinai",
    tech: ["JavaScript", "jsPsych", "Python"],
    bullets: [
      { text: "Worked on the task in JavaScript with jsPsych. Participants learn reward rules that change between rounds." },
      {
        text: "The task uses randomized experiment logic, probabilistic reward schedules (80/20), and reaction time logging. The study recorded 20,000+ trials from 100 participants recruited through Prolific.",
        figure: "20,000+",
      },
      { text: "Analyzed response patterns in Python and presented the work at Mount Sinai." },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
