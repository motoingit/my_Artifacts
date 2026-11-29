import { ChevronRight, Layers } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  subjectItems,
  subjectPracticalCount,
  subjects,
} from "../data/catalog.js";
import SubjectIcon from "./ui/SubjectIcon.jsx";

function SubjectSection({ subject, activeId, onNavigate }) {
  // Collapsed by default across all subjects
  const [expanded, setExpanded] = useState(false);
  const { pathname } = useLocation();
  const listId = useId();
  const items = subjectItems(subject);
  const count = subjectPracticalCount(subject);
  const isOverviewActive = pathname === `/subjects/${subject.id}`;

  return (
    <div className="mb-1.5">
      <Link
        to={`/subjects/${subject.id}`}
        aria-expanded={expanded}
        aria-controls={listId}
        aria-current={isOverviewActive ? "page" : undefined}
        onClick={() => setExpanded((prev) => !prev)}
        className={`w-full px-2.5 py-2 text-xs font-bold flex items-center gap-2 rounded-lg transition-colors ${
          isOverviewActive
            ? "bg-[#eef3ff] text-[#2f5dd4]"
            : "text-[#475569] hover:text-ink hover:bg-[#f6f8fa]"
        }`}
      >
        <SubjectIcon
          subjectId={subject.id}
          className="size-3.5 text-[#3c68da] shrink-0"
        />
        <span className="flex-1 text-left truncate">{subject.short}</span>
        <span className="text-[10px] font-semibold text-[#9aa3ad] tabular-nums">
          {count}
        </span>
        <ChevronRight
          aria-hidden="true"
          className={`size-3.5 text-[#9aa3ad] shrink-0 motion-safe:transition-transform ${
            expanded ? "rotate-90" : ""
          }`}
        />
      </Link>

      {expanded && (
        <ul
          id={listId}
          className="list-none p-0 mt-1 mb-2.5 ml-3 pl-2.5 border-l border-line space-y-0.5"
        >
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={`block px-2.5 py-2 rounded-[7px] text-xs border-l-2 transition-colors ${
                    isActive
                      ? "bg-[#eef3ff] border-l-brand text-[#2f5dd4] font-bold"
                      : "border-l-transparent text-[#65717e] hover:bg-[#f6f8fa] hover:text-[#1d2a39]"
                  }`}
                >
                  {item.title}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function Sidebar({
  activeId,
  open,
  onNavigate,
  isArtifactsIndex,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onNavigate();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onNavigate]);

  return (
    <>
      {open && (
        <button
          type="button"
          className="sm:hidden fixed inset-0 top-[58px] z-24 border-0 bg-[#17253b]/35"
          onClick={onNavigate}
          aria-label="Close artifacts menu"
        />
      )}
      <aside
        id="app-sidebar"
        aria-label="Artifacts"
        className={`bg-white border-r border-line flex flex-col overflow-y-auto overscroll-contain px-3 md:px-4 pt-6 pb-5
          fixed sm:sticky top-[58px] sm:top-[68px] left-0 bottom-0 sm:bottom-auto z-25 sm:z-auto
          w-[min(290px,84dvw)] sm:w-auto h-auto sm:h-[calc(100dvh-68px)]
          shadow-[8px_0_35px_rgba(19,34,59,0.09)] sm:shadow-none
          motion-safe:transition-transform motion-safe:duration-200 sm:transform-none
          ${open ? "translate-x-0 max-sm:visible" : "-translate-x-[105%] max-sm:invisible sm:translate-x-0"}`}
      >
        <div className="flex justify-between items-center px-2.5 mb-3 text-[#969faa] tracking-[0.1em] text-[10px] font-bold">
          <span>ARTIFACTS</span>
          <Layers className="size-3.5 text-[#3c68da]" aria-hidden="true" />
        </div>

        <Link
          to="/artifacts"
          onClick={onNavigate}
          aria-current={isArtifactsIndex ? "page" : undefined}
          className={`text-[13px] font-bold p-3 rounded-lg flex flex-col gap-0.5 mb-4 transition-colors ${
            isArtifactsIndex
              ? "bg-[#eef3ff] text-[#2f5dd4]"
              : "bg-[#f4f6f9] hover:bg-[#ebeff5] text-ink"
          }`}
        >
          <span>All Artifacts</span>
          <span className="text-[11px] font-medium text-[#8b95a0]">
            Browse every subject
          </span>
        </Link>

        <nav aria-label="Subjects">
          {subjects.map((subject) => (
            <SubjectSection
              key={subject.id}
              subject={subject}
              activeId={activeId}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      </aside>
    </>
  );
}
