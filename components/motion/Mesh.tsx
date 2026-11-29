/**
 * The atmosphere behind the top of a page: one soft, neutral light over a
 * sheet of graph paper. Graphite in the light theme, a cool moonlight in the
 * dark one (--light). It has no hue and it is the same on every page, so the
 * only colour on the site is the work's own: cards, covers, icons.
 *
 * The light is drawn twice. The first is a faint wash. The second sits inside
 * `.mesh-grid`, stronger, and is seen only through a mask of grid lines and a
 * few hatched cells: a line under the light is a pencil line, a line outside
 * it is a whisper, and a cell is shaded the way a draughtsman shades one.
 * The light drifts slowly (67 s, there and back) under a mask that never
 * moves, so the lines stay put.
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
