"use client";

import { content } from "@/content";

export const MAIN_ID = "main-content";

/** First focusable element. Moves focus to <main> (which has tabIndex -1). */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_ID}`}
      className="skip"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(MAIN_ID)?.focus();
      }}
    >
      {content.shell.skip}
    </a>
  );
}
