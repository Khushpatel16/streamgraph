import type { Title } from "../types";

const FIELDS: { label: string; owner: string; check: (t: Title) => boolean }[] = [
  { label: "name, poster, genres", owner: "catalog", check: (t) => !!t.name },
  { label: "personalizedScore", owner: "recommendations", check: (t) => typeof t.personalizedScore === "number" },
  { label: "becauseYouWatched", owner: "recommendations", check: (t) => !!t.becauseYouWatched?.recommendations?.length },
  { label: "watchlist (via Profile)", owner: "profiles", check: () => true },
];

export function FederationMap({ title }: { title: Title }) {
  return (
    <section className="fed-map">
      <h2 className="row-title">Federation map</h2>
      <p className="fed-map-intro">
        <code>Title</code> is owned by catalog; recommendations extends it; profiles
        references it by <code>@key</code>.
      </p>
      <ul className="fed-map-list">
        {FIELDS.map((f) => (
          <li key={f.label} className={f.check(title) ? "active" : ""}>
            <span className={`fed-owner fed-${f.owner}`}>{f.owner}</span>
            <span className="fed-field">{f.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
