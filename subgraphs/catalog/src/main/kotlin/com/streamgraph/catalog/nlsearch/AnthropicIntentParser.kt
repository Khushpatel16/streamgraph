package com.streamgraph.catalog.nlsearch

import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.streamgraph.catalog.config.AppProperties
import com.streamgraph.catalog.model.ParsedFilter
import com.streamgraph.catalog.model.TitleType
import org.slf4j.LoggerFactory
import org.springframework.http.MediaType
import org.springframework.http.client.SimpleClientHttpRequestFactory
import org.springframework.stereotype.Component
import org.springframework.web.client.RestClient

/**
 * Parses a natural-language search query into a typed [ParsedFilter] via the
 * Anthropic Messages API (raw HTTP — deliberately no SDK, for tight timeout
 * control and minimal dependencies in this JVM service).
 *
 * Reliability features applied per Anthropic guidance:
 *  - **Structured outputs** (`output_config.format` json_schema) so the model
 *    is constrained to emit schema-valid JSON (no "please return JSON" hoping).
 *  - **Prompt caching** marker on the static system prompt (note: below Haiku's
 *    ~4096-token min so it won't actually engage here — kept as correct intent).
 *  - **Tight connect/read timeout** feeding a graceful fallback: ANY failure
 *    (timeout, 4xx/5xx, parse error, no key) returns null so [NlSearchService]
 *    transparently falls back to the rule-based parser.
 *
 * Model defaults to Haiku 4.5 (fast/cheap for a per-query parse); override with
 * ANTHROPIC_MODEL.
 */
@Component
class AnthropicIntentParser(private val props: AppProperties) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val mapper = jacksonObjectMapper()

    private val restClient: RestClient =
        RestClient.builder()
            .baseUrl(props.anthropic.baseUrl)
            .requestFactory(
                SimpleClientHttpRequestFactory().apply {
                    setConnectTimeout(props.anthropic.timeoutMs)
                    setReadTimeout(props.anthropic.timeoutMs)
                },
            )
            .build()

    /** Returns parsed intent, or null to signal "use the fallback". */
    fun parse(query: String): ParseOutput? {
        if (!props.anthropic.enabled) return null
        return try {
            val body = mapOf(
                "model" to props.anthropic.model,
                "max_tokens" to 512,
                "system" to listOf(
                    mapOf(
                        "type" to "text",
                        "text" to SYSTEM_PROMPT,
                        "cache_control" to mapOf("type" to "ephemeral"),
                    ),
                ),
                "messages" to listOf(mapOf("role" to "user", "content" to query)),
                "output_config" to mapOf(
                    "format" to mapOf(
                        "type" to "json_schema",
                        "schema" to mapper.readValue(FILTER_SCHEMA, Map::class.java),
                    ),
                ),
            )

            val json = restClient.post()
                .uri("/v1/messages")
                .header("x-api-key", props.anthropic.apiKey)
                .header("anthropic-version", ANTHROPIC_VERSION)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String::class.java)

            parseResponse(query, json)
        } catch (e: Exception) {
            log.warn("Anthropic NL parse failed ({}); falling back to rule-based parser.", e.message)
            null
        }
    }

    private fun parseResponse(query: String, json: String?): ParseOutput? {
        if (json.isNullOrBlank()) return null
        val root = mapper.readTree(json)
        val text = root.path("content").firstOrNull { it.path("type").asText() == "text" }
            ?.path("text")?.asText()
            ?: return null
        val dto = mapper.readValue(text, AnthropicFilterDto::class.java)

        val filter = ParsedFilter(
            genres = dto.genres.orEmpty().filter { it.isNotBlank() },
            moods = dto.moods.orEmpty().filter { it.isNotBlank() },
            keywords = dto.keywords.orEmpty().filter { it.isNotBlank() },
            type = dto.type?.let { runCatching { TitleType.valueOf(it.uppercase()) }.getOrNull() },
            yearMin = dto.yearMin,
            yearMax = dto.yearMax,
            runtimeMaxMinutes = dto.runtimeMaxMinutes,
            minVoteAverage = dto.minVoteAverage,
        )
        val explanation = dto.explanation?.takeIf { it.isNotBlank() }
            ?: "Interpreted your search into structured filters."
        return ParseOutput(filter, explanation)
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private data class AnthropicFilterDto(
        val genres: List<String>? = null,
        val moods: List<String>? = null,
        val keywords: List<String>? = null,
        val type: String? = null,
        val yearMin: Int? = null,
        val yearMax: Int? = null,
        val runtimeMaxMinutes: Int? = null,
        val minVoteAverage: Double? = null,
        val explanation: String? = null,
    )

    companion object {
        private const val ANTHROPIC_VERSION = "2023-06-01"

        // TMDB canonical genre names the model must map onto.
        private const val SYSTEM_PROMPT = """
You convert a user's natural-language movie/show search into a structured filter.

Map free text onto these canonical TMDB genre names ONLY (use exact spelling):
Action, Adventure, Animation, Comedy, Crime, Documentary, Drama, Family,
Fantasy, History, Horror, Music, Mystery, Romance, Science Fiction, Thriller,
War, Western.

Rules:
- "sci-fi"/"scifi" -> "Science Fiction". "rom-com" -> ["Romance","Comedy"].
- Decades: "90s"/"nineties" -> yearMin 1990, yearMax 1999; "80s" -> 1980..1989; etc.
- "under 2 hours" -> runtimeMaxMinutes 120; "under 90 minutes" -> 90.
- "highly rated"/"acclaimed"/"best" -> minVoteAverage 7.5.
- type: "movie(s)" -> "MOVIE"; "show(s)"/"series"/"tv" -> "SHOW"; else null.
- moods: short descriptive tags like "feel-good","dark","mind-bending","cozy".
  Translate moods into helpful genres too (e.g. feel-good -> Comedy/Family).
- keywords: salient theme words (e.g. "space","heist","time travel").
- explanation: one short sentence describing what you understood.
Leave fields null/empty when the query doesn't specify them.
"""

        // Strict schema for structured outputs. anyOf used for nullable fields
        // (type arrays aren't guaranteed; anyOf is). All props are required.
        private const val FILTER_SCHEMA = """
{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "genres": { "type": "array", "items": { "type": "string" } },
    "moods": { "type": "array", "items": { "type": "string" } },
    "keywords": { "type": "array", "items": { "type": "string" } },
    "type": { "anyOf": [ { "type": "string", "enum": ["MOVIE","SHOW"] }, { "type": "null" } ] },
    "yearMin": { "anyOf": [ { "type": "integer" }, { "type": "null" } ] },
    "yearMax": { "anyOf": [ { "type": "integer" }, { "type": "null" } ] },
    "runtimeMaxMinutes": { "anyOf": [ { "type": "integer" }, { "type": "null" } ] },
    "minVoteAverage": { "anyOf": [ { "type": "number" }, { "type": "null" } ] },
    "explanation": { "type": "string" }
  },
  "required": ["genres","moods","keywords","type","yearMin","yearMax","runtimeMaxMinutes","minVoteAverage","explanation"]
}
"""
    }
}

/** Output of either parser: the structured filter + a human-readable summary. */
data class ParseOutput(
    val filter: ParsedFilter,
    val explanation: String,
)
