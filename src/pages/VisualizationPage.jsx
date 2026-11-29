import { ArrowRight, ArrowUpRight, Check, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs.jsx";
import Eyebrow from "../components/ui/Eyebrow.jsx";
import { practicals, subjectFor } from "../data/catalog.js";
import { practicalComponentFor } from "../public/index.js";

export default function VisualizationPage({ item }) {
  const [copied, setCopied] = useState(false);
  const subject = subjectFor(item.subject);
  const PracticalComponent = practicalComponentFor(item.id);

  useEffect(() => {
    setCopied(false);
  }, [item.id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="px-[13px] pt-[19px] pb-10 sm:px-[clamp(20px,4vw,52px)] sm:pt-[25px] sm:pb-[55px] max-w-[1420px] mx-auto"
    >
      <Breadcrumbs item={item} />

      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 mt-[22px] mb-[15px] sm:mt-[27px] sm:mb-5">
        <div>
          <Eyebrow>
            {subject ? `${subject.title} · ` : ""}
            {item.category}
          </Eyebrow>
          <h1 className="font-[family-name:var(--font-display)] font-bold text-[27px] sm:text-[clamp(27px,3vw,36px)] tracking-[-1.1px] my-[7px]">
            {item.title}
          </h1>
          <p className="text-[13px] text-[#87919d] m-0">{item.description}</p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="self-end sm:self-auto shrink-0 inline-flex items-center gap-1.5 border border-[#dfe5ec] hover:border-[#aebfdc] bg-white rounded-lg px-2.5 py-2 sm:px-3 sm:py-2.5 text-[#475668] text-[11px] font-semibold transition-colors"
        >
          {copied ? (
            <Check className="size-3.5 text-[#16a34a]" aria-hidden="true" />
          ) : (
            <Link2 className="size-3.5" aria-hidden="true" />
          )}
          <span>{copied ? "Link copied!" : "Copy share link"}</span>
        </button>
      </div>

      {PracticalComponent ? (
        <div className="bg-white border border-line rounded-[9px] sm:rounded-xl overflow-hidden">
          <PracticalComponent />
        </div>
      ) : (
        <div className="bg-white border border-line rounded-[9px] sm:rounded-xl p-8 text-center text-sm text-muted">
          This practical is coming soon.
        </div>
      )}

      <section className="mt-[30px]">
        <Eyebrow>KEEP EXPLORING</Eyebrow>
        <h2 className="font-[family-name:var(--font-display)] font-bold text-[21px] tracking-[-0.5px] mt-[7px] mb-[15px]">
          Related practicals
        </h2>
        <div className="flex gap-2.5 flex-wrap">
          {practicals
            .filter(
              (other) => other.subject === item.subject && other.id !== item.id,
            )
            .map((other) => (
              <Link
                key={other.id}
                to={other.path}
                className="flex gap-5 items-center border border-line hover:border-[#c7d3ea] bg-white rounded-lg px-3.5 py-[11px] text-[11px] text-[#576575] transition-colors"
              >
                <span>{other.title}</span>
                <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
              </Link>
            ))}
          {subject && (
            <Link
              to={`/subjects/${subject.id}`}
              className="flex gap-5 items-center border border-line hover:border-[#c7d3ea] bg-white rounded-lg px-3.5 py-[11px] text-[11px] text-[#576575] transition-colors"
            >
              <span>Browse all {subject.short} practicals</span>
              <ArrowRight className="size-3.5 text-brand" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
