"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/Button";

/** Dev only: previews both themes on the kitchen sink. There is no toggle anywhere else. */
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return <Button variant="secondary" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>Switch theme</Button>;
}
