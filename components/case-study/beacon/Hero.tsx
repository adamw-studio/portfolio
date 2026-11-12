// Figma 136:6000 — this rebuild's own hero: no gradient cover card
// (the page-by-page carousel's own OverviewPage had one; this long-form
// rebuild's re-fetch of the page shows plain text directly on the page
// background instead, confirmed as a real design change, not a missing
// fetch).
//
// Headline + subline, not the single sentence this used to be ("Designing
// how agentic AI helps founders research, validate and turn ideas into
// ventures."): that line describes the activity, not what changed or why
// it matters. The headline now states the strategic shift this case study
// is about — from a rigid, step-by-step workflow to a conversational AI
// co-pilot (the Beacon 2.0 direction, see TurningPoint.tsx) — chosen over a
// trust-framed alternative ("Making AI-generated venture plans trustworthy
// enough for founders to act on"); the old sentence is kept verbatim as the
// subline, explaining what the product is. If a real, shareable metric
// becomes available (time-to-first-plan, workflow completion, a trust
// score), it belongs in the headline or a chip under it — deliberately not
// invented here.
export default function Hero() {
  return (
    <div className="flex w-full max-w-[512px] flex-col gap-1">
      <div className="flex items-center gap-2.5 font-sans text-[14px] italic leading-6 tracking-[-0.112px] text-text-subtle">
        <p>Lead designer</p>
        <p>/</p>
        <p>2026</p>
      </div>
      <div className="flex flex-col gap-2">
        <p className="font-sans text-[24px] font-semibold leading-7 tracking-[-0.192px] text-balance text-text-primary">
          From rigid workflow to AI co-pilot: rebuilding Beacon around conversation
        </p>
        <p className="font-sans text-[14px] leading-6 tracking-[-0.112px] text-pretty text-text-secondary">
          Designing how agentic AI helps founders research, validate and turn ideas into ventures.
        </p>
      </div>
    </div>
  );
}
