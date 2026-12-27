import "./Loading.css";

export default function PageLoader({ label = "Loading data...", variant = "table" }) {
  return (
    <section className="ame-page-loader no-print" role="status" aria-live="polite" aria-label={label}>
      <p className="ame-page-loader-label"><span className="ame-inline-spinner" aria-hidden="true" />{label}</p>
      <div aria-hidden="true">
        {variant === "dashboard" && (
          <div className="ame-skeleton-grid">
            {Array.from({ length: 4 }, (_, i) => <div key={i} className="ame-skeleton-card"><span /><span /></div>)}
          </div>
        )}
        <div className="ame-skeleton-table">
          {Array.from({ length: 5 }, (_, i) => <div key={i} className="ame-skeleton-row"><span /><span /><span /></div>)}
        </div>
      </div>
    </section>
  );
}
