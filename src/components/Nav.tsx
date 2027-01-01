"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PixelCar from "@/components/cars/PixelCar";
import CommandMenu, { type CommandItem } from "@/components/CommandMenu";
import Container from "@/components/Container";
import ThemeToggle from "@/components/ThemeToggle";
import { navigation } from "@/content/navigation";
import { profile } from "@/content/profile";
import { scrollIfAlreadyThere } from "@/lib/same-hash";

// The name already links home. Contact is a section of the home page.
const links = [...navigation.filter((item) => item.href !== "/"), { href: "/#contact", label: "Contact" }];

const linkStyle =
  "inline-flex items-center text-label max-[21rem]:text-[0.8125rem] transition-colors duration-(--duration-hover) hover:text-ink pointer-coarse:min-h-11";

export default function Nav({ searchItems }: { searchItems: CommandItem[] }) {
  const pathname = usePathname();

  return (
    <header className="site-header on-sky sticky top-0 z-40 bg-bg">
      <Container>
        <div className="site-bar flex flex-wrap items-center gap-x-6 gap-y-2 py-3 lg:gap-x-8 max-[24rem]:gap-x-3 pointer-coarse:gap-y-0 pointer-coarse:py-1.5">
          <Link
            href="/"
            aria-label={profile.name}
            aria-current={pathname === "/" ? "page" : undefined}
            className="inline-flex items-center gap-3 font-bold max-[24rem]:gap-2 whitespace-nowrap text-ink pointer-coarse:min-h-11"
          >
            <PixelCar id="coupe" className="h-6 w-[4.875rem]" />
            {/* On the home page the name stands large right under this. */}
            <span className={pathname === "/" ? "sr-only" : "site-name text-[min(1em,5.4vw)] max-[11rem]:sr-only"}>{profile.name}</span>
          </Link>

          {/* Below md the links take their own row, so the controls never wrap. */}
          <nav aria-label="Main" className="order-last w-full md:order-none md:w-auto">
            {/* On the narrowest phones, smaller type and gaps keep the five links on one line. */}
            <ul className="flex flex-wrap gap-x-5 max-[24rem]:justify-between max-[24rem]:gap-x-2">
              {links.map(({ href, label }) => {
                const active = !href.includes("#") && pathname.startsWith(href);

                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={(event) => {
                        // Leave open-in-new-tab clicks to the browser.
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        if (scrollIfAlreadyThere(href)) event.preventDefault();
                      }}
                      className={`${linkStyle} ${
                        active
                          ? "font-bold text-ink underline decoration-accent decoration-2 underline-offset-8"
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

          <div className="header-controls ml-auto flex items-center gap-2">
            <CommandMenu items={searchItems} />
            <ThemeToggle />
          </div>
        </div>
      </Container>
    </header>
  );
}
