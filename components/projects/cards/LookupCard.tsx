import { Callout } from "../Stage";
import s from "./cards.module.css";

/**
 * semantic-cache: the REPL and one lookup, recreated. The REPL lines are the
 * ones printed in the repository README. The scan time is the README's
 * benchmark (100,000 × 768-d, NEON). The two similarity scores are sample
 * values and are marked as such.
 */
export const lookupPoints = [
  "Exact match first",
  "One contiguous block, NEON or AVX2",
  "100k × 768 in 10.9 ms",
  "Hard negatives are the test",
  "Eviction weighs what a miss would cost",
] as const;

export function LookupCard({ annotate = true }: { annotate?: boolean }) {
  return (
    <div className={s.win} role="img" aria-label="Recreated llmcache session. A prompt misses and is answered by the LLM; the same prompt with different spacing and case is an exact hit. A lookup trace then shows a paraphrase served as a semantic hit after a 10.9 millisecond scan, and a hard negative that stays a miss. Similarity scores are sample values.">
      <div className={`${s.r} ${s.head}`}>
        <span className={s.app}>
          <i />
          llmcache <span>REPL</span>
        </span>
        <span className={s.sample}>Output from the README</span>
      </div>
      <div className={`${s.r} ${s.term}`}>
        <div className={s.p}>What is a mutex in C++?</div>
        <div className={s.o}>
          [ <b>MISS</b>: 54084.26ms | embed 140.98ms, search 0.00ms, llm 37247.75ms ]
        </div>
      </div>
      <div className={`${s.r} ${s.term}`}>
        <div className={s.p}>what&nbsp;&nbsp; IS a MUTEX in c++?</div>
        <div className={s.o}>
          [ <b>HIT</b>: 0.00ms ]
        </div>
        <Callout side="left" reach={64} show={annotate}>
          {lookupPoints[0]}
        </Callout>
      </div>

      <div className={`${s.r} ${s.query}`}>
        <span>
          <span className={s.lab}>Lookup trace</span> <q>explain a mutex in C++</q>
        </span>
        <span className={s.sample}>Sample scores</span>
      </div>
      <div className={`${s.r} ${s.step}`}>
        <span className={s.mono}>1</span>
        <span>Exact index</span>
        <span className={s.dim}>normalised prompt, no entry</span>
        <span className={s.verdict} data-v="miss">
          miss
        </span>
      </div>
      <div className={`${s.r} ${s.step}`}>
        <span className={s.mono}>2</span>
        <span>Embed</span>
        <span className={s.dim}>768-d vector</span>
        <span />
        <Callout side="right" reach={52} show={annotate}>
          {lookupPoints[1]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.step}`}>
        <span className={s.mono}>3</span>
        <span>Flat scan</span>
        <span className={s.dim}>
          100,000 × 768 · <span className={s.mono}>10.9 ms</span>
        </span>
        <span />
        <Callout side="left" reach={84} show={annotate}>
          {lookupPoints[2]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.step}`}>
        <span className={s.mono}>4</span>
        <span>Best match</span>
        <span className={s.dim}>
          <span className={s.mono}>0.97 ≥ 0.95</span> threshold
        </span>
        <span className={s.verdict} data-v="hit">
          semantic hit
        </span>
      </div>

      <div className={`${s.r} ${s.query}`}>
        <span>
          <span className={s.lab}>Lookup trace</span> <q>sort a list in C++</q>
        </span>
      </div>
      <div className={`${s.r} ${s.step}`}>
        <span className={s.mono}>4</span>
        <span>Best match</span>
        <span className={s.dim}>
          <q>sort a list in Python</q> · <span className={s.mono}>0.93 &lt; 0.95</span>
        </span>
        <span className={s.verdict} data-v="miss">
          miss, call the LLM
        </span>
        <Callout side="right" reach={76} show={annotate}>
          {lookupPoints[3]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.foot}`}>
        <span>Memory cap 256 MiB · Greedy-Dual-Size eviction</span>
        <span className={s.mono}>snapshot every 100 writes</span>
        <Callout side="left" reach={44} show={annotate}>
          {lookupPoints[4]}
        </Callout>
      </div>
    </div>
  );
}
