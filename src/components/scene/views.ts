import type { CarId } from "@/content/cars";

export type View = {
  car: CarId;
  /** Where the car stands on a wide screen, in percent from the left. */
  at: number;
  /** Which part of the farms is in the middle, in pixels of farms() in scripts/make-scene.mjs. */
  farms: number;
  field: "field" | "beans";
  /** How far the power poles are moved, in scene pixels. */
  poles: number;
  /** Right of the middle, in scene pixels. Left out: no big cloud. */
  cloud?: number;
  /** The road is closed in front of the car. */
  closed?: boolean;
};

/** Each page is a stop along the same road, with its own car. */
export const VIEWS = {
  experience: { car: "pickup", at: 70, farms: 500, field: "field", poles: 40, cloud: 70 },
  projects: { car: "rally", at: 62, farms: 250, field: "beans", poles: 110 },
  now: { car: "van", at: 66, farms: 560, field: "field", poles: 70, cloud: 96 },
  about: { car: "coupe", at: 72, farms: 130, field: "beans", poles: 20, cloud: 84 },
  "lit-labs": { car: "coupe", at: 66, farms: 20, field: "field", poles: 130, cloud: 90 },
  "spt-risk-engine": { car: "rally", at: 74, farms: 222, field: "field", poles: 60 },
  "gem-hunters": { car: "formula", at: 64, farms: 590, field: "beans", poles: 90, cloud: 78 },
  missing: { car: "van", at: 56, farms: 300, field: "beans", poles: 50, closed: true },
} satisfies Record<string, View>;

export type ViewName = keyof typeof VIEWS;

/** A project has the view named after its slug. One without its own gets that of the projects page. */
export const projectView = (slug: string): ViewName => (slug in VIEWS ? (slug as ViewName) : "projects");
