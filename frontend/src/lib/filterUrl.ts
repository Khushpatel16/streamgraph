import type { ParsedFilter, TitleType } from "../types";

/** Build /filter query string from a structured catalog TitleFilter. */
export function filterToSearchParams(filter: Partial<ParsedFilter>): string {
  const p = new URLSearchParams();
  if (filter.type) p.set("type", filter.type);
  filter.genres?.forEach((g) => p.append("genre", g));
  filter.keywords?.forEach((k) => p.append("keyword", k));
  if (filter.yearMin != null) p.set("yearMin", String(filter.yearMin));
  if (filter.yearMax != null) p.set("yearMax", String(filter.yearMax));
  if (filter.runtimeMaxMinutes != null) {
    p.set("runtimeMax", String(filter.runtimeMaxMinutes));
  }
  if (filter.minVoteAverage != null) {
    p.set("minRating", String(filter.minVoteAverage));
  }
  return p.toString();
}

export function parseFilterSearchParams(params: URLSearchParams): {
  type?: TitleType;
  genres: string[];
  keywords: string[];
  yearMin?: number;
  yearMax?: number;
  runtimeMaxMinutes?: number;
  minVoteAverage?: number;
} {
  const type = params.get("type");
  const num = (k: string) => {
    const v = params.get(k);
    return v != null && v !== "" ? Number(v) : undefined;
  };
  return {
    type: type === "MOVIE" || type === "SHOW" ? type : undefined,
    genres: params.getAll("genre").filter(Boolean),
    keywords: params.getAll("keyword").filter(Boolean),
    yearMin: num("yearMin"),
    yearMax: num("yearMax"),
    runtimeMaxMinutes: num("runtimeMax"),
    minVoteAverage: num("minRating"),
  };
}

export function filterLabel(filter: ReturnType<typeof parseFilterSearchParams>): string {
  const parts: string[] = [];
  if (filter.type === "MOVIE") parts.push("Movies");
  if (filter.type === "SHOW") parts.push("Series");
  filter.genres.forEach((g) => parts.push(g));
  filter.keywords.forEach((k) => parts.push(k));
  if (filter.yearMin && filter.yearMax) parts.push(`${filter.yearMin}–${filter.yearMax}`);
  else if (filter.yearMin) parts.push(`${filter.yearMin}+`);
  else if (filter.yearMax) parts.push(`≤ ${filter.yearMax}`);
  if (filter.runtimeMaxMinutes) parts.push(`≤ ${filter.runtimeMaxMinutes} min`);
  if (filter.minVoteAverage) parts.push(`★ ${filter.minVoteAverage}+`);
  return parts.length ? parts.join(" · ") : "All titles";
}
