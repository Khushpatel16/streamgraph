package com.streamgraph.recommendations.config

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "streamgraph")
data class AppProperties(
    val data: DataProps = DataProps(),
    val reco: RecoProps = RecoProps(),
)

data class DataProps(
    val catalogResource: String = "classpath:data/catalog.json",
    val viewingHistoryResource: String = "classpath:data/viewing-history.json",
)

data class RecoProps(
    val timeoutMs: Long = 600,
    val circuitFailureRate: Int = 50,
    val faultRate: Double = 0.0,
)
