type Blob = {
  className: string;
  color: string;
  /** How far the soft edge reaches past the blob's box. */
  inset: string;
  /** Opacity (%) at 13 even steps from center to edge. */
  falloff: number[];
  dx: string;
  dy: string;
  duration: string;
};

/* Three soft orbs in the accent colors. The softness is baked into each
   gradient (the falloff of a 48px blur at full size), because a live blur
   filter on a moving layer is recomputed every frame. Drift is the .blob
   animation in globals.css, off under reduced motion. Sits beside the
   headline, never behind it, so text contrast is unaffected. */
const BLOBS: Blob[] = [
  {
    className: "left-[6%] top-[8%] size-[64%] opacity-90",
    color: "var(--color-accent-blue)",
    inset: "-35.2%",
    falloff: [62.9, 60.8, 54.8, 46, 35.8, 25.4, 16.3, 9.3, 4.6, 1.9, 0.7, 0.2, 0],
    dx: "10%",
    dy: "8%",
    duration: "23s",
  },
  {
    className: "right-[2%] top-[26%] size-[56%] opacity-80",
    color: "var(--color-accent-red)",
    inset: "-40.2%",
    falloff: [57.7, 55.7, 50, 41.6, 31.9, 22.4, 14.2, 8, 4, 1.7, 0.6, 0.2, 0],
    dx: "-9%",
    dy: "10%",
    duration: "29s",
  },
  {
    // Kept near-opaque: yellow at low opacity on black reads as olive.
    className: "left-[24%] bottom-[6%] size-[42%] opacity-90",
    color: "var(--color-accent-yellow)",
    inset: "-53.6%",
    falloff: [42.2, 40.5, 35.8, 29, 21.6, 14.6, 9, 5, 2.5, 1.1, 0.4, 0.2, 0],
    dx: "8%",
    dy: "-10%",
    duration: "19s",
  },
];

function softGradient({ color, falloff }: Blob) {
  const stops = falloff.map(
    (alpha, i) =>
      `color-mix(in srgb, ${color} ${alpha}%, transparent) ${((i / (falloff.length - 1)) * 100).toFixed(1)}%`,
  );
  return `radial-gradient(closest-side, ${stops.join(", ")})`;
}

export default function HeroBlobs() {
  return (
    <div
      aria-hidden="true"
      className="hero-art pointer-events-none relative mx-auto aspect-square w-full max-w-[11rem] sm:max-w-[24rem] lg:max-w-[32rem]"
    >
      {BLOBS.map((blob, i) => (
        <span
          key={i}
          className={`blob ${blob.className}`}
          style={
            {
              "--dx": blob.dx,
              "--dy": blob.dy,
              "--blob-duration": blob.duration,
            } as React.CSSProperties
          }
        >
          <span
            className="absolute rounded-full"
            style={{ inset: blob.inset, background: softGradient(blob) }}
          />
        </span>
      ))}
    </div>
  );
}
