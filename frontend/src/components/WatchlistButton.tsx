import type { MouseEvent } from "react";
import { useToast } from "../context/ToastContext";
import { useWatchlist } from "../hooks/useWatchlist";

export function WatchlistButton({
  titleId,
  variant = "ghost",
}: {
  titleId: string;
  variant?: "ghost" | "solid";
}) {
  const { isSaved, toggle, busy } = useWatchlist();
  const { toast } = useToast();
  const saved = isSaved(titleId);

  const handleClick = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const wasSaved = saved;
    try {
      await toggle(titleId);
      toast(
        wasSaved ? "Removed from My List" : "Added to My List",
        "success",
      );
    } catch {
      toast("Watchlist update failed", "error");
    }
  };

  return (
    <button
      type="button"
      className={`btn-watchlist ${variant} ${saved ? "saved" : ""}`}
      onClick={(e) => void handleClick(e)}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove from My List" : "Add to My List"}
    >
      <span className="btn-watchlist-icon" aria-hidden>
        {saved ? "✓" : "+"}
      </span>
      {saved ? "In My List" : "My List"}
    </button>
  );
}
