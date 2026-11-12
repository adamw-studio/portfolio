import Hero from "@/components/case-study/beacon/Hero";
import QuickReviewRow from "@/components/case-study/beacon/QuickReviewRow";
import HowItStarted from "@/components/case-study/beacon/HowItStarted";
import FragmentedProduct from "@/components/case-study/beacon/FragmentedProduct";
import CollectingInsights from "@/components/case-study/beacon/CollectingInsights";
import KeyFindingsRow from "@/components/case-study/beacon/KeyFindingsRow";
import Reflection from "@/components/case-study/beacon/Reflection";
import WorkshopQuestionsExhibit from "@/components/case-study/beacon/WorkshopQuestionsExhibit";
import TurningPoint from "@/components/case-study/beacon/TurningPoint";
import SoWhereAreWeNow from "@/components/case-study/beacon/SoWhereAreWeNow";

// Figma 136:5703 ("Beacon-Project-Page") — rebuilt as one long scrolling
// page again, not the page-by-page card carousel Beacon shipped with
// before (see components/case-study/beacon/pages.tsx's own git history —
// that file and every "*Page.tsx" component it pointed at are removed,
// not just unlisted, along with this rebuild). Every section here shares
// one left edge at max-w-[512px] (Figma's own narrative column), except
// the two horizontal card rows (Quick review / Key findings), which
// break out to this page's own full max-w-[1240px] — the widest
// element in Figma's own frame, so this page's outer container matches
// it rather than the narrower 688px column the rest of the site's pages
// use.
//
// Two genuinely new components exist because of this rebuild:
// - CardRow (components/case-study/): a lighter sibling of
//   CaseStudyStage carrying the SAME scroll/scale/drag/Prev-Next feel,
//   for a card row embedded *in* a page rather than a page-level stage.
//   Reused by both QuickReviewRow and KeyFindingsRow below — exactly the
//   "reuse this animation wherever cards need to scroll horizontally"
//   this rebuild was asked for.
// - SummaryCard (components/case-study/primitives.tsx): the "Card /
//   Default" tile both of those rows render.
//
// Every section's own doc comment covers what carried over from the old
// carousel's components (most copy/diagrams did, verbatim) vs. what's
// genuinely new in this fetch (the Quick review/Key findings rows
// themselves, and four re-sourced images in SoWhereAreWeNow).
// WorkshopQuestionsExhibit replaces this section's own earlier
// QualityTiles.tsx (an interactive sticky-note fan) with a single flat
// recap image, on direct instruction — see that file's own doc comment.
export default function BeaconLongForm() {
  return (
    // items-center, not a single shared max-w-[1240px] column with every
    // section left-aligned inside it: Figma's own layout has the narrow
    // 512px text column sitting at EQUAL margins on both sides of the
    // 1440px canvas (464px left, 464px right — it only reads as
    // "left-aligned" because the wide card rows share that same left
    // edge, not because the text itself is). Each section centers on the
    // page independently instead, at its own natural width — the 512px
    // narrow ones true-centered, the two CardRow sections breaking out
    // wider (their own max-w-[1240px]) the same way SelectedWorks.tsx's
    // own row already breaks out past the home page's narrower column.
    //
    // Vertical rhythm — deliberately NOT Figma's literal 44px top-level /
    // 64px inner values anymore (those were measured off 148:7432, and
    // they invert the hierarchy: a break *between* major sections,
    // including prose-to-wide-card-row, came out smaller than a break
    // between two subsections of the same block, so the page's biggest
    // transitions read as its weakest). Reported as spacing that didn't
    // feel right; now every level is strictly larger than the one inside
    // it: 96px (64 on phones) between major blocks, 64px (48) between
    // subsections of one block, 44px inside the intro (Hero + Quick
    // review read as one opening unit, so they stay close). Same system
    // on Robotics/Documentary/Monday.
    //
    // Bottom padding (64px phones / 96px desktop) is the gap above the
    // shared full-bleed HomeFooter, which BeaconCaseStudyBody renders right
    // after this component — outside this column, so it can sit flush to
    // the viewport edges like the Nav does (see HomeFooter.tsx's own doc).
    <div className="mx-auto flex w-full flex-col items-center gap-16 pb-16 pt-32 sm:gap-24 sm:pb-24 sm:pt-36">
      <div className="flex w-full flex-col items-center gap-11">
        <Hero />
        <QuickReviewRow />
      </div>
      <div className="flex w-full max-w-[512px] flex-col gap-12 sm:gap-16">
        <HowItStarted />
        <FragmentedProduct />
        <CollectingInsights />
      </div>
      <KeyFindingsRow />
      <Reflection />
      <div className="w-full max-w-[512px]">
        <WorkshopQuestionsExhibit />
      </div>
      <div className="flex w-full max-w-[512px] flex-col gap-12 sm:gap-16">
        <TurningPoint />
        <SoWhereAreWeNow />
      </div>
    </div>
  );
}
