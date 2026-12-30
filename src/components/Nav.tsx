"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CommandMenu, { type CommandItem } from "@/components/CommandMenu";
import Container from "@/components/Container";
import { pillClass } from "@/components/Pill";
import ThemeToggle from "@/components/ThemeToggle";
import { navigation } from "@/content/navigation";
import { profile } from "@/content/profile";
import { scrollIfAlreadyThere } from "@/lib/same-hash";

export default function Nav({ searchItems }: { searchItems: CommandItem[] }) {
  const pathname = usePathname();

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-md">
      <Container className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 py-4 sm:gap-x-8 pointer-coarse:gap-y-0 pointer-coarse:py-2">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className="inline-flex items-center text-lg font-medium tracking-tight whitespace-nowrap text-ink pointer-coarse:min-h-11"
        >
          {profile.name}
        </Link>

        {/* Below lg (1024px): the links take their own row under the name, Search, theme toggle and Contact, so those controls never wrap. */}
        <nav aria-label="Main" className="order-last w-full lg:order-none lg:w-auto">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-7 pointer-coarse:gap-y-0">
            {navigation.map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

              return (
                // The name above already links home, and without this the row wraps at 320px.
                <li key={href} className={href === "/" ? "max-sm:hidden" : undefined}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`-mx-1.5 -my-1 inline-flex items-center px-1.5 py-1 text-[0.9375rem] transition-colors duration-(--duration-hover) hover:text-ink pointer-coarse:my-0 pointer-coarse:min-h-11 ${
                      active
                        ? "text-ink underline decoration-accent decoration-2 underline-offset-8"
                        : "text-ink-muted"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header-controls flex items-center gap-1 sm:gap-2">
          <CommandMenu items={searchItems} />
          <ThemeToggle />
          {/* The home page's contact section: email, resume, and profiles. A bare
              mailto: does nothing on a computer with no mail app. */}
          <Link
            href="/#contact"
            className={pillClass("solid", "sm")}
            onClick={(event) => {
              // Leave open-in-new-tab clicks to the browser.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              if (scrollIfAlreadyThere("/#contact")) event.preventDefault();
            }}
          >
            Contact
          </Link>
        </div>
      </Container>
    </header>
  );
}
