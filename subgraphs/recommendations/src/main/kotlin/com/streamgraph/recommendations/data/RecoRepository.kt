package com.streamgraph.recommendations.data

import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.fasterxml.jackson.module.kotlin.jacksonTypeRef
import com.streamgraph.recommendations.config.AppProperties
import com.streamgraph.recommendations.model.TitleMeta
import com.streamgraph.recommendations.model.ViewingEvent
import org.slf4j.LoggerFactory
import org.springframework.core.io.ResourceLoader
import org.springframework.stereotype.Repository

/** Loads the catalog snapshot + viewing history the recommender computes over. */
@Repository
class RecoRepository(
    resourceLoader: ResourceLoader,
    props: AppProperties,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val mapper = jacksonObjectMapper()

    val titles: List<TitleMeta> =
        readList(resourceLoader, props.data.catalogResource, "titles")
    val titlesById: Map<String, TitleMeta> = titles.associateBy { it.id }
    val events: List<ViewingEvent> =
        readList(resourceLoader, props.data.viewingHistoryResource, "events")

    init {
        log.info("Recommender loaded {} titles, {} viewing events", titles.size, events.size)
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
