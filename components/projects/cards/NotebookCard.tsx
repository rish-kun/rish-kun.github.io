import { Callout } from "../Stage";
import s from "./cards.module.css";

/**
 * Hushnote: the meeting workspace on its Summary tab, recreated. The four
 * tabs, the cited summary and the rejection of uncited claims are the app's
 * behaviour; the meeting itself is sample data.
 */
export const notebookPoints = [
  "System audio, no virtual device",
  "Every claim points at a segment",
  "Uncited claims are rejected",
  "Speakers labelled on-device",
  "Nothing leaves the Mac by default",
] as const;

export function NotebookCard({ annotate = true }: { annotate?: boolean }) {
  return (
    <div className={s.win} role="img" aria-label="Recreated Hushnote meeting workspace with sample data: a summary whose two points cite transcript segments, one uncited claim marked rejected, the two cited transcript segments with speakers and times, and a local summarizer.">
      <div className={`${s.r} ${s.head}`}>
        <span className={s.app}>
          <i />
          Hushnote <span>Weekly sync</span>
        </span>
        <span className={s.sample}>Sample data</span>
        <Callout side="left" reach={52} show={annotate}>
          {notebookPoints[0]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.tabs}`}>
        <span>Notes</span>
        <span>Transcript</span>
        <span data-on="">Summary</span>
        <span>Ask</span>
      </div>
      <div className={`${s.r} ${s.point}`}>
        <span>Ship the migration behind a flag this week.</span>
        <span className={s.cite}>[12]</span>
        <Callout side="right" reach={64} show={annotate}>
          {notebookPoints[1]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.point}`}>
        <span>Rerun the benchmarks before the release note goes out.</span>
        <span className={s.cite}>[27]</span>
      </div>
      <div className={`${s.r} ${s.point} ${s.rejected}`}>
        <span>The budget was approved for next quarter.</span>
        <span className={s.cite}>rejected · no segment</span>
        <Callout side="left" reach={80} show={annotate}>
          {notebookPoints[2]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.seg}`}>
        <span className={s.mono}>12</span>
        <span className={s.dim}>
          Speaker 1 <span className={s.mono}>07:31</span>
        </span>
        <span>Let’s put the migration behind a flag and ship it this week.</span>
        <Callout side="right" reach={44} show={annotate}>
          {notebookPoints[3]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.seg}`}>
        <span className={s.mono}>27</span>
        <span className={s.dim}>
          Speaker 2 <span className={s.mono}>19:04</span>
        </span>
        <span>I’ll rerun the benchmarks before we write the release note.</span>
      </div>
      <div className={`${s.r} ${s.foot}`}>
        <span>Summarizer · local llama-server</span>
        <span className={s.mono}>transcript stays on this Mac</span>
        <Callout side="left" reach={60} show={annotate}>
          {notebookPoints[4]}
        </Callout>
      </div>
    </div>
  );
}
