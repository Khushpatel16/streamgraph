const PREFIX = "sg.";

function key(...parts: string[]) {
  return PREFIX + parts.join(".");
}

export interface PlaybackProgress {
  elapsed: number;
  duration: number;
  updatedAt: string;
}

export function getPlaybackProgress(
  profileId: string,
  titleId: string,
): PlaybackProgress | null {
  try {
    const raw = localStorage.getItem(key("progress", profileId, titleId));
    return raw ? (JSON.parse(raw) as PlaybackProgress) : null;
  } catch {
    return null;
  }
}

export function setPlaybackProgress(
  profileId: string,
  titleId: string,
  progress: PlaybackProgress,
) {
  localStorage.setItem(key("progress", profileId, titleId), JSON.stringify(progress));
}

export function clearPlaybackProgress(profileId: string, titleId: string) {
  localStorage.removeItem(key("progress", profileId, titleId));
}

export interface RecentTitle {
  id: string;
  name: string;
  posterUrl?: string | null;
  viewedAt: string;
}

export function getRecentlyViewed(profileId: string, limit = 12): RecentTitle[] {
  try {
    const raw = localStorage.getItem(key("recent", profileId));
    const list = raw ? (JSON.parse(raw) as RecentTitle[]) : [];
    return list.slice(0, limit);
  } catch {
    return [];
  }
}

export function pushRecentlyViewed(profileId: string, title: Omit<RecentTitle, "viewedAt">) {
  const existing = getRecentlyViewed(profileId, 50);
  const next: RecentTitle = { ...title, viewedAt: new Date().toISOString() };
  const filtered = existing.filter((t) => t.id !== title.id);
  localStorage.setItem(
    key("recent", profileId),
    JSON.stringify([next, ...filtered].slice(0, 24)),
  );
}

export function getRecentSearches(limit = 6): string[] {
  try {
    const raw = localStorage.getItem(key("searches"));
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    return list.slice(0, limit);
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string) {
  const q = query.trim();
  if (!q) return;
  const existing = getRecentSearches(20).filter((s) => s.toLowerCase() !== q.toLowerCase());
  localStorage.setItem(key("searches"), JSON.stringify([q, ...existing].slice(0, 8)));
}
