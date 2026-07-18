import { useEffect } from "react";

export function useKeyboardShortcuts({
  onFocusSearch,
  onClose,
  onHelp,
  onCommandPalette,
}: {
  onFocusSearch?: () => void;
  onClose?: () => void;
  onHelp?: () => void;
  onCommandPalette?: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        (e.target as HTMLElement)?.isContentEditable;

      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onFocusSearch?.();
      }
      if (e.key === "?" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onHelp?.();
      }
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onCommandPalette?.();
      }
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onFocusSearch, onClose, onHelp, onCommandPalette]);
}
