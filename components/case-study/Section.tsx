import type { ReactNode } from "react";
import { Heading } from "@/components/case-study/primitives";

/**
 * One titled block of a project page (Figma 51:7397): a 20px heading, 8px
 * under it the body, and inside the body 24px between paragraphs and 36px
 * before an image or other exhibit. Sections themselves are spaced 64px
 * apart by whatever column holds them.
 */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex w-full max-w-[664px] flex-col gap-2">
      <Heading size="section">{title}</Heading>
      <div className="flex w-full flex-col gap-9">{children}</div>
    </section>
  );
}

/** Paragraphs of one block: 24px apart. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-6">{children}</div>;
}
