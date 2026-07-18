package com.streamgraph.profiles.data

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertFalse
import org.junit.jupiter.api.Assertions.assertNotNull
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest
class ProfilesRepositoryTest {

    @Autowired
    lateinit var repo: ProfilesRepository

    @Test
    fun `loads profiles from snapshot`() {
        assertTrue(repo.profiles().size >= 6)
        assertNotNull(repo.profile("profile-1"))
    }

    @Test
    fun `addToWatchlist is idempotent`() {
        val titleId = "title-test-watchlist-${System.nanoTime()}"
        val profileId = "profile-1"

        repo.addToWatchlist(profileId, titleId)
        repo.addToWatchlist(profileId, titleId)

        assertEquals(1, repo.watchlistIds(profileId).count { it == titleId })
    }

    @Test
    fun `removeFromWatchlist removes title`() {
        val titleId = "title-test-remove-${System.nanoTime()}"
        val profileId = "profile-2"

        repo.addToWatchlist(profileId, titleId)
        assertTrue(repo.watchlistIds(profileId).contains(titleId))

        repo.removeFromWatchlist(profileId, titleId)
        assertFalse(repo.watchlistIds(profileId).contains(titleId))
    }

    @Test
    fun `recordViewingProgress upserts completion`() {
        val titleId = "title-test-progress-${System.nanoTime()}"
        val profileId = "profile-1"

        repo.recordViewingProgress(profileId, titleId, 0.42)
        val event = repo.historyFor(profileId).first { it.titleId == titleId }
        assertEquals(0.42, event.completion, 0.001)

        repo.recordViewingProgress(profileId, titleId, 0.88)
        val updated = repo.historyFor(profileId).first { it.titleId == titleId }
        assertEquals(0.88, updated.completion, 0.001)
    }

    @Test
    fun `rateTitle stores rating on viewing event`() {
        val titleId = "title-test-rate-${System.nanoTime()}"
        val profileId = "profile-3"

        repo.rateTitle(profileId, titleId, 4)
        val event = repo.historyFor(profileId).first { it.titleId == titleId }
        assertEquals(4, event.rating)
    }

    @Test
    fun `unknown profile returns null from mutations`() {
        assertEquals(null, repo.addToWatchlist("missing-profile", "title-1"))
    }

    @Test
    fun `viewing history is non-empty for seeded profiles`() {
        assertTrue(repo.historyFor("profile-1").isNotEmpty())
        assertTrue(repo.historyFor("profile-kids").isNotEmpty())
    }
}
