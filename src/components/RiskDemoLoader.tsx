"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import Container from "@/components/Container";

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface py-14">
      <Container>
        <p className="text-lead">{children}</p>
      </Container>
    </div>
  );
}

/*
 * Every project shares one route, so importing RiskDemo from the page would put
 * its code on the other project pages too. next/dynamic only splits code when it
 * is called from a client component, which is the reason for this file. The demo
 * is still server-rendered, so nothing shifts when its code arrives.
 */
const RiskDemo = dynamic(() =>
  // Without this, a demo that fails to load would take the whole page down with it.
  import("./RiskDemo").catch(() => ({
    default: () => <Note>The demo did not load. Reload the page to try again.</Note>,
  })),
);

export default function RiskDemoLoader() {
  // The message differs from the server's HTML. Suspense lets React redraw only
  // this part, where it would otherwise redraw the page and lose the chosen theme.
  // It also means that the demo only appears with JavaScript, so the note sits outside.
  return (
    <>
      <Suspense>
        <RiskDemo />
      </Suspense>
      <noscript>
        <Note>The risk demo needs JavaScript.</Note>
      </noscript>
    </>
  );
}
