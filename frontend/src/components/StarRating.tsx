import { useState } from "react";
import { useProfile } from "../context/ProfileContext";
import { useToast } from "../context/ToastContext";
import { useViewingMutations } from "../hooks/useViewingMutations";

export function StarRating({
  titleId,
  serverRating,
}: {
  titleId: string;
  serverRating?: number | null;
}) {
  const { profileId } = useProfile();
  const { toast } = useToast();
  const { rateTitle } = useViewingMutations();
  const [value, setValue] = useState(serverRating ?? 0);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);

  const rate = async (stars: number) => {
    if (busy) return;
    setBusy(true);
    try {
      if (value === stars) {
        setValue(0);
        toast("Rating cleared locally — re-rate to update server", "info");
        return;
      }
      await rateTitle(titleId, stars);
      setValue(stars);
      toast(`Rated ${stars}★ — saved to profiles subgraph`, "success");
    } catch {
      toast("Could not save rating — is the supergraph up?", "error");
    } finally {
      setBusy(false);
    }
  };

  const display = hover || value;

  return (
    <div className="star-rating" role="group" aria-label="Rate this title">
      <span className="star-label">Your rating</span>
      <div className="stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`star ${n <= display ? "on" : ""}`}
            disabled={busy}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => void rate(n)}
            aria-label={`${n} stars`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="star-hint">federated · profile {profileId}</span>
    </div>
  );
}
