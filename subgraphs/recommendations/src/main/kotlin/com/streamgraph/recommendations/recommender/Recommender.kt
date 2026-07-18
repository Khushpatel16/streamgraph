package com.streamgraph.recommendations.recommender

import com.streamgraph.recommendations.data.RecoRepository
import com.streamgraph.recommendations.model.BecauseYouWatched
import com.streamgraph.recommendations.model.ScoredTitle
import com.streamgraph.recommendations.model.Title
import org.springframework.stereotype.Component

/**
 * Hybrid recommender: content-based (genre + keyword feature overlap) blended
 * with item-item collaborative filtering (co-watch signal from viewing
 * history), plus a popularity prior. All signals are precomputed at startup
 * from the bundled catalog + viewing-history snapshots, so scoring is O(1)-ish.
 */
@Component
class Recommender(private val repo: RecoRepository) {

    // titleId -> feature set ("g:Genre", "k:keyword")
    private val features: Map<String, Set<String>> = repo.titles.associate { t ->
        t.id to (t.genres.map { "g:$it" } + t.keywords.map { "k:$it" }).toSet()
    }

    // profileId -> set of watched titleIds
    private val watched: Map<String, Set<String>> = repo.events
        .groupBy { it.profileId }
        .mapValues { (_, evs) -> evs.map { it.titleId }.toSet() }

    // profileId -> liked (titleId, weight) where weight reflects engagement
    private val liked: Map<String, List<Pair<String, Double>>> = repo.events
        .groupBy { it.profileId }
        .mapValues { (_, evs) ->
            evs.filter { it.completion >= 0.6 || (it.rating ?: 0) >= 4 }
                .map { it.titleId to (it.completion + (it.rating ?: 0) / 5.0) }
        }

    // profileId -> normalized taste vector over features (max weight = 1.0)
    private val taste: Map<String, Map<String, Double>> = liked.mapValues { (_, seeds) ->
        val acc = HashMap<String, Double>()
        for ((tid, w) in seeds) features[tid]?.forEach { f -> acc.merge(f, w, Double::plus) }
        val max = acc.values.maxOrNull() ?: 1.0
        if (max <= 0.0) acc else acc.mapValues { it.value / max }
    }

    // item-item co-watch counts
    private val coOcc: Map<String, Map<String, Int>> = buildCoOccurrence()
    private val maxCoOcc: Int = (coOcc.values.flatMap { it.values }.maxOrNull() ?: 1).coerceAtLeast(1)
    private val maxPopularity: Double = (repo.titles.maxOfOrNull { it.popularity } ?: 1.0).coerceAtLeast(1.0)

    // --- public scoring API -------------------------------------------------

    fun personalizedScore(profileId: String?, titleId: String): Double {
        repo.titlesById[titleId] ?: return 0.0
        val tasteVec = profileId?.let { taste[it] }
        if (tasteVec.isNullOrEmpty()) return popularityScore(titleId)

        val content = contentScore(tasteVec, titleId)
        val collab = collaborativeScore(profileId, titleId)
        val pop = popularityScore(titleId)
        return round3((0.55 * content + 0.30 * collab + 0.15 * pop).coerceIn(0.0, 1.0))
    }

    fun popularityScore(titleId: String): Double {
        val t = repo.titlesById[titleId] ?: return 0.0
        return round3((0.6 * (t.popularity / maxPopularity) + 0.4 * (t.voteAverage / 10.0)).coerceIn(0.0, 1.0))
    }

    fun recommendedForYou(profileId: String, limit: Int): List<ScoredTitle> {
        val seen = watched[profileId] ?: emptySet()
        return repo.titles.asSequence()
            .filter { it.id !in seen }
            .map { t -> ScoredTitle(Title(t.id), personalizedScore(profileId, t.id), reasonsFor(profileId, t.id)) }
            .sortedByDescending { it.score }
            .take(limit)
            .toList()
    }

    fun becauseYouWatched(profileId: String?, seedTitleId: String, limit: Int): BecauseYouWatched? {
        val seed = repo.titlesById[seedTitleId] ?: return null
        val seedFeatures = features[seedTitleId] ?: emptySet()
        val seen = profileId?.let { watched[it] } ?: emptySet()

        val recs = repo.titles.asSequence()
            .filter { it.id != seedTitleId && it.id !in seen }
            .map { it to jaccard(seedFeatures, features[it.id] ?: emptySet()) }
            .filter { it.second > 0.0 }
            .sortedByDescending { it.second }
            .take(limit)
            .map { Title(it.first.id) }
            .toList()

        return BecauseYouWatched(
            seedTitleId = seedTitleId,
            seedTitleName = seed.name,
            reason = "Because you watched ${seed.name}",
            recommendations = recs,
        )
    }

    /** Degraded-mode result: popularity-ranked, used when the breaker is open. */
    fun popularFallback(limit: Int): List<ScoredTitle> =
        repo.titles.asSequence()
            .sortedByDescending { it.popularity }
            .take(limit)
            .map { ScoredTitle(Title(it.id), popularityScore(it.id), listOf("Popular right now")) }
            .toList()

    // --- internals ----------------------------------------------------------

    private fun contentScore(tasteVec: Map<String, Double>, titleId: String): Double {
        val f = features[titleId] ?: return 0.0
        if (f.isEmpty()) return 0.0
        val sum = f.sumOf { tasteVec[it] ?: 0.0 }
        return (sum / f.size).coerceIn(0.0, 1.0)
    }

    private fun collaborativeScore(profileId: String, titleId: String): Double {
        val seeds = liked[profileId]?.map { it.first } ?: return 0.0
        val score = seeds.sumOf { seed -> coOcc[seed]?.get(titleId) ?: 0 }
        return (score.toDouble() / (maxCoOcc * seeds.size).coerceAtLeast(1)).coerceIn(0.0, 1.0)
    }

    private fun reasonsFor(profileId: String, titleId: String): List<String> {
        val reasons = mutableListOf<String>()
        // Strongest co-watch seed -> "Because you watched X"
        val seeds = liked[profileId]?.map { it.first } ?: emptyList()
        val bestSeed = seeds.maxByOrNull { coOcc[it]?.get(titleId) ?: 0 }
        val bestSeedCount = bestSeed?.let { coOcc[it]?.get(titleId) ?: 0 } ?: 0
        if (bestSeed != null && bestSeedCount > 0) {
            repo.titlesById[bestSeed]?.let { reasons += "Because you watched ${it.name}" }
        }
        // Top shared genre with the profile's taste
        val tasteVec = taste[profileId].orEmpty()
        val topGenre = (features[titleId] ?: emptySet())
            .filter { it.startsWith("g:") }
            .maxByOrNull { tasteVec[it] ?: 0.0 }
            ?.removePrefix("g:")
        if (topGenre != null && (tasteVec["g:$topGenre"] ?: 0.0) > 0.0) {
            reasons += "More $topGenre you might like"
        }
        if (reasons.isEmpty()) reasons += "Recommended for you"
        return reasons
    }

    private fun buildCoOccurrence(): Map<String, MutableMap<String, Int>> {
        val m = HashMap<String, MutableMap<String, Int>>()
        for (set in watched.values) {
            val list = set.toList()
            for (a in list) for (b in list) {
                if (a != b) m.getOrPut(a) { HashMap() }.merge(b, 1, Int::plus)
            }
        }
        return m
    }

    private fun jaccard(a: Set<String>, b: Set<String>): Double {
        if (a.isEmpty() || b.isEmpty()) return 0.0
        val inter = a.count { it in b }
        val union = a.size + b.size - inter
        return if (union == 0) 0.0 else inter.toDouble() / union
    }

    private fun round3(v: Double): Double = Math.round(v * 1000.0) / 1000.0
}
