import { useId, type ReactNode } from "react";
import { lookOfProject } from "@/content/wiki";
import { Icon } from "@/components/ui/Icon";

/**
 * Project covers: each one is a schematic of what the project does, drawn
 * in its hue. They are diagrams, not data: none shows a number. A project
 * without a drawing here gets its glyph on a dotted field.
 *
 * To add one: write a component that returns the <svg> contents for a
 * 720×180 canvas using the classes c0–c3 (fills), s1–s3 (strokes) and sh
 * (sheet), then register it in DRAWINGS.
 */
type Drawing = (props: { uid: string }) => ReactNode;

/** semantic-cache: one contiguous block of memory cells, scanned in order; the head is part-way through. */
const Cells: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-a`} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect className="c1" x="2" y="2" width="16" height="16" rx="3.5" />
      </pattern>
      <pattern id={`${uid}-b`} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect className="c2" x="2" y="2" width="16" height="16" rx="3.5" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-a)`} />
    <rect width="720" height="80" fill={`url(#${uid}-b)`} />
    <rect y="80" width="380" height="20" fill={`url(#${uid}-b)`} />
    <rect className="c3" x="382" y="82" width="16" height="16" rx="3.5" />
    <rect className="s3" x="378.5" y="78.5" width="23" height="23" rx="6" strokeWidth="1.5" opacity=".45" />
  </>
);

/** claude-tracker: transcripts → cctrack → API → Postgres → dashboard. */
const Pipeline: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-d`} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle className="c1" cx="9" cy="9" r="1.6" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-d)`} />
    <path className="s2" d="M0 90h720" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
    <g transform="translate(360 90) scale(.82) translate(-373 -90)">
      <path className="s2" d="M214 90h34M304 90h34M394 90h34M484 90h34" strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(160 62)">
        <rect className="sh" width="46" height="56" rx="7" />
        <rect className="s2" x=".75" y=".75" width="44.5" height="54.5" rx="6.5" strokeWidth="1.5" />
        <path className="s2" d="M10 16h26M10 26h18M10 36h24M10 46h12" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="translate(252 66)">
        <rect className="c3" width="48" height="48" rx="12" />
        <path className="s0" d="m15 18 8 6-8 6M27 31h8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(342 66)">
        <rect className="sh" width="48" height="48" rx="24" />
        <circle className="s2" cx="24" cy="24" r="23.25" strokeWidth="1.5" />
        <path className="s3" d="M15 24h18M27 18l6 6-6 6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(434 64)">
        <path className="sh" d="M2 9c0-4 9-7 21-7s21 3 21 7v34c0 4-9 7-21 7S2 47 2 43z" />
        <path
          className="s2"
          d="M2 9c0 4 9 7 21 7s21-3 21-7M2 9c0-4 9-7 21-7s21 3 21 7v34c0 4-9 7-21 7S2 47 2 43zM2 26c0 4 9 7 21 7s21-3 21-7"
          strokeWidth="1.5"
        />
      </g>
      <g transform="translate(522 62)">
        <rect className="sh" width="64" height="56" rx="8" />
        <rect className="s2" x=".75" y=".75" width="62.5" height="54.5" rx="7.5" strokeWidth="1.5" />
        <path className="s2" d="M1 13h62" strokeWidth="1.5" />
        <rect className="c2" x="11" y="34" width="7" height="13" rx="2" />
        <rect className="c3" x="23" y="24" width="7" height="23" rx="2" />
        <rect className="c2" x="35" y="30" width="7" height="17" rx="2" />
        <rect className="c2" x="47" y="21" width="7" height="26" rx="2" />
      </g>
    </g>
  </>
);

/** BITS fest backend: an entry code on a field of the same modules. Schematic; it does not scan. */
const Entry: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-q`} width="70" height="70" patternUnits="userSpaceOnUse">
        <path
          className="c1"
          d="M0 0h10v10H0zM20 0h20v10H20zM50 10h10v10H50zM10 20h10v20H10zM30 20h10v10H30zM40 30h20v10H40zM0 50h10v10H0zM20 40h10v20H20zM40 50h10v10H40zM60 50h10v20H60zM30 60h10v10H30z"
        />
      </pattern>
      <pattern id={`${uid}-r`} width="110" height="50" patternUnits="userSpaceOnUse">
        <path
          className="c1"
          d="M10 10h10v10H10zM40 0h10v10H40zM70 20h20v10H70zM100 10h10v10h-10zM50 30h10v10H50zM0 40h10v10H0zM30 40h10v10H30zM90 40h10v10H90z"
        />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-q)`} />
    <rect width="720" height="180" fill={`url(#${uid}-r)`} />
    <g transform="translate(300 30)">
      <rect className="sh" x="-12" y="-12" width="144" height="144" rx="14" />
      <path className="c3" d="M0 0h40v40H0zM80 0h40v40H80zM0 80h40v40H0z" />
      <path className="sh" d="M10 10h20v20H10zM90 10h20v20H90zM10 90h20v20H10z" />
      <path className="c3" d="M16 16h8v8h-8zM96 16h8v8h-8zM16 96h8v8h-8z" />
      <path
        className="c2"
        d="M50 0h10v10H50zM60 10h10v20H60zM50 30h10v10H50zM0 50h20v10H0zM30 50h10v10H30zM50 50h20v10H50zM80 50h10v10H80zM100 50h20v10h-20zM60 60h10v20H60zM90 70h10v10H90zM50 80h10v10H50zM70 90h20v10H70zM110 80h10v20h-10zM50 100h10v20H50zM80 110h20v10H80zM100 100h10v10h-10zM20 60h10v10H20zM110 60h10v10h-10z"
      />
    </g>
  </>
);

const DRAWINGS: Record<string, Drawing> = {
  "claude-tracker": Pipeline,
  "semantic-cache": Cells,
  "bits-fest-backend": Entry,
};

/** What each drawing shows, for a page cover's label and caption. */
export const coverCaption: Record<string, string> = {
  "claude-tracker": "Transcripts, the cctrack CLI, the API, Postgres and the dashboard, in order",
  "semantic-cache": "One contiguous block of memory cells, scanned in order",
  "bits-fest-backend": "A QR entry code, drawn as a schematic",
};

/**
 * The cover art for a project, to put inside a card or a <Cover>. It is
 * decorative here (aria-hidden); the element that wraps it carries the
 * label.
 */
export function ProjectCover({ slug }: { slug: string }) {
  const uid = `cv${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { hue, icon } = lookOfProject(slug);
  const Drawing = DRAWINGS[slug];
  return (
    <span className={`cv-art h-${hue}`} aria-hidden="true">
      <svg viewBox="0 0 720 180" preserveAspectRatio="xMidYMid slice" focusable="false">
        <rect className="c0" width="720" height="180" />
        {Drawing ? (
          <Drawing uid={uid} />
        ) : (
          <>
            <defs>
              <pattern id={`${uid}-f`} width="18" height="18" patternUnits="userSpaceOnUse">
                <circle className="c1" cx="9" cy="9" r="1.6" />
              </pattern>
            </defs>
            <rect width="720" height="180" fill={`url(#${uid}-f)`} />
          </>
        )}
      </svg>
      {!Drawing && (
        <span className="cv-glyph">
          <Icon name={icon} size={30} />
        </span>
      )}
    </span>
  );
}
