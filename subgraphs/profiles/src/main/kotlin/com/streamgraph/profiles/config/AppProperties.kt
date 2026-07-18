package com.streamgraph.profiles.config

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "streamgraph")
data class AppProperties(
    val data: DataProps = DataProps(),
)

data class DataProps(
    val profilesResource: String = "classpath:data/profiles.json",
    val viewingHistoryResource: String = "classpath:data/viewing-history.json",
)
