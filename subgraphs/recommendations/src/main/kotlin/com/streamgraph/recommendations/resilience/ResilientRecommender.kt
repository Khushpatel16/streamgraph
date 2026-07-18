package com.streamgraph.recommendations.resilience

import com.streamgraph.recommendations.config.AppProperties
import com.streamgraph.recommendations.model.BecauseYouWatched
import com.streamgraph.recommendations.model.RecoHealth
import com.streamgraph.recommendations.model.ScoredTitle
import com.streamgraph.recommendations.recommender.Recommender
import io.github.resilience4j.circuitbreaker.CircuitBreaker
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig
import jakarta.annotation.PreDestroy
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.Duration
import java.util.concurrent.Callable
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.TimeoutException
import kotlin.random.Random

/**
 * Resilience layer around [Recommender], echoing Netflix's Hystrix/resilience4j
 * patterns so the supergraph degrades gracefully instead of failing:
 *
 *  - **Executor timeout**: every compute runs on a bounded executor with a hard
 *    deadline (RECO_TIMEOUT_MS). A slow compute is abandoned, not awaited.
 *  - **Circuit breaker**: repeated timeouts/errors trip the breaker OPEN, after
 *    which calls short-circuit straight to the fallback (fast failure) until it
 *    half-opens and recovers.
 *  - **Fallbacks**: a tripped/failed call returns a sensible degraded result
 *    (popularity score, popular list, or null) so Title fields still resolve.
 *
 * Optional fault injection (RECO_FAULT_RATE) artificially slows a fraction of
 * computes past the timeout so the breaker can be demonstrated live.
 */
@Service
class ResilientRecommender(
    private val recommender: Recommender,
    private val props: AppProperties,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val timeoutMs = props.reco.timeoutMs
    private val faultRate = props.reco.faultRate
    private val rng = Random(7)
    private val executor = Executors.newFixedThreadPool(8)

    private val breaker: CircuitBreaker = CircuitBreaker.of(
        "recommendations",
        CircuitBreakerConfig.custom()
            .failureRateThreshold(props.reco.circuitFailureRate.toFloat())
            .slidingWindowSize(20)
            .minimumNumberOfCalls(8)
            .waitDurationInOpenState(Duration.ofSeconds(10))
            .permittedNumberOfCallsInHalfOpenState(3)
            .build(),
    )

    @Volatile private var lastComputeMs: Double = 0.0
    @Volatile private var degraded: Boolean = false

    fun personalizedScore(profileId: String?, titleId: String): Double =
        guard(fallback = { recommender.popularityScore(titleId) }) {
            recommender.personalizedScore(profileId, titleId)
        }

    fun becauseYouWatched(profileId: String?, seedTitleId: String, limit: Int): BecauseYouWatched? =
        guard<BecauseYouWatched?>(fallback = { null }) {
            recommender.becauseYouWatched(profileId, seedTitleId, limit)
        }

    fun recommendedForYou(profileId: String, limit: Int): List<ScoredTitle> =
        guard(fallback = { recommender.popularFallback(limit) }) {
            recommender.recommendedForYou(profileId, limit)
        }

    fun health(): RecoHealth =
        RecoHealth(circuitState = breaker.state.name, degraded = degraded, lastComputeMs = lastComputeMs)

    @PreDestroy
    fun shutdown() {
        executor.shutdownNow()
    }

    /** Runs [body] under the circuit breaker + timeout; returns [fallback] on any failure. */
    private fun <T> guard(fallback: () -> T, body: () -> T): T {
        val start = System.nanoTime()
        return try {
            val decorated = CircuitBreaker.decorateCallable(breaker, Callable {
                val future = executor.submit(Callable {
                    maybeInjectFault()
                    body()
                })
                try {
                    future.get(timeoutMs, TimeUnit.MILLISECONDS)
                } catch (e: TimeoutException) {
                    future.cancel(true)
                    throw e
                }
            })
            val result = decorated.call()
            degraded = false
            result
        } catch (e: Exception) {
            degraded = true
            log.warn("Recommender degraded ({}) — serving fallback. Circuit={}", e.javaClass.simpleName, breaker.state)
            fallback()
        } finally {
            lastComputeMs = Math.round((System.nanoTime() - start) / 1_000_000.0 * 100) / 100.0
        }
    }

    private fun maybeInjectFault() {
        if (faultRate > 0.0 && rng.nextDouble() < faultRate) {
            Thread.sleep(timeoutMs + 250L)
        }
    }
}
