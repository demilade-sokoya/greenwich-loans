"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { TOOLTIP_GAP_PX } from "@/lib/constants";

interface TooltipProps {
  /** Accessible name of the (i) button, e.g. "Why is this ₦306,000?" */
  label: string;
  content: string;
}

/** Quiet (i) button. Opens on hover, focus or tap; closes on Escape, blur, tapping outside, scroll. */
export function Tooltip({ label, content }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const pinned = useRef(false); // opened by a tap/click, so leaving with the mouse doesn't close it
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);

  const close = useCallback(() => {
    pinned.current = false;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onPointerDown = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", close);
    };
  }, [open, close]);

  // Place above the icon (below if there's no room), kept inside the viewport.
  useLayoutEffect(() => {
    const b = bubble.current;
    const icon = trigger.current?.firstElementChild;
    if (!open || !b || !icon) return;
    const r = icon.getBoundingClientRect();
    const left = Math.min(Math.max(TOOLTIP_GAP_PX, r.left + r.width / 2 - b.offsetWidth / 2), window.innerWidth - b.offsetWidth - TOOLTIP_GAP_PX);
    const above = r.top - b.offsetHeight - TOOLTIP_GAP_PX;
    b.style.left = `${left}px`;
    b.style.top = `${above < TOOLTIP_GAP_PX ? r.bottom + TOOLTIP_GAP_PX : above}px`;
  }, [open]);

  return (
    <span className="tip" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="tip__trigger hit44"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => !pinned.current && setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={close}
        onClick={() => {
          if (pinned.current) return close();
          pinned.current = true;
          setOpen(true);
        }}
      >
        <span className="tip__icon" aria-hidden="true">
          i
        </span>
      </button>
      {open && (
        <span ref={bubble} id={id} role="tooltip" className="tip__bubble">
          {content}
        </span>
      )}
    </span>
  );
}
