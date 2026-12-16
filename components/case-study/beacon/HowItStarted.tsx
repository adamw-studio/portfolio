import { BodyCopy, Exhibit } from "@/components/case-study/primitives";
import { Section, Prose } from "@/components/case-study/Section";

// Two real theme-specific exports of the portfolio diagram (dark ink for the
// light theme, light ink for the dark one), shown whole at 664x240.
export default function HowItStarted() {
  return (
    <Section title="How it started">
      <Prose>
        <BodyCopy>
          After 1.5 years of working on client business-building projects at McKinsey, I joined Orchestro (formerly
          LINK) as its first full-time designer. Orchestro is an internal B2B platform that helps businesses define
          and track their goals, consolidate information into a unified view, and uncover bottlenecks and
          opportunities through AI-powered insights. Over time, the team went through significant changes.
        </BodyCopy>
        <BodyCopy>
          Six months ago, two additional products - Beacon and I2I - joined the Orchestro portfolio. With three
          products and two designers on the team, we divided ownership across the product suite and I took on the
          role of Lead Designer for Beacon and stayed as co-designer for Orchestro.
        </BodyCopy>
      </Prose>
      <Exhibit
        src="/images/home/beacon-portfolio-diagram-light.png"
        darkSrc="/images/home/beacon-portfolio-diagram-dark.png"
        alt="Diagram showing Portfolio fanning out into three products: Beacon, I2I, and Orchestro"
        frame={false}
      />
    </Section>
  );
}
