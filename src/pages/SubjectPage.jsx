import { Link } from "react-router-dom";
import { practicals } from "../data/catalog.js";

export default function SubjectPage({ subject }) {
  return (
    <main className="subject-page">
      <div className="eyebrow muted">SUBJECT OVERVIEW</div>
      <div className="subject-page-title">
        <div className="large-subject-icon">{subject.icon}</div>
        <div>
          <h1>{subject.title}</h1>
          <p>{subject.description}</p>
        </div>
      </div>
      {subject.groups.map((group) => (
        <section className="content-section subject-group" key={group.name}>
          <div className="section-title">
            <div>
              <div className="eyebrow muted">COLLECTION</div>
              <h2>{group.name}</h2>
            </div>
          </div>
          <div className="subject-practicals">
            {group.items
              .map((id) => practicals.find((item) => item.id === id))
              .filter(Boolean)
              .map((item) => (
                <Link
                  to={item.path}
                  className="subject-practical"
                  key={item.id}
                >
                  <span className="practical-symbol">↗</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <span>{item.category} · Interactive visualization</span>
                  </div>
                  <b>Open practical →</b>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
