import { ProgressiveBlur } from "@/components/ProgressiveBlur";

// A fixed strip along the bottom edge of the viewport: content scrolling
// out underneath it softens into the page background instead of being cut
// off by the screen edge. Used on every page.
//
// Two layers, both smooth by construction:
//  - blur: <ProgressiveBlur edge="bottom"> — the same stacked, masked
//    layers the Nav's header uses, mirrored, so blur strength falls off
//    continuously from ~5px at the screen edge to 0 with no step to find.
//  - colour: a multi-stop, eased gradient of the page's own bg-default
//    (opaque-ish at the edge, transparent at the top). The previous
//    version ran bg-default → bg-tertiary, but bg-tertiary is a 5% tint
//    *over* the page (a translucent light wash in dark mode), so the top
//    of the strip read as a lighter, off-colour band ("looks off-color").
//    Fading to plain transparent keeps it exactly the page's colour, in
//    both themes. Stops follow an ease-out curve so there's no visible
//    start line where the tint begins.
//
// pointer-events-none: purely decorative, sits on top of whatever scrolls
// beneath it (HomeFooter, Selected Works' own last card) and must never
// intercept a click meant for that content.
const TINT = [
  [0, 0.94],
  [15, 0.82],
  [30, 0.64],
  [45, 0.45],
  [60, 0.28],
  [75, 0.14],
  [90, 0.04],
  [100, 0],
]
  .map(([at, a]) => `color-mix(in srgb, var(--color-bg-default) ${(a as number) * 100}%, transparent) ${at}%`)
  .join(", ");

export default function BottomEdgeFade() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-[88px]">
      <ProgressiveBlur edge="bottom" />
      <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(to top, ${TINT})` }} />
    </div>
  );
}
