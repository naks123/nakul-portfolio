export type NowItem = {
  label: string;
  text: string;
  /** Internal route or external URL for more detail. */
  href?: string;
  linkLabel?: string;
};

/** Update `updated` whenever the list changes; the page shows it. */
export const now = {
  updated: "December 2026",
  intro:
    "This page is a snapshot of what I am working on right now, in the spirit of nownownow.com.",
  items: [
    {
      label: "Research",
      text: "I am wrapping up my first semester on Purdue VIP's deepfake detection team. This fall, I benchmarked pretrained audio and video detectors on Purdue's Gilbreth GPU cluster, including five audio anti-spoofing models scored across five public datasets.",
      href: "/experience",
      linkLabel: "Research experience",
    },
    {
      label: "Lit Labs",
      text: "As design lead on our Purdue EPICS team, I am helping build Lit Labs, an early-literacy app for the Boys & Girls Club of the Northern Indiana Corridor. It is live on the web and keeps working offline after the first visit.",
      href: "/projects/lit-labs",
      linkLabel: "The Lit Labs project",
    },
    {
      label: "Hack the Future",
      text: "I am building an internal operations platform for Sleep Pod, a UK nonprofit, so their team can track production and distribution in one place instead of across WhatsApp, email, and spreadsheets.",
      href: "/experience",
      linkLabel: "Hack the Future experience",
    },
    {
      label: "Side project",
      text: "I just finished a Stochastic Portfolio Theory risk engine, built test-first from written derivations. It simulates markets with four backends and reports VaR and expected shortfall, with a confidence interval on each VaR estimate. A Streamlit app compares portfolio risk on simulated and real market data.",
      href: "/projects/spt-risk-engine",
      linkLabel: "The risk engine project",
    },
  ] satisfies NowItem[],
} as const;
