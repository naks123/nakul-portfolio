export type ProjectImage = {
  /** Path under /public. */
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** A live app embedded on the project page, loaded only when the visitor asks. */
export type ProjectDemo = {
  src: string;
  /** Shown before the app loads. */
  prompt: string;
  /** Short how-to lines under the embed. */
  tips?: string[];
};

export type Project = {
  slug: string;
  name: string;
  summary: string;
  /** Short line under the title on the detail page, e.g. who it was built with or for. */
  context?: string;
  tech: string[];
  bullets: string[];
  /** Public source code. Leave out for private or someone else's repository. */
  repo?: string;
  /** Live site or demo. */
  demo?: string;
  images?: ProjectImage[];
  /** Embed the live app on the project page. */
  liveDemo?: ProjectDemo;
};

/** Ordered most recent first. `slug` is the /projects/[slug] route segment. */
export const projects: Project[] = [
  {
    slug: "lit-labs",
    name: "Lit Labs",
    summary:
      "Early-literacy web app for children ages 4 to 7, built with Purdue EPICS for the Boys & Girls Club of the Northern Indiana Corridor.",
    context: "Purdue EPICS, Design Lead · Team of 8",
    tech: ["TypeScript", "React Native", "Expo", "Supabase", "Zustand", "Jest"],
    bullets: [
      "Drove the kid-friendly redesign and teacher progress tracking, added the engagement polish (success feedback, smoother letter tracing, shorter lessons), consolidated parallel feature branches and the database integration into one codebase, and set up the web deploy.",
      "The app follows the UFLI Foundations phonics sequence across all 128 lessons, with activities for letter sounds, guided letter tracing, CVC word building, and sentence reading, plus a placement check that starts each reader at the right lesson.",
      "Runs web-first on Chromebooks and tablets: a service worker keeps lessons working offline after one visit, and audio plays from pre-made clips with the device's speech voice as a fallback, so a lesson keeps going even when a clip is missing.",
      "Curriculum data is generated from the team's lesson-plan spreadsheet with a validation step, and unit tests cover word segmentation, progression, placement, and the audio engine.",
      "Designed with children's privacy in mind: no names, birthdates, photos, or audio are stored in any synced table, and grown-up settings sit behind a math question written out in words.",
    ],
    repo: "https://github.com/naks123/literacy-learning-app-",
    demo: "https://litlabs-purdue.vercel.app",
    liveDemo: {
      src: "https://litlabs-purdue.vercel.app",
      prompt: "Try the real app. It is built for kids, so turn your sound on. Progress stays in this browser.",
      tips: [
        "Tap “Add a reader” and solve the grown-up math check. A wrong answer locks it for 30 seconds.",
        "Pick a nickname, then scroll down inside the app and press “Start from the beginning”.",
        "Tap the paw on the path for the first lesson.",
      ],
    },
  },
  {
    slug: "spt-risk-engine",
    name: "Stochastic Portfolio Theory Risk Engine",
    summary:
      "Monte Carlo VaR/ES engine with a Stochastic Portfolio Theory layer, four pluggable simulation backends, and a Streamlit app. Built test-first, with the SPT layer checked against closed-form results from Fernholz and Karatzas.",
    tech: ["Python", "NumPy", "SciPy", "pytest", "Hypothesis", "Streamlit"],
    bullets: [
      "Built a Monte Carlo VaR/ES engine that runs 10,000-path scenarios at 95% or 99% confidence across four pluggable simulation backends: Cholesky-correlated Gaussian, historical block bootstrap, the rank-based Atlas model, and the volatility-stabilized model, which uses exact squared Bessel transitions. Each portfolio's VaR comes with a distribution-free confidence interval on the estimate itself.",
      "Implemented the Fernholz–Karatzas Stochastic Portfolio Theory layer: the full quadratic-form excess growth rate, functionally generated portfolios, the Master Equation decomposition of performance relative to the market, and rank local times estimated from market weights alone.",
      "Wrote 209 tests, including validation against closed-form results, a Master Equation check that must hold on every simulated path of the Atlas model, Hypothesis property tests, and statistical checks with tolerances sized to Monte Carlo error. Added Kupiec backtesting, a Yahoo Finance data layer with a parquet cache, a Streamlit app, and GitHub Actions CI.",
    ],
    repo: "https://github.com/naks123/Stochastic-Portfolio-Theory-Engine",
  },
  {
    slug: "gem-hunters",
    name: "Gem Hunters Game",
    summary:
      "Web-based multidimensional reinforcement learning task. 216 trials per participant, deployed to 100+ participants via Prolific.",
    context: "Research experiment presented at Mount Sinai",
    tech: ["Python", "JavaScript", "jsPsych", "Node.js"],
    bullets: [
      "Built a web-based multidimensional reinforcement learning task in JavaScript using jsPsych where participants completed 216 trials each to learn reward rules that were changed between rounds.",
      "Engineered randomized experiment logic and data collection pipelines, implementing probabilistic reward schedules (80/20) and reaction time logging across 20,000+ trials, enabling precise measurement of learning performance.",
      "Deployed the experiment to 100+ participants via Prolific and analyzed response patterns, producing statistically usable data that was presented to 40+ professors, PhD students, and graduate researchers at Mount Sinai.",
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
