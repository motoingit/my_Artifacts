import { ArrowUpRight, Search as SearchIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { practicals, subjectFor } from "../data/catalog.js";
import SubjectIcon from "./ui/SubjectIcon.jsx";

function isOutsideRect(event, element) {
  const rect = element.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export default function Search({ open, onClose }) {
  const [query, setQuery] = useState("");
  const dialogRef = useRef(null);
  const fieldRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      fieldRef.current?.focus();
    } else {
      if (dialog.open) dialog.close();
      setQuery("");
    }
  }, [open]);

  // Progressive enhancement fallback for browsers without native `closedby="any"`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const onPointerDown = (event) => {
      pressedOutside = isOutsideRect(event, dialog);
    };
    const onPointerUp = (event) => {
      if (pressedOutside && isOutsideRect(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const q = query.trim().toLowerCase();
  const matches = q
    ? practicals.filter((item) =>
        [
          item.title,
          item.category,
          item.description,
          item.keywords.join(" "),
          subjectFor(item.subject)?.title,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
    : practicals;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Search practicals"
      onClose={onClose}
      className="mx-auto mt-[14dvh] mb-auto w-[min(580px,calc(100dvw-2.25rem))] max-w-none bg-white border border-[#e4e8ed] rounded-xl shadow-[0_25px_80px_rgba(18,32,59,0.22)] p-0 overflow-hidden backdrop:bg-[#162133]/40"
    >
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line text-[#74808c]">
        <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
        <input
          ref={fieldRef}
          autoFocus
          type="search"
          aria-label="Search visualizations, subjects, or topics"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search visualizations, subjects, topics…"
          className="border-0 outline-none focus-visible:outline-none flex-1 min-w-0 text-[13px] text-ink bg-transparent"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              fieldRef.current?.focus();
            }}
            aria-label="Clear search"
            className="border border-line bg-white hover:bg-surface text-[#87919d] rounded-[5px] px-1.5 py-[3px] text-[10px] font-medium"
          >
            Clear
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="border border-line bg-white hover:bg-surface text-[#87919d] rounded-[5px] px-1.5 py-[3px] text-[10px] font-medium"
        >
          Esc
        </button>
      </div>

      <div className="max-h-[360px] overflow-auto p-[7px]">
        {matches.length ? (
          matches.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              onClick={onClose}
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f5f7fa] transition-colors"
            >
              <span className="grid place-items-center size-8 border border-[#e7ebf0] rounded-lg text-[#526b9b] bg-[#fbfcfd] shrink-0">
                <SubjectIcon subjectId={item.subject} className="size-4" />
              </span>
              <span className="grid gap-1 flex-1 min-w-0">
                <strong className="text-xs font-semibold text-ink">
                  {item.title}
                </strong>
                <small className="text-[10px] text-[#89939e]">
                  {subjectFor(item.subject)?.short || "Calendar Utilities"} ·{" "}
                  {item.category}
                </small>
              </span>
              <ArrowUpRight
                className="size-3.5 text-[#88939f] shrink-0"
                aria-hidden="true"
              />
            </Link>
          ))
        ) : (
          <p className="text-xs text-[#86919c] p-3.5 m-0">
            No practicals found. Try a subject or topic such as “tree” or “CIDR”.
          </p>
        )}
      </div>

      <div className="border-t border-line px-3.5 py-[9px] text-[#9ba4ae] text-[10px]">
        Search by name, subject, category, or keyword
      </div>
    </dialog>
  );
}
