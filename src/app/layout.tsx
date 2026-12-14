import type { Metadata } from "next";
import { Figtree, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { content } from "@/content";
import { MockProvider } from "@/mocks/MockProvider";
import "@/styles/tokens.css";
import "@/styles/components.css";
import "@/styles/shell.css";
import "@/styles/auth.css";
import "@/styles/dashboard.css";
import "@/styles/score.css";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], weight: "500", variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = { title: content.siteTitle };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${figtree.variable} ${newsreader.variable}`}>
      <body>
        <ThemeProvider>
          <MockProvider>{children}</MockProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
