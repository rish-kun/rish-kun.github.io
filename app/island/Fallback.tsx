/** The painted still that shows before (or instead of) the 3D world. */
export default function Fallback() {
  const isle = (x: number, y: number, w: number, d: number) =>
    `M${x - w} ${y} Q${x} ${y - w * 0.16} ${x + w} ${y} L${x + w * 0.86} ${y + d * 0.16} L${x + w * 0.62} ${y + d * 0.42} L${x + w * 0.4} ${y + d * 0.5} L${x + w * 0.22} ${y + d * 0.82} L${x + w * 0.02} ${y + d} L${x - w * 0.2} ${y + d * 0.7} L${x - w * 0.46} ${y + d * 0.56} L${x - w * 0.7} ${y + d * 0.3} Z`;
  const cap = (x: number, y: number, w: number) =>
    `M${x - w} ${y} Q${x} ${y - w * 0.16} ${x + w} ${y} Q${x + w * 0.9} ${y + w * 0.09} ${x + w * 0.6} ${y + w * 0.1} Q${x} ${y + w * 0.16} ${x - w * 0.6} ${y + w * 0.1} Q${x - w * 0.92} ${y + w * 0.08} ${x - w} ${y} Z`;
  return (
    <div className="isl-fallback" aria-hidden>
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="fb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="fb-zenith" />
            <stop offset="0.55" className="fb-mid" />
            <stop offset="1" className="fb-horizon" />
          </linearGradient>
          <linearGradient id="fb-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="fb-horizon" />
            <stop offset="0.3" className="fb-shallow" />
            <stop offset="1" className="fb-deep" />
          </linearGradient>
          <radialGradient id="fb-sun">
            <stop offset="0" className="fb-sun0" />
            <stop offset="1" className="fb-sun1" />
          </radialGradient>
        </defs>
        <rect width="1600" height="560" fill="url(#fb-sky)" />
        <circle cx="1290" cy="170" r="330" fill="url(#fb-sun)" />
        <rect y="540" width="1600" height="460" fill="url(#fb-sea)" />
        <g className="fb-cloud">
          <ellipse cx="260" cy="210" rx="150" ry="42" />
          <ellipse cx="350" cy="184" rx="96" ry="46" />
          <ellipse cx="190" cy="192" rx="70" ry="30" />
          <ellipse cx="1020" cy="120" rx="130" ry="34" />
          <ellipse cx="1090" cy="98" rx="80" ry="36" />
          <ellipse cx="1420" cy="330" rx="170" ry="40" />
          <ellipse cx="1340" cy="306" rx="90" ry="38" />
          <ellipse cx="700" cy="420" rx="210" ry="30" />
        </g>
        <g className="fb-glint">
          {[[420, 640, 90], [980, 690, 140], [1210, 760, 80], [300, 820, 120], [760, 880, 160], [1330, 900, 100], [120, 720, 60]].map(([x, y, w], i) => (
            <rect key={i} x={x} y={y} width={w} height="4" rx="2" />
          ))}
        </g>
        {/* Tokyo */}
        <path className="fb-rock" d={isle(330, 600, 190, 250)} />
        <path className="fb-grass" d={cap(330, 600, 190)} />
        <path className="fb-fuji" d="M196 592 L262 500 L328 592 Z" />
        <path className="fb-snow" d="M244 525 L262 500 L280 525 L270 520 L262 528 L254 520 Z" />
        <g className="fb-town">
          <rect x="318" y="520" width="26" height="72" />
          <rect x="350" y="496" width="24" height="96" />
          <rect x="380" y="532" width="28" height="60" />
        </g>
        <g className="fb-torii">
          <rect x="436" y="538" width="7" height="56" />
          <rect x="474" y="538" width="7" height="56" />
          <rect x="424" y="532" width="68" height="9" rx="2" />
          <rect x="432" y="552" width="52" height="5" />
        </g>
        <circle className="fb-blossom" cx="296" cy="560" r="26" />
        <circle className="fb-blossom" cx="276" cy="574" r="17" />
        {/* campus */}
        <path className="fb-rock" d={isle(800, 640, 260, 320)} />
        <path className="fb-grass" d={cap(800, 640, 260)} />
        <g className="fb-wall">
          <rect x="690" y="588" width="220" height="46" />
          <rect x="784" y="470" width="32" height="164" />
        </g>
        <path className="fb-roof" d="M780 470 L800 436 L820 470 Z" />
        <rect className="fb-roof" x="684" y="582" width="232" height="8" />
        <circle className="fb-clock" cx="800" cy="500" r="10" />
        <g className="fb-tree">
          <circle cx="640" cy="612" r="22" />
          <circle cx="960" cy="618" r="20" />
          <circle cx="986" cy="626" r="14" />
        </g>
        {/* lighthouse */}
        <path className="fb-rock" d={isle(1270, 540, 150, 210)} />
        <path className="fb-grass" d={cap(1270, 540, 150)} />
        <path className="fb-beam" d="M1270 400 L1600 330 L1600 420 Z" />
        <path className="fb-wall" d="M1252 532 L1258 412 L1282 412 L1288 532 Z" />
        <rect className="fb-torii" x="1255" y="452" width="30" height="16" />
        <rect className="fb-torii" x="1253" y="496" width="34" height="16" />
        <path className="fb-roof" d="M1252 412 L1270 384 L1288 412 Z" />
        <circle className="fb-clock" cx="1270" cy="404" r="7" />
        {/* a balloon */}
        <ellipse className="fb-torii" cx="560" cy="330" rx="34" ry="40" />
        <rect className="fb-rock" x="552" y="384" width="16" height="12" />
      </svg>
    </div>
  );
}
