package com.streamgraph.catalog.nlsearch

import com.streamgraph.catalog.model.TitleType
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test

class RuleBasedIntentParserTest {

    private val parser = RuleBasedIntentParser()

    @Test
    fun `parses feel-good 90s sci-fi under 2 hours`() {
        val out = parser.parse("feel-good 90s sci-fi under 2 hours")

        assertTrue(out.filter.genres.contains("Science Fiction"))
        assertTrue(out.filter.moods.contains("feel-good"))
        assertEquals(1990, out.filter.yearMin)
        assertEquals(1999, out.filter.yearMax)
        assertEquals(120, out.filter.runtimeMaxMinutes)
        assertTrue(out.explanation.contains("rule-based"))
    }

    @Test
    fun `parses dark gritty crime shows`() {
        val out = parser.parse("dark gritty crime shows")

        assertTrue(out.filter.moods.contains("dark"))
        assertTrue(out.filter.genres.any { it.equals("Crime", ignoreCase = true) })
        assertEquals(TitleType.SHOW, out.filter.type)
    }

    @Test
    fun `parses highly rated animated family movies`() {
        val out = parser.parse("highly rated animated family movies")

        assertEquals(TitleType.MOVIE, out.filter.type)
        assertTrue(out.filter.genres.contains("Animation"))
        assertTrue(out.filter.genres.contains("Family"))
        assertEquals(7.5, out.filter.minVoteAverage)
    }

    @Test
    fun `parses explicit year qualifier`() {
        val out = parser.parse("movies from 2010")

        assertEquals(2010, out.filter.yearMin)
        assertEquals(2010, out.filter.yearMax)
    }

    @Test
    fun `parses runtime in minutes`() {
        val out = parser.parse("something under 90 minutes")

        assertEquals(90, out.filter.runtimeMaxMinutes)
    }
}
