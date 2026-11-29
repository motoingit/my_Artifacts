import { Link } from "react-router-dom";
import { subjectFor } from "../data/catalog.js";

export default function Breadcrumbs({ item }) {
  const subject = subjectFor(item.subject);

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center flex-wrap gap-2 text-[11px] text-[#9aa3ad] list-none m-0 p-0">
        <li>
          <Link to="/" className="hover:text-[#4769bc] transition-colors">
            Home
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          {subject ? (
            <Link
              to={`/subjects/${subject.id}`}
              className="hover:text-[#4769bc] transition-colors"
            >
              {subject.short}
            </Link>
          ) : (
            <span>Utilities</span>
          )}
        </li>
        <li aria-hidden="true">/</li>
        <li>{item.category}</li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="font-semibold text-[#5d6874]">
          {item.title}
        </li>
      </ol>
    </nav>
  );
}
