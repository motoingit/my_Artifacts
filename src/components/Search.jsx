import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { practicals, subjectFor } from "../data/catalog.js";

export default function Search({ open, onClose }) {
  const [query, setQuery] = useState("");
  const field = useRef(null);
  useEffect(() => {
    if (open) field.current?.focus();
    else setQuery("");
  }, [open]);
  if (!open) return null;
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
    <div
      className="search-shade"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search practicals"
      >
        <div className="search-input-wrap">
          <span>⌕</span>
          <input
            ref={field}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search visualizations, subjects, topics…"
            onKeyDown={(event) => event.key === "Escape" && onClose()}
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                field.current?.focus();
              }}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
          <button onClick={onClose} aria-label="Close search">
            Esc
          </button>
        </div>
        <div className="search-results">
          {matches.length ? (
            matches.map((item) => (
              <Link key={item.id} to={item.path} onClick={onClose}>
                <span className="result-icon">
                  {item.subject === "dsa"
                    ? "⌘"
                    : item.subject === "networks"
                      ? "◎"
                      : "▦"}
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {subjectFor(item.subject)?.short || "Calendar Utilities"} ·{" "}
                    {item.category}
                  </small>
                </span>
                <span className="result-arrow">↗</span>
              </Link>
            ))
          ) : (
            <p className="empty-state">
              No practicals found. Try a subject or topic such as “tree” or
              “CIDR”.
            </p>
          )}
        </div>
        <div className="search-hint">
          Search by name, subject, category, or keyword
        </div>
      </section>
    </div>
  );
}
