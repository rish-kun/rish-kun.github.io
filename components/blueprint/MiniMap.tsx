"use client";

import { Fragment, useId, useState } from "react";
import { IntentLink } from "@/components/ui/IntentLink";
import { Icon } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import type { MapKind, MapLane } from "@/lib/blueprint/map";

/**
 * The work map where the full drawing doesn't fit (phones). The three lanes
 * fold down to three boxes in a row; opening one lists what is in it, each
 * with its line and its links written out, since there is no hover here.
 */
export function MiniMap({ lanes }: { lanes: MapLane[] }) {
  const id = useId();
  const [open, setOpen] = useState<MapKind | null>(null);
  // Roles, then projects, then research: the order the full drawing's links run in. The joins between them are
  // neutral; the actual links are written out in each opened list.
  const order: MapKind[] = ["role", "project", "research"];
  const shown = order.map((k) => lanes.find((l) => l.kind === k)!).filter(Boolean);
  const lane = shown.find((l) => l.kind === open);

  return (
    <div className="bp-mini">
      <div className="bp-mini-row">
        {shown.map((l, i) => (
          <Fragment key={l.kind}>
            {i > 0 && <span className="bp-mini-join" aria-hidden="true" />}
            <button
              type="button"
              className="bp-mini-lane"
              aria-expanded={open === l.kind}
              aria-controls={`${id}-panel`}
              onClick={() => setOpen((v) => (v === l.kind ? null : l.kind))}
            >
              <Icon name={l.icon} size={14} />
              <span>{l.title}</span>
              <span className="num" aria-label={`${l.nodes.length} in total`}>
                {l.nodes.length}
              </span>
              <Icon name="chev" size={12} className="bp-mini-chev" />
            </button>
          </Fragment>
        ))}
      </div>

      <div className="bp-mini-panel" id={`${id}-panel`} hidden={!lane}>
        {lane && (
          <ul aria-label={lane.title}>
            {lane.nodes.map((n) => (
              <li key={n.id}>
                <PageIcon icon={n.icon} hue={n.hue} size="sm" />
                <div>
                  <p className="bp-mini-t">
                    <IntentLink href={n.href} className="bp-mini-link">
                      {n.title}
                    </IntentLink>
                    <span className="bp-mini-m">{n.meta.slice(1).join(" · ")}</span>
                  </p>
                  <p className="bp-mini-s">{n.line}</p>
                  {n.traces.map((t) => (
                    <p key={t.id} className="bp-mini-tr">
                      <Icon name="arrow" size={11} /> {t.verb}{" "}
                      <IntentLink href={t.href} className="lnk">
                        {t.short}
                      </IntentLink>
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
