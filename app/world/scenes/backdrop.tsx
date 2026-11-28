import { C, Wsh, blob, rng, smooth, wash, wave, type Part } from "../Paint";
import { shake, type P } from "../kit";

export const W = 7000;
export const H = 3600;
export const HORIZON = 1230;

/** The sheet itself, then the big first washes: one sky from afternoon to dusk, three kinds of ground, a sea. */
export function Backdrop() {
  const r = rng(5);
  const clouds: [number, number, number, number][] = [
    [640, 420, 300, 34],
    [1500, 640, 380, 30],
    [2250, 330, 260, 26],
    [3300, 520, 420, 32],
    [4050, 300, 300, 24],
    [5300, 930, 420, 26],
    [6200, 1010, 380, 22],
    [5900, 830, 260, 16],
  ];
  const stars: P[] = Array.from({ length: 70 }, () => [4300 + r() * 2500, 170 + r() * 520] as P);
  return (
    <g>
      <path d={smooth(shake([[0, 0], [W, 0], [W, H], [0, H]], 3, 3, 46, true), true)} fill={C.paper} />
      <defs>
        <linearGradient id="skyH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8cc6c8" stopOpacity="0.82" />
          <stop offset="0.3" stopColor="#b5d9d2" stopOpacity="0.62" />
          <stop offset="0.5" stopColor="#b3b0d2" stopOpacity="0.66" />
          <stop offset="0.68" stopColor="#7e6c9f" stopOpacity="0.82" />
          <stop offset="0.86" stopColor="#444a7c" stopOpacity="0.93" />
          <stop offset="1" stopColor="#313763" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="skyV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.3" stopColor="#f8cfa2" stopOpacity="0" />
          <stop offset="0.72" stopColor="#f5b596" stopOpacity="0.42" />
          <stop offset="1" stopColor="#fbd6a6" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id="afterglow">
          <stop offset="0" stopColor="#fbd28f" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#f29a7f" stopOpacity="0.6" />
          <stop offset="1" stopColor="#e58f8a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cityG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9a2b6" stopOpacity="0.62" />
          <stop offset="0.5" stopColor="#cdbcc0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#d8c6b8" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="hillG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c79c" stopOpacity="0.7" />
          <stop offset="1" stopColor="#8fa26c" stopOpacity="0.72" />
        </linearGradient>
      </defs>

      <g className="wsh big">
        {/* sky: afternoon in Rajasthan on the left, dusk over Tokyo on the right */}
        <path d={wash([[130, 140], [6870, 130], [6870, HORIZON + 10], [130, HORIZON + 10]], 11, 14, 260)} fill="url(#skyH)" />
        <path d={wash([[130, 300], [6870, 300], [6870, HORIZON + 10], [130, HORIZON + 10]], 12, 10, 300)} fill="url(#skyV)" />
        <ellipse cx={4700} cy={1150} rx={900} ry={520} fill="url(#afterglow)" />
      </g>
      <g className="wsh big">
        {/* desert */}
        <Wsh d={wash([[130, HORIZON], [2720, HORIZON], [2900, 1700], [2640, 2600], [2800, 3470], [130, 3470]], 21, 16, 240)} c="url(#sandG)" o={1} e={0.25} ew={6} />
        {/* highlands */}
        <Wsh d={wash([[2730, HORIZON], [4760, HORIZON], [4610, 2000], [4760, 2700], [4520, 3470], [2810, 3470], [2650, 2600], [2910, 1700]], 22, 16, 240)} c="url(#hillG)" o={1} e={0.25} ew={6} />
        {/* the city's ground */}
        <Wsh d={wash([[4770, HORIZON], [6870, HORIZON], [6870, 2800], [4910, 2800], [4770, 2700], [4620, 2000]], 23, 12, 240)} c="url(#cityG)" o={1} e={0.2} ew={5} />
        {/* Tokyo Bay */}
        <Wsh d={wash([[4915, 2806], [6870, 2806], [6870, 3470], [4530, 3470], [4720, 3050]], 24, 10, 240)} c="url(#seaG)" o={1} e={0.3} ew={6} />
      </g>

      <g className="wsh">
        {/* dunes: long dry-brush bands */}
        {[
          [200, 2250, 1500, 150, 31],
          [900, 2620, 1700, 170, 32],
          [160, 2950, 1300, 190, 33],
          [1500, 3120, 1200, 160, 34],
          [300, 1500, 900, 90, 35],
          [1700, 1420, 900, 70, 36],
        ].map(([x, y, w, h, s]) => (
          <path
            key={s}
            d={smooth(
              [
                [x, y + h],
                [x + w * 0.2, y + h * 0.45],
                [x + w * 0.45, y],
                [x + w * 0.62, y + h * 0.3],
                [x + w * 0.8, y + h * 0.75],
                [x + w, y + h],
                [x + w * 0.5, y + h * 1.25],
              ],
              true,
            )}
            fill={C.ochre}
            fillOpacity={0.3}
          />
        ))}
        {/* rolling ground in the highlands */}
        {[
          [3050, 1560, 520, 120, 41],
          [3900, 1480, 460, 100, 42],
          [3000, 2950, 700, 150, 43],
          [3900, 3080, 520, 130, 44],
          [4250, 2250, 300, 120, 45],
        ].map(([x, y, w, h, s]) => (
          <path key={s} d={blob(x + w / 2, y + h / 2, w / 2, h / 2, s, 9, 0.2)} fill={C.green} fillOpacity={0.24} />
        ))}
        {/* light on the water */}
        {Array.from({ length: 34 }, (_, k) => {
          const y = 2850 + k * 18 + r() * 8;
          const x = 5200 + r() * 1300;
          return <path key={k} d={wave(x, y, 90 + r() * 260, 60 + k, 2, 40)} stroke={k % 3 ? "#f7c59b" : "#fbe3b4"} strokeOpacity={0.5 - k * 0.008} strokeWidth={3 + r() * 3} fill="none" strokeLinecap="round" />;
        })}
      </g>

      <g className="gou">
        {/* clouds lifted back out of the wash */}
        {clouds.map(([x, y, w, h], k) => (
          <path key={k} d={blob(x, y, w, h, 70 + k, 12, 0.3)} fill={k > 4 ? "#f9c7a4" : C.paper} fillOpacity={k > 4 ? 0.5 : 0.62} />
        ))}
        <g className="l1">
          {stars.map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={1.6 + (k % 4) * 0.7} fill={C.white} fillOpacity={0.5 + (k % 3) * 0.2} />
          ))}
        </g>
        {/* a thin moon */}
        <path d="M6590 300a62 62 0 1 0 40 108a50 50 0 1 1 -40 -108Z" fill={C.white} fillOpacity={0.92} />
      </g>
    </g>
  );
}

/** Far hills along the western horizon, and the afternoon sun. */
export function westHorizon(): Part {
  return {
    w: (
      <>
        <circle cx={1000} cy={640} r={420} fill="url(#sun)" />
        <Wsh d={smooth([[190, 1236], [300, 1170], [520, 1100], [700, 1160], [900, 1120], [1180, 1050], [1400, 1140], [1700, 1100], [1950, 1170], [2300, 1130], [2700, 1236]], true, 0.6)} c="#b79bb0" o={0.42} e={0.2} />
        <Wsh d={smooth([[200, 1238], [420, 1196], [800, 1205], [1300, 1170], [1900, 1200], [2500, 1190], [2760, 1238]], true, 0.6)} c="#c99a78" o={0.4} e={0.2} />
      </>
    ),
  };
}
