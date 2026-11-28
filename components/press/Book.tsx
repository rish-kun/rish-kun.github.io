import type { CSSProperties, Ref } from "react";
import type { Book as BookT } from "@/lib/books";
import { thickness } from "@/lib/books";
import { CoverFront, Endpaper, SpineFace, TitlePage, coverVars } from "./CoverArt";

/**
 * A hardcover built from six CSS planes plus a hinged front board.
 * Dimensions are millimetres × --s (px per mm), so one book can be drawn
 * at any size. The outer element is positioned by its parent; this
 * component only owns the object itself.
 */
export function BookObject({
  b,
  open = false,
  shade,
  tiltRef,
  showTitlePage = true,
}: {
  b: BookT;
  open?: boolean;
  shade?: Record<string, string>;
  tiltRef?: Ref<HTMLDivElement>;
  showTitlePage?: boolean;
}) {
  const d = thickness(b);
  const style = {
    ...coverVars(b),
    ...shade,
    ["--wmm" as string]: b.trim.w,
    ["--hmm" as string]: b.trim.h,
    ["--dmm" as string]: d,
  } as CSSProperties;
  return (
    <div className="bk-obj" style={style} data-open={open || undefined}>
      <div className="bk-tilt" ref={tiltRef}>
        <div className="bk-face bk-back" />
        <div className="bk-face bk-spine">
          <SpineFace b={b} />
        </div>
        <div className="bk-face bk-fore" />
        <div className="bk-face bk-top" />
        <div className="bk-face bk-bottom" />
        <div className="bk-face bk-block">{showTitlePage && <TitlePage b={b} />}</div>
        <div className="bk-board">
          <div className="bk-face bk-front">
            <CoverFront b={b} />
            <span className="bk-sheen" />
          </div>
          <div className="bk-face bk-inside">
            <Endpaper b={b} />
          </div>
        </div>
      </div>
      <div className="bk-shadow" aria-hidden="true" />
    </div>
  );
}
