/*
 * The crop rows of the landscape. Seen from the road they fan out from one point
 * on the horizon, and swing past it as you drive. This gives the tone of one
 * pixel: scripts/make-scene.mjs draws the still picture with it, and the moving
 * scene draws every frame with it, so both are the same field.
 */

/** Height of the field in scene pixels, from the horizon down to the road. */
export const FIELD_HEIGHT = 21;
/** Distance between two rows of crop where the field meets the road. */
const SPACING = 34;
/** Rows before the jagged edges repeat. */
const ROWS = 64;
/** The field looks the same again after moving this far. */
export const FIELD_LOOP = SPACING * ROWS;
/** How far above the field its rows would meet. Keeps the farthest ones wide enough to see. */
const RISE = 4;

/** Leaves make the edge of a row uneven. Fixed to the row, so they move with it. */
const jag = (() => {
  const out = new Float32Array(ROWS * FIELD_HEIGHT);
  let s = 7;
  for (let i = 0; i < out.length; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    out[i] = ((s >>> 16) / 65536 - 0.5) * 0.1;
  }
  return out;
})();

/**
 * 0 is bare soil, 1 shade, 2 crop, 3 crop in full light, and 4 to 6 the same crop far away.
 * x counts from the point that the rows fan out from, y from the horizon down; moved is how far the car has come.
 */
export function fieldTone(x: number, y: number, moved: number): number {
  if (y < 2) return 5;
  const scale = (y + RISE) / (FIELD_HEIGHT - 1 + RISE);
  const at = ((x / scale + moved) / SPACING) % ROWS;
  const turn = at < 0 ? at + ROWS : at;
  const row = Math.floor(turn);
  const u = turn - row + jag[row * FIELD_HEIGHT + y];
  if (y < 6) return u < 0.3 ? 6 : u < 0.72 ? 5 : 4;
  return u < 0.2 ? 3 : u < 0.56 ? 2 : u < 0.72 ? 1 : u < 0.98 ? 0 : 3;
}
