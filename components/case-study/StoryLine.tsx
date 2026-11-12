"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// A hairline that draws itself down the left gutter as you read, with a
// short branch and a dot landing beside each section heading. Modelled on
// infinitegarden.com's "story spine" (measured live there, not guessed):
//
// - The trunk is ONE straight vertical SVG path down the gutter, starting
//   at the very top of the page. Its stroke is a linear gradient from fully
//   transparent at the top edge to full strength ~100px down, so it emerges
//   from under the Nav instead of starting on a hard edge. After the intro,
//   its drawn length is written straight to the DOM on scroll — 1:1 with
//   scroll position, no easing/lerp — so it feels tied to the reader's own
//   hand rather than playing on its own clock, and scrolling back up
//   un-draws it. (Scrubbed because it's a progress indicator: any smoothing
//   makes it lag the scroll it's reporting.)
// - The draw head rides at HEAD_ANCHOR (84%) of the viewport height: low
//   enough to lead the eye down the page instead of trailing behind it.
// - Branches + dots are NOT scrubbed. They flip a data-on flag when the
//   DRAWN LINE reaches within BRANCH_LEAD px of a heading — judged against
//   how much of the trunk is actually drawn, not against the scroll
//   position, so during the intro each branch lands as the line arrives at
//   it instead of popping on ahead of it — and play as short CSS
//   transitions (globals.css, .story-line__*): a stub that draws in ~160ms
//   and a dot that fades/scales in just after. Transitions, not keyframes,
//   so scrolling back and forth retargets them mid-flight instead of
//   restarting them.
// - Every branch leaves the spine through a 4px-radius corner (a circular
//   arc, not a square join). On the last branch the trunk itself ends 4px
//   short so that arc IS the corner; on the others it's a fillet on the
//   upper side of a T-junction, with the spine running straight on below.
//
// Reduced motion: no scrub, no transitions — the finished line is simply
// there. Below md there's no gutter to put it in, so nothing renders.
//
// Wiring is by data attribute, not props, so a page opts in without this
// file knowing its structure: every [data-story-node] (a section Heading,
// see primitives.tsx) gets a branch. Rendered inside a `relative isolate`
// wrapper (the *CaseStudyBody components) so its -z-10 paints above the
// page background but behind all content.

const HEAD_ANCHOR = 0.84; // draw head's height in the viewport, 0-1
const BRANCH_LEAD = 75; // px before a heading at which its branch starts
const DOT_R = 2.5;
const CORNER_R = 4; // radius of the spine -> branch corner
const TOP_FADE = 100; // px over which the trunk fades in from the page top
const SPINE_OFFSET = 305; // spine sits this far left of the text column
const BRANCH_GAP = 26; // dot sits this far left of the heading
const MIN_WIDTH = 768; // below md: no gutter, no line
const MIN_GUTTER = 110; // text column must start at least this far in
const EDGE = 24; // never closer to the viewport edge than the Nav's px-6
const INTRO_MS = 1000; // one-time draw-in when the page first appears
const INTRO_DELAY_MS = 150; // let first paint settle before the line starts

// The skill's strong ease-in-out (cubic-bezier(0.77, 0, 0.175, 1)): the
// line is a long shape travelling down the page, i.e. on-screen movement,
// not an element entering — ease-out here would fire most of the line out
// in the first 150ms and then crawl; ease-in-out keeps the head moving at a
// readable pace the whole way. Evaluated in JS (not a CSS transition)
// because the branches need to know where the head is at every frame.
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) return sampleY(t);
      const d = slopeX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) {
      if (sampleX(t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sampleY(t);
  };
}
const easeInOut = cubicBezier(0.77, 0, 0.175, 1);

type Geom = {
  top: number; // container's page-Y, so scroll maths stays in its space
  width: number;
  height: number;
  spineX: number;
  trunkEndY: number; // where the trunk stops (4px above the last branch)
  branchX: number;
  ys: number[];
};

// Snap hairlines to the pixel grid: a 1px stroke centred on a whole
// number straddles two pixel rows and renders as a blurry 2px smear.
const crisp = (n: number) => Math.round(n) + 0.5;

export function StoryLine() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trunkRef = useRef<SVGPathElement>(null);
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const introDone = useRef(false);
  const [geom, setGeom] = useState<Geom | null>(null);
  // url(#...) ids can't contain the colons useId() produces.
  const fadeId = `story-fade-${useId().replace(/:/g, "")}`;

  const measure = useCallback(() => {
    const container = rootRef.current?.parentElement;
    if (!container) return;
    if (window.innerWidth < MIN_WIDTH) return setGeom(null);

    const nodes = Array.from(container.querySelectorAll("[data-story-node]"));
    if (nodes.length === 0) return setGeom(null);

    const box = container.getBoundingClientRect();
    const top = box.top + window.scrollY;
    const columnLeft = nodes[0].getBoundingClientRect().left;
    if (columnLeft < MIN_GUTTER) return setGeom(null);

    const spineViewportX = Math.max(EDGE, columnLeft - SPINE_OFFSET);
    const ys = nodes.map((node) => {
      const r = node.getBoundingClientRect();
      const lineHeight = parseFloat(getComputedStyle(node).lineHeight);
      return crisp(r.top + window.scrollY - top + (Number.isFinite(lineHeight) ? lineHeight : 24) / 2);
    });

    const next: Geom = {
      top,
      width: box.width,
      height: box.height,
      spineX: crisp(spineViewportX - box.left),
      trunkEndY: ys[ys.length - 1] - CORNER_R,
      branchX: crisp(columnLeft - BRANCH_GAP - box.left),
      ys,
    };
    setGeom((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, []);

  // Keep geometry in step with the layout: images/fonts loading and
  // carousels mounting all change the page's height after first paint.
  useEffect(() => {
    const container = rootRef.current?.parentElement;
    if (!container) return;
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(container);
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [measure]);

  // Drive the line from scroll. Writes go straight to the DOM — no React
  // state per frame — and only flip a node's flag when it actually changes.
  useLayoutEffect(() => {
    const trunk = trunkRef.current;
    if (!geom || !trunk) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = nodeRefs.current;

    if (reduced) {
      trunk.style.strokeDashoffset = "0";
      nodes.forEach((node) => node?.setAttribute("data-on", "true"));
      return;
    }

    // The trunk is a straight vertical from y=0, so "how much is drawn" is
    // simply how far down the head has reached, as a fraction of its length.
    const progressAtY = (y: number) => Math.min(1, Math.max(0, y / geom.trunkEndY));

    // How much of the trunk must be drawn before each branch fires: the
    // fraction at which the line is BRANCH_LEAD px above its heading.
    const needs = geom.ys.map((y) => progressAtY(y - BRANCH_LEAD));

    // One-time draw-in, driven from JS: the displayed progress is the
    // scroll target scaled by an eased 0 -> 1, so the line grows from the
    // top and every branch lands as it arrives. After INTRO_MS this is a
    // no-op and the trunk is pure scroll.
    let introStart: number | null = introDone.current ? null : performance.now() + INTRO_DELAY_MS;
    introDone.current = true;

    const on: boolean[] = [];
    // Returns whether the intro is still running (so the caller keeps
    // ticking frames).
    const render = (now: number) => {
      const head = window.scrollY + window.innerHeight * HEAD_ANCHOR - geom.top;
      let progress = progressAtY(head);
      if (introStart !== null) {
        const t = (now - introStart) / INTRO_MS;
        progress *= easeInOut(Math.min(1, Math.max(0, t)));
        if (t >= 1) introStart = null;
      }
      trunk.style.strokeDashoffset = String(1 - progress);
      needs.forEach((need, i) => {
        const reached = progress >= need;
        if (reached !== on[i]) {
          on[i] = reached;
          nodes[i]?.setAttribute("data-on", String(reached));
        }
      });
      return introStart !== null;
    };

    let raf = 0;
    const tick = (now: number) => {
      raf = 0;
      if (render(now)) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(raf);
    };
  }, [geom]);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
      {geom && (
        <svg width={geom.width} height={geom.height} className="absolute left-0 top-0 overflow-visible" fill="none">
          <defs>
            {/* Top fade: transparent at the page's very top edge -> full
                strength TOP_FADE px down, in user space (a straight
                vertical has a zero-width bounding box, so the default
                objectBoundingBox units would collapse the gradient).
                Colour comes from the theme token, so it follows
                light/dark. */}
            <linearGradient id={fadeId} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={TOP_FADE}>
              <stop offset="0" style={{ stopColor: "var(--color-border-subtle)", stopOpacity: 0 }} />
              <stop offset="1" style={{ stopColor: "var(--color-border-subtle)", stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <path
            ref={trunkRef}
            className="story-line__trunk"
            stroke={`url(#${fadeId})`}
            d={`M ${geom.spineX} 0 V ${geom.trunkEndY}`}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1}
          />
          {geom.ys.map((y, i) => (
            <g
              key={i}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              className="story-line__node"
            >
              {/* Leaves the spine CORNER_R above the heading's line, turns
                  through a circular arc of radius CORNER_R, then runs
                  straight to the dot. */}
              <path
                className="story-line__stub"
                d={`M ${geom.spineX} ${y - CORNER_R} A ${CORNER_R} ${CORNER_R} 0 0 0 ${geom.spineX + CORNER_R} ${y} H ${geom.branchX}`}
                pathLength={1}
              />
              <circle className="story-line__dot" cx={geom.branchX} cy={y} r={DOT_R} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
