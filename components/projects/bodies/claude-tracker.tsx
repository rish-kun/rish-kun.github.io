import { IngestExhibit } from "@/components/exhibits";
import { Mark, Note } from "@/components/ui";
import {
  ProxyConnectExhibit,
  ReleaseExhibits,
  SourceFilesExhibit,
  TrackerFlowExhibit,
  TrackerLayoutExhibit,
} from "../exhibits";
import { Decision, Step, Steps } from "../parts";
import { at } from "../sources";
import type { Part, RowBody } from "./index";

/** The exhibit beside the title is the real request schema of `POST /api/ingest`. */
export const HeadPane: Part = () => <IngestExhibit sessions />;

export const Opening: Part = () => (
  <Decision
    constraint="The team needs usage per person, but the transcripts that hold it also hold everyone’s prompts and code."
    choice="Parse the transcripts on each machine in the Rust CLI, and send the Go API usage counts and session metadata only."
    evidence={
      <>
        The upload is token counts, model, speed and session metadata, plus an optional 1–2 line summary. Raw prompts,
        responses and file contents <Mark to="ct-nofield">never leave the machine</Mark>. One limit: plan-limit
        percentages come from an undocumented local file that may be missing.
      </>
    }
    links={[
      { label: "What is collected", href: at.collected },
      { label: "The data flow", href: "#how-it-works" },
    ]}
  />
);

function Overview() {
  return (
    <>
      <p>
        claude-tracker records Claude Code usage per person, device and session, and shows it on a dashboard. It has
        four parts: a Rust CLI called <code>cctrack</code> on each developer’s machine, a Claude Code plugin that runs
        it, a Go API with Postgres behind it, and a React dashboard. Once the plugin is on, Claude Code refuses to work
        until <code>cctrack login</code> has succeeded, and usage uploads after every turn, so nobody has to remember
        to report anything.
      </p>
      <p>
        The rule I held to is that the work itself stays local. Usage counts and session metadata are uploaded; raw
        prompts, responses and file contents never leave the machine.
      </p>
    </>
  );
}

function How() {
  return (
    <>
      <Steps label="How claude-tracker works, step by step">
        <Step title="The plugin gates the session" to="ct-s1">
          The Claude Code plugin is a set of hooks and a skill. At the start of a session it checks that this machine
          is signed in, and it runs the CLI again after every turn.
        </Step>
        <Step title="cctrack reads the transcripts" to="ct-s2">
          For each assistant response it takes the session id, message id, model, timestamp, token counts (input,
          output, cache writes, cache reads), speed, and whether a subagent produced it.
        </Step>
        <Step title="Usage counts and session metadata are uploaded" to="ct-s3">
          Per session it adds the working directory, git branch, device hostname and the session’s short title (the
          one Claude Code generated or one set with <code>/rename</code>), and optionally a 1–2 line summary written
          by a Haiku subagent. Raw prompts, responses and file contents stay local.
        </Step>
        <Step title="The API checks who is asking" to="ct-s4">
          Sign-in is Google OAuth, limited to configured Workspace domains or individual addresses on an allowlist.
          The server refuses to start if neither list is set, so it can’t be left open by accident.
        </Step>
        <Step title="The dashboard shows it" to="ct-s5">
          Everyone sees their own usage; admins see the whole team. Revoking a CLI token on the Settings page takes
          effect at once: the server rejects the token, and that person’s Claude Code is blocked from the next session
          start or the next sync, whichever comes first.
        </Step>
      </Steps>

      <Note title="One honest gap">
        Plan-limit percentages come from Claude Code’s cached utilisation in a local file. That file is undocumented
        and may be missing, so the dashboard can’t promise that number.
      </Note>
    </>
  );
}

function Pools() {
  return (
    <>
      <p>
        Some teams run Claude Code through a CLIProxyAPI pool, locally or over Tailscale. In that case usage is
        credited to the pool account that served each request, read from the proxy’s log, not to the account the
        developer is signed in with.
      </p>
      <p>
        A teammate on the tailnet asks for access with <code>cctrack proxy connect</code>, which requests one key for
        that device. The admin approves or revokes it from the dashboard, and a key only works while its owner is
        signed in to cctrack on at least one device.
      </p>
    </>
  );
}

function Releases() {
  return (
    <>
      <p>
        Pushing a <code>cli-v*</code> tag builds <Mark to="ct-rel">four binaries</Mark>, each with a SHA-256 checksum
        file beside it.
      </p>
      <p>
        When a new release is out, the server answers older CLIs with{" "}
        <Mark to="ct-426">426 Upgrade Required</Mark>. Their usage is held back, not lost, and uploads after the
        update.
      </p>

      <h3 id="tests">Tests</h3>
      <p>
        CI runs all four components on every push and pull request: Go tests against Postgres 17,{" "}
        <code>cargo test --locked</code> for the CLI, TypeScript, Vitest and a Vite build for the dashboard, and the
        plugin’s own tests.
      </p>
    </>
  );
}

export const rows: Record<string, RowBody> = {
  overview: { Prose: Overview, Pane: TrackerLayoutExhibit },
  "how-it-works": { Prose: How, Pane: TrackerFlowExhibit },
  "shared-pools": { Prose: Pools, Pane: ProxyConnectExhibit },
  releases: { Prose: Releases, Pane: ReleaseExhibits },
};

/** Beside the Numbers table: the files those numbers come from. */
export const NumbersPane: Part = ({ project }) => <SourceFilesExhibit project={project} />;
