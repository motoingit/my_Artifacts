import { Link } from "react-router-dom";
import { practicals } from "../data/catalog.js";

export default function SubjectSidebar({
  subject,
  activeId,
  open,
  onNavigate,
}) {
  const entries = subject.groups.map((group) => ({
    ...group,
    items: group.items
      .map((id) => practicals.find((item) => item.id === id))
      .filter(Boolean),
  }));
  return (
    <>
      <button
        className={`drawer-scrim ${open ? "visible" : ""}`}
        onClick={onNavigate}
        aria-label="Close subject menu"
      />
      <aside className={`subject-sidebar ${open ? "drawer-open" : ""}`}>
        <div className="side-heading">
          SUBJECT<span>{subject.icon}</span>
        </div>
        <Link
          className="subject-overview"
          to={`/subjects/${subject.id}`}
          onClick={onNavigate}
        >
          {subject.title}
          <span>Overview</span>
        </Link>
        {entries.map((group) => (
          <details key={group.name} open>
            <summary>
              {group.name}
              <span>{group.items.length}</span>
            </summary>
            <ul>
              {group.items.map((item) => (
                <li key={item.id}>
                  <Link
                    className={activeId === item.id ? "active" : ""}
                    to={item.path}
                    onClick={onNavigate}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </aside>
    </>
  );
}
