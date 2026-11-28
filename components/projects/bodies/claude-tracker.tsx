import { Icon, Note, Table } from "@/components/ui";
import { Figure, Join, Node, Step, Steps } from "../parts";

export function Overview() {
  return (
    <>
      <p>
        claude-tracker records Claude Code usage per person, device and session, and shows it on a dashboard. It has
        four parts: a Rust CLI called <code>cctrack</code> on each developer’s machine, a Claude Code plugin that runs
        it, a Go API with Postgres behind it, and a React dashboard. Once the plugin is on, Claude Code refuses to
        work until <code>cctrack login</code> has succeeded, and usage uploads after every turn, so nobody has to
        remember to report anything.
      </p>
      <p>
        The rule I held to is that the work itself stays local. Usage counts and session metadata are uploaded; raw
        prompts, responses and file contents never leave the machine.
      </p>
    </>
  );
}

function Diagram() {
  return (
    <Figure
      label="How usage gets from a developer’s machine to the dashboard"
      caption={
        <>
          <b>What crosses the wire.</b> Usage counts and session metadata are uploaded, plus an optional 1–2 line
          summary. Raw prompts, responses and file contents stay local. The numbers match the steps below.
        </>
      }
    >
      <div className="pj-ct">
        <div className="pj-lane">
          <p className="pj-lane-h">On each developer’s machine</p>
          <Node n={1} title="Claude Code + plugin">
            Hooks gate the session on login and run the CLI after every turn
          </Node>
          <Join>writes</Join>
          <Node title="Session transcripts">Local files</Node>
          <Join>parsed by</Join>
          <Node n={2} title="cctrack">
            Rust CLI, one self-contained binary
          </Node>
          <div className="pj-keep">
            <Icon name="lock" size={14} />
            <span>
              <b>Never leaves</b>
              Raw prompts, responses, file contents
            </span>
          </div>
        </div>

        <div className="pj-wire">
          <span className="pj-wire-l">
            <span className="pj-n">
              <span className="sr-only">Step </span>3
            </span>
            HTTPS upload
          </span>
          <span className="pj-wire-line" aria-hidden="true" />
          <ul>
            <li>Token counts</li>
            <li>Model and speed</li>
            <li>Session metadata</li>
            <li>Optional 1–2 line summary</li>
          </ul>
        </div>

        <div className="pj-lane">
          <p className="pj-lane-h">Deployed once</p>
          <Node n={4} title="Go API">
            <span className="m">/api/*</span>, Google sign-in from allowed domains only
          </Node>
          <Join>stores</Join>
          <Node title="Neon Postgres">Usage per response and per session</Node>
          <Join>read by</Join>
          <Node n={5} title="React dashboard">
            Your usage; admins see everyone’s and can revoke a token
          </Node>
        </div>
      </div>
    </Figure>
  );
}

export function How() {
  return (
    <>
      <Diagram />
      <Steps label="How claude-tracker works, step by step">
        <Step title="The plugin gates the session">
          The Claude Code plugin is a set of hooks and a skill. At the start of a session it checks that this machine
          is signed in, and it runs the CLI again after every turn.
        </Step>
        <Step title="cctrack reads the transcripts">
          For each assistant response it takes the session id, message id, model, timestamp, token counts (input,
          output, cache writes, cache reads), speed, and whether a subagent produced it.
        </Step>
        <Step title="Usage counts and session metadata are uploaded">
          Per session it adds the working directory, git branch, device hostname and the session’s short title (the
          one Claude Code generated or one set with <code>/rename</code>), and optionally a 1–2 line summary written
          by a Haiku subagent. Raw prompts, responses and file contents stay local.
        </Step>
        <Step title="The API checks who is asking">
          Sign-in is Google OAuth, limited to configured Workspace domains or individual addresses on an allowlist.
          The server refuses to start if neither list is set, so it can’t be left open by accident.
        </Step>
        <Step title="The dashboard shows it">
          Everyone sees their own usage; admins see the whole team. Revoking a CLI token on the Settings page takes
          effect at once: the server rejects the token, and that person’s Claude Code is blocked from the next session
          start or the next sync, whichever comes first.
        </Step>
      </Steps>

      <h3 id="shared-pools">Shared account pools</h3>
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

      <h3 id="releases">Releases and old clients</h3>
      <p>
        Pushing a <code>cli-v*</code> tag builds four binaries, each with a SHA-256 checksum file beside it:
      </p>
      <Table stack label="Release binaries">
        <thead>
          <tr>
            <th scope="col">Machine</th>
            <th scope="col">Target</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">macOS, Apple silicon</th>
            <td className="mono" data-label="Target">aarch64-apple-darwin</td>
          </tr>
          <tr>
            <th scope="row">macOS, Intel</th>
            <td className="mono" data-label="Target">x86_64-apple-darwin</td>
          </tr>
          <tr>
            <th scope="row">Linux x86_64, static</th>
            <td className="mono" data-label="Target">x86_64-unknown-linux-musl</td>
          </tr>
          <tr>
            <th scope="row">Linux arm64, static</th>
            <td className="mono" data-label="Target">aarch64-unknown-linux-musl</td>
          </tr>
        </tbody>
      </Table>
      <p>
        When a new release is out, the server answers older CLIs with <code>426 Upgrade Required</code>. Their usage
        is held back, not lost, and uploads after the update.
      </p>

      <h3 id="tests">Tests</h3>
      <p>
        CI runs all four components on every push and pull request: Go tests against Postgres 17,{" "}
        <code>cargo test --locked</code> for the CLI, TypeScript, Vitest and a Vite build for the dashboard, and the
        plugin’s own tests.
      </p>

      <Note title="One honest gap">
        Plan-limit percentages come from Claude Code’s cached utilisation in a local file. That file is undocumented
        and may be missing, so the dashboard can’t promise that number.
      </Note>
    </>
  );
}
