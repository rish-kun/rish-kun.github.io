import { Across, Diagram, Down, Node } from "./parts";

/** Where the data goes: what stays on a developer's machine and what crosses to the server. */
export function ClaudeTrackerDiagram() {
  return (
    <Diagram
      summary="On each developer's machine, Claude Code's plugin hooks run the cctrack command line tool at session start and after every turn. The tool reads the local session transcripts and uploads only token counts, model usage, speed and session metadata to a Go API, which stores them in Neon Postgres. A React dashboard reads from the API. Prompts, responses and file contents stay on the machine."
      caption={
        <>
          <b className="font-medium text-ink-2">Figure 1.</b> The path of one turn. The dashed outline is a developer’s
          machine; the only thing that crosses it is a set of counts.
        </>
      }
    >
      {/* The machine */}
      <div className="rounded border border-dashed border-rule-2 p-4 sm:p-5">
        <p className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 text-[13px] leading-5 text-ink-2">
          <span className="font-medium text-ink">Each developer’s machine</span>
          <span>installed per machine</span>
        </p>
        <div className="grid gap-x-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
          <div>
            <Node name="Claude Code" tech="session">
              Writes the session transcript to local disk.
            </Node>
            <Down>hooks fire at session start and after every turn</Down>
            <Node name="cctrack plugin" tech="hooks + skill">
              Gates session work on an active login, then runs the CLI.
            </Node>
            <Down>runs</Down>
            <Node name="cctrack" tech="Rust CLI">
              Parses the transcripts here and keeps only the counts.
            </Node>
          </div>
          <div className="mt-4 self-end border-l border-rule-2 pl-4 sm:mt-0">
            <p className="text-[13px] font-medium leading-5 text-ink">Never leaves</p>
            <ul role="list" className="mt-1 text-[13px] leading-5 text-ink-2">
              <li>Prompts</li>
              <li>Responses</li>
              <li>File contents</li>
            </ul>
          </div>
        </div>
      </div>

      <Down strong className="ml-[41px] sm:ml-[45px]">
        Uploads token counts, model usage, speed and session metadata
      </Down>

      {/* The server */}
      <div className="rounded border border-rule-2 p-4 sm:p-5">
        <p className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 text-[13px] leading-5 text-ink-2">
          <span className="font-medium text-ink">Server and dashboard</span>
          <span>deployed once</span>
        </p>
        <div className="grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Node name="Go API" tech="/api/*">
            Google OAuth for allowed domains and emails. Answers 426 to older CLIs.
          </Node>
          <Across>stores</Across>
          <Node name="Neon Postgres">Stores what the CLI uploads.</Node>
        </div>
        <Down>serves</Down>
        <Node name="Dashboard" tech="Vite + React">
          Team usage for admins, device key approval, token revocation.
        </Node>
      </div>
    </Diagram>
  );
}
