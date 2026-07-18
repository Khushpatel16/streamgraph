package com.streamgraph.catalog.datafetchers

import com.netflix.graphql.dgs.DgsComponent
import com.netflix.graphql.dgs.DgsQuery
import com.streamgraph.catalog.model.SubgraphHealth
import com.streamgraph.catalog.ops.OpsService

@DgsComponent
class OpsDataFetcher(private val ops: OpsService) {

    @DgsQuery
    fun systemHealth(): List<SubgraphHealth> = ops.probeAll()
}
