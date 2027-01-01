"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import PixelCar from "@/components/cars/PixelCar";
import Container from "@/components/Container";
import { SegmentedControl } from "@/components/vendor/segmented-control";
import { cars, type CarId } from "@/content/cars";
import { Drive } from "@/lib/drive";
import { lampOf } from "@/lib/sprite";
import Layer from "./Layer";
import { driveLayers, pictures } from "./layers";
import "./scene.css";

const REDUCED = "(prefers-reduced-motion: reduce)";

function onReducedChange(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const never = () => () => {};
const options = cars.map(({ id, name }) => ({ value: id, label: name }));
const scenery = Object.fromEntries(driveLayers.map((name) => [name, pictures[name]]));

/**
 * The landscape behind the top of the home page, and the car that drives through it.
 *
 * The server sends the still layers, so the scene is there before any script and
 * without one. When motion is welcome, a canvas takes over with the same picture
 * and starts to roll (src/lib/drive.ts).
 */
export default function DriveScene() {
  const [car, setCar] = useState<CarId>(cars[0].id);
  const [paused, setPaused] = useState(false);
  const [changed, setChanged] = useState(false);
  const still = useSyncExternalStore(onReducedChange, () => window.matchMedia(REDUCED).matches, () => true);
  // False in the HTML from the server and until React has attached the handlers.
  const ready = useSyncExternalStore(never, () => true, () => false);

  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drive = useRef<Drive | null>(null);
  const current = useRef({ car, paused });

  useEffect(() => {
    current.current = { car, paused };
    drive.current?.setCar(car);
    drive.current?.setPaused(paused);
  }, [car, paused]);

  useEffect(() => {
    const box = scene.current;
    const el = canvas.current;
    if (still || !box || !el) return;
    let live: Drive;
    try {
      live = new Drive({ canvas: el, scene: box, pictures: scenery, cars, car: current.current.car });
    } catch {
      box.dataset.failed = ""; // No canvas: the still scene stays, and scene.css drops the pause button.
      return;
    }
    live.setPaused(current.current.paused);
    drive.current = live;
    live.start().then(
      () => {
        if (drive.current !== live) return;
        // A car picked while the pictures were loading.
        live.setCar(current.current.car);
        box.dataset.live = "";
      },
      () => {
        live.destroy();
        if (drive.current === live) box.dataset.failed = "";
      },
    );
    return () => {
      live.destroy();
      drive.current = null;
      delete box.dataset.live;
    };
  }, [still]);

  function pick(id: CarId) {
    setCar(id);
    setChanged(true);
  }

  const index = cars.findIndex((c) => c.id === car);
  const { name, rows } = cars[index];
  const next = cars[(index + 1) % cars.length];
  const lamp = lampOf(cars[index]);

  return (
    <div
      ref={scene}
      className="scene drive"
      style={{ "--cols": rows[0].length, "--half": Math.floor(rows[0].length / 2), "--rows": rows.length, "--lamp-x": lamp.x, "--lamp-y": lamp.y } as React.CSSProperties}
    >
      <div className="scene-still" aria-hidden="true">
        <Layer name="sky" tiled />
        <Layer name="sky-tall" tiled />
        <Layer name="stars-left" tiled />
        <Layer name="stars-right" tiled />
        <Layer name="stars-low" tiled />
        <Layer name="glints" />
        <Layer name="moon" />
        <Layer name="cloudlets" tiled />
        <Layer name="cloud" />
        <Layer name="ridge" tiled />
        <Layer name="farms" tiled />
        <Layer name="field" />
        <Layer name="poles" tiled />
        <Layer name="road" tiled />
        <div className="scene-car">
          <PixelCar id={car} className="block size-full" />
        </div>
        <Layer name="beam" />
        <Layer name="verge" tiled />
      </div>
      <canvas ref={canvas} aria-hidden="true" className="scene-canvas" />

      <button
        type="button"
        className="scene-car scene-press needs-js"
        disabled={!ready}
        onClick={() => pick(next.id)}
        aria-label={`Next car: ${next.name}`}
      />

      <Container className="scene-controls needs-js">
        <SegmentedControl options={options} value={car} onChange={pick} disabled={!ready} aria-label="Car" />
        <p className="scene-hint">Press the car for the next one</p>
        <button
          type="button"
          className="scene-pause"
          disabled={!ready}
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play animation" : "Pause animation"}
          title={paused ? "Play animation" : "Pause animation"}
        >
          <svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges">
            <path d={paused ? "M2 0h2v1h2v1h2v1h2v1h1v4h-1v1h-2v1h-2v1h-2v1h-2z" : "M1 0h3v12h-3zM8 0h3v12h-3z"} />
          </svg>
        </button>
      </Container>
      <p role="status" className="sr-only">
        {changed ? `${name} selected` : ""}
      </p>
    </div>
  );
}
