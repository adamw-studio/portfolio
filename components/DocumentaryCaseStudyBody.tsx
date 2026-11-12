import Nav from "@/components/Nav";
import BottomEdgeFade from "@/components/BottomEdgeFade";
import HomeFooter from "@/components/HomeFooter";
import { StoryLine } from "@/components/case-study/StoryLine";
import DocumentaryLongForm from "@/components/case-study/documentary/DocumentaryLongForm";

// Rebuilt as one long scrolling page (Figma 165:2761) — see
// DocumentaryLongForm.tsx's own doc comment for the fuller reasoning,
// same treatment Beacon/Robotics already got this session.
//
// <Nav label="Symphony of Disorder"/> — same nav treatment as
// Beacon/Robotics' own pages (see BeaconCaseStudyBody.tsx's own doc
// comment for why this no longer also renders a separate
// <BackButton/> here — Nav owns that now). <BottomEdgeFade/> for the
// same reason every other long-scroll case-study page here has it.
export default function DocumentaryCaseStudyBody() {
  return (
    <>
      <Nav label="Symphony of Disorder" />
      {/* relative isolate: gives StoryLine's -z-10 a stacking context of
          its own, so the line paints above the page background but behind
          every piece of content. */}
      <div className="relative isolate">
        <StoryLine />
        <DocumentaryLongForm />
      </div>
      <HomeFooter />
      <BottomEdgeFade />
    </>
  );
}
