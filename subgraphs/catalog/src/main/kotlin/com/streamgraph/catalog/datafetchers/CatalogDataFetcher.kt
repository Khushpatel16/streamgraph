package com.streamgraph.catalog.datafetchers

import com.netflix.graphql.dgs.DgsComponent
import com.netflix.graphql.dgs.DgsData
import com.netflix.graphql.dgs.DgsDataFetchingEnvironment
import com.netflix.graphql.dgs.DgsEntityFetcher
import com.netflix.graphql.dgs.DgsQuery
import com.netflix.graphql.dgs.InputArgument
import com.streamgraph.catalog.data.CatalogRepository
import com.streamgraph.catalog.model.CatalogRow
import com.streamgraph.catalog.model.Title
import com.streamgraph.catalog.model.TitleFilter
import com.streamgraph.catalog.trending.TrendingService

/**
 * Catalog query resolvers + the Apollo Federation pieces for the Title entity:
 *  - [resolveTitle] is the federation reference resolver (`@DgsEntityFetcher`):
 *    when the router needs to stitch a Title that another subgraph referenced
 *    by `{ __typename: "Title", id }`, it calls here.
 *  - [trendingViews] is a live field resolver, so the count is always current
 *    regardless of how the Title was fetched.
 */
@DgsComponent
class CatalogDataFetcher(
    private val repo: CatalogRepository,
    private val trending: TrendingService,
) {
    @DgsQuery
    fun title(@InputArgument id: String): Title? = repo.byId(id)

    @DgsQuery
    fun titles(
        @InputArgument filter: TitleFilter?,
        @InputArgument limit: Int?,
        @InputArgument offset: Int?,
    ): List<Title> = repo.filter(filter).drop(offset ?: 0).take(limit ?: 24)

    @DgsQuery
    fun titlesByGenre(
        @InputArgument genre: String,
        @InputArgument limit: Int?,
    ): List<Title> = repo.byGenre(genre).take(limit ?: 20)

    @DgsQuery
    fun genres(): List<String> = repo.genres()

    @DgsQuery
    fun trending(@InputArgument limit: Int?): List<Title> =
        trending.currentTrending(limit ?: 10)

    @DgsQuery
    fun rows(): List<CatalogRow> = repo.homepageRows()

    // --- Federation -------------------------------------------------------
    @DgsEntityFetcher(name = "Title")
    fun resolveTitle(values: Map<String, Any>): Title? =
        values["id"]?.let { repo.byId(it.toString()) }

    @DgsData(parentType = "Title", field = "trendingViews")
    fun trendingViews(dfe: DgsDataFetchingEnvironment): Int {
        val title = requireNotNull(dfe.getSource<Title>()) { "Title source missing" }
        return trending.viewsFor(title.id)
    }
}
