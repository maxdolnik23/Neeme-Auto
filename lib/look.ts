/** A spot a visitor marked on photo `p` (0-based); x,y = 0..1 of the photo. */
export type Mark = { p: number; x: number; y: number };
export const MAX_MARKS = 9;

/**
 * Marks travel in the link itself ("#m=3.52.48_8.20.30": photo 3 at 52%, 48%), so Neeme sees them without anything being stored.
 * ponytail: tied to photo order, so reordering a car's photos moves old marks.
 */
export const encodeMarks = (marks: Mark[]) =>
  marks.length ? `#m=${marks.map((m) => [m.p + 1, Math.round(m.x * 100), Math.round(m.y * 100)].join('.')).join('_')}` : '';

export function decodeMarks(hash: string | null, photos: number): Mark[] {
  const list = /^#m=([\d._]{5,200})$/.exec(hash ?? '')?.[1].split('_') ?? [];
  return list
    .map((s) => s.split('.').map(Number))
    .filter((n) => n.length === 3 && n[0] >= 1 && n[0] <= photos && n[1] <= 100 && n[2] <= 100)
    .slice(0, MAX_MARKS)
    .map(([p, x, y]) => ({ p: p - 1, x: x / 100, y: y / 100 }));
}
