"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeContext";
import { themedIcon } from "@/components/themedIcon";
import { ProgressiveBlur } from "@/components/ProgressiveBlur";

// Figma 21:1435 — the top bar, redone: the "aw" logomark on the left,
// and on the right a "Work / On the side" segmented control followed by
// the light/dark segmented toggle. Replaces the previous layout (date
// widget left, centred Home/Playground, toggle right). Both segmented
// controls share one look: a bg-secondary track (p-0.5, fully round) with
// the current item raised on a bg-default chip carrying Figma's
// "raised_light" shadow (a 1px ring plus two soft drops). Text is
// 14px/18px Medium, text-primary, in every state.
//
// "Work" is the home page (/) and "On the side" is /playground — the same
// two routes the old "Home"/"Playground" pair pointed at, just renamed.
const links: { href: string; label: string; activeMatch: string }[] = [
  { href: "/", label: "Work", activeMatch: "/" },
  { href: "/playground", label: "On the side", activeMatch: "/playground" },
];

// Home stays an exact match so it doesn't light up for every other route;
// the rest match their own sub-routes too.
function isActiveHref(pathname: string, activeMatch: string) {
  if (activeMatch === "/") return pathname === "/";
  return pathname === activeMatch || pathname.startsWith(`${activeMatch}/`);
}

// Segmented controls. The raised chip is one shared <span> (the "pill") that
// glides to the active item instead of each item painting its own chip, so
// switching Work <-> On the side, or sun <-> moon, reads as one object
// moving rather than two chips swapping. Items sit on top of it (DOM order,
// all positioned); hover tints live on a ::before at -z-20, under the pill
// at -z-10, so a hovered tab never tints over the chip arriving at it.
// `isolate` keeps those negative layers inside the track, above its own bg.
const track = "group/seg relative isolate flex items-center rounded-full bg-bg-secondary p-0.5";
const raisedShadow = "shadow-[0px_0px_0px_1px_#0000000f,0px_1px_1px_0px_#00000008,0px_2px_4px_0px_#00000008]";
const pill = `pointer-events-none absolute left-0 top-0.5 -z-10 h-7 rounded-full bg-bg-default opacity-0 group-data-[ready]/seg:opacity-100 ${raisedShadow}`;
// Before the pill has measured itself (server render, first paint) the
// active item paints its own chip so the bar is never chip-less; once the
// track is marked ready, the item's chip drops out and the pill takes over
// at the identical spot, so the handover is invisible.
const activeFallback = `bg-bg-default ${raisedShadow} group-data-[ready]/seg:bg-transparent group-data-[ready]/seg:shadow-none`;
const itemBase =
  "relative flex items-center justify-center rounded-full transition-transform duration-100 active:scale-[0.97] motion-reduce:transition-none before:absolute before:inset-0 before:-z-20 before:rounded-full before:bg-bg-tertiary before:opacity-0 before:transition-opacity before:duration-150 hover:before:opacity-100";
const tabBase = `${itemBase} h-7 px-3 py-1 text-[14px] font-medium leading-[18px] tracking-[-0.035px] whitespace-nowrap text-text-primary`;
const modeBase = `${itemBase} size-7 p-1`;

// How the pill travels: it's the on-screen-movement case, so ease-in-out
// (strong curve), and short — this is a tens-of-times-a-day control.
const PILL_MS = 260;
const PILL_EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

type Placement = { x: number; w: number };
// Last resting placement per control. Module-level on purpose: <Nav> is
// mounted by each page, so it remounts on every route change, and this is
// what lets the new bar's pill start where the old one stopped and slide.
const lastPlacement = new Map<string, Placement>();

/**
 * A segmented control with one sliding pill. Items inside mark themselves
 * with `data-seg-active`; the pill finds that item in the DOM, so nothing
 * here needs per-item refs.
 *
 * - Position is `translateX` + `width` on the pill (items differ in width,
 *   so width has to travel too; it's one tiny absolutely-positioned box).
 * - Movement is a Web Animations animation: interruptible (a second click
 *   mid-slide restarts from wherever the pill visibly is).
 * - `gateOnInput`: only animate after the user has pressed inside the
 *   control. The theme control needs this because the theme provider first
 *   renders "dark" and corrects to the stored theme right after mount —
 *   that correction must snap, not slide.
 */
function Segmented({
  id,
  activeKey,
  gateOnInput = false,
  as: Tag = "div",
  className,
  children,
  ...rest
}: {
  id: string;
  activeKey: string;
  gateOnInput?: boolean;
  as?: "div" | "nav";
  className: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "className" | "children">) {
  const trackRef = useRef<HTMLElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const inputSeen = useRef(!gateOnInput);

  useLayoutEffect(() => {
    const trackEl = trackRef.current;
    const pillEl = pillRef.current;
    const item = trackEl?.querySelector<HTMLElement>("[data-seg-active]");
    if (!trackEl || !pillEl || !item) return;

    const to: Placement = { x: item.offsetLeft, w: item.offsetWidth };
    let from = lastPlacement.get(id);
    // Interrupted mid-slide: start from where the pill is on screen, not
    // from where the previous slide was headed.
    if (pillEl.getAnimations().length) {
      const cs = getComputedStyle(pillEl);
      from = { x: new DOMMatrixReadOnly(cs.transform).m41, w: parseFloat(cs.width) };
    }
    pillEl.getAnimations().forEach((a) => a.cancel());

    pillEl.style.transform = `translateX(${to.x}px)`;
    pillEl.style.width = `${to.w}px`;
    trackEl.setAttribute("data-ready", "");
    lastPlacement.set(id, to);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || reduce || !inputSeen.current || (from.x === to.x && from.w === to.w)) return;
    pillEl.animate(
      [
        { transform: `translateX(${from.x}px)`, width: `${from.w}px` },
        { transform: `translateX(${to.x}px)`, width: `${to.w}px` },
      ],
      { duration: PILL_MS, easing: PILL_EASE },
    );
  }, [activeKey, id]);

  // Widths shift when the web font lands or the window resizes: re-seat
  // the pill on the active item without animating.
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const ro = new ResizeObserver(() => {
      const pillEl = pillRef.current;
      const item = trackEl.querySelector<HTMLElement>("[data-seg-active]");
      if (!pillEl || !item || pillEl.getAnimations().length) return;
      const to = { x: item.offsetLeft, w: item.offsetWidth };
      pillEl.style.transform = `translateX(${to.x}px)`;
      pillEl.style.width = `${to.w}px`;
      lastPlacement.set(id, to);
    });
    ro.observe(trackEl);
    return () => ro.disconnect();
  }, [id]);

  return (
    <Tag
      {...rest}
      ref={(el: HTMLElement | null) => {
        trackRef.current = el;
      }}
      onPointerDownCapture={() => {
        inputSeen.current = true;
      }}
      className={`${track} ${className}`}
    >
      <span ref={pillRef} aria-hidden className={pill} />
      {children}
    </Tag>
  );
}

// Case-study pages keep their own quiet project label and back arrow
// (Figma 325:241 / 177:4238) — the new bar replaces the date widget with
// the logo, but a project page still needs a way back and a title.
const projectLabel = "px-2 text-[14px] font-medium leading-[18px] tracking-[-0.035px] text-text-subtle";
const backButtonClasses =
  "flex shrink-0 items-center justify-center rounded-full border border-border-subtle px-2.5 py-1.5 transition-transform duration-100 active:scale-95";

export default function Nav({ label }: { label?: string } = {}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const activeLink = links.find((l) => isActiveHref(pathname, l.activeMatch))?.href ?? "";

  return (
    // Fixed, not sticky: nothing here has spare ancestor height for
    // `sticky` to hold position within. Blur is a <ProgressiveBlur> behind
    // the content (see that file) so text scrolling under the bar fades
    // out smoothly instead of ending on a seam; -z-10 keeps it behind
    // every child (this element's own z-20 + fixed is the stacking context).
    <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-6 py-3">
      <ProgressiveBlur extend={28} className="-z-10" />
      <div className="flex items-center gap-3">
        {label && (
          <Link href="/" aria-label="Back to home" className={backButtonClasses}>
            <Image src="/images/home/work-back-arrow.svg" alt="" width={16} height={16} className={themedIcon} />
          </Link>
        )}
        {/* The logomark is a black glyph (unlike the near-white icon
            exports themedIcon assumes), so it inverts in dark mode only. */}
        <Link href="/" aria-label="Home" className="block shrink-0 transition-transform duration-100 active:scale-95">
          <Image
            src="/images/home/nav-logo-aw.svg"
            alt=""
            width={58}
            height={19}
            priority
            className="[.theme-dark_&]:invert"
          />
        </Link>
      </div>

      <div className="flex items-center gap-3">
        {label ? (
          <span className={projectLabel}>{label}</span>
        ) : (
          <Segmented as="nav" id="primary" activeKey={activeLink} aria-label="Primary" className="gap-2">
            {links.map((link) => {
              const active = isActiveHref(pathname, link.activeMatch);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  data-seg-active={active ? "" : undefined}
                  className={`${tabBase} ${active ? `${activeFallback} before:hidden` : ""}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </Segmented>
        )}

        {/* Theme segment: both icons always visible, the current theme's
            item raised (by the sliding pill). */}
        <Segmented id="theme" activeKey={theme} gateOnInput className="gap-1">
          <button
            type="button"
            data-seg-active={theme === "dark" ? "" : undefined}
            aria-label="Switch to dark mode"
            aria-pressed={theme === "dark"}
            onClick={() => theme !== "dark" && toggleTheme()}
            className={`${modeBase} ${theme === "dark" ? `${activeFallback} before:hidden` : ""}`}
          >
            <Image src="/images/home/half-moon.svg" alt="" width={16} height={16} className={themedIcon} />
          </button>
          <button
            type="button"
            data-seg-active={theme === "light" ? "" : undefined}
            aria-label="Switch to light mode"
            aria-pressed={theme === "light"}
            onClick={() => theme !== "light" && toggleTheme()}
            className={`${modeBase} ${theme === "light" ? `${activeFallback} before:hidden` : ""}`}
          >
            <Image src="/images/home/sun-light.svg" alt="" width={16} height={16} className={themedIcon} />
          </button>
        </Segmented>
      </div>
    </div>
  );
}
