import Hero from "@/components/case-study/beacon/Hero";
import HowItStarted from "@/components/case-study/beacon/HowItStarted";
import FragmentedProduct from "@/components/case-study/beacon/FragmentedProduct";
import CollectingInsights from "@/components/case-study/beacon/CollectingInsights";
import Reflection from "@/components/case-study/beacon/Reflection";
import TurningPoint from "@/components/case-study/beacon/TurningPoint";
import SoWhereAreWeNow from "@/components/case-study/beacon/SoWhereAreWeNow";

// Figma 51:7397 — one 664px column centered on the page: the title, then
// every section 64px apart (the hero sits 96px above the first), with the two
// image carousels breaking out to the full viewport width inside
// SoWhereAreWeNow. The old Quick review row and the scrolling key-findings
// row are gone: the findings are a deck inside "Collecting insights" now.
//
// The bottom padding is the gap above the shared full-bleed HomeFooter that
// BeaconCaseStudyBody renders right after this component.
export default function BeaconLongForm() {
  return (
    <div className="mx-auto flex w-full flex-col items-center gap-24 pb-24 pt-[116px]">
      <Hero />
      <div className="flex w-full max-w-[664px] flex-col items-center gap-16">
        <HowItStarted />
        <FragmentedProduct />
        <CollectingInsights />
        <Reflection />
        <TurningPoint />
        <SoWhereAreWeNow />
      </div>
    </div>
  );
}
