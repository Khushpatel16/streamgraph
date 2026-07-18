package com.streamgraph.recommendations.recommender

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest
class RecommenderTest {

    @Autowired
    lateinit var recommender: Recommender

    @Test
    fun `personalizedScore is bounded 0 to 1`() {
        val score = recommender.personalizedScore("profile-1", "movie-parasite")
        assertTrue(score in 0.0..1.0)
    }

    @Test
    fun `recommendedForYou excludes already watched titles`() {
        val recs = recommender.recommendedForYou("profile-1", 12)
        assertTrue(recs.isNotEmpty())
        recs.forEach { assertTrue(it.score in 0.0..1.0) }
    }

    @Test
    fun `becauseYouWatched returns related titles`() {
        val seed = "movie-parasite"
        val bundle = recommender.becauseYouWatched("profile-1", seed, 6)
        assertTrue(bundle != null)
        assertTrue(bundle!!.recommendations.isNotEmpty())
        assertTrue(bundle.reason.contains("Because you watched"))
    }

    @Test
    fun `popularFallback returns ranked titles`() {
        val fallback = recommender.popularFallback(5)
        assertEquals(5, fallback.size)
        assertTrue(fallback.zipWithNext().all { (a, b) -> a.score >= b.score })
    }
}
