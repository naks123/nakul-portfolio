import type { CSSProperties } from "react";
import type { StaticImageData } from "next/image";
import barrierDay from "@/assets/scene/barrier-day.png";
import barrierNight from "@/assets/scene/barrier-night.png";
import beamNight from "@/assets/scene/beam-night.png";
import beansDay from "@/assets/scene/beans-day.png";
import beansNight from "@/assets/scene/beans-night.png";
import cloudDay from "@/assets/scene/cloud-day.png";
import cloudNight from "@/assets/scene/cloud-night.png";
import cloudletsDay from "@/assets/scene/cloudlets-day.png";
import cloudletsNight from "@/assets/scene/cloudlets-night.png";
import farmsDay from "@/assets/scene/farms-day.png";
import farmsNight from "@/assets/scene/farms-night.png";
import fieldDay from "@/assets/scene/field-day.png";
import fieldNight from "@/assets/scene/field-night.png";
import glintsNight from "@/assets/scene/glints-night.png";
import moonNight from "@/assets/scene/moon-night.png";
import outDay from "@/assets/scene/out-day.png";
import outNight from "@/assets/scene/out-night.png";
import polesDay from "@/assets/scene/poles-day.png";
import polesNight from "@/assets/scene/poles-night.png";
import ridgeDay from "@/assets/scene/ridge-day.png";
import ridgeNight from "@/assets/scene/ridge-night.png";
import roadDay from "@/assets/scene/road-day.png";
import roadNight from "@/assets/scene/road-night.png";
import skyDay from "@/assets/scene/sky-day.png";
import skyNight from "@/assets/scene/sky-night.png";
import skyTallDay from "@/assets/scene/sky-tall-day.png";
import skyTallNight from "@/assets/scene/sky-tall-night.png";
import starsLowNight from "@/assets/scene/stars-low-night.png";
import starsNight from "@/assets/scene/stars-night.png";
import vanTopDay from "@/assets/scene/van-top-day.png";
import vanTopNight from "@/assets/scene/van-top-night.png";
import vergeDay from "@/assets/scene/verge-day.png";
import vergeNight from "@/assets/scene/verge-night.png";

/** The drawings by scripts/make-scene.mjs. Those without `day` belong to the night only. */
export const pictures: Record<string, { day?: StaticImageData; night: StaticImageData }> = {
  sky: { day: skyDay, night: skyNight },
  "sky-tall": { day: skyTallDay, night: skyTallNight },
  "stars-left": { night: starsNight },
  "stars-right": { night: starsNight },
  "stars-low": { night: starsLowNight },
  moon: { night: moonNight },
  glints: { night: glintsNight },
  cloudlets: { day: cloudletsDay, night: cloudletsNight },
  cloud: { day: cloudDay, night: cloudNight },
  ridge: { day: ridgeDay, night: ridgeNight },
  farms: { day: farmsDay, night: farmsNight },
  field: { day: fieldDay, night: fieldNight },
  poles: { day: polesDay, night: polesNight },
  road: { day: roadDay, night: roadNight },
  beam: { night: beamNight },
  verge: { day: vergeDay, night: vergeNight },
  out: { day: outDay, night: outNight },
  beans: { day: beansDay, night: beansNight },
  barrier: { day: barrierDay, night: barrierNight },
  "van-top": { day: vanTopDay, night: vanTopNight },
};
/** The layers that the drive on the home page is made of. */
export const driveLayers = ["sky", "sky-tall", "stars-left", "stars-right", "stars-low", "glints", "moon", "cloudlets", "cloud", "ridge", "farms", "field", "poles", "road", "beam", "verge"];

export type PictureName = keyof typeof pictures;

/** Hands a picture and its size in scene pixels to scene.css, which picks day or night and scales it. */
export function layerStyle(name: PictureName): CSSProperties {
  const { day, night } = pictures[name];
  return {
    "--day": day ? `url(${day.src})` : "none",
    "--night": `url(${night.src})`,
    "--w": night.width,
    "--h": night.height,
  } as CSSProperties;
}
