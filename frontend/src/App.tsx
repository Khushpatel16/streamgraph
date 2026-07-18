import { useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { NavBar } from "./components/NavBar";
import { OpsPanel } from "./components/OpsPanel";
import { SiteFooter } from "./components/SiteFooter";
import { ShortcutsModal } from "./components/ShortcutsModal";
import { CommandPalette } from "./components/CommandPalette";
import { BackToTop } from "./components/BackToTop";
import { HomePage } from "./pages/HomePage";
import { TitlePage } from "./pages/TitlePage";
import { WatchlistPage } from "./pages/WatchlistPage";
import { PlayerPage } from "./pages/PlayerPage";
import { SearchPage } from "./pages/SearchPage";
import { BrowsePage } from "./pages/BrowsePage";
import { GenrePage } from "./pages/GenrePage";
import { ProfileGatePage } from "./pages/ProfileGatePage";
import { AboutPage } from "./pages/AboutPage";
import { FilterPage } from "./pages/FilterPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

export function App() {
  const [opsOpen, setOpsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isPlayer = location.pathname.startsWith("/watch/");
  const isGate = location.pathname === "/profiles";
  const hideChrome = isPlayer || isGate;

  const searchQ =
    location.pathname === "/search"
      ? new URLSearchParams(location.search).get("q") ?? ""
      : "";

  const onSearch = (q: string) => {
    if (!q.trim()) {
      navigate("/");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const needsProfile =
      !sessionStorage.getItem("sg.session") &&
      !isGate &&
      !isPlayer &&
      location.pathname !== "/about";
    if (needsProfile) navigate("/profiles", { replace: true });
  }, [location.pathname, isGate, isPlayer, navigate]);

  useKeyboardShortcuts({
    onFocusSearch: () => {
      if (!hideChrome) searchRef.current?.focus();
    },
    onClose: () => {
      setOpsOpen(false);
      setShortcutsOpen(false);
      setCommandOpen(false);
    },
    onHelp: () => {
      if (!isPlayer) setShortcutsOpen(true);
    },
    onCommandPalette: () => {
      if (!hideChrome) setCommandOpen(true);
    },
  });

  return (
    <div className={`app ${isPlayer ? "app-player" : ""}`}>
      {!hideChrome && (
        <NavBar
          ref={searchRef}
          searchQ={searchQ}
          onSearch={onSearch}
          onToggleOps={() => setOpsOpen((v) => !v)}
          opsOpen={opsOpen}
        />
      )}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/profiles" element={<ProfileGatePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/filter" element={<FilterPage />} />
        <Route path="/genre/:genre" element={<GenrePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/my-list" element={<WatchlistPage />} />
        <Route path="/title/:id" element={<TitlePage />} />
        <Route path="/watch/:id" element={<PlayerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {!hideChrome && <SiteFooter />}
      {!hideChrome && <BackToTop />}
      <OpsPanel open={opsOpen} onClose={() => setOpsOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
