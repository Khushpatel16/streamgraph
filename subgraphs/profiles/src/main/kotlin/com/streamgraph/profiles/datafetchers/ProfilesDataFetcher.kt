package com.streamgraph.profiles.datafetchers

import com.netflix.graphql.dgs.DgsComponent
import com.netflix.graphql.dgs.DgsData
import com.netflix.graphql.dgs.DgsDataFetchingEnvironment
import com.netflix.graphql.dgs.DgsEntityFetcher
import com.netflix.graphql.dgs.DgsMutation
import com.netflix.graphql.dgs.DgsQuery
import com.netflix.graphql.dgs.InputArgument
import com.streamgraph.profiles.data.ProfilesRepository
import com.streamgraph.profiles.model.Profile
import com.streamgraph.profiles.model.Title
import com.streamgraph.profiles.model.ViewingEvent

@DgsComponent
class ProfilesDataFetcher(private val repo: ProfilesRepository) {

    @DgsQuery
    fun profiles(): List<Profile> = repo.profiles()

    @DgsQuery
    fun profile(@InputArgument id: String): Profile? = repo.profile(id)

    @DgsMutation
    fun addToWatchlist(
        @InputArgument profileId: String,
        @InputArgument titleId: String,
    ): Profile =
        repo.addToWatchlist(profileId, titleId)
            ?: throw IllegalArgumentException("Unknown profile: $profileId")

    @DgsMutation
    fun removeFromWatchlist(
        @InputArgument profileId: String,
        @InputArgument titleId: String,
    ): Profile =
        repo.removeFromWatchlist(profileId, titleId)
            ?: throw IllegalArgumentException("Unknown profile: $profileId")

    @DgsMutation
    fun recordViewingProgress(
        @InputArgument profileId: String,
        @InputArgument titleId: String,
        @InputArgument completion: Double,
    ): Profile =
        repo.recordViewingProgress(profileId, titleId, completion)
            ?: throw IllegalArgumentException("Unknown profile: $profileId")

    @DgsMutation
    fun rateTitle(
        @InputArgument profileId: String,
        @InputArgument titleId: String,
        @InputArgument rating: Int,
    ): Profile =
        repo.rateTitle(profileId, titleId, rating)
            ?: throw IllegalArgumentException("Unknown profile: $profileId")

    // --- Federation: resolve a Profile reference from {__typename, id} -------
    @DgsEntityFetcher(name = "Profile")
    fun resolveProfile(values: Map<String, Any>): Profile? =
        values["id"]?.let { repo.profile(it.toString()) }

    // --- Field resolvers ----------------------------------------------------
    @DgsData(parentType = "Profile", field = "viewingHistory")
    fun viewingHistory(dfe: DgsDataFetchingEnvironment): List<ViewingEvent> {
        val profile = requireNotNull(dfe.getSource<Profile>()) { "Profile source missing" }
        return repo.historyFor(profile.id)
    }

    @DgsData(parentType = "Profile", field = "watchlist")
    fun watchlist(dfe: DgsDataFetchingEnvironment): List<Title> {
        val profile = requireNotNull(dfe.getSource<Profile>()) { "Profile source missing" }
        return repo.watchlistIds(profile.id).map { Title(it) }
    }

    // Produces a Title reference; the router stitches its fields from catalog.
    @DgsData(parentType = "ViewingEvent", field = "title")
    fun eventTitle(dfe: DgsDataFetchingEnvironment): Title {
        val event = requireNotNull(dfe.getSource<ViewingEvent>()) { "ViewingEvent source missing" }
        return Title(event.titleId)
    }
}
