package com.streamgraph.recommendations.model

import com.fasterxml.jackson.annotation.JsonIgnoreProperties

/** Federation entity representation — class name must match GraphQL type `Title`. */
data class Title(val id: String)

data class BecauseYouWatched(
    val seedTitleId: String,
    val seedTitleName: String,
    val reason: String,
    val recommendations: List<Title>,
)

data class ScoredTitle(
    val title: Title,
    val score: Double,
    val reasons: List<String>,
)

data class RecoHealth(
    val circuitState: String,
    val degraded: Boolean,
    val lastComputeMs: Double,
)

/** Internal catalog metadata used by the recommender (loaded from catalog.json). */
@JsonIgnoreProperties(ignoreUnknown = true)
data class TitleMeta(
    val id: String,
    val name: String,
    val type: String,
    val genres: List<String> = emptyList(),
    val keywords: List<String> = emptyList(),
    val year: Int? = null,
    val popularity: Double = 0.0,
    val voteAverage: Double = 0.0,
)

/** Internal viewing event (loaded from viewing-history.json). */
@JsonIgnoreProperties(ignoreUnknown = true)
data class ViewingEvent(
    val profileId: String,
    val titleId: String,
    val completion: Double = 0.0,
    val rating: Int? = null,
)
