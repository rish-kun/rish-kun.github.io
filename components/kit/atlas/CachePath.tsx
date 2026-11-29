import { cachePipeline } from "@/lib/kit/flagships";
import { cacheStageLabel as L } from "@/lib/kit/atlas";
import { Block, Gauge, KeyTable, Model, Sheet, Station, Store, Title, Vector, Wire } from "./parts";

/**
 * semantic-cache's request path, drawn. A prompt enters on the left; the
 * exact key, the embedding, the scan of the flat store and the threshold
 * follow in order; the two hits drop out of the line and go back as the
 * response, and a miss runs on to the LLM and the store.
 *
 * Routes: a = exact hit, b = semantic hit, c = miss.
 * The words are the stages of `cachePipeline` (lib/kit/flagships.ts); the
 * two timings are the ones in its stage details.
 */
const S = cachePipeline.stages;
const EXACT = S[0].exit!;
const SEMANTIC = S[3].exit!;

const lastWord = (s: string) => s.slice(s.lastIndexOf(" ") + 1);
const beforeLast = (s: string) => s.slice(0, s.lastIndexOf(" "));

/** After the scan has run, in steps of the clock. Both drawings keep the same clock, so one `skip` serves both. */
const SCANNED = 19;

/** Going between the two hits and the miss, everything up to the threshold is already lit. */
export const CACHE_SKIP = { ab: 2, ac: 2, ba: 2, ca: 2, bc: SCANNED + 2, cb: SCANNED + 2 } as const;

/** Wide: the line runs left to right, and the responses come back along the bottom. */
export function CacheWide({ uid }: { uid: string }) {
  const T = 92; // the line
  const B = 218; // the way back
  return (
    <svg className="atlas-svg atlas-wide" viewBox="0 0 640 274" aria-hidden="true" focusable="false">
      <Wire d={`M57 ${T}H109`} on="abc" at={{ a: 0, b: 0, c: 0 }} head={[110, T, 0]} />
      <Wire d={`M161 ${T}H205`} on="bc" at={{ b: 2, c: 2 }} head={[206, T, 0]} />
      <Wire d={`M257 ${T}H278`} on="bc" at={{ b: 4, c: 4 }} head={[279, T, 0]} />
      <Wire d={`M421 ${T}H441`} on="bc" at={{ b: SCANNED, c: SCANNED }} head={[442, T, 0]} />
      <Wire d={`M493 ${T}H547`} on="c" at={{ c: SCANNED + 2 }} head={[548, T, 0]} />

      {/* The two ways out, the miss's way down, and the line back to the caller. */}
      <Wire d={`M136 113V${B}`} on="a" at={{ a: 2 }} />
      <Wire d={`M468 113V${B}`} on="b" at={{ b: SCANNED + 2 }} />
      <Wire d={`M572 115V195`} on="c" at={{ c: SCANNED + 4 }} head={[572, 196, 90]} />
      <Wire d={`M547 ${B}H468`} on="c" at={{ c: SCANNED + 6 }} />
      <Wire d={`M468 ${B}H136`} on="bc" at={{ b: SCANNED + 3, c: SCANNED + 7 }} slow={340} />
      <Wire d={`M136 ${B}H59`} on="abc" at={{ a: 3, b: SCANNED + 5, c: SCANNED + 9 }} head={[58, B, 180]} />

      <text className="a-eg" x="183" y="84" textAnchor="middle">
        {S[1].via}
      </text>
      <text className="a-eg" x="518" y="108" textAnchor="middle">
        <tspan x="518">no match</tspan>
        <tspan x="518" dy="12">
          meets the
        </tspan>
        <tspan x="518" dy="12">
          threshold
        </tspan>
      </text>
      <text className="a-eg" x="563" y="160" textAnchor="end">
        {S[5].via}
      </text>

      {/* Each way out, named, with what comes back: the last word drops to a second line so the two never meet. */}
      <g className="a-exit on-a">
        <text className="a-ex" x="146" y="174">
          {EXACT.title}
        </text>
        <text className="a-sub" x="146" y="189">
          <tspan x="146">{beforeLast(EXACT.detail)}</tspan>
          <tspan x="146" dy="13">
            {lastWord(EXACT.detail)}
          </tspan>
        </text>
      </g>
      <g className="a-exit on-b">
        <text className="a-ex" x="458" y="174" textAnchor="end">
          {SEMANTIC.title}
        </text>
        <text className="a-sub" x="458" y="189" textAnchor="end">
          <tspan x="458">{beforeLast(SEMANTIC.detail)}</tspan>
          <tspan x="458" dy="13">
            {lastWord(SEMANTIC.detail)}
          </tspan>
        </text>
      </g>

      <Station x={40} y={T} on="abc" text={<Title x={40} y={46}>Prompt</Title>}>
        <Sheet />
      </Station>
      <Station x={136} y={T} on="abc" at={{ a: 1, b: 1, c: 1 }} text={<Title x={136} y={46} n={1}>{L[1]}</Title>}>
        <KeyTable />
      </Station>
      <Station
        x={232}
        y={T}
        on="bc"
        at={{ b: 3, c: 3 }}
        text={
          <>
            <Title x={232} y={46} n={2}>
              {L[2]}
            </Title>
            <text className="a-an" x="230" y="132" textAnchor="middle">
              90–100 ms median
            </text>
          </>
        }
      >
        <Vector />
      </Station>
      <Station
        x={350}
        y={T}
        on="bc"
        at={{ b: 5, c: 5 }}
        text={
          <>
            <Title x={350} y={46} n={3}>
              {L[3]}
            </Title>
            <text className="a-an" x="350" y="141" textAnchor="middle">
              <tspan x="350">~10.9 ms for</tspan>
              <tspan x="350" dy="13">
                100,000 × 768-d, NEON
              </tspan>
            </text>
          </>
        }
      >
        <Block uid={`${uid}-w`} cols={9} rows={4} best={23} />
      </Station>
      <Station
        x={468}
        y={T}
        on="bc"
        at={{ b: SCANNED + 1, c: SCANNED + 1 }}
        text={
          <Title x={468} y={46} n={4}>
            {L[4]}
          </Title>
        }
      >
        <Gauge />
      </Station>
      <Station x={572} y={T} on="c" at={{ c: SCANNED + 3 }} text={<Title x={572} y={46} n={5}>{L[5]}</Title>}>
        <Model />
      </Station>
      <Station
        x={572}
        y={B}
        on="c"
        at={{ c: SCANNED + 5 }}
        text={
          <Title x={598} y={262} n={6} anchor="end">
            {L[6]}
          </Title>
        }
      >
        <Store />
      </Station>
      <Station
        x={40}
        y={B}
        on="abc"
        at={{ a: 4, b: SCANNED + 6, c: SCANNED + 10 }}
        text={
          <Title x={22} y={262} anchor="start">
            Response
          </Title>
        }
      >
        <Sheet ink />
      </Station>
    </svg>
  );
}

/** Tall, for a phone: the line runs down the left, and the responses go back up the right. */
export function CacheTall({ uid }: { uid: string }) {
  const X = 48; // the line
  const R = 296; // the way back
  const TX = 100; // lettering
  return (
    <svg className="atlas-svg atlas-tall" viewBox="0 0 320 534" aria-hidden="true" focusable="false">
      <Wire d={`M${X} 57V74`} on="abc" at={{ a: 0, b: 0, c: 0 }} head={[X, 75, 90]} />
      {/* The line is split where a way out leaves it, so each route's ink runs unbroken from its box to its return. */}
      <Wire d={`M${X} 119V138`} on="abc" at={{ a: 2, b: 2, c: 2 }} />
      <Wire d={`M${X} 138V165`} on="bc" at={{ b: 2, c: 2 }} head={[X, 166, 90]} />
      <Wire d={`M${X} 209V231`} on="bc" at={{ b: 4, c: 4 }} head={[X, 232, 90]} />
      <Wire d={`M${X} 307V327`} on="bc" at={{ b: SCANNED, c: SCANNED }} head={[X, 328, 90]} />
      <Wire d={`M${X} 371V390`} on="bc" at={{ b: SCANNED + 2, c: SCANNED + 2 }} />
      <Wire d={`M${X} 390V417`} on="c" at={{ c: SCANNED + 2 }} head={[X, 418, 90]} />
      <Wire d={`M${X} 465V481`} on="c" at={{ c: SCANNED + 4 }} head={[X, 482, 90]} />

      {/* The ways out run across to the line back, which climbs to the response. */}
      <Wire d={`M${X} 138H${R}`} on="a" at={{ a: 3 }} slow={340} />
      <Wire d={`M${X} 390H${R}`} on="b" at={{ b: SCANNED + 3 }} slow={340} />
      <Wire d={`M73 504H${R}`} on="c" at={{ c: SCANNED + 6 }} slow={340} />
      <Wire d={`M${R} 504V390`} on="c" at={{ c: SCANNED + 8 }} />
      <Wire d={`M${R} 390V138`} on="bc" at={{ b: SCANNED + 4, c: SCANNED + 9 }} slow={340} />
      <Wire d={`M${R} 138V59`} on="abc" at={{ a: 4, b: SCANNED + 6, c: SCANNED + 11 }} head={[R, 58, -90]} />

      <text className="a-eg" x={X + 9} y="156">
        {S[1].via}
      </text>
      <text className="a-eg" x={X + 9} y="408">
        {S[4].via}
      </text>
      <text className="a-eg" x={X + 9} y="477">
        {S[5].via}
      </text>

      <g className="a-exit on-a">
        <text className="a-ex" x={R - 10} y="131" textAnchor="end">
          {EXACT.title}
        </text>
      </g>
      <g className="a-exit on-b">
        <text className="a-ex" x={R - 10} y="383" textAnchor="end">
          {SEMANTIC.title}
        </text>
      </g>

      <Station x={X} y={36} on="abc" text={<Title x={TX - 26} y={40} anchor="start">Prompt</Title>}>
        <Sheet />
      </Station>
      <Station
        x={R}
        y={36}
        on="abc"
        at={{ a: 5, b: SCANNED + 7, c: SCANNED + 12 }}
        text={
          <Title x={R - 26} y={40} anchor="end">
            Response
          </Title>
        }
      >
        <Sheet ink />
      </Station>
      <Station x={X} y={98} on="abc" at={{ a: 1, b: 1, c: 1 }} text={<Title x={TX - 18} y={102} n={1} anchor="start">{L[1]}</Title>}>
        <KeyTable />
      </Station>
      <Station
        x={X}
        y={188}
        on="bc"
        at={{ b: 3, c: 3 }}
        text={
          <>
            <Title x={TX - 18} y={184} n={2} anchor="start">
              {L[2]}
            </Title>
            <text className="a-an" x={TX - 18} y="200">
              90–100 ms median
            </text>
          </>
        }
      >
        <Vector />
      </Station>
      <Station
        x={X}
        y={270}
        on="bc"
        at={{ b: 5, c: 5 }}
        text={
          <>
            <Title x={TX} y={259} n={3} anchor="start">
              {L[3]}
            </Title>
            <text className="a-an" x={TX} y="276">
              ~10.9 ms for
            </text>
            <text className="a-an" x={TX} y="290">
              100,000 × 768-d, NEON
            </text>
          </>
        }
      >
        <Block uid={`${uid}-t`} cols={5} rows={4} best={13} pace={1.8} />
      </Station>
      <Station
        x={X}
        y={350}
        on="bc"
        at={{ b: SCANNED + 1, c: SCANNED + 1 }}
        text={
          <Title x={TX - 18} y={354} n={4} anchor="start">
            {L[4]}
          </Title>
        }
      >
        <Gauge />
      </Station>
      <Station x={X} y={442} on="c" at={{ c: SCANNED + 3 }} text={<Title x={TX - 18} y={446} n={5} anchor="start">{L[5]}</Title>}>
        <Model />
      </Station>
      <Station
        x={X}
        y={504}
        on="c"
        at={{ c: SCANNED + 5 }}
        text={
          <Title x={TX - 18} y={496} n={6} anchor="start">
            {L[6]}
          </Title>
        }
      >
        <Store />
      </Station>
    </svg>
  );
}
