import { useMemo } from "react";
import { useProfile } from "../context/ProfileContext";
import { getRecentlyViewed } from "../lib/storage";
import { Row } from "./Row";
import type { Title } from "../types";

export function RecentlyViewedRow({ onSelect }: { onSelect: (id: string) => void }) {
  const { profileId } = useProfile();
  const recent = useMemo(() => getRecentlyViewed(profileId), [profileId]);

  const titles: Title[] = recent.map((r) => ({
    id: r.id,
    name: r.name,
    posterUrl: r.posterUrl,
  }));

  if (!titles.length) return null;

  return <Row title="Recently viewed" titles={titles} onSelect={onSelect} />;
}
