package com.streamgraph.catalog.trending

import com.streamgraph.catalog.config.AppProperties
import com.streamgraph.catalog.data.CatalogRepository
import com.streamgraph.catalog.model.Title
import com.streamgraph.catalog.model.TrendingEntry
import jakarta.annotation.PostConstruct
import jakarta.annotation.PreDestroy
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import reactor.core.Disposable
import reactor.core.publisher.Flux
import reactor.core.publisher.Sinks
import java.time.Duration
import java.util.concurrent.ConcurrentHashMap
import kotlin.random.Random

/**
 * Simulates Netflix-style live "view-count" events and fans the resulting
 * ranking out to all WebSocket subscribers. A single producer ticks every
 * `trending.tick-seconds`, applies a burst of synthetic views (biased by
 * popularity, with noise so the mid-tier churns), recomputes the Top-N, and
 * pushes it into a replay sink — so every subscriber gets the current ranking
 * immediately on connect and a fresh one on every tick.
 *
 * This is the "producer → fanout to subscribed clients" homage to Netflix's
 * live-event pub/sub.
 */
@Service
class TrendingService(
    private val repo: CatalogRepository,
    props: AppProperties,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val tickSeconds = props.trending.tickSeconds.coerceAtLeast(1)

    private val views = ConcurrentHashMap<String, Int>()
    private val rng = Random(0xC0FFEE)
    private val sink = Sinks.many().replay().latest<List<TrendingEntry>>()

    @Volatile private var previousRanking: Map<String, Int> = emptyMap()
    private var producer: Disposable? = null

    @PostConstruct
    fun start() {
        // Seed counts from popularity so trending is meaningful from t=0.
        repo.all().forEach { t ->
            views[t.id] = (t.popularity * 10).toInt().coerceAtLeast(1) + rng.nextInt(50)
        }
        emitRanking()
        producer = Flux.interval(Duration.ofSeconds(tickSeconds)).subscribe { tickOnce() }
        log.info("Trending producer started (tick = {}s, {} titles)", tickSeconds, views.size)
    }

    @PreDestroy
    fun stop() {
        producer?.dispose()
    }

    /** Snapshot of the current top titles (backs the `trending` query). */
    fun currentTrending(limit: Int): List<Title> =
        topIds(limit).mapNotNull { repo.byId(it) }

    /** Live current view count for a title (backs the Title.trendingViews field). */
    fun viewsFor(id: String): Int = views[id] ?: 0

    /** Per-subscriber stream of the trending ranking, trimmed to `limit`. */
    fun stream(limit: Int): Flux<List<TrendingEntry>> =
        sink.asFlux().map { it.take(limit) }

    // --- internals ----------------------------------------------------------
    private fun tickOnce() {
        val all = repo.all()
        if (all.isEmpty()) return
        repeat(40) {
            val t = all[rng.nextInt(all.size)]
            val burst = (t.popularity / 10).toInt().coerceIn(1, 50) + rng.nextInt(30)
            views.merge(t.id, burst, Int::plus)
        }
        emitRanking()
    }

    private fun topIds(limit: Int): List<String> =
        views.entries.sortedByDescending { it.value }.take(limit).map { it.key }

    private fun emitRanking() {
        val ranked = views.entries
            .sortedByDescending { it.value }
            .take(MAX_ENTRIES)
            .mapNotNull { e -> repo.byId(e.key)?.let { it to e.value } }

        val nextRanking = HashMap<String, Int>(ranked.size)
        val entries = ranked.mapIndexed { idx, (title, count) ->
            val rank = idx + 1
            val prev = previousRanking[title.id]
            nextRanking[title.id] = rank
            TrendingEntry(
                rank = rank,
                previousRank = prev,
                deltaRank = if (prev == null) 0 else prev - rank, // + = moved up
                views = count,
                title = title,
            )
        }
        previousRanking = nextRanking
        sink.tryEmitNext(entries)
    }

    companion object {
        private const val MAX_ENTRIES = 20
    }
}
