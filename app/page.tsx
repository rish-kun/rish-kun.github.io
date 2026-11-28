import AtlasLoader from "./AtlasLoader";

export default function Home() {
  return (
    <>
      <a className="skip" href="/plain/">
        Skip the map: plain view with projects, resume and contact
      </a>
      <div className="cover">
        <div className="cover-in">
          <p className="cover-kicker">a painted map of my work, from Tokyo to Pilani</p>
          <h1>Rishit Verma</h1>
          <p className="cover-line">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
          <nav aria-label="Links">
            <a href="/plain/">Plain view</a>
            <a href="/resume.pdf">Resume (PDF)</a>
            <a href="https://github.com/rish-kun">GitHub</a>
            <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
            <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
          </nav>
          <noscript>
            <p className="cover-wait">The map needs JavaScript. Everything on it is also in the plain view.</p>
          </noscript>
        </div>
      </div>
      <AtlasLoader />
    </>
  );
}
