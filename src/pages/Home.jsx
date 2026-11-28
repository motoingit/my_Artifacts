import { Link } from "react-router-dom";
import { practicals, subjects } from "../data/catalog.js";

export default function Home({ onSearch }) {
  return (
    <main className="home-page">
      <section className="hero">
        <div className="eyebrow">
          <span className="status-dot" /> INTERACTIVE LEARNING, MADE CLEAR
        </div>
        <h1>
          Understand the idea.
          <br />
          <span>See it in action.</span>
        </h1>
        <p>
          My Visuals turns computer science concepts into hands-on explorations.
          Follow an algorithm, change the inputs, and build intuition one step
          at a time.
        </p>
        <button className="hero-search" onClick={onSearch}>
          <span>⌕</span> Find a practical, topic, or subject…<kbd>/</kbd>
        </button>
        <div className="hero-meta">
          <span>◉ {practicals.length} learning tools</span>
          <span>↗ Shareable practical links</span>
        </div>
      </section>
      <section className="content-section">
        <div className="section-title">
          <div>
            <div className="eyebrow muted">YOUR LEARNING LIBRARY</div>
            <h2>Explore a subject</h2>
          </div>
          <span>Start with a subject, then choose a practical.</span>
        </div>
        <div className="subject-grid">
          {subjects.map((subject, index) => (
            <Link
              className="subject-card"
              to={`/subjects/${subject.id}`}
              key={subject.id}
            >
              <div className={`card-icon icon-${index}`}>{subject.icon}</div>
              <div className="card-count">
                {subject.groups.reduce((n, g) => n + g.items.length, 0)}{" "}
                practical
                {subject.groups.reduce((n, g) => n + g.items.length, 0) === 1
                  ? ""
                  : "s"}
              </div>
              <h3>{subject.title}</h3>
              <p>{subject.description}</p>
              <span className="card-link">
                Explore subject <b>↗</b>
              </span>
            </Link>
          ))}
          <Link className="subject-card utility-card" to="/calendar">
            <div className="card-icon icon-calendar">▦</div>
            <div className="card-count">Print-ready tool</div>
            <h3>Calendar Utilities</h3>
            <p>
              Make a clean monthly or full-year calendar ready for your wall.
            </p>
            <span className="card-link">
              Open calendar <b>↗</b>
            </span>
          </Link>
        </div>
      </section>
      <section className="content-section practical-section">
        <div className="section-title">
          <div>
            <div className="eyebrow muted">PICK UP WHERE YOU LIKE</div>
            <h2>Featured practicals</h2>
          </div>
          <span>Direct links, ready to explore.</span>
        </div>
        <div className="practical-list">
          {practicals
            .filter((item) => item.featured)
            .map((item) => (
              <Link className="practical-row" to={item.path} key={item.id}>
                <div className="row-icon">
                  {item.subject === "dsa" ? "⌘" : "◎"}
                </div>
                <div className="row-main">
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </div>
                <span className="row-tag">{item.category}</span>
                <span className="row-arrow">↗</span>
              </Link>
            ))}
        </div>
      </section>
      <footer className="footer">
        <Link className="brand" to="/">
          <span className="brand-mark">M</span> My Visuals
        </Link>
        <span>Built for learning, one visualization at a time.</span>
        <a
          href="https://github.com/motoingit/my_Visuals"
          target="_blank"
          rel="noreferrer"
        >
          Repository ↗
        </a>
        <span>© {new Date().getFullYear()} · GitHub Pages</span>
      </footer>
    </main>
  );
}
