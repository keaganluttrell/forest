/** Small geometry helpers for crowns, which are modeled as circles seen from above. */

export interface Circle {
  x: number;
  y: number;
  r: number;
}

export function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

/** Area of the intersection of two circles. */
export function circleOverlapArea(a: Circle, b: Circle): number {
  const d = distance(a.x, a.y, b.x, b.y);
  if (a.r <= 0 || b.r <= 0) return 0;
  if (d >= a.r + b.r) return 0;
  const small = Math.min(a.r, b.r);
  const big = Math.max(a.r, b.r);
  if (d <= big - small) return Math.PI * small * small;

  const r1 = a.r;
  const r2 = b.r;
  const alpha = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
  const beta = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
  return (
    r1 * r1 * alpha +
    r2 * r2 * beta -
    0.5 * Math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2))
  );
}

/** Fraction (0–1) of circle `a` that is covered by circle `b`. */
export function coveredFraction(a: Circle, b: Circle): number {
  const areaA = Math.PI * a.r * a.r;
  if (areaA === 0) return 0;
  return Math.min(1, circleOverlapArea(a, b) / areaA);
}
