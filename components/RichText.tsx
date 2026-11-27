/** Renders copy from config.ts, turning `backticked` spans into inline code. */
export default function RichText({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>
      )}
    </>
  );
}
