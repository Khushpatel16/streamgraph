package com.streamgraph.profiles.model

import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import com.fasterxml.jackson.annotation.JsonProperty

/**
 * Profile entity (owned here). `viewingHistory` and `watchlist` are resolved by
 * field data fetchers, not properties — watchlist ids deserialize from the JSON
 * `watchlist` array into [watchlistIds] and are turned into Title references.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
data class Profile(
    val id: String,
    val name: String,
    val avatarColor: String,
    @JsonProperty("isKids") val isKids: Boolean,
    @JsonProperty("watchlist") val watchlistIds: List<String> = emptyList(),
)

data class ViewingEvent(
    val profileId: String,
    val titleId: String,
    val watchedAt: String,
    val completion: Double,
    val rating: Int?,
)

/**
 * Federation entity representation for Title (owned by catalog). Class name
 * must match the GraphQL type so DGS federation type resolution works.
 */
data class Title(val id: String)
