"use client";

import { useEffect, useState } from "react";
import { BUDAPEST_TZ } from "@/components/budapestClock";

// Figma 51:6464 — one row: "Adam Weber", a 1px divider and a live clock on
// the left; Email / Instagram / Are.na / CV on the right. 14px/22px Regular
// in text-primary throughout, 22px between items.
//
// The clock is Budapest's wall time (the same "this is MY clock, not the
// visitor's" rule as budapestClock.ts), with seconds, ticking once a second.
// It starts empty and fills in after mount — the server has no reliable
// "now" for a statically pre-rendered page — and the placeholder holds the
// slot's width so the row doesn't jump.
//
// CV has no URL yet: set `href` below and it becomes a link.
// Until then it renders as plain text, not dead "#" links.
const LINKS: { label: string; href?: string; external?: boolean }[] = [
  { label: "Email", href: "mailto:weberadam54@gmail.com" },
  { label: "Instagram", href: "https://www.instagram.com/awds.lab/?hl=en", external: true },
  { label: "Are.na", href: "https://www.are.na/adam-weber", external: true },
  { label: "CV", href: undefined, external: true },
];

const TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: BUDAPEST_TZ,
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

const textStyle = "text-[14px] leading-[22px] tracking-[-0.035px] text-text-primary";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span suppressHydrationWarning className="inline-block min-w-[69px] tabular-nums" aria-label="Local time in Budapest">
      {now ? TIME_FORMAT.format(now) : " "}
    </span>
  );
}

/**
 * Site footer, shared by the home page and the four project pages. Full-bleed
 * (-mx-4 cancels the ThemeProvider wrapper's px-4) on the same 24px side inset as the fixed Nav (Nav.tsx px-6), so the logo / name and the
 * theme toggle / links line up at every width, and `relative z-20` so it stays above BottomEdgeFade's
 * blur at the very bottom edge. `clearPager` adds room under it, below md, for the fixed
 * Close / Next pill on project pages (from md up the pill shares its row). The two halves wrap onto separate lines when
 * they don't fit side by side, the right half staying flush right.
 */
export default function HomeFooter({ clearPager = false }: { clearPager?: boolean }) {
  return (
    <footer className={`relative z-20 -mx-4 px-6 ${clearPager ? "pb-[72px] md:pb-6" : "pb-6"}`}>
      <div className={`flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 ${textStyle}`}>
        <div className="flex items-center gap-[22px] whitespace-nowrap">
          <p>Adam Weber</p>
          <span aria-hidden className="h-6 w-px bg-border-subtle" />
          <Clock />
        </div>
        <ul className="ml-auto flex items-center gap-[22px] whitespace-nowrap">
          {LINKS.map(({ label, href, external }) => (
            <li key={label}>
              {href ? (
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="transition-opacity duration-150 hover:opacity-60"
                >
                  {label}
                </a>
              ) : (
                <span>{label}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
