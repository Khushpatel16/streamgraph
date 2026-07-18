import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta";
import { endpoints } from "../apollo/client";
import { siteConfig } from "../config/site";

export function AboutPage() {
  usePageMeta({
    title: "About · StreamGraph",
    description:
      "A portfolio-grade federated GraphQL demo: Netflix DGS subgraphs, Apollo Router, React UI.",
    path: "/about",
  });

  return (
    <main className="page about-page">
      <header className="page-head reveal">
        <p className="brand-mark">StreamGraph</p>
        <h1>About this project</h1>
        <p className="page-sub">
          A streaming-catalog UX on top of a real federated supergraph — built to
          demonstrate how Netflix-scale API architecture works in practice.
        </p>
      </header>

      <section className="about-block reveal">
        <h2 className="row-title">Architecture at a glance</h2>
        <div className="about-grid">
          <article className="about-card">
            <h3>catalog subgraph</h3>
            <p>Owns <code>Title @key</code>, NL search, trending producer + WebSocket subscriptions.</p>
          </article>
          <article className="about-card">
            <h3>profiles subgraph</h3>
            <p>Owns <code>Profile</code>, viewing history, watchlist mutations referencing Title.</p>
          </article>
          <article className="about-card">
            <h3>recommendations subgraph</h3>
            <p>Extends Title with <code>personalizedScore</code> and resilience4j circuit breaking.</p>
          </article>
          <article className="about-card">
            <h3>Apollo Router</h3>
            <p>Composes the supergraph; queries &amp; mutations hit one HTTP endpoint.</p>
          </article>
        </div>
      </section>

      <section className="about-block reveal">
        <h2 className="row-title">Try it in the UI</h2>
        <ul className="about-list">
          <li>Open <strong>◈ Ops</strong> — per-subgraph latency + circuit breaker state</li>
          <li>Search natural language — rule-based parser works without Anthropic</li>
          <li>Watch the <strong>Trending now</strong> rail — live GraphQL subscription</li>
          <li>Visit a title → <strong>Federation map</strong> shows field ownership</li>
          <li>Switch to <strong>Lil&apos; Stream</strong> — kids-safe catalog filtering</li>
        </ul>
      </section>

      <section className="about-block reveal">
        <h2 className="row-title">Developer links</h2>
        <div className="cta-row">
          <a
            className="btn-primary"
            href={endpoints.ROUTER_URL}
            target="_blank"
            rel="noreferrer"
          >
            Apollo Sandbox
          </a>
          <Link className="btn-ghost" to="/profiles">
            Switch profile
          </Link>
          <Link className="btn-ghost" to="/">
            Browse catalog
          </Link>
        </div>
        <p className="about-foot">
          Docs:{" "}
          <a href={siteConfig.docs.architecture}>architecture.md</a>
          {" · "}
          <a href={siteConfig.docs.testing}>TESTING.md</a>
          {" · "}
          <a href={siteConfig.docs.portfolio}>PORTFOLIO.md</a>
          {" · "}
          <a href={siteConfig.docs.contributing}>CONTRIBUTING.md</a>
          {" · "}
          <a href={siteConfig.githubUrl}>GitHub</a>
        </p>
      </section>
    </main>
  );
}
