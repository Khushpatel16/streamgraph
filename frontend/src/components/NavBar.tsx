import { forwardRef } from "react";
import { NavLink } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { initials } from "../lib/format";
import { MobileNav } from "./MobileNav";
import { NetworkStatus } from "./NetworkStatus";

export const NavBar = forwardRef<
  HTMLInputElement,
  {
    searchQ: string;
    onSearch: (q: string) => void;
    onToggleOps: () => void;
    opsOpen: boolean;
  }
>(function NavBar({ searchQ, onSearch, onToggleOps, opsOpen }, searchRef) {
  const { profiles, profileId, setProfileId, currentProfile } = useProfile();

  return (
    <header className="nav">
      <div className="nav-left">
        <MobileNav />
        <NavLink to="/" className="logo" end>
          Stream<span className="logo-accent">Graph</span>
        </NavLink>
        <nav className="nav-links" aria-label="Primary">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/browse">Genres</NavLink>
          <NavLink to="/my-list">My List</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <span className="badge-fed">
          <NetworkStatus /> federated supergraph
        </span>
      </div>

      <div className="nav-right">
        <div className="search">
          <span className="search-icon" aria-hidden>
            ⌕
          </span>
          <input
            ref={searchRef}
            className="search-input"
            placeholder="feel-good 90s sci-fi under 2 hours"
            value={searchQ}
            onChange={(e) => onSearch(e.target.value)}
            spellCheck={false}
            aria-label="Search catalog"
          />
          {searchQ && (
            <button
              className="search-clear"
              onClick={() => onSearch("")}
              type="button"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
          <span className="search-hint" aria-hidden title="Press / to focus">
            /
          </span>
        </div>

        <button
          className={`ops-btn ${opsOpen ? "active" : ""}`}
          onClick={onToggleOps}
          title="Per-subgraph latency & resilience"
          type="button"
        >
          ◈ Ops
        </button>

        <NavLink to="/profiles" className="profile-link" title="Switch profile">
          <span
            className="avatar"
            style={{ background: currentProfile?.avatarColor ?? "#555" }}
          >
            {currentProfile ? initials(currentProfile.name) : "?"}
          </span>
        </NavLink>

        <div className="profile-switcher">
          <select
            value={profileId}
            onChange={(e) => setProfileId(e.target.value)}
            aria-label="Switch profile"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.isKids ? " (Kids)" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
});
