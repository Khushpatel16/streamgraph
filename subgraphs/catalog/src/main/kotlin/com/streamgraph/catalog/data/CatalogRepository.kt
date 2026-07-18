package com.streamgraph.catalog.data

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.streamgraph.catalog.config.AppProperties
import com.streamgraph.catalog.model.CatalogRow
import com.streamgraph.catalog.model.ParsedFilter
import com.streamgraph.catalog.model.Title
import com.streamgraph.catalog.model.TitleFilter
import org.slf4j.LoggerFactory
import org.springframework.core.io.ResourceLoader
import org.springframework.stereotype.Repository

/**
 * Loads the bundled TMDB snapshot (data/catalog.json on the classpath) into
 * memory and serves all catalog read queries: browse/filter, by-genre, genre
 * list, homepage rows, and the relevance-ranked NL-search backend.
 */
@Repository
class CatalogRepository(
    resourceLoader: ResourceLoader,
    props: AppProperties,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val mapper = jacksonObjectMapper()

    private val titles: List<Title>
    private val byId: Map<String, Title>

    init {
        val res = resourceLoader.getResource(props.data.catalogResource)
        titles = if (res.exists()) {
            res.inputStream.use { ins ->
                val root = mapper.readTree(ins)
                val arr = if (root.has("titles")) root.get("titles") else root
                mapper.convertValue(arr, object : TypeReference<List<Title>>() {})
            }
        } else {
            log.warn(
                "Catalog snapshot {} not found — starting EMPTY. Run the data pipeline " +
                    "(tools/data-pipeline: `npm run build`) and re-sync.",
                props.data.catalogResource,
            )
            emptyList()
        }
        byId = titles.associateBy { it.id }
        log.info("Loaded {} titles from {}", titles.size, props.data.catalogResource)
    }

    fun all(): List<Title> = titles

    fun byId(id: String): Title? = byId[id]

    fun genres(): List<String> =
        titles.flatMap { it.genres }.distinct().sorted()

    fun byGenre(genre: String): List<Title> =
        titles.filter { t -> t.genres.any { it.equals(genre, ignoreCase = true) } }
            .sortedByDescending { it.popularity }

    /** Browse/filter query. */
    fun filter(f: TitleFilter?): List<Title> {
        var seq = titles.asSequence()
        if (f != null) {
            f.query?.takeIf { it.isNotBlank() }?.let { q -> seq = seq.filter { matchesText(it, q) } }
            f.genres?.takeIf { it.isNotEmpty() }?.let { gs ->
                seq = seq.filter { t -> gs.any { g -> t.genres.any { it.equals(g, true) } } }
            }
            f.type?.let { ty -> seq = seq.filter { it.type == ty } }
            f.yearMin?.let { y -> seq = seq.filter { (it.year ?: 0) >= y } }
            f.yearMax?.let { y -> seq = seq.filter { (it.year ?: 9999) <= y } }
            f.runtimeMinMinutes?.let { r -> seq = seq.filter { (it.runtimeMinutes ?: 0) >= r } }
            f.runtimeMaxMinutes?.let { r -> seq = seq.filter { (it.runtimeMinutes ?: Int.MAX_VALUE) <= r } }
            f.minVoteAverage?.let { v -> seq = seq.filter { it.voteAverage >= v } }
        }
        return seq.sortedByDescending { it.popularity }.toList()
    }

    /**
     * NL-search backend: applies the LLM/rule-parsed filter as hard constraints,
     * then ranks survivors by relevance (genre overlap + text/keyword hits +
     * quality), so "feel-good 90s sci-fi under 2 hours" returns sensible matches.
     */
    fun searchByParsedFilter(f: ParsedFilter, rawQuery: String): List<Title> {
        val terms = (f.keywords + tokenize(rawQuery))
            .map { it.lowercase() }
            .filter { it.length > 2 }
            .toSet()

        return titles.asSequence()
            .filter { t -> f.type == null || t.type == f.type }
            .filter { t -> f.yearMin == null || (t.year ?: 0) >= f.yearMin }
            .filter { t -> f.yearMax == null || (t.year ?: 9999) <= f.yearMax }
            .filter { t -> f.runtimeMaxMinutes == null || (t.runtimeMinutes ?: Int.MAX_VALUE) <= f.runtimeMaxMinutes }
            .filter { t -> f.minVoteAverage == null || t.voteAverage >= f.minVoteAverage }
            .filter { t -> f.genres.isEmpty() || f.genres.any { g -> t.genres.any { it.equals(g, true) } } }
            .map { it to relevance(it, f, terms) }
            .filter { it.second > 0.0 }
            .sortedByDescending { it.second }
            .map { it.first }
            .toList()
    }

    /** Curated homepage rails. */
    fun homepageRows(): List<CatalogRow> {
        val rows = mutableListOf<CatalogRow>()
        rows += CatalogRow(
            "row-popular", "Popular on StreamGraph",
            titles.sortedByDescending { it.popularity }.take(18),
        )
        rows += CatalogRow(
            "row-acclaimed", "Critically Acclaimed",
            titles.filter { it.voteCount > 1000 }.sortedByDescending { it.voteAverage }.take(18),
        )
        val featured = listOf(
            "Science Fiction", "Comedy", "Action", "Drama",
            "Horror", "Animation", "Romance", "Thriller",
        )
        for (g in featured) {
            val items = byGenre(g).take(18)
            if (items.size >= 6) rows += CatalogRow("row-${g.lowercase().replace(' ', '-')}", g, items)
        }
        return rows
    }

    // --- helpers ------------------------------------------------------------
    private fun matchesText(t: Title, q: String): Boolean {
        val needle = q.lowercase()
        return t.name.lowercase().contains(needle) ||
            t.overview.lowercase().contains(needle) ||
            t.keywords.any { it.lowercase().contains(needle) }
    }

    private fun relevance(t: Title, f: ParsedFilter, terms: Set<String>): Double {
        var score = 0.0
        // Genre overlap is the strongest signal.
        score += f.genres.count { g -> t.genres.any { it.equals(g, true) } } * 5.0
        // Mood-implied keywords already folded into terms; reward text hits.
        val name = t.name.lowercase()
        val overview = t.overview.lowercase()
        for (term in terms) {
            if (name.contains(term)) score += 4.0
            if (t.keywords.any { it.lowercase() == term }) score += 3.0
            if (overview.contains(term)) score += 1.0
        }
        // Quality + popularity as gentle tiebreakers.
        score += t.voteAverage * 0.3
        score += t.popularity * 0.01
        // If the parse produced *some* constraint, anything matching it is valid
        // even without term hits (so genre-only queries still return results).
        if (score == t.voteAverage * 0.3 + t.popularity * 0.01 &&
            (f.genres.isNotEmpty() || f.type != null || f.yearMin != null ||
                f.yearMax != null || f.runtimeMaxMinutes != null || f.minVoteAverage != null)
        ) {
            score += 1.0
        }
        return score
    }

    private fun tokenize(s: String): List<String> =
        s.split(Regex("[^A-Za-z0-9]+")).filter { it.isNotBlank() }
}
