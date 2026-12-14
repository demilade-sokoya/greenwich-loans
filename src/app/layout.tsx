import type { Metadata } from "next";
import { Figtree, Newsreader } from "next/font/google";
import { content } from "@/content";
import { MockProvider } from "@/mocks/MockProvider";
import "@/styles/tokens.css";
import "@/styles/components.css";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], weight: "500", variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = { title: content.siteTitle };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${newsreader.variable}`}>
      <body>
        <MockProvider>{children}</MockProvider>
      </body>
    </html>
  );
}
