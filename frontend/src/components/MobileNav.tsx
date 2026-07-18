import { useState } from "react";
import { NavLink } from "react-router-dom";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mobile-nav">
      <button
        type="button"
        className="mobile-nav-toggle"
        aria-expanded={open}
        aria-label="Menu"
        onClick={() => setOpen((v) => !v)}
      >
        ☰
      </button>
      {open && (
        <nav className="mobile-nav-sheet" aria-label="Mobile">
          <NavLink to="/" end onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/browse" onClick={() => setOpen(false)}>
            Genres
          </NavLink>
          <NavLink to="/my-list" onClick={() => setOpen(false)}>
            My List
          </NavLink>
          <NavLink to="/profiles" onClick={() => setOpen(false)}>
            Profiles
          </NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>
            About
          </NavLink>
        </nav>
      )}
    </div>
  );
}
