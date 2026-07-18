package com.streamgraph.recommendations.datafetchers

import com.netflix.graphql.dgs.DgsComponent
import com.netflix.graphql.dgs.DgsData
import com.netflix.graphql.dgs.DgsDataFetchingEnvironment
import com.netflix.graphql.dgs.DgsEntityFetcher
import com.netflix.graphql.dgs.DgsQuery
import com.netflix.graphql.dgs.InputArgument
import com.streamgraph.recommendations.model.BecauseYouWatched
import com.streamgraph.recommendations.model.RecoHealth
import com.streamgraph.recommendations.model.ScoredTitle
import com.streamgraph.recommendations.model.Title
import com.streamgraph.recommendations.resilience.ResilientRecommender

/**
 * Federation glue + resolvers for the fields this subgraph contributes to the
 * shared Title entity. The entity fetcher returns a minimal Title (just the
 * key); the extended fields (personalizedScore, becauseYouWatched) resolve off
 * that reference. All computation goes through [ResilientRecommender].
 */
@DgsComponent
class RecommendationsDataFetcher(private val reco: ResilientRecommender) {

    // Resolve a Title reference so the extended fields below have an `id` source.
    @DgsEntityFetcher(name = "Title")
    fun resolveTitle(values: Map<String, Any>): Title? =
        values["id"]?.let { Title(it.toString()) }

    @DgsData(parentType = "Title", field = "personalizedScore")
    fun personalizedScore(
        @InputArgument profileId: String?,
        dfe: DgsDataFetchingEnvironment,
    ): Double {
        val title = requireNotNull(dfe.getSource<Title>()) { "Title source missing" }
        return reco.personalizedScore(profileId, title.id)
    }

    @DgsData(parentType = "Title", field = "becauseYouWatched")
    fun becauseYouWatched(
        @InputArgument profileId: String?,
        @InputArgument limit: Int?,
        dfe: DgsDataFetchingEnvironment,
    ): BecauseYouWatched? {
        val title = requireNotNull(dfe.getSource<Title>()) { "Title source missing" }
        return reco.becauseYouWatched(profileId, title.id, limit ?: 8)
    }

    @DgsQuery
    fun recommendedForYou(
        @InputArgument profileId: String,
        @InputArgument limit: Int?,
    ): List<ScoredTitle> = reco.recommendedForYou(profileId, limit ?: 12)

    @DgsQuery
    fun recommendationHealth(): RecoHealth = reco.health()
}
