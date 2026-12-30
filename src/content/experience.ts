/** A plain sentence, or a one-line finding with the detail under it. */
export type ExperienceBullet = string | { lead: string; text: string };

/** A key figure. Keep `value` short enough to stay on one line on a phone. */
export type ExperienceStat = { value: string; label: string };

/** An internal route or an external URL. External labels end in "↗". */
export type ExperienceLink = { label: string; href: string };

export type Experience = {
  /** Also makes the /experience#anchor. Renaming it breaks links in now.ts and search-items.ts. */
  org: string;
  role: string;
  /** "Aug 2026" format. */
  start: string;
  /** The same format, or "Present". */
  end: string;
  /** What the work is, in one line. Shown on the home page, /experience, and in the jump menu. */
  summary: string;
  /** One result for the home page timeline. */
  highlight?: string;
  /** Up to 4 key figures, shown above the bullets on /experience. */
  stats?: ExperienceStat[];
  bullets: ExperienceBullet[];
  /** Where to see more, shown as buttons on /experience. */
  links?: ExperienceLink[];
};

/** Ordered most recent first. The home page timeline and /experience both use this order. */
export const experience: Experience[] = [
  {
    org: "Purdue VIP: Computer Vision & Generative Models",
    role: "Undergraduate Researcher",
    start: "Aug 2026",
    end: "Present",
    summary: "Deepfake detection for live video calls: benchmarking published audio and video detectors.",
    highlight:
      "Ran 5 published audio models on 5 datasets, for 201,670 clip scores. The best reached 0.978 AUC on In-the-Wild, but all 5 models scored only 0.54 to 0.64 on the soundtracks of 2 video datasets, where 0.5 is guessing.",
    stats: [
      { value: "201,670", label: "audio clip scores, 0 failures" },
      { value: "0.978", label: "best audio AUC (SLS, In-the-Wild)" },
      { value: "0.54–0.64", label: "AUC of all 5 audio models on the soundtracks of 2 video datasets" },
      { value: "53–92%", label: "of real videos flagged fake at AltFreezing's cutoff" },
    ],
    bullets: [
      {
        lead: "The best audio detector did not carry over to video.",
        text: "SLS scored 0.978 AUC on In-the-Wild, but on the soundtracks of 2 video datasets all 5 models scored only 0.54 to 0.64, where 0.5 is guessing. SLS flagged 80% to 86% of the real soundtracks as fake.",
      },
      {
        lead: "A published video detector's cutoff flags most real videos as fake.",
        text: "At its authors' 0.04 cutoff, AltFreezing (CVPR 2023) flagged 53% to 92% of real videos across 3 face-swap datasets. Balanced cutoffs sit at 0.27 to 0.55. Its AUC was 0.9996 on UADFV but 0.774 on Celeb-DF v1, and at 14 to 31 seconds per clip it is far too slow for a live call.",
      },
      {
        lead: "My simple lip-sync rule matched a downloaded voice model.",
        text: "On 1,000 videos it scored 0.62 AUC, against 0.60 for the voice model and 0.47 for a face model. None of these is far from guessing, although both downloaded models report about 99% on their own test data.",
      },
      {
        lead: "Wrote the audio model adapter and dataset readers for the team's pipeline.",
        text: "One adapter runs all 5 audio models (AASIST, SSL-AASIST, SLS, Nes2Net-X, XLSR-Mamba). The readers include FakeAVCeleb, ForgeryNet, UADFV, Celeb-DF v1, and FaceForensics++. GPU work ran as Slurm jobs on A100s on Purdue's Gilbreth cluster.",
      },
    ],
  },
  {
    org: "Purdue Engineering Projects in Community Service",
    role: "Design Lead",
    start: "Jan 2026",
    end: "Present",
    summary: "Gamified early-literacy web app. TypeScript, React Native (Expo), Supabase. Team of 8.",
    highlight:
      "The app, Lit Labs, follows all 128 lessons of the UFLI Foundations phonics sequence and is live on the web.",
    stats: [
      { value: "128", label: "UFLI Foundations phonics lessons in the app" },
      { value: "4 to 7", label: "ages of the children it is built for" },
    ],
    bullets: [
      "Designed Lit Labs with the team for the Boys & Girls Club of the Northern Indiana Corridor.",
      "Drove the kid-friendly redesign and teacher progress tracking.",
      "Merged parallel feature branches and the Supabase integration into one codebase covering letter sounds, CVC word building, letter tracing, and a placement check.",
    ],
    links: [
      { label: "Lit Labs project", href: "/projects/lit-labs" },
      { label: "Live app ↗", href: "https://litlabs-purdue.vercel.app" },
    ],
  },
  {
    org: "Hack the Future",
    role: "Software Developer",
    start: "Oct 2025",
    end: "Present",
    summary: "Internal operations platform for Sleep Pod, a UK nonprofit. Student team, MERN stack.",
    highlight: "Built 7 interactive analytics charts and a map, and added materials tracking across the stack.",
    bullets: [
      "Built the platform's analytics charts with React and Apache ECharts: 7 interactive charts covering amounts over time, material breakdowns, activity, and UK regions, plus a Google map of top locations.",
      "Added materials tracking across the stack: a MongoDB model, Express routes, a supply pickup event type, and per-material amounts in the event form.",
      "Worked on a student team using MongoDB, Express.js, React, and Node.js. Sleep Pod distributes insulated sleeping pods across the UK and Europe, and the platform is meant to replace scattered WhatsApp, email, and spreadsheet workflows.",
    ],
  },
];
