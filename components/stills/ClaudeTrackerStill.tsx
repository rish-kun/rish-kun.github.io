import type { CSSProperties } from "react";
import { Meta } from "@/components/ui";
import { Still } from "./Still";

const at = (v: string) => ({ "--at": v }) as CSSProperties;

/** claude-tracker: what stays on the machine and what crosses to the team side. */
export function ClaudeTrackerStill() {
  return (
    <Still tone="warm">
      <div
        className="st-tr"
        role="img"
        aria-label="Diagram: on your machine, Claude Code session transcripts are parsed by the cctrack Rust CLI. Prompts, responses and file contents never leave. Only token counts, model, speed and session metadata cross to the team side: a Go API, Neon Postgres, and a React dashboard."
      >
        <div className="st-zone st-zone--local">
          <Meta>Your machine</Meta>
          <div className="st-flow">
            <div className="st-node">
              Session transcripts<small>Claude Code, local</small>
            </div>
            <i className="st-wire" />
            <div className="st-node st-node--lit">
              cctrack<small>Rust CLI</small>
            </div>
          </div>
          <ul className="st-pay st-pay--kept">
            <li>never leaves</li>
            <li>prompts</li>
            <li>responses</li>
            <li>file contents</li>
          </ul>
        </div>
        <div className="st-zone st-zone--remote">
          <div className="st-zone-top">
            <Meta>Shared with the team</Meta>
            <Meta>4 release binaries · SHA-256</Meta>
          </div>
          <div className="st-flow">
            <i className="st-wire" style={at("30%")} />
            <div className="st-node">
              Go API<small>Google OAuth</small>
            </div>
            <i className="st-wire" style={at("60%")} />
            <div className="st-node">
              Postgres<small>Neon</small>
            </div>
            <i className="st-wire" style={at("45%")} />
            <div className="st-node">
              Dashboard<small>React</small>
            </div>
          </div>
          <ul className="st-pay">
            <li>uploaded each turn</li>
            <li>token counts</li>
            <li>model</li>
            <li>speed</li>
            <li>session metadata</li>
          </ul>
        </div>
        <span className="st-cross" aria-hidden="true">
          only counts cross
        </span>
      </div>
    </Still>
  );
}
