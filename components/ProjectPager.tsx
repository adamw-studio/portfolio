import Link from "next/link";
import { nextProject, type ProjectSlug } from "@/components/projects";

// Figma 56:7937 — "Close / Next", pinned to the bottom of every project
// page. Close closes the project and returns to the home page; Next opens
// the next project in the home page's order (the last one wraps to the
// first). The same pill as the nav's tabs: a bg-secondary track with 28px
// chips in 14px Medium, Close being the raised one.
const raisedShadow = "shadow-[0px_0px_0px_1px_#0000000f,0px_1px_1px_0px_#00000008,0px_2px_4px_0px_#00000008]";
const chip =
  "flex h-7 items-center justify-center rounded-full px-3 py-1 text-[14px] font-medium leading-[18px] tracking-[-0.035px] whitespace-nowrap text-text-primary transition-[background-color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none";

export default function ProjectPager({ current }: { current: ProjectSlug }) {
  return (
    // md:bottom-5 — at the end of the page the pager sits on the footer's own
    // row (footer is 24px of bottom padding under a 24px row; the pager is 32px
    // tall, so its bottom edge is 20px up). Below md the footer wraps onto two
    // lines, so it gets its own strip instead (HomeFooter clearPager).
    // z-30: above the footer (z-20) and BottomEdgeFade (z-10), which it
    // floats over. The nav is a plain bar, so nothing here needs to clear it.
    <nav
      aria-label="Project navigation"
      className="fixed bottom-6 left-1/2 md:bottom-5 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-bg-secondary p-0.5 backdrop-blur-[5px]"
    >
      <Link href="/" className={`${chip} bg-bg-default ${raisedShadow}`}>
        Close
      </Link>
      <Link href={`/work/${nextProject(current)}`} className={`${chip} hover:bg-bg-tertiary`}>
        Next
      </Link>
    </nav>
  );
}
