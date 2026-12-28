export type Experience = {
  org: string;
  role: string;
  start: string;
  end: string;
  summary: string;
  bullets: string[];
};

/** Ordered most recent first. `end: "Present"` drives the "Currently" list on the home page. */
export const experience: Experience[] = [
  {
    org: "Purdue VIP: Computer Vision & Generative Models",
    role: "Undergraduate Researcher",
    start: "Aug 2026",
    end: "Present",
    summary: "Deepfake detection for live video calls: benchmarking audio and video detectors at scale.",
    bullets: [
      "Wrote one adapter that runs 5 published audio anti-spoofing models (AASIST, SSL-AASIST, SLS, Nes2Net-X, XLSR-Mamba) across 5 datasets, producing 201,670 clip scores with 0 failures. SLS led at 0.978 AUC on In-the-Wild, but on the soundtracks of 2 video datasets every model fell to 0.54 to 0.64, and SLS flagged 80% to 86% of real video soundtracks as fake.",
      "Ran the AltFreezing video detector (CVPR 2023) on 3 face-swap datasets: 0.9996 AUC on UADFV but 0.774 on Celeb-DF v1. Showed that the authors' 0.04 cutoff flags 53% to 92% of real videos as fake (balanced cutoffs sit at 0.27 to 0.55) and that it takes 14 to 31 seconds per clip, far from real time for a video call.",
      "Wrote readers for most of the team's datasets, including FakeAVCeleb, ForgeryNet, UADFV, Celeb-DF v1, and FaceForensics++, and ran a 1,000-video baseline where my lip-sync rule scored 0.62 AUC, matching the downloaded voice model (0.60) and beating the face model (0.47), though both report about 99% on their own test data. Ran the GPU work as Slurm jobs on A100s on Purdue's Gilbreth cluster.",
    ],
  },
  {
    org: "Purdue Engineering Projects in Community Service",
    role: "Design Lead",
    start: "Jan 2026",
    end: "Present",
    summary: "Gamified early-literacy app. Flutter, Firebase. Team of 8.",
    bullets: [
      "Lead a team of 8 students to develop a gamified early literacy application for the Boys & Girls Club of Northern Indiana Corridor, aligning structured learning modules and UI workflows with the UFLI phonics curriculum to support classroom and at-home literacy development.",
      "Engineer core application features using the Flutter + Firebase stack, including sound identification exercises, CVC word construction, guided tracing interfaces, diagnostic placement logic, and level-based reward progression; implemented scalable backend data models to track student progress and support adaptive learning pathways.",
    ],
  },
  {
    org: "Hack the Future",
    role: "Software Developer",
    start: "Oct 2025",
    end: "Present",
    summary: "Internal operations platform for a UK nonprofit. MERN stack.",
    bullets: [
      "Built a centralized internal operations platform for Sleep Pod, a UK-based nonprofit distributing insulated sleeping pods across the UK and Europe, using the MERN stack (MongoDB, Express.js, React, Node.js) to replace fragmented WhatsApp, email, and spreadsheet workflows.",
      "Designed and implemented an analytics module using Apache ECharts with dual-party data verification, automated system-generated events for prison partners, and interactive visualizations for production amounts, material breakdowns, and geographic distribution.",
      "Built a real-time pending/history event pipeline using React, Node.js, Express.js, MongoDB, Stream Chat API, FullCalendar, and Apache ECharts, with role-based card views, dispute detection, admin override capabilities, and filtering by date, user, organization, and item type.",
    ],
  },
];
