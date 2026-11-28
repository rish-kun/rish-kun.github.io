import snapshot from "@/data/timeline-snapshot.json";

const PITCH = 7;
const WIDTH = 4;
const PER_LAYER = 16;

/**
 * Static stand-in for the WebGL city: the monthly totals drawn as dotted
 * columns, straight into the HTML. It is what shows before the canvas loads,
 * without JavaScript, and when WebGL is unavailable.
 */
export default function CityPoster({ months = 30, id }: { months?: number; id: string }) {
  const rows = (snapshot.months as [string, number][]).slice(-months);
  const heights = rows.map(([, total]) => Math.ceil(total / PER_LAYER));
  const top = Math.max(...heights, 1);
  const width = rows.length * PITCH;
  return (
    <svg
      className="city-poster"
      viewBox={`0 0 ${width} ${top + 1}`}
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
          <rect x="0.2" y="0.2" width="0.6" height="0.6" fill="currentColor" />
        </pattern>
      </defs>
      {rows.map(([month], i) => (
        <rect
          key={month}
          x={i * PITCH + (PITCH - WIDTH) / 2}
          y={top + 1 - Math.max(heights[i], 1)}
          width={WIDTH}
          height={Math.max(heights[i], 1)}
          fill={`url(#${id})`}
        />
      ))}
    </svg>
  );
}
