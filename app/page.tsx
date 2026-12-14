import Nav from "@/components/Nav";
import AboutCardStack from "@/components/AboutCardStack";
import SelectedWorks from "@/components/SelectedWorks";
import HomeFooter from "@/components/HomeFooter";
import BottomEdgeFade from "@/components/BottomEdgeFade";
import { ThemeProvider } from "@/components/ThemeContext";
import { bodyText } from "@/components/typography";
import { Reveal } from "@/components/Reveal";
import { TextReveal } from "@/components/TextReveal";

export default function Home() {
  return (
    <ThemeProvider>
      {/* Nav is `fixed` (see Nav.tsx) — out of normal document flow, so it
          never pushes this content down on its own. Nav is back at the
          *top* of the viewport again (Figma 41:10445's own redesign,
          after a stint bottom-anchored). 124px lands the intro ~60px
          below the bar's own bottom edge (measured live: top-6 (24px) +
          the pill's own ~36px height = 64px, then +60px of real
          breathing room on top of that) — reported live as wanting the
          intro noticeably closer to the bar than the previous 180px
          (~116px of clearance) read as. Same value at every viewport:
          Nav's own height/offset don't change on mobile (no responsive
          classes on it), so there's no separate mobile figure to tune.
          Everything below the intro is normal flow under this one
          padding value, so it all shifts up together with no separate
          change needed. */}
      <Nav />

      <div className="mx-auto w-full max-w-[688px] pt-[124px]">
        {/* Figma 51:10930 — one flat 80px gap among the intro block, the
            card cluster, and "What I do", not the nested 100/120 two-
            rhythm structure (and flourish-divider elements) an earlier,
            different fetch (46:10661) had specified. 80px, not the
            100px this page carried until a fresh re-check of this same
            node's own metadata: its code export's own `gap-[100px]`
            class was trusted over two consistent direct pixel
            measurements of both internal gaps (each independently
            measuring 80px, not 100, across two different snapshots of
            this file) — that measured reality wins now rather than the
            class name, which apparently doesn't survive this node's own
            rotated-content children cleanly. */}
        <div className="flex flex-col gap-20">
          {/* Figma 21:1457 (light) / 21:1335 (dark): the page opens on a
              hairline rule and the bio — no heading above it any more —
              followed by the Email / LinkedIn / Instagram row, all in a
              600px column. 4px between the rule and the text (pt-1),
              12px between the bio and the links, 24px between the links. */}
          <div className="mx-auto w-full max-w-[600px] border-t border-border-subtle pt-1">
            <div className="flex flex-col gap-3">
              <TextReveal
                as="p"
                text="I’m Adam Weber, a Senior Product Designer at McKinsey & Company. Currently leading design for Beacon and co-designing Orchestro. Over the last 5+ years, I’ve gone from brand design to building products from scratch and working on enterprise software."
                delay={100}
                stagger={18}
                duration={600}
                className={bodyText}
              />
              {/* Light theme's link colour is Figma's 50% text, which sits
                  between this project's 40% (text-subtle) and 70%
                  (text-secondary) tokens: subtle in light, secondary in
                  dark, where Figma's value is 70%. */}
              <div className={`flex items-start gap-6 text-text-subtle [.theme-dark_&]:text-text-secondary ${bodyText}`}>
                {[
                  { label: "Email", href: "mailto:weberadam54@gmail.com", external: false },
                  { label: "Linkedin", href: "https://www.linkedin.com/in/adam-weber-b6a75616b/", external: true },
                  { label: "Instagram", href: "https://www.instagram.com/awds.lab/?hl=en", external: true },
                ].map(({ label, href, external }) => (
                  <a
                    key={label}
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="transition-colors duration-150 hover:text-text-primary"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Figma 14:7194 — narrower (655px) than the 688px column it
              lives in, so it doesn't need to break out of the column as
              its own full-width section the way it once did. */}
          <AboutCardStack />

          {/* Approach: the same hairline rule and 600px column as the
              intro. Only the lead paragraph reveals — the second stays
              plain, the "don't animate every line of long-form copy"
              restraint. */}
          <div className="mx-auto w-full max-w-[600px] border-t border-border-subtle pt-1">
            <div className="flex flex-col gap-3">
              <Reveal as="p" tier="body" className={bodyText}>
                I own my work end to end, from early concepts to shipped outcomes. I’ve worked on large enterprise
                products as well as smaller, ambitious ones, but I’m most energized when I’m close to the problem,
                shaping ideas from the ground up and seeing my work make a real difference.
              </Reveal>
              <p className={bodyText}>
                That’s when design feels most meaningful to me: when a small team comes together around an existing
                problem, cares deeply about solving it, and maybe, along the way, changes a little piece of the world.
              </p>
            </div>
          </div>
        </div>

        {/* 80px — re-confirmed against a fresh re-check of Figma
            51:10930's own metadata: the intro block and the Selected
            Works row are both children of one shared wrapper frame now
            (76:344), the intro block's own height (793.54) plus this
            80px lands exactly on the cards row's own y (873.54). Not
            part of the gap-20 rhythm above them (that flex column ends
            at the intro block; this is its own margin below it, not a
            shared gap value), and it isn't a coincidence that it's the
            same 80px either — same rhythm, just expressed as a margin
            here since Selected Works itself breaks out of this column
            for its own full-bleed row. */}
        <div className="mt-20">
          <SelectedWorks />
        </div>
      </div>

      {/* HomeFooter renders as its own full-bleed <footer> outside this
          column (it does its own 688px centering + horizontal page
          padding, since Robotics/Beacon/Documentary also render it
          directly with no such column around it) — so unlike Selected
          works and everything above it, it gets none of the gap-[100px]
          flex spacing for free. Figma's own footer content (15:7443) is a
          full member of that same 100px-gapped column, so this margin
          reproduces that gap by hand instead, without changing
          HomeFooter itself and risking the spacing every other page
          using it already has tuned around its current no-top-margin
          behavior. */}
      <div className="mt-[100px]">
        <HomeFooter />
      </div>

      <BottomEdgeFade />
    </ThemeProvider>
  );
}
