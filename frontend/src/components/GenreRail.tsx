import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GENRES_QUERY } from "../graphql/queries";

function genreSlug(genre: string) {
  return encodeURIComponent(genre);
}

export function GenreRail() {
  const { data } = useQuery<{ genres: string[] }>(GENRES_QUERY);
  const genres = data?.genres?.slice(0, 14) ?? [];

  if (!genres.length) return null;

  return (
    <section className="genre-rail">
      <h2 className="row-title">Browse by genre</h2>
      <div className="genre-chips">
        {genres.map((g) => (
          <Link key={g} className="chip chip-genre genre-link" to={`/genre/${genreSlug(g)}`}>
            {g}
          </Link>
        ))}
        <Link className="chip genre-link genre-all" to="/browse">
          All genres →
        </Link>
      </div>
    </section>
  );
}
