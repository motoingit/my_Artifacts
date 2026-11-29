import { Menu, Search } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import BrandLink from "./ui/BrandLink.jsx";

const linkClass = (active) =>
  `h-full flex items-center text-[11px] md:text-[13px] border-b-2 transition-colors whitespace-nowrap ${
    active
      ? "text-[#1d2a39] border-brand font-bold"
      : "text-[#68727e] border-transparent font-semibold hover:text-[#1d2a39] hover:border-brand"
  }`;

export default function Navbar({ onSearch, onMenu, showMenu, menuOpen }) {
  const { pathname } = useLocation();
  const inArtifacts =
    pathname.startsWith("/artifacts") ||
    pathname.startsWith("/subjects/") ||
    pathname.startsWith("/visualizations/") ||
    pathname === "/calendar";

  return (
    <header className="sticky top-0 z-15 h-[58px] sm:h-[68px] bg-white/94 backdrop-blur-md border-b border-line flex items-center px-3.5 sm:px-5 md:px-[34px] gap-3 sm:gap-[22px] md:gap-10">
      {showMenu && (
        <button
          type="button"
          className="sm:hidden grid place-items-center border-0 bg-transparent text-[#576371] p-1 rounded-md"
          onClick={onMenu}
          aria-label="Open artifacts menu"
          aria-expanded={menuOpen}
          aria-controls="app-sidebar"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      )}

      <BrandLink />

      <nav className="flex flex-1 h-full min-w-0" aria-label="Primary">
        <ul className="flex items-center gap-3 sm:gap-5 md:gap-[26px] h-full list-none m-0 p-0">
          <li className="h-full">
            <NavLink to="/" end className={({ isActive }) => linkClass(isActive)}>
              Home
            </NavLink>
          </li>
          <li className="h-full">
            <NavLink
              to="/artifacts"
              aria-current={inArtifacts ? "page" : undefined}
              className={() => linkClass(inArtifacts)}
            >
              Artifacts
            </NavLink>
          </li>
        </ul>
      </nav>

      <button
        type="button"
        className="ml-auto sm:ml-0 border border-[#e4e8ed] bg-surface hover:border-[#cfd6e0] text-[#7b8692] rounded-lg px-2.5 py-[7px] flex items-center justify-center md:justify-start gap-[9px] text-xs w-[38px] md:w-auto md:min-w-[178px] text-left transition-colors"
        onClick={onSearch}
        aria-label="Search practicals"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">Search practicals</span>
        <kbd className="hidden md:inline ml-auto font-sans text-[11px] border border-[#e0e4e9] bg-white rounded px-[5px] py-[1px]">
          /
        </kbd>
      </button>
    </header>
  );
}
