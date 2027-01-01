import { cars, type CarId } from "@/content/cars";

/** One path per color: each run of equal pixels is a 1px tall bar, "M x y h length v1 h-length z". */
function paths(rows: string[]) {
  const d: Record<string, string> = {};
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const length = run[0].length;
      d[run[1]] = `${d[run[1]] ?? ""}M${run.index} ${y}h${length}v1h-${length}z`;
    }
  });
  return Object.entries(d);
}

/**
 * A crisp still picture of one car. Decorative; size it with className (the viewBox keeps the proportions).
 * globals.css switches to --dark on the dark theme.
 */
export default function PixelCar({ id, className = "" }: { id: CarId; className?: string }) {
  const car = cars.find((c) => c.id === id) ?? cars[0];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${car.rows[0].length} ${car.rows.length}`}
      shapeRendering="crispEdges"
      className={`pixel-car ${className}`}
    >
      {paths(car.rows).map(([key, d]) => (
        <path
          key={key}
          fill={car.palette[key]}
          style={{ "--dark": car.dark[key] ?? car.palette[key] } as React.CSSProperties}
          d={d}
        />
      ))}
    </svg>
  );
}
