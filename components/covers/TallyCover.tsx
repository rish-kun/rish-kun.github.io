import { Cover } from "@/components/ui/Cover";

/** Numbers' cover: one tally mark per row in the database, in fives. */
export function TallyCover({ count }: { count: number }) {
  const groups = Math.ceil(count / 5);
  return (
    <Cover hue="grey" label={`${count} tally marks, one for each sourced number on this site.`} note={`One mark per row: ${count}`}>
      <div className="cv-tally" aria-hidden="true">
        {Array.from({ length: groups }, (_, g) => {
          const n = Math.min(5, count - g * 5);
          return (
            <svg key={g} viewBox="0 0 44 44" width="44" height="44">
              {Array.from({ length: Math.min(4, n) }, (_, i) => (
                <path key={i} d={`M${8 + i * 9} 7v30`} />
              ))}
              {n === 5 && <path d="M3 33 41 11" />}
            </svg>
          );
        })}
      </div>
    </Cover>
  );
}
