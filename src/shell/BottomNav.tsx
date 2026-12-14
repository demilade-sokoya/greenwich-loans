"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { content } from "@/content";
import { HomeIcon, LoansIcon, PersonIcon } from "./icons";
import { homeItem, loansItem, mobileNav, profileItem } from "./nav";

const icons = new Map([[homeItem, <HomeIcon key="h" />], [loansItem, <LoansIcon key="l" />], [profileItem, <PersonIcon key="p" />]]);

function Links({ pathname }: { pathname: string }) {
  return (
    <nav aria-label={content.shell.navMobile} className="bottomnav">
      {mobileNav.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.active(pathname) ? "page" : undefined}>
          {icons.get(item)}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
const CurrentLinks = () => <Links pathname={usePathname()} />;

/** Mobile only (hidden from 960px): Home / Loans / Profile. */
export function BottomNav() {
  return (
    <Suspense fallback={<Links pathname="" />}>
      <CurrentLinks />
    </Suspense>
  );
}
