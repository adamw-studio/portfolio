import CaseHeader from "@/components/case-study/CaseHeader";

const metaRow = "flex w-full items-center justify-between font-sans text-[14px] leading-normal tracking-[-0.112px]";

export default function Header() {
  return (
    <CaseHeader title="Designing the poster and typography system for a documentary" meta={["Graphic Designer, Executive Producer", "2025"]}>
      <div className="mt-3 flex w-full flex-col gap-1.5">
        <div className={metaRow}>
          <p className="text-text-subtle">Project</p>
          <p className="text-right text-text-primary">Symphony of Disorder</p>
        </div>
        <div className={metaRow}>
          <p className="text-text-subtle">Year</p>
          <p className="text-right text-text-primary">2025</p>
        </div>
      </div>
    </CaseHeader>
  );
}
