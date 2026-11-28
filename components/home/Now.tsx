import { home, timelineUrl } from "@/content/site";
import { OpenerSection, RichText } from "@/components/ui";
import { bundledTimeline, lastMonths, monthTotals } from "@/lib/timeline";
import { CommitLedger } from "./CommitLedger";
import s from "./home.module.css";

export function Now({ number }: { number: string }) {
  const bars = lastMonths(monthTotals(bundledTimeline), 8);
  return (
    <OpenerSection id="now" number={number} label={home.sections.now.label}
      title={<RichText>{home.sections.now.title}</RichText>} note={home.sections.now.note}>
      <div className={s.now}>
        <ul className={s.nowList}>
          {home.now.map((item) => (
            <li key={item.verb} className={s.nowItem}>
              <span className={s.nowVerb}>{item.verb}</span>
              <p className={s.nowText}>{item.text}</p>
            </li>
          ))}
        </ul>
        <div className={s.ledgerCol}>
          <CommitLedger initial={bars} src={timelineUrl} />
        </div>
      </div>
    </OpenerSection>
  );
}
