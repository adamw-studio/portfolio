import CaseHeader from "@/components/case-study/CaseHeader";

const metaRow = "flex w-full items-center justify-between font-sans text-[14px] leading-normal tracking-[-0.112px]";

export default function Header() {
  return (
    <CaseHeader title="Making kids robotics programs affordable, accessible, educational, fair and fun" meta={["UX Lead, UI Designer", "2021-2022"]}>
      <div className="mt-3 flex w-full flex-col gap-1.5">
        <div className={metaRow}>
          <p className="text-text-subtle">Project</p>
          <p className="text-right text-text-primary">Revolution Robotics</p>
        </div>
        <div className={metaRow}>
          <p className="text-text-subtle">Year</p>
          <p className="text-right text-text-primary">2021-22</p>
        </div>
        <div className={metaRow}>
          <p className="text-text-subtle">Team</p>
          <p className="text-right text-text-primary">Borbala German (UX Researcher)</p>
        </div>
      </div>
    </CaseHeader>
  );
}
