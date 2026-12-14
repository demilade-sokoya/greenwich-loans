import type { ReactNode } from "react";
import { PublicShell } from "@/shell/PublicShell";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicShell>{children}</PublicShell>;
}
