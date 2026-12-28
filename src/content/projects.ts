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
      "Monte Carlo VaR/ES engine with four pluggable simulation backends, two of them rank-based Stochastic Portfolio Theory models.",
    tech: ["Python", "NumPy", "SciPy", "pytest", "Streamlit"],
    bullets: [
      "Building a Monte Carlo VaR/ES engine generating 10,000+ path scenarios at 95%/99% confidence across four pluggable simulation backends (Cholesky-correlated Gaussian, historical bootstrap, and two rank-based models from Fernholz–Karatzas Stochastic Portfolio Theory), reporting confidence intervals on the VaR estimate itself.",
      "Encoded three closed-form theorem targets as failing tests before writing simulator code, with 200-case property tests per invariant; identified an off-diagonal covariance error in the leading open-source SPT implementation.",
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
