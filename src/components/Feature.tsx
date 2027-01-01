import Link from "next/link";
import Words from "@/components/Words";

/** A list of features, each on the other side from the last. */
export function Features({ children }: { children: React.ReactNode }) {
  return <ul className="features flex flex-col gap-16 sm:gap-20 lg:gap-24">{children}</ul>;
}

/** One piece of work: a large picture that runs to the edge of the window, and its words beside it. */
export default function Feature({
  id,
  title,
  href,
  heading: Heading = "h3",
  meta,
  children,
  links,
  picture,
}: {
  id?: string;
  title: string;
  /** Where the title leads. Left out on the page it would lead to. */
  href?: string;
  /** "h2" where the features sit directly under the title of the page. */
  heading?: "h2" | "h3";
  meta: (string | undefined)[];
  children: React.ReactNode;
  links?: React.ReactNode;
  picture: React.ReactNode;
}) {
  return (
    <li id={id} className="feature">
      {picture}
      <div className="feature-words">
        <Heading className={Heading === "h2" ? "text-display font-extrabold" : "text-h2 font-extrabold"}>
          {href ? (
            <Link href={href} className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-(--duration-hover) hover:text-accent hover:decoration-accent">
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {meta.filter(Boolean).map((line) => (
          <p key={line} className="mt-1 font-semibold text-ink-muted">
            <Words>{line!}</Words>
          </p>
        ))}
        <div className="mt-4 flex flex-col gap-3 text-ink-muted">{children}</div>
        {links ? <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 pointer-coarse:mt-3">{links}</p> : null}
      </div>
    </li>
  );
}
