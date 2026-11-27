import { Link, NavLink } from "react-router-dom";

export default function Navbar({ onSearch, onMenu, showMenu }) {
  return (
    <header className="topbar">
      {showMenu && (
        <button
          className="icon-button mobile-only"
          onClick={onMenu}
          aria-label="Open subject navigation"
        >
          ☰
        </button>
      )}
      <Link className="brand" to="/">
        <span className="brand-mark">M</span> My Visuals
      </Link>
      <nav className="topnav" aria-label="Main navigation">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/subjects/dsa">DSA</NavLink>
        <NavLink to="/subjects/networks">Computer Networks</NavLink>
        <NavLink to="/calendar">Calendar Utilities</NavLink>
      </nav>
      <button
        className="search-trigger"
        onClick={onSearch}
        aria-label="Search practicals"
      >
        <span>⌕</span> <span className="search-label">Search practicals</span>
        <kbd>/</kbd>
      </button>
    </header>
  );
}
