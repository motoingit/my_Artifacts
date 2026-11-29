import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import Search from "../components/Search.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Eyebrow from "../components/ui/Eyebrow.jsx";
import ArtifactsPage from "../pages/ArtifactsPage.jsx";
import Home from "../pages/Home.jsx";
import SubjectPage from "../pages/SubjectPage.jsx";
import VisualizationPage from "../pages/VisualizationPage.jsx";
import CalendarPage from "../public/calendar/CalendarPage.jsx";
import { practicalFor, subjectFor } from "../data/catalog.js";

function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-[700px] mx-auto my-[100px] px-7"
    >
      <Eyebrow>404 · PAGE NOT FOUND</Eyebrow>
      <h1 className="font-[family-name:var(--font-display)] font-bold text-[42px] tracking-[-2px] leading-[1.12] mt-5 mb-3.5">
        That practical isn’t here.
      </h1>
      <p className="text-muted text-[15px] leading-relaxed m-0">
        Try a subject page or search the learning library.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-dark text-white px-3.5 py-[11px] rounded-lg text-xs font-semibold mt-4 transition-colors"
      >
        <span>Back to Home</span>
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isArtifactsIndex = location.pathname === "/artifacts";
  const isCalendar = location.pathname === "/calendar";
  const visMatch = location.pathname.match(/^\/visualizations\/([^/]+)/);
  const activeItem = visMatch ? practicalFor(visMatch[1]) : null;
  const subjectMatch = location.pathname.match(/^\/subjects\/([^/]+)/);

  const currentSubject = subjectMatch
    ? subjectFor(subjectMatch[1])
    : activeItem
      ? subjectFor(activeItem.subject)
      : isCalendar
        ? subjectFor("utilities")
        : null;

  const showSidebar = Boolean(isArtifactsIndex || currentSubject);
  const activeSidebarId = activeItem?.id ?? (isCalendar ? "calendar" : undefined);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (activeItem) {
      document.title = `${activeItem.title} — My Visuals`;
    } else if (isCalendar) {
      document.title = "Printable Calendar — My Visuals";
    } else if (isArtifactsIndex) {
      document.title = "Artifacts — My Visuals";
    } else if (currentSubject) {
      document.title = `${currentSubject.title} — My Visuals`;
    } else if (location.pathname === "/") {
      document.title = "My Visuals — Learn by seeing";
    } else {
      document.title = "Page not found — My Visuals";
    }
  }, [location.pathname, activeItem, currentSubject, isCalendar, isArtifactsIndex]);

  useEffect(() => {
    const handler = (event) => {
      if (
        event.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName,
        )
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-ink focus:px-3 focus:py-2 focus:rounded-lg focus:shadow-md focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      <Navbar
        showMenu={showSidebar}
        menuOpen={menuOpen}
        onSearch={() => setSearchOpen(true)}
        onMenu={() => setMenuOpen((open) => !open)}
      />

      <div
        className={`min-h-[calc(100dvh-58px)] sm:min-h-[calc(100dvh-68px)] ${
          showSidebar
            ? "block sm:grid sm:grid-cols-[220px_minmax(0,1fr)] md:grid-cols-[252px_minmax(0,1fr)]"
            : ""
        }`}
      >
        {showSidebar && (
          <Sidebar
            activeId={activeSidebarId}
            isArtifactsIndex={isArtifactsIndex}
            open={menuOpen}
            onNavigate={() => setMenuOpen(false)}
          />
        )}

        <div className="min-w-0">
          <Routes>
            <Route
              path="/"
              element={<Home onSearch={() => setSearchOpen(true)} />}
            />
            <Route path="/artifacts" element={<ArtifactsPage />} />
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
