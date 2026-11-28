import { Fragment, type CSSProperties, type ReactNode } from "react";
import { blob, hatch, line, rect, rng, sketch, smooth, wash, wave, type P } from "./kit";

/** The paint box. */
export const C = {
  paper: "#f5edda",
  ink: "#2d2622",
  indigo: "#39406f",
  plum: "#7d5684",
  rose: "#e58f8a",
  peach: "#f7c59b",
  amber: "#f6c65b",
  sea: "#2f6f7c",
  deep: "#24506a",
  slate: "#4a5878",
  cream: "#e6d3b1",
  grey: "#bdb8b4",
  brick: "#b8614a",
  wood: "#8a5a3c",
  green: "#6f8750",
  sage: "#a9b78a",
  sand: "#ecd29c",
  ochre: "#d7a03f",
  terra: "#c9643d",
  pink: "#dc9a84",
  saffron: "#eaa235",
  aqua: "#b7dcd6",
  red: "#c94f3d",
  white: "#fffaf0",
};

/**
 * One painted thing, in the order a painter works: mask the paper (u), lay the
 * washes (w), touch in opaque gouache (g), then draw over it in ink (i).
 */
export type Part = { u?: ReactNode; w?: ReactNode; g?: ReactNode; i?: ReactNode };

export function Stack({ parts, far }: { parts: Part[]; far?: boolean }) {
  const layer = (k: keyof Part) => parts.map((p, i) => (p[k] ? <Fragment key={i}>{p[k]}</Fragment> : null));
  return (
    <g>
      <g className="u">{layer("u")}</g>
      <g className="wsh">{layer("w")}</g>
      <g className="gou">{layer("g")}</g>
      <g className={far ? "ink ink-far" : "ink"}>{layer("i")}</g>
    </g>
  );
}

export function join(...parts: Part[]): Part {
  const pick = (k: keyof Part) => parts.map((p, i) => (p[k] ? <Fragment key={i}>{p[k]}</Fragment> : null));
  return { u: pick("u"), w: pick("w"), g: pick("g"), i: pick("i") };
}

/** A wash: the fill, plus the darker line where pigment pools at the edge. */
export function Wsh({
  d,
  c,
  o = 0.72,
  e = 0.28,
  ew = 3,
}: {
  d: string;
  c: string;
  o?: number;
  e?: number;
  ew?: number;
}) {
  return (
    <>
      <path d={d} fill={c} fillOpacity={o} />
      {e > 0 && <path d={d} fill="none" stroke={c} strokeOpacity={e} strokeWidth={ew} />}
    </>
  );
}

/* ───────────────────────── things ───────────────────────── */

/** A plain block: paper mask, a loose wash that misses the lines a little, an ink outline. */
export function block(
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  c: string,
  o = 0.6,
  inkW?: number,
): Part {
  const r = rng(seed);
  const dx = (r() - 0.5) * 8;
  const dy = (r() - 0.5) * 6;
  return {
    u: <path d={smooth(rect(x, y, w, h), true, 0)} />,
    w: (
      <>
        <Wsh d={wash(rect(x + dx + 2, y + dy + 2, w - 3, h - 2), seed, 3.5, 70)} c={c} o={o} />
        {w > 50 && <path d={wash(rect(x + w * 0.64, y + 2, w * 0.36, h - 2), seed + 77, 2.5, 70)} fill={C.indigo} fillOpacity={0.13} />}
      </>
    ),
    i: <path d={sketch(rect(x, y, w, h), seed)} strokeWidth={inkW} />,
  };
}

/** A window: lit ones are gouache, dark ones a blue wash. */
export function win(x: number, y: number, w: number, h: number, seed: number, lit: boolean, bars = true): Part {
  return {
    w: lit ? null : <path d={wash(rect(x, y, w, h), seed, 1, 40)} fill={C.slate} fillOpacity={0.55} />,
    g: lit ? (
      <>
        {seed % 3 === 0 && <ellipse cx={x + w / 2} cy={y + h * 0.7} rx={w * 1.5} ry={h * 1.3} fill="url(#glow)" fillOpacity={0.55} />}
        <path d={wash(rect(x, y, w, h), seed, 1.2, 40)} fill="url(#lit)" />
      </>
    ) : null,
    i: (
      <path
        d={sketch(rect(x, y, w, h), seed, true, 0.8, 2) + (bars ? line([x + w / 2, y], [x + w / 2, y + h], seed + 9, 0.5, 0) : "")}
        strokeWidth={1.3}
      />
    ),
  };
}

/** A house with a tiled hip roof, side-on. */
export function house(x: number, base: number, w: number, h: number, seed: number, wall: string, roof: string, lit = 0.5): Part {
  const r = rng(seed);
  const rh = h * (0.36 + r() * 0.1);
  const top = base - h;
  const eave = top + rh;
  const roofPts: P[] = [
    [x - 12, eave],
    [x + w * 0.2, top],
    [x + w * 0.8, top],
    [x + w + 12, eave],
  ];
  const parts: Part[] = [
    {
      u: <path d={smooth([...roofPts, [x + w, base], [x, base]], true, 0)} />,
      w: (
        <>
          <Wsh d={wash(rect(x + 3, eave, w - 4, base - eave), seed, 3, 70)} c={wall} o={0.6} />
          <path d={wash(rect(x + w * 0.62, eave, w * 0.38, base - eave), seed + 77, 2.5, 70)} fill={C.indigo} fillOpacity={0.14} />
          <path d={wash([[x + w * 0.5, top + 2], [x + w * 0.8, top + 2], [x + w + 12, eave], [x + w * 0.56, eave]], seed + 78, 2, 70)} fill={C.indigo} fillOpacity={0.22} />
          <Wsh d={wash(roofPts.map(([px, py]) => [px + 3, py + 2] as P), seed + 1, 3, 70)} c={roof} o={0.78} />
        </>
      ),
      i: (
        <>
          <path d={sketch(roofPts, seed + 2)} />
          <path d={line([x, eave], [x, base], seed + 3) + line([x + w, eave], [x + w, base], seed + 4) + line([x - 4, base], [x + w + 4, base], seed + 5)} />
          {/* rows of tiles */}
          <path
            d={[0.3, 0.55, 0.8]
              .map((t, k) => {
                const inset = (1 - t) * w * 0.2;
                return wave(x - 12 * t + inset, top + rh * t, w + 24 * t - inset * 2, seed + 20 + k, 1.6, 15);
              })
              .join("")}
            strokeWidth={1}
            strokeOpacity={0.55}
          />
        </>
      ),
    },
  ];
  const cols = Math.max(1, Math.floor(w / 62));
  const ww = 26;
  const wh = Math.min(34, (base - eave) * 0.42);
  for (let k = 0; k < cols; k++) {
    const wx = x + ((k + 0.5) * w) / cols - ww / 2;
    parts.push(win(wx, eave + (base - eave) * 0.26, ww, wh, seed + 40 + k, r() < lit));
  }
  return join(...parts);
}

/** A flat-roofed apartment block with balconies, a water tank and an aerial. */
export function flats(x: number, base: number, w: number, h: number, seed: number, wall: string, lit = 0.45, detail = true): Part {
  const r = rng(seed);
  const top = base - h;
  const parts: Part[] = [block(x, top, w, h, seed, wall, 0.55)];
  const floors = Math.max(2, Math.round(h / 52));
  const cols = Math.max(2, Math.round(w / 46));
  const fh = h / floors;
  const cw = w / cols;
  for (let fl = 0; fl < floors; fl++) {
    const fy = top + fl * fh;
    if (detail) parts.push({ i: <path d={line([x + 3, fy + fh * 0.82], [x + w - 3, fy + fh * 0.82], seed + fl * 3 + 100, 1, 0)} strokeWidth={1.2} strokeOpacity={0.7} /> });
    for (let c = 0; c < cols; c++) {
      if (r() < 0.12) continue;
      parts.push(win(x + c * cw + cw * 0.22, fy + fh * 0.22, cw * 0.56, fh * 0.46, seed + fl * 17 + c * 5 + 200, r() < lit, false));
    }
  }
  if (detail) {
    const tx = x + w * (0.15 + r() * 0.5);
    parts.push(block(tx, top - 30, 34, 30, seed + 7, C.grey, 0.6, 1.5));
    parts.push({
      i: (
        <path
          d={
            line([tx + 4, top - 30], [tx + 17, top - 42], seed + 8, 0.5, 0) +
            line([tx + 30, top - 30], [tx + 17, top - 42], seed + 9, 0.5, 0) +
            line([x + w * 0.85, top], [x + w * 0.85, top - 58], seed + 10, 0.8, 0) +
            line([x + w * 0.85 - 12, top - 46], [x + w * 0.85 + 12, top - 46], seed + 11, 0.5, 0) +
            line([x + w * 0.85 - 8, top - 36], [x + w * 0.85 + 8, top - 36], seed + 12, 0.5, 0)
          }
          strokeWidth={1.4}
        />
      ),
    });
  }
  return join(...parts);
}

/** A narrow commercial building with a vertical sign down its side. */
export function shop(x: number, base: number, w: number, h: number, seed: number, wall: string, sign: string): Part {
  const r = rng(seed);
  const top = base - h;
  const parts: Part[] = [flats(x, base, w, h, seed, wall, 0.7, false)];
  const sx = x + w - 6;
  const sh = h * (0.45 + r() * 0.2);
  parts.push({
    u: <path d={smooth(rect(sx, top + 26, 24, sh), true, 0)} />,
    w: <Wsh d={wash(rect(sx + 1, top + 27, 23, sh - 2), seed + 3, 1.5, 50)} c={sign} o={0.85} />,
    i: (
      <>
        <path d={sketch(rect(sx, top + 26, 24, sh), seed + 4, true, 1, 2)} strokeWidth={1.4} />
        {/* brush marks standing in for lettering */}
        <path
          d={Array.from({ length: Math.floor(sh / 26) }, (_, k) => wave(sx + 6, top + 44 + k * 26, 12, seed + 50 + k, 3, 5)).join("")}
          stroke={C.white}
          strokeWidth={2.2}
          strokeOpacity={0.9}
        />
      </>
    ),
  });
  return join(...parts);
}

/** A tree: two or three overlapping blobs of green over a quick trunk. */
export function tree(x: number, base: number, s: number, seed: number, c = C.green, c2 = C.sage): Part {
  const r = rng(seed);
  const h = s * (1.5 + r() * 0.5);
  return {
    w: (
      <>
        <Wsh d={blob(x, base - h, s * 0.9, s * 0.72, seed, 9, 0.22)} c={c2} o={0.7} />
        <Wsh d={blob(x - s * 0.3, base - h + s * 0.2, s * 0.6, s * 0.5, seed + 1, 8, 0.25)} c={c} o={0.6} />
        <Wsh d={blob(x + s * 0.35, base - h + s * 0.1, s * 0.5, s * 0.45, seed + 2, 8, 0.25)} c={c} o={0.45} />
      </>
    ),
    i: (
      <path
        d={
          line([x, base], [x + (r() - 0.5) * 6, base - h + s * 0.3], seed + 3, 2, 0) +
          line([x + 1, base - h * 0.45], [x + s * 0.3, base - h * 0.7], seed + 4, 1.5, 0) +
          line([x, base - h * 0.55], [x - s * 0.3, base - h * 0.75], seed + 5, 1.5, 0)
        }
        strokeWidth={1.8}
      />
    ),
  };
}

/** A small figure: a dab of colour for the coat, a dot for the head. */
export function person(x: number, base: number, s: number, seed: number, coat: string, sitting = false): Part {
  const h = sitting ? s * 0.62 : s;
  return {
    w: <Wsh d={blob(x, base - h * 0.42, s * 0.2, h * 0.36, seed, 7, 0.14)} c={coat} o={0.85} e={0.2} ew={1.5} />,
    g: <circle cx={x + 1} cy={base - h * 0.9} r={s * 0.105} fill="#c99a78" />,
    i: (
      <path
        d={
          blob(x + 1, base - h * 0.9, s * 0.11, s * 0.115, seed + 1, 7, 0.08) +
          (sitting
            ? line([x - s * 0.08, base - h * 0.1], [x + s * 0.3, base - h * 0.08], seed + 2, 0.6, 0) + line([x + s * 0.3, base - h * 0.08], [x + s * 0.32, base], seed + 3, 0.6, 0)
            : line([x - s * 0.07, base - h * 0.1], [x - s * 0.09, base], seed + 2, 0.6, 0) + line([x + s * 0.08, base - h * 0.1], [x + s * 0.11, base], seed + 3, 0.6, 0))
        }
        strokeWidth={1.5}
      />
    ),
  };
}

/** A laptop, screen glowing. */
export function laptop(x: number, y: number, s: number, seed: number): Part {
  const scr: P[] = [
    [x, y - s * 0.62],
    [x + s * 0.8, y - s * 0.62],
    [x + s * 0.8, y],
    [x, y],
  ];
  return {
    g: <path d={smooth(scr, true, 0)} fill="#fbe7a8" />,
    i: (
      <path
        d={sketch(scr, seed, true, 0.6, 1.5) + line([x - s * 0.12, y + s * 0.05], [x + s * 0.95, y + s * 0.05], seed + 1, 0.4, 1) + line([x + s * 0.14, y - s * 0.42], [x + s * 0.6, y - s * 0.42], seed + 2, 0.3, 0) + line([x + s * 0.14, y - s * 0.26], [x + s * 0.45, y - s * 0.26], seed + 3, 0.3, 0)}
        strokeWidth={1.4}
      />
    ),
  };
}

/** A crate with rope and a wax seal. */
export function crate(x: number, base: number, s: number, seed: number, c = C.wood): Part {
  const b = block(x, base - s * 0.8, s, s * 0.8, seed, c, 0.6);
  return join(b, {
    g: <circle cx={x + s * 0.72} cy={base - s * 0.56} r={s * 0.11} fill={C.red} />,
    i: (
      <path
        d={
          line([x + s * 0.34, base - s * 0.8], [x + s * 0.34, base], seed + 1, 0.8, 0) +
          line([x, base - s * 0.4], [x + s, base - s * 0.4], seed + 2, 0.8, 0) +
          hatch(x + 3, base - s * 0.8 + 3, s * 0.3, s * 0.35, seed + 3, 8)
        }
        strokeWidth={1.2}
        strokeOpacity={0.7}
      />
    ),
  });
}

/** A boat with a cabin, sitting in its own reflection. */
export function boat(x: number, y: number, s: number, seed: number, hull = C.brick, cabin = C.white): Part {
  const hullPts: P[] = [
    [x, y - s * 0.16],
    [x + s, y - s * 0.2],
    [x + s * 0.88, y],
    [x + s * 0.1, y],
  ];
  return {
    u: <path d={smooth(hullPts, true, 0) + smooth(rect(x + s * 0.28, y - s * 0.38, s * 0.34, s * 0.2), true, 0)} />,
    w: (
      <>
        <Wsh d={wash(hullPts, seed, 2, 50)} c={hull} o={0.8} />
        <path d={wash(rect(x + s * 0.12, y + 3, s * 0.74, s * 0.1), seed + 5, 3, 30)} fill={hull} fillOpacity={0.28} />
      </>
    ),
    g: <path d={wash(rect(x + s * 0.28, y - s * 0.38, s * 0.34, s * 0.2), seed + 1, 1.2, 40)} fill={cabin} />,
    i: (
      <path
        d={
          sketch(hullPts, seed + 2, true, 1.2, 3) +
          sketch(rect(x + s * 0.28, y - s * 0.38, s * 0.34, s * 0.2), seed + 3, true, 0.8, 2) +
          line([x + s * 0.45, y - s * 0.38], [x + s * 0.45, y - s * 0.66], seed + 4, 0.6, 0) +
          line([x + s * 0.34, y - s * 0.3], [x + s * 0.56, y - s * 0.3], seed + 6, 0.4, 0)
        }
        strokeWidth={1.6}
      />
    ),
  };
}

/** A paper lantern: warm, round, with a soft halo. */
export function lantern(x: number, y: number, s: number, seed: number, c = C.red): Part {
  return {
    g: (
      <>
        <circle cx={x} cy={y} r={s * 2.6} fill="url(#glow)" />
        <path d={blob(x, y, s * 0.7, s, seed, 8, 0.06)} fill={c} />
        <path d={blob(x, y, s * 0.32, s * 0.6, seed + 1, 7, 0.1)} fill="#fbd98a" fillOpacity={0.85} />
      </>
    ),
    i: <path d={blob(x, y, s * 0.7, s, seed, 8, 0.06) + line([x, y - s], [x, y - s * 1.7], seed + 2, 0.3, 0)} strokeWidth={1.2} />,
  };
}

/** Sketchy ground shadow under something. */
export function shadow(x: number, y: number, w: number, seed: number, c = C.indigo, o = 0.22): Part {
  return { w: <path d={blob(x + w / 2, y, w / 2, Math.max(6, w * 0.05), seed, 9, 0.2)} fill={c} fillOpacity={o} /> };
}

/* ───────────────────────── paper notes (HTML over the painting) ───────────────────────── */

type NoteProps = {
  x: number;
  y: number;
  w?: number;
  r?: number;
  lod?: 0 | 1 | 2;
  cls?: string;
  children: ReactNode;
};

const pos = ({ x, y, w, r }: NoteProps): CSSProperties => ({
  left: x,
  top: y,
  width: w,
  transform: r ? `rotate(${r}deg)` : undefined,
});

/** A handwritten note. lod 0 = always there, 1 = from a middle distance, 2 = only up close. */
export function N(p: NoteProps) {
  return (
    <div className={`n l${p.lod ?? 2} ${p.cls ?? ""}`} style={pos(p)}>
      {p.children}
    </div>
  );
}

/** A leader line from a note to the thing it's about, with a little arrowhead. */
export function Lead({ pts, seed, lod = 2 }: { pts: P[]; seed: number; lod?: 0 | 1 | 2 }) {
  const n = pts.length;
  const [ax, ay] = pts[n - 1];
  const [bx, by] = pts[n - 2];
  const a = Math.atan2(ay - by, ax - bx);
  const head = (da: number): P => [ax - Math.cos(a + da) * 13, ay - Math.sin(a + da) * 13];
  return (
    <path
      className={`l${lod}`}
      d={smooth(shake(pts, seed)) + line(head(0.45), [ax, ay], seed + 1, 0.3, 0) + line(head(-0.45), [ax, ay], seed + 2, 0.3, 0)}
      strokeWidth={1.6}
    />
  );
}

function shake(pts: P[], seed: number): P[] {
  const r = rng(seed);
  return pts.map(([x, y], i) => (i === 0 || i === pts.length - 1 ? [x, y] : [x + (r() - 0.5) * 6, y + (r() - 0.5) * 6]));
}

/** Gradients and filters every scene shares. */
export function Defs() {
  return (
    <defs>
      {/* wet-on-dry: edges wander, pigment settles unevenly into the paper */}
      <filter id="wc" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="3" seed="4" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale="13" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="3" seed="11" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 0.5" result="ga" />
        <feComposite in="d" in2="ga" operator="in" />
      </filter>
      {/* the same, for washes the size of a sky */}
      <filter id="wc-big" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035" numOctaves="4" seed="7" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale="70" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="0.009 0.02" numOctaves="4" seed="21" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.55 0 0 0 0.7" result="ga" />
        <feComposite in="d" in2="ga" operator="in" />
      </filter>
      {/* a pen that skips a little */}
      <filter id="pen" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="2" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <radialGradient id="glow">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" />
        <stop offset="0.4" stopColor="#ffc46b" stopOpacity="0.28" />
        <stop offset="1" stopColor="#ffb85a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fdeeb4" />
        <stop offset="1" stopColor="#f3b24c" />
      </linearGradient>
      <radialGradient id="sun">
        <stop offset="0" stopColor="#f9d27a" stopOpacity="1" />
        <stop offset="0.28" stopColor="#f3a94e" stopOpacity="0.95" />
        <stop offset="0.3" stopColor="#f3a94e" stopOpacity="0.5" />
        <stop offset="0.62" stopColor="#f6c184" stopOpacity="0.22" />
        <stop offset="1" stopColor="#f6c184" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.indigo} stopOpacity="0.92" />
        <stop offset="0.36" stopColor={C.plum} stopOpacity="0.78" />
        <stop offset="0.66" stopColor={C.rose} stopOpacity="0.72" />
        <stop offset="0.9" stopColor={C.peach} stopOpacity="0.62" />
        <stop offset="1" stopColor={C.peach} stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id="noon" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8fc7c9" stopOpacity="0.8" />
        <stop offset="0.55" stopColor={C.aqua} stopOpacity="0.6" />
        <stop offset="1" stopColor="#f6dba6" stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6f79a6" stopOpacity="0.75" />
        <stop offset="0.5" stopColor="#b9a9c9" stopOpacity="0.55" />
        <stop offset="1" stopColor="#f3cfb0" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5d8f97" stopOpacity="0.7" />
        <stop offset="0.35" stopColor={C.sea} stopOpacity="0.82" />
        <stop offset="1" stopColor={C.deep} stopOpacity="0.92" />
      </linearGradient>
      <linearGradient id="sandG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0dcae" stopOpacity="0.75" />
        <stop offset="1" stopColor={C.ochre} stopOpacity="0.7" />
      </linearGradient>
      <linearGradient id="fuji" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4d5688" stopOpacity="0.9" />
        <stop offset="0.6" stopColor="#6c6a9c" stopOpacity="0.7" />
        <stop offset="1" stopColor="#b392ad" stopOpacity="0.15" />
      </linearGradient>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

export { blob, hatch, line, rect, rng, sketch, smooth, wash, wave };
