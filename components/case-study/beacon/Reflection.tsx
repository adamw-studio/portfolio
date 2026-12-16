import { BodyCopy, Exhibit } from "@/components/case-study/primitives";
import { Section, Prose } from "@/components/case-study/Section";

// The workshop recap is a flat hand-drawn graphic with two theme-specific
// exports (its five brand colors would shift under a CSS invert), 664x311.
export default function Reflection() {
  return (
    <Section title="Reflection on user’s feedback">
      <Prose>
        <BodyCopy>
          After the interviews, we shared our findings with leadership and aligned on the need for a clear plan to
          turn these insights into action. I was invited to London to prepare and lead a workshop with the
          leadership team.
        </BodyCopy>
        <BodyCopy>
          Rather than jumping straight into features and solutions, I designed the session to push us beyond our
          usual ways of thinking and focus on bigger question: What should the next generation of Beacon become?
        </BodyCopy>
        <BodyCopy>
          The goal was to define a shared product vision, one that addressed the challenges we heard from users
          while also responding to shifts in the market and the rapidly evolving possibilities of AI.
        </BodyCopy>
      </Prose>
      <Exhibit
        src="/images/home/beacon-workshop-questions-light.png"
        darkSrc="/images/home/beacon-workshop-questions-dark.png"
        alt="Five hand-drawn workshop questions that framed the discussion: What is quality? Why are we drawn to things that are quality? What would be your 11-star experience? What makes a great product? Treasure Island."
        height={311}
        frame={false}
      />
    </Section>
  );
}
