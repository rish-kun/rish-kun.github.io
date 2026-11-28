import { Section, SectionHeader } from "@/components/ui";
import { TrackerCard } from "@/components/stage";
import { Flow, type FlowStep } from "../Flow";
import { Block, DataTable, InterfaceStage } from "../Parts";

/* Every statement below is from the copy doc's claude-tracker entry or the repository README. */

const path: FlowStep[] = [
  {
    title: "A turn ends",
    sub: "Claude Code plugin hook",
    exit: { when: "Not signed in", then: "The plugin gates session work until login." },
  },
  { title: "cctrack parses", sub: "local session transcripts", lit: true },
  { title: "Upload", sub: "counts and metadata only" },
  {
    title: "Go API",
    sub: "Google OAuth, allowlist",
    boundary: "leaves the machine",
    exit: { when: "Older CLI", then: "426 Upgrade Required. Usage is held locally until the CLI is updated." },
  },
  { title: "Postgres", sub: "Neon" },
  {
    title: "Dashboard",
    sub: "React, admin view",
    exit: { when: "Admin", then: "Approves and revokes per-device keys. Token revocation is instant." },
  },
];

const parts = [
  ["apps/cli", "Rust CLI (cctrack)", "Google login, transcript parsing, upload", "cargo test --locked"],
  ["apps/server", "Go API (/api/*)", "Auth, storage in Postgres", "Go tests against Postgres 17"],
  ["apps/web", "Vite + React", "Dashboards", "TypeScript, Vitest, Vite"],
  ["plugin/cctrack", "Claude Code plugin", "Hooks and a skill: gates work on login, uploads usage", "Plugin tests"],
];

export function ClaudeTrackerExtras() {
  return (
    <>
      <Section labelledBy="path-h" flush>
        <SectionHeader
          id="path-h"
          label="One turn"
          lead="From a finished turn to the team dashboard,"
          rest="and where it can be refused."
          copy="Everything before the boundary runs on the person’s own machine. Only counts and session metadata cross it."
        />
        <Flow tone="warm" label="cctrack · one turn" note="an exit is a refusal or an admin action" steps={path} className="reveal" />

        <Block label="Four components" wide className="pj-gap">
          <DataTable
            caption="The repository’s four parts, and the check CI runs for each on every push and pull request."
            head={["Path", "What it is", "What it does", "CI"]}
            rows={parts}
          />
          <p className="pj-note">
            The API contract lives in api/openapi.yaml. Releases publish four macOS and Linux musl binaries with SHA-256
            checksums.
          </p>
        </Block>
      </Section>

      <Section labelledBy="ui-h" flush>
        <SectionHeader
          id="ui-h"
          label="The team view"
          lead="What the shared side sees."
          copy="The card from the home page, with what is real and what is sample data."
        />
        <InterfaceStage
          caption="An illustration of the team usage view, not a screenshot. Sample data."
          notes={[
            {
              label: "Real",
              text: "The four things uploaded: token counts, model usage, speed and session metadata.",
            },
            { label: "Sample", text: "The names, session counts, percentages and model split." },
            { label: "Never uploaded", text: "Prompts, responses and file contents." },
          ]}
        >
          <TrackerCard />
        </InterfaceStage>
      </Section>
    </>
  );
}
