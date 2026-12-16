import { BodyCopy } from "@/components/case-study/primitives";
import { Section, Prose } from "@/components/case-study/Section";
import KeyFindingsStack from "@/components/case-study/beacon/KeyFindingsStack";

// The three findings used to be a scrolling card row further down the page;
// in the Figma 51:7397 layout they are a stacked deck right under the copy.
export default function CollectingInsights() {
  return (
    <Section title="Collecting insights">
      <Prose>
        <BodyCopy>
          Once we aligned on a consistent visual language, I shifted my focus to understanding Beacon more deeply:
          how it worked, how people were using it, and where the experience was falling short.
        </BodyCopy>
        <BodyCopy>
          I had heard many perspectives from leadership and colleagues who had previously worked on the product, but
          I wanted to go beyond internal assumptions and hear directly from users. So I started interviewing existing
          Beacon users and confirm, build up the personas we build for.
        </BodyCopy>
        <BodyCopy>
          The first round of interviews revealed a clear pattern: people loved the concept of Beacon, but struggled
          with the experience. They described the product as outdated, found it difficult to navigate between stages
          and most importantly didn’t fully trust the AI-generated outputs they received.
        </BodyCopy>
      </Prose>
      <KeyFindingsStack />
    </Section>
  );
}
