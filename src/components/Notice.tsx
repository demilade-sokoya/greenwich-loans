import type { ReactNode } from "react";

interface NoticeProps {
  tone: "info" | "error";
  children: ReactNode;
}

/** Info is announced politely (role=status); errors interrupt (role=alert). */
export function Notice({ tone, children }: NoticeProps) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`notice notice--${tone}`}>
      {children}
    </div>
  );
}
