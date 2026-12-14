"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";

interface ButtonProps {
  variant?: "primary" | "secondary" | "cta-on-dark";
  /** Marks the button busy, disables it and ignores clicks. */
  loading?: boolean;
  disabled?: boolean;
  href?: string;
  type?: "button" | "submit";
  full?: boolean;
  /** If it returns a promise the button stays busy until it settles, so a double click can't send twice. */
  onClick?: (e: MouseEvent<HTMLElement>) => void | Promise<unknown>;
  children: ReactNode;
}

export function Button({ variant = "primary", loading = false, disabled = false, href, type = "button", full, onClick, children }: ButtonProps) {
  const [pending, setPending] = useState(false);
  const running = useRef(false);
  const busy = loading || pending;
  const className = `btn btn--${variant}${full ? " btn--full" : ""}`;

  function handleClick(e: MouseEvent<HTMLElement>) {
    if (busy || disabled || running.current) return e.preventDefault();
    const result = onClick?.(e);
    if (result instanceof Promise) {
      running.current = true;
      setPending(true);
      result.finally(() => {
        running.current = false;
        setPending(false);
      });
    }
  }

  if (href) {
    return (
      <Link href={href} className={className} aria-busy={busy || undefined} aria-disabled={busy || disabled || undefined} onClick={handleClick}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={className} aria-busy={busy || undefined} disabled={busy || disabled} onClick={handleClick}>
      {children}
    </button>
  );
}
