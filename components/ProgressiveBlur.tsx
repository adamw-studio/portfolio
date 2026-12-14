// A frosted-glass band that fades out instead of ending on a hard edge.
//
// One flat `backdrop-blur` on a bar blurs everything under it by the same
// amount and then stops dead at the bar's bottom edge — body text scrolling
// up under the Nav reads as sharp → suddenly smeared → sharp, with a visible
// seam where the blur ends (reported live as "make this header bg blur much
// more smoother", on both themes).
//
// The fix is several stacked layers, each a different blur radius with its
// own mask gradient: the strongest blur is only opaque near the top and
// fades out first, the lightest one reaches the furthest. Backdrop filters
// compose (each layer also blurs what the layers behind it already did), so
// the effective blur falls off smoothly from ~5px at the top edge to 0 at
// the bottom with no step the eye can find.
//
// Purely decorative: aria-hidden, no pointer events, painted behind the
// Nav's own content (-z-10 inside the Nav's stacking context). It carries no
// color at all, only blur, so it works unchanged on light and dark.
//
// Blur is the same literal arbitrary values at every size (Tailwind v4's
// own named backdrop-blur scale starts at 8px, too coarse for the lightest
// layers) and the masks use inline styles because Tailwind has no mask
// utilities for a multi-stop gradient — with the -webkit- prefixed copy
// Safari still needs.

const LAYERS = [
  // [blur class, mask: opaque until `solid`%, fully transparent by `clear`%]
  { blur: "backdrop-blur-[0.5px]", solid: 65, clear: 100 },
  { blur: "backdrop-blur-[1px]", solid: 50, clear: 85 },
  { blur: "backdrop-blur-[2.5px]", solid: 35, clear: 70 },
  { blur: "backdrop-blur-[5px]", solid: 15, clear: 50 },
] as const;

// `extend`: px the band runs past its parent's far edge. The fade-out needs
// room to happen *beyond* the bar — if it only covered the bar itself the
// blur would still be cut off at the bar's edge, just more gently.
// `edge`: which parent edge the band is anchored to. "top" (default) is
// strongest at the top and fades downward (the Nav); "bottom" mirrors it,
// strongest at the bottom edge and fading upward (BottomEdgeFade).
export function ProgressiveBlur({
  extend = 0,
  edge = "top",
  className = "",
}: {
  extend?: number;
  edge?: "top" | "bottom";
  className?: string;
}) {
  const toward = edge === "top" ? "to bottom" : "to top";
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 ${className}`}
      style={edge === "top" ? { top: 0, bottom: -extend } : { bottom: 0, top: -extend }}
    >
      {LAYERS.map(({ blur, solid, clear }) => {
        const mask = `linear-gradient(${toward}, #000 0%, #000 ${solid}%, transparent ${clear}%)`;
        return <div key={blur} className={`absolute inset-0 ${blur}`} style={{ maskImage: mask, WebkitMaskImage: mask }} />;
      })}
    </div>
  );
}
