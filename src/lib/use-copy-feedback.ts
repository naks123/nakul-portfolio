"use client";

/*
 * From Arc UI (uiarc.dev), lib/use-copy-feedback.ts. MIT License,
 * Copyright (c) 2026 Elia Kuratli; see THIRD_PARTY.md. Cut down to the one
 * value this site copies.
 */
import { useEffect, useRef, useState } from "react";

type CopyFeedbackState = "idle" | "copied" | "error";

/* Falls back to a hidden textarea where the Clipboard API is missing or
   refused. Must run from a user gesture. Throws only when both fail. */
async function writeClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall through to the older way.
  }
  const active = document.activeElement as HTMLElement | null;
  const area = document.createElement("textarea");
  area.value = text;
  area.readOnly = true; // no on-screen keyboard
  // Off screen but rendered, at the current scroll position so nothing jumps.
  area.style.cssText = `position:absolute;left:-9999px;top:${window.scrollY}px;font-size:16px`;
  document.body.appendChild(area);
  area.select();
  area.setSelectionRange(0, text.length);
  const ok = document.execCommand("copy");
  area.remove();
  active?.focus({ preventScroll: true });
  if (!ok) throw new Error("Copy failed");
}

export function useCopyFeedback(duration = 1900) {
  const [state, setState] = useState<CopyFeedbackState>("idle");
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy(value: string) {
    clearTimeout(timeout.current);
    try {
      await writeClipboard(value);
      setState("copied");
    } catch {
      setState("error");
    }
    timeout.current = setTimeout(() => setState("idle"), duration);
  }

  return { state, copy };
}
