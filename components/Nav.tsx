"use client";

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

const track = "flex items-center rounded-full bg-bg-secondary p-0.5";
const raised = "bg-bg-default shadow-[0px_0px_0px_1px_#0000000f,0px_1px_1px_0px_#00000008,0px_2px_4px_0px_#00000008]";
const tabBase =
  "flex h-7 items-center justify-center rounded-full px-3 py-1 text-[14px] font-medium leading-[18px] tracking-[-0.035px] whitespace-nowrap text-text-primary transition-[background-color,box-shadow] duration-150";
const modeBase = "flex size-7 items-center justify-center rounded-full p-1 transition-[background-color,box-shadow] duration-150";

// Case-study pages keep their own quiet project label and back arrow
// (Figma 325:241 / 177:4238) — the new bar replaces the date widget with
// the logo, but a project page still needs a way back and a title.
const projectLabel = "px-2 text-[14px] font-medium leading-[18px] tracking-[-0.035px] text-text-subtle";
const backButtonClasses =
  "flex shrink-0 items-center justify-center rounded-full border border-border-subtle px-2.5 py-1.5 transition-transform duration-100 active:scale-95";

export default function Nav({ label }: { label?: string } = {}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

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
          <nav aria-label="Primary" className={`${track} gap-2`}>
            {links.map((link) => {
              const active = isActiveHref(pathname, link.activeMatch);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`${tabBase} ${active ? raised : "hover:bg-bg-tertiary"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Theme segment: both icons always visible, the current theme's
            item raised. */}
        <div className={`${track} gap-1`}>
          <button
            type="button"
            aria-label="Switch to dark mode"
            aria-pressed={theme === "dark"}
            onClick={() => theme !== "dark" && toggleTheme()}
            className={`${modeBase} ${theme === "dark" ? raised : ""}`}
          >
            <Image src="/images/home/half-moon.svg" alt="" width={16} height={16} className={themedIcon} />
          </button>
          <button
            type="button"
            aria-label="Switch to light mode"
            aria-pressed={theme === "light"}
            onClick={() => theme !== "light" && toggleTheme()}
            className={`${modeBase} ${theme === "light" ? raised : ""}`}
          >
            <Image src="/images/home/sun-light.svg" alt="" width={16} height={16} className={themedIcon} />
          </button>
        </div>
      </div>
    </div>
  );
}
