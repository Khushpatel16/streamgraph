package com.streamgraph.catalog.config

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "streamgraph")
data class AppProperties(
    val data: DataProps = DataProps(),
    val anthropic: AnthropicProps = AnthropicProps(),
    val trending: TrendingProps = TrendingProps(),
    val ops: OpsProps = OpsProps(),
)

data class DataProps(
    val catalogResource: String = "classpath:data/catalog.json",
)

data class AnthropicProps(
    val apiKey: String = "",
    val model: String = "claude-haiku-4-5",
    val baseUrl: String = "https://api.anthropic.com",
    val timeoutMs: Int = 4000,
) {
    val enabled: Boolean get() = apiKey.isNotBlank()
}

data class TrendingProps(
    val tickSeconds: Long = 2,
)

data class OpsProps(
    val targets: List<OpsTarget> = emptyList(),
)

data class OpsTarget(
    val name: String = "",
    val url: String = "",
)
