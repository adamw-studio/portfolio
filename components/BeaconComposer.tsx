"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";

// Figma 50:6352 ("Step by step") + 50:5896 (the finished state): Beacon's
// cover, redrawn as the chat composer in the middle of a photographic
// background (a meadow in flower). The three frames in 50:6352 are the animation's
// three beats, and this plays them in a loop:
//
//   1. the composer alone;
//   2. its tool row (Attach / Tools / Suggestions) opens underneath;
//   3. a queue of slash-commands rises above it, row by row.
//
// then it settles back to 1. 50:5896 is beat 3 at rest, which is also what
// prefers-reduced-motion gets, held still (cycling UI is exactly the motion
// that preference asks to drop).
//
// The cover follows the site theme: Figma's dark stage (literal colours) under
// .theme-dark, and a light version of it otherwise — the same layout, content
// and motion, with the palette swapped through the --bc-* variables in
// globals.css rather than the site's own tokens (it's an illustration inside
// a card, not page chrome, so it keeps its own fixed pair of looks). Only
// the one matching the current theme is ever visible: the grey icons darken
// by filter and the coloured queue icons read on both grounds as they are.
// The photograph behind it is the same in both themes.
//
// The stage is laid out at Figma's literal 688x496 and scaled as one piece
// to whatever width the card is (SelectedWorks renders it at 85vw on phones,
// 688px from `sm` up), so all of Figma's measurements hold at any size
// rather than being re-derived as percentages. Scale is applied imperatively
// in a layout effect (no state, no re-render, and the stage stays hidden
// until it has been measured, so there's never a frame at the wrong size).

const STAGE_W = 688;
const STAGE_H = 496;

type Step = 1 | 2 | 3;

// How long each beat is held before moving on. Beat 3 holds longest: it's
// the one with something to read.
const HOLD_MS: Record<Step, number> = { 1: 1900, 2: 1200, 3: 3800 };

// Strong ease-out: layout and opacity here respond to a beat starting, so
// they should move immediately and settle, not build up speed.
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

// Composer group's top edge (Figma: 213 / 193 / 109). Beat 2 moves it up by
// half of what the tool row adds, beat 3 by half of what the queue adds —
// i.e. the group stays centred as it grows, which is why the composer itself
// ends up lower in beat 3 (259) than in beats 1-2 (213 / 193).
const GROUP_TOP: Record<Step, number> = { 1: 213, 2: 193, 3: 109 };
const TOOL_ROW_H = 40;
const QUEUE_H = 150;

// Labels exactly as Figma 50:5899 sets them: the first five are hyphenated
// slash-commands (with the words run together after the hyphen, as drawn),
// the rest still use plain spaces.
const QUEUE_ITEMS = [
  { label: "/find-similarcases", icon: "file-text" },
  { label: "/generate-pitchdeck", icon: "deck", inset: { left: 0.1667, top: 2.1667, width: 15.6667, height: 12.3335 } },
  { label: "/ideate-features", icon: "bulb" },
  { label: "/identify-criticalassumptions", icon: "shield" },
  { label: "/generate-pitchstoryline", icon: "library" },
  { label: "/scan for partners", icon: "scan-eye" },
  { label: "/scan for competitors", icon: "scan-position" },
  { label: "/analyse competitor", icon: "sharpen" },
  { label: "/map capabilities", icon: "route" },
  { label: "/generate data pipeline", icon: "scatter" },
] as const;

const TOOLS = [
  { label: "Attach", icon: "paperclip" },
  { label: "Tools", icon: "tool" },
  { label: "Suggestions", icon: "pencil-up" },
] as const;

const asset = (name: string) => `/images/home/beacon-cover/${name}`;

// The icons exported as a single #B4B4B4 grey — right on the dark stage, too
// pale on the light one, where --bc-icon-filter darkens them (and is `none`
// in dark). The coloured ones need nothing.
const GREY_ICONS = new Set(["mic", "model", "paperclip", "pencil-up", "plus", "tool"]);

function Icon({
  name,
  size = 16,
  inset,
}: {
  name: string;
  size?: number;
  inset?: { left: number; top: number; width: number; height: number };
}) {
  // The icon files carry their own root width/height; the wrapper is the
  // 16px (or 12px) slot Figma places them in and `fill` stretches the image
  // to it. `deck` is the one export that's cropped to its artwork, so it's
  // placed at the offset Figma gives it inside the slot instead.
  return (
    <span
      className="relative block shrink-0"
      style={{ width: size, height: size, filter: GREY_ICONS.has(name) ? "var(--bc-icon-filter)" : undefined }}
    >
      {inset ? (
        <span className="absolute block" style={inset}>
          <Image src={asset(`${name}.svg`)} alt="" fill />
        </span>
      ) : (
        <Image src={asset(`${name}.svg`)} alt="" fill />
      )}
    </span>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function BeaconComposer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [inView, setInView] = useState(false);
  const reduced = usePrefersReducedMotion();

  // Fit the fixed-size stage to the card.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const fit = () => {
      stage.style.transform = `scale(${root.clientWidth / STAGE_W})`;
      stage.style.visibility = "visible";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Only run while the cover is actually on screen: the home row scrolls
  // sideways, so most of the time this card is off to one side.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(root);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = setTimeout(() => setStep((s) => (s === 3 ? 1 : ((s + 1) as Step))), HOLD_MS[step]);
    return () => clearTimeout(id);
  }, [step, inView, reduced]);

  const shown: Step = reduced ? 3 : step;
  const toolsOpen = shown >= 2;
  const queueOpen = shown === 3;
  // Opening is a little slower than closing: the closing beat is the loop
  // resetting, which shouldn't linger.
  const ms = shown === 1 ? 320 : 460;
  const transition = (props: string, duration = ms) =>
    reduced ? "none" : props.split(",").map((p) => `${p.trim()} ${duration}ms ${EASE}`).join(", ");

  const queueRowStyle = (i: number): CSSProperties => ({
    opacity: queueOpen ? 1 : 0,
    transform: queueOpen ? "none" : "translateY(8px)",
    transition: reduced
      ? "none"
      : `opacity 300ms ${EASE} ${queueOpen ? 140 + i * 45 : 0}ms, transform 300ms ${EASE} ${queueOpen ? 140 + i * 45 : 0}ms`,
  });

  return (
    <div ref={rootRef} className="beacon-cover absolute inset-0 overflow-hidden bg-[var(--bc-stage)]" data-name="Beacon cover">
      {/* Figma 50:5896: the cover's background is a photograph (a meadow in
          flower), not the dark stage with its star that stood here before. */}
      <Image src={asset("background.jpg")} alt="" fill priority className="object-cover" sizes="688px" />
      <div ref={stageRef} className="invisible absolute left-0 top-0 origin-top-left" style={{ width: STAGE_W, height: STAGE_H }}>
        <div
          className="absolute flex w-[458px] flex-col items-start"
          style={{ left: 114, top: GROUP_TOP[shown], transition: transition("top") }}
        >
          {/* Queue — Figma's "padding" frame: 16px side inset, clipped to
              150px, with the Sticky CTA gradient laid over its last 22px so
              the row that's cut off dissolves instead of ending on an edge. */}
          <div
            className="relative w-full shrink-0 overflow-clip px-4"
            style={{
              height: queueOpen ? QUEUE_H : 0,
              opacity: queueOpen ? 1 : 0,
              transition: transition("height, opacity"),
            }}
          >
            <div className="flex w-full shrink-0 flex-col items-start overflow-clip rounded-2xl border border-[var(--bc-line)] bg-[var(--bc-stage)] p-2">
              {QUEUE_ITEMS.map((item, i) => (
                <div key={item.label} className="flex w-full shrink-0 items-center gap-2 overflow-clip rounded-lg px-2 py-1" style={queueRowStyle(i)}>
                  <Icon name={item.icon} inset={"inset" in item ? item.inset : undefined} />
                  <p className="whitespace-nowrap font-sans text-[14px] leading-5 tracking-[-0.056px] text-[var(--bc-text)]">{item.label}</p>
                </div>
              ))}
            </div>
            <div aria-hidden className="pointer-events-none absolute left-[17px] top-[127px] h-[22px] w-[424px]">
              <Image src={asset("sticky-cta.png")} alt="" fill className="hidden object-cover [.theme-dark_&]:block" sizes="424px" />
              <div
                className="absolute inset-0 [.theme-dark_&]:hidden"
                style={{ backgroundImage: "linear-gradient(to bottom, rgba(255,255,255,0), #ffffff)" }}
              />
            </div>
          </div>

          {/* Composer card */}
          <div className="flex w-full shrink-0 flex-col items-start rounded-[20px] border border-[var(--bc-shell-line)] bg-[var(--bc-shell)]">
            <div className="flex h-[88px] w-full shrink-0 flex-col items-center justify-end overflow-clip rounded-[20px] border border-[var(--bc-line)] bg-[var(--bc-stage)]">
              <div className="flex w-full shrink-0 items-start gap-2 px-3 pb-5 pt-2">
                <p className="min-w-0 flex-1 font-sans text-[14px] leading-5 tracking-[-0.056px] text-[var(--bc-placeholder)]">/ Ask about this venture</p>
              </div>
              <div className="flex w-full shrink-0 items-center justify-between p-2">
                <div className="flex items-center justify-center rounded-[20px] bg-[var(--bc-chip)] p-1">
                  <Icon name="plus" />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <div className="flex items-center gap-1 rounded-full py-1">
                    <Icon name="model" size={12} />
                    <p className="whitespace-nowrap font-sans text-[12px] font-medium leading-4 tracking-[0.06px] text-[var(--bc-dim)]">GPT 6.2</p>
                  </div>
                  <div className="flex items-center justify-center rounded-full bg-[var(--bc-chip)] p-1">
                    <Icon name="mic" />
                  </div>
                  {/* shrink-0 on the icon (inside Icon): the 24px button with
                      6px padding leaves a 12px content box for a 16px icon,
                      and without it the icon is squeezed to 12px wide. */}
                  <div className="flex size-6 shrink-0 items-center justify-center overflow-clip rounded-full bg-[var(--bc-send)] p-1.5 shadow-[0px_2px_3px_0px_#64646414]">
                    <Icon name="arrow-up" />
                  </div>
                </div>
              </div>
            </div>

            {/* Tool row */}
            <div
              className="w-full shrink-0 overflow-clip"
              style={{
                height: toolsOpen ? TOOL_ROW_H : 0,
                opacity: toolsOpen ? 1 : 0,
                transition: transition("height, opacity"),
              }}
            >
              <div className="flex h-10 w-full items-start gap-2 px-3 py-2">
                {TOOLS.map((tool) => (
                  <div key={tool.label} className="flex shrink-0 items-center gap-1 rounded-md p-1">
                    <Icon name={tool.icon} />
                    <p className="whitespace-nowrap font-sans text-[12px] leading-4 tracking-[0.06px] text-[var(--bc-dim)]">{tool.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
