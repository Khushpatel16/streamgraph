package com.streamgraph.catalog.datafetchers

import com.netflix.graphql.dgs.DgsComponent
import com.netflix.graphql.dgs.DgsQuery
import com.netflix.graphql.dgs.InputArgument
import com.streamgraph.catalog.model.NlSearchResult
import com.streamgraph.catalog.nlsearch.NlSearchService

@DgsComponent
class SearchDataFetcher(private val nlSearch: NlSearchService) {

    @DgsQuery
    fun search(
        @InputArgument query: String,
        @InputArgument limit: Int?,
    ): NlSearchResult = nlSearch.search(query, limit ?: 24)
}
