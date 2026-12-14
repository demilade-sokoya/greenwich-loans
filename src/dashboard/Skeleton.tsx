/** A card-shaped placeholder: busy, labelled, and tall enough that the real card doesn't make the page jump. */
export function CardSkeleton({ label }: { label: string }) {
  return (
    <section className="card card--loading" aria-busy="true" aria-label={label}>
      <span className="skeleton skeleton--title" />
      <span className="skeleton" />
      <span className="skeleton skeleton--short" />
    </section>
  );
}
