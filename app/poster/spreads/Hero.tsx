import { curl, curlBand, halftone } from "../art";
import { Dots, Hanko, Head, Plate, R, Spread, at } from "../kit";

const { w: W, h: H } = R.hero;
const SUN = { x: 1900, y: 610, r: 350 };

const sunDots = halftone({
  w: W,
  h: 1280,
  pitch: 17,
  angle: 15,
  tone: (x, y) => {
    const d = Math.hypot(x - SUN.x, y - SUN.y);
    return d < SUN.r - 6 || d > 660 ? 0 : Math.pow(1 - (d - SUN.r) / 310, 1.5);
  },
});

const back = [0, 1, 2, 3].map((i) => curl(-90, 1176 + i * 22, W + 200, 190, 84 - i * 17));
const MID = { x: -170, y: 1340, w: 372, h: 214 };
const mid = curlBand(MID.x, MID.y, W + 200, MID.w, MID.h, H + 40);
const midEdge = curl(MID.x, MID.y, W + 200, MID.w, MID.h);
const midStripes = [1, 2, 3, 4, 5].map((i) => curl(MID.x, MID.y + i * 27, W + 200, MID.w, MID.h - i * 36));
const FRONT = { x: -420, y: 1496, w: 580, h: 236 };
const front = curlBand(FRONT.x, FRONT.y, W + 300, FRONT.w, FRONT.h, H + 40);
const frontStripes = [1, 2, 3].map((i) => curl(FRONT.x, FRONT.y + i * 40, W + 300, FRONT.w, FRONT.h - i * 58));

// spray thrown off each front crest
const foam: { x: number; y: number; r: number }[] = [];
for (let n = 0; n < 5; n++) {
  const cx = FRONT.x + (n + 0.7) * FRONT.w;
  const cy = FRONT.y - FRONT.h;
  if (cx < 120 || cx > W - 190) continue;
  [
    [74, -34, 13],
    [108, -6, 9],
    [124, -52, 7],
    [58, -70, 8],
    [150, -22, 6],
    [96, -86, 5],
    [176, -60, 4],
  ].forEach(([dx, dy, r]) => foam.push({ x: cx + dx, y: cy + dy, r }));
}

let border = "";
for (let x = 60; x < W - 70; x += 30) border += `M${x} 152l15 -24l15 24z`;

export default function Hero() {
  return (
    <Spread id="hero" label="Rishit Verma">
      <Plate ink="y" w={W} h={H}>
        <text className="d" x="116" y="552" fontSize="376" letterSpacing="-8">
          RISHIT
        </text>
        <text className="d" x="116" y="906" fontSize="376" letterSpacing="-8">
          VERMA
        </text>
        <text className="d ko" x="96" y="532" fontSize="376" letterSpacing="-8">
          RISHIT
        </text>
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r} />
        <Dots parts={sunDots} />
        {foam.map((c, i) => (
          <circle key={i} cx={c.x + 22} cy={c.y - 16} r={c.r} />
        ))}
      </Plate>
      <Plate ink="p" w={W} h={H}>
        <clipPath id="hc-p">
          <rect width={W} height={H} />
        </clipPath>
        <path d={border} />
        <text className="d" x="96" y="532" fontSize="376" letterSpacing="-8">
          RISHIT
        </text>
        <g clipPath="url(#hc-p)">
          <path d={mid} />
          <path d={front} className="ko" />
        </g>
        <Hanko x={2150} y={1030} r={88} cols={["リシット", "ヴァルマ"]} />
      </Plate>
      <Plate ink="t" w={W} h={H}>
        <clipPath id="hc-t">
          <rect width={W} height={H} />
        </clipPath>
        <text className="d" x="96" y="886" fontSize="376" letterSpacing="-8">
          VERMA
        </text>
        <g clipPath="url(#hc-t)">
          {back.map((d, i) => (
            <path key={i} className="ln" d={d} strokeWidth="5" />
          ))}
          <path d={mid} className="ko" />
          {midStripes.map((d, i) => (
            <path key={i} className="ln" d={d} strokeWidth="6" />
          ))}
          <path className="ln" d={midEdge} strokeWidth="8" />
          <path d={front} />
          {frontStripes.map((d, i) => (
            <path key={i} className="ln ko-ln" d={d} strokeWidth="10" />
          ))}
        </g>
        {foam.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={c.r} />
        ))}
      </Plate>

      <div className="tx">
        <Head no="01" title="Portfolio sheet, 2026 edition" jp="東京" hi="पिलानी" w={W - 120} />
        <p className="sr">Rishit Verma</p>

        <div className="hero-col" style={at(1766, 250, 440)}>
          <p className="eyebrow">BITS Pilani · CS ’28 · raised in Tokyo</p>
          <p className="hero-line">
            I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
          </p>
          <p className="hero-sub">
            I grew up in Tokyo and I study in Rajasthan, so I printed my work in the patterns of both homes: wave
            linework and transit maps from one, block prints from the other.
          </p>
          <p className="links">
            <a href="/resume.pdf">Resume (PDF)</a>
            <a href="https://github.com/rish-kun">GitHub</a>
            <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
            <a href="mailto:mail.rishit.verma@gmail.com">Email</a>
          </p>
        </div>

        <p className="vert" lang="ja" style={at(2222, 190)}>
          リシット・ヴァルマ　作品集
        </p>
        <p className="deva hero-deva" lang="hi" style={at(1010, 925)}>
          ऋषित वर्मा
        </p>

        <div className="slip" style={at(110, 1010, 520, undefined, -2.2)}>
          <p className="slip-k">
            <span lang="ja">こんにちは</span> · <span lang="hi">नमस्ते</span> · Hello
          </p>
          <p>
            This poster is my portfolio. Drag it around, pinch or ⌘-scroll to zoom. The closer you get, the more fine
            print you’ll find.
          </p>
          <p className="fine">
            ※ Now: leading APOGEE ’27 operations as a CoSTAAn, shipping campus portals at BITS Pilani, and exploring
            agentic engineering and MLOps.
          </p>
        </div>
      </div>
    </Spread>
  );
}
