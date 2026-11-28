import { Fragment } from "react";
import { Figure } from "@/components/ui";
import s from "./diagrams.module.css";

/**
 * semantic-cache: the lookup path. Three rungs; a prompt leaves at the first
 * one that can answer it and falls to the next on a miss.
 */
const rungs = [
  {
    name: "Exact match",
    chain: ["normalise the prompt", "look up the exact-key index"],
    out: { label: "hit", text: "Cached response. No embedding, no LLM call." },
  },
  {
    name: "Semantic match",
    chain: ["embed the prompt", "scan FlatVectorStore with NEON or AVX2", "compare the best score with the threshold"],
    out: { label: "hit", text: "Cached response. No LLM call." },
  },
  {
    name: "Generate",
    chain: [
      "call the LLM",
      "index the result",
      "evict by GDS priority if over the memory cap",
      "checkpoint a snapshot every 100 retained writes",
    ],
    out: { label: "miss", text: "Fresh response, now cached." },
  },
];

export function LookupFigure({ label = "Fig. 1", className }: { label?: string; className?: string }) {
  return (
    <Figure
      className={className}
      label={label}
      caption="The lookup path. The memory cap (256 MiB) and the snapshot interval (100 writes) are the defaults."
    >
      <ol className={s.ladder}>
        {rungs.map((r, i) => (
          <Fragment key={r.name}>
            {i > 0 ? (
              <li className={s.fall} aria-hidden="true">
                miss ↓
              </li>
            ) : null}
            <li className={s.rung}>
              <span className={s.n} aria-hidden="true">
                {i + 1}
              </span>
              <span className={s.name}>{r.name}</span>
              <span className={s.chain}>
                {r.chain.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </span>
              <span className={s.out} data-miss={r.out.label === "miss" ? "" : undefined}>
                <b>{r.out.label}</b>
                {r.out.text}
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
    </Figure>
  );
}
