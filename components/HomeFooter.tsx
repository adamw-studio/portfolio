const textStyle = "text-[14px] leading-4 tracking-[-0.112px]";

/**
 * Site footer — one row, mirroring the Nav's own bar: full-bleed with the
 * same 24px side padding (Nav.tsx's px-6), "Adam Weber @2026 All Rights
 * reserved" flush to the left edge, "Budapest Hungary" flush to the right.
 * Reported live as "make the footer similar as the header" — it used to
 * sit inside a centered 688px column (home) or the 512px narrative column
 * (each project page's own copy), so its two halves floated in from the
 * viewport edges while the header's controls sat right at them.
 *
 * Shared by the home page and all four project pages (Beacon, Robotics,
 * Documentary, Monday), which used to carry four identical local Footer.tsx
 * copies sized to their own column width — that reason is gone now that the
 * footer no longer lives inside a column at all, so those copies are
 * removed, not left alongside. Each page renders it as its own <footer>
 * outside the page's content column.
 *
 * No client-side state (the old email-copy pill was removed on direct
 * instruction, "remove the input field"), so this stays a plain server
 * component. Not to be confused with components/Footer.tsx, the /work
 * page's own (differently designed) footer.
 */
export default function HomeFooter() {
  return (
    // px-6 with -mx-4: the page wrapper (ThemeContext's page-dots div) pads
    // every page by 16px a side, but the Nav is fixed and so sits outside
    // it at a plain 24px — without -mx-4 the footer landed at 16+24 = 40px
    // from the edges, visibly inset from the header it's meant to mirror
    // (measured live: back button at 24px, footer text at 40px). -mx-4
    // cancels the wrapper's padding so both sit at exactly 24px, lining up
    // with the header's back button / theme toggle above them. No w-full:
    // a block with negative side margins only widens when its width is
    // auto.
    //
    // relative z-20: BottomEdgeFade (fixed, z-10, 75px tall, solid page
    // background at the very bottom edge plus a blur) sits over the last
    // 75px of the viewport — with the footer now only 24px from the bottom
    // it landed squarely inside that fade, so scrolled to the end its text
    // rendered dimmed and blurred. Lifting it above the overlay keeps it
    // crisp; the fade still does its job for everything scrolling behind. pb-6 (24px), not the old pb-[100px]: that value cleared
    // a fixed bottom-center nav pill this site no longer has; reported live
    // as wanting the footer to sit at the screen's bottom edge with real
    // (not leftover-from-history) breathing room.
    <footer className="relative z-20 -mx-4 px-6 pb-6">
      {/* flex-wrap + whitespace-nowrap + ml-auto on the right half: on a
          phone (343px of content) both halves together are wider than the
          row, and without this each one squeezed itself into two lines
          ("Adam / Weber", "@2026 All / Rights reserved"). Now each half
          stays on one line and, only when they don't fit side by side, the
          right half drops to its own line, still flush right. */}
      <div className={`flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 ${textStyle}`}>
        <div className="flex items-start gap-2 whitespace-nowrap">
          <p className="text-text-primary">Adam Weber</p>
          <p className="text-text-secondary">@2026 All Rights reserved</p>
        </div>
        <div className="ml-auto flex items-center justify-end gap-2 whitespace-nowrap">
          <p className="text-text-primary">Budapest</p>
          <p className="text-text-secondary">Hungary</p>
        </div>
      </div>
    </footer>
  );
}
