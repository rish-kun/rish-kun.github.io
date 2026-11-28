/**
 * Studio lighting for CSS 3D books. One key light, above and a little
 * to the right, in front of the shelf. Each face gets a black overlay whose opacity is the
 * inverse of its Lambert term, so books shade correctly as they turn.
 */
export type Pose = { x: number; y: number; z: number; ry: number; rx: number };

const L = (() => {
  const v = [0.22, -0.62, 0.76];
  const n = Math.hypot(v[0], v[1], v[2]);
  return v.map((c) => c / n) as [number, number, number];
})();

const D2R = Math.PI / 180;

function rotate([x, y, z]: number[], ry: number, rx: number) {
  // rotateX first (rightmost in the transform list), then rotateY.
  const cx = Math.cos(rx * D2R);
  const sx = Math.sin(rx * D2R);
  const y1 = cx * y - sx * z;
  const z1 = sx * y + cx * z;
  const cy = Math.cos(ry * D2R);
  const sy = Math.sin(ry * D2R);
  return [cy * x + sy * z1, y1, -sy * x + cy * z1];
}

const NORMALS: Record<string, number[]> = {
  front: [0, 0, 1],
  back: [0, 0, -1],
  spine: [-1, 0, 0],
  fore: [1, 0, 0],
  top: [0, -1, 0],
  bottom: [0, 1, 0],
};

export function shading(ry: number, rx: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, n] of Object.entries(NORMALS)) {
    const w = rotate(n, ry, rx);
    const lambert = Math.max(0, w[0] * L[0] + w[1] * L[1] + w[2] * L[2]);
    const lit = 0.34 + 0.66 * lambert;
    out[`--sh-${k}`] = (Math.round((1 - lit) * 0.86 * 1000) / 1000).toString();
  }
  const f = rotate(NORMALS.front, ry, rx);
  out["--glint"] = (Math.round((52 - f[0] * 70 + f[1] * 30) * 10) / 10).toString();
  return out;
}

export const poseTransform = (p: Pose) =>
  `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, ${p.z.toFixed(1)}px) rotateY(${p.ry.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg)`;
