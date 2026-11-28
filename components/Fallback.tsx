/**
 * A flat isometric drawing of the room, projected from the same layout the
 * 3D scene uses. It is the first thing painted, and what stays if WebGL can't run.
 */
type Box = [number, number, number, number, number, number, string];

const S = 0.7071;
const px = (x: number, y: number, z: number) => [(x - z) * S, -(y * 0.866 - (x + z) * S * 0.5)] as const;

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${c.join(",")})`;
}

const BOXES: Box[] = [
  // plinth, walls
  [-3.25, -0.45, -3.25, 3, 0, 3, "#d8b792"],
  [-3.25, 0, -3.25, -3, 4.2, 3, "#f4e3c8"],
  [-3, 0, -3.25, 3, 4.2, -3, "#f0dcc0"],
  // rug
  [-1.1, 0, 0.2, 1.8, 0.03, 2.2, "#34408a"],
  // shelf, counter, desk
  [-2.98, 0, -2.9, -2.42, 1.3, -0.5, "#c98a58"],
  [-2.15, 0, -2.95, -0.65, 0.98, -2.28, "#fbf3e4"],
  [0.15, 0.95, -2.93, 2.85, 1.05, -1.87, "#c98a58"],
  [2.03, 0.33, -2.88, 2.81, 0.95, -1.92, "#e2b07c"],
  [0.85, 1.4, -2.62, 2.1, 2.24, -2.54, "#2e2b3a"],
  // bed
  [-2.94, 0.3, 0.07, -1.54, 0.5, 2.85, "#2f6f73"],
  [-2.88, 0.5, 0.16, -1.6, 0.74, 2.76, "#fffaf2"],
  [-2.91, 0.5, 1.25, -1.57, 0.77, 2.75, "#f2a33a"],
  [-2.94, 0.2, 0.05, -1.54, 1.25, 0.15, "#2f6f73"],
  // chair, rack, suitcase
  [0.56, 0.58, -1.38, 1.28, 0.69, -0.66, "#e8604a"],
  [1.82, 0, 0.42, 2.78, 1.72, 1.38, "#fbf3e4"],
  [-1.39, 0.07, 2.47, -0.85, 0.83, 2.77, "#2f8f8a"],
];

export default function Fallback() {
  const polys: { d: number; el: React.ReactNode }[] = [];
  BOXES.forEach(([x0, y0, z0, x1, y1, z1, c], i) => {
    const P = (x: number, y: number, z: number) => px(x, y, z).map((v) => v.toFixed(2)).join(",");
    const depth = (x0 + x1) / 2 + (z0 + z1) / 2 + (y0 + y1) * 0.25 + (i < 3 ? -20 : 0);
    polys.push({
      d: depth,
      el: (
        <g key={i}>
          <polygon points={[P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)].join(" ")} fill={shade(c, 1)} />
          <polygon points={[P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)].join(" ")} fill={shade(c, 0.86)} />
          <polygon points={[P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)].join(" ")} fill={shade(c, 0.72)} />
        </g>
      ),
    });
  });
  polys.sort((a, b) => a.d - b.d);
  const P = (x: number, y: number, z: number) => px(x, y, z).map((v) => v.toFixed(2)).join(",");
  return (
    <svg className="fallback-art" viewBox="-5.4 -6.2 10.8 10.4" role="img" aria-label="An isometric drawing of my hostel room: a bed, a desk with a monitor, a bookshelf and a small server rack.">
      <ellipse cx="0" cy="2.9" rx="5" ry="1.5" fill="rgba(60,20,70,.14)" />
      {polys.slice(0, 3).map((p) => p.el)}
      {/* window, tokyo photo, poster on the walls */}
      <polygon points={[P(-2.3, 1.55, -3), P(-0.5, 1.55, -3), P(-0.5, 3.25, -3), P(-2.3, 3.25, -3)].join(" ")} fill="#f6a37c" stroke="#fffaf2" strokeWidth=".09" />
      <polygon points={[P(-3, 2.0, 0.6), P(-3, 2.0, 2.4), P(-3, 3.25, 2.4), P(-3, 3.25, 0.6)].join(" ")} fill="#3b2267" stroke="#8d5a3a" strokeWidth=".08" />
      <polygon points={[P(1.44, 2.27, -3), P(2.46, 2.27, -3), P(2.46, 3.7, -3), P(1.44, 3.7, -3)].join(" ")} fill="#3a2f6b" />
      <polygon points={[P(-3, 1.9, -2.5), P(-3, 1.9, -0.75), P(-3, 3.1, -0.75), P(-3, 3.1, -2.5)].join(" ")} fill="#d3a26f" />
      {polys.slice(3).map((p) => p.el)}
    </svg>
  );
}
