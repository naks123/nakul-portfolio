"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Container from "@/components/Container";
import { SegmentedControl } from "@/components/vendor/segmented-control";
import { cars, type CarId } from "@/content/cars";
import { CarEngine } from "@/lib/car-engine";
import PixelCar from "./PixelCar";
import "./cars.css";

const REDUCED = "(prefers-reduced-motion: reduce)";

function onReducedChange(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const never = () => () => {};

/** Sprite pixels. The stage is as tall as the tallest car, so the page never moves when the car changes. */
const tallest = Math.max(...cars.map((c) => c.rows.length));

const options = cars.map(({ id, name }) => ({ value: id, label: name }));

/** The full-width hero stage: a pixel car on a road, with a car picker, a caption, and a pause button under it. */
export default function CarStage() {
  const [car, setCar] = useState<CarId>(cars[0].id);
  const [paused, setPaused] = useState(false);
  const [changed, setChanged] = useState(false);
  // Until the browser answers, show the still car. It is also what the server sends.
  const still = useSyncExternalStore(
    onReducedChange,
    () => window.matchMedia(REDUCED).matches,
    () => true,
  );

  // False in the HTML from the server and until React has attached the handlers.
  const ready = useSyncExternalStore(never, () => true, () => false);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<CarEngine | null>(null);
  const current = useRef({ car, paused });

  useEffect(() => {
    current.current = { car, paused };
    engine.current?.setCar(car);
    engine.current?.setPaused(paused);
  }, [car, paused]);

  useEffect(() => {
    const box = stage.current;
    const el = canvas.current;
    if (still || !box || !el) return;
    let running: CarEngine | undefined;
    try {
      running = new CarEngine(el, {
        cars,
        car: current.current.car,
        onCarChange: (id) => {
          setCar(id);
          setChanged(true);
        },
      });
      running.setPaused(current.current.paused);
      // Normally the road is still empty here, and the opening fills it. If the code took so long
      // that cars.css already brought the still car back, the first canvas frame is the same picture,
      // so the swap can't be seen and the car just drives on.
      const body = box.querySelector(".car-still-body");
      if (body && getComputedStyle(body).visibility === "hidden") running.intro();
    } catch {
      running?.destroy();
      box.dataset.failed = ""; // No canvas: cars.css brings the still car back and drops the pause button.
      return;
    }
    const live = running;
    engine.current = live;
    box.dataset.live = "";

    const theme = new MutationObserver(() => live.refreshTheme());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      theme.disconnect();
      live.destroy();
      engine.current = null;
      delete box.dataset.live;
    };
  }, [still]);

  function pick(id: CarId) {
    setCar(id);
    setChanged(true);
  }

  const index = cars.findIndex((c) => c.id === car);
  const { name } = cars[index];

  return (
    <div>
      <div ref={stage} className="car-stage" style={{ "--tallest": tallest } as React.CSSProperties}>
        <div className="car-still" aria-hidden="true">
          {/* Pressing the still car works too; the picker below is the accessible control. */}
          <div
            className="car-still-body"
            style={{ "--cols": cars[index].rows[0].length } as React.CSSProperties}
            onClick={() => pick(cars[(index + 1) % cars.length].id)}
          >
            <PixelCar id={car} className="block w-full" />
          </div>
        </div>
        <canvas ref={canvas} aria-hidden="true" className="car-canvas" />
      </div>

      <Container className={`needs-js car-controls ${ready ? "" : "car-controls-waiting"}`}>
        <SegmentedControl options={options} value={car} onChange={pick} disabled={!ready} aria-label="Car" />
        <div className="car-caption">
          <p>Press the car to change it.</p>
          <button
            type="button"
            className="car-pause"
            disabled={!ready}
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Play animation" : "Pause animation"}
            title={paused ? "Play animation" : "Pause animation"}
          >
            <svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor">
              <path d={paused ? "M2 0l9 6l-9 6z" : "M1 0h3v12h-3zM8 0h3v12h-3z"} />
            </svg>
          </button>
        </div>
        <p role="status" className="sr-only">
          {changed ? `${name} selected` : ""}
        </p>
      </Container>
    </div>
  );
}
