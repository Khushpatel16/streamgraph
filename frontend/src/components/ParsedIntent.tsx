import { Link } from "react-router-dom";
import type { ParsedFilter, SearchIntent } from "../types";
import { filterToSearchParams } from "../lib/filterUrl";

function yearLabel(min?: number | null, max?: number | null): string {
  if (min && max) return `${min}–${max}`;
  if (min) return `${min}+`;
  if (max) return `≤ ${max}`;
  return "";
}

function chipHref(kind: string, label: string, filter: ParsedFilter): string | null {
  switch (kind) {
    case "genre":
      return `/filter?${filterToSearchParams({ genres: [label] })}`;
    case "type":
      return `/filter?${filterToSearchParams({ type: filter.type ?? undefined })}`;
    case "year":
      return `/filter?${filterToSearchParams({
        yearMin: filter.yearMin ?? undefined,
        yearMax: filter.yearMax ?? undefined,
      })}`;
    case "runtime":
      return `/filter?${filterToSearchParams({
        runtimeMaxMinutes: filter.runtimeMaxMinutes ?? undefined,
      })}`;
    case "rating":
      return `/filter?${filterToSearchParams({
        minVoteAverage: filter.minVoteAverage ?? undefined,
      })}`;
    case "keyword":
    case "mood":
      return `/search?q=${encodeURIComponent(label)}`;
    default:
      return null;
  }
}

export function ParsedIntent({ intent }: { intent: SearchIntent }) {
  const f = intent.filter;
  const chips: { label: string; kind: string }[] = [];
  f.genres.forEach((g) => chips.push({ label: g, kind: "genre" }));
  f.moods.forEach((m) => chips.push({ label: m, kind: "mood" }));
  if (f.type)
    chips.push({ label: f.type === "MOVIE" ? "Movies" : "Shows", kind: "type" });
  if (f.yearMin || f.yearMax)
    chips.push({ label: yearLabel(f.yearMin, f.yearMax), kind: "year" });
  if (f.runtimeMaxMinutes)
    chips.push({ label: `≤ ${f.runtimeMaxMinutes} min`, kind: "runtime" });
  if (f.minVoteAverage)
    chips.push({ label: `★ ${f.minVoteAverage}+`, kind: "rating" });
  f.keywords.forEach((k) => chips.push({ label: k, kind: "keyword" }));

  const fullFilter = `/filter?${filterToSearchParams(f)}`;

  return (
    <div className="intent">
      <div className="intent-head">
        <span className={`intent-source ${intent.source.toLowerCase()}`}>
          {intent.source === "LLM" ? "✦ Parsed by Claude" : "⚙ Rule-based parser"}
        </span>
        <span className="intent-explain">{intent.explanation}</span>
      </div>
      {chips.length > 0 && (
        <div className="intent-chips">
          {chips.map((c, i) => {
            const href = chipHref(c.kind, c.label, f);
            if (!href) {
              return (
                <span key={i} className={`chip chip-${c.kind}`}>
                  {c.label}
                </span>
              );
            }
            return (
              <Link key={i} className={`chip chip-${c.kind} chip-link`} to={href}>
                {c.label}
              </Link>
            );
          })}
        </div>
      )}
      {chips.some((c) => ["genre", "type", "year", "runtime", "rating"].includes(c.kind)) && (
        <Link className="intent-filter-link" to={fullFilter}>
          Open as catalog filter query →
        </Link>
      )}
    </div>
  );
}
