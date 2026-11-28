import { ExBody, Exhibit } from "@/components/ui";
import { Box, Steps, lit } from "@/components/research";

/*
 * The exhibits of these notes. They are design artefacts: the loop, the
 * parts, the splits and the trust boundaries as the harness README
 * describes them. None of them is output from a run, because no results
 * are public. Every footer says the same plain thing about the source.
 */

/** The lead's private footnote, word for word, so every private page reads the same. */
export const PRIVATE = "The repository is private, so there is no code to link here.";

const FROM = "From the harness README.";

/** One iteration of the harness. Lit: `lp-read`, `lp-propose`, `lp-run`, `lp-gate`. */
export function LoopExhibit({ index }: { index?: boolean }) {
  return (
    <Exhibit
      id={index ? undefined : "figure-1"}
      title="one iteration"
      href={index ? "/research/self-evolving-agent-harness/#loop" : undefined}
      note={index ? "design, not output" : "Figure 1"}
      footnote={index ? PRIVATE : `${FROM} ${PRIVATE}`}
    >
      <ExBody>
        <Steps
          label="One iteration of the harness"
          steps={[
            { title: "Read", text: "The proposer reads the results of past runs.", lit: "lp-read" },
            { title: "Propose", text: "It proposes one change.", lit: "lp-propose" },
            { title: "Run", text: "The change runs on paired tasks: same task, same seed.", lit: "lp-run" },
            { title: "Gate", text: "Does it beat the measured noise?", lit: "lp-gate" },
          ]}
          outcomes={
            index
              ? undefined
              : [
                  { title: "Yes: keep it", text: "The change stays." },
                  { title: "No: drop it", text: "The agent stays as it was." },
                ]
          }
        />
      </ExBody>
    </Exhibit>
  );
}

/** What the search is allowed to change, and when. Lit: `pt-plugins`, `pt-kernel`. */
export function PartsExhibit() {
  return (
    <Exhibit id="table-1" title="the agent" note="Table 1" footnote={`${FROM} ${PRIVATE}`}>
      <ExBody>
        <table className="ptbl rx-parts" aria-label="What changes, and when">
          <thead>
            <tr>
              <th scope="col">part</th>
              <th scope="col" className="r">
                changes
              </th>
            </tr>
          </thead>
          <tbody>
            <tr {...lit("pt-plugins")}>
              <th scope="row">
                Plugins
                <small>An ordered list of small pieces the kernel runs.</small>
              </th>
              <td className="r">every iteration</td>
            </tr>
            <tr {...lit("pt-kernel")}>
              <th scope="row">
                Kernel
                <small>
                  The fixed agent loop. It changes only after the plugin search plateaus, and under a much higher bar.
                </small>
              </th>
              <td className="r">rarely</td>
            </tr>
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}

/** The three task splits. Lit: `sp-search`, `sp-validation`, `sp-test`. */
export function SplitsExhibit() {
  const rows = [
    { id: "search", name: "Search", use: "What the proposer works from.", sees: "yes" },
    { id: "validation", name: "Validation", use: "Held back from the proposer.", sees: "never" },
    { id: "test", name: "Test", use: "Run only by the final report.", sees: "never" },
  ];
  return (
    <Exhibit id="table-2" title="task splits" note="Table 2" footnote={`${FROM} ${PRIVATE}`}>
      <ExBody>
        <table className="ptbl rx-parts" aria-label="The three splits">
          <thead>
            <tr>
              <th scope="col">split</th>
              <th scope="col" className="r">
                proposer sees it
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} {...lit(`sp-${r.id}`)}>
                <th scope="row">
                  {r.name}
                  <small>{r.use}</small>
                </th>
                <td className={r.sees === "yes" ? "r" : "r no"}>{r.sees}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}

/** Host, core and workers, and what crosses between them. Lit: `tb-host`, `tb-core`, `tb-workers`, `tb-egress`. */
export function BoundsExhibit() {
  return (
    <Exhibit id="figure-2" title="trust boundaries" note="Figure 2" footnote={`${FROM} ${PRIVATE}`}>
      <ExBody>
        <div
          className="rx-bounds"
          role="img"
          aria-label="A host CLI process contains a broker for model and tool calls. Two kinds of sandbox talk to it over JSON lines: the core in its own sandbox, and one sandboxed worker per task. Network egress is allow-listed."
        >
          <Box title="Host CLI process" note="Brokers every model call and tool call." lit="tb-host">
            <div className="rx-bounds-in">
              <Box sandbox title="Core" note="In its own sandbox. Names no domain." lit="tb-core" />
              <Box sandbox title="Workers" note="One sandbox per task." lit="tb-workers">
                <div className="rx-workers" aria-hidden="true">
                  <span>task</span>
                  <span>task</span>
                  <span>task</span>
                </div>
              </Box>
            </div>
            <div className="rx-wire">JSON lines</div>
            <div className="rx-broker">
              <b>Broker.</b> Model and tool calls from the sandboxes arrive here.
            </div>
          </Box>
          <div className="rx-egress" {...lit("tb-egress")}>
            Network egress, allow-listed
          </div>
          <ul className="rx-bounds-key" aria-hidden="true">
            <li>
              <i /> Process
            </li>
            <li>
              <i className="dash" /> Sandbox
            </li>
          </ul>
        </div>
      </ExBody>
    </Exhibit>
  );
}
