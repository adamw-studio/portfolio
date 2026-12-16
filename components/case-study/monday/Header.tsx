import Image from "next/image";
import CaseHeader from "@/components/case-study/CaseHeader";
import { themedIcon } from "@/components/themedIcon";

const metaRow = "flex w-full items-center justify-between font-sans text-[14px] leading-normal tracking-[-0.112px]";

export default function Header() {
  return (
    <CaseHeader title="Designing a visual system for Monday, a creative collective" meta={["2026"]}>
      <div className="mt-3 flex w-full flex-col gap-1.5">
        <div className={metaRow}>
          <p className="text-text-subtle">Website</p>
          <a
            href="https://monnndayyy.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-text-primary transition-colors hover:text-text-secondary"
          >
            Monday
            <Image src="/images/home/arrow-up-right.svg" alt="" width={16} height={16} className={themedIcon} />
          </a>
        </div>
        <div className={metaRow}>
          <p className="text-text-subtle">Role</p>
          <p className="text-right text-text-primary">Brand Designer</p>
        </div>
      </div>
    </CaseHeader>
  );
}
