package com.streamgraph.catalog.datafetchers

import com.netflix.graphql.dgs.DgsComponent
import com.netflix.graphql.dgs.DgsSubscription
import com.netflix.graphql.dgs.InputArgument
import com.streamgraph.catalog.model.TrendingEntry
import com.streamgraph.catalog.trending.TrendingService
import org.reactivestreams.Publisher

/**
 * The live "Trending now" subscription. Served over graphql-transport-ws at
 * /subscriptions. Each connected client receives the current ranking on connect
 * and a fresh ordered list on every producer tick. A subscription must return a
 * reactive-streams Publisher (Reactor Flux here).
 */
@DgsComponent
class TrendingSubscriptionFetcher(private val trending: TrendingService) {

    @DgsSubscription
    fun trendingNow(@InputArgument limit: Int?): Publisher<List<TrendingEntry>> =
        trending.stream(limit ?: 10)
}
