import { Link } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs.jsx";
import { practicals, subjectFor } from "../data/catalog.js";

export default function VisualizationPage({ item }) {
  const subject = subjectFor(item.subject);
  const legacyUrl = item.legacy
    ? `${import.meta.env.BASE_URL}${item.legacy.replace(/^\//, "")}`
    : undefined;
  return (
    <div className="visualization-page">
      <Breadcrumbs item={item} />
      <div className="visualization-heading">
        <div>
          <div className="eyebrow muted">
            {subject.title.toUpperCase()} · {item.category.toUpperCase()}
          </div>
          <h1>{item.title}</h1>
          <p>{item.description}</p>
        </div>
        <button
          className="share-button"
          onClick={() =>
            navigator.clipboard
              ?.writeText(window.location.href)
              .then(() => alert("Practical link copied."))
          }
        >
          ↗ <span>Copy share link</span>
        </button>
      </div>
      <div className="visualization-frame">
        <iframe title={item.title} src={legacyUrl} loading="lazy" />
      </div>
      <section className="related-section">
        <div className="eyebrow muted">KEEP EXPLORING</div>
        <h2>Related practicals</h2>
        <div className="related-links">
          {practicals
            .filter(
              (other) => other.subject === item.subject && other.id !== item.id,
            )
            .map((other) => (
              <Link to={other.path} key={other.id}>
                {other.title}
                <span>↗</span>
              </Link>
            ))}
          <Link to={`/subjects/${subject.id}`}>
            Browse all {subject.short} practicals<span>→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
