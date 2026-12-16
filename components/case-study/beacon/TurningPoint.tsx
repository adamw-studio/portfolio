import { BodyCopy, Exhibit } from "@/components/case-study/primitives";
import { Section, Prose } from "@/components/case-study/Section";

// All the copy first, then the "Beam" annotations at 664x441 (Figma 52:7534).
export default function TurningPoint() {
  return (
    <Section title="Turning point">
      <Prose>
        <BodyCopy>
          The workshop marked a turning point. We started thinking about Beacon differently, not as a rigid,
          step-by-step experience, but as something more conversational, flexible, and user-led.
        </BodyCopy>
        <BodyCopy>
          We aligned on an incremental path toward Beacon 2.0; gradually introducing our new visual language while
          rethinking the core product experience. My role was to continue learning from our users while designing
          this new direction.
        </BodyCopy>
        <BodyCopy>
          Beacon 2.0 would become a chat-led experience, introducing new interaction patterns that allow users to
          navigate more freely, explore ideas naturally, and stay in control of their journey, putting them in the
          driver’s seat rather than making them a passenger.
        </BodyCopy>
      </Prose>
      <Exhibit
        src="/images/home/beacon-beam-diagram-light.png"
        darkSrc="/images/home/beacon-beam-diagram-dark.png"
        alt="Three annotated notes tracing the Beam concept: What if the entire journey could unfold through conversation? Users stay in control, Beacon guides rather than dictates. We called it Beam, a concept inspired by light and guidance, replacing rigid flows with a more fluid path forward."
        height={441}
        frame={false}
      />
    </Section>
  );
}
