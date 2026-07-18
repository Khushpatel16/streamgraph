package com.streamgraph.profiles.data

import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.fasterxml.jackson.module.kotlin.jacksonTypeRef
import com.streamgraph.profiles.config.AppProperties
import com.streamgraph.profiles.model.Profile
import com.streamgraph.profiles.model.ViewingEvent
import org.slf4j.LoggerFactory
import org.springframework.core.io.ResourceLoader
import org.springframework.stereotype.Repository
import java.time.Instant
import java.util.concurrent.ConcurrentHashMap

@Repository
class ProfilesRepository(
    resourceLoader: ResourceLoader,
    props: AppProperties,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val mapper = jacksonObjectMapper()

    private val profiles: List<Profile>
    private val byId: Map<String, Profile>

    /** Mutable per-profile viewing history (seeded from snapshot; updated by mutations). */
    private val historyByProfile: ConcurrentHashMap<String, ConcurrentHashMap<String, ViewingEvent>>

    /** Mutable per-profile watchlists (seeded from snapshot; updated by mutations). */
    private val watchlistByProfile: ConcurrentHashMap<String, MutableList<String>>

    init {
        profiles = readList(resourceLoader, props.data.profilesResource, "profiles")
        byId = profiles.associateBy { it.id }

        val events: List<ViewingEvent> =
            readList(resourceLoader, props.data.viewingHistoryResource, "events")
        historyByProfile = ConcurrentHashMap()
        events.groupBy { it.profileId }.forEach { (profileId, list) ->
            historyByProfile[profileId] = ConcurrentHashMap(
                list.associateBy { it.titleId }.toMutableMap(),
            )
        }

        watchlistByProfile = ConcurrentHashMap(
            profiles.associate { it.id to it.watchlistIds.toMutableList() },
        )

        log.info("Loaded {} profiles, {} viewing events", profiles.size, events.size)
    }

    fun profiles(): List<Profile> = profiles
    fun profile(id: String): Profile? = byId[id]

    fun historyFor(profileId: String): List<ViewingEvent> =
        historyByProfile[profileId]?.values
            ?.sortedByDescending { it.watchedAt }
            ?: emptyList()

    fun watchlistIds(profileId: String): List<String> =
        watchlistByProfile[profileId]?.toList() ?: emptyList()

    fun addToWatchlist(profileId: String, titleId: String): Profile? {
        val profile = byId[profileId] ?: return null
        watchlistByProfile.compute(profileId) { _, existing ->
            val list = existing ?: mutableListOf()
            if (!list.contains(titleId)) list.add(titleId)
            list
        }
        return profile
    }

    fun removeFromWatchlist(profileId: String, titleId: String): Profile? {
        val profile = byId[profileId] ?: return null
        watchlistByProfile.computeIfPresent(profileId) { _, list ->
            list.remove(titleId)
            list
        }
        return profile
    }

    fun recordViewingProgress(
        profileId: String,
        titleId: String,
        completion: Double,
    ): Profile? {
        val profile = byId[profileId] ?: return null
        val clamped = completion.coerceIn(0.0, 1.0)
        val now = Instant.now().toString()
        historyByProfile.compute(profileId) { _, map ->
            val events = map ?: ConcurrentHashMap()
            val existing = events[titleId]
            events[titleId] = ViewingEvent(
                profileId = profileId,
                titleId = titleId,
                watchedAt = now,
                completion = clamped,
                rating = existing?.rating,
            )
            events
        }
        return profile
    }

    fun rateTitle(profileId: String, titleId: String, rating: Int): Profile? {
        val profile = byId[profileId] ?: return null
        require(rating in 1..5) { "Rating must be 1–5" }
        val now = Instant.now().toString()
        historyByProfile.compute(profileId) { _, map ->
            val events = map ?: ConcurrentHashMap()
            val existing = events[titleId]
            events[titleId] = ViewingEvent(
                profileId = profileId,
                titleId = titleId,
                watchedAt = existing?.watchedAt ?: now,
                completion = existing?.completion ?: 0.0,
                rating = rating,
            )
            events
        }
        return profile
    }

    fun clearRating(profileId: String, titleId: String): Profile? {
        val profile = byId[profileId] ?: return null
        historyByProfile.computeIfPresent(profileId) { _, map ->
            val existing = map[titleId] ?: return@computeIfPresent map
            map[titleId] = existing.copy(rating = null)
            map
        }
        return profile
    }

    private inline fun <reified T> readList(
        loader: ResourceLoader,
        location: String,
        arrayField: String,
    ): List<T> {
        val res = loader.getResource(location)
        if (!res.exists()) {
            log.warn("Resource {} not found — using empty list. Run the data pipeline + sync.", location)
            return emptyList()
        }
        return res.inputStream.use { ins ->
            val root = mapper.readTree(ins)
            val arr = if (root.has(arrayField)) root.get(arrayField) else root
            mapper.convertValue(arr, jacksonTypeRef<List<T>>())
        }
    }
}
