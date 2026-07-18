package com.streamgraph.catalog.nlsearch

import com.streamgraph.catalog.model.ParsedFilter
import com.streamgraph.catalog.model.TitleType
import org.springframework.stereotype.Component

/**
 * Deterministic, dependency-free natural-language parser used as the graceful
 * fallback when the Anthropic parser is unavailable (no key, timeout, error).
 * Handles genres, moods, decades, runtime caps, rating, and type — enough to
 * make "feel-good 90s sci-fi under 2 hours" resolve sensibly offline.
 */
@Component
class RuleBasedIntentParser {

    fun parse(query: String): ParseOutput {
        val q = " ${query.lowercase()} "
        val genres = LinkedHashSet<String>()
        val moods = LinkedHashSet<String>()
        var type: TitleType? = null
        var yearMin: Int? = null
        var yearMax: Int? = null
        var runtimeMax: Int? = null
        var minVote: Double? = null

        GENRE_SYNONYMS.forEach { (syn, genre) -> if (q.contains(syn)) genres += genre }

        MOOD_SYNONYMS.forEach { (syn, m) ->
            if (q.contains(syn)) {
                moods += m.label
                genres += m.impliedGenres
            }
        }

        // Decades (word forms + "90s" style).
        DECADES.forEach { (syn, range) ->
            if (q.contains(syn)) {
                yearMin = range.first
                yearMax = range.second
            }
        }
        // Explicit 4-digit years with a qualifier.
        Regex("""\b(before|after|since|from|in)\s+((?:19|20)\d{2})\b""").find(q)?.let { mm ->
            val year = mm.groupValues[2].toInt()
            when (mm.groupValues[1]) {
                "before" -> yearMax = year - 1
                "after" -> yearMin = year + 1
                else -> { yearMin = year; yearMax = year }
            }
        }

        // Runtime caps: "under 2 hours", "less than 90 minutes", "short".
        Regex("""\b(under|less than|below|at most|shorter than)\s+(\d+)\s*(hour|hr|h|minute|min|m)s?\b""")
            .find(q)?.let { mm ->
                val n = mm.groupValues[2].toInt()
                val unit = mm.groupValues[3]
                runtimeMax = if (unit.startsWith("h")) n * 60 else n
            }
        if (runtimeMax == null && q.contains(" short ")) runtimeMax = 100

        if (RATING_TERMS.any { q.contains(it) }) minVote = 7.5

        type = when {
            Regex("""\b(tv series|tv shows?|series|shows?)\b""").containsMatchIn(q) -> TitleType.SHOW
            Regex("""\b(movies?|films?)\b""").containsMatchIn(q) -> TitleType.MOVIE
            else -> null
        }

        val keywords = extractKeywords(query, genres, moods)

        val filter = ParsedFilter(
            genres = genres.toList(),
            moods = moods.toList(),
            keywords = keywords,
            type = type,
            yearMin = yearMin,
            yearMax = yearMax,
            runtimeMaxMinutes = runtimeMax,
            minVoteAverage = minVote,
        )
        return ParseOutput(filter, explain(filter))
    }

    private fun extractKeywords(
        query: String,
        genres: Set<String>,
        moods: Set<String>,
    ): List<String> {
        val consumed = (genres.flatMap { it.lowercase().split(" ") } +
            moods.map { it.lowercase() } + STOPWORDS).toSet()
        return query.lowercase()
            .split(Regex("[^a-z0-9]+"))
            .filter { it.length > 3 && it !in consumed && it.toIntOrNull() == null }
            .distinct()
            .take(5)
    }

    private fun explain(f: ParsedFilter): String {
        val parts = mutableListOf<String>()
        if (f.moods.isNotEmpty()) parts += f.moods.joinToString("/")
        if (f.genres.isNotEmpty()) parts += f.genres.joinToString(" + ")
        val noun = when (f.type) {
            TitleType.MOVIE -> "movies"
            TitleType.SHOW -> "shows"
            else -> "titles"
        }
        var s = "Looking for ${parts.joinToString(" ").ifBlank { "popular" }} $noun"
        if (f.yearMin != null && f.yearMax != null) s += " from ${f.yearMin}–${f.yearMax}"
        else if (f.yearMin != null) s += " from ${f.yearMin} onward"
        else if (f.yearMax != null) s += " up to ${f.yearMax}"
        f.runtimeMaxMinutes?.let { s += ", under ${it} min" }
        f.minVoteAverage?.let { s += ", rated ${it}+" }
        return "$s. (rule-based)"
    }

    companion object {
        private val GENRE_SYNONYMS: List<Pair<String, String>> = listOf(
            "sci-fi" to "Science Fiction", "scifi" to "Science Fiction",
            "science fiction" to "Science Fiction", "horror" to "Horror",
            "comedy" to "Comedy", "comedies" to "Comedy", "romance" to "Romance",
            "romantic" to "Romance", "action" to "Action", "thriller" to "Thriller",
            "drama" to "Drama", "animation" to "Animation", "animated" to "Animation",
            "family" to "Family", "kids" to "Family", "fantasy" to "Fantasy",
            "mystery" to "Mystery", "crime" to "Crime", "documentary" to "Documentary",
            "documentaries" to "Documentary", "war" to "War", "western" to "Western",
            "adventure" to "Adventure", "musical" to "Music", "history" to "History",
            "historical" to "History",
        )

        private data class Mood(val label: String, val impliedGenres: List<String>)

        private val MOOD_SYNONYMS: List<Pair<String, Mood>> = listOf(
            "feel-good" to Mood("feel-good", listOf("Comedy", "Family", "Romance")),
            "feel good" to Mood("feel-good", listOf("Comedy", "Family", "Romance")),
            "feelgood" to Mood("feel-good", listOf("Comedy", "Family", "Romance")),
            "uplifting" to Mood("feel-good", listOf("Comedy", "Family")),
            "heartwarming" to Mood("feel-good", listOf("Family", "Drama")),
            "dark" to Mood("dark", listOf("Thriller", "Crime", "Drama")),
            "gritty" to Mood("dark", listOf("Crime", "Thriller")),
            "scary" to Mood("scary", listOf("Horror")),
            "spooky" to Mood("scary", listOf("Horror")),
            "creepy" to Mood("scary", listOf("Horror", "Thriller")),
            "funny" to Mood("funny", listOf("Comedy")),
            "hilarious" to Mood("funny", listOf("Comedy")),
            "mind-bending" to Mood("mind-bending", listOf("Science Fiction", "Mystery")),
            "mind bending" to Mood("mind-bending", listOf("Science Fiction", "Mystery")),
            "trippy" to Mood("mind-bending", listOf("Science Fiction")),
            "cozy" to Mood("cozy", listOf("Comedy", "Family")),
            "epic" to Mood("epic", listOf("Adventure", "Action")),
            "intense" to Mood("intense", listOf("Thriller")),
        )

        private val DECADES: List<Pair<String, Pair<Int, Int>>> = listOf(
            "1950s" to (1950 to 1959), "fifties" to (1950 to 1959), "50s" to (1950 to 1959),
            "1960s" to (1960 to 1969), "sixties" to (1960 to 1969), "60s" to (1960 to 1969),
            "1970s" to (1970 to 1979), "seventies" to (1970 to 1979), "70s" to (1970 to 1979),
            "1980s" to (1980 to 1989), "eighties" to (1980 to 1989), "80s" to (1980 to 1989),
            "1990s" to (1990 to 1999), "nineties" to (1990 to 1999), "90s" to (1990 to 1999),
            "2000s" to (2000 to 2009), "noughties" to (2000 to 2009),
            "2010s" to (2010 to 2019), "2020s" to (2020 to 2029),
        )

        private val RATING_TERMS = listOf(
            "highly rated", "acclaimed", "critically acclaimed", "top rated",
            "top-rated", "best ", "award", "masterpiece",
        )

        private val STOPWORDS = setOf(
            "the", "and", "for", "with", "that", "this", "from", "under", "less",
            "than", "below", "most", "some", "good", "great", "best", "really",
            "very", "about", "movie", "movies", "film", "films", "show", "shows",
            "series", "something", "anything", "like", "want", "watch", "rated",
            "hour", "hours", "minute", "minutes", "year", "years",
        )
    }
}
