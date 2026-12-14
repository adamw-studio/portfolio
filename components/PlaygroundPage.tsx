import Nav from "@/components/Nav";
import BottomEdgeFade from "@/components/BottomEdgeFade";
import OnTheSideGrid from "@/components/OnTheSideGrid";
import { ThemeProvider } from "@/components/ThemeContext";

// "On the side" (Figma 25:2470): a full-width grid of project stills under
// the fixed Nav, replacing the old pannable canvas (PlaygroundCanvas.tsx and
// its cards are still in the repo, just no longer rendered here). 87px from
// the top is Figma's own offset below the bar; -mx-4 px-6 cancels the
// ThemeProvider wrapper's px-4 so the grid sits 24px from the viewport
// edges, the same inset as the nav and footer.
export default function PlaygroundPage() {
  return (
    <ThemeProvider>
      <Nav />
      <main className="-mx-4 px-6 pb-16 pt-[87px]">
        <OnTheSideGrid />
      </main>
      <BottomEdgeFade />
    </ThemeProvider>
  );
}
