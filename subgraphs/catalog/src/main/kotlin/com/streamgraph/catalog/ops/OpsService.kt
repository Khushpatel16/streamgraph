package com.streamgraph.catalog.ops

import com.streamgraph.catalog.config.AppProperties
import com.streamgraph.catalog.model.SubgraphHealth
import org.springframework.http.client.SimpleClientHttpRequestFactory
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient
import kotlin.math.roundToInt

/**
 * Server-side health/latency probe for the ops panel. Pings each configured
 * service's actuator/health endpoint (subgraphs are on the internal network, so
 * this avoids browser CORS) and reports per-subgraph status + round-trip
 * latency. Surfaced through the `systemHealth` GraphQL query so the ops panel
 * reads it via the supergraph like any other field.
 */
@Service
class OpsService(props: AppProperties) {
    private val targets = props.ops.targets

    private val client: RestClient =
        RestClient.builder()
            .requestFactory(
                SimpleClientHttpRequestFactory().apply {
                    setConnectTimeout(1500)
                    setReadTimeout(1500)
                },
            )
            .build()

    fun probeAll(): List<SubgraphHealth> =
        targets.parallelStream().map { probe(it.name, it.url) }.toList()

    private fun probe(name: String, url: String): SubgraphHealth {
        val start = System.nanoTime()
        val status = try {
            client.get().uri(url).retrieve().toBodilessEntity()
            "UP"
        } catch (e: Exception) {
            "DOWN"
        }
        val ms = (System.nanoTime() - start) / 1_000_000.0
        return SubgraphHealth(
            name = name,
            url = url,
            status = status,
            latencyMs = (ms * 100).roundToInt() / 100.0,
        )
    }
}
