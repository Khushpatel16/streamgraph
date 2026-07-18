package com.streamgraph.catalog.nlsearch

import com.streamgraph.catalog.data.CatalogRepository
import com.streamgraph.catalog.model.IntentSource
import com.streamgraph.catalog.model.NlSearchResult
import com.streamgraph.catalog.model.SearchIntent
import org.springframework.stereotype.Service

/**
 * Orchestrates natural-language search: parse the query into a typed filter
 * (LLM first, rule-based fallback), run it against the catalog, and return both
 * the parsed intent (shown in the UI) and the ranked results.
 */
@Service
class NlSearchService(
    private val repo: CatalogRepository,
    private val anthropic: AnthropicIntentParser,
    private val ruleBased: RuleBasedIntentParser,
) {
    fun search(query: String, limit: Int): NlSearchResult {
        val (output, source) = anthropic.parse(query)
            ?.let { it to IntentSource.LLM }
            ?: (ruleBased.parse(query) to IntentSource.FALLBACK)

        val results = repo.searchByParsedFilter(output.filter, query).take(limit)
        val intent = SearchIntent(
            rawQuery = query,
            source = source,
            explanation = output.explanation,
            filter = output.filter,
        )
        return NlSearchResult(intent = intent, results = results)
    }
}
