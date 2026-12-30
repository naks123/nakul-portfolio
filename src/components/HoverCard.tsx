"use client";

import { useEffect, useRef, useState } from "react";

/* A list item whose link shows a card on hover or keyboard focus. Escape hides
   the card until the pointer and focus have both left (WCAG 1.4.13). Focus
   from a mouse click doesn't count, or the card would stay open afterwards. */
export default function HoverCard({
  trigger,
  children,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
}) {
  const item = useRef<HTMLLIElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || !item.current?.matches(":hover, :focus-within")) return;
      // Hiding the card would drop focus if it is inside, so return it to the link.
      if (card.current?.contains(document.activeElement)) item.current.querySelector("a")?.focus();
      setDismissed(true);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <li
      ref={item}
      className="group relative"
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) setDismissed(false);
      }}
      onBlur={(event) => {
        const { currentTarget, relatedTarget } = event;
        if (!currentTarget.contains(relatedTarget) && !currentTarget.matches(":hover")) setDismissed(false);
      }}
    >
      {trigger}
      {/* Opens upward so it never drops below the fold on a laptop, and shifts
          left below lg so it stays inside a tablet screen. pb-3 (not margin)
          bridges the gap, so moving the pointer from the icon into the card
          doesn't cross dead space and close it. Never on touch: a tap there
          should just follow the link. */}
      <div
        ref={card}
        className={`invisible absolute bottom-full -left-16 z-30 hidden pb-3 opacity-0 transition-[opacity,visibility] duration-200 lg:left-0 ${
          dismissed
            ? ""
            : "group-hover:visible group-hover:opacity-100 group-has-focus-visible:visible group-has-focus-visible:opacity-100 [@media(hover:hover)]:md:block"
        }`}
      >
        {children}
      </div>
    </li>
  );
}
