import { BUTI, arch, flower, stampGrid } from "../art";
import { Head, Plate, R, Spread, at } from "../kit";

const { w: W, h: H } = R.homes;

const A = { x: 660, y: 640, w: 330, h: 350 };
const archD = arch(A.x, A.y, A.w, A.h, 170, 4);
const butis = stampGrid(70, 612, 580, 300, 84, 21);
const LOOP_ST = [
  [640, 250],
  [760, 210],
  [900, 210],
  [990, 290],
  [990, 400],
  [900, 470],
  [760, 470],
  [640, 400],
];

export default function Homes() {
  return (
    <Spread id="homes" label="Two homes: Tokyo and Pilani">
      <Plate ink="y" w={W} h={H}>
        <circle cx="820" cy="340" r="150" />
        <rect x="60" y="600" width="980" height="410" />
        <path className="ko" d={`${archD}Z`} />
        <circle cx={A.x + A.w / 2} cy={A.y + 210} r="92" />
      </Plate>
      <Plate ink="p" w={W} h={H}>
        <text className="d" x="64" y="330" fontSize="200">
          東京
        </text>
        {/* a loop line, the shape of the one that circles the city */}
        <path className="ln" strokeWidth="18" d="M700 210H930Q990 210 990 270V410Q990 470 930 470H700Q640 470 640 410V270Q640 210 700 210Z" />
        {butis.map((b, i) => (
          <path key={i} d={BUTI} transform={`translate(${b.x} ${b.y}) rotate(${b.r}) scale(.58)`} />
        ))}
        <rect x="60" y="930" width="980" height="80" className="ko" />
        <rect x="60" y="930" width="980" height="80" fill="url(#leher-p)" />
        <path className="ko" d={`${archD}Z`} />
        <path d={flower(70, 12, 0.2)} transform={`translate(${A.x + A.w / 2} ${A.y + 210})`} />
      </Plate>
      <Plate ink="t" w={W} h={H}>
        <rect x="60" y="430" width="980" height="130" fill="url(#sei-t)" />
        <path className="ln" strokeWidth="6" d="M60 430H1040M60 560H1040" />
        {LOOP_ST.map(([x, y], i) => (
          <circle key={i} className="st" cx={x} cy={y} r="13" strokeWidth="6" />
        ))}
        <path className="ln" strokeWidth="9" strokeLinejoin="round" d={archD} />
        <path className="ln" strokeWidth="6" d="M60 600H1040V1010H60Z" />
      </Plate>

      <div className="tx">
        <Head no="04" title="Two homes" jp="ふたつの故郷" hi="दो घर" w={W - 120} />

        <p className="place" style={at(64, 150)}>
          Tokyo
        </p>
        <p className="slip slip-s" style={at(80, 356, 420, undefined, -1.5)}>
          I grew up in Tokyo. My family is still there.
        </p>

        <p className="deva homes-deva" lang="hi" style={at(84, 640)}>
          पिलानी
        </p>
        <p className="slip slip-s" style={at(84, 836, 500, undefined, 1.2)}>
          Now I’m in Rajasthan, studying computer science at BITS Pilani, 2024 to 2028.
        </p>

        <div className="col" style={at(60, 1040, 470)}>
          <p>
            On campus I run the backend infrastructure for our cultural and tech fests through the Department of Visual
            Media, and I work on the university’s own systems: hostel allocation, the student welfare portal, the ERP
            and its complaints workflow.
          </p>
          <p>
            I like systems you can verify from code and tests: explicit memory and cost budgets, checksummed
            persistence, reproducible benchmarks, hard-negative evals.
          </p>
          <p className="fine">
            ※ Away from the keyboard: running and the gym, cooking, planning trips, digging for new music, and hunting
            deals on gadgets and clothes.
          </p>
        </div>

        <div className="col xp" style={at(580, 1040, 460)}>
          <p>
            <b>Vitalize Healthcare</b> · intern, May to Jul 2026
            <br />I built the backend in a NestJS monorepo on a FHIR-compliant schema and connected it to India’s ABDM
            network as a Unified Health Interface node.
          </p>
          <p>
            <b>CoSTAAn, APOGEE ’27</b> · May 2026 to now
            <br />
            One of 9 elected from 1,100+ batchmates. I coordinate 70+ student bodies and lead a 50-member product and
            design team.
          </p>
          <p>
            <b>The Wall Street Club</b> · senior analyst, Sep 2024 to now
            <br />I connected a Singapore quant firm through a Redis Streams pipeline for live strategies, and built the
            club’s website, recruitment platform and investing tracker.
          </p>
        </div>
      </div>
    </Spread>
  );
}
