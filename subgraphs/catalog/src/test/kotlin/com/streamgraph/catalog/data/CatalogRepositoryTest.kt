package com.streamgraph.catalog.data

import com.streamgraph.catalog.model.TitleFilter
import com.streamgraph.catalog.model.TitleType
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest
class CatalogRepositoryTest {

    @Autowired
    lateinit var repo: CatalogRepository

    @Test
    fun `loads bundled catalog snapshot`() {
        assertTrue(repo.all().isNotEmpty(), "catalog should load from classpath:data/catalog.json")
    }

    @Test
    fun `genres are distinct and sorted`() {
        val genres = repo.genres()
        assertTrue(genres.isNotEmpty())
        assertEquals(genres, genres.distinct().sorted())
    }

    @Test
    fun `filter by genre and runtime cap`() {
        val results = repo.filter(
            TitleFilter(
                genres = listOf("Science Fiction"),
                runtimeMaxMinutes = 150,
                type = TitleType.MOVIE,
            ),
        )
        assertTrue(results.isNotEmpty())
        results.forEach { t ->
            assertTrue(t.genres.any { it.equals("Science Fiction", ignoreCase = true) })
            assertTrue((t.runtimeMinutes ?: 0) <= 150)
            assertEquals(TitleType.MOVIE, t.type)
        }
    }

    @Test
    fun `searchByParsedFilter respects decade and genre constraints`() {
        val parser = com.streamgraph.catalog.nlsearch.RuleBasedIntentParser()
        val parsed = parser.parse("90s sci-fi under 2 hours")
        val results = repo.searchByParsedFilter(parsed.filter, "90s sci-fi under 2 hours")

        assertTrue(results.isNotEmpty())
        results.forEach { t ->
            assertTrue((t.year ?: 0) in 1990..1999)
            assertTrue(t.genres.any { it.equals("Science Fiction", ignoreCase = true) })
            assertTrue((t.runtimeMinutes ?: Int.MAX_VALUE) <= 120)
        }
    }
}
