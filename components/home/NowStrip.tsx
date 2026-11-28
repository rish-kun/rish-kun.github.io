import { now } from "@/content/site";
import { Grid, Meta, Wrap } from "@/components/ui";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function monthLabel(ym: string): string {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

/** What I'm doing at the moment, dated so it can go stale honestly. */
export function NowStrip() {
  return (
    <section className="now" aria-labelledby="now-h">
      <Wrap>
        <Grid>
          <Meta as="h2" id="now-h" className="now-label">
            Now, {monthLabel(now.updated)}
          </Meta>
          <ol>
            {now.items.map((item) => (
              <li key={item.title}>
                <Meta>{item.label}</Meta>
                <strong>{item.title}</strong>
                {item.text}
              </li>
            ))}
          </ol>
        </Grid>
      </Wrap>
    </section>
  );
}
