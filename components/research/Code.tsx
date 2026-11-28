/**
 * A code block. Pass the code as a template string; comment lines (and
 * trailing `  # comments`) are set in the quiet tone.
 *
 *   <Code label="shell">{`
 *   # replay offline
 *   ./build/llmcache_eval
 *   `}</Code>
 */
export function Code({ label, children }: { label?: string; children: string }) {
  const lines = children.replace(/^\n+|\s+$/g, "").split("\n");
  return (
    <pre className="my-6" tabIndex={0} aria-label={label ? `Code: ${label}` : "Code"}>
      {label ? <span className="mb-2 block select-none text-mono text-ink-3">{label}</span> : null}
      <code>
        {lines.map((line, i) => {
          const at = line.search(/(^\s*|\s{2,})#/);
          const code = at < 0 ? line : line.slice(0, at);
          const comment = at < 0 ? "" : line.slice(at);
          return (
            <span key={i}>
              {code}
              {comment ? <span className="text-ink-3">{comment}</span> : null}
              {"\n"}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
