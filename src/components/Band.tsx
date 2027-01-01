import Container from "@/components/Container";
import Words from "@/components/Words";

/** The width of a heading beside its content, the same on every page. */
export const columns = "grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]";

/**
 * One section of an inner page, from edge to edge of the window. The heading
 * stands beside the content on a wide screen and above it on a narrow one.
 * Neighbors take a different `tone`, so that no lines are needed between them.
 */
export default function Band({
  id,
  heading,
  headingId,
  tone = "page",
  className = "",
  children,
}: {
  id?: string;
  heading: React.ReactNode;
  headingId: string;
  /** "panel" is the strong color: corn by day, blue with yellow at night. */
  tone?: "page" | "surface" | "panel";
  className?: string;
  children: React.ReactNode;
}) {
  const color = { page: "", surface: "bg-surface", panel: "panel" }[tone];
  return (
    <section id={id} aria-labelledby={headingId} className={`py-14 sm:py-20 ${color} ${className}`}>
      <Container className={columns}>
        <h2 id={headingId} className="text-display font-extrabold">
          {heading}
        </h2>
        <div className="min-w-0 lg:pt-2">{children}</div>
      </Container>
    </section>
  );
}

/** Up to three short facts as large figures across the window. */
export function FactBand({ facts }: { facts: { value: string; label: string }[] }) {
  return (
    <div className="panel py-10 sm:py-14">
      <Container>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-[repeat(3,auto)] sm:justify-between lg:grid-cols-3">
          {facts.map((fact) => (
            // Label first in the DOM (dt before dd), value first on screen.
            <div key={fact.label} className="flex flex-col-reverse justify-end">
              <dt className="text-body font-semibold">{fact.label}</dt>
              <dd className="text-display font-extrabold tabular-nums">
                <Words>{fact.value}</Words>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  );
}
