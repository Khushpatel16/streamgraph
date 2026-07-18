package com.streamgraph.catalog.model

import com.fasterxml.jackson.annotation.JsonIgnoreProperties

/**
 * The federated Title entity (owned by this subgraph). Property names map 1:1
 * to the GraphQL schema fields — DGS resolves fields off the returned object.
 * `trendingViews` is intentionally NOT a property: it is resolved live by a
 * field data fetcher backed by [com.streamgraph.catalog.trending.TrendingService].
 */
@JsonIgnoreProperties(ignoreUnknown = true)
data class Title(
    val id: String,
    val tmdbId: Int,
    val type: TitleType,
    val name: String,
    val overview: String,
    val tagline: String?,
    val posterUrl: String?,
    val backdropUrl: String?,
    val genres: List<String>,
    val keywords: List<String> = emptyList(),
    val year: Int?,
    val runtimeMinutes: Int?,
    val voteAverage: Double,
    val voteCount: Int,
    val popularity: Double,
    val originalLanguage: String,
    val maturityRating: String,
)

enum class TitleType { MOVIE, SHOW }

/** Input for the `titles` browse query (mapped from the GraphQL TitleFilter). */
data class TitleFilter(
    val query: String? = null,
    val genres: List<String>? = null,
    val type: TitleType? = null,
    val yearMin: Int? = null,
    val yearMax: Int? = null,
    val runtimeMinMinutes: Int? = null,
    val runtimeMaxMinutes: Int? = null,
    val minVoteAverage: Double? = null,
)

data class CatalogRow(
    val id: String,
    val title: String,
    val titles: List<Title>,
)

// --- Natural-language search ------------------------------------------------
enum class IntentSource { LLM, FALLBACK }

data class ParsedFilter(
    val genres: List<String> = emptyList(),
    val moods: List<String> = emptyList(),
    val keywords: List<String> = emptyList(),
    val type: TitleType? = null,
    val yearMin: Int? = null,
    val yearMax: Int? = null,
    val runtimeMaxMinutes: Int? = null,
    val minVoteAverage: Double? = null,
)

data class SearchIntent(
    val rawQuery: String,
    val source: IntentSource,
    val explanation: String,
    val filter: ParsedFilter,
)

data class NlSearchResult(
    val intent: SearchIntent,
    val results: List<Title>,
)

// --- Observability ----------------------------------------------------------
data class SubgraphHealth(
    val name: String,
    val url: String,
    val status: String,
    val latencyMs: Double,
)

// --- Trending ---------------------------------------------------------------
data class TrendingEntry(
    val rank: Int,
    val previousRank: Int?,
    val deltaRank: Int,
    val views: Int,
    val title: Title,
)
