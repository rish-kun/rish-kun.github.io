import { AtmosphereLayer } from "@/components/kit/Atmosphere";

/**
 * The one atmosphere on the site: a warm light field over a fine dot grid,
 * behind Home's header only, in the site's vermilion. It is the kit's
 * Atmosphere layer plus one layer of our own: the dots nearest the light
 * pick up the vermilion, as if lit by it, and cool to plain ink further out.
 * Pure CSS, aria-hidden, absolutely positioned, pointer-events: none.
 */
export function HomeAtmosphere() {
  return (
    <div className="home-atmo" aria-hidden="true">
      <AtmosphereLayer hue="accent" texture="dots" strength={0.8} origin="22% 0%" height="440px" />
      <div className="home-atmo-lit" />
    </div>
  );
}
