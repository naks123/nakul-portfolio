import type { Car } from "@/content/cars";

/** Where the headlight beam starts: one pixel in front of the headlamp, in sprite pixels from the top left. */
export function lampOf(car: Car): { x: number; y: number } {
  const from = car.rows[0].length * 0.84;
  let x = 0;
  let sum = 0;
  let count = 0;
  car.rows.forEach((row, y) => {
    for (let i = Math.ceil(from); i < row.length; i++) {
      if (row[i] !== "w") continue;
      x = Math.max(x, i);
      sum += y;
      count++;
    }
  });
  // The formula car has no lamps, so its light starts at the nose.
  return count ? { x: x + 1, y: Math.round(sum / count) } : { x: car.rows[0].length, y: Math.round(car.rows.length * 0.6) };
}
