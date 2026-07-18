import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta";
import { EmptyState } from "../components/EmptyState";

export function NotFoundPage() {
  usePageMeta({
    title: "Not found · StreamGraph",
    description: "Page not found.",
    path: "/404",
  });

  return (
    <main className="page">
      <EmptyState
        title="Lost in the graph"
        body="That route isn't in this SPA. Try browse, genres, or search."
        actionLabel="Back home"
        actionTo="/"
      />
      <p className="not-found-links">
        <Link to="/browse">Browse genres</Link>
        {" · "}
        <Link to="/about">About StreamGraph</Link>
      </p>
    </main>
  );
}
