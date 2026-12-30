import Link from "next/link";

type Variant = "solid" | "outline";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-pill font-medium whitespace-nowrap transition-[color,background-color,border-color,scale] duration-(--duration-hover) ease-out-soft motion-safe:active:scale-[0.97]";

const VARIANT: Record<Variant, string> = {
  // The transparent border shows in forced-colors mode, where fills are dropped.
  solid: "border border-transparent bg-ink text-bg hover:bg-accent",
  outline: "border border-line-strong text-ink hover:border-ink hover:bg-surface-2",
};

const SIZE = {
  md: "px-6 py-3 text-[0.9375rem]",
  sm: "px-4 py-2 text-sm pointer-coarse:min-h-11",
} as const;

export function pillClass(variant: Variant = "solid", size: keyof typeof SIZE = "md") {
  return `${BASE} ${VARIANT[variant]} ${SIZE[size]}`;
}

/** Internal route → next/link; anything else (mailto:, files, external) → <a>. */
export default function Pill({
  href,
  children,
  variant = "solid",
  size = "md",
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: keyof typeof SIZE;
  external?: boolean;
}) {
  const className = pillClass(variant, size);

  if (href.startsWith("/") && !external) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
