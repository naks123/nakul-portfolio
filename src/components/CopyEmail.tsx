"use client";

import { useCopyFeedback } from "@/lib/use-copy-feedback";

const LABEL = { idle: "Copy", copied: "Copied", error: "Not copied" };
const MESSAGE = { idle: "", copied: "Email address copied", error: "Could not copy the email address" };

/** A mailto: link does nothing on a computer with no mail app, so offer a copy too. */
export default function CopyEmail({ email }: { email: string }) {
  const { state, copy } = useCopyFeedback();

  return (
    <>
      <button
        type="button"
        onClick={() => copy(email)}
        aria-label="Copy email address"
        className="copy-email needs-js inline-grid min-w-20 rounded-card border border-line px-2.5 py-0.5 text-label text-ink-muted transition-colors duration-(--duration-hover) hover:border-ink hover:text-ink pointer-coarse:min-h-11 pointer-coarse:items-center"
      >
        {LABEL[state]}
      </button>
      <span role="status" className="sr-only">
        {MESSAGE[state]}
      </span>
    </>
  );
}
