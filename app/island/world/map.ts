export type Isle = { x: number; y: number; z: number; r: number; seed: number };

export const WATER_Y = -18;

export const ISLES = {
  tokyo: { x: -36, y: 0, z: 4, r: 10.5, seed: 11 },
  dunes: { x: -15, y: 1, z: -12, r: 10, seed: 23 },
  campus: { x: 9, y: 0, z: 0, r: 15, seed: 5 },
  light: { x: 33, y: 4, z: -17, r: 9, seed: 37 },
  post: { x: 37, y: -1, z: 11, r: 10, seed: 41 },
  works: { x: 13, y: -2, z: 27, r: 11, seed: 53 },
  grove: { x: -20, y: 1.5, z: 24, r: 10, seed: 67 },
  hush: { x: -4, y: -0.5, z: 19, r: 3.6, seed: 71 },
  dock: { x: -12, y: 1, z: 6, r: 2.4, seed: 83 },
} satisfies Record<string, Isle>;

/** Irregular island outline: radius at angle th. */
export function edgeR(i: Isle, th: number): number {
  const s = i.seed;
  return (
    i.r *
    (1 + 0.09 * Math.sin(2 * th + s) + 0.06 * Math.sin(3 * th + s * 1.7) + 0.035 * Math.sin(5 * th + s * 0.6))
  );
}

export function inside(i: Isle, x: number, z: number, margin = 1): boolean {
  const dx = x - i.x;
  const dz = z - i.z;
  return Math.hypot(dx, dz) < edgeR(i, Math.atan2(dz, dx)) * margin;
}

/** Closed rail loop through every island except the listening hut. */
export const TRACK: [number, number, number][] = [
  [-34, 0, 12],
  [-30, 0, 9],
  [-28.5, 0, 1],
  [-22, 1, -9],
  [-15, 1, -5.5],
  [-8.5, 1, -8],
  [-1.5, 0, -5.5],
  [4, 0, -10.5],
  [13.5, 0, -10.8],
  [27.5, 4, -14.5],
  [30.5, 4, -11.5],
  [36, 4, -11.5],
  [40.5, -1, 4.2],
  [44.5, -1, 11],
  [40.5, -1, 17.8],
  [21, -2, 24.5],
  [20, -2, 31],
  [11.5, -2, 35],
  [5, -2, 30.5],
  [-13.3, 1.5, 26.5],
  [-17.2, 1.5, 30.5],
  [-24.6, 1.5, 29.4],
  [-26.8, 1.5, 22.2],
];

/** Calendar orchard on the grove island: rows are years, columns are months. */
export function groveSpot(year: number, month: number): [number, number, number] {
  const g = ISLES.grove;
  return [g.x - 4.7 + (month - 1) * 0.855, g.y, g.z - 5.9 + (year - 2020) * 1.17];
}
