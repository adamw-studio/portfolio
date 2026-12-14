"use client";

import { useEffect, useRef } from "react";

// A dot that replaces the native cursor on devices that have one (fine
// pointer + hover), after pusztai.design: a constant 16px white dot with
// mix-blend-mode: difference, so whatever it passes over inverts under it
// (black dot on the light theme, near-white on the dark theme, and text
// under it flips colour). It does not change size over text or links.
//
// Decorative, so it's allowed to trail slightly: position eases toward the
// pointer (lerp) rather than snapping. It never takes part in hit-testing
// (pointer-events-none) and is skipped entirely on touch devices. The
// native cursor is only hidden once this has mounted (html.has-cursor-dot,
// globals.css), so a failed hydration never leaves the page with no cursor.
const SIZE = 16; // px, dot diameter
const FOLLOW = 0.3; // fraction of the remaining distance covered per frame

export default function CursorDot() {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = outer.current;
    const dot = inner.current;
    if (!el || !dot) return;

    document.documentElement.classList.add("has-cursor-dot");

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let seen = false;
    let raf = 0;
    let pressed = false;

    const paintScale = () => {
      dot.style.transform = `scale(${pressed ? 0.8 : 1})`;
    };

    const frame = () => {
      raf = 0;
      x += (tx - x) * FOLLOW;
      y += (ty - y) * FOLLOW;
      const settled = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1;
      if (settled) {
        x = tx;
        y = ty;
      }
      el.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
      if (!settled) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        seen = true;
        x = tx;
        y = ty;
        el.style.opacity = "1";
      }
      if (reduce) {
        x = tx;
        y = ty;
        el.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
      } else if (!raf) {
        raf = requestAnimationFrame(frame);
      }
    };
    const onDown = () => {
      pressed = true;
      paintScale();
    };
    const onUp = () => {
      pressed = false;
      paintScale();
    };
    const onLeave = () => {
      seen = false;
      el.style.opacity = "0";
    };

    paintScale();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor-dot");
    };
  }, []);

  return (
    <div
      ref={outer}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference"
      style={{ width: SIZE, height: SIZE, opacity: 0, transition: "opacity 150ms ease-out" }}
    >
      <div
        ref={inner}
        className="size-full rounded-full bg-white"
        style={{
          transform: "scale(1)",
          transition: "transform 200ms cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      />
    </div>
  );
}
