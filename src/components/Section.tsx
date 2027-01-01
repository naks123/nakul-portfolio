/**
 * The one page layout: a hairline, then a label column beside the content.
 * Rows inside a section use the same column, so every page has one left edge.
 * The label and the first line beside it share a baseline.
 */
export const columns = "grid gap-x-8 gap-y-3 md:grid-cols-[11rem_minmax(0,1fr)] md:items-baseline";

export default function Section({
  id,
  heading,
  headingId,
  children,
  className = "",
}: {
  id?: string;
  heading: React.ReactNode;
  headingId: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`${columns} border-t border-line py-(--space-section) ${className}`}
    >
      <h2 id={headingId} className="text-h2 font-medium">
        {heading}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
