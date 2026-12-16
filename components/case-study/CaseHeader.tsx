import { Fragment, type ReactNode } from "react";
import { Heading } from "@/components/case-study/primitives";

/**
 * The top of every project page (Figma 51:7397): the title at 32px, then one
 * quiet meta line ("Lead designer / 2026-") in the secondary text color, 12px
 * apart, in the 664px content column. `children` is for a page's extra detail
 * rows (Project / Year / Team), which sit 12px under the meta line.
 */
export default function CaseHeader({
  title,
  meta,
  children,
}: {
  title: string;
  meta: string[];
  children?: ReactNode;
}) {
  return (
    <header className="flex w-full max-w-[664px] flex-col gap-3">
      <Heading size="title">{title}</Heading>
      <div className="flex items-center gap-3 font-sans text-[14px] leading-[22px] tracking-[-0.035px] text-text-secondary">
        {meta.map((item, i) => (
          <Fragment key={item}>
            {i > 0 && <p aria-hidden>/</p>}
            <p>{item}</p>
          </Fragment>
        ))}
      </div>
      {children}
    </header>
  );
}
