import type { Title } from "../types";

const KIDS_RATINGS = new Set(["G", "PG"]);

export function isKidsSafe(title: Pick<Title, "maturityRating">): boolean {
  const rating = title.maturityRating?.trim();
  if (!rating) return true;
  return KIDS_RATINGS.has(rating);
}

export function filterKidsSafe<T extends Pick<Title, "maturityRating">>(titles: T[]): T[] {
  return titles.filter(isKidsSafe);
}
