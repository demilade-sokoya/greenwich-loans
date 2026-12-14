import type { ReactNode } from "react";

interface ChipProps {
  status: "active" | "error" | "neutral" | "pending";
  children: ReactNode;
}

/** The text carries the meaning; colour only backs it up. */
export function Chip({ status, children }: ChipProps) {
  return <span className={`chip chip--${status}`}>{children}</span>;
}
