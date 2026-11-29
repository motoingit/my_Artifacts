import { ArrowUpRight, Search, Share2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import BrandLink from "../components/ui/BrandLink.jsx";
import Eyebrow from "../components/ui/Eyebrow.jsx";
import SubjectIcon from "../components/ui/SubjectIcon.jsx";
import {
  practicals,
  subjectBadgeClassFor,
  subjectPracticalCount,
  subjects,
} from "../data/catalog.js";

export default function Home({ onSearch }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-[1190px] mx-auto px-5 sm:px-[34px] md:px-[54px]"
    >
      <section className="pt-[57px] pb-9 sm:pt-[82px] sm:pb-[50px] max-w-[680px]">
        <Eyebrow muted={false} className="flex items-center">
          <span
            aria-hidden="true"
            className="size-[7px] bg-[#5ca987] rounded-full inline-block mr-2"
          />
          INTERACTIVE LEARNING, MADE CLEAR
        </Eyebrow>
        <h1 className="font-[family-name:var(--font-display)] font-bold text-[43px] sm:text-[clamp(40px,5vw,58px)] tracking-[-2px] sm:tracking-[-2.9px] leading-[1.12] mt-5 mb-[15px]">
          Understand the idea.
          <br />
          <span className="text-brand">See it in action.</span>
        </h1>
        <p className="text-[13px] sm:text-[15px] text-[#75818e] leading-[1.8] max-w-[540px] mb-[26px]">
          My Visuals turns computer science concepts into hands-on explorations.
          Follow an algorithm, change the inputs, and build intuition one step
          at a time.
        </p>
        <button
          type="button"
          onClick={onSearch}
          className="flex items-center gap-[11px] w-[min(500px,100%)] h-[47px] px-3 border border-[#e0e5eb] hover:border-[#c7d3ea] rounded-[9px] bg-white text-[#8d97a3] text-left text-xs shadow-[0_3px_12px_rgba(41,62,92,0.035)] transition-colors"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span>Find a practical, topic, or subject…</span>
          <kbd className="ml-auto font-sans text-[11px] border border-[#e0e4e9] bg-white rounded px-[5px] py-[1px]">
            /
          </kbd>
        </button>
        <div className="flex flex-wrap gap-[13px] sm:gap-[21px] mt-[17px] text-[#8a95a0] text-[10px] sm:text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3" aria-hidden="true" />
            {practicals.length} learning tools
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Share2 className="size-3" aria-hidden="true" />
            Shareable practical links
          </span>
        </div>
      </section>

      <section className="py-[22px] sm:py-7">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2.5 mb-[17px]">
          <div>
            <Eyebrow>YOUR LEARNING LIBRARY</Eyebrow>
            <h2 className="font-[family-name:var(--font-display)] font-bold text-[19px] sm:text-[21px] tracking-[-0.5px] mt-[5px] mb-0">
              Explore a subject
            </h2>
          </div>
          <span className="text-[#9aa3ad] text-[11px]">
            Start with a subject, then choose a practical.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {subjects.map((subject) => {
            const count = subjectPracticalCount(subject);
            return (
              <Link
                key={subject.id}
                to={`/subjects/${subject.id}`}
                className="border border-line bg-white p-[18px] pb-[17px] rounded-[10px] min-h-[175px] sm:min-h-[205px] flex flex-col hover:border-[#c7d3ea] motion-safe:hover:-translate-y-0.5 motion-safe:transition-all"
              >
                <div
                  className={`size-[34px] grid place-items-center rounded-[9px] ${subjectBadgeClassFor(subject.tone)}`}
                >
                  <SubjectIcon subjectId={subject.id} className="size-4" />
                </div>
                <div className="text-[10px] text-[#9aa4af] mt-[15px]">
                  {count} practical{count === 1 ? "" : "s"}
                </div>
                <h3 className="font-[family-name:var(--font-display)] font-bold text-[15px] my-[5px]">
                  {subject.title}
                </h3>
                <p className="text-[11px] leading-[1.6] text-[#87919d] mb-3.5">
                  {subject.description}
                </p>
                <span className="flex justify-between items-center mt-auto pt-2.5 border-t border-[#f0f2f4] text-[11px] text-[#4969bd] font-bold">
                  <span>Explore {subject.short}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="py-[22px] sm:pt-[25px] sm:pb-7">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2.5 mb-[17px]">
          <div>
            <Eyebrow>PICK UP WHERE YOU LIKE</Eyebrow>
            <h2 className="font-[family-name:var(--font-display)] font-bold text-[19px] sm:text-[21px] tracking-[-0.5px] mt-[5px] mb-0">
              Featured practicals
            </h2>
          </div>
          <span className="text-[#9aa3ad] text-[11px]">
            Direct links, ready to explore.
          </span>
        </div>

        <div className="border border-line bg-white rounded-[10px] overflow-hidden divide-y divide-[#eff1f3]">
          {practicals
            .filter((item) => item.featured)
            .map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className="flex items-center gap-2.5 sm:gap-3.5 p-3 sm:px-4 sm:py-[13px] hover:bg-[#fbfcfd] transition-colors"
              >
                <div className="grid place-items-center size-8 border border-[#e7ebf0] rounded-lg text-[#526b9b] bg-[#fbfcfd] shrink-0">
                  <SubjectIcon subjectId={item.subject} className="size-4" />
                </div>
                <div className="grid gap-1 flex-1 min-w-0">
                  <strong className="text-xs font-bold text-ink">
                    {item.title}
                  </strong>
                  <span className="text-[10px] text-[#8b95a0] line-clamp-2 sm:line-clamp-1">
                    {item.description}
                  </span>
                </div>
                <span className="hidden sm:inline-block text-[10px] text-[#788390] bg-[#f3f5f7] px-2 py-[5px] rounded-full whitespace-nowrap">
                  {item.category}
                </span>
                <ArrowUpRight
                  className="size-4 text-[#88939f] shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
        </div>
      </section>

      <footer className="border-t border-line mt-[34px] pt-[21px] pb-7 flex flex-wrap items-center gap-3 sm:gap-6 text-[#8c96a1] text-[10px]">
        <BrandLink size="sm" className="w-full sm:w-auto sm:mr-auto" />
        <span>Built for learning, one visualization at a time.</span>
        <a
          href="https://github.com/motoingit/my_Artifacts"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 text-[#596a82] hover:underline"
        >
          <span>Repository</span>
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </a>
        <span>© {new Date().getFullYear()} · GitHub Pages</span>
      </footer>
    </main>
  );
}
