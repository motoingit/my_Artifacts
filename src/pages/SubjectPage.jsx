import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Eyebrow from "../components/ui/Eyebrow.jsx";
import SubjectIcon from "../components/ui/SubjectIcon.jsx";
import { subjectBadgeClassFor, subjectItems } from "../data/catalog.js";

export default function SubjectPage({ subject }) {
  const items = subjectItems(subject);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-[980px] mx-auto px-5 py-[33px] sm:px-[clamp(24px,5vw,60px)] sm:py-[50px]"
    >
      <Eyebrow>SUBJECT OVERVIEW</Eyebrow>
      <div className="flex items-start sm:items-center gap-3 sm:gap-5 mt-5 mb-[22px]">
        <div
          className={`size-[43px] sm:size-[55px] rounded-[14px] grid place-items-center shrink-0 ${subjectBadgeClassFor(subject.tone)}`}
        >
          <SubjectIcon
            subjectId={subject.id}
            className="size-5 sm:size-6"
          />
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-display)] font-bold text-[25px] sm:text-[clamp(27px,3vw,36px)] tracking-[-1.1px] mb-[5px]">
            {subject.title}
          </h1>
          <p className="text-[11px] sm:text-[13px] text-[#87919d] leading-[1.6] m-0">
            {subject.description}
          </p>
        </div>
      </div>

      <section className="py-[18px]">
        <div className="grid gap-2.5">
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className="flex items-start sm:items-center gap-2.5 sm:gap-[15px] p-[13px] sm:p-[18px] bg-white border border-line rounded-[10px] hover:border-[#c7d3ea] motion-safe:hover:-translate-y-0.5 motion-safe:transition-all"
            >
              <span className="size-[34px] rounded-[9px] bg-[#eef3ff] grid place-items-center text-brand shrink-0">
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="font-[family-name:var(--font-display)] font-bold text-sm m-0 mb-[5px]">
                  {item.title}
                </h2>
                <p className="text-[#7f8995] text-[11px] mb-[7px]">
                  {item.description}
                </p>
                <span className="text-[10px] text-[#9ba4ad]">
                  Interactive visualization
                </span>
              </div>
              <b className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#506db2] whitespace-nowrap">
                <span>Open practical</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </b>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
