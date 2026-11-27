// Narrow-screen versions of the two architecture figures: the same paths as
// the SVG sketches in Figures.tsx, set as a vertical flow of HTML boxes so the
// labels stay at reading size on a phone. Styles: .flow-* in globals.css.

type Step = { title: string; text?: string; exit?: string };

function Box({ title, text, exit }: Step) {
  return (
    <li className="flow-step">
      <span className="flow-title">{title}</span>
      {text && <span className="flow-text">{text}</span>}
      {exit && <span className="flow-exit">{exit}</span>}
    </li>
  );
}

function Link({ label, accent, dashed }: { label?: string; accent?: boolean; dashed?: boolean }) {
  const cls = ["flow-link", accent && "accent", dashed && "dashed"].filter(Boolean).join(" ");
  return (
    <li className={cls}>
      <span className="visually-hidden">then </span>
      {label}
    </li>
  );
}

export function TrackerFlow() {
  return (
    <ol className="flow" aria-label="claude-tracker data flow">
      <li className="flow-bound">
        <span className="flow-bound-label">On your machine</span>
        <ol>
          <Box title="Claude Code session" text="Transcripts on disk." />
          <Link label="after every turn, via the plugin" />
          <Box
            title="cctrack (Rust CLI)"
            text="Parses transcripts locally."
            exit="Prompts, responses and file contents stay here."
          />
        </ol>
      </li>
      <Link accent label="token counts, model usage, speed, session metadata" />
      <Box title="Go API" text="Google OAuth, allowed domains or emails." />
      <Link />
      <li className="flow-pair">
        <ol>
          <Box title="Neon Postgres" text="Stores usage." />
          <Box title="React dashboard" text="Admin approves and revokes device keys." />
        </ol>
      </li>
    </ol>
  );
}

export function CacheFlow() {
  return (
    <ol className="flow" aria-label="semantic-cache lookup path">
      <Box title="Prompt" />
      <Link />
      <Box
        title="Exact index"
        text="Normalized exact match."
        exit="Hit: return the cached response."
      />
      <Link label="miss" />
      <Box
        title="FlatVectorStore scan"
        text="NEON / AVX2 dot product over one contiguous std::vector<float>."
        exit="Above threshold: return the cached response."
      />
      <Link label="miss" />
      <Box title="LLM API" text="OpenAI-compatible." />
      <Link />
      <Box
        title="Insert under budget"
        text="Memory cap, GDS eviction by latency and token count."
      />
      <Link dashed label="persisted" />
      <Box title="Snapshot" text="CRC-32, temp file, flush/sync, atomic rename." />
    </ol>
  );
}
