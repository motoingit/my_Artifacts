import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Search from "../components/Search.jsx";
import SubjectSidebar from "../components/SubjectSidebar.jsx";
import Home from "../pages/Home.jsx";
import SubjectPage from "../pages/SubjectPage.jsx";
import VisualizationPage from "../pages/VisualizationPage.jsx";
import CalendarPage from "../features/calendar/CalendarPage.jsx";
import { practicalFor, subjectFor } from "../data/catalog.js";

function NotFound() {
  return (
    <main className="not-found">
      <div className="eyebrow muted">404 · PAGE NOT FOUND</div>
      <h1>That practical isn’t here.</h1>
      <p>Try a subject page or search the learning library.</p>
      <a className="primary-link" href="/my_Visuals/">
        Back to Home →
      </a>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const visMatch = location.pathname.match(/^\/visualizations\/([^/]+)/);
  const activeItem = visMatch ? practicalFor(visMatch[1]) : null;
  const match = location.pathname.match(/^\/subjects\/([^/]+)/);

  const currentSubject = match
    ? subjectFor(match[1])
    : activeItem
      ? subjectFor(activeItem.subject)
      : null;

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (event) => {
      if (
        event.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <Navbar
        showMenu={!!currentSubject}
        onSearch={() => setSearchOpen(true)}
        onMenu={() => setMenuOpen((open) => !open)}
      />
      <div
        className={currentSubject ? "app-layout with-sidebar" : "app-layout"}
      >
        {currentSubject && (
          <SubjectSidebar
            subject={currentSubject}
            activeId={activeItem?.id}
            open={menuOpen}
            onNavigate={() => setMenuOpen(false)}
          />
        )}
        <div className="route-content">
          <Routes>
            <Route
              path="/"
              element={<Home onSearch={() => setSearchOpen(true)} />}
            />
            <Route
              path="/subjects/:subjectId"
              element={
                currentSubject ? (
                  <SubjectPage subject={currentSubject} />
                ) : (
                  <NotFound />
                )
              }
            />
            <Route
              path="/visualizations/:visualizationId"
              element={
                activeItem ? (
                  <VisualizationPage item={activeItem} />
                ) : (
                  <NotFound />
                )
              }
            />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
      <Search open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
