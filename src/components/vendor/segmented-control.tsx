"use client";

/*
 * Adapted from affectUI, "Segmented Control (Clean)", underline variant
 * (https://affectui.com). Kept: the sliding line whose leading edge runs ahead,
 * and the radio group keyboard. Dropped: every other variant and size, drag to
 * pick, icons, counts, badges, and sideways scrolling. Styles are in
 * ../scene/scene.css.
 *
 * MIT License
 *
 * Copyright (c) 2026 Florian Höller (adfects)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  "aria-label": string;
};

export function SegmentedControl<T extends string>({ options, value, onChange, disabled, "aria-label": ariaLabel }: Props<T>) {
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  // Moves the line under the active label. It glides only when the value changed;
  // on first paint, or when fonts or the window change the widths, it follows at once.
  useLayoutEffect(() => {
    const t = track.current;
    const l = line.current;
    if (!t || !l) return;

    const place = (glide: boolean) => {
      const label = t.querySelector<HTMLElement>('[aria-checked="true"] > span');
      if (!label) return;
      const x = label.offsetLeft;
      const from = parseFloat(l.style.left) || 0;
      if (glide && x !== from) l.dataset.dir = x > from ? "right" : "left";
      if (!glide) l.style.transition = "none";
      l.style.left = `${x}px`;
      l.style.right = `${t.clientWidth - x - label.offsetWidth}px`;
      if (!glide) {
        void l.offsetWidth;
        l.style.transition = "";
      }
    };

    const first = !l.style.left;
    place(!first);
    let skip = true; // an observer reports once as soon as it starts
    const resize = new ResizeObserver(() => {
      if (!skip) place(false);
      skip = false;
    });
    resize.observe(t);
    return () => resize.disconnect();
  }, [value]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const at = options.findIndex((o) => o.value === value);
    const last = options.length - 1;
    const to = {
      ArrowLeft: at === 0 ? last : at - 1,
      ArrowUp: at === 0 ? last : at - 1,
      ArrowRight: at === last ? 0 : at + 1,
      ArrowDown: at === last ? 0 : at + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    onChange(options[to].value);
    track.current?.querySelectorAll<HTMLElement>('[role="radio"]')[to]?.focus({ preventScroll: true });
  }

  return (
    <div ref={track} role="radiogroup" aria-label={ariaLabel} className="seg" onKeyDown={onKeyDown}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className="seg-option"
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          <span>{o.label}</span>
        </button>
      ))}
      <span ref={line} className="seg-line" aria-hidden="true" />
    </div>
  );
}
