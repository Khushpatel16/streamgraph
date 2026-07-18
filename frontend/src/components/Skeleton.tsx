export function SkeletonRow({ label }: { label?: string }) {
  return (
    <section className="row skeleton-row" aria-hidden>
      {label ? <div className="skeleton skeleton-title" /> : null}
      <div className="row-track">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
    </section>
  );
}

export function SkeletonHero() {
  return (
    <section className="hero skeleton-hero" aria-hidden>
      <div className="hero-scrim" />
      <div className="hero-content">
        <div className="skeleton skeleton-kicker" />
        <div className="skeleton skeleton-hero-title" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-btn" />
      </div>
    </section>
  );
}

export function SkeletonGrid({ count = 12 }: { count?: number }) {
  return (
    <div className="grid" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton skeleton-card" />
      ))}
    </div>
  );
}
