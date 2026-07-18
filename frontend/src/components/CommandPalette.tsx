import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GENRES_QUERY } from "../graphql/queries";
import { siteConfig } from "../config/site";

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { data } = useQuery<{ genres: string[] }>(GENRES_QUERY, { skip: !open });

  const items = useMemo(() => {
    type Item = { label: string; path: string; k: string; external?: boolean };
    const routes: Item[] = [
      { label: "Home", path: "/", k: "home browse" },
      { label: "Genres", path: "/browse", k: "genres browse" },
      { label: "My List", path: "/my-list", k: "watchlist list saved" },
      { label: "Profiles", path: "/profiles", k: "who watching switch profile" },
      { label: "About", path: "/about", k: "architecture federation docs" },
      { label: "Filtered catalog", path: "/filter?type=MOVIE", k: "movies filter catalog" },
      { label: "GitHub repo", path: siteConfig.githubUrl, k: "github source code", external: true },
    ];
    const genres: Item[] =
      data?.genres?.slice(0, 8).map((g) => ({
        label: `Genre: ${g}`,
        path: `/genre/${encodeURIComponent(g)}`,
        k: g.toLowerCase(),
      })) ?? [];
    const all: Item[] = [...routes, ...genres];
    const term = q.trim().toLowerCase();
    if (!term) return all;
    return all.filter((i) => i.label.toLowerCase().includes(term) || i.k.includes(term));
  }, [data, q]);

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const go = (path: string, external?: boolean) => {
    onClose();
    if (external) window.open(path, "_blank", "noopener");
    else navigate(path);
  };

  return (
    <div className="modal-overlay command-overlay" onClick={onClose}>
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        <input
          className="command-input"
          placeholder="Jump to… (routes, genres, GitHub)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
          aria-label="Command palette"
        />
        <ul className="command-list">
          {items.map((item) => (
            <li key={item.path + item.label}>
              <button type="button" onClick={() => go(item.path, item.external)}>
                {item.label}
                {item.external ? (
                  <span className="command-ext">↗</span>
                ) : null}
              </button>
            </li>
          ))}
          {items.length === 0 && (
            <li className="command-empty">No matches</li>
          )}
        </ul>
        <p className="command-foot">
          <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd> · <kbd>↑↓</kbd> navigate · <kbd>Esc</kbd> close
        </p>
      </div>
    </div>
  );
}
