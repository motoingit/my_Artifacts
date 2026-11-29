import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Eyebrow from "../components/ui/Eyebrow.jsx";
import SubjectIcon from "../components/ui/SubjectIcon.jsx";
import {
  subjectBadgeClassFor,
  subjectItems,
  subjectPracticalCount,
  subjects,
} from "../data/catalog.js";

export default function ArtifactsPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-[980px] mx-auto px-5 py-[33px] sm:px-[clamp(24px,5vw,60px)] sm:py-[50px]"
    >
      <Eyebrow>ARTIFACTS LIBRARY</Eyebrow>
      <h1 className="font-[family-name:var(--font-display)] font-bold text-[27px] sm:text-[clamp(27px,3vw,36px)] tracking-[-1.1px] mt-3 mb-2">
        All Artifacts
      </h1>
      <p className="text-[13px] text-[#87919d] m-0 mb-8 max-w-[560px]">
        Explore every subject and interactive practical from one place, or click
        any subject in the sidebar to view its overview and artifacts.
      </p>

      <div className="space-y-8">
        {subjects.map((subject) => {
          const items = subjectItems(subject);
          const count = subjectPracticalCount(subject);
          return (
            <section
              key={subject.id}
              className="border border-line bg-white rounded-xl p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#eff1f3]">
                <div className="flex items-center gap-3">
                  <div
                    className={`size-9 rounded-[9px] grid place-items-center shrink-0 ${subjectBadgeClassFor(subject.tone)}`}
                  >
                    <SubjectIcon subjectId={subject.id} className="size-4.5" />
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] font-bold text-base sm:text-lg m-0">
                      {subject.title}
                    </h2>
                    <p className="text-[11px] text-[#87919d] m-0">
                      {subject.short} · {count} artifact{count === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/subjects/${subject.id}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4969bd] hover:underline"
                >
                  <span>Subject overview</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-2.5">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    className="flex items-start sm:items-center gap-3 p-3.5 rounded-lg border border-[#eef1f5] hover:border-[#c7d3ea] hover:bg-[#fafbfe] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-[family-name:var(--font-display)] font-bold text-[13px] m-0 text-ink">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-[#7f8995] mt-1 mb-0">
                        {item.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand shrink-0">
                      <span>Open</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
