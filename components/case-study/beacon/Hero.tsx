import CaseHeader from "@/components/case-study/CaseHeader";

// Figma 51:7397 — plain title and one meta line on the page background; the
// Quick review card stack that used to sit under it is gone from this page.
export default function Hero() {
  return (
    <CaseHeader
      title="Designing how agentic AI helps founders research, validate and turn ideas into ventures."
      meta={["Lead designer", "2026-"]}
    />
  );
}
