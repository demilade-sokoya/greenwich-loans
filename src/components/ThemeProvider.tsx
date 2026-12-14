"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import type { ReactNode } from "react";

/** Light only for now: no toggle in the product, and the system setting is ignored until the dark palette is signed off. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemes attribute="data-theme" defaultTheme="light" enableSystem={false}>
      {children}
    </NextThemes>
  );
}
