"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { themedIcon } from "@/components/themedIcon";

// Figma 52:7483 — the three interview findings as a deck. Front card first,
// in the Figma order. Every card keeps its own natural height; what the deck
// fixes is where the *bottoms* land: the front card's, then 26px lower for
// the next one, then 26px lower again. So the cards behind show a strip of
// their own last lines under the front card, exactly like the design. Side
// insets are Figma's too (664 / 624 / 574 wide, the last one off-center).
const FINDINGS = [
  {
    id: "framework-rigor",
    heading: "The framework helps with rigor but is a demo constraint",
    description:
      "The enforced sequencing was appreciated for preventing shortcuts and encouraging thorough exploration of the solution space, but for client demos the constraints (e.g., selection caps and step-by-step flows) can be perceives as arbitrary or overly “consultant-like”, killing client excitement.",
  },
  {
    id: "limited-editability",
    heading: "Limited editability and weak iterative refinement",
    description:
      "Users want the ability to “refine/regenerate” within components and work in an iterative manner; today, changes often require manual rewrite or restarting sections. When the tool over-indexes on one angle early, it is hard to steer it back without rework, which reduces efficiency gains.",
  },
  {
    id: "ux-cluttered",
    heading: "UX can feel cluttered; users lose the storyline",
    description:
      "Navigation and information density can make it hard to track how value pools, problems, and ventures connect and present to the client a coherent and persuasive story.",
  },
] as const;

const PEEK_PX = 26;
const LEFT_PX = [0, 20, 36];
const RIGHT_PX = [0, 20, 54];

// Motion. Shuffling the deck is something a reader does a handful of times, so
// it is quick and ends hard (strong ease-out, 340ms): the card they asked for
// is already most of the way there after the first frames. It is all CSS
// transitions — transform plus the two side insets — so a second click in the
// middle of a shuffle retargets from where the cards are instead of restarting.
// The z-order swap is held back 120ms so the card going to the back is seen
// sinking before it slips behind the one rising over it.
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const MOVE_MS = 340;
const Z_SWAP_DELAY_MS = 120;

// Pager dots: 8px circles 6px apart, so the active marker moves 14px a step.
const DOT_STEP_PX = 14;

const arrowButton =
  "flex size-7 items-center justify-center rounded-full transition-[background-color,transform] duration-150 ease-out active:scale-95 motion-reduce:transition-none hover:bg-bg-default";

export default function KeyFindingsStack() {
  const [front, setFront] = useState(0);
  const [heights, setHeights] = useState<number[] | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const count = FINDINGS.length;
  const go = (to: number) => setFront(((to % count) + count) % count);

  // Each card's own height. The text inside is laid out at the deck's full
  // inner width whatever the card's depth (see `100cqw` below), so a card's
  // height never changes while it slides between depths — only when the
  // viewport itself is resized, which the observer picks up.
  useLayoutEffect(() => {
    const measure = () => setHeights(cardRefs.current.map((el) => el?.offsetHeight ?? 0));
    const observer = new ResizeObserver(measure);
    cardRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const tallest = heights ? Math.max(...heights) : 0;
  const frontHeight = heights ? heights[front] : 0;

  return (
    <div className="relative w-full" role="group" aria-roledescription="carousel" aria-label="Key findings from user research">
      <div
        className="relative [container-type:inline-size]"
        // Sized for the tallest card plus the two peeks, whichever is in front,
        // so the page below never moves when the deck is shuffled.
        style={{ height: heights ? tallest + PEEK_PX * (count - 1) : 190 }}
      >
        {FINDINGS.map((finding, i) => {
          const depth = (i - front + count) % count;
          const isFront = depth === 0;
          const translateY = heights ? frontHeight + depth * PEEK_PX - heights[i] : 0;
          return (
            <div
              key={finding.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              // Only the strip of a card behind the front one can be pressed:
              // the front card covers the rest. It brings that card forward.
              onClick={isFront ? undefined : () => go(i)}
              aria-hidden={!isFront}
              className={`absolute top-0 overflow-hidden rounded-[13px] p-4 text-left motion-reduce:transition-none! ${isFront ? "" : "cursor-pointer"}`}
              style={{
                // Opaque (the tint is mixed into the page color, not layered on
                // it) so a card behind never shows through the one in front.
                backgroundColor: "color-mix(in srgb, var(--color-text-primary) 5%, var(--color-bg-default))",
                left: LEFT_PX[depth],
                right: RIGHT_PX[depth],
                transform: `translateY(${translateY}px)`,
                zIndex: count - depth,
                visibility: heights ? "visible" : "hidden",
                transition: `transform ${MOVE_MS}ms ${EASE}, left ${MOVE_MS}ms ${EASE}, right ${MOVE_MS}ms ${EASE}, z-index 0s linear ${Z_SWAP_DELAY_MS}ms`,
              }}
            >
              {/* Laid out at the deck's own inner width (100cqw - 32px padding)
                  at every depth, so the text never reflows mid-slide. */}
              <div className="flex flex-col gap-2" style={{ width: "calc(100cqw - 32px)" }}>
                <p className="font-sans text-[16px] font-semibold leading-[25px] tracking-[-0.08px] text-text-primary">
                  {finding.heading}
                </p>
                <p className="font-sans text-[14px] leading-[22px] tracking-[-0.035px] text-text-secondary">
                  {finding.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Figma 52:7494 — arrows either side of a dot per card. From 800px up it
          stands upright beside the deck, rotated -90° as in the design (so
          "next" is the arrow on top, the first dot at the bottom); below that
          it lies flat under it. */}
      <div className="mt-4 flex justify-center min-[800px]:absolute min-[800px]:left-full min-[800px]:top-1/2 min-[800px]:ml-4 min-[800px]:mt-0 min-[800px]:h-[116px] min-[800px]:w-9 min-[800px]:-translate-y-1/2 min-[800px]:items-center">
        <div className="flex items-center justify-center gap-2 rounded-full border border-border-disabled bg-bg-secondary p-1 backdrop-blur-[5px] min-[800px]:-rotate-90">
          <button type="button" aria-label="Previous finding" onClick={() => go(front - 1)} className={arrowButton}>
            <Image src="/images/home/arrow-left.svg" alt="" width={16} height={16} className={themedIcon} />
          </button>
          <div className="relative flex items-center gap-1.5">
            {FINDINGS.map((finding, i) => (
              <button
                key={finding.id}
                type="button"
                aria-label={`Show finding ${i + 1} of ${count}`}
                aria-current={i === front}
                onClick={() => go(i)}
                className="relative size-2 rounded-full bg-text-disabled before:absolute before:-inset-1 before:content-['']"
              />
            ))}
            {/* One marker that slides between the dots instead of each dot
                switching color, so the pager shows where the deck went. */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-text-primary motion-reduce:transition-none!"
              style={{
                transform: `translateX(${front * DOT_STEP_PX}px)`,
                transition: `transform ${MOVE_MS}ms ${EASE}`,
              }}
            />
          </div>
          <button
            type="button"
            aria-label="Next finding"
            onClick={() => go(front + 1)}
            className={`${arrowButton} bg-bg-default`}
          >
            <Image src="/images/home/arrow-right.svg" alt="" width={16} height={16} className={themedIcon} />
          </button>
        </div>
      </div>
    </div>
  );
}
