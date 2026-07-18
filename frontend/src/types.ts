export type TitleType = "MOVIE" | "SHOW";

export interface Title {
  id: string;
  tmdbId?: number;
  type?: TitleType;
  name: string;
  overview?: string;
  tagline?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  genres?: string[];
  keywords?: string[];
  year?: number | null;
  runtimeMinutes?: number | null;
  voteAverage?: number;
  voteCount?: number;
  popularity?: number;
  originalLanguage?: string;
  maturityRating?: string;
  trendingViews?: number;
  // Federated in from the recommendations subgraph:
  personalizedScore?: number;
  becauseYouWatched?: BecauseYouWatched | null;
}

export interface BecauseYouWatched {
  seedTitleId: string;
  seedTitleName: string;
  reason: string;
  recommendations: Title[];
}

export interface CatalogRow {
  id: string;
  title: string;
  titles: Title[];
}

export interface ParsedFilter {
  genres: string[];
  moods: string[];
  keywords: string[];
  type?: TitleType | null;
  yearMin?: number | null;
  yearMax?: number | null;
  runtimeMaxMinutes?: number | null;
  minVoteAverage?: number | null;
}

export interface SearchIntent {
  rawQuery: string;
  source: "LLM" | "FALLBACK";
  explanation: string;
  filter: ParsedFilter;
}

export interface NlSearchResult {
  intent: SearchIntent;
  results: Title[];
}

export interface ScoredTitle {
  title: Title;
  score: number;
  reasons: string[];
}

export interface Profile {
  id: string;
  name: string;
  avatarColor: string;
  isKids: boolean;
  viewingHistory?: ViewingEvent[];
  watchlist?: Title[];
}

export interface ViewingEvent {
  titleId: string;
  title: Title;
  watchedAt: string;
  completion: number;
  rating?: number | null;
}

export interface TrendingEntry {
  rank: number;
  previousRank?: number | null;
  deltaRank: number;
  views: number;
  title: Title;
}

export interface SubgraphHealth {
  name: string;
  url: string;
  status: string;
  latencyMs: number;
}

export interface RecoHealth {
  circuitState: string;
  degraded: boolean;
  lastComputeMs: number;
}
