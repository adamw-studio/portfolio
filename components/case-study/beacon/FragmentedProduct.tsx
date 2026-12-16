import { BodyCopy, Exhibit } from "@/components/case-study/primitives";
import { Section, Prose } from "@/components/case-study/Section";

export default function FragmentedProduct() {
  return (
    <Section title="A fragmented product">
      <Prose>
        <BodyCopy>
          When I took ownership of the product, it lacked a clear and consistent design direction. Several designers
          had contributed to it intermittently between client projects, resulting in fragmented pattern and
          experiences. My first priority was to create a structure and establish a stronger design foundation.
        </BodyCopy>
        <BodyCopy>
          I worked with leadership to align on extending the design system we had built for Orchestro across all
          three products. This gave us a shared foundation for implementing components, interaction patterns and
          experiences consistently across the product suite.
        </BodyCopy>
      </Prose>
      <Exhibit
        src="/images/home/beacon-cosmos-ds-diagram-light.png"
        darkSrc="/images/home/beacon-cosmos-ds-diagram-dark.png"
        alt="Diagram showing Cosmos DS fanning out into three design systems: Athena DS, Metis DS, and Pantheon DS"
        frame={false}
      />
    </Section>
  );
}
