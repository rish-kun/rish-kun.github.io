import { Hanko, Head, Plate, R, Spread, at } from "../kit";

const { w: W, h: H } = R.contact;

export default function Contact() {
  return (
    <Spread id="contact" label="Contact">
      <Plate ink="y" w={W} h={H}>
        <rect x="60" y="610" width="880" height="70" fill="url(#leher-y)" />
        <circle cx="800" cy="330" r="130" />
      </Plate>
      <Plate ink="p" w={W} h={H}>
        <Hanko x={800} y={330} r={104} rot={9} cols={["リシット", "ヴァルマ"]} />
      </Plate>
      <Plate ink="t" w={W} h={H}>
        <path className="ln" strokeWidth="5" d="M60 610H940M60 680H940" />
      </Plate>
      <div className="tx">
        <Head no="07" title="Contact" jp="連絡" hi="संपर्क" w={W - 120} />
        <h3 className="big sm mis" data-t="Write to me." style={at(56, 150, 900)}>
          Write to me.
        </h3>
        <div className="col" style={at(60, 300, 560)}>
          <p className="lede">For engineering roles or a technical conversation, email is the fastest way to reach me.</p>
          <p className="mail">
            <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
          </p>
          <p className="links">
            <a href="/resume.pdf">Resume (PDF)</a>
            <a href="https://github.com/rish-kun">GitHub</a>
            <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
          </p>
        </div>
        <p className="fine" style={at(60, 520, 880)}>
          Colophon. Three inks: fluorescent pink, teal and sunflower, overprinted and deliberately a little out of
          register. Every wave, dot and block on this sheet is drawn in code; nothing here is a downloaded image. Set in
          Dela Gothic One, Bricolage Grotesque, Space Mono and Rozha One.
        </p>
      </div>
    </Spread>
  );
}
