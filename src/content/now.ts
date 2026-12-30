export type NowItem = {
  label: string;
  text: string;
  /** Internal route (an anchor is fine) or external URL for more detail. */
  href?: string;
  linkLabel?: string;
};

/** Update `updated` whenever the list changes; the page shows it. */
export const now = {
  updated: "December 2026",
  intro: "What I have been working on this semester, and what I am looking for next.",
  items: [
    {
      label: "Research",
      text: "I just finished my first semester on Purdue VIP's deepfake detection team. This fall, I benchmarked pretrained audio and video detectors on Purdue's Gilbreth GPU cluster, including five audio models scored on five public datasets.",
      href: "/experience#purdue-vip-computer-vision-generative-models",
      linkLabel: "Research experience",
    },
    {
      label: "Lit Labs",
      text: "As a design lead on our Purdue EPICS team, I am helping build Lit Labs, an early-literacy app for the Boys & Girls Club of the Northern Indiana Corridor. It is live on the web, and after the first visit it opens without a connection.",
      href: "/projects/lit-labs",
      linkLabel: "The Lit Labs project",
    },
    {
      label: "Hack the Future",
      text: "With a student team, I have been helping build an internal operations platform for Sleep Pod, a UK nonprofit. It is meant to track production and distribution in one place instead of across WhatsApp, email, and spreadsheets. My part has been the analytics charts and materials tracking.",
      href: "/experience#hack-the-future",
      linkLabel: "Hack the Future experience",
    },
    {
      label: "Side project",
      text: "I just finished a Stochastic Portfolio Theory risk engine, built from written derivations. It simulates markets with four models and reports value at risk and expected shortfall, with an error range on each value-at-risk estimate. A Streamlit app compares portfolio risk on simulated and real market data.",
      href: "/projects/spt-risk-engine",
      linkLabel: "The risk engine project",
    },
    {
      // Same sentence as `about.lookingFor`. Repeated because Node, which runs
      // the content tests, can't follow an import between content files.
      label: "Next",
      text: "I am looking for internships in software, machine learning, and quant.",
      href: "/about",
      linkLabel: "About me and how to reach me",
    },
  ] satisfies NowItem[],
} as const;
