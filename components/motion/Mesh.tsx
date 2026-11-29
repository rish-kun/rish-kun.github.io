/**
 * The atmosphere behind the top of a page: one light, in one colour, over a
 * sheet of graph paper. The colour is the site's signature (--sig in
 * app/globals.css, a deep vermilion) and it is the same on every page; a
 * page's own colour comes from its work, not from the light.
 *
 * The light is drawn twice. The first `<i>` is the wash. The second sits in
 * `.mesh-grid`, stronger, and is seen only through a mask of grid lines and
 * a few cells: a line under the light takes the signature and is a whisper
 * of the text colour everywhere else. Both copies drift together, slowly,
 * under a mask that never moves.
 *
 * Pure CSS (app/globals.css, "Atmosphere"): no canvas, no script, absolutely
 * positioned inside `.main`, so it moves no layout. Always aria-hidden.
 */
export function Mesh() {
  return (
    <div className="mesh" aria-hidden="true">
      <i />
      <div className="mesh-grid">
        <i />
      </div>
    </div>
  );
}
