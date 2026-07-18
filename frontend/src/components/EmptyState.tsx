import { Link } from "react-router-dom";

export function EmptyState({
  title,
  body,
  actionLabel,
  actionTo,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <div className="empty-state">
      <h2 className="empty-title">{title}</h2>
      <p className="empty-body">{body}</p>
      {actionLabel && actionTo ? (
        <Link className="btn-primary" to={actionTo}>
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="error-state">
      <h2 className="error-title">{title}</h2>
      {detail ? <p className="error-detail">{detail}</p> : null}
      {onRetry ? (
        <button className="btn-ghost" onClick={onRetry} type="button">
          Try again
        </button>
      ) : null}
    </div>
  );
}
